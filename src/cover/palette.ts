import { hash } from '../core/text.ts';
import type { GenreId, Item } from '../core/types.ts';

/** 棚を引いて見たときにジャンルの色がまとまって見えるよう、地の色はジャンルごとに 6 色だけから選ぶ */
const CLOTHS: Record<GenreId, string[]> = {
  novel: ['#2b3a4a', '#e6dcc6', '#7a2f33', '#76806f', '#94703f', '#b9b3a4'],
  mystery: ['#1f2126', '#3b2b45', '#75212a', '#1d2f41', '#8a867e', '#313a30'],
  sf: ['#1e4173', '#78a89f', '#161e38', '#c9652c', '#aab4be', '#473573'],
  comic: ['#dfae35', '#c9492f', '#5c9fbf', '#ece7da', '#d98892', '#4b8f5f'],
  mind: ['#d6c9b3', '#6b7146', '#7d769c', '#97493a', '#302e2c', '#58707f'],
  society: ['#88392b', '#b27d30', '#3d5946', '#e2d8c1', '#4c3829', '#5a8686'],
  business: ['#203757', '#ebe5d6', '#c2942f', '#4b4f57', '#8b2d3b', '#3e8a70'],
  science: ['#86b0cc', '#87a550', '#e8e9e0', '#2c4d8b', '#d9773b', '#204b45'],
  tech: ['#1b1e22', '#1f6b70', '#e9e8e0', '#d5522f', '#6a8093', '#a9b344'],
  life: ['#d2b1a3', '#9ba465', '#ebe1cc', '#9fbfc8', '#b86849', '#36516a'],
  none: ['#8d8a84', '#6f7478', '#b8b1a4', '#565452', '#a3988a', '#7d8580'],
};

export interface Palette {
  /** 地 */
  base: string;
  /** 文字 */
  ink: string;
  /** 差し色 */
  accent: string;
  /** 2 つ目の差し色 */
  second: string;
  dark: boolean;
}

const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
/** 相対輝度（WCAG） */
export function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a: string, b: string): number => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
};
export function mix(a: string, b: string, t: number): string {
  const [from, to] = [channels(a), channels(b)];
  return `#${from.map((value, i) => Math.round(value + (to[i]! - value) * t).toString(16).padStart(2, '0')).join('')}`;
}

const CREAM = '#f3ead2';
const INK = '#241d18';
export const inkOn = (base: string): string => (contrast(base, CREAM) >= contrast(base, INK) ? CREAM : INK);

const made = new Map<string, Palette>();
export function paletteOf({ series, genre }: Pick<Item, 'series' | 'genre'>): Palette {
  const cloths = CLOTHS[genre];
  const seed = hash(String(series), 17);
  const key = `${genre}${seed % 60}`;
  const known = made.get(key);
  if (known) return known;
  let base = cloths[seed % 6]!;
  const ink = inkOn(base);
  // 中間の明るさの地は、背の陰の中でも文字が読めるところまで、文字の色から遠ざける
  while (contrast(base, ink) < 5.6) base = mix(base, ink === CREAM ? '#000000' : '#ffffff', 0.05);
  // 地と見分けのつく順に、同じ棚の色から差し色を選ぶ
  const others = cloths.filter((color) => contrast(color, base) > 1.7);
  const accent = others[seed % 10 % Math.max(1, others.length)] ?? (ink === CREAM ? '#cfa85a' : '#8b3a2b');
  const second = others.find((color) => color !== accent && contrast(color, accent) > 1.3) ?? mix(base, ink, 0.45);
  const palette = { base, ink, accent, second, dark: ink === CREAM };
  made.set(key, palette);
  return palette;
}
