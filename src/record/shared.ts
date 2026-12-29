// 3D シーン全体で共有する寸法・配色・文字組み
import { Color, Vector2, Vector3, Vector4 } from 'three';
import { hash, splitLabel } from '../core/text.ts';
import type { Item } from '../core/types.ts';

/** ジュエルケースの一辺・厚み・盤の半径・右端から覗く量（ワールド単位） */
export const CASE = { S: 2, D: 0.1, R: 0.94, PEEK: 0.3 };
export const FOV = 28;
/** ターンテーブルはカバーフローと同じカウンターの手前に置いてある（棚を見ている間は画角の外） */
export const DECK_POS = new Vector3(0, 0, 6.2);

export const FONT = {
  mincho: '"Yu Mincho","YuMincho","Hiragino Mincho ProN","Noto Serif JP","Noto Serif CJK JP",serif',
  gothic: '"Yu Gothic UI","Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",system-ui,sans-serif',
  gauge: '"Bahnschrift","DIN Alternate","Roboto Condensed","Helvetica Neue",sans-serif',
};

export const THEMES = {
  // ミッドナイト・リスニングバー: 漆黒 × 真鍮 × アンバー灯
  dark: { light: 0, wall: '#5d4a38', glow: '#ffba70', floorNear: '#120c09', floorFar: '#060403' },
  // ギャラリー: 漆喰 × 研ぎ出しの石
  light: { light: 1, wall: '#d8d4cd', glow: '#fff3e0', floorNear: '#c4bfb6', floorFar: '#b3ada3' },
};

/** 床の色と、床への映り込み。シーン内の全シェーダがこの uniform を共有する */
export const roomUniforms = {
  uWall: { value: new Color() },
  uFloorNear: { value: new Color() },
  uFloorFar: { value: new Color() },
  uGlow: { value: new Color() },
  uAmb: { value: new Color('#6a5a4a') }, // 中央ジャケットの色（リニア）
  uAmbK: { value: 0.05 },
  uMirror: { value: 0.42 }, // 映り込みの強さ
  uLight: { value: 0 }, // 0=dark 1=light
  uDeck: { value: new Vector4(0, 0, 0, 0) }, // ターンテーブルを照らす灯り: xyz=位置 w=強さ
  // 魅せ方ごとの大道具。w はどれも 0=無い 1=揃った（props.ts の place が毎コマ書く）
  uGallery: { value: new Vector4(0, 1, 1, 0) }, // ウォール: 最下段の棚板の上面, 段の高さ, 段数
  uPan: { value: new Vector2(0, 1) }, // 壁が横へ流れた量, 隣のジャケットとの間隔
  uSpot: { value: new Vector4(0, 0, 0, 0) }, // 選んだジャケットに当てる灯り: xy=中心
  uRing: { value: new Vector4(0, 1, 0, 0) }, // リング: 中心の z, ジャケットまでの半径, 回転角
  uCrate: { value: new Vector4(1, 1, 0, 0) }, // クレート: 半幅, 手前の z, 奥の z
  uAisle: { value: new Vector3(0, -1, 1) }, // 木箱の並び: いちばん近い箱の x, そこから左端と右端の箱までの数
  uBulb: { value: 0 }, // 壁付けの真空管
  uPixel: { value: 0.0006 }, // 1 画素が張る角度。遠くの細い線を画素より細くしないため
};

export const WALL_Z = -3.2;
/** 木箱を並べる隙間 */
export const CRATE_GAP = 0.34;
/** 壁の灯りの間隔。天井のダウンライト（dark / light）と、dark の壁に並ぶ真空管 */
export const LAMP = { dark: 3.7, light: 4.6, tube: 1.85, tubeY: 2.42 };

