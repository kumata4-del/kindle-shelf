import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeBackup } from '../src/core/backup.ts';
import { demoLibrary } from '../src/core/demo.ts';
import { pickGenre } from '../src/core/genres.ts';
import { splitAuthors } from '../src/core/kindle.ts';
import { filesFromDrop, loadFiles } from '../src/core/load.ts';
import { planMerge, type Library } from '../src/core/merge.ts';
import { toItem } from '../src/core/query.ts';
import { isDay, parseDate, toIsbn10, toIsbn13 } from '../src/core/text.ts';
import { GENRES, LoadError, type Note } from '../src/core/types.ts';
import { CREDENTIALS, kindleSources, makeZip, SECRET } from './zip-maker.ts';

const file = (name: string, data: string | Buffer) => new File([data as BlobPart], name);
const zip = (count: number, from = 0) => file('Kindle.zip', makeZip(kindleSources(count, from)).bytes);
const empty: Library = { books: [], notes: new Map(), shelves: [] };
const apply = (library: Library, plan: ReturnType<typeof planMerge>): Library => {
  const books = new Map(library.books.map((book) => [book.id, book]));
  for (const book of [...plan.filled, ...plan.added]) books.set(book.id, book);
  return { books: [...books.values()], notes: new Map([...library.notes, ...plan.notes]), shelves: [...library.shelves, ...plan.shelves] };
};

test('合成 Kindle.zip から、買った本だけを書名・著者・ジャンル・評価・既読つきで読む', async () => {
  const { books, notes } = await loadFiles([zip(8)]);
  assert.equal(books.length, 8);
  assert.deepEqual(books[0], { id: 'B0TEST0000', title: '架空の本 0', authors: ['架空 太郎0'], authorYomi: 'カクウ タロウア', genre: 'mystery', kinds: ['Mystery, Thriller & Suspense'], pages: 0, added: Date.UTC(2020, 0, 1), seq: 0, rating: 4 }, '期限の切れた★5 ではなく、いまの★4');
  assert.deepEqual(books.slice(0, 4).map(({ genre }) => genre), ['mystery', 'business', 'life', 'sf']);
  assert.deepEqual(books.slice(0, 3).map(({ rating, status }) => [rating, status]), [[4, undefined], [undefined, 'done'], [undefined, undefined]]);
  assert.equal(notes.size, 0, '取り込んだ値を、本人の記録に混ぜない');
});

test('分かれた ZIP・解凍したフォルダ・単独の CSV でも同じに読む。認証情報のファイルは開かない', async () => {
  const whole = await loadFiles([zip(8)]);
  const sources = kindleSources(8);
  const opened: string[] = [];
  const loose = [...sources, { name: 'Kindle.Devices/Networks.csv', data: SECRET }].map(({ name, data }) => {
    const one = file(name.split('/').pop()!, data as string);
    for (const how of ['arrayBuffer', 'text', 'slice', 'stream'] as const) {
      const real = one[how] as (...args: unknown[]) => unknown;
      Object.defineProperty(one, how, { value: (...args: unknown[]) => (opened.push(one.name), real.apply(one, args)) });
    }
    return one;
  });
  assert.deepEqual(await loadFiles(loose), { ...whole, skipped: 2 });
  assert.ok(!opened.some((name) => /credential|networks/i.test(name)), opened.join());
  const parts = [sources.slice(0, 5), sources.slice(5)].map((part, i) => file(`Kindle-${i + 1}.zip`, makeZip(part).bytes));
  assert.deepEqual(await loadFiles(parts), whole);
  await assert.rejects(loadFiles([file(CREDENTIALS.split('/').pop()!, SECRET)]), /認証情報/);

  // 「解凍したフォルダを選ぶ」からは、フォルダの中の道筋つきで渡される
  const picked = loose.map((one, i) => Object.defineProperty(one, 'webkitRelativePath', { value: `Kindle/${i}/${one.name}` }));
  const other = (name: string, data = '') => Object.defineProperty(file(name, data), 'webkitRelativePath', { value: `Kindle/${name}` });
  assert.deepEqual(await loadFiles([...picked, other('memo.xlsx', 'PK'), other('photos.zip'), other('a.zip.001')]), whole, '無関係なファイルが混ざっていても読む');
  opened.length = 0;
  await assert.rejects(loadFiles(picked.filter(({ name }) => /networks|credential/i.test(name))), /このフォルダには/);
  assert.deepEqual(opened, [], '本の一覧の無いフォルダでは、どのファイルも開かない');
});

