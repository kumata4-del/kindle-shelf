import { prefs } from '../core/prefs.ts';
import type { Item } from '../core/types.ts';
import { coverCanvas } from '../cover/view.ts';
import { h } from '../ui/dom.ts';
import { thickness } from './layout.ts';
import type { Box } from './tag.ts';

/*
 * 棚の本を手前へ引き抜き、くるりと回して表紙を見せながら、詳細の表紙の位置まで運ぶ。
 * 詳細の小窓は先に開いておき、本が着くあいだに浮かび上がらせる。飛んでいる本は小窓の中の popover に置く。
 * 小窓の上に出て、着くまでの間の押し間違い（2 回続けて押すなど）も受け止めるため。
 */

export const FLIGHT = 400; // ミリ秒
const STEPS = 24;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

export interface Pose {
  /** 本のまん中 */
  x: number;
  y: number;
  /** 着地の大きさを 1 とした大きさ */
  scale: number;
  /** 縦の軸まわりの向き（度）。90 で背、0 で表紙、負なら小口が見える */
  turn: number;
  /** 手前へ倒した角度。上の小口が見える */
  tilt: number;
  /** 画面より手前へ出た高さ（px） */
  lift: number;
}
/**
 * t（0〜1）のときの本の姿。はじめは棚の本に、おわりは詳細の表紙に、ぴったり重なる。
 * thick は着地の大きさでの厚み、faced は表紙を正面に向けて置いてあった本、screen は飛ぶあいだはみ出さない枠
 */
export function poseAt(t: number, from: Box, to: Box, thick: number, faced: boolean, screen: { width: number; height: number }): Pose {
  const pull = 1 - (1 - clamp(t / 0.26)) ** 3;
  const go = smooth((t - 0.16) / 0.84);
  const round = smooth((t - 0.18) / 0.5);
  const settle = Math.sin(Math.PI * smooth((t - 0.5) / 0.5)); // 回りすぎて小口が見え、戻って止まる
  const scale = lerp(from.height / to.height, 1, go);
  const turn = (faced ? 0 : 90 * (1 - round)) - 17 * settle;
  const lift = to.height * 0.3 * pull * (1 - go ** 2);
  const pose = { x: lerp(from.left + from.width / 2, to.left + to.width / 2, go), y: lerp(from.top + from.height / 2, to.top + to.height / 2, go), scale, turn, tilt: -7 * pull * (1 - go), lift };
  // 棚の端の本でも、回るあいだに画面の外へ出さない。抜き始めは、棚の位置のまま
  const near = scale * (1 + lift / (depth(to) - lift));
  const angle = Math.abs(turn) * Math.PI / 180;
  const half = { x: near * (to.width * Math.cos(angle) + thick * Math.sin(angle)) / 2 + 4, y: near * to.height / 2 + 4 };
  const keep = (at: number, size: number, room: number) => lerp(at, Math.max(size, Math.min(at, room - size)), smooth(t / 0.2) * (1 - smooth((t - 0.85) / 0.15)));
  return { ...pose, x: keep(pose.x, half.x, screen.width), y: keep(pose.y, half.y, screen.height) };
}
/** 目から画面までの距離 */
const depth = (to: Box) => to.height * 3.4;

