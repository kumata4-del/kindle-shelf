import { MODES, prefs, savePrefs, type ModeId } from '../core/prefs.ts';
import { store } from '../core/store.ts';
import { genreName, STATUSES, statusName, type Item } from '../core/types.ts';
import { choices, h, icon, stars } from '../ui/dom.ts';
import { refreshToggles, shelfToggles } from '../ui/shelves.ts';
import { attempt } from '../ui/sheet.ts';
import { FlatStage } from './flat.ts';
import { Stage3D, type Stage } from './stage.ts';

/** 3D レコード棚。絵は Stage が描き、題名・操作・ライナーノーツは HTML で重ねる */
export class RecordView {
  readonly el = h('div', { class: 'record-view' });
  private readonly stage: Stage;
  private items: Item[] = [];
  private index = 0;
  private playing: string | null = null;
  /** 載せている本の、並びの中での場所。絞り込みから外れても、前後の本へ移れるように覚えておく */
  private spot = 0;
  private spinning = true;
  private readonly open: (id: string) => void;

  private readonly title = h('p', { class: 'now-title' });
  private readonly author = h('p', { class: 'now-author' });
  private readonly slider = h('input', { type: 'range', min: 0, max: 0, step: 1, 'aria-label': 'ジャケットを送る', oninput: () => this.to(Number(this.slider.value)) });
  private readonly prev = h('button', { type: 'button', 'aria-label': '前の本', onclick: () => this.to(this.index - 1) }, icon('prev'));
  private readonly next = h('button', { type: 'button', 'aria-label': '次の本', onclick: () => this.to(this.index + 1) }, icon('next'));
  private readonly set = h('button', { type: 'button', class: 'primary set', onclick: () => this.playAt(this.index) }, icon('record'), 'ターンテーブルにのせる');
  private readonly modes = choices('3D の魅せ方', MODES, prefs.mode, (mode) => this.setMode(mode));
  private readonly bar = h('div', { class: 'now' });
  private readonly panel = h('aside', { class: 'liner', hidden: true, 'aria-label': 'ライナーノーツ' });
  private readonly empty: HTMLElement;

  constructor({ open, clear }: { open: (id: string) => void; clear: () => void }) {
    this.open = open;
    const events = { select: (index: number) => this.select(index), play: (index: number) => this.playAt(index) };
    this.stage = Stage3D.create(events) ?? new FlatStage(events);
    this.empty = h('div', { class: 'empty', hidden: true }, h('p', {}, '条件に合う本がありません。'), h('button', { type: 'button', onclick: clear }, '絞り込みを解除'));
    this.bar.append(
      h('div', { class: 'now-text', 'aria-live': 'polite' }, this.title, this.author),
      h('div', { class: 'now-buttons' }, this.prev, this.set, this.next),
      this.slider,
      this.stage.flat ? h('p', { class: 'hint' }, 'この端末では 3D を使えないため、平面で表示しています。') : this.modes);
    this.stage.el.tabIndex = 0;
    this.stage.el.setAttribute('role', 'group');
    this.stage.el.setAttribute('aria-label', 'ジャケットの棚。矢印キーで選び、Enter でターンテーブルにのせます');
    this.el.append(this.stage.el, this.bar, this.panel, this.empty);
    this.el.addEventListener('keydown', (event) => this.key(event));
    new ResizeObserver(() => this.measure()).observe(this.el);
    this.stage.setMode(prefs.mode);
  }

  private setMode(mode: ModeId): void {
    savePrefs({ mode });
    this.stage.setMode(mode);
  }

  /** 並びが変わっても、見ていた本が残っていればその本を選び続ける */
  update(items: Item[]): void {
    const id = this.playing ?? this.items[this.index]?.id;
    this.items = items;
    const at = items.findIndex((item) => item.id === id);
    this.spot = at < 0 ? Math.min(this.spot, items.length) : at;
    this.index = at >= 0 ? at : this.playing ? Math.max(0, Math.min(this.spot, items.length - 1)) : 0;
    this.stage.setItems(items, this.index);
    if (this.playing && !store.get(this.playing)) this.eject();
    this.empty.hidden = items.length > 0 || this.playing !== null;
    this.bar.hidden = !items.length || this.playing !== null;
    this.slider.max = String(Math.max(0, items.length - 1));
    this.caption();
    this.refreshPanel(items);
    this.measure();
  }

  private caption(): void {
    const item = this.items[this.index];
    this.title.textContent = item?.title ?? '';
    this.author.textContent = item ? [item.author, genreName(item.genre)].filter(Boolean).join('　') : '';
    this.slider.value = String(this.index);
    this.slider.setAttribute('aria-valuetext', item?.title ?? '');
    this.prev.disabled = this.index <= 0;
    this.next.disabled = this.index >= this.items.length - 1;
  }
  private select(index: number): void {
    this.index = index;
    this.caption();
  }
  private to(index: number): void {
    if (index < 0 || index >= this.items.length) return;
    this.select(index);
    if (this.playing) this.playAt(index);
    else this.stage.go(index);
  }

