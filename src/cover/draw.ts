import { hash, random } from '../core/text.ts';
import type { Item } from '../core/types.ts';
import { genreName } from '../core/types.ts';
import { contrast, inkOn, mix, paletteOf, type Palette } from './palette.ts';
import { SANS, setText, type Block } from './type.ts';

type Ctx = CanvasRenderingContext2D;

interface Art {
  c: Ctx;
  /** 幅を 100 としたときの高さ。本の表紙は 143 前後、レコードジャケットは 100 */
  H: number;
  p: Palette;
  r: () => number;
  title: (block: Omit<Block, 'color'> & { color?: string }) => void;
  author: (block: Omit<Block, 'color' | 'max' | 'min'> & { color?: string }) => void;
}

const PAPER = '#efe6d0';
const TAU = Math.PI * 2;
const disc = (c: Ctx, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
};
const between = (r: () => number, low: number, high: number) => low + (high - low) * r();

/** 装丁の種類。順番を変えると、選んである装丁が入れ替わる */
export const DESIGNS: { name: string; draw: (art: Art) => void }[] = [
  { name: '題箋', draw: ({ c, H, p, r, title, author }) => {
    // 布張りの表紙に、書名を刷った紙を貼る
    c.fillStyle = p.base;
    c.fillRect(0, 0, 100, H);
    c.globalAlpha = 0.07;
    c.strokeStyle = p.ink;
    c.lineWidth = 0.35;
    for (let at = 0.5; at < H; at += 1.15) {
      c.beginPath();
      c.moveTo(0, at);
      c.lineTo(100, at);
      if (at < 100) {
        c.moveTo(at, 0);
        c.lineTo(at, H);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
    const petals = 3 + Math.floor(r() * 5);
    const ink = contrast(p.accent, p.base) > 2 ? p.accent : p.ink;
    c.save();
    c.translate(70, H * 0.7);
    c.strokeStyle = ink;
    c.lineWidth = 1;
    for (const size of [17, 15]) {
      c.beginPath();
      c.arc(0, 0, size, 0, TAU);
      c.stroke();
    }
    for (let i = 0; i < petals; i++) {
      c.rotate(TAU / petals);
      c.beginPath();
      c.ellipse(0, -7, 3.4, 6.4, 0, 0, TAU);
      c.stroke();
    }
    c.restore();
    const tall = H * 0.7;
    c.fillStyle = PAPER;
    c.fillRect(10, 9, 30, tall);
    c.strokeStyle = mix(PAPER, '#6b2f22', 0.7);
    c.lineWidth = 0.9;
    c.strokeRect(12, 11, 26, tall - 4);
    c.lineWidth = 0.3;
    c.strokeRect(13.4, 12.4, 23.2, tall - 6.8);
    title({ x: 14.5, y: 17, w: 21, h: tall - 15, max: 14, min: 5.5, vertical: true, align: 'center', color: '#2a211b' });
    author({ x: 10, y: H - 14, w: 80, h: 7 });
  } },
  { name: '月', draw: ({ c, H, p, r, title, author }) => {
    const night = p.dark ? p.base : mix(p.base, '#1c2230', 0.82);
    const light = p.dark ? p.accent : p.base;
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, mix(night, '#000000', 0.25));
    sky.addColorStop(0.75, mix(night, light, 0.22));
    c.fillStyle = sky;
    c.fillRect(0, 0, 100, H);
    const [x, y, size] = [between(r, 25, 33), between(r, 0.3, 0.42) * H, between(r, 17, 23)]; // 右の書名には掛からない
    c.fillStyle = contrast(light, night) > 2 ? light : '#d9c48c';
    disc(c, x, y, size);
    const sea = H * 0.72;
    c.fillStyle = mix(night, '#000000', 0.42);
    c.fillRect(0, sea, 100, H);
    c.fillStyle = contrast(light, night) > 2 ? light : '#d9c48c';
    for (let i = 0; i < 9; i++) {
      const w = size * (1 - i / 10) * between(r, 0.5, 1.1);
      c.globalAlpha = 0.55 - i * 0.045;
      c.fillRect(x - w + between(r, -3, 3), sea + 2 + i * H * 0.026, w * 2, 0.7);
    }
    c.globalAlpha = 1;
    title({ x: 58, y: 10, w: 32, h: H * 0.72, max: 14, min: 5.5, vertical: true, align: 'right', color: '#f3ead2' });
    author({ x: 10, y: H - 15, w: 80, h: 7, color: '#f3ead2' });
  } },
  { name: '帯', draw: ({ c, H, p, title, author }) => {
    c.fillStyle = p.base;
    c.fillRect(0, 0, 100, H);
    const obi = H * 0.76;
    title({ x: 10, y: 9, w: 80, h: obi - 18, max: 19.5, min: 7, leading: 1.28 });
    c.fillStyle = PAPER;
    c.fillRect(0, obi, 100, H - obi);
    c.fillStyle = contrast(p.accent, PAPER) > 1.8 ? p.accent : '#8b3a2b';
    c.fillRect(0, obi, 100, 1.6);
    c.fillRect(10, obi + 6.4, 1.6, H - obi - 12.8);
    author({ x: 15, y: obi + 6, w: 75, h: H - obi - 12, color: '#2a211b', valign: 'middle' });
    c.fillStyle = 'rgba(0,0,0,.22)';
    c.fillRect(0, obi - 0.7, 100, 0.7);
  } },
  { name: '縞', draw: ({ c, H, p, r, title, author }) => {
    const colors = [p.base, p.accent, p.second, mix(p.base, p.accent, 0.5)];
    let last = -1;
    for (let x = 0; x < 100;) {
      const w = between(r, 2.2, 13);
      let pick = Math.floor(r() * colors.length);
      if (pick === last) pick = (pick + 1) % colors.length;
      last = pick;
      c.fillStyle = colors[pick]!;
      c.fillRect(x, 0, w + 0.4, H);
      x += w;
    }
    const top = H * 0.14;
    const tall = H * 0.72;
    c.fillStyle = PAPER;
    c.fillRect(30, top, 40, tall);
    title({ x: 35, y: top + 7, w: 30, h: tall - 26, max: 15, min: 5.5, vertical: true, align: 'center', color: '#2a211b' });
    author({ x: 33, y: top + tall - 14, w: 34, h: 9, color: '#2a211b', align: 'center', valign: 'middle' });
  } },
  { name: '山並み', draw: ({ c, H, p, r, title, author }) => {
    const sky = p.dark ? mix(p.base, '#f3ead2', 0.82) : p.base;
    const deep = p.dark ? p.base : mix(p.second, '#1c2230', 0.55);
    c.fillStyle = sky;
    c.fillRect(0, 0, 100, H);
    c.fillStyle = contrast(p.accent, sky) > 1.5 ? p.accent : '#b8523a';
    disc(c, between(r, 62, 82), H * between(r, 0.4, 0.47), between(r, 7, 12));
    const layers = 5;
    for (let i = 0; i < layers; i++) {
      const base = H * (0.5 + i * 0.1);
      const [a, b, shift] = [between(r, 0.03, 0.07), between(r, 0.09, 0.16), r() * TAU];
      c.fillStyle = mix(sky, deep, (i + 1.2) / (layers + 0.2));
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= 100; x += 2) c.lineTo(x, base + Math.sin(x * a + shift) * H * 0.045 + Math.sin(x * b + shift * 2) * H * 0.018);
      c.lineTo(100, H);
      c.fill();
    }
    title({ x: 10, y: 10, w: 80, h: H * 0.33, max: 15, min: 6, color: inkOn(sky) });
    author({ x: 10, y: H - 14, w: 80, h: 7, color: inkOn(deep) });
  } },
  { name: '組み瓦', draw: ({ c, H, p, r, title, author }) => {
    c.fillStyle = p.base;
    c.fillRect(0, 0, 100, H);
    const colors = [p.accent, p.second, p.ink, mix(p.base, p.accent, 0.35)];
    const count = 4 + Math.floor(r() * 2);
    const side = 100 / count;
    const top = H - Math.floor((H * 0.58) / side) * side;
    for (let y = top; y < H - 0.1; y += side) {
      for (let x = 0; x < 99; x += side) {
        c.save();
        c.beginPath();
        c.rect(x, y, side + 0.2, side + 0.2);
        c.clip();
        c.fillStyle = r() < 0.4 ? mix(p.base, p.ink, 0.1) : p.base;
        c.fillRect(x, y, side + 0.2, side + 0.2);
        c.fillStyle = colors[Math.floor(r() * colors.length)]!;
        c.translate(x + side / 2, y + side / 2);
        c.rotate((Math.floor(r() * 4) * Math.PI) / 2);
        const kind = r();
        if (kind < 0.5) disc(c, -side / 2, -side / 2, side);
        else if (kind < 0.72) disc(c, 0, 0, side * 0.32);
        else if (kind < 0.9) {
          c.beginPath();
          c.moveTo(-side / 2, -side / 2);
          c.lineTo(side / 2, side / 2);
          c.lineTo(-side / 2, side / 2);
          c.fill();
        }
        c.restore();
      }
    }
    title({ x: 9, y: 9, w: 82, h: top - 25, max: 16, min: 6 });
    author({ x: 9, y: top - 13, w: 82, h: 7 });
  } },
  { name: '活版', draw: ({ c, H, p, title, author }) => {
    const paper = p.dark ? PAPER : mix(p.base, '#f7f1e2', 0.6);
    const line = p.dark ? p.base : mix(p.accent, '#241d18', 0.35);
    c.fillStyle = paper;
    c.fillRect(0, 0, 100, H);
    c.strokeStyle = line;
    c.lineWidth = 1.2;
    c.strokeRect(7, 7, 86, H - 14);
    c.lineWidth = 0.35;
    c.strokeRect(9.4, 9.4, 81.2, H - 18.8);
    c.fillStyle = line;
    for (const [x, y] of [[9.4, 9.4], [90.6, 9.4], [9.4, H - 9.4], [90.6, H - 9.4]] as const) {
      c.save();
      c.translate(x, y);
      c.rotate(Math.PI / 4);
      c.fillRect(-1.5, -1.5, 3, 3);
      c.restore();
    }
    title({ x: 16, y: H * 0.17, w: 68, h: H * 0.42, max: 15, min: 6, align: 'center', valign: 'middle', leading: 1.45, color: '#2a211b' });
    c.fillRect(42, H * 0.67, 16, 0.6);
    c.save();
    c.translate(50, H * 0.67 + 0.3);
    c.rotate(Math.PI / 4);
    c.fillRect(-1.8, -1.8, 3.6, 3.6);
    c.restore();
    author({ x: 14, y: H * 0.73, w: 72, h: 8, align: 'center', color: '#2a211b' });
  } },
  { name: '網点', draw: ({ c, H, p, r, title, author }) => {
    c.fillStyle = p.base;
    c.fillRect(0, 0, 100, H);
    const [fx, fy] = [between(r, 15, 60), between(r, 0.45, 0.95) * H];
    const reach = Math.hypot(100, H) * between(r, 0.55, 0.75);
    c.fillStyle = contrast(p.accent, p.base) > 1.7 ? p.accent : p.ink;
    const step = 4.6;
    for (let row = 0, y = 0; y < H + step; y += step * 0.866, row++) {
      for (let x = row % 2 ? step / 2 : 0; x < 100 + step; x += step) {
        const size = step * 0.62 * Math.max(0, 1 - Math.hypot(x - fx, y - fy) / reach);
        if (size > 0.25) disc(c, x, y, size);
      }
    }
    c.fillStyle = p.base;
    c.fillRect(64, 0, 36, H);
    title({ x: 67, y: 9, w: 25, h: H - 18, max: 13, min: 5.5, vertical: true, align: 'center' });
    const plate = mix(p.base, p.ink, 0.04);
    c.fillStyle = plate;
    c.fillRect(0, H - 18, 64, 18);
    author({ x: 7, y: H - 13, w: 54, h: 8, valign: 'middle' });
  } },
  { name: '窓', draw: ({ c, H, p, title, author }) => {
    c.fillStyle = p.base;
    c.fillRect(0, 0, 100, H);
    const rings = [p.accent, mix(p.accent, p.base, 0.45), p.second, mix(p.second, p.base, 0.5), p.ink];
    const bottom = H - 19;
    rings.forEach((color, i) => {
      const half = 33 - i * 6.2;
      const spring = bottom - H * 0.4 + half + i * 5.5;
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(50 - half, bottom);
      c.lineTo(50 - half, spring);
      c.arc(50, spring, half, Math.PI, 0);
      c.lineTo(50 + half, bottom);
      c.fill();
    });
    c.fillStyle = mix(p.base, p.ink, 0.6);
    c.fillRect(8, bottom, 84, 0.7);
    title({ x: 9, y: 9, w: 82, h: bottom - H * 0.4 - 13, max: 14, min: 5.5, align: 'center', valign: 'middle' });
    author({ x: 9, y: bottom + 5.5, w: 82, h: 7, align: 'center' });
  } },
];

