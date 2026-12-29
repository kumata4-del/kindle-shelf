// 棚。どの魅せ方でも、見えている範囲のジャケットだけを使い回して何冊でも並べる。
// クレートでは、いま見ている箱のほかに、左右に見える箱の中身も並べる
import { Group, Quaternion, Sphere, Vector3, type Frustum, type Object3D, type Raycaster, type Scene } from 'three';
import type { ModeId } from '../core/prefs.ts';
import type { Item } from '../core/types.ts';
import type { Covers } from './covers.ts';
import { AISLE, dimOf, layoutOf, mod, ringed, standing, type Grid, type Pose } from './layouts.ts';
import { createJacket, type Jacket } from './jacket.ts';
import type { Aisle } from './props.ts';

const PRINTS_PER_FRAME = 2; // 帯の描画と転送を 1 フレームに詰め込まない
const COVERS_PER_FRAME = 3;
const RIFFLE = 22; // 冊/秒。これより速くめくっている間は表紙を描かない
const SIDE_SHADE = 0.42; // 左右の箱のジャケットを、中央の箱より暗くする割合
const SPAN = 1e6; // 棚の番号と本の番号を 1 つの数にまとめる。1 箱の冊数より大きいこと

/** ジャンルの箱。at=その箱で見ていた本 */
export interface Box { name: string; items: Item[]; at: number }
interface Rack { name: string; items: Item[]; at: number; pos: number; slot: number }
/** 棚に並べたジャケット。key は棚の番号 × SPAN + 本の番号 */
export interface Placed extends Jacket { key: number; rack: number; index: number; hover: number; focus: number; now: Pose }
/** 木箱の通路に、棚の側で要る分を足したもの。goal=いま見ている箱 */
export interface Lane extends Aisle { goal: number; frustum: Frustum }

const spot = (): Pose => ({ position: new Vector3(), quaternion: new Quaternion(), shade: 1, peek: 0 });

