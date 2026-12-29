import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { InstancedMesh, Light, Mesh, Raycaster, Vector3, type BufferGeometry, type Material, type MeshStandardMaterial, type Object3D } from 'three';
import { demoLibrary } from '../src/core/demo.ts';
import { check, DECK_IDS } from '../src/core/prefs.ts';
import { select, NO_FILTER, toItem } from '../src/core/query.ts';
import { splitLabel } from '../src/core/text.ts';
import { GENRES, type Item } from '../src/core/types.ts';
import { crates, dialMarks } from '../src/record/crates.ts';
import { AISLE, apart, mod, standing } from '../src/record/layouts.ts';
import { ARM_END, createKit, HEAD, LEAD_IN, PIVOT, REACH, RUN_OUT, SPINDLE, sPipe, TIP_DROP, type ThemeName } from '../src/record/decks/kit.ts';
import { DECKS } from '../src/record/decks/index.ts';
import { ARM_POINTS, createDisc, LABEL_R } from '../src/record/disc.ts';
import { CASE } from '../src/record/shared.ts';
import './canvas.ts';

const demo = demoLibrary();
const items = demo.books.map((book) => toItem(book, demo.notes.get(book.id)));

test('最初の画面は 3D の棚。書斎を既定にしていた版の設定からも一度だけ 3D で始まり、選び直した画面は残る', () => {
  assert.equal(check({}).view, 'record');
  assert.equal(check({ view: 'study', theme: 'wood' }).view, 'record');
  assert.equal(check({ view: 'study', deck: 'halo' }).view, 'study');
  const broken = check({ view: 'attic', deck: 'gramophone', sound: 'loud' } as never);
  assert.deepEqual([broken.view, broken.deck, broken.sound], ['record', 'walnut', true]);
  assert.equal(check({ sound: false }).sound, false);
});

test('ジャンルの箱: 先頭は全部の本で、1 冊も無いジャンルの箱は並ばない。本を移せば、その箱が現れる', () => {
  const boxes = crates(items);
  assert.deepEqual(boxes.map(({ key }) => key), ['all', ...GENRES.map(({ id }) => id)]);
  assert.equal(boxes.slice(1).reduce((sum, box) => sum + box.items.length, 0), items.length);
  assert.ok(boxes.slice(1).every(({ key, items: list }) => list.every((item) => item.genre === key)));
  const keys = (list: Item[]) => crates(list).map(({ key }) => key);
  const few = items.filter(({ genre }) => genre === 'novel' || genre === 'tech');
  assert.deepEqual(keys(few), ['all', 'novel', 'tech']);
  const moved = few.map((item, i) => (i ? item : { ...item, genre: 'sf' as const }));
  assert.deepEqual(keys(moved), ['all', 'novel', 'sf', 'tech'], '本人がジャンルを変えた瞬間に、空だった箱が現れる');
  assert.deepEqual(keys([{ ...few[0]!, genre: 'none' }]), ['all', 'none'], '未分類の箱も、本があるときだけ');
  assert.deepEqual(keys([]), ['all'], '合う本が 1 冊も無くても、壊れない');
});

test('木箱の通路: 箱が多ければ輪につなぎ、少なければ 1 列に並べて、同じ箱を 2 か所に見せない', () => {
  const places = (at: number, n: number) => Array.from({ length: AISLE.side * 2 + 1 }, (_, i) => at - AISLE.side + i).filter((slot) => standing(slot, n)).map((slot) => mod(slot, n));
  for (let n = 1; n <= GENRES.length + 2; n++) for (let at = 0; at < n; at++) {
    const seen = places(at, n);
    assert.equal(new Set(seen).size, seen.length, `${n} 個の箱の ${at} 番目`);
    assert.ok(seen.includes(at));
  }
  assert.deepEqual(places(0, 3), [0, 1, 2]);
  assert.deepEqual([apart(0, 10, 11), apart(0, 2, 3), apart(2, 0, 3)], [-1, 2, -2], '輪なら近いほうへ回り、1 列なら端から端まで動く');
});

