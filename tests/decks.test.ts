// プレーヤーの部品どうしの当たり。前の CD 本棚の検査を移した
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  Box3, Group, LessEqualDepth, Line3, MathUtils, Matrix4, Quaternion, Ray, ShaderMaterial, Triangle, Vector3,
  type BufferAttribute, type BufferGeometry, type InstancedMesh, type Material, type Mesh, type MeshStandardMaterial, type Object3D, type TubeGeometry,
} from 'three';
import { DECK_IDS, type DeckId } from '../src/core/prefs.ts';
import { DECKS } from '../src/record/decks/index.ts';
import { createKit, FOOT, LEAD_IN, LIFT, REACH, REST, RUN_OUT, TIP_DROP, type Kit, type Model, type RoomLight } from '../src/record/decks/kit.ts';
import './canvas.ts';

type Part = Mesh<BufferGeometry, MeshStandardMaterial>;
type Tri = [Vector3, Vector3, Vector3];
/** 面がひとつながりの塊。own は一緒に動くまとまり（body の直下の 1 つ） */
interface Lump { mesh: Part; own: Object3D; glass: boolean; box: Box3; tris: { t: Tri; box: Box3 }[]; tree?: Branch; met?: Map<Lump, string> }
interface Branch { box: Box3; long: number; one: Tri | false; readonly kids: Branch[] }
/** 向きの変わる部品と、その軸（親から見た向き）と角度 */
interface Move { o: Object3D; axis: Vector3; angle: number }
/** 回るまとまり → 軸の向き */
type Turning = Map<Object3D, 'x' | 'y'>;

function make(name: DeckId) {
  const kit = createKit(), model: Model<object> = DECKS[name].build(kit), meshes: Part[] = [];
  model.setTheme({ env: 1, shadow: 0.5, ao: 0.5, key: '#fff', keyI: 135, ...DECKS[name].palette.dark } as RoomLight, 'dark');
  kit.body.traverse((o) => { if ((o as Mesh).isMesh) meshes.push(o as Part); });
  return { model, kit, meshes };
}