  play(id: string): void {
    this.playAt(this.items.findIndex((item) => item.id === id));
  }
  private playAt(index: number): void {
    const item = this.items[index];
    if (!item) return;
    const at = this.controls().indexOf(document.activeElement as HTMLButtonElement);
    this.leave();
    this.index = this.spot = index;
    this.playing = item.id;
    this.spinning = true;
    this.stage.go(index);
    this.caption();
    this.build(item);
    this.bar.hidden = true;
    this.panel.hidden = false;
    this.el.classList.add('playing');
    this.measure();
    this.stage.play(item);
    // 「次の本」を続けて押せるよう、押したボタンに戻す
    const [eject, ...rest] = this.controls();
    (rest.find((button, i) => i + 1 === at && !button.disabled) ?? eject)?.focus({ preventScroll: true });
  }
  private controls(): HTMLButtonElement[] {
    return [...this.panel.querySelectorAll<HTMLButtonElement>('.liner-controls button')];
  }
  /** 書きかけのメモを保存してから、欄を取り替える */
  private leave(): void {
    if (this.panel.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
  }
  private eject(): void {
    if (!this.playing) return;
    this.leave();
    this.playing = null;
    this.panel.hidden = true;
    this.panel.replaceChildren();
    this.bar.hidden = !this.items.length;
    this.empty.hidden = this.items.length > 0;
    this.el.classList.remove('playing');
    this.measure();
    this.stage.eject();
    this.set.focus({ preventScroll: true });
  }

  /** 盤が回っているあいだの、その本の記録 */
  private refresh: ((item: Item) => void) | null = null;
  private build(item: Item): void {
    const { id } = item;
    const fav = h('button', { type: 'button', class: 'fav', onclick: () => void attempt(store.set(id, { fav: !store.get(id)!.fav })) }, icon('star'), h('span', {}, 'お気に入り'));
    const status = choices('読書ステータス', STATUSES, item.status, (value) => void attempt(store.set(id, { status: value })));
    const rating = stars(item.rating, (value) => void attempt(store.set(id, { rating: value })));
    let timer = 0;
    const flush = () => {
      clearTimeout(timer);
      if (timer && memo.value !== store.get(id)?.memo) void attempt(store.set(id, { memo: memo.value }));
      timer = 0;
    };
    const memo = h('textarea', {
      rows: 3, maxlength: 2000, 'aria-label': '一言メモ', placeholder: '一言メモ',
      oninput: () => {
        clearTimeout(timer);
        timer = window.setTimeout(flush, 350);
      },
      onchange: flush,
    });
    const toggles = shelfToggles(id);
    const title = h('h2', {});
    const about = h('p', {});
    const spin = h('button', {
      type: 'button',
      onclick: () => {
        this.spinning = !this.spinning;
        this.stage.toggle(this.spinning);
        face();
      },
    });
    const face = () => spin.replaceChildren(icon(this.spinning ? 'pause' : 'play'), this.spinning ? '止める' : '回す');
    face();
    const following = () => this.spot + (this.items[this.spot]?.id === id ? 1 : 0);
    const before = h('button', { type: 'button', 'aria-label': '前の本をのせる', onclick: () => this.to(this.spot - 1) }, icon('prev'));
    const after = h('button', { type: 'button', 'aria-label': '次の本をのせる', onclick: () => this.to(following()) }, icon('next'));
    this.refresh = (now) => {
      title.textContent = now.title;
      about.textContent = [now.author, genreName(now.genre), now.pages ? `${now.pages} ページ` : 'ページ数 未取得', statusName(now.status)].filter(Boolean).join('　');
      fav.setAttribute('aria-pressed', String(now.fav));
      status.select(now.status);
      rating.show(now.rating);
      if (!timer && memo.value !== now.memo) memo.value = now.memo;
      refreshToggles(toggles);
      before.disabled = this.spot <= 0;
      after.disabled = following() >= this.items.length;
    };
    this.refresh(item);
    this.panel.replaceChildren(
      h('div', { class: 'liner-controls' }, h('button', { type: 'button', class: 'eject', onclick: () => this.eject() }, '棚に戻す'), before, spin, after),
      title, about,
      h('div', { class: 'liner-record' }, fav, rating), status, memo, toggles,
      h('button', { type: 'button', onclick: () => this.open(id) }, icon('edit'), '詳細を開く'));
  }
  /** 絵の変わらない変更（メモや評価）を、文字にだけ映す */
  refreshPanel(items: Item[]): void {
    this.items = items;
    const item = this.playing && store.get(this.playing);
    if (item) this.refresh?.(item);
  }

  private key(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    if (event.key === 'Escape' && !event.isComposing && this.playing) {
      event.preventDefault();
      return this.eject();
    }
    if (this.playing || target.matches('input, textarea, select')) return;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10, Home: -Infinity, End: Infinity }[event.key];
    if (step) {
      event.preventDefault();
      this.to(Math.min(this.items.length - 1, Math.max(0, this.index + step)));
    } else if (event.key === 'Enter' && target === this.stage.el) {
      event.preventDefault();
      this.playAt(this.index);
    }
  }

  /** 操作の部品に隠れない場所を、絵に伝える */
  private measure(): void {
    const { clientWidth: width } = this.el;
    if (!width) return;
    const box = (this.playing ? this.panel : this.bar).getBoundingClientRect();
    const frame = this.el.getBoundingClientRect();
    const beside = box.left - frame.left > width * 0.4 && frame.right - box.right < 40; // 操作の部品が下ではなく右にある
    this.stage.setInset({ top: 8, left: 0, right: beside ? frame.right - box.left : 0, bottom: beside ? 8 : Math.max(0, frame.bottom - box.top) });
  }

  resume(): void {
    this.stage.resume();
    this.measure();
  }
  pause(): void {
    this.stage.pause();
  }
  retheme(): void {
    this.stage.retheme();
  }
}
