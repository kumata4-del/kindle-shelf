import type { Book, Look, Note, Shelf } from './types.ts';
import { fill, planMerge, type Arrival, type Library, type Plan } from './merge.ts';

/*
 * 1 つの本棚 = 1 つの IndexedDB。書誌（books）と利用者の記録（notes）を別の表に分けてあるので、
 * 取り込みが記録を書き換えることは構造としてできない。
 *
 * 複数のタブから同時に使っても記録を失わないよう、どの書き込みも
 * 「いま保存されている値を同じトランザクションの中で読み、そこへ変更を当てる」形にする。
 * 書き込むたびに rev が 1 つ増え、ほかのタブは自分の持つ rev と見比べて読み直す。
 * 例外は、自動で集めた表紙（art）と、探しても無かった本の印（misses）と、表紙から拾った背の色（looks）。
 * 失っても作り直せる控えなので、本人の画像（covers）とは表を分け、rev も増やさない。
 */

const TABLES = ['books', 'notes', 'shelves', 'covers', 'meta', 'art', 'misses', 'looks'] as const;
type Table = (typeof TABLES)[number];
/** 自分の本棚の中身。消去で空にする表 */
const OWN = TABLES.filter((table) => table !== 'meta');

export interface Snapshot extends Library {
  rev: number;
  /** 自動の表紙がある本と、探しても無かった本の id */
  art: string[];
  misses: string[];
  looks: Map<string, Look>;
}

const ask = <T>(request: IDBRequest<T>): Promise<T> => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function readAll(tx: IDBTransaction): Promise<Library> {
  const [books, ids, notes, shelves] = await Promise.all([
    ask<Book[]>(tx.objectStore('books').getAll()),
    ask(tx.objectStore('notes').getAllKeys()),
    ask<Note[]>(tx.objectStore('notes').getAll()),
    ask<Shelf[]>(tx.objectStore('shelves').getAll()),
  ]);
  return {
    books: books.sort((a, b) => a.seq - b.seq),
    notes: new Map(ids.map((id, i) => [String(id), notes[i]!])),
    shelves: shelves.sort((a, b) => a.seq - b.seq),
  };
}

export class Database {
  private readonly db: IDBDatabase;
  private constructor(db: IDBDatabase) {
    this.db = db;
  }