/** idle は、しまってあるジャケット。区画の間で使い回すので、同じ本なら刷り直さずに済む */
export function createShelf(name: ModeId, { scene, covers, idle }: { scene: Scene; covers: Covers; idle: Placed[] }) {
  const group = new Group();
  const mirror = new Group();
  mirror.scale.y = -1;
  group.add(mirror);
  scene.add(group);

  const live = new Map<number, Placed>(); // key → ジャケット
  const form = layoutOf(name), crated = name === 'crate';
  let rows = 1, cols = 1, gap = 1, dist = 1; // ウォールの段と列の数、列の間隔、カメラまでの距離。ほかは 1
  let racks: Rack[] = [{ name: '', items: [], at: 0, pos: 0, slot: 0 }]; // クレートの箱。ほかの魅せ方では now 番目だけを並べる
  let now = 0;
  let view = racks[0].items;
  let shift = 0; // いま見ている箱の、画面の中央からのずれ
  let out: number | null = null; // ターンテーブルへ出ているジャケットの番号
  let hovered: number | null = null;
  let selected: number | null = null;
  let last: number | null = null;
  let wanted = '';

  /** 本にジャケットを割り当てる。from=探す範囲。'spot' は同じ箱で同じ本だったもの、'book' は同じ本だったもの（どちらも刷り直さずに済む） */
  function take(key: number, from: 'spot' | 'book'): Placed | null;
  function take(key: number): Placed;
  function take(key: number, from?: 'spot' | 'book'): Placed | null {
    const rack = Math.floor(key / SPAN), index = key % SPAN, item = racks[rack].items[index];
    const at = idle.findIndex((j) => j.item === item && (from !== 'spot' || j.rack === rack));
    if (from && at < 0) return null;
    const j = at >= 0 ? idle.splice(at, 1)[0] : idle.shift() || make(); // 新しい本には、しまってからいちばん長いものを使う
    Object.assign(j, { key, rack, index, hover: 0, focus: 0 });
    if (j.object.parent !== group) { group.add(j.object); mirror.add(j.mirror); }
    j.setItem(item);
    live.set(key, j);
    return j;
  }
  function make(): Placed {
    return Object.assign(createJacket(covers), { key: 0, rack: 0, index: 0, hover: 0, focus: 0, now: spot() });
  }
  function drop(j: Placed): void {
    live.delete(j.key);
    j.object.visible = j.mirror.visible = false;
    idle.push(j);
  }
  /** 本 i の、いまの姿勢を o に書く */
  function poseAt(o: Pose, i: number, pos: number): Pose {
    form.pose(o, Math.floor(i / rows) - pos, i % rows, rows, gap);
    return o;
  }
  /** 左右の箱の本 i の姿勢。箱と一緒に横へ動く */
  function poseBeside(o: Pose, i: number, rack: Rack, slot: number, aisle: Lane): Pose {
    poseAt(o, i, rack.pos);
    o.position.x = (slot - aisle.at) * AISLE.pitch;
    if (slot === aisle.lit && i === Math.round(rack.pos)) o.position.y += 0.14 * aisle.glow; // 指した箱は、手前の 1 枚が持ち上がる
    o.shade *= 1 - SIDE_SHADE * dimOf(slot, aisle);
    return o;
  }
  /** 左右の箱から、カメラに写るジャケットを need に足す */
  function lookBeside(need: Set<number>, aisle: Lane, dt: number): boolean {
    let moving = false;
    const mid = Math.round(aisle.at), [before, after] = form.reach(0);
    for (let slot = mid - AISLE.side; slot <= mid + AISLE.side; slot++) {
      const r = mod(slot, racks.length), rack = racks[r];
      if (r === now || !standing(slot, racks.length)) continue;
      rack.slot = slot;
      // 離れたときの場所から、止まるはずだった 1 枚へ落ち着かせる
      if (rack.pos !== rack.at) { rack.pos = Math.abs(rack.at - rack.pos) < 0.002 ? rack.at : rack.pos + (rack.at - rack.pos) * (1 - Math.exp(-dt * 8.5)); moving = true; }
      const c = Math.round(rack.pos);
      for (let i = Math.max(0, c - before); i <= c + after && i < rack.items.length; i++) {
        ball.center.copy(poseBeside(probe, i, rack, slot, aisle).position);
        if (aisle.frustum.intersectsSphere(ball)) need.add(r * SPAN + i);
      }
    }
    return moving;
  }
  const probe = spot(), ball = new Sphere(new Vector3(), 1.9); // 対角の半分 1.42 より広めに取り、写る前に刷り始める
  function place(j: Placed, pos: number, aisle: Lane): void {
    const d = Math.floor(j.index / rows) - pos;
    j.now.hide = name === 'wall' && Math.abs(d) > cols / 2 + 0.49; // 棚が止まれば画面の外の列。横持ちの iPhone でだけ、切り欠きの脇に写る
    const o = poseAt(j.now, j.index, pos);
    form.react(o, d, j.hover, j.focus, dist);
    o.position.x += shift;
    if (crated) o.shade *= 1 - SIDE_SHADE * dimOf(racks[now].slot, aisle);
  }

  const shelf = {
    group, dirty: true,
    /** 箱と、いま見ている箱の番号。前にもあった本のジャケットは、刷ったものをそのまま使う */
    setView(next: Box[], current: number) {
      const before = racks;
      racks = next.map(({ name, items, at }) => {
        const old = before.find((rack) => rack.name === name), pos = old?.pos ?? at; // 箱が増減すると番号がずれるので、名前で探す
        return { name, items, at, pos: Math.abs(pos - at) < 3 ? pos : at, slot: old?.slot ?? 0 };
      });
      now = current;
      view = racks[now].items;
      wanted = '';
      for (const j of [...live.values()]) drop(j);
      shelf.dirty = true;
    },
    setGrid(grid: Grid, far: number) {
      ({ rows, cols, gap } = grid);
      dist = far;
      shelf.dirty = true;
    },
    /** 画面から遠ざかった区画のジャケットを、ほかの区画へ譲る */
    release() {
      for (const j of [...live.values()]) drop(j);
      wanted = '';
      covers.want(name, [], false);
      shelf.dirty = true;
    },
    /** その本が、いま並んでいるか */
    has: (ids: ReadonlySet<string>) => [...live.values()].some(({ item }) => item && ids.has(item.id)),
    /** 表紙を頼み直す。near より seen の区画の本を先に描く */
    ask() { wanted = ''; shelf.dirty = true; },
    hidden(index: number | null) {
      const back = out === null ? null : live.get(now * SPAN + out);
      if (back) back.object.visible = true; // 戻った 1 枚は、次に並べ直すのを待たずに押せる
      out = index;
      shelf.dirty = true;
    },
    setHover(i: number | null) { if (i !== hovered) { hovered = i; shelf.dirty = true; } },
    select(i: number) { if (i !== selected) { selected = i; shelf.dirty = true; } },
    /** 並びを pos に合わせる。aisle=木箱の通路（hall.ts）、seen=画面に写っている。まだ動きや描き残しがあれば dirty */
    layout(pos: number, dt: number, aisle: Lane, seen: boolean) {
      const speed = last === null || !dt ? 0 : (Math.abs(pos - last) / dt) * rows;
      last = pos;
      const [before, after] = form.reach(cols);
      const base = now * SPAN;
      if (crated) {
        racks[now].pos = pos;
        // 箱は輪になっているので、行き先の箱が反対側に見えていることもある。近いほうに本を入れる
        racks[now].slot = aisle.goal - (ringed(racks.length) ? racks.length * Math.round((aisle.goal - aisle.at) / racks.length) : 0);
        shift = (racks[now].slot - aisle.at) * AISLE.pitch;
      }
      const need = new Set<number>();
      for (let c = Math.round(pos) - before; c <= Math.round(pos) + after; c++) for (let r = 0; r < rows; r++) if (view[c * rows + r]) need.add(base + c * rows + r);
      let busy = crated && lookBeside(need, aisle, dt);
      for (const j of [...live.values()]) if (!need.has(j.key)) drop(j);

      for (const from of ['spot', 'book'] as const) for (const id of need) if (!live.has(id)) take(id, from);
      const near: Placed[] = [];
      for (const id of need) {
        const j = live.get(id) || take(id), mine = j.rack === now, i = j.index;
        for (const [key, goal] of [['hover', +(mine && hovered === i)], ['focus', +(mine && selected === i)]] as const) {
          if (Math.abs(goal - j[key]) > 0.002) { j[key] += (goal - j[key]) * (1 - Math.exp(-dt * 11)); busy = true; } else j[key] = goal;
        }
        if (mine) place(j, pos, aisle); else poseBeside(j.now, i, racks[j.rack], racks[j.rack].slot, aisle);
        const show = !mine || (i !== out && !j.now.hide);
        j.object.visible = show;
        j.mirror.visible = show && mine && form.mirror;
        j.object.position.copy(j.now.position);
        j.object.quaternion.copy(j.now.quaternion);
        if (!show) continue;
        j.sync();
        j.setShade(j.now.shade);
        j.setPeek(j.now.peek);
        near.push(j);
      }
      // 左右の箱は、中央の箱のあと。手前の数枚は奥の本より先に刷る
      const away = (j: Placed) => (j.rack === now ? Math.abs(Math.floor(j.index / rows) - pos) - j.focus * 0.4 : 3 + Math.abs(j.index - racks[j.rack].pos) + Math.abs(j.now.position.x));
      near.sort((a, b) => away(a) - away(b));

      const riffling = speed > RIFFLE * Math.sqrt(rows);
      const sliding = crated && aisle.at !== aisle.goal; // 箱が滑っている間は、1 コマに表紙か帯を 1 枚だけにして動きを優先する
      let prints = riffling || sliding ? 1 : PRINTS_PER_FRAME, binds = sliding ? 1 : COVERS_PER_FRAME;
      near.forEach((j, order) => {
        j.setOrder(order);
        if (binds > 0 && j.bind(riffling)) { binds--; if (sliding) prints = 0; }
        // 左右の箱の奥の本は、縁しか見えないので帯まで刷らない（表紙だけを貼る）
        if (j.rack === now || Math.abs(j.index - racks[j.rack].pos) < 1.5) {
          while (j.blank && prints > 0) { j.print(); prints--; }
          if (j.blank) busy = true;
        }
        if (j.update(dt)) busy = true;
      });
      if (binds <= 0) busy = true; // まだ貼っていない表紙が残っているかもしれない
      // 中央に近い順に頼む。描き終わると covers の onLoad が次のコマを起こす
      const list = near.map((j) => j.item!), key = seen + list.map(({ id }) => id).join(); // 画面に入ったときも、頼み直す
      if (!riffling && key !== wanted) { wanted = key; covers.want(name, list, seen); }
      if (riffling) busy = true;
      shelf.dirty = busy;
    },
    /** 棚の中での本 i の姿勢。盤を出すジャケットの出発点と戻り先 */
    homeOf(i: number, pos: number): Pose {
      const j = last === pos ? live.get(now * SPAN + i) : undefined;
      if (j) return j.now;
      const o = poseAt(spot(), i, pos);
      o.position.x += shift;
      return o;
    },
    /** 指した先のジャケットの番号。左右の箱の本は数えない。coming=ターンテーブルから戻ってくる途中のジャケット */
    pick(raycaster: Raycaster, coming: Object3D | null = null): number | null {
      const seen = [...live.values()].filter((j) => j.rack === now && j.object.visible);
      const hit = raycaster.intersectObjects([...seen.map((j) => j.object), ...(coming ? [coming] : [])], true)[0]?.object.parent;
      return !hit ? null : hit === coming ? out : seen.find((j) => j.object === hit)!.index;
    },
    /** 指した先に見えている、左右の箱のジャケットの箱が何番目か。無ければ null */
    slotAt(raycaster: Raycaster): number | null {
      const seen = [...live.values()].filter((j) => j.rack !== now && j.object.visible);
      const hit = raycaster.intersectObjects(seen.map((j) => j.object), true)[0];
      return hit ? racks[seen.find((j) => j.object === hit.object.parent)!.rack].slot : null;
    },
  };
  return shelf;
}
