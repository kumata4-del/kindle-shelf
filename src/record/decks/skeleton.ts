// クリスタル・スケルトン。厚いガラスの箱の中で、盤と連動する歯車列・はずみ車・調速機・テンプが動く
import {
  AdditiveBlending, BoxGeometry, CatmullRomCurve3, Color, CustomBlending, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, MeshBasicMaterial, OneFactor, OneMinusSrcAlphaFactor, Path,
  PlaneGeometry, RepeatWrapping, ShaderMaterial, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3,
  type BufferGeometry, type Curve, type IUniform, type Material, type MeshStandardMaterialParameters, type Object3D,
} from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { alongZ, box, canvasTexture, cyl, D, FOOT, lathe, PIVOT, roundedRect, SEAT, SPINDLE, sPipe, std, TOP, W, type DeckKind, type Kit, type Model } from './kit.ts';

const palette = {
  dark: {
    brass: '#e6bd74', rose: '#e0967a', steel: '#d5d9e0', gold: '#f0d08e', blue: '#3558e6', ruby: '#d0123a', plate: '#5a5560', bridge: '#bdbac6', slot: '#0b0d18',
    edge: '#ffdcae', body: 0.012, line: 0.34, rim: 0.12, gain: 1, face: 0.25, sheen: 0.022, fibreA: '#ffa23c', fibreB: '#62dfce', tube: 0.22, pool: 0.36, glow: '#ff9a3c',
    metalness: 0.72, key: '#ffe2bd', keyI: 135, env: 0.95, shadow: 0.5, ao: 0.6, lamp: 1,
  },
  light: {
    brass: '#d9a441', rose: '#cf8159', steel: '#b4bac2', gold: '#e3b85c', blue: '#1d3fc4', ruby: '#c4123a', plate: '#727a86', bridge: '#a6adb7', slot: '#16181f',
    edge: '#34525c', body: 0.02, line: 0.6, rim: 0.3, gain: 0.6, face: 0.06, sheen: 0.022, fibreA: '#ff8a1e', fibreB: '#17b9a6', tube: 0.4, pool: 0.12, glow: '#ffc27a',
    metalness: 0.86, key: '#fff6e8', keyI: 135, env: 0.6, shadow: 0.24, ao: 0.3, lamp: 0.25,
  },
};
type Palette = typeof palette.dark;
type Spot = { x: number; z: number };
type Wheel = Spot & { n: number; rate: number; phi: number };
type Toothed = Pick<Wheel, 'n' | 'phi'>;
type Cutout = { hub: number; out: number; spokes: number; arm: number; twist?: number; x?: number; y?: number };
type GearStyle = { rim?: number; hub?: number; spokes?: number; arm?: number; twist?: number; h?: number };
type LinkStyle = { ra?: number; rb?: number; waist?: number; bow?: number; h?: number };
type Uniforms = Record<string, IUniform>;
type Triple = [number, number, number];
type Strand = [hue: number, curve: Curve<Vector3>];

const TAU = Math.PI * 2, BED = 22; // 地板の上面の高さ
const LOW = 31, MID = 40, HIGH = 45.6; // 歯車の 2 つの層と、はずみ車の、厚みの中心
const UPPER = 52.4; // はずみ車とテンプの受けの上面。ガラスの空洞の天井は 55

/* ---------- 歯車。角度は真上から見て反時計回り、0 が右。モジュールは 2 なので、ピッチ円の半径 (mm) が歯数と同じ ---------- */
/** from の deg 度の向きに、n 枚歯を噛み合わせる。rate は盤 1 回転あたりの回転、phi は最初の歯の向き */
function mesh(from: Wheel, n: number, deg: number): Wheel {
  const a = (deg * Math.PI) / 180, d = from.n + n;
  const u = ((a - from.phi) * from.n) / TAU; // 噛み合う点で、相手の歯の山から何枚ぶんずれているか
  return { n, x: from.x + d * Math.cos(a), z: from.z - d * Math.sin(a), rate: (-from.rate * from.n) / n, phi: a + Math.PI - ((0.5 - u) * TAU) / n };
}
/** 歯形。side が -1 なら内歯 */
function teeth({ n, phi }: Toothed, side = 1) {
  const tooth = [[-0.33, -2.5], [-0.235, 0], [-0.12, 2], [0.12, 2], [0.235, 0], [0.33, -2.5]];
  return Array.from({ length: n }, (_, i) => tooth.map(([u, h]) => {
    const a = phi + ((i + u) / n) * TAU, r = n + side * h;
    return new Vector2(r * Math.cos(a), r * Math.sin(a));
  })).flat();
}
/** 輪郭を厚み h の板にし、角を面取りして寝かせる */
const slab = (shape: Shape, h: number, bevel = 0.7) => new ExtrudeGeometry(shape, { depth: h - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 14 })
  .rotateX(-Math.PI / 2).translate(0, bevel - h / 2, 0);
