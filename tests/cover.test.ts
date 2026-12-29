import { IDBFactory } from 'fake-indexeddb';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beforeEach, test } from 'node:test';
import type { Book } from '../src/core/types.ts';

const quiet = { addEventListener() {} };
Object.assign(globalThis, { BroadcastChannel: undefined, indexedDB: new IDBFactory(), document: { hidden: false, ...quiet }, ...quiet });
const { store } = await import('../src/core/store.ts');
const { Database } = await import('../src/core/db.ts');
const { loadFiles, coverId, splitCovers, filesFromDrop } = await import('../src/core/load.ts');
const { coverState, onCovers, PACE, pauseCovers, retryCovers, startCovers, useCovers, wish } = await import('../src/cover/real.ts');
const { readPicture } = await import('../src/cover/image.ts');
const { prefs } = await import('../src/core/prefs.ts');
const { timeText } = await import('../src/core/text.ts');

Object.assign(PACE, { gap: 1, cinii: 1, library: 1, nap: 30, longest: 60 });

// --- 通信のまね。何も答えを決めていない先は、Amazon と Open Library の「無い」と同じ 1×1 の画像を返す
const jpeg = (mark: string) => new Blob([Uint8Array.of(0xff, 0xd8, 0xff), mark.padEnd(2000, '.')], { type: 'image/jpeg' });
const nothing = () => new Response(new Blob(['GIF89a'], { type: 'image/gif' }));
const cinii = (...items: object[]) => Response.json({ '@graph': [{ items }] });
type Answer = (url: string) => Response | undefined;
let asked: string[] = [];
let answer: Answer = () => undefined;
let most = 0;
let now = 0;
globalThis.fetch = (async (url: string, { signal }: RequestInit) => {
  asked.push(url);
  most = Math.max(most, ++now);
  await new Promise((resolve) => setTimeout(resolve, 2));
  now--;
  signal!.throwIfAborted();
  return answer(url) ?? (url.includes('ci.nii.ac.jp') ? cinii() : url.includes('openbd') ? Response.json([null]) : nothing());
}) as typeof fetch;

const asin = (n: number) => `B0COVER${String(n).padStart(3, '0')}`;
const book = (id: string, more: Partial<Book> = {}): Book => ({ id, title: `架空の本 ${id}`, authors: ['架空 花子'], genre: 'novel', pages: 120, added: 0, seq: 0, ...more });
const load = (...books: Book[]) => store.import({ books: books.map((one, seq) => ({ ...one, seq })), notes: new Map(), shelves: [] });
const settled = (stage = 'idle') => new Promise<void>((resolve) => {
  if (coverState().stage === stage) return resolve();
  const off = onCovers((state) => {
    if (state.stage !== stage) return;
    off();
    resolve();
  });
});
const until = async (done: () => boolean, message: string) => {
  for (let i = 0; i < 200 && !done(); i++) await new Promise((resolve) => setTimeout(resolve, 5));
  assert.ok(done(), message);
};
const text = async (id: string) => (await (await store.cover(id, true))?.text())?.slice(3).replace(/\.+$/, '');
const numberIn = (url: string) => url.match(/\/P\/([^.]+)/)?.[1];
startCovers();

beforeEach(async () => {
  await store.erase();
  [asked, most, answer] = [[], 0, () => undefined];
  useCovers(true);
});

test('デモの本棚では、設定が入っていても、頼まれても、1 度も通信しない', async () => {
  wish(store.items.map(({ id }) => id));
  await retryCovers();
  await store.resetDemo();
  await new Promise((resolve) => setTimeout(resolve, 40));
  assert.deepEqual([asked, coverState().stage, store.items.length], [[], 'off', 112]);
});