/* ---------- スケルトン: 機械が宙に浮いていないか。部品どうしの触れ合いを、三角形で確かめる ---------- */
const NEAR = 0.001; // 支えは、座標の丸めの分しか離れていないこと (mm)
const GAP = 0.3; // 回る部品と光ファイバーは、支え以外の部品から、これだけ離れていること (mm)
const PLUG = 10; // 光ファイバーを、口金や光源の箱へ差し込む深さは、ここまで (mm)
const tri = new Triangle(), ray = new Ray(), u = new Vector3(), w = new Vector3(), e1 = new Line3(), e2 = new Line3(), m4 = new Matrix4();
/** 形のある部品か。光のにじみ・灯り・天面への映り込みは、すり抜けて見えてよい。映り込みは setTheme が印を付けるので、そのあとで見る */
const tangible = ({ geometry, material }: Mesh): boolean => {
  const m = [material].flat()[0] as Material; // シルバーのカバーの壁は、面ごとに材質を分けている
  return geometry.type !== 'PlaneGeometry' && m.depthFunc === LessEqualDepth && (m.name === 'fibre' || !(m instanceof ShaderMaterial && m.transparent));
};
/** 三角形 s と t が、gap より近くにあるか、突き抜けている点。離れていれば null */
function touch(s: Tri, t: Tri, gap: number): Vector3 | null {
  for (const [p, q] of [[s, t], [t, s]]) for (let i = 0; i < 3; i++) {
    const a = p[i], b = p[(i + 1) % 3];
    if (tri.set(...q).closestPointToPoint(a, u).distanceTo(a) < gap) return u;
    ray.origin.copy(a); ray.direction.subVectors(b, a).normalize();
    if (ray.intersectTriangle(...q, false, u) && u.distanceTo(a) < a.distanceTo(b)) return u;
  }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (e1.set(s[i], s[(i + 1) % 3]).distanceSqToLine3(e2.set(t[j], t[(j + 1) % 3]), u, w) < gap * gap) return u;
  return null;
}
/** 部品を、面がひとつながりの所ごとに分ける */
function lumps(kit: Kit, meshes: Part[]): Lump[] {
  const places = (o: Part): Matrix4[] => {
    const many = o as Mesh as InstancedMesh;
    return many.isInstancedMesh ? Array.from({ length: many.count }, (_, i) => { many.getMatrixAt(i, m4); return o.matrixWorld.clone().multiply(m4); }) : [o.matrixWorld];
  };
  return meshes.flatMap((o) => places(o).flatMap((place) => {
    let own: Object3D = o; while (own.parent !== kit.body) own = own.parent!;
    const p = o.geometry.attributes.position, ix = o.geometry.index, n = (ix ?? p).count, ids = new Map<string, number>(), root: number[] = [], at: Vector3[] = [], of: number[] = [], out = new Map<number, Lump>();
    const find = (i: number): number => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
    for (let i = 0; i < n; i++) {
      const v = new Vector3().fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(place), key = `${Math.round(v.x * 100)},${Math.round(v.y * 100)},${Math.round(v.z * 100)}`;
      if (!ids.has(key)) { ids.set(key, at.length); root.push(at.length); at.push(v); }
      of.push(ids.get(key)!);
      root[find(of[i])] = find(of[i - (i % 3)]);
    }
    for (let i = 0; i < n; i += 3) {
      const t: Tri = [at[of[i]], at[of[i + 1]], at[of[i + 2]]], r = find(of[i]);
      if (tri.set(...t).getArea() < 1e-6) continue;
      if (!out.has(r)) out.set(r, { mesh: o, own, glass: o.material.transparent && o.material.name !== 'fibre', box: new Box3(), tris: [] });
      const box = new Box3().setFromPoints(t).expandByScalar(GAP / 2), lump = out.get(r)!;
      lump.box.union(box); lump.tris.push({ t, box });
    }
    return [...out.values()];
  }));
}
/** 塊 a と b の触れ合い。hold=支え合っている、hit=ぶつかっている。回る部品を支えられるのは、軸のそばで触れる物と、下から載せる物だけ */
function meet(a: Lump, b: Lump, turning: Turning): { hold: boolean; hit: boolean } {
  const got = { hold: false, hit: false }, [p, q] = [a, b].map((x) => turning.get(x.own)), [on, under] = p ? [a, b] : [b, a];
  if (!a.box.intersectsBox(b.box)) return got;
  const firm = a.own === b.own || !(p || q) || (!(p && q) && Math.abs(on.box.min.y - under.box.max.y + GAP) < NEAR * 3);
  const meshed = p && q && (p !== q || a.own.position.y === b.own.position.y); // 歯の噛み合いは、支えでも衝突でもない
  const central = (x: Lump, at: Vector3): boolean => { const c = x.own.position, axis = turning.get(x.own); return !axis || Math.hypot(axis === 'x' ? at.y - c.y : at.x - c.x, at.z - c.z) < 9.5; };
  const near = b.tris.filter((y) => y.box.intersectsBox(a.box));
  for (const x of a.tris) if (x.box.intersectsBox(b.box)) for (const y of near) {
    const at = x.box.intersectsBox(y.box) && touch(x.t, y.t, firm ? NEAR : GAP);
    if (!at) continue;
    if (firm) return { hold: true, hit: false };
    if (central(a, at) && central(b, at)) got.hold ||= !!touch(x.t, y.t, NEAR); else if (!meshed) got.hit = true;
    if (got.hold && got.hit) return got;
  }
  return got;
}
/** from（書かなければ、ガラスの箱）から、支えになる触れ合いをたどって届く塊 */
function reach(all: Lump[], turning: Turning, from = all.filter((x) => x.glass && x.box.getSize(u).x > 400)) {
  const held = new Set(from), todo = [...held];
  while (todo.length) { const a = todo.pop()!; for (const b of all) if (!held.has(b) && meet(a, b, turning).hold) { held.add(b); todo.push(b); } }
  return held;
}
/** a と b の三角形が、gap より近い所 */
function* contacts(a: Lump, b: Lump, gap: number): Generator<Vector3> {
  const near = b.tris.filter((y) => y.box.intersectsBox(a.box));
  for (const x of a.tris) if (x.box.intersectsBox(b.box)) for (const y of near) { const at = x.box.intersectsBox(y.box) && touch(x.t, y.t, gap); if (at) yield at; }
}
/** 管の両端の口。まわりに三角形が 3 枚しか無い頂点の、2 つの輪 */
function mouths({ tris }: Lump): Vector3[][] {
  const count = new Map<Vector3, number>(); for (const { t } of tris) for (const p of t) count.set(p, (count.get(p) ?? 0) + 1);
  const rim = [...count.keys()].filter((p) => count.get(p) === 3), first = (p: Vector3) => p.distanceTo(rim[0]) < PLUG;
  return [rim.filter(first), rim.filter((p) => !first(p))];
}
const where = ({ mesh, box }: Lump): string => `${mesh.geometry.type} #${mesh.material.color?.getHexString() ?? mesh.material.name} (${box.getCenter(new Vector3()).toArray().map((v) => v.toFixed(1))})`;

