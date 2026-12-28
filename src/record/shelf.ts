// 棚。どの魅せ方でも、見えている範囲のジャケットだけを使い回して何冊でも並べる。
// クレートでは、いま見ている箱のほかに、左右に見える箱の中身も並べる
import { Group, Quaternion, Sphere, Vector3, type Frustum, type Object3D, type Raycaster, type Scene } from 'three';
import type { ModeId } from '../core/prefs.ts';
import type { Item } from '../core/types.ts';
import type { Covers } from './covers.ts';
import { AISLE, dimOf, layoutOf, mod, type Pose } from './layouts.ts';
import { createJacket, type Jacket } from './jacket.ts';
import type { Aisle } from './props.ts';

const PRINTS_PER_FRAME = 2; // 帯の描画と転送を 1 フレームに詰め込まない
const COVERS_PER_FRAME = 3;
const RIFFLE = 22; // 冊/秒。これより速くめくっている間は表紙を描かない
const STAGGER = 0.45; // 魅せ方の切替で、端のジャケットが中央より遅れて動き出す割合
const SIDE_SHADE = 0.42; // 左右の箱のジャケットを、中央の箱より暗くする割合
const IN_CRATE: Pick<Grid, 'name' | 'rows'> = { name: 'crate', rows: 1 };
const SPAN = 1e6; // 棚の番号と本の番号を 1 つの数にまとめる。1 箱の冊数より大きいこと

interface Grid { name: ModeId; rows: number; cols: number }
/** ジャンルの箱。at=その箱で見ていた本 */
export interface Box { name: string; items: Item[]; at: number }
interface Rack { items: Item[]; at: number; pos: number; slot: number }
/** 棚に並べたジャケット。key は棚の番号 × SPAN + 本の番号 */
interface Placed extends Jacket { key: number; rack: number; index: number; hover: number; focus: number; from: Pose | null; now: Pose }
/** 木箱の通路に、棚の側で要る分を足したもの。goal=いま見ている箱、k=箱が揃っている度合い */
export interface Lane extends Aisle { goal: number; k: number; frustum: Frustum }

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const spot = (): Pose => ({ position: new Vector3(), quaternion: new Quaternion(), shade: 1, peek: 0 });

