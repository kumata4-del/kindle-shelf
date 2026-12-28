import '@fontsource/shippori-mincho/600.css';
import '@fontsource/zen-kaku-gothic-new/500.css';
import '@fontsource/zen-kaku-gothic-new/700.css';
import './style.css';
import { BRAND } from './brand.ts';
import { prefs, query, savePrefs, THEMES, ZOOM, type ThemeId } from './core/prefs.ts';
import { NO_FILTER, select, SORTS, type SortId } from './core/query.ts';
import { store, type Change } from './core/store.ts';
import { GENRES, STATUSES, type GenreId, type Item, type Status } from './core/types.ts';
import type { RecordView } from './record/view.ts';
import { StudyView } from './study/view.ts';
import { applyWood } from './study/wood.ts';
import { actions } from './ui/actions.ts';
import { acceptDrops, openData } from './ui/data.ts';
import { openDetail } from './ui/detail.ts';
import { choices, h, icon, options } from './ui/dom.ts';
import { openGacha } from './ui/gacha.ts';
import { closeAll, toast } from './ui/sheet.ts';
import { openShelves } from './ui/shelves.ts';

document.title = BRAND.name;

// --- 本棚と 3D のどちらにも効く、絞り込みと並べ替え
const search = h('input', { type: 'search', 'aria-label': '書名・著者・メモ・ジャンル・カスタム棚を検索', enterkeyhint: 'search', oninput: () => { query.text = search.value; refresh(true); } });
// 狭い画面で、案内の途中が切れないようにする。検索の欄の clientWidth は、内側の余白を含まない
new ResizeObserver(() => { search.placeholder = search.clientWidth < 225 ? '検索' : '書名・著者・メモ・棚を検索'; }).observe(search);
const genre = h('select', { 'aria-label': 'ジャンル', onchange: () => { query.genre = genre.value as GenreId | 'all'; refresh(true); } });
const shelf = h('select', { class: 'on-shelf', 'aria-label': 'カスタム棚', onchange: () => { query.shelf = shelf.value; refresh(true); } });
const status = h('select', { 'aria-label': '読書ステータス', onchange: () => { query.status = status.value as Status | 'all'; refresh(true); } });
const fav = h('button', { type: 'button', class: 'toggle fav-only', 'aria-label': 'お気に入りだけ', title: 'お気に入りだけ', onclick: () => { query.fav = !query.fav; refresh(true); } }, icon('star'));
const sort = h('select', { 'aria-label': '並べ替え', onchange: () => { query.sort = sort.value as SortId; query.desc = false; savePrefs({ sort: query.sort, desc: false }); refresh(true); } });
const order = h('button', { type: 'button', class: 'order', onclick: () => { query.desc = !query.desc; savePrefs({ desc: query.desc }); refresh(true); } });
const count = h('output', { class: 'count' });
const clear = h('button', { type: 'button', class: 'plain clear', 'aria-label': '絞り込みを解除', onclick: () => clearFilters() }, '解除');
const ORDER_NAMES: Record<SortId, [string, string]> = {
  added: ['古い順', '新しい順'], title: ['あ → ん', 'ん → あ'], author: ['あ → ん', 'ん → あ'], pages: ['薄い順', '厚い順'],
  rating: ['高い順', '低い順'], fav: ['★が先', '★が後'], status: ['読書中が先', '読了が先'],
};

function clearFilters(): void {
  Object.assign(query, NO_FILTER);
  refresh(true);
}

// --- 書斎本棚だけの設定
const layout = choices('棚の分け方', [{ id: 'genre', name: 'ジャンル別' }, { id: 'flat', name: '続けて並べる' }] as const, prefs.byGenre ? 'genre' : 'flat', (value) => {
  savePrefs({ byGenre: value === 'genre' });
  study.toTop();
  study.relayout();
  syncTools();
});
const swipe = h('button', { type: 'button', class: 'toggle', onclick: () => { savePrefs({ swipe: !study.swipe }); study.relayout(); syncTools(); } }, '横に流す');
const smaller = h('button', { type: 'button', 'aria-label': '本を小さく', onclick: () => zoomTo(prefs.zoom - ZOOM.step) }, icon('minus'));
const larger = h('button', { type: 'button', 'aria-label': '本を大きく', onclick: () => zoomTo(prefs.zoom + ZOOM.step) }, icon('plus'));
const theme = h('select', { 'aria-label': '書斎のテーマ', onchange: () => { savePrefs({ theme: theme.value as ThemeId }); applyTheme(); } });
options(theme, THEMES, prefs.theme);

