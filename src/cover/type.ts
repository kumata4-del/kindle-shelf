/*
 * キャンバスに書名を組む。縦書きと横書きの両方で、文節の切れ目で折り、箱に入るいちばん大きな字で置く。
 * 書体は字の範囲ごとに分割して同梱しているので、使う字の分だけを読み込んでから描く。
 */
export const SERIF = '"Shippori Mincho"';
export const SANS = '"Zen Kaku Gothic New"';
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** 字ごとの読み込み。済んだ字は true、頼んである字は終わる約束 */
const letters = new Map<string, true | Promise<void>>();
/** まだ読み込んでいない字があれば、読み込みが終わる約束を返す。そろっていれば null */
export function needFonts(text: string): Promise<unknown> | null {
  const wanted = [...new Set(text)];
  const fresh = wanted.filter((c) => !letters.has(c));
  if (fresh.length) {
    const load = Promise.all([document.fonts.load(`600 20px ${SERIF}`, fresh.join('')), document.fonts.load(`700 20px ${SANS}`, fresh.join(''))])
      .catch(() => {}) // 書体が届かなくても、端末の書体で描く
      .then(() => {
        for (const c of fresh) letters.set(c, true);
      });
    for (const c of fresh) letters.set(c, load);
  }
  const waiting = new Set(wanted.map((c) => letters.get(c)).filter((state) => state !== true));
  return waiting.size ? Promise.all(waiting) : null;
}

