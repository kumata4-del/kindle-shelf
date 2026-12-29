// クレートを、指の払いで 1 枚ずつめくる。3D でも平面でも、区画の上で受ける

/** 払いを、本を送る向きに直す（1=次 -1=前 0=払っていない）。upright なら縦の払いでも送り、手前へ引けば次、奥へ押せば前 */
export function flick(dx: number, dy: number, upright: boolean): number {
  const x = Math.abs(dx), y = Math.abs(dy);
  if (upright && y >= 20 && y >= x) return Math.sign(dy);
  return x >= 20 && x > y * 1.5 ? -Math.sign(dx) : 0; // 斜めは、ページを流すつもりの動きとみなす
}

/** 1 回の払いで、flip を必ず 1 度だけ呼ぶ。長さも勢いも数えない。ページを流す指は、ブラウザが touch-action を見て取り上げる（pointercancel）。
 * 返すのは、「縦でめくる」のあいだだけ touchmove に付けるもの。速い払いを続けると、Chrome は次に押した 1 回を「慣性を止めた」とみなして捨てるので、
 * 「スクロールに戻る」が効かなくなる。いつも付けると、ページの縦の流れがこの処理を待つようになる */
export function onFlick(el: HTMLElement, upright: () => boolean, flip: (way: number) => void): (e: TouchEvent) => void {
  let from: PointerEvent | null = null; // まだめくっていない指
  let start = { x: 0, y: 0 }, dragged = false, rolls = false; // rolls=札の列を横に流している
  el.addEventListener('pointerdown', (e) => {
    from = null; // 2 本目の指が触れたら、払いではなくつまむ動き
    if (!e.isPrimary) return;
    dragged = false;
    const on = e.target as Element, tabs = on.closest('.crates');
    if (e.pointerType === 'mouse') return;
    start = { x: e.clientX, y: e.clientY };
    rolls = Boolean(tabs) && getComputedStyle(tabs!).overflowX === 'auto';
    if (!on.closest('.dial')) from = e;
  });
  el.addEventListener('pointermove', (e) => {
    if (!e.isPrimary || e.pointerType === 'mouse') return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!dragged && Math.hypot(dx, dy) >= 12) {
      dragged = true;
      rolls &&= Math.abs(dx) > Math.abs(dy);
    }
    const way = from && !rolls ? flick(dx, dy, upright()) : 0; // 札を勢いよく流すと、取り上げられる前に 20px 動いている
    if (!way) return;
    from = null;
    flip(way);
  });
  for (const end of ['pointerup', 'pointercancel']) el.addEventListener(end, () => { from = null; });
  // 払った指の下にあったボタンや本を、押したことにしない。detail が 0 なら、キーボードから押した
  el.addEventListener('click', (e) => { if (dragged && e.detail) { e.stopPropagation(); e.preventDefault(); } }, true);
  return (e) => { if (dragged && !rolls && e.cancelable && e.touches.length === 1) e.preventDefault(); };
}
