// クレートの指の操作。縦に引けば正面の束がめくれ、横に払えばとなりの箱へ移る。3D（hall.ts）でも平面（flat.ts）でも、同じ手触りにする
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
/** 横に並ぶ箱。位置は箱の番号で、動かしている途中は小数になる */
export interface Row {
  /** つかむ。いまの位置と、1 回の払いで動ける範囲（となりの箱まで。端の箱より先へは動かない）と、箱の間隔 (px) を返す */
  grab(): { at: number; lo: number; hi: number; pitch: number };
  /** 指に付いて動く */
  slide(to: number): void;
  /** 指が離れた。way=となりの箱へ（1=右 -1=左 0=元の箱へ戻る）、v=離した時の速さ（箱/ms） */
  leave(way: number, v: number): void;
}
/** 横に動かした指を離したあと、どちらのとなりへ移るか。run=動いた長さ、v=離した時の速さ（px/ms）、pitch=箱の間隔 (px)。軽くはじくか、箱の 3 割（長くても 80px）動かせば移り、離し際に戻せば移らない */
export function beside(run: number, v: number, pitch: number): number {
  const way = Math.sign(run), far = Math.abs(run), rush = v * way;
  return far > 18 && (rush > 0.2 || (far > Math.min(80, pitch * 0.3) && rush > -0.2)) ? way : 0;
}
/** 触れた所から (dx, dy) 動いた指の向き。7px 動くまでは、まだ分からない */
const lean = (dx: number, dy: number): '' | 'x' | 'y' => (Math.hypot(dx, dy) < 7 ? '' : Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y');
/** 動き始めの向きで、縦（束をめくる）か横（箱を移る）かを決め、指を離すまで替えない。束の外で縦に動いた指と、2 本の指は、ブラウザに任せる */
export function onPull(el: HTMLElement, pile: Pile, row: Row): void {
  // onto=束の上で触れた、start=触れた高さ、axis=決まった向き、busy=束を動かしているか、滑っている束を止めている。mark から unit px 動くごとに、from から 1 つ進む（lo〜hi）
  let grip: { id: number; x: number; start: number; onto: boolean; axis: '' | 'x' | 'y'; busy: boolean; home: number; mark: number; unit: number; from: number; lo: number; hi: number; samples: [time: number, at: number][] } | null = null;
  let held = false; // ページを流さないと決めた
  let slid = false; // 引いた指か、滑っている束を止めた指。離しても、押したことにしない
  let glide = { until: 0, to: 0 };
  let flowed = -1e3; // ページが最後に流れた時刻
  const quit = () => {
    const was = grip;
    grip = null;
    if (was?.axis === 'x') row.leave(0, 0); else if (was?.busy) pile.drop(was.home);
  };
  const hold = (e: TouchEvent) => {
    if (!grip || !e.cancelable || e.touches.length > 1) return;
    const dy = e.touches[0].clientY - grip.start;
    if ((grip.axis || lean(e.touches[0].clientX - grip.x, dy)) !== 'x') { // 横なら、束の外でも止める
      if (!grip.onto) return;
      const way = Math.sign(dy); // 0=まだ縦に動いていない。iPhone は最初の touchmove だけでページを流すか決めるので、待たない
      if (!held && ((way <= 0 && grip.home <= 0) || (way >= 0 && grip.home >= pile.last))) { // 端から先へは、ページを流す。束の上でも行き止まりにしない
        if (grip.axis) return quit();
        if (grip.busy) pile.drop(grip.home);
        grip.onto = grip.busy = false; // 横へなら、まだ動ける
        return;
      }
    }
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
    if (e.button || !e.isPrimary) return;
    const onto = e.timeStamp - flowed >= 200 && pile.on(e); // 続けて払ってページを流しているあいだに、指の下へ来た束はめくらない
    slid = onto && e.timeStamp < glide.until && Math.abs(pile.at - glide.to) > 0.3;
    if (slid) pile.pull(pile.at);
    const home = slid && Math.abs(pile.at - glide.to) < 1 ? glide.to : Math.round(pile.at); // 続けて払えば、払った数だけめくれる
    grip = { id: e.pointerId, x: e.clientX, start: e.clientY, onto, axis: '', busy: slid, home, mark: 0, unit: 1, from: pile.at, lo: 0, hi: 0, samples: [[e.timeStamp, pile.at]] };
    e.target!.addEventListener('touchmove', hold as EventListener, { passive: false }); // めくれて外れたジャケットの touchmove は、el まで届かない
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== grip?.id) return;
    if (e.pointerType === 'mouse' && !e.buttons) return quit(); // 平面で、棚の外でボタンを離していた
    if (!grip.axis) {
      const dx = e.clientX - grip.x, dy = e.clientY - grip.start, axis = lean(dx, dy);
      if (!axis) return;
      if (axis === 'y' && !grip.onto) { grip = null; return; } // 束の外の縦の動きは、ページのもの
      slid = true;
      if (axis === 'x') {
        if (grip.busy) pile.drop(grip.home);
        const { at, lo, hi, pitch } = row.grab();
        Object.assign(grip, { mark: grip.x + Math.sign(dx) * 7, unit: -pitch, from: at, lo, hi }); // 指を左へ動かすと、右の箱が来る
      } else {
        pile.pull(pile.at); // 盤が棚へ戻る途中なら、ここで収まる。並べ直されて、番号がずれることがある
        if (!grip.busy) grip.home = Math.round(pile.at);
        Object.assign(grip, { busy: true, mark: grip.start + Math.sign(dy) * 7, unit: PULL, from: pile.at, lo: 0, hi: pile.last });
      }
      grip.axis = axis;
      grip.samples[0][1] = grip.from;
      el.setPointerCapture(e.pointerId);
    }
    const { axis, from, unit, lo, hi, samples } = grip;
    const at = from + ((axis === 'x' ? e.clientX : e.clientY) - grip.mark) / unit, to = Math.max(lo, Math.min(hi, at));
    grip.mark += (at - to) * unit; // 端を越えて動かしたぶんは数えない。戻せば、すぐに付いてくる
    samples.push([e.timeStamp, to]);
    while (e.timeStamp - samples[0][0] > 100) samples.shift(); // 離すまでの 0.1 秒で、勢いを測る
    if (axis === 'x') row.slide(to); else pile.pull(to);
  });
  const lift = (e: PointerEvent) => {
    if (e.pointerId !== grip?.id) return;
    if (e.type === 'pointercancel' && grip.axis !== 'x') return quit(); // iPhone は、横へ動かしている指も取り上げることがある。そこまでの動きで決める
    const { axis, from, home, busy, unit, samples } = grip, [t0, a] = samples[0], [t1, b] = samples.at(-1)!;
    grip = null;
    const v = e.timeStamp - t1 < 80 && t1 > t0 ? (b - a) / (t1 - t0) : 0;
    if (axis === 'x') return row.leave(beside((b - from) * -unit, v * -unit, -unit), v);
    if (!busy) return;
    glide = { until: e.timeStamp + 600, to: Math.max(0, Math.min(pile.last, land(from, pile.at, v * Math.min(1, (b - a) ** 2), home))) }; // ちょい払いは 1 枚で止まるよう、短いほど勢いを弱める
    pile.drop(glide.to);
  };
  el.addEventListener('pointerup', lift);
  el.addEventListener('pointercancel', lift);
  // detail が 0 ならキーボードから、pointerType が空なら読み上げソフトから押した
  el.addEventListener('click', (e) => { if (slid && e.detail && e.pointerType !== '') { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
