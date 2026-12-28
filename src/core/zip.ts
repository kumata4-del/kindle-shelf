import { LoadError } from './types.ts';

/*
 * Kindle.zip には、Wi-Fi の名前とパスワードが入った CSV（Frustration Free Setup Credentials.csv など）が混ざっている。
 * その中身を 1 バイトも読まずに、ほかのファイルだけを取り出す。
 *
 * ふつうの ZIP 展開は末尾の目次から読むが、ダウンロードが途中で切れた ZIP では、末尾が認証情報の中身のことがある。
 * そこで末尾は読まず、先頭の見出し（ローカルヘッダー）を 1 つずつ順にたどる。見出しに書いてある長さで中身を飛び越し、
 * 目次には、たどり着いてから照合のために触れる。目次の位置や行が書き換えられていても、飛ぶ先は変わらない。
 * 名前の長さの欄は信じない。名前そのものが、そこで終わっていると確かめてから飛ぶ（readName）。
 */

const LOCAL = 0x04034b50;
const CENTRAL = 0x02014b50;
const END = 0x06054b50;
const END64 = 0x06064b50;
const LOCATOR64 = 0x07064b50;
const DESCRIPTOR = 0x08074b50;
const FULL = 0xffffffff; // 32 ビットに収まらず、ZIP64 の欄に書いてあるという印
const STREAMED = 8; // 長さを中身の後ろに書いた、という印（フラグの 3 ビット目）
const LONGEST = 1024; // 名前と追加欄の上限
const MAX_SIZE = 1024 ** 3; // 展開後の上限。壊れた長さや、極端に膨らむ ZIP でタブを落とさない

const again = 'Amazon からもう一度ダウンロードして、そのまま入れてください。';
const broken = () => new LoadError(`ZIP ファイルが壊れていて読み取れませんでした。${again}それでも読めないときは、解凍したフォルダを入れてください。`);
const cut = () => new LoadError(`ZIP ファイルが途中で切れています。ダウンロードが最後まで終わっていないようです。${again}`);

/** 長さが後書きの ZIP。続けるには末尾を読む必要があるので、本人に確かめてから tail 付きで呼び直す */
export class TailNeeded extends LoadError {
  override name = 'TailNeeded';
}

const SECRETS = ['credential', 'password', 'passwd', 'wifi', 'wi-fi', 'パスワード', '認証情報'];
// 英字だけを小文字にする。名前を 1 バイトずつ見るとき（readName）と、判断が食い違わないように
const lower = (text: string) => text.replace(/[A-Z]+/g, (part) => part.toLowerCase());
/** 認証情報のファイル。ZIP の中でも、単独で渡されても、フォルダの中でも、開かない */
export const isCredential = (name: string): boolean => SECRETS.some((word) => lower(name).includes(word));

interface Entry {
  name: string;
  path: Uint8Array;
  /** 見出しの位置 */
  at: number;
  /** 中身の位置 */
  start: number;
  packed: number;
  size: number;
  crc: number;
  method: number;
  flags: number;
}

export interface ZipFile {
  name: string;
  bytes: () => Promise<ArrayBuffer>;
}

type Reader = (at: number, size: number) => Promise<DataView>;

const readerOf = (blob: Blob): Reader => async (at, size) => {
  if (at + size > blob.size) throw cut();
  return new DataView(await blob.slice(at, at + size).arrayBuffer());
};

const bytesOf = (view: DataView, at: number, size: number) => new Uint8Array(view.buffer, view.byteOffset + at, size);
const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((byte, i) => byte === b[i]);
const u64 = (view: DataView, at: number) => Number(view.getBigUint64(at, true));

/**
 * 上限値になっている長さと位置を、追加欄の ZIP64 の値で置き換える。欄の長さが壊れていても余分に読まないよう、4 バイトの小見出しをたどって探す。
 * whole なら、小見出しが欄の終わりまできちんと並んでいることも確かめる。欄が長すぎると、次のファイルの中身へ飛んでしまう
 */
async function widen(read: Reader, entry: { size: number; packed: number; at?: number }, from: number, length: number, whole = false): Promise<void> {
  // 欄には、上限値になっている項目だけが、展開後・圧縮後・位置の順で並ぶ
  const missing = (['size', 'packed', 'at'] as const).filter((key) => entry[key] === FULL);
  if (whole && length > LONGEST) throw broken();
  for (let at = from; (whole || missing.length) && at + 4 <= from + length;) {
    const head = await read(at, 4);
    const size = head.getUint16(2, true);
    at += 4 + size;
    if (at > from + length) throw broken();
    if (head.getUint16(0, true) !== 1 || !missing.length) continue;
    if (size < missing.length * 8) throw broken();
    const values = await read(at - size, missing.length * 8);
    missing.splice(0).forEach((key, i) => { entry[key] = u64(values, i * 8); });
  }
  if (missing.length) throw broken();
}

