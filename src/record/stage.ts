// 1 つの空間に棚（魅せ方 4 種）とターンテーブルを置く。描き手（WebGL）は 1 つだけで、棚の絵は区画ごとの 2D canvas へ写し、
// ターンテーブルは画面いっぱいの canvas（glass）にじかに描く。ページを流すのはブラウザの仕事で、写した絵は描き直さずに動く
import { ACESFilmicToneMapping, DoubleSide, Euler, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Quaternion, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from 'three';
import type { Item } from '../core/types.ts';
import { CASE, FOV } from './shared.ts';
import { layoutOf, mod, type Rect } from './layouts.ts';
import { MODES, type DeckId, type ModeId } from '../core/prefs.ts';
import type { ThemeName } from './decks/kit.ts';
import { createCovers, sent } from './covers.ts';
import { createRoom } from './room.ts';
import { ART_ASPECT, createJacket } from './jacket.ts';
import { createProps } from './props.ts';
import type { Box, Placed } from './shelf.ts';
import { applyCamera, createGaze, createHall, frameShot, pose, type Hall, type HallEvents, type View } from './hall.ts';
import type { CueName } from './sound.ts';
import { createDeck } from './deck.ts';
import { createDisc, drawLabel } from './disc.ts';

const TAU = Math.PI * 2;
const RPM33 = (TAU * 100) / 3 / 60;
const TAN = Math.tan((FOV * Math.PI) / 360);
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

/** 画面の枠。halls=区画ごとの、文字の無い矩形（区画の左上から測る）、deck=プレーヤー、slot=ライナーノーツの脇でジャケットを立てる場所（無ければ null） */
export interface Focus { halls: Record<ModeId, Rect>; deck: Rect; slot: { x: number; y: number; size: number } | null }
export interface StageEvents {
  hall(name: ModeId): HallEvents;
  onDeckToggle(): void;
  onCue(name: CueName): void;
  onSettled(mode: 'shelf' | 'deck'): void;
  /** 針が溝をどこまで進んだか（0=外周 1=内周）。針が下りている間、毎コマ聞く */
  groove(): number;
}
/** 舞台。3D（この下）と、WebGL が使えない端末の平面版（flat.ts）が同じ形をしている */
export interface Stage {
  /** 箱と、いま見ている箱の番号、その中の本の番号。箱が替わればクレートの通路が動く。way=動く向き（1=右 -1=左 0=近いほう） */
  setView(name: ModeId, boxes: Box[], now: number, index: number, way?: number): void;
  goTo(name: ModeId, index: number): void;
  open(name: ModeId, index: number): void;
  change(index: number): void;
  eject(): void;
  /** home なら、針を上げたあと、アームを台まで戻す */
  setPlaying(on: boolean, home?: boolean): void;
  /** 針を、いまの groove() の所へ合わせる */
  track(): void;
  /** 針をいちど上げて、いまの groove() の所へ下ろし直す */
  recue(): void;
  /** その本の表紙が替わった */
  repaint(ids: ReadonlySet<string>): void;
  /** ページが流れた */
  scrolled(): void;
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
type Key = 'cam' | 'out' | 'fly' | 'land' | 'jacket' | 'pull' | 'arm' | 'lift' | 'flip';
interface Tween { to: number; from: number | null; t: number; dur: number; ease: Ease; done: (finished: boolean) => void }

/** page=流れるページ、canvases=区画ごとの絵。WebGL2 が使えなければ null */
export function createStage(glass: HTMLCanvasElement, page: HTMLElement, canvases: Record<ModeId, HTMLCanvasElement>, first: { theme: ThemeName; deck: DeckId; reducedMotion: boolean }, { hall: eventsOf, onDeckToggle, onCue, onSettled, groove }: StageEvents): Stage | null {
  const { reducedMotion } = first;
  // three.js は失敗をコンソールへ出すので、使えるかどうかを先に確かめる
  if (!document.createElement('canvas').getContext('webgl2')) return null;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas: glass, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 80);
  const deckCam = new PerspectiveCamera(FOV, 1, 0.1, 80); // 到着後のカメラ。スロット位置の逆算に使う
  const room = createRoom(scene);
  const covers = createCovers(ART_ASPECT, coverLoaded);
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

  let mode: 'shelf' | 'deck' = 'shelf';
  let closing = false;
  let heroItem: Item | null = null;
  let playing = false;
  let spinning = false;
  let omega = 0;
  let angle = 0;
  let mark = 0; // プラッターの向きに対する、載せた盤のラベルの傾き
  let coast: { from: number; travel: number; t: number; dur: number } | null = null; // 停止時、ラベルが正立する角度へ惰性で流す
  let dirty = true;
  let token = 0;
  const size = { w: 1, h: 1, ratio: 0 };
  let focus: Focus | null = null;
  const view = { shelf: pose(), deck: pose() };
  const slot = { position: new Vector3(), quaternion: new Quaternion(), scale: 1 };
  const gaze = createGaze();

  const studio = {
    scene, covers, size, reducedMotion, wake, finishClosing,
    // shortcut: 一度作ったジャケットは手放さない（4 区画で約 100〜170 枚。帯を刷る紙は jacket.ts で使い回す）。もっと大きな画面で重くなったら捨てる
    idle: [] as Placed[],
    coming: (hall: Hall) => (closing && hall === active ? { object: hero.object, canvas: glass, camera } : null),
  };
  const halls = MODES.map(({ id }) => createHall(id, canvases[id], studio, eventsOf(id)));
  const hallOf = (name: ModeId) => halls.find((hall) => hall.name === name)!;
  let active = halls[0]; // 盤を出した区画

  // ---------- 1 本のタイムライン。各量は途中からでも別の目標へ向け直せる ----------
  const A: Record<Key, number> = { cam: 0, out: 0, fly: 0, land: 0, jacket: 0, pull: 0, arm: 0, lift: 1, flip: 0 };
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

  // ---------- カメラ ----------
  /** 区画とターンテーブルの構図を、画面の枠に合わせて決め直す */
  function relayout(): void {
    if (!focus) return;
    for (const hall of halls) hall.frame(focus.halls[hall.name]);
    placeDeck();
    wake();
  }
  /** ターンテーブルは、盤を出す区画のカメラのほぼ真下に置き、棚を見ている間は画角に入らないようにする */
  function placeDeck(): void {
    const at = new Vector3(0, 0.36, active.view.position.z - 1.2);
    deck.group.position.set(0, 0, at.z);
    frameShot(view.deck, size, focus!.deck, 3.34, 2.5, 400, at, DECK_ELEVATION);
    applyCamera(deckCam, view.deck, size);
    placeSlot();
    alignShelf();
    shown.arm = -1; // 本体が動いたので、止まっていても影を焼き直す
  }
  const topOf = () => active.canvas.getBoundingClientRect().top - glass.getBoundingClientRect().top;
  /** 画面いっぱいの絵の中で、棚が、いま見えている区画とぴったり重なる構え */
  function alignShelf(): void {
    const { position, target, ox, oy } = active.view;
    view.shelf.position.copy(position);
    view.shelf.target.copy(target);
    view.shelf.ox = ox;
    view.shelf.oy = oy - topOf();
  }
  function blendPose(out: View, a: View, b: View, k: number): View {
    out.position.lerpVectors(a.position, b.position, k);
    out.target.lerpVectors(a.target, b.target, k);
    out.ox = mix(a.ox, b.ox, k);
    out.oy = mix(a.oy, b.oy, k);
    return out;
  }
  function placeSlot() {
    // スロットが無い画面では、文字の上を横切らないよう盤の真上の画面外へ退く
    const d = focus!.deck;
    const s = focus!.slot || { x: d.x + d.w * 0.2, y: -300, size: 200 };
    const depth = 3.6;
    const ndc = new Vector3(((s.x + s.size / 2) / size.w) * 2 - 1, 1 - ((s.y + s.size / 2) / size.h) * 2, 0.5);
    const dir = ndc.unproject(deckCam).sub(deckCam.position).normalize();
    const forward = deckCam.getWorldDirection(new Vector3());
    slot.position.copy(deckCam.position).addScaledVector(dir, depth / dir.dot(forward));
    slot.scale = (s.size * 0.95 * 2 * TAN * depth) / size.h / CASE.S; // 斜めに立てると手前側が膨らむぶんを引く
    slot.quaternion.copy(deckCam.quaternion).multiply(new Quaternion().setFromEuler(new Euler(0, 0.2, 0)));
  }

  // ---------- ジャケットと盤の位置を A だけから決める ----------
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
    const home = active.homeOf();
    const { pull, arc, mirror } = layoutOf(active.name);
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
    const tracked = track();
    if (coast) {
      coast.t = Math.min(coast.dur, coast.t + dt);
      const k = coast.t / coast.dur;
      angle = coast.from + coast.travel * (1 - (1 - k) * (1 - k));
      omega = (2 * coast.travel * (1 - k)) / coast.dur;
      if (k === 1) { angle %= TAU; omega = 0; coast = null; }
      return true;
    }
    if (!spinning) return tracked;
    omega = Math.min(RPM33, omega + dt * RPM33 * 1.1);
    angle = (angle + omega * dt) % TAU;
    return true;
  }
  /** 下りている針を、経った時間のぶんだけ内周へ進める */
  function track(): boolean {
    if (!playing || A.lift > 0 || A.arm < 1 || tweens.has('arm')) return false;
    const at = 1 + clamp(groove(), 0, 1), moved = Math.abs(at - A.arm) > 0.0004;
    A.arm = at;
    return moved;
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
    const at = 1 + clamp(groove(), 0, 1);
    if (Math.abs(A.arm - at) > 0.0004 || tweens.has('arm')) await tween('arm', at, 1.05, EASE.arm, 0.15); // 次の盤へ替えかけて戻すと、腕がまだ台へ帰る途中のことがある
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
    repaint(new Set([item.id]));
    // 描いている間に記録が変わると、同じ本でも別の値になっている
    if (hero.item && item.id === hero.item.id) { hero.bind(false); printLabel(hero.item); wake(); }
  }
  function repaint(ids: ReadonlySet<string>): void { for (const hall of halls) hall.repaint(ids); }
  function open(name: ModeId, i: number): void {
    const hall = hallOf(name);
    if (!hall.has(i)) return;
    finishClosing();
    active = hall;
    placeDeck();
    hall.present(i);
    gaze.now.copy(hall.gaze.now);
    gaze.to.copy(hall.gaze.to);
    const my = ++token;
    mode = 'deck';
    playing = true;
    setHero(hall.item!);
    heroGroup.visible = true;
    hall.setOut(true);
    deck.group.visible = true;
    showGlass(true);
    // 箱や壁に収まっている魅せ方では、先にジャケットを抜き出してから盤を出す
    const lead = layoutOf(name).pull.lengthSq() ? 0.34 : 0;
    void tween('pull', 1, 0.5, EASE.out);
    void tween('cam', 1, 1.75, EASE.inOut, 0.3 + lead);
    void tween('jacket', 1, 1.45, EASE.inOut, 0.5 + lead);
    void discToPlatter(() => my === token, false, lead);
  }
  /** 画面いっぱいの絵を、区画の絵の上に出す・しまう。どちらも短く溶かす */
  function showGlass(on: boolean): void {
    if (on) {
      glass.style.visibility = 'visible';
      if (!reducedMotion) glass.animate({ opacity: [0, 1] }, 200);
      return;
    }
    if (!reducedMotion && glass.style.visibility === 'visible') melt(200);
    glass.style.visibility = 'hidden';
  }
  /** いまの絵を写し取って重ね、短く溶かす。View Transition だと、溶ける間に押したボタンが効かない */
  function melt(ms: number): void {
    render(0); // 絵を写し取れるのは、描いた直後だけ
    const old = document.createElement('canvas');
    old.className = 'glass old';
    old.width = glass.width;
    old.height = glass.height;
    old.getContext('2d')!.drawImage(glass, 0, 0);
    glass.after(old);
    old.animate({ opacity: [1, 0] }, ms).onfinish = () => old.remove();
  }
  async function change(i: number): Promise<void> {
    if (mode !== 'deck' || !active.has(i)) return;
    const my = ++token;
    active.choose(i);
    active.center();
    active.setOut(true);
    playing = true;
    await needleUp(true);
    if (my !== token) return;
    await discToJacket(0.8, () => my === token);
    if (my !== token) return;
    void tween('flip', 1, 0.42, EASE.inOut).then(() => jump({ flip: 0 }));
    await wait(0.21);
    if (my !== token) return;
    if (active.item) setHero(active.item); // 待つ間に並びが変わっていることがある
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
    if (active.item && heroItem !== active.item) setHero(active.item);
    alignShelf();
    await needleUp(true);
    if (my !== token) return;
    void tween('cam', 0, 1.35, EASE.inOut, 0.1);
    void tween('jacket', 0, 1.2, EASE.inOut, 0.1);
    await discToJacket(1.15, () => my === token);
    if (my !== token) return;
    await Promise.all((['cam', 'jacket', 'out'] as const).map((key) => new Promise<void>((r) => { const w = tweens.get(key); if (!w) r(); else { const d = w.done; w.done = (v) => { d(v); r(); }; } })));
    if (my !== token) return;
    if (layoutOf(active.name).pull.lengthSq()) await tween('pull', 0, 0.42, EASE.inOut);
    if (my === token) finishClosing();
  }
  /** 棚へ戻る演出を最後まで飛ばす。戻り切る前に棚を操作したときにも使う */
  function finishClosing() {
    if (!closing) return;
    showGlass(false);
    closing = false;
    token++;
    jump({ cam: 0, out: 0, fly: 0, land: 0, jacket: 0, pull: 0, arm: 0, lift: 1, flip: 0 });
    coast = null;
    spinning = false;
    omega = angle = 0;
    heroGroup.visible = false;
    deck.group.visible = false;
    covers.request(null);
    active.gaze.now.copy(gaze.now);
    active.setOut(false);
    active.step(0);
    draw(active, 0); // 溶けきる前に、棚へ戻った絵を出しておく
    active.touch();
    onSettled('shelf');
  }
  function setPlaying(on: boolean, home = false): void {
    if (mode !== 'deck' || on === playing) return;
    playing = on;
    deck.setPower(on);
    if (A.land < 1 || tweens.has('land') || heroItem !== active.item) return; // 載せる途中と交換の途中は、盤が載ったところで playing を見て続きを決める
    const my = ++token;
    if (on) void needleDown(() => my === token);
    else { void needleUp(home); spin(false); }
  }

  // ---------- 盤と本体を指す ----------
  const ray = new Raycaster();
  let tapped = false; // 直前の操作が、引きずらずに離したものか
  let press = { x: 0, y: 0 };
  let hover: MouseEvent | null = null;
  /** 載っている盤か、本体の再生ボタンを指しているか。飛んでいる途中の盤には触れない */
  const onDeckHit = (e: MouseEvent) => {
    const r = glass.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((e.clientX - r.left) / size.w) * 2 - 1, 1 - ((e.clientY - r.top) / size.h) * 2), camera);
    return A.land === 1 && ray.intersectObjects([disc.mesh, ...deck.toggles], true).length > 0;
  };
  addEventListener('pointerdown', () => { tapped = false; }, true);
  glass.addEventListener('pointerdown', (e) => { if (!e.button) press = { x: e.clientX, y: e.clientY }; });
  glass.addEventListener('pointerup', (e) => { tapped = Math.hypot(e.clientX - press.x, e.clientY - press.y) < 7; });
  glass.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!reducedMotion) gaze.to.set((e.clientX / size.w) * 2 - 1, (e.clientY / size.h) * 2 - 1);
    hover = e;
    wake();
  });
  glass.addEventListener('pointerleave', () => { hover = null; gaze.to.set(0, 0); glass.style.cursor = ''; wake(); });
  glass.addEventListener('click', (e) => { if (tapped && mode === 'deck' && onDeckHit(e)) onDeckToggle(); tapped = false; });

  // ---------- 描画ループ。動くものが無いフレームは描かない ----------
  const shown = { arm: -1, lift: -1, fly: -1, land: -1, stale: true, lid: false };
  // slow=遅いコマの数（速いコマで減る）、still=休んで量っている間隔、cap=休んでも縮まなかった間隔（秒）、quick=それより速いコマの続いた数、
  // part=直前のコマの数え方（描いていなければ 0）、work=直前のコマで、ジャケットを並べて刷るのにかかった秒数
  const stats = { frames: 0, ratio: 0, slow: 0, still: null as number[] | null, cap: 0, quick: 0, part: 0, work: 0 };
  const shot = pose();
  let prev = performance.now();
  /** 区画の絵を描き手で描いて、その canvas へ写す */
  function draw(hall: Hall, dt: number): void {
    if (deck.group.visible) return;
    for (const { shelf } of halls) shelf.group.visible = shelf === hall.shelf;
    props.group.visible = true;
    props.place(hall.props(dt));
    room.setTint(hall.amb);
    room.setDeck(0, deck.group.position);
    const before = sent.count, high = hall.height;
    renderer.setViewport(0, 0, size.w, high);
    renderer.setScissor(0, 0, size.w, high);
    renderer.setScissorTest(true);
    renderer.render(scene, hall.camera);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, size.w, size.h);
    hall.copy(glass, Math.round(high * stats.ratio));
    stats.part = Math.max(stats.part, sent.count > before ? 0.25 : 1); // 表紙を送った遅れは、解像度を下げても縮まない
    stats.frames++;
  }
  /** 盤を出してから棚に戻るまでの、画面いっぱいの絵 */
  function render(dt: number): void {
    const e = A.cam;
    const near = e < 0.985; // カメラが離れ切るまでは、棚も写っている
    const v = blendPose(shot, view.shelf, view.deck, e);
    gaze.sway(v, dt);
    applyCamera(camera, v, size);
    if (near) {
      const from = performance.now();
      active.step(dt, camera);
      stats.work = (performance.now() - from) / 1000;
      props.place(active.props(dt));
    }
    for (const { shelf } of halls) shelf.group.visible = near && shelf === active.shelf;
    props.group.visible = near;
    room.setTint(active.amb);
    placeHero();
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
    room.setDeck(e, deck.group.position);
    const before = sent.count, baked = renderer.shadowMap.needsUpdate;
    renderer.render(scene, camera);
    stats.part = baked || sent.count > before ? 0.25 : 1; // 影を焼いた遅れも同じ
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
    const forced = dirty;
    dirty = false;
    let busy = false;
    if (deck.group.visible) {
      if (hover && mode === 'deck') { glass.style.cursor = onDeckHit(hover) ? 'pointer' : ''; hover = null; }
      busy = stepTweens(dt);
      busy = stepSpin(dt) || busy;
      busy = hero.update(dt) || busy;
      busy = deck.update(dt) || busy;
      if (deck.group.visible) { // 最後のコマで、棚へ戻り終えていることがある
        busy ||= gaze.moving || (A.cam < 0.985 && (active.dirty || active.shelf.dirty));
        if (busy || forced) render(dt);
      }
    } else {
      if (warm === 'ready') prime();
      const from = performance.now();
      const moved = halls.filter((hall) => hall.seen && hall.step(dt));
      // 画面の外で待つ区画は、見えている所が落ち着いてから 1 つずつ用意する。流れてきたときには、もう描いてある
      const next = moved.length ? undefined : halls.find((hall) => hall.near && !hall.seen && hall.step(dt));
      if (next) moved.push(next);
      stats.work = (performance.now() - from) / 1000;
      for (const hall of moved) draw(hall, dt);
      busy = moved.length > 0;
      if (warm === 'cold' && busy) prewarm();
    }
    if (busy || forced || dirty) return;
    cancelAnimationFrame(raf);
    raf = 0;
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
    props.place({ ...hallOf('crate').props(0), flow: 1, wall: 1, ring: 1 }); // 次に描くときに元へ戻る
    const out = run();
    deck.group.visible = deckShown;
    heroGroup.visible = heroShown;
    return out;
  }
  function prewarm() {
    warm = 'compiling';
    void withDeck(() => renderer.compileAsync(scene, deckCam)).then(() => { warm = 'ready'; wake(); });
  }
  /** 影とテクスチャ転送も済ませる。glass は隠れているので、画面には出ない */
  function prime() {
    warm = 'done';
    deck.touchShadows();
    renderer.setScissorTest(true);
    renderer.setScissor(0, 0, 8, 8);
    withDeck(() => { renderer.render(scene, deckCam); renderer.render(scene, halls[0].camera); });
    renderer.setScissorTest(false);
  }
  function setRatio(r: number): void {
    Object.assign(stats, { ratio: r, slow: 0, still: null });
    renderer.setPixelRatio(r);
    renderer.setSize(size.w, size.h, false);
    for (const hall of halls) hall.dirty = true;
    wake();
  }
  function resize() {
    const w = Math.max(1, glass.clientWidth), h = Math.max(1, glass.clientHeight); // innerWidth は、iPhone で画面を拡大すると縮む
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (size.w === w && size.h === h && size.ratio === ratio) return;
    Object.assign(size, { w, h, ratio });
    stats.cap = 0; // はじめから量り直す
    setRatio(ratio);
  }

  // スマホでほかのアプリへ移ると、WebGL の中身が捨てられることがある。戻ったら描き直す（three の後に動く）
  glass.addEventListener('webglcontextrestored', () => { deck.restore(); for (const hall of halls) hall.dirty = true; wake(); });

  // 写っている区画と、もうすぐ写る区画だけを動かす
  const watch = (key: 'seen' | 'near', rootMargin: string) => {
    const eye = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const hall = halls.find(({ canvas }) => canvas === target)!;
        if (hall[key] === isIntersecting) continue;
        hall[key] = isIntersecting;
        if (key === 'near' && !isIntersecting) hall.release();
        else hall.shelf.ask(); // 表紙を頼む順が変わる
      }
      wake();
    }, { root: page, rootMargin });
    for (const { canvas } of halls) eye.observe(canvas);
  };
  watch('near', '100% 0px');
  watch('seen', '0px');

  room.setTheme(first.theme);
  props.setTheme(first.theme);
  deck.setTheme(first.theme);
  deck.setModel(first.deck);
  deck.group.visible = false;
  glass.style.visibility = 'hidden';
  resize();

  return {
    setView(name, boxes, now, index, way = 0) {
      finishClosing();
      const hall = hallOf(name), out = mode === 'deck' && hall === active;
      const held = out && hall.item === heroItem; // 盤を交換している途中なら、次の本に替えるのは change() に任せる
      hall.setView(boxes, now, index, way);
      if (held && hall.item && hall.item !== heroItem) setHero(hall.item);
    },
    goTo: (name, index) => hallOf(name).goTo(index),
    open,
    change: (i) => void change(i),
    eject: () => void eject(),
    setPlaying,
    track: wake,
    recue() {
      if (mode !== 'deck' || !playing || A.land < 1 || tweens.has('land') || heroItem !== active.item) return;
      const my = ++token;
      void needleUp(false);
      void needleDown(() => my === token);
    },
    repaint(ids) {
      repaint(ids);
      if (hero.item && ids.has(hero.item.id)) covers.request(hero.item);
    },
    scrolled() { if (closing && Math.abs(active.view.oy - topOf() - view.shelf.oy) > 1) finishClosing(); }, // 戻る先が動いた
    setTheme(name) {
      room.setTheme(name);
      deck.setTheme(name);
      props.setTheme(name);
      for (const hall of halls) hall.dirty = true;
      wake();
    },
    setDeck(name) {
      if (mode === 'deck' && !reducedMotion) melt(160);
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
