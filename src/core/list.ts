import type { Book, Note } from './types.ts';
import { LoadError } from './types.ts';
import { parseCsv } from './csv.ts';
import { pickGenre } from './genres.ts';
import { bare, cleanTitle, hash, isDay, parseDate, toIsbn13 } from './text.ts';
import type { Incoming } from './kindle.ts';

/*
 * 書名の列がある CSV と、書名の入った JSON の一覧を読む。見出しは表記が揺れるので、別名の表で引く。
 * 名前は bare() を通した形（小文字・ひらがな・記号なし）で書く
 */
const COLUMNS = {
  title: ['title', '書名', '書籍名', 'たいとる', '本のたいとる', '作品名', '商品名', 'productname', 'itemname', 'booktitle'],
  author: ['author', 'authors', 'authorname', '著者', '著者名', '作者', '作者名', '作家'],
  id: ['asin', 'isbn13', 'isbn', 'isbn10', 'id'],
  genre: ['genre', 'genres', 'じゃんる', 'かてごり', 'かてごりー', '分類', 'category'],
  pages: ['pages', 'ぺーじ数', 'ぺーじ', 'numberofpages', 'pagecount'],
  added: ['orderdate', 'purchasedate', 'acquireddate', 'dateadded', '購入日', '注文日', '取得日', '購入日時', '日付', 'date'],
  volume: ['volume', 'vol', '巻', '巻数'],
  fav: ['favorite', 'fav', 'お気に入り'],
  rating: ['rating', 'myrating', 'star', 'stars', '評価', '星'],
  status: ['status', 'readingstatus', 'exclusiveshelf', '状態', '読書状態', 'すてーたす'],
  read: ['read', '読了', '既読'],
  memo: ['memo', 'note', 'notes', 'review', 'めも', '感想'],
  doneOn: ['doneon', 'dateread', '読了日'],
} as const;
type Field = keyof typeof COLUMNS;
const FIELD_OF = new Map(Object.entries(COLUMNS).flatMap(([field, names]) => names.map((name) => [name as string, field as Field])));

/** 表計算が空欄の代わりに書き出す値 */
const NOTHING = /^(?:n\/?a|#n\/a|null|none|nan|undefined|なし|不明|未設定|未取得|-)?$/i;
const textOf = (value: unknown): string => {
  const text = String(value ?? '').trim();
  return NOTHING.test(text) ? '' : text;
};
const YES = /^(?:true|yes|y|1|はい|[○◯〇✓✔★♥❤]️?|読了|既読|済み?|お気に入り|read|done|finished)$/i;

type Row = Partial<Record<Field, unknown>>;

function toRow(pairs: [string, unknown][]): Row {
  const values = new Map(pairs.map(([name, value]) => [bare(name), value]));
  const row: Row = {};
  for (const [field, names] of Object.entries(COLUMNS)) {
    const name = names.find((key) => textOf(values.get(key)));
    if (name) row[field as Field] = values.get(name);
  }
  return row;
}

function authorsOf(value: unknown): string[] {
  const names = [value ?? []].flat().flatMap((item: any) => textOf(item?.name ?? item).split(/\s*[,、;/／|&＆]\s*|\s+and\s+/i));
  return [...new Set(names.map((name) => name.replace(/[(（[](?:著|訳|編|監修|イラスト|author|translator)[^)）\]]*[)）\]]$/i, '').trim()).filter(Boolean))];
}

const numberOf = (value: unknown): number => Number(textOf(value).normalize('NFKC').replace(/,/g, '').match(/\d+(?:\.\d+)?/)?.[0] ?? 0);