// 1 バイトを 1 文字に置き換えた文字列。名前を途中まで読んだところでも、そのまま見比べられる
const binary = (bytes: Uint8Array) => String.fromCharCode(...bytes);
const SECRET_BYTES = SECRETS.map((word) => binary(new TextEncoder().encode(word)));
// 認証情報のファイルの名前は、このどれかで終わる。どれかの頭が別のどれかになる組（xls と xlsx など）は入れない
const ENDINGS = ['.csv', '.tsv', '.txt', '.json', '.xml', '.pdf', '.html', '.xlsx', '.eml', '.zip'];
const SHORTEST = Math.min(...ENDINGS.map((ending) => ending.length));
// 名前には無い字か、拡張子のあとに 35 文字以上の続き。無圧縮の中身まで名前に数えると、こうなる。「Kindle.zip/…」のようなフォルダは除く。
// 次の中身までは、見出し（30 バイト）といちばん短い認証情報の名前（8 バイト）で 38 バイトある。続きが 34 文字までなら、飛んだ先の 4 バイトは届かない
const OVERRUN = new RegExp(`[\\0-\\x1f]|(${ENDINGS.join('|').replaceAll('.', '\\.')})(?![\\\\/]).{35}`);

/** text の続きに words のどれかが現れるまで、少なくともあと何文字か */
const lacking = (text: string, words: string[]) => Math.min(...words.map((word) => {
  let done = word.length;
  while (!text.endsWith(word.slice(0, done))) done--;
  return word.length - done;
}));

/**
 * 名前を読む。長さの欄が壊れていると、名前のつもりで認証情報の中身を読んだり、中身の途中へ飛んだりする。
 * そこで、認証情報のファイルの名前が書き終わりうるところまでを少しずつ読み、名前の終わりと長さの欄が合うときだけ通す
 */
async function readName(read: Reader, at: number, size: number, empty: boolean): Promise<Uint8Array> {
  if (size > LONGEST) throw broken();
  let text = '';
  for (;;) {
    const low = lower(text);
    const past = text.length >= size; // 欄の長さまで読んだ
    const secret = SECRET_BYTES.some((word) => low.includes(word));
    const ended = ENDINGS.some((ending) => low.endsWith(ending));
    if ((secret && ended && !past) || OVERRUN.test(low.slice(0, size))) throw broken(); // 名前が、長さの欄より先に終わっている
    if (secret && past) {
      // 認証情報らしい名前が途中で終わっている。続きは中身かもしれないので、読まずに断る。中身のないフォルダは通す
      if (text.length > size || !(ended || (empty && text.endsWith('/')))) throw broken();
      break;
    }
    // 長さの欄のとおりに、拡張子で終わっている。拡張子が無ければ続きを読み、認証情報の名前の途中でなかったと確かめる
    if ((ended && text.length === size) || text.length >= LONGEST || /[\0-\x1f]/.test(text.slice(size))) break;
    // 欄の長さまでは、拡張子を読み終わりうるところまで。その先は、認証情報らしい語を読み終わりうるところまで
    const step = secret ? lacking(low, ENDINGS) : lacking(low, SECRET_BYTES) + (past ? 0 : SHORTEST);
    const more = await read(at + text.length, past ? step : Math.min(step, size - text.length));
    text += binary(bytesOf(more, 0, more.byteLength));
  }
  return Uint8Array.from(text.slice(0, size), (char) => char.charCodeAt(0));
}

/** 見出しを読む。4 バイトの印は確かめ終わっている。追加欄は、名前の長さを確かめてから読む */
async function readHead(read: Reader, at: number): Promise<Entry> {
  const view = await read(at + 4, 26);
  const [nameSize, extraSize] = [view.getUint16(22, true), view.getUint16(24, true)];
  const [packed, size] = [view.getUint32(14, true), view.getUint32(18, true)];
  const path = await readName(read, at + 30, nameSize, !packed && !size);
  const head = {
    name: new TextDecoder().decode(path),
    path,
    at,
    start: at + 30 + nameSize + extraSize,
    flags: view.getUint16(2, true),
    method: view.getUint16(4, true),
    crc: view.getUint32(10, true),
    packed,
    size,
  };
  // 認証情報のファイルでは、欄のつもりで中身を読まないよう、ZIP64 の値が要るときだけ、そこまでをたどる
  await widen(read, head, at + 30 + nameSize, extraSize, !isCredential(head.name));
  return head;
}

const markAt = async (read: Reader, at: number) => (await read(at, 4)).getUint32(0, true);