test('画面に出ている本、お気に入り、棚の順に集め、同時に頼む数を抑える', async () => {
  answer = (url) => new Response(jpeg(numberIn(url)!));
  pauseCovers(true);
  await load(...Array.from({ length: 30 }, (_, n) => book(asin(n))));
  await store.set(asin(20), { fav: true });
  assert.deepEqual([asked, coverState().stage], [[], 'paused']);
  const painted: string[] = [];
  const off = store.onChange(({ ids, art }) => { if (art) painted.push(...ids!); });
  wish([asin(28), asin(29)]);
  pauseCovers(false);
  await settled();
  off();
  assert.deepEqual(asked.slice(0, 4).map(numberIn), [asin(28), asin(29), asin(20), asin(0)]);
  assert.equal(asked.length, 30, '1 冊に 1 回');
  assert.ok(most <= PACE.steady + 2, `同時に ${most} 本`);
  assert.deepEqual([painted.length, new Set(painted).size, store.get(asin(7))?.image, await text(asin(7))], [30, 30, 'web', asin(7)]);
  assert.deepEqual(coverState(), { stage: 'idle', total: 30, found: 30, missed: 0, failed: 0 });
});

test('大きい画像、小さい画像、Open Library、書名で引いた ISBN の順に探す。どこにも無い本は、頼まれるまで二度と探さない', async () => {
  const isbn = '9784000000017';
  answer = (url) => {
    if (url.includes(`${asin(1)}.09.LZZZZZZZ`)) return new Response(jpeg('小さい画像'));
    if (url.includes(`openlibrary.org/b/isbn/${isbn}-L`)) return new Response(jpeg('Open Library'));
    if (url.includes('4000000020.09._SCRM')) return new Response(jpeg('書名から'));
    if (url.includes('/ncid/BA1.json')) return Response.json({ '@graph': [{ 'dc:title': '書名だけの本', 'dcterms:extent': '321p' }] });
    if (url.includes(encodeURIComponent('書名だけの本'))) {
      return cinii({ '@id': 'https://ci.nii.ac.jp/ncid/BA0', title: '書名だけの本 続編', 'dcterms:hasPart': [{ '@id': `urn:isbn:${isbn}` }] },
        { '@id': 'https://ci.nii.ac.jp/ncid/BA1', title: '書名だけの本', 'dcterms:hasPart': [{ '@id': 'urn:isbn:4000000020' }] });
    }
    return undefined;
  };
  await load(book(asin(1)), book(isbn), book('T:x', { title: '書名だけの本', pages: 0 }), book(asin(2)));
  await settled();
  assert.deepEqual(await Promise.all([asin(1), isbn, 'T:x'].map(text)), ['小さい画像', 'Open Library', '書名から']);
  assert.deepEqual(coverState(), { stage: 'idle', total: 4, found: 3, missed: 1, failed: 0 });
  await until(() => store.get('T:x')?.pages === 321, '書名で引いたついでに、ページ数の空欄が埋まる');
  assert.equal(store.get(asin(2))?.image, '');

  const before = asked.length;
  await store.open('demo');
  await store.open('mine');
  await store.set(asin(2), { memo: '触っても探し直さない' });
  assert.deepEqual([asked.length, coverState().missed], [before, 1], '開き直しても、見つからなかった印が残る');
  answer = (url) => (numberIn(url) === asin(2) ? new Response(jpeg('後から出た')) : undefined);
  await retryCovers();
  await settled();
  assert.deepEqual([await text(asin(2)), coverState().missed], ['後から出た', 0]);
});

test('ISBN の本のページ数は、openBD にまとめて 1 回で聞く。本人が入れた値は変えない', async () => {
  const isbns = ['9784000000017', '9784000000024', '9784000000031'];
  const pages = (isbn: string, n: string) => ({ summary: { isbn, title: 'x' }, onix: { DescriptiveDetail: { Extent: [{ ExtentType: '11', ExtentUnit: '03', ExtentValue: n }] } } });
  answer = (url) => (url.includes('openbd') ? Response.json([pages(isbns[0]!, '200'), null]) : new Response(jpeg('x')));
  pauseCovers(true);
  await load(...isbns.map((isbn) => book(isbn, { pages: 0 })), book(asin(1), { pages: 0 }));
  await store.set(isbns[2]!, { pages: 999 });
  pauseCovers(false);
  await settled();
  await until(() => store.get(isbns[0]!)?.pages === 200, 'openBD のページ数が入る');
  assert.deepEqual([...isbns, asin(1)].map((id) => store.get(id)?.pages), [200, 0, 999, 0]);
  assert.deepEqual(asked.filter((url) => /openbd|ci\.nii/.test(url)), [`https://api.openbd.jp/v1/get?isbn=${isbns.slice(0, 2).join()}`], 'ASIN の本のページ数のためには、どこにも聞かない');
});

