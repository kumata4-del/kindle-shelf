// クレートは、指の 1 回の払いで、ちょうど 1 枚だけめくれる。長さや勢いでは変わらない
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Color, Scene } from 'three';
import type { ModeId } from '../src/core/prefs.ts';
import { demoLibrary } from '../src/core/demo.ts';
import { toItem } from '../src/core/query.ts';
import { flick, onFlick } from '../src/record/flick.ts';
import './canvas.ts';

// hall.ts は window の pointerdown も聞く。通信路は、開いたままだとテストが終わらない
Object.assign(globalThis, { BroadcastChannel: undefined, addEventListener() {}, getComputedStyle: (style: object) => style });
const { createHall } = await import('../src/record/hall.ts');

type Point = [x: number, y: number];
interface Hand { end?: 'pointerup' | 'pointercancel'; pointerType?: string }
const line = (dx: number, dy: number, steps = 8): Point[] => Array.from({ length: steps }, (_, i) => [(dx * (i + 1)) / steps, (dy * (i + 1)) / steps]);

/** (200, 300) に触れて、点を順にたどって離す。点の間は 8ms */
function hand(el: EventTarget) {
  let clock = 0;
  const send = (type: string, [x, y]: Point, pointerId = 1, pointerType = 'touch', detail = 1) => {
    const event = Object.assign(new Event(type, { cancelable: true }), { clientX: 200 + x, clientY: 300 + y, pointerId, pointerType, button: 0, isPrimary: pointerId === 1, detail });
    Object.defineProperty(event, 'timeStamp', { value: clock += 8 });
    return el.dispatchEvent(event);
  };
  const swipe = (path: Point[], { end = 'pointerup', pointerType = 'touch' }: Hand = {}) => {
    send('pointerdown', [0, 0], 1, pointerType);
    for (const point of path) send('pointermove', point, 1, pointerType);
    send(end, path.at(-1)!, 1, pointerType);
  };
  return { send, swipe };
}
function crate(upright = false) {
  const el = Object.assign(new EventTarget(), { on: '', closest(part: string): object | null { return part === this.on ? { overflowX: this.flow } : null; }, flow: 'auto' }), ways: number[] = [];
  const hold = onFlick(el as unknown as HTMLElement, () => upright, (way) => ways.push(way));
  return { el, ways, hold, take: () => ways.splice(0), ...hand(el) };
}

test('払いの向き: 左へは次、右へは前。短すぎる動きと、縦・斜めの動きは払いではない', () => {
  for (const [dx, dy, way] of [[-20, 0, 1], [20, 0, -1], [-900, 0, 1], [-150, 90, 1], [0, 0, 0], [-19, 0, 0], [0, 300, 0], [0, -300, 0], [-100, 100, 0], [-100, -80, 0], [60, 300, 0], [-30, 20, 0]] as const) {
    assert.equal(flick(dx, dy, false), way, `${dx}, ${dy}`);
  }
});

test('「縦でめくる」では、手前へ引けば次、奥へ押せば前。横の払いもそのまま効く', () => {
  for (const [dx, dy, way] of [[0, 20, 1], [0, -20, -1], [0, 900, 1], [80, 100, 1], [-80, -100, -1], [0, 19, 0], [-20, 0, 1], [150, 60, -1], [100, 80, 0]] as const) {
    assert.equal(flick(dx, dy, true), way, `${dx}, ${dy}`);
  }
});

test('「縦でめくる」のあいだ、払う指だけをブラウザに渡さない。押す指、つまむ 2 本の指、札の列は渡す', () => {
  const at = crate(true);
  const held = (fingers = 1, cancelable = true) => { const e = Object.assign(new Event('touchmove', { cancelable }), { touches: { length: fingers } }); at.hold(e as unknown as TouchEvent); return e.defaultPrevented; };
  at.send('pointerdown', [0, 0]); at.send('pointermove', [2, 5]);
  assert.equal(held(), false);
  at.send('pointermove', [2, 40]);
  assert.deepEqual([held(), held(2), held(1, false)], [true, false, false]);
  at.el.on = '.crates';
  at.send('pointerdown', [0, 0]); at.send('pointermove', [40, 0]);
  assert.equal(held(), false);
  at.send('pointerdown', [0, 0]); at.send('pointermove', [0, 40]);
  assert.equal(held(), true);
});

test('横に流れる札の列の上でも、「縦でめくる」の縦の払いは効く', () => {
  const at = crate(true);
  at.el.on = '.crates';
  at.swipe(line(0, 80)); at.swipe(line(80, 4)); at.swipe(line(0, -80));
  assert.deepEqual(at.take(), [1, -1]);
  for (const way of [[-67, 22], [67, -22], [-120, 30], [-35, 21]] as Point[]) at.swipe([way], { end: 'pointercancel' });
  assert.deepEqual(at.take(), [], '札を流す指が傾いていても、めくれない');
  at.el.flow = 'clip';
  at.swipe(line(-80, 4));
  assert.deepEqual(at.ways, [1], '横持ちの 3D の札は流れないので、払えばめくれる');
});

