// 天体儀アストラル: 黒曜石の台の上で、傾きの違う真鍮の輪と小さな惑星が、盤のまわりを巡る
import {
  AdditiveBlending, BufferGeometry, CatmullRomCurve3, CircleGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, GreaterDepth, Group,
  InstancedMesh, MathUtils, Matrix4, MeshPhysicalMaterial, PlaneGeometry, QuadraticBezierCurve3, RepeatWrapping, ShaderMaterial, Shape, SphereGeometry, TorusGeometry,
  TubeGeometry, Vector3,
  type Curve, type IUniform, type Material, type MeshStandardMaterial, type Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { alongZ, ARM_END, box, canvasTexture, cyl, HEAD, lathe, noise2, PIVOT, REST, SEAT, sPipe, SPINDLE, std, TIP_DROP, turned, type DeckKind, type Kit, type Model } from './kit.ts';

const TAU = Math.PI * 2, rad = MathUtils.degToRad;
const SX = SPINDLE.x, px = PIVOT.x, pz = PIVOT.z;
const CX = -24, CZ = -14, TABLE = 50, RT = 213, RG = 227, SIDES = 16; // 台の中心、天面の高さ、天面と胴の（角までの）半径、角の数
const LEVER = new Vector3(160, TABLE + 27, 54);
const MOON = new Vector3(112, TABLE, 108);
/**
 * 輪。どれも CORE を中心にした半径違いの球面に乗るので、傾きが違っても互いに触れない。
 * low は低くなる方位（度。+X から手前へ）で動かない。アームの通る右前〜右奥を必ず下げ、輪は自分の軸のまわりにだけ回す
 */
const CORE = new Vector3(SX, 101, 0);
const RINGS: { r: number; tilt: number; low: number; speed: number; planets: [angle: number, size: number, color: string][]; orbit: number }[] = [
  { r: 188.5, tilt: 9, low: -35, speed: 0.07, planets: [[1.9, 5.5, '#f6ecdd'], [3.3, 3.8, '#c03a22'], [5.4, 4.8, '#1f7d78']], orbit: 0.11 },
  { r: 177, tilt: 13, low: 25, speed: -0.12, planets: [[2.7, 4.9, '#1d4fc4'], [0.4, 3.6, '#d8a95a'], [4.6, 3.2, '#e9e2d6']], orbit: -0.17 },
  { r: 167, tilt: 11, low: -45, speed: 0.2, planets: [[1.2, 3.8, '#b9c6dc'], [4.2, 3.4, '#8a1f30']], orbit: 0.27 },
];

const palette = {
  dark: { brass: '#c8b083', inlay: '#e6bf80', inlayGlow: 0.16, sheen: 0.62, glint: '#ffd9a6', pale: '#e3d6c0', rimGlow: 0.42, mirror: 0.34, lamp: 1, halo: 1, saturn: '#efd9b4', key: '#ffeedb', env: 0.95 },
  light: { brass: '#8f6e44', inlay: '#c79c5c', inlayGlow: 0.06, sheen: 0.34, glint: '#dfe6f4', pale: '#a9967a', rimGlow: 0.12, mirror: 0.26, lamp: 0.5, halo: 0.2, saturn: '#d8bd92', env: 0.8 },
};
type Palette = typeof palette.light & { key?: string };
/** シーンの中の部品。メッシュでないグループも同じ型で見る */
type Part = Object3D & { isMesh?: boolean; isInstancedMesh?: boolean; geometry?: BufferGeometry; material?: Material & { isShaderMaterial?: boolean } };

// ---- 星図 ----
/** 線画の文字。9×9 の升目を「xy」の 2 桁で追う。空白で線を切り、o で始まるものは円（中心 xy、半径） */
const ZODIAC = [
  '03113248 83715248', 'o462 0023446380', '004180 084788 3137 5157', 'o231 124082 o651 764806', 'o261 35124072566887', '1117 12213237 32415257 546374654878',
  '05351340735585 0888', '1117 12213237 324152576887 7687', '0880 4080 8084 1357', '012237 3351645738 o761', '0321436183 0725476587', '102418 806478 1474',
];
const STARS: [code: string, r: number, deg: number][] = [['01213243 4345768343', 191, 60], ['0326446782', 0, 0], ['112417 504468 243444 1768', 206, 4], ['404338 024385', 212, -58], ['301113247486 2426', 200, -82], ['2226666222 6284', 0, 0], ['80615142434557777685', 188, -112]];
/** 線画を描く。dot を渡すと、折れ目に星を置く */
const sketch = (c: CanvasRenderingContext2D, code: string, smooth?: boolean, dot?: number) => {
  for (const s of code.split(' ')) {
    const p = [...s.replace('o', '') as unknown as Iterable<number>].map((d) => d - 4);
    c.beginPath();
    if (s[0] === 'o') c.arc(p[0], p[1], p[2] + 4, 0, 7);
    else {
      c.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) {
        if (smooth && i + 2 < p.length) c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
        else c.lineTo(p[i], p[i + 1]);
      }
    }
    c.stroke();
    if (dot) for (let i = 0; i < p.length; i += 2) star(c, p[i], p[i + 1], dot * (0.55 + noise2(p[i] * 3 + i, p[i + 1] * 5) * 0.8));
  }
};
/** 細い四光の星 */
function star(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? r * 0.3 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.fill();
}
/** 天面とプラッターの象嵌。原点はスピンドル、単位は mm。中央の円はプラッターの上に、外側は台の天面に見える */
const chart = () => canvasTexture(2048, 2048, (c, w) => {
  c.fillStyle = '#000'; c.fillRect(0, 0, w, w);
  const k = w / (2 * RT);
  c.setTransform(k, 0, 0, k, w / 2 + (SX - CX) * k, w / 2 - CZ * k);
  c.strokeStyle = c.fillStyle = '#fff'; c.lineCap = c.lineJoin = 'round';
  const ring = (r: number, width: number, a = 1, x = 0, y = 0) => { c.globalAlpha = a; c.lineWidth = width; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
  const ray = (deg: number, r0: number, r1: number, width: number, a: number) => { c.globalAlpha = a; c.lineWidth = width; const x = Math.cos(rad(deg)), y = Math.sin(rad(deg)); c.beginPath(); c.moveTo(x * r0, y * r0); c.lineTo(x * r1, y * r1); c.stroke(); };
  const at = (r: number, deg: number, scale: number, draw: () => void) => { c.save(); c.rotate(rad(deg)); c.translate(r, 0); c.rotate(-Math.PI / 2); c.scale(scale, scale); draw(); c.restore(); };
  // 台: 目盛りの輪、赤緯の円、中心のずれた黄道、放射線
  ring(164, 0.7); ring(172, 0.35); ring(205, 0.4, 0.5); ring(238, 0.4, 0.5); ring(196, 0.5, 0.5, 30, -16); ring(262, 0.4, 0.4, -46, 30);
  for (let d = 0; d < 360; d += 2) ray(d, 164, d % 30 ? (d % 10 ? 168 : 171) : 175, d % 10 ? 0.35 : 0.6, 1);
  for (let d = 0; d < 360; d += 15) ray(d, 176, 300, 0.35, d % 30 ? 0.24 : 0.5);
  for (const [r, width] of [[RT - 5, 1], [RT - 8, 0.4]]) { c.globalAlpha = 1; c.lineWidth = width; c.beginPath(); for (let i = 0; i < SIDES; i++) { const a = ((i + 0.5) / SIDES) * TAU; c.lineTo(CX - SX + Math.cos(a) * r, CZ + Math.sin(a) * r); } c.closePath(); c.stroke(); }
  for (const [code, r, deg] of STARS) if (r) at(r, deg, 3.4, () => { c.globalAlpha = 0.85; c.lineWidth = 0.12; sketch(c, code, false, 0.7); });
  for (let i = 0; i < 150; i++) { const r = 178 + noise2(i * 7.3, 1) * 72, a = noise2(i * 3.1, 9) * 14; c.globalAlpha = 0.35 + noise2(i * 5.7, 4) * 0.6; star(c, Math.cos(a) * r, Math.sin(a) * r, 0.5 + noise2(i * 9.1, 2) * 1.1); }
  // 月の満ち欠け
  for (let i = -3; i <= 3; i++) at(181, 90 + i * 4, 4.2, () => {
    c.globalAlpha = 0.95; c.lineWidth = 0.09; c.beginPath(); c.arc(0, 0, 0.8, 0, 7); c.stroke();
    c.beginPath(); c.arc(0, 0, 0.8, -Math.PI / 2, Math.PI / 2, i > 0); c.ellipse(0, 0, Math.abs(1 - Math.abs(i) / 1.5) * 0.8, 0.8, 0, Math.PI / 2, -Math.PI / 2, (Math.abs(i) > 1.5) === (i <= 0)); c.fill();
  });
  // プラッター: 黄道十二宮の輪と太陽。盤が載る前と、取り出したあとに見える
  for (const [r, width] of [[146, 0.9], [143, 0.35], [126, 0.35], [100, 0.7], [97, 0.35], [58, 0.35]]) ring(r, width);
  for (let d = 0; d < 360; d += 3) ray(d, 143, d % 30 ? (d % 15 ? 139 : 136) : 100, 0.4, 0.9);
  ZODIAC.forEach((g, i) => at(116, 15 + i * 30, 2, () => { c.globalAlpha = 1; c.lineWidth = 0.42; sketch(c, g, true); }));
  for (let i = 0; i < 32; i++) at(0, i * 11.25, 1, () => { c.globalAlpha = 0.9; c.lineWidth = 0.4; c.beginPath(); c.moveTo(-3.2, 40); c.lineTo(0, i % 2 ? 72 : 92); c.lineTo(3.2, 40); c.stroke(); });
  STARS.forEach(([code], i) => at(80, i * 51 + 20, 2, () => { c.globalAlpha = 0.35; c.lineWidth = 0.12; sketch(c, code, false, 0.6); }));
}, false);
/** 輪に刻む目盛り。真鍮の色に掛け算するので、地は白、溝は焦げ茶 */
const engraving = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => canvasTexture(w, h, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = c.strokeStyle = '#1d1005'; c.lineCap = 'round'; draw(c); });
const zodiacBand = () => engraving(4096, 40, (c) => {
  for (const y of [1.5, 11, 38]) c.fillRect(0, y, 4096, 1.3);
  for (let i = 0; i < 360; i++) c.fillRect((i / 360) * 4096, 2, 1.6, i % 5 ? 5 : 9);
  ZODIAC.forEach((g, i) => {
    const x = ((i + 0.5) / 12) * 4096;
    c.fillRect((i / 12) * 4096 - 1.5, 2, 3, 36);
    c.save(); c.translate(x, 24.5); c.scale(2.7, 2.5); c.lineWidth = 0.8; sketch(c, g, true); c.restore();
    for (let j = 1; j < 12; j++) if (Math.abs(j - 6) > 1) star(c, x + (j / 12 - 0.5) * 341, 24.5 + (noise2(i * 5 + j, 3) - 0.5) * 14, j % 3 ? 2 : 4.5);
  });
});
/** プラッターの縁: 等間隔の点（ストロボ目盛り）のあいだに星座が並ぶ */
const starRim = () => canvasTexture(1024, 112, (c, w, h) => {
  c.fillStyle = '#060608'; c.fillRect(0, 0, w, h);
  c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 1.6;
  for (let i = 0; i < 48; i++) for (const [y, r] of [[11, 3.2], [h - 11, 3.2]]) { c.beginPath(); c.arc(((i + 0.5) / 48) * w, y, r, 0, 7); c.fill(); }
  const n = 26, at = (i: number) => [((i + 0.5 + (noise2(i * 3.7, 2) - 0.5) * 0.7) / n) * w, 30 + noise2(i * 7.9, 6) * 52];
  for (let i = 0; i < n; i++) {
    const [x, y] = at(i);
    if (i % 6 !== 5 && i < n - 1) { const [x1, y1] = at(i + 1); c.globalAlpha = 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x1, y1); c.stroke(); c.globalAlpha = 1; }
    star(c, x, y, i % 3 ? 5.5 : 10);
  }
});
/** 惑星の縞と斑。色は部品ごとに掛ける */
const marble = (swirl: number) => canvasTexture(256, 128, (c, w, h) => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x += 4) {
    const u = Math.abs(x / w - 0.5) * 9, bands = noise2(u * 0.3 * swirl + 4, y * 0.16 + noise2(u, y * 0.05) * 3 * swirl) * 0.7 + noise2(3, y * 0.5) * 0.3;
    c.fillStyle = `hsl(32 ${Math.round(22 * (1 - bands))}% ${Math.round(100 * (0.56 + 0.44 * bands))}%)`; c.fillRect(x, y, 4, 1);
  }
});

