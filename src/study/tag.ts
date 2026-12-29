export interface Box { left: number; top: number; width: number; height: number }

const EDGE = 8; // 画面の端との、いちばん狭い空き
const [ABOVE, BELOW] = [18, 10]; // 本との空き。上は、触れて浮いた本のぶん広い

/**
 * 本に添える差し札の左上。本のまん中の上に置き、上に入らなければ下、どちらにも入らなければ広いほうに寄せて、必ず枠の中に収める。
 * どの値も、枠（見えている棚）の左上から測る
 */
export function placeTag(book: Box, tag: { width: number; height: number }, frame: { width: number; height: number }): { left: number; top: number } {
  const inside = (at: number, size: number, room: number) => Math.max(EDGE, Math.min(at, room - size - EDGE));
  const [above, below] = [book.top - tag.height - ABOVE, book.top + book.height + BELOW];
  const over = above >= EDGE || (below + tag.height > frame.height - EDGE && book.top > frame.height - book.top - book.height);
  return {
    left: inside(book.left + book.width / 2 - tag.width / 2, tag.width, frame.width),
    top: inside(over ? above : below, tag.height, frame.height),
  };
}