/** 板の (x, y) を中心に、半径 hub から out までの肉を抜く。spokes 本の腕を残す。twist は腕の反り */
function pierce(shape: Shape, { hub, out, spokes, arm, twist = 0, x = 0, y = 0 }: Cutout) {
  const at = (r: number, a: number) => new Vector2(x + r * Math.cos(a), y + r * Math.sin(a)), steps = twist ? 7 : 1;
  for (let i = 0; i < spokes; i++) {
    const pts = [], side = (k: number, t: number): [r: number, a: number] => { const r = hub + (out - hub) * t; return [r, ((i + (k < 0 as unknown as number)) / spokes) * TAU + (k * arm) / 2 / r + twist * t * t]; };
    for (let j = 0; j <= steps; j++) pts.push(at(...side(1, j / steps)));
    for (const [r, t, dir] of [[out, 1, 1], [hub, 0, -1]]) {
      const [, a] = side(dir, t), [, b] = side(-dir, t);
      for (let j = 1; j < 9; j++) pts.push(at(r, a + ((b - a) * j) / 9));
      if (dir > 0) for (let j = steps; j >= 0; j--) pts.push(at(...side(-1, j / steps)));
    }
    shape.holes.push(new Path(pts));
  }
}
/** 歯車の板 */
function gear(w: Toothed, { rim = 7, hub = 8, spokes = 5, arm = 4, twist = 0, h = 5 }: GearStyle = {}) {
  const shape = new Shape(teeth(w));
  pierce(shape, { hub, out: w.n - rim, spokes, arm, twist });
  return slab(shape, h);
}
/** 軸受けどうしをつなぐ、くびれた腕。bow は反り */
function link(a: Spot, b: Spot, { ra = 9, rb = 9, waist = 1.5, bow = 0, h = 3.4 }: LinkStyle = {}) {
  const ax = a.x, ay = -a.z, bx = b.x, by = -b.z, t = Math.atan2(by - ay, bx - ax), nx = -Math.sin(t), ny = Math.cos(t), s = new Shape();
  const mid = (k: number): [x: number, y: number] => [(ax + bx) / 2 + nx * (bow + k * waist), (ay + by) / 2 + ny * (bow + k * waist)];
  s.absarc(ax, ay, ra, t + Math.PI / 2, t + Math.PI * 1.5);
  s.quadraticCurveTo(...mid(-1), bx - nx * rb, by - ny * rb);
  s.absarc(bx, by, rb, t - Math.PI / 2, t + Math.PI / 2);
  s.quadraticCurveTo(...mid(1), ax + nx * ra, ay + ny * ra);
  return slab(s, h, 0.9);
}
const join = (list: BufferGeometry[]) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)));

/* ---------- 材質 ---------- */
/** 旋盤で挽いた金属: 平らな面の法線を同心円状に揺らし、艶を扇形に広げる */
function turned(o?: MeshStandardMaterialParameters) {
  const m = std({ roughness: 0.27, ...o });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOut; varying vec2 vRing;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOut = normalMatrix * vec3(position.x, 0., position.z); vRing = vec2(length(position.xz), normal.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOut; varying vec2 vRing;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (vRing.y > .9) normal = normalize(normal + normalize(vOut) * (.07 + .06 * sin(vRing.x * 2.1) + .04 * sin(vRing.x * 3.7)));');
  };
  return m;
}
/** ガラス: 面はほぼ透明で、面取りと、視線に沿う縁だけが光を集める。axis は厚みの向き。色は加算、奥は alpha で沈める */
function glass(uniforms: Uniforms, axis = 'y') {
  const m = std({ color: '#000', roughness: 0.05, transparent: true, depthWrite: false, side: DoubleSide, forceSinglePass: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor });
  m.customProgramCacheKey = () => `skeleton-glass-${axis}`; // 既定の鍵は関数の文字列なので、axis の違いを見分けない
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLocal; varying float vUp;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvLocal = position; vUp = normal.${axis};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLocal; varying float vUp;\nuniform vec3 uEdge; uniform vec4 uGlass; uniform float uSheen, uFace, uOn;')
      .replace('#include <opaque_fragment>', `
        float cut = smoothstep(.45, 1., 4. * vUp * vUp * (1. - vUp * vUp));
        float grazing = pow(1. - saturate(abs(dot(normal, normalize(vViewPosition)))), 3.);
        float streak = vLocal.x * .8 + vLocal.z + vLocal.y;
        float sheen = uSheen * step(.99, vUp) * (smoothstep(94., 97., streak) * smoothstep(135., 128., streak) + smoothstep(142., 144., streak) * smoothstep(152., 150., streak));
        float a = uGlass.x + uGlass.y * cut + uGlass.z * grazing;
        vec3 lit = outgoingLight * (uFace + uGlass.w * cut) + uEdge * a * (.75 + .5 * uOn) + sheen;
        gl_FragColor = vec4(lit, saturate(a + sheen));`);
  };
  return m;
}
/** 光ファイバー: 管の中を光の粒が流れる。halo は外側のにじみ */
const fibreMaterial = (uniforms: Uniforms, halo: boolean) => new ShaderMaterial({
  name: halo ? 'halo' : 'fibre', uniforms, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
  vertexShader: `attribute float hue; varying vec3 vN, vV; varying vec2 vUv; varying float vHue;
    void main() { vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -p.xyz; vUv = uv; vHue = hue; gl_Position = projectionMatrix * p; }`,
  fragmentShader: `varying vec3 vN, vV; varying vec2 vUv; varying float vHue; uniform vec3 uA, uB; uniform float uT, uOn, uTube;
    void main() {
      float facing = abs(dot(normalize(vN), normalize(vV)));
      float p = fract((vUv.x - uT * 46.) / 58. + vHue * .37), q = (p - .8) * 14., grain = exp(-q * q) + .5 * exp((p - .8) * 7.) * step(p, .8);
      vec3 hue = mix(uA, uB, vHue);
      ${halo ? 'float g = facing * facing * facing * uOn * (.05 + .42 * grain); gl_FragColor = vec4(hue * g, g * .3);'
    : `float rim = pow(1. - facing, 1.5), a = uTube * (.6 + rim);
      gl_FragColor = vec4(mix(hue, vec3(1.), .55) * a + (hue * (.26 + 1.3 * grain) + vec3(.7) * grain * grain) * facing * uOn, saturate(a + .5 * uOn));`}
      #include <colorspace_fragment>
    }`,
});

