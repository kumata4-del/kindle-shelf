// ウォルナット: 赤みのある濃い木の、角を大きく丸めた箱。黒い縁に光の点が 3 列並ぶプラッターと、つや消し銀の丸いアーム台座
import {
  AdditiveBlending, BufferGeometry, CircleGeometry, Color, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh, MeshBasicMaterial, MeshPhysicalMaterial,
  Object3D, Path, PlaneGeometry, RepeatWrapping, Shape, SRGBColorSpace, TubeGeometry, Vector3, type MeshStandardMaterial, type RGB,
} from 'three';
import { alongZ, ARM_END, box, canvasTexture, cyl, HEAD, lathe, noise2, PIVOT, SEAT, sPipe, SPINDLE, std, TIP_DROP, TOP, turned, type DeckKind, type Kit, type Model, type Profile } from './kit.ts';

const palette = {
  dark: {
    wood: '#eeeaf0', coat: 0.5, silver: '#bccde6', metal: '#cddbf0', gun: '#7a7f8a', dot: '#efe6d6', dotGlow: 0.22, foil: '#e4e6ea', foilGlow: 0.3, icon: 1.15,
    key: '#ffe0b8', keyI: 140, env: 0.9, shadow: 0.62, ao: 0.8, lamp: 1,
  },
  light: {
    wood: '#dfd3d2', coat: 0.3, silver: '#868990', metal: '#bcbfc4', gun: '#6b6d71', dot: '#ffffff', dotGlow: 0.1, foil: '#f4f4f2', foilGlow: 0.1, icon: 0.4,
    key: '#fff6e8', keyI: 135, env: 0.72, shadow: 0.32, ao: 0.46, lamp: 0.2,
  },
};
type Palette = typeof palette.dark;
type Hole = [x: number, z: number, long: number, r: number, across?: boolean];

const CASE = { x: -3, w: 456, d: 362, h: 43, r: 31, edge: 8 }; // 標準より一回り大きい。点の縁が左の端に寄りすぎないため
const RIM = 166;
const DOTS = 219; // 33 1/3 回転を 60fps で見ると、1 コマに 2 目盛りとわずかに進む。点が流れず、ゆっくり動いて見える数
const SKIN_W = 512, SKIN_H = 424; // 木目の 1 枚が覆う範囲 (mm)。天板と、手前の側面までを継ぎ目なしに

