import { classLeft, coverState, onCovers, pauseCovers, retryCovers, useCovers, type CoverState } from '../cover/real.ts';
import { prefs, savePrefs } from '../core/prefs.ts';
import { store } from '../core/store.ts';
import { choices, h, icon } from './dom.ts';
import { attempt, toast } from './sheet.ts';

const count = (n: number) => n.toLocaleString();
const meter = ({ found, missed, total }: CoverState) => `${count(found + missed)} / ${count(total)}`;

const GUIDE = '自分の Kindle.zip を取り込むと本物の表紙を自動取得します';
const FOLDER = '（表紙フォルダの一括ドロップにも対応）';

/** 画面の隅に出る小さな札。デモでは案内、自分の本棚では集めているあいだの進み具合。終わったら 1 度だけ結果を知らせる */
export function coverChip(): HTMLElement {
  const words = h('span', {});
  const number = h('b', {});
  const guiding = () => store.library === 'demo' && prefs.guide;
  const button = h('button', { type: 'button', class: 'tap', onclick: () => {
    if (!guiding()) return pauseCovers(coverState().stage !== 'paused');
    savePrefs({ guide: false });
    show(coverState());
  } });
  const chip = h('div', { class: 'cover-chip', role: 'group', 'aria-label': '表紙の自動取得', hidden: true }, words, number, button);
  let from: CoverState | null = null;
  let drawn = '';
  const show = (state: CoverState) => {
    const { stage, found, missed, failed } = state;
    const kind = guiding() ? 'guide' : stage;
    const text = { guide: GUIDE, run: '表紙を取得中', paused: '表紙の取得を一時停止中', offline: 'オフラインのため、表紙の取得を待っています', wait: '表紙のサイトにつながるのを待っています' }[kind as string];
    chip.hidden = !text;
    document.body.classList.toggle('with-chip', Boolean(text));
    if (stage === 'run') from ??= state;
    if (from && (stage === 'idle' || stage === 'full')) {
      const got = found - from.found;
      const parts = stage === 'full' ? ['表紙を保存できなくなったため、取得を止めました。ブラウザの空き容量を確かめて、「本棚のデータ」から再開してください。'] : [
        got > 0 && `${count(got)} 冊に本物の表紙を付けました。`,
        missed > from.missed && `見つからなかった ${count(missed - from.missed)} 冊は、装丁のまま並べます。`,
        failed > 0 && `通信できなかった ${count(failed)} 冊は、次に開いたときにもう一度探します。`,
      ];
      const message = parts.filter(Boolean).join('');
      if (message) toast(message, stage === 'full');
    }
    if (stage === 'idle' || stage === 'full' || stage === 'off') from = null;
    if (!text) return;
    words.replaceChildren(text, ...(kind === 'guide' ? [h('span', {}, FOLDER)] : []));
    number.textContent = kind === 'guide' ? '' : meter(state);
    if (drawn === kind) return;
    drawn = kind;
    const label = kind === 'guide' ? '案内を閉じる' : kind === 'paused' ? '表紙の取得を再開' : '表紙の取得を一時停止';
    button.replaceChildren(icon(kind === 'guide' ? 'close' : kind === 'paused' ? 'play' : 'pause'));
    button.title = label;
    button.setAttribute('aria-label', label);
  };
  onCovers(show);
  return chip;
}

/** 「本棚のデータ」の表紙の節。folder は、表紙フォルダを選ぶボタン */
export function coverSection(folder: HTMLElement): { el: HTMLElement; listen: () => void; leave: () => void } {
  const status = h('p', { class: 'cover-status', role: 'status' });
  const pause = h('button', { type: 'button', onclick: () => pauseCovers(coverState().stage !== 'paused') });
  const retry = h('button', { type: 'button', onclick: () => void attempt(retryCovers()) }, '未取得の表紙を再取得');
  const auto = choices('表紙の自動取得', [{ id: 'on', name: '自動で取得する' }, { id: 'off', name: '取得しない' }] as const, prefs.covers ? 'on' : 'off', (value) => useCovers(value === 'on'));
  const show = (state: CoverState) => {
    const { stage, total, found, missed, failed } = state;
    auto.select(prefs.covers ? 'on' : 'off');
    const vague = classLeft();
    const text = store.library !== 'mine' ? `${GUIDE}${FOLDER}。` : (vague && stage === 'idle' ? `ジャンルを決めきれない ${count(vague)} 冊を、図書館の分類で調べています。` : '') + {
      run: `表紙を取得中です（${meter(state)}）。`,
      paused: `一時停止しています（${meter(state)}）。`,
      offline: `オフラインです（${meter(state)}）。つながると、続きから取得します。`,
      wait: `表紙のサイトにつながりません（${meter(state)}）。時間をおいて、自動で続けます。`,
      full: '表紙をこのブラウザに保存できなくなったため、取得を止めました。空き容量を増やして、もう一度押してください。',
      other: `別のタブで取得中です（${meter(state)}）。`,
      off: found ? `${count(found)} 冊に本物の表紙が付いています。` : '',
      idle: total ? `${count(found)} 冊に本物の表紙が付いています。${missed ? `見つからなかった本は ${count(missed)} 冊です。` : ''}${failed ? `通信できなかった本は ${count(failed)} 冊です。` : ''}` : '',
    }[stage];
    if (status.textContent !== text) status.textContent = text;
    status.hidden = !text;
    pause.hidden = stage !== 'run' && stage !== 'paused';
    pause.textContent = stage === 'paused' ? '再開' : '一時停止';
    retry.hidden = store.library !== 'mine' || !prefs.covers || (!missed && !failed && stage !== 'full');
  };
  let off = () => {};
  const listen = () => {
    show(coverState());
    off = onCovers(show);
  };
  return {
    el: h('section', {},
      h('h3', {}, '表紙'),
      auto, status,
      h('div', { class: 'row' }, pause, retry, folder),
      h('p', { class: 'hint' }, '画像のファイル名は、本の番号（ASIN か ISBN）にしておきます。すでに自分で選んだ表紙があっても、フォルダの画像に替わります。'),
      h('p', { class: 'hint' }, '自動取得では、本の番号を Amazon の画像サーバーと Open Library へ送ります。番号で見つからない本と、ジャンルを決めきれない本は、書名と著者名を CiNii Books へ、ページ数の分からない本は ISBN を openBD へ送ります。お気に入り・メモ・評価は送りません。')),
    listen,
    leave: () => off(),
  };
}