test('目盛り: 登録順は切りのよい番号、ほかは並びの区切り目に名前が付く', () => {
  const marks = (sort: Parameters<typeof dialMarks>[1], list = select(items, { ...NO_FILTER, sort, desc: false }, [])) => dialMarks(list, sort);
  assert.deepEqual(marks('added').slice(0, 3), [[0, '1'], [19, '20'], [39, '40']]);
  assert.deepEqual(marks('title').map(([, name]) => name).slice(0, 4), ['あ', 'か', 'さ', 'た']);
  assert.deepEqual(marks('fav').map(([, name]) => name), ['★', '☆']);
  assert.deepEqual(marks('status').map(([, name]) => name), ['読書中', '未読', '読了']);
  const list = [{ ...items[0], pages: 90 }, { ...items[0], pages: 250 }, { ...items[0], pages: 299 }, { ...items[0], pages: 0 }] as Item[];
  assert.deepEqual(marks('pages', list), [[0, '0'], [1, '200'], [3, '未取得']]);
  for (const sort of ['added', 'title', 'author', 'pages', 'rating', 'fav', 'status'] as const) assert.deepEqual(marks(sort, []), []);
});

test('書名の後ろの文庫名だけを、レーベルとして分ける', () => {
  assert.deepEqual(splitLabel('架空の灯台 (架空文庫)'), { title: '架空の灯台', label: '架空文庫' });
  assert.deepEqual(splitLabel('架空の灯台（架空新書）（上）'), { title: '架空の灯台（上）', label: '架空新書' });
  assert.deepEqual(splitLabel('架空の灯台（上）'), { title: '架空の灯台（上）', label: '' });
  assert.deepEqual(splitLabel('（架空文庫）'), { title: '（架空文庫）', label: '' }, '書名が空にはならない');
});

test('プレーヤーは 5 機種。どれにも名前・説明・夜と昼の配色があり、実在のブランド名は描かない', () => {
  assert.deepEqual(Object.keys(DECKS), [...DECK_IDS]);
  for (const [name, { label, note, palette }] of Object.entries(DECKS)) {
    assert.ok(label && label.length <= 6 && note, `${name}: スマホで 5 つ並ぶ長さ`);
    // 部屋の灯りは、書かなければ deck.ts の既定に戻る。機種の色は、片方のテーマにしか無いと前のテーマの色が残る
    const own = (colours: object) => Object.keys(colours).filter((key) => !['key', 'keyI', 'env', 'shadow', 'ao', 'lamp'].includes(key)).sort();
    assert.deepEqual(own(palette.light), own(palette.dark), name);
  }
  const folder = new URL('../src/record/decks/', import.meta.url);
  assert.doesNotMatch(readdirSync(folder).map((file) => readFileSync(new URL(file, folder), 'utf8')).join(), /technics|eureka|jbl|sl-?1200/i);
});

test('アームは、軸から 215mm 離れた盤に 230mm の腕で届き、パイプの終わりがヘッドシェルの付け根に合う', () => {
  assert.ok(Math.abs(Math.hypot(PIVOT.x - SPINDLE.x, PIVOT.z - SPINDLE.z) - 215) < 0.5);
  assert.ok(Math.abs(Math.hypot(ARM_END.x - 44 * Math.sin(HEAD), ARM_END.z + 44 * Math.cos(HEAD)) - REACH) < 1e-9);
  assert.ok(sPipe().getPointAt(1).distanceTo(ARM_END) < 1e-6);
});

test('針先は、外周から内周まで、同じ高さで、行き戻りせずに溝をたどる。ラベルには乗らない', () => {
  const kit = createKit(), tip = new Vector3(0, -TIP_DROP, REACH);
  const at = Array.from({ length: 201 }, (_, i) => {
    kit.yaw.rotation.y = -(LEAD_IN + ((RUN_OUT - LEAD_IN) * i) / 200);
    kit.arm.rotation.x = 0;
    kit.body.updateMatrixWorld(true);
    const { x, y, z } = kit.arm.localToWorld(tip.clone());
    return { y, r: Math.hypot(x - SPINDLE.x, z - SPINDLE.z) };
  });
  for (let i = 1; i < at.length; i++) {
    const step = at[i - 1]!.r - at[i]!.r;
    assert.ok(step > 0.25 && step < 0.45, `${i / 2}% の所で ${step}mm 進む`); // 経った時間が、そのまま針の位置で読める
    assert.ok(Math.abs(at[i]!.y - at[0]!.y) < 1e-6);
  }
  assert.ok(at[0]!.r < 150 && at.at(-1)!.r > (LABEL_R * 150) / CASE.R, '盤の縁とラベルの間に収まる');
});