/** ひげぜんまい */
const coilOf = (kit: Kit) => kit.body.children.find((o) => (o as Part).geometry?.type === 'TubeGeometry') as Mesh<TubeGeometry, MeshStandardMaterial>;

test('skeleton: 足から針先まで、動いている間も、どの部品も隙間なく支えられ、回る部品はどこにもぶつからない', () => {
  const { model, kit, meshes } = make('skeleton');
  const pose = (angle: number, t: number) => { model.spin!(angle); kit.platter.rotation.y = -angle; model.tick!(t, 1); kit.body.updateMatrixWorld(true); };
  pose(0.7, 0.2);
  const turning: Turning = new Map(kit.body.children.filter((o) => o.rotation.x || o.rotation.y).map((o) => [o, o.rotation.x ? 'x' : 'y']));
  assert.ok(turning.size >= 25, '盤・歯車 20 枚・冠歯車・はずみ車・調速機・テンプ');
  const hair = coilOf(kit);
  const parts = meshes.filter(tangible);
  for (const [angle, t] of [[0, 0], [1.3, 0.2273], [4, 0.6818]]) { // ばねが、いちばん巻いたときと、いちばんほどけたときも
    pose(angle, t);
    const all = lumps(kit, parts); // 塊の箱は、GAP の半分だけ広げてある
    assert.ok(Math.abs(Math.min(...all.map((x) => x.box.min.y)) + GAP / 2) < NEAR, '足が机（高さ 0）に載っていない');
    assert.deepEqual(all.filter((x) => x.box.min.y + GAP / 2 < FOOT - NEAR && x.box.max.y - GAP / 2 > FOOT + NEAR).map(where), [], `${t} 秒: 箱の底を突き抜けている`);
    const held = reach(all, turning);
    assert.deepEqual(all.filter((x) => !held.has(x)).map(where), [], `${t} 秒: 宙に浮いている`);
    const solid = all.filter((x) => !x.glass), moving = solid.filter((x) => turning.has(x.own));
    for (const a of moving) for (const b of solid) assert.ok(!meet(a, b, turning).hit, `${t} 秒: ${where(a)} が ${where(b)} にぶつかる`);
    // はずみ車とテンプの長い軸は、上の端も下の端も、その軸が無くても支えられている部品で受ける
    const tall = [...turning].filter(([o, axis]) => o instanceof Group && axis === 'y' && o !== kit.platter).map(([o]) => o);
    assert.equal(tall.length, 2);
    for (const { position: c } of tall) {
      const axle = solid.find((x) => { const { min, max } = x.box; return Math.hypot((min.x + max.x) / 2 - c.x, (min.z + max.z) / 2 - c.z) < 0.1 && min.y < c.y - 10 && max.y > c.y + 5; })!;
      const props = [...reach(all.filter((x) => x !== axle), turning)].filter((x) => meet(axle, x, turning).hold).map((x) => x.box);
      assert.ok(props.some((b) => b.max.y < axle.box.min.y + 4) && props.some((b) => b.min.y > axle.box.max.y - 5), `(${c.x.toFixed()}, ${c.z.toFixed()}) の軸の端が、受けられていない`);
    }
    // ひげぜんまいは、テンプと、動かないひげ持ちの、両方につながる
    const coil = all.find((x) => x.mesh === hair)!, touching = solid.filter((x) => x !== coil && meet(coil, x, turning).hold);
    assert.deepEqual([...new Set(touching.map((x) => turning.has(x.own)))].sort(), [false, true], `${t} 秒: ひげぜんまいの端が離れている`);
  }
});

