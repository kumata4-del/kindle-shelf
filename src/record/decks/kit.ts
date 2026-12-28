// 機種づくりの道具箱。寸法はすべて実寸 (mm)。盤・アームの軸・針先の位置は全機種で共通で、演出（stage.ts）はこれだけを頼りにする
import {
  CanvasTexture, CubicBezierCurve3, CurvePath, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, LineCurve3, Mesh, MeshStandardMaterial, Path,
  QuadraticBezierCurve3, Shape, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
  type BufferGeometry, type Material, type MeshStandardMaterialParameters, type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { THICK } from '../disc.ts';

/** 標準の筐体。TOP は天板の上面 */
export const W = 453, D = 353, FOOT = 13, BODY = 50, TOP = FOOT + BODY;
/** 盤の上面の中心。盤は半径 150。針先はこの高さに下りる */
export const SPINDLE = new Vector3(-52, TOP + 31, 0);
/** 盤の下面の高さ。盤を載せる台は、天面をここに合わせる */
export const SEAT = SPINDLE.y - 150 * THICK;
export const TIP_DROP = 22; // アーム軸から針先までの高さ
/** アームの軸。スピンドルから 215mm */
export const PIVOT = new Vector3(129.8, SPINDLE.y + TIP_DROP, -115);
export const REACH = 230; // ピボットから針先まで
export const HEAD = (22 * Math.PI) / 180; // オフセット角

/** 盤の半径 r (mm) に針先が来るアームの水平角。0 は手前へまっすぐ */
function armAngle(r: number): number {
  const dx = PIVOT.x - SPINDLE.x, dz = SPINDLE.z - PIVOT.z, d = Math.hypot(dx, dz);
  return Math.atan2(dx, dz) - Math.acos((d * d + REACH * REACH - r * r) / (2 * d * REACH));
}
export const REST = -0.03, LEAD_IN = armAngle(145.5), RUN_OUT = armAngle(71);
export const LIFT = Math.asin(13 / REACH);

const LATTICE = Float32Array.from({ length: 4096 }, (_, i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); });
/** なめらかな 2 次元の乱れ (0..1)。毎回同じ形になるよう、乱数は使わない */
export function noise2(x: number, y: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi;
  fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy);
  const at = (a: number, b: number) => LATTICE[(a * 57 + b * 1009) & 4095];
  const p = at(xi, yi), q = at(xi, yi + 1);
  return (p + (at(xi + 1, yi) - p) * fx) * (1 - fy) + (q + (at(xi + 1, yi + 1) - q) * fx) * fy;
}

export function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d')!, w, h);
  const tex = new CanvasTexture(canvas);
  if (srgb) tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export const std = (o: MeshStandardMaterialParameters) => new MeshStandardMaterial(o);
