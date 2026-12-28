// 盤。棚では銀色の CD、ターンテーブルでは黒いレコードになる 1 つのシェーダ
import { CanvasTexture, CircleGeometry, CylinderGeometry, DoubleSide, Mesh, ShaderMaterial, SRGBColorSpace, Vector3, type Texture } from 'three';
import { splitLabel } from '../core/text.ts';
import { genreName, type Item } from '../core/types.ts';
import { CASE, FONT, ROOM_GLSL, numberOf, paperOf, roomUniforms, wrapText } from './shared.ts';

/** センターレーベルの半径（盤の半径に対する比） */
export const LABEL_R = 0.38;
/** 盤の厚み（盤の半径に対する比）。CD の 1.2 / 60mm も、レコードの 3 / 150mm も、この比になる */
export const THICK = 0.02;
/** deck の armPoints と同じ点数 */
export const ARM_POINTS = 10;

/** 棚で覗いている盤。縁しか見えないので、厚みは省く */
export const discGeometry = new CircleGeometry(CASE.R, 144);

const vertexShader = /* glsl */ `
varying vec2 vP;
varying vec3 vW, vN, vG;
void main() {
  vP = position.xy / ${CASE.R.toFixed(3)};
  vec4 w = modelMatrix * vec4(position, 1.);
  vW = w.xyz;
  vN = mat3(modelMatrix) * normal;
  vG = mat3(modelMatrix) * vec3(-position.y, position.x, 0.); // 溝の向き。盤の側面でも同じ
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const fragmentShader = /* glsl */ `
${ROOM_GLSL}
uniform float uVinyl, uLabelOn, uArmK;
uniform sampler2D tLabel;
uniform vec3 uArm[${ARM_POINTS}], uKeyDir;
varying vec2 vP;
varying vec3 vW, vN, vG;

float hash1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float noise1(float x) { float i = floor(x), f = fract(x); return mix(hash1(i), hash1(i + 1.), f * f * (3. - 2. * f)); }
vec3 bump(vec3 x, vec3 yo) { return clamp(1. - x * x - yo, 0., 1.); }
// 可視スペクトルの近似 (x: 0=紫 … 1=赤)
vec3 spectrum(float x) {
  return bump(vec3(3.54585104, 2.93225262, 2.41593945) * (x - vec3(.69549072, .49228336, .27699880)), vec3(.02312639, .15225084, .52607955))
       + bump(vec3(3.90307140, 3.21182957, 3.96587128) * (x - vec3(.11748627, .86755042, .66077860)), vec3(.84897130, .88445281, .73949448));
}
// アームの折れ線を、dir（影なら光源、映り込みなら反射方向）に沿って盤の面へ投影し、w からの距離を測る。高さは点ごとに見るので、区間の境に段差が出ない
float armDistance(vec3 w, vec3 dir) {
  vec2 s = dir.xz / max(dir.y, .05), a = uArm[0].xz - w.xz - s * (uArm[0].y - w.y);
  float d = 81.;
  for (int i = 1; i < ${ARM_POINTS}; i++) {
    vec2 b = uArm[i].xz - w.xz - s * (uArm[i].y - w.y), e = b - a;
    vec2 q = a + e * clamp(-dot(a, e) / max(dot(e, e), 1e-6), 0., 1.);
    d = min(d, dot(q, q));
    a = b;
  }
  return sqrt(d);
}

