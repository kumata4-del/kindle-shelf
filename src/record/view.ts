import { DECK_IDS, MODES, prefs, query, savePrefs, type DeckId, type ModeId } from '../core/prefs.ts';
import { store } from '../core/store.ts';
import { GENRES, genreName, STATUSES, type GenreId, type Item, type Note } from '../core/types.ts';
import { splitLabel } from '../core/text.ts';
import { choices, h, icon, options, stars, type IconName } from '../ui/dom.ts';
import { attempt, toast } from '../ui/sheet.ts';
import { refreshToggles, shelfToggles } from '../ui/shelves.ts';
import { crates, dialMarks, type BoxKey, type Crate } from './crates.ts';
import { DECKS } from './decks/index.ts';
import { FlatStage } from './flat.ts';
import { mod } from './layouts.ts';
import { numberOf } from './shared.ts';
import { createSound } from './sound.ts';
import { createStage, type Focus, type Stage, type StageEvents } from './stage.ts';

const count = (n: number) => n.toLocaleString('ja-JP');
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
/** ジャケットと盤に描かれる値 */
const paint = (item: Item) => `${item.title}\t${item.author}\t${item.genre}\t${item.design}\t${item.image}`;
const boxName = (key: BoxKey) => (key === 'all' ? 'すべてのジャンル' : genreName(key));
const find = (list: Item[], id: string | undefined) => list.findIndex((item) => item.id === id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pressed = (button: Element, on: boolean) => button.setAttribute('aria-pressed', String(on));
const tap = (label: string, picture: IconName, onclick: () => void, kind = '') => h('button', { type: 'button', class: `tap ${kind}`, 'aria-label': label, title: label, onclick }, icon(picture));

/** 棚の外（main.ts）に頼むこと */
export interface Host {
  /** 上の帯。棚はこの下から始まる */
  top: HTMLElement;
  open(id: string): void;
  clear(): void;
  genre(key: BoxKey): void;
  closeTools(): void;
}

/** 3D の CD・レコード棚。絵は Stage が描き、題名・操作・ライナーノーツは HTML で重ねる */
export class RecordView {
  readonly el = h('div', { class: 'record-view' });
  /** ここから 3 つは、main.ts が上の帯に並べる */
  readonly back = h('button', { type: 'button', class: 'back', onclick: () => this.eject() }, icon('prev'), '棚にもどる');
  readonly decks = h('div', { class: 'decks picks', role: 'group', 'aria-label': 'プレーヤーの機種' }, ...DECK_IDS.map((id, i) => h('button', { type: 'button', 'data-deck': id, title: `${DECKS[id].note}（${i + 1}）`, onclick: () => void this.chooseDeck(id) }, icon(id), DECKS[id].label)));
  readonly mute = tap('効果音', prefs.sound ? 'sound' : 'mute', () => {
    savePrefs({ sound: !prefs.sound });
    this.sound.set(prefs.sound);
    this.showSound();
    toast(prefs.sound ? '効果音を出します' : '効果音を消しました');
  }, 'mute');

  private readonly host: Host;
  private readonly stage: Stage;
  private readonly flat: boolean;
  private readonly sound = createSound(prefs.sound);
  private all: Item[] = [];
  private boxes: Crate[] = [];
  /** boxes のうち、いま見ている箱の中身 */
  private view: Item[] = [];
  private index = 0;
  private genre: BoxKey = query.genre;
  /** 箱を動かす向き（stage.setView） */
  private way = 0;
  /** クレートで離れた箱の、そのとき見ていた本 */
  private readonly spots = new Map<BoxKey, string>();
  private mode: 'shelf' | 'deck' = 'shelf';
  private playing = false;
  /** 盤をのせているあいだに並びが変わった。棚に戻ってから並べ直す */
  private stale = false;
  /** いまの並びを作ったときの条件 */
  private asked = '';
  private look = '';
  private live = false;

  // --- 棚
  private readonly canvas = h('canvas', { 'aria-hidden': 'true' });
  private readonly tabs = h('div', { class: 'crates', role: 'group', 'aria-label': 'ジャンルの箱' });
  private readonly title = h('h2', { class: 'now-title' });
  private readonly author = h('span');
  private readonly label = h('span');
  private readonly prev = tap('前の本', 'prev', () => this.go(this.index - 1));
  private readonly next = tap('次の本', 'next', () => this.go(this.index + 1));
  private readonly play = h('button', { type: 'button', class: 'primary cta set', onclick: () => this.start(this.index) }, 'プレーヤーにのせる');
  private readonly fav = tap('お気に入り', 'star', () => this.toggleFav(), 'fav');
  private readonly modes = h('div', { class: 'modes picks', role: 'group', 'aria-label': '魅せ方' }, ...MODES.map(({ id, name }, i) => h('button', { type: 'button', 'data-layout': id, title: `${name}（${i + 1}）`, onclick: () => this.chooseLayout(id) }, icon(id), name)));
  private readonly marks = h('div', { class: 'marks', 'aria-hidden': 'true' });
  private readonly needle = h('div', { class: 'needle' });
  private readonly scrub = h('input', {
    type: 'range', min: 0, max: 0, step: 1, 'aria-label': '棚の位置',
    oninput: () => this.go(Number(this.scrub.value)),
    onpointerup: () => this.scrub.blur(), // 触ったあとの矢印キーは、目盛りではなく棚を動かす
  });
  private readonly dial = h('div', { class: 'dial' }, this.marks, this.needle, this.scrub);
  private readonly pos = h('div', { class: 'pos' });
  private readonly empty = h('div', { class: 'none-here', hidden: true }, h('p', {}, '条件に合う本がありません'), h('button', { type: 'button', onclick: () => this.host.clear() }, '条件をすべて外す'));
  private readonly caption = h('div', { class: 'now' },
    this.tabs,
    h('div', { class: 'title-box' }, this.title),
    h('p', { class: 'credit' }, this.author, this.label),
    h('div', { class: 'now-buttons' }, this.prev, this.play, this.fav, this.next),
    h('div', { class: 'dial-row' }, this.modes, this.dial, this.pos));
  private readonly shelfUi = h('section', { class: 'shelf-ui', 'aria-label': 'レコード棚' }, this.empty, this.caption);

  // --- プレーヤーとライナーノーツ
  private readonly deckArea = h('div', { class: 'deck-area' });
  private readonly slot = h('div', { class: 'slot', 'aria-hidden': 'true' });
  private readonly heading = h('h2', { tabindex: -1 });
  private readonly by = h('span');
  private readonly from = h('span');
  private readonly facts = h('p', { class: 'facts' });
  private readonly number = h('p', { class: 'facts' });
  private readonly noteFav = h('button', { type: 'button', class: 'fav', onclick: () => this.toggleFav() }, icon('star'), 'お気に入り');
  private readonly status = choices('読書状態', STATUSES, 'unread', (status) => this.set({ status }, `「${STATUSES.find(({ id }) => id === status)!.name}」にしました`));
  private readonly rating = stars(0, (rating) => this.set({ rating }));
  private readonly noteGenre = h('select', { 'aria-label': 'ジャンル', onchange: () => this.set({ genre: this.noteGenre.value as GenreId }, `ジャンルを「${genreName(this.noteGenre.value as GenreId)}」にしました`) });
  private readonly shelves = h('div', { class: 'line' });
  private readonly memo = h('textarea', {
    maxlength: 2000, 'aria-label': '読書メモ', placeholder: '書いたそばから保存されます', spellcheck: 'false',
    oninput: () => {
      clearTimeout(this.timer);
      this.timer = window.setTimeout(() => this.saveMemo(), 350);
    },
    onchange: () => this.saveMemo(),
  });
  private readonly notes = h('article', { class: 'liner', 'aria-label': 'ライナーノーツ' },
    this.slot, this.heading, h('p', { class: 'credit' }, this.by, this.from), this.facts, this.number,
    h('button', { type: 'button', class: 'primary cta', onclick: () => { const item = this.item(); if (item) this.host.open(item.id); } }, '詳細を開く'),
    h('div', { class: 'line log' }, this.noteFav, this.status),
    h('div', { class: 'line' }, h('span', {}, '評価'), this.rating),
    h('div', { class: 'line' }, h('span', {}, 'ジャンル'), this.noteGenre),
    this.shelves,
    h('span', { class: 'memo-head' }, '読書メモ'), this.memo);
  private readonly toggle = h('button', { type: 'button', class: 'play', onclick: () => this.turn(!this.playing) });
  private readonly discPrev = h('button', { type: 'button', onclick: () => this.go(this.index - 1) }, icon('disc-prev'), '前の盤');
  private readonly discNext = h('button', { type: 'button', onclick: () => this.go(this.index + 1) }, icon('disc-next'), '次の盤');
  private readonly transport = h('div', { class: 'transport', role: 'group', 'aria-label': 'プレーヤーの操作' },
    this.discPrev, this.toggle, this.discNext, h('button', { type: 'button', class: 'eject', onclick: () => this.eject() }, icon('eject'), '取り出す'));
  private readonly deckUi = h('section', { class: 'deck-ui', 'aria-label': 'ターンテーブル', inert: true }, this.deckArea, this.notes, this.transport);

  private readonly spoken = h('p', { class: 'sr', 'aria-live': 'polite' });

  constructor(host: Host) {
    this.host = host;
    const events: StageEvents = {
      onIndex: (index) => this.setIndex(index),
      onBox: (step, exact) => this.slideBox(step, exact),
      onAisle: (at, pitch) => this.placeTabs(at, pitch),
      onPlayRequest: (index) => this.start(index),
      onDeckToggle: () => this.turn(!this.playing),
      onCue: (name) => this.sound.cue(name),
      onSettled: (mode) => { if (mode === 'shelf' && this.mode === 'shelf' && this.stale) this.arrange(); },
    };
    const made = createStage(this.canvas, { theme: this.light(), deck: prefs.deck, reducedMotion }, events);
    this.flat = !made;
    const flat = made ? null : new FlatStage(events);
    this.stage = made ?? flat!;
    this.el.classList.toggle('no-3d', this.flat);
    this.modes.hidden = this.tabs.hidden = this.decks.hidden = this.flat;
    this.el.append(h('div', { class: 'stage' }, flat?.el ?? this.canvas), this.shelfUi, this.deckUi, this.spoken);
    this.showDecks();
    this.showSound();

    this.tabs.addEventListener('wheel', ({ deltaX, deltaY }) => { if (!deltaX) this.tabs.scrollLeft += deltaY; }, { passive: true }); // 横に流せないマウスのため
    this.notes.addEventListener('scroll', () => { if (this.slot.offsetHeight) this.measure(); }, { passive: true });
    const observer = new ResizeObserver(() => this.measure());
    for (const part of [this.el, host.top, this.caption, this.deckArea, this.slot, this.dial]) observer.observe(part);
    addEventListener('resize', () => { // 描く前に測る。ResizeObserver だけでは、そのコマが白紙になり、画素密度の変化も届かない
      if (!this.live) return;
      this.measure();
      this.showTab('auto');
    });
    void document.fonts.ready.then(() => this.measure());

    addEventListener('keydown', (event) => { if (this.live) this.key(event); });
    // マウスや指で使った部品からは、フォーカスを外す。続く矢印・Enter・Space が、棚とプレーヤーに届くように
    let byPointer = false;
    addEventListener('pointerdown', () => { byPointer = true; }, true);
    addEventListener('keydown', () => { byPointer = false; }, true);
    const outside = (target: EventTarget | null) => !this.live || !(target instanceof Element) || Boolean(target.closest('dialog'));
    addEventListener('click', ({ detail, target }) => { if (detail && !outside(target)) (target as Element).closest('button')?.blur(); }, true);
    addEventListener('change', ({ target }) => { if (byPointer && !outside(target) && target instanceof HTMLSelectElement) target.blur(); });
    // 最初の操作で音の準備を済ませ、1 枚目の盤から音が間に合うようにする
    const ready = () => {
      if (!this.live || !navigator.userActivation?.isActive) return;
      this.sound.unlock();
      for (const type of ['pointerdown', 'click', 'keydown']) removeEventListener(type, ready, true);
    };
    for (const type of ['pointerdown', 'click', 'keydown']) addEventListener(type, ready, true);
  }

  // ---------- main.ts から
  /** 絞り込みと並べ替えの済んだ本。ジャンルだけは、ここで箱に分ける。start は、棚の先頭から見せるとき */
  update(all: Item[], start = false): void {
    // ★や評価だけなら棚を作り直さない。飛んでいるジャケットや、棚へ戻る途中の盤が跳ばないように
    const look = [JSON.stringify(query), ...all.map((item) => `${item.id}\t${paint(item)}`)].join('\n');
    if (look === this.look) return this.refresh(all);
    this.look = look;
    this.all = all;
    if (this.mode === 'deck') {
      const was = this.view[this.index], now = store.get(was?.id), moved = JSON.stringify(query) !== this.asked;
      if (!now || (moved && !(all.includes(now) && (query.genre === 'all' || query.genre === now.genre)))) this.eject(); // 本棚ごと入れ替わったか、書斎で変えた条件から外れた
      else if (!moved) {
        // 盤をのせているあいだは並びを変えず、書名や表紙の手直しだけを映す
        this.stale = true;
        const fresh = (item: Item) => store.get(item.id) ?? item;
        if (this.view.some((item) => paint(item) !== paint(fresh(item)))) {
          this.boxes = this.boxes.map(({ key, items }) => ({ key, items: items.map(fresh) }));
          this.post();
        }
        this.render();
        return;
      }
    }
    this.arrange(start);
  }
  /** 並びも絵も変わらない変更（メモや評価）を、文字にだけ映す */
  refresh(all: Item[]): void {
    this.all = all;
    this.asked = JSON.stringify(query);
    if (this.mode === 'shelf') this.drawMarks();
    this.record();
  }
  /** 絞り込みで隠れていた本でも、必ずのせる */
  playBook(id: string): void {
    this.arrange();
    const at = find(this.view, id);
    if (at < 0) return;
    if (this.mode === 'shelf') this.start(at);
    else if (at === this.index) this.turn(true);
    else this.go(at);
  }
  resume(): void {
    this.live = true;
    document.body.dataset.mode = this.mode;
    this.setLayout(prefs.mode);
    this.stage.resume();
    this.measure();
  }
  pause(): void {
    this.saveMemo();
    this.sound.hush();
    this.live = false;
    delete document.body.dataset.mode;
    delete document.body.dataset.layout;
    this.stage.pause();
  }
  retheme(): void {
    this.stage.setTheme(this.light());
  }
  private light(): 'dark' | 'light' {
    return prefs.theme === 'night' ? 'dark' : 'light';
  }

  // ---------- 棚
  private item(): Item | null {
    const item = this.view[this.index];
    return item ? store.get(item.id) ?? item : null;
  }
  /** 条件に合わせて並べ直す。見ていた本が残っていれば、その本を選び続ける。start なら、どの箱も先頭から */
  private arrange(start = false): void {
    this.stale = false;
    let keep: string | undefined = this.view[this.index]?.id;
    const asked = JSON.stringify(query);
    if (asked !== this.asked) this.index = 0;
    this.asked = asked;
    if (start && query.genre !== this.genre && prefs.mode === 'crate' && !this.flat) {
      if (keep) this.spots.set(this.genre, keep);
      keep = this.spots.get(query.genre); // 箱ごとに、見ていた場所へ戻る
    } else if (start) {
      this.spots.clear();
      keep = undefined;
      this.index = 0;
    }
    this.genre = query.genre;
    this.boxes = crates(this.all, this.genre === 'none' || store.items.some(({ genre }) => genre === 'none'));
    const list = this.boxes.find(({ key }) => key === this.genre)!.items;
    const at = find(list, keep);
    this.index = clamp(at >= 0 ? at : this.index, 0, Math.max(0, list.length - 1));
    this.post();
    this.empty.hidden = list.length > 0;
    this.caption.classList.toggle('none', !list.length);
    this.scrub.max = String(Math.max(0, list.length - 1));
    this.showTabs();
    this.drawMarks();
    this.render();
  }
  private post(): void {
    const now = this.boxes.findIndex(({ key }) => key === this.genre);
    this.view = this.boxes[now].items;
    this.stage.setView(this.boxes.map(({ key, items }, i) => ({ name: boxName(key), items, at: i === now ? this.index : Math.max(0, find(items, this.spots.get(key))) })), now, this.index, this.way);
    this.way = 0;
  }
  /** クレートの札。押したボタンからフォーカスが外れないよう、作り直さずに書き換える */
  private showTabs(): void {
    while (this.tabs.children.length > this.boxes.length) this.tabs.lastChild!.remove();
    while (this.tabs.children.length < this.boxes.length) {
      const i = this.tabs.children.length;
      this.tabs.append(h('button', { type: 'button', onclick: () => this.choose(this.boxes[i].key) }));
    }
    this.boxes.forEach(({ key, items }, i) => {
      const tab = this.tabs.children[i] as HTMLButtonElement;
      tab.textContent = key === 'all' ? 'すべて' : genreName(key).replaceAll('・', '・\u200b'); // 見えない空白は、横持ちの札の折り返し位置
      tab.title = `${count(items.length)} 冊`;
      tab.disabled = !items.length && key !== this.genre;
      pressed(tab, key === this.genre);
    });
    this.placeTabs();
    this.showTab();
  }
  /** 選んでいる札を、横に流れる列の中央へ */
  private showTab(behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth'): void {
    const tab = this.tabs.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (tab) this.tabs.scrollTo({ left: tab.offsetLeft - (this.tabs.clientWidth - tab.offsetWidth) / 2, behavior });
  }
  private spread = { at: 0, pitch: 0 };
  /** 横持ちのスマホでは、札を木箱の真下に置き、箱と一緒に動かす。at=正面の箱（小数可）、pitch=箱の間隔 (px) */
  private placeTabs(at = this.spread.at, pitch = this.spread.pitch): void {
    if (pitch !== this.spread.pitch) this.tabs.style.setProperty('--pitch', `${pitch.toFixed(1)}px`);
    this.spread = { at, pitch };
    const tabs = this.tabs.children as HTMLCollectionOf<HTMLElement>, n = tabs.length;
    for (let i = 0; i < n; i++) tabs[i].style.setProperty('--x', `${((mod(i - at + n / 2, n) - n / 2) * pitch).toFixed(1)}px`);
  }
  private choose(key: BoxKey, way = 0): void {
    if (key === this.genre) return;
    if (this.stale) this.arrange(); // レコードが戻る途中。別の箱へ移した本ではなく、この箱に残る本を覚える
    this.way = way;
    this.host.genre(key);
  }
  /** クレートで step 個となりの箱へ。1 冊も無い箱は飛ばす。exact=その箱そのものを押した */
  private slideBox(step: number, exact = false): void {
    if (this.mode !== 'shelf') return;
    const at = (key: BoxKey) => this.boxes.findIndex((box) => box.key === key);
    const { key } = this.boxes[mod(at(this.genre) + step, this.boxes.length)]; // 押した箱。未分類の箱が増減すると番号がずれる
    if (this.stale) this.arrange(); // レコードが戻る途中。ジャンルの変更を、箱の中身に先に反映する
    const now = at(this.genre), n = this.boxes.length;
    let i = exact ? at(key) : mod(now + step, n);
    if (i < 0) return;
    if (exact && !this.boxes[i].items.length) return toast(`「${boxName(this.boxes[i].key)}」に、今の条件に合う本はありません`);
    while (!this.boxes[i].items.length && i !== now) i = mod(i + Math.sign(step), n);
    this.choose(this.boxes[i].key, Math.sign(step));
  }
  private drawMarks(): void {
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

  private setIndex(i: number): void {
    if (i === this.index || !this.view[i]) return;
    this.index = i;
    this.render();
  }
  private go(i: number): void {
    if (!this.view.length) return;
    i = clamp(i, 0, this.view.length - 1);
    if (this.stale && this.mode === 'shelf') { // レコードが戻る途中。記録の変更を並びに反映すると番号がずれるので、先に並べ直して本で探す
      const { id } = this.view[i];
      this.arrange();
      const at = find(this.view, id);
      i = at < 0 ? this.index : at; // 端では、いま外れた 1 冊を指していることがある
    }
    if (i === this.index) return;
    if (this.mode === 'deck') {
      this.sound.unlock();
      this.playing = true;
      this.stage.change(i);
    } else this.stage.goTo(i);
    this.setIndex(i);
  }

  // ---------- 表示
  private render(): void {
    const item = this.item(), n = this.view.length;
    this.say(item ? `${item.title}、${item.author}、${count(n)}冊中${count(this.index + 1)}冊目` : '条件に合う本がありません');
    if (!item) return;
    const book = splitLabel(item.title);
    for (const [title, author, label] of [[this.title, this.author, this.label], [this.heading, this.by, this.from]]) {
      title.textContent = book.title;
      title.classList.toggle('long', book.title.length > 40);
      author.textContent = item.author;
      label.textContent = book.label;
      label.hidden = !book.label;
    }
    this.pos.replaceChildren(h('b', {}, count(this.index + 1)), ` / ${count(n)}`);
    this.scrub.value = String(this.index);
    this.scrub.setAttribute('aria-valuetext', `${count(this.index + 1)}冊目 ${item.title}`);
    this.needle.style.setProperty('--p', String(this.index / Math.max(1, n - 1)));
    this.prev.disabled = this.discPrev.disabled = this.index === 0;
    this.next.disabled = this.discNext.disabled = this.index === n - 1;
    this.record();
    this.showPlaying();
  }
  private noted = '';
  /** ライナーノーツの記録の欄 */
  private record(): void {
    const item = this.item();
    if (!item) return;
    if (item.id !== this.noted) {
      this.saveMemo();
      this.noted = item.id;
      this.notes.scrollTop = 0;
      this.shelves.replaceChildren(h('span', {}, '棚'), shelfToggles(item.id));
    }
    this.facts.textContent = [item.pages ? `${item.pages} ページ` : 'ページ数 未取得', item.added && `${new Date(item.added).toLocaleDateString('ja-JP', { timeZone: 'UTC' })} に追加`, item.doneOn && `${item.doneOn.replaceAll('-', '/')} に読了`].filter(Boolean).join('　');
    this.number.textContent = `品番 ${numberOf(item)}`;
    this.number.hidden = !numberOf(item);
    pressed(this.fav, item.fav);
    pressed(this.noteFav, item.fav);
    this.status.select(item.status);
    this.rating.show(item.rating);
    options(this.noteGenre, [...GENRES, { id: 'none', name: '未分類' }], item.genre);
    this.shelves.hidden = !store.shelves.length;
    refreshToggles(this.shelves.lastElementChild as HTMLElement);
    if (!this.timer && this.memo.value !== item.memo) this.memo.value = item.memo;
  }
  private set(patch: Note, done = ''): void {
    const item = this.item();
    if (item) void attempt(store.set(item.id, patch)).then((saved) => { if (saved && done) toast(done); });
  }
  private toggleFav(): void {
    const item = this.item();
    if (item) this.set({ fav: !item.fav }, item.fav ? 'お気に入りから外しました' : 'お気に入りに入れました');
  }
  private timer = 0;
  /** 書きかけのメモを、書いていた本（noted）に保存する */
  private saveMemo(): void {
    clearTimeout(this.timer);
    if (this.timer && this.memo.value !== store.get(this.noted)?.memo) void attempt(store.set(this.noted, { memo: this.memo.value }));
    this.timer = 0;
  }
  private showPlaying(): void {
    this.toggle.replaceChildren(icon(this.playing ? 'pause' : 'play'), this.playing ? '一時停止' : '再生');
  }
  private showSound(): void {
    this.mute.replaceChildren(icon(prefs.sound ? 'sound' : 'mute'));
    pressed(this.mute, prefs.sound);
  }
  private speaking = 0;
  /** めくっている途中は読み上げず、止まった本だけを伝える */
  private say(text: string): void {
    clearTimeout(this.speaking);
    this.speaking = window.setTimeout(() => { this.spoken.textContent = text; }, 450);
  }

  // ---------- 棚とプレーヤーの行き来
  private setMode(mode: 'shelf' | 'deck'): void {
    this.mode = mode;
    document.body.dataset.mode = mode;
    this.shelfUi.inert = mode !== 'shelf';
    this.deckUi.inert = mode !== 'deck';
    this.host.closeTools();
    this.measure();
  }
  private start(i: number): void {
    if (this.mode !== 'shelf' || !this.view[i]) return;
    this.setIndex(i);
    this.sound.unlock();
    this.playing = true;
    this.setMode('deck');
    this.stage.open(i);
    this.showPlaying();
    this.heading.focus({ preventScroll: true });
  }
  private eject(): void {
    if (this.mode !== 'deck') return;
    this.saveMemo();
    this.playing = false;
    this.setMode('shelf');
    this.stage.eject();
    this.play.focus({ preventScroll: true });
  }
  private turn(on: boolean): void {
    if (this.mode !== 'deck') return;
    this.sound.unlock();
    this.playing = on;
    this.stage.setPlaying(on);
    this.showPlaying();
  }

  // ---------- 魅せ方と機種
  private setLayout(name: ModeId): void {
    document.body.dataset.layout = this.flat ? 'flow' : name;
    this.stage.setLayout(name, this.frames()); // クレートでは札の列が増えるので、替えたあとの枠を一緒に渡す
    this.showTab();
    for (const button of this.modes.children as HTMLCollectionOf<HTMLElement>) pressed(button, button.dataset.layout === name);
  }
  private chooseLayout(name: ModeId): void {
    if (this.mode !== 'shelf' || this.flat) return;
    savePrefs({ mode: name });
    this.setLayout(name);
  }
  private showDecks(): void {
    for (const button of this.decks.children as HTMLCollectionOf<HTMLElement>) pressed(button, button.dataset.deck === prefs.deck);
  }
  private async chooseDeck(id: DeckId): Promise<void> {
    if (this.mode !== 'deck' || this.flat || id === prefs.deck) return;
    savePrefs({ deck: id });
    this.showDecks();
    await this.stage.prepareDeck(id).catch(() => {}); // 用意できなくても、出すときに作られる
    if (id === prefs.deck) this.stage.setDeck(id); // 待つ間に別の機種を選んだら、そちらに任せる
  }

  // ---------- 画面の枠
  private shelfRect = { x: 0, y: 0, w: 1, h: 1 };
  private frames(): Focus {
    // プレーヤーの画面では上の帯の高さが変わる。棚の構図まで動かないよう、棚を見ている間だけ測る
    if (this.mode === 'shelf') {
      const top = this.host.top.getBoundingClientRect().bottom;
      this.shelfRect = { x: 0, y: top, w: this.el.clientWidth, h: Math.max(80, this.caption.getBoundingClientRect().top - top) };
    }
    const deck = this.deckArea.getBoundingClientRect(), slot = this.slot.getBoundingClientRect();
    return {
      shelf: this.shelfRect,
      deck: { x: deck.x, y: deck.y, w: deck.width, h: deck.height },
      slot: slot.height ? { x: slot.x, y: slot.y, size: Math.min(slot.width, slot.height) } : null,
    };
  }
  private measure(): void {
    if (!this.live || !this.el.clientWidth) return;
    this.stage.setFocus(this.frames());
    this.drawMarks();
  }

  // ---------- キーボード
  private key(event: KeyboardEvent): void {
    if (event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || document.querySelector('dialog[open]')) return;
    const on = event.target as HTMLElement;
    if (event.key === 'Escape') {
      // 検索欄の既定動作（input を伴わずに文字だけ消える）を止め、結果を残したまま欄を出る
      if (on.matches('input:not([type=range]), textarea, select')) { event.preventDefault(); on.blur(); }
      else if (!event.repeat) this.eject();
      return;
    }
    if (on.matches('input:not([type=range]), textarea, select')) return;
    if (on === this.scrub && /^(Arrow|Page|Home|End)/.test(event.key) && !event.shiftKey) return;
    if ((event.key === 'Enter' || event.key === ' ') && on.closest('a, button')) return;
    const step = event.shiftKey ? 10 : 1, once = (run: () => void) => () => { if (!event.repeat) run(); };
    const { x, y, page } = this.mode === 'shelf' ? this.stage.strides : { x: 1, y: 0, page: 20 };
    const by = (n: number) => () => this.go(this.index + n);
    const actions: Record<string, () => void> = {
      ArrowLeft: x ? by(-x * step) : once(() => this.slideBox(-1)),
      ArrowRight: x ? by(x * step) : once(() => this.slideBox(1)),
      ...(y && { ArrowUp: by(-y * step), ArrowDown: by(y * step) }),
      PageUp: by(-page),
      PageDown: by(page),
      Home: () => this.go(0),
      End: () => this.go(this.view.length - 1),
      Enter: once(() => this.start(this.index)),
      ' ': once(() => this.turn(!this.playing)),
      f: once(() => this.toggleFav()),
    };
    // 数字は、棚では魅せ方、プレーヤーでは機種
    if (this.mode === 'shelf') MODES.forEach(({ id }, i) => { actions[i + 1] = () => this.chooseLayout(id); });
    else DECK_IDS.forEach((id, i) => { actions[i + 1] = () => void this.chooseDeck(id); });
    const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }
}
