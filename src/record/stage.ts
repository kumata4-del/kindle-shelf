// 1 つの空間に棚（魅せ方 4 種）とターンテーブルを置き、カメラと盤の動きをつなぐ
import { ACESFilmicToneMapping, Box3, DoubleSide, Euler, Frustum, Group, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, Quaternion, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from 'three';
import type { Item } from '../core/types.ts';
import { CASE, FOV } from './shared.ts';
import { AISLE, CRATE, RING, WALL, layoutOf, mod, wallRows, wallShot, wallY, type Rect } from './layouts.ts';
import { MODES, type DeckId, type ModeId } from '../core/prefs.ts';
import type { ThemeName } from './decks/kit.ts';
import { createCovers, sent } from './covers.ts';
import { createRoom } from './room.ts';
import { ART_ASPECT, createJacket } from './jacket.ts';
import { createProps } from './props.ts';
import { createShelf, type Box, type Lane } from './shelf.ts';
import type { CueName } from './sound.ts';
import { createDeck } from './deck.ts';
import { createDisc, drawLabel } from './disc.ts';

const TAU = Math.PI * 2;
const RPM33 = (TAU * 100) / 3 / 60;
const TRACKING_SECONDS = 20 * 60; // LP 片面ぶんの時間をかけて針が内周へ進む
const TAN = Math.tan((FOV * Math.PI) / 360);
const DWELL = 160; // ms
const DECK_ELEVATION = (50 * Math.PI) / 180;
const DECK_FROM = 0.12; // カメラがここまで動いたら、ターンテーブルの本体を出す

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
type Ease = (t: number) => number;
const EASE: Record<'inOut' | 'out' | 'in' | 'arm', Ease> = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t * t,
  arm: smooth,
};

/** 画面の枠。shelf=棚、deck=プレーヤー、slot=ライナーノーツの脇でジャケットを立てる場所（無ければ null） */
export interface Focus { shelf: Rect; deck: Rect; slot: { x: number; y: number; size: number } | null }
export interface StageEvents {
  /** 選んでいる本が替わった */
  onIndex(index: number): void;
  /** クレートで step 個となりの箱へ。exact=その箱そのものを押した */
  onBox(step: number, exact: boolean): void;
  /** 木箱の通路が動いた。at=正面の箱（小数可）、pitch=箱の間隔 (px) */
  onAisle(at: number, pitch: number): void;
  onPlayRequest(index: number): void;
  onDeckToggle(): void;
  onCue(name: CueName): void;
  onSettled(mode: 'shelf' | 'deck'): void;
}
/** 矢印キーと PageUp / PageDown で進む冊数。x=左右 y=上下。0 なら、本ではなく箱を移る */
export interface Strides { x: number; y: number; page: number }
/** 舞台。3D（この下）と、WebGL が使えない端末の平面版（flat.ts）が同じ形をしている */
export interface Stage {
  readonly strides: Strides;
  /** 箱と、いま見ている箱の番号、その中の本の番号。箱が替わればクレートの通路が動く。way=動く向き（1=右 -1=左 0=近いほう） */
  setView(boxes: Box[], now: number, index: number, way?: number): void;
  goTo(index: number): void;
  open(index: number): void;
  change(index: number): void;
  eject(): void;
  setPlaying(on: boolean): void;
  setLayout(name: ModeId, focus: Focus): void;
  setTheme(name: ThemeName): void;
  /** プレーヤーの機種を替える。盤とアームの動きは途切れない。prepareDeck が済んでいれば、固まらずに替わる */
  setDeck(name: DeckId): void;
  prepareDeck(name: DeckId): Promise<unknown>;
  setFocus(focus: Focus): void;
  /** 見えていない間は、描くのも動かすのも止める */
  pause(): void;
  resume(): void;
}
/** 動きのタイムラインが持つ量 */
type Key = 'cam' | 'out' | 'fly' | 'land' | 'jacket' | 'pull' | 'arm' | 'lift' | 'flip' | 'layout' | ModeId;
interface Tween { to: number; from: number | null; t: number; dur: number; ease: Ease; done: (finished: boolean) => void }
interface View { position: Vector3; target: Vector3; ox: number; oy: number }
interface Drag { id: number; x: number; y: number; pos: number; moved: boolean; caught: boolean; aside: boolean; samples: [time: number, at: number][] }

