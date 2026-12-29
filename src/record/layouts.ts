// 魅せ方 4 種の寸法。並べ方・カメラ・指の動きとの対応を、魅せ方ごとに 1 か所で決める
// 棚の位置 pos の単位は、フロー・クレート・リングが「冊」、ウォールが「列」
import { Box3, Vector3, type Quaternion } from 'three';
import type { ModeId } from '../core/prefs.ts';
import { CASE, CRATE_GAP, WALL_Z } from './shared.ts';

/** 画面の中の矩形（CSS px） */
export interface Rect { x: number; y: number; w: number; h: number }
/** ジャケットの姿勢 */
export interface Pose { position: Vector3; quaternion: Quaternion; shade: number; peek: number; hide?: boolean }
/** カメラの構図。w×h の広さを枠に収め、1 単位を max px より大きくしない */
export interface Shot { w: number; h: number; max: number; at: Vector3; elevation: number }

/** 木箱。half=外寸の半幅、floor=底板の上面、front/back=内側の z、lip=手前の板の高さ、side=奥の側板の高さ、z=いま見ている 1 枚の足元 */
export const CRATE = { half: 1.2, floor: 0.08, front: 2.65, back: -3.0, lip: 0.46, side: 1.05, z: 0.7 };
/** 木箱の並ぶ通路。pitch=箱の間隔、side=中央の左右に置く箱の数（超横長の画面でも端が切れない数） */
export const AISLE = { pitch: CRATE.half * 2 + CRATE_GAP, side: 4 };
/** 壁の棚。gapX=列の間隔のうちいちばん狭いもの、gapY=段の間隔、base=最下段の中心の高さ、z=ジャケットの中心、x=カメラの横の位置（盤が右へ少しはみ出しているので、そのぶん右を写す） */
export const WALL = { gapX: 2.34, gapY: 2.5, base: 1.5, z: WALL_Z + 0.32, x: 0.1 };
/** 円形の台。n=1 周の枚数、radius=ジャケットまでの半径、z=円の中心 */
export const RING = { n: 14, radius: 5, z: 2.2 };

const S = CASE.S / 2;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mod = (n: number, m: number): number => ((n % m) + m) % m;
/** 箱を輪につなぐか。少ないときに輪にすると、同じ箱が左右の両方に見えてしまうので、1 列に並べて両端で止める */
export const ringed = (n: number): boolean => n > AISLE.side * 2;
/** 通路の slot 番目に、箱が置いてあるか */
export const standing = (slot: number, n: number): boolean => ringed(n) || (slot >= 0 && slot < n);
/** at から見た、i 番目の箱までの箱の数。輪なら近いほう */
export const apart = (at: number, i: number, n: number): number => (ringed(n) ? mod(i - at + n / 2, n) - n / 2 : i - at);
/** 通路の slot 番目の箱が、陰に沈む度合い（0=中央 1=脇）。指した箱は少し明るい */
export const dimOf = (slot: number, { at, lit, glow }: { at: number; lit: number | null; glow: number }): number => Math.min(1, Math.abs(slot - at)) * (slot === lit ? 1 - 0.55 * glow : 1);

const FLOW = { first: 1.72, step: 0.38, z: 1.1, tilt: (62 * Math.PI) / 180 };
const LEAN = 0.21; // 箱の中で奥へもたれる角度
const FALLEN = 1.31; // 手前へめくり倒した角度。手前の板（lip）に寄りかかって止まる
const PILE = 4; // 倒した山のうち見える枚数。これより古いものは山の下へ消える

/**
 * pose(o, d, row, rows): 中央から d（小数可）離れたジャケットの姿勢を o に書く。
 *   o = { position, quaternion, shade, peek, hide }。d がどれだけ遠くても破綻しない（魅せ方の切替中に使う）
 * react(o, d, hover, focus, dist): 指した・選んだジャケットの反応を o に足す（0..1）。dist=ウォールの、カメラまでの距離
 * reach: 中央の前後に描く範囲。shot(rect): カメラ。UI の無い矩形に w×h を収める
 * gap: ウォールの列の間隔。画面の幅に合わせて変わる
 * drag: 指の動き(px) → pos。pull: 盤を出す前にジャケットを抜き出す向き。arc: デッキへ運ぶ途中の高さ
 */
