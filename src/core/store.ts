import { BRAND } from '../brand.ts';
import { makeBackup } from './backup.ts';
import { Database } from './db.ts';
import { DEMO, demoLibrary } from './demo.ts';
import { planMerge, type Arrival, type Library, type Plan } from './merge.ts';
import { toItem } from './query.ts';
import { LoadError, type Book, type Item, type Note, type Shelf } from './types.ts';

export type LibraryName = 'demo' | 'mine';
/** ids があれば、その本の記録だけが変わった。無ければ全体が変わった */
export interface Change {
  ids?: string[];
}
type Message = { library: LibraryName; rev: number; ids?: string[] } | { open: LibraryName };

const POINTER = `${BRAND.slug}.library`;
const FULL = 'ブラウザに保存できませんでした。空き容量を確かめてください。変更はまだ保存されていません。';

const CLOSED = '保存した本棚を開けませんでした。ほかのタブを閉じて、もう一度お試しください。';

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch { /* 保存できなくても、この画面では使える */ }
};

/**
 * 画面が見る本棚。デモ用と自分用で保存先（IndexedDB）を分け、どちらを開いているかだけを切り替える。
 * 変更は必ず先に保存し、保存できた値で画面を更新する。
 */
export class Store {
  library: LibraryName = 'demo';
  items: Item[] = [];
  shelves: Shelf[] = [];
  /** 保存領域が使えない（プライベートブラウズなど）。画面を閉じると消える */
  volatile = false;

  private books = new Map<string, Book>();
  private notes = new Map<string, Note>();
  private byId = new Map<string, Item>();
  private images = new Map<string, Blob>();
  /** 保存領域が使えないとき、開いていないほうの本棚を取っておく場所 */
  private readonly stash = new Map<LibraryName, Library & { images: Map<string, Blob> }>();
  private rev = 0;
  private db: Database | null = null;
  private readonly listeners = new Set<(change: Change) => void>();
  private readonly channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(BRAND.slug);
  /** 読み直しと書き込みの順番を守る列 */
  private queue: Promise<unknown> = Promise.resolve();

