import type { Book, Note } from './types.ts';
import { LoadError } from './types.ts';
import { decodeText, parseCsv } from './csv.ts';
import { pickGenre } from './genres.ts';
import { bare, cleanTitle, parseDate } from './text.ts';
import { isCredential, type ZipFile } from './zip.ts';

/** 許可リスト。ここに無い名前のファイルは、中身を読まない */
const FILES = {
  owner: /^digital\.content\.ownership.*\.json$/i,
  author: /customerauthornamerelationship.*\.csv$/i,
  genre: /customergenres.*\.csv$/i,
  tag: /customertags.*\.csv$/i,
  read: /automarkasread.*\.csv$/i,
};
type Kind = keyof typeof FILES;

const kindOf = (path: string): Kind | undefined => {
  if (isCredential(path)) return undefined;
  const base = path.split(/[\\/]/).pop()!;
  return (Object.keys(FILES) as Kind[]).find((kind) => FILES[kind].test(base));
};
export const isKindleFile = (path: string): boolean => Boolean(kindOf(path));

/** 取り込んだ本と、それに付いてきた記録。Kindle.zip の★評価と既読は、本人の手直しと区別できるよう本のほうに持たせる */
export interface Incoming {
  books: Book[];
  notes: Map<string, Note>;
}

const clean = (value: unknown): string => String(value ?? '').trim().replace(/^not (?:available|applicable)$/i, '');
const asinOf = (value: unknown): string => clean(value).toUpperCase();

export const DAMAGED = '本の一覧の一部が壊れていて読めませんでした。Kindle.zip をそのまま入れるか、解凍し直してから入れてください。';

/** 1 つの JSON でも、1 行に 1 件の形でも読む。解凍が途中で終わったファイルで、本が黙って減らないようにする */
function readRecords(text: string): any[] {
  try {
    return [JSON.parse(text)].flat();
  } catch {
    return text.split('\n').flatMap((line) => {
      try {
        return line.trim() ? [JSON.parse(line)].flat() : [];
      } catch {
        throw new LoadError(DAMAGED);
      }
    });
  }
}

/** 読み放題・貸し出し・試し読みは蔵書に数えない */
const BORROWED = /unlimited|lending|loan|sample|rental|subscription|dictionary/i;

function ownedBooks(records: any[]): Book[] {
  const owned = new Map<string, Book>();
  for (const record of records) {
    const resource = record?.resource;
    if (clean(resource?.resourceType).toLowerCase() !== 'kindleebook') continue;
    const rights = [record.rights ?? []].flat()
      .filter((right: any) => /^active$/i.test(clean(right?.rightStatus)) && !BORROWED.test(clean(right?.origin?.originType)));
    const title = cleanTitle(clean(resource['Product Name'] ?? resource.productName));
    const id = asinOf(resource.ASIN ?? resource.asin) || (title && `T:${bare(title)}`);
    if (!rights.length || !id) continue;
    const dates = rights.map((right: any) => parseDate(clean(right.acquiredDate))).filter(Boolean);
    const added = dates.length ? Math.min(...dates) : 0;
    const known = owned.get(id);
    // 同じ本の権利が何件にも分かれていることがある。いちばん早い日付を採る
    owned.set(id, {
      id,
      title: known?.title || title,
      authors: [],
      genre: 'none',
      pages: 0,
      added: known?.added && added ? Math.min(known.added, added) : known?.added || added,
      seq: 0,
    });
  }
  return [...owned.values()];
}

/** ASIN ごとに、欲しい列の値を集める */
function columnsByAsin(texts: string[], asinName: string, names: string[]): Map<string, string[][]> {
  const found = new Map<string, string[][]>();
  const key = (name: string) => name.toLowerCase().replace(/[^a-z]/g, '');
  for (const text of texts) {
    const [head = [], ...rows] = parseCsv(text);
    const keys = head.map(key);
    const at = keys.indexOf(key(asinName));
    const columns = names.map((name) => keys.indexOf(key(name)));
    if (at < 0 || columns[0]! < 0) continue;
    for (const row of rows) {
      const asin = asinOf(row[at]);
      const values = columns.map((column) => clean(row[column]));
      if (!asin || !values[0]) continue;
      const list = found.get(asin);
      if (list) list.push(values);
      else found.set(asin, [values]);
    }
  }
  return found;
}

function starOf(tag: string): number {
  const text = tag.normalize('NFKC');
  if (/^★{1,5}☆*$/.test(text)) return text.replace(/☆/g, '').length;
  const found = text.match(/^(?:★ ?([1-5])|([1-5]) ?-?(?:stars?|★|つ星))$/i);
  return Number(found?.[1] ?? found?.[2] ?? 0);
}

