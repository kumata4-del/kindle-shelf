// ハロー: 盤が宙に浮く磁気浮上プレーヤー。黒曜石のリングの溝から光のカーテンが立ち、針の代わりに細いレーザーが溝を読む
import {
  Color, CustomBlending, CylinderGeometry, MeshBasicMaterial, MeshPhysicalMaterial, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, RingGeometry,
  ShaderMaterial, SphereGeometry, SplineCurve, TorusGeometry, Vector2, Vector3, type BufferGeometry, type Object3D,
} from 'three';
import { ARM_POINTS } from '../disc.ts';
import { canvasTexture, lathe, PIVOT, REACH, REST, SEAT, SPINDLE, std, TIP_DROP, type DeckKind, type Kit, type Model, type Profile } from './kit.ts';

const palette = {
  dark: {
    hot: '#dffaff', cool: '#86e4f0', deep: '#2b86b8', day: 0, veil: 1, floor: 0.62,
    stone: '#040506', gloss: 1, metal: '#d2e6f4', mark: '#dffbff', lamp: 1,
  },
  light: {
    hot: '#0795aa', cool: '#1fb6c8', deep: '#8fdfe6', day: 1, veil: 1.2, floor: 0.95,
    stone: '#050708', gloss: 0.05, metal: '#d3d8dc', mark: '#d5fafd', lamp: 0.6, ao: 0.26, shadow: 0.26,
  },
};
type Palette = typeof palette.dark;
type Uniforms = Record<'uT' | 'uK' | 'uTurn' | 'uHover' | 'uDay' | 'uVeil' | 'uFloor' | 'uSeat', { value: number }>
  & Record<'uHot' | 'uCool' | 'uDeep', { value: Color }> & { uPick: { value: Vector3 } };

const TOP_Y = 24; // リングの上面
const SLOT = 174; // 光の溝の半径
const IN = 154, OUT = 202;
const STONE = { x: 209, z: 82 }; // 操作の石。待機所の影が落ちる所

