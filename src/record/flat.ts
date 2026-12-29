import type { ModeId } from '../core/prefs.ts';
import type { Item } from '../core/types.ts';
import { coverCanvas } from '../cover/view.ts';
import { h } from '../ui/dom.ts';
import { onPull } from './flick.ts';
import type { Box } from './shelf.ts';
import type { Focus, Stage, StageEvents } from './stage.ts';

/** 区画ごとの、前後に並べる枚数。並べ方そのものは CSS が data-layout で決める */
const REACH: Record<ModeId, [before: number, after: number]> = { flow: [2, 2], crate: [0, 4], wall: [4, 4], ring: [3, 3] };
/** pos=棚の位置（クレートをめくっている途中は小数）、row=ジャケットを並べる所、made=いま並べているジャケット */
interface Hall { name: ModeId; el: HTMLElement; items: Item[]; index: number; pos: number; row: HTMLElement; made: Map<string, HTMLElement> }

/** WebGL が使えない端末のための平面版。4 つの区画に並ぶジャケットと、CSS で回る盤で、同じ操作ができる */
export class FlatStage implements Stage {
  private readonly halls: Hall[];
  private readonly deck: HTMLElement;
  private readonly events: StageEvents;
  private active: Hall;
  private playing = false;
  private focus: Focus | null = null;
  private readonly still: boolean;
  private frame = 0; // クレートの束が滑っている
  /** arts=区画ごとの絵を入れる場所、deck=プレーヤーの絵を入れる場所、still=動きを減らす */
  constructor(arts: Record<ModeId, HTMLElement>, deck: HTMLElement, events: StageEvents, still: boolean) {
    this.events = events;
    this.deck = deck;
    this.still = still;
    this.halls = (Object.keys(arts) as ModeId[]).map((name) => ({ name, el: arts[name], items: [], index: 0, pos: 0, row: h('div', { class: 'flat-row' }), made: new Map() }));
    this.active = this.halls[0];
    for (const hall of this.halls) {
      hall.el.append(hall.row);
      if (hall.name === 'crate') {
        onPull(hall.el, {
          // 並べる枠（.flat-row）の空いた所は、ページのもの。Chrome は 8px ほど外の指もジャケットに触れたとして送るので、e.target では決めない
          on: (e) => !!document.elementFromPoint(e.clientX, e.clientY)?.closest('.flat-jacket'),
          get at() { return hall.pos; },
          get last() { return hall.items.length - 1; },
          pull: (to) => this.riffle(hall, to),
          drop: (to) => this.glide(hall, to),
        });
        continue;
      }
      let from = 0;
      hall.el.addEventListener('pointerdown', ({ clientX }) => { from = clientX; });
      hall.el.addEventListener('pointerup', ({ clientX }) => { if (Math.abs(clientX - from) >= 40) this.step(hall, clientX < from ? 1 : -1); });
    }
  }
  setView(name: ModeId, boxes: Box[], now: number, index: number): void {
    const hall = this.hall(name);
    hall.items = boxes[now].items;
    this.goTo(name, index);
  }
  goTo(name: ModeId, index: number): void {
    const hall = this.hall(name);
    if (name === 'crate') cancelAnimationFrame(this.frame);
    hall.index = hall.pos = index;
    this.draw(hall);
  }
  open(name: ModeId, index: number): void {
    this.active = this.hall(name);
    this.playing = true;
    this.change(index);
  }
  change(index: number): void {
    this.setPlaying(true);
    this.goTo(this.active.name, index);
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
  /** 並べる本と、正面からのずれ */
  private near({ name, items, pos }: Hall): { item: Item; d: number }[] {
    const [before, after] = REACH[name], first = Math.max(0, Math.floor(pos) - before);
    return items.slice(first, Math.ceil(pos) + after + 1).map((item, i) => ({ item, d: first + i - pos }));
  }
  /** クレートの束を、手で to の位置まで動かす */
  private riffle(hall: Hall, to: number): void {
    cancelAnimationFrame(this.frame);
    const { onIndex, onFlip } = this.events.hall(hall.name), was = Math.round(hall.pos);
    hall.pos = Math.max(0, Math.min(hall.items.length - 1, to));
    this.lay(hall);
    const now = Math.round(hall.pos);
    if (now === was) return;
    hall.index = now;
    onIndex(now);
    onFlip();
  }
  /** 手を離した束が、滑って to に収まる */
  private glide(hall: Hall, to: number): void {
    if (this.still) return this.riffle(hall, to);
    let then = performance.now();
    const step = (now: number) => {
      const left = to - hall.pos;
      this.riffle(hall, Math.abs(left) < 0.003 ? to : hall.pos + left * (1 - Math.exp(-Math.max(0, Math.min(50, now - then)) * 0.0085))); // 3D の棚と同じ速さ（hall.ts）
      then = now;
      if (hall.pos !== to) this.frame = requestAnimationFrame(step);
    };
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(step);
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
    hall.made.clear();
    this.lay(hall);
    if (this.playing && now && hall === this.active) {
      this.deck.replaceChildren(h('div', { class: 'flat-deck' }, h('div', { class: 'flat-disc' }, coverCanvas(now, 120, 1)), h('div', { class: 'flat-arm' })));
    }
  }
  /** ジャケットを pos に合わせて並べる。並べてあるものは、作り直さずに動かす */
  private lay(hall: Hall): void {
    const near = this.near(hall), old = hall.made;
    hall.made = new Map(near.map(({ item, d }) => {
      const el = old.get(item.id) ?? h('button', {
        type: 'button', class: 'flat-jacket', tabindex: -1, 'aria-label': item.title,
        onclick: () => {
          const far = hall.items.findIndex(({ id }) => id === item.id) - hall.index;
          if (far) this.step(hall, far); else this.events.hall(hall.name).onPlayRequest(hall.index);
        },
      }, coverCanvas(item, 260, 1));
      el.style.cssText = `--d:${d};--far:${Math.abs(d)};z-index:${5 - (hall.name === 'crate' ? Math.ceil(d) : Math.abs(d))}`; // めくっている 1 枚が、いちばん手前
      return [item.id, el];
    }));
    if (old.size !== near.length || near.some(({ item }) => !old.has(item.id))) hall.row.replaceChildren(...hall.made.values());
  }
}
