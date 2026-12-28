// シルバー DD: 銀のアルミ天板と黒いゴムの台、点の並ぶプラッター、透明のダストカバー
import {
  AdditiveBlending, CapsuleGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, MeshBasicMaterial, Object3D, Path, PlaneGeometry,
  QuadraticBezierCurve3, RepeatWrapping, Shape, ShapeGeometry, SphereGeometry, TubeGeometry, Vector2, Vector3,
  type BufferGeometry, type Material, type MeshStandardMaterial,
} from 'three';
import { FONT } from '../shared.ts';
import { alongZ, ARM_END, box, canvasTexture, cyl, D, FOOT, HEAD, lathe, noise2, PIVOT, roundedRect, SEAT, SPINDLE, std, TIP_DROP, TOP, W, type DeckKind, type Kit, type Model, type Profile } from './kit.ts';

const palette = {
  dark: {
    alu: '#abbcd6', steel: '#b3c4de', bright: '#bcd0ee', button: '#a0afc6', base: '#2a2a2e', dots: '#e4eaf4', ink: '#121316', print: '#d9dadc', cart: '#7c0a15',
    dotGlow: 0.10, glass: 0.6, sheen: 0.055, edge: '#fff4e4', edgeA: 0.85, key: '#fff0de', keyI: 185, env: 0.74, shadow: 0.62, ao: 0.78, lamp: 1,
  },
  light: {
    alu: '#a0a3a8', steel: '#a6a9ad', bright: '#eef0f2', button: '#9da0a5', base: '#202023', dots: '#f2f4f6', ink: '#1a1b1d', print: '#e8e9ea', cart: '#8e0d18',
    dotGlow: 0.05, glass: 0.16, sheen: 0.09, edge: '#ffffff', edgeA: 0.8, key: '#fff8ee', keyI: 120, env: 0.72, shadow: 0.34, ao: 0.5, lamp: 0.7,
  },
};
type Palette = typeof palette.dark;
type XZ = [x: number, z: number];
type Mats = Record<'steel' | 'bright' | 'black' | 'rubber' | 'brass' | 'cart' | 'print', MeshStandardMaterial>;
type Post = (points: Profile, material: Material, at: XZ, seg?: number) => void;
type Decal = (at: XZ, w: number, d: number, y: number, material?: Material) => void;
type Glow = [color: string, strength: number, size: number, at: Vector3];

// 天板の上の配置 (x, z)
const AXIS: XZ = [PIVOT.x, PIVOT.z], START: XZ = [-194, 147.5], POD: XZ = [-202, 101], POP: XZ = [64, 136], FADER: XZ = [195, 60], RESET: XZ = [172, 133], EP: XZ = [-195, -128], KNOB: XZ = [AXIS[0] + 53, AXIS[1] - 15];
const SPEEDS: [number, string][] = [[-154.6, '33'], [-130.4, '45']], SPEED_Z = 162;
const TRAVEL = 108, RIM = 164; // ピッチの溝の長さ、プラッターの半径
const TAU = Math.PI * 2;