test('短く払っても、長く速く払っても、行って戻っても、ちょうど 1 枚', () => {
  const paths: [what: string, path: Point[]][] = [
    ['短い', line(-24, 2, 3)], ['長く速い', line(-380, 10, 4)], ['ひと飛び', line(-380, 0, 1)], ['ゆっくり長い', line(-300, 30, 40)],
    ['行って戻る', [...line(-200, 0), [-100, 0], [0, 0], [150, 0], [300, 0]]], ['曲がる', [...line(-60, 0), [-60, 100], [-60, 300]]],
  ];
  for (const upright of [false, true]) {
    const at = crate(upright);
    for (const [what, path] of paths) {
      at.swipe(path);
      assert.deepEqual(at.take(), [1], `${what}: 次へ`);
      at.swipe(path.map(([x, y]) => [-x, y]));
      assert.deepEqual(at.take(), [-1], `${what}: 前へ`);
      if (!upright) continue;
      at.swipe(path.map(([x, y]) => [y, -x]));
      assert.deepEqual(at.take(), [1], `${what}: 手前へ引いて次へ`);
      at.swipe(path.map(([x, y]) => [y, x]));
      assert.deepEqual(at.take(), [-1], `${what}: 奥へ押して前へ`);
    }
    for (let n = 0; n < 6; n++) at.swipe(line(-200, 0));
    at.swipe(line(200, 0));
    assert.deepEqual(at.take(), [1, 1, 1, 1, 1, 1, -1], '続けて払えば、払った回数だけ');
  }
});

test('縦と斜めの動き、ページが流れ始めた指、目盛りの上、2 本の指、マウスでは、めくれない', () => {
  const at = crate();
  for (const path of [line(0, -300), line(0, 300), line(-90, -300), line(-120, 110), line(-15, 0)]) at.swipe(path);
  at.swipe(line(-12, -60, 3), { end: 'pointercancel' });
  at.send('pointermove', [-200, 0]); // 取り上げられたあとの動き
  at.swipe(line(-300, 0), { pointerType: 'mouse' });
  for (const upright of [false, true]) {
    const two = crate(upright);
    two.send('pointerdown', [-50, 0], 1); two.send('pointerdown', [50, 0], 2);
    two.send('pointermove', [-150, 0], 1); two.send('pointermove', [150, 0], 2);
    two.send('pointerup', [150, 0], 2); two.send('pointermove', [-180, 90], 1); two.send('pointerup', [-180, 90], 1);
    assert.deepEqual(two.ways, []);
  }
  at.el.on = '.dial';
  at.swipe(line(-300, 0));
  at.el.on = '.crates'; // 勢いよく流した札の列は、取り上げられる前に 1 度だけ動きが届く
  at.swipe(line(-60, 2, 1), { end: 'pointercancel' });
  at.el.on = '';
  assert.deepEqual(at.ways, []);
  at.swipe(line(-60, 0));
  assert.deepEqual(at.ways, [1], 'そのあとの払いは、ふつうにめくれる');
});

test('払った指を離しても、その下のボタンや本を押したことにはならない。押しただけなら届く', () => {
  const at = crate();
  let clicks = 0;
  at.el.addEventListener('click', (e) => { if (!e.cancelBubble && !e.defaultPrevented) clicks++; });
  at.swipe(line(-60, 0)); at.send('click', [-60, 0]);
  at.swipe(line(-14, 9)); at.send('click', [-14, 9]);
  assert.equal(clicks, 0);
  at.send('click', [0, 0], 1, 'touch', 0);
  assert.equal(clicks, 1, 'キーボードの Enter は、払ったあとでも効く');
  at.swipe(line(3, 4)); at.send('click', [3, 4]);
  assert.equal(clicks, 2);
  at.swipe(line(0, -60), { end: 'pointercancel' });
  at.send('pointerdown', [0, 0], 1, 'mouse'); at.send('click', [0, 0], 1, 'mouse');
  assert.equal(clicks, 3, '指で払ったあとにマウスで押しても、届く');
});

// ---------- 3D の棚
const items = demoLibrary().books.map((book) => toItem(book));
function hall(name: ModeId) {
  const canvas = Object.assign(new EventTarget(), {
    style: {}, clientHeight: 700, setPointerCapture() {}, getContext: () => ({}), getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 700 }),
  });
  const studio = { scene: new Scene(), covers: { tintOf: () => new Color() }, idle: [], size: { w: 390, h: 844 }, reducedMotion: false, wake() {}, finishClosing() {}, coming: () => null };
  const seen: number[] = [], boxes: number[] = [];
  const made = createHall(name, canvas as unknown as HTMLCanvasElement, studio as never, { onIndex: (i) => seen.push(i), onBox: (step) => boxes.push(step), onAisle() {}, onPlayRequest() {} });
  const box = (n: number) => ({ name: String(n), items, at: 40 });
  made.setView([box(0), box(1), box(2)], 1, 40, 0);
  made.frame({ x: 0, y: 100, w: 390, h: 500 });
  return { made, seen, boxes, ...hand(canvas) };
}

test('3D のクレートは、指の動きで箱も本も動かさず、めくる仕事を区画に任せる', () => {
  const at = hall('crate');
  at.swipe(line(-300, 0)); at.swipe(line(0, 300)); at.swipe(line(-150, 100));
  assert.deepEqual([at.made.index, at.seen, at.boxes], [40, [], []]);
});

test('マウスと、ほかの棚は前のまま: クレートを横に引けば隣の箱、縦に引けば本。フローは指で続けて送れる', () => {
  const at = hall('crate');
  at.swipe(line(-200, 0), { pointerType: 'mouse' });
  assert.deepEqual([at.made.index, at.boxes], [40, [1]]);
  at.swipe(line(0, 300), { pointerType: 'mouse' });
  assert.ok(at.made.index > 41, String(at.made.index));
  const flow = hall('flow');
  flow.swipe(line(-300, 0));
  assert.ok(flow.made.index > 41, String(flow.made.index));
});