function zoomTo(zoom: number): void {
  savePrefs({ zoom: Math.round(Math.min(ZOOM.max, Math.max(ZOOM.min, zoom)) * 100) / 100 });
  study.relayout();
  syncTools();
}

// --- 画面の骨組み
const VIEWS = [{ id: 'study', name: '書斎本棚', icon: 'study' }, { id: 'record', name: '3D レコード', icon: 'record' }] as const;
const tabs = VIEWS.map(({ id, name, icon: picture }) => h('button', { type: 'button', 'data-view': id, onclick: () => void show(id) }, icon(picture), h('span', {}, name)));
const own = h('button', { type: 'button', class: 'primary own', onclick: () => void openData() }, '自分の本棚をつくる');
const more = h('button', { type: 'button', class: 'open-tools', 'aria-expanded': 'false', 'aria-controls': 'tools', onclick: () => toggleTools() }, icon('filter'), h('span', {}, '絞り込み'));
const tools = h('div', { class: 'tools', id: 'tools' },
  h('div', { class: 'group' }, genre, shelf, h('button', { type: 'button', class: 'plain', 'aria-label': 'カスタム棚を編集', title: 'カスタム棚を編集', onclick: () => { toggleTools(false); openShelves((id) => { Object.assign(query, NO_FILTER, { shelf: id }); refresh(true); }); } }, icon('edit')), status, fav),
  h('div', { class: 'group' }, sort, order),
  h('div', { class: 'group only-study' }, layout, swipe, h('div', { class: 'zoom', role: 'group', 'aria-label': '本の大きさ' }, smaller, larger)),
  h('div', { class: 'group' }, theme),
  h('div', { class: 'group result' }, count, clear));
const main = h('main');
document.body.append(
  h('header', { class: 'top' },
    h('h1', { class: 'brand' }, h('span', {}, BRAND.name), h('span', { class: 'short' }, BRAND.short)),
    h('nav', { class: 'views', 'aria-label': '表示の切り替え' }, ...tabs),
    h('div', { class: 'search', role: 'search' }, icon('search'), search),
    more,
    h('button', { type: 'button', class: 'draw', onclick: () => openGacha() }, icon('cards'), h('span', {}, '1 冊を引く')),
    own,
    h('button', { type: 'button', class: 'data', 'aria-label': '本棚のデータ', title: '取り込み・バックアップ・消去', onclick: () => void openData() }, icon('data'))),
  tools,
  main,
);

function toggleTools(open = !document.body.classList.contains('tools-open')): void {
  document.body.classList.toggle('tools-open', open);
  more.setAttribute('aria-expanded', String(open));
}
main.addEventListener('pointerdown', () => toggleTools(false));

const study = new StudyView({ open: openDetail, zoom: zoomTo, clear: clearFilters });
let record: RecordView | null = null;
let items: Item[] = [];

/** 3D は大きいので、はじめて開いたときに読み込む */
async function show(view: 'study' | 'record', play = ''): Promise<void> {
  study.leave();
  savePrefs({ view });
  document.body.dataset.view = view;
  for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.view === view));
  toggleTools(false);
  if (view === 'study') {
    record?.pause();
    main.replaceChildren(study.el);
    study.enter();
    syncTools();
    return;
  }
  if (!record) {
    main.replaceChildren(h('p', { class: 'loading', role: 'status' }, '3D の部屋を用意しています…'));
    try {
      const { RecordView } = await import('./record/view.ts');
      record ??= new RecordView({ open: openDetail, clear: clearFilters });
    } catch {
      toast('3D の部屋を読み込めませんでした。通信を確かめて、もう一度押してください。', true);
      return show('study');
    }
    if (prefs.view !== 'record') return; // 読み込むあいだに本棚へ戻っていた
  }
  main.replaceChildren(record.el);
  record.update(items);
  record.resume();
  if (play) record.play(play);
}
actions.turntable = (id) => {
  // 絞り込みで隠れている本でも、必ず載せられるようにする
  if (!items.some((item) => item.id === id)) clearFilters();
  void show('record', id);
};

