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
const { classLeft, coverState, onCovers, PACE, pauseCovers, retryCovers, startCovers, useCovers, wish } = await import('../src/cover/real.ts');
const { readPicture } = await import('../src/cover/image.ts');
const { prefs } = await import('../src/core/prefs.ts');
const { timeText } = await import('../src/core/text.ts');
const { lookup } = await import('../src/core/lookup.ts');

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
/** ndc は、分類をもう調べた印。表紙のテストに、分類の照会を混ぜない */
const book = (id: string, more: Partial<Book> = {}): Book => ({ id, title: `架空の本 ${id}`, authors: ['架空 花子'], genre: 'novel', ndc: '', pages: 120, added: 0, seq: 0, ...more });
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

for (const [version, more] of [[1, []], [2, ['art', 'misses']]] as const) test(`版 ${version} の本棚を開くと、本・記録・棚・表紙を残したまま、足りない表だけが増える`, async () => {
  const cover = jpeg('前からの画像');
  const old = await new Promise<IDBDatabase>((resolve) => {
    const request = indexedDB.open(`old${version}`, version);
    request.onupgradeneeded = () => { for (const table of ['books', 'notes', 'shelves', 'covers', 'meta', ...more]) request.result.createObjectStore(table, ['books', 'shelves'].includes(table) ? { keyPath: 'id' } : undefined); };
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
  const db = await Database.open(`old${version}`);
  const { books, notes, shelves, rev, art, looks } = await db.load();
  assert.deepEqual([books.length, notes.get(asin(1))?.memo, shelves[0]?.name, rev, art, looks.size], [1, '残ってほしいメモ', '棚', 7, [], 0]);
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

// --- 図書館の分類（NDC）
const plain = (id: string, title: string, more: Partial<Book> = {}) => book(id, { title, kinds: ['文学・フィクション'], ndc: undefined, ...more });
const catalog = (ncid: string, title: string) => cinii({ '@id': `https://ci.nii.ac.jp/ncid/${ncid}`, title });
const record = (ndc: string, more = {}) => Response.json({ '@graph': [{ 'dc:title': '架空の書誌', 'dc:subject': ['NDLC:KH1', `NDC9:${ndc}`], ...more }] });
const library = () => asked.filter((url) => url.includes('ci.nii.ac.jp')).map((url) => decodeURIComponent(url));
const genre = (id: string) => store.get(id)?.genre;

test('棚を決めきれない本だけ、表紙のあとで NDC を調べて棚を直す。本人が選んだ棚は変えず、調べもしない', async () => {
  answer = (url) => {
    if (numberIn(url)) return new Response(jpeg('x'));
    if (url.includes('/ncid/BA1.json')) return record('491.6');
    if (url.includes('/ncid/BA2.json')) return record('210.4');
    if (url.includes(encodeURIComponent('架空の庭'))) return catalog('BA1', '架空の庭 : 副題');
    if (url.includes(encodeURIComponent('架空の橋'))) return catalog('BA2', '架空の橋');
    return undefined;
  };
  pauseCovers(true);
  await load(plain(asin(1), '架空の庭'), plain(asin(2), '架空の橋'), plain(asin(3), '架空の橋 2'), plain(asin(4), '架空の窓'),
    plain(asin(5), '架空の星 (ハヤカワ文庫SF)'), plain(asin(6), '架空の帳簿', { kinds: ['ビジネス・経済'] }), plain(asin(7), '架空の坂'));
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((n) => genre(asin(n))), ['novel', 'novel', 'novel', 'novel', 'sf', 'business', 'novel']);
  await store.set(asin(7), { genre: 'comic', memo: '自分で選んだ棚' });
  assert.equal(classLeft(), 0, '止めているあいだは調べない');
  pauseCovers(false);
  await until(() => genre(asin(1)) === 'science' && genre(asin(3)) === 'society', 'NDC で棚が直る');
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((n) => genre(asin(n))), ['science', 'society', 'society', 'novel', 'sf', 'business', 'comic']);
  assert.deepEqual([classLeft(), coverState().found], [0, 7]);
  assert.ok(asked.findIndex((url) => url.includes('ci.nii')) >= 7, '表紙が先');
  assert.equal(library().filter((url) => url.includes('架空の橋')).length, 1, '同じシリーズは 1 回だけ聞く');
  assert.ok(!library().some((url) => /星|帳簿|坂|自分で/.test(url)), '決まっている本と、本人が選んだ本のことは送らない');

  const before = asked.length;
  await store.open('demo');
  await store.open('mine');
  await store.set(asin(4), { memo: '触っても調べ直さない' });
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(asked.length, before, '分類の無かった本も、二度は聞かない');
  // 本人が選んだ棚に NDC が届いても変わらない。選ぶのをやめれば、NDC の棚になる
  await store.fillBooks(new Map([[asin(7), { ndc: '007.64' }]]));
  assert.deepEqual([genre(asin(7)), store.get(asin(7))?.memo], ['comic', '自分で選んだ棚']);
  await store.update(asin(7), ({ genre: _, ...note }) => note);
  assert.equal(genre(asin(7)), 'tech');
  const saved = JSON.parse(await store.backup());
  assert.deepEqual([saved.books[0].kinds, saved.books[0].ndc, saved.books[3].ndc], [['文学・フィクション'], '491.6', '']);
});

test('分類のサイトにつながらなくても、棚はそのまま使え、無かったことにはしない。取得を切れば調べない', async () => {
  answer = (url) => {
    if (numberIn(url)) return new Response(jpeg('x'));
    throw new TypeError('Failed to fetch');
  };
  await load(plain(asin(1), '架空の庭'), plain(asin(2), '架空の橋'));
  await until(() => library().length >= 2 && classLeft() === 0, '1 冊に 1 回だけ試す');
  assert.deepEqual([coverState(), genre(asin(1))], [{ stage: 'idle', total: 2, found: 2, missed: 0, failed: 0 }, 'novel'], '表紙の失敗には数えない');
  assert.ok(store.needsClass(asin(1)), '次に開いたときに、また調べる');
  await store.erase();
  asked = [];
  useCovers(false);
  await load(plain(asin(3), '架空の窓'));
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.deepEqual([asked, classLeft()], [[], 0]);
});

test('分類を調べるのは、表紙が全部済んでから。分類のサイトだけが止まっても、表紙は待たせない', async () => {
  let down = true;
  answer = (url) => numberIn(url) ? new Response(jpeg('x')) : down ? new Response('', { status: 429 }) : url.includes('/ncid/') ? record('410') : catalog('BA1', new URL(url).searchParams.get('title')!);
  Object.assign(PACE, { gap: 40, nap: 5, longest: 5 }); // 間隔を空けて、1 冊届いてから次を頼むまでのすきまを作る
  await load(...[...'甲乙丙丁戊己庚'].map((name, n) => plain(asin(n), `架空の庭${name}`)));
  await until(() => library().length >= 6, 'つながらなくても、間を空けて次の本を試す');
  assert.ok(asked.findIndex((url) => url.includes('ci.nii')) > asked.findLastIndex((url) => numberIn(url)), '表紙が全部済んでから');
  PACE.nap = PACE.longest = 60_000;
  await until(() => library().length >= 7, '長く休みはじめる');
  await store.import({ books: [book(asin(20))], notes: new Map(), shelves: [] });
  await until(() => coverState().found === 8, '分類が休んでいるあいだも、新しい本の表紙は届く');
  assert.equal(coverState().stage, 'idle');
  // 再取得を頼まれたら、休むのをやめて、答えの無かった本をまた聞く
  down = false;
  Object.assign(PACE, { gap: 1, nap: 30, longest: 60 });
  await retryCovers();
  await until(() => [...'甲乙丙丁戊己庚'].every((_, n) => genre(asin(n)) === 'science'), 'つながれば、残りも直る');
});

test('分類は、同じシリーズの本だけに分ける。書名を直した本の番号を、よその本に付けない', async () => {
  let first = true;
  answer = (url) => {
    if (numberIn(url)) return new Response(jpeg('x'));
    if (url.includes('/ncid/')) return record(url.includes('BA1') ? '491.6' : '210.4');
    if (url.includes(encodeURIComponent('架空の橋')) && first) return first = false, new Response('', { status: 500 });
    if (url.includes(encodeURIComponent('架空の坂〈1〉'))) return catalog('BA2', '架空の坂〈1〉');
    if (/title=([^&]+)/.exec(url)?.[1] === encodeURIComponent('架空の丘') || url.includes(encodeURIComponent('架空の岸'))) return catalog('BA1', url.includes(encodeURIComponent('丘')) ? '架空の丘' : '架空の岸');
    return url.includes(encodeURIComponent('架空の庭')) ? catalog('BA1', '架空の庭') : url.includes(encodeURIComponent('架空の橋')) ? catalog('BA2', '架空の橋') : undefined;
  };
  pauseCovers(true);
  await load(plain(asin(1), '書名の記録がない本', { authors: [] }), plain(asin(2), '書名の記録がない本', { authors: [] }), plain(asin(3), '架空の橋 1'), plain(asin(4), '架空の橋 2'), plain(asin(5), '架空の坂〈1〉'), plain(asin(6), '架空の坂〈2〉'),
    plain(asin(7), '架空の丘2'), plain(asin(8), '架空の丘'), plain(asin(9), '架空の岸 1 はじまりの章'), plain(asin(10), '架空の岸 2 おわりの章'));
  await store.set(asin(1), { title: '架空の庭' });
  pauseCovers(false);
  await until(() => classLeft() === 0 && genre(asin(1)) === 'science', '調べ終わる');
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => genre(asin(n))), ['science', 'novel', 'society', 'society', 'society', 'society'], '1 巻で失敗しても、2 巻で分かれば両方に付く');
  assert.deepEqual([7, 8, 9, 10].map((n) => genre(asin(n))), ['novel', 'science', 'science', 'science'], '「2」で見つからなくても、1 巻まで無かったことにはしない');
  assert.deepEqual(['坂', '岸'].map((name) => library().filter((url) => url.includes(`架空の${name}`)).length), [1, 1], '巻数の書き方や副題が違っても、シリーズで 1 回だけ聞く');
});