test('自分で選んだ画像と装丁には触れず、探しもしない。外せば本物に戻り、選び直せばまた本人のものになる', async () => {
  answer = (url) => new Response(jpeg(numberIn(url)!));
  pauseCovers(true);
  await load(book(asin(1)), book(asin(2)), book(asin(3)));
  await store.set(asin(1), { image: 'v1' }, jpeg('自分の画像'));
  await store.set(asin(2), { design: 4 });
  pauseCovers(false);
  await settled();
  assert.deepEqual(asked.map(numberIn), [asin(3)]);
  await retryCovers();
  assert.deepEqual([store.get(asin(1))?.image, store.get(asin(2))?.image, store.get(asin(2))?.design], ['v1', '', 4]);
  // 本物の表紙に戻す
  await store.update(asin(1), ({ image: _, ...note }) => note, null);
  await settled();
  assert.deepEqual([store.get(asin(1))?.image, await text(asin(1))], ['web', asin(1)]);
  await store.set(asin(1), { image: 'v2' }, jpeg('選び直した画像'));
  assert.equal(store.get(asin(1))?.image, 'v2');
  assert.match(await (await store.cover(asin(1)))!.text(), /選び直した画像/);
  assert.equal(await text(asin(1)), asin(1), '自動の表紙は、別の表に残っている');
  // 本物の表紙を外す（装丁を選んだことにする）
  await store.set(asin(3), { design: 2 });
  assert.equal(store.get(asin(3))?.image, '');
  const backup = JSON.parse(await store.backup());
  assert.deepEqual(Object.keys(backup.covers), [asin(1)], 'バックアップに入るのは、本人の画像だけ');
});

test('つながらないあいだは、見つからなかったことにせず、つながったら続きを集める', async () => {
  let down = true;
  answer = (url) => {
    if (down) throw new TypeError('Failed to fetch');
    return new Response(jpeg(numberIn(url)!));
  };
  await load(...Array.from({ length: 12 }, (_, n) => book(asin(n))));
  await settled('wait');
  const tried = asked.length;
  assert.ok(tried < 12, `休む前に ${tried} 回だけ`);
  assert.equal(coverState().missed, 0);
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.ok(asked.length <= tried + 3, '休み明けは 1 冊ずつ確かめる');
  down = false;
  await settled();
  assert.deepEqual(coverState(), { stage: 'idle', total: 12, found: 12, missed: 0, failed: 0 });
});

test('混んでいて断られた本だけは、無かったことにせず、ほかの本を先に終える', async () => {
  answer = (url) => (numberIn(url) === asin(1) ? new Response('', { status: 503 }) : numberIn(url) ? new Response(jpeg('x')) : undefined);
  await load(...Array.from({ length: 6 }, (_, n) => book(asin(n))));
  await settled();
  assert.deepEqual(coverState(), { stage: 'idle', total: 6, found: 5, missed: 0, failed: 1 });
  answer = () => new Response(jpeg('x'));
  await retryCovers();
  await settled();
  assert.equal(coverState().found, 6);
});

test('一時停止・設定を切る・消去で止まり、届きかけの表紙を、消した本棚に書かない', async () => {
  answer = (url) => new Response(jpeg(numberIn(url)!));
  await load(...Array.from({ length: 20 }, (_, n) => book(asin(n))));
  await new Promise<void>((resolve) => { const off = onCovers(({ found }) => { if (found > 2) { off(); resolve(); } }); });
  useCovers(false);
  await new Promise((resolve) => setTimeout(resolve, 15));
  const stopped = asked.length;
  await new Promise((resolve) => setTimeout(resolve, 15));
  assert.deepEqual([asked.length, coverState().stage, prefs.covers], [stopped, 'off', false]);
  assert.ok(stopped < 20);
  useCovers(true);
  await store.erase();
  await new Promise((resolve) => setTimeout(resolve, 15));
  assert.deepEqual([store.library, coverState().stage], ['demo', 'off']);
  const { art, misses, books } = await (await Database.open('kindle-shelf-mine')).load();
  assert.deepEqual([art, misses, books], [[], [], []]);
});