/** 箱（着地の大きさ）の transform。いちばん手前の角が、いつも画面から lift の高さにあるように置く */
export function transformOf({ x, y, scale, turn, tilt, lift }: Pose, to: Box, thick: number): string {
  const angle = Math.abs(turn) * Math.PI / 180;
  const front = scale * (to.width * Math.sin(angle) + thick * Math.cos(angle)) / 2;
  const n = (v: number) => +v.toFixed(3);
  return `translate(${n(x - to.width / 2)}px, ${n(y - to.height / 2)}px) perspective(${n(depth(to))}px) translateZ(${n(lift - front)}px) rotateX(${n(tilt)}deg) rotateY(${n(turn)}deg) scale3d(${n(scale)}, ${n(scale)}, ${n(scale)})`;
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !('showPopover' in HTMLElement.prototype);

/**
 * 棚の本 book を、開いた小窓の表紙 cover まで運ぶ。返す関数を小窓が閉じるときに呼ぶと、途中でも片付けて、本を棚へ戻す。
 * 動きを減らす設定では何もせず、小窓はそのまま見えている
 */
export function takeOut(book: HTMLElement, cover: HTMLElement, item: Item): () => void {
  const [from, to] = [book.getBoundingClientRect(), cover.getBoundingClientRect()];
  if (still() || !from.width || !to.width) return () => {};
  const dialog = cover.closest('dialog')!;
  const faced = book.classList.contains('face');
  const grow = to.height / from.height;
  const thick = (faced ? thickness(item.pages) * prefs.zoom : from.width) * grow;

  const spine = h('div', { class: book.className, style: `${book.style.cssText};left:0;transform:scale(${grow})` }, ...[...book.childNodes].map((node) => node.cloneNode(true)));
  const front = h('div', { class: 'took-front' }, coverCanvas(item, to.width));
  const box = h('div', { class: 'took', style: `width:${to.width}px;height:${to.height}px;--thick:${thick}px;--half:${to.width / 2}px;--tall:${to.height / 2}px;--c:${book.style.getPropertyValue('--c') || '#8d8a84'}` },
    front, h('div', { class: 'took-spine' }, !faced && spine), h('div', { class: 'took-pages' }), h('div', { class: 'took-top' }));
  const air = h('div', { class: 'air', popover: 'manual', 'aria-hidden': 'true' }, box);
  dialog.append(air);
  air.showPopover();
  cover.style.visibility = 'hidden'; // 着くまで、同じ表紙を 2 枚見せない
  // 棚に、抜いた隙間を残す。記録を変えて棚が作り直されても残るよう、どの本かを棚にも書いておく
  const shelf = book.closest<HTMLElement>('.study')!;
  shelf.dataset.taken = item.id;
  book.toggleAttribute('data-away', true);

  const screen = { width: innerWidth, height: innerHeight };
  const play = (el: HTMLElement, frames: Keyframe[], more: KeyframeAnimationOptions = {}) => el.animate(frames, { duration: FLIGHT, fill: 'both', ...more });
  const moves = [
    play(box, Array.from({ length: STEPS + 1 }, (_, i) => ({ transform: transformOf(poseAt(i / STEPS, from, to, thick, faced, screen), to, thick) }))),
    play(front, [{ filter: `brightness(${faced ? 1 : 0.5})` }, { filter: 'brightness(1)', offset: 0.7 }, { filter: 'brightness(1)' }]),
    play(dialog, [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }]),
  ];
  try {
    moves.push(play(dialog, [{ opacity: 0 }, { opacity: 0, offset: 0.15 }, { opacity: 1 }], { pseudoElement: '::backdrop' }));
  } catch { /* 幕を動かせないブラウザでは、幕だけがすぐに出る */ }
  // 指とマウスの押し間違いは、上の膜が受け止める。Enter の 2 度押しは、小窓の「閉じる」に当たるので、ここで止める
  const hold = (event: KeyboardEvent) => { if (event.key === 'Enter' || event.key === ' ') event.preventDefault(); };
  /** 着いたか、途中でやめた。何度呼んでもよい */
  const land = () => {
    removeEventListener('resize', land);
    dialog.removeEventListener('keydown', hold);
    for (const move of moves) move.cancel();
    air.remove();
    cover.style.visibility = '';
  };
  dialog.addEventListener('keydown', hold);
  addEventListener('resize', land); // 行き先の表紙が動く。続きは見せずに着ける
  moves[0]!.finished.then(land, () => {}); // やめたときは、land がもう済んでいる
  return () => {
    land();
    delete shelf.dataset.taken;
    for (const gap of [book, ...shelf.querySelectorAll('[data-away]')]) gap.toggleAttribute('data-away', false);
  };
}
