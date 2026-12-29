import { DESIGNS } from '../cover/draw.ts';
import { paletteOf } from '../cover/palette.ts';
import { shrinkImage } from '../cover/image.ts';
import { wish } from '../cover/real.ts';
import { coverCanvas, paint } from '../cover/view.ts';
import { lookup, type Candidate } from '../core/lookup.ts';
import { prefs } from '../core/prefs.ts';
import { store } from '../core/store.ts';
import { isDay, kindleUrl, searchTitle, timeText, today } from '../core/text.ts';
import { GENRES, STATUSES, WEB_COVER, type GenreId, type Item, type Note } from '../core/types.ts';
import { takeOut } from '../study/takeout.ts';
import { actions } from './actions.ts';
import { choices, h, icon, options, stars } from './dom.ts';
import { newShelfForm, refreshToggles, shelfToggles } from './shelves.ts';
import { attempt, closeAll, closeSheet, openSheet, toast } from './sheet.ts';

const revision = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const splitNames = (text: string) => text.split(/\s*[、,，;；]\s*/).map((name) => name.trim()).filter(Boolean);
const dateText = (time: number) => new Date(time).toLocaleDateString('ja-JP', { timeZone: 'UTC' });

/** 「Kindle で読む」。押すまでは、どこにも通信しない */
function readButton({ asin }: Item): HTMLElement {
  const url = kindleUrl(asin);
  if (url) return h('a', { class: 'button', href: url, target: '_blank', rel: 'noopener noreferrer' }, icon('book'), 'Kindle で読む');
  const why = store.library === 'demo' ? 'デモ本のため Kindle は開きません（ご自身の Kindle.zip を取り込むと開けます）。' : 'この本には Kindle の番号（ASIN）が無いため、開けません。';
  return h('button', { type: 'button', onclick: () => toast(why) }, icon('book'), 'Kindle で読む');
}

