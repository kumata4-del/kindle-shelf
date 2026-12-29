import { BRAND } from '../brand.ts';
import { coverByIsbn, coverByNumber, findIsbn, findSeries, pagesByIsbn, recordByNcid, seriesTitle } from '../core/lookup.ts';
import { prefs, savePrefs } from '../core/prefs.ts';
import { store } from '../core/store.ts';
import { seriesKey, toIsbn13 } from '../core/text.ts';
import type { Book, Item } from '../core/types.ts';
import { fitImage } from './image.ts';

/*
 * 自分の本棚の表紙を、公開の画像から 1 冊ずつ集める。どの本を探してよいかは store.needsCover が決め、デモの本は決して通さない。
 *   番号で探す列   Amazon。画面に出ている本（wish）を先に、残りはお気に入り、棚の順に、間を空けて
 *   書名で調べる列 番号では無かった本と、番号の無い本。Open Library と CiNii Books を、1 冊ずつゆっくり
 *   分類を調べる列 表紙が済んだあと。書名と売り場だけでは棚が決めきれない本（store.needsClass）の NDC を、CiNii Books で調べる
 * 見つからなかった本には印を付けて、次からは探さない。通信できなかった本には印を付けず、あとでまた探す。
 */

/** 本数と、間隔（ミリ秒） */
export const PACE = {
  urgent: 6, steady: 3, gap: 150,
  /** CiNii Books と Open Library への間隔。Open Library は、5 分に 100 回を超えると断られる */
  cinii: 1000, library: 3200,
  /** 続けて失敗したら休む回数と、休む長さ。つながらないあいだ、倍ずつ延ばす */
  trouble: 5, nap: 30_000, longest: 300_000,
};

/** off 使わない／idle 探す本が無い／run 取得中／paused 一時停止／offline／wait つながらず休んでいる／full 保存できない／other 別のタブが取得中 */
export type CoverStage = 'off' | 'idle' | 'run' | 'paused' | 'offline' | 'wait' | 'full' | 'other';
export interface CoverState {
  stage: CoverStage;
  total: number;
  found: number;
  missed: number;
  /** 通信できず、今回はあきらめた冊数 */
  failed: number;
}

const PAUSED = `${BRAND.slug}.covers-paused`;
const read = () => {
  try {
    return localStorage.getItem(PAUSED) === '1';
  } catch {
    return false;
  }
};

let paused = read();
let full = false;
/** このタブが取得の番を持っているあいだだけある */
let turn: AbortController | null = null;
let queued = false;
let library = store.library;
let wishes = new Set<string>();
/** 番号で探している本。値は、画面に出ている本か */
const flying = new Map<string, boolean>();
/** 番号では見つからず、書名で調べる本 */
let slow = new Set<string>();
let digging = '';
const failed = new Set<string>();
const tries = new Map<string, number>();
let trouble = 0;
let nap = 0;
let until = 0;
let last = 0;
/** 書名で調べて分かったページ数と NDC。棚を並べ直す回数を減らすため、ためてから入れる */
let news = new Map<string, Pick<Partial<Book>, 'pages' | 'ndc'>>();
const BATCH = 10;
/** NDC を調べ終えた本と、通信できずに飛ばした本 */
const classed = new Set<string>();
const unheard = new Set<string>();
/** NDC を通信できなかったときに休む長さと、休み終わる時刻。表紙の先とは別に数える */
let hush = 0;
let hushed = 0;
const asked = new Set<string>();
const listeners = new Set<(state: CoverState) => void>();

const front = (set: Set<string>, ids: string[]) => new Set([...ids, ...set]);
const wanted = (id: string) => store.needsCover(id) && !failed.has(id);
const seeking = () => store.items.some(({ id }) => wanted(id));
const vague = (id: string) => store.needsClass(id) && !classed.has(id) && !unheard.has(id);
const left = () => store.items.some(({ id }) => wanted(id) || vague(id));
/** NDC をこれから調べる冊数 */
export const classLeft = (): number => (active() ? store.items.filter(({ id }) => vague(id)).length : 0);
const active = () => store.library === 'mine' && prefs.covers && !paused && !full && navigator.onLine !== false;
const free = (id: string) => wanted(id) && !flying.has(id) && !slow.has(id) && id !== digging;
const pick = (test: (id: string) => boolean) => (store.items.find(({ id, fav }) => fav && test(id)) ?? store.items.find(({ id }) => test(id)))?.id;
const numbered = (id: string) => !id.startsWith('T:');
const quickable = (id: string) => numbered(id) && free(id);