test('一覧の CSV と JSON を、見出しの表記ゆれごと読む', async () => {
  const csv = '\uFEFF書名,著者,ISBN,ページ数,評価,読了,ジャンル,メモ,巻\r\n"架空の港, 上",港 一郎; 港 二郎,4-00-000000-4,320,★★★★☆,済,ミステリー,"改行\r\nあり",\r\n連載もの,作者(著),,,,,,,3\r\n連載もの,作者(著),,,,,,,4\r\n';
  const { books, notes } = await loadFiles([file('books.csv', csv)]);
  assert.deepEqual(books.map(({ title, authors, pages, genre }) => [title, authors, pages, genre]), [
    ['架空の港, 上', ['港 一郎', '港 二郎'], 320, 'mystery'], ['連載もの 3', ['作者'], 0, 'none'], ['連載もの 4', ['作者'], 0, 'none'],
  ]);
  assert.deepEqual(notes.get(books[0]!.id), { rating: 4, status: 'done', memo: '改行\r\nあり' });
  const json = JSON.stringify({ books: [{ asin: 'B0AAAA1111', title: '本 A', author: '甲', orderDate: '2025-01-02' }, { title: '' }, { title: '本 B', authors: [{ name: '乙' }] }] });
  const list = await loadFiles([file('list.json', json)]);
  assert.deepEqual(list.books.map(({ id, title, authors }) => [id.slice(0, 3), title, authors]), [['B0A', '本 A', ['甲']], ['T:本', '本 B', ['乙']]]);
});

test('一覧の本は、書名が長くても数字が入っていても、1 冊も減らない', async () => {
  const load = async (head: string, rows: string[]) => (await loadFiles([file('a.csv', [head, ...rows].join('\n'))])).books;
  const long = 'とても長い書名の'.repeat(12);
  assert.equal((await load('書名,著者', [1, 2, 3, 4, 5].map((n) => `${long} 第${n}巻,架空 太郎`))).length, 5);
  const volumes = Array.from({ length: 22 }, (_, i) => i + 1);
  assert.deepEqual((await load('書名,著者,巻', volumes.map((n) => `20世紀の架空,架空 太郎,${n}`))).map(({ title }) => title), volumes.map((n) => `20世紀の架空 ${n}`));
  assert.deepEqual((await load('書名,巻', ['架空(3),3', '架空 第04巻,4', '架空５,5', '架空 6 副題,6'])).map(({ title }) => title), ['架空(3)', '架空 第04巻', '架空５', '架空 6 副題']);
  assert.equal((await load('書名,著者', ['架空のC,甲', '架空のC++,甲', '架空のC#,甲'])).length, 3);
  assert.deepEqual((await load('書名,巻', ['架空の城,上', '架空の城,中', '架空の城,下', '架空の塔（上）,上巻', '架空の塔（下）,下巻'])).map(({ title }) => title), ['架空の城 上', '架空の城 中', '架空の城 下', '架空の塔(上)', '架空の塔(下)'].map((title) => title.replace('(', '（').replace(')', '）')));
  assert.deepEqual((await load('書名,巻', ['架空1/2,1', '架空1/2,2', '架空1/2,3', '架空1/2,3'])).map(({ title }) => title), ['架空1/2', '架空1/2 2', '架空1/2 3']);
  for (const cells of [['BOOK1 前編', 'BOOK1 後編', 'BOOK2 前編'], ['1上', '1下'], ['1(上', '1(下'], ['2024年1月号', '2024年2月号']]) {
    assert.deepEqual((await load('書名,巻', cells.map((cell) => `架空の年代記,${cell}`))).map(({ title }) => title), cells.map((cell) => `架空の年代記 ${cell}`), '数のほかに区別のある巻');
  }
  assert.deepEqual((await load('書名,巻', ['架空物語(上) (架空文庫),上', '架空物語 前編 (架空文庫),前編', '架空の頂上 (架空文庫),上'])).map(({ title }) => title), ['架空物語(上) (架空文庫)', '架空物語 前編 (架空文庫)', '架空の頂上 (架空文庫) 上']);
  assert.equal((await load('書名,巻', ['架空の年代記,3', '架空の年代記,第３巻', '架空の年代記 3,vol. 3'])).length, 1);
});