test('「書誌を再検索」で書名だけが同じ別の著者の本しか無ければ、その分類は使わない', async () => {
  const found = (creator: string) => Response.json({ '@graph': [{ '@id': 'https://ci.nii.ac.jp/ncid/BA1', 'dc:title': '架空の庭', 'dc:creator': creator, 'dc:subject': ['NDC9:159.4'] }] });
  const ask = async (author: string) => {
    const result = await lookup(asin(1), '架空の庭', author, new AbortController().signal);
    return result.state === 'found' ? [result.candidates.length, result.ndc] : result.state;
  };
  answer = (url) => url.includes('/ncid/') ? found('別人 太郎') : url.includes('ci.nii') ? (url.includes('author=') ? undefined : catalog('BA1', '架空の庭')) : undefined;
  assert.deepEqual([await ask('架空 花子'), await ask('')], [[1, ''], [1, '']]);
  answer = (url) => url.includes('/ncid/') ? found('架空 花子') : url.includes('ci.nii') ? catalog('BA1', '架空の庭') : undefined;
  assert.deepEqual(await ask('架空 花子'), [1, '159.4']);
});

test('前の版で保存した本も、開いただけで新しい決まりの棚に並ぶ。本人が選んだ棚は動かない', async () => {
  useCovers(false);
  const old = (n: number, title: string, was: Book['genre']) => { const { ndc: _, ...rest } = book(asin(n), { title, genre: was }); return rest as Book; };
  await load(old(1, '架空オーヴァドライヴ (ハヤカワブンコエスエフ)', 'mystery'), old(2, '図解 架空の病理学の話', 'comic'), old(3, '架空物語 3', 'comic'), old(4, '架空の日本史', 'mind'),
    old(5, '架空の庭', 'mind'), old(6, '架空の経営学', 'mind'), old(7, '図解 架空の統計学', 'comic'));
  await store.set(asin(7), { genre: 'life' });
  await store.open('demo');
  await store.open('mine');
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((n) => genre(asin(n))), ['sf', 'science', 'comic', 'society', 'mind', 'business', 'life']);
  // 取り込み直すと、保存していなかった売り場の名前だけが補われる
  await load({ ...old(5, '架空の庭', 'business'), kinds: ['ビジネス・経済'] }, { ...old(7, '図解 架空の統計学', 'science'), kinds: ['科学・数学'] });
  assert.deepEqual([genre(asin(5)), genre(asin(7)), store.items.length], ['business', 'life', 7]);
});

test('公開版の CSP は、書誌と表紙の先のほかを許していない', () => {
  const allowed = readFileSync('vite.config.ts', 'utf8').match(/connect-src 'self' ([^"]+)"/)![1]!.split(' ');
  assert.deepEqual(allowed, ['https://api.openbd.jp', 'https://ci.nii.ac.jp', 'https://images-na.ssl-images-amazon.com', 'https://covers.openlibrary.org', 'https://archive.org', 'https://*.us.archive.org']);
  const used = [...readFileSync('src/core/lookup.ts', 'utf8').matchAll(/'(https:\/\/[^/']+)/g)].map(([, host]) => host!);
  assert.equal(used.length, 4);
  for (const host of used) assert.ok(allowed.includes(host), host);
});