/** WebGL2 が使えなければ null */
export function createStage(canvas: HTMLCanvasElement, first: { theme: ThemeName; deck: DeckId; reducedMotion: boolean }, { onIndex, onBox, onAisle, onPlayRequest, onDeckToggle, onCue, onSettled }: StageEvents): Stage | null {
  const { reducedMotion } = first;
  // three.js は失敗をコンソールへ出すので、使えるかどうかを先に確かめる
  if (!document.createElement('canvas').getContext('webgl2')) return null;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 80);
  const deckCam = new PerspectiveCamera(FOV, 1, 0.1, 80); // 到着後のカメラ。スロット位置の逆算に使う
  const room = createRoom(scene);
  const covers = createCovers(ART_ASPECT, coverLoaded);
  const shelf = createShelf({ scene, covers });
  const props = createProps({ scene, renderer });
  const deck = createDeck({ renderer, scene, reducedMotion });
  scene.add(deck.group);

  // 棚から抜いた 1 枚。ジャケットと盤は別々に動く
  const hero = createJacket(covers);
  hero.disc.visible = hero.mirrorDisc.visible = false;
  const disc = createDisc();
  const mirrorDisc = disc.mesh.clone();
  // 載る・離れるときに落ちる影。遠いうちは盤が光の範囲からはみ出し、影の端が直線に切れるので、近づくにつれて大きくする
  const shade = new Mesh(disc.mesh.geometry, new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide }));
  shade.castShadow = true;
  disc.mesh.add(shade);
  const mirrored = new Group();
  mirrored.scale.y = -1;
  mirrored.add(hero.mirror, mirrorDisc);
  const heroGroup = new Group();
  heroGroup.add(hero.object, disc.mesh, mirrored);
  heroGroup.visible = false;
  scene.add(heroGroup);

  let items: Item[] = [];
  let mode: 'shelf' | 'deck' = 'shelf';
  let closing = false;
  let layout: ModeId = 'flow';
  let rows = 1; // ウォールの段数。ほかは 1
  let cols = 0; // ウォールで画面に入る列数（小数）
  let pos = 0; // 棚の位置。単位は layouts.ts を参照
  let target = 0;
  let index = 0;
  let bias = 0; // ウォールで選んでいる列の、中央からのずれ。流しても選択はその場所に留まる
  let heroItem: Item | null = null;
  let playing = false;
  let spinning = false;
  let omega = 0;
  let angle = 0;
  let mark = 0; // プラッターの向きに対する、載せた盤のラベルの傾き
  let coast: { from: number; travel: number; t: number; dur: number } | null = null; // 停止時、ラベルが正立する角度へ惰性で流す
  let dirty = true;
  let token = 0;
  let size = { w: 1, h: 1, ratio: 0 };
  let ppu = 200; // 中央ジャケット位置での 1 単位あたりの CSS px
  let focus: Partial<Focus> = {};
  const view = { shelf: pose(), deck: pose(), from: pose(), now: pose() };
  const slot = { position: new Vector3(), quaternion: new Quaternion(), scale: 1 };
  const look = new Vector2();
  const lookNow = new Vector2();
  // 木箱の通路。at=正面に来ている箱（小数可）、goal=いま見ている箱、v=速さ（箱/秒）、lit=指した箱、on=いまも指しているか、
  // glow=その明るさ、k=箱が揃っている度合い、drop=まだ上にある高さ
  const aisle: Lane & { v: number; on: boolean } = { at: 0, goal: 0, v: 0, lit: null, on: false, glow: 0, k: 0, drop: 0, names: [''], frustum: new Frustum() };

  // ---------- 1 本のタイムライン。各量は途中からでも別の目標へ向け直せる ----------
  // layout=魅せ方の切替の進み、flow/crate/wall/ring=それぞれの什器と背景の灯りがどれだけ現れているか
  const A: Record<Key, number> = { cam: 0, out: 0, fly: 0, land: 0, jacket: 0, pull: 0, arm: 0, lift: 1, flip: 0, layout: 1, flow: 1, crate: 0, wall: 0, ring: 0 };
  const tweens = new Map<Key, Tween>();
  function tween(key: Key, to: number, seconds: number, ease = EASE.inOut, delay = 0): Promise<boolean> {
    tweens.get(key)?.done(false);
    wake();
    return new Promise((done) => {
      tweens.set(key, { to, from: null, t: reducedMotion ? 0 : -delay, dur: reducedMotion ? 0.001 : Math.max(0.001, seconds), ease, done });
    });
  }
  function stepTweens(dt: number): boolean {
    const moving = tweens.size > 0; // 終わったコマも描く
    for (const [key, w] of tweens) {
      w.t += dt;
      if (w.t < 0) continue;
      w.from ??= A[key];
      const k = Math.min(1, w.t / w.dur);
      A[key] = mix(w.from, w.to, w.ease(k));
      if (k === 1) { tweens.delete(key); w.done(true); }
    }
    return moving;
  }
  function jump(values: Partial<Record<Key, number>>): void {
    for (const [key, v] of Object.entries(values) as [Key, number][]) { tweens.get(key)?.done(false); tweens.delete(key); A[key] = v; }
  }
  const wait = (seconds: number) => new Promise((r) => setTimeout(r, reducedMotion ? 0 : seconds * 1000));

  // ---------- カメラ: UI が占めない矩形の中央に被写体を収める ----------
  function pose(): View { return { position: new Vector3(), target: new Vector3(), ox: 0, oy: 0 }; }
  function frameShot(out: View, rect: Rect, unitsW: number, unitsH: number, maxPpu: number, at: Vector3, elevation: number): number {
    const k = Math.min(rect.w / unitsW, rect.h / unitsH, maxPpu);
    const d = size.h / (2 * TAN * k);
    out.target.copy(at);
    out.position.set(at.x, at.y + d * Math.sin(elevation), at.z + d * Math.cos(elevation));
    out.ox = size.w / 2 - (rect.x + rect.w / 2);
    out.oy = size.h / 2 - (rect.y + rect.h / 2);
    return k;
  }
  /** from を渡すと魅せ方の切替。そこに見えていたジャケットが新しい並びへ移っていく */
  function relayout(from: number | null = null): void {
    const full = { x: 0, y: 0, w: size.w, h: size.h };
    const rect = focus.shelf || full;
    const r = layout === 'wall' ? wallRows(rect) : 1;
    const shot = layoutOf(layout).shot?.(rect) ?? wallShot(r);
    ppu = frameShot(view.shelf, rect, shot.w, shot.h, shot.max, shot.at, shot.elevation);
    const c = layout === 'wall' ? size.w / (ppu * WALL.gapX) : 0;
    if (r !== rows || c !== cols) {
      rows = r;
      cols = c;
      shelf.setGrid(layout, rows, cols, from);
      center();
    }
    // ターンテーブルは棚カメラのほぼ真下に置き、棚を見ている間は画角に入らないようにする
    const at = new Vector3(0, 0.36, view.shelf.position.z - 1.2);
    deck.group.position.set(0, 0, at.z);
    frameShot(view.deck, focus.deck || full, 3.34, 2.5, 400, at, DECK_ELEVATION);
    applyCamera(deckCam, view.deck);
    placeSlot();
    shown.arm = -1; // 本体が動いたので、止まっていても影を焼き直す
    wake();
  }
  function blendPose(out: View, a: View, b: View, k: number): View {
    out.position.lerpVectors(a.position, b.position, k);
    out.target.lerpVectors(a.target, b.target, k);
    out.ox = mix(a.ox, b.ox, k);
    out.oy = mix(a.oy, b.oy, k);
    return out;
  }
  /** 棚を見るカメラ。魅せ方の切替中は、前の構図から少し引きながら次の構図へ移る */
  function shelfView(): View {
    if (A.layout === 1) return view.shelf;
    const k = EASE.inOut(Math.min(1, A.layout * (layout === 'ring' ? 1.7 : 1))); // リングは手前に張り出すので、ジャケットより先に引く
    blendPose(view.now, view.from, view.shelf, k);
    view.now.position.z += Math.sin(k * Math.PI) * 1.6;
    return view.now;
  }
  function applyCamera(cam: PerspectiveCamera, v: View): void {
    cam.aspect = size.w / size.h;
    cam.position.copy(v.position);
    cam.lookAt(v.target);
    cam.setViewOffset(size.w, size.h, v.ox, v.oy, size.w, size.h);
    cam.updateMatrixWorld();
  }
  function placeSlot() {
    // スロットが無い画面では、文字の上を横切らないよう盤の真上の画面外へ退く
    const d = focus.deck || { x: 0, w: size.w };
    const s = focus.slot || { x: d.x + d.w * 0.2, y: -300, size: 200 };
    const depth = 3.6;
    const ndc = new Vector3(((s.x + s.size / 2) / size.w) * 2 - 1, 1 - ((s.y + s.size / 2) / size.h) * 2, 0.5);
    const dir = ndc.unproject(deckCam).sub(deckCam.position).normalize();
    const forward = deckCam.getWorldDirection(new Vector3());
    slot.position.copy(deckCam.position).addScaledVector(dir, depth / dir.dot(forward));
    slot.scale = (s.size * 0.95 * 2 * TAN * depth) / size.h / CASE.S; // 斜めに立てると手前側が膨らむぶんを引く
    slot.quaternion.copy(deckCam.quaternion).multiply(new Quaternion().setFromEuler(new Euler(0, 0.2, 0)));
  }

  // ---------- ジャケットと盤の位置を A だけから決める ----------
  const tmpM = new Matrix4();
  const tmpQ = new Quaternion();
  const tmpV = new Vector3();
  const flat = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0));
  const spinQ = new Quaternion();
  const Z = new Vector3(0, 0, 1);
  const p0 = new Vector3();
  const p1 = new Vector3();
  const p2 = new Vector3();
  const p3 = new Vector3();
  function placeHero() {
    const home = shelf.homeOf(index, pos);
    const { pull, arc, mirror } = layoutOf(layout);
    const k = A.jacket;
    const scale = mix(1, slot.scale, k);
    hero.object.position.copy(home.position).addScaledVector(pull, A.pull).lerp(slot.position, k);
    hero.object.position.y += Math.sin(k * Math.PI) * arc;
    hero.setShade(mix(home.shade, 1, Math.max(A.pull, k)));
    hero.object.quaternion.slerpQuaternions(home.quaternion, slot.quaternion, k);
    if (A.flip > 0 && A.flip < 1) hero.object.quaternion.multiply(tmpQ.setFromEuler(new Euler(0, (A.flip < 0.5 ? A.flip : A.flip - 1) * Math.PI, 0)));
    hero.object.scale.setScalar(scale);

    const off = CASE.PEEK * 0.85 + A.out * CASE.S;
    p0.set(off, 0, 0).applyQuaternion(hero.object.quaternion).multiplyScalar(scale).add(hero.object.position);
    const rest = tmpV.copy(deck.spindle).add(deck.group.position);
    p3.copy(rest).y += 1.1;
    p1.copy(p0).add(p2.set(0.5, 0.7, 1.3));
    p2.copy(p3);
    p2.y += 0.9;
    p2.z -= 0.6;
    const t = A.fly;
    const u = 1 - t;
    const m = disc.mesh;
    m.position.set(0, 0, 0)
      .addScaledVector(p0, u * u * u).addScaledVector(p1, 3 * u * u * t)
      .addScaledVector(p2, 3 * u * t * t).addScaledVector(p3, t * t * t);
    m.position.y = mix(m.position.y, rest.y, A.land);
    m.quaternion.slerpQuaternions(hero.object.quaternion, flat, smooth(t));
    // 宙で 1 回転しながら寝ていく。載ったあとはプラッターの回転角
    const turned = mod(angle + mark, TAU);
    m.quaternion.multiply(spinQ.setFromAxisAngle(Z, t < 1 ? smooth(t) * (TAU - turned) : -turned));
    m.scale.setScalar(mix(scale, 1, smooth(t)));
    disc.setVinyl(smooth(clamp((t - 0.12) / 0.7, 0, 1)));
    shade.scale.setScalar(Math.max(0.001, smooth(clamp((t - 0.8) / 0.2, 0, 1))));
    mirrored.visible = mirror && A.cam < 0.6;
    hero.sync();
    mirrorDisc.position.copy(m.position);
    mirrorDisc.quaternion.copy(m.quaternion);
    mirrorDisc.scale.copy(m.scale);
  }

  // ---------- 盤の回転 ----------
  function stepSpin(dt: number): boolean {
    if (coast) {
      coast.t = Math.min(coast.dur, coast.t + dt);
      const k = coast.t / coast.dur;
      angle = coast.from + coast.travel * (1 - (1 - k) * (1 - k));
      omega = (2 * coast.travel * (1 - k)) / coast.dur;
      if (k === 1) { angle %= TAU; omega = 0; coast = null; }
      return true;
    }
    if (!spinning) return false;
    omega = Math.min(RPM33, omega + dt * RPM33 * 1.1);
    angle = (angle + omega * dt) % TAU;
    if (playing && A.lift === 0) A.arm = Math.min(2, A.arm + dt / TRACKING_SECONDS);
    return true;
  }
  function spin(on: boolean): void {
    if (on) { coast = null; spinning = !reducedMotion; return; }
    spinning = false;
    if (omega < 0.05) { omega = 0; return; }
    let travel = TAU - mod(angle + mark, TAU);
    if (travel < 1.4) travel += TAU;
    if (travel > omega * 3) travel = omega * 0.4; // 回り始めてすぐ止めたときは勢いが無く、正立するまで流すと何十秒もかかる。その場で止める
    coast = { from: angle, travel, t: 0, dur: (2 * travel) / omega };
  }

  // ---------- 演出 ----------
  async function needleDown(alive: () => boolean): Promise<void> {
    spin(true);
    deck.setPower(true);
    if (A.arm < 1 || tweens.has('arm')) await tween('arm', Math.max(1, A.arm), 1.05, EASE.arm, 0.15); // 次の盤へ替えかけて戻すと、腕がまだ台へ帰る途中のことがある
    if (!alive()) return;
    if (await tween('lift', 0, 0.62, EASE.arm) && alive()) { onCue('needle'); onSettled('deck'); }
  }
  async function needleUp(home: boolean): Promise<void> {
    if (A.lift < 1 && !tweens.has('lift')) onCue('lift');
    void tween('lift', 1, 0.28, EASE.out);
    if (home) await tween('arm', 0, 0.2 + 0.45 * Math.min(1, A.arm), EASE.arm, 0.16);
  }
  async function discToPlatter(alive: () => boolean, quick: boolean, lead = 0): Promise<void> {
    const k = quick ? 0.62 : 1;
    if (lead) { await wait(lead); if (!alive()) return; }
    mark = -angle; // プラッターがどの向きで止まっていても、ラベルは正立して載る
    onCue('slide');
    void tween('out', 1, 0.62 * k, EASE.inOut);
    const landed = tween('fly', 1, 1.35 * k, EASE.inOut, 0.42 * k);
    if (!(await landed) || !alive()) return;
    if (!(await tween('land', 1, 0.34, EASE.in)) || !alive()) return;
    onCue('land');
    if (playing) await needleDown(alive);
    else onSettled('deck');
  }
  async function discToJacket(k: number, alive: () => boolean): Promise<void> {
    spin(false);
    coast = null;
    if (A.land > 0) { await tween('land', 0, 0.22, EASE.out); if (!alive()) return; }
    omega = 0; // 向きは戻さない。盤が浮いて見えるプラッターの柄や歯車が飛ぶ
    void tween('out', 0, 0.42 * k, EASE.inOut, 0.62 * k * Math.max(0.2, A.fly));
    await tween('fly', 0, 0.85 * k * Math.max(0.15, A.fly), EASE.inOut);
  }

  function setHero(item: Item): void {
    heroItem = item;
    hero.setItem(item);
    if (hero.blank) hero.print();
    hero.bind(true);
    covers.request(item);
    printLabel(item);
    wake();
  }
  function printLabel(item: Item): void {
    disc.material.uniforms.tLabel.value?.dispose();
    disc.setLabel(drawLabel(item, covers.get(item)?.canvas));
  }
  function coverLoaded(item: Item): void {
    wake();
    // 描いている間に記録が変わると、同じ本でも別の値になっている
    if (item.id === items[index]?.id) tint();
    if (hero.item && item.id === hero.item.id) { hero.bind(false); printLabel(hero.item); }
  }
  function tint() { if (items[index]) room.setTint(covers.tintOf(items[index])); }
  function open(i: number): void {
    if (!items[i]) return;
    finishClosing();
    // ウォールで見えている本は、棚を動かさずにその場から抜き出す
    if (layout === 'wall' && Math.abs(colOf(i) - pos) < cols / 2 + 0.4) { setHover(null); target = pos; choose(i); } else goTo(i, true);
    const my = ++token;
    mode = 'deck';
    playing = true;
    setHero(items[i]);
    heroGroup.visible = true;
    shelf.hidden(i);
    deck.group.visible = true;
    // 箱や壁に収まっている魅せ方では、先にジャケットを抜き出してから盤を出す
    const lead = layoutOf(layout).pull.lengthSq() ? 0.34 : 0;
    void tween('pull', 1, 0.5, EASE.out);
    void tween('cam', 1, 1.75, EASE.inOut, 0.3 + lead);
    void tween('jacket', 1, 1.45, EASE.inOut, 0.5 + lead);
    void discToPlatter(() => my === token, false, lead);
  }
  async function change(i: number): Promise<void> {
    if (mode !== 'deck' || !items[i]) return;
    const my = ++token;
    choose(i);
    center();
    shelf.hidden(i);
    playing = true;
    await needleUp(true);
    if (my !== token) return;
    await discToJacket(0.8, () => my === token);
    if (my !== token) return;
    void tween('flip', 1, 0.42, EASE.inOut).then(() => jump({ flip: 0 }));
    await wait(0.21);
    if (my !== token) return;
    setHero(items[index]); // 待つ間に並びが変わっていることがある
    await wait(0.15);
    if (my === token) void discToPlatter(() => my === token, true);
  }
  async function eject(): Promise<void> {
    if (mode !== 'deck') return;
    const my = ++token;
    mode = 'shelf';
    closing = true;
    playing = false;
    deck.setPower(false);
    // 交換の途中で取り出しても、棚へ戻るのは今選ばれている 1 枚
    if (heroItem !== items[index] && items[index]) setHero(items[index]);
    await needleUp(true);
    if (my !== token) return;
    void tween('cam', 0, 1.35, EASE.inOut, 0.1);
    void tween('jacket', 0, 1.2, EASE.inOut, 0.1);
    await discToJacket(1.15, () => my === token);
    if (my !== token) return;
    await Promise.all((['cam', 'jacket', 'out'] as const).map((key) => new Promise<void>((r) => { const w = tweens.get(key); if (!w) r(); else { const d = w.done; w.done = (v) => { d(v); r(); }; } })));
    if (my !== token) return;
    if (layoutOf(layout).pull.lengthSq()) await tween('pull', 0, 0.42, EASE.inOut);
    if (my === token) finishClosing();
  }
  /** 棚へ戻る演出を最後まで飛ばす。戻り切る前に棚を操作したときにも使う */
  function finishClosing() {
    if (!closing) return;
    closing = false;
    token++;
    jump({ cam: 0, out: 0, fly: 0, land: 0, jacket: 0, pull: 0, arm: 0, lift: 1, flip: 0 });
    coast = null;
    spinning = false;
    omega = angle = 0;
    heroGroup.visible = false;
    deck.group.visible = false;
    covers.request(null);
    shelf.hidden(null);
    wake();
    onSettled('shelf');
  }
  function setPlaying(on: boolean): void {
    if (mode !== 'deck' || on === playing) return;
    playing = on;
    deck.setPower(on);
    if (A.land < 1 || tweens.has('land') || heroItem !== items[index]) return; // 載せる途中と交換の途中は、盤が載ったところで playing を見て続きを決める
    const my = ++token;
    if (on) void needleDown(() => my === token);
    else { void needleUp(false); spin(false); }
  }

  // ---------- 棚の移動 ----------
  const last = () => Math.max(0, items.length - 1);
  const colOf = (i: number) => Math.floor(i / rows);
  /** 棚の端。ウォールは端の列が画面の端に来たら止める */
  function ends(): [first: number, last: number] {
    if (layout !== 'wall') return [0, last()];
    const half = (cols - 1) / 2 - 0.2;
    return colOf(last()) <= half * 2 ? [colOf(last()) / 2, colOf(last()) / 2] : [half, colOf(last()) - half];
  }
  const within = (t: number) => { const [lo, hi] = ends(); return clamp(t, lo, hi); };
  /** 本 i を選ぶ。棚は動かさない */
  function choose(i: number): void {
    bias = colOf(i) - target;
    shelf.select(i);
    if (i === index) return;
    index = i;
    tint();
  }
  /** 選んでいる本が中央に来る位置へ、動きを付けずに合わせる */
  function center() {
    pos = target = within(colOf(index));
    choose(index);
  }
  function setTarget(t: number): void {
    const n = Math.round(t), to = closing && layout !== 'wall' ? items[n] : undefined;
    finishClosing(); // 記録の変更が並びに反映されると、番号がずれることがある。向かう先は本で探し直す
    const at = to ? items.findIndex(({ id }) => id === to.id) : -1; // 記録を変えた本は、別の値に置き換わっている
    target = within(at < 0 ? t : t + at - n);
    const i = layout === 'wall'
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
    const [lo, hi] = ends();
    setTarget(t <= lo ? lo : t >= hi ? hi : Math.round(t));
    bias = colOf(index) - target;
    if (reducedMotion) pos = target;
    wake();
  }
  function goTo(i: number, instant = false): void {
    finishClosing(); // 並びが変わりうるので、番号を確かめるより先に
    setHover(null);
    i = clamp(Math.round(i), 0, last());
    // ウォールで既に見えている本なら、棚は動かさず灯りだけを移す
    if (layout !== 'wall' || Math.abs(colOf(i) - target) > (cols - 1) / 2 - 0.2) target = within(colOf(i));
    const moved = i !== index;
    choose(i);
    if (moved) onIndex(i);
    if (instant || reducedMotion) pos = target;
    wake();
  }
  function stepShelf(dt: number): boolean {
    // 遠くへ跳ぶときは手前まで詰めてから、速くめくれて止まるように見せる
    const run = layout === 'wall' ? cols * 1.6 : 26;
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
    if (drag?.aside || (aisle.at === aisle.goal && !aisle.v)) return lighting;
    const w = 8.5, e = Math.exp(-w * dt), x = aisle.at - aisle.goal, t = (aisle.v + w * x) * dt; // 行き過ぎずに止まるばね
    aisle.at = aisle.goal + (x + t) * e;
    aisle.v = (aisle.v - w * t) * e;
    if (reducedMotion || (Math.abs(aisle.at - aisle.goal) < 0.0008 && Math.abs(aisle.v) < 0.01)) park();
    return true;
  }
  function park() { aisle.at = aisle.goal; aisle.v = 0; }
  /** 通路の左右で、指している箱。いま見ている箱から何番目か（どれも指していなければ 0） */
  function besideAt(): number {
    if (layout !== 'crate') return 0;
    const seen = shelf.slotAt(ray); // 見えているジャケットが先。手前の箱の上の空いた所に、奥の箱のジャケットが見えている
    if (seen !== null) return seen - aisle.goal;
    const mid = Math.round(aisle.at);
    let best = 0, near = Infinity;
    for (let slot = mid - AISLE.side; slot <= mid + AISLE.side; slot++) {
      const x = (slot - aisle.at) * AISLE.pitch;
      box.min.set(x - CRATE.half, 0, CRATE.back);
      box.max.set(x + CRATE.half, CRATE.side, CRATE.front);
      const d = slot === aisle.goal ? Infinity : ray.ray.intersectBox(box, tmpV)?.distanceTo(ray.ray.origin) ?? Infinity;
      if (d < near) { near = d; best = slot - aisle.goal; }
    }
    return best;
  }
  const box = new Box3();
  /** 魅せ方を替える。見えていたジャケットが 1 枚ずつ新しい場所へ移り、什器とカメラも入れ替わる。f は、替えたあとの画面の枠 */
  function setLayout(name: ModeId, f: Focus): void {
    if (name === layout) return;
    finishClosing();
    drag = null; // 引きずっている途中でも、位置の単位が変わるのでそこで終わりにする
    tapped = false;
    canvas.style.cursor = '';
    const still = reducedMotion || !items.length || mode === 'deck';
    const { position, target: at, ox, oy } = shelfView();
    Object.assign(view.from, { position: position.clone(), target: at.clone(), ox, oy });
    layout = name;
    focus = f;
    rows = 0; // relayout() で決め直す
    relayout(still ? null : pos);
    if (still) jump({ layout: 1 }); else { jump({ layout: 0 }); void tween('layout', 1, 1.5, (t) => t); }
    for (const { id: key } of MODES) {
      const to = +(key === name);
      if (still) jump({ [key]: to }); else if (A[key] !== to || tweens.has(key)) void tween(key, to, to ? 1.15 : 0.7, EASE.inOut);
    }
    setHover(null);
    hover = null;
    wake();
  }

  // ---------- ポインタ ----------
  const ray = new Raycaster();
  const point = new Vector2();
  let drag: Drag | null = null;
  let tapped = false; // 直前の操作が、引きずらずに離したものか
  let snap = 0;
  const aim = (e: MouseEvent) => {
    point.set((e.clientX / size.w) * 2 - 1, 1 - (e.clientY / size.h) * 2);
    ray.setFromCamera(point, camera);
  };
  /** 載っている盤か、本体の再生ボタンを指しているか。飛んでいる途中の盤には触れない */
  const onDeckHit = () => A.land === 1 && ray.intersectObjects([disc.mesh, ...deck.toggles], true).length > 0;
  addEventListener('pointerdown', () => { tapped = false; }, true); // 長押しのあとは click が来ない。残った印で、小窓を閉じるタップを棚に効かせない
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || drag) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pos, moved: false, caught: false, aside: false, samples: [[e.timeStamp, pos]] };
    // 流れているウォールは、触れたら止まる。止めただけの指で本を開かない
    if (layout === 'wall' && mode === 'shelf' && Math.abs(target - pos) > 0.3) { drag.caught = true; setTarget(pos); }
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !reducedMotion) look.set((e.clientX / size.w) * 2 - 1, (e.clientY / size.h) * 2 - 1);
    if (!drag) {
      if (e.pointerType === 'mouse') { hover = e; wake(); }
      return;
    }
    if (e.pointerId !== drag.id || mode !== 'shelf') return;
    const far = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    if (!drag.moved && far < 7) return;
    if (!drag.moved) {
      drag.moved = true;
      finishClosing(); // 記録の変更が並びに反映されると、位置も箱の番号も変わる
      Object.assign(drag, { pos, samples: [[drag.samples[0][0], pos]] }); // 押さえている間に棚が動いていても、いまの場所から引く
      // クレートの横の動きは、箱をめくらずに通路を動かす
      drag.aside = layout === 'crate' && Math.abs(e.clientX - drag.x) > Math.abs(e.clientY - drag.y);
      if (drag.aside) Object.assign(drag, { pos: aisle.at, samples: [[e.timeStamp, aisle.at]] });
      drag.x += ((e.clientX - drag.x) / far) * 7;
      drag.y += ((e.clientY - drag.y) / far) * 7;
      canvas.style.cursor = 'grabbing';
      setHover(null);
    }
    const to = drag.pos + (drag.aside ? -(e.clientX - drag.x) / (ppu * AISLE.pitch) : layoutOf(layout).drag(e.clientX - drag.x, e.clientY - drag.y, ppu));
    drag.samples.push([e.timeStamp, to]);
    if (drag.samples.length > 6) drag.samples.shift();
    if (drag.aside) aisle.at = to; else { setTarget(to); pos = target; }
    wake();
  });
  const release = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { x, y, pos: start, moved, caught, samples, aside } = drag;
    drag = null;
    tapped = !moved && !caught && Math.hypot(e.clientX - x, e.clientY - y) < 7; // プレーヤーでは、引きずった距離をここで初めて見る
    canvas.style.cursor = '';
    if (moved) {
      const [t0, a] = samples[0];
      const [t1, b] = samples.at(-1)!;
      const v = e.timeStamp - t1 < 80 && t1 > t0 ? (b - a) / (t1 - t0) : 0; // 棚の単位/ms
      if (aside) {
        // 箱の幅の 3 割動かすか、軽くはじけば隣へ。勢いだけで 2 箱は進まない。滑っている途中に払っても、触れた所から測る
        const far = aisle.at - start, way = Math.sign(far), step = way * Math.max(Math.floor(Math.abs(far) + 0.7), +(v * way > 0.001));
        aisle.v = clamp(v * 1000, -12, 12);
        wake();
        if (step) onBox(step, false);
        return;
      }
      const run = layout === 'wall' ? cols * 2 : 45;
      settle(pos + clamp(v * 260, -run, run));
    } else if (caught) settle(pos);
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  // pointerup で画面を切り替えると、続く click が同じ場所に現れたボタンを押してしまう。必ず click で受ける
  canvas.addEventListener('click', (e) => {
    if (!tapped) return;
    tapped = false; // 押し始めを受け取っていない click（小窓を閉じただけのタップ）では動かさない
    aim(e);
    if (mode === 'deck') { if (onDeckHit()) onDeckToggle(); return; }
    const i = shelf.pick(ray, closing ? hero.object : null);
    const it = i === null ? undefined : items[i];
    // 滑っている箱の本には触れない。隣の箱を続けて 2 回押したときに、動いてきた本が開いてしまう
    if (it && layout === 'crate' && Math.abs(aisle.goal - aisle.at) >= 0.1) return;
    const beside = it ? 0 : besideAt();
    if (beside) { onBox(beside, true); return; }
    if (!it) return;
    finishClosing(); // 記録の変更が並びに反映されると、番号がずれることがある
    const at = items.findIndex(({ id }) => id === it.id);
    if (at < 0) return;
    if (layout === 'wall' || (at === index && Math.abs(target - pos) < 0.5)) onPlayRequest(at);
    else goTo(at);
  });
  canvas.addEventListener('pointerleave', () => { hover = null; look.set(0, 0); setHover(null); aisle.on = false; wake(); canvas.style.cursor = ''; });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (mode !== 'shelf') return;
    if (layout === 'crate' && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      // 横のホイールは隣の箱へ。慣性で続くぶんも含めて、ひと払いで 1 箱だけ進む
      if (e.timeStamp - swipe.time > 160 || e.deltaX * swipe.sum < 0) swipe.sum = 0;
      swipe.time = e.timeStamp;
      if (Math.abs(swipe.sum) < 40 && Math.abs(swipe.sum += e.deltaX) >= 40) onBox(Math.sign(e.deltaX), false);
      return;
    }
    if (!items.length) return;
    setHover(null);
    const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const px = raw * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? size.h : 1);
    // マウスの 1 ノッチは必ず 1 枚（ウォールは 1 列）。トラックパッドの細かい量は積算して、止まったら最寄りに吸着
    setTarget(target + (Math.abs(px) >= 80 ? Math.sign(px) * Math.max(1, Math.round(Math.abs(px) / 110)) : px / (layout === 'wall' ? ppu * WALL.gapX : 70)));
    clearTimeout(snap);
    snap = window.setTimeout(() => { if (mode === 'shelf' && !drag) { settle(target); hover = e; } }, 130);
    wake();
  }, { passive: false });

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
    if (layout === 'wall' && i !== null && i !== index) rest = window.setTimeout(() => { if (mode === 'shelf' && !drag && items[i]) { choose(i); onIndex(i); wake(); } }, DWELL);
  }
  function stepHover() {
    if (!hover || drag || (mode === 'shelf' && (pos !== target || aisle.at !== aisle.goal))) return; // 棚が止まってから、指の下にあるものを拾う
    aim(hover);
    if (mode === 'deck') canvas.style.cursor = onDeckHit() ? 'pointer' : '';
    else {
      const i = closing ? null : shelf.pick(ray);
      const beside = i === null && !closing ? besideAt() : 0;
      canvas.style.cursor = i === null && !beside ? 'grab' : 'pointer';
      setHover(i);
      aisle.on = beside !== 0;
      if (beside) aisle.lit = aisle.goal + beside;
    }
    hover = null;
    wake();
  }

  // ---------- 描画ループ。動くものが無いフレームは描かない ----------
  const shown = { arm: -1, lift: -1, fly: -1, land: -1, stale: true, lid: false };
  // slow=遅いコマの数（速いコマで減る）、still=休んで量っている間隔、cap=休んでも縮まなかった間隔（秒）、quick=それより速いコマの続いた数、
  // part=直前のコマの数え方（描いていなければ 0）、work=直前のコマで、ジャケットを並べて刷るのにかかった秒数
  const stats = { frames: 0, ratio: 0, slow: 0, still: null as number[] | null, cap: 0, quick: 0, part: 0, work: 0 };
  const shot = pose();
  const lamp = { x: 0, y: wallY(0, 1), k: 1 }; // ウォールの選んでいる 1 枚を照らす灯り
  const fixture = { pan: 0, turn: 0, rows: 1, spot: lamp, aisle };
  let prev = performance.now();
  function render(dt: number): void {
    const e = A.cam;
    const v = blendPose(shot, shelfView(), view.deck, e);
    lookNow.lerp(look, 1 - Math.exp(-dt * 5));
    // マウスに合わせて視点が少し動く。引いた構図ほど大きく動かし、奥行きの出方をそろえる
    const sway = v.position.distanceTo(v.target) / 8.4;
    v.position.x += lookNow.x * 0.16 * sway;
    v.position.y += lookNow.y * -0.06 * sway;
    applyCamera(camera, v);
    shelf.group.visible = props.group.visible = e < 0.985;
    if (props.group.visible) {
      // 片付けている途中の什器と灯りは、最後に見えていた位置のまま動かさない
      if (layout === 'wall') {
        fixture.pan = pos * WALL.gapX;
        fixture.rows = rows;
        const lit = hovered ?? index;
        const x = (lit === index ? bias : colOf(lit) - pos) * WALL.gapX - lamp.x, y = wallY(lit % rows, rows) - lamp.y;
        lamp.x += x * (1 - Math.exp(-dt * 12));
        lamp.y += y * (1 - Math.exp(-dt * 12));
        if (Math.abs(x) + Math.abs(y) > 0.004) wake();
      }
      if (layout === 'ring') fixture.turn = (-pos * TAU) / RING.n;
      props.place(Object.assign(fixture, { flow: A.flow, crate: A.crate, wall: A.wall, ring: A.ring }));
      if (layout === 'crate') onAisle(aisle.at, ppu * AISLE.pitch);
    }
    if (heroGroup.visible) placeHero();
    if (deck.group.visible) {
      // カメラが動き出すまでは本体を出さない。棚の画面の下に、背の高い部品がのぞいてしまう
      deck.setShown(e > DECK_FROM);
      // 影の焼き直しは、アームか盤が動いたときだけ
      if (Math.abs(A.arm - shown.arm) > 0.0004 || A.lift !== shown.lift) deck.setArm(shown.arm = A.arm, shown.lift = A.lift);
      // 飛んでいる盤の影は 3 コマに 1 回で足りる。止まったコマは必ず焼く
      const still = A.fly === shown.fly && A.land === shown.land;
      if (!still) shown.stale = true;
      if (shown.stale && (still || stats.frames % 3 === 0)) { shown.stale = false; deck.touchShadows(); }
      if (shown.stale) wake();
      shown.fly = A.fly;
      shown.land = A.land;
      deck.setPlatter(angle);
      // カバーは針が下りたら閉じ、一時停止では閉じたまま、アームが戻り始めたら開く
      shown.lid = A.land === 1 && A.arm >= 1 && (shown.lid || A.lift === 0);
      if (deck.setLid(shown.lid)) wake();
      disc.setArm(deck.armPoints, deck.armShade * A.land, deck.keyDir);
    }
    room.setDeck(e, deck.group.position);
    const before = sent.count, baked = deck.group.visible && renderer.shadowMap.needsUpdate;
    renderer.render(scene, camera);
    stats.part = baked || sent.count > before ? 0.25 : 1; // 表紙を送った遅れと影を焼いた遅れは、解像度を下げても縮まない
    stats.frames++;
  }
  let raf = 0;
  let on = true;
  /** 次のコマを描く。動くものが無くなると、呼ばれるまで止まっている */
  function wake(): void {
    dirty = true;
    if (raf || !on) return;
    prev = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function frame(now: number): void {
    raf = requestAnimationFrame(frame);
    const raw = Math.max(0, now - prev) / 1000;
    prev = now;
    if (resting(raw)) return;
    stats.part = stats.work = 0;
    const dt = Math.min(raw, 0.05);
    stepHover();
    let active = stepTweens(dt);
    active = stepSpin(dt) || active;
    active = stepShelf(dt) || active;
    active = stepAisle(dt) || active;
    if (A.cam < 0.985 && (active || dirty || shelf.dirty)) {
      const from = performance.now();
      aisle.k = A.crate;
      aisle.drop = (1 - A.crate) * 16;
      if (aisle.k > 0) {
        applyCamera(camera, blendPose(shot, shelfView(), view.deck, A.cam));
        aisle.frustum.setFromProjectionMatrix(tmpM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      }
      shelf.layout(pos, dt, A.layout, aisle);
      stats.work = (performance.now() - from) / 1000;
      active = true;
    }
    active = hero.update(dt) || active;
    active = room.update(dt) || active;
    active = (deck.group.visible && deck.update(dt)) || active;
    active = lookNow.distanceToSquared(look) > 1e-6 || active;
    if (!active && !dirty) {
      cancelAnimationFrame(raf);
      raf = 0;
      return;
    }
    dirty = false;
    if (warm === 'ready') prime();
    render(dt);
    if (warm === 'cold' && items.length) prewarm();
  }
  /**
   * 続けて遅ければ、解像度を一段下げて滑らかさを優先する。その前に 6 コマだけ全部の仕事を休む。休んでも間隔が縮まなければ、重いのではなく、
   * 省電力などでコマ数が抑えられているので、その間隔よりはっきり遅いコマだけを数える。raw は直前のコマにかかった秒数。休むコマでは true を返す
   */
  function resting(raw: number): boolean {
    const limit = () => Math.max(0.024, stats.cap * 1.4), was = limit();
    if (stats.still) {
      if (stats.still.push(raw) < 6) return true;
      stats.cap = stats.still.sort((a, b) => a - b)[1]; // 休み始めは、前のコマの仕事が残っていて遅い。1 回だけ速いのは、まぐれ
      Object.assign(stats, { still: null, slow: 0 });
      if (limit() < was * 1.25) setRatio(Math.max(1, stats.ratio - 0.5));
      wake();
      return false;
    }
    stats.quick = raw < stats.cap * 0.7 ? stats.quick + 1 : 0;
    if (stats.quick > 12) stats.cap = 0; // 抑えは終わった
    stats.slow = Math.max(0, stats.slow + (raw - stats.work > was ? stats.part : -stats.part / 2));
    if (stats.slow <= 24 || stats.ratio <= 1) return false;
    stats.still = [];
    return true;
  }
  /**
   * デッキと各魅せ方の什器のシェーダを、起動直後に裏で用意する（最初の 1 枚や初めての切替で固まらないように）。
   * シェーダは描画先の設定ごとに別物になるので、必ず画面そのものを相手に準備する。
   */
  let warm: 'cold' | 'compiling' | 'ready' | 'done' = 'cold';
  function withDeck<T>(run: () => T): T {
    const [deckShown, heroShown] = [deck.group.visible, heroGroup.visible];
    deck.group.visible = heroGroup.visible = true;
    deck.setShown(true);
    props.place({ ...fixture, aisle: { ...aisle, drop: 0 }, flow: 1, crate: 1, wall: 1, ring: 1 }); // 次の render() が元に戻す
    const out = run();
    deck.group.visible = deckShown;
    heroGroup.visible = heroShown;
    return out;
  }
  function prewarm() {
    warm = 'compiling';
    void withDeck(() => renderer.compileAsync(scene, deckCam)).then(() => { warm = 'ready'; wake(); });
  }
  /** 影とテクスチャ転送も済ませる。同じフレームの中で棚を描き直すので画面には出ない */
  function prime() {
    warm = 'done';
    if (mode === 'deck') return;
    deck.touchShadows();
    renderer.setScissorTest(true);
    renderer.setScissor(0, 0, 8, 8);
    withDeck(() => { renderer.render(scene, deckCam); renderer.render(scene, camera); });
    renderer.setScissorTest(false);
  }
  function setRatio(r: number): void {
    Object.assign(stats, { ratio: r, slow: 0, still: null });
    renderer.setPixelRatio(r);
    renderer.setSize(size.w, size.h, false);
    wake();
  }
  function resize() {
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight); // innerWidth は、iPhone で画面を拡大すると縮む
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (size.w === w && size.h === h && size.ratio === ratio) return;
    size = { w, h, ratio };
    stats.cap = 0; // はじめから量り直す
    setRatio(ratio);
  }

  // スマホでほかのアプリへ移ると、WebGL の中身が捨てられることがある。戻ったら描き直す（three の後に動く）
  canvas.addEventListener('webglcontextrestored', () => { deck.restore(); wake(); });

  room.setTheme(first.theme);
  props.setTheme(first.theme);
  deck.setTheme(first.theme);
  deck.setModel(first.deck);
  deck.group.visible = false;
  resize();
  relayout();

  return {
    get strides() { return layout === 'wall' ? { x: rows, y: 1, page: rows * Math.max(1, Math.floor(cols - 1)) } : { x: +(layout !== 'crate'), y: 1, page: layout === 'flow' ? 20 : 10 }; },
    setView(boxes, now, i, way = 0) {
      finishClosing();
      const was = items[index]?.id, held = items[index] === heroItem; // 盤を交換している途中なら、次の本に替えるのは change() に任せる
      const n = boxes.length, old = aisle.names.length;
      if (n !== old) { // 未分類の箱が増減しても、ほかの箱の番号は同じ
        const turns = aisle.goal - mod(aisle.goal, old);
        aisle.goal -= turns;
        aisle.at -= turns;
        if (aisle.goal >= n && (way > 0 || !now)) { aisle.goal--; aisle.at--; } // 見ていた未分類の箱が消えると、その場所が先頭の箱になる。1 つ手前から滑り込ませる
      }
      const from = Math.round(aisle.at), d = mod(now - from, n);
      aisle.names = boxes.map((b) => b.name);
      // 同じ箱が輪の両側にある。押した・払った向きがあればそちらへ、無ければ近いほうへ
      if (reducedMotion || layout !== 'crate' || mode === 'deck') { aisle.goal = now; park(); }
      else aisle.goal = way ? aisle.goal + way * mod((now - aisle.goal) * way, n) : from + (d > n / 2 ? d - n : d);
      items = boxes[now].items;
      index = clamp(i, 0, last());
      setHover(null);
      aisle.on = false;
      shelf.setView(boxes, now);
      // 選んでいる本が同じで、いま見えているなら、ウォールの棚は動かさない
      if (layout === 'wall' && was && items[index]?.id === was && Math.abs(colOf(index) - target) <= cols / 2) { pos = target = within(target); choose(index); } else center();
      shelf.hidden(mode === 'deck' ? index : null);
      if (mode === 'deck' && held && items[index] && items[index] !== heroItem) setHero(items[index]);
      tint();
      wake();
    },
    goTo: (i) => goTo(i),
    open,
    change: (i) => void change(i),
    eject: () => void eject(),
    setPlaying, setLayout,
    setTheme(name) {
      room.setTheme(name);
      deck.setTheme(name);
      props.setTheme(name);
      wake();
    },
    setDeck(name) {
      if (mode === 'deck' && !reducedMotion) { // 前の絵を重ねて短く溶かす。View Transition だと、溶ける間に押したボタンが効かない
        render(0); // 絵を写し取れるのは、描いた直後だけ
        const old = document.createElement('canvas');
        old.width = canvas.width;
        old.height = canvas.height;
        old.getContext('2d')!.drawImage(canvas, 0, 0);
        canvas.after(old);
        old.animate({ opacity: [1, 0] }, 160).onfinish = () => old.remove();
      }
      deck.setModel(name);
      wake();
    },
    prepareDeck(name) {
      const { visible } = deck.group;
      deck.group.visible = true; // 灯りの数がシェーダに入るので、見えているときと同じ条件で用意する
      const ready = deck.prepare(name, deckCam);
      deck.group.visible = visible;
      return ready;
    },
    setFocus(f) { focus = f; resize(); relayout(); },
    pause() {
      on = false;
      cancelAnimationFrame(raf);
      raf = 0;
    },
    resume() { on = true; wake(); },
  };
}
