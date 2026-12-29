import { prefs, ZOOM } from '../core/prefs.ts';
import { genreName, type Item } from '../core/types.ts';
import { dress } from '../cover/look.ts';
import { paint } from '../cover/view.ts';
import { h, icon } from '../ui/dom.ts';
import { arrange, visibleRows, type Arrangement, type Placed, type Row } from './layout.ts';
import { bookElement, pagesText } from './spine.ts';
import { placeTag } from './tag.ts';

const MARGIN = 420; // 画面の上下に、余分に作っておく高さ
const SIDE = 360; // 横に流す棚で、左右に余分に作っておく幅

interface Mounted {
  row: Row;
  el: HTMLElement;
  run?: HTMLElement;
  /** いま作ってある本と、その範囲 */
  shown: Placed[];
  range?: string;
}

/** 書斎本棚。見えている段と本だけを DOM に置くので、2,000 冊でも要素は千前後で済む */
export class StudyView {
  readonly el = h('div', { class: 'study', tabindex: -1 });
  private readonly shelfCase = h('div', { class: 'case' });
  private readonly empty = h('div', { class: 'empty', hidden: true });
  private readonly tag = h('div', { class: 'tag', hidden: true, 'aria-hidden': 'true' });
  private items: Item[] = [];
  private map: Arrangement = { rows: [], height: 0 };
  private readonly mounted = new Map<string, Mounted>();
  /** 横に流した位置。段を作り直しても、画面の外へ出ても覚えておく */
  private readonly offsets = new Map<string, number>();
  private favorites = new Set<string>();
  private turning = new Set<string>();
  private current = '';
  /** 差し札を添えている本 */
  private tagged: HTMLElement = this.el;
  private width = 0;
  /** 横に流す棚で、本を並べられる幅 */
  private room = 0;
  /** 3D へ移るあいだ覚えておく、縦に流した位置 */
  private saved = 0;
  private drawing = 0;
  private readonly onzoom: (zoom: number) => void;

  constructor({ open, zoom, clear }: { open: (id: string, book: HTMLElement) => void; zoom: (zoom: number) => void; clear: () => void }) {
    this.onzoom = zoom;
    this.empty.append(h('p', {}, '条件に合う本がありません。'), h('button', { type: 'button', onclick: clear }, '絞り込みを解除'));
    this.el.append(h('div', { class: 'wall', 'aria-hidden': 'true' }), this.shelfCase, this.empty, this.tag);
    this.el.addEventListener('scroll', () => this.schedule(), { passive: true });
    new ResizeObserver(() => {
      if (this.el.clientWidth && this.el.clientWidth !== this.width) this.relayout();
      else this.schedule();
    }).observe(this.el);
    // 書体が遅れて届くと、差し札の幅が変わる
    new ResizeObserver(() => this.settle()).observe(this.tag);
    this.el.addEventListener('click', ({ target }) => {
      const book = (target as Element).closest<HTMLElement>('[data-id]');
      if (!book) return;
      this.tag.hidden = true;
      open(book.dataset.id!, book);
    });
    this.el.addEventListener('keydown', (event) => this.key(event));
    this.el.addEventListener('focusin', ({ target }) => {
      const book = (target as Element).closest<HTMLElement>('[data-id]');
      if (book) this.focusOn(book);
    });
    this.el.addEventListener('focusout', () => { this.tag.hidden = true; });
    this.el.addEventListener('pointerover', ({ target, pointerType }) => {
      const book = (target as Element).closest<HTMLElement>('[data-id]');
      if (pointerType === 'mouse') book ? this.label(book) : (this.tag.hidden = true);
    });
    this.el.addEventListener('pointerleave', () => { this.tag.hidden = true; });
    this.pinch();
  }

