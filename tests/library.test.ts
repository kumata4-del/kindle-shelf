import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Database } from '../src/core/db.ts';
import { demoLibrary } from '../src/core/demo.ts';
import { candidates, drawBooks, NO_FILTER, select, sortItems, toItem, type Query } from '../src/core/query.ts';
import type { Book, Item, Shelf } from '../src/core/types.ts';
import { random } from '../src/core/text.ts';

const { books, notes, shelves } = demoLibrary();
const items = books.map((book) => toItem(book, notes.get(book.id)));
const query = (change: Partial<Query>): Query => ({ ...NO_FILTER, sort: 'added', desc: false, ...change });
const titles = (list: Item[]) => list.map(({ title }) => title);

let count = 0;
const fresh = async () => {
  const name = `test-${count++}`;
  const db = await Database.open(name);
  await db.merge(demoLibrary());
  return { db, other: await Database.open(name) };
};

test('検索は、書名・著者・読み・メモ・ジャンル・カスタム棚を横断する', () => {
  const find = (text: string) => titles(select(items, query({ text }), shelves));
  assert.deepEqual(find('ﾅﾎﾟﾘﾀﾝ'), ['深夜食堂車はまだ走る'], 'メモ。半角カナでも当たる');
  assert.equal(find('こぐれ').length, 3, '著者の読み');
  assert.deepEqual(['小暮灯', '小暮 灯', '竜の司書と燃えない本2'].map((text) => find(text).length), [3, 3, 1], '空白を入れても入れなくても当たる');
  assert.equal(find('ミステリー').length, 11, 'ジャンル');
  assert.deepEqual(find('人生ベスト 測量').length, 0);
  assert.equal(find('人生ベスト').length, 6, 'カスタム棚');
  assert.deepEqual(find('人生ベスト　動機'), ['時計塔に四人いる'], '棚とメモの両方');
  assert.equal(find('').length, 112);
});

test('検索は ★評価でも当たる。星の数は混ざらず、書名の数字や、メモに書いた ★ のじゃまもしない', () => {
  const rated = (rating: number, memo = 'reviewme') => toItem({ ...books[0]!, id: `rated-${rating}-${memo}`, title: '架空の本', rating: 0 }, { rating, memo });
  const five = rated(5), four = rated(4), none = rated(0), written = rated(0, '★★★ から⭐へ');
  const find = (text: string) => select([five, four, none, written], query({ text }), []);
  for (const text of ['reviewme ★5', 'reviewme ★５', 'reviewme　★★★★★', '⭐5 reviewme', '⭐️5']) assert.deepEqual(find(text), [five], text);
  for (const text of ['reviewme ★4', '★★★★']) assert.deepEqual(find(text), [four], text);
  for (const text of ['★0', 'reviewme ★3', 'reviewme 5']) assert.deepEqual(find(text), [], text);
  assert.deepEqual([find('★★★'), find('⭐')], [[written], [written]]);
  assert.equal(select(items, query({ text: '★5' }), shelves).length, items.filter(({ rating }) => rating === 5).length);
});

test('絞り込みは重ねて効き、手で変えたジャンルに従う', () => {
  assert.equal(select(items, query({ genre: 'sf', status: 'done' }), shelves).length, 3);
  assert.ok(select(items, query({ fav: true }), shelves).every(({ fav }) => fav));
  assert.equal(select(items, query({ shelf: 'demo-shelf-0', status: 'reading' }), shelves).length, 4);
  const moved = toItem(books[0]!, { genre: 'comic' });
  assert.deepEqual(select([moved], query({ genre: 'comic' }), shelves), [moved]);
  assert.deepEqual(select([moved], query({ text: 'マンガ' }), shelves), [moved]);
});

test('並び替えは読みの順。値の無い本は、昇順でも降順でも最後', () => {
  assert.deepEqual(titles(sortItems(items.filter(({ author }) => author === '天野 縁'), 'title', false)), ['魔女の確定申告', '竜の司書と燃えない本', '竜の司書と燃えない本 2', '竜の司書と燃えない本 3']);
  for (const desc of [false, true]) {
    const pages = sortItems(items, 'pages', desc).map((item) => item.pages);
    const known = pages.slice(0, pages.indexOf(0));
    assert.ok(pages.slice(known.length).every((n) => !n));
    assert.deepEqual(known, [...known].sort((a, b) => (desc ? b - a : a - b)));
    assert.equal(sortItems(items, 'rating', desc).at(-1)!.rating, 0);
  }
  assert.equal(sortItems(items, 'rating', false)[0]!.rating, 5);
  assert.equal(sortItems(items, 'fav', false)[0]!.fav, true);
  assert.equal(sortItems(items, 'status', false)[0]!.status, 'reading');
  assert.equal(sortItems(items, 'added', true)[0]!.seq, 111);
});

test('ページ数は、直した値を使い、未取得を埋めない', () => {
  const book = books.find(({ pages }) => !pages)!;
  assert.deepEqual([toItem(book).pages, toItem(book).pagesByHand], [0, false]);
  assert.deepEqual([toItem(book, { pages: 210 }).pages, toItem(book, { pages: 210 }).pagesByHand], [210, true]);
});

