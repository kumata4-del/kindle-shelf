import { MODES, query, type ModeId } from '../core/prefs.ts';
import { store } from '../core/store.ts';
import { splitLabel } from '../core/text.ts';
import { type Item } from '../core/types.ts';
import { h, icon, type IconName } from '../ui/dom.ts';
import { dialMarks } from './crates.ts';
import { onFlick } from './flick.ts';

export const count = (n: number) => n.toLocaleString('ja-JP');
export const pressed = (button: Element, on: boolean) => button.setAttribute('aria-pressed', String(on));
export const tap = (label: string, picture: IconName, onclick: () => void, kind = '') => h('button', { type: 'button', class: `tap ${kind}`, 'aria-label': label, title: label, onclick }, icon(picture));

export interface SectionHost {
  go(at: Section, index: number): void;
  start(at: Section, index: number): void;
  fav(at: Section): void;
  jump(id: ModeId): void;
  /** クレートを、指の払いで 1 枚だけめくる。way=1 で次、-1 で前 */
  flip(at: Section, way: number): void;
  /** 「縦でめくる」の入と切 */
  dig(on: boolean): void;
  clear(): void;
}

/** 1 つの魅せ方の区画。書名・操作・目盛りを持つ。絵は canvas（WebGL が無ければ art）に舞台が描く */
export class Section {
  readonly id: ModeId;
  readonly el: HTMLElement;
  readonly canvas = h('canvas', { 'aria-hidden': 'true' });
  readonly art = h('div', { class: 'flat' });
  /** クレートだけに出す、ジャンルの箱の札 */
  readonly tabs = h('div', { class: 'crates', role: 'group', 'aria-label': 'ジャンルの箱' });
  /** クレートだけに出す、「縦でめくる」の切り替え */
  private readonly digger = h('button', { type: 'button', class: 'digger' }, '縦でめくる');
  private readonly hold: ((e: TouchEvent) => void) | null = null;
  readonly caption: HTMLElement;
  readonly play: HTMLButtonElement;
  /** 並んでいる本と、選んでいる本の番号 */
  view: Item[] = [];
  index = 0;
  private readonly title = h('h3', { class: 'now-title' });
  private readonly author = h('span');
  private readonly label = h('span');
  private readonly prev: HTMLButtonElement;
  private readonly next: HTMLButtonElement;
  private readonly fav: HTMLButtonElement;
  private readonly marks = h('div', { class: 'marks', 'aria-hidden': 'true' });
  private readonly needle = h('div', { class: 'needle' });
  private readonly scrub: HTMLInputElement;
  private readonly pos = h('div', { class: 'pos' });
  private readonly empty: HTMLElement;

  constructor(id: ModeId, name: string, host: SectionHost) {
    this.id = id;
    this.prev = tap('前の本', 'prev', () => host.go(this, this.index - 1));
    this.next = tap('次の本', 'next', () => host.go(this, this.index + 1));
    this.play = h('button', { type: 'button', class: 'primary cta set', onclick: () => host.start(this, this.index) }, 'プレーヤーにのせる');
    this.fav = tap('お気に入り', 'star', () => host.fav(this), 'fav');
    let held = 0;
    this.scrub = h('input', {
      type: 'range', min: 0, max: 0, step: 1, 'aria-label': `${name}の位置`,
      oninput: () => host.go(this, Number(this.scrub.value)),
      onpointerdown: () => { held = this.index; },
      onpointercancel: () => host.go(this, held), // 目盛りの上から縦に流した。触れた瞬間に飛んだぶんを戻す
      onpointerup: () => this.scrub.blur(), // 触ったあとの矢印キーは、目盛りではなく棚を動かす
    });
    this.empty = h('div', { class: 'none-here', hidden: true }, h('p', {}, '条件に合う本がありません'), h('button', { type: 'button', onclick: () => host.clear() }, '条件をすべて外す'));
    const modes = h('nav', { class: 'modes picks', 'aria-label': '棚の区画' }, ...MODES.map((mode, i) => h('button', {
      type: 'button', 'data-layout': mode.id, title: `${mode.name}（${i + 1}）`, 'aria-current': mode.id === id && 'true', onclick: () => host.jump(mode.id),
    }, icon(mode.id), mode.name)));
    this.caption = h('div', { class: 'now' },
      id === 'crate' && this.tabs,
      h('div', { class: 'title-box' }, this.title),
      h('p', { class: 'credit' }, this.author, this.label),
      h('div', { class: 'now-buttons' }, this.prev, this.play, this.fav, this.next),
      h('div', { class: 'dial-row' }, modes, h('div', { class: 'dial' }, this.marks, this.needle, this.scrub), this.pos));
    this.el = h('section', { class: 'hall', 'data-layout': id, 'aria-label': `${name}の棚` },
      this.canvas, h('div', { class: 'shelf-ui' }, h('h2', { class: 'hall-name' }, icon(id), name), id === 'crate' && this.digger, this.empty, this.caption));
    if (id !== 'crate') return;
    this.digger.addEventListener('click', () => host.dig(!this.digging));
    this.hold = onFlick(this.el, () => this.digging, (way) => host.flip(this, way));
  }