/** 1 冊の詳細。どの欄も、変えたその場で保存される。from は、書斎の棚から取り出した本。棚から表紙が飛んできて、読むほうへ進める */
export function openDetail(id: string, from?: HTMLElement): void {
  const first = store.get(id);
  if (!first) return;
  let item: Item = first;
  const save = (patch: Note, cover?: Blob | null) => attempt(store.set(id, patch, cover));
  const field = (label: string, control: HTMLElement, ...more: (Node | string)[]) => h('div', { class: 'field' }, h('label', { for: control.id }, label), control, ...more);

  // --- 表紙と見出し
  const cover = coverCanvas(item, 232);
  const heart = h('button', { type: 'button', class: 'fav', onclick: () => void save({ fav: !item.fav }) }, icon('star'), h('span', {}, 'お気に入り'));
  const heading = h('p', { class: 'book-title' });
  const author = h('p', { class: 'book-author' });
  const next = from ? readButton(item) : h('button', { type: 'button', onclick: () => { closeAll(); actions.turntable(id); } }, icon('record'), 'ターンテーブルで眺める');

  // --- 読書の記録
  const status = choices('読書ステータス', STATUSES, item.status, (value) => void save({ status: value }));
  const rating = stars(item.rating, (value) => void save({ rating: value }));
  const doneOn = h('input', {
    type: 'date', id: 'detail-done', max: '9999-12-31',
    onchange: () => {
      if (!doneOn.value) void save({ doneOn: '' });
      else if (isDay(doneOn.value)) void save({ doneOn: doneOn.value, status: 'done' });
    },
  });
  const now = h('button', { type: 'button', onclick: () => void save({ doneOn: today(), status: 'done' }) }, '今日');
  let timer = 0;
  const flush = () => {
    clearTimeout(timer);
    if (timer && memo.value !== item.memo) void save({ memo: memo.value });
    timer = 0;
  };
  const memo = h('textarea', {
    id: 'detail-memo', rows: 3, maxlength: 2000, placeholder: '心に残った一行、読むきっかけ、貸した相手など',
    oninput: () => {
      clearTimeout(timer);
      timer = window.setTimeout(flush, 350);
    },
    onchange: flush,
  });
  const toggles = shelfToggles(id);

  // --- 書誌の手直し
  const pages = h('input', {
    type: 'number', id: 'detail-pages', min: 1, max: 9999, step: 1, inputmode: 'numeric', placeholder: '未取得',
    onchange: () => {
      const value = Number(pages.value);
      // 「32-0」のような読めない入力でも、value は空になる
      if (pages.value === '' && !pages.validity.badInput) void save({ pages: 0 });
      else if (Number.isInteger(value) && value >= 1 && value <= 9999) void save({ pages: value });
      else {
        toast('ページ数は 1 から 9999 までの数字で入れてください。', true);
        pages.value = item.pages ? String(item.pages) : '';
      }
    },
  });
  const pagesNote = h('span', { class: 'hint' });
  const readTime = h('p', { class: 'read-time' });
  const title = h('input', {
    type: 'text', id: 'detail-title', maxlength: 500,
    // 空にしたら、取り込んだときの書名に戻す
    onchange: () => void attempt(store.update(id, ({ title: _, ...note }) => (title.value.trim() ? { ...note, title: title.value.trim() } : note))),
  });
  const names = h('input', { type: 'text', id: 'detail-author', maxlength: 500, onchange: () => void save({ authors: splitNames(names.value) }) });
  const genre = h('select', { id: 'detail-genre', onchange: () => void save({ genre: genre.value as GenreId }) });
  options(genre, [...GENRES, { id: 'none', name: '未分類' }], item.genre);
  const designs = h('div', { class: 'designs', role: 'group', 'aria-label': '装丁デザイン' });
  const picker = h('input', {
    type: 'file', accept: 'image/*', hidden: true,
    onchange: async () => {
      const file = picker.files?.[0];
      picker.value = '';
      if (!file) return;
      const blob = await shrinkImage(file);
      if (!blob) toast('この画像は読めませんでした。JPEG か PNG の画像を選んでください。', true);
      else await save({ image: revision() }, blob);
    },
  });
  const drop = ({ image: _, ...note }: Note): Note => note;
  // 自動の表紙は、いま割り当てられている装丁を本人が選んだことにして外す。そうしないと、すぐまた付く
  const unimage = h('button', { type: 'button', onclick: () => void attempt(item.image === WEB_COVER ? store.set(id, { design: item.design }) : store.update(id, drop, null)) }, '画像を外す');
  const real = h('button', {
    type: 'button',
    onclick: () => void attempt(store.update(id, ({ image: _a, design: _b, ...note }) => note, null).then(() => {
      if (store.needsCover(id)) toast('本物の表紙が見つかると、ここに出ます。');
      wish([id]);
    })),
  }, '本物の表紙に戻す');
  // ボタンは作り直さず、絵だけを描き直す。書名の欄から直接ここを押しても、クリックが届くように
  const samples = DESIGNS.map((_, i) => coverCanvas({ ...item, design: i, image: '' }, 52));
  designs.append(...DESIGNS.map(({ name }, i) => h('button', {
    type: 'button', 'aria-label': `装丁「${name}」`, title: name,
    onclick: () => void attempt(store.update(id, (note) => ({ ...drop(note), design: i }), item.image ? null : undefined)),
  }, samples[i]!)));
  const drawDesigns = () => samples.forEach((canvas, i) => {
    canvas.parentElement!.setAttribute('aria-pressed', String(!item.image && item.design === i));
    void paint(canvas, { ...item, design: i, image: '' });
  });

  // --- 書誌の再検索。ここを押したときだけ外部と通信する
  const query = h('input', { type: 'text', id: 'detail-query', maxlength: 200, enterkeyhint: 'search' });
  const found = h('div', { class: 'found', role: 'status', 'aria-live': 'polite' });
  const ask = h('button', { type: 'submit' }, icon('search'), '書誌を再検索');
  let search: AbortController | null = null;
  const candidate = (one: Candidate) => h('li', {},
    h('div', {}, h('strong', {}, one.title), h('span', {}, [one.authors.join('、'), one.publisher, one.year && `${one.year} 年`].filter(Boolean).join('　')), h('span', { class: 'hint' }, `${one.source} の書誌${one.pages ? '' : '。ページ数は載っていません'}`)),
    one.pages > 0 && h('button', { type: 'button', onclick: () => void save({ pages: one.pages }).then((ok) => ok && toast(`ページ数を ${one.pages} にしました。`)) }, `${one.pages} ページを使う`),
    h('button', { type: 'button', onclick: () => void save({ title: one.title, ...(one.authors.length && { authors: one.authors }) }).then((ok) => ok && toast('書名と著者を取り込みました。')) }, '書名と著者を使う'));
  const seek = h('form', {
    class: 'seek',
    onsubmit: async (event: Event) => {
      event.preventDefault();
      const text = query.value.trim();
      if (!text) return query.focus();
      search?.abort();
      const turn = search = new AbortController();
      ask.disabled = true;
      found.replaceChildren('調べています…');
      const result = await lookup(id, text, item.authors[0] ?? '', turn.signal);
      if (turn.signal.aborted) return;
      ask.disabled = false;
      if (result.state !== 'found') {
        found.replaceChildren({
          offline: 'オフラインのため調べられませんでした。ネットワークにつないでから、もう一度押してください。',
          failed: '書誌のサイトにつながりませんでした。時間をおいて、もう一度押してください。',
          none: '見つかりませんでした。書名を短くするか、ISBN を入れて試してください。',
        }[result.state]);
        return;
      }
      if (result.ndc && text === words(item)) void attempt(store.fillBooks(new Map([[id, { ndc: result.ndc }]]))); // 別の本を調べた結果で、この本の棚を決めない
      found.replaceChildren(
        ...(result.covers.length ? [h('div', { class: 'found-covers' }, ...result.covers.map((blob) => {
          const image = h('img', { alt: '見つかった表紙', height: 132 });
          const url = URL.createObjectURL(blob);
          image.onload = image.onerror = () => URL.revokeObjectURL(url);
          image.src = url;
          return h('button', {
            type: 'button',
            onclick: async () => {
              const small = await shrinkImage(blob);
              if (small && await save({ image: revision() }, small)) toast('表紙を取り込みました。');
            },
          }, image, 'この表紙を使う');
        }))] : []),
        h('ul', {}, ...result.candidates.map(candidate)),
      );
    },
  }, h('label', { for: query.id }, '書名か ISBN'), h('div', { class: 'row' }, query, ask), h('p', { class: 'hint' }, '押したときだけ、この欄の文字・著者名・本の番号を openBD、CiNii Books、Amazon の画像サーバーへ送ります。'), found);
  const words = ({ title }: Item) => (/^97[89]\d{10}$/.test(id) ? id : searchTitle(title));
  query.value = words(item);

  const undo = h('button', {
    type: 'button',
    onclick: () => void attempt(store.update(id, ({ title: _a, authors: _b, genre: _c, pages: _d, design: _e, image: _f, ...note }) => note, item.image ? null : undefined).then(() => toast('書誌と表紙を、取り込んだときの内容に戻しました。'))),
  }, '取り込んだときの内容に戻す');

  /** 保存された値で画面をそろえる。いま入力している欄には触らない */
  let painted = '';
  const fill = (input: HTMLInputElement | HTMLTextAreaElement, value: string) => {
    if (document.activeElement !== input && input.value !== value) input.value = value;
  };
  const refresh = () => {
    heading.textContent = item.title;
    author.textContent = item.author || '著者の記録なし';
    heart.setAttribute('aria-pressed', String(item.fav));
    status.select(item.status);
    rating.show(item.rating);
    fill(doneOn, item.doneOn);
    // 書きかけでなければ、欄に入ったままでも別のタブの変更を映す。次の 1 文字で古いメモに戻さないように
    if (!timer && memo.value !== item.memo) memo.value = item.memo;
    fill(pages, item.pages ? String(item.pages) : '');
    pagesNote.textContent = item.pages ? 'ページ' : 'ページ（未取得のあいだは、標準の厚さで並びます）';
    fill(title, item.title);
    fill(names, item.author);
    genre.value = item.genre;
    unimage.hidden = !item.image;
    // まだ集めていなくても、これから探せる本なら出す。ただし、本人の画像を、あるか分からない表紙と引き換えに消させない
    real.hidden = item.image === WEB_COVER || !(store.hasArt(id) || (!item.image && store.library === 'mine' && prefs.covers && !store.hasMiss(id) && !store.needsCover(id)));
    readTime.hidden = !item.minutes;
    readTime.replaceChildren('累計読書時間 ', h('b', {}, timeText(item.minutes)));
    refreshToggles(toggles);
    const look = [item.title, item.author, item.genre, item.design, item.image].join('\n');
    if (look === painted) return;
    painted = look;
    void paint(cover, item);
    drawDesigns();
  };
  refresh();

  let off = () => {};
  const listen = () => {
    off = store.onChange(({ ids }) => {
      if (ids && !ids.includes(id)) return;
      const next = store.get(id);
      if (!next) return closeSheet(); // 別のタブで消されたか、本棚が切り替わった
      // 書名を直したら、調べる言葉も付いてくる。自分で書き換えた言葉には触らない
      if (query.value === words(item)) query.value = words(next);
      item = next;
      refresh();
    });
  };
  listen();

  let shelve = () => {};
  const { base } = paletteOf(item);
  openSheet({
    title: '本の詳細',
    kind: 'detail',
    onleave: () => {
      flush();
      search?.abort();
      off();
      shelve();
    },
    onreturn: listen,
    body: h('div', { class: 'detail-grid' },
      h('div', { class: 'detail-cover', style: `--cloth:${base}` }, cover, heart, next),
      h('div', { class: 'detail-main' },
        heading, author,
        h('div', { class: 'record' }, status, rating),
        h('div', { class: 'pair' },
          field('読了日', doneOn, now),
          field('ページ数', pages, pagesNote)),
        readTime,
        h('div', { class: 'field wide' }, h('label', { for: memo.id }, '一言メモ'), memo),
        h('div', { class: 'field wide' }, h('span', { class: 'label' }, 'カスタム棚'), toggles, newShelfForm('作って入れる', (shelf) => void attempt(store.putOnShelf(id, shelf, true)))),
        h('details', { class: 'fix' }, h('summary', {}, '書誌と表紙を直す'),
          h('div', { class: 'field wide' }, h('label', { for: title.id }, '書名'), title),
          h('div', { class: 'field wide' }, h('label', { for: names.id }, '著者（複数なら「、」で区切る）'), names),
          h('div', { class: 'field wide' }, h('label', { for: genre.id }, 'ジャンル'), genre),
          h('div', { class: 'field wide' }, h('span', { class: 'label' }, '表紙'), designs, h('div', { class: 'row' }, h('button', { type: 'button', onclick: () => picker.click() }, icon('image'), '画像を選ぶ'), unimage, real, picker)),
          store.library === 'mine' && seek, undo), // デモの本は実在しない。デモを見ているあいだは、どこにも聞かない
        item.added > 0 && h('p', { class: 'hint' }, `${dateText(item.added)} に入手`))),
  });
  if (from) shelve = takeOut(from, cover, item);
}