  get(id: string): Item | undefined {
    return this.byId.get(id);
  }
  onChange(listener: (change: Change) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  private emit(change: Change = {}): void {
    for (const listener of [...this.listeners]) listener(change);
  }

  private line<T>(work: () => Promise<T>): Promise<T> {
    const next = this.queue.then(work, work);
    this.queue = next.catch(() => {});
    return next;
  }

  async start(): Promise<void> {
    const wanted = read(POINTER);
    // 自分の本棚が空なら（保存領域がブラウザに片付けられたときも含めて）、デモを見せる
    await this.line(async () => {
      if (wanted === 'demo' || !(await this.connect('mine')) || !this.items.length) await this.connect('demo');
    });
    if (this.channel) this.channel.onmessage = ({ data }: MessageEvent<Message>) => void this.line(() => this.hear(data));
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) void this.line(() => this.catchUp());
    });
    addEventListener('pageshow', ({ persisted }) => persisted && void this.line(() => this.catchUp()));
  }

  /** 保存先を開いて読む。開けなければ、この画面の中だけで動かす */
  private async connect(library: LibraryName): Promise<boolean> {
    if (this.volatile && !this.db) this.stash.set(this.library, { books: [...this.books.values()], notes: this.notes, shelves: this.shelves, images: this.images });
    this.db?.close();
    this.db = null;
    this.library = library;
    this.images = new Map();
    try {
      this.db = await Database.open(`${BRAND.slug}-${library}`);
      let saved = await this.db.load();
      if (library === 'demo' && !saved.books.length) {
        await this.db.merge(demoLibrary());
        saved = await this.db.load();
      }
      this.take(saved);
      this.volatile = false;
      return true;
    } catch {
      this.db?.close();
      this.db = null;
      this.volatile = true;
      const kept = this.stash.get(library);
      this.images = kept?.images ?? new Map();
      this.take({ ...(kept ?? (library === 'demo' ? demoLibrary() : { books: [], notes: new Map<string, Note>(), shelves: [] })), rev: 0 });
      return false;
    }
  }

  /** 本棚を切り替える。保存できていたのに切り替え先を開けないときは、元の本棚に戻して知らせる */
  private async change(library: LibraryName, message = CLOSED): Promise<void> {
    const [from, saved] = [this.library, Boolean(this.db)];
    if ((await this.connect(library)) || !saved) return;
    await this.connect(from);
    this.emit();
    throw new LoadError(message);
  }

  private take({ books, notes, shelves, rev }: { books: Book[]; notes: Map<string, Note>; shelves: Shelf[]; rev: number }): void {
    this.books = new Map(books.map((book) => [book.id, book]));
    this.notes = notes;
    this.shelves = shelves;
    this.rev = rev;
    this.items = books.map((book) => toItem(book, notes.get(book.id)));
    this.byId = new Map(this.items.map((item) => [item.id, item]));
  }

  private async hear(message: Message): Promise<void> {
    if ('open' in message) {
      if (message.open !== this.library) {
        await this.connect(message.open);
        this.emit();
      }
    } else if (message.library === this.library) await this.catchUp(message.ids);
  }

  /** ほかのタブの書き込みを取り込む */
  private async catchUp(ids?: string[]): Promise<void> {
    if (!this.db) return;
    try {
      if ((await this.db.rev()) === this.rev) return;
      const before = this.rev;
      this.take(await this.db.load());
      for (const id of ids ?? this.images.keys()) this.images.delete(id);
      this.emit(ids && this.rev === before + 1 ? { ids } : {});
    } catch { /* 閉じられた保存先。次の操作で知らせる */ }
  }

  /** 保存できたあとの後始末。自分の知らない書き込みが挟まっていたら、全体を読み直す */
  private async settle(rev: number, apply: () => void, ids?: string[]): Promise<void> {
    if (rev === this.rev + 1) {
      this.rev = rev;
      apply();
      this.emit(ids && { ids });
    } else if (this.db) {
      this.take(await this.db.load());
      this.emit();
    }
    this.channel?.postMessage({ library: this.library, rev, ids } satisfies Message);
  }

  /** 1 冊の記録を変える。cover は、画像を足すとき Blob、外すとき null */
  update(id: string, change: (note: Note) => Note, cover?: Blob | null): Promise<void> {
    return this.line(async () => {
      if (!this.db) {
        const next = change(this.notes.get(id) ?? {});
        if (cover) this.images.set(id, cover);
        else if (cover === null) this.images.delete(id);
        this.apply(id, next);
        this.emit({ ids: [id] });
        return;
      }
      const { value, rev } = await this.db.note(id, change, cover).catch(() => { throw new LoadError(FULL); });
      if (cover !== undefined) this.images.delete(id);
      await this.settle(rev, () => value && this.apply(id, value), [id]);
      if (!value) throw new LoadError('この本は、別のタブで消されています。');
    });
  }
  set(id: string, patch: Note, cover?: Blob | null): Promise<void> {
    return this.update(id, (note) => ({ ...note, ...patch }), cover);
  }

  private apply(id: string, note: Note): void {
    const book = this.books.get(id);
    if (!book) return;
    this.notes.set(id, note);
    const item = toItem(book, note);
    this.items[this.items.indexOf(this.byId.get(id)!)] = item;
    this.byId.set(id, item);
  }

  /** 取り込む。デモを見ていても、自分の本棚に切り替えてから足す。デモのバックアップだけは、デモに戻す */
  import(arrival: Arrival): Promise<Plan> {
    return this.line(async () => {
      const from = this.library;
      const to: LibraryName = arrival.books.every(({ id }) => id.startsWith(DEMO)) ? 'demo' : 'mine';
      if (from !== to) await this.change(to);
      if (to === 'demo') arrival = { ...arrival, untouched: demoLibrary().notes };
      try {
        if (!this.db) {
          const plan = planMerge({ books: [...this.books.values()], notes: this.notes, shelves: this.shelves }, arrival);
          for (const [id, cover] of plan.covers) this.images.set(id, cover);
          const books = new Map([...this.books, ...[...plan.filled, ...plan.added].map((book) => [book.id, book] as const)]);
          this.take({ books: [...books.values()], notes: new Map([...this.notes, ...plan.notes]), shelves: [...this.shelves, ...plan.shelves], rev: 0 });
          this.emit();
          return plan;
        }
        const { value, rev } = await this.db.merge(arrival);
        this.images.clear();
        this.take(await this.db.load());
        this.point(to);
        this.emit();
        this.channel?.postMessage({ library: to, rev } satisfies Message);
        void navigator.storage?.persist?.().catch(() => {}); // 容量が足りなくなっても、ブラウザに片付けられにくくする
        return value;
      } catch {
        if (from !== to) await this.connect(from);
        this.emit();
        throw new LoadError(FULL);
      }
    });
  }

  private point(library: LibraryName): void {
    write(POINTER, library);
    this.channel?.postMessage({ open: library } satisfies Message);
  }

  /** 自分の本棚に本があるか。デモを見ているときに「自分の本棚へ戻る」を出すかどうかに使う */
  async hasMine(): Promise<boolean> {
    if (this.library === 'mine') return this.items.length > 0;
    if (this.volatile) return Boolean(this.stash.get('mine')?.books.length);
    try {
      const db = await Database.open(`${BRAND.slug}-mine`);
      const { books } = await db.load();
      db.close();
      return books.length > 0;
    } catch {
      return false;
    }
  }

  /** 開く本棚を切り替える。どちらの記録も消えない */
  open(library: LibraryName): Promise<void> {
    return this.line(async () => {
      await this.change(library);
      this.point(library);
      this.emit();
    });
  }

  /** デモの本棚を、最初の状態に戻して開く。自分の本棚には触れない */
  resetDemo(): Promise<void> {
    return this.line(async () => {
      await this.change('demo');
      if (!this.db) this.take({ ...demoLibrary(), rev: 0 });
      else {
        await this.db.clear();
        await this.db.merge(demoLibrary());
        this.take(await this.db.load());
        this.channel?.postMessage({ library: 'demo', rev: this.rev } satisfies Message);
      }
      this.point('demo');
      this.emit();
    });
  }

  /** 自分の本・記録・棚・表紙をすべて消し、デモに戻る */
  erase(): Promise<void> {
    return this.line(async () => {
      await this.change('mine', '消去できませんでした。ほかのタブを閉じて、もう一度お試しください。');
      if (this.db) {
        const { rev } = await this.db.clear().catch(() => { throw new LoadError('消去できませんでした。ほかのタブを閉じて、もう一度お試しください。'); });
        this.channel?.postMessage({ library: 'mine', rev } satisfies Message);
      }
      await this.connect('demo');
      this.stash.delete('mine');
      this.point('demo');
      this.emit();
    });
  }

  private changeShelves(change: (shelves: Shelf[]) => Shelf[]): Promise<void> {
    return this.line(async () => {
      if (!this.db) {
        this.shelves = change([...this.shelves]);
        const alive = new Set(this.shelves.map(({ id }) => id));
        for (const [id, note] of this.notes) if (note.shelves?.some((shelf) => !alive.has(shelf))) this.apply(id, { ...note, shelves: note.shelves.filter((shelf) => alive.has(shelf)) });
        this.emit();
        return;
      }
      const { rev } = await this.db.shelves(change).catch(() => { throw new LoadError(FULL); });
      this.take(await this.db.load());
      this.emit();
      this.channel?.postMessage({ library: this.library, rev } satisfies Message);
    });
  }

  /** 新しい棚の id を返す。同じ名前の棚があれば、それを使う */
  async addShelf(name: string): Promise<string> {
    let id: string = crypto.randomUUID?.() ?? `shelf-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    await this.changeShelves((shelves) => {
      const known = shelves.find((shelf) => shelf.name === name);
      if (known) id = known.id;
      return known ? shelves : [...shelves, { id, name, seq: Math.max(-1, ...shelves.map(({ seq }) => seq)) + 1 }];
    });
    return id;
  }
  renameShelf(id: string, name: string): Promise<void> {
    return this.changeShelves((shelves) => shelves.map((shelf) => (shelf.id === id ? { ...shelf, name } : shelf)));
  }
  removeShelf(id: string): Promise<void> {
    return this.changeShelves((shelves) => shelves.filter((shelf) => shelf.id !== id));
  }
  putOnShelf(id: string, shelf: string, on: boolean): Promise<void> {
    return this.update(id, (note) => {
      const shelves = (note.shelves ?? []).filter((known) => known !== shelf);
      return { ...note, shelves: on ? [...shelves, shelf] : shelves };
    });
  }

  async cover(id: string): Promise<Blob | undefined> {
    return this.images.get(id) ?? await this.db?.cover(id).catch(() => undefined);
  }

  async backup(): Promise<string> {
    const covers = this.db ? await this.db.covers() : this.images;
    return makeBackup({ books: [...this.books.values()], notes: this.notes, shelves: this.shelves }, covers);
  }
}

export const store = new Store();