/** 中身の後ろに付いている控えの長さ。長さが見出しにも書いてある ZIP でだけ使う */
async function trailerSize(read: Reader, end: number, head: Entry): Promise<number> {
  const view = await read(end + 4, 12);
  if (view.getUint32(0, true) !== head.crc || view.getUint32(4, true) !== head.packed % 2 ** 32) throw broken();
  return view.getUint32(8, true) === head.size ? 16 : 24;
}

type Row = Omit<Entry, 'start'>;

/**
 * 目次を count 行だけ読む。まとめて読むと、つなぎ間違えた ZIP や印を書き換えた ZIP では、認証情報まで読んでしまう。
 * 行ごとに、中身には決して届かない最初の 30 バイトを見て、known に合うときだけ続きを読む
 */
async function readDirectory(read: Reader, from: number, count: number, known: (crc: number, nameSize: number) => boolean): Promise<{ rows: Row[]; end: number }> {
  const rows: Row[] = [];
  let at = from;
  while (rows.length < count) {
    const head = await read(at, 30);
    const nameSize = head.getUint16(28, true);
    const crc = head.getUint32(16, true);
    if (head.getUint32(0, true) !== CENTRAL || !known(crc, nameSize)) throw broken();
    const rest = await read(at + 30, 16 + nameSize);
    const extraSize = rest.getUint16(0, true);
    const path = bytesOf(rest, 16, nameSize);
    const row = {
      name: new TextDecoder().decode(path),
      path,
      crc,
      flags: head.getUint16(8, true),
      method: head.getUint16(10, true),
      packed: head.getUint32(20, true),
      size: head.getUint32(24, true),
      at: rest.getUint32(12, true),
    };
    at += 46 + nameSize;
    await widen(read, row, at, extraSize);
    rows.push(row);
    at += extraSize + rest.getUint16(2, true);
  }
  return { rows, end: at };
}

/** 目次の後ろにある終端の印と件数を確かめる。その先に何があっても読まない */
async function checkEnd(read: Reader, at: number, count: number): Promise<void> {
  const wide = (await markAt(read, at)) === END64;
  if (wide) {
    const view = await read(at, 76);
    if (u64(view, 4) !== 44 || u64(view, 32) !== count || view.getUint32(56, true) !== LOCATOR64) throw broken();
    at += 76;
  }
  const view = await read(at, 22);
  if (view.getUint32(0, true) !== END || (!wide && view.getUint16(10, true) !== count)) throw broken();
}

/** 先頭から見出しを順にたどる。末尾には触れない */
async function walk(read: Reader, total: number): Promise<Entry[]> {
  const entries: Entry[] = [];
  let at = 0;
  let mark = await markAt(read, 0);
  if (mark !== LOCAL) throw new LoadError('ZIP ファイルではないか、先頭が壊れています。Amazon から届いた Kindle.zip をそのまま入れてください。');
  while (mark === LOCAL) {
    const head = await readHead(read, at);
    if (head.flags & STREAMED && !head.packed) throw new TailNeeded('この ZIP は、中のファイルの長さが後書きになっています。');
    if (!head.method && head.packed !== head.size) throw broken();
    let end = head.start + head.packed;
    if (end > total) throw cut();
    mark = await markAt(read, end);
    if (mark === DESCRIPTOR && head.flags & STREAMED) {
      end += await trailerSize(read, end, head);
      mark = await markAt(read, end);
    }
    if (mark !== LOCAL && mark !== CENTRAL) throw broken();
    entries.push(head);
    at = end;
  }

  // たどり着いた目次と、1 件ずつ突き合わせる。1 字でも違えば、本が黙って減らないよう、ここで止める
  const known = new Set(entries.map(({ crc, path }) => `${crc} ${path.length}`));
  const { rows, end } = await readDirectory(read, at, entries.length, (crc, nameSize) => known.has(`${crc} ${nameSize}`));
  await checkEnd(read, end, entries.length);
  const listed = new Map(rows.map((row) => [row.at, row]));
  for (const entry of entries) {
    const row = listed.get(entry.at);
    if (!row || !agrees(entry, row)) throw broken();
  }
  return entries;
}

const agrees = (a: Row, b: Row) => same(a.path, b.path) && a.method === b.method
  && a.crc === b.crc && a.packed === b.packed && a.size === b.size;

/**
 * 長さが後書きの ZIP を、末尾の目次から読む。本人が確かめたときだけ通る。
 * 飛ぶ先は必ず、目次に書いてある位置と、1 つ前のファイルの終わりの両方が合ってから読む
 */
