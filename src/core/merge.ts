import type { Book, Note, Shelf } from './types.ts';
import { bare, isAsin } from './text.ts';

export interface Library {
  books: Book[];
  notes: Map<string, Note>;
  shelves: Shelf[];
}

/** 取り込むもの。covers と restore は、バックアップが混ざっているときだけ持つ */
export interface Arrival extends Library {
  covers?: Map<string, Blob>;
  /** バックアップから来た記録。既にある本でも、手元に無い項目をこれで補う */
  restore?: Map<string, Note>;
  /** はじめから入っていた記録（デモだけ）。本人が選んだ値ではないので、同じ値のままなら restore が勝つ */
  untouched?: Map<string, Note>;
  /** 一緒に渡されたが、開かなかったファイルの数 */
  skipped?: number;
}

export interface Plan {
  /** 新しく増える本 */
  added: Book[];
  /** 書誌の空欄だけが埋まる、既にある本 */
  filled: Book[];
  /** 書き込む記録 */
  notes: Map<string, Note>;
  shelves: Shelf[];
  covers: Map<string, Blob>;
  /** 既にあって、そのまま保たれる本の数 */
  kept: number;
  /** バックアップから記録を補った、既にある本の数 */
  restored: number;
}

/** ASIN か ISBN の分かっている本。書名から作った番号は T: で始まる */
const numbered = (book: Book) => !book.id.startsWith('T:');
const nameKey = (book: Book) => `${bare(book.title)}|${bare(book.authors[0] ?? '')}`;

/**
 * いまの本棚に、取り込むものを重ねる計画を作る。書き込みはしない。
 * 決まりは 2 つだけ。無い本を足す。既にある本の記録（Note）には触れない。
 */