export function coverState(): CoverState {
  const stage = store.library !== 'mine' || !prefs.covers ? 'off' : !seeking() ? 'idle' : full ? 'full' : paused ? 'paused'
    : navigator.onLine === false ? 'offline' : !turn ? 'other' : trouble >= PACE.trouble ? 'wait' : 'run';
  return { stage, ...store.coverCount, failed: failed.size };
}
export function onCovers(listener: (state: CoverState) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function tell(): void {
  if (!listeners.size) return;
  const state = coverState();
  for (const listener of [...listeners]) listener(state);
}

let timer: ReturnType<typeof setTimeout> | undefined;
let due = Infinity;
/** いちばん早い予定だけを残す */
function soon(ms: number): void {
  if (Date.now() + ms >= due) return;
  clearTimeout(timer);
  due = Date.now() + ms;
  timer = setTimeout(() => {
    due = Infinity;
    pump();
  }, ms);
}
const rest = (ms: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
  const id = setTimeout(resolve, ms);
  signal.addEventListener('abort', () => {
    clearTimeout(id);
    reject(signal.reason);
  }, { once: true });
});
const next = { cinii: 0, library: 0 };
/** 同じ相手に、決めた間隔より詰めて頼まない */
async function polite(host: 'cinii' | 'library', signal: AbortSignal): Promise<void> {
  const wait = next[host] - Date.now();
  next[host] = Math.max(Date.now(), next[host]) + PACE[host];
  if (wait > 0) await rest(wait, signal);
}

/** 画面に出ている本。ほかの本より先に探す */
export function wish(ids: string[]): void {
  const fresh = ids.filter(wanted);
  if (!fresh.length) return;
  wishes = front(wishes, fresh);
  const known = fresh.filter((id) => slow.has(id));
  if (known.length) slow = front(slow, known);
  if (turn) soon(0);
}

/** 空いている列に、次の本を入れる */
function pump(): void {
  if (!turn || turn.signal.aborted) return;
  if (!active() || !left()) return turn.abort();
  if (Date.now() < until) return soon(until - Date.now());
  const probe = trouble >= PACE.trouble; // つながるようになったかを、1 冊だけで確かめる
  const urgent = () => [...flying.values()].filter(Boolean).length;
  for (const id of wishes) {
    if (probe ? flying.size : urgent() >= PACE.urgent) break;
    wishes.delete(id);
    if (!free(id)) continue;
    if (numbered(id)) void quick(id, true);
    else slow = front(slow, [id]);
  }
  while (probe ? !flying.size : flying.size - urgent() < PACE.steady) {
    const wait = last + PACE.gap - Date.now();
    const id = pick(quickable);
    if (!id) break;
    if (wait > 0) {
      soon(wait);
      break;
    }
    last = Date.now();
    void quick(id, false);
  }
  if (digging || (probe && flying.size)) return;
  for (const id of slow) if (!wanted(id)) slow.delete(id); // 待つあいだに、本人が画像か装丁を選んだ
  const id = slow.values().next().value ?? pick((one) => !numbered(one) && free(one));
  if (id) return void dig(id);
  if (flying.size || seeking()) return; // 番号で見つからなければ、書名で調べる列に入ってくる
  const next = pick(vague);
  if (!next) return flush();
  if (Date.now() < hushed) return soon(hushed - Date.now());
  void classify(next);
}

/** 番号だけで探す。無ければ、書名で調べる列へ回す */
async function quick(id: string, hurry: boolean): Promise<void> {
  const { signal } = turn!;
  flying.set(id, hurry);
  try {
    const cover = await coverByNumber(id, signal);
    recover();
    if (cover) await save(id, cover);
    else if (hurry) slow = front(slow, [id]);
    else slow.add(id);
  } catch {
    if (!signal.aborted) stumble(id);
  } finally {
    flying.delete(id);
    pump();
  }
}