export const ROOM_GLSL = /* glsl */ `
uniform vec3 uWall, uFloorNear, uFloorFar, uGlow, uAmb;
uniform float uAmbK, uMirror, uLight;
uniform vec4 uDeck, uGallery, uSpot, uRing, uCrate;
uniform vec2 uPan;
uniform vec3 uAisle;
uniform float uPixel, uBulb;
float sq(float x) { return x * x; } // pow() は負の数に使えない
const float WALL_Z = ${WALL_Z.toFixed(2)};
const float MIRROR_DEPTH = .8; // この深さで床の鏡像が消える
const float CRATE_GAP = ${CRATE_GAP.toFixed(2)};
const vec2 BULB = vec2(${LAMP.tube.toFixed(2)}, ${LAMP.tubeY.toFixed(2)});
// 天井のダウンライトが壁につくる光の輪（スカラップ）
vec3 wallLight(vec3 p) {
  p.x += uPan.x;
  vec3 tint = uAmb / max(max(uAmb.r, max(uAmb.g, uAmb.b)), .05);
  vec3 sum = vec3(0.);
  // 光の輪は隣としか重ならないので、近い 2 灯だけ足す
  float pitch = mix(${LAMP.dark.toFixed(2)}, ${LAMP.light.toFixed(2)}, uLight), at = floor(p.x / pitch);
  for (int k = 0; k < 2; k++) {
    float i = at + float(k);
    vec3 v = p - vec3(i * pitch, mix(4.5, 4.7, uLight), WALL_Z + mix(.62, .85, uLight));
    float d = length(v);
    float cone = smoothstep(mix(.70, .60, uLight), .995, -v.y / d);
    float e = cone * cone * mix(34., 40., uLight) / (d * d * d);
    float side = (i * pitch - uPan.x) / 2.6; // 主役の背後の灯りほど、ジャケットの色に染まる
    sum += mix(uGlow, uGlow * tint, .16 + mix(.40, .16, uLight) * exp(-side * side)) * e;
  }
  // 壁付けの真空管のまわりに滲む琥珀色
  if (uBulb > 0.) {
    vec2 b = vec2((fract(p.x / BULB.x) - .5) * BULB.x, p.y - BULB.y);
    float d = dot(b, b);
    sum += vec3(1., .40, .09) * uBulb * (1.5 * exp(-d * 16.) + .55 * exp(-d * 2.6));
  }
  return sum;
}
// 棚板の下に仕込んだ間接照明が、1 段ずつ、ジャケット 1 枚ずつを照らす
vec3 galleryLight(vec3 p) {
  float cell = (p.y - uGallery.x) / uGallery.y + .06, row = floor(cell);
  float inside = step(-1., row) * step(row, uGallery.z - 1.);
  float under = (1. - fract(cell)) * uGallery.y;
  float lamp = .5 + .5 * cos((p.x + uPan.x) / uPan.y * 6.2832);
  return uGlow * inside * (exp(-under * 2.4) * 1.7 * mix(.45, 1., lamp) + .035);
}
vec3 wallColor(vec3 p) {
  vec3 light = wallLight(p) * mix(.42, .20, uLight);
  if (uGallery.w > 0.) light = mix(light, light * .22 + galleryLight(p) * mix(1.3, .30, uLight), uGallery.w);
  return uWall * (mix(.05, .66, uLight) + light);
}
// ターンテーブルを囲む灯り溜まり。左はライナーノーツの文字が乗るので早く落として平らに保つ
float deckPool(vec3 p) {
  if (uDeck.w <= 0.) return 0.;
  vec2 d = p.xz - uDeck.xz - vec2(.35, 0.);
  d *= vec2(d.x < 0. ? .62 : .42, .50);
  return uDeck.w * exp(-dot(d, d) * 1.5);
}
// リングの台。大きな 1 枚の盤に見立て、真鍮の象嵌とストロボ目盛りだけが回る
vec3 platter(vec3 col, vec3 p) {
  vec2 q = p.xz - vec2(0., uRing.x);
  float r = length(q), t = distance(p, cameraPosition), edge = uRing.y + 1.5;
  if (r > edge + 1.) return col;
  vec3 v = (p - cameraPosition) / t;
  vec2 n = q / max(r, .001);
  // 1 画素が台の上で覆う幅。斜めに見るほど奥行き方向へ伸びる
  float aa = t * uPixel * mix(1., 1. / max(-v.y, .05), abs(dot(n, normalize(v.xz + 1e-4))));
  float on = (1. - smoothstep(edge - aa, edge + aa, r)) * uRing.w;
  vec3 warm = mix(uGlow, vec3(1.), .25);
  // 溝: 柱の灯りを、中心を通る 1 本の筋として返す
  vec3 T = vec3(-n.y, 0., n.x), L = normalize(vec3(0., 1.9, uRing.x) - p), h = normalize(L - v);
  float th = dot(T, h), sheen = pow(max(0., 1. - th * th), 60.);
  float band = .5 + .5 * sin(r * 9.) * sin(r * 23. + 1.);
  float groove = mix(.5, .5 + .5 * sin(r * 170.), 1. - smoothstep(.008, .03, aa));
  vec3 top = mix(vec3(.0045, .0038, .0034), vec3(.036, .034, .032), uLight);
  top += warm * sheen * (.030 + .045 * band) * (.6 + .8 * groove) * mix(1., 1.8, uLight);
  top += uAmb * uAmbK * .7 * exp(-sq((r - uRing.y) / 1.4)) * max(0., n.y);
  // 柱の足元にこぼれる琥珀色
  top += vec3(1., .42, .10) * .30 * exp(-max(0., r - 1.) * 1.35) * mix(1., .55, uLight);
  // 真鍮の象嵌 3 本
  vec3 brass = mix(vec3(.36, .20, .07), vec3(.42, .27, .11), uLight);
  float shine = .30 + 1.5 * sheen + .55 * sq(max(0., n.y));
  vec3 at = abs(r - vec3(edge - .05, edge - .46, uRing.y - 1.25)) - vec3(.045, .012, .016);
  vec3 w = 1. - smoothstep(vec3(0.), vec3(max(aa, .004)), at);
  // 細い線は、画素に占める割合だけ薄くする
  w *= min(vec3(1.), vec3(.09, .024, .032) / max(aa, .001));
  top = mix(top, brass * shine, max(w.x, max(w.y, w.z)));
  // ストロボ目盛り: 2 列の点
  float a = (atan(q.x, q.y) - uRing.z) / 6.2832;
  for (int i = 0; i < 2; i++) {
    float count = i == 0 ? 216. : 200., rr = edge - (i == 0 ? .18 : .32);
    vec2 c = vec2((fract(a * count) - .5) * 6.2832 * rr / count, r - rr);
    top += warm * .34 * shine * (1. - smoothstep(.030 - aa * .5, .030 + aa, length(c))) * min(1., .045 / aa);
  }
  return mix(col, top, on);
}
// 木箱の足元の陰。箱は同じ間隔で並ぶ
float crateShade(vec3 p) {
  float pitch = uCrate.x * 2. + CRATE_GAP;
  p.x -= uAisle.x;
  vec2 d = vec2(p.x - pitch * clamp(floor(p.x / pitch + .5), uAisle.y, uAisle.z), p.z - (uCrate.y + uCrate.z) * .5);
  d = max(abs(d) - vec2(uCrate.x, (uCrate.y - uCrate.z) * .5), 0.);
  return 1. - uCrate.w * .82 * exp(-length(d) * 3.4);
}
vec3 floorColor(vec3 p) {
  // 手前の明るみは、主役の足元へ付いていく
  float d = length((p.xz - vec2(0., mix(.8, uRing.x + uRing.y, uRing.w))) * vec2(.2, .3));
  vec3 base = mix(uFloorNear, uFloorFar, smoothstep(0., 1.5, d)) + uAmb * uAmbK * exp(-d * d * 2.5);
  base += mix(vec3(.105, .056, .026), vec3(.20, .19, .17), uLight) * deckPool(p);
  // 磨いたカウンターに壁の灯りが映る
  vec3 r = normalize(p - cameraPosition);
  float f = pow(1. - clamp(-r.y, 0., 1.), 5.);
  r.y = -r.y;
  vec3 q = p + r * ((WALL_Z - p.z) / min(r.z, -.02));
  base += wallColor(q) * f * mix(.42, .16, uLight);
  if (uRing.w > 0.) base = platter(base, p);
  if (uCrate.w > 0.) base *= crateShade(p);
  return base;
}
// 床より下 (y<0) に置いた鏡像を、視線が床と交わる点の色へ溶かす
vec3 applyMirror(vec3 col, vec3 w) {
  if (w.y >= 0.) return col;
  vec3 dir = w - cameraPosition;
  vec3 hit = cameraPosition + dir * (cameraPosition.y / -dir.y);
  float near = 1. - clamp(-w.y / MIRROR_DEPTH, 0., 1.);
  float k = uMirror * near * near * smoothstep(-.01, .05, -w.y);
  // 足元の接地影
  return mix(floorColor(hit) * mix(.62, 1., smoothstep(0., .34, -w.y)), col, k);
}
// 暗いグラデーションの縞（バンディング）を散らす。sRGB へ変換した後に足す
float dither(vec2 c) { return (fract(52.9829189 * fract(dot(c, vec2(.06711056, .00583715)))) - .5) / 255.; }
`;

