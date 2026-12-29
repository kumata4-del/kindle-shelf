// クレートの束は、縦に引くと指に付いて何枚でもめくれ、離すと勢いで滑って 1 枚に収まる。束の外と横の動きでは、めくれない
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Color, PerspectiveCamera, Scene } from 'three';
import type { ModeId } from '../src/core/prefs.ts';
import { demoLibrary } from '../src/core/demo.ts';
import { toItem } from '../src/core/query.ts';
import { land, onPull } from '../src/record/flick.ts';
import './canvas.ts';

// window も pointerdown と scroll を聞く。通信路は、開いたままだとテストが終わらない
const page = new EventTarget();
Object.assign(globalThis, { BroadcastChannel: undefined, addEventListener: page.addEventListener.bind(page), MouseEvent: class extends Event { constructor(type: string, { clientX, clientY, detail, ...init }: MouseEventInit) { super(type, init); Object.assign(this, { clientX, clientY, detail }); } } });
const { createHall } = await import('../src/record/hall.ts');
const { FlatStage } = await import('../src/record/flat.ts');

type Point = [x: number, y: number];
interface Hand { at?: Point; end?: 'pointerup' | 'pointercancel'; pointerType?: string; pace?: number; target?: EventTarget }
const line = (dx: number, dy: number, steps = 8): Point[] => Array.from({ length: steps }, (_, i) => [(dx * (i + 1)) / steps, (dy * (i + 1)) / steps]);

