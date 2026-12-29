import assert from 'node:assert/strict';
import { test } from 'node:test';
import { demoLibrary } from '../src/core/demo.ts';
import { readCinii, readOpenBd } from '../src/core/lookup.ts';
import { DESIGN_COUNT, toItem } from '../src/core/query.ts';
import { searchTitle } from '../src/core/text.ts';
import { GENRES, type Item } from '../src/core/types.ts';
import { DESIGNS } from '../src/cover/draw.ts';
import { contrast, paletteOf } from '../src/cover/palette.ts';
import { MODES } from '../src/core/prefs.ts';
import { layoutOf, wallRows, wallShot, type Pose } from '../src/record/layouts.ts';
import { Quaternion, Vector3 } from 'three';
import { arrange, thickness, UNKNOWN_WIDTH, visibleRows, type Shape } from '../src/study/layout.ts';

const demo = demoLibrary();
const items = demo.books.map((book) => toItem(book, demo.notes.get(book.id)));
const many: Item[] = Array.from({ length: 2000 }, (_, i) => ({ ...items[i % items.length]!, id: `many-${i}`, pages: i % 9 ? 60 + (i % 700) : 0, fav: i % 13 === 0 }));
const SHAPES: [string, Shape][] = [
  ['PC', { width: 1332, zoom: 1, byGenre: true, swipe: false }],
  ['PC を拡大', { width: 1332, zoom: 1.6, byGenre: true, swipe: false }],
  ['スマホ', { width: 362, zoom: 1, byGenre: true, swipe: true }],
  ['スマホを縮小', { width: 362, zoom: 0.6, byGenre: true, swipe: false }],
  ['続けて並べる', { width: 1332, zoom: 1, byGenre: false, swipe: false }],
];

for (const [name, shape] of SHAPES) {
  for (const [size, list] of [['デモ', items], ['2,000 冊', many]] as const) {
    test(`本棚（${name}、${size}）: どの本も 1 度だけ、重ならず、段からはみ出さない`, () => {
      const start = performance.now();
      const { rows, height } = arrange(list, shape);
      assert.ok(performance.now() - start < 400, '割り付けに時間がかかりすぎる');
      const placed = rows.flatMap(({ books }) => books);
      assert.deepEqual(new Set(placed.map(({ item }) => item.id)), new Set(list.map(({ id }) => id)));
      assert.equal(placed.length, list.length);
      let y = 0;
      for (const row of rows) {
        assert.equal(row.y, y, '段が隙間なく積まれている');
        y += row.height;
        let right = 0;
        for (const { x, w, face, item } of row.books) {
          assert.ok(x >= right, `「${item.title}」が左の本に重なる`);
          if (row.split) assert.ok(x + w <= row.split || x >= row.split, `「${item.title}」が仕切りに掛かる`);
          assert.equal(face, item.fav, '面陳は★の本だけ');
          right = x + w;
        }
        assert.ok(shape.swipe || right <= shape.width, '段の幅に収まる');
        if (!shape.byGenre) continue;
        for (const { item } of row.books) assert.ok(row.plates.some(({ genre }) => genre === item.genre), '見出しのジャンルに置かれている');
      }
      assert.equal(height, y);
      if (shape.byGenre) assert.equal(rows.filter(({ kind }) => kind === 'head').flatMap(({ plates }) => plates).reduce((sum, { count }) => sum + count, 0), list.length);
    });
  }
}

test('背の厚さはページ数に比例し、未取得は標準の厚さになる', () => {
  assert.ok(thickness(120) < thickness(300) && thickness(300) < thickness(700));
  assert.equal(thickness(0), UNKNOWN_WIDTH);
});

test('見えている段だけを選び出せる', () => {
  const { rows, height } = arrange(many, SHAPES[0]![1]);
  const [first, last] = visibleRows(rows, 1000, 1900);
  assert.ok(last - first < 10 && rows[first]!.y <= 1000 && rows[last - 1]!.y + rows[last - 1]!.height >= 1900);
  assert.deepEqual(visibleRows(rows, height + 10, height + 900), [rows.length, rows.length]);
});

test('背の文字は、どのジャンルのどの色でも読める濃さになる', () => {
  for (const { id } of GENRES) for (let i = 0; i < 200; i++) {
    const { base, ink } = paletteOf({ series: i, genre: id });
    assert.ok(contrast(base, ink) >= 5.5, `${id}: ${base} と ${ink}`);
  }
});

test('装丁の数は、選ぶ側の数と同じ', () => assert.equal(DESIGNS.length, DESIGN_COUNT));