test('英語の読書状態と、時差の付いた読了日を、書いてあるとおりに読む', async () => {
  const { books, notes } = await loadFiles([file('a.csv', 'title,status,date read\nA,Not started,\nB,In progress,\nC,Done,\nD,to-read,\nE,currently-reading,\nF,,2026-01-02T00:00:00+09:00\nG,,2026/1/2')]);
  assert.deepEqual(books.map(({ id }) => notes.get(id)?.status), ['unread', 'reading', 'done', 'unread', 'reading', 'done', 'done']);
  assert.deepEqual(books.slice(5).map(({ id }) => notes.get(id)?.doneOn), ['2026-01-02', '2026-01-02']);
});

test('落としたフォルダのうち 1 つでも Kindle のデータがあれば読む', async () => {
  const folder = (...files: File[]) => {
    let left = files.map((one) => ({ isDirectory: false, name: one.name, file: (done: (file: File) => void) => done(one) }));
    const entry = { isDirectory: true, createReader: () => ({ readEntries: (done: (list: unknown[]) => void) => { done(left); left = []; } }) };
    return { kind: 'file', webkitGetAsEntry: () => entry, getAsFile: () => null };
  };
  const drop = (...items: unknown[]) => filesFromDrop({ items } as unknown as DataTransfer);
  const owner = file('Digital.Content.Ownership.1.json', '{}');
  assert.deepEqual(await drop(folder(file('photo.jpg', '')), folder(owner), folder()), [owner]);
  await assert.rejects(drop(folder(file('photo.jpg', '')), folder()), /このフォルダには/);
  const packed = file('Kindle (1).zip', '');
  assert.deepEqual(await drop(folder(file('photo.zip', ''), packed)), [packed], 'ZIP のまま入っているフォルダ');
  assert.deepEqual(await drop(folder(packed, owner)), [owner], '解凍したものがあれば、そちらを読む');
});

test('読めないファイルは、落ちずに理由を伝える', async () => {
  for (const [one, message] of [
    [file('a.xlsx', 'PK'), /CSV で保存し直して/], [file('a.json', '{"title":'), /JSON ファイルが壊れて/], [file('a.json', '{"a":1}'), /本の一覧が見つかりません/],
    [file('a.csv', 'a,b\n1,2'), /書名の列が見つかりません/], [file('a.csv', 'title\n'), /1 冊も見つかりません/], [file('a.pdf', '%PDF'), /この形式/],
    [file('a.zip.001', 'PK'), /分割された ZIP/], [file('Kindle.zip', makeZip([{ name: 'a.txt', data: 'x' }]).bytes), /本の一覧（Digital/],
    [file('Kindle.zip', ''), /途中で切れて/],
  ] as const) {
    await assert.rejects(loadFiles([one]), (error) => error instanceof LoadError && message.test(error.message), one.name);
  }
  await assert.rejects(loadFiles([]), LoadError);
  // 解凍が途中で終わったフォルダ。読めた分だけを取り込んで、減ったことを黙っていない
  const good = kindleSources(1).find(({ name }) => name.includes('Ownership.0'))!.data as string;
  assert.equal((await loadFiles([file('Digital.Content.Ownership.0.json', good)])).books.length, 1);
  for (const bad of [good.slice(0, 80), '']) await assert.rejects(loadFiles([file('Digital.Content.Ownership.0.json', good), file('Digital.Content.Ownership.1.json', bad)]), /一部が壊れて/);
});