/** 指。ブラウザと同じく、pointermove のすぐあとに touchmove を送る。返す held は、ページを流させなかった touchmove の数 */
function hand(el: EventTarget, frame = (_ms: number): void => {}) {
  let clock = 1000;
  const send = (type: string, [x, y]: Point, { target, ...more }: { target?: EventTarget; [key: string]: unknown } = {}) => {
    const event = Object.assign(new Event(type, { cancelable: true }), { clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', button: 0, isPrimary: true, detail: 1, touches: [{ clientX: x, clientY: y }], ...more });
    Object.defineProperty(event, 'timeStamp', { value: clock });
    if (target) Object.defineProperty(event, 'target', { value: target }); // el の中の部品に触れて、el まで届いた
    el.dispatchEvent(event);
    return event;
  };
  const swipe = (path: Point[], { at = [195, 300], end = 'pointerup', pointerType = 'touch', pace = 16, target }: Hand = {}) => {
    const spot = ([x, y]: Point): Point => [at[0] + x, at[1] + y];
    let held = 0;
    send('pointerdown', at, { pointerType, target });
    for (const point of path) {
      clock += pace;
      frame(pace);
      send('pointermove', spot(point), { pointerType, target });
      if (pointerType === 'touch') held += Number(send('touchmove', spot(point), { target }).defaultPrevented);
    }
    send(end, spot(path.at(-1)!), { pointerType, target });
    if (pointerType === 'touch') send(end === 'pointerup' ? 'touchend' : 'touchcancel', spot(path.at(-1)!), { target, touches: [], changedTouches: [{ clientX: spot(path.at(-1)!)[0], clientY: spot(path.at(-1)!)[1] }] });
    return held;
  };
  /** ページか、ほかの物が流れた */
  const scroll = (over: boolean) => {
    const event = new Event('scroll');
    Object.defineProperties(event, { timeStamp: { value: clock }, target: { value: { contains: () => over } } });
    page.dispatchEvent(event);
  };
  return { send, swipe, scroll, wait: (ms: number) => { clock += ms; } };
}
/** 100 冊の束。drop で、すぐに収まる */
function pile(start = 40, size = 100) {
  const el = Object.assign(new EventTarget(), { setPointerCapture() {} }), drops: number[] = [], pulls: number[] = [];
  const clamp = (n: number) => Math.max(0, Math.min(size - 1, n));
  const state = { at: start, onto: true, slow: false };
  onPull(el as unknown as HTMLElement, {
    on: () => state.onto,
    get at() { return state.at; },
    last: size - 1,
    pull(to) { state.at = clamp(to); pulls.push(state.at); },
    drop(to) { drops.push(to); if (!state.slow) state.at = clamp(to); },
  });
  return { el, state, pulls, drops, ...hand(el) };
}

test('収まる所: 動かなければ元の本、短く払えば 1 枚、長く引けば引いただけ、速く払えば勢いのぶんも進む', () => {
  for (const [from, at, v, to] of [
    [40, 40, 0, 40], [40, 40.2, 0, 40], [40, 40.35, 0, 41], [40, 39.65, 0, 39], [40, 40.5, 0.006, 41], [40, 41.2, 0.01, 41], // 0.01 枚/ms より遅ければ、滑らない
    [40, 44.4, 0, 44], [40, 35.6, 0, 36], [40, 41, 0.02, 43], [40, 39, -0.02, 37], [40, 41.6, 0.04, 48],
    [40, 42, 5, 54], [40, 38, -5, 26], // どんなに速くても、滑るのは 12 枚まで
    [40.4, 40.4, 0, 40], [40, 40.4, -0.02, 38], [40, 40.4, -0.005, 41], // 途中で止めた束と、引いてから逆へ払った指と、離す時に少しぶれた指
  ] as const) assert.equal(land(from, at, v), to, `${from} → ${at}、${v}`);
  for (const [from, at, to] of [[40.4, 40.8, 42], [40.1, 40.45, 42], [40.6, 40.2, 40], [40.9, 40.5, 40], [40.4, 40.5, 41]]) {
    assert.equal(land(from, at, 0, 41), to, `41 へ滑っている束を ${from} で受けて ${at} まで引く`);
  }
  let last = 0;
  for (let v = 0; v < 0.08; v += 0.002) { const to = land(0, 1, v); assert.ok(to >= last, '速いほど遠くまで'); last = to; }
});

test('縦に引くと、指に付いて途切れず動く。短い払いは 1 枚、長い引きは続けて何枚も、速い払いはもっと先まで', () => {
  for (const way of [1, -1]) {
    const at = pile();
    assert.equal(at.swipe(line(0, 30 * way, 3)), 3, 'そのあいだ、ページは流れない');
    assert.equal(at.state.at, 40 + way, '短い払い');
    for (const [length, pace] of [[14, 16], [30, 4], [45, 16], [45, 10], [60, 25], [60, 16]]) {
      at.wait(2000); at.state.at = 40;
      at.swipe(line(0, length * way, 4), { pace });
      assert.equal(at.state.at, 40 + (length > 24 ? way : 0), `${length}px を ${pace * 4}ms で払う`);
    }
    at.state.at = 40; at.pulls.length = 0;
    at.swipe([...line(0, 247 * way, 30), ...Array(6).fill([0, 247 * way])], { pace: 20 });
    assert.equal(at.state.at, 40 + 4 * way, '240px を引いて止めれば、60px に 1 枚');
    assert.ok(at.pulls.every((to, i) => !i || (Math.abs(to - at.pulls[i - 1]) < 0.2 && (to - at.pulls[i - 1]) * way >= 0)), '途中の位置をすべて通る');
    at.state.at = 40;
    at.swipe(line(0, 180 * way, 6), { pace: 16 });
    const quick = (at.state.at - 40) * way;
    assert.ok(quick > 4 && quick < 12, `速い払いは、引いた 3 枚より先へ滑る: ${quick}`);
    at.wait(2000); at.state.at = 40;
    at.swipe([...line(0, 200 * way, 10), ...line(0, 200 * way, 10).reverse(), [0, 0]], { pace: 40 });
    assert.equal(at.state.at, 40, '行って戻れば、元の本');
    at.wait(2000);
    at.swipe([...line(0, 80 * way, 20), ...line(0, 150 * way, 5).map(([x, y]): Point => [x, y + 80 * way])]);
    assert.ok((at.state.at - 40) * way >= 6, `ゆっくり引いてから払っても、勢いは離す間際の速さで決まる: ${at.state.at}`);
    at.wait(2000); at.state.at = 40;
    at.send('pointerdown', [195, 300]);
    for (const [, y] of line(0, 187 * way, 6)) { at.wait(16); at.send('pointermove', [195, 300 + y]); }
    at.wait(100); at.send('pointerup', [195, 300 + 187 * way]);
    assert.equal(at.state.at, 40 + 3 * way, '指を止めてから離せば、滑らない');
  }
});

test('端では止まる。端から先へ引いた指はページに渡し、束の上でも行き止まりにしない', () => {
  for (const [start, way] of [[0, -1], [99, 1]]) {
    const at = pile(start);
    assert.equal(at.swipe(line(0, 200 * way), { end: 'pointercancel' }), 0, 'ページが流れる');
    assert.equal(at.state.at, start);
    at.wait(2000);
    assert.ok(at.swipe(line(0, -130 * way, 20), { pace: 30 }) > 0, '戻る向きなら、めくれる');
    assert.equal(at.state.at, start - 2 * way);
    at.wait(2000);
    assert.equal(at.swipe(line(0, 600 * way, 6)), 6, 'めくり始めた指は、端に着いてもページを流さない');
    assert.equal(at.state.at, start);
    at.wait(2000);
    assert.equal(at.swipe([...line(0, -100 * way, 4), ...line(0, 100 * way, 4)]), 8, '戻る向きへ引き始めた指が、行き過ぎて戻っても');
  }
  const one = pile(0, 1);
  assert.equal(one.swipe(line(0, 200), { end: 'pointercancel' }) + one.swipe(line(0, -200), { end: 'pointercancel' }), 0, '1 冊だけの箱では、どちらへもページが流れる');
  assert.equal(one.swipe([[1, 0], [1, 5], [2, 40]], { end: 'pointercancel' }), 0, 'はじめの touchmove が、まだ縦に動いていなくても');
  for (const [start, way] of [[0, 1], [99, -1]]) { // Chrome は、斜めに 8px ほど動いた所から touchmove を送る
    const at = pile(start), slant = (to: number): Point[] => [[4.5, 6.8 * to], [7, 11 * to], [15, 60 * to], [25, 120 * to]];
    assert.equal(at.swipe(slant(way)), 4, '少し斜めに引いても、めくれる向きなら受け取る');
    assert.notEqual(at.state.at, start);
    at.wait(2000); at.state.at = start;
    assert.equal(at.swipe(slant(-way), { end: 'pointercancel' }), 0, '端から先へなら、ページへ渡す');
    assert.equal(at.swipe([[1, 0], [1, -5 * way], [2, -60 * way]], { end: 'pointercancel' }), 0, '端では、向きの決まらない指もページへ渡す');
  }
});

test('端を越えて引いた指は、戻せばすぐに付いてくる。端に着いた束は、すぐに押せる', () => {
  const at = pile(3);
  at.send('pointerdown', [195, 600]);
  for (const y of [500, 400, 180]) { at.wait(200); at.send('pointermove', [195, y]); }
  assert.equal(at.state.at, 0);
  at.wait(200); at.send('pointermove', [195, 240]);
  assert.equal(at.state.at, 1, '60px 戻せば 1 枚');
  at.send('pointercancel', [195, 240]);
  at.wait(2000); at.state.at = 97;
  at.swipe(line(0, 150, 4));
  assert.deepEqual([at.state.at, at.drops.at(-1)], [99, 99], '収まる先も、端まで');
  at.wait(150); at.swipe(line(0, 0));
  assert.equal(at.send('click', [195, 300]).defaultPrevented, false);
});

test('続けて払ってページを流しているあいだは、指の下へ来た束をめくらない', () => {
  const at = pile();
  at.scroll(true); at.wait(100);
  assert.equal(at.swipe(line(0, -200), { end: 'pointercancel' }), 0);
  assert.deepEqual([at.state.at, at.pulls], [40, []]);
  at.scroll(true); at.wait(300);
  assert.ok(at.swipe(line(0, 200)) > 0, '止まっていれば、めくれる');
  at.wait(2000); at.scroll(false); at.wait(20);
  assert.ok(at.swipe(line(0, 200)) > 0, '札の列など、ほかの物が流れていても、めくれる');
});

test('横の動き、束の外、つまむ 2 本の指、ブラウザが取り上げた指では、めくれない', () => {
  const at = pile();
  for (const path of [line(-300, 0), line(300, 10, 3), line(-24, 5, 2), line(-120, 110), line(150, -150), [...line(-60, 0), [-60, 100], [-60, 300]] as Point[]]) at.swipe(path);
  assert.deepEqual([at.state.at, at.pulls, at.drops], [40, [], []], '横と斜め。横に動いてから縦に曲がっても');
  at.state.onto = false;
  assert.equal(at.swipe(line(0, 300)) + at.swipe(line(0, -300)), 0, '束の外の指は、ページを流す');
  assert.deepEqual(at.pulls, []);
  at.state.onto = true;
  at.send('pointerdown', [195, 300]); at.send('pointermove', [195, 350]); at.send('pointermove', [195, 420]);
  assert.equal(at.send('touchmove', [195, 430], { touches: [{ clientY: 430 }, { clientY: 300 }] }).defaultPrevented, false, 'つまむ動きは、2 本目が棚の外でも、ブラウザに渡す');
  at.send('pointerdown', [100, 300], { pointerId: 2, isPrimary: false });
  at.send('pointermove', [195, 500]); at.send('pointerup', [195, 500]);
  assert.equal(at.state.at, 40, 'めくりかけは戻る');
  at.swipe(line(0, 200), { end: 'pointercancel' });
  assert.equal(at.state.at, 40);
});

test('引いた指を離しても、下のジャケットを押したことにはならない。押しただけなら届く', () => {
  const at = pile();
  const click = (more = {}) => !at.send('click', [195, 300], more).defaultPrevented;
  at.swipe(line(2, 3)); assert.equal(click(), true, '押しただけ');
  at.swipe(line(0, 60)); assert.equal(click(), false, '縦に引いた');
  assert.equal(click({ detail: 0 }), true, 'キーボードの Enter');
  assert.equal(click({ pointerType: '' }), true, '読み上げソフト');
  at.wait(2000);
  at.swipe(line(60, 0)); assert.equal(click(), false, '横に引いた');
  at.swipe(line(0, 0)); assert.equal(click(), true, 'そのあとに押した');
  at.swipe(line(60, 0)); at.state.onto = false;
  at.swipe(line(0, 0)); assert.equal(click(), true, 'そのあとに、束の外を押した');
});

test('押した指が少しぶれても、押したことになる（iPhone は、touchmove を止めると click を作らない）', () => {
  const at = pile(), clicks: number[] = [];
  at.el.addEventListener('click', (e) => clicks.push((e as MouseEvent).clientY));
  assert.equal(at.swipe([[0, 1], [1, 1]]), 2);
  assert.deepEqual([clicks, at.pulls], [[301], []], '1 回だけ、離した所で');
  const lift = () => at.send('touchend', [195, 300], { touches: [], changedTouches: [{ clientX: 195, clientY: 300 }] }).defaultPrevented;
  at.send('pointerdown', [195, 300]); at.send('touchmove', [195, 301]); at.send('pointerup', [195, 301]);
  assert.deepEqual([lift(), clicks.length], [true, 2], 'ブラウザの click と重ならないよう、止めてから送る');
  at.send('pointerdown', [195, 300]); at.send('pointerup', [195, 300]);
  assert.deepEqual([lift(), clicks.length], [false, 2], 'ぶれなければ、ブラウザに任せる');
  at.swipe([[0, 0]], { end: 'pointercancel' });
  at.swipe(line(0, 60)); at.wait(2000);
  at.swipe(line(60, 0));
  assert.equal(clicks.length, 2, '引いた指と、取り上げられた指では送らない');
  at.send('pointerdown', [195, 300]); at.send('touchmove', [195, 301]);
  at.send('touchend', [195, 301], { touches: [{}], changedTouches: [{ clientX: 195, clientY: 301 }] }); // 2 本目は棚の外
  at.send('pointerdown', [195, 300]); at.send('touchmove', [195, 301]);
  at.send('pointerdown', [100, 300], { pointerId: 2, isPrimary: false });
  at.send('touchend', [195, 301], { touches: [{}] }); at.send('touchend', [100, 300], { touches: [], changedTouches: [{ clientX: 100, clientY: 300 }] });
  assert.equal(clicks.length, 2, '2 本の指でも送らない');
  const edge = pile(99);
  edge.el.addEventListener('click', () => clicks.push(0));
  assert.equal(edge.swipe([[0, 1]]), 0);
  assert.equal(clicks.length, 2, '止めなかった指の click は、ブラウザが作る');
});

test('マウスのボタンを棚の外で離したあと、戻ってきただけではめくれない', () => {
  const at = pile();
  at.send('pointerdown', [195, 300], { pointerType: 'mouse' });
  for (const y of [330, 200]) at.send('pointermove', [195, y], { pointerType: 'mouse', buttons: 0 });
  assert.deepEqual([at.state.at, at.pulls], [40, []]);
  at.send('pointerdown', [195, 300], { pointerType: 'mouse' });
  for (const y of [320, 367]) { at.wait(200); at.send('pointermove', [195, y], { pointerType: 'mouse', buttons: 1 }); }
  assert.equal(at.state.at, 41, '押しているあいだは、めくれる');
});

test('滑っている束に触れると、そこで止まる。止めただけの指では、本を開かない', () => {
  const at = pile();
  at.state.slow = true; // 滑っている途中にする
  at.swipe(line(0, 180, 6));
  const to = at.drops.at(-1)!;
  at.state.at = 44.4;
  at.wait(100);
  at.swipe(line(0, 0));
  assert.ok(to > 45);
  assert.deepEqual([at.pulls.at(-1), at.drops.at(-1)], [44.4, 44], '触れた所で止まり、いちばん近い本に収まる');
  assert.equal(at.send('click', [195, 300]).defaultPrevented, true);
  at.state.at = 40; at.swipe(line(0, 36, 4)); // 41 へ滑っている途中で、もう 1 回払う
  at.state.at = 40.4; at.swipe(line(0, 36, 4));
  assert.deepEqual(at.drops.slice(-2), [41, 42], '払った数だけ進む');
  at.state.at = 41.8; at.swipe(line(0, 0));
  assert.equal(at.send('click', [195, 300]).defaultPrevented, false, 'ほとんど収まった束は、すぐに押せる');
  at.wait(2000); at.state.at = 20; // ボタンや目盛りで、別の所へ動いた
  at.swipe(line(0, 0));
  assert.equal(at.send('click', [195, 300]).defaultPrevented, false, '滑り終えたあとは、ふつうに押せる');
});

// ---------- 3D の棚
const items = demoLibrary().books.map((book) => toItem(book));
const LOWER: Point = [195, 500], PLATE: Point = [195, 570]; // 倒した山の上と、箱の前の板の上
function hall(name: ModeId, index = 40) {
  const canvas = Object.assign(new EventTarget(), {
    style: {}, clientHeight: 700, setPointerCapture() {}, getContext: () => ({}), getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 700 }),
  });
  const studio = { scene: new Scene(), covers: { tintOf: () => new Color(), want() {}, get() {} }, idle: [], size: { w: 390, h: 844 }, reducedMotion: false, wake() {}, finishClosing() {}, coming: () => null };
  const seen: number[] = [], boxes: number[] = [], plays: number[] = [];
  let flips = 0;
  const made = createHall(name, canvas as unknown as HTMLCanvasElement, studio as never, { onIndex: (i) => seen.push(i), onBox: (step) => boxes.push(step), onAisle() {}, onPlayRequest: (i) => plays.push(i), onFlip: () => flips++ });
  const box = (n: number) => ({ name: String(n), items, at: index });
  made.setView([box(0), box(1), box(2)], 1, index, 0);
  made.frame({ x: 0, y: 100, w: 390, h: 500 });
  made.look(0);
  const frame = (ms: number) => { made.step(ms / 1000); }, pen = hand(canvas, frame);
  /** そのまま ms だけ待つ。棚もそのぶん動く */
  const run = (ms: number) => { pen.wait(ms); for (let t = 0; t < ms; t += 16) frame(16); };
  run(16);
  return { made, studio, canvas, seen, boxes, plays, flips: () => flips, run, ...pen };
}