function idOf(value: unknown, title: string, authors: string[]): string {
  const text = textOf(value).normalize('NFKC').toUpperCase().replace(/[-\s="]/g, '');
  const isbn = toIsbn13(text);
  if (isbn) return isbn;
  if (/^B[A-Z0-9]{9}$/.test(text)) return text;
  // 長い書名は巻数が後ろにあるので、切り詰める前の全体を混ぜる
  return `T:${bare(title).slice(0, 80)}:${hash(`${bare(title)}|${bare(authors.join())}`).toString(36)}`;
}

function statusOf(row: Row): Note['status'] {
  const text = textOf(row.status);
  if (/読了|既読|^(?:done|read|finished|completed)$/i.test(text)) return 'done';
  if (/未読|積読|unread|to-?read|not started/i.test(text)) return 'unread';
  if (/読書中|読んでいる|途中|reading|in progress|started/i.test(text)) return 'reading';
  return YES.test(textOf(row.read)) ? 'done' : undefined;
}

/** 書名に巻数が入っているか。「20世紀少年」の 20 や 2 は巻数ではない */
const hasVolume = (title: string, volume: string): boolean => {
  if (/^[\d.]+$/.test(volume)) return new RegExp(`\\D0*${volume}(?!\\d)`).test(title.normalize('NFKC'));
  const end = (text: string) => bare(text).replace(/巻$/, '');
  // 「架空物語(上) (架空文庫)」のように、巻の後ろに文庫名や副題が続くこともある
  return end(title).endsWith(end(volume)) || title.normalize('NFKC').split(/[^\p{L}\p{N}]+/u).some((part) => end(part) === end(volume));
};

export function readRows(rows: Row[]): Incoming {
  const books = new Map<string, Book>();
  const notes = new Map<string, Note>();
  const volumes = new Map<string, string>();
  for (const row of rows) {
    const plain = cleanTitle(textOf(row.title));
    if (!plain) continue;
    // 巻数が別の列にある一覧では、書名だけだと全巻が同じ本になる
    const cell = textOf(row.volume).normalize('NFKC');
    // 「上」や「BOOK1 後編」のこともある。数だけに縮めると、別の巻が同じ本になる
    const volume = /^(?:第|vol(?:ume)?\.?|no\.?|#)?\s*[\d.]+\s*[巻話冊]?$/i.test(cell) ? String(numberOf(cell) || '') : cell;
    let title = volume && !hasVolume(plain, volume) ? `${plain} ${volume}` : plain;
    const authors = authorsOf(row.author);
    let id = idOf(row.id, title, authors);
    if (id.startsWith('T:') && books.has(id) && volumes.get(id) !== volume) {
      // 「架空1/2」のように、書名の数字が巻数と紛れていた
      title = `${plain} ${volume}`;
      id = idOf(row.id, title, authors);
    }
    if (books.has(id)) continue;
    volumes.set(id, volume);
    const kinds = [row.genre ?? []].flat().flatMap((name) => textOf(name).split(/[,/>;、]/)).map((name) => name.trim()).filter(Boolean);
    books.set(id, {
      id,
      title,
      authors,
      genre: pickGenre(kinds, title),
      kinds,
      pages: Math.min(9999, Math.round(numberOf(row.pages))),
      added: parseDate(textOf(row.added)),
      seq: books.size,
    });
    const rating = Math.round(numberOf(row.rating)) || (textOf(row.rating).match(/[★⭐]/g)?.length ?? 0);
    const status = statusOf(row);
    // 時差の付いた時刻でも、書いてあるとおりの日付を採る
    const day = textOf(row.doneOn).slice(0, 10);
    const done = parseDate(textOf(row.doneOn));
    const doneOn = isDay(day) ? day : done ? new Date(done).toISOString().slice(0, 10) : '';
    const memo = textOf(row.memo).slice(0, 2000);
    const note: Note = {
      ...(YES.test(textOf(row.fav)) && { fav: true }),
      ...(rating >= 1 && rating <= 5 && { rating }),
      ...(status && { status }),
      ...(doneOn && { status: 'done', doneOn }),
      ...(memo && { memo }),
    };
    if (Object.keys(note).length) notes.set(id, note);
  }
  return { books: [...books.values()], notes };
}

export function readListCsv(text: string): Incoming {
  const rows = parseCsv(text);
  const head = rows.slice(0, 20).findIndex((row) => row.some((name) => FIELD_OF.get(bare(name)) === 'title'));
  if (head < 0) throw new LoadError('CSV の中に書名の列が見つかりませんでした。見出しの行に「書名」か「title」を入れてください。');
  const names = rows[head]!;
  return readRows(rows.slice(head + 1).map((row) => toRow(names.map((name, i) => [name, row[i]]))));
}

export function readListJson(data: unknown): Incoming {
  const isBook = (item: unknown): item is object => Boolean(item) && typeof item === 'object' && !Array.isArray(item)
    && Object.keys(item as object).some((name) => FIELD_OF.get(bare(name)) === 'title');
  const lists = [data, ...(data && typeof data === 'object' ? Object.values(data) : [])];
  const list = lists.find((value): value is unknown[] => Array.isArray(value) && value.some(isBook));
  if (!list) throw new LoadError('JSON の中に本の一覧が見つかりませんでした。title（書名）の入った一覧か、このアプリのバックアップを入れてください。');
  return readRows(list.filter(isBook).map((item) => toRow(Object.entries(item))));
}
