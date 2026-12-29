import type { SideMinutes } from '../core/prefs.ts';

const MINUTE = 60_000;
const FREE = 20; // 分。時間を決めないときに、針が内周へ着くまで
const LIMIT = 180; // 分。時間を決めずに止め忘れても、一晩ぶんは記録に足さない。針を下ろし直せば、また数える

export type Side = ReturnType<typeof createSide>;
/** レコード片面の読書タイマー。画面が隠れて合図が間引かれても、時刻の差で数えるのでずれない */
export function createSide(minutes: SideMinutes, clock: () => number = () => Date.now()) {
  let from: number | null = null; // 針を下ろした時刻。上がっていれば null
  let kept = 0; // 前に針を上げたところまでの時間
  let counted = 0; // 記録に足し終えた分
  const side = {
    minutes,
    get running(): boolean { return from !== null; },
    get elapsed(): number { return Math.min((side.minutes || Infinity) * MINUTE, kept + (from === null ? 0 : Math.min(LIMIT * MINUTE, Math.max(0, clock() - from)))); },
    /** 針が溝をどこまで進んだか（0=外周 1=内周） */
    get groove(): number { return Math.min(1, side.elapsed / ((side.minutes || FREE) * MINUTE)); },
    get done(): boolean { return side.minutes > 0 && side.groove === 1; },
    start(): void { from ??= clock(); },
    stop(): void { kept = side.elapsed; from = null; },
    /** 外周から始め直す */
    reset(): void { from = null; kept = counted = 0; },
    /** まだ記録に足していない、まるごとの分 */
    take(): number {
      const all = Math.max(counted, Math.floor(side.elapsed / MINUTE)), fresh = all - counted; // 端末の時計が戻っても、足した分は引かない
      counted = all;
      return fresh;
    },
  };
  return side;
}

/** 残り時間。時間を決めていなければ、経った時間 */
export function clockText(side: Side): string {
  const s = side.minutes ? Math.ceil((side.minutes * MINUTE - side.elapsed) / 1000) : Math.floor(side.elapsed / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
