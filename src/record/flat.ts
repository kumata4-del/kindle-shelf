import type { ModeId } from '../core/prefs.ts';
import type { Item } from '../core/types.ts';
import { coverCanvas } from '../cover/view.ts';
import { h } from '../ui/dom.ts';
import type { Box } from './shelf.ts';
import type { Focus, Stage, StageEvents } from './stage.ts';

/** 区画ごとの、前後に並べる枚数。並べ方そのものは CSS が data-layout で決める */
const REACH: Record<ModeId, [before: number, after: number]> = { flow: [2, 2], crate: [0, 4], wall: [4, 4], ring: [3, 3] };
interface Hall { name: ModeId; el: HTMLElement; items: Item[]; index: number }

/** WebGL が使えない端末のための平面版。4 つの区画に並ぶジャケットと、CSS で回る盤で、同じ操作ができる */
export class FlatStage implements Stage {
  private readonly halls: Hall[];
  private readonly deck: HTMLElement;
  private readonly events: StageEvents;
  private active: Hall;
  private playing = false;
  private focus: Focus | null = null;
  /** arts=区画ごとの絵を入れる場所、deck=プレーヤーの絵を入れる場所 */
  constructor(arts: Record<ModeId, HTMLElement>, deck: HTMLElement, events: StageEvents) {
    this.events = events;
    this.deck = deck;
    this.halls = (Object.keys(arts) as ModeId[]).map((name) => ({ name, el: arts[name], items: [], index: 0 }));
    this.active = this.halls[0];
    for (const hall of this.halls) {
      let from = 0;
      hall.el.addEventListener('pointerdown', ({ clientX }) => { from = clientX; });
      hall.el.addEventListener('pointerup', ({ clientX, pointerType }) => {
        if (hall.name === 'crate' && pointerType !== 'mouse') return; // 指の払いは flick.ts
        if (Math.abs(clientX - from) >= 40) this.step(hall, clientX < from ? 1 : -1);
      });
    }
  }
  setView(name: ModeId, boxes: Box[], now: number, index: number): void {
    const hall = this.hall(name);
    Object.assign(hall, { items: boxes[now].items, index });
    this.draw(hall);
  }
  goTo(name: ModeId, index: number): void {
    const hall = this.hall(name);
    hall.index = index;
    this.draw(hall);
  }
  open(name: ModeId, index: number): void {
    this.active = this.hall(name);
    this.playing = true;
    this.change(index);
  }
  change(index: number): void {
    this.active.index = index;
    this.setPlaying(true);
    this.draw(this.active);
  }
  setPlaying(on: boolean): void {
    this.deck.classList.toggle('stopped', !on);
    this.events.onCue(on ? 'needle' : 'lift');
  }
  recue(): void { this.events.onCue('needle'); }
  track(): void { this.deck.style.setProperty('--groove', String(this.events.groove())); }
  eject(): void {
    this.playing = false;
    this.events.onCue('lift');
    this.deck.replaceChildren();
    this.draw(this.active);
    this.events.onSettled('shelf');
  }
  repaint(ids: ReadonlySet<string>): void { for (const hall of this.halls) if (this.near(hall).some(({ item }) => ids.has(item.id))) this.draw(hall); }
  setFocus(focus: Focus): void {
    this.focus = focus;
    this.place();
  }
  scrolled(): void {}
  setTheme(): void {}
  setDeck(): void {}
  prepareDeck(): Promise<void> { return Promise.resolve(); }
  pause(): void {}
  resume(): void {}

  private hall(name: ModeId): Hall { return this.halls.find((hall) => hall.name === name)!; }
  private near({ name, items, index }: Hall): { item: Item; d: number }[] {
    const [before, after] = REACH[name];
    return items.slice(Math.max(0, index - before), index + after + 1).map((item, i) => ({ item, d: i - Math.min(before, index) }));
  }
  private step(hall: Hall, d: number): void {
    const index = hall.index + d;
    if (!hall.items[index]) return this.draw(hall); // 端でも描き直す。押し始めたボタンが残ると、払っただけで盤がのる
    this.goTo(hall.name, index);
    this.events.hall(hall.name).onIndex(index);
  }
  private place(): void {
    if (!this.focus) return;
    const at = (el: HTMLElement, { x, y, w, h: high }: Focus['deck']) => { el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${high}px`; };
    at(this.deck, this.focus.deck);
    for (const hall of this.halls) at(hall.el, this.focus.halls[hall.name]);
    this.track();
  }
  private draw(hall: Hall): void {
    const now = hall.items[hall.index];
    hall.el.replaceChildren(h('div', { class: 'flat-row' }, ...this.near(hall).map(({ item, d }) => h('button', {
      type: 'button', class: 'flat-jacket', style: `--d:${d};--far:${Math.abs(d)}`, tabindex: -1, 'aria-label': item.title,
      onclick: () => (d ? this.step(hall, d) : this.events.hall(hall.name).onPlayRequest(hall.index)),
    }, coverCanvas(item, 260, 1)))));
    if (this.playing && now && hall === this.active) {
      this.deck.replaceChildren(h('div', { class: 'flat-deck' }, h('div', { class: 'flat-disc' }, coverCanvas(now, 120, 1)), h('div', { class: 'flat-arm' })));
    }
  }
}