function build(kit: Kit): Model<Palette> {
  const { body, platter, arm, add } = kit;
  const mat = {
    brass: turned({ roughness: 0.24 }), rose: turned(), steel: turned({ roughness: 0.22 }), gold: std({ roughness: 0.18 }),
    blue: std({ roughness: 0.2 }), ruby: std({ roughness: 0.08, emissiveIntensity: 0.35 }), slot: std({ roughness: 0.5, metalness: 0.4 }),
    plate: std({ roughness: 0.36 }), bridge: std({ roughness: 0.24 }),
  };
  type Part = keyof typeof mat;
  const u = { uEdge: { value: new Color() }, uGlass: { value: [0, 0, 0, 0] }, uSheen: { value: 0 }, uFace: { value: 0 }, uTubeGlass: { value: [0, 0, 0, 0] }, uOn: { value: 0 }, uT: { value: 0 }, uA: { value: new Color() }, uB: { value: new Color() }, uTube: { value: 0 } };
  const crystal = glass(u);

  // 動かない部品は材質ごとに集め、最後に 1 つずつの形へまとめる
  const fixed: Partial<Record<Part, BufferGeometry[]>> = {};
  const put = (key: Part, geo: BufferGeometry, x = 0, y = 0, z = 0) => (fixed[key] ??= []).push(geo.translate(x, y, z));
  const clear = (geo: BufferGeometry, x: number, y: number, z: number, order: number, parent: Object3D = body, m: Material = crystal) => { const g = add(parent, geo, m, x, y, z, false); g.receiveShadow = false; g.renderOrder = order; return g; };
  const screw = (x: number, y: number, z: number, r = 3.2) => {
    put('blue', lathe([[r, 0], [r, 1.4], [r - 0.6, 2], [0, 2]], 20), x, y, z);
    put('slot', new BoxGeometry(r * 1.9, 0.6, 0.9).rotateY(x + z), x, y + 1.85, z);
  };
  /** 金の枠に留めた赤い石 */
  const setting = () => ({ gold: lathe([[5.6, 0], [5.6, 0.7], [4.9, 1.6], [4, 1.6], [3.5, 0.2]], 24), ruby: lathe([[3.8, 0.5], [3.1, 1.3], [1.9, 1.3], [0.9, 0.5]], 24) });
  const jewel = (x: number, y: number, z: number) => {
    for (const [key, geo] of Object.entries(setting())) put(key as Part, geo, x, y, z);
    put('steel', cyl(0.9, 0.9, 1.6, 12), x, y + 0.3, z);
  };
  /** 地板に立てた軸 */
  const axle = ({ x, z }: Spot, top: number, r = 1.8) => put('steel', cyl(r, r, top - BED, 16), x, (top + BED) / 2, z);

  /* ---- 歯車列 ---- */
  const spinning: [part: Object3D, rate: number][] = []; // [部品, 盤 1 回転あたりの回転]
  const wheels: Wheel[] = []; // 地板に落とす陰のため
  const wheel = (w: Wheel, key: Part, y: number, o?: GearStyle) => {
    spinning.push([add(body, gear(w, o), mat[key], w.x, y, w.z, false), w.rate]);
    wheels.push(w);
    return w;
  };
  const upon = (w: Wheel, n: number) => ({ ...w, n, phi: 0 }); // 同じ軸に重ねた歯車
  // 中央: 盤の軸が太陽歯車を回し、3 つの遊星歯車が大きな輪を逆向きにゆっくり回す
  const sun = wheel({ n: 24, x: SPINDLE.x, z: 0, rate: -1, phi: 0 }, 'steel', LOW, { spokes: 0 });
  const planets = [90, 210, 330].map((deg) => wheel(mesh(sun, 48, deg), 'rose', LOW, { twist: 0.55, arm: 5 }));
  const inner = { n: 120, phi: Math.PI / 2 - ((((Math.PI / 2 - planets[0].phi) * 48) / TAU + 0.5) * TAU) / 120 };
  const ring = { n: 136, x: SPINDLE.x, z: 0, rate: (planets[0].rate * 48) / 120, phi: 0 };
  const ringShape = new Shape(teeth(ring));
  ringShape.holes.push(new Path(teeth(inner, -1)));
  spinning.push([add(body, slab(ringShape, 6), mat.brass, ring.x, LOW, 0, false), ring.rate]);
  wheels.push(ring);
  // 右手前から右奥へ
  const a = wheel(mesh(ring, 44, -41.8), 'brass', LOW, { spokes: 6 });
  const a2 = wheel(upon(a, 32), 'steel', MID, { spokes: 5, twist: 0.7, rim: 6 });
  const b = wheel(mesh(a2, 28, -6.7), 'rose', MID, { spokes: 4 });
  const c = wheel(mesh(b, 24, 52.8), 'steel', MID, { spokes: 4, rim: 5.5, arm: 3.4 });
  const c2 = wheel(upon(c, 42), 'brass', LOW, { spokes: 5, twist: -0.6 });
  const fly = wheel(mesh(c2, 20, 86.8), 'steel', LOW, { spokes: 5, rim: 4.5, hub: 5.5, arm: 2.6 });
  const crown = wheel(mesh(a, 14, 211.2), 'steel', LOW, { spokes: 0 });
  // 奥: アームの軸を囲む歯車
  const d = wheel(mesh(ring, 32, 51.896), 'rose', LOW, { spokes: 5 });
  const e = wheel(mesh(d, 48, -12.418), 'brass', LOW, { spokes: 6, hub: 13, twist: 0.45 });
  const f = wheel(mesh(e, 36, -54.1), 'rose', LOW, { spokes: 5, twist: 0.7 });
  wheel(upon(f, 22), 'steel', MID, { spokes: 4, rim: 5, arm: 3 });
  const g = wheel(mesh(e, 18, 26), 'steel', LOW, { spokes: 4, rim: 4.5, hub: 5, arm: 2.6 });
  // 左
  const h = wheel(mesh(ring, 30, 143.1), 'rose', LOW, { spokes: 5 });
  const i = wheel(mesh(h, 16, 103.8), 'steel', LOW, { spokes: 0 });
  const j = wheel(mesh(ring, 26, -121.6), 'steel', LOW, { spokes: 5, rim: 5.5, arm: 3.4 });

  // 受けと、軸受けの石
  const foot = (x: number, z: number, top = 47.2) => { put('gold', cyl(4.4, 5.2, top - BED, 24), x, (top + BED) / 2, z); screw(x, top, z); return { x, z }; };
  const F1 = foot(127, 161), F2 = foot(208, 122), F3 = foot(212, -93), F4 = foot(-212, -61), F5 = foot(-100, 161);
  for (const [p, q, o] of [[a, b, { ra: 11, bow: 5 }], [b, F1, { rb: 7 }], [b, c, {}], [c, F2, { rb: 7 }], [f, F3, { rb: 7 }], [g, F3, { rb: 7 }], [h, i, { rb: 8 }], [h, F4, { rb: 7 }], [j, F5, { rb: 7 }],
    ...planets.map((p2) => [sun, p2, { ra: 16, rb: 10, waist: 3 }])] as [Spot, Spot, LinkStyle][]) put('bridge', link(p, q, o), 0, 45.6, 0);
  for (const w of [a, b, c, f, g, h, i, j, ...planets]) { jewel(w.x, 47.3, w.z); axle(w, 47.3); }
  for (const [w, top] of [[d, 33.5], [crown, 36.9]] as [Wheel, number][]) { axle(w, top); screw(w.x, top, w.z); } // 背の低い歯車は、軸の頭のねじで留める
  axle(sun, 90, 6); // 盤の軸。プラッターの真ん中の柱を、下から受ける
  for (const t of [0.5, 2.6, 4.7]) put('gold', cyl(3.4, 3.4, 6, 16), ring.x + 128 * Math.cos(t), BED + 3, 128 * Math.sin(t)); // 大きな輪を載せる台

  // 冠歯車が横軸を起こし、玉のついた調速機を回す
  const gov = new Group();
  gov.position.set(crown.x, 43.6, crown.z);
  body.add(gov);
  const crownGeo = join([cyl(12.6, 12.6, 3, 48), ...Array.from({ length: 22 }, (_, k) => new BoxGeometry(3, 3.4, 1.5).translate(11, 2.6, 0).rotateY((k / 22) * TAU))]);
  spinning.push([add(body, crownGeo, mat.brass, crown.x, 35.4, crown.z, false), crown.rate]);
  const across = (geo: BufferGeometry, x: number) => geo.rotateZ(Math.PI / 2).translate(x, 0, 0);
  const small = gear({ n: 10, phi: 0 }, { spokes: 0, h: 9 }).scale(0.5, 0.5, 0.5);
  add(gov, join([across(cyl(1.6, 1.6, 122, 16), -65), across(small, -11), across(cyl(4.4, 4.4, 5, 32), -45), across(cyl(4.4, 4.4, 5, 32), -105)]), mat.steel, 0, 0, 0, false);
  const strips = [], balls = [across(lathe([[0, -1.4], [10, -1.4], [11, -0.6], [11, 0.6], [10, 1.4], [0, 1.4]], 48), -112)];
  for (let k = 0; k < 3; k++) {
    const t = (k / 3) * TAU, p = (x: number, r: number) => new Vector3(x, r * Math.cos(t), r * Math.sin(t));
    strips.push(new TubeGeometry(new CatmullRomCurve3([p(-46, 4), p(-58, 5.2), p(-75, 6.3), p(-92, 5.2), p(-104, 4)]), 24, 0.75, 6));
    balls.push(new SphereGeometry(4.3, 24, 16).translate(-75, 6.5 * Math.cos(t), 6.5 * Math.sin(t))); // 真上へ来ても、ガラスの天井まで 0.6 mm 空く
  }
  add(gov, join(strips), mat.blue, 0, 0, 0, false);
  add(gov, join(balls), mat.brass, 0, 0, 0, false);
  for (const x of [-26, -120]) { put('bridge', box(5, 29, 9, 1.2), crown.x + x, BED + 14, crown.z); put('gold', cyl(3.6, 3.6, 6, 24).rotateZ(Math.PI / 2), crown.x + x, 43.6, crown.z); }

  /** 高い受けで支える軸。下の端は、地板に残した腕の石に載る */
  const upright = (w: Spot, feet: Triple[]) => {
    for (const y of [BED, UPPER]) jewel(w.x, y, w.z);
    axle(w, UPPER);
    for (const [x, z, bow] of feet) put('bridge', link(w, foot(x, z, UPPER), { ra: 8, rb: 7, bow }), 0, UPPER - 1.6, 0);
  };
  // はずみ車: 12 個の重りを埋めた輪。隣の歯車 c の上、受けの下で回る
  const flywheel = new Group();
  flywheel.position.set(fly.x, HIGH, fly.z);
  body.add(flywheel);
  const spread = (n: number, make: (t: number) => BufferGeometry) => Array.from({ length: n }, (_, k) => make((k / n) * TAU));
  add(flywheel, lathe([[31, -2.4], [39, -2.4], [39, 0.8], [38.9, 0.9], [37.9, 1.9], [37.8, 2], [31.8, 2], [31.7, 1.9], [31, 1.2], [31, -2.4]], 112), mat.steel);
  add(flywheel, join([...spread(6, (t) => box(27, 2.6, 3.4, 0.8).translate(18.5, 0, 0).rotateY(t)), cyl(7, 7, 5, 40)]), mat.rose, 0, 0, 0, false);
  add(flywheel, join(spread(12, (t) => lathe([[2.4, 1], [2.4, 2.2], [1.8, 2.8], [0, 2.8]], 18).translate(34.8, 0, 0).rotateY(t))), mat.gold, 0, 0, 0, false);
  spinning.push([flywheel, fly.rate]);
  upright(fly, [[145.2, -11.8, 5], [206.5, -10, -5]]);

  // テンプ
  const B = { x: -178, z: 126 }, balance = new Group();
  balance.position.set(B.x, MID, B.z);
  body.add(balance);
  add(balance, join([lathe([[27, -2], [31, -2], [31, 1.3], [30.3, 2], [27.6, 2], [27, 1.4], [27, -2]], 88), ...spread(3, (t) => box(27, 2, 3.2, 0.6).translate(14, 0, 0).rotateY(t)), cyl(4.5, 4.5, 6, 32), cyl(4, 4, 3, 32).translate(0, 4.5, 0)]), mat.brass);
  add(balance, join(spread(12, (t) => cyl(1.9, 1.9, 3.4, 16).rotateZ(Math.PI / 2).translate(32.6, 0, 0).rotateY(t + 0.26))), mat.rose, 0, 0, 0, false);
  upright(B, [[-213, 88, -7]]);
  // ひげぜんまい。内側の端はテンプの真ん中の玉に、外側の端は、受けの腕から下ろしたひげ持ちに留める
  const coil = Array.from({ length: 111 }, (_, k) => { const t = (k / 110) * 5.66 * TAU, r = 4 + (k / 110) * 15; return new Vector3(r * Math.cos(t), 0, r * Math.sin(t)); });
  const hair = add(body, new TubeGeometry(new CatmullRomCurve3(coil), 220, 0.55, 5), mat.blue, B.x, 45, B.z, false);
  const stud = { x: B.x + coil[110].x, z: B.z + coil[110].z };
  put('steel', cyl(1.5, 1.5, 5.4, 12), stud.x, 46.9, stud.z);
  screw(stud.x, UPPER, stud.z, 2);
  const { position, normal } = hair.geometry.attributes, at = position.array.slice(), out = normal.array.slice();
  /** テンプが angle 回ったときの、ひげぜんまいの形。k は端からの道のりで、留めた外側の端（k=1）に近いほど回らない。巻き締まると、針金の長さが変わらないぶん、途中の径が縮む */
  const wind = (angle: number) => {
    for (let n = 0, j = 0; n < position.count; n++, j += 3) {
      const k = Math.floor(n / 6) / 220, cos = Math.cos(angle * (1 - k)), sin = Math.sin(angle * (1 - k)); // 輪切り 1 つに 6 点、220 節
      const size = 1 - (0.6 * angle * Math.sin(k * Math.PI)) / Math.hypot(at[j], at[j + 2]);
      position.setX(n, (at[j] * cos + at[j + 2] * sin) * size).setZ(n, (at[j + 2] * cos - at[j] * sin) * size);
      normal.setX(n, out[j] * cos + out[j + 2] * sin).setZ(n, out[j + 2] * cos - out[j] * sin);
    }
    position.needsUpdate = normal.needsUpdate = true;
  };

  /* ---- 地板 ---- */
  const bed = roundedRect(W - 26, D - 26, 18);
  for (const [w, out] of [[fly, 27], [B, 23]] as [Spot, number][]) pierce(bed, { x: w.x, y: -w.z, hub: 8, out, spokes: 3, arm: 5 }); // 真ん中に、軸の下の端を受ける所を残す
  for (let k = 0; k < 6; k++) { const p = new Path(); p.absarc(-52 + 72 * Math.cos((k * TAU) / 6), 72 * Math.sin((k * TAU) / 6), 24, 0, TAU); bed.holes.push(p); }
  const swirl = canvasTexture(64, 64, (x) => {
    const s = x.createConicGradient(0.6, 32, 32);
    ['#fff', '#999', '#e6e6e6', '#888', '#fff', '#999', '#e6e6e6', '#888', '#fff'].forEach((v, k) => s.addColorStop(k / 8, v));
    x.fillStyle = s; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill(); x.strokeStyle = '#666'; x.stroke();
  }).image;
  mat.plate.map = canvasTexture(1360, 1060, (x, w, dd) => {
    const s = w / W;
    x.fillStyle = '#aaa'; x.fillRect(0, 0, w, dd);
    x.globalAlpha = 0.6;
    for (let r = 0; r < 40; r++) for (let q = 0; q < 46; q++) x.drawImage(swirl, (q * 10.4 + (r % 2) * 5.2 - 8) * s, (r * 9.2 - 6) * s, 13.4 * s, 13.4 * s);
    x.globalAlpha = 1;
    for (const q of wheels) { // 歯車が地板に落とす、柔らかい陰
      const cx = (q.x + W / 2 + 3) * s, cz = (q.z + D / 2 + 3) * s, big = q.n > 100, soft = x.createRadialGradient(cx, cz, (big ? 112 : 0) * s, cx, cz, (q.n + 9) * s);
      soft.addColorStop(0, big ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,.45)'); soft.addColorStop(big ? 0.4 : 0.75, 'rgba(0,0,0,.5)'); soft.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = soft; x.fillRect(0, 0, w, dd);
    }
  });
  mat.plate.map.repeat.set(1 / W, 1 / D); mat.plate.map.offset.set(0.5, 0.5); // 板の UV は mm
  mat.bridge.map = canvasTexture(128, 128, (x) => {
    const s = x.createLinearGradient(0, 0, 128, 0);
    s.addColorStop(0, '#c4c4c4'); s.addColorStop(0.7, '#fff'); s.addColorStop(1, '#ddd');
    x.fillStyle = s; x.fillRect(0, 0, 128, 128);
  });
  Object.assign(mat.bridge.map, { wrapS: RepeatWrapping, wrapT: RepeatWrapping, rotation: 0.6 });
  mat.bridge.map.repeat.set(1 / 5.5, 1 / 5.5);
  add(body, slab(bed, 4, 0.9), mat.plate, 0, BED - 2, 0);
  for (const x of [-203, 70, 203]) for (const z of [-153, 153]) if (x !== 203 || z < 0) screw(x, BED, z, 2.8);

  // 銘板: 盤の縁に沿う、黒い七宝に金文字
  const sector = new Shape(), from = -0.39, to = 0.34;
  sector.absarc(0, 0, 184, from, to); sector.absarc(0, 0, 161, to, from, true);
  const enamel = std({ roughness: 0.22, metalness: 0.2 });
  enamel.map = canvasTexture(400, 1200, (x) => { // 8px/mm。左端が盤の中心から 140mm、上端が奥へ 75mm
    x.fillStyle = '#0d0f18'; x.fillRect(0, 0, 400, 1200);
    x.translate(-140 * 8, 75 * 8); x.scale(8, 8);
    x.strokeStyle = x.fillStyle = '#e6bd72'; x.textAlign = 'center'; x.lineWidth = 0.45;
    for (const r of [162.8, 182.2]) { x.beginPath(); x.arc(0, 0, r, -0.325, 0.375); x.stroke(); }
    for (let k = 0; k <= 60; k++) { const t = -0.31 + k * 0.0112, r = k % 5 ? 165.4 : 167; x.beginPath(); x.moveTo(163.6 * Math.cos(t), 163.6 * Math.sin(t)); x.lineTo(r * Math.cos(t), r * Math.sin(t)); x.stroke(); }
    x.font = '600 6.8px "Yu Mincho","Hiragino Mincho ProN",Georgia,serif';
    [...'RECORD FLOW'].forEach((ch, k) => { x.save(); x.rotate(0.105 + (k - 5) * 0.039); x.translate(171, 0); x.rotate(Math.PI / 2); x.fillText(ch, 0, 0); x.restore(); });
  });
  enamel.map.repeat.set(1 / 50, 1 / 150); enamel.map.offset.set(-140 / 50, 0.5);
  add(body, slab(sector, 2.4, 0.5), enamel, SPINDLE.x, 41, 0);
  for (const t of [from + 0.03, to - 0.03]) foot(SPINDLE.x + 172.5 * Math.cos(t), -172.5 * Math.sin(t), 42);

  /* ---- ガラスの筐体 ---- */
  const block = (w: number, hh: number, dd: number, r: number, bevel: number) => toCreasedNormals(new ExtrudeGeometry(roundedRect(w, dd, r), { depth: hh - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 16 })
    .rotateX(-Math.PI / 2).translate(0, bevel - hh / 2, 0), 0.6);
  clear(block(W, TOP - FOOT, D, 26, 4.5), 0, (TOP + FOOT) / 2, 0, 6);
  clear(block(W - 17, TOP - FOOT - 13, D - 18, 18, 2.2), 0, (TOP + FOOT) / 2 - 1.5, 0, 5);
  for (const x of [-188, 188]) for (const z of [-138, 138]) { // 足。机に置いた金の皿の、水平な縁に、ガラスの輪が立つ
    put('gold', lathe([[0, 0], [23, 0], [24, 1], [24, 4.4], [23, 5], [20, 5]], 64), x, 0, z);
    clear(lathe([[20.6, 0], [21, 0.4], [21, 7.6], [20.6, 8]], 64), x, 5, z, 4);
  }

  /* ---- プラッター ---- */
  add(body, lathe([[47, TOP], [47, TOP + 2], [45, TOP + 3.4], [24, TOP + 3.4], [20, TOP + 6], [19, TOP + 17]], 96), mat.brass, SPINDLE.x, 0, 0);
  clear(lathe([[30, 81], [155, 81], [156.2, 81], [157.7, 82.4], [157.8, 83], [157.8, 88.8], [157.7, 89.4], [156, SEAT], [154.8, SEAT], [30, SEAT]], 128), 0, 0, 0, 7, platter);
  add(platter, lathe([[18, 80.4], [30, 81], [30, 90], [28, SEAT], [0, SEAT]], 96), mat.brass);
  const studs = add(platter, join(spread(36, (t) => lathe([[1.8, 87.4], [1.8, 91.8], [1.2, 92.4], [0, 92.4]], 14).translate(153.2, 0, 0).rotateY(t))), mat.gold, 0, 0, 0, false);
  add(platter, join([cyl(3.4, 3.4, 13, 24).translate(0, 96, 0), new SphereGeometry(3.4, 24, 12).translate(0, 102.4, 0)]), mat.gold);

  /* ---- 光ファイバー。光源は再生ボタンの真下。両端の口金だけで支え、途中は、歯車・柱・受け・ガラスにも、互いにも触れずに通す ---- */
  const strands = [
    [0, [191, 30.5, 156.5], [183, 31, 156.6], [174, 34, 157.5], [159, 42.5, 160], [127, 52, 162.5], [92, 44, 163], [60, 39.5, 163], [30, 43.5, 161.5], [4, 41, 158.5], [-20, 34.5, 158], [-42, 29, 160], [-76, 27, 162], [-91, 26.5, 157], [-105, 26, 149.5],
      [-130, 25.5, 147.5], [-165, 26, 154], [-188, 27.5, 146], [-202, 29.5, 124], [-205, 32.5, 88], [-209, 38.5, 45], [-211, 46, 0], [-210.5, 52, -61], [-211, 52, -97], [-210.5, 49, -111], [-210, 41.5, -120.2], [-209.5, 30.5, -125.2], [-209.5, 24.5, -126.5]],
    [1, [191, 26, 151.5], [183, 26.1, 151.4], [158, 27.5, 149], [128, 26.5, 151], [98, 25.5, 158], [70, 25.5, 162], [32, 25.5, 163.5], [0, 29, 163.5], [-20, 32.5, 164], [-42, 35.5, 164.5], [-71, 45, 164],
      [-100, 52, 163], [-140, 42.5, 162], [-178, 44, 164], [-195.5, 44.5, 160], [-203, 42.5, 154.7], [-207.2, 37.5, 149.7], [-208.7, 30.5, 146.7], [-209.2, 24.5, 145.6]],
    [1, [203, 30.5, 145], [203, 30.8, 137], [200, 36.5, 121], [200, 38.5, 106], [204.5, 39, 82], [209.5, 38.5, 52], [212.5, 38, 22], [214, 39, -10], [213, 42.5, -36], [212, 48.5, -68],
      [212.5, 52, -93], [211, 47.5, -124], [197.5, 44, -152], [166, 44, -163], [128, 44, -163.5], [110, 44.5, -163], [101.8, 42.5, -161.8], [95.7, 37.5, -160.2], [92.4, 30.5, -159.3], [91.2, 24.5, -158.9]],
    [0, [191, 30.5, 146.5], [183, 30.6, 146.6], [174, 34.5, 147.5], [163.5, 45, 149], [146, 52, 141], [128, 52, 116], [123, 50.5, 84], [128, 49, 48], [135, 48, 14], [135, 48, -16], [132, 49, -55], [130, 50, -84], [130, 50, -104.5]],
  ].map(([hue, ...p]): Strand => [hue as number, new CatmullRomCurve3(p.map((q) => new Vector3(...q as Triple)), false, 'centripetal')]);
  const thread = (list: Strand[], r: number, seg: number) => join(list.map(([hue, curve]) => {
    const t = new TubeGeometry(curve, Math.round(curve.getLength() / 6), r, seg), uv = t.attributes.uv, len = curve.getLength();
    for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) * len);
    return t.setAttribute('hue', new Float32BufferAttribute(new Float32Array(uv.count).fill(hue), 1));
  }));
  const core = fibreMaterial(u, false), halo = fibreMaterial(u, true);
  clear(thread(strands, 1.7, 8), 0, 0, 0, 5, body, core);
  clear(thread(strands, 6, 9), 0, 0, 0, 5, body, halo);
  put('gold', box(26, 14, 22, 2), 200, BED + 7, 152);
  // 口金。出る側は光源の箱の左の面と奥の面、受ける側は地板と、アームの下の柱に留める
  const ferrule = () => cyl(2.7, 3, 6, 16);
  for (const [y, z] of [[30.5, 156.5], [26, 151.5], [30.5, 146.5]]) put('gold', ferrule().rotateZ(Math.PI / 2), 187, y, z);
  put('gold', ferrule().rotateX(-Math.PI / 2), 203, 30.5, 141);
  for (const [x, z] of [[-209.5, -125.8], [-208.9, 146.1], [91.8, -159.1]]) put('gold', ferrule(), x, BED + 3, z);
  put('gold', ferrule().rotateX(Math.PI / 2), 130, 50, -103.5);

  /* ---- アーム: ガラスの管の芯を、光が針先へ流れる ---- */
  const parts = { metal: mat.gold, accent: mat.rose, plate: mat.steel, shell: glass(u, 'z'), black: mat.slot, cart: mat.steel };
  const head = kit.head(parts);
  Object.assign(head.children.find((o: Object3D & { material?: unknown }) => o.material === parts.shell)!, { castShadow: false, renderOrder: 9 });
  for (const [key, geo] of Object.entries(setting())) add(head, geo, mat[key as Part], 0, -3.2, 29.3, false);
  kit.gimbal(parts); kit.rest(parts); kit.cue(parts);
  for (const [rr, len, z, key] of [[4, 58, -38, 'gold'], [9, 26, -47, 'rose']] as [number, number, number, Part][]) alongZ(add(arm, cyl(rr, rr, len, 64), mat[key], 0, 0, z));
  // おもりの両端の輪。3 本の腕で芯につなぎ、間にガラスの胴をはさむ
  for (const z of [-33.5, -60.5]) alongZ(add(arm, join([lathe([[12.5, -1.4], [18.8, -1.4], [19.6, -0.6], [19.6, 0.6], [18.8, 1.4], [12.5, 1.4], [12.5, -1.4]], 72), ...spread(3, (t) => new BoxGeometry(6, 2, 2.4).translate(10.5, 0, 0).rotateY(t))]), mat.gold, 0, 0, z));
  alongZ(clear(lathe([[18, -12.1], [18.8, -11.2], [18.8, 11.2], [18, 12.1]], 64), 0, 0, -47, 9, arm));
  const wand: Strand[] = [[0, sPipe()]];
  clear(new TubeGeometry(sPipe(), 90, 4.4, 18), 0, 0, 0, 9, arm, glass({ ...u, uGlass: u.uTubeGlass }));
  clear(thread(wand, 1.5, 8), 0, 0, 0, 8, arm, core);
  const px = PIVOT.x, pz = PIVOT.z;
  add(body, lathe([[36, TOP], [36, TOP + 2.4], [34, TOP + 3.6], [22, TOP + 3.6]], 96), mat.brass, px, 0, pz);
  put('gold', lathe([[11, TOP + 4], [11, TOP + 30], [18, TOP + 33], [18, TOP + 36], [16, TOP + 38], [0, TOP + 38]], 64), px, 0, pz);
  clear(lathe([[31, TOP + 3.6], [32, TOP + 4.6], [32, TOP + 19], [30, TOP + 21], [12, TOP + 21]], 96), px, 0, pz, 6);
  put('steel', cyl(11, 8, 45, 40), px, BED + 22.5, pz); // 上の端で、金の柱を受ける
  for (let k = 0; k < 6; k++) screw(px + 28.6 * Math.cos((k / 6) * TAU + 0.5), TOP + 3, pz + 28.6 * Math.sin((k / 6) * TAU + 0.5), 2.2);

  /* ---- 再生ボタンと灯り ---- */
  put('gold', box(35, 3, 35, 1.1), 197, TOP + 1.5, 148);
  const lit = new MeshBasicMaterial({ toneMapped: false, map: canvasTexture(128, 128, (x) => {
    const s = x.createRadialGradient(64, 64, 6, 64, 64, 84);
    s.addColorStop(0, '#fff'); s.addColorStop(1, '#8a6a4a');
    x.fillStyle = s; x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#1a0c04'; x.beginPath(); x.moveTo(34, 42); x.lineTo(66, 64); x.lineTo(34, 86); x.fill();
    x.fillRect(74, 42, 7, 44); x.fillRect(88, 42, 7, 44);
  }) });
  clear(new PlaneGeometry(20, 20).rotateX(-Math.PI / 2), 197, TOP + 4, 148, 0, body, lit);
  const button = clear(block(28, 9, 28, 5, 2), 197, TOP + 7.4, 148, 7); // 底を金の枠へ 0.1 mm 沈める。同じ高さの面は、ちらつく
  const soft = canvasTexture(256, 256, (x) => {
    const s = x.createRadialGradient(128, 128, 30, 128, 128, 128);
    s.addColorStop(0, '#fff'); s.addColorStop(0.45, '#666'); s.addColorStop(1, '#000');
    x.fillStyle = s; x.fillRect(0, 0, 256, 256);
  });
  const pool = new MeshBasicMaterial({ map: soft, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
  clear(new PlaneGeometry(860, 720).rotateX(-Math.PI / 2), 0, 1.8, 10, 3, body, pool);

  for (const [key, list] of Object.entries(fixed)) add(body, join(list), mat[key as Part]);
  // 影はアームが動いたときしか焼き直さない。回る部品の影は遅れて飛ぶので、落とさない（VSM では受けるだけでも落ちる）
  for (const o of [...spinning.map(([m]) => m), gov, balance, hair, studs]) o.traverse((m) => { m.castShadow = m.receiveShadow = false; });
  let last = 0, total = 0;
  const off = new Color('#2a1a10');
  return {
    toggle: [button], shade: 0.55,
    lamp: { position: new Vector3(-40, TOP + 9, 40), color: '#ffb468', intensity: 1.8, distance: 2.6 },
    setTheme(p) {
      for (const key of Object.keys(mat) as Part[]) mat[key].color.set(p[key]);
      for (const key of ['brass', 'rose', 'steel', 'gold', 'blue', 'plate', 'bridge'] as const) mat[key].metalness = p.metalness;
      mat.ruby.emissive.set(p.ruby);
      u.uEdge.value.set(p.edge); u.uA.value.set(p.fibreA); u.uB.value.set(p.fibreB);
      u.uGlass.value = [p.body, p.line, p.rim, p.gain];
      u.uTubeGlass.value = [0, p.line * 0.16, p.rim * 1.6, p.gain * 0.2]; // 盤の上では線が目立つので弱める
      u.uSheen.value = p.sheen; u.uFace.value = p.face; u.uTube.value = p.tube;
      pool.color.set(p.glow);
    },
    power(k, p) {
      u.uOn.value = k;
      pool.opacity = p.pool * k;
      lit.color.set(p.fibreA).multiplyScalar(1.3).lerp(off, 1 - k);
    },
    spin(angle) {
      // 歯車比は整数でないので、0..2π の折り返しをほどいた通算の角度で回す
      total += Math.atan2(Math.sin(angle - last), Math.cos(angle - last));
      last = angle;
      for (const [m, rate] of spinning) m.rotation.y = rate * total;
      gov.rotation.x = -crown.rate * 2.2 * total;
    },
    tick(t, k) {
      u.uT.value = t;
      balance.rotation.y = Math.sin(t * TAU * 1.1) * k * 2.3;
      wind(balance.rotation.y);
    },
  };
}
export default { label: 'スケルトン', note: 'ガラスの箱で歯車が回る', palette, build } satisfies DeckKind<Palette>;
