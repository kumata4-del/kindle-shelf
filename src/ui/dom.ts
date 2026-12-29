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
  close: 'M6 6l12 12M18 6 6 18',
  star: 'M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9L3.500 9.800l5.900-.8Z',
  cards: 'M8 4h9a2 2 0 0 1 2 2v11M5 7h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z',
  data: 'M4 7c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3ZM4 7v10c0 1.700 3.600 3 8 3s8-1.300 8-3V7M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3',
  study: 'M4 4v16M20 4v16M4 20h16M4 11h16M7 4v7M10 4v7M14 5l2 6M7 14v6M11 14v6M14 14v6',
  book: 'M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500ZM12 6.500V20',
  record: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM12 9.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5Z',
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  edit: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  image: 'M4 5h16v14H4V5ZM4 16l5-5 4 4 3-3 4 4M15.500 8.500h.01',
  flow: 'M8 5.5h8v13H8zM5 7.5v9M2 9.5v5M19 7.5v9M22 9.5v5',
  crate: 'M3.5 11h17v8.5h-17zM5.5 7.5h13M7.5 4h9M10 15h4',
  wall: 'M4 4.5h6.5V11H4zM13.5 4.5H20V11h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  ring: 'M8 13.7C5 13.1 3 11.7 3 10c0-2.5 4-4.5 9-4.5s9 2 9 4.5c0 1.7-2 3.1-5 3.7M8 11h8v8H8z',
  walnut: 'M6 4.5h12a3.5 3.5 0 0 1 3.5 3.5v8a3.5 3.5 0 0 1 -3.5 3.5h-12a3.5 3.5 0 0 1 -3.5 -3.5v-8a3.5 3.5 0 0 1 3.5 -3.5zM4.5 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 -0M18 7.5v5.5l-2 3',
  silver: 'M2.5 8.5h19v11h-19zM4 8.5L6 3.5h12l2 5M6 14a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 -0M18 11v3.5L16.5 17',
  halo: 'M3.5 8a8.5 3.5 0 1 0 17 0a8.5 3.5 0 1 0 -17 -0M12 8h.01M5.5 15.2c1.4.8 3.8 1.3 6.5 1.3s5.1-.5 6.5-1.3M7.5 19.3c1.2.4 2.8.7 4.5.7s3.3-.3 4.5-.7',
  astral: 'M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 -0M3.17 16.69a10 4.5 -28 1 0 17.66 -9.39a10 4.5 -28 1 0 -17.66 9.39M7.31 3.17a10 4.5 62 1 0 9.39 17.66a10 4.5 62 1 0 -9.39 -17.66',
  skeleton: 'M5 13a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 -0M8.5 13a1 1 0 1 0 2 0a1 1 0 1 0 -2 -0M9.5 8.5V6.5M9.5 19.5v-2M14 13h2M3 13h2M12.7 9.8l1.4-1.4M6.3 16.2l-1.4 1.4M12.7 16.2l1.4 1.4M6.3 9.8L4.9 8.4M15.5 6.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 -0M18 2.5V4M18 9v1.5M22 6.5h-1.5M15.5 6.5H14',
  moon: 'M20 14.5A8.3 8.3 0 0 1 9.5 4 8.3 8.3 0 1 0 20 14.5z',
  sun: 'M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 -0M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4',
  sound: 'M4 10v4h3.5L12 18V6L7.5 10zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11',
  mute: 'M4 10v4h3.5L12 18V6L7.5 10zM16 9.5l5 5M21 9.5l-5 5',
  note: 'M9 17.500V5.500l10-2v12M4 17.500a2.500 2 0 1 0 5 0a2.500 2 0 1 0 -5 -0M14 15.500a2.500 2 0 1 0 5 0a2.500 2 0 1 0 -5 -0',
  tools: 'M4 8h8M18 8h2M4 16h2M12 16h8M12.5 8a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 -0M6.5 16a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 -0',
  'disc-prev': 'M19 6v12l-9-6zM6 6v12',
  'disc-next': 'M5 6v12l9-6zM18 6v12',
  play: 'M7.5 5v14l11-7z',
  pause: 'M7 5h3v14H7zM14 5h3v14h-3z',
  eject: 'M12 5l7 9H5zM5 18.5h14',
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