let grain: HTMLCanvasElement | null = null;
/** 紙の目。どの表紙にも同じものを薄く重ねる */
function paperGrain(): HTMLCanvasElement {
  if (grain) return grain;
  grain = document.createElement('canvas');
  grain.width = grain.height = 160;
  const c = grain.getContext('2d')!;
  const image = c.createImageData(160, 160);
  const r = random(5);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = r() < 0.5 ? 0 : 255;
    image.data.set([v, v, v, r() * 15], i);
  }
  c.putImageData(image, 0, 0);
  return grain;
}

/** 表紙 1 枚を、キャンバスいっぱいに描く。image があれば、装丁の代わりにその画像を使う */
export function drawCover(canvas: HTMLCanvasElement, item: Item, image?: ImageBitmap | null): void {
  const { width, height } = canvas;
  const c = canvas.getContext('2d')!;
  const unit = width / 100;
  c.setTransform(unit, 0, 0, unit, 0, 0);
  const H = height / unit;
  const p = paletteOf(item);
  if (image) drawImage(c, H, item, p, image);
  else {
    DESIGNS[item.design % DESIGNS.length]!.draw({
      c,
      H,
      p,
      r: random(hash(item.id, 3)),
      title: (block) => setText(c, item.title, { color: p.ink, ...block }),
      author: (block) => setText(c, item.author, { color: p.ink, max: 5.2, min: 3.4, font: SANS, weight: 700, leading: 1.25, ...block }),
    });
  }
  c.fillStyle = c.createPattern(paperGrain(), 'repeat')!;
  c.save();
  c.scale(1 / unit, 1 / unit);
  c.fillRect(0, 0, width, height);
  c.restore();
  // 背との境の折り目
  const fold = c.createLinearGradient(0, 0, 7, 0);
  for (const [at, color] of [[0, 'rgba(255,255,255,.16)'], [0.3, 'rgba(0,0,0,.05)'], [0.55, 'rgba(0,0,0,.2)'], [0.7, 'rgba(255,255,255,.12)'], [1, 'rgba(0,0,0,0)']] as const) fold.addColorStop(at, color);
  c.fillStyle = fold;
  c.fillRect(0, 0, 7, H);
}

