import { coverCanvas, paint } from '../cover/view.ts';
import { candidates, drawBooks, SHORT_PAGES, type Draw } from '../core/query.ts';
import { store } from '../core/store.ts';
import { GENRES, statusName, type GenreId, type Item, type Status } from '../core/types.ts';
import { actions } from './actions.ts';
import { openDetail } from './detail.ts';
import { choices, h, icon, options } from './dom.ts';
import { attempt, closeAll, openSheet } from './sheet.ts';
import { shelfToggles } from './shelves.ts';

/** 閉じても、次に開いたときは同じ条件から始める */
const draw: Draw = { status: 'unread', short: false, genre: 'all', shelf: '' };
let count: '1' | '3' = '1';
let last: string[] = [];

/** 条件を選んで 1 冊か 3 冊を引く。伏せた札がめくれて表紙が出る */
export function openGacha(): void {
  const table = h('div', { class: 'gacha-table' });
  const pool = h('p', { class: 'gacha-pool', role: 'status' });
  const go = h('button', { type: 'button', class: 'primary', onclick: () => pick() });
  let shown: string[] = [];
  /** 入れる棚を選んでいる本 */
  let choosing = '';

  const genre = h('select', { 'aria-label': 'ジャンル', onchange: () => { draw.genre = genre.value as GenreId | 'all'; refresh(); } });
  const shelf = h('select', { 'aria-label': 'カスタム棚', onchange: () => { draw.shelf = shelf.value; refresh(); } });
  const short = h('button', { type: 'button', class: 'toggle', onclick: () => { draw.short = !draw.short; refresh(); } }, `${SHORT_PAGES} ページ以下`);
  options(genre, [{ id: 'all', name: 'すべてのジャンル' }, ...GENRES, { id: 'none', name: '未分類' }], draw.genre);

  const cardOf = (item: Item, i: number) => {
    const front = h('button', { type: 'button', class: 'card-front', 'aria-label': `「${item.title}」の詳細を開く`, onclick: () => openDetail(item.id) }, coverCanvas(item, count === '1' ? 210 : 168));
    const star = h('button', { type: 'button', class: 'fav', 'aria-pressed': String(item.fav), onclick: () => void attempt(store.set(item.id, { fav: !store.get(item.id)!.fav })) }, icon('star'), h('span', {}, 'お気に入り'));
    const put = h('button', { type: 'button', 'aria-expanded': String(choosing === item.id), onclick: () => { choosing = choosing === item.id ? '' : item.id; redraw(); } }, '棚に入れる');
    return h('article', { class: 'card', 'data-id': item.id, style: `--i:${i}` },
      h('div', { class: 'card-turn' }, h('div', { class: 'card-back', 'aria-hidden': 'true' }), front),
      h('div', { class: 'card-info' },
        h('h3', {}, item.title),
        h('p', {}, [item.author, item.pages ? `${item.pages} ページ` : 'ページ数 未取得', statusName(item.status)].filter(Boolean).join('　')),
        h('div', { class: 'card-actions' },
          star,
          store.shelves.length ? put : h('button', { type: 'button', onclick: () => openDetail(item.id) }, '棚に入れる'),
          h('button', { type: 'button', onclick: () => openDetail(item.id) }, icon('edit'), '詳細とメモ'),
          h('button', { type: 'button', onclick: () => { closeAll(); actions.turntable(item.id); } }, icon('record'), 'ターンテーブル')),
        choosing === item.id && shelfToggles(item.id)));
  };

  /** めくり終えた札を、記録の変化に合わせて描き直す。めくる動きは繰り返さない */
  const redraw = () => {
    const items = shown.flatMap((id) => store.get(id) ?? []);
    table.classList.add('still');
    // 別の札のボタンの数が変わっても、押していたボタンへ戻す
    const card = document.activeElement?.closest<HTMLElement>('.card');
    const at = card && table.contains(card) ? [...card.querySelectorAll('button')].indexOf(document.activeElement as HTMLButtonElement) : -1;
    table.replaceChildren(...items.map(cardOf));
    if (at >= 0) [...table.querySelectorAll<HTMLElement>('.card')].find(({ dataset }) => dataset.id === card!.dataset.id)?.querySelectorAll('button')[at]?.focus({ preventScroll: true });
  };

  const pick = () => {
    const found = drawBooks(candidates(store.items, draw), Number(count), last);
    last = shown = found.map(({ id }) => id);
    choosing = '';
    table.classList.remove('still');
    table.dataset.count = String(found.length);
    table.replaceChildren(...found.map(cardOf));
    go.replaceChildren('もう一度引く');
    table.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  const status = choices<Status | 'all'>('読書ステータス', [{ id: 'all', name: 'すべて' }, { id: 'unread', name: '未読のみ' }, { id: 'reading', name: '読書中' }], draw.status, (value) => { draw.status = value; refresh(); });
  const number = choices('引く冊数', [{ id: '1', name: '1 冊' }, { id: '3', name: '3 冊' }] as const, count, (value) => { count = value; });

  const refresh = () => {
    if (draw.shelf && !store.shelves.some(({ id }) => id === draw.shelf)) draw.shelf = '';
    options(shelf, [{ id: '', name: 'すべての棚' }, ...store.shelves], draw.shelf);
    short.setAttribute('aria-pressed', String(draw.short));
    const size = candidates(store.items, draw).length;
    const unknown = draw.short && candidates(store.items, { ...draw, short: false }).some(({ pages }) => !pages);
    pool.textContent = size
      ? `${size.toLocaleString()} 冊の中から選びます${unknown ? '（ページ数が未取得の本は含みません）' : ''}`
      : unknown ? `${SHORT_PAGES} ページ以下と分かっている本がありません。本の詳細でページ数を入れると選べます。` : '条件に合う本がありません。条件をゆるめてください。';
    go.disabled = !size;
  };
  refresh();
  go.replaceChildren(icon('cards'), '引く');

  let off = () => {};
  const listen = () => {
    off = store.onChange(({ ids, art }) => {
      if (art) {
        // 表紙が届くたびに札を作り直すと、押しているボタンが消える
        for (const card of table.querySelectorAll<HTMLElement>('.card')) if (ids?.includes(card.dataset.id!)) void paint(card.querySelector('canvas')!, store.get(card.dataset.id!)!);
        return;
      }
      refresh();
      if (shown.length) redraw();
    });
  };
  listen();
  openSheet({
    title: '今日の 1 冊を引く',
    kind: 'draw-sheet',
    onleave: () => off(),
    onreturn: () => {
      listen();
      refresh();
      if (shown.length) redraw();
    },
    body: h('div', { class: 'gacha' },
      h('div', { class: 'gacha-terms' }, status, short, genre, shelf, number),
      h('div', { class: 'gacha-go' }, go, pool),
      table),
  });
}
