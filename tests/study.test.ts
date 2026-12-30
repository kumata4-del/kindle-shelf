// 書斎本棚。表紙から拾う背の色、画面から切れない差し札、棚から取り出す動き、Kindle で開く先
import { IDBFactory } from 'fake-indexeddb';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import type { Book, Look } from '../src/core/types.ts';
import './canvas.ts';

// --- 画面のまね。要素は、取り出す動きが触るところだけを持つ
class Style {
  cssText = '';
  visibility = '';
  getPropertyValue(name: string) { return this.cssText.match(new RegExp(`${name}:([^;]+)`))?.[1] ?? ''; }
}
interface Move { frames: Keyframe[]; options: KeyframeAnimationOptions; el: El; finish: () => void; cancelled: number; cancel: () => void; finished: Promise<void> }
let moves: Move[] = [];
class El extends EventTarget {
  readonly tag: string;
  readonly style = new Style();
  readonly attrs = new Map<string, string>();
  readonly dataset: Record<string, string> = {};
  childNodes: El[] = [];
  parent: El | null = null;
  rect = { left: 0, top: 0, width: 0, height: 0 };
  shown = 0;
  text = '';
  constructor(tag = 'div') { super(); this.tag = tag; }
  get className() { return this.attrs.get('class') ?? ''; }
  get classList() { return { contains: (name: string) => this.className.split(' ').includes(name) }; }
  setAttribute(name: string, value: string) { this.attrs.set(name, value); }
  toggleAttribute(name: string, on: boolean) { on ? this.attrs.set(name, '') : this.attrs.delete(name); }
  append(...nodes: (El | string)[]) { for (const node of nodes) if (node instanceof El) { node.parent = this; this.childNodes.push(node); } else this.text += node; }
  remove() { if (this.parent) this.parent.childNodes = this.parent.childNodes.filter((one) => one !== this); this.parent = null; }
  cloneNode() { return new El(this.tag); }
  closest(tag: string): El | null { return this.tag === tag ? this : this.parent?.closest(tag) ?? null; }
  querySelectorAll(): El[] { return this.childNodes.filter(({ attrs }) => attrs.has('data-away')); } // 隙間になっている本
  getBoundingClientRect() { return this.rect; }
  showPopover() { this.shown++; }
  animate(frames: Keyframe[], options: KeyframeAnimationOptions) {
    if (options.pseudoElement && options.pseudoElement === frozen) throw new DOMException(`${frozen} は動かせない`, 'SyntaxError');
    const move: Move = { frames, options, el: this, cancelled: 0, finish() {}, cancel() {}, finished: Promise.resolve() };
    move.finished = new Promise((resolve, reject) => { [move.finish, move.cancel] = [resolve, () => { move.cancelled++; reject(new Error('AbortError')); }]; });
    move.finished.catch(() => {});
    moves.push(move);
    return move;
  }
}
/** 表紙の画像のまね。中身の文字が、そのまま絵の名前になる */
const PICTURES: Record<string, Uint8ClampedArray> = {};
let opened: string[] = [];
let slow = 0; // 画像を開くのにかかる時間（ミリ秒）
let painted = '';
const page = new EventTarget();
const plain = document.createElement.bind(document);
let calm = false; // 動きを減らす設定
let frozen = ''; // 動かせない擬似要素
Object.assign(document, {
  hidden: false, addEventListener() {}, fonts: { load: async () => [] }, body: new El('body'), createElementNS: (_: string, tag: string) => new El(tag),
  createElement: (tag: string) => {
    const el = new El(tag);
    if (tag !== 'canvas') return el;
    const pen = plain('canvas').getContext('2d')!;
    Object.assign(pen, { drawImage: (image: { name?: string }) => { painted = image.name ?? ''; }, getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: PICTURES[painted] ?? new Uint8ClampedArray(w * h * 4) }) });
    return Object.assign(el, { width: 0, height: 0, getContext: () => pen });
  },
});
Object.assign(globalThis, {
  BroadcastChannel: undefined, indexedDB: new IDBFactory(), Node: El, HTMLElement: El, devicePixelRatio: 1, innerWidth: 390, innerHeight: 844,
  addEventListener: page.addEventListener.bind(page), removeEventListener: page.removeEventListener.bind(page), matchMedia: () => ({ matches: calm }),
  createImageBitmap: async (blob: Blob) => {
    const name = await blob.text();
    opened.push(name);
    if (slow) await new Promise((resolve) => setTimeout(resolve, slow));
    if (!PICTURES[name]) throw new DOMException('壊れた画像', 'InvalidStateError');
    return { name, width: 24, height: 36, close() {} };
  },
});
const { contrast } = await import('../src/cover/palette.ts');
const { dress, GOLD, IVORY, lookOf, readLook, SUMI, toLab } = await import('../src/cover/look.ts');
const { placeTag } = await import('../src/study/tag.ts');
const { FLIGHT, poseAt, takeOut, transformOf } = await import('../src/study/takeout.ts');
const { kindleUrl } = await import('../src/core/text.ts');
const { store } = await import('../src/core/store.ts');
const { prefs } = await import('../src/core/prefs.ts');
const { Database } = await import('../src/core/db.ts');
const { bookElement } = await import('../src/study/spine.ts');