// 光はどれも、軸を原点にした mm 座標で計算する。カーテンの明るさは 1 つの式で、リングと盤への映り込みも同じ式を光線でたどる
const LIGHT = /* glsl */ `
uniform float uT, uK, uTurn, uHover, uDay, uVeil, uFloor, uSeed, uSeat;
uniform vec3 uHot, uCool, uDeep, uPick;
varying vec3 vP, vCam;
float h3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) {
  vec3 i = floor(p), f = p - i; f *= f * (3. - 2. * f);
  vec2 e = vec2(0., 1.);
  return mix(mix(mix(h3(i), h3(i + e.yxx), f.x), mix(h3(i + e.xyx), h3(i + e.yyx), f.x), f.y),
             mix(mix(h3(i + e.xxy), h3(i + e.yxy), f.x), mix(h3(i + e.xyy), h3(i + e.yyy), f.x), f.y), f.z);
}
// a: 方位の単位ベクトル、y: 溝からの高さ、s: 層の種、d: 細い線の濃さ（斜めに見る所は縞になるので弱める）。奥ほど高く、手前は盤にかからない低さ
float veil(vec2 a, float y, float s, float d) {
  if (y < 0. || y > 150.) return 0.;
  float back = .5 - .5 * a.y;
  float soft = n3(vec3(a * 2.1 + 7., s + uT * .09));
  float fold = n3(vec3(a * 8. + 3., s * 3. + uT * .13));
  float tall = mix(18., 60., back) * (.45 + 1.1 * soft);
  float ray = n3(vec3(a * 34., s * 5. + uT * .10)); ray *= ray * ray;
  float fine = n3(vec3(a * 105., s * 7. + uT * .06)); fine = mix(.12, fine * fine * fine, d);
  float body = exp(-y / tall) * (.12 + .5 * fold * fold);
  body += (.55 * ray + .5 * fine) * exp(-y / (tall * (.7 + 1.5 * fold)));
  float lead = 1. - fract((atan(a.x, a.y) + uTurn) / 6.28318); // 盤と一緒に回り、後ろへ尾を引く明るみ
  body *= .85 + .55 * pow(lead, 5.) * smoothstep(1., .96, lead);
  return body * (1. - y / 150.);
}
// 高さごとの光の色。gleam は黒い鏡面の上の光で、昼も夜も明るい
vec3 tone(float y) { return mix(mix(uHot, uCool, smoothstep(0., 22., y)), uDeep, smoothstep(18., 110., y)); }
vec3 gleam(float y) { return mix(mix(vec3(.86, .98, 1.), vec3(.50, .89, .94), smoothstep(0., 20., y)), vec3(.15, .50, .70), smoothstep(16., 100., y)); }
// 水平な鏡の点 p に映るカーテン。盤の裏でさえぎられる光線は暗い
vec4 mirrored(vec3 p) {
  vec3 r = normalize(p - vCam); r.y = -r.y;
  vec2 d = p.xz + r.xz * (${SEAT.toFixed(1)} + uHover - p.y) / r.y;
  float under = p.y < 90. && length(d) < 150. ? (${SEAT.toFixed(1)} - p.y) / r.y : 1e4;
  vec3 col = vec3(0.); float sum = 0.;
  float A = dot(r.xz, r.xz), B = dot(p.xz, r.xz), C = dot(p.xz, p.xz) - ${(SLOT * SLOT).toFixed(1)}, q = B * B - A * C;
  if (q > 0.) for (int i = 0; i < 2; i++) {
    float t = (-B + (i == 0 ? -1. : 1.) * sqrt(q)) / A;
    if (t <= 0. || t > under) continue;
    float y = p.y + r.y * t - ${TOP_Y.toFixed(1)}, face = sqrt(q / A) / ${SLOT.toFixed(1)};
    float v = veil((p.xz + r.xz * t) / ${SLOT.toFixed(1)}, y, 0., smoothstep(.45, .8, face)) * smoothstep(0., .5, face) * 1.7;
    col += gleam(y) * v; sum += v;
  }
  return vec4(col / max(sum, 1e-4), sum);
}`;
const VERT = /* glsl */ `
varying vec3 vP, vCam;
void main() {
  vP = position;
  vCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

function build(kit: Kit): Model<Palette> {
  const { body, platter, arm, add } = kit;
  const u = Object.fromEntries<{ value: unknown }>(['uT', 'uK', 'uTurn', 'uHover', 'uDay', 'uVeil', 'uFloor', 'uSeat'].map((k) => [k, { value: 0 }])) as Uniforms;
  Object.assign(u, { uHot: { value: new Color() }, uCool: { value: new Color() }, uDeep: { value: new Color() }, uPick: { value: new Vector3(0, 0, 1) } });
  /** 光の面。夜は加算、昼は色のついた薄い膜として重ねる（uDay が混ぜる割合）。glsl は col と a を決める */
  const light = (glsl: string, seed = 0) => new ShaderMaterial({
    uniforms: { ...u, uSeed: { value: seed } }, vertexShader: VERT, side: 2, transparent: true, depthWrite: false, toneMapped: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    fragmentShader: `${LIGHT}