test('版 1 の本棚を開くと、本・記録・棚・表紙を残したまま、足りない表だけが増える', async () => {
  const cover = jpeg('前からの画像');
  const old = await new Promise<IDBDatabase>((resolve) => {
    const request = indexedDB.open('old', 1);
    request.onupgradeneeded = () => { for (const table of ['books', 'notes', 'shelves', 'covers', 'meta']) request.result.createObjectStore(table, ['books', 'shelves'].includes(table) ? { keyPath: 'id' } : undefined); };
    request.onsuccess = () => resolve(request.result);
  });
  const tx = old.transaction(['books', 'notes', 'shelves', 'covers', 'meta'], 'readwrite');
  tx.objectStore('books').put(book(asin(1)));
  tx.objectStore('notes').put({ memo: '残ってほしいメモ', image: 'v1' }, asin(1));
  tx.objectStore('shelves').put({ id: 's', name: '棚', seq: 0 });
  tx.objectStore('covers').put(cover, asin(1));
  tx.objectStore('meta').put(7, 'rev');
  await new Promise((resolve) => { tx.oncomplete = resolve; });
  old.close();
  const db = await Database.open('old');
  const { books, notes, shelves, rev, art } = await db.load();
  assert.deepEqual([books.length, notes.get(asin(1))?.memo, shelves[0]?.name, rev, art], [1, '残ってほしいメモ', '棚', 7, []]);
  assert.equal((await db.cover(asin(1)))?.size, cover.size);
  assert.equal(await db.keep(asin(1), jpeg('x')), true);
  assert.equal(await db.keep('B0NOWHERE0', jpeg('x')), false, '本棚に無い本の表紙はしまわない');
  assert.equal(await db.rev(), 7, '自動の表紙では、版が進まない');
});

