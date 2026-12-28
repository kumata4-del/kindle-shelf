import { store } from '../core/store.ts';
import type { Item } from '../core/types.ts';
import { h, icon } from './dom.ts';
import { attempt, closeAll, openSheet, toast } from './sheet.ts';

const NAME_MAX = 30;

/** 棚の名前を入れる欄。決定すると made に棚の id を渡す */
export function newShelfForm(label: string, made: (id: string) => void): HTMLFormElement {
  const input = h('input', { type: 'text', maxlength: NAME_MAX, placeholder: '新しい棚の名前', 'aria-label': '新しい棚の名前', enterkeyhint: 'done' });
  return h('form', {
    class: 'new-shelf',
    onsubmit: (event: Event) => {
      event.preventDefault();
      const name = input.value.trim();
      if (!name) return input.focus();
      void attempt(store.addShelf(name).then((id) => {
        input.value = '';
        made(id);
      }));
    },
  }, input, h('button', { type: 'submit' }, label));
}

/** この本を入れる棚を選ぶ、押して入れ外しするボタンの並び */
export function shelfToggles(id: string): HTMLDivElement {
  const box = h('div', { class: 'shelf-toggles', role: 'group', 'aria-label': 'カスタム棚' });
  const on = (shelf: string) => Boolean(store.get(id)?.shelves.includes(shelf));
  let drawn = '';
  const draw = () => {
    // 押している途中のボタンを作り直すと、クリックが届かない。棚の顔ぶれが変わったときだけ作る
    const key = JSON.stringify(store.shelves);
    if (key !== drawn) box.replaceChildren(...store.shelves.map((shelf) => h('button', { type: 'button', onclick: () => void attempt(store.putOnShelf(id, shelf.id, !on(shelf.id))) }, shelf.name)));
    drawn = key;
    store.shelves.forEach((shelf, i) => box.children[i]!.setAttribute('aria-pressed', String(on(shelf.id))));
  };
  draw();
  return Object.assign(box, { refresh: draw });
}
export const refreshToggles = (box: HTMLElement): void => (box as HTMLElement & { refresh?: () => void }).refresh?.();

/** 棚の一覧。名前を押すとその棚に絞り込み、改名と削除もここでする */
export function openShelves(show: (shelf: string) => void): void {
  const list = h('ul', { class: 'shelf-list' });
  let asking = '';
  let drawn = '';
  const nameOf = (id: string) => store.shelves.find((shelf) => shelf.id === id)?.name ?? '';
  const name = () => {
    for (const input of list.querySelectorAll('input')) {
      const text = nameOf(input.dataset.shelf!);
      if (input !== document.activeElement) input.value = text;
      input.setAttribute('aria-label', `「${text}」の名前`);
      input.parentElement!.querySelector('.plain')!.setAttribute('aria-label', `「${text}」を削除`);
    }
  };
  const draw = () => {
    const count = new Map<string, number>();
    for (const item of store.items as Item[]) for (const id of item.shelves) count.set(id, (count.get(id) ?? 0) + 1);
    // 名前を変えてすぐ隣のボタンを押しても届くよう、名前だけの変更では欄を作り直さない
    const key = JSON.stringify([asking, store.shelves.map(({ id }) => [id, count.get(id)])]);
    if (key === drawn) {
      return name();
    }
    drawn = key;
    list.replaceChildren(...store.shelves.map((shelf, i) => {
      const focus = (part: string) => list.children[i]?.querySelector<HTMLElement>(part)?.focus();
      if (asking === shelf.id) {
        return h('li', { class: 'asking' },
          h('span', {}, `「${shelf.name}」を削除しますか？ 本は残ります。`),
          h('button', { type: 'button', onclick: () => { asking = ''; draw(); focus('.plain'); } }, 'やめる'),
          h('button', { type: 'button', class: 'danger', onclick: () => void attempt(store.removeShelf(shelf.id).then(() => toast(`「${shelf.name}」を削除しました。`))) }, '棚を削除'));
      }
      const input = h('input', {
        type: 'text', 'data-shelf': shelf.id, maxlength: NAME_MAX, enterkeyhint: 'done',
        onchange: () => {
          const name = input.value.trim();
          if (store.shelves.some((other) => other.id !== shelf.id && other.name === name)) {
            toast(`「${name}」という棚は、もうあります。`, true);
            input.value = nameOf(shelf.id);
          } else if (name && name !== nameOf(shelf.id)) void attempt(store.renameShelf(shelf.id, name));
          else input.value = nameOf(shelf.id);
        },
        onkeydown: (event: Event) => { if ((event as KeyboardEvent).key === 'Enter' && !(event as KeyboardEvent).isComposing) input.blur(); },
      });
      return h('li', {},
        input,
        h('button', { type: 'button', onclick: () => { closeAll(); show(shelf.id); } }, `${count.get(shelf.id) ?? 0} 冊を見る`),
        h('button', { type: 'button', class: 'plain', onclick: () => { asking = shelf.id; draw(); focus('button'); } }, icon('trash')));
    }));
    name();
    if (!store.shelves.length) list.append(h('li', { class: 'none' }, '「今月読む本」「人生ベスト」のような棚を作ると、好きな本だけを集めて並べられます。'));
  };
  draw();
  const off = store.onChange(draw);
  openSheet({ title: 'カスタム棚', kind: 'narrow', body: h('div', { class: 'shelves-sheet' }, list, newShelfForm('棚を作る', () => {})), onleave: off });
}