type Color = [r: number, g: number, b: number];
/** 24×36 の表紙。升ごとの色を返す関数から作る */
const picture = (color: (x: number, y: number) => Color, alpha = 255) => {
  const data = new Uint8ClampedArray(24 * 36 * 4);
  for (let i = 0; i < 24 * 36; i++) data.set([...color(i % 24, Math.floor(i / 24)), alpha], i * 4);
  return data;
};
const flat = (color: Color) => picture(() => color);
const BLUE: Color = [28, 58, 120], RED: Color = [200, 40, 45], CREAM: Color = [240, 232, 212];
/** 色みの向き（度）と強さ */
const hue = (hex: string) => {
  const [l, a, b] = toLab(...[1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)) as Color);
  return { l, turn: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360, chroma: Math.hypot(a, b) };
};
const legible = (look: Omit<Look, 'image'>, what: string) => {
  assert.ok(contrast(look.base, look.ink) >= 4.5, `${what}: 書名 ${look.ink} と地 ${look.base}`);
  assert.ok(contrast(look.top, look.ink) >= 4.5, `${what}: 書名 ${look.ink} と上の端 ${look.top}`);
  if (look.band) assert.ok(contrast(look.band, look.bandInk) >= 4.5, `${what}: 著者名 ${look.bandInk} と帯 ${look.band}`);
  for (const color of [look.base, look.top, look.line, look.ink]) assert.match(color, /^#[0-9a-f]{6}$/, what);
};

test('表紙の広い色が背の地になり、下の 3 割の違う色が帯になる。文字は地と帯のそれぞれで選ぶ', () => {
  const look = readLook(picture((_, y) => (y >= 26 ? CREAM : BLUE)))!;
  assert.ok(Math.abs(hue(look.base).turn - hue('#1c3a78').turn) < 12, `青い表紙の地 ${look.base}`);
  assert.ok(hue(look.band).l > 0.85, `生成りの帯 ${look.band}`);
  assert.deepEqual([look.ink, look.bandInk], [IVORY, SUMI]);
  legible(look, '青に生成りの帯');
  // 帯の無い表紙と、下に少しだけ違う色がある表紙には、帯を巻かない
  assert.deepEqual([readLook(flat(BLUE))!.band, readLook(picture((x, y) => (y >= 26 && x > 20 ? CREAM : BLUE)))!.band], ['', '']);
  // 飾りの線には、地とも帯とも違う鮮やかな色を使う。無ければ、文字の色を薄めて使う
  const trim = hue(readLook(picture((x, y) => (y >= 26 ? CREAM : x > 8 && x < 18 && y > 8 && y < 18 ? RED : BLUE)))!.line);
  assert.ok(trim.chroma > 0.08 && (trim.turn < 45 || trim.turn > 340), `赤い飾り ${JSON.stringify(trim)}`);
  assert.ok(hue(readLook(flat(BLUE))!.line).chroma < 0.08, '無地の飾り');
  // まん中の絵より、背とつながる左の端の色を取る
  const edge = readLook(picture((x) => (x < 9 ? BLUE : x < 18 ? RED : CREAM)))!;
  assert.ok(Math.abs(hue(edge.base).turn - hue('#1c3a78').turn) < 12, `左の端の青 ${edge.base}`);
});

test('どんな色の表紙でも、背の文字は WCAG の AA（4.5）以上で読める', () => {
  const steps = [0, 64, 128, 192, 255];
  let gold = 0;
  for (const r of steps) for (const g of steps) for (const b of steps) {
    const [one, other] = [[r, g, b], [255 - g, b, 255 - r]] as [Color, Color];
    for (const [what, look] of [['一色', readLook(flat(one))], ['帯あり', readLook(picture((_, y) => (y >= 26 ? other : y < 5 ? [b, r, g] : one)))]] as const) legible(look!, `${what} ${one}`);
    const gilt = readLook(picture((_, y) => (y < 3 ? [214, 170, 70] : one)))!;
    legible(gilt, `金の題字 ${one}`);
    gold += Number(gilt.ink === GOLD);
  }
  assert.ok(gold > 10, `暗い地に金の題字がある表紙は、背の文字も金になる（${gold}）`);
});

test('蛍光色は鎮め、真っ白は紙の白に、真っ黒は墨に寄せる', () => {
  for (const neon of [[0, 255, 0], [255, 0, 255], [255, 255, 0], [0, 255, 255], [255, 20, 147]] as Color[]) {
    const { l, chroma } = hue(readLook(flat(neon))!.base);
    assert.ok(chroma <= 0.145 && l <= 0.8, `${neon}: 鮮やかさ ${chroma.toFixed(3)} 明るさ ${l.toFixed(2)}`);
  }
  const [white, black] = [hue(readLook(flat([255, 255, 255]))!.base), hue(readLook(flat([0, 0, 0]))!.base)];
  assert.ok(white.l > 0.9 && white.l < 0.96 && white.chroma > 0.01, '紙の白');
  assert.ok(black.l > 0.2 && black.l < 0.3, '墨');
});

test('壊れた画像、読み取りを拒まれた canvas、まとまった色の無い絵からは、色を拾わない', async () => {
  let seed = 7;
  const noise = () => (seed = (seed * 16807) % 2147483647) % 256;
  assert.equal(readLook(picture(() => [noise(), noise(), noise()])), null, '砂嵐（canvas の読み取りに雑音を混ぜるブラウザ）');
  assert.equal(readLook(picture(() => [0, 0, 0], 0)), null, '透明');
  assert.equal(readLook(new Uint8ClampedArray(8)), null, '足りない');
  assert.equal(await lookOf(new Blob(['無い絵'])), null, '開けない画像');
  PICTURES.blue = flat(BLUE);
  assert.equal((await lookOf(new Blob(['blue'])))?.ink, IVORY);
});

// --- 本棚の本へ色を付ける
const asin = (n: number) => `B0STUDY${String(n).padStart(3, '0')}`;
const book = (n: number): Book => ({ id: asin(n), title: `架空の本 ${n}`, authors: ['架空 花子'], genre: 'novel', ndc: '', pages: 120, added: 0, seq: n });
const load = (count: number) => store.import({ books: Array.from({ length: count }, (_, n) => book(n)), notes: new Map(), shelves: [] });
const until = async (done: () => boolean, message: string) => {
  for (let i = 0; i < 200 && !done(); i++) await new Promise((resolve) => setTimeout(resolve, 5));
  assert.ok(done(), message);
};
const items = (...ns: number[]) => ns.map((n) => store.get(asin(n))!);
beforeEach(async () => {
  await store.erase();
  [opened, slow, moves, calm, frozen] = [[], 0, [], false, ''];
  prefs.view = 'study';
});

test('届いた表紙の色を、頼んだ順に拾って控え、開き直しても使う。画面の外の本も続けて拾う', async () => {
  for (let n = 0; n < 8; n++) PICTURES[`絵${n}`] = flat([n * 30, 60, 120]);
  await load(8);
  for (let n = 0; n < 7; n++) await store.keepArt(asin(n), new Blob([`絵${n}`]));
  const told: string[] = [];
  const done = (ids: ReadonlySet<string>) => told.push(...ids);
  dress(items(5, 6, 7), done);
  await until(() => told.length === 7, '表紙のある 7 冊ぶんの知らせ');
  assert.deepEqual([opened.slice(0, 2), opened.length, new Set(opened).size], [['絵5', '絵6'], 7, 7], '画面の本が先で、同じ本は 1 度だけ');
  assert.equal(store.look(items(7)[0]!), undefined, '表紙の無い本は、もとの装丁のまま');
  assert.match(bookElement({ item: items(5)[0]!, x: 0, w: 30, h: 180, face: false }, 1).className, /^spine real (rule|cap|mark)$/);
  assert.doesNotMatch(bookElement({ item: items(7)[0]!, x: 0, w: 30, h: 180, face: false }, 1).className, /real/);

  const before = store.look(items(5)[0]!);
  await store.open('demo');
  await store.open('mine');
  assert.deepEqual(store.look(items(5)[0]!), before, '控えから戻る');
  dress(items(5, 6), done);
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(opened.length, 7, '開き直しても、画像は読み直さない');
});

test('表紙を差し替えると色も拾い直し、読めない表紙と表紙を外した本は、もとの装丁に戻る', async () => {
  [PICTURES.blue, PICTURES.red] = [flat(BLUE), flat(RED)];
  await load(2);
  await store.keepArt(asin(0), new Blob(['blue']));
  dress(items(0, 1), () => {});
  await until(() => Boolean(store.look(items(0)[0]!)), '届いた表紙の色');
  const blue = store.look(items(0)[0]!)!.base;
  await store.set(asin(0), { image: 'v1' }, new Blob(['red']));
  assert.equal(store.look(items(0)[0]!), undefined, '前の表紙の色は、もう使わない');
  dress(items(0, 1), () => {});
  await until(() => Boolean(store.look(items(0)[0]!)), '本人の画像の色');
  assert.notEqual(store.look(items(0)[0]!)!.base, blue);
  await store.set(asin(0), { image: 'v2' }, new Blob(['壊れた画像']));
  opened = [];
  for (let i = 0; i < 3; i++) {
    dress(items(0, 1), () => {});
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  assert.deepEqual([opened, store.look(items(0)[0]!)], [['壊れた画像'], undefined], '読めない画像は 1 度しか試さない');
  await store.update(asin(0), ({ image: _, ...note }) => ({ ...note, design: 3 }), null);
  assert.equal(store.look(items(0)[0]!), undefined, '装丁を選んだ本');
});

test('表紙を続けて差し替えて、読み終わる順が前後しても、いまの表紙の色になる', async () => {
  [PICTURES.blue, PICTURES.red] = [flat(BLUE), flat(RED)];
  await load(1);
  const look = () => store.look(items(0)[0]!);
  const ask = () => dress(items(0), () => {});
  await store.keepArt(asin(0), new Blob(['blue']));
  slow = 30;
  ask();
  await store.set(asin(0), { image: 'v1' }, new Blob(['red'])); // 自動の表紙を読んでいる途中
  slow = 1;
  ask();
  await until(() => Boolean(look()), '本人の画像の色');
  const red = look()!.base;
  await new Promise((resolve) => setTimeout(resolve, 100)); // 古い表紙を読み終わり、まとめてしまうまで
  assert.equal(look()?.base, red, '遅れて読み終わった古い表紙で、消えない');
  ask();
  await store.update(asin(0), ({ image: _, ...note }) => note, null);
  ask();
  await until(() => Boolean(look()), '自動の表紙に戻した色');
  assert.notEqual(look()!.base, red);
});

test('同じまとまりの中で 2 枚の表紙を拾っても、前の表紙に戻したら、その色も拾える', async () => {
  [PICTURES.blue, PICTURES.red] = [flat(BLUE), flat(RED)];
  await load(1);
  const look = () => store.look(items(0)[0]!);
  const ask = () => dress(items(0), () => {});
  await store.keepArt(asin(0), new Blob(['blue']));
  ask();
  await until(() => opened.length === 1, '自動の表紙を読む');
  await new Promise((resolve) => setTimeout(resolve, 5)); // 読み終わり、しまわれる前
  await store.set(asin(0), { image: 'v1' }, new Blob(['red']));
  ask();
  await until(() => Boolean(look()), '本人の画像の色');
  await store.update(asin(0), ({ image: _, ...note }) => note, null);
  ask();
  await until(() => Boolean(look()), '自動の表紙に戻した色');
});

test('背の色の控えは、消した本棚に残らず、バックアップにも版にも入らない', async () => {
  PICTURES.blue = flat(BLUE);
  await load(2);
  await store.keepArt(asin(0), new Blob(['blue']));
  dress(items(0), () => {});
  await until(() => Boolean(store.look(items(0)[0]!)), '色');
  assert.doesNotMatch(await store.backup(), /bandInk/);
  const db = await Database.open('kindle-shelf-mine');
  const rev = await db.rev();
  await db.dress(new Map([[asin(1), { ...store.look(items(0)[0]!)! }], ['B0NOWHERE0', { ...store.look(items(0)[0]!)! }]]));
  assert.deepEqual([[...(await db.load()).looks.keys()], await db.rev()], [[asin(0), asin(1)], rev], '本棚に無い本の色はしまわない');
  await store.erase();
  assert.equal((await db.load()).looks.size, 0);
});

test('色を拾っている途中で本棚を行き来しても、消して取り込み直しても、残りの本を拾い残さない', async () => {
  const count = 60, ids = Array.from({ length: count }, (_, n) => n);
  PICTURES.blue = flat(BLUE);
  const fillShelf = async () => {
    await load(count);
    for (const n of ids) await store.keepArt(asin(n), new Blob(['blue']));
  };
  const colored = () => store.items.filter((item) => store.look(item)).length;
  await fillShelf();
  slow = 5;
  const ask = () => dress(store.library === 'mine' ? items(...ids.slice(0, 20)) : store.items, () => {});
  const off = store.onChange(ask); // 画面と同じく、本棚が変わるたびに頼み直す
  ask();
  await until(() => colored() > 5, '拾い始める');
  await store.open('demo');
  await store.open('mine');
  assert.ok(colored() < count, `行き来は、拾い終わる前（${colored()}）`);
  await until(() => colored() === count, '戻ってきたら、残りも拾う');
  await store.erase();
  await fillShelf();
  ask();
  await until(() => colored() === count, '消して取り込み直した本も拾う');
  off();
});

test('保存領域が途中で閉じても、開き直せば、残りの色を拾う', async () => {
  PICTURES.blue = flat(BLUE);
  await load(8);
  for (let n = 0; n < 8; n++) await store.keepArt(asin(n), new Blob(['blue']));
  const { cover } = store;
  store.cover = async () => { throw new DOMException('閉じている', 'InvalidStateError'); };
  for (let i = 0; i < 6; i++) { // 同時に拾える 4 冊より多く失敗しても、詰まらない
    dress(items(0, 1, 2, 3), () => {});
    await new Promise((resolve) => setTimeout(resolve, 2));
  }
  store.cover = cover;
  dress(items(0, 1, 2, 3), () => {});
  await until(() => store.items.every((item) => store.look(item)), '開き直したあと');
});

test('3D の棚を見ているあいだと、デモの本棚では、画面の外の本の色を拾いにいかない', async () => {
  PICTURES.blue = flat(BLUE);
  dress(store.items, () => {});
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.deepEqual([store.library, opened], ['demo', []], 'デモの本には、本物の表紙が無い');
  await load(3);
  for (let n = 0; n < 3; n++) await store.keepArt(asin(n), new Blob(['blue']));
  prefs.view = 'record';
  dress(items(0), () => {});
  await until(() => Boolean(store.look(items(0)[0]!)), '頼まれた 1 冊');
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(opened.length, 1);
});

// --- 差し札
test('差し札は、本が棚のどこにあっても、枠の中に収まる', () => {
  const frames = [{ width: 1425, height: 840 }, { width: 390, height: 730 }, { width: 844, height: 340 }, { width: 667, height: 310 }];
  // 高さ 200 は、いちばん高い札（書名 6 行と著者名 2 行。style.css の .tag b）
  for (const frame of frames) for (const tag of [{ width: 120, height: 66 }, { width: Math.min(320, frame.width - 16), height: 150 }, { width: Math.min(560, frame.width - 16), height: 200 }]) {
    for (const width of [13, 84, 130]) for (let left = -width; left <= frame.width; left += 7) for (let top = -190; top <= frame.height; top += 23) {
      const at = placeTag({ left, top, width, height: 190 }, tag, frame);
      assert.ok(at.left >= 8 && at.left + tag.width <= frame.width - 8 && at.top >= 8 && at.top + tag.height <= frame.height - 8, JSON.stringify({ frame, tag, left, top, at }));
    }
  }
});
test('差し札は、ふだんは本の真上。上に入らなければ下に回り、左右の端では内側へ寄る', () => {
  const [tag, frame] = [{ width: 200, height: 60 }, { width: 1000, height: 700 }];
  const at = (left: number, top: number) => placeTag({ left, top, width: 30, height: 180 }, tag, frame);
  assert.deepEqual(at(500, 300), { left: 415, top: 222 });
  assert.deepEqual(at(500, 20), { left: 415, top: 210 }, '最上段は、本の下');
  assert.deepEqual(at(4, 300).left, 8, '左の端');
  assert.deepEqual(at(980, 300).left, 792, '右の端');
  // 低い画面で、上にも下にも入らないときは、広いほうへ寄せる
  const low = (top: number) => placeTag({ left: 500, top, width: 30, height: 180 }, { width: 200, height: 90 }, { width: 844, height: 300 }).top;
  assert.deepEqual([low(50), low(80)], [202, 8]);
});

// --- 取り出す動き
const SHELF = { left: 300, top: 500, width: 30, height: 180 }, COVER = { left: 16, top: 90, width: 124, height: 177.3 }, SCREEN = { width: 390, height: 844 };
test('取り出した本は、棚の背にぴったり重なって始まり、詳細の表紙にぴったり重なって終わる', () => {
  assert.ok(FLIGHT >= 340 && FLIGHT <= 420, `${FLIGHT} ミリ秒`);
  const thick = SHELF.width * COVER.height / SHELF.height;
  const [start, end] = [0, 1].map((t) => poseAt(t, SHELF, COVER, thick, false, SCREEN)) as [ReturnType<typeof poseAt>, ReturnType<typeof poseAt>];
  assert.deepEqual([start.x, start.y, start.turn, start.lift], [315, 590, 90, 0]);
  assert.ok(Math.abs(start.tilt) < 1e-9 && Math.abs(start.scale * COVER.height - SHELF.height) < 1e-9);
  assert.deepEqual([end.x, +end.y.toFixed(9), end.scale, Math.abs(+end.turn.toFixed(9)), Math.abs(end.tilt), Math.abs(+end.lift.toFixed(9))], [78, 178.65, 1, 0, 0, 0]);
  // 始まりは背の面、終わりは表紙の面が、画面と同じ高さにある（遠近で大きさがずれない）
  const depth = (pose: typeof start) => Number(transformOf(pose, COVER, thick).match(/translateZ\((.+?)px\)/)![1]);
  assert.ok(Math.abs(depth(start) + start.scale * COVER.width / 2) < 0.01 && Math.abs(depth(end) + thick / 2) < 0.01);
  // 表紙を正面に向けて置いた本は、背を見せずに運ぶ
  assert.ok(poseAt(0, SHELF, COVER, 20, true, SCREEN).turn === 0 && poseAt(0.4, SHELF, COVER, 20, true, SCREEN).turn <= 0);
});
test('棚の端の本でも、回るあいだに画面の外へ出ない', () => {
  for (const [screen, cover] of [[SCREEN, COVER], [{ width: 844, height: 390 }, { left: 44, top: 78, width: 184, height: 263 }], [{ width: 1440, height: 900 }, { left: 298, top: 198, width: 232, height: 332 }]] as const) {
    for (const left of [6, screen.width / 2, screen.width - 36]) for (const top of [60, screen.height - 200]) for (let t = 0.2; t <= 0.85; t += 0.05) {
      const { x, y, turn, scale } = poseAt(t, { left, top, width: 30, height: 180 }, cover, 40, false, screen);
      const half = scale * (cover.width * Math.cos(turn * Math.PI / 180) + 40 * Math.abs(Math.sin(turn * Math.PI / 180))) / 2;
      assert.ok(x - half >= 0 && x + half <= screen.width && y - scale * cover.height / 2 >= 0 && y + scale * cover.height / 2 <= screen.height, JSON.stringify({ screen, left, top, t: +t.toFixed(2), x, y, half }));
    }
  }
});

function stage() {
  const [dialog, cover, spine, shelf] = [new El('dialog'), new El('canvas'), new El('button'), new El('.study')];
  dialog.append(cover);
  shelf.append(spine);
  spine.setAttribute('class', 'spine real rule');
  spine.style.cssText = 'left:12px;width:30px;height:180px;--c:#1c3a78';
  spine.append(new El('span'));
  [spine.rect, cover.rect] = [SHELF, COVER];
  const back = takeOut(spine as unknown as HTMLElement, cover as unknown as HTMLElement, store.items[0]!);
  const state = () => ({ flying: dialog.childNodes.length - 1, gap: spine.attrs.has('data-away'), hidden: cover.style.visibility === 'hidden' });
  return { dialog, cover, spine, shelf, back, state };
}
const FLYING = { flying: 1, gap: true, hidden: true }, LANDED = { flying: 0, gap: true, hidden: false }, SHELVED = { flying: 0, gap: false, hidden: false };

test('取り出しているあいだは棚に隙間が残り、着くと表紙に替わり、閉じると棚に戻る', async () => {
  const { back, state, dialog, spine } = stage();
  assert.deepEqual([state(), dialog.childNodes[1]!.shown, dialog.childNodes[1]!.attrs.get('popover')], [FLYING, 1, 'manual'], '小窓の上の層で飛ぶ');
  assert.ok(moves.every(({ options }) => options.duration === FLIGHT));
  assert.equal(moves[0]!.frames.length, 25);
  assert.equal(spine.childNodes.length, 1, '棚の背はそのまま。飛ぶのは写し');
  const enter = () => { const event = Object.assign(new Event('keydown', { cancelable: true }), { key: 'Enter' }); dialog.dispatchEvent(event); return event.defaultPrevented; };
  assert.equal(enter(), true, '飛んでいるあいだの Enter は、「閉じる」に当てない');
  moves[0]!.finish();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual([state(), moves.every(({ cancelled }) => cancelled === 1)], [LANDED, true]);
  assert.equal(enter(), false, '着いたら効く');
  back();
  back();
  assert.deepEqual(state(), SHELVED);
});
test('途中で閉じても、画面の大きさが変わっても、飛んでいる本や隙間を残さない', async () => {
  const closed = stage();
  closed.back();
  assert.deepEqual([closed.state(), moves.every(({ cancelled }) => cancelled > 0)], [SHELVED, true], '途中で閉じた');
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(closed.state(), SHELVED);

  moves = [];
  const turned = stage();
  page.dispatchEvent(new Event('resize'));
  assert.deepEqual(turned.state(), LANDED, '画面を回したら、続きは見せずに着ける');
  page.dispatchEvent(new Event('resize'));
  assert.ok(moves.every(({ cancelled }) => cancelled === 1), '着いたあとの resize は聞いていない');
  turned.back();
  assert.deepEqual(turned.state(), SHELVED);

  // 閉じてすぐ別の本を取り出しても、前の本の片付けが後の本に触れない
  const [first, second] = [stage(), stage()];
  first.back();
  assert.deepEqual([first.state(), second.state()], [SHELVED, FLYING]);
  second.back();

  // 詳細を開いたまま記録を変えると、棚の本は作り直される。閉じると、作り直されたほうの隙間も戻る
  const third = stage(), again = new El('button');
  assert.equal(third.shelf.dataset.taken, store.items[0]!.id, '作り直す棚に、どの本が隙間かを伝える');
  again.setAttribute('data-away', '');
  third.shelf.append(again);
  third.back();
  assert.deepEqual([third.state(), again.attrs.has('data-away'), third.shelf.dataset], [SHELVED, false, {}]);
});
test('背後の幕を動かせないブラウザでも、本は着いて、小窓は使える', async () => {
  frozen = '::backdrop';
  const { back, state } = stage();
  assert.deepEqual([state(), moves.length], [FLYING, 3]);
  moves[0]!.finish();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(state(), LANDED);
  back();
  assert.deepEqual(state(), SHELVED);
});
test('動きを減らす設定と、上の層を持たない古いブラウザでは、飛ばさずにすぐ小窓を見せる', () => {
  calm = true;
  const quiet = stage();
  assert.deepEqual([quiet.state(), moves.length], [SHELVED, 0]);
  quiet.back();
  calm = false;
  const { showPopover } = El.prototype;
  delete (El.prototype as Partial<El>).showPopover;
  try {
    assert.deepEqual([stage().state(), moves.length], [SHELVED, 0]);
  } finally { El.prototype.showPopover = showPopover; }
});

test('Kindle で開く先は、電子書籍の番号の本にだけある。デモの本、ISBN の本、番号の無い本には無い', async () => {
  assert.equal(kindleUrl('B0TEST0001'), 'https://read.amazon.co.jp/?asin=B0TEST0001');
  for (const id of ['', '9784000000017', '4000000012', 'T:書名', 'B0TEST001', 'B0TEST00012', 'b0test0001', 'B0TEST0001&x=1', 'B0TEST0001\n', '"><script>']) assert.equal(kindleUrl(id), '', JSON.stringify(id));
  await store.open('demo');
  assert.deepEqual([store.items.length, store.items.filter(({ asin: number }) => kindleUrl(number)).length], [112, 0]);
});
test('「Kindle で読む」は、番号のある本では新しいタブで開くリンク、デモの本では案内を出すだけのボタン', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { readButton } = await import('../src/ui/read.ts');
  const made = (item: { asin: string }, look?: string) => readButton(item as Parameters<typeof readButton>[0], look) as unknown as El;
  const link = made({ asin: 'B0TEST0001' }, 'primary cta');
  assert.deepEqual([link.tag, link.text, ...['class', 'href', 'target', 'rel'].map((name) => link.attrs.get(name))], ['a', 'Kindle で読む', 'button primary cta', 'https://read.amazon.co.jp/?asin=B0TEST0001', '_blank', 'noopener noreferrer']);
  const told = () => {
    const button = made(store.items[0]!);
    assert.deepEqual([button.tag, button.text, button.attrs.has('href')], ['button', 'Kindle で読む', false]);
    button.dispatchEvent(new Event('click'));
    return (document.body as unknown as El).childNodes.at(-1)!.childNodes.at(-1)!.childNodes[0]!.text;
  };
  await store.open('demo');
  assert.equal(told(), 'デモ本のため Kindle は開きません（ご自身の Kindle.zip を取り込むと開けます）。');
  await store.import({ books: [{ ...book(1), id: 'T:架空の本1:abc' }], notes: new Map(), shelves: [] });
  assert.equal(told(), 'この本には Kindle の番号（ASIN）が無いため、開けません。');
});
test('番号の無い一覧から先に入れた本も、あとから Kindle.zip の番号が分かれば、Kindle で開ける', async () => {
  const listed = { ...book(1), id: 'T:架空の本1:abc', ndc: undefined };
  const arrive = (...books: Book[]) => store.import({ books, notes: new Map(), shelves: [] });
  await arrive(listed);
  await store.set(listed.id, { memo: '残る記録' });
  assert.equal(kindleUrl(store.items[0]!.asin), '');
  await arrive({ ...book(1), id: '9784000000017' });
  assert.equal(kindleUrl(store.items[0]!.asin), '', 'ISBN では開けない');
  await arrive(book(1));
  const [item] = store.items;
  assert.deepEqual([store.items.length, item!.id, item!.memo, kindleUrl(item!.asin)], [1, listed.id, '残る記録', `https://read.amazon.co.jp/?asin=${asin(1)}`]);
  const { readBackup } = await import('../src/core/backup.ts');
  const saved = JSON.parse(await store.backup());
  assert.equal(readBackup(saved).books[0]!.asin, asin(1), 'バックアップにも残る');
  saved.books[0].asin = [asin(1)];
  assert.equal(readBackup(saved).books[0]!.asin, undefined, '形の違う番号は通さない');
});