test('skeleton: 光ファイバーは、両端だけを光源の箱と口金に差し込み、途中では、柱・受け・歯車・ガラスにも、互いにも触れない', () => {
  const { kit, meshes } = make('skeleton');
  kit.yaw.rotation.y = -REST; kit.body.updateMatrixWorld(true); // アームは置き台の上。回る部品との隙間は、上のテストが角度を変えて確かめる
  const all = lumps(kit, meshes.filter(tangible)), still: Turning = new Map();
  const fibres = all.filter((x) => x.mesh.material.name === 'fibre'), others = all.filter((x) => !fibres.includes(x)), firm = reach(others, still);
  assert.equal(fibres.length, 5, '箱の中の 4 本と、アームの芯');
  assert.deepEqual(others.filter((x) => !firm.has(x)).map(where), [], '光ファイバーだけで支えられている部品がある');
  for (const a of fibres) {
    const ends = mouths(a);
    for (const b of all) if (b !== a) for (const p of contacts(a, b, GAP)) assert.ok(others.includes(b) && ends.flat().some((q) => q.distanceTo(p) < PLUG), `${where(a)} が、${where(b)} に触れる (${p.toArray().map((v) => v.toFixed(1))})`);
    for (const end of ends) assert.ok(others.some((b) => !b.glass && end.every((p) => b.box.containsPoint(p)) && meet(a, b, still).hold), `${where(a)} の端 (${end[0].toArray().map((v) => v.toFixed(1))}) が、口金に納まっていない`);
  }
});

test('skeleton: ひげぜんまいは、外側の端が動かず、内側の端がテンプと一緒に回る。途中は、伸びも触れ合いもしない', () => {
  const { model, kit } = make('skeleton');
  const hair = coilOf(kit), p = hair.geometry.attributes.position as BufferAttribute, { tubularSegments: n, radialSegments: r, radius } = hair.geometry.parameters;
  /** 芯の線。テンプの軸から見た [x, z] の並び */
  const line = (t: number, k: number) => { model.tick!(t, k); hair.updateMatrix(); return Array.from({ length: n + 1 }, (_, i) => { u.set(0, 0, 0); for (let j = 0; j < r; j++) u.add(w.fromBufferAttribute(p, i * (r + 1) + j)); u.divideScalar(r).applyMatrix4(hair.matrix).sub(hair.position); return [u.x, u.z]; }); };
  const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]), long = (c: number[][]) => c.slice(1).reduce((sum, q, i) => sum + far(q, c[i]), 0);
  const rest = line(0, 0), away = Math.hypot(...rest[n]), balance = kit.body.children.find((o) => o instanceof Group && Math.hypot(o.position.x - hair.position.x, o.position.z - hair.position.z) < 1e-6)!;
  assert.ok(away > 3 * Math.hypot(...rest[0]), '外側の端が、内側の端より外にある');
  let swing = 0;
  const seen = p.version;
  for (let t = 0; t < 1; t += 1 / 60) {
    const now = line(t, 1), turned = balance.rotation.y;
    assert.ok(far(now[n], rest[n]) < 0.01, `${t.toFixed(2)} 秒: 外側の端が ${far(now[n], rest[n]).toFixed(2)}mm 動いた`);
    u.set(rest[0][0], 0, rest[0][1]).applyAxisAngle(new Vector3(0, 1, 0), turned); assert.ok(far(now[0], [u.x, u.z]) < 0.01, `${t.toFixed(2)} 秒: 内側の端が、テンプからずれた`);
    assert.ok(Math.abs(long(now) / long(rest) - 1) < 0.015, `${t.toFixed(2)} 秒: 針金が伸び縮みした ${long(now)}`);
    for (let i = 0; i <= n; i++) for (let j = i + 6; j <= n; j++) assert.ok(far(now[i], now[j]) > radius * 2.5, `${t.toFixed(2)} 秒: 巻きどうしが触れる`);
    swing = Math.max(swing, Math.abs(turned));
  }
  assert.ok(swing > 2, 'テンプが振れている');
  assert.ok(p.version > seen, '動かした形を、描画に知らせている');
  assert.deepEqual(line(1.3, 0), rest, '止まったら、元の形に戻る');
});