interface Layout {
  reach(cols: number): [before: number, after: number];
  shot?(rect: Rect): Shot;
  drag(dx: number, dy: number, ppu: number, gap: number): number;
  pull: Vector3;
  arc: number;
  mirror: boolean;
  pose(o: Pose, d: number, row: number, rows: number, gap: number): void;
  react(o: Pose, d: number, hover: number, focus: number, dist: number): void;
}
const LAYOUT: Record<ModeId, Layout> = {
  flow: {
    reach: () => [10, 10],
    shot: () => ({ w: 3.3, h: 2.3, max: 215, at: new Vector3(0, 1, FLOW.z), elevation: 0.085 }),
    drag: (dx, _dy, ppu) => -dx / (ppu * 0.5),
    pull: new Vector3(),
    arc: 0.5,
    mirror: true,
    pose(o, d) {
      const a = Math.abs(d), s = Math.sign(d);
      const e = smooth(Math.min(a, 1));
      o.position.set(s * (FLOW.first * e + Math.max(0, a - 1) * FLOW.step), S, FLOW.z * (1 - e));
      o.quaternion.set(0, Math.sin((-s * FLOW.tilt * e) / 2), 0, Math.cos((-s * FLOW.tilt * e) / 2));
      o.shade = 1 - 0.3 * Math.min(a, 1) - 0.055 * clamp(a - 1, 0, 9);
      o.peek = 1 - Math.min(a, 1);
    },
    react(o, d, hover) { o.peek += hover * (1 - smooth(Math.min(1, Math.abs(d)))); },
  },
  crate: {
    reach: () => [PILE + 1, 12],
    // 横持ちのスマホでは箱の手前を画面の外へ送り、ジャケットを大きく見せる。箱の名札は見えなくなるので、下の札が代わりをする（style.css）
    shot: (rect) => ({ w: 2.7, max: 215, elevation: 0.5, ...(rect.h < 300 && rect.w > rect.h * 2.5 ? { h: 3.5, at: new Vector3(0, 1.12, 0.5) } : { h: 4.05, at: new Vector3(0, 0.92, 0.6) }) }),
    drag: (_dx, dy, ppu) => dy / (ppu * 0.5), // マウスだけ。指と、横の動きは flick.ts
    pull: new Vector3(0, 0.85, 0.5),
    arc: 0.9,
    mirror: false,
    pose(o, d) {
      const k = clamp(-d, 0, 6); // めくり終えた枚数
      const far = clamp(d, 0, 12.5);
      const t = smooth(Math.min(k, 1));
      const under = Math.max(0, k - 1); // 上に積もった枚数
      const gone = clamp(k - PILE, 0, 1); // 山からはみ出した 1 枚は、箱の内側へ引いてから沈める
      const angle = mix(-LEAN, FALLEN, t);
      const lift = 0.2 * (1 - smooth(Math.min(1, Math.abs(d)))) + Math.sin(Math.min(k, 1) * Math.PI) * 0.3 + t * 0.3;
      // 描く範囲の端では、奥は前の 1 枚の陰へ、手前は山の下へ沈めて入れ替わりを隠す
      const sink = Math.max(0, far - 11) * 0.5 + under * 0.095 + Math.max(0, gone - 0.5) * 0.3;
      const y = CRATE.floor + lift - sink;
      const z = CRATE.z - far * 0.29 + t * 0.25 + under * 0.03 - Math.min(1, gone * 2) * 0.44;
      o.position.set(0, y + S * Math.cos(angle), z + S * Math.sin(angle));
      o.quaternion.set(Math.sin(angle / 2), 0, 0, Math.cos(angle / 2));
      o.shade = 1 - 0.34 * Math.min(1, Math.abs(d)) - 0.035 * clamp(far - 1, 0, 11);
      o.peek = 1 - 3 * Math.min(1, Math.abs(d)); // 箱の中では盤をジャケットに納めておく
    },
    // 後ろの 1 枚は、指でつまんだように少し持ち上がる
    react(o, d, hover) { if (d > -0.5) o.position.y += hover * 0.14; o.shade += hover * 0.12; },
  },
  wall: {
    reach: (cols) => [Math.ceil(cols / 2 + 0.6), Math.ceil(cols / 2 + 0.6)],
    drag: (dx, _dy, ppu, gap) => -dx / (ppu * gap),
    pull: new Vector3(0, 0, 1.1),
    arc: 0.4,
    mirror: false,
    pose(o, d, row, rows, gap) {
      o.position.set(d * gap, wallY(row, rows), WALL.z);
      o.quaternion.set(-0.03, 0, 0, 1).normalize();
      o.shade = 0.7;
      o.peek = 0;
    },
    react(o, _d, hover, focus, dist) {
      const k = Math.max(hover, focus);
      o.position.x -= (o.position.x - WALL.x) * k * 0.65 / dist; // 手前へ出ると外へ寄って写る。端の列の本が、画面からはみ出さないように
      o.position.z += k * 0.5;
      o.shade += k * 0.38;
      o.peek = k;
    },
  },
  ring: {
    reach: () => [RING.n / 2, RING.n / 2],
    shot: () => ({ w: 3.1, h: 3.15, max: 215, at: new Vector3(0, 1.06, RING.z + RING.radius), elevation: 0.23 }),
    drag: (dx, _dy, ppu) => -dx / (ppu * 0.9),
    pull: new Vector3(0, 0.15, 0.7),
    arc: 0.5,
    mirror: true,
    pose(o, d) {
      const a = (clamp(d, -RING.n / 2, RING.n / 2) * Math.PI * 2) / RING.n;
      const front = 1 - smooth(Math.min(1, Math.abs(d)));
      const r = RING.radius + front * 0.35;
      o.position.set(Math.sin(a) * r, S, RING.z + Math.cos(a) * r);
      o.quaternion.set(0, Math.sin(a / 2), 0, Math.cos(a / 2));
      o.shade = 0.42 + 0.3 * (0.5 + 0.5 * Math.cos(a)) + 0.28 * front;
      o.peek = front;
      o.hide = Math.abs(d) > RING.n / 2 - 0.3; // 真裏で前後の本が入れ替わるところは、中央の柱の陰になる
    },
    react(o, d, hover) { const front = 1 - smooth(Math.min(1, Math.abs(d))); o.peek += hover * front; o.shade += hover * 0.15 * (1 - front); },
  },
};
/** クレートの束が占める場所。立っている本（奥に after 枚）と、手前へ倒した山（before 枚）の、箱の前の板に隠れない所 */
export function pileOf(before: number, after: number): Box3[] {
  const standing = new Box3(new Vector3(-S, CRATE.floor, CRATE.z - Math.min(12, after) * 0.29 - 0.45), new Vector3(S, 2.3, CRATE.z + 0.1));
  const fallen = new Box3(new Vector3(-S, CRATE.lip, CRATE.z), new Vector3(S, 1, CRATE.front));
  return before ? [standing, fallen] : [standing];
}
export const layoutOf = (name: ModeId): Layout => LAYOUT[name];