function stumble(id: string): void {
  tries.set(id, (tries.get(id) ?? 0) + 1);
  if (tries.get(id)! >= 3) failed.add(id);
  // 続けて失敗したら、しばらく休む
  if (++trouble < PACE.trouble || Date.now() < until) return tell();
  nap = Math.min(PACE.longest, nap ? nap * 2 : PACE.nap);
  until = Date.now() + nap;
  tell();
}
/** つながった。休んでいたのなら、そのあいだの失敗は本のせいではなかった */
function recover(): void {
  if (trouble >= PACE.trouble) forgive();
  trouble = nap = until = 0;
}
function forgive(): void {
  failed.clear();
  tries.clear();
  unheard.clear();
  hush = hushed = 0;
}
function learn(id: string, one: Pick<Partial<Book>, 'pages' | 'ndc'>): void {
  news.set(id, { ...news.get(id), ...one });
  if (one.ndc !== undefined) classed.add(id);
}

/** 番号の違う版も含めて、書名から探す。どこかと通信できないまま見つからなければ、無かったことにはしない */
async function dig(id: string): Promise<void> {
  const { signal } = turn!;
  digging = id;
  let [heard, lost] = [false, false];
  const ask = async <T>(work: () => Promise<T>): Promise<T | null> => {
    try {
      const answer = await work();
      heard = true;
      return answer;
    } catch (error) {
      if (signal.aborted) throw error;
      lost = true;
      return null;
    }
  };
  const byIsbn = async (isbn: string) => {
    await polite('library', signal);
    return ask(() => coverByIsbn(isbn, signal));
  };
  try {
    const item = store.get(id)!;
    const own = toIsbn13(id);
    let cover = own ? await byIsbn(own) : null;
    if (!cover) {
      await polite('cinii', signal);
      const found = await ask(() => findIsbn(item.title, item.authors[0] ?? '', signal));
      const isbns = (found?.isbns ?? []).filter((isbn) => isbn !== own).slice(0, 3);
      for (const isbn of isbns) cover ??= await ask(() => coverByNumber(isbn, signal));
      if (!cover && isbns[0]) cover = await byIsbn(isbns[0]);
      if (found?.ncid && (!item.pages || vague(id))) {
        await polite('cinii', signal);
        const record = await ask(() => recordByNcid(found.ncid, signal));
        if (record?.pages || record?.ndc) learn(id, { ...(record.pages && { pages: record.pages }), ...(record.ndc && { ndc: record.ndc }) });
      }
    }
    if (heard && !flying.size && !pick(quickable)) recover();
    slow.delete(id);
    if (cover || !lost) await save(id, cover);
    else if (heard) failed.add(id); // 答えない先が 1 つある。その先のために、ほかの本まで待たせない
    else {
      stumble(id);
      slow.add(id);
    }
  } catch { /* 途中で止めた。番が戻ったら、この本からやり直す */ } finally {
    digging = '';
    if (news.size >= BATCH) flush();
    tell();
    pump();
  }
}

/** 図書館の分類を調べる。同じシリーズの本には、1 回で分かった番号をまとめて付ける。空文字は、調べても無かった印 */
async function classify(id: string): Promise<void> {
  const { signal } = turn!;
  digging = id;
  try {
    const { title, authors, series } = store.get(id)!;
    await polite('cinii', signal);
    let ndc = '';
    for (const ncid of (await findSeries(title, authors[0] ?? '', signal)).slice(0, 2)) {
      if (ndc) break;
      await polite('cinii', signal);
      ndc = (await recordByNcid(ncid, signal))?.ndc ?? '';
    }
    hush = 0;
    // 同じ言葉で聞くことになる本には、答えをそのまま付ける。「橋1」「橋2」のように聞く言葉が巻ごとに違うシリーズには、番号が分かったときだけ
    const shares = (item: Item) => (seriesTitle(item.title) === seriesTitle(title) && item.authors[0] === authors[0])
      || (ndc && item.series === series && seriesKey(item.title) === seriesKey(title));
    for (const item of store.items) if (shares(item) && store.needsClass(item.id) && !classed.has(item.id)) learn(item.id, { ndc });
  } catch {
    if (!signal.aborted) {
      unheard.add(id);
      hush = Math.min(PACE.longest, hush ? hush * 2 : PACE.nap);
      hushed = Date.now() + hush;
    }
  } finally {
    digging = '';
    if (news.size >= BATCH) flush();
    tell();
    pump();
  }
}