/* ---------- 全機種: 机に載っているか。動く部品が、動く範囲のどこかで、ガラスや動かない部品にぶつからないか ---------- */
const TAU = Math.PI * 2, UP = new Vector3(0, 1, 0), wrap = (a: number) => a - TAU * Math.round(a / TAU);
const inside = (o: Object3D | null, g: Object3D): boolean => { while (o && o !== g) o = o.parent; return !!o; };
/** 三角形の束を箱で包んだ木。枝は、要るときに半分へ割る。1 枚になったら、その 1 枚を、長い辺の真ん中で割る */
function tree(list: Tri[]): Branch {
  const box = new Box3().setFromPoints(list.flat()), size = box.getSize(new Vector3());
  let kids: Branch[] | undefined;
  return { box, long: size.length(), one: list.length === 1 && list[0], get kids() { return kids ??= halves(list, size).map(tree); } };
}
function halves(list: Tri[], size: Vector3): Tri[][] {
  if (list.length > 1) {
    const k = size.x > Math.max(size.y, size.z) ? 'x' : size.y > size.z ? 'y' : 'z', at = (t: Tri) => t[0][k] + t[1][k] + t[2][k], row = list.toSorted((s, t) => at(s) - at(t));
    return [row.slice(0, row.length >> 1), row.slice(row.length >> 1)];
  }
  const [t] = list, edge = [0, 1, 2].map((i) => t[i].distanceTo(t[(i + 1) % 3])), i = edge.indexOf(Math.max(...edge)), a = t[i], b = t[(i + 1) % 3], c = t[(i + 2) % 3], mid = a.clone().lerp(b, 0.5);
  return [[[a, mid, c]], [[mid, b, c]]];
}
/**
 * 部品 o が、軸 axis のまわりを、いまの姿から angle だけ戻る間に、一緒に動く塊 mine と、止まっている塊 rest とが、GAP より近づく組。
 * 角度を刻んで試すと、刻みの間を見落とす。軸からの半径・高さ・方位の範囲どうしを比べて、重なりうる所だけを 1 mm より細かく割る。
 * 軸から hub までは軸受けなので、触れてよい。どちらかがガラスなら、2 mm まで
 */