const MINE: Note = {
  fav: true, status: 'reading', genre: 'life', shelves: ['s1'], memo: '自分のメモ', rating: 2, doneOn: '2026-01-02', pages: 321, title: '直した書名', authors: ['直した著者'], design: 3, image: 'v1',
};

test('2 回目の Kindle.zip は、増えた本だけを足し、記録を 1 つも変えない', async () => {
  const first = apply(empty, planMerge(empty, await loadFiles([zip(10)])));
  const noted: Library = { ...first, notes: new Map([...first.notes, ['B0TEST0001', MINE], ['B0TEST0002', { fav: false, memo: '' }]]), shelves: [{ id: 's1', name: '今月読む', seq: 0 }] };
  const before = structuredClone(noted);
  const plan = planMerge(noted, await loadFiles([zip(13)]));
  assert.deepEqual([plan.added.length, plan.kept, plan.notes.size, plan.restored], [3, 10, 0, 0]);
  assert.deepEqual(plan.added.map(({ id, seq }) => [id, seq]), [['B0TEST0010', 10], ['B0TEST0011', 11], ['B0TEST0012', 12]]);
  const after = apply(noted, plan);
  assert.equal(after.books.length, 13);
  for (const [id, note] of before.notes) assert.deepEqual(after.notes.get(id), note, id);
  assert.deepEqual(noted, before, '計画を立てるだけで、元は変えない');
  const third = planMerge(after, await loadFiles([zip(13)]));
  assert.deepEqual([third.added.length, third.filled.length, third.notes.size], [0, 0, 0], '同じ ZIP なら何も起きない');
  const old = planMerge(after, await loadFiles([zip(2)]));
  assert.deepEqual([old.added.length, old.kept], [0, 13], '古い ZIP に無い本も消えない');
});

test('番号の無い一覧と Kindle.zip の同じ本は 1 冊になり、空欄だけが埋まる', async () => {
  const first = apply(empty, planMerge(empty, await loadFiles([zip(3)])));
  const plan = planMerge(first, await loadFiles([file('a.csv', '書名,著者,ページ数,評価\n架空の本 1,架空 太郎1,280,1\n架空の本 1,別人,100,\n')]));
  assert.deepEqual(plan.filled.map(({ id, pages, title }) => [id, pages, title]), [['B0TEST0001', 280, '架空の本 1']]);
  assert.deepEqual(plan.added.map(({ authors }) => authors), [['別人']]);
  assert.equal(plan.notes.size, 0, '既にある本の評価は、一覧の値で変えない');
});

test('著者の無い一覧の本にも Kindle.zip の同じ本が重なり、同じ書名の別の本は残る', async () => {
  const first = apply(empty, planMerge(empty, await loadFiles([file('a.csv', '書名,メモ\n架空の本 1,前から持っていた\n架空の本 2,')])));
  const plan = planMerge(first, await loadFiles([zip(3)]));
  assert.deepEqual([plan.added.length, plan.kept, plan.filled.map(({ authors }) => authors[0])], [1, 2, ['架空 太郎1', '架空 太郎2']]);
  const other = (id: string, author: string) => ({ ...first.books[0]!, id, authors: [author] });
  const twice = planMerge(first, { books: [other('B0AAAA0001', '甲'), other('B0AAAA0002', '乙')], notes: new Map(), shelves: [] });
  assert.deepEqual([twice.filled.length, twice.added.map(({ authors }) => authors[0])], [1, ['乙']]);
});

