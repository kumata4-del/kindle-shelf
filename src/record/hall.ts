// 1 つの魅せ方の区画。棚の位置・選んでいる本・木箱の通路・指の動きを持つ。絵は、stage.ts の描き手を借りて自分の canvas に写す
import { Box3, Color, Frustum, Matrix4, PerspectiveCamera, Raycaster, Vector2, Vector3, type Object3D, type Scene } from 'three';
import type { ModeId } from '../core/prefs.ts';
import type { Item } from '../core/types.ts';
import type { Covers } from './covers.ts';
import { onPull } from './flick.ts';
import { AISLE, CRATE, RING, apart, layoutOf, mod, pileOf, ringed, standing, wallGrid, wallShot, wallStop, wallY, type Rect } from './layouts.ts';
import { FOV } from './shared.ts';
import { createShelf, type Box, type Lane, type Placed } from './shelf.ts';

const TAU = Math.PI * 2;
const TAN = Math.tan((FOV * Math.PI) / 360);
const DWELL = 160; // ms
const SPRING = 8.5; // 通路を滑らせるばねの速さ (1/秒)

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** 画面の大きさ（CSS px）。区画は画面より低いが、遠近は画面いっぱいの絵と同じ高さで決める */
export interface Size { w: number; h: number }
/** カメラの構え。ox・oy は、枠の中央を UI の無い所へずらす量 (px) */
export interface View { position: Vector3; target: Vector3; ox: number; oy: number }
export const pose = (): View => ({ position: new Vector3(), target: new Vector3(), ox: 0, oy: 0 });
/** UI が占めない矩形 rect の中央に、unitsW×unitsH の広さを収める。1 単位の CSS px を返す */
export function frameShot(out: View, size: Size, rect: Rect, unitsW: number, unitsH: number, maxPpu: number, at: Vector3, elevation: number): number {
  const k = Math.min(rect.w / unitsW, rect.h / unitsH, maxPpu);
  const d = size.h / (2 * TAN * k);
  out.target.copy(at);
  out.position.set(at.x, at.y + d * Math.sin(elevation), at.z + d * Math.cos(elevation));
  out.ox = size.w / 2 - (rect.x + rect.w / 2);
  out.oy = size.h / 2 - (rect.y + rect.h / 2);
  return k;
}
/** 画面いっぱいの絵のうち、上から height ぶんだけを写す */
export function applyCamera(cam: PerspectiveCamera, v: View, size: Size, height = size.h): void {
  cam.position.copy(v.position);
  cam.lookAt(v.target);
  cam.aspect = size.w / size.h;
  cam.setViewOffset(size.w, size.h, v.ox, v.oy, size.w, height);
  cam.updateMatrixWorld();
}
/** マウスに合わせて視点が少し動く。引いた構図ほど大きく動かし、奥行きの出方をそろえる */
export function createGaze() {
  const to = new Vector2(), now = new Vector2();
  return {
    to, now,
    get moving() { return now.distanceToSquared(to) > 1e-6; },
    sway(v: View, dt: number): void {
      now.lerp(to, 1 - Math.exp(-dt * 5));
      const k = v.position.distanceTo(v.target) / 8.4;
      v.position.x += now.x * 0.16 * k;
      v.position.y += now.y * -0.06 * k;
    },
  };
}

export interface HallEvents {
  /** 選んでいる本が替わった */
  onIndex(index: number): void;
  /** クレートで step 個となりの箱へ。exact=その箱そのものを押した。そうでなければ払ったので、両端で止まる */
  onBox(step: number, exact: boolean): void;
  /** 木箱の通路が動いた。at=正面の箱（小数可）、pitch=箱の間隔 (px) */
  onAisle(at: number, pitch: number): void;
  onPlayRequest(index: number): void;
  /** クレートで、手で引いた束が 1 枚めくれた */
  onFlip(): void;
}
/** 4 つの区画で分け合うもの */
export interface Studio {
  scene: Scene;
  covers: Covers;
  idle: Placed[];
  size: Size;
  reducedMotion: boolean;
  /** 次のコマを描く */
  wake(): void;
  /** 盤が棚へ戻る途中なら、最後まで飛ばす */
  finishClosing(): void;
  /** この区画へ戻ってくる途中のジャケットと、それを写している canvas とカメラ */
  coming(hall: Hall): { object: Object3D; canvas: HTMLCanvasElement; camera: PerspectiveCamera } | null;
}
interface Drag { id: number; x: number; y: number; pos: number; moved: boolean; caught: boolean; samples: [time: number, at: number][] }

