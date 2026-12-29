import { store } from '../core/store.ts';
import { WEB_COVER, type Item } from '../core/types.ts';
import { drawCover } from './draw.ts';
import { MAX_SIDE } from './image.ts';
import { wish } from './real.ts';
import { needFonts } from './type.ts';

const LIMIT = 80;
const images = new Map<string, Promise<ImageBitmap | null>>();

/** 縮めずにしまった画像は、開くと大きすぎることがある。80 枚を抱えても、メモリを食いつぶさないように縮める */
async function open(blob: Blob): Promise<ImageBitmap> {
  const image = await createImageBitmap(blob);
  const scale = MAX_SIDE / Math.max(image.width, image.height);
  if (scale >= 1) return image;
  const small = await createImageBitmap(image, { resizeWidth: Math.max(1, Math.round(image.width * scale)), resizeHeight: Math.max(1, Math.round(image.height * scale)), resizeQuality: 'high' });
  image.close();
  return small;
}

/** 表紙にする画像。版（image）が変わったら読み直す */
function imageOf(item: Item): Promise<ImageBitmap | null> {
  const key = `${store.library}/${item.id}/${item.image}`;
  const known = images.get(key);
  if (known) {
    images.delete(key);
    images.set(key, known); // 最近使った順に並べ直す
    return known;
  }
  const made = store.cover(item.id, item.image === WEB_COVER).then((blob) => (blob ? open(blob) : null)).catch(() => null);
  images.set(key, made);
  void made.then((image) => image ?? images.delete(key)); // 読めなかったことは覚えず、次に描くときにもう一度読む
  if (images.size > LIMIT) images.delete(images.keys().next().value!);
  return made;
}

const latest = new WeakMap<HTMLCanvasElement, symbol>();

/** 書体と画像がそろってから 1 度だけ描く。描けたら true。待つあいだに別の本を頼まれたら、描かずに false */
export async function paint(canvas: HTMLCanvasElement, item: Item): Promise<boolean> {
  const turn = Symbol();
  latest.set(canvas, turn);
  const fonts = needFonts(`${item.title}${item.author}…`);
  if (!fonts && !item.image) {
    drawCover(canvas, item);
    return true;
  }
  const [image] = await Promise.all([item.image ? imageOf(item) : null, fonts]);
  if (latest.get(canvas) !== turn) return false;
  drawCover(canvas, item, image);
  return true;
}

/** 画面に置く表紙。width は CSS の幅で、高さは本の表紙の比（1:1.43）。本物の表紙がまだなら、先に探してもらう */
export function coverCanvas(item: Item, width: number, ratio = 1.43): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const scale = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(width * ratio * scale));
  canvas.setAttribute('aria-hidden', 'true');
  void paint(canvas, item);
  wish([item.id]);
  return canvas;
}