/** 木目: 横へ走る細く長い暗い筋。盛り上がりにも使うので、赤の明るさが木の高さになる */
function rosewood() {
  return canvasTexture(1024, 1696, (c, w, h) => {
    const img = c.createImageData(w, h);
    const [A, B, P] = ['#6c4139', '#3b201e', '#170a0a'].map((hex) => new Color(hex).getRGB({} as RGB, SRGBColorSpace)).map((v) => [v.r * 255, v.g * 255, v.b * 255]);
    const bend = new Float32Array(w / 8 + 1);
    for (let j = 0, k = 0; j < h; j++) {
      const z = (j / h) * SKIN_H;
      for (let i = 0; i <= w / 8; i++) {
        const x = (i * 8 / w) * SKIN_W;
        bend[i] = (noise2(x * 0.005, z * 0.011) - 0.5) * 22 + (noise2(x * 0.017 + 9, z * 0.045) - 0.5) * 5;
      }
      for (let i = 0; i < w; i++, k += 4) {
        const x = (i / w) * SKIN_W, n = i >> 3, zz = z + bend[n] + (bend[n + 1] - bend[n]) * ((i & 7) / 8);
        const band = noise2(x * 0.0035 + 3, zz * 0.075), fibre = noise2(x * 0.03, zz * 1.15), fine = noise2(x * 0.055 + 40, zz * 4.4);
        const streak = Math.max(0, noise2(x * 0.03 + 80, zz * 1.7 + 7) * 0.78 + band * 0.26 - 0.6) * 2.7;
        const late = Math.min(1, Math.max(0, band * 0.8 + (fibre - 0.5) * 0.65 + (fine - 0.5) * 0.7));
        const pore = Math.min(0.92, streak * (0.6 + fine * 0.8));
        for (let q = 0; q < 3; q++) img.data[k + q] = (A[q] + (B[q] - A[q]) * late) * (1 - pore) + P[q] * pore;
        img.data[k + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
  });
}

/** 角の丸み R と縁の丸み b が違う板。y は 0 から h。天板の木目が、丸い縁を越えて側面へ続くよう UV を振る */
function slab(w: number, h: number, d: number, R: number, b: number, n = 8, m = 4) {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], index: number[] = [], cx = w / 2 - R, cz = d / 2 - R, q = Math.PI / 2, loop = 4 * (n + 1);
  const put = (x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number) => { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(u / SKIN_W + 0.5, 1 - (v + d / 2) / SKIN_H); };
  for (let j = 0; j < 2 * (m + 1); j++) {
    const top = j > m, f = top ? ((j - m - 1) / m) * q : (j / m - 1) * q;
    const y = (top ? h - b : b) + b * Math.sin(f), out = R - b + b * Math.cos(f), down = top ? b * (q - f) : h - 2 * b + b * (q - f), e = f * (top ? 0.945 : 1);
    for (let k = 0; k < 4; k++) for (let i = 0; i <= n; i++) {
      const a = (k + i / n) * q, nx = Math.sin(a), nz = Math.cos(a), sx = k < 2 ? 1 : -1, sz = k % 3 ? -1 : 1;
      // 手前の面は輪郭に沿って横へ流し、左右の面は天板の木目をそのまま折り下ろす。角ではその間を混ぜる
      const side = sx * (cx + R * (sx > 0 ? a : 4 * q - a)), t = Math.min(1, down / (b * q)) * Math.max(0, nz);
      const u = sx * cx + nx * (R - b + down), v = sz * cz + nz * (R - b + down);
      put(sx * cx + nx * out, y, sz * cz + nz * out, nx * Math.cos(e), Math.sin(e), nz * Math.cos(e), u + (side - u) * t, v + (cz + R - b + down - v) * t);
    }
  }
  for (let j = 0; j < 2 * m + 1; j++) for (let i = 0; i < loop; i++) {
    const a = j * loop + i, e = j * loop + ((i + 1) % loop);
    index.push(a, e, a + loop, e, e + loop, a + loop);
  }
  put(0, h, 0, 0, 1, 0, 0, 0); // 縁の法線は 5 度ほど外へ倒してある。平らな面が一色に沈まず、映り込みがゆるく移ろう
  for (let i = 0, last = (2 * m + 1) * loop; i < loop; i++) index.push(last + i, last + ((i + 1) % loop), last + loop);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3)).setAttribute('normal', new Float32BufferAttribute(nor, 3)).setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return geo.setIndex(index);
}

/** 真上から見た輪郭 [[x, z], …] の板。上の面が y=0 で、下へ厚みを付ける */
function plate(points: [x: number, z: number][], depth: number, bevel: number, holes: Hole[] = []) {
  const shape = new Shape();
  points.forEach(([x, z], i) => (i ? shape.lineTo(x, z) : shape.moveTo(x, z)));
  shape.closePath();
  for (const [x, z, long, r, across] of holes) {
    const p = new Path(), [dx, dz] = across ? [long / 2, 0] : [0, long / 2], a = across ? Math.PI / 2 : Math.PI;
    p.absarc(x - dx, z - dz, r, a, a + Math.PI); p.absarc(x + dx, z + dz, r, a + Math.PI, a + 2 * Math.PI); p.closePath();
    shape.holes.push(p);
  }
  return new ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 8 })
    .rotateX(Math.PI / 2).translate(0, -bevel, 0);
}