// ---- 形 ----
/** 面ごとの法線に、中央からの膨らみを少し足す。面の中で映り込みが流れ、折り紙に見えない */
function pillow(geo: BufferGeometry, k: number) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  const { position: p, normal: n } = g.attributes, v = [0, 1, 2].map(() => new Vector3()), mid = new Vector3(), q = new Vector3();
  for (let i = 0; i < p.count; i += 3) {
    v.forEach((t, j) => t.fromBufferAttribute(p, i + j));
    mid.copy(v[0]).add(v[1]).add(v[2]).divideScalar(3);
    v.forEach((t, j) => { q.fromBufferAttribute(n, i + j).addScaledVector(t.sub(mid), k).normalize(); n.setXYZ(i + j, q.x, q.y, q.z); });
  }
  return g;
}
/** 宝石のように面を割った台の肩。天面だけは、映り込みを重ねるため別の板にする */
function crown() {
  const at = (r: number, y: number, deg: number) => [CX + r * Math.cos(rad(deg)), y, CZ + r * Math.sin(rad(deg))], v = [], h = 180 / SIDES;
  for (let a = h; a < 360; a += h * 2) {
    const T = at(RT, TABLE, a), T2 = at(RT, TABLE, a + h * 2), M0 = at(218.5, 44.5, a - h), M = at(218.5, 44.5, a + h), G = at(RG, 34, a), H = at(RG, 34, a + h), G2 = at(RG, 34, a + h * 2);
    v.push(...T, ...T2, ...M, ...T, ...M, ...G, ...M0, ...T, ...G, ...G, ...M, ...H, ...M, ...G2, ...H);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2));
  return pillow(g, 0.006);
}
/** 太さの変わる管。width は 0..1 の位置から半径を返す */
function taper(curve: Curve<Vector3>, seg: number, width: (t: number) => number, around = 16) {
  const g = new TubeGeometry(curve, seg, 1, around), { position: p, normal: n } = g.attributes;
  for (let i = 0; i < p.count; i++) { const k = width(Math.floor(i / (around + 1)) / seg) - 1; p.setXYZ(i, p.getX(i) + n.getX(i) * k, p.getY(i) + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k); }
  return g;
}
/** 三日月。原点は内側の円の中心、開いた側が +Y */
function crescent(r: number, drop: number, depth: number) {
  const s = new Shape();
  const x = r * 0.8, y = r * 0.6, R = Math.hypot(x, y + drop), a = Math.atan2(y + drop, x); // 2 つの円が角の先で交わる
  s.absarc(0, 0, r, Math.PI - Math.atan2(y, x), TAU + Math.atan2(y, x), false);
  s.absarc(0, -drop, R, TAU + a, Math.PI - a, true);
  return new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.4, bevelSegments: 2, curveSegments: 32 }).translate(0, 0, -depth / 2);
}

