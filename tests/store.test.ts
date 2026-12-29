import { IDBFactory } from 'fake-indexeddb';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadFiles } from '../src/core/load.ts';
import type { Book } from '../src/core/types.ts';

Object.assign(globalThis, { BroadcastChannel: undefined }); // 開いたままの通信路があると、テストが終わらない
const { Store } = await import('../src/core/store.ts');

const book: Book = { id: 'B0MINE0001', title: '自分の本', authors: ['架空 花子'], genre: 'novel', pages: 120, added: 0, seq: 0 };
const arrival = () => ({ books: [book], notes: new Map(), shelves: [] });

test('保存領域が使えなくても、デモと行き来するあいだ自分の本棚は消えず、消去すれば消える', async () => {
  Object.assign(globalThis, { indexedDB: undefined });
  const store = new Store();
  await store.open('demo');
  assert.deepEqual([store.volatile, store.items.length, await store.hasMine()], [true, 112, false]);
  await store.import(arrival());
  await store.set(book.id, { memo: '残ってほしいメモ', image: 'v1' }, new Blob(['cover']));
  await store.open('demo');
  assert.deepEqual([store.items.length, await store.hasMine()], [112, true]);
  await store.set(store.items[0]!.id, { memo: 'デモのメモ' });
  await store.open('mine');
  assert.equal(store.get(book.id)?.memo, '残ってほしいメモ');
  assert.equal(await (await store.cover(book.id))?.text(), 'cover');
  await store.erase();
  assert.deepEqual([store.library, await store.hasMine()], ['demo', false]);
  assert.ok(store.items.some(({ memo }) => memo === 'デモのメモ'));
  await store.resetDemo();
  assert.ok(!store.items.some(({ memo }) => memo === 'デモのメモ'));
});

test('自分の本棚を開けないときは、消したことにも取り込んだことにもせず、元の本棚のまま知らせる', async () => {
  const real = new IDBFactory();
  let blocked = false;
  Object.assign(globalThis, { indexedDB: { open: (name: string, version: number) => {
    if (blocked && name.endsWith('-mine')) throw new Error('blocked');
    return real.open(name, version);
  } } });
  const store = new Store();
  await store.open('demo');
  await store.import(arrival());
  assert.equal(store.volatile, false);
  await store.open('demo');
  blocked = true;
  await assert.rejects(store.erase(), /消去できませんでした/);
  await assert.rejects(store.open('mine'), /開けませんでした/);
  await assert.rejects(store.import(arrival()), { name: 'LoadError' });
  assert.deepEqual([store.library, store.items.length, store.volatile], ['demo', 112, false]);
  blocked = false;
  await store.open('mine');
  assert.equal(store.get(book.id)?.title, '自分の本');
});

test('デモのバックアップを戻しても、自分の本棚に架空の本は混ざらない', async () => {
  Object.assign(globalThis, { indexedDB: new IDBFactory() });
  const store = new Store();
  await store.open('demo');
  await store.import(arrival());
  await store.open('demo');
  const id = store.items.find(({ memo }) => !memo)!.id;
  await store.set(id, { memo: 'デモのメモ' });
  // はじめから記録の入っている本。直した値が、作り直したデモの初期値に負けない
  const [noted, later] = store.items.filter(({ memo, rating, fav }) => memo && rating === 5 && fav);
  await store.set(noted!.id, { memo: '変えたメモ', rating: 2, fav: false });
  const backup = new File([await store.backup()], 'demo.json');
  await store.resetDemo();
  await store.set(later!.id, { memo: '戻す前に書いたメモ' });
  await store.open('mine');
  const { restored } = await store.import(await loadFiles([backup]));
  assert.deepEqual([store.library, store.items.length, restored, store.get(id)?.memo], ['demo', 112, 2, 'デモのメモ']);
  const { memo, rating, fav } = store.get(noted!.id)!;
  assert.deepEqual([memo, rating, fav], ['変えたメモ', 2, false]);
  assert.equal(store.get(later!.id)?.memo, '戻す前に書いたメモ', '手元で変えた値は、バックアップに負けない');
  await store.open('mine');
  assert.deepEqual(store.items.map(({ title }) => title), ['自分の本']);
});