test('Kindle.zip と自分の一覧を一緒に入れても、一覧のメモ・評価・ページ数を落とさない', async () => {
  const plan = planMerge(empty, await loadFiles([zip(2), file('a.csv', '書名,著者,ページ数,メモ,評価\n架空の本 1,架空 太郎1,320,大事なメモ,5')]));
  assert.deepEqual(plan.added.map(({ id, pages }) => [id, pages]), [['B0TEST0000', 0], ['B0TEST0001', 320]]);
  assert.deepEqual(plan.notes.get('B0TEST0001'), { memo: '大事なメモ', rating: 5 });
});

test('Kindle.zip・一覧・バックアップを一緒に入れても、1 つずつ入れたのと同じに残る', async () => {
  const id = 'B0TEST0001';
  const mine = apply(empty, planMerge(empty, await loadFiles([zip(3)])));
  mine.books.find((book) => book.id === id)!.pages = 320;
  mine.notes.set(id, { rating: 5, status: 'done', shelves: ['s1'] });
  mine.shelves.push({ id: 's1', name: '大事な本', seq: 0 });
  const backup = file('kindle-shelf-2026-01-02.json', await makeBackup(mine, new Map()));
  const list = file('a.csv', `ASIN,書名,著者,ページ数,評価,状態,メモ\n${id},架空の本 1,架空 太郎1,280,3,未読,一覧のメモ\nB0TEST0003,架空の本 3,架空 太郎3,150,,,`);
  for (const files of [[zip(4), list, backup], [list, backup, zip(4)]]) {
    // 何も無い本棚
    const fresh = apply(empty, planMerge(empty, await loadFiles(files)));
    assert.deepEqual([fresh.books.length, fresh.books.find((book) => book.id === id)!.pages, fresh.books.find((book) => book.id === 'B0TEST0003')!.pages], [4, 320, 150]);
    assert.deepEqual(fresh.notes.get(id), { rating: 5, status: 'done', shelves: ['s1'], memo: '一覧のメモ' }, '手直しは、一覧の値に負けない');
    // もう本がある本棚。補うのはバックアップの記録だけ
    const known = apply(empty, planMerge(empty, await loadFiles([zip(3)])));
    const plan = planMerge(known, await loadFiles(files));
    assert.deepEqual([plan.added.length, plan.kept, plan.restored, plan.shelves.length], [1, 3, 1, 1]);
    assert.deepEqual(plan.notes.get(id), { rating: 5, status: 'done', shelves: ['s1'] });
  }
  // 解凍したファイルと一緒でも、このアプリのバックアップは名前で分かる。ほかのファイルは開かず、数を知らせる
  const loose = kindleSources(4).filter(({ name }) => name !== CREDENTIALS).map(({ name, data }) => file(name.split('/').pop()!, data as string));
  const both = await loadFiles([...loose, list, backup]);
  assert.deepEqual([both.books.length, both.notes.get(id)?.rating, both.skipped], [4, 5, 2], '一覧と、使わない ReadingSession の 2 つ');
});

test('棚の違う 2 つのバックアップを一緒に入れても、1 つずつ入れたのと同じ棚に入る', async () => {
  const id = 'B0TEST0000';
  const made = async (name: string, shelves: string[], on: string[]) => file(`${name}.json`, await makeBackup({ books: (await loadFiles([zip(1)])).books, notes: new Map([[id, { shelves: on }]]), shelves: shelves.map((shelf, seq) => ({ id: shelf, name: `棚 ${shelf}`, seq })) }, new Map()));
  for (const [first, second, expected] of [
    [await made('a', ['sa'], ['sa']), await made('b', ['sb'], ['sb']), ['sa', 'sb']],
    [await made('a', ['sa'], []), await made('b', ['sa'], ['sa']), []], // 先のバックアップで外した棚には戻さない
  ] as const) {
    const together = apply(empty, planMerge(empty, await loadFiles([first, second])));
    const one = apply(empty, planMerge(empty, await loadFiles([first])));
    const each = apply(one, planMerge(one, await loadFiles([second])));
    assert.deepEqual([together.notes.get(id)?.shelves, each.notes.get(id)?.shelves], [expected, expected]);
  }
});