// 画面なしで組み立てて、演出（stage.ts）との約束を確かめる
// 盤の上面は SPINDLE の高さ、下面は盤の厚みぶん下。台の天面は、真上から光線を落として測る
const disc = createDisc().mesh.geometry;
disc.computeBoundingBox();
const [underside, face] = [disc.boundingBox!.min.z, disc.boundingBox!.max.z].map((z) => SPINDLE.y + (z * 150) / CASE.R) as [number, number];

for (const name of DECK_IDS) test(`${name}: 灯り・重さ・動きが、どの機種でも同じ約束を守る`, () => {
  const { build, palette } = DECKS[name];
  const kit = createKit(), model = build(kit);
  const light = (theme: ThemeName) => ({ env: 1, shadow: 0.5, ao: 0.5, key: '#fff', keyI: 135, ...palette[theme] }) as Parameters<typeof model.setTheme>[0];
  const meshes: Mesh<BufferGeometry, Material | Material[]>[] = [];
  kit.body.traverse((part) => {
    assert.ok(!(part instanceof Light), '灯りの数が変わると、画面中のシェーダが作り直しになる');
    if (part instanceof Mesh) meshes.push(part);
  });
  const materials = (mesh: Mesh) => [mesh.material].flat();
  assert.ok(model.toggle.length && model.toggle.every((part) => part instanceof Mesh), '本体の再生ボタンが押せる');
  if (model.points) assert.equal(model.points.length, ARM_POINTS);
  const triangles = meshes.reduce((sum, mesh) => sum + ((mesh.geometry.index ?? mesh.geometry.attributes.position!).count / 3) * (mesh instanceof InstancedMesh ? mesh.count : 1), 0);
  assert.ok(triangles < 150000 && meshes.length < 160, `三角形 ${triangles}、部品 ${meshes.length}`);
  assert.ok(!meshes.some((mesh) => materials(mesh).some((material) => 'transmission' in material && material.transmission)), 'transmission は画面をもう一度描くので使わない');

  const pose = () => { kit.body.updateMatrixWorld(true); return meshes.flatMap((mesh) => [...mesh.matrixWorld.elements]); };
  const run = (theme: ThemeName, k: number, angle: number, t: number) => {
    model.setTheme(light(theme), theme);
    model.power?.(k, light(theme));
    model.spin?.(angle);
    model.tick?.(t, k);
    model.lid?.(k);
    model.needle?.({ x: 60, z: 90, r: 143, lift: 1 - k });
  };
  for (const theme of ['dark', 'light', 'dark'] as const) for (const k of [0, 0.5, 1]) {
    run(theme, k, k * 3, k * 7);
    assert.ok(pose().every(Number.isFinite), `${theme} ${k}: 位置が壊れている`);
  }
  run('dark', 1, Math.PI * 2 - 1e-6, 5);
  const before = pose();
  run('dark', 1, 0, 5);
  const after = pose();
  assert.ok(Math.max(...before.map((v, i) => Math.abs(v - after[i]!))) < 0.02, 'プラッターの 1 周の継ぎ目で部品が飛ぶ');
  model.tick?.(9.3, 0);
  assert.ok(Math.abs(model.hover ?? 0) < 1e-9, '電源が落ちたら、盤は元の高さに戻る');

  // 盤（半径 150、穴の半径 3.675）が真上から降りてくる道を、部品でふさがない。動かない部品が台の天面とそろうと、ちらつく
  model.lid?.(0);
  model.needle?.({ x: 60, z: 90, r: 143, lift: 1 });
  kit.body.updateMatrixWorld(true);
  const under = (part: Object3D, group: Object3D): boolean => { for (let up: Object3D | null = part; up; up = up.parent) if (up === group) return true; return false; };
  const at = new Vector3();
  for (const mesh of meshes) {
    const turning = under(mesh, kit.platter);
    if (materials(mesh)[0]!.transparent || under(mesh, kit.yaw) || (!turning && mesh instanceof InstancedMesh)) continue; // 光のにじみやガラスは、すり抜けて見えてよい
    const points = mesh.geometry.attributes.position!;
    for (let i = 0; i < points.count; i++) {
      at.fromBufferAttribute(points, i).applyMatrix4(mesh.matrixWorld);
      const far = Math.hypot(at.x - SPINDLE.x, at.z - SPINDLE.z);
      assert.ok(at.y <= underside + (turning ? 1e-3 : -0.1) || (turning ? far < 3.675 : far > 151) || (at.y <= SPINDLE.y && far >= 150), `盤の通り道に部品がある (${at.toArray().map((v) => v.toFixed(1))})`);
    }
  }
});