test('3D の 4 つの魅せ方: 位置は有限で、選んだ本が正面に来て、左右・奥の並びが入れ替わらない', () => {
  const at = (mode: (typeof MODES)[number]['id'], d: number, row = 0, rows = 1): Pose => {
    const pose: Pose = { position: new Vector3(), quaternion: new Quaternion(), shade: 0, peek: 0 };
    layoutOf(mode).pose(pose, d, row, rows);
    return pose;
  };
  for (const { id } of MODES) {
    for (const rect of [{ x: 0, y: 64, w: 1440, h: 600 }, { x: 0, y: 104, w: 390, h: 500 }, { x: 0, y: 50, w: 844, h: 240 }]) {
      const { w, h, max } = layoutOf(id).shot?.(rect) ?? wallShot(wallRows(rect));
      assert.ok(w > 0 && h > 0 && max > 0);
    }
    const front = at(id, 0);
    assert.ok(Math.abs(front.position.x) < 1e-9 && Math.abs(front.quaternion.y) < 1e-9, `${id}: 選んだ本が正面にない`);
    const [before, after] = layoutOf(id).reach(6);
    assert.ok(before > 0 && after > 0);
    // 魅せ方の切替中は、描く範囲の外の姿勢も使う
    for (let d = -2000; d <= 2000; d += Math.abs(d) < 20 ? 0.4 : 90) {
      const { position, quaternion, shade, peek } = at(id, d);
      assert.ok([...position, ...quaternion.toArray(), shade, peek].every(Number.isFinite), `${id} ${d}`);
      assert.ok(Math.abs(quaternion.length() - 1) < 1e-6, `${id} ${d}: 向きが壊れている`);
    }
    const order = (d: number) => (id === 'crate' ? -at(id, d).position.z : at(id, d).position.x);
    for (let d = 0; d < 3; d++) assert.ok(order(d + 1) > order(d), `${id}: ${d} 番目の隣が逆に並ぶ`);
  }
});

test('openBD の書誌から、書名・著者・ページ数を読む', () => {
  const [found] = readOpenBd([{
    summary: { isbn: '9784000000000', title: '架空の書誌', author: '架空太郎／著 仮名花子／訳', publisher: '架空書房', pubdate: '20200401' },
    onix: { DescriptiveDetail: { Extent: [{ ExtentType: '11', ExtentValue: '321', ExtentUnit: '03' }] } },
  }]);
  assert.deepEqual(found, { source: 'openBD', title: '架空の書誌', authors: ['架空太郎', '仮名花子'], pages: 321, publisher: '架空書房', year: '2020', isbn: '9784000000000', ndc: '' });
  const authors = (author: string) => readOpenBd([{ summary: { title: '架空', author } }])[0]!.authors;
  assert.deepEqual(authors('架空,花子,1960- 仮名,太郎,1867-1916'), ['架空花子', '仮名太郎']);
  assert.deepEqual(authors('夢野架作／著'), ['夢野架作'], '名前の最後の字を、役割と取り違えない');
  assert.deepEqual([authors('夢野架作'), authors('架空太郎作')], [['夢野架作'], ['架空太郎']]);
  for (const nothing of [[null], null, {}, [], [{}]]) assert.deepEqual(readOpenBd(nothing), []);
});

test('CiNii Books の書誌から読む。載っていないページ数は 0 にして、作らない', () => {
  const record = (extent?: string) => ({ '@graph': [{ 'dc:title': [{ '@value': '架空の書誌' }], 'dc:creator': '架空太郎著 ; 仮名花子訳', 'dc:publisher': ['架空書房'], 'dc:date': '2020.4', ...(extent && { 'dcterms:extent': extent }) }] });
  assert.deepEqual(readCinii(record('378p'))[0], { source: 'CiNii Books', title: '架空の書誌', authors: ['架空太郎', '仮名花子'], pages: 378, publisher: '架空書房', year: '2020', isbn: '', ndc: '' });
  assert.equal(readCinii(record())[0]!.pages, 0);
  const people = (creator: string) => readCinii({ '@graph': [{ 'dc:title': '架空', 'dc:creator': creator }] })[0]!.authors;
  assert.deepEqual(people('久住架空原作 ; 谷口架空郎作画'), ['久住架空', '谷口架空郎']);
  assert.deepEqual(people('架空太郎原著 ; 山田花子監訳 ; 仮名次郎編訳'), ['架空太郎', '山田花子', '仮名次郎']);
  assert.deepEqual(people('架空太郎共編著 ; 山田花子共編 ; 仮名次郎共著'), ['架空太郎', '山田花子', '仮名次郎']);
  assert.deepEqual(people('架空太郎 [ほか] 訳 ; 山田花子ほか著 ; 仮名次郎著・訳 ; 仮名三郎[ほか]'), ['架空太郎', '山田花子', '仮名次郎', '仮名三郎']);
  for (const role of ['編著・監修', '監修・著', '原作・作画', '監訳・著', '共著・編', '著・訳', '作・画', '作・絵', '文・画', '文・写真', '訳・解説', 'さく・え', 'ぶん・え']) assert.deepEqual(people(`架空太郎${role}`), ['架空太郎'], role);
  assert.deepEqual(people('カクウ・タロウ監修・著'), ['カクウ・タロウ']);
  assert.deepEqual(people('架空野伸作著 ; 架空久作 ; 架空高文'), ['架空野伸作', '架空久作', '架空高文'], '役割と同じ字で終わる名前');
  assert.equal(readCinii(record('2冊'))[0]!.pages, 0);
  for (const nothing of [null, {}, { '@graph': [] }]) assert.deepEqual(readCinii(nothing), []);
});

test('再検索の言葉からは、文庫名などのかっこ書きを落とす', () => {
  assert.equal(searchTitle('架空の本（架空文庫）【特典付き】'), '架空の本');
  assert.equal(searchTitle('（かっこだけ）'), '（かっこだけ）');
  const design = (title: string) => toItem({ ...demo.books[0]!, title }).series;
  assert.equal(new Set(['架空の冒険 1 (架空コミックス)', '架空の冒険 2 (架空コミックス)', '架空の冒険（３）【特典付き】'].map(design)).size, 1, '巻数の後ろに文庫名が付いても、同じシリーズは同じ装丁');
});
