import type { SortId } from '../core/query.ts';
import { GENRES, statusName, type GenreId, type Item } from '../core/types.ts';

export type BoxKey = GenreId | 'all';
export interface Crate { key: BoxKey; items: Item[] }

/** ジャンルごとの箱に分ける。先頭は全部の本。1 冊も無い箱も残し、未分類の箱は要るとき（unsorted）だけ足す */
export function crates(all: Item[], unsorted: boolean): Crate[] {
  const keys: GenreId[] = GENRES.map(({ id }) => id);
  if (unsorted) keys.push('none');
  return [{ key: 'all', items: all }, ...keys.map((key) => ({ key, items: all.filter((item) => item.genre === key) }))];
}

const ROWS = [['あ', 'お'], ['か', 'こ'], ['さ', 'そ'], ['た', 'と'], ['な', 'の'], ['は', 'ほ'], ['ま', 'も'], ['や', 'よ'], ['ら', 'ろ'], ['わ', 'ん']];

/** 五十音の行。key は query.ts で畳んだ読み */
function kanaRow(key: string): string {
  const c = key.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '')[0] ?? '';
  const k = 'ぁぃぅぇぉっゃゅょゎ'.includes(c) ? String.fromCharCode(c.charCodeAt(0) + 1) : c;
  const row = ROWS.find(([lo, hi]) => k >= lo && k <= hi);
  return row ? row[0] : /[a-z]/.test(k) ? 'A' : /\d/.test(k) ? '0' : '漢';
}

const GROUPS: Partial<Record<SortId, (item: Item) => string>> = {
  title: (item) => kanaRow(item.titleKey),
  author: (item) => (item.author ? kanaRow(item.authorKey) : '不明'),
  pages: (item) => (item.pages ? String(Math.floor(item.pages / 100) * 100) : '未取得'),
  rating: (item) => (item.rating ? `★${item.rating}` : 'なし'),
  fav: (item) => (item.fav ? '★' : '☆'),
  status: (item) => statusName(item.status),
};

/** スクラブバーの目盛り。並び順に応じて、五十音の行・状態・通し番号などを [位置, 文字] で返す */
export function dialMarks(view: Item[], sort: SortId): [number, string][] {
  const group = GROUPS[sort];
  if (!group) {
    const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find((s) => view.length / s <= 10) ?? 10000;
    const marks: [number, string][] = view.length ? [[0, '1']] : [];
    for (let i = step; i <= view.length; i += step) if (i > 1) marks.push([i - 1, String(i)]);
    return marks;
  }
  const marks: [number, string][] = [];
  view.forEach((item, i) => {
    const name = group(item);
    if (marks.at(-1)?.[1] !== name) marks.push([i, name]);
  });
  return marks;
}