test('番号の違う同じ本の記録は、一緒に戻しても互いを消さない', async () => {
  const authors = ['架空 太郎'];
  const made = async (name: string, books: [string, Note][], shelf: string) => file(`${name}.json`, await makeBackup({
    books: books.map(([id], seq) => ({ id, title: '架空の本', authors, seq, genre: 'none' as const, pages: 0, added: 0 })), notes: new Map(books), shelves: [{ id: shelf, name: `棚 ${shelf}`, seq: 0 }] }, new Map()));
  const [first, second] = [await made('a', [['T:x', { memo: '大事なメモ', shelves: ['s1'] }]], 's1'), await made('b', [['B0TEST0001', { fav: true, shelves: ['s2'] }]], 's2')];
  const known = apply(empty, planMerge(empty, await loadFiles([file('c.csv', 'ASIN,書名,著者\nB0TEST0001,架空の本,架空 太郎')])));
  for (const library of [empty, known]) {
    const plan = planMerge(library, await loadFiles([first, second]));
    const after = apply(library, plan);
    assert.equal(after.books.length, 1);
    assert.deepEqual([...after.notes.values()], [{ memo: '大事なメモ', fav: true, shelves: ['s1', 's2'] }]);
    assert.equal(plan.restored, library === known ? 1 : 0);
  }
});

test('ジャンルの無い一覧のあとに前の版のバックアップを戻すと、そのときの棚に入る', async () => {
  const listed = apply(empty, planMerge(empty, await loadFiles([file('a.csv', 'ASIN,書名,著者\nB0TEST0001,架空の夏,架空 太郎')])));
  const old = await makeBackup({ books: [{ id: 'B0TEST0001', title: '架空の夏', authors: ['架空 太郎'], seq: 0, genre: 'sf', pages: 0, added: 0 }], notes: new Map(), shelves: [] }, new Map());
  const { books } = apply(listed, planMerge(listed, await loadFiles([file('old.json', old)])));
  assert.deepEqual([listed.books, books].map(([book]) => toItem(book!).genre), ['none', 'sf']);
});

test('空欄を埋めたばかりの本に、著者の無い別のファイルが重なっても、埋めた著者は消えない', async () => {
  const known = apply(empty, planMerge(empty, await loadFiles([file('a.csv', '書名\n架空の本 1')])));
  const { books } = apply(known, planMerge(known, await loadFiles([zip(2), file('b.csv', 'ISBN,書名,ページ数\n9784000000000,架空の本 1,200')])));
  assert.deepEqual(books.filter(({ title }) => title === '架空の本 1').map(({ authors, pages }) => [authors, pages]), [[['架空 太郎1'], 200]]);
});

test('Kindle.zip を入れ直したあとでも、バックアップにある本人の手直しが勝つ', async () => {
  const [kindle, id] = [await loadFiles([zip(4)]), 'B0TEST0000'];
  const mine = apply(empty, planMerge(empty, kindle));
  mine.notes.set(id, { rating: 0, status: 'reading', memo: '直した' });
  const backup = file('backup.json', await makeBackup(mine, new Map()));
  const again = planMerge(apply(empty, planMerge(empty, await loadFiles([zip(4)]))), await loadFiles([backup]));
  const both = planMerge(empty, await loadFiles([zip(4), backup]));
  for (const plan of [again, both]) assert.deepEqual(plan.notes.get(id), { rating: 0, status: 'reading', memo: '直した' });
  const item = toItem(both.added[0]!, both.notes.get(id));
  assert.deepEqual([item.rating, item.status, toItem(both.added[0]!).rating], [0, 'reading', 4]);
});