test('ガチャは条件に合う本だけから、重なりなく引く', () => {
  const none = { status: 'all', short: false, genre: 'all', shelf: '' } as const;
  assert.equal(candidates(items, none).length, 112);
  const short = candidates(items, { ...none, short: true });
  assert.ok(short.length > 20 && short.every(({ pages }) => pages > 0 && pages <= 200), 'ページ数が未取得の本は入れない');
  assert.ok(candidates(items, { ...none, status: 'unread', genre: 'mystery' }).every((item) => item.status === 'unread' && item.genre === 'mystery'));
  const pool = candidates(items, { ...none, shelf: 'demo-shelf-0' });
  assert.equal(pool.length, 6);
  const seen = new Set<string>();
  const rng = random(7);
  for (let i = 0; i < 300; i++) {
    const three = drawBooks(pool, 3, [], rng);
    assert.equal(new Set(three.map(({ id }) => id)).size, 3);
    for (const { id } of three) seen.add(id);
  }
  assert.equal(seen.size, 6, 'どの本も出る');
  const last = drawBooks(pool, 3, [], rng).map(({ id }) => id);
  for (let i = 0; i < 50; i++) assert.ok(drawBooks(pool, 3, last, rng).every(({ id }) => !last.includes(id)), '続けて同じ本は出ない');
  assert.equal(drawBooks(pool.slice(0, 2), 3).length, 2);
  assert.equal(drawBooks(pool.slice(0, 1), 1, [pool[0]!.id]).length, 1, '1 冊しか無ければ同じ本を出す');
  assert.deepEqual(drawBooks([], 3), []);
});

test('カスタム棚の作成・改名・削除と、1 冊を複数の棚に入れること', async () => {
  const { db } = await fresh();
  const id = books[5]!.id;
  await db.shelves((list) => [...list, { id: 'new', name: '旅に持っていく', seq: 3 }]);
  await db.note(id, (note) => ({ ...note, shelves: ['new', 'demo-shelf-0'] }));
  await db.shelves((list) => list.map((shelf): Shelf => (shelf.id === 'new' ? { ...shelf, name: '夏の旅' } : shelf)));
  let now = await db.load();
  assert.deepEqual(now.shelves.map(({ name }) => name), ['今月読む本', '人生ベスト', '積読消化中', '夏の旅']);
  assert.deepEqual(now.notes.get(id)?.shelves, ['new', 'demo-shelf-0']);
  await db.shelves((list) => list.filter((shelf) => shelf.id !== 'new'));
  now = await db.load();
  assert.equal(now.shelves.length, 3);
  assert.deepEqual(now.notes.get(id)?.shelves, ['demo-shelf-0'], '消えた棚だけが外れる');
  assert.equal(now.books.length, 112, '本は消えない');
});

test('2 つのタブが同じ本の別の項目を同時に変えても、両方残る', async () => {
  const { db, other } = await fresh();
  const id = books[0]!.id;
  await Promise.all([
    db.note(id, (note) => ({ ...note, fav: true })), other.note(id, (note) => ({ ...note, memo: 'もう一方のタブ' })),
    db.note(id, (note) => ({ ...note, rating: 3 })), other.note(id, (note) => ({ ...note, shelves: ['demo-shelf-1'] })),
  ]);
  const { notes: now, rev } = await db.load();
  assert.deepEqual([now.get(id)?.fav, now.get(id)?.memo, now.get(id)?.rating, now.get(id)?.shelves], [true, 'もう一方のタブ', 3, ['demo-shelf-1']]);
  assert.equal(rev, 5, '書き込むたびに版が増える');
  assert.equal(await other.rev(), 5);
});

test('2 つのタブから同時に取り込んでも重複せず、消えた本へは記録を書かない', async () => {
  const { db, other } = await fresh();
  const extra = (n: number): Book => ({ id: `B0NEW0000${n}`, title: `新刊 ${n}`, authors: [], genre: 'none', pages: 0, added: 0, seq: n });
  const arrival = { books: [extra(1), extra(2)], notes: new Map(), shelves: [] };
  const [a, b] = await Promise.all([db.merge(arrival), other.merge(arrival)]);
  assert.deepEqual([a.value.added.length, b.value.added.length], [2, 0]);
  assert.equal((await db.load()).books.length, 114);
  await other.clear();
  assert.equal((await db.note(books[0]!.id, (note) => ({ ...note, fav: true }))).value, undefined);
  assert.deepEqual([(await db.load()).books.length, (await db.load()).notes.size], [0, 0]);
});

test('途中で失敗した書き込みは、1 つも残らない', async () => {
  const { db } = await fresh();
  const before = await db.load();
  const bad = { id: 'B0BAD00001', title: '壊れた本', authors: [() => {}] } as unknown as Book;
  await assert.rejects(db.merge({ books: [{ ...bad, id: 'B0GOOD0001', authors: [] }, bad], notes: new Map(), shelves: [{ id: 'z', name: '残ってはいけない棚', seq: 9 }] }));
  assert.deepEqual(await db.load(), before);
});

test('表紙の画像は本ごとに保存し、外すと消える', async () => {
  const { db } = await fresh();
  const id = books[0]!.id;
  await db.note(id, (note) => ({ ...note, image: 'v1' }), new Blob(['cover']));
  assert.equal((await db.covers()).size, 1);
  await db.note(id, ({ image, ...note }) => (void image, note), null);
  assert.equal(await db.cover(id), undefined);
});

test('2,000 冊でも、絞り込みと並び替えが 1 回 100 ミリ秒を超えない', () => {
  const many = Array.from({ length: 2000 }, (_, i) => {
    const book = books[i % books.length]!;
    return toItem({ ...book, id: `m${i}`, title: `${book.title} ${i}`, yomi: `${book.yomi} ${i}`, seq: i }, notes.get(book.id));
  });
  for (const change of [{}, { text: '本' }, { sort: 'title' }, { sort: 'author', desc: true }, { sort: 'pages' }] satisfies Partial<Query>[]) {
    select(many, query(change), shelves);
    const start = performance.now();
    const found = select(many, query(change), shelves);
    const time = performance.now() - start;
    assert.ok(found.length > 0);
    assert.ok(time < 100, `${JSON.stringify(change)} ${time.toFixed(1)}ms`);
  }
});