async function save(id: string, cover: Blob | null): Promise<void> {
  try {
    await store.keepArt(id, cover && await fitImage(cover));
  } catch {
    full = true;
    turn?.abort();
  }
}
function flush(): void {
  if (!news.size) return;
  store.fillBooks(news).catch(() => {}); // 無くても、標準の厚さと、書名から選んだ棚で並ぶ
  news = new Map();
}
/** ISBN の分かる本のページ数。100 冊ずつまとめて聞ける */
async function countPages(signal: AbortSignal): Promise<void> {
  const ids = store.items.filter(({ id, pages: known }) => !known && !asked.has(id) && toIsbn13(id) === id && store.needsCover(id)).map(({ id }) => id);
  for (let i = 0; i < ids.length; i += 100) {
    const part = ids.slice(i, i + 100);
    await store.fillBooks(new Map([...await pagesByIsbn(part, signal)].map(([id, pages]) => [id, { pages }])));
    for (const id of part) asked.add(id);
  }
}

/** 番を取って始める。番は、開いているタブのうち 1 つだけが持つ。いま見えているタブは、ほかのタブから番を取れる */
function start(steal = false): void {
  if (turn || (queued && !steal) || !active() || !left()) return;
  const mine = new AbortController();
  const hold = () => new Promise<void>((done) => {
    queued = false;
    if (turn || !active() || !left()) return done();
    turn = mine;
    mine.signal.addEventListener('abort', () => done());
    countPages(mine.signal).catch(() => {});
    pump();
    tell();
  });
  queued = true;
  (navigator.locks ? navigator.locks.request(`${BRAND.slug}.covers`, { steal }, hold) : hold()).catch((error) => {
    if (error?.name !== 'AbortError') return hold(); // 番を取る仕組みを、ブラウザが許していない
  }).finally(() => {
    queued = false;
    mine.abort(); // 番を取られたときは、まだ動いている
    if (turn === mine) {
      turn = null;
      flush();
    }
    start(); // 本が残っていれば、列に並び直す
    tell();
  });
}
/** 条件が変わった。始めるか、続けるか、止める */
function wake(): void {
  if (turn) pump();
  else start();
  tell();
}

/** はじめに 1 度だけ呼ぶ */
export function startCovers(): void {
  library = store.library;
  store.onChange(() => {
    if (store.library !== library) {
      library = store.library;
      turn?.abort();
      slow.clear();
      news.clear();
      classed.clear();
      full = false;
      forgive();
    }
    wake();
  });
  addEventListener('offline', wake);
  addEventListener('online', () => {
    trouble = nap = until = hush = hushed = 0;
    unheard.clear();
    wake();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush(); // このまま閉じられても、調べ直さずにすむように
    else start(true);
  });
  // 一時停止と設定は、どのタブで変えても全部のタブに効かせる
  addEventListener('storage', ({ key, newValue }) => {
    if (key === PAUSED) paused = newValue === '1';
    else if (key === `${BRAND.slug}.prefs`) prefs.covers = (JSON.parse(newValue ?? '{}') as { covers?: boolean }).covers !== false;
    else return;
    wake();
  });
  start(!document.hidden);
  tell();
}

export function pauseCovers(on: boolean): void {
  paused = on;
  if (!on) {
    full = false;
    trouble = nap = until = hush = hushed = 0; // 頼まれたら、休むのをやめてすぐ試す
  }
  try {
    localStorage.setItem(PAUSED, on ? '1' : '');
  } catch { /* このタブでは効く */ }
  wake();
}
export function useCovers(on: boolean): void {
  savePrefs({ covers: on });
  if (on) pauseCovers(false);
  else wake();
}
/** 見つからなかった本と通信できなかった本を、もう一度探す */
export async function retryCovers(): Promise<void> {
  await store.forgetMisses();
  forgive();
  pauseCovers(false);
}