const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
const NO_START = /^[、。，．・：；！？!?,.)）」』】〉》\]ー〜～…‥々ぁぃぅぇぉっゃゅょァィゥェォッャュョ]/;
const NO_END = /[「『（(【〈《[]$/;

/** 「沈黙の / 使い方」のように、折ってよい切れ目で分ける。助詞は前の語に付け、片仮名の語は割らない */
export function phrases(text: string): string[] {
  const words = segmenter ? [...segmenter.segment(text)].map(({ segment }) => segment) : [...text];
  const out: string[] = [];
  for (const word of words) {
    const last = out.at(-1);
    const joins = last !== undefined && !/\s$/.test(last)
      && (NO_START.test(word) || (/[ァ-ヺー]$/.test(last) && /^[ァ-ヺ]/.test(word)) || NO_END.test(last) || /^[ぁ-ん]{1,3}$/.test(word) || /^\s+$/.test(word) || (/^\d+$/.test(word) && /\d$/.test(last)));
    if (joins) out[out.length - 1] = last + word;
    else out.push(word);
  }
  return out;
}

interface Line {
  text: string;
  size: number;
}

/** 文節を max に収まるよう折る。1 つの文節が長すぎるときだけ、字の間で折る */
function wrap(parts: string[], measure: (text: string) => number, max: number): Line[] {
  const lines: Line[] = [];
  let line = '';
  const push = () => {
    const text = line.trim();
    if (text) lines.push({ text, size: measure(text) });
    line = '';
  };
  for (const part of parts) {
    if (measure((line + part).trimEnd()) <= max) {
      line += part;
      continue;
    }
    push();
    if (measure(part.trimEnd()) <= max) {
      line = part;
      continue;
    }
    for (const c of part) {
      if (line && measure(line + c) > max && !NO_START.test(c)) push();
      line += c;
    }
  }
  push();
  return lines;
}

/** 行数を増やさずに、行の長さをできるだけそろえる */
function balance(parts: string[], measure: (text: string) => number, max: number): Line[] {
  let best = wrap(parts, measure, max);
  if (best.length < 2) return best;
  // いちばん長い文節より狭くはしない。文節の途中で折れてしまう
  let [low, high] = [Math.min(max, Math.max(max / 2, ...parts.map((part) => measure(part.trimEnd())))), max];
  for (let i = 0; i < 6; i++) {
    const middle = (low + high) / 2;
    const tried = wrap(parts, measure, middle);
    if (tried.length === best.length && tried.every(({ size }) => size <= middle)) {
      best = tried;
      high = middle;
    } else low = middle;
  }
  return best;
}

export interface Block {
  x: number;
  y: number;
  w: number;
  h: number;
  /** 字の大きさの上限と下限 */
  max: number;
  min: number;
  color: string;
  vertical?: boolean;
  font?: string;
  weight?: number;
  /** 行送り（字の大きさに対する倍率） */
  leading?: number;
  /** 横書きの行ぞろえ。縦書きでは、箱の右から組んだかたまりの寄せ方 */
  align?: 'left' | 'center' | 'right';
  valign?: 'top' | 'middle' | 'bottom';
}

/** 1 字の幅（字の大きさを 1 とする）。測るのは遅いので、書体と字の組ごとに 1 度だけ測る */
const widths = new Map<string, number>();
function widthOf(ctx: Ctx, font: string, text: string): number {
  let sum = 0;
  for (const c of text) {
    const key = font + c;
    let width = widths.get(key);
    if (width === undefined) {
      ctx.font = `${font.replace('$', '100px')}, serif`;
      widths.set(key, width = ctx.measureText(c).width / 100);
    }
    sum += width;
  }
  return sum;
}

/** 書名を箱いっぱいに組む。どうしても入らなければ末尾を … にする */
export function setText(ctx: Ctx, text: string, block: Block): void {
  const { x, y, w, h, max, min, color, vertical = false, font = SERIF, weight = 600, leading = 1.35, align = 'left', valign = 'top' } = block;
  if (!text) return;
  const parts = phrases(text);
  const [along, across] = vertical ? [h, w] : [w, h];
  const face = `${weight} $ ${font}`;
  const flat = (part: string) => widthOf(ctx, face, part);
  let size = max;
  let lines: Line[] = [];
  for (;; size = Math.max(min, size * 0.92)) {
    const measure = vertical ? (part: string) => tall(flat, part) * size : (part: string) => flat(part) * size;
    lines = balance(parts, measure, along);
    // 文節の途中で折るのは、字をかなり小さくしても入らないときだけ
    const whole = size <= max * 0.5 || parts.every((part) => measure(part.trimEnd()) <= along);
    const fits = whole && size * (1 + (lines.length - 1) * leading) <= across && lines.every(({ size: length }) => length <= along * 1.02);
    if (fits || size <= min) {
      const room = Math.max(1, Math.floor((across / size - 1) / leading) + 1);
      if (lines.length > room) {
        lines = wrap(parts, measure, along).slice(0, room);
        const last = lines[room - 1]!;
        last.text = `${last.text.slice(0, -1)}…`;
        last.size = measure(last.text);
      }
      break;
    }
  }
  ctx.font = `${weight} ${size}px ${font}, serif`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  const block2 = size * (1 + (lines.length - 1) * leading);
  if (vertical) {
    const right = align === 'left' ? x + block2 : align === 'center' ? x + (w + block2) / 2 : x + w;
    lines.forEach((line, i) => {
      const top = valign === 'top' ? y : valign === 'middle' ? y + (h - line.size) / 2 : y + h - line.size;
      drawTall(ctx, flat, line.text, right - size / 2 - i * size * leading, top, size);
    });
    return;
  }
  ctx.textAlign = align;
  const at = align === 'left' ? x : align === 'center' ? x + w / 2 : x + w;
  const top = valign === 'top' ? y : valign === 'middle' ? y + (h - block2) / 2 : y + h - block2;
  lines.forEach((line, i) => ctx.fillText(line.text, at, top + size / 2 + i * size * leading, w * 1.05));
}

/** 縦書きの 1 行を、立てる字・寝かせる字・横に並べる 2 桁の数字に分ける */
const RUNS = /\d{1,2}(?!\d)|[A-Za-z0-9][A-Za-z0-9 .,'’&+#-]*[A-Za-z0-9.+#]|[\s\S]/gu;
const LAID = /^[ー―—–\-〜～…‥（）()「」『』【】〈〉《》[\]：:；;＝=→←|｜]$/;
const runs = (text: string) => text.match(RUNS) ?? [];
const isWord = (run: string) => run.length > 2 || /^[A-Za-z]{2}$/.test(run);

/** 縦に並べた長さ（字の大きさを 1 とする） */
const tall = (flat: (text: string) => number, text: string) => runs(text).reduce((sum, run) => sum + (isWord(run) ? flat(run) + 0.1 : /^\s$/.test(run) ? 0.4 : 1.02), 0);

function drawTall(ctx: Ctx, flat: (text: string) => number, text: string, x: number, top: number, size: number): void {
  let y = top;
  ctx.textAlign = 'center';
  for (const run of runs(text)) {
    if (/^\s$/.test(run)) {
      y += size * 0.4;
      continue;
    }
    if (isWord(run) || LAID.test(run)) {
      const length = (isWord(run) ? flat(run) + 0.1 : 1.02) * size;
      ctx.save();
      ctx.translate(x, y + length / 2);
      ctx.rotate(Math.PI / 2);
      if (run === 'ー') ctx.scale(1, -1); // 長音の払いは、縦組みでは左右が逆になる
      ctx.fillText(run, 0, 0);
      ctx.restore();
      y += length;
      continue;
    }
    // 句読点は升の右上、小書きの仮名は少し右上に寄せる
    const [dx, dy] = /^[、。，．]$/.test(run) ? [0.58, -0.58] : /^[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ]$/.test(run) ? [0.08, -0.08] : [0, 0];
    ctx.fillText(run, x + size * dx, y + size * (0.51 + dy), size * 1.05);
    y += size * 1.02;
  }
}
