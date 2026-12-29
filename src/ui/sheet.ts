import { h, icon } from './dom.ts';

/*
 * 画面に重ねる小窓。ダイアログは常に 1 枚だけで、その中身を積み替える。
 * ガチャの結果から詳細を開いて閉じると、結果に戻る。
 */
export interface Sheet {
  title: string;
  body: HTMLElement;
  /** 小窓の幅の種類（CSS のクラス） */
  kind: string;
  /** 閉じたとき、または別の中身で覆われるとき */
  onleave?: () => void;
  /** 覆っていた中身が閉じて、また見えるようになったとき */
  onreturn?: () => void;
}

const stack: Sheet[] = [];
const heading = h('h2', { id: 'sheet-title' });
const inner = h('div', { class: 'sheet-body' });
const closeButton = h('button', { type: 'button', class: 'plain close', 'aria-label': '閉じる', onclick: () => closeSheet() }, icon('close'));
const dialog = h('dialog', { class: 'sheet', 'aria-labelledby': 'sheet-title' }, h('header', {}, heading, closeButton), inner);
let origin: Element | null = null;

dialog.addEventListener('cancel', (event) => {
  if (event.target !== dialog) return; // ファイル選びをやめたときも、ここへ届く
  event.preventDefault();
  closeSheet();
});
// 押し始めも離したのも外側のときだけ閉じる。文字を選んでいて外へはみ出しただけで閉じないように
let pressedOutside = false;
dialog.addEventListener('pointerdown', ({ target }) => { pressedOutside = target === dialog; });
dialog.addEventListener('click', ({ target }) => {
  if (target === dialog && pressedOutside) closeSheet();
});
// ブラウザが自分で閉じたとき（Android の「戻る」を続けて押したときなど）も、後始末をそろえる
dialog.addEventListener('close', () => {
  if (dialog.open) return; // 知らせは遅れて届く。閉じてすぐ次の小窓を開いたときに、その中身を片付けない
  while (stack.length) stack.pop()!.onleave?.();
});

function show(sheet: Sheet): void {
  dialog.className = `sheet ${sheet.kind}`;
  heading.textContent = sheet.title;
  inner.replaceChildren(sheet.body);
}

export function openSheet(sheet: Sheet): void {
  if (!dialog.isConnected) document.body.append(dialog);
  stack.at(-1)?.onleave?.();
  if (!stack.length) origin = document.activeElement;
  stack.push(sheet);
  show(sheet);
  if (!dialog.open) dialog.showModal();
  inner.scrollTop = 0; // 閉じているあいだは効かず、前に見ていた位置が残る
  // 開いた直後に入力欄へ入ると、スマホではキーボードがせり上がる
  closeButton.focus({ preventScroll: true });
}

export function closeSheet(): void {
  // 書きかけの欄は、抜けたときに保存される。中身を積み替えると抜けた合図が届かないので、先に抜けておく
  if (inner.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
  stack.pop()?.onleave?.();
  const below = stack.at(-1);
  if (below) {
    show(below);
    below.onreturn?.();
    return;
  }
  if (dialog.open) dialog.close();
  if (!(origin instanceof HTMLElement)) return;
  // 直した本は、棚の上で作り直されている
  const again = origin.isConnected ? origin : document.querySelector<HTMLElement>(`.study [data-id="${CSS.escape(origin.dataset.id ?? '')}"]`);
  (again ?? document.querySelector<HTMLElement>('.study'))?.focus({ preventScroll: true });
}

export const topSheet = (): Sheet | undefined => stack.at(-1);
export function closeAll(): void {
  while (stack.length) closeSheet();
}

const shelfOfToasts = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' });
/** 短い知らせ。小窓の上にも出るよう、開いていれば小窓の中に置く */
export function toast(text: string, error = false): void {
  (dialog.open ? dialog : document.body).append(shelfOfToasts);
  const note = h('div', { class: error ? 'toast error' : 'toast' }, h('span', {}, text), h('button', { type: 'button', class: 'plain', 'aria-label': '知らせを閉じる', onclick: () => note.remove() }, icon('close')));
  while (shelfOfToasts.childElementCount > 1) shelfOfToasts.firstElementChild!.remove();
  shelfOfToasts.append(note);
  setTimeout(() => {
    note.classList.add('gone');
    setTimeout(() => note.remove(), 200);
  }, error ? 9000 : text.length > 20 ? 5200 : 3200);
}
dialog.addEventListener('close', () => {
  if (!dialog.open && shelfOfToasts.childElementCount) document.body.append(shelfOfToasts);
});

/** 失敗したら知らせる。画面の操作から呼ぶ、待たない処理に使う */
export function attempt(work: Promise<unknown>): Promise<boolean> {
  return work.then(() => true, (error: unknown) => {
    toast(error instanceof Error && error.name === 'LoadError' ? error.message : 'うまくいきませんでした。もう一度お試しください。', true);
    return false;
  });
}