  /** 縦の払いでもめくれる。そのあいだ、この区画の上ではページが流れない（style.css の touch-action） */
  get digging(): boolean { return this.el.classList.contains('digging'); }
  dig(on: boolean): void {
    this.el.classList.toggle('digging', on);
    this.el[on ? 'addEventListener' : 'removeEventListener']('touchmove', this.hold as EventListener, { passive: false });
    this.digger.classList.toggle('primary', on);
    this.digger.textContent = on ? 'スクロールに戻る' : '縦でめくる';
  }
  /** 選んでいる本の、いまの記録 */
  get item(): Item | null {
    const item = this.view[this.index];
    return item ? store.get(item.id) ?? item : null;
  }
  /** 並びが替わった */
  fill(view: Item[], index: number): void {
    this.view = view;
    this.index = Math.max(0, Math.min(view.length - 1, index));
    this.empty.hidden = view.length > 0;
    this.caption.classList.toggle('none', !view.length);
    this.scrub.max = String(Math.max(0, view.length - 1));
    this.drawMarks();
    this.show();
  }
  show(): void {
    const { item, index } = this, n = this.view.length;
    if (!item) return;
    const book = splitLabel(item.title);
    this.title.textContent = book.title;
    this.title.classList.toggle('long', book.title.length > 40);
    this.author.textContent = item.author;
    this.label.textContent = book.label;
    this.label.hidden = !book.label;
    this.pos.replaceChildren(h('b', {}, count(index + 1)), ` / ${count(n)}`);
    this.scrub.value = String(index);
    this.scrub.setAttribute('aria-valuetext', `${count(index + 1)}冊目 ${item.title}`);
    this.needle.style.setProperty('--p', String(index / Math.max(1, n - 1)));
    this.prev.disabled = index === 0;
    this.next.disabled = index === n - 1;
    pressed(this.fav, item.fav);
  }
  drawMarks(): void {
    const width = this.marks.clientWidth;
    if (!width) return;
    const last = Math.max(1, this.view.length - 1);
    // 目盛りが詰まる所では、冊数の多い区分の文字を優先して残す
    const marks = dialMarks(this.view.map((item) => store.get(item.id) ?? item), query.sort)
      .map(([at, text], i, all) => ({ at, text, size: (all[i + 1]?.[0] ?? this.view.length) - at }));
    const placed: [number, number][] = [];
    this.marks.replaceChildren(...marks.sort((a, b) => b.size - a.size).flatMap(({ at, text }) => {
      const w = text.length * (/[ -~]/.test(text) ? 6.5 : 12) + 8;
      let x = (at / last) * width;
      const end = x + w > width + 8;
      if (end) x -= w;
      if (!placed.every(([lo, hi]) => x + w <= lo || x >= hi)) return [];
      placed.push([x, x + w]);
      return h('span', { class: end && 'end', style: `left:${(at / last) * 100}%` }, text);
    }));
  }
  /** 目盛りから見た、この区画の棚の位置へのフォーカスか */
  scrubbing(target: EventTarget | null): boolean { return target === this.scrub; }
}
