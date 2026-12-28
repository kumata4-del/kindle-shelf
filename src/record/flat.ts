import type { Item } from '../core/types.ts';
import { coverCanvas } from '../cover/view.ts';
import { h } from '../ui/dom.ts';
import type { Rect } from './layouts.ts';
import type { Box } from './shelf.ts';
import type { Focus, Stage, StageEvents } from './stage.ts';

/** WebGL が使えない端末のための平面版。ジャケットの列と、CSS で回る盤で、同じ操作ができる */
export class FlatStage implements Stage {
  readonly el = h('div', { class: 'flat' });
  readonly strides = { x: 1, y: 0, page: 10 };
  private items: Item[] = [];
  private index = 0;
  private playing = false;
  private focus: Focus | null = null;
  private readonly events: StageEvents;
  constructor(events: StageEvents) {
    this.events = events;
    let from = 0;
    this.el.addEventListener('pointerdown', ({ clientX }) => { from = clientX; });
    this.el.addEventListener('pointerup', ({ clientX }) => {
      if (!this.playing && Math.abs(clientX - from) >= 40) this.step(clientX < from ? 1 : -1);
    });
  }
  setView(boxes: Box[], now: number, index: number): void {
    this.items = boxes[now].items;
    this.index = index;
    this.draw();
  }
  goTo(index: number): void {
    this.index = index;
    this.draw();
  }
  open(index: number): void {
    this.playing = true;
    this.setPlaying(true);
    this.goTo(index);
  }
  change(index: number): void {
    this.setPlaying(true);
    this.goTo(index);
  }
  setPlaying(on: boolean): void {
    this.el.classList.toggle('stopped', !on);
  }
  eject(): void {
    this.playing = false;
    this.setPlaying(true);
    this.draw();
    this.events.onSettled('shelf');
  }
  setFocus(focus: Focus): void {
    this.focus = focus;
    this.place();
  }
  setLayout(): void {}
  setTheme(): void {}
  setDeck(): void {}
  prepareDeck(): Promise<void> { return Promise.resolve(); }
  pause(): void {}
  resume(): void {}

  private step(d: number): void {
    const index = this.index + d;
    if (!this.items[index]) return this.draw(); // 端でも描き直す。押し始めたボタンが残ると、払っただけで盤がのる
    this.goTo(index);
    this.events.onIndex(index);
  }
  private place(): void {
    const box: Rect | undefined = this.playing ? this.focus?.deck : this.focus?.shelf;
    if (box) this.el.style.cssText = `left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px`;
  }
  private draw(): void {
    this.place();
    const now = this.items[this.index];
    if (!now) return this.el.replaceChildren();
    if (this.playing) {
      this.el.replaceChildren(h('div', { class: 'flat-deck' }, h('div', { class: 'flat-disc' }, coverCanvas(now, 120, 1)), h('div', { class: 'flat-arm' })));
      return;
    }
    const near = [-2, -1, 0, 1, 2].flatMap((d) => {
      const item = this.items[this.index + d];
      return item ? h('button', {
        type: 'button', class: 'flat-jacket', style: `--d:${d};--far:${Math.abs(d)}`, tabindex: -1, 'aria-label': item.title,
        onclick: () => (d ? this.step(d) : this.events.onPlayRequest(this.index)),
      }, coverCanvas(item, 260, 1)) : [];
    });
    this.el.replaceChildren(h('div', { class: 'flat-row' }, ...near), h('p', { class: 'hint' }, 'この端末では 3D を使えないため、平面で表示しています。'));
  }
}