function applyTheme(): void {
  document.documentElement.dataset.theme = prefs.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', { night: '#17110d', wood: '#f1e6cf', nordic: '#f7f5f0' }[prefs.theme]);
  void applyWood(prefs.theme);
  record?.retheme();
}

function syncTools(): void {
  options(genre, [{ id: 'all', name: 'すべてのジャンル' }, ...GENRES, ...(store.items.some((item) => item.genre === 'none') ? [{ id: 'none', name: '未分類' }] : [])], query.genre);
  options(shelf, [{ id: '', name: 'すべての棚' }, ...store.shelves], query.shelf);
  options(status, [{ id: 'all', name: 'すべての状態' }, ...STATUSES], query.status);
  options(sort, SORTS, query.sort);
  if (search.value !== query.text) search.value = query.text;
  fav.setAttribute('aria-pressed', String(query.fav));
  const direction = ORDER_NAMES[query.sort][query.desc ? 1 : 0];
  order.replaceChildren(icon(query.desc ? 'down' : 'up'), h('span', {}, direction));
  order.setAttribute('aria-label', `並び順: ${direction}。押すと逆にする`);
  order.title = `${direction}。押すと逆にする`;
  const filtered = Boolean(query.text || query.shelf || query.fav || query.genre !== 'all' || query.status !== 'all');
  count.textContent = filtered ? `${items.length.toLocaleString()} / ${store.items.length.toLocaleString()} 冊` : `${items.length.toLocaleString()} 冊`;
  clear.hidden = !filtered;
  more.classList.toggle('active', filtered);
  swipe.hidden = !prefs.byGenre;
  swipe.setAttribute('aria-pressed', String(study.swipe));
  smaller.disabled = prefs.zoom <= ZOOM.min;
  larger.disabled = prefs.zoom >= ZOOM.max;
  own.hidden = store.library !== 'demo';
}

/** 棚の見た目に関わる値だけを並べたもの。メモを打つたびに本棚を作り直さないために見比べる */
const lookOf = (list: Item[]) => list.map((item) => `${item.id}\t${item.title}\t${item.author}\t${item.genre}\t${item.pages}\t${item.fav}\t${item.design}\t${item.image}`).join('\n');
let look = '';

/** 条件か本が変わったときに、両方の画面へ同じ並びを渡す。moved なら棚の先頭へ戻す */
function refresh(moved = false): void {
  if (query.shelf && !store.shelves.some(({ id }) => id === query.shelf)) query.shelf = '';
  items = select(store.items, query, store.shelves);
  syncTools();
  const next = lookOf(items);
  const same = next === look;
  look = next;
  if (same) {
    if (prefs.view === 'record') record?.refreshPanel(items);
    return;
  }
  if (moved) study.toTop();
  study.update(items);
  if (prefs.view === 'record') record?.update(items);
}

applyTheme();
let library = store.library;
store.onChange((change: Change) => {
  if (store.library !== library) {
    // 本棚ごと入れ替わった。前の本棚の絞り込みと、開いている詳細を残さない
    library = store.library;
    Object.assign(query, NO_FILTER);
    closeAll();
    refresh(true);
  } else refresh(!change.ids);
});
void store.start().then(() => {
  library = store.library;
  refresh();
  void show(prefs.view);
  if (store.volatile) toast('このブラウザでは記録を保存できません。画面を閉じると、変更は消えます。', true);
});
// スマホの向きを変えると、横に流すかどうかが自動で変わる
addEventListener('resize', () => swipe.setAttribute('aria-pressed', String(study.swipe)));
acceptDrops();