export const cyl = (r1: number, r2: number, h: number, seg = 64) => new CylinderGeometry(r1, r2, h, seg);
export const box = (w: number, h: number, d: number, r = 1.5) => new RoundedBoxGeometry(w, h, d, 3, r);
/** 断面 [[半径, 高さ], …] */
export type Profile = [r: number, y: number][];
/** 断面を回した形 */
export const lathe = (points: Profile, seg = 160) => new LatheGeometry(points.map(([a, b]) => new Vector2(a, b)), seg);
/** 旋盤で挽いた形。段ごとに面を分け、面取りの角を立てる */
export const turned = (points: Profile, seg = 128) => mergeGeometries(points.slice(1).map((p, i) => lathe([points[i], p], seg)));
/** 円柱などを Z 軸（アームの向き）へ寝かせる */
export const alongZ = <T extends Object3D>(m: T): T => { m.rotation.x = Math.PI / 2; return m; };
/** 角を丸めた板の輪郭。ExtrudeGeometry に渡す */
export function roundedRect(w: number, h: number, r: number): Shape {
  const s = new Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

/** S 字パイプ。終端の向きをオフセット角に一致させる。アームのローカル座標で、原点が軸、+Z が針先の側 */
const dir = new Vector3(-Math.sin(HEAD), 0, Math.cos(HEAD));
export const ARM_END = new Vector3(0, 0, REACH).addScaledVector(dir, -44);
export function sPipe(): CurvePath<Vector3> {
  const pipe = new CurvePath<Vector3>();
  pipe.add(new LineCurve3(new Vector3(0, 0, 14), new Vector3(0, 0, 40)));
  pipe.add(new CubicBezierCurve3(new Vector3(0, 0, 40), new Vector3(0, 0, 112), ARM_END.clone().addScaledVector(dir, -78).add(new Vector3(9, 0, 0)), ARM_END));
  return pipe;
}

export type ThemeName = 'dark' | 'light';
/** 部屋の灯り。機種の palette に同じ名前があれば、そちらを使う */
export interface RoomLight {
  key: string;
  keyI: number;
  env: number;
  shadow: number;
  ao: number;
  /** 機種の灯りの強さの倍率 */
  lamp?: number;
}
/** 針先の位置。盤の中心からの距離が r (mm)、上がっているほど lift が 1 に近い */
export interface Needle { x: number; z: number; r: number; lift: number }
/** 組み立てた 1 台。書かなかったものは、deck.ts の既定の動きになる */
export interface Model<P> {
  /** 押すと再生・停止するもの */
  toggle: Object3D[];
  /** 盤の浮き沈み (mm)。機種が自分で書き換える */
  hover?: number;
  /** アームの影の濃さの倍率 */
  shade?: number;
  /** 床の影の形 */
  foot?: { w?: number; d?: number; round?: boolean; x?: number; z?: number };
  lamp?: { position: Vector3; color: string; intensity: number; distance?: number };
  /** アームの影の折れ線。点の数は disc.ts の ARM_POINTS */
  points?: Vector3[];
  setTheme(palette: P & RoomLight, theme: ThemeName): void;
  power?(k: number, palette: P & RoomLight): void;
  spin?(angle: number): void;
  tick?(seconds: number, power: number): void;
  lid?(closed: number): void;
  needle?(needle: Needle): void;
}
export interface DeckKind<P = object> {
  label: string;
  note: string;
  palette: Record<ThemeName, P>;
  build(kit: Kit): Model<P>;
}
export type Kit = ReturnType<typeof createKit>;
/** アームの標準部品の材質 */
export type Finish = Record<'metal' | 'accent' | 'plate' | 'shell' | 'black' | 'cart', Material>;

/**
 * 1 台ぶんの骨組み。body は動かない部分、platter は回る部分（原点はスピンドルの真下の床）、
 * yaw はアームの水平の回転、arm はその中で上下する部分、lever はキューレバー。
 * どれも原点と動きは deck.ts が決めるので、機種は部品を足すだけでよい
 */
export function createKit() {
  const body = new Group(), platter = new Group(), yaw = new Group(), arm = new Group(), lever = new Group();
  platter.position.set(SPINDLE.x, 0, SPINDLE.z);
  yaw.position.copy(PIVOT);
  yaw.add(arm);
  body.add(platter, yaw, lever);
  /** 部品を 1 つ足す */
  const add = <M extends Material | Material[]>(parent: Object3D, geo: BufferGeometry, material: M, x = 0, y = 0, z = 0, shadow = true): Mesh<BufferGeometry, M> => {
    const m = new Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const px = PIVOT.x, pz = PIVOT.z;
  /** アームの標準部品。要らないものは呼ばず、自分で足してよい */
  const parts = {
    gimbal(m: Pick<Finish, 'metal' | 'accent'>) {
      add(yaw, cyl(21, 21, 2.6, 64), m.metal, 0, -13.7, 0); // 腕を上げ下げしても、筒と輪が当たらない厚み
      for (const s of [-1, 1]) {
        add(yaw, box(4.5, 27, 13, 1.8), m.metal, s * 18, 0, 0);
        const cap = add(yaw, cyl(4.6, 4.6, 3, 32), m.accent, s * 21, 3, 0);
        cap.rotation.z = Math.PI / 2;
      }
      alongZ(add(arm, cyl(11, 11, 30, 48), m.metal, 0, 0, 1));
      alongZ(add(arm, cyl(12, 12, 4, 48), m.accent, 0, 0, 16));
      const axle = add(arm, cyl(3, 3, 34, 24), m.metal);
      axle.rotation.z = Math.PI / 2;
    },
    pipe(m: Pick<Finish, 'metal'>, pipe = sPipe(), radius = 4.3) { return add(arm, new TubeGeometry(pipe, 120, radius, 24), m.metal); },
    /** ヘッドシェルとカートリッジ、針。返り値のグループは ARM_END が原点で、+Z が針先の側 */
    head(m: Omit<Finish, 'plate'>) {
      const head = new Group();
      head.position.copy(ARM_END);
      head.rotation.y = -HEAD;
      arm.add(head);
      alongZ(add(head, cyl(6.2, 6.2, 9, 40), m.accent, 0, 0, 0));
      alongZ(add(head, cyl(5, 5, 5, 40), m.metal, 0, 0, 6));
      const shell = new Shape();
      shell.moveTo(-6, 6); shell.lineTo(6, 6); shell.quadraticCurveTo(10.5, 12, 10.5, 20); shell.lineTo(10, 50); shell.quadraticCurveTo(9.8, 53, 7, 53);
      shell.lineTo(-7, 53); shell.quadraticCurveTo(-9.8, 53, -10, 50); shell.lineTo(-10.5, 20); shell.quadraticCurveTo(-10.5, 12, -6, 6);
      for (const x of [-4.6, 4.6]) {
        const slot = new Path();
        slot.moveTo(x - 1.7, 14); slot.lineTo(x + 1.7, 14); slot.lineTo(x + 1.9, 24); slot.lineTo(x - 1.9, 24); slot.closePath();
        shell.holes.push(slot);
      }
      const plate = add(head, new ExtrudeGeometry(shell, { depth: 2.6, bevelEnabled: true, bevelSize: 1, bevelThickness: 1, bevelSegments: 3, curveSegments: 10 }), m.shell);
      plate.rotation.x = Math.PI / 2;
      plate.position.y = 1.6;
      for (const x of [-6.2, 6.2]) add(head, cyl(1.5, 1.5, 2, 16), m.accent, x, 2.9, 36);
      add(head, box(15, 12, 25, 1.6), m.cart, 0, -9, 36);
      add(head, box(12, 4, 9, 1), m.black, 0, -16, 41);
      add(head, new CylinderGeometry(1.1, 0.15, 4.5, 12), m.metal, 0, -TIP_DROP + 2.25, 44);
      const finger = new QuadraticBezierCurve3(new Vector3(9, 0, 44), new Vector3(22, 0, 45), new Vector3(27, 9, 49));
      add(head, new TubeGeometry(finger, 20, 1.15, 10), m.metal);
      return head;
    },
    /** アームレスト。パイプの通り道に合わせて立てる */
    rest(m: Pick<Finish, 'metal' | 'plate' | 'black'>, pipe = sPipe()) {
      const restZ = 100;
      const pipeAt = pipe.getSpacedPoints(200).reduce((a, b) => (Math.abs(b.z - restZ) < Math.abs(a.z - restZ) ? b : a));
      const rx = px + pipeAt.x * Math.cos(REST) - restZ * Math.sin(REST), rz = pz + restZ * Math.cos(REST);
      add(body, cyl(7, 8.5, 5, 40), m.plate, rx, TOP + 2.5, rz);
      add(body, cyl(3.2, 3.2, PIVOT.y - TOP - 9, 24), m.metal, rx, (PIVOT.y + TOP - 9) / 2, rz);
      const clip = add(body, new TorusGeometry(6.4, 1.7, 12, 32, Math.PI), m.black, rx, PIVOT.y - 1, rz);
      clip.rotation.z = Math.PI;
    },
    cue(m: Pick<Finish, 'metal' | 'plate' | 'black'>) {
      add(body, cyl(6.5, 7.5, 15, 40), m.plate, px + 47, TOP + 7.5, pz + 34);
      lever.position.set(px + 47, TOP + 15, pz + 34);
      alongZ(add(lever, cyl(1.5, 1.5, 34, 16), m.metal, 0, 0, 17));
      alongZ(add(lever, cyl(3.4, 2.8, 12, 24), m.black, 0, 0, 35));
    },
  };
  return { body, platter, yaw, arm, lever, add, ...parts };
}
