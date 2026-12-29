import { store } from '../core/store.ts';
import { hash } from '../core/text.ts';
import type { Item } from '../core/types.ts';
import { contrast, mix, paletteOf } from '../cover/palette.ts';
import { phrases } from '../cover/type.ts';
import { coverCanvas } from '../cover/view.ts';
import { h, icon } from '../ui/dom.ts';
import { thickness, type Placed } from './layout.ts';

const BINDINGS = ['cloth', 'label', 'jacket', 'band', 'ribs'] as const;
/** 本物の表紙から色を拾った背の、上と下の飾り。同じシリーズでそろう */
const TRIMS = ['rule', 'cap', 'mark'] as const;
const PAPER = '#efe6d0';
const INK = '#2a211b';

export const pagesText = (item: Item): string => (item.pages ? `${item.pages} ページ` : 'ページ数 未取得');
const spoken = (item: Item) => [item.title, item.author, pagesText(item), item.fav && 'お気に入り'].filter(Boolean).join('、');

/** 縦に並べたときの長さ（字の大きさを 1 とする）。英数字は寝かせて組むので短い。大文字は幅が広い。ギリシャ文字とキリル文字は、和文の字体では全角の幅がある */
const long = (text: string) => [...text].reduce((sum, c) => sum + (/[A-Z]/.test(c) ? 0.82 : c.charCodeAt(0) < 0x370 ? 0.56 : 1.04), 0);
const typeSize = (text: string, room: number, max: number) => Math.max(9, Math.min(max, room / Math.max(1, long(text))));

/** 字の大きさは 0.5px 刻みにそろえる。本ごとに細かく違うと、字の形を大きさの数だけ作り直すことになり、棚を流すと引っかかる */
const step = (size: number) => Math.floor(size * 2) / 2;
/** 欧文の幅は字によって違い、はみ出すかを見積もり切れない。はみ出しうるときだけ切り抜く（切り抜きは描くのが遅い） */
const cut = (text: string, size: number, room: number) => (/[A-Za-z]/.test(text) || long(text) * size > room ? ' cut' : '');

/** 書名を文節の切れ目で 2 行に分ける。長いほうの行がいちばん短くなるところを選ぶ */
function halves(title: string): string[] {
  const parts = phrases(title);
  const most = (lines: string[]) => Math.max(...lines.map(long));
  return parts.slice(1).map((_, i) => [parts.slice(0, i + 1).join(''), parts.slice(i + 1).join('')])
    .reduce((best, lines) => (most(lines) < most(best) ? lines : best), [title]);
}

function spine({ item, x, w, h: height }: Placed, zoom: number): HTMLElement {
  const look = store.look(item);
  const { base, ink, accent, dark } = look ? { ...look, accent: look.band || look.base, dark: false } : paletteOf(item);
  const kind = look ? `real ${TRIMS[hash(String(item.series), 9) % TRIMS.length]!}` : BINDINGS[hash(String(item.series), 9) % BINDINGS.length]!;
  const label = kind === 'label' && w >= 20;
  const binding = kind === 'label' && !label ? 'cloth' : kind; // 細い背には、紙の題箋を貼れない
  const edge = Math.round(height * 0.075);
  const inside = height - edge * 2 - (label ? 18 : 8); // 題箋は、紙の余白の分だけ短く組む
  // 書名を読める大きさで置いた残りに、著者名を入れる。短い名前は欠けるなら載せない。長い名前は 4 字ほど見えればよい
  const authorMax = Math.max(9, Math.min(11, w * 0.5));
  const spare = inside - Math.min(inside, long(item.title) * (w >= 32 ? 6 : 9.2));
  const authorRoom = Math.round(Math.min(height * 0.36, spare, Math.max(height * 0.2, long(item.author) * authorMax + 4)));
  const hasAuthor = Boolean(item.author) && w >= 15 && authorRoom >= Math.min(long(item.author) * 9 + 3, 40);
  // 著者名の入らない背でも、書名に掛からない分だけ、表紙の帯を巻く
  const foot = hasAuthor ? authorRoom : look?.band ? Math.round(Math.max(0, Math.min(height * 0.16, spare))) : 0;
  const room = inside - foot;
  const wide = Math.min(w * 0.58, 17 * Math.max(1, zoom));
  let size = typeSize(item.title, room, wide);
  // 1 行で小さくなりすぎる長い書名は、幅があれば 2 行に折る
  const double = size < 11 && w >= 32;
  let lines = [item.title];
  if (double) {
    size = Math.min(typeSize(item.title, room * 1.86, wide), (w - 8) / 2.3);
    const two = halves(item.title);
    const fit = room / Math.max(...two.map(long));
    // 切れ目が偏っていて字が小さくなりすぎるときは、字の間で折らせる
    if (fit > size * 0.85) [lines, size] = [two, Math.min(size, fit)];
  }
  size = step(size);
  const authorSize = step(typeSize(item.author, authorRoom, authorMax));
  const gold = dark && contrast('#d9b36a', base) > 4 && hash(item.id, 2) % 3 === 0;
  return h('button', {
    type: 'button', class: `spine ${binding}`, 'data-id': item.id, tabindex: -1, 'aria-label': spoken(item),
    style: `left:${x}px;width:${w}px;height:${height}px;--c:${base};--ink:${gold ? '#dcb872' : ink};--on:${label ? INK : gold ? '#dcb872' : ink};--accent:${accent};--edge:${edge}px;--cut:${foot ? foot + edge + 3 : edge}px;--soft:${mix(base, ink, 0.24)};--paper:${PAPER}${look ? `;--top:${look.top};--line:${look.line};--foot:${look.bandInk || ink}` : ''}`,
  },
  w >= 12 && h('span', { class: `spine-title${double ? ' two' : ''}${cut(item.title, size, room * (double ? 1.86 : 1))}`, style: `font-size:${size}px;height:${room}px` }, ...lines.flatMap((line, i) => (i ? [h('br', {}), line] : [line]))),
  hasAuthor && h('span', { class: `spine-author${cut(item.author, authorSize, authorRoom)}`, style: `font-size:${authorSize}px;height:${authorRoom}px;${look ? 'color:var(--foot)' : binding === 'jacket' ? `color:${contrast(accent, '#f3ead2') > contrast(accent, INK) ? '#f3ead2' : INK}` : ''}` }, item.author));
}

function face({ item, x, w, h: height }: Placed, zoom: number): HTMLElement {
  return h('button', {
    type: 'button', class: 'face', 'data-id': item.id, tabindex: -1, 'aria-label': spoken(item),
    // 小口の厚みも、背と同じくページ数に合わせる
    style: `left:${x}px;width:${w}px;height:${height}px;--thick:${Math.min(8, Math.max(2, Math.round(thickness(item.pages) * 0.12 * zoom)))}px`,
  }, coverCanvas(item, w), h('span', { class: 'face-star' }, icon('star')));
}

export const bookElement = (book: Placed, zoom: number): HTMLElement => (book.face ? face(book, zoom) : spine(book, zoom));