test('消した棚をバックアップから戻すと、入っていた本も戻る', async () => {
  const demo = demoLibrary();
  const arrival = await loadFiles([file('b.json', await makeBackup(demo, new Map()))]);
  const without: Library = { ...demo, shelves: demo.shelves.slice(1), notes: new Map([...demo.notes].map(([id, note]) => [id, { ...note, ...(note.shelves && { shelves: note.shelves.filter((shelf) => shelf !== 'demo-shelf-0') }) }])) };
  const back = apply(without, planMerge(without, arrival));
  const on = (library: Library) => [...library.notes].filter(([, { shelves }]) => shelves?.includes('demo-shelf-0')).map(([id]) => id);
  assert.equal(on(back).length, 6);
  assert.deepEqual(on(back), on(demo));
});

test('バックアップは、消したあとに戻せば元どおり。手元に記録があれば、空いた項目だけを補う', async () => {
  const cover = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' });
  const demo = demoLibrary();
  const id = demo.books[0]!.id;
  demo.notes.set(id, { ...MINE, shelves: ['demo-shelf-0'] });
  const backup = file('backup.json', await makeBackup(demo, new Map([[id, cover]])));
  const arrival = await loadFiles([backup]);
  const plan = planMerge(empty, arrival);
  const back = apply(empty, plan);
  assert.deepEqual(back.books, demo.books);
  assert.deepEqual(back.notes, demo.notes);
  assert.deepEqual(back.shelves, demo.shelves);
  assert.deepEqual([...new Uint8Array(await plan.covers.get(id)!.arrayBuffer())], [1, 2, 3]);

  const mine: Library = { books: demo.books, notes: new Map([[id, { memo: 'いまのメモ', fav: false }]]), shelves: [{ id: 'other', name: '今月読む本', seq: 0 }] };
  const merged = planMerge(mine, arrival);
  assert.deepEqual([merged.added.length, merged.kept, merged.restored], [0, 112, demo.notes.size]);
  assert.deepEqual(merged.notes.get(id), { ...MINE, memo: 'いまのメモ', fav: false, shelves: ['other'] }, '同じ名前の棚は、手元の棚につながる');
  assert.deepEqual(merged.shelves.map(({ name }) => name), ['人生ベスト', '積読消化中']);
});

test('書き換えられたバックアップの、おかしな値は通さない', async () => {
  const data = {
    format: 'kindle-shelf-backup', version: 1,
    books: [{ id: 'x', title: '本', authors: [1, '甲'], genre: '<b>', pages: -5, added: 'z' }, { id: '__proto__', title: '罠', authors: [] }, null, { id: 5 }],
    notes: { x: { rating: 99, status: 'zzz', doneOn: '2026-02-31', memo: 5, design: 400, shelves: ['nope'], image: 'v' }, nobody: { fav: true } },
    shelves: [{ id: 'a' }, 3], covers: { x: 'data:image/svg+xml;base64,AAAA' },
  };
  const arrival = await loadFiles([file('b.json', JSON.stringify(data))]);
  assert.deepEqual(arrival.books[0], { id: 'x', title: '本', authors: ['甲'], genre: 'none', pages: 0, added: 0, seq: 0 });
  const plan = planMerge(empty, arrival);
  assert.deepEqual(plan.notes.get('x'), { rating: 0, design: 0, shelves: [] });
  assert.equal(plan.covers.size, 0);
  await assert.rejects(loadFiles([file('b.json', JSON.stringify({ ...data, version: 2 }))]), /新しい版/);
});

test('ジャンル名を 10 の棚に分け、手がかりが無ければ分類しない', () => {
  for (const [names, title, genre] of [
    [['Kindle本', '文学・評論', '小説・文芸'], '', 'novel'], [['Literature & Fiction'], '', 'novel'], [['Science Fiction & Fantasy'], '', 'sf'], [['ライトノベル'], '', 'sf'],
    [['社会科学'], '', 'society'], [['Politics & Social Sciences'], '', 'society'], [['科学・テクノロジー'], '', 'science'], [['コンピュータ・IT'], '', 'tech'], [['コミック'], '', 'comic'],
    [['Health, Fitness & Dieting'], '', 'life'], [['人文・思想'], '', 'mind'], [['ビジネス・経済', '本'], '', 'business'], [['Smart Home Stories'], '', 'life'],
    [[], '湯けむり殺人事件簿', 'mystery'], [[], 'はじめての Python', 'tech'], [['Kindle本'], '名前のない本', 'none'], [[], '', 'none'],
  ] as const) assert.equal(pickGenre([...names], title), genre, `${names} ${title}`);
});