/** 手元の画像。本の表紙ならいっぱいに、レコードジャケットなら書名を刷った帯の横に、切らずに置く */
function drawImage(c: Ctx, H: number, item: Item, p: Palette, image: ImageBitmap): void {
  c.fillStyle = p.base;
  c.fillRect(0, 0, 100, H);
  const square = H < 120;
  const [x, w] = square ? [24, 76] : [0, 100];
  const scale = (square ? Math.min : Math.max)(w / image.width, H / image.height);
  const [iw, ih] = [image.width * scale, image.height * scale];
  c.save();
  c.beginPath();
  c.rect(x, 0, w, H);
  c.clip();
  c.imageSmoothingQuality = 'high';
  c.drawImage(image, x + (w - iw) / 2, (H - ih) / 2, iw, ih);
  c.restore();
  if (!square) return;
  c.fillStyle = PAPER;
  c.fillRect(0, 0, 22, H);
  setText(c, item.title, { x: 4, y: 7, w: 14, h: H - 32, max: 9, min: 5, vertical: true, align: 'center', color: '#2a211b' });
  setText(c, genreName(item.genre), { x: 3, y: H - 20, w: 17, h: 14, max: 3.6, min: 2.6, font: SANS, weight: 700, color: '#2a211b', valign: 'bottom' });
}