function sweep({ o, axis, angle }: Move, mine: Lump[], rest: Lump[], hub: number): string[] {
  const up = axis.clone().transformDirection(o.parent!.matrixWorld), upright = new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(UP, up)).setPosition(o.getWorldPosition(new Vector3())).invert(); // 軸を縦に立てた座標へ
  interface Span { near: number; far: number; low: number; top: number; mid: number; half: number }
  const seen = new Map<Branch, Span>(), box = new Box3();
  const span = (n: Branch): Span => {
    if (!seen.has(n)) {
      const { min, max } = box.copy(n.box).applyMatrix4(upright), mid = Math.atan2(min.x + max.x, min.z + max.z), near = Math.hypot(Math.max(0, min.x, -max.x), Math.max(0, min.z, -max.z));
      const half = near ? Math.max(...[min.x, max.x].flatMap((x) => [min.z, max.z].map((z) => Math.abs(wrap(Math.atan2(x, z) - mid))))) : Math.PI;
      seen.set(n, { near, far: Math.hypot(Math.max(-min.x, max.x), Math.max(-min.z, max.z)), low: min.y, top: max.y, mid, half });
    }
    return seen.get(n)!;
  };
  const meets = (a: Branch, b: Branch, free: number): Vector3 | null => {
    const s = span(a), f = span(b), turn = wrap(f.mid - s.mid + angle / 2); // 動く範囲の真ん中から、重なる角度まで
    if (s.near > f.far + GAP || f.near > s.far + GAP || s.low > f.top + GAP || f.low > s.top + GAP || Math.min(s.far, f.far) < free) return null;
    if (Math.abs(turn) > angle / 2 + s.half + f.half + (s.near > GAP ? Math.asin(GAP / s.near) : Math.PI)) return null;
    const fine = Math.max(0.05, Math.min(1, s.near / 4, f.near / 4));
    if (a.long < fine && b.long < fine && a.one && b.one) {
      const inner = Math.abs(turn) + s.half + f.half < angle / 2; // 範囲の内なら、必ずすれ違うので、半径と高さだけを比べる。端のあたりは、いちばん重なる角度まで動かした姿で比べる
      const put = (t: Tri, by: number) => t.map((p) => { const q = p.clone().applyMatrix4(upright); return inner ? q.set(Math.hypot(q.x, q.z), q.y, 0) : q.applyAxisAngle(UP, by); }) as Tri;
      return touch(put(a.one, MathUtils.clamp(turn, -angle / 2, angle / 2) - angle / 2), put(b.one, 0), GAP) && b.box.getCenter(new Vector3());
    }
    for (const [p, q] of a.long > b.long ? a.kids.map((k) => [k, b] as const) : b.kids.map((k) => [a, k] as const)) { const at = meets(p, q, free); if (at) return at; }
    return null;
  };
  const treeOf = (x: Lump) => x.tree ??= tree(x.tris.map(({ t }) => t)), hits: string[] = [], move = `${o.id} ${angle}`;
  for (const a of mine) for (const b of rest) {
    const met = a.met ??= new Map<Lump, string>(); // 塊は、姿が変わると別の物になる。同じ動きで同じ相手と、2 度は比べない
    if (met.get(b) === move) continue;
    met.set(b, move);
    if (Math.abs(up.y) > 1 - 1e-9 && Math.abs(a.box.min.y - b.box.max.y + GAP) < NEAR * 3) continue; // 下から載せている
    const at = meets(treeOf(a), treeOf(b), a.glass || b.glass ? Math.min(hub, 2) : hub);
    if (at) hits.push(`${where(a)} が ${where(b)} の (${at.toArray().map((v) => v.toFixed(1))}) に触れる`);
  }
  return hits;
}