void main() {
  vec3 col = uCool; float a = 0.;
  float r = length(vP.xz); vec2 n = vP.xz / max(r, .001);
  ${glsl}
  a = clamp(a, 0., 1.);
  gl_FragColor = vec4(col * a, a * uDay);
  gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255. * step(.001, a);
}`,
  });
  const glow = (parent: Object3D, geo: BufferGeometry, glsl: string, order: number, seed?: number) => {
    const m = add(parent, geo, light(glsl, seed), parent === body ? SPINDLE.x : 0, 0, 0, false);
    m.receiveShadow = false;
    m.renderOrder = order;
    return m;
  };
  /** 水平な輪。y はジオメトリに焼き込み、シェーダが軸からの mm をそのまま読めるようにする */
  const flat = (r1: number, r2: number, y: number) => new RingGeometry(r1, r2, 192, 1).rotateX(-Math.PI / 2).translate(0, y, 0);

  const mat = {
    stone: new MeshPhysicalMaterial({ roughness: 0.05, ior: 2.1, clearcoat: 1, clearcoatRoughness: 0.02 }),
    metal: std({ metalness: 1, roughness: 0.2, emissive: '#8fdcec', emissiveIntensity: 0 }),
    core: new MeshBasicMaterial({ toneMapped: false }),
  };

  // 黒曜石のリング。断面はレンズ形で、平らに見える上面もわずかに膨らみ、映り込みが流れる。底は床から浮かせて見せる
  const lens = (t: number, lift = 0): Profile[number] => { // t: 断面を反時計回りに 1 周する角
    const at = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72;
    return [(IN + OUT) / 2 + at(Math.cos(t)) * (OUT - IN) / 2, TOP_Y - 8.5 + at(Math.sin(t)) * 8.5 + lift];
  };
  add(body, lathe(Array.from({ length: 73 }, (_, i) => lens((i / 72 - 0.25) * Math.PI * 2)), 224), mat.stone, SPINDLE.x, 0, 0);
  add(body, lathe([[164, 0], [164, 8], [184, 8], [184, 0]], 128), std({ color: '#020303', roughness: 1 }), SPINDLE.x, 0, 0);

  // 床へこぼれる光、溝の光、リングへの映り込み、光のカーテン
  glow(body, flat(0, 460, 1.6), /* glsl */ `
    float haze = n3(vec3(n * 2.6, uT * .08)) * .5 + n3(vec3(vP.xz * .012, uT * .06)) * .5;
    float inner = exp(-max(0., ${IN.toFixed(1)} - r) / mix(26., 60., uDay)), outer = exp(-max(0., r - 190.) / 52.) * smoothstep(460., 300., r);
    float streak = n3(vec3(n * 22., uT * .08)) * .6 + n3(vec3(n * 60., uT * .06)) * .4;
    a = (r < ${SLOT.toFixed(1)} ? inner * mix(.45 + 1.1 * streak, .75 + .5 * streak, uDay) : outer * (.7 + .5 * streak)) * mix(.5 + .8 * haze, .8 + .3 * haze, uDay) * uFloor * uK;
    col = mix(mix(uCool, uDeep, .35 + .4 * smoothstep(0., .8, 1. - a)), vec3(.60, .93, .95), uDay * .85); // 昼は床より明るい色で、しみでなく光に見せる`, 3);
  glow(body, flat(SLOT - 9, SLOT + 9, TOP_Y + 1.4), /* glsl */ `
    float d = abs(r - ${SLOT.toFixed(1)}), px = fwidth(r);
    a = (.22 + .78 * uK) * (.35 + .65 * n3(vec3(n * 5., uT * .2))) * ((1. - smoothstep(.45, .45 + px * 1.5, d)) * .85 + exp(-d / 1.8) * .28 * smoothstep(9., 6., d));
    col = mix(vec3(.62, .93, .98), vec3(.90, 1., 1.), exp(-d));`, 6);
  glow(body, lathe(Array.from({ length: 25 }, (_, i) => lens((0.12 + 0.76 * i / 24) * Math.PI, 0.8)), 224), /* glsl */ `
    vec4 m = mirrored(vP);
    float sky = uDay * .15 * pow(max(0., dot(n, vec2(-.6, -.8))), 2.) * smoothstep(154., 190., r); // 昼は窓の明るさを片側にだけ映す
    a = m.a * uK * .8 + sky; col = mix(vec3(.85, .93, .95), m.rgb, m.a * uK * .8 / max(a, 1e-4));`, 5);
  [[SLOT - 0.9, 0, 0.8], [SLOT, 11, 0.62], [SLOT + 0.9, 23, 0.55]].forEach(([r, seed, k], i) => {
    glow(body, new CylinderGeometry(r + 5, r, 150, 224, 1, true).translate(0, 75 + TOP_Y, 0), /* glsl */ `
      float y = vP.y - ${TOP_Y.toFixed(1)}, face = abs(dot(n, normalize(vCam.xz - vP.xz)));
      col = tone(y);
      a = veil(n, y, uSeed, smoothstep(.25, .6, face)) * uK * uVeil * ${k.toFixed(2)} * smoothstep(-.05, .45, face);`, 7 + i, seed);
  });

  // 盤の縁のまわりで回る、ごく薄い光
  const rim = glow(platter, flat(146, 166, SPINDLE.y - 1.4), /* glsl */ `
    float turnlight = .72 + .28 * n.x;
    col = mix(uHot, uCool, smoothstep(150., 156., r));
    a = (exp(-max(0., r - 150.) / .7) * .8 + exp(-max(0., r - 150.) / 4.) * .3) * turnlight * smoothstep(166., 158., r) * (.10 + .90 * uK) * uSeat;`, 10);

  // 盤の面に落ちる光: 奥のカーテンの映り込みと、レーザーが溝に沿ってにじむ短い弧
  const onDisc = glow(body, flat(58, 149, SPINDLE.y + 1), /* glsl */ `
    vec4 m = mirrored(vP);
    float rn = length(uPick.xy), dr = r - rn, side = dot(vP.xz, vec2(-uPick.y, uPick.x)) / rn, ahead = step(0., dot(vP.xz, uPick.xy));
    float arc = exp(-dr * dr / 1.1) * exp(-abs(side) / 13.) * .8 + exp(-dr * dr / 18.) * exp(-abs(side) / 18.) * .34;
    float spot = exp(-(dr * dr + side * side) / 1.8) + .28 * exp(-(dr * dr + side * side) / 30.);
    float beam = (arc + spot) * ahead * uPick.z;
    a = m.a * 2. * uSeat * uK * smoothstep(57., 70., r) + beam;
    col = mix(m.rgb, mix(vec3(.55, .93, 1.), vec3(1.), clamp(spot * uPick.z, 0., 1.)), beam / max(a, 1e-4));`, 11);

  // 光のピックアップ。針先の真上に浮く、細い下げ振りの形
  const pick = new Vector3(0, -TIP_DROP, REACH);
  const GAP = 24;
  const tear = new SplineCurve([[0.2, 0], [0.9, 7], [2, 14], [3.3, 21], [4.1, 27], [3.8, 32], [2.6, 37.5], [1.2, 42.5], [0.5, 47], [0, 47.4]].map(([a, b]) => new Vector2(a, b))).getPoints(72).map((p): Profile[number] => [Math.max(0, p.x), p.y]);
  const drop = [
    add(arm, lathe(tear.filter(([, y]) => y > 25), 48), mat.metal),
    glow(arm, lathe(tear.filter(([, y]) => y < 25.5), 48), 'float face = abs(dot(n, normalize(vCam.xz - vP.xz))); col = vec3(.80, .96, 1.); a = .10 + .75 * pow(1. - face, 2.5);', 14),
    add(arm, new TorusGeometry(4, 0.42, 10, 48).rotateX(Math.PI / 2).translate(0, 25, 0), mat.metal, 0, 0, 0, false),
    add(arm, new SphereGeometry(1.5, 20, 14).scale(1, 2.2, 1).translate(0, 20.5, 0), mat.core, 0, 0, 0, false),
  ];
  for (const m of drop) { m.position.x = pick.x; m.position.z = pick.z; }
  const laser = [0.32, 1.5].map((r, i) => {
    const m = add(arm, new CylinderGeometry(r, r, GAP + 19.5, 16, 1, true).translate(0, (GAP + 16.5) / 2, 0), light(i ? 'col = vec3(.55, .93, 1.); a = pow(abs(dot(n, normalize(vCam.xz - vP.xz))), 3.) * .32 * uPick.z;' : 'col = vec3(1.); a = .95 * uPick.z;'), pick.x, pick.y, pick.z, false);
    m.receiveShadow = false;
    m.renderOrder = 12 + i;
    return m;
  });

  // 待機所: 宙に浮く細い三日月。口は盤の側へ開き、ピックアップが真横に出入りする
  const moon = new TorusGeometry(13, 1.7, 16, 96, Math.PI * 1.5).rotateX(Math.PI / 2).rotateY(Math.PI * 0.75);
  const p = moon.attributes.position;
  for (let i = 0; i < p.count; i++) { // 両端へ向けて細くする
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), thin = Math.sin(moon.attributes.uv.getX(i) * Math.PI) ** 0.6, k = (13 + (r - 13) * thin) / r;
    p.setXYZ(i, x * k, p.getY(i) * thin, z * k);
  }
  const dockX = PIVOT.x - REACH * Math.sin(REST), dockZ = PIVOT.z + REACH * Math.cos(REST);
  const dock = add(body, moon, mat.metal, dockX, SPINDLE.y + 13 + GAP + 22, dockZ);

  // 操作の石
  const curve = new SplineCurve([[0, 0], [22, 0], [29, 1.8], [33.5, 5], [33, 8.4], [27, 11.6], [16, 12.9], [0, 13]].map(([a, b]) => new Vector2(a, b)));
  const pebble = add(body, lathe(curve.getPoints(48).map((p) => [Math.max(0, p.x), Math.max(0, p.y)]), 128).scale(1.32, 1, 0.92), mat.stone, STONE.x, 0, STONE.z);
  const mark = (draw: (c: CanvasRenderingContext2D) => void) => new MeshBasicMaterial({
    transparent: true, depthWrite: false, toneMapped: false, opacity: 0,
    map: canvasTexture(256, 256, (c) => {
      c.strokeStyle = c.fillStyle = '#fff';
      c.shadowColor = '#fff';
      for (const blur of [34, 12, 0]) {
        c.shadowBlur = blur; c.lineWidth = 4;
        c.beginPath(); c.arc(128, 128, 82, 0, 7); c.stroke();
        draw(c);
      }
    }),
  });
  const marks = [
    mark((c) => { c.beginPath(); c.moveTo(112, 98); c.lineTo(162, 128); c.lineTo(112, 158); c.closePath(); c.fill(); }),
    mark((c) => { c.fillRect(107, 100, 11, 56); c.fillRect(138, 100, 11, 56); }),
  ];
  marks.forEach((m, i) => { add(body, new PlaneGeometry(30, 30).rotateX(-Math.PI / 2), m, STONE.x, 14 + i * 0.2, STONE.z, false).renderOrder = 6; });

  return {
    toggle: [pebble], hover: 0, shade: 0.3,
    foot: { w: 385, d: 385, round: true, x: SPINDLE.x, z: 0 },
    lamp: { position: new Vector3(SPINDLE.x, 58, 20), color: '#9defff', intensity: 0.5, distance: 2 },
    points: Array.from({ length: ARM_POINTS }, (_, i) => i / (ARM_POINTS - 1) - 0.5).map((k) => new Vector3(k * 3.6, 22 + k * 36, REACH + k * 3)),
    setTheme(p) {
      for (const [k, c] of [['uHot', 'hot'], ['uCool', 'cool'], ['uDeep', 'deep']] as const) u[k].value.setStyle(p[c]).convertLinearToSRGB(); // 画面の色のまま重ねる
      u.uDay.value = p.day; u.uVeil.value = p.veil; u.uFloor.value = p.floor;
      mat.stone.color.set(p.stone);
      mat.stone.specularIntensity = mat.stone.clearcoat = p.gloss; // 昼の白い天井を映しすぎると、黒曜石に見えない
      mat.metal.color.set(p.metal);
      for (const m of marks) m.color.set(p.mark);
    },
    power(k, p) {
      const e = k * k * (3 - 2 * k);
      u.uK.value = 0.1 + 0.9 * e; // 待機中も、溝にだけ光を残す
      marks[0].opacity = 0.75 * (1 - e);
      marks[1].opacity = e;
      mat.metal.emissiveIntensity = (0.07 + 0.11 * e) * (1 - p.day); // 暗い部屋を映すだけだと茶色く沈む
      mat.core.color.set(p.cool).multiplyScalar(0.25 + 0.75 * e);
    },
    spin(angle) { u.uTurn.value = angle; },
    tick(t, k) { // hover は、deck.ts がこの返り値から毎回読む
      const e = k * k * (3 - 2 * k), y = Math.sin(t * Math.PI / 3) * 2.4 * e;
      u.uT.value = t;
      this.hover = u.uHover.value = rim.position.y = onDisc.position.y = y;
      for (const m of laser) m.position.y = pick.y + y; // 盤と一緒に揺らし、先を盤の厚みの中で止める
      drop.forEach((m) => { m.position.y = pick.y + GAP + Math.sin(t * Math.PI / 3 - 0.7) * 1.4 * e; });
      dock.position.y = SPINDLE.y + 13 + GAP + 22 + Math.sin(t * Math.PI / 3 - 1.6) * 1.6 * e;
    },
    needle({ x, z, r, lift }) {
      u.uPick.value.set(x - SPINDLE.x, z - SPINDLE.z, 1 - lift);
      u.uSeat.value = Math.min(1, Math.max(0, (205 - r) / 50)); // 盤が載っているのは、ピックアップが盤へ入っている間だけ
      for (const m of laser) m.visible = lift < 1;
    },
  };
}

export default { label: 'ハロー', note: '盤が光の輪の上に浮かぶ', palette, build } satisfies DeckKind<Palette>;