/** 帯の紙色 [地, 文字]。レーベルごとに決まり、レーベルの分からない本は先頭の生成り */
const PAPERS: [paper: string, ink: string][] = [
  ['#e9e4d8', '#231f1a'], ['#22304a', '#efe9dc'], ['#7c2a26', '#f6ecdc'], ['#c9a24b', '#231a0c'], ['#2f4638', '#eeeadb'],
  ['#1e1d1f', '#e6dcc6'], ['#b9c2c4', '#1f2426'], ['#5a3a57', '#f3eaee'], ['#d98f5c', '#26170d'], ['#3d6470', '#eef2ef'],
  ['#8d8467', '#191610'], ['#d7c7c0', '#2b1f1c'],
];
export function paperOf(item: Item): [paper: string, ink: string] {
  const { label } = splitLabel(item.title);
  return PAPERS[label ? 1 + (hash(label, 29) % (PAPERS.length - 1)) : 0];
}
/** 帯とライナーノーツに出す品番。ASIN か ISBN のある本だけで、書名から作った番号は見せない */
export const numberOf = (item: Item): string => (/^[\dA-Z]{10,13}$/.test(item.id) ? item.id : '');

const SIDEWAYS = /[ー〜～―—–\-－…‥「」『』（）()【】〈〉《》〔〕［］[\]＜＞<>：:；;＝=｜|→~]/;
const HANG = /[、。，．]/;
const SMALL = /[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]/;

