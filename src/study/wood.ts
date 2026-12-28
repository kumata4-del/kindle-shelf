import { random } from '../core/text.ts';
import type { ThemeId } from '../core/prefs.ts';

/** 木目の色。plank は棚板と幕板、back は背板 */
const WOODS: Record<ThemeId, Record<'plank' | 'back', { base: string; dark: string; light: string; strength: number }>> = {
  night: {
    plank: { base: '#4a3222', dark: '#22140b', light: '#7a5637', strength: 1 },
    back: { base: '#1d140e', dark: '#0f0a06', light: '#2f2117', strength: 0.8 },
  },
  wood: {
    plank: { base: '#96612f', dark: '#5a3414', light: '#c68b4e', strength: 1 },
    back: { base: '#6a4121', dark: '#452710', light: '#83552e', strength: 0.8 },
  },
  nordic: {
    plank: { base: '#dcc39b', dark: '#b8966a', light: '#f0dfc0', strength: 0.75 },
    back: { base: '#efe9dd', dark: '#ddd3c0', light: '#faf7f0', strength: 0.5 },
  },
};

/** 木目の画像を 1 枚作る。along が true なら横木目、false なら縦木目 */
function draw({ base, dark, light, strength }: { base: string; dark: string; light: string; strength: number }, along: boolean, seed: number): HTMLCanvasElement {
  const [long, short] = along ? [900, 96] : [420, 360];
  const canvas = document.createElement('canvas');
  canvas.width = along ? long : short;
  canvas.height = along ? short : long;
  const c = canvas.getContext('2d')!;
  if (!along) {
    c.translate(short, 0);
    c.rotate(Math.PI / 2);
  }
  const r = random(seed);
  c.fillStyle = base;
  c.fillRect(0, 0, long, short);
  // 端と端がつながるよう、うねりは画像の長さで 1 周する波だけで作る
  const turn = (Math.PI * 2) / long;
  const lines = along ? 130 : 260;
  for (let i = 0; i < lines; i++) {
    const y = r() * short;
    const [a, b, shift] = [r() * 3.4, r() * 1.5, r() * 7];
    c.strokeStyle = r() < 0.62 ? dark : light;
    c.globalAlpha = (0.05 + r() * 0.2) * strength;
    c.lineWidth = 0.4 + r() * r() * 3.2;
    c.beginPath();
    for (let x = 0; x <= long; x += 30) c.lineTo(x, y + Math.sin(x * turn + shift) * a + Math.sin(x * turn * 3 + shift * 2) * b);
    c.stroke();
  }
  // 導管の短い筋
  c.strokeStyle = dark;
  c.lineWidth = 0.6;
  for (let i = 0; i < 420; i++) {
    c.globalAlpha = (0.08 + r() * 0.2) * strength;
    const [x, y] = [r() * long, r() * short];
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 6 + r() * 26, y + r() - 0.5);
    c.stroke();
  }
  // 背板の継ぎ目
  if (!along) {
    for (const y of [0, short / 3, (short * 2) / 3]) {
      c.globalAlpha = 0.5 * strength;
      c.fillStyle = dark;
      c.fillRect(0, y, long, 1.4);
      c.globalAlpha = 0.3 * strength;
      c.fillStyle = light;
      c.fillRect(0, y + 1.4, long, 0.8);
    }
  }
  return canvas;
}

const made = new Map<ThemeId, Promise<string[]>>();
const urlOf = (canvas: HTMLCanvasElement) => new Promise<string>((resolve) => canvas.toBlob((blob) => resolve(blob ? `url("${URL.createObjectURL(blob)}")` : 'none'), 'image/webp', 0.86));

/** テーマの木目を CSS 変数に入れる。1 度作ったら使い回す */
export async function applyWood(theme: ThemeId): Promise<void> {
  const known = made.get(theme) ?? Promise.all([urlOf(draw(WOODS[theme].plank, true, 11)), urlOf(draw(WOODS[theme].back, false, 23))]);
  made.set(theme, known);
  const [plank, back] = await known;
  if (document.documentElement.dataset.theme !== theme) return;
  document.documentElement.style.setProperty('--plank', plank!);
  document.documentElement.style.setProperty('--back', back!);
}
export const woodColors = (theme: ThemeId) => WOODS[theme];
export const woodCanvas = (theme: ThemeId): HTMLCanvasElement => draw(WOODS[theme].plank, true, 11);
