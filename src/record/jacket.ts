// 日本盤 CD のジュエルケース: 左ヒンジ、縦書きの帯、表紙、透明プラの艶、右から覗く盤
import { BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, ShaderMaterial, type Texture } from 'three';
import { splitLabel } from '../core/text.ts';
import { genreName, type Item } from '../core/types.ts';
import { textureOf, type Covers } from './covers.ts';
import { CASE, FONT, ROOM_GLSL, drawVertical, numberOf, paperOf, roomUniforms } from './shared.ts';
import { createDiscMaterial, discGeometry } from './disc.ts';

// 正面の割付け（一辺 2 の座標）: 縁 | ヒンジ | 帯 | 表紙 | 縁
const EDGE = 0.03;
const HINGE = 0.15;
const OBI = 0.465;
const ART_W = CASE.S - EDGE - OBI;
const ART_H = CASE.S - EDGE * 2;
export const ART_ASPECT = ART_W / ART_H;
const OBI_H = 1024;
const PX = OBI_H / ART_H;
const SPINE_PX = Math.round(CASE.D * PX);
const OBI_PX = Math.round((OBI - HINGE) * PX);

/* ---------- 帯 ---------- */

/** 縦書きの段分け。できるだけ空白や約物のあとで折る */
function splitColumns(ctx: CanvasRenderingContext2D, text: string, size: number, height: number, max: number): string[] {
  const cells = text.match(/[A-Za-z0-9À-ɏ.,'&%!?+#/]+|[\s\S]/gu) || [];
  const cost = (c: string) => (c.length > 2 ? ctx.measureText(c).width + size * 0.12 : /\s/.test(c) ? size * 0.45 : size * 1.06);
  const cols: string[] = [];
  let i = 0;
  while (i < cells.length && cols.length < max) {
    if (cols.length === max - 1) { cols.push(cells.slice(i).join('').trim()); break; }
    let h = 0, j = i;
    while (j < cells.length && h + cost(cells[j]) <= height) h += cost(cells[j++]);
    if (j === i) j++;
    if (j < cells.length) {
      const from = i + Math.ceil((j - i) * 0.55);
      const breaks: number[] = [];
      for (let k = j; k > from; k--) if (/[\s」』）)、。！？!?―—:：]/.test(cells[k - 1])) breaks.push(k);
      // 約物が無ければ、ひらがなから漢字・カタカナへ変わる文節の頭で折る
      for (let k = j; k > from; k--) if (/[ぁ-ん]/.test(cells[k - 1]) && /[一-鿿々ァ-ヶ「『]/.test(cells[k])) breaks.push(k);
      j = breaks[0] ?? j;
      while (j > i + 1 && /[ー、。」』）)っゃゅょッャュョ]/.test(cells[j])) j--;
    }
    cols.push(cells.slice(i, j).join('').trim());
    i = j;
  }
  return cols.filter(Boolean);
}

function drawObi(ctx: CanvasRenderingContext2D, item: Item): void {
  const [paper, ink] = paperOf(item), { title, label } = splitLabel(item.title);
  const author = item.authors.join('\u3000');
  const W = SPINE_PX + OBI_PX;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, OBI_H);
  ctx.fillStyle = ink;

  // 背
  ctx.font = `600 27px ${FONT.mincho}`;
  drawVertical(ctx, title, SPINE_PX / 2, 40, 27, 660);
  ctx.font = `400 20px ${FONT.gothic}`;
  drawVertical(ctx, author, SPINE_PX / 2, 742, 20, 250);

  // 表: 右の段から書名、左端に著者
  const x0 = SPINE_PX;
  const top = 40, foot = 128, height = OBI_H - top - foot - 22;
  ctx.font = `600 54px ${FONT.mincho}`;
  const one = splitColumns(ctx, title, 54, height, 2);
  if (one.length === 1) drawVertical(ctx, one[0], x0 + OBI_PX - 58, top, 54, height);
  else {
    ctx.font = `600 43px ${FONT.mincho}`;
    splitColumns(ctx, title, 43, height, 2).forEach((t, i) => drawVertical(ctx, t, x0 + OBI_PX - 33 - i * 53, top, 43, height));
  }
  ctx.font = `500 26px ${FONT.gothic}`;
  drawVertical(ctx, author, x0 + 27, top + 4, 26, height - 10);

  // 下: レーベルと品番
  ctx.globalAlpha = 0.45;
  ctx.fillRect(x0 + 13, OBI_H - foot, OBI_PX - 26, 1.5);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const cx = x0 + OBI_PX / 2, w = OBI_PX - 24;
  ctx.font = `600 24px ${FONT.gothic}`;
  const number = numberOf(item), maker = label || (number ? '' : genreName(item.genre));
  if (maker) ctx.fillText(maker, cx, OBI_H - (number ? 78 : 58), w);
  ctx.font = `400 24px ${FONT.gauge}`;
  if (number) ctx.fillText(number, cx, OBI_H - (maker ? 38 : 58), w);
}