for (const name of DECK_IDS) test(`${name}: 机に隙間なく載り、動く部品は、動く範囲のどこでも、ガラスにも動かない部品にもぶつからない`, () => {
  const { model, kit, meshes } = make(name), nodes: Object3D[] = [], cut = new Map<Part, { place: Matrix4; list: Lump[] }>(), moved = new Set<Object3D>();
  kit.body.traverse((o) => nodes.push(o));
  /** いまの姿の、全部の塊。動いていない部品は、前に切り分けた物を使い回す */
  const parts = () => meshes.filter(tangible).flatMap((o) => { if (!cut.get(o)?.place.equals(o.matrixWorld)) cut.set(o, { place: o.matrixWorld.clone(), list: lumps(kit, [o]) }); return cut.get(o)!.list; });
  /** act で向きの変わる部品 */
  const turned = (act: () => void): Move[] => {
    const was = nodes.map((o) => o.quaternion.clone()); act(); kit.body.updateMatrixWorld(true);
    return nodes.flatMap((o, i) => { const q = o.quaternion.clone().multiply(was[i].invert()), s = Math.hypot(q.x, q.y, q.z) * (Math.sign(q.w) || 1); return Math.abs(s) < 1e-9 ? [] : [{ o, axis: new Vector3(q.x, q.y, q.z).divideScalar(s), angle: 2 * Math.atan2(Math.abs(s), Math.abs(q.w)) }]; });
  };
  /** movers が動く間、ほかの部品は止まっている */
  const check = (title: string, movers: Move[], hub = 9.5) => {
    const all = parts(), rest = all.filter((x) => !movers.some(({ o }) => inside(x.mesh, o)));
    for (const g of movers) { moved.add(g.o); assert.deepEqual(sweep(g, all.filter((x) => inside(x.mesh, g.o)), rest, hub), [], title); }
  };
  /** 腕の向き・針の高さ・カバーの開き。deck.ts と同じ動かし方 */
  const pose = (yaw: number, lift: number, lid: number) => { kit.yaw.rotation.y = -yaw; kit.arm.rotation.x = -LIFT * lift; kit.lever.rotation.x = -0.12 - 0.5 * lift; model.lid?.(lid); kit.body.updateMatrixWorld(true); };

  type Pose = Parameters<typeof pose>;
  const round = turned(() => { kit.platter.rotation.y = -0.7; model.spin?.(0.7); model.tick?.(0.2, 1); }).map((g) => ({ ...g, angle: TAU * 4 })); // 何周もするので、どの方位も範囲の内に入る
  for (const to of [[REST, 1, 0], [LEAD_IN, 0, 0], [RUN_OUT, 0, 1]] as Pose[]) { pose(...to); check('回る部品が 1 周する間', round); }
  for (const [title, from, to, hub] of [
    ['腕を上げて、置き台から内周まで', [REST, 1, 0], [RUN_OUT, 1, 0]],
    ...[1, 0.5, 0].map((lift) => ['カバーを閉じて、外周から内周まで', [LEAD_IN, lift, 1], [RUN_OUT, lift, 1]]),
    ...[LEAD_IN, RUN_OUT].map((yaw) => ['カバーを閉じて、腕の上げ下げ', [yaw, 0, 1], [yaw, 1, 1]]),
    ...[[REST, 1], [LEAD_IN, 0], [LEAD_IN, 1], [RUN_OUT, 0], [RUN_OUT, 1]].map((arm) => ['カバーの開け閉め', [...arm, 0], [...arm, 1], 2]),
  ] as [string, Pose, Pose, number?][]) { pose(...from); check(title, turned(() => pose(...to)), hub); }
  assert.ok([kit.platter, kit.yaw, kit.arm, kit.lever].every((o) => moved.has(o)), '盤・腕・レバーを、動かして確かめていない');

  const all = parts(), low = (x: Lump) => x.box.min.y + GAP / 2; // 塊の箱は、GAP の半分だけ広げてある
  assert.ok(all.some((x) => Math.abs(low(x)) < NEAR), '足が机（高さ 0）に載っていない');
  assert.deepEqual(all.filter((x) => low(x) < 4 && Math.abs(low(x)) > NEAR).map(where), [], '机から浮いているか、机に潜っている');
  if (name === 'halo') return; // 盤も光のピックアップも、宙に浮く
  const still: Turning = new Map(), of = (g: Object3D) => all.filter((x) => inside(x.mesh, g)), wide = (x: Lump) => x.box.max.x - x.box.min.x, tip = kit.arm.localToWorld(new Vector3(0, -TIP_DROP, REACH));
  for (const [what, g, from] of [['盤座の縁', kit.platter, of(kit.platter).toSorted((a, b) => wide(b) - wide(a)).slice(0, 1)], ['針先', kit.yaw, of(kit.yaw).filter((x) => x.box.containsPoint(tip))]] as [string, Object3D, Lump[]][]) {
    const held = reach(of(g), still, from);
    assert.ok(all.some((x) => !inside(x.mesh, g) && [...held].some((a) => meet(a, x, still).hold)), `${what}から軸受けまで、ひとつながりでない`);
  }
});
