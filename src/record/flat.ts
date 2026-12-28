import type { ModeId } from '../core/prefs.ts';
import type { Item } from '../core/types.ts';
import { coverCanvas } from '../cover/view.ts';
import { h } from '../ui/dom.ts';
import type { Stage, StageEvents } from './stage.ts';

/** WebGL が使えない端末のための平面版。ジャケットの列と、CSS で回る盤で、同じ操作ができる */
export class FlatStage implements Stage {
  readonly el = h('div', { class: 'stage flat' });
  readonly flat = true;
  private items: Item[] = [];
  private index = 0;
  private playing: Item | null = null;
  private readonly events: StageEvents;
  constructor(events: StageEvents) {
    this.events = events;
    let from = 0;
    this.el.addEventListener('pointerdown', ({ clientX }) => { from = clientX; });
    this.el.addEventListener('pointerup', ({ clientX }) => {
      if (this.playing || Math.abs(clientX - from) < 40) return;
      this.go(this.index + (clientX < from ? 1 : -1));
      this.events.select(this.index);
    });
  }
  setItems(items: Item[], index: number): void {
    this.items = items;
    this.playing &&= items.find(({ id }) => id === this.playing!.id) ?? this.playing;
    this.go(index);
  }
  go(index: number): void {
    this.index = Math.min(Math.max(0, index), Math.max(0, this.items.length - 1));
    if (!this.playing) this.draw();
  }
  setMode(_mode: ModeId): void {}
  play(item: Item): void {
    this.playing = item;
    this.draw();
  }
  toggle(playing: boolean): void {
    this.el.classList.toggle('stopped', !playing);
  }
  eject(): void {
    this.playing = null;
    this.draw();
  }
  setInset({ right, bottom, top }: { right: number; bottom: number; top: number }): void {
    this.el.style.padding = `${top}px ${right}px ${bottom}px 0`;
  }
  retheme(): void {}
  resume(): void {}
  pause(): void {}

  private draw(): void {
    this.el.classList.remove('stopped');
    if (this.playing) {
      const label = coverCanvas(this.playing, 120, 1);
      this.el.replaceChildren(h('div', { class: 'flat-deck' }, h('div', { class: 'flat-disc' }, label), h('div', { class: 'flat-arm' })));
      return;
    }
    const near = [-2, -1, 0, 1, 2].flatMap((d) => {
      const item = this.items[this.index + d];
      if (!item) return [];
      return h('button', {
        type: 'button', class: 'flat-jacket', style: `--d:${d};--far:${Math.abs(d)}`, tabindex: -1, 'aria-label': item.title,
        onclick: () => {
          if (!d) this.events.play(this.index);
          else {
            this.go(this.index + d);
            this.events.select(this.index);
          }
        },
      }, coverCanvas(item, 260, 1));
    });
    this.el.replaceChildren(h('div', { class: 'flat-row' }, ...near));
  }
}