  /** 並べる本を差し替える。面陳に変わった本だけ、表紙が正面を向く動きを付ける */
  update(items: Item[]): void {
    const before = this.favorites;
    this.favorites = new Set(items.filter(({ fav }) => fav).map(({ id }) => id));
    const known = new Set(this.items.map(({ id }) => id));
    this.turning = new Set([...this.favorites].filter((id) => known.has(id) && !before.has(id)));
    this.items = items;
    const { focused } = this;
    this.relayout();
    if (focused) this.reveal(focused)?.focus({ preventScroll: true });
    this.turning.clear();
  }

  /** 見た目の変わらない記録が付いて、本の中身だけが新しくなった。棚は作り直さず、これから届く表紙を新しいほうで受ける */
  renew(items: Item[]): void {
    this.items = items;
    const fresh = new Map(items.map((item) => [item.id, item]));
    for (const { books } of this.map.rows) for (const book of books) book.item = fresh.get(book.item.id) ?? book.item;
  }

  /** 表紙が届いた。並びはそのままで、面陳の表紙を描き直し、背の色を拾いにいく */
  repaint(ids: ReadonlySet<string>): void {
    for (const face of this.shelfCase.querySelectorAll<HTMLElement>('.face')) {
      const item = ids.has(face.dataset.id!) && this.items.find(({ id }) => id === face.dataset.id);
      if (item) void paint(face.querySelector('canvas')!, item);
    }
    if (this.el.isConnected) this.dress();
  }

  /** いま作ってある背に、本物の表紙の色を頼む。画面に見えている段が先 */
  private dress(): void {
    const [top, end] = [this.top, this.top + this.el.clientHeight];
    const rows = [...this.mounted.values()];
    const seen = ({ row }: Mounted) => row.y < end && row.y + row.height > top;
    const spines = [...rows.filter(seen), ...rows.filter((one) => !seen(one))].flatMap(({ shown }) => shown).filter(({ face }) => !face);
    dress(spines.map(({ item }) => item), (ids) => this.recolor(ids));
  }

  /** 色の付いた背を、その場で着せ替える。要素は替えないので、選んでいる本も、触れている本も変わらない */
  private recolor(ids: ReadonlySet<string>): void {
    for (const { run, shown } of this.mounted.values()) for (const book of shown) {
      if (book.face || !ids.has(book.item.id)) continue;
      const [old, fresh] = [run!.querySelector<HTMLElement>(`[data-id="${CSS.escape(book.item.id)}"]`)!, bookElement(book, prefs.zoom)];
      old.className = fresh.className;
      old.style.cssText = fresh.style.cssText;
      old.replaceChildren(...fresh.childNodes);
    }
  }

  /** 画面から外すと、流した位置は消える。外す前に覚え、戻したあとに合わせる */
  leave(): void {
    if (this.el.isConnected) this.saved = this.el.scrollTop;
  }
  enter(): void {
    this.relayout();
    this.el.scrollTop = this.saved;
    this.render();
  }

  toTop(): void {
    this.saved = 0;
    this.el.scrollTop = 0;
    this.offsets.clear();
  }

  get swipe(): boolean {
    return prefs.byGenre && (prefs.swipe ?? this.el.clientWidth < 700);
  }

  private get focused(): string | undefined {
    return this.el.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.id : undefined;
  }