void main() {
  float r = length(vP);
  float hole = mix(.125, .0245, smoothstep(.78, 1., uVinyl));
  if (r < hole) discard;
  vec3 V = normalize(cameraPosition - vW);
  vec3 N = normalize(vN);
  if (dot(N, V) < 0.) N = -N;
  vec3 t = normalize(vG);
  vec3 R = reflect(-V, N);
  float px = max(fwidth(r), 1e-5); // 側面では r が変わらない

  // 同心円の溝は、光を半径方向の筋に広げる（異方性）。筋の両脇に回折の虹が開く
  vec3 L[3];
  L[0] = normalize(vec3(1., .34, .62));
  L[1] = normalize(vec3(-.95, .95, -.25));
  L[2] = normalize(vec3(.15, .9, -1.));
  float W[3];
  W[0] = 1.; W[1] = .8; W[2] = .45;
  float core = 0.;
  vec3 fan = vec3(0.);
  for (int i = 0; i < 3; i++) {
    vec3 H = normalize(L[i] + V);
    float s = abs(dot(t, H));
    float facing = .35 + .65 * max(dot(N, L[i]), 0.);
    core += W[i] * facing * (exp(-s * s * mix(900., 420., uVinyl)) + mix(.35, .055, uVinyl) * exp(-s * s * 22.));
    float x = s * mix(3.4, 3.9, uVinyl) + (r - .7) * .22;
    fan += W[i] * facing * spectrum(clamp(x, 0., 1.)) * smoothstep(.02, .09, s) * (1. - smoothstep(.22, .36, s));
  }

  // --- CD ---
  vec3 warm = mix(vec3(1.), uGlow / max(max(uGlow.r, uGlow.g), uGlow.b), .3);
  float sky = .5 + .5 * smoothstep(-.5, .9, R.y + .35 * R.x);
  vec3 cd = warm * (.10 + .34 * sky) + warm * core * .62 + fan * .72;
  cd *= .94 + .06 * noise1(r * 60.);
  cd = mix(cd, warm * .82, smoothstep(.972, .985, r) * .6);
  if (r < .19) cd = warm * (.30 + .25 * sky) * (.75 + .25 * step(.5, fract((r - .125) * 28.)));

  // --- レコード ---
  float track = 1.;
  for (int i = 0; i < 4; i++) {
    float e = i == 0 ? .855 : i == 1 ? .735 : i == 2 ? .625 : .535;
    track *= smoothstep(0., max(px, .0022), abs(r - e) - .0024);
  }
  float grooved = smoothstep(.462, .466, r) * (1. - smoothstep(.962, .968, r)) * track;
  float fine = mix(.5, noise1(r * 520.), clamp(1.4 - px * 520., 0., 1.));
  float broad = noise1(r * 46.) * .55 + noise1(r * 150. + 7.) * .45;
  float amp = mix(.42, .55 + .75 * broad * (.65 + .7 * fine), grooved);
  float fres = pow(1. - max(dot(N, V), 0.), 4.);
  vec3 vinyl = vec3(.0052, .0050, .0054) * (.7 + .6 * fine * grooved);
  vinyl += warm * core * .17 * amp + fan * .015 * amp * grooved;
  vinyl += uGlow * (.006 + .22 * fres) * (.4 + .6 * sky) * mix(1.5, 1., grooved);
  // 溝のない縁・曲間・デッドワックスは鏡面に近い
  vinyl += warm * (1. - grooved) * .005 * sky;
  float rim = smoothstep(.984, .992, r);
  vinyl += warm * rim * (.03 + .10 * core);
  float shaded = uArmK > 0. ? armDistance(vW, uKeyDir) : 9.;
  if (uArmK > 0.) {
    float sh = 1. - smoothstep(.012, .075, shaded);
    float rf = r > .4 ? 1. - smoothstep(.010, .026, armDistance(vW, R)) : 0.;
    vinyl *= 1. - .62 * sh * uArmK;
    vinyl += warm * rf * uArmK * .035 * smoothstep(.40, .44, r);
  }
  // CD からレコードへ: 混色すると濁るので、外周から溝を刻む線が内側へ走る
  float cut = mix(1.1, .1, uVinyl);
  float edge = (r - cut) / .022;
  vec3 col = mix(cd, vinyl, smoothstep(-1., 1., edge));
  col += (warm * .5 + fan) * exp(-edge * edge) * .9 * step(.001, uVinyl) * step(uVinyl, .999);

  // --- レーベル（盤と一緒に回るのはここだけ） ---
  float inLabel = 1. - smoothstep(${LABEL_R.toFixed(3)} - px, ${LABEL_R.toFixed(3)} + px * .5, r);
  inLabel *= mix(smoothstep(.19, .19 + px, r), 1., smoothstep(.78, 1., uVinyl));
  if (inLabel > 0.) {
    vec3 paper = uLabelOn > .5 ? texture2D(tLabel, vP / ${LABEL_R.toFixed(3)} * .5 + .5).rgb : vec3(.62, .58, .50);
    float lit = mix(.92, .74 + .2 * max(dot(N, uKeyDir), 0.), uVinyl);
    lit *= 1. - .5 * uArmK * (1. - smoothstep(.012, .09, shaded));
    vec3 lab = paper * lit * mix(vec3(1.), warm, .55) + warm * core * .018;
    lab *= 1. - .45 * smoothstep(${LABEL_R.toFixed(3)} - .006, ${LABEL_R.toFixed(3)}, r); // 盤との段差
    lab *= mix(1., .55, (1. - smoothstep(hole, hole + .016, r)));
    col = mix(col, lab, inLabel);
  }
  col = applyMirror(col, vW);
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`;

const armUniforms = () => ({
  uArm: { value: Array.from({ length: ARM_POINTS }, () => new Vector3(0, 50, 0)) },
  uArmK: { value: 0 },
  uKeyDir: { value: new Vector3(-0.35, 0.85, 0.4).normalize() },
});

/** vinyl: 0=CD, 1=レコード。棚の覗き盤は 1 つのマテリアルを全スロットで共有できる */
export function createDiscMaterial(vinyl = 0) {
  return new ShaderMaterial({
    uniforms: { ...roomUniforms, ...armUniforms(), uVinyl: { value: vinyl }, uLabelOn: { value: 0 }, tLabel: { value: null } },
    vertexShader, fragmentShader, side: DoubleSide,
  });
}

/** ジャケットから出てくる主役の盤 */
export function createDisc() {
  const material = createDiscMaterial();
  const geometry = new CylinderGeometry(CASE.R, CASE.R, CASE.R * THICK, 144).rotateX(Math.PI / 2).translate(0, 0, -CASE.R * THICK / 2); // 原点は上面の中心
  const u = material.uniforms;
  return {
    mesh: new Mesh(geometry, material),
    material,
    setVinyl(k: number) { u.uVinyl.value = k; },
    setLabel(texture: Texture) { u.tLabel.value = texture; u.uLabelOn.value = 1; },
    /** アームの影と映り込み。points は deck.armPoints（ワールド座標）、k は濃さ */
    setArm(points: Vector3[], k: number, keyDir: Vector3) {
      points.forEach((p, i) => u.uArm.value[i].copy(p));
      u.uArmK.value = k;
      u.uKeyDir.value.copy(keyDir);
    },
  };
}

/** センターレーベル: 上に表紙、下に帯色の紙。書名・著者・レーベルを刷る */
export function drawLabel(item: Item, cover?: HTMLCanvasElement): CanvasTexture {
  const S = 768;
  const C = S / 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d')!;
  const [paper, ink] = paperOf(item);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, S, S);

  const split = S * 0.535; // 表紙と紙の境
  if (cover) {
    const { width: w, height: h } = cover;
    const k = Math.max(S / w, split / h);
    const sh = split / k;
    // 縦長の表紙は書名が上寄りに多いので、少し上を残す
    ctx.drawImage(cover, (w - S / k) / 2, Math.max(0, (h - sh) * 0.3), S / k, sh, 0, 0, S, split);
  } else {
    // 表紙を描き終える前: 帯色の濃淡と同心円だけで組む
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, S, split); ctx.clip();
    ctx.globalAlpha = 0.16; ctx.strokeStyle = ink; ctx.lineWidth = 3;
    for (let r = 70; r < C; r += 20) { ctx.beginPath(); ctx.arc(C, C, r, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.9;
  ctx.fillRect(0, split, S, 3);
  ctx.globalAlpha = 1;

  // 円の内側に収まる幅を行ごとに求めながら組む
  const half = (y: number) => Math.sqrt(Math.max(0, (C - 30) ** 2 - (y - C) ** 2));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // 全角英数は 1 字ずつ折り返されて間延びするので半角にして組む
  const { title: name, label } = splitLabel(item.title);
  const title = name.replace(/[！-～]/g, (c) => (/[Ａ-Ｚａ-ｚ０-９．]/.test(c) ? c.normalize('NFKC') : c));
  let size = 54;
  let lines: string[];
  for (; ; size -= 4) {
    ctx.font = `600 ${size}px ${FONT.mincho}`;
    lines = wrapText(ctx, title, half(split + 34 + size * 1.24 * 2.4) * 2, 3);
    if (size <= 42 || (lines.length <= 2 && !lines.at(-1)?.endsWith('…'))) break;
  }
  let y = split + 28 + size * 0.62;
  for (const line of lines) { ctx.fillText(line, C, y); y += size * 1.24; }
  y += 6;
  ctx.font = `500 27px ${FONT.gothic}`;
  ctx.globalAlpha = 0.86;
  ctx.fillText(wrapText(ctx, item.author, half(y + 14) * 2, 1)[0] || '', C, y);
  y += 38;
  if (y < S - 58) {
    ctx.font = `500 22px ${FONT.gothic}`;
    ctx.globalAlpha = 0.66;
    ctx.fillText(wrapText(ctx, label || numberOf(item) || genreName(item.genre), half(y + 12) * 2, 1)[0] || '', C, y);
  }
  // 外周の細い刷り罫
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(C, C, C - 14, 0.13, Math.PI - 0.13); ctx.stroke();
  ctx.globalAlpha = 1;

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