test('3D のクレートは、選んでいる箱の束の上でだけ、縦に引いてめくれる。左右の余白、上の背景、横の箱、横の動きでは動かない', () => {
  const at = hall('crate');
  for (const spot of [[10, 350], [380, 350], [30, 250], [360, 450], [195, 20], [60, 110], [195, 690]] as Point[]) {
    assert.equal(at.swipe(line(0, 150), { at: spot }) + at.swipe(line(0, -150), { at: spot }), 0, `${spot} はページを流す`);
  }
  at.swipe(line(-300, 0)); at.swipe(line(-150, 100));
  assert.deepEqual([at.made.index, at.seen, at.boxes], [40, [], []]);
  for (const spot of [[195, 300], [150, 300], [240, 350]] as Point[]) { assert.ok(at.swipe(line(0, 30, 3), { at: spot }) > 0, `${spot} は束の上`); at.run(1500); }
  assert.deepEqual([at.made.index, at.seen, at.flips()], [43, [41, 42, 43], 3], '短く払うと 1 枚ずつ。1 枚に 1 回、音が鳴る');
  at.swipe(line(0, -247, 30), { pace: 40 });
  at.run(1500);
  assert.deepEqual([at.made.index, at.flips()], [39, 7], '長く引けば、続けて何枚も');
  assert.ok(at.swipe(line(0, 150), { at: LOWER, end: 'pointercancel' }) > 0, '手前へ倒した山の上でも');
  assert.equal(at.swipe(line(0, 150), { at: PLATE, end: 'pointercancel' }), 0, '箱の前の板は、束ではない');
  at.run(1500);
  for (let i = 0; i < 4; i++) { at.swipe(line(0, 30, 3)); at.run(90); }
  at.run(1500);
  assert.equal(at.made.index, 43, '滑り終わるのを待たずに続けて払っても、払った数だけめくれる');
  const rang = at.flips();
  at.made.goTo(10); at.run(3000);
  assert.deepEqual([at.made.index, at.flips()], [10, rang], 'ボタンや目盛りで動いたときは、めくる音を鳴らさない');
  assert.deepEqual([at.boxes, at.plays], [[], []]);
  at.made.near = true; // 画面に見えているあいだだけ、箱が滑る
  at.made.setView([0, 1, 2].map((n) => ({ name: String(n), items, at: 40 })), 2, 40, 1);
  at.run(48); at.swipe(line(0, 30, 3));
  assert.equal(at.made.index, 41, '箱を替えた直後、箱がまだ滑ってくる途中でも');
});

