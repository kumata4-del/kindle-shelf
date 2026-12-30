import { DECK_IDS, MODES, prefs, query, savePrefs, SIDES, type DeckId, type ModeId, type SideMinutes } from '../core/prefs.ts';
import { store } from '../core/store.ts';
import { splitLabel, timeText } from '../core/text.ts';
import { GENRES, genreName, STATUSES, type GenreId, type Item, type Note } from '../core/types.ts';
import { choices, h, icon, options, stars } from '../ui/dom.ts';
import { readButton } from '../ui/read.ts';
import { attempt, toast } from '../ui/sheet.ts';
import { refreshToggles, shelfToggles } from '../ui/shelves.ts';
import { createBgm, SCORES, type Bgm } from './bgm.ts';
import { crates, type BoxKey, type Crate } from './crates.ts';
import { DECKS } from './decks/index.ts';
import { FlatStage } from './flat.ts';
import { apart, mod, ringed, type Rect } from './layouts.ts';
import { count, pressed, Section, tap } from './section.ts';
import { numberOf } from './shared.ts';
import { createSound, type CueName } from './sound.ts';
import { createStage, type Focus, type Stage, type StageEvents } from './stage.ts';
import { clockText, createSide } from './timer.ts';

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
/** ジャケットと盤に描かれる値 */
const paint = (item: Item) => `${item.title}\t${item.author}\t${item.genre}\t${item.design}\t${item.image}`;
const lookOf = (all: Item[], asked = JSON.stringify(query)) => [asked, ...all.map((item) => `${item.id}\t${paint(item)}`)].join('\n');
const boxName = (key: BoxKey) => (key === 'all' ? 'すべてのジャンル' : genreName(key));
const find = (list: Item[], id: string | undefined) => list.findIndex((item) => item.id === id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const byMode = <T>(sections: Section[], value: (section: Section) => T) => Object.fromEntries(sections.map((section) => [section.id, value(section)])) as Record<ModeId, T>;

/** 棚の外（main.ts）に頼むこと */
export interface Host {
  /** 上の帯。はじめの区画は、この下から始まる */
  top: HTMLElement;
  open(id: string): void;
  clear(): void;
  closeTools(): void;
}

/** 3D の CD・レコード棚。魅せ方 4 種の区画が縦に並ぶ 1 ページと、画面いっぱいのプレーヤー。絵は Stage が描き、文字と操作は HTML で重ねる */
export class RecordView {
  readonly el = h('div', { class: 'record-view' });
  /** ここから 3 つは、main.ts が上の帯に並べる */
  readonly back = h('button', { type: 'button', class: 'back', onclick: () => this.eject() }, icon('prev'), '棚にもどる');
  readonly decks = h('div', { class: 'decks picks', role: 'group', 'aria-label': 'プレーヤーの機種' }, ...DECK_IDS.map((id, i) => h('button', { type: 'button', 'data-deck': id, title: `${DECKS[id].note}（${i + 1}）`, onclick: () => void this.chooseDeck(id) }, icon(id), DECKS[id].label)));
  readonly mute = tap('音', prefs.sound ? 'sound' : 'mute', () => {
    this.setSound(!prefs.sound);
    toast(prefs.sound ? '音を出します' : '音をすべて消しました');
  }, 'mute');

  private readonly host: Host;
  private readonly stage: Stage;
  private readonly flat: boolean;
  private readonly sound = createSound(prefs.sound);
  private bgm: Bgm | null = null;
  private all: Item[] = [];
  private boxes: Crate[] = [];
  /** クレートで見ている箱。クレートの中だけの選択で、ほかの区画の絞り込みは変えない */
  private box: BoxKey = query.genre;
  /** 本人が選んだ箱。検索に合う本が無くて隠れているあいだは、box が「すべて」になる */
  private picked: BoxKey = query.genre;
  /** いまの並びを作ったときの、全体のジャンルの絞り込み */
  private filter: BoxKey = query.genre;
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

  // --- 棚。縦に流れる 1 ページに、4 つの区画が並ぶ
  private readonly glass = h('canvas', { class: 'glass', 'aria-hidden': 'true' });
  private readonly sections = MODES.map(({ id, name }) => new Section(id, name, {
    go: (at, index) => this.go(index, at),
    start: (at, index) => this.start(index, at),
    fav: (at) => { this.now = at; this.toggleFav(); },
    jump: (id) => this.jump(id),
    clear: () => this.host.clear(),
  }));
  private readonly page = h('div', { class: 'halls' }, ...this.sections.map(({ el }) => el));
  private readonly crate = this.sections.find(({ id }) => id === 'crate')!;
  /** いちばん大きく見えている区画。プレーヤーでは、盤を出した区画 */
  private now = this.sections[0];

  // --- プレーヤーとライナーノーツ
  private readonly deckArea = h('div', { class: 'deck-area' });
  private readonly slot = h('div', { class: 'slot', 'aria-hidden': 'true' });
  private readonly heading = h('h2', { tabindex: -1 });
  private readonly by = h('span');
  private readonly from = h('span');
  private readonly facts = h('p', { class: 'facts' });
  private readonly number = h('p', { class: 'facts' });
  /** 大きな金色の「Kindle で読む」。本ごとに行き先が違うので、record() が差し替える */
  private read = h('span') as HTMLElement;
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
    this.read,
    h('div', { class: 'line log' }, this.noteFav, this.status),
    h('div', { class: 'line' }, h('span', {}, '評価'), this.rating),
    h('div', { class: 'line' }, h('span', {}, 'ジャンル'), this.noteGenre),
    this.shelves,
    h('span', { class: 'memo-head' }, '読書メモ'), this.memo,
    h('button', { type: 'button', class: 'plain more', onclick: () => { const item = this.item(); if (item) this.host.open(item.id); } }, '本の詳細・手直し'));
  private readonly toggle = h('button', { type: 'button', class: 'play', onclick: () => this.turn(!this.playing) });
  private readonly discPrev = h('button', { type: 'button', onclick: () => this.go(this.now.index - 1) }, icon('disc-prev'), '前の盤');
  private readonly discNext = h('button', { type: 'button', onclick: () => this.go(this.now.index + 1) }, icon('disc-next'), '次の盤');
  // --- 片面の長さ・残り時間・BGM
  private readonly side = createSide(prefs.side);
  /** 時間を数えている本 */
  private disc = '';
  private beat = 0;
  private wasDown = false;
  private readonly sides = choices('レコード片面の長さ', SIDES.map((minutes) => ({ id: String(minutes), name: minutes ? `${minutes}分` : 'フリー' })), String(prefs.side), (minutes) => this.setSide(Number(minutes) as SideMinutes));
  private readonly clock = h('output', { class: 'clock', 'aria-live': 'off' });
  private readonly tune = h('button', { type: 'button', class: 'tune', 'aria-expanded': 'false', 'aria-controls': 'tuner', onclick: () => this.openTuner(!this.tuner.checkVisibility()) }, icon('note'), 'BGM');
  private readonly tuneName = h('p', { class: 'tune-name' });
  private readonly music = h('button', { type: 'button', class: 'toggle', onclick: () => this.setMusic(!(prefs.sound && prefs.music)) }, 'BGM を流す');
  private readonly tuner = h('div', { class: 'tuner', id: 'tuner', role: 'group', 'aria-label': '読書 BGM', hidden: true },
    this.tuneName, this.music, this.level('BGM の音量', 'volume'), this.level('針の音', 'crackle'));
  private readonly endText = h('p');
  private readonly endDone = h('button', { type: 'button', onclick: () => { this.set({ status: 'done' }, '「読了」にしました'); this.closeEnd(); } }, '読了にする');
  private readonly end = h('div', { class: 'side-end', role: 'group', 'aria-label': '片面が終わりました', hidden: true },
    h('b', {}, '片面が終わりました'), this.endText,
    h('div', {}, h('button', { type: 'button', class: 'primary', onclick: () => { this.end.hidden = true; this.memo.focus(); this.memo.scrollIntoView({ block: 'center' }); } }, '一言メモを残す'), this.endDone, h('button', { type: 'button', onclick: () => this.turn(true) }, 'もう片面')),
    tap('閉じる', 'close', () => this.closeEnd()));
  private readonly transport = h('div', { class: 'transport' },
    h('div', { class: 'side-row' }, this.sides, this.clock, this.tune),
    h('div', { class: 'keys', role: 'group', 'aria-label': 'プレーヤーの操作' }, this.discPrev, this.toggle, this.discNext, h('button', { type: 'button', class: 'eject', onclick: () => this.eject() }, icon('eject'), '取り出す')),
    this.tuner);
  private readonly deckUi = h('section', { class: 'deck-ui', 'aria-label': 'ターンテーブル', inert: true }, this.deckArea, this.notes, this.transport, this.end);

  private readonly spoken = h('p', { class: 'sr', 'aria-live': 'polite' });

  constructor(host: Host) {
    this.host = host;
    const events: StageEvents = {
      hall: (id) => {
        const at = this.sections.find((section) => section.id === id)!;
        return {
          onIndex: (index) => this.setIndex(index, at),
          onBox: (step, exact) => this.slideBox(step, exact, exact),
          onAisle: (from, pitch) => this.placeTabs(from, pitch),
          onPlayRequest: (index) => this.start(index, at),
          onFlip: () => this.rustle(),
        };
      },
      onDeckToggle: () => this.turn(!this.playing),
      onCue: (name) => this.cue(name),
      onSettled: (mode) => { if (mode === 'shelf' && this.mode === 'shelf' && this.stale) this.arrange(); },
      groove: () => this.side.groove,
    };
    const made = createStage(this.glass, this.page, byMode(this.sections, ({ canvas }) => canvas), { theme: this.light(), deck: prefs.deck, reducedMotion }, events);
    this.flat = !made;
    const player = h('div', { class: 'flat' });
    this.stage = made ?? new FlatStage(byMode(this.sections, ({ art }) => art), player, events, reducedMotion);
    this.el.classList.toggle('no-3d', this.flat);
    this.decks.hidden = this.flat;
    if (this.flat) {
      for (const { canvas, art } of this.sections) canvas.replaceWith(art);
      this.page.prepend(h('p', { class: 'hint' }, 'この端末では 3D を使えないため、平面で表示しています。'));
    }
    this.el.append(this.page, this.flat ? player : this.glass, this.deckUi, this.spoken);
    this.showDecks();
    this.showSound();
    this.showClock();

    this.page.addEventListener('scroll', () => {
      if (!this.live) return;
      this.stage.scrolled();
      if (this.mode === 'shelf') this.locate();
    }, { passive: true });
    // 上の帯はページの外にある。その上で回したホイールも、ページを流す
    host.top.addEventListener('wheel', ({ deltaY, deltaMode, ctrlKey }) => { if (this.live && this.mode === 'shelf' && !ctrlKey) this.page.scrollBy({ top: deltaY * (deltaMode ? 33 : 1), behavior: 'instant' }); }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      // のせてすぐ別の画面へ移ると、針が下りる前に絵が止まる。読み始めた時間は、そこから数える
      if (document.hidden && this.live && this.playing && !this.side.running) this.count();
      if (!document.hidden && this.playing) this.sound.unlock(); // 電話などで止められた音を戻す
      if (this.side.running) this.tick();
    });
    addEventListener('pagehide', () => { if (this.side.running) this.tick(); });
    this.notes.addEventListener('scroll', () => { if (this.slot.offsetHeight) this.measure(); }, { passive: true });
    const observer = new ResizeObserver(() => this.measure());
    for (const part of [this.el, host.top, ...this.sections.map(({ caption }) => caption), this.deckArea, this.slot]) observer.observe(part);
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
    // auxclick は、リンクを中ボタンや右ボタンで押したとき
    for (const type of ['click', 'auxclick'] as const) addEventListener(type, ({ detail, target }) => { if (detail && !outside(target)) (target as Element).closest<HTMLElement>('a, button')?.blur(); }, true);
    addEventListener('change', ({ target }) => { if (byPointer && !outside(target) && target instanceof HTMLSelectElement) target.blur(); });
    // 最初の操作で音の準備を済ませ、1 枚目の盤から音が間に合うようにする
    const ready = () => { if (this.live && navigator.userActivation?.isActive) this.sound.unlock(); };
    for (const type of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(type, ready, true); // 引いてめくるだけでは click が来ない
  }

  // ---------- main.ts から
  /** 絞り込みと並べ替えの済んだ本。ジャンルだけは、ここで箱に分ける。start は、棚の先頭から見せるとき */
  update(all: Item[], start = false): void {
    // ★や評価だけなら棚を作り直さない。飛んでいるジャケットや、棚へ戻る途中の盤が跳ばないように
    const look = lookOf(all);
    if (look === this.look) return this.refresh(all);
    this.look = look;
    this.all = all;
    if (this.mode === 'deck') {
      const now = store.get(this.now.view[this.now.index]?.id ?? ''), moved = JSON.stringify(query) !== this.asked;
      if (moved && now && this.now === this.crate && all.includes(now)) this.picked = this.box; // のせた盤が条件に残るなら、盤を出した箱のまま
      const key = this.now === this.crate ? this.boxFor(all, moved) : query.genre;
      if (!now || (moved && !(all.includes(now) && (key === 'all' || key === now.genre)))) this.eject(); // 本棚ごと入れ替わったか、書斎で変えた条件から外れた
      else if (!moved) {
        // 盤をのせているあいだは並びを変えず、書名や表紙の手直しだけを映す
        this.stale = true;
        const fresh = (item: Item) => store.get(item.id) ?? item;
        if (this.boxes[0].items.some((item) => paint(item) !== paint(fresh(item)))) {
          this.boxes = this.boxes.map(({ key, items }) => ({ key, items: items.map(fresh) }));
          for (const section of this.sections) {
            section.view = this.list(section);
            this.post(section);
          }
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
    for (const section of this.sections) {
      if (this.mode === 'shelf') section.drawMarks();
      section.show();
    }
    this.record();
  }
  /** ids の本の表紙が替わった。棚は組み直さず、絵だけを貼り替える */
  repaint(ids: ReadonlySet<string>): void {
    // 盤をのせているあいだに記録を変えた本は、棚には古い値のまま残っている
    for (const { items } of this.boxes) for (const item of items) if (ids.has(item.id)) item.image = store.get(item.id)?.image ?? item.image;
    this.look = lookOf(this.all, this.asked); // 書斎で変えたばかりの条件は、まだこの棚に効いていない
    this.stage.repaint(ids);
  }
  /** 絞り込みで隠れていた本でも、必ずのせる */
  playBook(id: string): void {
    this.arrange();
    const at = find(this.now.view, id);
    if (this.mode === 'deck' && at >= 0) return at === this.now.index ? this.turn(true) : this.go(at);
    if (this.mode === 'deck') this.eject();
    const section = at >= 0 ? this.now : this.sections[0]; // クレートの、別のジャンルの箱を見ていた
    const i = find(section.view, id);
    if (i < 0) return;
    this.jump(section.id, 'instant');
    this.start(i, section);
  }
  resume(): void {
    this.live = true;
    document.body.dataset.mode = this.mode;
    document.body.dataset.layout = this.now.id;
    this.stage.resume();
    this.extent = '';
    this.measure();
    this.showTab('auto');
    if (this.wasDown) this.count();
    this.wasDown = false;
  }
  pause(): void {
    if (!this.live) return; // 書斎にいるまま、もう一度タブを押した
    this.saveMemo();
    this.wasDown = this.side.running;
    this.hold();
    this.sound.hush();
    this.playMusic();
    this.live = false;
    delete document.body.dataset.mode;
    delete document.body.dataset.layout;
    delete document.body.dataset.scrolled;
    this.stage.pause();
  }
  retheme(): void {
    this.stage.setTheme(this.light());
  }
  private light(): 'dark' | 'light' {
    return prefs.theme === 'night' ? 'dark' : 'light';
  }

  // ---------- 棚
  private item(): Item | null { return this.now.item; }
  /** 全体のジャンルの絞り込みが変わったら、クレートもその箱へ移る。変わっていなければ、見ていた箱のまま */
  private boxFor(all: Item[], moved: boolean): BoxKey {
    const next = query.genre !== this.filter ? query.genre : moved ? this.picked : this.box; // 条件を変えていないのに、見ている箱を動かさない
    // 空になって消えた箱なら「すべて」へ。上の帯で選んだジャンルに 1 冊も無いときは、ほかの区画と同じく、その案内を出す
    return next === query.genre || all.some(({ genre }) => genre === next) ? next : 'all';
  }
  private list(section: Section): Item[] {
    const key = section === this.crate ? this.box : this.filter;
    return this.boxes.find((box) => box.key === key)?.items ?? [];
  }
  /** 条件に合わせて並べ直す。見ていた本が残っていれば、その本を選び続ける。start なら、どの棚も先頭から */
  private arrange(start = false): void {
    this.stale = false;
    const asked = JSON.stringify(query), moved = asked !== this.asked;
    this.asked = asked;
    const keep = new Map(this.sections.map((section) => [section, start ? undefined : section.view[section.index]?.id]));
    this.boxes = crates(this.all);
    const box = this.boxFor(this.all, moved);
    // 検索で隠れただけの箱は、選んだまま覚えておき、また現れたら戻る
    if (query.genre !== this.filter || !store.items.some(({ genre }) => genre === this.picked)) this.picked = box;
    if (start && query.genre !== this.filter && box !== this.box) {
      this.remember();
      keep.set(this.crate, this.spots.get(box)); // 箱ごとに、見ていた場所へ戻る
    } else if (start) this.spots.clear();
    this.box = box;
    this.filter = query.genre;
    for (const section of this.sections) {
      const list = this.list(section), at = find(list, keep.get(section));
      section.fill(list, at >= 0 ? at : start || moved ? 0 : section.index);
      this.post(section);
    }
    this.showTabs();
    this.render();
  }
  private post(section: Section, way = 0): void {
    const { id, view, index } = section;
    if (section !== this.crate) return this.stage.setView(id, [{ name: boxName(this.filter), items: view, at: index }], 0, index);
    const now = this.boxes.findIndex(({ key }) => key === this.box);
    if (now < 0) return this.stage.setView(id, [{ name: boxName(this.box), items: [], at: 0 }], 0, 0);
    this.stage.setView(id, this.boxes.map(({ key, items }, i) => ({ name: boxName(key), items, at: i === now ? index : Math.max(0, find(items, this.spots.get(key))) })), now, index, way);
  }
  private remember(): void {
    const id = this.crate.view[this.crate.index]?.id;
    if (id) this.spots.set(this.box, id);
  }
  /** クレートの札。押したボタンからフォーカスが外れないよう、作り直さずに書き換える */
  private showTabs(): void {
    const { tabs } = this.crate;
    while (tabs.children.length > this.boxes.length) tabs.lastChild!.remove();
    while (tabs.children.length < this.boxes.length) {
      const i = tabs.children.length;
      tabs.append(h('button', { type: 'button', onclick: () => this.choose(this.boxes[i].key) }));
    }
    this.boxes.forEach(({ key, items }, i) => {
      const tab = tabs.children[i] as HTMLButtonElement;
      tab.textContent = key === 'all' ? 'すべて' : genreName(key).replaceAll('・', '・\u200b'); // 見えない空白は、横持ちの札の折り返し位置
      tab.title = `${count(items.length)} 冊`;
      pressed(tab, key === this.box);
    });
    this.placeTabs();
    this.showTab();
  }
  /** 選んでいる札を、横に流れる列の中央へ */
  private showTab(behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth'): void {
    const { tabs } = this.crate, tab = tabs.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (tab) tabs.scrollTo({ left: tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2, behavior });
  }
  private spread = { at: 0, pitch: 0 };
  /** 横持ちのスマホでは、札を木箱の真下に置き、箱と一緒に動かす。at=正面の箱（小数可）、pitch=箱の間隔 (px) */
  private placeTabs(at = this.spread.at, pitch = this.spread.pitch): void {
    if (pitch !== this.spread.pitch) this.crate.tabs.style.setProperty('--pitch', `${pitch.toFixed(1)}px`);
    this.spread = { at, pitch };
    const tabs = this.crate.tabs.children as HTMLCollectionOf<HTMLElement>, n = tabs.length;
    for (let i = 0; i < n; i++) tabs[i].style.setProperty('--x', `${(apart(at, i, n) * pitch).toFixed(1)}px`);
  }
  private choose(key: BoxKey, way = 0): void {
    if (key === this.box) return;
    if (this.stale) { // レコードが戻る途中。別の箱へ移した本ではなく、この箱に残る本を覚える
      this.arrange();
      if (!this.boxes.some((box) => box.key === key)) return; // 最後の 1 冊が移って、消えた箱
    }
    this.remember();
    this.box = this.picked = key;
    this.now = this.crate;
    const list = this.list(this.crate);
    this.crate.fill(list, Math.max(0, find(list, this.spots.get(key)))); // 箱ごとに、見ていた場所へ戻る
    this.post(this.crate, way);
    this.showTabs();
    this.render();
  }
  /** クレートで step 個となりの箱へ。exact=その箱そのものを押した、round=輪なら端から反対の端へ回り込む（払ったときは、端で止まる） */
  private slideBox(step: number, exact = false, round = true): void {
    if (this.mode !== 'shelf') return;
    const at = (key: BoxKey) => this.boxes.findIndex((box) => box.key === key);
    const beside = () => {
      const n = this.boxes.length, i = Math.max(0, at(this.box)) + step;
      return this.boxes[round && ringed(n) ? mod(i, n) : clamp(i, 0, n - 1)].key;
    };
    let key = beside(); // 押した箱。箱が増減すると番号がずれる
    if (this.stale) { // レコードが戻る途中。ジャンルの変更を、箱の中身に先に反映する
      this.arrange();
      if (!exact) key = beside();
    }
    if (at(key) >= 0) this.choose(key, Math.sign(step));
  }
  private setIndex(i: number, at = this.now): void {
    if (i === at.index || !at.view[i]) return;
    at.index = i;
    if (this.mode === 'shelf') this.now = at;
    this.render();
  }
  private go(i: number, at = this.now): void {
    if (!at.view.length) return;
    i = clamp(i, 0, at.view.length - 1);
    if (this.stale && this.mode === 'shelf') { // レコードが戻る途中。記録の変更を並びに反映すると番号がずれるので、先に並べ直して本で探す
      const { id } = at.view[i];
      this.arrange();
      const found = find(at.view, id);
      i = found < 0 ? at.index : found; // 端では、いま外れた 1 冊を指していることがある
    }
    if (i === at.index) return;
    if (this.mode === 'deck') {
      this.sound.unlock();
      this.hold();
      this.fresh(at.view[i].id);
      this.playing = true;
      this.stage.change(i);
    } else this.stage.goTo(at.id, i);
    this.setIndex(i, at);
  }

  // ---------- 表示
  private render(): void {
    const { now } = this, item = this.item();
    this.say(item ? `${item.title}、${item.author}、${count(now.view.length)}冊中${count(now.index + 1)}冊目` : '条件に合う本がありません');
    now.show();
    if (!item) return;
    const book = splitLabel(item.title);
    this.heading.textContent = book.title;
    this.heading.classList.toggle('long', book.title.length > 40);
    this.by.textContent = item.author;
    this.from.textContent = book.label;
    this.from.hidden = !book.label;
    this.discPrev.disabled = now.index === 0;
    this.discNext.disabled = now.index === now.view.length - 1;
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
    const read = readButton(item, 'primary cta');
    if (!read.isEqualNode(this.read)) {
      const held = this.read === document.activeElement;
      this.read.replaceWith(read);
      this.read = read;
      if (held) read.focus({ preventScroll: true }); // 矢印キーで本を送っても、選んでいた場所を失わない
    }
    this.facts.textContent = [item.pages ? `${item.pages} ページ` : 'ページ数 未取得', item.added && `${new Date(item.added).toLocaleDateString('ja-JP', { timeZone: 'UTC' })} に追加`, item.doneOn && `${item.doneOn.replaceAll('-', '/')} に読了`, item.minutes && `累計 ${timeText(item.minutes)}`].filter(Boolean).join('　');
    this.number.textContent = `品番 ${numberOf(item)}`;
    this.number.hidden = !numberOf(item);
    pressed(this.noteFav, item.fav);
    this.status.select(item.status);
    this.rating.show(item.rating);
    options(this.noteGenre, [...GENRES, { id: 'none', name: '未分類' }], item.genre);
    this.shelves.hidden = !store.shelves.length;
    refreshToggles(this.shelves.lastElementChild as HTMLElement);
    if (!this.timer && this.memo.value !== item.memo) this.memo.value = item.memo;
    this.endDone.hidden = item.status === 'done';
    this.playMusic(); // ジャンルを変えると、曲も替わる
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
    pressed(this.music, prefs.sound && prefs.music);
    this.tune.classList.toggle('off', !prefs.sound || !prefs.music);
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
    document.body.dataset.layout = this.now.id;
    this.page.inert = mode !== 'shelf';
    this.deckUi.inert = mode !== 'deck';
    this.end.hidden = true;
    this.openTuner(false);
    this.host.closeTools();
    this.measure();
  }
  private start(i: number, at = this.now): void {
    if (this.mode !== 'shelf' || !at.view[i]) return;
    this.setIndex(i, at);
    this.now = at;
    this.sound.unlock();
    this.fresh(at.view[i].id);
    this.playing = true;
    this.setMode('deck');
    this.render();
    this.stage.open(at.id, i);
    this.heading.focus({ preventScroll: true });
  }
  private eject(): void {
    if (this.mode !== 'deck') return;
    this.saveMemo();
    this.playing = false;
    this.hold();
    this.fresh('');
    // 見えない所で、棚の区画を画面にそろえておく。盤は、必ず画面の中の棚へ戻る
    this.jump(this.now.id, 'instant');
    this.setMode('shelf');
    this.stage.eject();
    this.now.play.focus({ preventScroll: true });
  }
  private turn(on: boolean): void {
    if (this.mode !== 'deck') return;
    this.sound.unlock();
    if (on && this.side.done) this.side.reset();
    this.closeEnd();
    this.playing = on;
    this.stage.setPlaying(on);
    if (!on) this.hold(); // 針が下りる前に数え始めていることがある
    this.showPlaying();
    this.showClock();
  }

  // ---------- 読書タイマーと BGM
  private rustled = 0;
  /** クレートで 1 枚めくれた音。速く滑っているあいだは間引く */
  private rustle(): void {
    if (performance.now() - this.rustled < 70) return;
    this.rustled = performance.now();
    this.sound.cue('flip');
  }
  /** 針の上げ下ろし。時計と曲は、針に合わせて動く */
  private cue(name: CueName): void {
    this.sound.cue(name);
    if (name === 'needle') this.count();
    if (name === 'lift') this.hold();
    this.playMusic();
  }
  private count(): void {
    this.side.start();
    this.beat ||= window.setInterval(() => this.tick(), 1000);
    this.playMusic();
    this.showClock();
  }
  /** 時計を止めて、読んだ分を記録に足す */
  private hold(): void {
    this.side.stop();
    clearInterval(this.beat);
    this.beat = 0;
    void this.credit();
    this.playMusic();
    this.showClock();
  }
  /** 新しい盤の外周から。id は、時間を足していく本 */
  private fresh(id: string): void {
    this.disc = id;
    this.side.reset();
    this.closeEnd();
    this.showClock();
  }
  /** 押したボタンごと消えるので、フォーカスを再生のボタンへ移す */
  private closeEnd(): void {
    if (this.end.contains(document.activeElement)) this.toggle.focus({ preventScroll: true });
    this.end.hidden = true;
  }
  /** 1 分たつごとに足す。途中で画面を閉じても、そこまでの分は残る */
  private async credit(): Promise<void> {
    const minutes = this.side.take();
    if (minutes && this.disc) await attempt(store.addMinutes(this.disc, minutes));
  }
  private tick(): void {
    const saved = this.credit();
    this.showClock();
    this.stage.track();
    if (!this.side.done) return;
    // 内周に着いた。針を上げて、アームを台へ戻す
    this.playing = false;
    this.stage.setPlaying(false, true);
    this.hold();
    this.showPlaying();
    void saved.then(() => {
      if (!this.side.done) return; // 待つあいだに、盤を替えたか始め直した
      this.endText.textContent = `${this.side.minutes} 分の読書を記録しました。この本の累計は ${timeText(store.get(this.disc)?.minutes ?? 0)}です。`;
      if (this.tuner.contains(document.activeElement)) this.tune.focus({ preventScroll: true });
      this.openTuner(false); // 案内のボタンに重なる
      this.end.hidden = false;
      this.say(`片面が終わりました。${this.endText.textContent}`);
    });
  }
  private setSide(minutes: SideMinutes): void {
    savePrefs({ side: minutes });
    void this.credit();
    this.side.minutes = minutes;
    this.side.reset();
    this.closeEnd();
    if (this.playing) this.stage.recue(); // 針を外周へ戻し、選んだ長さで始め直す
    this.showClock();
  }
  private showClock(): void {
    this.clock.textContent = this.side.minutes ? `残り ${clockText(this.side)}` : clockText(this.side);
    this.clock.title = this.side.minutes ? '片面の残り時間' : '読んでいる時間';
  }
  private setSound(on: boolean): void {
    savePrefs({ sound: on });
    this.sound.set(on);
    this.showSound();
    this.playMusic();
  }
  private setMusic(on: boolean): void {
    savePrefs({ music: on });
    if (on && !prefs.sound) return this.setSound(true);
    this.showSound();
    this.playMusic();
  }
  private level(label: string, key: 'volume' | 'crackle'): HTMLElement {
    const input = h('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(prefs[key] * 100), oninput: () => { savePrefs({ [key]: Number(input.value) / 100 }); this.playMusic(); } });
    return h('label', {}, h('span', {}, label), input);
  }
  /** 曲を、いまの盤・針・設定に合わせる */
  private playMusic(): void {
    const item = this.item(), ctx = this.sound.context;
    this.tuneName.textContent = item ? `${genreName(item.genre)}：${SCORES[item.genre].name}` : '';
    if (!ctx || !item || !this.side.running || !prefs.sound || !prefs.music) return this.bgm?.stop();
    this.bgm ??= createBgm(ctx, ctx.destination);
    this.bgm.setVolume(prefs.volume);
    this.bgm.setCrackle(prefs.crackle);
    this.bgm.play(item.genre);
  }
  private openTuner(open: boolean): void {
    this.tuner.hidden = !open;
    this.tune.setAttribute('aria-expanded', String(open));
  }

  // ---------- 区画と機種
  /** ページを流して、その区画を画面にそろえる */
  private jump(id: ModeId, behavior: ScrollBehavior = reducedMotion ? 'instant' : 'smooth'): void {
    const { el, play } = this.sections.find((section) => section.id === id)!;
    // 離れる区画のボタンにフォーカスを残すと、次の Enter が、見えないそのボタンを押す
    if (document.activeElement?.closest('.hall') && !el.contains(document.activeElement)) play.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'start', behavior });
  }
  /** 区画の上端から測った、画面の位置（区画の高さに対する割合）。画面の形が変わっても、同じ所を見続ける */
  private at = 0;
  private edge(section: Section): number { return section.el.offsetTop - (section === this.sections[0] ? 0 : this.bar); }
  private locate(): void {
    const { scrollTop, clientHeight } = this.page, middle = scrollTop + clientHeight / 2;
    this.now = this.sections.findLast(({ el }) => el.offsetTop <= middle) ?? this.sections[0];
    this.at = (scrollTop - this.edge(this.now)) / this.now.el.offsetHeight;
    document.body.toggleAttribute('data-scrolled', scrollTop > 4);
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
  /** 棚を見ているときの、上の帯の高さ。プレーヤーでは変わるので、棚の構図まで動かないよう、棚を見ている間だけ測る */
  private bar = 0;
  private extent = '';
  private frames(): Focus {
    const style = getComputedStyle(this.el), safe = (side: string) => parseFloat(style.getPropertyValue(`--safe-${side}`)) || 0;
    const frame = (section: Section): Rect => {
      const { left, top, width } = section.el.getBoundingClientRect();
      const wall = section.id === 'wall', inset = section === this.sections[0] ? this.bar : wall ? 12 : 0; // ウォールは、低い画面でも、見出しが左上のジャケットに掛からないように
      const [before, after] = wall ? [safe('left'), safe('right')] : [0, 0]; // 端の列が、横持ちの iPhone の切り欠きに隠れないように
      return { x: left - this.el.getBoundingClientRect().left + before, y: inset, w: width - before - after, h: Math.max(80, section.caption.getBoundingClientRect().top - top - inset) };
    };
    const deck = this.deckArea.getBoundingClientRect(), slot = this.slot.getBoundingClientRect();
    return {
      halls: byMode(this.sections, frame),
      deck: { x: deck.x, y: deck.y, w: deck.width, h: deck.height },
      slot: slot.height ? { x: slot.x, y: slot.y, size: Math.min(slot.width, slot.height) } : null,
    };
  }
  private measure(): void {
    if (!this.live || !this.el.clientWidth) return;
    if (this.mode === 'shelf') this.bar = this.host.top.getBoundingClientRect().bottom;
    const extent = `${this.page.clientWidth}x${this.page.clientHeight}`;
    if (extent !== this.extent) {
      this.extent = extent;
      this.page.scrollTop = this.edge(this.now) + this.at * this.now.el.offsetHeight;
    }
    this.stage.setFocus(this.frames());
    for (const section of this.sections) section.drawMarks();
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
    const turned = event.shiftKey ? 10 : 1, once = (run: () => void) => () => { if (!event.repeat) run(); };
    if (((this.now.scrubbing(on) && !event.shiftKey) || on.closest('.tuner input')) && /^(Arrow|Page|Home|End)/.test(event.key)) return;
    const { page, now, mode } = this, shelf = mode === 'shelf', { top, bottom } = on.getBoundingClientRect();
    const away = shelf && on.closest('.hall') && (bottom <= this.bar || top >= innerHeight); // ページを流して、見えなくなったボタン
    if ((event.key === 'Enter' || event.key === ' ') && on.closest('a, button') && !away) return;
    const by = (n: number) => () => this.go(now.index + n);
    // 左右は本を、縦はページを動かす。クレートの Shift＋左右は、となりの箱へ
    const beside = (way: number) => (shelf && now === this.crate && event.shiftKey ? once(() => this.slideBox(way)) : by(way * turned));
    const roll = (top: number) => () => page.scrollBy({ top, behavior: reducedMotion || event.repeat ? 'instant' : 'smooth' });
    const screen = (page.clientHeight - this.bar) * 0.9;
    const actions: Record<string, () => void> = {
      ArrowLeft: beside(-1),
      ArrowRight: beside(1),
      f: once(() => this.toggleFav()),
      ...(shelf ? {
        ArrowUp: roll(-70), ArrowDown: roll(70), PageUp: roll(-screen), PageDown: roll(screen), Home: roll(-page.scrollHeight), End: roll(page.scrollHeight),
        ' ': roll(event.shiftKey ? -screen : screen),
        Enter: once(() => this.start(now.index)),
      } : {
        PageUp: by(-20), PageDown: by(20), Home: () => this.go(0), End: () => this.go(now.view.length - 1),
        ' ': once(() => this.turn(!this.playing)),
      }),
    };
    // 数字は、棚では区画、プレーヤーでは機種
    if (shelf) MODES.forEach(({ id }, i) => { actions[i + 1] = () => this.jump(id); });
    else DECK_IDS.forEach((id, i) => { actions[i + 1] = () => void this.chooseDeck(id); });
    const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }
}