export function planMerge(current: Library, incoming: Arrival): Plan {
  const byId = new Map<string, Book>();
  const byName = new Map<string, Book>();
  /** 書名だけの索引。同じ書名の本が 2 冊以上あれば、どちらか決められないので null */
  const byTitle = new Map<string, Book | null>();
  const index = (book: Book) => {
    byId.set(book.id, book);
    byName.set(nameKey(book), book);
    const other = byTitle.get(bare(book.title));
    byTitle.set(bare(book.title), other === undefined || other?.id === book.id ? book : null);
  };
  current.books.forEach(index);
  const plan: Plan = { added: [], filled: [], notes: new Map(), shelves: [], covers: new Map(), kept: current.books.length, restored: 0 };

  // 同じ id か、同じ名前の棚は、既にある棚とみなす
  const shelfOf = new Map<string, string>();
  for (const shelf of incoming.shelves) {
    const known = [...current.shelves, ...plan.shelves].find((old) => old.id === shelf.id || old.name === shelf.name);
    shelfOf.set(shelf.id, known?.id ?? shelf.id);
    if (!known) plan.shelves.push({ ...shelf, seq: current.shelves.length + plan.shelves.length });
  }
  const moved = (note: Note): Note => ({
    ...note,
    ...(note.shelves && { shelves: [...new Set(note.shelves.flatMap((id) => shelfOf.get(id) ?? []))] }),
  });

  let seq = current.books.reduce((max, book) => Math.max(max, book.seq), -1);
  const fresh = new Set<string>();
  for (const book of incoming.books) {
    // 番号が違っても、どちらかに番号が無くて書名と著者が同じなら、同じ本
    // 著者の列が無い一覧もある。片方だけ著者が分からないときは、書名だけで見比べる
    const namesake = byTitle.get(bare(book.title));
    const twin = byName.get(nameKey(book)) ?? (namesake && !namesake.authors.length !== !book.authors.length ? namesake : undefined);
    const known = byId.get(book.id) ?? (twin && !(numbered(twin) && numbered(book)) ? byId.get(twin.id) : undefined); // 名前の索引には、空欄を埋める前の姿が残っていることがある
    const cover = incoming.covers?.get(book.id);
    const news = !known || fresh.has(known.id);
    // 既にある本に補ってよいのは、バックアップから来た記録だけ
    const source = (news ? incoming.notes : incoming.restore)?.get(book.id);
    const note = moved(source ?? {});
    if (!cover) delete note.image;
    if (known && news) {
      // 一緒に渡された別のファイルにも載っていた本。足りない項目だけを補う
      const first = plan.notes.get(known.id) ?? {};
      index(combine(known, book));
      const shelves = note.shelves && first.shelves && [...new Set([...first.shelves, ...note.shelves])];
      if (Object.keys(note).length) plan.notes.set(known.id, { ...note, ...first, ...(shelves && { shelves }) });
      if (cover && note.image && !first.image) plan.covers.set(known.id, cover);
      continue;
    }
    if (!known) {
      const added = { ...book, seq: ++seq };
      plan.added.push(added);
      fresh.add(added.id);
      index(added);
      if (Object.keys(note).length) plan.notes.set(added.id, note);
      if (cover && note.image) plan.covers.set(added.id, cover);
      continue;
    }
    const filled = fill(known, book);
    if (filled) {
      index(filled);
      plan.filled.push(filled);
    }
    if (!source) continue;
    // 一緒に渡された別の本が、もう同じ本に記録を足していることがある
    const own: Note = { ...(plan.notes.get(known.id) ?? current.notes.get(known.id)) };
    const initial = incoming.untouched?.get(known.id);
    if (initial) for (const key of Object.keys(note) as (keyof Note)[]) {
      const [mine, theirs, first] = [own, note, initial].map((from) => JSON.stringify(from[key]));
      if (mine === first && mine !== theirs) delete own[key];
    }
    if (own.design !== undefined) delete note.image; // 手元で装丁を選んである
    const both = { ...note, ...own };
    // 消した棚をバックアップから戻すときは、入っていた本も戻す
    const back = plan.shelves.map(({ id }) => id).filter((id) => note.shelves?.includes(id));
    if (own.shelves && back.length) both.shelves = [...new Set([...own.shelves, ...back])];
    if (!back.length && Object.keys(both).length === Object.keys(own).length) continue;
    if (!plan.notes.has(known.id)) plan.restored++;
    plan.notes.set(known.id, both);
    if (cover && both.image && !own.image) plan.covers.set(known.id, cover);
  }
  return plan;
}

/** 書誌の空欄だけを埋める。埋まるものが無ければ undefined */
export function fill(known: Book, book: Partial<Book>): Book | undefined {
  const gaps: Partial<Book> = {};
  if (!known.authors.length && book.authors?.length) gaps.authors = book.authors;
  if (known.genre === 'none' && book.genre && book.genre !== 'none') {
    gaps.genre = book.genre;
    if (!known.kinds?.length && !book.kinds) gaps.kinds = undefined; // 前の版の本。売り場の代わりに、その棚を使う
  }
  if (!known.kinds?.length && book.kinds?.length) gaps.kinds = book.kinds;
  if (!known.ndc && book.ndc !== undefined && book.ndc !== known.ndc) gaps.ndc = book.ndc;
  // 番号の無い一覧から先に入った本。あとから分かった番号は、Kindle で開くために控える。id は記録の目印なので替えない
  const asin = book.asin ?? book.id;
  if (!numbered(known) && !known.asin && asin && isAsin(asin)) gaps.asin = asin;
  for (const key of ['pages', 'added'] as const) if (!known[key] && book[key]) gaps[key] = book[key];
  for (const key of ['yomi', 'authorYomi'] as const) if (!known[key] && book[key]) gaps[key] = book[key];
  return Object.keys(gaps).length ? { ...known, ...gaps } : undefined;
}

/** 一緒に渡されたファイル同士で、同じ本を 1 冊にする。先の本に、後の本を足す。Kindle.zip の★と既読も補う */
export const combine = (known: Book, book: Book): Book => Object.assign(known, fill(known, book),
  !known.rating && book.rating && { rating: book.rating }, !known.status && book.status && { status: book.status });
