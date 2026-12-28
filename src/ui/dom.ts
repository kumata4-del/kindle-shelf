type Child = Node | string | number | null | undefined | false;
type Props = Record<string, unknown>;

/** 要素を作る。文字は必ず文字として入れるので、書名に HTML が混ざっていても動かない */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value as EventListener);
    else if (name === 'style') node.style.cssText = value as string;
    else if (name === 'value') (node as HTMLInputElement).value = String(value);
    else node.setAttribute(name, value === true ? '' : String(value));
  }
  add(node, ...children);
  return node;
}
export function add(node: Element, ...children: Child[]): void {
  node.append(...children.filter((child): child is Node | string | number => child !== null && child !== undefined && child !== false).map((child) => (child instanceof Node ? child : String(child))));
}

const PATHS = {
  search: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 20 20',
  filter: 'M4 6h16M7 12h10M10 18h4',
  close: 'M6 6l12 12M18 6 6 18',
  star: 'M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9L3.500 9.800l5.900-.8Z',
  cards: 'M8 4h9a2 2 0 0 1 2 2v11M5 7h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z',
  data: 'M4 7c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3ZM4 7v10c0 1.700 3.600 3 8 3s8-1.300 8-3V7M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3',
  study: 'M4 4v16M20 4v16M4 20h16M4 11h16M7 4v7M10 4v7M14 5l2 6M7 14v6M11 14v6M14 14v6',
  record: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM12 9.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5Z',
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  edit: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  play: 'M8 5l11 7-11 7V5Z',
  pause: 'M8 5v14M16 5v14',
  image: 'M4 5h16v14H4V5ZM4 16l5-5 4 4 3-3 4 4M15.500 8.500h.01',
} as const;
export type IconName = keyof typeof PATHS;

export function icon(name: IconName): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `icon icon-${name}`);
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', PATHS[name]);
  svg.append(path);
  return svg;
}

/** 1 つだけ選ぶボタンの並び */
export function choices<T extends string>(label: string, list: readonly { id: T; name: string }[], now: T, pick: (id: T) => void): HTMLDivElement & { select: (id: T) => void } {
  const buttons = list.map(({ id, name }) => h('button', { type: 'button', 'data-value': id, onclick: () => { select(id); pick(id); } }, name));
  const box = h('div', { class: 'choices', role: 'group', 'aria-label': label }, ...buttons);
  const select = (id: T) => {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.value === id));
  };
  select(now);
  return Object.assign(box, { select });
}

export function options(select: HTMLSelectElement, list: readonly { id: string; name: string }[], now: string): void {
  select.replaceChildren(...list.map(({ id, name }) => h('option', { value: id }, name)));
  select.value = now;
}

/** ★1〜5。もう一度同じ★を押すと消える */
export function stars(now: number, pick: (rating: number) => void): HTMLDivElement & { show: (rating: number) => void } {
  let rating = now;
  const buttons = [1, 2, 3, 4, 5].map((n) => h('button', {
    type: 'button',
    'aria-label': `★${n}`,
    onclick: () => {
      show(rating === n ? 0 : n);
      pick(rating);
    },
  }, icon('star')));
  const box = h('div', { class: 'stars', role: 'group', 'aria-label': '評価' }, ...buttons);
  const show = (next: number) => {
    rating = next;
    buttons.forEach((button, i) => {
      button.classList.toggle('on', i < rating);
      button.setAttribute('aria-pressed', String(i + 1 === rating));
    });
  };
  show(now);
  return Object.assign(box, { show });
}