test('はじめの本では、奥へ押す指がページを流す', () => {
  const at = hall('crate', 0);
  assert.equal(at.swipe(line(0, -200), { end: 'pointercancel' }), 0);
  assert.equal(at.made.index, 0);
  assert.equal(at.swipe(line(0, 150), { at: LOWER }), 0, '倒した本がまだ無ければ、そこは束ではない');
  assert.ok(at.swipe(line(0, 30, 3)) > 0);
  assert.equal(at.made.index, 1);
});

test('盤が棚へ戻る途中でも、束を引ける。引きずったペンでは、本を開かない', () => {
  const at = hall('crate');
  const away = new PerspectiveCamera(); // まだ棚へ戻る途中のカメラ
  away.position.x = 50;
  away.updateMatrixWorld();
  let coming: object | null = { canvas: at.canvas, camera: away };
  const moved = [...items.slice(20), ...items.slice(0, 20)]; // 盤が収まると、並びが変わる
  Object.assign(at.studio, { coming: () => coming, finishClosing() {
    if (!coming) return;
    coming = null;
    at.made.setOut(false);
    at.made.setView([0, 1, 2].map((n) => ({ name: String(n), items: moved, at: 20 })), 1, 20, 0);
  } });
  at.made.setOut(true);
  assert.ok(at.swipe(line(0, 30, 3)) > 0);
  assert.deepEqual([at.made.index, moved[20]], [21, items[40]], '見ていた本の、次の本へめくれる');
  at.run(1500);
  const click = (spot: Point) => { page.dispatchEvent(new Event('pointerdown')); at.send('pointerdown', spot, { pointerType: 'pen' }); at.send('pointermove', [195, 300], { pointerType: 'pen' }); at.send('pointerup', [195, 300], { pointerType: 'pen' }); at.send('click', [195, 300]); };
  at.studio.scene.updateMatrixWorld(true); // 描く代わり
  click([10, 350]);
  assert.deepEqual([at.made.index, at.plays], [21, []]);
  click([190, 300]);
  assert.deepEqual(at.plays, [21], 'その場で押せば、のる');
});

