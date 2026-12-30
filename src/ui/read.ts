import { store } from '../core/store.ts';
import { kindleUrl } from '../core/text.ts';
import type { Item } from '../core/types.ts';
import { h, icon } from './dom.ts';
import { toast } from './sheet.ts';

/** 「Kindle で読む」。書斎から開いた詳細と、ライナーノーツに置く。押すまでは、どこにも通信しない。look は、足す見た目のクラス */
export function readButton({ asin }: Item, look = ''): HTMLElement {
  const url = kindleUrl(asin);
  if (url) return h('a', { class: `button ${look}`, href: url, target: '_blank', rel: 'noopener noreferrer' }, icon('book'), 'Kindle で読む');
  return h('button', {
    type: 'button', class: look,
    onclick: () => toast(store.library === 'demo' ? 'デモ本のため Kindle は開きません（ご自身の Kindle.zip を取り込むと開けます）。' : 'この本には Kindle の番号（ASIN）が無いため、開けません。'),
  }, icon('book'), 'Kindle で読む');
}