function build(kit: Kit): Model<Palette> {
  const { body, platter, yaw, arm, add } = kit;
  const px = PIVOT.x, pz = PIVOT.z;
  const skin = rosewood();
  const mat = {
    wood: new MeshPhysicalMaterial({ map: skin, bumpMap: skin, bumpScale: 1.1, roughness: 0.52, clearcoatRoughness: 0.2 }),
    silver: std({ metalness: 1, roughness: 0.42 }), // つや消し
    metal: std({ metalness: 1, roughness: 0.17 }),
    pipe: std({ metalness: 1, roughness: 0.14, vertexColors: true }),
    gun: std({ metalness: 1, roughness: 0.3 }),
    black: new MeshPhysicalMaterial({ color: '#131316', roughness: 0.42, clearcoatRoughness: 0.22 }),
    rubber: std({ color: '#0b0b0c', roughness: 0.82 }),
    dot: std({ roughness: 0.4, metalness: 0.1 }),
  } as Record<'wood' | 'black', MeshPhysicalMaterial> & Record<'silver' | 'metal' | 'pipe' | 'gun' | 'rubber' | 'dot' | 'dial' | 'icon' | 'fan', MeshStandardMaterial>;

  // 筐体。奥まった黒い台に載せ、箱を床から浮かせて見せる
  add(body, slab(CASE.w, CASE.h, CASE.d, CASE.r, CASE.edge, 20, 8), mat.wood, CASE.x, TOP - CASE.h, 0);
  add(body, slab(CASE.w - 34, TOP - CASE.h + 1, CASE.d - 34, 18, 2), mat.rubber, CASE.x, 0, 0);

  // プラッター
  add(body, cyl(160, 160, 8, 96), mat.rubber, SPINDLE.x, TOP + 1.5, 0, false);
  add(body, cyl(6, 6, 20, 24), mat.metal, SPINDLE.x, 78, 0, false); // 隠れた軸。盤座の芯を下から受ける
  add(platter, turned([[150, 69], [164, 69], [RIM, 70.6], [RIM, 73], [165, 73.6]], 200), mat.metal);
  add(platter, lathe([[165, 73.6], [165, 84.6]], 200), mat.black);
  add(platter, turned([[165, 84.6], [RIM, 85.2], [RIM, 86.4], [164.6, 87.6]], 200), mat.metal);
  const slope: Profile = [[164.6, 87.6], [153.6, 91.2]];
  add(platter, lathe(slope, 200), mat.black, 0, 0, 0, false);
  add(platter, turned([[153.6, 91.2], [153.6, 92.8], [153, 93.4], [151.6, 93.4], [150.6, 92.4], [150.6, 89.6]], 200), mat.metal, 0, 0, 0, false);
  const ribs: Profile = [[151, 89.6]];
  for (let r = 148; r > 60; r -= 6) ribs.push([r, 89.6], [r - 0.7, SEAT], [r - 3.6, SEAT], [r - 4.3, 89.6]);
  add(platter, lathe([...ribs, [54, 89.6], [53, SEAT], [0.1, SEAT]], 128), mat.rubber);
  add(platter, turned([[3.5, 88], [3.5, 102.5], [2.9, 104], [1.6, 104.9], [0, 105.2]], 32), mat.metal);
  const tilt = Math.atan2(slope[1][1] - slope[0][1], slope[0][0] - slope[1][0]);
  const dots = new InstancedMesh(lathe([[1.28, 0], [1, 0.34], [0.01, 0.5]], 14), mat.dot, DOTS * 3);
  const at = new Object3D();
  at.rotation.order = 'YXZ';
  for (let i = 0; i < DOTS * 3; i++) {
    const row = i % 3, a = ((Math.floor(i / 3) + (row % 2) / 2) / DOTS) * Math.PI * 2, r = 155.9 + row * 3.25;
    at.position.set(Math.sin(a) * r, 91.2 - (r - 153.6) * Math.tan(tilt), Math.cos(a) * r);
    at.rotation.set(tilt, a, 0);
    at.updateMatrix();
    dots.setMatrixAt(i, at.matrix);
  }
  dots.receiveShadow = true;
  platter.add(dots);

  // アームの台座: 目盛りの輪と、丸つまみの付いた腕
  add(body, turned([[44, TOP], [45, TOP + 1], [45, TOP + 5], [43.6, TOP + 5.8], [43.6, TOP + 7], [45, TOP + 7.8], [45, TOP + 15], [43.4, TOP + 16.6], [33.4, TOP + 16.6], [32.6, TOP + 15.4]]), mat.silver, px, 0, pz);
  const tickTex = canvasTexture(256, 128, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#23232a';
    for (let i = 0; i < 6; i++) c.fillRect((i + 0.5) * (w / 6) - 3, h - 14 - (i ? 26 : 44), 6, i ? 26 : 44);
  });
  tickTex.wrapS = RepeatWrapping;
  tickTex.repeat.set(12, 1);
  mat.dial = std({ metalness: 1, roughness: 0.46, map: tickTex });
  add(body, lathe([[32.6, TOP + 15.4], [18, TOP + 18.6]], 128), mat.dial, px, 0, pz);
  add(body, turned([[18, TOP + 18.6], [18, TOP + 24], [16.6, TOP + 25.4], [15, TOP + 25.4], [15, 101]]), mat.silver, px, 0, pz);
  add(body, slab(34, 4, 9, 4.4, 1), mat.silver, px + 17, TOP + 19.4, pz + 3).rotation.y = -0.1;
  add(body, turned([[6.6, TOP + 17], [6.6, TOP + 25.4], [5.6, TOP + 26.4], [0, TOP + 26.4]], 48), mat.silver, px + 33, 0, pz + 5);

  // 軸受け: アームをまたぐ黒い翼
  add(yaw, cyl(16, 16, 4, 64), mat.black, 0, -13, 0);
  const yoke = new Group();
  yoke.rotation.y = -0.42;
  yaw.add(yoke);
  add(yoke, plate([[-31, -4.4], [-8, -7], [8, -7], [31, -4.4], [31, 4.4], [8, 7], [-8, 7], [-31, 4.4]], 7, 1.2), mat.black, 0, 16, 0);
  for (const s of [-1, 1]) add(yoke, turned([[4.2, 0], [4.2, 1.6], [3.4, 2.4], [0, 2.4]], 32), mat.silver, s * 16.4, 0, 0).rotation.z = -s * Math.PI / 2;
  const arch = plate([[-15, -10], [15, -10], [16.4, -6], [16.4, 12], [11.6, 12], [11.6, -7.6], [-11.6, -7.6], [-11.6, 12], [-16.4, 12], [-16.4, -6]], 12, 1.2); // 斜めに通る腕が、上げ下げしても脚に触れない幅
  add(yoke, arch.rotateX(-Math.PI / 2).rotateZ(Math.PI).rotateY(Math.PI), mat.black, 0, 1, 6);
  add(yoke, cyl(2.2, 2.2, 34, 20).rotateZ(Math.PI / 2), mat.metal);
  add(yoke, turned([[4, 15.6], [4, 16.8], [3.4, 17.4], [0, 17.4]], 32), mat.metal);
  for (const r of [0.6, 0.6 + Math.PI / 2]) add(yoke, box(4.4, 0.5, 1, 0.2), mat.rubber, 0, 17.4, 0, false).rotation.y = r;

  // 腕: 黒い根元、黒い筋の入った S 字の銀パイプ、黒いおもり
  add(arm, plate([[-4.4, -34], [4.4, -34], [5, 0], [6.6, 50], [-6.6, 50], [-5, 0]], 10.5, 1.4), mat.black, 0, 5.4, 0);
  const RAD = 28, tube = new TubeGeometry(sPipe(), 110, 4.9, RAD);
  const ink = new Float32Array(tube.attributes.position.count * 3).map((_, i) => ([2, 3, 24, 25].includes(Math.floor(i / 3) % (RAD + 1)) ? 0.012 : 1));
  tube.setAttribute('color', new Float32BufferAttribute(ink, 3));
  add(arm, tube, mat.pipe);
  alongZ(add(arm, turned([[0, -64], [14.6, -64], [16.4, -62.4], [14.8, -41], [13.8, -40], [0, -40]], 96), mat.black));
  alongZ(add(arm, lathe([[14.5, -39.4], [14.3, -33.6]], 96), mat.dial));
  alongZ(add(arm, cyl(12.6, 12.6, 8, 64), mat.black, 0, 0, -36.5));
  alongZ(add(arm, turned([[14.3, -33.6], [13.4, -32.6], [12.4, -32.6]], 96), mat.metal));

  // ヘッドシェル
  const head = new Group();
  head.position.copy(ARM_END);
  head.rotation.y = -HEAD;
  arm.add(head);
  alongZ(add(head, turned([[0, -8], [5.4, -8], [6, -7.4], [6, -1.6], [5.4, -1], [5.4, 0], [6, 0.6], [6, 5], [0, 5]], 48), mat.gun));
  const outline: [x: number, z: number][] = [[-7.4, 3], [7.4, 3], [8.4, 5], [8.4, 31], [12.4, 35.5], [12.2, 57], [10.6, 59], [-10.4, 59], [-13, 56], [-12.8, 30], [-8.4, 27.5], [-8.4, 5]];
  const holes: Hole[] = [[0, 10, 6, 2.5, true], [0, 17.2, 6, 2.5, true], [0, 24.4, 6, 2.5, true], [-4.7, 43.5, 8.5, 2.4], [4.7, 43.5, 8.5, 2.4]];
  add(head, plate(outline, 6, 0.9, holes), mat.silver, 0, 4, 0);
  add(head, box(15, 11, 25, 1.4), mat.black, 0, -7.4, 42);
  add(head, box(12, 4, 9, 1), mat.gun, 0, -14.6, 43);
  add(head, cyl(1.1, 0.15, 6, 12), mat.metal, 0, -TIP_DROP + 3, 44);
  const finger = add(head, cyl(0.5, 1.9, 22, 12), mat.silver, 21.5, 3.6, 46);
  finger.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(0.95, 0.2, 0.32).normalize());
  kit.rest({ metal: mat.gun, plate: mat.black, black: mat.black });
  kit.cue({ ...mat, plate: mat.silver });

  // 左手前の操作部
  add(body, turned([[14.4, TOP], [14.4, TOP + 1.4], [13.8, TOP + 2]], 64), mat.gun, -205, 0, 106);
  add(body, turned([[13, TOP], [13, TOP + 9], [11.8, TOP + 10.2], [10.8, TOP + 10.2], [10, TOP + 9.6], [0, TOP + 9]], 64), mat.silver, -205, 0, 106);
  add(body, slab(44, 3.4, 35, 6.5, 1.2), mat.metal, -200, TOP - 1, 147);
  add(body, slab(40.6, 1, 31.6, 5, 0.3), mat.rubber, -200, TOP + 1.8, 147);
  const start = add(body, slab(36.4, 7, 27.4, 4, 1.2), mat.silver, -200, TOP, 147);
  const icon = (green: string, white: string, slash: string) => canvasTexture(384, 256, (c) => {
    c.fillStyle = green; c.beginPath(); c.moveTo(62, 72); c.lineTo(62, 184); c.lineTo(158, 128); c.fill();
    c.fillStyle = white; c.fillRect(262, 84, 22, 88); c.fillRect(300, 84, 22, 88);
    c.strokeStyle = slash; c.lineWidth = 5; c.beginPath(); c.moveTo(188, 172); c.lineTo(234, 84); c.stroke();
  });
  mat.icon = std({
    map: icon('#0f6b33', '#17181b', '#17181b'), emissiveMap: icon('#00e552', '#00e552', '#000'), emissive: '#fff', emissiveIntensity: 0,
    transparent: true, depthWrite: false, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2,
  });
  add(body, new PlaneGeometry(34, 22.7).rotateX(-Math.PI / 2), mat.icon, -200, TOP + 7.15, 147, false);
  add(body, slab(19.5, 1.4, 12.5, 6, 0.4), mat.rubber, -157, TOP - 0.6, 158);
  add(body, slab(16.6, 5, 9.6, 4.6, 1.2), mat.silver, -157, TOP, 158);

  // 手前中央の 2 連。頭は、挽き目が扇のように光る
  const fan = canvasTexture(128, 128, (c) => {
    const g = c.createConicGradient(0.5, 64, 64);
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#fff' : '#8a8c94');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  mat.fan = std({ metalness: 1, roughness: 0.5, map: fan });
  const duo = new Group();
  duo.position.set(30, TOP, 158);
  duo.rotation.y = 0.55;
  body.add(duo);
  add(duo, slab(33, 3, 14.6, 7.2, 1), mat.silver);
  for (const [x, r] of [[-8.8, 5.4], [9.2, 4]]) {
    add(duo, turned([[r, 2], [r, 8], [r - 0.9, 8.9], [0, 8.9]], 48), mat.silver, x);
    add(duo, new CircleGeometry(r - 1, 48).rotateX(-Math.PI / 2), mat.fan, x, 9, 0, false);
  }

  // ピッチフェーダー
  const foil = (w: number, h: number, x: number, z: number, draw: (c: CanvasRenderingContext2D) => void) => {
    const map = canvasTexture(w * 10, h * 10, draw);
    const m = std({ map, emissiveMap: map, metalness: 1, roughness: 0.34, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    add(body, new PlaneGeometry(w, h).rotateX(-Math.PI / 2), m, x, TOP + 0.25, z, false);
    return m;
  };
  const scale = foil(30, 124, 199, 100, (c) => {
    c.fillStyle = '#fff';
    for (let i = 0; i <= 24; i++) {
      const long = i % 6 ? 40 : 70, y = 30 + (i / 24) * 1180;
      for (const s of [-1, 1]) c.fillRect(150 + s * (55 + long / 2) - long / 2, y - 2.5, long, i % 6 ? 4 : 6);
    }
  });
  add(body, slab(6.4, 1.2, 121, 3, 0.5), mat.gun, 199, TOP - 0.5, 100, false);
  add(body, slab(4.4, 1.2, 119, 2, 0.3), mat.rubber, 199, TOP - 0.1, 100, false);
  const grip = new Shape();
  [[-14, 0], [14, 0], [13, 9.5], [6.6, 8], [5.6, 9.6], [3.2, 9.6], [2.2, 8], [1.2, 9.6], [-1.2, 9.6], [-2.2, 8], [-3.2, 9.6], [-5.6, 9.6], [-6.6, 8], [-13, 9.5]].forEach(([z, y], i) => (i ? grip.lineTo(z, y) : grip.moveTo(z, y)));
  add(body, new ExtrudeGeometry(grip, { depth: 19, bevelSize: 0.9, bevelThickness: 0.9, bevelSegments: 2 }).translate(0, 0, -9.5).rotateY(-Math.PI / 2), mat.silver, 199, TOP + 2.4, 93);

  // 刻印: 箔押し。右下に暗い縁を付けて、沈んで見せる
  const mark = foil(104, 28, 107, 153, (c) => {
    for (const [dx, color] of [[2.5, '#0a0403'], [0, '#fff']] as const) {
      c.fillStyle = c.strokeStyle = color;
      c.lineWidth = 7;
      for (const r of [50, 17]) { c.beginPath(); c.arc(64 + dx, 82 + dx, r, 0, 7); c.stroke(); }
      c.lineWidth = 3;
      for (const r of [40, 30]) for (const a of [0.4, 3.54]) { c.beginPath(); c.arc(64 + dx, 82 + dx, r, a, a + 1.5); c.stroke(); }
      c.font = '600 104px "Garamond","Hoefler Text","Times New Roman",serif'; c.letterSpacing = '7px';
      c.fillText('RECORD FLOW', 138 + dx, 116 + dx, 890);
      c.font = '600 50px "Bahnschrift","Helvetica Neue",Arial,sans-serif'; c.letterSpacing = '9.5px';
      c.fillText('DIRECT DRIVE · QUICK STOP', 14 + dx, 222 + dx, 1010);
    }
  });

  // 再生ボタンの緑のにじみ
  const halo = canvasTexture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(70,255,140,1)'); g.addColorStop(0.3, 'rgba(50,230,110,.3)'); g.addColorStop(1, 'rgba(40,200,90,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  const glow = new MeshBasicMaterial({ map: halo, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0, toneMapped: false });
  add(body, new PlaneGeometry(44, 44).rotateX(-0.87), glow, -207, TOP + 14, 147, false).receiveShadow = false;

  return {
    toggle: [start], foot: { w: CASE.w, d: CASE.d, x: CASE.x },
    lamp: { color: '#ffc489', intensity: 1.3, distance: 4.5, position: new Vector3(300, 210, -330) },
    setTheme(p) {
      for (const key of ['wood', 'silver', 'metal', 'gun', 'dot'] as const) mat[key].color.set(p[key]);
      for (const m of [mat.wood, mat.black]) m.specularIntensity = m.clearcoat = p.coat;
      mat.pipe.color.set(p.metal);
      mat.dial.color.set(p.silver);
      mat.fan.color.set(p.metal);
      mat.dot.emissive.set(p.dot);
      mat.dot.emissiveIntensity = p.dotGlow;
      for (const m of [scale, mark]) { m.color.set(p.foil); m.emissive.set(p.foil); m.emissiveIntensity = p.foilGlow; }
    },
    power(k, p) {
      mat.icon.emissiveIntensity = p.icon * k;
      glow.opacity = 0.16 * p.lamp * k;
    },
  };
}

export default { label: 'ウォルナット', note: '赤みのある濃い木と、光の点が並ぶ縁', palette, build } satisfies DeckKind<Palette>;