export type Hall = ReturnType<typeof createHall>;
export function createHall(name: ModeId, canvas: HTMLCanvasElement, studio: Studio, { onIndex, onBox, onAisle, onPlayRequest, onFlip }: HallEvents) {
  const { size, covers, reducedMotion } = studio;
  const form = layoutOf(name), wall = name === 'wall', crated = name === 'crate';
  const pen = canvas.getContext('2d', { alpha: false })!;
  const shelf = createShelf(name, studio);
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 80);
  const view = pose(), shot = pose();
  const gaze = createGaze();
  let items: Item[] = [];
  let rows = 1, cols = 1, gap = 1; // ウォールの段と列の数、列の間隔。ほかは 1
  let ppu = 200; // 中央ジャケット位置での 1 単位あたりの CSS px
  let pos = 0; // 棚の位置。単位は layouts.ts を参照
  let target = 0;
  let index = 0;
  let bias = 0; // ウォールで選んでいる列の、中央からのずれ。流しても選択はその場所に留まる
  let out = false; // 選んでいる 1 枚が、ターンテーブルへ出ている
  let byHand = false, passed = 0; // 手で引いて動かしているか（離したあとの滑りも含む）と、いちばん手前に来ている本
  // 木箱の通路。at=正面に来ている箱（小数可）、goal=いま見ている箱、v=速さ（箱/秒）、lit=指した箱、on=いまも指しているか、glow=その明るさ
  const aisle: Lane & { v: number; on: boolean } = { at: 0, goal: 0, v: 0, lit: null, on: false, glow: 0, names: [''], frustum: new Frustum() };
  const lamp = { x: 0, y: wallY(0, 1), k: 1 }; // ウォールの選んでいる 1 枚を照らす灯り
  const fixture = { flow: +(name === 'flow'), crate: +crated, wall: +wall, ring: +(name === 'ring'), pan: 0, gap: 1, turn: 0, rows: 1, spot: lamp, aisle };
  const amb = new Color('#6a5a4a'), tone = new Color().copy(amb); // 部屋の灯りの色。選んでいる本の色を、ゆっくり追いかける
  const tmpM = new Matrix4(), tmpV = new Vector3(), box = new Box3();

  function touch(): void { hall.dirty = true; studio.wake(); }
  /** 選んでいる本の表紙の色へ、部屋の灯りを寄せていく */
  function tint(): void { if (items[index]) tone.copy(covers.tintOf(items[index])); }

  // ---------- 棚の移動 ----------
  const last = () => Math.max(0, items.length - 1);
  const colOf = (i: number) => Math.floor(i / rows);
  /** 位置 t にいちばん近い、止まれる所 */
  const stop = (t: number) => wallStop(t, cols, colOf(last()));
  /** 棚の端より先へは動かさない。ウォールは、端の列が画面の端に来たら止める */
  const within = (t: number) => clamp(t, stop(0), stop(Infinity));
  /** 本 i を選ぶ。棚は動かさない */
  function choose(i: number): void {
    bias = colOf(i) - target;
    shelf.select(i);
    if (i === index) return;
    index = i;
    tint();
  }
  /** 選んでいる本が中央に来る位置へ、動きを付けずに合わせる */
  function center(): void {
    byHand = false;
    pos = target = stop(colOf(index));
    choose(index);
  }
  function setTarget(t: number): void {
    byHand = true;
    const n = Math.round(t), to = studio.coming(hall) && !wall ? items[n] : undefined;
    studio.finishClosing(); // 記録の変更が並びに反映されると、番号がずれることがある。向かう先は本で探し直す
    const at = to ? items.findIndex(({ id }) => id === to.id) : -1; // 記録を変えた本は、別の値に置き換わっている
    target = within(at < 0 ? t : t + at - n);
    const i = wall
      ? Math.min(last(), clamp(Math.round(target + bias), 0, colOf(last())) * rows + (index % rows))
      : Math.round(target);
    if (i === index) return;
    index = i;
    shelf.select(i);
    tint();
    onIndex(i);
  }
  /** 流し終えたら、最寄りの 1 枚（ウォールは 1 列）に揃える */
  function settle(t: number): void {
    setTarget(stop(t));
    bias = colOf(index) - target;
    if (reducedMotion) pos = target;
    touch();
  }
  function goTo(i: number, instant = false): void {
    studio.finishClosing(); // 並びが変わりうるので、番号を確かめるより先に
    byHand = false;
    setHover(null);
    i = clamp(Math.round(i), 0, last());
    // ウォールで既に見えている本なら、棚は動かさず灯りだけを移す。流している途中だったなら、列のそろう所へ止める
    target = stop(Math.abs(colOf(i) - target) > (cols - 1) / 2 ? colOf(i) : target);
    const moved = i !== index;
    choose(i);
    if (moved) onIndex(i);
    if (instant || reducedMotion) pos = target;
    touch();
  }
  function stepShelf(dt: number): boolean {
    // 遠くへ跳ぶときは手前まで詰めてから、速くめくれて止まるように見せる
    const run = wall ? cols * 1.6 : 26;
    if (Math.abs(target - pos) > run) pos = target - Math.sign(target - pos) * run;
    const d = target - pos;
    if (!d) return false;
    pos = Math.abs(d) < 0.0008 ? target : pos + d * (1 - Math.exp(-dt * 8.5));
    return true;
  }
  /** 通路を goal の箱まで滑らせる。途中で行き先が変わっても、速さは途切れない */
  function stepAisle(dt: number): boolean {
    const glow = aisle.glow + (+aisle.on - aisle.glow) * (1 - Math.exp(-dt * 11));
    const lighting = Math.abs(glow - aisle.glow) > 0.002;
    if (lighting) aisle.glow = glow;
    if (gripped || (aisle.at === aisle.goal && !aisle.v)) return lighting;
    const w = SPRING, e = Math.exp(-w * dt), x = aisle.at - aisle.goal, t = (aisle.v + w * x) * dt; // 行き過ぎずに止まるばね
    aisle.at = aisle.goal + (x + t) * e;
    aisle.v = (aisle.v - w * t) * e;
    if (reducedMotion || (Math.abs(aisle.at - aisle.goal) < 0.0008 && Math.abs(aisle.v) < 0.01)) park();
    return true;
  }
  function park(): void { aisle.at = aisle.goal; aisle.v = 0; }
  /** 通路の左右で、指している箱。いま見ている箱から何番目か（どれも指していなければ 0） */
  function besideAt(): number {
    if (!crated) return 0;
    const seen = shelf.slotAt(ray); // 見えているジャケットが先。手前の箱の上の空いた所に、奥の箱のジャケットが見えている
    if (seen !== null) return seen - aisle.goal;
    const mid = Math.round(aisle.at);
    let best = 0, near = Infinity;
    for (let slot = mid - AISLE.side; slot <= mid + AISLE.side; slot++) {
      if (!standing(slot, aisle.names.length)) continue;
      const x = (slot - aisle.at) * AISLE.pitch;
      box.min.set(x - CRATE.half, 0, CRATE.back);
      box.max.set(x + CRATE.half, CRATE.side, CRATE.front);
      const d = slot === aisle.goal ? Infinity : ray.ray.intersectBox(box, tmpV)?.distanceTo(ray.ray.origin) ?? Infinity;
      if (d < near) { near = d; best = slot - aisle.goal; }
    }
    return best;
  }

  // ---------- 指とマウス。縦の動きはページのもの。棚が受けるのは、横の動きと、押した・指した場所だけ。クレートの指の動きと、マウスの横の動きは flick.ts ----------
  const ray = new Raycaster();
  const point = new Vector2();
  let drag: Drag | null = null;
  let gripped = false; // 通路を手で動かしている
  let tapped = false; // 直前の操作が、引きずらずに離したものか
  const press = new Vector2();
  let snap = 0;
  const aim = (e: MouseEvent, from: { canvas: HTMLCanvasElement; camera: PerspectiveCamera } = studio.coming(hall) ?? { canvas, camera }) => {
    const r = from.canvas.getBoundingClientRect();
    point.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(point, from.camera);
  };
  if (crated) onPull(canvas, {
    on(e) {
      if (e.pointerType === 'mouse' || !items.length) return false;
      aim(e, { canvas, camera }); // 盤が戻る途中でも、箱が滑ってくる途中でも、束が収まる場所で見分ける
      return pileOf(index, last() - index).some((pile) => ray.ray.intersectsBox(pile));
    },
    get at() { return pos; },
    get last() { return last(); },
    pull(to) { setTarget(to); pos = target; touch(); },
    drop: settle,
  }, {
    grab() {
      studio.finishClosing(); // 記録の変更が並びに反映されると、箱の番号も変わる
      gripped = true;
      setHover(null);
      canvas.style.cursor = 'grabbing';
      // 輪に並べていても、払って動くのは先頭の箱から末尾の箱まで。札を押して離れた箱へ滑っている途中でも、受けた所から動かせる
      const { at, goal } = aisle, n = Math.max(1, aisle.names.length), seat = mod(goal, n), on = (slot: number) => (ringed(n) ? slot : clamp(slot, 0, n - 1));
      return { at, lo: Math.min(at, seat ? on(Math.min(at, goal) - 1) : goal), hi: Math.max(at, seat < n - 1 ? on(Math.max(at, goal) + 1) : goal), pitch: ppu * AISLE.pitch };
    },
    slide(to) { aisle.at = to; touch(); },
    leave(way, v) {
      gripped = false;
      canvas.style.cursor = '';
      if (way) onBox(way, false);
      const most = SPRING * Math.abs(aisle.goal - aisle.at); // これより速いと、ばねが行き過ぎて、端の箱の外が見える
      aisle.v = clamp(v * 1000, -most, most);
      touch();
    },
  });
  addEventListener('pointerdown', () => { tapped = false; }, true); // 長押しのあとは click が来ない。残った印で、小窓を閉じるタップを棚に効かせない
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || drag) return;
    press.set(e.clientX, e.clientY);
    if (crated && e.pointerType !== 'mouse') { tapped = true; return; } // ここで受けるのは、押したときだけ
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pos, moved: false, caught: false, samples: [[e.timeStamp, pos]] };
    // 流れているウォールは、触れたら止まる。止めただけの指で本を開かない
    if (wall && Math.abs(target - pos) > 0.3) { drag.caught = true; setTarget(pos); }
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !reducedMotion) gaze.to.set((e.clientX / size.w) * 2 - 1, (e.clientY / size.h) * 2 - 1);
    if (!drag) {
      if (e.pointerType === 'mouse') { hover = e; touch(); }
      return;
    }
    if (e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, far = Math.hypot(dx, dy);
    if (!drag.moved) {
      // 指の縦の動きは、ページを流すもの
      if (far < 7 || (e.pointerType !== 'mouse' && Math.abs(dy) >= Math.abs(dx))) return;
      if (crated && Math.abs(dx) >= Math.abs(dy)) { drag = null; return; } // 横の動きは、箱を移る
      drag.moved = true;
      studio.finishClosing(); // 記録の変更が並びに反映されると、位置も箱の番号も変わる
      Object.assign(drag, { pos, samples: [[drag.samples[0][0], pos]] }); // 押さえている間に棚が動いていても、いまの場所から引く
      drag.x += (dx / far) * 7;
      drag.y += (dy / far) * 7;
      canvas.style.cursor = 'grabbing';
      setHover(null);
    }
    const to = drag.pos + form.drag(e.clientX - drag.x, e.clientY - drag.y, ppu, gap);
    drag.samples.push([e.timeStamp, to]);
    if (drag.samples.length > 6) drag.samples.shift();
    setTarget(to);
    pos = target;
    touch();
  });
  const release = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { moved, caught, samples } = drag;
    drag = null;
    tapped = e.type === 'pointerup' && !moved && !caught;
    canvas.style.cursor = '';
    if (moved) {
      const [t0, a] = samples[0];
      const [t1, b] = samples.at(-1)!;
      const v = e.timeStamp - t1 < 80 && t1 > t0 ? (b - a) / (t1 - t0) : 0; // 棚の単位/ms
      const run = wall ? cols * 2 : 45;
      settle(pos + clamp(v * 260, -run, run));
    } else if (caught || (wall && target !== stop(target))) settle(pos); // 流したホイールが収まる前に押さえていた壁も、ここでそろえる
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release); // ページが流れ始めた
  // pointerup で画面を切り替えると、続く click が同じ場所に現れたボタンを押してしまう。必ず click で受ける
  canvas.addEventListener('click', (e) => {
    if (!tapped) return;
    tapped = false; // 押し始めを受け取っていない click（小窓を閉じただけのタップ）では動かさない
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) >= 20) return; // 引きずったあとにも click を送るペンがある
    aim(e);
    const i = shelf.pick(ray, studio.coming(hall)?.object);
    const it = i === null ? undefined : items[i];
    // 滑っている箱の本には触れない。隣の箱を続けて 2 回押したときに、動いてきた本が開いてしまう
    if (it && crated && Math.abs(aisle.goal - aisle.at) >= 0.1) return;
    const beside = it ? 0 : besideAt();
    if (beside) { onBox(beside, true); return; }
    if (!it) return;
    studio.finishClosing(); // 記録の変更が並びに反映されると、番号がずれることがある
    const at = items.findIndex(({ id }) => id === it.id);
    if (at < 0) return;
    if (wall || (at === index && Math.abs(target - pos) < 0.5)) onPlayRequest(at);
    else goTo(at);
  });
  canvas.addEventListener('pointerleave', () => { hover = null; gaze.to.set(0, 0); setHover(null); aisle.on = false; touch(); canvas.style.cursor = ''; });
  // 縦のホイールには触れず、ページに任せる。棚が受けるのは、トラックパッドの横払いと Shift＋ホイールだけ
  canvas.addEventListener('wheel', (e) => {
    if (!items.length || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    if (crated) {
      // 慣性で続くぶんも含めて、ひと払いで 1 箱だけ進む
      if (e.timeStamp - swipe.time > 160 || e.deltaX * swipe.sum < 0) swipe.sum = 0;
      swipe.time = e.timeStamp;
      if (Math.abs(swipe.sum) < 40 && Math.abs(swipe.sum += e.deltaX) >= 40) onBox(Math.sign(e.deltaX), false);
      return;
    }
    setHover(null);
    const px = e.deltaX * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? size.h : 1);
    // マウスの 1 ノッチは必ず 1 枚（ウォールは 1 列）。トラックパッドの細かい量は積算して、止まったら最寄りに吸着
    setTarget(target + (Math.abs(px) >= 80 ? Math.sign(px) * Math.max(1, Math.round(Math.abs(px) / 110)) : px / (wall ? ppu * gap : 70)));
    clearTimeout(snap);
    snap = window.setTimeout(() => { if (!out && !drag) { settle(target); hover = e; } }, 130);
    touch();
  }, { passive: true });

  const swipe = { time: 0, sum: 0 };
  let hover: MouseEvent | null = null;
  let hovered: number | null = null;
  let rest = 0;
  function setHover(i: number | null): void {
    if (i === hovered) return;
    hovered = i;
    shelf.setHover(i);
    clearTimeout(rest);
    // ウォールは、指を留めたジャケットが選ばれる。下のボタンへ向かう途中で横切っただけでは替えない
    if (wall && i !== null && i !== index) rest = window.setTimeout(() => { if (!out && !drag && items[i]) { choose(i); onIndex(i); touch(); } }, DWELL);
  }
  function stepHover(): void {
    if (!hover || drag || gripped || pos !== target || aisle.at !== aisle.goal) return; // 棚が止まってから、指の下にあるものを拾う
    aim(hover);
    const free = !studio.coming(hall);
    const i = free ? shelf.pick(ray) : null;
    const beside = i === null && free ? besideAt() : 0;
    canvas.style.cursor = i === null && !beside ? 'grab' : 'pointer';
    setHover(i);
    aisle.on = beside !== 0;
    if (beside) aisle.lit = aisle.goal + beside;
    hover = null;
    hall.dirty = true;
  }

  const hall = {
    name, canvas, camera, shelf, view, gaze, amb,
    /** 描き直しが要る */
    dirty: true,
    /** 画面に写っている・もうすぐ写る（stage.ts が見張る） */
    seen: false, near: false,
    height: 1,
    get index() { return index; },
    get item(): Item | undefined { return items[index]; },
    homeOf: () => shelf.homeOf(index, pos),
    touch, goTo, choose, center,
    has: (i: number) => !!items[i],
    /** 表紙が描き上がった・差し替わった */
    repaint(ids: ReadonlySet<string>): void {
      if (items[index] && ids.has(items[index].id)) tint();
      if (hall.near && shelf.has(ids)) { shelf.ask(); touch(); }
    },
    /** 選んでいる 1 枚が、ターンテーブルへ出た・戻った */
    setOut(on: boolean): void { out = on; shelf.hidden(on ? index : null); },
    /** 盤を出す前に、本 i を正面へ。ウォールで見えている本は、棚を動かさずにその場から抜き出す */
    present(i: number): void {
      if (wall && Math.abs(colOf(i) - stop(pos)) < cols / 2) { setHover(null); pos = target = stop(pos); choose(i); } else goTo(i, true);
      drag = null;
      canvas.style.cursor = '';
    },
    /** UI の無い矩形（区画の左上から測る）に、棚を収める */
    frame(rect: Rect): void {
      hall.height = Math.max(1, canvas.clientHeight);
      const grid = wallGrid(rect), s = form.shot?.(rect) ?? wallShot(grid);
      ppu = frameShot(view, size, rect, s.w, s.h, s.max, s.at, s.elevation);
      if (wall) {
        const fresh = grid.rows !== rows || grid.cols !== cols;
        ({ rows, cols, gap } = grid);
        shelf.setGrid(grid, view.position.distanceTo(view.target));
        if (fresh) center();
      }
      hall.dirty = true;
    },
    /** 箱と、いま見ている箱の番号、その中の本の番号。箱が替わればクレートの通路が動く。way=動く向き（1=右 -1=左 0=近いほう） */
    setView(boxes: Box[], now: number, i: number, way: number): void {
      const was = items[index]?.id;
      items = boxes[now].items;
      const n = boxes.length, old = aisle.names, names = items.length ? boxes.map((b) => b.name) : []; // 合う本が無ければ、箱も置かない
      const same = names.length === old.length && names.every((label, k) => label === old[k]), seat = old.indexOf(boxes[now].name);
      aisle.names = names;
      if (reducedMotion || !crated || out || !hall.near || seat < 0) { aisle.goal = now; park(); }
      else if (!same) { // 箱が増減して番号がずれた。次に見る箱が、いまある場所から滑り出す
        aisle.at = now - apart(aisle.at, seat, old.length);
        aisle.goal = now;
        aisle.lit = null;
      } else if (!ringed(n)) aisle.goal = now;
      // 同じ箱が輪の両側にある。押した・払った向きがあればそちらへ、無ければ近いほうへ
      else aisle.goal = way ? aisle.goal + way * mod((now - aisle.goal) * way, n) : Math.round(aisle.at) + apart(Math.round(aisle.at), now, n);
      index = clamp(i, 0, last());
      setHover(null);
      aisle.on = false;
      shelf.setView(boxes, now);
      // 選んでいる本が同じで、いま見えているなら、ウォールの棚は動かさない
      if (wall && was && items[index]?.id === was && Math.abs(colOf(index) - target) <= cols / 2) { pos = target = within(target); choose(index); } else center();
      shelf.hidden(out ? index : null);
      tint();
      touch();
    },
    /** 1 コマ進める。描き直しが要れば true。from は、ターンテーブルへ行き来する間に棚を写しているカメラ */
    step(dt: number, from: PerspectiveCamera | null = null): boolean {
      if (!from) stepHover();
      let active = stepShelf(dt);
      active = stepAisle(dt) || active || !!from;
      const gap = Math.max(Math.abs(amb.r - tone.r), Math.abs(amb.g - tone.g), Math.abs(amb.b - tone.b));
      if (gap >= 0.002) { amb.lerp(tone, 1 - Math.exp(-dt * 3.2)); active = true; }
      active ||= hall.dirty || shelf.dirty || gaze.moving;
      if (!active) return false;
      if (!from) hall.look(dt);
      const { projectionMatrix, matrixWorldInverse } = from ?? camera;
      if (crated) aisle.frustum.setFromProjectionMatrix(tmpM.multiplyMatrices(projectionMatrix, matrixWorldInverse));
      shelf.layout(pos, dt, aisle, hall.seen);
      if (crated && passed !== (passed = Math.round(pos)) && byHand) onFlip();
      hall.dirty = false;
      return true;
    },
    /** 什器の置き方。灯りが選んだ 1 枚へ動いている間は、描いたあとも dirty が残る */
    props(dt: number) {
      if (wall) {
        fixture.pan = pos * gap;
        fixture.gap = gap;
        fixture.rows = rows;
        const lit = hovered ?? index;
        const x = (lit === index ? bias : colOf(lit) - pos) * gap - lamp.x, y = wallY(lit % rows, rows) - lamp.y;
        lamp.x += x * (1 - Math.exp(-dt * 12));
        lamp.y += y * (1 - Math.exp(-dt * 12));
        if (Math.abs(x) + Math.abs(y) > 0.004) hall.dirty = true;
      }
      if (name === 'ring') fixture.turn = (-pos * TAU) / RING.n;
      if (crated) onAisle(aisle.at, ppu * AISLE.pitch);
      return fixture;
    },
    /** この区画のカメラを、今のコマの構えにする */
    look(dt: number): void {
      shot.position.copy(view.position);
      shot.target.copy(view.target);
      shot.ox = view.ox;
      shot.oy = view.oy;
      gaze.sway(shot, dt);
      applyCamera(camera, shot, size, hall.height);
    },
    /** glass の下端 w×h 画素を写し取る */
    copy(glass: HTMLCanvasElement, h: number): void {
      if (canvas.width !== glass.width || canvas.height !== h) { canvas.width = glass.width; canvas.height = h; }
      pen.drawImage(glass, 0, glass.height - h, glass.width, h, 0, 0, glass.width, h);
    },
    /** 画面から遠ざかった。ジャケットを、ほかの区画へ譲る */
    release(): void { shelf.release(); hall.dirty = true; },
  };
  canvas.addEventListener('contextrestored', touch);
  return hall;
}