// ---- 光 ----
// sin を使う定番の式は、計算の順序で値が変わり、升目の境に段差が出る
const HASH = 'float hash(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }';
const light = (uniforms: Record<string, IUniform>, vertexShader: string, fragmentShader: string) => new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide });
/** 針のあとに残る光。帯は極座標で張り、金の粒は盤に貼り付いて一緒に流れる */
const trailMaterial = () => light({ uR: { value: 140 }, uA: { value: 1 }, uSpin: { value: 0 }, uTime: { value: 0 }, uOn: { value: 0 } }, `
uniform float uR, uA; varying vec3 vT;
void main() {
  float s = uv.x * 3.3 - .05, v = (uv.y * 2. - 1.) * (4. + 3.2 * uv.x), r = uR + v, a = uA + s;
  vT = vec3(s, v, r);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(r * cos(a), 0., r * sin(a), 1.);
}`, `${HASH}
uniform float uA, uSpin, uTime, uOn; varying vec3 vT;
void main() {
  float s = max(vT.x, 0.), v = vT.y, end = 1. - smoothstep(1.8, 3.2, s), side = 1. - smoothstep(.75, 1., abs(v) / (4. + s));
  float core = exp(-v * v / (.35 + 1.6 * s)) * exp(-s * 1.15), soft = exp(-v * v / (5. + 7. * s)) * exp(-s * .8);
  vec2 q = vec2(fract((uA + vT.x - uSpin) / 6.28318531) * 760., vT.z / 1.15), id = floor(q);
  float h = hash(id), d = length(fract(q) - .5 - (vec2(hash(id + 7.), hash(id + 13.)) - .5) * .6);
  float grain = step(.72, h) * smoothstep(.36, .05, d) * (.5 + .5 * sin(uTime * (3. + 5. * h) + h * 40.));
  float spark = exp(-(vT.x * vT.x * vT.z * vT.z + v * v) / 5.);
  vec3 col = vec3(1., .56, .17) * soft * .24 + vec3(1., .66, .26) * core * .72 + vec3(1., .78, .42) * grain * side * exp(-s * .7) * .95;
  col = col * end * step(0., vT.x) + vec3(1., .82, .5) * spark;
  gl_FragColor = vec4(col * side * uOn * (1. - smoothstep(149., 150., vT.z)), 1.);
  #include <colorspace_fragment>
}`);
/** 輪の面に沿って漂う金の粒。position は (半径, 角度, 高さのずれ)、belt は (傾き, 低い方位, 種) */
const dustMaterial = () => light({ uTime: { value: 0 }, uOn: { value: 0 } }, `
attribute vec3 belt; uniform float uTime; varying vec3 vD;
void main() {
  float a = position.y + uTime * (.05 + .09 * belt.z), z = belt.z * 40.;
  vec3 p = vec3(cos(a) * position.x, position.z + 3. * sin(uTime * .6 + z) - belt.x * position.x * cos(a - belt.y), sin(a) * position.x);
  vec4 m = modelViewMatrix * vec4(p, 1.);
  m.xy += (uv - .5) * (2.6 + 5.5 * belt.z * belt.z) * length(modelViewMatrix[0].xyz);
  vD = vec3(uv, .45 + .55 * sin(uTime * (.8 + belt.z * 2.) + z));
  gl_Position = projectionMatrix * m;
}`, `
uniform float uOn; varying vec3 vD;
void main() {
  float d = length(vD.xy - .5) * 2.;
  gl_FragColor = vec4(vec3(1., .74, .36) * (exp(-d * d * 22.) * 1.6 + exp(-d * 5.) * .3) * (1. - smoothstep(.8, 1., d)) * vD.z * uOn, 1.);
  #include <colorspace_fragment>
}`);
/** 月。止まっている間は細い三日月、再生すると満ちて灯る */
const moonMaterial = () => new ShaderMaterial({ uniforms: { uK: { value: 0 }, uDim: { value: 0.7 } }, vertexShader: 'varying vec2 vM; void main() { vM = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `${HASH}
uniform float uK, uDim; varying vec2 vM;
float field(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float s = 0., k = .54; for (int i = 0; i < 5; i++) { s += k * field(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; k *= .47; } return s; }
void main() {
  float r = min(length(vM), 1.), a = mix(1.85, .12, uK);
  vec3 n = vec3(vM.x, sqrt(1. - r * r), vM.y);
  float lit = smoothstep(-.04, .30, dot(n, normalize(vec3(sin(a), cos(a), -.25 * sin(a)))));
  float sea = smoothstep(.40, .64, fbm(vM * 1.5 + 6.2)), pit = fbm(vM * 7. + 1.) * .34;
  vec3 col = mix(vec3(1., .80, .47), vec3(.34, .21, .085), sea * .74 + pit) * (.45 + .55 * n.y);
  gl_FragColor = vec4(mix(vec3(.008, .0075, .010), col * mix(uDim, 1., uK), lit), 1.);
  #include <colorspace_fragment>
}` });
/** 月のまわりへ滲む光 */
const haloMaterial = () => light({ uOn: { value: 0 } }, 'varying vec2 vM; void main() { vM = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', `
uniform float uOn; varying vec2 vM;
void main() { float d = length(vM); gl_FragColor = vec4(vec3(1., .66, .30) * exp(-d * 4.2) * smoothstep(.24, .31, d) * (1. - smoothstep(.7, 1., d)) * uOn, 1.); }`);

function build(kit: Kit): Model<Palette> {
  const { body, platter, yaw, arm, lever, add } = kit;
  const mat = {
    stone: new MeshPhysicalMaterial({ color: '#050506', roughness: 0.07 }),
    facet: new MeshPhysicalMaterial({ color: '#050506', roughness: 0.2 }),
    brass: std({ metalness: 1, roughness: 0.2 }),
    band: std({ metalness: 1, roughness: 0.26, map: zodiacBand() }),
    tick: std({ metalness: 1, roughness: 0.24, map: engraving(256, 32, (c) => { for (let i = 0; i < 10; i++) c.fillRect(i * 25.6, 4, 2.4, i % 5 ? 10 : 24); }) }),
    rim: std({ metalness: 0.55, roughness: 0.28, map: starRim() }),
    inlay: std({ metalness: 1, roughness: 0.3, alphaMap: chart(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    black: new MeshPhysicalMaterial({ color: '#08080a', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06 }),
    planet: new MeshPhysicalMaterial({ roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.04, map: marble(1) }),
    saturn: std({ metalness: 0.1, roughness: 0.34, map: marble(0.12) }),
    jewel: new MeshPhysicalMaterial({ color: '#0b2a78', emissive: '#1a4cff', emissiveIntensity: 0.12, roughness: 0.05, clearcoat: 1 }),
    sun: std({ color: '#d49a44', metalness: 1, roughness: 0.25, emissive: '#ffae42', emissiveIntensity: 0 }),
  };
  mat.rim.emissiveMap = mat.rim.map;
  for (const [m, n] of [[mat.tick, 72], [mat.rim, 4]] as [MeshStandardMaterial, number][]) { m.map!.wrapS = RepeatWrapping; m.map!.repeat.set(n, 1); }
  const trail = trailMaterial(), dust = dustMaterial(), moon = moonMaterial(), halo = haloMaterial();

  // 台。天面は、下に沈めた鏡像を透かして見せるため最初に描く
  const facet = new CircleGeometry(RT, SIDES, Math.PI / SIDES).rotateX(-Math.PI / 2);
  const table = add(body, facet, mat.stone, CX, TABLE, CZ, false);
  table.renderOrder = -5;
  add(body, crown(), mat.facet);
  add(body, pillow(turned([[190, 0], [192, 6], [207, 8], [RG, 20], [RG, 32]], SIDES * 2), 0.004), mat.facet, CX, 0, CZ);
  add(body, lathe([-70, -40, -10, 20, 50, 80].map((d) => [RG - 0.6 + 2 * Math.cos(rad(d)), 32.6 + 2 * Math.sin(rad(d))]), SIDES * 2), mat.brass, CX, 0, CZ);
  add(body, facet, mat.inlay, CX, TABLE + 0.25, CZ, false);

  // プラッター
  add(body, cyl(150, 150, 12, 96), mat.black, SX, TABLE + 6, 0);
  add(body, cyl(6, 6, 25, 24), mat.brass, SX, 73.5, 0); // 隠れた軸。盤座の芯を下から受ける
  add(platter, turned([[155, 60], [157, 60.4], [157, 61.8], [156.4, 62.4]], 192), mat.brass);
  add(platter, lathe([[156.4, 62.4], [152.4, 87.9]], 192), mat.rim);
  add(platter, turned([[152.4, 87.9], [153, 88.5], [152.4, 90.5], [151.2, 91.1], [150.2, 90.5]], 192), mat.brass);
  add(platter, cyl(150.2, 150.2, 3, 128), mat.black, 0, SEAT - 1.5, 0, false);
  const top = new CircleGeometry(149.5, 96).rotateX(-Math.PI / 2), uv = top.attributes.uv, tp = top.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (tp.getX(i) + SX - CX) / (2 * RT) + 0.5, 0.5 - (tp.getZ(i) - CZ) / (2 * RT));
  add(platter, top, mat.inlay, 0, SEAT, 0, false);
  // 中心の太陽。盤の穴を抜ける大きさに閉じていて、再生すると光芒が開く
  add(platter, cyl(3.3, 3.3, 10, 24), mat.sun, 0, SPINDLE.y - 3, 0, false);
  add(platter, new SphereGeometry(3.3, 24, 16), mat.sun, 0, SPINDLE.y + 4.6, 0, false);
  const rays = new Shape();
  for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU, r = i % 2 ? 4.2 : i % 4 ? 6 : 8.2; rays.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  const flare = new Group();
  flare.position.y = SPINDLE.y + 2;
  platter.add(flare);
  add(flare, new ExtrudeGeometry(rays, { depth: 0.6, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 1 }).rotateX(-Math.PI / 2), mat.sun, 0, 0, 0, false);

  // 輪と惑星
  const bead = new SphereGeometry(1, 28, 16), up = new Vector3(0, 1, 0), m4 = new Matrix4();
  const orbits = RINGS.map(({ r, tilt, low, planets }, i) => {
    const plane = new Group(), hoop = new Group(), course = new Group(), t = Math.tan(rad(tilt));
    plane.position.copy(CORE);
    plane.quaternion.setFromUnitVectors(up, new Vector3(t * Math.cos(rad(low)), 1, t * Math.sin(rad(low))).normalize());
    plane.add(hoop, course);
    body.add(plane);
    if (i === 0) {
      add(hoop, lathe([[4.4, 0.9], [2.2, 1.35], [0, 1.5], [-2.2, 1.35], [-4.4, 0.9]].map(([a, b]) => [r + a, b]), 192), mat.band); // 甲を盛ると、向きごとに艶が変わる
      add(hoop, turned([[r - 4.4, -1], [r + 4.4, -1], [r + 5, -0.4], [r + 5, 0.6], [r + 4.4, 1.1]], 192), mat.brass);
      add(hoop, turned([[r - 4.4, 1.1], [r - 5, 0.6], [r - 5, -0.4], [r - 4.4, -1]], 192), mat.brass);
    } else if (i === 1) {
      add(hoop, new TorusGeometry(r, 1.35, 10, 192).rotateX(Math.PI / 2), mat.brass);
      for (let k = 0; k < 12; k++) add(hoop, bead, mat.brass, Math.cos(k * rad(30)) * r, 0, Math.sin(k * rad(30)) * r).scale.setScalar(k % 3 ? 2 : 2.8);
    } else {
      add(hoop, lathe([[r + 0.7, -3.6], [r + 0.7, 3.6]], 192), mat.tick);
      add(hoop, lathe([[r - 0.7, 3.6], [r - 0.7, -3.6]], 192), mat.tick);
      add(hoop, turned([[r + 0.7, 3.4], [r + 1.1, 3.6], [r + 1.1, 4.2], [r - 1.1, 4.2], [r - 1.1, 3.6], [r - 0.7, 3.4]], 192), mat.brass);
    }
    const mesh = new InstancedMesh(bead, mat.planet, planets.length);
    planets.forEach(([a, size, color], k) => {
      mesh.setMatrixAt(k, m4.makeRotationZ(0.5).scale(new Vector3(size, size, size)).setPosition(Math.cos(a) * r, 0, Math.sin(a) * r));
      mesh.setColorAt(k, new Color(color));
      const collar = add(course, new TorusGeometry(size * 1.01, 0.45, 6, 32), mat.brass, Math.cos(a) * r, 0, Math.sin(a) * r, false);
      collar.rotation.set(Math.PI / 2, 0.5, 0);
    });
    course.add(mesh);
    return { hoop, course };
  });

  // アーム: 目盛りのついた台座と、羅針儀のような二重の輪
  add(body, turned([[24, TABLE], [24, TABLE + 2], [22.8, TABLE + 3], [15, TABLE + 3]], 96), mat.brass, px, 0, pz);
  add(body, lathe([[22.4, TABLE + 3], [16.4, TABLE + 5.2]], 96), mat.tick, px, 0, pz, false);
  add(body, lathe([[16.6, TABLE + 5], [15.6, TABLE + 6.4], [8.4, TABLE + 7.6], [6.4, TABLE + 11], [5, TABLE + 20], [5.4, TABLE + 34], [7.4, TABLE + 38]], 64), mat.black, px, 0, pz);
  for (const [r, y] of [[7.2, TABLE + 11], [6.6, TABLE + 24], [8.6, TABLE + 38.5]]) add(body, new TorusGeometry(r - 1.2, 1.5, 12, 48).rotateX(Math.PI / 2), mat.brass, px, y, pz);
  add(yaw, cyl(8, 6, 7.5, 48), mat.brass, 0, -24.25, 0); // 柱の輪に、下の端がはまる
  add(yaw, new TorusGeometry(19, 1.7, 16, 96), mat.brass);
  for (const s of [-1, 1]) add(yaw, new SphereGeometry(2.8, 20, 14), mat.brass, s * 19, 0, 0);
  add(yaw, new SphereGeometry(2.3, 20, 14), mat.brass, 0, 21.4, 0);
  add(arm, new TorusGeometry(14, 1.2, 14, 80).rotateX(Math.PI / 2), mat.brass);
  add(arm, cyl(1.2, 1.2, 38, 16).rotateZ(Math.PI / 2), mat.brass);
  add(arm, new SphereGeometry(8.2, 32, 20), mat.black);
  add(arm, new TorusGeometry(8.2, 0.7, 10, 64), mat.brass);
  const S = sPipe();
  alongZ(add(arm, cyl(3.4, 4, 9, 32), mat.brass, 0, 0, 11));
  add(arm, taper(S, 100, (t) => 3.3 - 1.1 * t), mat.brass);
  for (const [t, w, r] of [[0.02, 5, 5], [0.06, 1.6, 4.4], [0.3, 1.2, 4], [0.335, 5, 3.9], [0.37, 1.2, 4], [0.97, 6, 3.6]]) {
    const ring = add(arm, cyl(r, r, w, 32), w > 3 ? mat.black : mat.brass);
    ring.position.copy(S.getPointAt(t));
    ring.quaternion.setFromUnitVectors(up, S.getTangentAt(t));
  }
  // 錘は土星
  alongZ(add(arm, cyl(2.2, 2.2, 66, 24), mat.brass, 0, 0, -36));
  add(arm, new SphereGeometry(2.8, 20, 14), mat.brass, 0, 0, -69);
  const saturn = new Group();
  saturn.position.z = -45;
  saturn.rotation.set(-0.3, 0, -0.42);
  arm.add(saturn);
  add(saturn, new SphereGeometry(14, 40, 24), mat.saturn);
  for (const [a, b] of [[18, 21.6], [22.6, 27.2], [28, 29.2]]) add(saturn, turned([[a, -0.35], [b, -0.35], [b, 0.35], [a, 0.35], [a, -0.35]], 96), mat.brass);
  // ヘッド: 黒漆の薄い葉に真鍮の縁、青い石
  const head = new Group();
  head.position.copy(ARM_END);
  head.rotation.y = -HEAD;
  arm.add(head);
  const leaf = (w: number) => { const s = new Shape(); s.moveTo(0, 2 - w); s.bezierCurveTo(4 + w, 8, 8.4 + w, 18, 8 + w, 32); s.bezierCurveTo(7.6 + w, 44, 3 + w, 50, 0, 54 + w); s.bezierCurveTo(-3 - w, 50, -7.6 - w, 44, -8 - w, 32); s.bezierCurveTo(-8.4 - w, 18, -4 - w, 8, 0, 2 - w); return s; };
  const slab = (w: number, depth: number, material: Material, y: number) => add(head, new ExtrudeGeometry(leaf(w), { depth, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2, curveSegments: 20 }).rotateX(Math.PI / 2), material, 0, y, 0);
  slab(0.5, 0.8, mat.brass, 0); slab(-0.7, 1.4, mat.black, 1.6);
  alongZ(add(head, cyl(2.4, 2.4, 14, 24), mat.brass, 0, 0, 5)); // 管と葉をつなぐ継ぎ手
  add(head, new SphereGeometry(4.3, 32, 12, 0, TAU, 0, Math.PI / 2), mat.jewel, 0, 1.8, 31).scale.y = 0.8;
  add(head, new TorusGeometry(4.5, 0.7, 10, 48).rotateX(Math.PI / 2), mat.brass, 0, 2.2, 31);
  for (const z of [17, 42.5]) add(head, new SphereGeometry(1.1, 16, 10), mat.brass, 0, 2.2, z);
  add(head, box(10, 11, 20, 1.6), mat.black, 0, -6.5, 33);
  add(head, box(10.8, 1.4, 20.8, 0.6), mat.brass, 0, -5, 33);
  add(head, box(6, 5, 12, 1), mat.brass, 0, -13, 40.5);
  add(head, new CylinderGeometry(0.9, 0.12, 7, 12), mat.brass, 0, -TIP_DROP + 3.5, 44);
  add(head, taper(new QuadraticBezierCurve3(new Vector3(6, 0.4, 38), new Vector3(17, -1, 38), new Vector3(20, 7, 42)), 24, (t) => 1.2 - 0.5 * t, 10), mat.brass);
  add(head, new SphereGeometry(1.9, 20, 14), mat.brass, 20, 8, 42);

  // アームレスト: 輪の外から鶴首で支える三日月。口は盤の側へ開き、腕が真横に出入りする
  const pipeAt = S.getSpacedPoints(200).reduce((a, b) => (Math.abs(b.z - 100) < Math.abs(a.z - 100) ? b : a));
  const rx = px + pipeAt.x * Math.cos(REST) - 100 * Math.sin(REST), rz = pz + 100 * Math.cos(REST);
  const neck = new CatmullRomCurve3([[39, TABLE], [39.5, 78], [38, 101], [29, 114], [18, 119.5], [7, 121.4]].map(([x, y]) => new Vector3(rx + x, y, rz)));
  add(body, taper(neck, 60, (t) => 2.4 - 1.1 * t), mat.brass);
  add(body, lathe([[8, TABLE], [7.4, TABLE + 2.4], [3.4, TABLE + 4.4], [2.5, TABLE + 9]], 40), mat.brass, rx + 39, 0, rz);
  add(body, crescent(4.8, 2.5, 1.6), mat.brass, rx, 121.7, rz).rotation.z = 1.5;
  // 上げ下げのレバー
  add(body, lathe([[8, TABLE], [7.4, TABLE + 2.4], [3.6, TABLE + 4.4], [2.6, TABLE + 12], [2.6, TABLE + 26]], 40), mat.brass, LEVER.x, 0, LEVER.z);
  lever.position.copy(LEVER);
  add(lever, new SphereGeometry(4, 24, 16), mat.black);
  add(lever, new CylinderGeometry(0.8, 1.4, 26, 12).rotateX(Math.PI / 2), mat.brass, 0, 0, 14);
  add(lever, new SphereGeometry(2.8, 20, 14), mat.brass, 0, 0, 28);

  // 再生ボタンの月
  add(body, turned([[22, TABLE], [21.4, TABLE + 2.6], [19.6, TABLE + 3.8], [17.4, TABLE + 3], [17.4, TABLE]], 96), mat.brass, MOON.x, 0, MOON.z);
  for (let i = 0; i < 24; i++) add(body, new SphereGeometry(0.75, 10, 6), mat.black, MOON.x + Math.cos(i * rad(15)) * 19.8, TABLE + 3.4, MOON.z + Math.sin(i * rad(15)) * 19.8, false);
  const button = add(body, new SphereGeometry(1, 48, 16, 0, TAU, 0, Math.PI / 2), moon, MOON.x, TABLE + 0.6, MOON.z, false);
  button.scale.set(17.2, 5, 17.2);
  add(body, new PlaneGeometry(130, 130).rotateX(-Math.PI / 2), halo, MOON.x, TABLE + 7, MOON.z, false).renderOrder = 3;

  // 金の粒と、針のあとの光
  const N = 170, spots: Record<'position' | 'belt' | 'uv', number[]> = { position: [], belt: [], uv: [] }, index: number[] = [];
  for (let i = 0; i < N; i++) {
    const n = (k: number) => noise2(i * 12.7 + k * 31, k * 5.3 + 2), { tilt, low } = RINGS[i % 2];
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { spots.position.push(166 + n(1) * 62, n(2) * 40, (n(3) - 0.5) * 34); spots.belt.push(Math.tan(rad(tilt)), rad(low), n(4)); spots.uv.push(u, v); }
    index.push(...[0, 1, 2, 0, 2, 3].map((k) => i * 4 + k));
  }
  const motes = new BufferGeometry().setIndex(index);
  for (const [k, v] of Object.entries(spots)) motes.setAttribute(k, new Float32BufferAttribute(v, k === 'uv' ? 2 : 3));
  const glows = [add(body, motes, dust, CORE.x, CORE.y, 0, false), add(body, new PlaneGeometry(1, 1, 128, 1), trail, SX, SPINDLE.y + 0.6, 0, false)];
  for (const g of glows) { g.frustumCulled = false; g.renderOrder = 4; }
  body.traverse((o: Part) => { if (o.isMesh && o.material!.isShaderMaterial) o.receiveShadow = false; }); // VSM は、影を受ける部品も落とす側として描く

  // 同じ材質の部品は 1 つにまとめ、描画の回数を減らす
  for (const g of [body, platter, yaw, arm, saturn, head, lever, flare, ...orbits.flatMap((o) => [o.hoop, o.course])]) {
    const sets = new Map<Material, BufferGeometry[]>();
    for (const m of [...g.children] as Part[]) if (m.isMesh && !m.isInstancedMesh && !m.material!.isShaderMaterial && m !== table && m.material !== mat.inlay) {
      m.updateMatrix();
      const geo = (m.geometry!.index ? m.geometry!.toNonIndexed() : m.geometry!.clone()).applyMatrix4(m.matrix);
      sets.set(m.material!, [...(sets.get(m.material!) ?? []), geo]);
      g.remove(m);
    }
    for (const [m, geos] of sets) add(g, mergeGeometries(geos), m);
  }

  // 天面への映り込み: 部品を上下に裏返して天面の下に置き、天面の画素にだけ（奥にあるときだけ）光を足す
  const twins = new Map<Material, MeshStandardMaterial>([mat.brass, mat.band, mat.tick, mat.rim, mat.planet, mat.saturn, mat.sun].map((m) => [m, m.clone()]));
  const under = new Group(), pairs: [from: Object3D, to: Object3D][] = [];
  under.scale.y = -1;
  under.position.y = 2 * TABLE;
  body.add(under);
  for (const g of [platter, yaw, ...orbits.map((o) => o.hoop.parent!)]) {
    const t = g.clone();
    under.add(t);
    const a: Part[] = [], b: Object3D[] = [];
    g.traverse((o) => a.push(o)); t.traverse((o) => b.push(o));
    a.forEach((o, i) => {
      if (!o.isMesh) { pairs.push([o, b[i]]); return; }
      const m = twins.get(o.material!);
      if (!m) { b[i].removeFromParent(); return; }
      Object.assign(b[i], { material: m, castShadow: false, receiveShadow: false, renderOrder: -4 });
    });
  }
  const follow = () => { for (const [a, b] of pairs) { b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); } };

  let on = 0, down = 0;
  /** 光の尾と太陽の光芒は、針が下りている間だけ。光芒が開いたままだと、替える盤の穴を抜けない */
  const shine = () => { trail.uniforms.uOn.value = on * down; flare.scale.setScalar(0.34 + 0.66 * on * down); };
  return {
    toggle: [button],
    lamp: { color: '#ffb765', intensity: 1.5, distance: 2.6, position: new Vector3(SX, 126, 0) },
    foot: { w: 442, d: 442, round: true, x: CX, z: CZ },
    setTheme(p) {
      for (const k of ['brass', 'band'] as const) mat[k].color.set(p.brass);
      mat.tick.color.set(p.pale);
      for (const m of [mat.stone, mat.facet, mat.black]) m.specularIntensity = p.sheen;
      for (const m of [mat.stone, mat.facet]) m.specularColor.set(p.glint);
      mat.black.clearcoat = p.sheen;
      mat.saturn.color.set(p.saturn);
      mat.inlay.color.set(p.inlay); mat.inlay.emissive.set(p.inlay); mat.inlay.emissiveIntensity = p.inlayGlow;
      mat.rim.color.set(p.inlay); mat.rim.emissive.set(p.inlay); mat.rim.emissiveIntensity = p.rimGlow;
      for (const [a, b] of twins) Object.assign(b.copy(a as MeshStandardMaterial), { blending: AdditiveBlending, depthFunc: GreaterDepth, depthWrite: false, opacity: p.mirror });
    },
    power(k, p) {
      on = k;
      mat.sun.emissiveIntensity = 0.55 * k;
      moon.uniforms.uK.value = k;
      halo.uniforms.uOn.value = 0.8 * k * p.halo;
      dust.uniforms.uOn.value = (0.3 + 0.7 * k) * p.halo;
      shine();
    },
    spin(angle) { trail.uniforms.uSpin.value = angle; follow(); },
    tick(t) {
      orbits.forEach(({ hoop, course }, i) => { hoop.rotation.y = t * RINGS[i].speed; course.rotation.y = t * RINGS[i].orbit; });
      dust.uniforms.uTime.value = trail.uniforms.uTime.value = t;
      follow();
    },
    needle({ x, z, r, lift }) {
      const u = trail.uniforms;
      u.uR.value = r;
      u.uA.value = Math.atan2(z, x - SX);
      down = (1 - lift) ** 2;
      shine();
      follow();
    },
  };
}
export default { label: 'アストラル', note: '黒曜石と真鍮の天体儀', palette, build } satisfies DeckKind<Palette>;
