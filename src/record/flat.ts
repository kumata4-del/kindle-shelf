import type { ModeId } from '../core/prefs.ts';
import type { Item } from '../core/types.ts';
import { coverCanvas } from '../cover/view.ts';
import { h } from '../ui/dom.ts';
import { onPull, type Row } from './flick.ts';
import { wallGrid, wallStop } from './layouts.ts';
import { CASE } from './shared.ts';
import type { Box } from './shelf.ts';
import type { Focus, Stage, StageEvents } from './stage.ts';

/** 区画ごとの、前後に並べる枚数（ウォールは、画面に入る段と列で決まる）。並べ方そのものは CSS が data-layout で決める */
const REACH: Record<ModeId, [before: number, after: number]> = { flow: [2, 2], crate: [0, 4], wall: [0, 0], ring: [3, 3] };
/** box・boxes=見ている箱の番号と箱の数、pos=棚の位置（クレートをめくっている途中は小数、ウォールは画面の中央の列）、rows・cols=ウォールの段と列の数、row=ジャケットを並べる所、made=いま並べているジャケット */
interface Hall { name: ModeId; el: HTMLElement; box: number; boxes: number; items: Item[]; index: number; pos: number; rows: number; cols: number; row: HTMLElement; made: Map<string, HTMLElement> }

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
    this.halls = (Object.keys(arts) as ModeId[]).map((name) => ({ name, el: arts[name], box: 0, boxes: 1, items: [], index: 0, pos: 0, rows: 1, cols: 1, row: h('div', { class: 'flat-row' }), made: new Map() }));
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
        }, this.aside(hall));
        continue;
      }
      let from = NaN;
      addEventListener('pointerdown', () => { from = NaN; }, true); // 絞り込みを閉じるだけのタップは、hall.el まで届かない。前の払いの続きとみなさない
      hall.el.addEventListener('pointerdown', ({ clientX }) => { from = clientX; });
      hall.el.addEventListener('pointerup', ({ clientX }) => { if (Math.abs(clientX - from) >= 40) this.swipe(hall, clientX < from ? 1 : -1); });
    }
  }
  setView(name: ModeId, boxes: Box[], now: number, index: number): void {
    const hall = this.hall(name);
    Object.assign(hall, { box: now, boxes: boxes.length, items: boxes[now].items, pos: NaN });
    hall.made.clear();
    this.goTo(name, index);
  }
  goTo(name: ModeId, index: number): void {
    const hall = this.hall(name);
    if (name === 'crate') cancelAnimationFrame(this.frame);
    const { rows, cols, items } = hall, col = Math.floor(index / rows);
    hall.index = index;
    // ウォールで既に見えている本なら、棚は動かさない
    if (name !== 'wall') hall.pos = index;
    else if (!(Math.abs(col - hall.pos) <= (cols - 1) / 2)) hall.pos = wallStop(col, cols, Math.floor((items.length - 1) / rows));
    this.draw(hall, name !== 'wall');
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
  private near({ name, items, pos, rows, cols }: Hall): { item: Item; d: number; row: number }[] {
    const [before, after] = name === 'wall' ? [(cols - 1) / 2, (cols - 1) / 2] : REACH[name], first = Math.max(0, Math.floor(pos - before));
    return items.slice(first * rows, (Math.ceil(pos + after) + 1) * rows).map((item, i) => ({ item, d: first + Math.floor(i / rows) - pos, row: i % rows - (rows - 1) / 2 }));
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
  /** クレートの箱を、横の払いで替える。となりの箱は写らないので、束ごと指に付いて動き、替わった束が反対側から入ってくる */
  private aside(hall: Hall): Row {
    const { row } = hall;
    let at = 0;
    return {
      grab() {
        for (const move of row.getAnimations()) move.cancel();
        at = hall.box;
        return { at, lo: Math.max(0, at - 1), hi: Math.min(hall.boxes - 1, at + 1), pitch: row.clientWidth };
      },
      slide(to) {
        at = to;
        Object.assign(row.style, { translate: `${(hall.box - at) * 100}%`, opacity: String(1 - Math.abs(hall.box - at) * 0.7) });
      },
      leave: (way) => {
        const { opacity } = row.style;
        Object.assign(row.style, { translate: '', opacity: '' });
        if (way) this.events.hall(hall.name).onBox(way, false);
        if (!this.still) row.animate([{ translate: `${(hall.box - at) * 100}%`, opacity: way ? 0 : opacity }, { translate: '0%', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2, .8, .3, 1)' });
      },
    };
  }
  /** 横に払うと、となりの本へ。ウォールは、画面に並ぶ列のぶんだけ壁が動く */
  private swipe(hall: Hall, way: number): void {
    if (hall.name !== 'wall') return this.step(hall, way);
    const { rows, cols, items, index, pos } = hall, last = items.length - 1, to = wallStop(pos + way * cols, cols, Math.floor(last / rows));
    hall.pos = to;
    hall.made.clear();
    this.step(hall, Math.min(last, index + (to - pos) * rows) - index);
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
    const wall = this.hall('wall'), { rows, cols, ppu, gap } = wallGrid(this.focus.halls.wall); // 3D の壁と同じ段と列
    for (const [key, units] of [['--size', CASE.S], ['--gap', gap]] as const) wall.el.style.setProperty(key, `${units * ppu}px`);
    if (rows !== wall.rows || cols !== wall.cols) {
      Object.assign(wall, { rows, cols, pos: NaN });
      this.goTo('wall', wall.index);
    }
    this.track();
  }
  /** fresh=ジャケットを作り直す。押し始めたボタンも、いっしょに無くなる */
  private draw(hall: Hall, fresh = true): void {
    const now = hall.items[hall.index];
    if (fresh) hall.made.clear();
    this.lay(hall);
    if (this.playing && now && hall === this.active) {
      this.deck.replaceChildren(h('div', { class: 'flat-deck' }, h('div', { class: 'flat-disc' }, coverCanvas(now, 120, 1)), h('div', { class: 'flat-arm' })));
    }
  }
  /** ジャケットを pos に合わせて並べる。並べてあるものは、作り直さずに動かす */
  private lay(hall: Hall): void {
    const near = this.near(hall), old = hall.made;
    hall.made = new Map(near.map(({ item, d, row }) => {
      const el = old.get(item.id) ?? h('button', {
        type: 'button', class: 'flat-jacket', tabindex: -1, 'aria-label': item.title,
        onclick: () => {
          const far = hall.items.findIndex(({ id }) => id === item.id) - hall.index;
          if (far) this.step(hall, far); else this.events.hall(hall.name).onPlayRequest(hall.index);
        },
      }, coverCanvas(item, 260, 1));
      const far = hall.name === 'wall' ? +(item !== hall.items[hall.index]) : Math.abs(d);
      el.style.cssText = `--d:${d};--row:${row};--far:${far};z-index:${5 - (hall.name === 'crate' ? Math.ceil(d) : far)}`; // めくっている 1 枚が、いちばん手前
      return [item.id, el];
    }));
    if (old.size !== near.length || near.some(({ item }) => !old.has(item.id))) hall.row.replaceChildren(...hall.made.values());
  }
}