  static open(name: string): Promise<Database> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(name, 3);
      request.onupgradeneeded = () => {
        // 前の版の本棚には、足りない表だけを足す
        for (const table of TABLES) if (!request.result.objectStoreNames.contains(table)) request.result.createObjectStore(table, ['books', 'shelves'].includes(table) ? { keyPath: 'id' } : undefined);
      };
      request.onsuccess = () => {
        request.result.onversionchange = () => request.result.close();
        resolve(new Database(request.result));
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('blocked'));
    });
  }

  close(): void {
    this.db.close();
  }

  /** 書いて、版を 1 つ進める */
  private write<T>(tables: Table[], body: (tx: IDBTransaction) => Promise<T>): Promise<{ value: T; rev: number }> {
    return this.commit([...tables, 'meta'], async (tx) => {
      const value = await body(tx);
      const meta = tx.objectStore('meta');
      const rev = Number((await ask(meta.get('rev'))) ?? 0) + 1;
      meta.put(rev, 'rev');
      return { value, rev };
    });
  }

  /** body の途中で何か 1 つでも失敗したら、全部なかったことにする */
  private async commit<T>(tables: Table[], body: (tx: IDBTransaction) => Promise<T>): Promise<T> {
    const tx = this.db.transaction(tables, 'readwrite');
    const done = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error('aborted'));
    });
    try {
      const value = await body(tx);
      await done;
      return value;
    } catch (error) {
      done.catch(() => {});
      try {
        tx.abort();
      } catch { /* もう終わっている */ }
      throw error;
    }
  }

  async load(): Promise<Snapshot> {
    const tx = this.db.transaction([...TABLES], 'readonly');
    const keys = (table: Table) => ask(tx.objectStore(table).getAllKeys()).then((ids) => ids.map(String));
    const [library, rev, art, misses, dressed, looks] = await Promise.all([readAll(tx), ask(tx.objectStore('meta').get('rev')), keys('art'), keys('misses'), keys('looks'), ask<Look[]>(tx.objectStore('looks').getAll())]);
    return { ...library, rev: Number(rev ?? 0), art, misses, looks: new Map(dressed.map((id, i) => [id, looks[i]!])) };
  }

  async rev(): Promise<number> {
    return Number((await ask(this.db.transaction('meta', 'readonly').objectStore('meta').get('rev'))) ?? 0);
  }

  /** 1 冊の記録を変える。ほかのタブで本が消えていたら、何も書かず undefined を返す */
  note(id: string, change: (note: Note) => Note, cover?: Blob | null) {
    return this.write(['books', 'notes', 'covers'], async (tx) => {
      const [exists, note] = await Promise.all([ask(tx.objectStore('books').getKey(id)), ask<Note | undefined>(tx.objectStore('notes').get(id))]);
      if (exists === undefined) return undefined;
      const next = change(note ?? {});
      tx.objectStore('notes').put(next, id);
      if (cover) tx.objectStore('covers').put(cover, id);
      else if (cover === null) tx.objectStore('covers').delete(id);
      return next;
    });
  }

  /** 差分の取り込み。読む・見比べる・書くを 1 つのトランザクションで行うので、2 つのタブから同時に入れても重複しない */
  merge(arrival: Arrival): Promise<{ value: Plan; rev: number }> {
    return this.write(['books', 'notes', 'shelves', 'covers'], async (tx) => {
      const plan = planMerge(await readAll(tx), arrival);
      for (const book of [...plan.added, ...plan.filled]) tx.objectStore('books').put(book);
      for (const [id, note] of plan.notes) tx.objectStore('notes').put(note, id);
      for (const shelf of plan.shelves) tx.objectStore('shelves').put(shelf);
      for (const [id, cover] of plan.covers) tx.objectStore('covers').put(cover, id);
      return plan;
    });
  }

  /** 棚の一覧を変える。消えた棚は、入っていた本の記録からも外す */
  shelves(change: (shelves: Shelf[]) => Shelf[]) {
    return this.write(['shelves', 'notes'], async (tx) => {
      const table = tx.objectStore('shelves');
      const before = await ask<Shelf[]>(table.getAll());
      const after = change(before.sort((a, b) => a.seq - b.seq));
      const gone = before.filter(({ id }) => !after.some((shelf) => shelf.id === id)).map(({ id }) => id);
      for (const id of gone) table.delete(id);
      for (const shelf of after) table.put(shelf);
      if (gone.length) {
        const notes = tx.objectStore('notes');
        const [ids, values] = await Promise.all([ask(notes.getAllKeys()), ask<Note[]>(notes.getAll())]);
        values.forEach((note, i) => {
          if (note.shelves?.some((id) => gone.includes(id))) notes.put({ ...note, shelves: note.shelves.filter((id) => !gone.includes(id)) }, ids[i]);
        });
      }
      return after;
    });
  }

  /** 選んだ画像をまとめて表紙にする。本棚に無い本の画像は捨て、付いた本の記録を返す */
  hang(covers: Map<string, Blob>, image: string) {
    return this.write(['books', 'notes', 'covers'], async (tx) => {
      const [books, notes, images] = [tx.objectStore('books'), tx.objectStore('notes'), tx.objectStore('covers')];
      const done = await Promise.all([...covers].map(async ([id, cover]) => {
        const [exists, note] = await Promise.all([ask(books.getKey(id)), ask<Note | undefined>(notes.get(id))]);
        if (exists === undefined) return [];
        const next: Note = { ...note, image };
        notes.put(next, id);
        images.put(cover, id);
        return [[id, next] as const];
      }));
      return new Map(done.flat());
    });
  }

  /** 書誌の空欄を埋める。埋まった本を返す */
  fill(found: Map<string, Partial<Book>>) {
    return this.write(['books'], async (tx) => {
      const table = tx.objectStore('books');
      const books = await Promise.all([...found.keys()].map((id) => ask<Book | undefined>(table.get(id))));
      const filled = books.flatMap((book) => (book && fill(book, found.get(book.id)!)) ?? []);
      for (const book of filled) table.put(book);
      return filled;
    });
  }

  /** 自動の表紙をしまう。null は、探しても無かった印。集めるあいだに消えた本なら、しまわず false */
  keep(id: string, cover: Blob | null): Promise<boolean> {
    return this.commit(['books', 'art', 'misses'], async (tx) => {
      if ((await ask(tx.objectStore('books').getKey(id))) === undefined) return false;
      if (cover) tx.objectStore('art').put(cover, id);
      else tx.objectStore('misses').put(Date.now(), id);
      return true;
    });
  }

  /** 背の色をしまう。拾うあいだに消えた本の分は、残さない */
  dress(looks: ReadonlyMap<string, Look>): Promise<void> {
    return this.commit(['books', 'looks'], async (tx) => {
      const alive = await Promise.all([...looks.keys()].map((id) => ask(tx.objectStore('books').getKey(id))));
      for (const id of alive) if (id !== undefined) tx.objectStore('looks').put(looks.get(String(id)), id);
    });
  }

  forget(): Promise<void> {
    return this.commit(['misses'], async (tx) => void tx.objectStore('misses').clear());
  }

  /** art なら自動の表紙、そうでなければ本人の画像 */
  cover(id: string, art = false): Promise<Blob | undefined> {
    const table = art ? 'art' : 'covers';
    return ask<Blob | undefined>(this.db.transaction(table, 'readonly').objectStore(table).get(id));
  }

  async covers(): Promise<Map<string, Blob>> {
    const table = this.db.transaction('covers', 'readonly').objectStore('covers');
    const [ids, blobs] = await Promise.all([ask(table.getAllKeys()), ask<Blob[]>(table.getAll())]);
    return new Map(ids.map((id, i) => [String(id), blobs[i]!]));
  }

  clear() {
    return this.write(OWN, async (tx) => {
      for (const table of OWN) tx.objectStore(table).clear();
    });
  }
}