test('著者の読みの行は、名前ではなく読みとして扱う', () => {
  assert.deepEqual(splitAuthors(['架空 花子', 'カクウ ハナコ']), { authors: ['架空 花子'], yomi: 'カクウ ハナコ' });
  assert.deepEqual(splitAuthors(['ヨナス・エクダール', '戸隠 佑']), { authors: ['ヨナス・エクダール', '戸隠 佑'], yomi: '' }, '外国の著者を、訳者の読みと取り違えない');
  assert.deepEqual(splitAuthors(['ヨナス・エクダール', '戸隠 佑', 'トガクシ ユウ']), { authors: ['ヨナス・エクダール', '戸隠 佑'], yomi: 'ヨナス・エクダール トガクシ ユウ' });
  assert.deepEqual(splitAuthors(['こだま うめ']), { authors: ['こだま うめ'], yomi: '' });
  assert.deepEqual(splitAuthors(['Ann Lee', 'アン リー']), { authors: ['Ann Lee', 'アン リー'], yomi: '' });
  for (const names of [['こだま うめ', 'コダマ ウメ'], ['コダマ ウメ', 'こだま うめ']]) assert.deepEqual(splitAuthors(names).authors, ['こだま うめ'], '平仮名の名前を、読みで置き換えない');
  assert.deepEqual(splitAuthors(['架空 一郎', 'こだま うめ']).authors, ['架空 一郎', 'こだま うめ'], '平仮名の共著者を、読みと取り違えない');
  assert.deepEqual(splitAuthors(['架空 一郎', 'カクウ イチロウ', 'こだま うめ', 'コダマ ウメ']), { authors: ['架空 一郎', 'こだま うめ'], yomi: 'カクウ イチロウ こだま うめ' });
  assert.deepEqual(splitAuthors(['ヨナス・エクダール', 'ヨナス エクダール', '戸隠 佑']).authors, ['ヨナス・エクダール', '戸隠 佑']);
});

test('日付と ISBN', () => {
  assert.equal(parseDate('2024-02-29T10:00:00+0900'), Date.UTC(2024, 1, 29, 1));
  assert.deepEqual(['2024/2/29', '2024年2月29日', '2024-02-29'].map(parseDate), Array(3).fill(Date.UTC(2024, 1, 29)));
  assert.deepEqual(['2023-02-29', '0000-01-01', 'きのう', '', undefined].map(parseDate), [0, 0, 0, 0, 0]);
  assert.deepEqual(['2026-02-28', '2026-02-30', '2026-2-1', 5, ''].map(isDay), [true, false, false, false, false]);
  assert.equal(toIsbn13('4-00-000000-4'), '9784000000000');
  assert.equal(toIsbn10('9784000000000'), '4000000004');
  assert.deepEqual(['4000000005', 'B0TEST0001', '123'].map(toIsbn13), ['', '', '']);
});

test('デモの蔵書は 10 ジャンル・100〜120 冊で、書名は重ならず、記録と棚がそろっている', () => {
  const { books, notes, shelves } = demoLibrary();
  assert.ok(books.length >= 100 && books.length <= 120);
  assert.equal(new Set(books.map(({ title }) => title)).size, books.length);
  for (const { id } of GENRES) assert.ok(books.filter(({ genre }) => genre === id).length >= 10, id);
  assert.equal(notes.size, 38);
  assert.ok([...notes.values()].every((note) => (note.shelves ?? []).every((id) => shelves.some((shelf) => shelf.id === id)) && (!note.doneOn || isDay(note.doneOn))));
  assert.ok(books.some(({ pages }) => !pages), 'ページ数が未取得の本も見せる');
});
