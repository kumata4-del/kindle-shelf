import { prefs } from '../core/prefs.ts';
import { store } from '../core/store.ts';
import { WEB_COVER, type Item, type Look } from '../core/types.ts';
import { contrast } from './palette.ts';
import { wish } from './real.ts';

/*
 * 本物の表紙の絵から、その本らしい背の色を拾う。背表紙の写真はどこにも無いので、表紙の色だけを借りる。
 * 表紙を 24×36 の升に縮め、近い色をまとめて、広い色を選ぶ。色の近さは、目で見た近さに合う OKLab で測る。
 */

const [W, H] = [24, 36];
type Lab = [l: number, a: number, b: number];
/** 近い色のかたまり。n は升の数 */
interface Patch { at: Lab; n: number }

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gamma = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
export function toLab(red: number, green: number, blue: number): Lab {
  const [r, g, b] = [red, green, blue].map((v) => linear(v / 255)) as Lab;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function toHex([L, a, b]: Lab): string {
  const [l, m, s] = [L + 0.3963377774 * a + 0.2158037573 * b, L - 0.1055613458 * a - 0.0638541728 * b, L - 0.0894841775 * a - 1.291485548 * b].map((v) => v ** 3) as Lab;
  return `#${[4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((v) => Math.round(255 * Math.min(1, Math.max(0, gamma(Math.max(0, v))))).toString(16).padStart(2, '0')).join('')}`;
}
const chroma = ([, a, b]: Lab) => Math.hypot(a, b);
const apart = (one: Lab, other: Lab) => Math.hypot(one[0] - other[0], one[1] - other[1], one[2] - other[2]);
const blend = (one: Lab, other: Lab, t: number) => one.map((v, i) => v + (other[i]! - v) * t) as Lab;

/** 升の色をまとめる。weigh は、その升を何升ぶんに数えるか */
function gather(data: ArrayLike<number>, weigh: (x: number, y: number) => number): Patch[] {
  const patches: Patch[] = [];
  for (let i = 0; i < W * H; i++) {
    const n = weigh(i % W, Math.floor(i / W));
    if (!n) continue;
    const at = toLab(data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!);
    const near = patches.reduce<Patch | null>((best, one) => (apart(one.at, at) < apart(best?.at ?? [9, 9, 9], at) ? one : best), null);
    if (near && apart(near.at, at) < 0.085) {
      near.n += n;
      near.at = blend(near.at, at, n / near.n);
    } else patches.push({ at, n });
  }
  return patches;
}
/** 広くて、少しでも色味のあるかたまりを選ぶ */
const widest = (patches: Patch[], fond = 1) => patches.reduce<Patch | undefined>((best, one) => (one.n * (1 + chroma(one.at) * fond) > (best ? best.n * (1 + chroma(best.at) * fond) : 0) ? one : best), undefined);

/** 布や紙に見える色へ整える。蛍光色は鎮め、真っ白は紙の白に、真っ黒は墨に、泥のような中間の茶は革の色に寄せる */
function calm([l, a, b]: Lab): Lab {
  const c = Math.hypot(a, b);
  if (l > 0.86 && c < 0.035) return [Math.min(0.945, l), 0.003, 0.022];
  const hue = Math.atan2(b, a);
  const mud = l > 0.36 && l < 0.66 && c > 0.012 && c < 0.075 && hue > 0.8 && hue < 2.3;
  const rich = mud ? c * 1.25 : c > 0.1 ? Math.min(0.14, 0.1 + (c - 0.1) * 0.5) : c;
  const bright = 0.92 - Math.min(1, Math.max(0, (c - 0.08) / 0.08)) * 0.17; // 鮮やかな色ほど、明るさも抑える
  return [Math.min(bright, Math.max(0.25, mud ? l - 0.08 : l)), Math.cos(hue) * rich, Math.sin(hue) * rich];
}

export const IVORY = '#fbf4e4', SUMI = '#1f1813', GOLD = '#e5c37e';
/** 文字の色と、それが読める濃さまで明るさをずらした地。4.5（WCAG の AA）に、背の陰のぶんの余裕を足す */
const LEGIBLE = 5.4;
function set(cloth: Lab, gold = false): { at: Lab; base: string; ink: string } {
  const light = contrast(toHex(cloth), IVORY) >= contrast(toHex(cloth), SUMI);
  let at = cloth;
  while (contrast(toHex(at), light ? IVORY : SUMI) < LEGIBLE) at = [at[0] + (light ? -0.01 : 0.01), at[1], at[2]];
  const base = toHex(at);
  return { at, base, ink: !light ? SUMI : gold && contrast(base, GOLD) >= LEGIBLE ? GOLD : IVORY };
}

/** 24×36 の升（RGBA）から背の色を決める。まとまった色が無い絵（砂嵐、読み取りを拒まれた canvas）なら null */
export function readLook(data: ArrayLike<number>): Omit<Look, 'image'> | null {
  if (data.length < W * H * 4 || data[3] !== 255) return null;
  const all = gather(data, () => 1);
  if (widest(all)!.n < W * H * 0.06) return null;
  // 地は、背とつながる左の端を重く見る。下の 3 割は帯のことが多いので、別に見る
  const foot = Math.round(H * 0.72);
  const cloth = widest(gather(data, (x, y) => (y >= foot ? 0 : x < 3 ? 4 : 1)), 2)!.at;
  const share = (at: Lab, reach = 0.085) => all.reduce((sum, one) => sum + (apart(one.at, at) < reach ? one.n : 0), 0) / (W * H);
  const golden = all.some(({ at }) => at[0] > 0.62 && at[2] > 0.07 && Math.abs(at[1]) < 0.06 && share(at) > 0.02);
  const { at, base, ink } = set(calm(cloth), golden);

  const strip = widest(gather(data, (_, y) => Number(y >= foot)).filter(({ at: one, n }) => n >= W * (H - foot) * 0.2 && apart(one, cloth) > 0.13), 3);
  const obi = strip && set(calm(strip.at));
  const banded = obi && apart(obi.at, at) > 0.1;

  // 線は、地から離れた、いちばん鮮やかな色。目立たなければ文字の色を薄めて使う
  const vivid = all.filter(({ at: one, n }) => n >= W * H * 0.015 && apart(one, cloth) > 0.15).sort((a, b) => (chroma(b.at) + 0.03) * b.n ** 0.4 - (chroma(a.at) + 0.03) * a.n ** 0.4)[0];
  const thread = vivid && toHex(calm(vivid.at));
  const line = thread && contrast(thread, base) > 1.5 ? thread : toHex(blend(at, toLab(...rgb(ink)), 0.5));

  const head = calm(widest(gather(data, (_, y) => Number(y < H * 0.14)))!.at);
  // 上の端の色は、書名の下にもかかる。読めなくなるほどは混ぜない
  const top = [0.8, 0.5, 0.25, 0].map((t) => toHex(blend(at, head, t))).find((color) => contrast(color, ink) >= 5)!;
  return { base, ink, top, line, band: banded ? obi.base : '', bandInk: banded ? obi.ink : '' };
}
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Lab;

let pen: CanvasRenderingContext2D | null = null;
/** 表紙の絵を小さく描いて、色を読む。壊れた画像や、読み取りを拒むブラウザでは null */
export async function lookOf(cover: Blob): Promise<Omit<Look, 'image'> | null> {
  try {
    const image = await createImageBitmap(cover, { resizeWidth: W, resizeHeight: H, resizeQuality: 'medium' });
    pen ??= Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d', { willReadFrequently: true })!;
    pen.fillStyle = '#fff'; // 透けた画像の地が黒くならないように
    pen.fillRect(0, 0, W, H);
    pen.drawImage(image, 0, 0, W, H);
    image.close();
    return readLook(pen.getImageData(0, 0, W, H).data);
  } catch {
    return null;
  }
}

// --- 本棚の本へ、手分けして色を付ける。画面の本が先で、残りは書斎を開いているあいだに少しずつ
const BATCH = 50; // この間隔（ミリ秒）で、たまった分をまとめてしまい、棚に映す
let queue: Item[] = [];
let busy = 0;
let ready = new Map<string, Look>();
let tell = (_ids: ReadonlySet<string>): void => {};
/** 本ごとに、最後に頼んだ表紙。拾っている途中か、拾えなかったものなので、もう頼まない。拾えたら外す。消して取り込み直した本も、また拾えるように */
const seen = new Map<string, string>();
let library = store.library;
store.onChange(() => {
  if (store.library === library) return;
  library = store.library;
  seen.clear(); // 本棚を開き直すあいだは、どの表紙も読めない。そのとき付いた印を残さない
});
const bare = (item: Item) => item.image !== '' && !store.look(item) && seen.get(item.id) !== item.image;

/** 書斎の棚にいま置いてある本を、見えている順に渡す。前に頼んだ分とは入れ替わる。色が付いたら done に知らせる */
export function dress(items: Item[], done: (ids: ReadonlySet<string>) => void): void {
  tell = done;
  wish(items.filter(({ image }) => !image).map(({ id }) => id)); // 本物の表紙がまだなら、先に探してもらう
  queue = items.filter(bare);
  pump();
}
function pump(): void {
  while (busy < 4) {
    // 画面の外の本は 2 冊ずつ。3D を見ているあいだは休む
    const item = queue.shift() ?? (busy < 2 && prefs.view === 'study' ? store.items.find(bare) : undefined);
    if (!item) return;
    if (bare(item)) void learn(item);
  }
}
async function learn(item: Item): Promise<void> {
  const { id, image } = item;
  seen.set(id, image);
  busy++;
  const cover = await store.cover(id, image === WEB_COVER).catch(() => null);
  const look = cover && await lookOf(cover);
  busy--;
  // 保存領域が、ほかのタブの都合で閉じた。続けても同じなので、次に頼まれたときにやり直す
  if (cover === null) return void seen.delete(id);
  if (store.get(id)?.image !== image) seen.delete(id); // 拾うあいだに、表紙が替わった。新しい表紙の色を、古い色で消さない
  else if (look) {
    if (!ready.size) setTimeout(flush, BATCH);
    ready.set(id, { ...look, image });
  }
  pump();
}
function flush(): void {
  const looks = ready;
  ready = new Map();
  store.keepLooks(looks);
  for (const id of looks.keys()) seen.delete(id);
  tell(new Set(looks.keys()));
}