test('マウスと、ほかの棚は前のまま: クレートを横に引けば隣の箱、縦に引けば本。フローは指で続けて送れる', () => {
  const at = hall('crate');
  at.swipe(line(-200, 0), { pointerType: 'mouse' });
  assert.deepEqual([at.made.index, at.boxes], [40, [1]]);
  const drags = ([[195, 300], [10, 350]] as Point[]).map((spot) => { at.made.goTo(40, true); at.swipe(line(0, 300, 30), { at: spot, pointerType: 'mouse', pace: 40 }); return at.made.index; });
  assert.ok(drags[0] > 41 && drags[0] === drags[1], `マウスは、束の外で引いても同じ: ${drags}`);
  const flow = hall('flow');
  assert.equal(flow.swipe(line(-300, 0)), 0);
  assert.ok(flow.made.index > 41, String(flow.made.index));
});

// ---------- 平面の棚
/** 平面の棚が使うぶんだけの、画面の部品 */
class Part extends EventTarget {
  up: Part | null = null;
  kids: Part[] = [];
  name = '';
  style = { cssText: '' };
  setAttribute(key: string, value: string) { if (key === 'class') this.name = value; }
  append(...kids: Part[]) { for (const kid of kids) kid.up = this; this.kids.push(...kids); }
  replaceChildren(...kids: Part[]) { this.kids = []; this.append(...kids); }
  closest(selector: string): Part | null { return `.${this.name}` === selector ? this : this.up?.closest(selector) ?? null; }
  setPointerCapture() {}
}