  relayout(): void {
    this.width = this.el.clientWidth;
    if (!this.width) return;
    const [anchor, focused] = [this.anchor(), this.focused];
    const post = this.width < 700 ? 8 : 22;
    const inside = Math.min(this.width - post * 2 - (this.width < 700 ? 0 : 48), 1360);
    const pad = this.width < 700 ? 6 : 14;
    this.shelfCase.style.setProperty('--post', `${post}px`);
    this.shelfCase.style.setProperty('--pad', `${pad}px`);
    this.shelfCase.style.width = `${inside + post * 2}px`;
    this.room = inside - pad * 2;
    this.map = arrange(this.items, { width: this.room, zoom: prefs.zoom, byGenre: prefs.byGenre, swipe: this.swipe });
    this.shelfCase.hidden = !this.items.length;
    this.empty.hidden = this.items.length > 0;
    this.shelfCase.style.height = `${this.map.height}px`;
    for (const { el } of this.mounted.values()) el.remove();
    this.mounted.clear();
    this.tag.hidden = true;
    if (anchor) {
      const row = this.rowOf(anchor.id);
      if (row) this.el.scrollTop = Math.max(0, row.y - anchor.offset);
    }
    this.render();
    // 本の要素は作り直した。選んでいた本へ戻し、続けて矢印キーで動けるようにする。大きさを変えたときに見ている場所は動かさない
    if (focused) this.shelfCase.querySelector<HTMLElement>(`[data-id="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
  }

  /** 画面のいちばん上に見えている本と、その段の画面上の位置。並べ直しても同じあたりを見せるために使う */
  private anchor(): { id: string; offset: number } | null {
    if (this.el.scrollTop < 8) return null;
    const [first, last] = visibleRows(this.map.rows, this.top, this.top + this.el.clientHeight);
    const row = this.map.rows.slice(first, last).find(({ kind }) => kind === 'books');
    return row ? { id: row.books[0]!.item.id, offset: row.y - this.el.scrollTop } : null;
  }
  private get top(): number {
    return this.el.scrollTop - this.shelfCase.offsetTop;
  }
  private rowOf(id: string): Row | undefined {
    return this.map.rows.find((row) => row.books.some(({ item }) => item.id === id));
  }

  private schedule(): void {
    this.drawing ||= requestAnimationFrame(() => {
      this.drawing = 0;
      this.render();
    });
  }

  private render(): void {
    if (!this.width) return;
    const [first, last] = visibleRows(this.map.rows, this.top - MARGIN, this.top + this.el.clientHeight + MARGIN);
    const wanted = new Set(this.map.rows.slice(first, last).map(({ key }) => key));
    for (const [key, { el }] of this.mounted) {
      if (wanted.has(key)) continue;
      el.remove();
      this.mounted.delete(key);
    }
    const fresh = this.map.rows.slice(first, last).filter(({ key }) => !this.mounted.has(key));
    for (const row of fresh) this.mount(row);
    this.reach();
    this.settle();
    if (fresh.length) this.dress();
  }

  /** Tab で棚に入れるよう、いま作ってある本のうち必ず 1 冊を止まる先にする */
  private reach(): void {
    if (this.shelfCase.querySelector('[data-id][tabindex="0"]')) return;
    this.shelfCase.querySelector('[data-id]')?.setAttribute('tabindex', '0');
  }

  private mount(row: Row): void {
    const style = `top:${row.y}px;height:${row.height}px`;
    if (row.kind === 'head') {
      const el = h('div', { class: 'shelf-head', style }, ...row.plates.map(({ genre, count, x }) =>
        h('h2', { class: 'plate', style: x ? `--x:${x}px` : '' }, h('span', {}, genreName(genre)), h('small', {}, `${count} 冊`))));
      // 全部見えている段には、送るボタンを出さない
      const next = this.map.rows[this.map.rows.indexOf(row) + 1];
      if (this.swipe && next && next.width > this.room) {
        const name = genreName(row.plates[0]!.genre);
        const step = (sign: number) => () => {
          const books = this.mounted.get(`${row.plates[0]!.genre}-0`)?.el.firstElementChild;
          books?.scrollBy({ left: sign * books.clientWidth * 0.8, behavior: 'smooth' });
        };
        el.append(h('div', { class: 'slide' },
          h('button', { type: 'button', 'aria-label': `${name}の棚を左へ`, onclick: step(-1) }, icon('prev')),
          h('button', { type: 'button', 'aria-label': `${name}の棚を右へ`, onclick: step(1) }, icon('next'))));
      }
      this.shelfCase.append(el);
      this.mounted.set(row.key, { row, el, shown: [] });
      return;
    }
    const run = h('div', { class: 'run', style: this.swipe ? `width:${row.width}px` : '' });
    const books = h('div', { class: this.swipe ? 'books swipe' : 'books' }, run);
    const el = h('section', { class: 'shelf-row', style, 'aria-label': row.plates.length ? `${row.plates.map(({ genre }) => genreName(genre)).join('と')}の棚` : '本棚' }, books);
    if (row.split) el.append(h('div', { class: 'split', style: `--x:${row.split}px` }));
    const mounted: Mounted = { row, el, run, shown: [] };
    this.shelfCase.append(el);
    this.mounted.set(row.key, mounted);
    if (this.swipe) {
      books.scrollLeft = this.offsets.get(row.key) ?? 0;
      books.addEventListener('scroll', () => {
        this.offsets.set(row.key, books.scrollLeft);
        if (this.fill(mounted, books)) this.dress();
        this.reach();
        this.settle();
      }, { passive: true });
    }
    this.fill(mounted, books);
  }

  /** 段に本を置く。横に流す棚では、見えるあたりだけ。置き直したら true */
  private fill(mounted: Mounted, books: HTMLElement): boolean {
    const { row, run } = mounted;
    let list = row.books;
    if (this.swipe) {
      const [from, to] = [books.scrollLeft - SIDE, books.scrollLeft + this.width + SIDE];
      const first = list.findIndex(({ x, w }) => x + w > from);
      const end = list.findIndex(({ x }) => x > to);
      list = list.slice(Math.max(0, first), end < 0 ? undefined : end);
    }
    const range = `${list[0]?.item.id}/${list.length}`;
    if (range === mounted.range) return false;
    mounted.range = range;
    mounted.shown = list;
    const had = new Map([...run!.children].map((el) => [(el as HTMLElement).dataset.id!, el]));
    run!.replaceChildren(...list.map((book) => {
      const { id } = book.item;
      const el = (had.get(id) as HTMLElement | undefined) ?? bookElement(book, prefs.zoom);
      el.tabIndex = id === (this.current || this.items[0]?.id) ? 0 : -1;
      if (this.turning.has(id)) el.classList.add('turning');
      if (id === this.el.dataset.taken) el.toggleAttribute('data-away', true); // 手に取っているあいだに棚を作り直しても、隙間を残す
      return el;
    }));
    return true;
  }

  private focusOn(book: HTMLElement): void {
    for (const el of this.el.querySelectorAll<HTMLElement>('[data-id][tabindex="0"]')) el.tabIndex = -1;
    book.tabIndex = 0;
    this.current = book.dataset.id!;
    if (book.matches(':focus-visible')) this.label(book);
  }

  /** 本に添える差し札。背では読み切れない書名と、ページ数の有無を見せる */
  private label(book: HTMLElement): void {
    const item = this.items.find(({ id }) => id === book.dataset.id);
    if (!item) return;
    this.tag.replaceChildren(h('b', {}, item.title), h('span', {}, item.author), h('span', {}, item.pages ? pagesText(item) : 'ページ数 未取得（編集可）'));
    this.tag.classList.toggle('long', item.title.length > 90); // 長い書名は、低い画面でも全文が入るように幅を広げる
    this.tag.hidden = false;
    this.tagged = book;
    this.settle();
  }
  /** 札を本に添え直す。棚が流れて、本が見えなくなったら消す */
  private settle(): void {
    if (this.tag.hidden) return;
    // 横に流す棚の本は、段の両脇の柱に隠れる
    const [frame, row, at] = [this.el, this.tagged.closest('.books') ?? this.el, this.tagged].map((el) => el.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect];
    if (!this.tagged.isConnected || at.bottom <= frame.top || at.top >= frame.bottom || at.right <= row.left || at.left >= row.right) {
      this.tag.hidden = true;
      return;
    }
    // 枠の幅には、右の流す棒を入れない
    const { left, top } = placeTag({ left: at.left - frame.left, top: at.top - frame.top, width: at.width, height: at.height }, this.tag.getBoundingClientRect(), { width: this.el.clientWidth, height: this.el.clientHeight });
    this.tag.style.left = `${left}px`;
    this.tag.style.top = `${this.el.scrollTop + top}px`;
  }

  private key(event: KeyboardEvent): void {
    const id = (event.target as Element).closest<HTMLElement>('[data-id]')?.dataset.id;
    if (!id) return;
    const rows = this.map.rows.filter(({ kind }) => kind === 'books');
    const r = rows.findIndex((row) => row.books.some(({ item }) => item.id === id));
    const books = rows[r]?.books;
    if (!books) return;
    const i = books.findIndex(({ item }) => item.id === id);
    const near = (row?: Row) => row?.books.reduce((best, book) => (Math.abs(book.x - books[i]!.x) < Math.abs(best.x - books[i]!.x) ? book : best));
    const next = {
      ArrowRight: books[i + 1] ?? rows[r + 1]?.books[0],
      ArrowLeft: books[i - 1] ?? rows[r - 1]?.books.at(-1),
      ArrowDown: near(rows[r + 1]),
      ArrowUp: near(rows[r - 1]),
      Home: rows[0]?.books[0],
      End: rows.at(-1)?.books.at(-1),
    }[event.key];
    if (!next) return;
    event.preventDefault();
    this.reveal(next.item.id)?.focus({ preventScroll: true });
  }

  /** 本が見える位置まで棚を動かし、その要素を返す */
  reveal(id: string): HTMLElement | null {
    const row = this.rowOf(id);
    if (!row) return null;
    const [top, view] = [this.shelfCase.offsetTop + row.y, this.el.clientHeight];
    if (top < this.el.scrollTop + 8) this.el.scrollTop = top - 60;
    else if (top + row.height > this.el.scrollTop + view) this.el.scrollTop = top + row.height - view + 24;
    this.render();
    const { el } = this.mounted.get(row.key)!;
    const books = el.firstElementChild as HTMLElement;
    if (this.swipe) {
      const { x, w } = row.books.find(({ item }) => item.id === id)!;
      if (x < books.scrollLeft + 40 || x + w > books.scrollLeft + books.clientWidth - 40) books.scrollLeft = x + w / 2 - books.clientWidth / 2;
      if (this.fill(this.mounted.get(row.key)!, books)) this.dress();
    }
    return el.querySelector(`[data-id="${CSS.escape(id)}"]`);
  }

  /** 2 本指とホイール（Ctrl）で本の大きさを変える */
  private pinch(): void {
    let start = 0;
    let from = 1;
    const spread = ({ touches: [a, b] }: TouchEvent) => Math.hypot(a!.clientX - b!.clientX, a!.clientY - b!.clientY);
    const to = (zoom: number) => {
      const next = Math.round(Math.min(ZOOM.max, Math.max(ZOOM.min, zoom)) * 20) / 20;
      if (next !== prefs.zoom) this.onzoom(next);
    };
    const move = (event: TouchEvent) => {
      if (event.touches.length !== 2 || !start) return;
      event.preventDefault();
      to(from * (spread(event) / start));
    };
    const end = () => { start = 0; };
    this.el.addEventListener('touchstart', (event) => {
      if (event.touches.length !== 2) return;
      start = spread(event);
      from = prefs.zoom;
      // 大きさが変わると、指の下の本は作り直されて棚から外れる。続きの動きは、その外れた本にしか届かない
      for (const { target } of event.touches) {
        target.addEventListener('touchmove', move as EventListener, { passive: false });
        target.addEventListener('touchend', end);
      }
    }, { passive: true });
    this.el.addEventListener('touchmove', move, { passive: false });
    this.el.addEventListener('touchend', end, { passive: true });
    this.el.addEventListener('wheel', (event) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      to(prefs.zoom * (event.deltaY < 0 ? 1.06 : 0.94));
    }, { passive: false });
  }
}
