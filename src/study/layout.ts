import { hash } from '../core/text.ts';
import { GENRE_ORDER } from '../core/query.ts';
import type { GenreId, Item } from '../core/types.ts';

/** 棚板から上の内のり。背のいちばん高い本 + 少しの空き（ズーム 1 のときの px） */
export const INNER = 214;
/** 棚板の厚み */
export const PLANK = 18;
/** ジャンルの見出しが付く幕板 */
export const HEAD = 46;
/** ページ数が未取得の本の厚さ。実際の厚さではないので、画面では「未取得」と書き添える */
export const UNKNOWN_WIDTH = 27;
/** 面陳した表紙の、幅と高さの比 */
export const COVER_RATIO = 1.43;
const GAP = 1;
const FACE_MARGIN = 7;
/** 左右の区画の間に立てる仕切りと、その両脇の空き */
export const SPLIT = 44;
/** 区画がこれより狭くなるなら、左右に分けない */
const BAY_MIN = 480;

/** 文庫・新書・四六・A5 くらいの背の高さ。実際の判型は分からないので、見た目のばらつきとして使う */
const HEIGHTS = [150, 150, 158, 172, 180, 180, 192];

/** 背の厚さ。100 ページで 16px、300 ページで 29px、500 ページで 42px */
export const thickness = (pages: number): number => (pages ? Math.min(84, Math.max(13, 9.5 + pages * 0.065)) : UNKNOWN_WIDTH);
export const bookHeight = (item: Item): number => HEIGHTS[hash(String(item.series), 5) % HEIGHTS.length]!;

export interface Placed {
  item: Item;
  x: number;
  w: number;
  h: number;
  /** お気に入りは、表紙を正面に向けて置く */
  face: boolean;
}
/** ジャンルの見出し。x は棚の左端からの位置 */
export interface Plate {
  genre: GenreId;
  count: number;
  x: number;
}
export interface Row {
  key: string;
  kind: 'head' | 'books';
  y: number;
  height: number;
  /** この段に入っているジャンル。左右の区画に分けた段では 2 つ */
  plates: Plate[];
  books: Placed[];
  /** 仕切りの位置。分けていなければ 0 */
  split: number;
  /** 並べた本の右端。横に流す棚では、画面の幅を超える */
  width: number;
}
export interface Arrangement {
  rows: Row[];
  height: number;
}

export interface Shape {
  /** 棚の内のり幅（px） */
  width: number;
  zoom: number;
  byGenre: boolean;
  /** ジャンルごとに 1 段にして、横に流す */
  swipe: boolean;
}

function place(item: Item, zoom: number): Placed {
  const h = Math.round(bookHeight(item) * zoom);
  if (item.fav) return { item, x: 0, w: Math.round(h / COVER_RATIO), h, face: true };
  return { item, x: 0, w: Math.round(thickness(item.pages) * zoom), h, face: false };
}

/** 本を棚の段に割り付ける。並び順は変えない */
export function arrange(items: Item[], { width, zoom, byGenre, swipe }: Shape): Arrangement {
  const rows: Row[] = [];
  let y = 0;
  const bookRow = Math.round(INNER * zoom) + PLANK;
  const fill = (list: Item[], limit: number) => {
    const lines: { books: Placed[]; width: number }[] = [];
    let books: Placed[] = [];
    let x = 0;
    const close = () => {
      if (books.length) lines.push({ books, width: x });
      books = [];
      x = 0;
    };
    for (const item of list) {
      const book = place(item, zoom);
      const margin = book.face ? Math.round(FACE_MARGIN * zoom) : 0;
      const space = books.length ? GAP + Math.max(margin, books.at(-1)!.face ? Math.round(FACE_MARGIN * zoom) : 0) : margin;
      if (books.length && x + space + book.w + margin > limit) {
        close();
        book.x = margin;
      } else book.x = x + space;
      x = book.x + book.w;
      books.push(book);
    }
    close();
    return lines;
  };
  const put = (plates: Plate[], lines: { books: Placed[]; width: number }[], split = 0) => lines.forEach((line, i) => {
    rows.push({ key: `${plates.map(({ genre }) => genre).join('+') || 'all'}-${i}`, kind: 'books', y, height: bookRow, plates, split, ...line });
    y += bookRow;
  });
  if (!byGenre) {
    put([], fill(items, width));
    return { rows, height: y };
  }
  const shelves = new Map<GenreId, Item[]>();
  for (const item of items) {
    const list = shelves.get(item.genre);
    if (list) list.push(item);
    else shelves.set(item.genre, [item]);
  }
  const bay = Math.floor((width - SPLIT) / 2);
  const order = GENRE_ORDER.filter((genre) => shelves.has(genre));
  const small = (genre?: GenreId) => !swipe && bay >= BAY_MIN && genre !== undefined && fill(shelves.get(genre)!, bay).length === 1;
  for (let i = 0; i < order.length; i++) {
    const genre = order[i]!;
    const plates: Plate[] = [{ genre, count: shelves.get(genre)!.length, x: 0 }];
    let lines = fill(shelves.get(genre)!, swipe ? Infinity : width);
    let split = 0;
    const next = order[i + 1];
    if (small(genre) && small(next)) {
      i++;
      const from = bay + SPLIT;
      split = bay + SPLIT / 2;
      plates.push({ genre: next!, count: shelves.get(next!)!.length, x: from });
      const right = fill(shelves.get(next!)!, bay)[0]!;
      lines = [{ books: [...lines[0]!.books, ...right.books.map((book) => ({ ...book, x: book.x + from }))], width: from + right.width }];
    }
    rows.push({ key: `${plates.map(({ genre: id }) => id).join('+')}-head`, kind: 'head', y, height: HEAD, plates, split, books: [], width: 0 });
    y += HEAD;
    put(plates, lines, split);
  }
  return { rows, height: y };
}

/** y 座標が from〜to にかかる段の範囲 [始まり, 終わり)。段は上から順に並んでいる */
export function visibleRows(rows: Row[], from: number, to: number): [number, number] {
  const first = (test: (row: Row) => boolean) => {
    let [low, high] = [0, rows.length];
    while (low < high) {
      const middle = (low + high) >> 1;
      if (test(rows[middle]!)) high = middle;
      else low = middle + 1;
    }
    return low;
  };
  return [first((row) => row.y + row.height > from), first((row) => row.y >= to)];
}