test('平面のクレートは、ジャケットの上でだけめくれる。ジャケットを並べる枠の空いた所と、その外では、ページが流れる', (t) => {
  Object.assign(globalThis, { Node: Part, devicePixelRatio: 1, cancelAnimationFrame() {} });
  Object.assign(document, { fonts: { load: () => new Promise(() => {}) } }); // 書体を待たせておけば、表紙は描かれない
  t.mock.method(document, 'createElement', () => new Part());
  const art = { flow: new Part(), crate: new Part(), wall: new Part(), ring: new Part() }, seen: number[] = [];
  const events = { hall: () => ({ onIndex: (i: number) => seen.push(i), onFlip() {} }), onCue() {} };
  const stage = new FlatStage(art as never, new Part() as never, events as never, true);
  const last = items.length - 1, at = hand(art.crate), row = art.crate.kids[0];
  stage.setView('crate', [{ name: 'すべて', items, at: last }], 0, last);
  assert.deepEqual([row.name, row.kids.map(({ name }) => name)], ['flat-row', ['flat-jacket']], '末尾では、1 枚だけが枠の下寄りに置かれる');
  const cover = row.kids[0].kids[0];
  let under: Part | null = null; // 指の真下にある部品。target は、ブラウザが触れたとみなした部品
  Object.assign(document, { elementFromPoint: () => under });
  for (const [on, target] of [[row, row], [art.crate, art.crate], [row, cover], [null, cover]] as const) {
    under = on;
    assert.equal(at.swipe(line(0, -60), { target }), 0, 'ページが流れる。Chrome が、近くのジャケットに触れたとみなしても');
  }
  assert.deepEqual(seen, []);
  under = cover;
  assert.equal(at.swipe(line(0, -36), { target: cover }), 8, 'ジャケットの上なら、めくれる');
  assert.deepEqual(seen, [last - 1]);
});