for (const name of DECK_IDS) test(`${name}: 盤は${name === 'halo' ? '宙に浮き' : '台にぴったり載り'}、針先は盤の上面に届く`, () => {
  const kit = createKit(), model = DECKS[name].build(kit);
  model.needle?.({ x: 0, z: 0, r: 200, lift: 1 }); // 針が上がっている間、アストラルの太陽の光芒は、盤の穴を抜ける大きさに閉じている
  assert.ok(Math.abs(face - SPINDLE.y) < 1e-6, '盤の上面が、針の下りる高さにある');

  const ray = new Raycaster(), down = new Vector3(0, -1, 0);
  /** 軸から r (mm) の所で、盤の下にある物のいちばん高い所 */
  const topAt = (r: number, a: number, solid: boolean): number => {
    kit.body.updateMatrixWorld(true);
    ray.set(new Vector3(SPINDLE.x + r * Math.cos(a), SPINDLE.y + 20, r * Math.sin(a)), down);
    return ray.intersectObjects([kit.platter, ...(solid ? kit.body.children.filter((part) => part !== kit.yaw) : [])], true)
      .find(({ object }) => { const m = [(object as Mesh).material].flat()[0] as MeshStandardMaterial; return solid ? m.depthWrite : !m.alphaMap; })?.point.y ?? 0; // 台は、模様の板を除いて測る。スケルトンのガラスは含める
  };
  const radii = Array.from({ length: 73 }, (_, i) => 5 + i * 2); // 軸のすぐ外から、盤の縁の手前まで
  // 針を下ろしたアームの、いちばん低い所が針先
  const at = new Vector3();
  const tipAt = (yaw: number): number => {
    kit.yaw.rotation.y = -yaw;
    kit.body.updateMatrixWorld(true);
    let tip = Infinity;
    kit.yaw.traverse((part) => {
      if (!(part instanceof Mesh)) return;
      const points = part.geometry.attributes.position!;
      for (let i = 0; i < points.count; i++) {
        at.fromBufferAttribute(points, i).applyMatrix4(part.matrixWorld);
        if (Math.hypot(at.x - SPINDLE.x, at.z - SPINDLE.z) < 150) tip = Math.min(tip, at.y);
      }
    });
    return tip;
  };
  const ends = [LEAD_IN, RUN_OUT]; // 盤の外周と内周
  if (name === 'halo') {
    const sway = [0, 1.5, 4.5].map((t) => { // 揺れの真ん中、上の端、下の端
      model.tick?.(t, 1);
      const hover = model.hover!, gap = underside + hover - Math.max(...radii.map((r) => topAt(r, 0.3, true)));
      assert.ok(gap > 20, `浮いていない (${gap})`);
      for (const tip of ends.map(tipAt)) assert.ok(tip < face + hover && tip > underside + hover, `レーザーの先が、盤の厚みの中に無い (${tip - hover})`);
      return hover;
    });
    assert.ok(sway[0] === 0 && Math.abs(sway[1]! - 2.4) < 1e-6 && Math.abs(sway[2]! + 2.4) < 1e-6, '電源が入ると、上下に揺れる');
    return;
  }
  assert.equal(model.hover ?? 0, 0);
  for (const a of [0.3, 2.5]) {
    const tops = radii.map((r) => topAt(r, a, false));
    const gap = underside - Math.max(...tops);
    assert.ok(Math.abs(gap) < 1e-3, `盤と台の間が ${gap.toFixed(2)} mm。正なら浮き、負ならめり込み`);
    assert.ok(tops.slice(-9).some((y) => Math.abs(underside - y) < 1e-3), '縁の近くでも支えている');
  }
  for (const tip of ends.map(tipAt)) assert.ok(Math.abs(tip - face) < 1e-3, `針先と盤の間が ${(tip - face).toFixed(2)} mm`);
});