export const wallY = (row: number, rows: number): number => WALL.base + (rows - 1 - row) * WALL.gapY;
const EAVES = 0.4; // 段のほかに要る、上の灯りと下の棚板の高さ
/** 壁に並ぶ段と列。ppu=1 単位の px、gap=列の間隔 */
export interface Grid { rows: number; cols: number; ppu: number; gap: number }
/** 列の数は、スマホ縦で 3、横持ちとタブレットで 4〜5、パソコンで 5〜6。横に持ったタブレットと小さなパソコンは幅で見分けられないので、どちらにも合う 5。段は 4 まで。その中で、ジャケットがいちばん大きく並ぶ組を選ぶ。列の間隔を画面の幅に合わせるので、端の列は途中で切れない */
export function wallGrid({ w, h }: Rect): Grid {
  let best: Grid = { rows: 0, cols: 0, ppu: 0, gap: 0 };
  for (const cols of w < 560 ? [3] : w < 1100 ? [4, 5] : w < 1240 ? [5] : [5, 6]) for (let rows = 1; rows <= 4; rows++) {
    const ppu = Math.min(w / (cols * WALL.gapX), h / (rows * WALL.gapY + EAVES));
    if (rows * cols * ppu ** 2 > best.rows * best.cols * best.ppu ** 2) best = { rows, cols, ppu, gap: w / (cols * ppu) };
  }
  return best;
}
/** 列 col にいちばん近い、棚の止まる位置（画面の中央の列）。cols=画面に並ぶ列、end=最後の列。列が途中で切れず、端の列が画面の端にそろう所にだけ止まる */
export function wallStop(col: number, cols: number, end: number): number {
  const half = Math.min(cols - 1, end) / 2;
  return clamp(half + Math.round(col - half), half, end - half);
}
export const wallShot = ({ rows, cols, gap }: Grid): Shot => ({
  w: cols * gap, h: rows * WALL.gapY + EAVES, max: Infinity,
  at: new Vector3(WALL.x, WALL.base + ((rows - 1) * WALL.gapY) / 2 + 0.2, WALL.z), elevation: 0.02,
});
