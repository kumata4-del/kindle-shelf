// クレートを、指の払いで 1 枚ずつめくる。3D でも平面でも、区画の上で受ける

/** 払いを、本を送る向きに直す（1=次 -1=前 0=払っていない）。upright なら縦の払いでも送り、手前へ引けば次、奥へ押せば前 */
export function flick(dx: number, dy: number, upright: boolean): number {
  const x = Math.abs(dx), y = Math.abs(dy);
  if (upright && y >= 20 && y >= x) return Math.sign(dy);
  return x >= 20 && x > y * 1.5 ? -Math.sign(dx) : 0; // 斜めは、ページを流すつもりの動きとみなす
}

/** 1 回の払いで、flip を必ず 1 度だけ呼ぶ。長さも勢いも数えない。ページを流す指は、ブラウザが touch-action を見て取り上げる（pointercancel）。
 * 速い払いのあと、Chrome は次に押した 1 回を「慣性を止めた」とみなし、click を作らないことがある。切り替えのボタン（.digger）は、指が離れた時に自分で押す。
 * 返すのは、「縦でめくる」のあいだだけ touchmove に付けるもの。本やほかのボタンのために、その慣性を防ぐ。いつも付けると、ページの縦の流れがこの処理を待つようになる */
export function onFlick(el: HTMLElement, upright: () => boolean, flip: (way: number) => void): (e: TouchEvent) => void {
  let from: PointerEvent | null = null; // まだめくっていない指
  let start = { x: 0, y: 0 }, dragged = false, rolls = false; // rolls=札の列を横に流している
  let flowed = -Infinity, pressed = NaN; // ページが最後に流れた時刻と、切り替えのボタンを押した指
  addEventListener('scroll', (e) => { if ((e.target as Node).contains(el)) flowed = e.timeStamp; }, { capture: true, passive: true });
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
  el.addEventListener('pointerup', (e) => {
    // 流れているページを止めただけの指では押さない。描画が遅れると、流れた知らせは触れたあとに届く
    const button = from && !dragged && !e.button && (upright() || from.timeStamp - flowed >= 100) && (e.target as Element).closest<HTMLElement>('.digger');
    from = null;
    if (!button) return;
    pressed = e.pointerId; // このあと本物の click が来ても、下で捨てて、2 度は切り替えない
    dragged = true; // click に指の番号を付けないブラウザでは、こちらで捨てる
    button.click();
  });
  el.addEventListener('pointercancel', () => { from = null; });
  // 払った指の下にあったボタンや本を、押したことにしない。detail が 0 ならキーボードから、pointerType が空なら読み上げソフトから押した
  const drop = (e: Event) => { e.stopPropagation(); e.preventDefault(); };
  el.addEventListener('click', (e) => { if (dragged && e.detail && e.pointerType !== '') drop(e); }, true);
  // 自分で押した指の click は、次の指が触れたあとに来ても、ページがそろって隣の棚の上に落ちても捨てる
  addEventListener('click', (e) => { if (e.pointerId === pressed && e.detail) drop(e); }, true);
  addEventListener('pointerdown', (e) => { if (e.pointerId === pressed) pressed = NaN; }, true); // 浮かせたままのペンは、同じ番号で次を押す
  return (e) => { if (dragged && !rolls && e.cancelable && e.touches.length === 1) e.preventDefault(); };
}
