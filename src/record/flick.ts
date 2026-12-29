// クレートの束に触れて、縦に引いてめくる。3D（hall.ts）でも平面（flat.ts）でも、同じ手触りにする
const PULL = 60; // 1 枚めくるのに引く長さ (px)

/** 指を離したあと、どの本に収まるか。from=触れた時の位置、at=離した時の位置（本の番号で、小数）、v=離した時の速さ（枚/ms）、home=触れなければ収まっていた本 */
export function land(from: number, at: number, v: number, home = Math.round(from)): number {
  const to = Math.round(at + Math.sign(v) * Math.min(12, Math.max(0, Math.abs(v) - 0.01) * 200)); // ゆっくり離せば進まず、速いほど遠くまで滑る。滑り出しは、ほぼ指の速さのまま
  const way = Math.sign(at - from);
  if (Math.abs(at - from) < 0.3 || v * way < -0.01) return to;
  return way * Math.max(way * to, way * home + 1); // 短く払っただけでも、1 枚はめくれる
}

/** 引かれる束。位置は本の番号で、めくっている途中は小数になる */
export interface Pile {
  /** その場所は束の上か */
  on(e: PointerEvent): boolean;
  readonly at: number;
  /** 最後の本の番号 */
  readonly last: number;
  /** 指に付いて動く */
  pull(to: number): void;
  /** 指が離れた。滑って to に収まる */
  drop(to: number): void;
}
/** 束の上で触れて縦に引いた指だけを受け取り、そのあいだはページを流さない。ほかの指はすべて、ブラウザに任せる */
export function onPull(el: HTMLElement, pile: Pile): void {
  // start=触れた高さ、y=束の位置を測る基準の高さ。busy=束を動かしているか、滑っている束を止めている
  let grip: { id: number; x: number; start: number; y: number; from: number; home: number; moved: boolean; busy: boolean; samples: [time: number, at: number][] } | null = null;
  let held = false; // ページを流さないと決めた
  let slid = false; // 引いた指か、滑っている束を止めた指。離しても、押したことにしない
  let glide = { until: 0, to: 0 };
  let flowed = -1e3; // ページが最後に流れた時刻
  const within = (n: number) => Math.max(0, Math.min(pile.last, n));
  const quit = () => {
    if (grip?.busy) pile.drop(grip.home);
    grip = null;
  };
  const hold = (e: TouchEvent) => {
    if (!grip || !e.cancelable || e.touches.length > 1) return;
    const way = Math.sign(e.touches[0].clientY - grip.start); // 0=まだ縦に動いていない。iPhone は最初の touchmove だけでページを流すか決めるので、待たない
    if (!held && ((way <= 0 && grip.home <= 0) || (way >= 0 && grip.home >= pile.last))) return quit(); // 端から先へは、ページを流す。束の上でも行き止まりにしない
    held = true;
    e.preventDefault();
  };
  // iPhone は、touchmove を 1 度でも止めると click を作らない。押した指が少しぶれただけのときのために、代わりに送る（引いた指のぶんは、下で捨てる）
  const tap = (e: TouchEvent) => {
    if (!held || e.touches.length) return;
    held = false;
    e.preventDefault(); // ブラウザも click を作って、2 度押したことになるのを防ぐ
    const { clientX, clientY } = e.changedTouches[0];
    e.target!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX, clientY }));
  };
  el.addEventListener('touchmove', hold, { passive: false }); // 触れる前から付けておかないと、iPhone では効かない
  el.addEventListener('touchend', tap, { passive: false });
  addEventListener('scroll', (e) => { if ((e.target as Node).contains(el)) flowed = e.timeStamp; }, true);
  el.addEventListener('pointerdown', (e) => {
    held = false;
    if (grip) return quit(); // 2 本目の指。つまむ動きなので、めくりかけは戻す
    slid = false;
    if (e.button || !e.isPrimary || e.timeStamp - flowed < 200 || !pile.on(e)) return; // 続けて払ってページを流しているあいだに、指の下へ来た束はめくらない
    slid = e.timeStamp < glide.until && Math.abs(pile.at - glide.to) > 0.3;
    if (slid) pile.pull(pile.at);
    const home = slid && Math.abs(pile.at - glide.to) < 1 ? glide.to : Math.round(pile.at); // 続けて払えば、払った数だけめくれる
    grip = { id: e.pointerId, x: e.clientX, start: e.clientY, y: e.clientY, from: pile.at, home, moved: false, busy: slid, samples: [[e.timeStamp, pile.at]] };
    e.target!.addEventListener('touchmove', hold as EventListener, { passive: false }); // めくれて外れたジャケットの touchmove は、el まで届かない
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== grip?.id) return;
    if (e.pointerType === 'mouse' && !e.buttons) return quit(); // 平面で、棚の外でボタンを離していた
    if (!grip.moved) {
      const dx = e.clientX - grip.x, dy = e.clientY - grip.y;
      if (Math.hypot(dx, dy) < 7) return;
      slid = true;
      if (Math.abs(dx) >= Math.abs(dy)) return quit(); // 横の動きでは、めくらない
      pile.pull(pile.at); // 盤が棚へ戻る途中なら、ここで収まる。並べ直されて、番号がずれることがある
      grip.from = grip.samples[0][1] = pile.at;
      if (!grip.busy) grip.home = Math.round(grip.from);
      grip.moved = grip.busy = true;
      grip.y += Math.sign(dy) * 7;
      el.setPointerCapture(e.pointerId);
    }
    const at = grip.from + (e.clientY - grip.y) / PULL, to = within(at);
    grip.y += (at - to) * PULL; // 端を越えて引いたぶんは数えない。戻せば、すぐに付いてくる
    grip.samples.push([e.timeStamp, to]);
    while (e.timeStamp - grip.samples[0][0] > 100) grip.samples.shift(); // 離すまでの 0.1 秒で、勢いを測る
    pile.pull(to);
  });
  el.addEventListener('pointerup', (e) => {
    if (e.pointerId !== grip?.id) return;
    const { from, home, busy, samples } = grip, [t0, a] = samples[0], [t1, b] = samples.at(-1)!;
    grip = null;
    if (!busy) return;
    const run = b - a, v = e.timeStamp - t1 < 80 && t1 > t0 ? (run / (t1 - t0)) * Math.min(1, run * run) : 0; // ちょい払いは 1 枚で止まるよう、短いほど勢いを弱める
    glide = { until: e.timeStamp + 600, to: within(land(from, pile.at, v, home)) };
    pile.drop(glide.to);
  });
  el.addEventListener('pointercancel', (e) => { if (e.pointerId === grip?.id) quit(); });
  // detail が 0 ならキーボードから、pointerType が空なら読み上げソフトから押した
  el.addEventListener('click', (e) => { if (slid && e.detail && e.pointerType !== '') { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
