import { store } from '../core/store.ts';
import type { Item } from '../core/types.ts';
import { drawCover } from './draw.ts';
import { needFonts } from './type.ts';

const LIMIT = 80;
const images = new Map<string, Promise<ImageBitmap | null>>();

/** 手元の画像。版（image）が変わったら読み直す */
function imageOf(item: Item): Promise<ImageBitmap | null> {
  const key = `${store.library}/${item.id}/${item.image}`;
  const known = images.get(key);
  if (known) {
    images.delete(key);
    images.set(key, known); // 最近使った順に並べ直す
    return known;
  }
  const made = store.cover(item.id).then((blob) => (blob ? createImageBitmap(blob) : null)).catch(() => null);
  images.set(key, made);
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

/** 画面に置く表紙。width は CSS の幅で、高さは本の表紙の比（1:1.43） */
export function coverCanvas(item: Item, width: number, ratio = 1.43): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const scale = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(width * ratio * scale));
  canvas.setAttribute('aria-hidden', 'true');
  void paint(canvas, item);
  return canvas;
}

const MAX_SIDE = 1000;
/** 選んだ画像を、保存に向く大きさに縮める。読めない画像なら null */
export async function shrinkImage(file: Blob): Promise<Blob | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#fff'; // 透けた画像の地が黒くならないように
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.imageSmoothingQuality = 'high';
    c.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
  } catch {
    return null;
  }
}