/* ---------- ケース ---------- */

// 正面=0 背=1 その他の側面=2 裏=3 を頂点属性で持ち、1 回の描画で済ませる
const caseGeometry = (() => {
  const s = CASE.S / 2, d = CASE.D / 2;
  const faces: [face: number, normal: number[], ...corners: number[][]][] = [
    [0, [0, 0, 1], [-s, -s, d], [s, -s, d], [s, s, d], [-s, s, d]],
    [1, [-1, 0, 0], [-s, -s, -d], [-s, -s, d], [-s, s, d], [-s, s, -d]],
    [2, [1, 0, 0], [s, -s, d], [s, -s, -d], [s, s, -d], [s, s, d]],
    [2, [0, 1, 0], [-s, s, d], [s, s, d], [s, s, -d], [-s, s, -d]],
    [2, [0, -1, 0], [-s, -s, -d], [s, -s, -d], [s, -s, d], [-s, -s, d]],
    [3, [0, 0, -1], [s, -s, -d], [-s, -s, -d], [-s, s, -d], [s, s, -d]],
  ];
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], face: number[] = [], idx: number[] = [];
  faces.forEach(([f, n, ...v], i) => {
    v.forEach((p) => { pos.push(...p); nor.push(...n); face.push(f); });
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    idx.push(...[0, 1, 2, 0, 2, 3].map((k) => k + i * 4));
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('aFace', new Float32BufferAttribute(face, 1));
  g.setIndex(idx);
  return g;
})();

const VERT = /* glsl */ `
${ROOM_GLSL}
attribute float aFace;
varying vec2 vUv; varying vec3 vW, vN; varying float vFace;
void main() {
  vUv = uv; vFace = aFace;
  vec3 p = position;
  // 鏡像は床から MIRROR_DEPTH で消えるので、見えない上側は塗らない
  if (determinant(mat3(modelMatrix)) < 0.) {
    float top = MIRROR_DEPTH / length(modelMatrix[1].xyz);
    p.y = min(p.y, top - ${(CASE.S / 2).toFixed(1)});
    vUv.y = min(vUv.y, top / ${CASE.S.toFixed(1)});
  }
  vec4 w = modelMatrix * vec4(p, 1.);
  vW = w.xyz;
  vN = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
uniform sampler2D tCover, tObi;
uniform vec3 uPaper, uBlank;
uniform float uFade, uObiOn, uShade;
varying vec2 vUv; varying vec3 vW, vN; varying float vFace;
${ROOM_GLSL}
const float SPINE = ${(SPINE_PX / (SPINE_PX + OBI_PX)).toFixed(4)};
float line(float x, float at, float w) { return 1. - smoothstep(0., w, abs(x - at)); }

void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), R = reflect(-V, N);
  float fres = pow(1. - clamp(dot(N, V), 0., 1.), 5.);
  // 床に映る像は、床から離れるほどぼける
  float blur = clamp(-vW.y, 0., 1.) * 2.3;
  vec3 lamp = mix(uGlow, vec3(1.), .55);
  vec3 col, plastic = mix(vec3(.030, .026, .024), vec3(.50, .50, .49), uLight);
  float gloss = 1.;

  if (vFace < .5) {
    vec2 p = vUv * 2.;
    float aa = fwidth(p.x) + 1e-4, ay = fwidth(p.y) + 1e-4;
    float e = min(min(p.x, 2. - p.x), min(p.y, 2. - p.y));

    // ヒンジ側のトレイ: 半透明の樹脂に細かなリブ
    float rib = .5 + .5 * cos((p.x - ${EDGE.toFixed(3)}) * 6.2832 / .0176);
    rib = mix(rib, .5, smoothstep(.004, .012, aa));
    vec3 tray = mix(vec3(.010), vec3(.115, .112, .108), rib * rib) * mix(1., 2.1, uLight);
    tray += lamp * .16 * line(p.x, .052, .012) * mix(.5, 1., uLight);
    col = tray;

    // 帯
    vec2 q = vec2((p.x - ${HINGE.toFixed(3)}) / ${(OBI - HINGE).toFixed(3)}, (p.y - ${EDGE.toFixed(3)}) / ${ART_H.toFixed(3)});
    vec3 obi = mix(uPaper, texture2D(tObi, vec2(SPINE + q.x * (1. - SPINE), q.y), blur - .35).rgb, uObiOn);
    obi *= .97 + .03 * smoothstep(0., .1, q.x);
    col = mix(col, obi, smoothstep(${HINGE.toFixed(3)} - aa, ${HINGE.toFixed(3)} + aa, p.x));

    // 表紙
    vec2 a = vec2((p.x - ${OBI.toFixed(3)}) / ${ART_W.toFixed(4)}, q.y);
    vec3 art = mix(uBlank, texture2D(tCover, a, blur - .35).rgb, uFade);
    // 帯の紙厚が落とす影
    art *= mix(.55, 1., smoothstep(0., .022, p.x - ${OBI.toFixed(3)}));
    col = mix(col, art, smoothstep(${OBI.toFixed(3)} - aa, ${OBI.toFixed(3)} + aa, p.x));

    // 冊子を押さえる 4 つのツメ
    vec2 t = vec2(abs(abs(p.x - 1.215) - .42) / .085, min(p.y, 2. - p.y) / .062);
    float tab = 1. - smoothstep(.86, 1., length(t));
    float rim = smoothstep(.72, .9, length(t)) * tab;
    col = mix(col, col * .86 + lamp * mix(.030, .075, uLight), tab * .8) + lamp * rim * .10;

    // 透明な縁。天井の灯りで上辺が光り、下辺は沈む
    float inner = smoothstep(${EDGE.toFixed(3)} - aa, ${EDGE.toFixed(3)} + aa, e);
    vec3 rimCol = plastic + lamp * (.05 + .55 * line(e, .004, max(.006, aa * 1.2)) + .16 * line(e, ${EDGE.toFixed(3)}, max(.005, aa)));
    rimCol *= mix(.45, 1.15, smoothstep(0., 2., p.y));
    col = mix(rimCol, col, inner);

    // 天窓の映り込み。見る角度で滑る
    float u = R.y - R.x * .62;
    float pane = smoothstep(.0, .006 + aa * .15, u - .004) * (1. - smoothstep(.02, .22, u));
    float slit = smoothstep(.0, .004 + aa * .15, u + .022) * (1. - smoothstep(-.012, -.006, u));
    float sweep = exp(-sq((abs(R.x) - .52) / .13)) * .55;
    col = col * (1. - .05 * pane) + lamp * (pane * .062 + slit * .04 + sweep * .13) * mix(.85, 1.15, uLight) * inner;
  } else if (vFace < 1.5) {
    vec3 obi = mix(uPaper, texture2D(tObi, vec2(vUv.x * SPINE, vUv.y), blur - .3).rgb, uObiOn);
    float e = min(vUv.x, 1. - vUv.x);
    col = mix(plastic + lamp * .22, obi, smoothstep(.02, .09, e)) * .9;
  } else if (vFace > 2.5) {
    // 裏: 帯と同じ色の紙の中央に、表と同じ絵を小さく刷る
    vec2 a = vec2((vUv.x - .5) / ${(ART_ASPECT * 0.8).toFixed(4)} + .5, (vUv.y - .5) / .8 + .5);
    vec2 w = fwidth(a), b = smoothstep(vec2(0.), w, a) * smoothstep(vec2(0.), w, 1. - a);
    vec3 art = mix(uBlank, texture2D(tCover, a, blur - .35).rgb, uFade);
    float e = min(min(vUv.x, 1. - vUv.x), min(vUv.y, 1. - vUv.y));
    col = mix(plastic + lamp * .22, mix(uPaper * .62, art, b.x * b.y), smoothstep(.008, .02, e)) * .8;
  } else {
    // 側面の樹脂: 前後の縁だけ光を拾う
    float e = min(vUv.x, 1. - vUv.x), f = min(vUv.y, 1. - vUv.y);
    float k = N.y > .5 ? min(vUv.y, 1. - vUv.y) : e;
    col = plastic * 1.5 + lamp * (.42 * (1. - smoothstep(0., .22, k)) + .10 * line(k, .42, .08)) * mix(.6, 1., uLight);
  }
  // 明るい部屋では、脇のジャケットもあまり暗く沈まない
  col = col * mix(uShade, pow(max(uShade, 0.), .5), uLight) + lamp * fres * .30 * mix(.5, 1., uLight);
  gl_FragColor = vec4(applyMirror(col, vW), 1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb += dither(gl_FragCoord.xy);
}`;

let peekMaterial: ShaderMaterial | null = null;

interface Sheet { ctx: CanvasRenderingContext2D; tex: Texture }
const spare: Sheet[] = []; // 使い終わった帯の紙。1 枚 1MB ほどあるので、ジャケットの間で使い回す
function sheet(): Sheet {
  const used = spare.pop();
  if (used) return used;
  const canvas = Object.assign(document.createElement('canvas'), { width: SPINE_PX + OBI_PX, height: OBI_H });
  return { ctx: canvas.getContext('2d', { willReadFrequently: true })!, tex: textureOf(canvas) };
}

export type Jacket = ReturnType<typeof createJacket>;
export function createJacket(covers: Covers) {
  let held: Sheet | null = null; // 刷った帯
  const u = {
    ...roomUniforms,
    tCover: { value: null as Texture | null }, tObi: { value: null as Texture | null },
    uPaper: { value: new Color() }, uBlank: { value: new Color() },
    uFade: { value: 0 }, uObiOn: { value: 0 }, uShade: { value: 1 },
  };
  const material = new ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG });
  const silver = peekMaterial ??= createDiscMaterial();
  const part = (): [Group, Mesh] => {
    const g = new Group();
    const disc = new Mesh(discGeometry, silver);
    disc.position.x = CASE.PEEK;
    g.add(new Mesh(caseGeometry, material), disc);
    return [g, disc];
  };
  const [object, disc] = part();
  const [mirror, mirrorDisc] = part();
  let bound: Texture | null = null;
  let fresh = true; // 本を替えた直後で、まだ何も見せていない

  const jacket = {
    object, mirror, disc, mirrorDisc, item: null as Item | null,
    /** 帯が、まだ刷れていない */
    get blank(): boolean { return !!jacket.item && !u.uObiOn.value; },
    setItem(item: Item | null) {
      if (jacket.item === item) return;
      jacket.item = item;
      bound = null;
      fresh = true;
      u.uObiOn.value = u.uFade.value = 0;
      u.tCover.value = u.tObi.value = null;
      if (held) spare.push(held);
      held = null;
      if (!item) return;
      u.uPaper.value.set(paperOf(item)[0]);
      u.uBlank.value.copy(u.uPaper.value).multiplyScalar(0.72);
    },
    /** 帯を刷る */
    print() {
      if (!jacket.item) return;
      held = sheet();
      drawObi(held.ctx, jacket.item);
      held.tex.needsUpdate = true;
      u.tObi.value = held.tex;
      u.uObiOn.value = 1;
    },
    /** 描き終えた表紙を、無地の紙の上に重ねる。貼ったら true。はじめから描いてあった表紙はフェードさせない */
    bind(instant: boolean): boolean {
      const tex = jacket.item && covers.get(jacket.item)?.tex;
      instant ||= fresh;
      fresh = false;
      if (!tex || tex === bound) return false;
      u.tCover.value = bound = tex;
      if (instant) u.uFade.value = 1;
      return true;
    },
    /** 手前から順に塗り、隠れる部分の計算を GPU に省かせる */
    setOrder(n: number) { for (const g of [object, mirror]) g.children.forEach((m, i) => { m.renderOrder = n + i * 0.5; }); },
    setShade(k: number) { u.uShade.value = k; },
    /** 盤の覗き量。0=脇のジャケット 1=中央（CASE.PEEK）2=ホバーで引き出した状態 */
    setPeek(k: number) {
      disc.position.x = mirrorDisc.position.x = CASE.PEEK + (k - 1) * (k < 1 ? 0.1 : 0.2);
      disc.visible = mirrorDisc.visible = k > -1.95; // ケースに納まり切ったら描かない
    },
    sync() {
      mirror.position.copy(object.position);
      mirror.quaternion.copy(object.quaternion);
      mirror.scale.copy(object.scale);
    },
    /** 表紙のフェード。動いていれば true */
    update(dt: number): boolean {
      if (!bound || u.uFade.value >= 1) return false;
      u.uFade.value = Math.min(1, u.uFade.value + dt * 4.5);
      return true;
    },
  };
  return jacket;
}
