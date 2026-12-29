import { BRAND } from '../brand.ts';
import { NO_FILTER, SORTS, type Query } from './query.ts';

export const THEMES = [
  { id: 'night', name: '深夜の書斎' },
  { id: 'wood', name: 'クラシック木目' },
  { id: 'nordic', name: '明るい北欧' },
] as const;
/** 3D の棚の区画。ページの上から下への順 */
export const MODES = [
  { id: 'flow', name: 'フロー' },
  { id: 'crate', name: 'クレート' },
  { id: 'wall', name: 'ウォール' },
  { id: 'ring', name: 'リング' },
] as const;
/** 3D のプレーヤーの機種。先頭が既定で、並びは切替ボタンと数字キーの順 */
export const DECK_IDS = ['walnut', 'silver', 'halo', 'astral', 'skeleton'] as const;
export type DeckId = (typeof DECK_IDS)[number];
/** レコード片面の長さ（分）。0 は、時間を決めないフリー再生 */
export const SIDES = [15, 25, 45, 0] as const;
export type SideMinutes = (typeof SIDES)[number];
export type ThemeId = (typeof THEMES)[number]['id'];
export type ModeId = (typeof MODES)[number]['id'];

export interface Prefs {
  view: 'study' | 'record';
  theme: ThemeId;
  /** ジャンルごとの棚に分けるか、1 続きに並べるか */
  byGenre: boolean;
  /** ジャンルの棚を、折り返さず横に流す。null は画面の幅に任せる */
  swipe: boolean | null;
  zoom: number;
  deck: DeckId;
  /** 3D の効果音 */
  sound: boolean;
  /** 読書タイマーの長さ */
  side: SideMinutes;
  /** ジャンルごとの読書 BGM */
  music: boolean;
  /** BGM の音量と、針の音の大きさ。0〜1 */
  volume: number;
  crackle: number;
  /** 自分の本棚の表紙を、自動で取りに行く */
  covers: boolean;
  /** デモの本棚に、表紙の案内を出しておく */
  guide: boolean;
  sort: Query['sort'];
  desc: boolean;
}

const KEY = `${BRAND.slug}.prefs`;
export const ZOOM = { min: 0.6, max: 1.6, step: 0.2 };
const DEFAULTS: Prefs = { view: 'record', theme: 'night', byGenre: true, swipe: null, zoom: 1, deck: 'walnut', sound: true, side: 25, music: true, volume: 0.6, crackle: 0.3, covers: true, guide: true, sort: 'added', desc: false };

const saved = (): Partial<Prefs> => {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
};

export function check(value: Partial<Prefs>): Prefs {
  const level = (n: unknown, or: number) => (typeof n === 'number' && n >= 0 && n <= 1 ? n : or);
  const one = <T>(list: readonly { id: T }[], id: unknown, or: T): T => list.find((item) => item.id === id)?.id ?? or;
  return {
    // deck が無いのは、書斎本棚が既定だった版の設定。選んだものか区別できないので、一度だけ 3D から始める
    view: value.view === 'study' && value.deck ? 'study' : 'record',
    theme: one<ThemeId>(THEMES, value.theme, DEFAULTS.theme),
    byGenre: value.byGenre !== false,
    swipe: typeof value.swipe === 'boolean' ? value.swipe : null,
    zoom: typeof value.zoom === 'number' ? Math.min(ZOOM.max, Math.max(ZOOM.min, value.zoom)) || 1 : 1,
    deck: DECK_IDS.find((id) => id === value.deck) ?? DEFAULTS.deck,
    sound: value.sound !== false,
    side: SIDES.find((minutes) => minutes === value.side) ?? DEFAULTS.side,
    music: value.music !== false,
    volume: level(value.volume, DEFAULTS.volume),
    crackle: level(value.crackle, DEFAULTS.crackle),
    covers: value.covers !== false,
    guide: value.guide !== false,
    sort: one<Query['sort']>(SORTS, value.sort, DEFAULTS.sort),
    desc: value.desc === true,
  };
}

export const prefs: Prefs = check(saved());
/** 絞り込みは保存しない。開き直したとき、本が減って見えると驚くため */
export const query: Query = { ...NO_FILTER, sort: prefs.sort, desc: prefs.desc };

/** このタブで変えた項目だけを、保存済みの設定に重ねる */
export function savePrefs(patch: Partial<Prefs>): void {
  Object.assign(prefs, patch);
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...check(saved()), ...patch }));
  } catch { /* 保存できなくても、この画面では効く */ }
}