test('表紙フォルダ: 番号が名前の画像だけを開き、合う本に付ける', async () => {
  const names: [string, string][] = [
    ['B0COVER001.jpg', 'B0COVER001'], ['b0cover001.JPEG', 'B0COVER001'], ['B0COVER001.01.LZZZZZZZ.jpg', 'B0COVER001'], ['978-4-00-000001-7.png', '9784000000017'], ['4000000012.webp', '9784000000017'],
    ['4-00-000001-2_表.jpg', '9784000000017'], ['photo.jpg', ''], ['4000000013.jpg', ''], ['20230101120000.jpg', ''], ['B0COVER0012.jpg', ''], ['B0COVER001.txt', ''], ['B0COVER001', ''],
  ];
  for (const [name, id] of names) assert.equal(coverId(name), id, name);

  const file = (name: string, data: BlobPart, path = '') => Object.defineProperty(new File([data], name), 'webkitRelativePath', { value: path });
  const secret = file('B0COVER009.jpg', 'x', 'Kindle/Credentials/B0COVER009.jpg');
  const { covers, pictures, others } = splitCovers([file('B0COVER001.jpg', jpeg('a')), file('photo.jpg', 'x'), secret, file('Kindle.zip', 'PK')]);
  assert.deepEqual([[...covers.keys()], pictures, others.map(({ name }) => name)], [['B0COVER001'], 3, ['Kindle.zip']], '認証情報らしい道筋の中は、画像でも開かない');

  // 選んだフォルダに混ざる関係のないファイルは無視し、同じ本の画像が 2 枚あっても 1 枚と数える
  const chosen = splitCovers([file('B0COVER001.jpg', 'x', '表紙/B0COVER001.jpg'), file('B0COVER001.png', 'x', '表紙/B0COVER001.png'), file('.DS_Store', 'x', '表紙/.DS_Store'), file('Thumbs.db', 'x', '表紙/Thumbs.db')]);
  assert.deepEqual([chosen.covers.size, chosen.pictures, chosen.others], [1, 1, []]);

  const entry = (one: File) => ({ isDirectory: false, name: one.name, file: (done: (file: File) => void) => (coverId(one.name) ? done(one) : assert.fail(`${one.name} を開いた`)) });
  const folder = (...files: File[]) => {
    const batches = [files.map(entry), []];
    return { kind: 'file', webkitGetAsEntry: () => ({ isDirectory: true, createReader: () => ({ readEntries: (done: (list: unknown[]) => void) => done(batches.shift()!) }) }), getAsFile: () => null };
  };
  const dropped = await filesFromDrop({ items: [folder(file('photo.jpg', 'x'), file('B0COVER001.jpg', jpeg('a')), file('memo.txt', 'x'))] } as unknown as DataTransfer);
  assert.deepEqual(dropped.map(({ name }) => name), ['B0COVER001.jpg']);

  assert.equal((await readPicture(file('a.jpg', '\u0089PNG だと名乗る文字')))?.type, undefined, '名前ではなく中身で確かめる');
  assert.equal((await readPicture(jpeg('a')))?.type, 'image/jpeg');
  assert.equal((await readPicture(new Blob(['RIFF1234WEBPVP8 '])))?.type, 'image/webp');

  answer = (url) => new Response(jpeg(numberIn(url)!));
  await load(book('B0COVER001'), book('B0COVER002'));
  await store.set('B0COVER001', { memo: 'メモ' });
  await settled();
  assert.equal(await store.setCovers(new Map([['B0COVER001', jpeg('フォルダから')], ['B0NOWHERE0', jpeg('x')]])), 1);
  const { image, memo } = store.get('B0COVER001')!;
  assert.ok(image && image !== 'web' && memo === 'メモ');
  assert.match(await (await store.cover('B0COVER001'))!.text(), /フォルダから/);
});

test('累計読書時間は、足し込まれ、差分の取り込みとバックアップの行き来で残る', async () => {
  useCovers(false);
  await load(book(asin(1)), book(asin(2)));
  await Promise.all([store.addMinutes(asin(1), 25), store.addMinutes(asin(1), 15)]);
  await load(book(asin(1), { title: '別の書名' }), book(asin(3)));
  assert.equal(store.get(asin(1))?.minutes, 40);
  const saved = await store.backup();
  await store.addMinutes(asin(1), 5);
  const restore = async (text: string) => store.import(await loadFiles([new File([text], 'kindle-shelf-2026-01-01.json')]));
  await restore(saved);
  assert.equal(store.get(asin(1))?.minutes, 45, '手元の記録が勝つ');
  await store.erase();
  await restore(saved);
  assert.deepEqual([asin(1), asin(2)].map((id) => store.get(id)?.minutes), [40, 0]);
  await store.erase();
  await restore(saved.replace('"minutes":40', '"minutes":"たくさん"'));
  assert.equal(store.get(asin(1))?.minutes, 0, '数でない値は通さない');
  assert.deepEqual([0, 5, 60, 85].map(timeText), ['0 分', '5 分', '1 時間', '1 時間 25 分']);
});

test('公開版の CSP は、書誌と表紙の先のほかを許していない', () => {
  const allowed = readFileSync('vite.config.ts', 'utf8').match(/connect-src 'self' ([^"]+)"/)![1]!.split(' ');
  assert.deepEqual(allowed, ['https://api.openbd.jp', 'https://ci.nii.ac.jp', 'https://images-na.ssl-images-amazon.com', 'https://covers.openlibrary.org', 'https://archive.org', 'https://*.us.archive.org']);
  const used = [...readFileSync('src/core/lookup.ts', 'utf8').matchAll(/'(https:\/\/[^/']+)/g)].map(([, host]) => host!);
  assert.equal(used.length, 4);
  for (const host of used) assert.ok(allowed.includes(host), host);
});