export function createShelf({ scene, covers }: { scene: Scene; covers: Covers }) {
  const group = new Group();
  const mirror = new Group();
  mirror.scale.y = -1;
  group.add(mirror);
  scene.add(group);

  const live = new Map<number, Placed>(); // key → ジャケット
  const idle: Placed[] = []; // shortcut: 一度作ったジャケットは手放さない（クレートで約 90〜135 枚。帯を刷る紙は jacket.ts で使い回す）。もっと大きな画面で重くなったら捨てる
  let grid: Grid = { name: 'flow', rows: 1, cols: 0 };
  let old: { grid: Grid; pos: number; keep: number[] } | null = null; // 切替中だけ: 前の魅せ方とそのときの位置
  let racks: Rack[] = [{ items: [], at: 0, pos: 0, slot: 0 }]; // クレートの箱。ほかの魅せ方では now 番目だけを並べる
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
    Object.assign(j, { key, rack, index, hover: 0, focus: 0, from: null });
    j.setItem(item);
    live.set(key, j);
    return j;
  }
  function make(): Placed {
    const j: Placed = Object.assign(createJacket(covers), { key: 0, rack: 0, index: 0, hover: 0, focus: 0, from: null, now: spot() });
    group.add(j.object);
    mirror.add(j.mirror);
    return j;
  }
  function drop(j: Placed): void {
    live.delete(j.key);
    j.object.visible = j.mirror.visible = false;
    idle.push(j);
  }
  /** 本 i の、いまの姿勢を o に書く */
  function poseAt(o: Pose, i: number, pos: number, g: Pick<Grid, 'name' | 'rows'>): Pose {
    layoutOf(g.name).pose(o, Math.floor(i / g.rows) - pos, i % g.rows, g.rows);
    return o;
  }
  /** 左右の箱の本 i の姿勢。箱と一緒に横へ動き、什器の出入りでは上から降りてくる */
  function poseBeside(o: Pose, i: number, rack: Rack, slot: number, aisle: Lane): Pose {
    poseAt(o, i, rack.pos, IN_CRATE);
    o.position.x = (slot - aisle.at) * AISLE.pitch;
    o.position.y += aisle.drop + (slot === aisle.lit && i === Math.round(rack.pos) ? 0.14 * aisle.glow : 0); // 指した箱は、手前の 1 枚が持ち上がる
    o.shade *= 1 - SIDE_SHADE * dimOf(slot, aisle);
    return o;
  }
  /** 左右の箱から、カメラに写るジャケットを need に足す */
  function lookBeside(need: Set<number>, aisle: Lane, dt: number): boolean {
    let moving = false;
    const mid = Math.round(aisle.at), [before, after] = layoutOf('crate').reach(0);
    for (let slot = mid - AISLE.side; slot <= mid + AISLE.side; slot++) {
      const r = mod(slot, racks.length), rack = racks[r];
      if (r === now) continue;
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
  function place(j: Placed, pos: number, blend: number, reach: number, aisle: Lane): void {
    j.now.hide = false;
    const o = poseAt(j.now, j.index, pos, grid);
    layoutOf(grid.name).react(o, Math.floor(j.index / grid.rows) - pos, j.hover, j.focus);
    o.position.x += shift;
    if (grid.name === 'crate') o.shade *= 1 - SIDE_SHADE * dimOf(racks[now].slot, aisle);
    if (!old || blend >= 1) { j.from = null; return; }
    j.from ||= poseAt(spot(), j.index, old.pos, old.grid);
    const late = STAGGER * clamp(Math.abs(Math.floor(j.index / grid.rows) - pos) / reach, 0, 1);
    const t = inOut(clamp((blend - late) / (1 - STAGGER), 0, 1));
    o.position.lerpVectors(j.from.position, o.position, t);
    o.position.z += Math.sin(t * Math.PI) * 1.1;
    o.position.y += Math.sin(t * Math.PI) * 0.35;
    o.quaternion.slerp(j.from.quaternion, 1 - t); // slerpQuaternions は、行き先に自分自身を渡すと動かない
    o.shade = mix(j.from.shade, o.shade, t);
    o.peek = mix(j.from.peek, o.peek, t);
  }

  const shelf = {
    group, dirty: true,
    /** 箱と、いま見ている箱の番号。前にもあった本のジャケットは、刷ったものをそのまま使う */
    setView(next: Box[], current: number) {
      const before = racks;
      racks = next.map(({ items, at }, i) => {
        const pos = before[i]?.pos ?? at;
        return { items, at, pos: Math.abs(pos - at) < 3 ? pos : at, slot: before[i]?.slot ?? 0 };
      });
      now = current;
      view = racks[now].items;
      wanted = '';
      for (const j of [...live.values()]) drop(j);
      old = null;
      shelf.dirty = true;
    },
    /** 並べ方を決める。pos を渡すと、そこに見えていたジャケットが 1 枚ずつ新しい場所へ移る */
    setGrid(name: ModeId, rows: number, cols: number, pos: number | null = null) {
      if (pos === null) old = null;
      else {
        for (const j of live.values()) { const { position, quaternion, shade, peek } = j.now; j.from = { position: position.clone(), quaternion: quaternion.clone(), shade, peek }; }
        old = { grid, pos, keep: [...live.keys()] };
        last = null;
      }
      grid = { name, rows, cols };
      shelf.dirty = true;
    },
    hidden(index: number | null) {
      const back = out === null ? null : live.get(now * SPAN + out);
      if (back) back.object.visible = true; // 戻った 1 枚は、次に並べ直すのを待たずに押せる
      out = index;
      shelf.dirty = true;
    },
    setHover(i: number | null) { if (i !== hovered) { hovered = i; shelf.dirty = true; } },
    select(i: number) { if (i !== selected) { selected = i; shelf.dirty = true; } },
    /** 並びを pos に合わせる。blend=魅せ方の切替の進み（1 で完了）、aisle=木箱の通路（stage.ts）。まだ動きや描き残しがあれば dirty */
    layout(pos: number, dt: number, blend: number, aisle: Lane) {
      const speed = last === null || !dt ? 0 : (Math.abs(pos - last) / dt) * grid.rows;
      last = pos;
      if (blend >= 1) old = null;
      const [before, after] = layoutOf(grid.name).reach(grid.cols);
      const base = now * SPAN;
      const crated = grid.name === 'crate';
      if (crated) {
        racks[now].pos = pos;
        // 箱は輪になっているので、行き先の箱が反対側に見えていることもある。近いほうに本を入れる
        racks[now].slot = aisle.goal - racks.length * Math.round((aisle.goal - aisle.at) / racks.length);
      }
      shift = crated ? (racks[now].slot - aisle.at) * AISLE.pitch : 0;
      const need = new Set<number>(old?.keep.filter((key) => Math.floor(key / SPAN) === now && view[key - base]));
      for (let c = Math.round(pos) - before; c <= Math.round(pos) + after; c++) for (let r = 0; r < grid.rows; r++) if (view[c * grid.rows + r]) need.add(base + c * grid.rows + r);
      let busy = !!old;
      if (aisle.k > 0 && lookBeside(need, aisle, dt)) busy = true;
      for (const j of [...live.values()]) if (!need.has(j.key)) drop(j);

      for (const from of ['spot', 'book'] as const) for (const id of need) if (!live.has(id)) take(id, from);
      const near: Placed[] = [];
      const mirrored = layoutOf(old && blend < 0.5 ? old.grid.name : grid.name).mirror;
      for (const id of need) {
        const j = live.get(id) || take(id), mine = j.rack === now, i = j.index;
        for (const [key, goal] of [['hover', +(mine && hovered === i)], ['focus', +(mine && selected === i)]] as const) {
          if (Math.abs(goal - j[key]) > 0.002) { j[key] += (goal - j[key]) * (1 - Math.exp(-dt * 11)); busy = true; } else j[key] = goal;
        }
        if (mine) place(j, pos, blend, Math.max(before, after), aisle); else poseBeside(j.now, i, racks[j.rack], racks[j.rack].slot, aisle);
        const show = !mine || (i !== out && !(j.now.hide && blend >= 1));
        j.object.visible = show;
        j.mirror.visible = show && mine && mirrored;
        j.object.position.copy(j.now.position);
        j.object.quaternion.copy(j.now.quaternion);
        if (!show) continue;
        j.sync();
        j.setShade(j.now.shade);
        j.setPeek(j.now.peek);
        near.push(j);
      }
      // 左右の箱は、中央の箱のあと。手前の数枚は奥の本より先に刷る
      const away = (j: Placed) => (j.rack === now ? Math.abs(Math.floor(j.index / grid.rows) - pos) - j.focus * 0.4 : 3 + Math.abs(j.index - racks[j.rack].pos) + Math.abs(j.now.position.x));
      near.sort((a, b) => away(a) - away(b));

      const riffling = speed > RIFFLE * Math.sqrt(grid.rows);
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
      const list = near.map((j) => j.item!), key = list.map(({ id }) => id).join();
      if (!riffling && key !== wanted) { wanted = key; covers.want(list); }
      if (riffling) busy = true;
      shelf.dirty = busy;
    },
    /** 棚の中での本 i の姿勢。盤を出すジャケットの出発点と戻り先 */
    homeOf(i: number, pos: number): Pose {
      const j = last === pos ? live.get(now * SPAN + i) : undefined;
      if (j) return j.now;
      const o = poseAt(spot(), i, pos, grid);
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
