import type { Book, GenreId, Item, Note, Shelf, Status } from './types.ts';
import { GENRES, genreName } from './types.ts';
import { judgeBook } from './genres.ts';
import { bare, fold, hash, seriesKey } from './text.ts';

/** 「小暮 灯」を「小暮灯」でも探せるよう、行の中の空白を消す */
const haystack = (text: string): string => fold(text).replace(/[^\S\n]+/g, '');

export const SORTS = [
  { id: 'added', name: '登録順' },
  { id: 'title', name: 'タイトル' },
  { id: 'author', name: '著者' },
  { id: 'pages', name: 'ページ数' },
  { id: 'rating', name: '★評価' },
  { id: 'fav', name: 'お気に入り' },
  { id: 'status', name: 'ステータス' },
] as const;
export type SortId = (typeof SORTS)[number]['id'];

export interface Query {
  text: string;
  status: Status | 'all';
  genre: GenreId | 'all';
  /** カスタム棚の id。空文字なら絞らない */
  shelf: string;
  fav: boolean;
  sort: SortId;
  desc: boolean;
}
export const NO_FILTER = { text: '', status: 'all', genre: 'all', shelf: '', fav: false } as const;

/** 装丁の種類の数。cover/draw.ts の DESIGNS と同じ */
export const DESIGN_COUNT = 9;

export function toItem(book: Book, note: Note = {}): Item {
  const title = note.title || book.title;
  const authors = note.authors ?? book.authors;
  const author = authors.join('、');
  const judged = judgeBook(book);
  const genre = note.genre ?? judged.genre;
  // 読みは、書名や著者名を直した本には使わない
  const yomi = note.title ? undefined : book.yomi;
  const authorYomi = note.authors ? undefined : book.authorYomi;
  const memo = note.memo ?? '';
  const series = hash(seriesKey(book.title) + bare(book.authors[0] ?? ''));
  return {
    id: book.id,
    asin: book.asin ?? book.id,
    title,
    authors,
    author,
    genre,
    unsure: !judged.sure && note.genre === undefined && book.ndc === undefined,
    pages: note.pages ?? book.pages,
    pagesByHand: Boolean(note.pages),
    added: book.added,
    seq: book.seq,
    fav: note.fav ?? false,
    status: note.status ?? book.status ?? 'unread',
    rating: note.rating ?? book.rating ?? 0,
    memo,
    doneOn: note.doneOn ?? '',
    design: note.design ?? series % DESIGN_COUNT,
    image: note.image ?? '',
    shelves: note.shelves ?? [],
    minutes: note.minutes ?? 0,
    series,
    hay: haystack([title, author, yomi, authorYomi, memo, genreName(genre)].filter(Boolean).join('\n')),
    titleKey: fold(yomi ?? title),
    authorKey: fold(authorYomi ?? author),
  };
}

const collator = new Intl.Collator('ja', { numeric: true });
const STATUS_ORDER: Record<Status, number> = { reading: 0, unread: 1, done: 2 };
export const GENRE_ORDER: GenreId[] = [...GENRES.map(({ id }) => id), 'none'];

/** 昇順の並べ方。値の無い本（未取得・評価なし・著者不明）は blank で、昇降どちらでも最後に置く */
const ORDER: Record<SortId, { compare: (a: Item, b: Item) => number; blank?: (item: Item) => boolean }> = {
  added: { compare: (a, b) => a.seq - b.seq },
  title: { compare: (a, b) => collator.compare(a.titleKey, b.titleKey) },
  author: { compare: (a, b) => collator.compare(a.authorKey, b.authorKey), blank: (item) => !item.author },
  pages: { compare: (a, b) => a.pages - b.pages, blank: (item) => !item.pages },
  rating: { compare: (a, b) => b.rating - a.rating, blank: (item) => !item.rating },
  fav: { compare: (a, b) => Number(b.fav) - Number(a.fav) },
  status: { compare: (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] },
};

export function sortItems(items: Item[], sort: SortId, desc: boolean): Item[] {
  const { compare, blank } = ORDER[sort];
  const sign = desc ? -1 : 1;
  return [...items].sort((a, b) => (blank ? Number(blank(a)) - Number(blank(b)) : 0)
    || sign * compare(a, b)
    || (sort === 'title' ? 0 : collator.compare(a.titleKey, b.titleKey))
    || a.seq - b.seq);
}

export function filterItems(items: Item[], query: Omit<Query, 'sort' | 'desc'>, shelves: Shelf[]): Item[] {
  const terms = fold(query.text).split(/\s+/).filter(Boolean);
  const names = new Map(shelves.map(({ id, name }) => [id, haystack(name)]));
  // ★評価は「★5」か「★★★★★」。hay に混ぜると、「5」で ★5 の本が、「★★★★」で 5 つ星の本が当たってしまう
  const rated = (rating: number, term: string) => rating > 0 && [`★${rating}`, '★'.repeat(rating)].includes(term.replace(/⭐\ufe0f?/g, '★'));
  return items.filter((item) => (query.status === 'all' || item.status === query.status)
    && (query.genre === 'all' || item.genre === query.genre)
    && (!query.shelf || item.shelves.includes(query.shelf))
    && (!query.fav || item.fav)
    && terms.every((term) => item.hay.includes(term) || rated(item.rating, term) || item.shelves.some((id) => names.get(id)?.includes(term))));
}

export const select = (items: Item[], query: Query, shelves: Shelf[]): Item[] => sortItems(filterItems(items, query, shelves), query.sort, query.desc);

/** 1 冊ガチャの条件。すべて「かつ」で効く */
export interface Draw {
  status: Status | 'all';
  /** 200 ページ以下だけ。ページ数が未取得の本は、軽いと言い切れないので入れない */
  short: boolean;
  genre: GenreId | 'all';
  shelf: string;
}
export const SHORT_PAGES = 200;

export const candidates = (items: Item[], draw: Draw): Item[] => items.filter((item) => (draw.status === 'all' || item.status === draw.status)
  && (!draw.short || (item.pages > 0 && item.pages <= SHORT_PAGES))
  && (draw.genre === 'all' || item.genre === draw.genre)
  && (!draw.shelf || item.shelves.includes(draw.shelf)));

/** count 冊を重なりなく選ぶ。前回出た本（last）は、ほかに足りるだけあれば避ける */
export function drawBooks(pool: Item[], count: number, last: Iterable<string> = [], rng: () => number = Math.random): Item[] {
  const seen = new Set(last);
  const fresh = pool.filter((item) => !seen.has(item.id));
  const from = fresh.length >= Math.min(count, pool.length) ? fresh : [...pool];
  for (let i = 0; i < Math.min(count, from.length); i++) {
    const j = i + Math.floor(rng() * (from.length - i));
    [from[i], from[j]] = [from[j]!, from[i]!];
  }
  return from.slice(0, count);
}