/** 天板と同じ mm 座標で描くテクスチャ。UV も mm で渡す */
function plateTexture(width: number, draw: (c: CanvasRenderingContext2D) => void, srgb?: boolean) {
  const tex = canvasTexture(width, Math.round((width / W) * D), (c, w) => { c.scale(w / W, w / W); c.translate(W / 2, D / 2); draw(c); }, srgb);
  tex.repeat.set(1 / W, 1 / D); tex.offset.set(0.5, 0.5);
  return tex;
}
/** 印刷。白で刷り、材質の色でインクを決める。ボタンやつまみの上の文字も、その真下の座標に刷ってある */
const printing = () => plateTexture(2048, (c) => {
  c.fillStyle = c.strokeStyle = '#fff'; c.textBaseline = 'middle';
  const text = (s: string, x: number, z: number, size: number, { font = `600 ${size}px ${FONT.gauge}`, align = 'center', gap = 0.3 }: { font?: string; align?: CanvasTextAlign; gap?: number } = {}) => {
    c.font = font; c.textAlign = align; c.letterSpacing = `${gap}px`; c.fillText(s, x, z);
  };
  const ticks = ([x, z]: XZ, r0: number, r1: number, n: number, long: number, from = 0, to = TAU) => {
    for (let i = 0; i <= n; i++) {
      const a = from + ((to - from) * i) / n, q = i % long ? r0 : r0 - (r1 - r0) * 0.7;
      c.lineWidth = i % long ? 0.35 : 0.6;
      c.beginPath(); c.moveTo(x + Math.sin(a) * q, z + Math.cos(a) * q); c.lineTo(x + Math.sin(a) * r1, z + Math.cos(a) * r1); c.stroke();
    }
  };
  text('RECORD FLOW', 64, 152, 0, { font: '700 11.5px Georgia,"Times New Roman",serif', align: 'left', gap: 0.1 });
  text('DIRECT DRIVE TURNTABLE SYSTEM   RF-33', 64.6, 161.5, 4, { align: 'left' });
  text('START · STOP', START[0], START[1] + 1, 5);
  for (const [x, s] of SPEEDS) { text(s, x - 5, SPEED_Z + 0.2, 4.6, { gap: 0 }); c.lineWidth = 0.5; c.strokeRect(x + 2, SPEED_Z - 1, 5.6, 1.8); }
  // ピッチの細い枠と、+8 から -8 の目盛り
  const [fx, fz] = FADER;
  c.lineWidth = 0.45; c.beginPath(); c.roundRect(fx - 11, fz - TRAVEL / 2 - 6, 24, TRAVEL + 12, 3); c.stroke();
  for (let i = -8; i <= 8; i++) {
    const z = fz + (i / 16) * (TRAVEL - 16), long = i % 4 === 0;
    c.fillRect(long ? fx - 9 : fx - 7, z - 0.3, long ? 5 : 3, 0.6);
    if (long) text(i > 0 ? `+${i}` : `${i}`, fx - 13, z + 0.2, 4.4, { align: 'right', gap: 0 });
  }
  text('PITCH ADJ.', fx + 1, fz + TRAVEL / 2 + 11, 3.4);
  text('RESET', RESET[0], RESET[1] + 10.5, 3.4);
  text('POWER', POD[0], POD[1] - 4, 3);
  ticks(POD, 9.6, 11.6, 24, 6);
  ticks(KNOB, 6.4, 8.8, 14, 2, -2.4, 2.4);
  // アームの高さ調整の目盛り
  ticks(AXIS, 32.6, 35, 90, 5);
  c.lineWidth = 0.4; c.beginPath(); c.arc(...AXIS, 49.5, 0, 7); c.stroke();
  c.translate(...AXIS);
  for (let i = 0; i < 12; i++) { text(`${i % 6}`, 0, 29.2, 3.6, { gap: 0 }); c.rotate(-TAU / 12); }
});
/** 部品の根元に溜まる陰。aoMap なので、映り込みだけを弱める */
const occlusion = () => plateTexture(512, (c) => {
  c.fillStyle = '#fff'; c.fillRect(-W / 2, -D / 2, W, D);
  for (const [[x, z], r, spread, k] of [[[SPINDLE.x, 0], RIM, 30, 0.8], [AXIS, 45, 16, 0.7], [POD, 15, 14, 0.7], [KNOB, 10, 10, 0.6], [POP, 6, 9, 0.6]] as [XZ, number, number, number][]) {
    const g = c.createRadialGradient(x, z, r - 1, x, z, r + spread);
    for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `rgba(0,0,0,${k * (1 - i / 6) ** 2.2})`);
    c.fillStyle = g; c.fillRect(-W / 2, -D / 2, W, D);
  }
}, false);
/** ヘアライン。横へ長く伸びる、ごく淡い濃淡 */
function hairline() {
  const tex = canvasTexture(512, 512, (c, w, h) => {
    const img = c.createImageData(w, h);
    for (let k = 0; k < w * h; k++) {
      const i = k % w, j = (k / w) | 0;
      img.data.fill(236 + 20 * (noise2(i * 0.012, j * 0.93) - 0.5) + 14 * (noise2(i * 0.05 + 7, j * 1.7 + 31) - 0.5), k * 4, k * 4 + 3);
      img.data[k * 4 + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  });
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.repeat.set(1 / W, 1 / 130); tex.offset.set(0.5, 0.5);
  return tex;
}

const circle = ([x, z]: XZ, r: number) => new Path().absarc(x, -z, r, 0, TAU, true);
const slot = ([x, z]: XZ, w: number, d: number, r: number) => new Path(roundedRect(w, d, r).getPoints(8).map((p) => p.set(p.x + x, p.y - z)));
const outline = (points: Profile) => new Shape(points.map(([x, y]) => new Vector2(x, y)));
/** 挽き物。角ごとに頂点を分け、面取りをくっきり光らせる。高さは base から測る */
const turned = (points: Profile, seg = 64, base = 0) => lathe(points.flatMap(([r, y]) => [[r, base + y], [r, base + y]]), seg);
const bevelled = (depth: number, bevel: number, curveSegments: number) => ({ depth: depth - bevel * 2, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments });

function build(kit: Kit): Model<Palette> {
  const { body, platter, add } = kit;
  const map = printing(), hair = hairline();
  const print = () => std({ map, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const lit = (color: string, emissive: string) => std({ color, emissive, emissiveIntensity: 0 });
  const mat = {
    alu: std({ metalness: 0.66, roughness: 0.44, map: hair, roughnessMap: hair, aoMap: occlusion() }),
    steel: std({ metalness: 0.78, roughness: 0.34 }),
    bright: std({ metalness: 1, roughness: 0.16 }),
    button: std({ metalness: 0.8, roughness: 0.46 }),
    dots: std({ metalness: 0.75, roughness: 0.24 }),
    base: std({ roughness: 0.52 }),
    black: std({ color: '#111113', roughness: 0.42, metalness: 0.2 }),
    rubber: std({ color: '#101012', roughness: 0.82 }),
    brass: std({ color: '#d8b06a', metalness: 1, roughness: 0.3 }),
    cart: std({ roughness: 0.14, emissive: '#c0101a', emissiveIntensity: 0.05 }),
    strobe: lit('#2a0a04', '#ff4a1a'), led: lit('#240705', '#ff3a1c'), green: lit('#06240f', '#3dff7a'), white: lit('#3a3630', '#ffe9c8'),
    ink: print(), print: print(),
  };
  /** 輪郭 shape を、天板から y0 .. y1 の高さに押し出した板 */
  const slab = (shape: Shape, y0: number, y1: number, bevel: number, material: Material, [x, z]: XZ = [0, 0], seg = 6) => {
    const m = add(body, new ExtrudeGeometry(shape, bevelled(y1 - y0, bevel, seg)), material, x, TOP + y0 + bevel, z);
    m.rotation.x = -Math.PI / 2;
    return m;
  };
  /** 天板に立つ挽き物 */
  const post = (points: Profile, material: Material, [x, z]: XZ, seg?: number) => add(body, turned(points, seg, TOP), material, x, 0, z);
  /** 印刷の一部を、その座標のまま天板から y の高さに貼る */
  const decal = ([x, z]: XZ, w: number, d: number, y: number, material: Material = mat.ink) => {
    const geo = new PlaneGeometry(w, d), { uv, position: p } = geo.attributes;
    for (let i = 0; i < 4; i++) uv.setXY(i, x + p.getX(i), p.getY(i) - z);
    const m = add(body, geo, material, x, TOP + y, z, false);
    m.rotation.x = -Math.PI / 2;
    m.receiveShadow = false; // VSM では、影を受ける部品も影を落とす。四角い板の影が、丸い部品に出てしまう
  };

  // 天板と、2 段のゴムの台、防振の足
  const top = roundedRect(W, D, 9);
  top.holes.push(circle([SPINDLE.x, 0], RIM + 3), slot(START, 45, 41, 3.5), slot([-142.5, SPEED_Z], 50, 11.5, 2), slot(FADER, 5, TRAVEL, 2.4), circle(RESET, 6.6), circle(EP, 21));
  slab(top, -10, 0, 1.1, mat.alu, [0, 0], 48);
  slab(roundedRect(W - 3, D - 3, 8), FOOT + 20 - TOP, -10, 1.6, mat.base);
  slab(roundedRect(W - 17, D - 17, 8), FOOT - 2 - TOP, FOOT + 20 - TOP, 2.4, mat.base);
  for (const x of [-176, 176]) for (const z of [-136, 143]) add(body, turned([[0, 0], [24, 0], [29, 1], [30, 4], [30, 9], [27, 12]]), mat.rubber, x, 0, z);
  decal([0, 0], W, D, 0.25);

  // プラッター: 銀の縁、点の並ぶ黒い斜面、溝のあるゴムマット
  const outer: Profile[number] = [RIM - 1.2, 83.2], inner: Profile[number] = [152.6, 91.9];
  add(platter, turned([[160, 56], [160, 78.4], [RIM - 1, 78.4]], 192), mat.black);
  add(platter, turned([[RIM - 1, 78.4], [RIM, 79.2], [RIM, 82], outer], 192), mat.steel);
  add(platter, lathe([outer, inner], 192), mat.black);
  add(platter, turned([inner, [152, 92.5], [150.6, 92.5], [150, SEAT]], 192), mat.steel);
  add(platter, turned(Array.from({ length: 31 }, (_, i): Profile[number] => [Math.max(0, 150.4 - (i >> 1) * 10.2 - (i % 2) * 9), SEAT - ((i >> 1) % 2) * 0.7]), 96), mat.rubber);
  add(platter, turned([[3.5, 90], [3.5, 102], [2.6, 104.4], [0, 105]], 32), mat.steel);
  post([[6, -11], [6, 27.5], [0, 27.5]], mat.steel, [SPINDLE.x, 0], 24); // 隠れた軸。盤座の芯を下から受ける
  // 3 列目の 216 個は、毎分 33 1/3 回転を毎秒 60 コマで見ると、実物のストロボと同じように止まって見える
  const rows = [[203, 0.14, 1.05], [209, 0.35, 1.05], [216, 0.61, 1.72], [223, 0.87, 1.12]];
  const dots = new InstancedMesh(new SphereGeometry(4, 10, 2, 0, TAU, 0, 0.252).translate(0, -3.88, 0), mat.dots, rows.reduce((n, [count]) => n + count, 0));
  const at = new Object3D(), slope = Math.atan2(inner[1] - outer[1], outer[0] - inner[0]);
  at.rotation.order = 'YXZ';
  let n = 0;
  for (const [count, t, size] of rows) for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU, r = inner[0] + (outer[0] - inner[0]) * t;
    at.position.set(Math.sin(a) * r, inner[1] + (outer[1] - inner[1]) * t, Math.cos(a) * r);
    at.rotation.set(slope, a, 0);
    at.scale.set(size, 1, size);
    at.updateMatrix();
    dots.setMatrixAt(n++, at.matrix);
  }
  dots.receiveShadow = true;
  platter.add(dots);

  // 操作部と、EP アダプター
  const [fx, fz] = FADER;
  const start = slab(roundedRect(40, 36, 2.4), -9, 3.4, 0.9, mat.button, START);
  decal(START, 37, 9, 3.6);
  for (const [x] of SPEEDS) { slab(roundedRect(23, 9, 1.2), -9, 1.8, 0.6, mat.button, [x, SPEED_Z]); decal([x, SPEED_Z], 21, 7, 2); }
  add(body, box(4.6, 0.8, 1, 0.3), mat.led, SPEEDS[0][0] + 4.8, TOP + 2, SPEED_Z - 0.1, false);
  slab(roundedRect(17, 13, 1.4), 1.4, 9.6, 1.2, mat.steel, FADER);
  for (const s of [-1, 1]) add(body, box(17.2, 4, 3.2, 1), mat.steel, fx, TOP + 9.4, fz + s * 4.6);
  add(body, box(17.1, 0.8, 1, 0.3), mat.rubber, fx, TOP + 9.8, fz, false);
  add(body, cyl(1.5, 1.5, 1.4, 20), mat.green, fx + 10.8, TOP + 0.4, fz, false);
  post([[5.4, -6], [5.4, 1.6], [4.6, 2.4], [0, 2.4]], mat.steel, RESET);
  post([[19.4, -9], [19.4, 1.2], [18.6, 2], [15, 2], [13, 4.6], [5.4, 4.6], [4.6, 3.8], [4.2, 0]], mat.steel, EP);

  // 電源とストロボの円筒、針先を照らすポップアップライト。灯りの窓はプラッターを向く
  const facing = ([x, z]: XZ) => Math.atan2(SPINDLE.x - x, -z);
  const beam = ([x, z]: XZ, d: number, y: number) => new Vector3(x + Math.sin(facing([x, z])) * d, y, z + Math.cos(facing([x, z])) * d);
  const pane = ([x, z]: XZ, r: number, h: number, y: number, width: number, material: Material) => add(body, new CylinderGeometry(r, r, h, 24, 1, true, facing([x, z]) - width / 2, width), material, x, TOP + y, z, false);
  post([[15.6, 0], [15.6, 2], [15, 3], [15, 23], [14.2, 24], [13.2, 24], [13, 23.2]], mat.steel, POD, 96); // 閉じたカバーの内側の壁まで 0.4 mm
  post([[13, 23.3], [0, 23.3]], mat.black, POD);
  decal(POD, 25, 25, 23.6, mat.print);
  pane(POD, 15.3, 9, 14, 0.84, mat.strobe);
  post([[8.4, 0], [8.4, 0.8], [7.8, 1.4], [6.4, 1.4], [6.4, 23], [5.4, 24], [0, 24]], mat.steel, POP);
  pane(POP, 6.7, 5, 17, 1.2, mat.white);

  buildArm(kit, mat, post, decal);
  const cover = buildLid(kit, mat);

  // にじむ光
  const soft = canvasTexture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(255,255,255,${(1 - i / 8) ** 3})`);
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  const glows = [['#ff4a18', 0.62, 74, beam(POD, 24, 99)] as Glow, ['#35ff78', 0.55, 15, new Vector3(fx + 10.8, TOP + 2.4, fz)] as Glow, ['#ffd9a0', 0.34, 58, beam(POP, 17, 97)] as Glow].map(([color, strength, size, p]) => {
    const material = new MeshBasicMaterial({ color, map: soft, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
    const m = add(body, new PlaneGeometry(size, size), material, p.x, p.y, p.z, false);
    m.receiveShadow = false;
    m.rotation.x = -0.87;
    m.renderOrder = 4;
    return [material, strength] as const;
  });
  return {
    toggle: [start],
    lamp: { color: '#ff5a24', intensity: 0.5, distance: 0.8, position: beam(POD, 22, 93) },
    setTheme(p) {
      for (const key of ['alu', 'steel', 'bright', 'button', 'base', 'dots', 'ink', 'print', 'cart'] as const) mat[key].color.set(p[key]);
      mat.dots.emissive.set(p.dots);
      mat.dots.emissiveIntensity = p.dotGlow;
      cover.setTheme(p);
    },
    power(k, p) {
      for (const [m, strength] of [[mat.strobe, 5], [mat.led, 3], [mat.green, 2.6], [mat.white, 2.4]] as [MeshStandardMaterial, number][]) m.emissiveIntensity = 0.1 + strength * k;
      for (const [m, strength] of glows) m.opacity = strength * p.lamp * k;
    },
    lid: cover.move,
  };
}

/** 台座、アーチ形の軸受け、S 字パイプ、ウェイト、ヘッドシェル、つまみ */
function buildArm(kit: Kit, mat: Mats, post: Post, decal: Decal) {
  const { body, yaw, arm, lever, add } = kit;
  const across = (m: Object3D) => { m.rotation.z = Math.PI / 2; return m; };
  post([[47, 0], [47, 2], [45.8, 3.2], [41, 3.2], [40, 1], [36, 1]], mat.steel, AXIS, 128);
  post([[37.4, 0.6], [37.4, 10], [36, 11.6], [25, 11.6]], mat.black, AXIS, 128);
  decal(AXIS, 69, 69, 11.8, mat.print);
  post([[25.6, 11], [25.6, 18], [24.4, 19.2], [22, 19.2], [21.4, 18.4], [20, 18.4], [20, 26]], mat.steel, AXIS, 96);
  post([[6, 0], [6, 31]], mat.steel, AXIS, 24); // 腕の笠の中で、腕を受ける軸
  add(body, box(6.5, 4, 19, 1.8), mat.black, AXIS[0] - 25, TOP + 14.6, AXIS[1] + 25).rotation.y = -0.7;

  // 軸受け: 手前から見てアーチに見える枠と、その中で上下するハウジング
  add(yaw, turned([[23, -27], [23, -23], [22, -22], [0, -22]], 96), mat.steel);
  const arch = new Shape().moveTo(-23, -22).lineTo(-15.5, -22).lineTo(-15.5, 5).quadraticCurveTo(-15.5, 10.5, -10, 10.5).lineTo(10, 10.5).quadraticCurveTo(15.5, 10.5, 15.5, 5);
  arch.lineTo(15.5, -22).lineTo(23, -22).lineTo(23, 11).quadraticCurveTo(23, 19, 15, 19).lineTo(-15, 19).quadraticCurveTo(-23, 19, -23, 11).closePath();
  add(yaw, new ExtrudeGeometry(arch, bevelled(17.4, 1.2, 8)), mat.steel, 0, 0, -9);
  add(yaw, turned([[5.6, 18.6], [5.6, 19.8], [4.6, 20.4], [3.4, 20.4], [3.2, 19.6], [0, 19.6]], 40), mat.bright, 0, 0, -1.5);
  add(yaw, box(5.4, 0.7, 1.1, 0.3), mat.rubber, 0, 19.9, -1.5, false).rotation.y = 0.6;
  for (const s of [-1, 1]) {
    across(add(yaw, cyl(4.6, 4.6, 2, 32), mat.black, s * 23.4, 0, -1.5));
    across(add(yaw, cyl(2, 2, 2.6, 6), mat.bright, s * 23.4, 0, -1.5));
  }
  add(arm, box(23, 15, 17, 3), mat.steel, 0, 0, -1.5);
  across(add(arm, cyl(2.4, 2.4, 32, 20), mat.bright, 0, 0, -1.5));
  alongZ(add(arm, turned([[8.2, 5], [8.2, 11], [7.4, 12], [7.4, 20], [6.6, 21], [5.4, 25], [4.2, 25]]), mat.steel));
  kit.pipe({ metal: mat.steel });
  kit.rest({ metal: mat.steel, plate: mat.steel, black: mat.black });

  // ウェイトと、目盛りの輪。後ろへ出しすぎると、閉じたカバーの奥の壁に当たる
  alongZ(add(arm, cyl(3.6, 3.6, 40, 24), mat.bright, 0, 0, -28));
  alongZ(add(arm, turned([[3.6, -47], [16.6, -47], [18.4, -45.4], [18.4, -28], [17.4, -27], [17.4, -26.4]], 96), mat.steel));
  alongZ(add(arm, turned([[17.4, -26.6], [17.8, -26], [17.8, -21.6], [16.8, -20.6], [3.6, -20.6]], 96), mat.black));
  const scale = canvasTexture(1024, 16, (c, w) => {
    c.fillStyle = '#111113'; c.fillRect(0, 0, w, 16); c.fillStyle = '#e4e4e4';
    for (let i = 0; i < 60; i++) c.fillRect((i / 60) * w, 0, i % 5 ? 2.4 : 4.5, i % 5 ? 7 : 16);
  });
  alongZ(add(arm, new CylinderGeometry(17.95, 17.95, 3.6, 96, 1, true), std({ map: scale, roughness: 0.5 }), 0, 0, -23.8));

  // ヘッドシェル。針先が手前から見えるよう、赤い針ブロックは先細りで短い
  const head = new Group();
  head.position.copy(ARM_END);
  head.rotation.y = -HEAD;
  arm.add(head);
  alongZ(add(head, turned([[4.2, -6], [5.2, -6], [6.3, -5], [6.3, 1], [5.6, 1.6], [5.6, 3], [6.3, 3.6], [6.3, 6], [5, 7], [0, 7]]), mat.bright));
  add(head, box(14, 4, 24, 1.4), mat.black, 0, 0.2, 18);
  add(head, box(19.6, 11, 17, 1.6), mat.black, 0, -4.4, 31);
  const stud: Profile = [[2.1, 0.6], [2.1, 2.3], [1.6, 2.7], [0, 2.7]];
  for (const [m, x, z] of [[mat.brass, 0, 11], [mat.steel, 0, 16.6], [mat.steel, 0, 22.2], [mat.bright, -6.4, 30], [mat.bright, 6.4, 30]] as [Material, number, number][]) add(head, turned(stud, 24), m, x, x ? -0.6 : 0, z);
  const guard = outline([[-6.4, 0], [6.4, 0], [5.8, 4], [3.4, 10.4], [1.5, 10.4], [0, 5.4], [-1.5, 10.4], [-3.4, 10.4], [-5.8, 4]]);
  add(head, new ExtrudeGeometry(guard, { depth: 4.4, bevelSize: 0.7, bevelThickness: 0.7, bevelSegments: 2 }), mat.cart, 0, -4.6, 38.6).rotation.x = Math.PI / 2 + 0.16;
  add(head, new CylinderGeometry(0.9, 0.15, 13, 10), mat.bright, 0, -TIP_DROP + 6.5, 44);
  add(head, new TubeGeometry(new QuadraticBezierCurve3(new Vector3(6, 0.5, 26), new Vector3(17, 0.5, 26), new Vector3(23, 6, 30)), 20, 1.3, 10), mat.steel);

  // キューレバーと、アンチスケーティングのつまみ
  const cue: XZ = [AXIS[0] + 42, AXIS[1] + 36];
  post([[7, 0], [7, 22], [6, 23], [0, 23]], mat.steel, cue);
  lever.position.set(cue[0], TOP + 25, cue[1]);
  lever.rotation.y = 0.35;
  across(add(lever, cyl(4.4, 4.4, 6, 32), mat.steel));
  alongZ(add(lever, cyl(1.5, 1.7, 14, 16), mat.bright, 0, 0, 9));
  alongZ(add(lever, new CapsuleGeometry(3.6, 16, 8, 20), mat.black, 0, 0, 25)).scale.z = 0.55;
  post([[12.4, 0], [12.4, 3], [11.4, 4], [11.4, 17], [10.4, 18], [9.8, 18]], mat.steel, KNOB);
  post([[9.9, 18.1], [0, 18.1]], mat.black, KNOB);
  decal(KNOB, 19, 19, 18.4, mat.print);
}

/** 透明アクリルのカバー。面は映り込みだけを足し、縁の細い角が光を拾う。影は落とさない */
function buildLid({ body, add }: Kit, mat: Mats) {
  const w = W - 11, d = 343, h = 79, wall = 3;
  const lid = new Group(), shell = new Group(); // shell はアクリルの部分。金具は、開いていても台に残る
  lid.position.set(0, TOP + 1.6, -170);
  lid.add(shell);
  body.add(lid);
  const clear = { transparent: true, depthWrite: false };
  const glass = std({ ...clear, color: '#000', roughness: 0.06, blending: AdditiveBlending });
  const rim = std({ ...clear, metalness: 0.9, roughness: 0.3 });
  const line = std({ ...clear, metalness: 0.9, roughness: 0.2, emissiveIntensity: 0.22 });
  const sheen = new MeshBasicMaterial({ ...clear, blending: AdditiveBlending, side: DoubleSide, map: canvasTexture(512, 512, (c) => {
    c.translate(256, 256); c.rotate(-0.62);
    for (const [x, wide, k] of [[-206, 90, 0.8], [-266, 14, 0.6], [214, 120, 1], [296, 18, 0.7]]) { // 盤のラベルに重ならない所だけ
      const g = c.createLinearGradient(x - wide / 2, 0, x + wide / 2, 0);
      for (const [t, a] of [[0, 0], [0.12, k], [1, 0]]) g.addColorStop(t, `rgba(255,255,255,${a})`);
      c.fillStyle = g; c.fillRect(x - wide / 2, -512, wide, 1024);
    }
  }) });
  const part = (geo: BufferGeometry, material: Material | Material[], x: number, y: number, z: number, order: number, parent = shell) => {
    const m = add(parent, geo, material, x, y, z, false);
    m.receiveShadow = false;
    m.renderOrder = order;
    return m;
  };
  /** 幅 t の枠。inset は外形からの引っ込み */
  const frame = (inset: number, t: number, depth: number, y: number, material: Material | Material[], order: number) => {
    const at = (i: number) => roundedRect(w - i * 2, d - i * 2, 6 - i), shape = at(inset);
    shape.holes.push(new Path(at(inset + t).getPoints(8)));
    part(new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 }), material, 0, y, d / 2, order).rotation.x = -Math.PI / 2;
  };
  frame(0, wall, h, 0, [rim, glass], 10);
  for (const [inset, y] of [[0, 0], [0, h - 0.8], [wall - 0.8, h - wall]]) frame(inset, 0.8, 0.8, y, line, 12);
  for (const x of [-1, 1]) for (const z of [wall, d - wall]) part(cyl(0.6, 0.6, h - 1, 8), line, x * (w / 2 - wall), h / 2, z, 12);
  const top = new ShapeGeometry(roundedRect(w - wall * 2, d - wall * 2, 3)), uv = top.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / d + 0.5);
  part(top, sheen, 0, h - 0.4, d / 2, 11).rotation.x = -Math.PI / 2;
  // ヒンジ: 台の側の受けは、低い板で奥の軸まで延びる。カバーの側の板は、奥の壁の下をくぐる爪で、同じ軸につながる
  for (const x of [-172, 172]) {
    add(body, box(44, 9, 6.4, 1.6), mat.black, x, TOP + 4.4, -159.8);
    add(body, box(44, 1.2, 14, 0.5), mat.black, x, TOP + 0.6, -168);
    part(box(38, 17.4, 2.6, 1), mat.black, x, 8.8, wall + 1.3, 0, lid);
    part(box(38, 1.4, wall + 2, 0.5), mat.black, x, 0.7, wall / 2 + 1, 0, lid);
    part(cyl(1.3, 1.3, 48, 16), mat.steel, x, 0, 0, 0, lid).rotation.z = Math.PI / 2;
  }
  let clarity: [Material, number][] = []; // [材質, 閉じたときの濃さ]
  return {
    setTheme(p: Palette) {
      for (const c of [rim.color, line.color, line.emissive, sheen.color]) c.set(p.edge);
      clarity = [[glass, p.glass], [sheen, p.sheen], [line, p.edgeA], [rim, p.edgeA * 0.22]];
    },
    /** 開くと、奥へ 73 度起きる。開いている間は盤が通るので消し、閉じ始めに現す */
    move(k: number) {
      lid.rotation.x = -1.27 * (1 - k * k * (3 - 2 * k));
      shell.visible = k > 0;
      for (const [m, a] of clarity) m.opacity = a * Math.min(1, k * 4);
    },
  };
}

export default { label: 'シルバー', note: '銀のアルミと透明カバーの名機', palette, build } satisfies DeckKind<Palette>;