/** 縦書き。1 列分だけ描き、入り切らなければ末尾を … にする。描いた高さを返す */
export function drawVertical(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, maxHeight: number): number {
  const pitch = size * 1.06;
  // 欧文の語は横倒し、2 桁までの数字は縦中横
  const cells = text.normalize('NFC').match(/[A-Za-z0-9À-ɏ.,'&%!?+#/]+|\s+|[\s\S]/gu) || [];
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let at = y;
  const end = y + maxHeight;
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i];
    const latin = /^[A-Za-z0-9À-ɏ.,'&%!?+#/]+$/.test(c);
    const upright = !latin || /^(\d{1,2}|[A-Z!?])$/.test(c);
    const h = /^\s+$/.test(c) ? size * 0.45 : upright ? pitch : ctx.measureText(c).width + size * 0.12;
    if (at + h > end - (i < cells.length - 1 ? pitch * 0.6 : 0)) {
      ctx.save(); ctx.translate(x, at + size * 0.35); ctx.rotate(Math.PI / 2); ctx.fillText('…', 0, 0); ctx.restore();
      at += size * 0.7;
      break;
    }
    if (h !== size * 0.45) {
      ctx.save();
      ctx.translate(x, at + h / 2);
      if (!upright || SIDEWAYS.test(c)) ctx.rotate(Math.PI / 2);
      else if (HANG.test(c)) ctx.translate(size * 0.6, -size * 0.55);
      else if (SMALL.test(c)) ctx.translate(size * 0.08, -size * 0.08);
      ctx.fillText(c, 0, 0);
      ctx.restore();
    }
    at += h;
  }
  ctx.restore();
  return at - y;
}

/** 横書きの折り返し。欧文は語の途中で切らない。maxLines を超えたら … で終える */
export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.match(/[A-Za-z0-9À-ɏ.,'’&%!?+#/-]+|\s+|[\s\S]/gu) || [];
  const lines: string[] = [];
  let line: string | null = '';
  for (let k = 0; k < words.length; k++) {
    const w = words[k];
    if (!line && /^\s+$/.test(w)) continue;
    if (line && ctx.measureText(line + w).width > maxWidth && !/^[、。，．」』）)】〉》！？!?ー]$/.test(w)) {
      const open: string = line.match(/[「『（(【〈《]+$/)?.[0] ?? ''; // 開き括弧は行末に残さず次の行へ送る
      lines.push(line.slice(0, line.length - open.length).trimEnd());
      line = open;
      if (lines.length === maxLines) { line = null; break; }
      if (/^\s+$/.test(w)) continue;
    }
    line += w;
  }
  if (line === null) {
    let last = lines[maxLines - 1];
    while (last && ctx.measureText(last + '…').width > maxWidth) last = [...last].slice(0, -1).join('');
    lines[maxLines - 1] = last + '…';
  } else if (line) lines.push(line.trimEnd());
  return lines;
}