async function walkFromTail(read: Reader, total: number): Promise<Entry[]> {
  if (total < 22) throw cut();
  let end = total - 22;
  const last = await read(end, 22);
  if (last.getUint32(0, true) !== END || last.getUint16(20, true)) throw cut();
  let [count, size, from] = [last.getUint16(10, true), last.getUint32(12, true), last.getUint32(16, true)];
  if (count === 0xffff || size === FULL || from === FULL) {
    if (end < 76) throw broken();
    end -= 76;
    const wide = await read(end, 76);
    if (wide.getUint32(0, true) !== END64 || wide.getUint32(56, true) !== LOCATOR64) throw broken();
    [count, size, from] = [u64(wide, 32), u64(wide, 40), u64(wide, 48)];
  }
  if (from + size !== end || (count && (await markAt(read, from)) !== CENTRAL)) throw broken();
  const { rows: listed, end: rowsEnd } = await readDirectory(read, from, count, () => true);
  if (rowsEnd !== end) throw broken();
  listed.sort((a, b) => a.at - b.at);

  const entries: Entry[] = [];
  let at = 0;
  for (const [i, item] of listed.entries()) {
    const next = listed[i + 1]?.at ?? from;
    if (item.at !== at || (await markAt(read, at)) !== LOCAL) throw broken();
    const local = await readHead(read, at);
    const streamed = local.flags & STREAMED;
    const trailer = next - local.start - item.packed;
    if (!(streamed ? [12, 16, 20, 24] : [0]).includes(trailer)) throw broken();
    if (!same(local.path, item.path) || local.method !== item.method || streamed !== (item.flags & STREAMED)) throw broken();
    if (!streamed && !agrees(local, item)) throw broken();
    const entry = { ...item, start: local.start };
    if (streamed) await checkTrailer(read, next, trailer, entry);
    entries.push(entry);
    at = next;
  }
  if (at !== from) throw broken();
  return entries;
}

/** 控えは、印の有無と、長さが 4 バイトか 8 バイトかで 4 通り。どの形でも必ず控えの中にある最後の 12 バイトから確かめる */
async function checkTrailer(read: Reader, end: number, length: number, { name, crc, packed, size }: Entry): Promise<void> {
  const last = await read(end - 12, 12);
  const [a, b, c] = [0, 4, 8].map((at) => last.getUint32(at, true));
  if (length <= 16) {
    if (a !== crc || b !== packed || c !== size) throw broken();
    return;
  }
  if (a !== Math.floor(packed / 2 ** 32) || u64(last, 4) !== size) throw broken();
  if (isCredential(name)) return;
  const first = await read(end - 20, 8);
  if (first.getUint32(0, true) !== crc || first.getUint32(4, true) !== packed % 2 ** 32) throw broken();
}

const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  let value = n;
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  return value;
});

export function crc32(buffer: ArrayBuffer): number {
  let crc = -1;
  for (const byte of new Uint8Array(buffer)) crc = (crc >>> 8) ^ CRC[(crc ^ byte) & 0xff]!;
  return ~crc >>> 0;
}

async function unpack(blob: Blob, entry: Entry): Promise<ArrayBuffer> {
  if (entry.flags & 1) throw new LoadError('パスワード付きの ZIP は読めません。Amazon から届いた Kindle.zip をそのまま入れてください。');
  if (![0, 8].includes(entry.method)) throw new LoadError('この ZIP の圧縮方式には対応していません。Amazon から届いた Kindle.zip をそのまま入れてください。');
  if (entry.size > MAX_SIZE) throw new LoadError('ZIP の中のファイルが大きすぎて読めません。');
  if (!entry.size && !entry.crc) return new ArrayBuffer(0);
  const packed = blob.slice(entry.start, entry.start + entry.packed);
  let bytes: ArrayBuffer;
  try {
    bytes = entry.method ? await inflate(packed, entry.size) : await packed.arrayBuffer();
  } catch {
    throw broken();
  }
  if (bytes.byteLength !== entry.size || crc32(bytes) !== entry.crc) throw broken();
  return bytes;
}

/** 書いてある長さを超えて膨らんだら、そこで止める */
async function inflate(packed: Blob, size: number): Promise<ArrayBuffer> {
  const out = new Uint8Array(size);
  let at = 0;
  const reader = packed.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (at + value.length > size) {
      void reader.cancel().catch(() => {});
      throw broken();
    }
    out.set(value, at);
    at += value.length;
  }
  if (at !== size) throw broken();
  return out.buffer;
}

/** 認証情報とフォルダを除いた、中のファイルの一覧。中身は bytes() を呼ぶまで読まない */
export async function openZip(blob: Blob, { tail = false } = {}): Promise<ZipFile[]> {
  const read = readerOf(blob);
  const entries = await (tail ? walkFromTail : walk)(read, blob.size);
  return entries.filter(({ name }) => !isCredential(name) && !/[\\/]$/.test(name))
    .map((entry) => ({ name: entry.name, bytes: () => unpack(blob, entry) }));
}