/** 評価を付け直すと前の行も残る。いちばん後まで有効で、いちばん後に付けたものを採る */
function ratingOf(rows: string[][]): number {
  const best = rows.map(([tag, start, end]) => ({ star: starOf(tag!), start: parseDate(start), end: parseDate(end) || Infinity }))
    .filter(({ star }) => star)
    .sort((a, b) => (a.end === b.end ? b.start - a.start : b.end - a.end))[0];
  return best?.star ?? 0;
}

/**
 * 「白川 透子」と、その読みの「シラカワ トウコ」が別の行で並ぶ。漢字の名前と同じ数だけ片仮名の行があれば、読みとみなす。
 * 「ヨナス・エクダール」のように区切りの入った名前や、「こだま うめ」のような平仮名の名前は、読みではなく著者
 */
export function splitAuthors(names: string[]): { authors: string[]; yomi: string } {
  const isYomi = (name: string) => /^[\p{sc=Katakana}ー\s.]+$/u.test(name);
  // 「こだま うめ」と「コダマ ウメ」のように読みが同じなら 1 人。読みではないほうの書き方を残す
  const people = new Map<string, string>();
  for (const name of names.map((text) => text.normalize('NFKC').replace(/\s+/g, ' ').trim()).filter(Boolean)) {
    const known = people.get(bare(name));
    if (!known || (isYomi(known) && !isYomi(name))) people.set(bare(name), name);
  }
  const unique = [...people.values()];
  const kana = unique.filter(isYomi);
  const other = unique.filter((name) => !isYomi(name));
  const isHan = (name: string) => /\p{sc=Han}/u.test(name);
  if (kana.length && kana.length === other.filter(isHan).length) return { authors: other, yomi: other.map((name) => (isHan(name) ? kana.shift()! : name)).join(' ') };
  return { authors: unique, yomi: '' };
}

const BATCH = 24;

export async function readKindle(files: ZipFile[], onProgress?: (done: number, total: number) => void): Promise<Incoming> {
  const wanted = files.flatMap((file) => {
    const kind = kindOf(file.name);
    return kind ? [{ kind, file }] : [];
  });
  if (!wanted.some(({ kind }) => kind === 'owner')) {
    throw new LoadError('本の一覧（Digital.Content.Ownership で始まるファイル）が見つかりませんでした。Amazon の「データをリクエスト」で「Kindle」を選び、届いた Kindle.zip をそのまま入れてください。');
  }
  const texts: Record<Kind, string[]> = { owner: [], author: [], genre: [], tag: [], read: [] };
  for (let i = 0; i < wanted.length; i += BATCH) {
    const batch = wanted.slice(i, i + BATCH);
    const read = await Promise.all(batch.map(async ({ file }) => decodeText(await file.bytes())));
    batch.forEach(({ kind }, j) => texts[kind].push(read[j]!.replace(/^\uFEFF/, '')));
    onProgress?.(i + batch.length, wanted.length);
  }

  const books = ownedBooks(texts.owner.flatMap(readRecords));
  if (!books.length) throw new LoadError('ファイルは開けましたが、購入した Kindle 本が 1 冊も見つかりませんでした。読み放題やサンプルは数えません。本を買ったアカウントのデータか確かめてください。');

  const names = columnsByAsin(texts.author, 'ASIN', ['Author Name']);
  const genres = columnsByAsin(texts.genre, 'ASIN', ['Genre']);
  const tags = columnsByAsin(texts.tag, 'ASIN', ['Tag Name', 'Validity Start', 'Validity End']);
  const marks = columnsByAsin(texts.read, 'active_ASIN', ['file_auto_marked_as_read']);

  // 日付の分からない本は最後
  books.sort((a, b) => (a.added || Infinity) - (b.added || Infinity) || 0);
  for (const [seq, book] of books.entries()) {
    const { authors, yomi } = splitAuthors((names.get(book.id) ?? []).map(([name]) => name!));
    book.seq = seq;
    book.title ||= '書名の記録がない本';
    book.authors = authors;
    if (yomi) book.authorYomi = yomi;
    book.kinds = (genres.get(book.id) ?? []).map(([name]) => name!);
    book.genre = pickGenre(book.kinds, book.title);
    const rating = ratingOf(tags.get(book.id) ?? []);
    const done = (marks.get(book.id) ?? []).some(([mark]) => /^(?:yes|true|1|y)$/i.test(mark!));
    if (rating) book.rating = rating;
    if (done) book.status = 'done';
  }
  return { books, notes: new Map() };
}
