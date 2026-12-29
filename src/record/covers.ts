// ジャケットに貼る表紙。このアプリの装丁か、手元にある画像を、その場で描く。本物の表紙がまだの本は、探す順番を先にしてもらう
import { Color, SRGBColorSpace, Texture } from 'three';
import type { Item } from '../core/types.ts';
import { wish } from '../cover/real.ts';
import { needFonts } from '../cover/type.ts';
import { paint } from '../cover/view.ts';
import { paperOf } from './shared.ts';

const WIDTH = 480;
const MAX = 120;
const BUDGET = 6; // ms。1 コマのうち、表紙を描くのに使ってよい時間

export interface Cover { item: Item; canvas: HTMLCanvasElement; tex: Texture; tint: Color }

/** 表紙と帯を GPU へ送った回数。送ったコマの遅れを、画素が多すぎる重さと区別するために数える（stage.ts の resting） */
export const sent = { count: 0 };
/** CanvasTexture は作った時点で白紙を GPU へ送ってしまうので使わない */
export const textureOf = (image: HTMLCanvasElement): Texture => Object.assign(new Texture(image), { colorSpace: SRGBColorSpace, anisotropy: 8, onUpdate: () => { sent.count++; } });

/** 表紙の代表色。白地の表紙でも題字や絵の色が勝つよう、彩度で重みを付ける */
function tintOf(image: HTMLCanvasElement): Color {
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, 16, 16);
  const d = ctx.getImageData(0, 0, 16, 16).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) {
    const w = 0.04 + (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255;
    r += d[i] * w; g += d[i + 1] * w; b += d[i + 2] * w; n += w * 255;
  }
  return new Color().setRGB(r / n, g / n, b / n, SRGBColorSpace);
}

/** 同じ見た目になる表紙に、同じ文字列を返す。★やメモを変えただけでは描き直さない */
const lookOf = (item: Item) => [item.id, item.title, item.author, item.genre, item.design, item.image].join('\n');

export type Covers = ReturnType<typeof createCovers>;
/** want() に渡した順（中央に近い順）に少しずつ描き、使わなくなった古いものから捨てる。aspect は 幅 ÷ 高さ */
export function createCovers(aspect: number, onLoad: (item: Item) => void) {
  const made = new Map<string, Cover>();
  const lists = new Map<string, { items: Item[]; seen: boolean }>(); // 区画ごとに頼まれている本
  let wanted: Item[] = [];
  let hero: Item | null = null; // プレーヤーに載せる 1 冊
  let busy = false;

  async function pump() {
    if (busy) return;
    busy = true;
    let from = performance.now();
    for (let item; (item = [hero, ...wanted].find((x) => x && !made.has(lookOf(x))));) {
      const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: Math.round(WIDTH / aspect) });
      canvas.getContext('2d', { willReadFrequently: true });
      const look = lookOf(item); // 描いている間に本物の表紙が届くと、item.image はその場で書き換わる
      await paint(canvas, item);
      const tex = textureOf(canvas);
      tex.needsUpdate = true;
      made.set(look, { item, canvas, tex, tint: tintOf(canvas) });
      onLoad(item);
      if (performance.now() - from < BUDGET) continue;
      await new Promise(requestAnimationFrame);
      from = performance.now();
    }
    busy = false;
    const seen = new Set([hero, ...wanted].map((x) => x && lookOf(x)));
    for (const [look, { tex }] of made) {
      if (made.size <= Math.max(MAX, seen.size + 40)) break; // 少し前に見た本へ戻る余裕を残す
      if (seen.has(look)) continue;
      tex.dispose();
      made.delete(look);
    }
  }

  return {
    /** 描き終えた表紙。まだ無ければ null */
    get(item: Item): Cover | null {
      const look = lookOf(item), cover = made.get(look);
      if (!cover) return null;
      made.delete(look);
      made.set(look, cover);
      return cover;
    },
    /** 区画 name に並んでいる本。画面に写っている区画（seen）の本から描く */
    want(name: string, items: Item[], seen: boolean) {
      lists.set(name, { items, seen });
      wanted = [...lists.values()].sort((a, b) => +b.seen - +a.seen).flatMap((list) => list.items);
      for (const { title, author } of items) void needFonts(title + author); // 書体は先に全冊分を頼み、描くのは自分の字がそろった本から
      if (seen) wish(items.map(({ id }) => id));
      void pump();
    },
    /** 他より先に描く 1 冊を決める */
    request(item: Item | null) { hero = item; if (item) wish([item.id]); void pump(); },
    tintOf: (item: Item): Color => made.get(lookOf(item))?.tint ?? new Color(paperOf(item)[0]),
  };
}
