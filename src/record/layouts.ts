import type { ModeId } from '../core/prefs.ts';

/*
 * 魅せ方 4 種の並べ方。ジャケットは 1 辺 2 の正方形で、床（または箱の底）が y = 0。
 * d は、いま選んでいる位置からの隔たり（小数もとる）。ウォールだけは列の数で数える。
 */
export interface Pose {
  x: number;
  y: number;
  z: number;
  /** 前後の傾き。正なら手前へ倒れる */
  tilt: number;
  /** 左右の向き */
  turn: number;
  /** 明るさ 0〜1 */
  light: number;
}

/** 画面に収める範囲と、見る角度 */
export interface Shot {
  w: number;
  h: number;
  center: [number, number, number];
  /** 見下ろす角度 */
  above: number;
}

export const RING = { slots: 18, radius: 6.2 };
export const WALL = { pitch: 2.62, base: 1.2 };
export const CRATE = { half: 1.24, back: -3.5, front: 2.15, lip: 0.72 };

const TAU = Math.PI * 2;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** 壁に掛ける段数。背の低い画面では減らす */
export const wallRows = (aspect: number): number => (aspect > 1.9 ? 2 : aspect < 0.8 ? 4 : 3);

/** 中央の前後に描く枚数 */
export const reach = (mode: ModeId): [before: number, after: number] => ({ flow: [9, 9], crate: [6, 17], ring: [8, 8], wall: [6, 6] } as const)[mode] as [number, number];

export function pose(mode: ModeId, index: number, position: number, rows: number, count: number): Pose {
  if (mode === 'wall') {
    const d = Math.floor(index / rows) - position;
    const row = index % rows;
    return { x: d * WALL.pitch, y: WALL.base + (rows - 1 - row) * WALL.pitch, z: 0.1, tilt: -0.05, turn: 0, light: 1 };
  }
  const d = index - position;
  const near = Math.min(1, Math.abs(d));
  const side = Math.sign(d);
  const eased = smooth(near);
  if (mode === 'flow') {
    const far = Math.max(0, Math.abs(d) - 1);
    return { x: side * (eased * 1.62 + far * 0.6), y: 1, z: -eased * 1.3 - far * 0.07, tilt: 0, turn: -side * eased * 1.1, light: 1 - eased * 0.34 - Math.min(0.4, far * 0.05) };
  }
  if (mode === 'ring') {
    const slots = Math.max(RING.slots, Math.min(count, RING.slots));
    const angle = (d / slots) * TAU;
    const out = RING.radius + (1 - eased) * 0.5;
    return { x: Math.sin(angle) * out, y: 1 + (1 - eased) * 0.12, z: Math.cos(angle) * out - RING.radius, tilt: 0, turn: angle, light: mix(0.42, 1, (Math.cos(angle) + 1) / 2) };
  }
  // クレート。d > 0 は奥へもたれ、d < 0 は手前へめくり倒してある。どれも下の辺を軸に傾く
  const lean = -0.17;
  if (d >= 0) {
    const lift = (1 - eased) * 0.52;
    return { x: 0, y: 0.05 + lift + Math.cos(lean), z: -d * 0.165 + Math.sin(lean), tilt: lean, turn: 0, light: 1 - Math.min(0.45, d * 0.035) };
  }
  const tilt = mix(lean, 1.02, eased);
  const foot = mix(0, 0.34, eased) + Math.max(0, -d - 1) * 0.1;
  return { x: 0, y: 0.05 + mix(0.52, 0.02, eased) + Math.cos(tilt), z: foot + Math.sin(tilt), tilt, turn: 0, light: 0.86 };
}

export function shot(mode: ModeId, aspect: number, rows: number): Shot {
  const tall = aspect < 0.8;
  if (mode === 'flow') return { w: tall ? 3.2 : 5.4, h: tall ? 2.9 : 3, center: [0, 0.98, 0], above: 0.1 };
  if (mode === 'crate') return { w: tall ? 3.3 : 4.4, h: tall ? 4.2 : 3.75, center: [0, 1.02, -0.1], above: 0.62 };
  if (mode === 'ring') return { w: tall ? 3.4 : 8.2, h: tall ? 4 : 3.7, center: [0, 1.15, -0.9], above: 0.27 };
  const h = rows * WALL.pitch + 0.25;
  return { w: 2.6, h, center: [0, WALL.base - 1 + h / 2 - 0.2, 0], above: 0.02 };
}

/** ターンテーブルを写す範囲。narrow はジャケットを後ろに立てた形 */
export const deckShot = (narrow: boolean): Shot => (narrow ? { w: 6.1, h: 5.5, center: [0, 1.22, -0.5], above: 0.74 } : { w: 8.2, h: 4.6, center: [-0.72, 0.72, -0.2], above: 0.62 });

/** 画面の位置（ウォールなら列）を、範囲の中に収める */
export const limit = (mode: ModeId, position: number, count: number, rows: number): number => clamp(position, 0, Math.max(0, mode === 'wall' ? Math.ceil(count / rows) - 1 : count - 1));
export const positionOf = (mode: ModeId, index: number, rows: number): number => (mode === 'wall' ? Math.floor(index / rows) : index);
