// 魅せ方ごとの大道具: レコード店の木箱、壁の棚板、円形の台の中央に立つ真空管
// 台の盤面・壁の間接照明・木箱の影は shared.ts / room.ts のシェーダが描き、ここは寸法と出入りを渡す
import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedMesh, LatheGeometry,
  Mesh, Object3D, PlaneGeometry, ShaderMaterial, SRGBColorSpace, Vector2, type IUniform, type Scene, type WebGLRenderer,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CASE, FONT, FOV, LAMP, ROOM_GLSL, WALL_Z, roomUniforms } from './shared.ts';
import { AISLE, CRATE, RING, WALL, dimOf, mod, wallY } from './layouts.ts';
import type { ThemeName } from './decks/kit.ts';
import { hash } from '../core/text.ts';

const HALF = CASE.S / 2;
const smooth = (t: number) => t * t * (3 - 2 * t);
const TAN = Math.tan((FOV * Math.PI) / 360);

const HEAD = /* glsl */ `
varying vec3 vW, vN;
${ROOM_GLSL}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// 天井のダウンライトに照らされた面の明るさ
float lit(vec3 N) { return .30 + .55 * max(0., N.y) + .50 * max(0., dot(N, normalize(vec3(-.25, .45, .85)))); }
// 磨いた真鍮。上を向いた面は灯りを、立った面はカメラ側のほの暗い室内を映す
vec3 brass(vec3 N, vec3 V) {
  vec3 R = reflect(-V, N), base = mix(vec3(.80, .43, .13), vec3(.95, .66, .31), uLight);
  float sky = smoothstep(-.2, .9, R.y), strip = exp(-sq((R.y - .42) / .12));
  return base * (mix(.10, .34, uLight) + .26 * max(0., N.z) + .5 * sky + 1.1 * strip);
}
`;
const TAIL = /* glsl */ `
  gl_FragColor = vec4(applyMirror(col, vW), 1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb += dither(gl_FragCoord.xy);
`;
const material = (vars: string, vertex: string, fragment: string, uniforms: Record<string, IUniform> = {}) => new ShaderMaterial({
  uniforms: { ...roomUniforms, ...uniforms },
  vertexShader: /* glsl */ `
varying vec3 vW, vN;
${vars}
void main() {
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = modelMatrix * instanceMatrix;
  #endif
  vec4 w = m * vec4(position, 1.);
  vW = w.xyz;
  vN = mat3(m) * normal;
  ${vertex}
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
  fragmentShader: vars.replace(/^attribute.*$/gm, '') + HEAD + fragment,
});

/* ---------- 木箱 ---------- */

const T = 0.1; // 板の厚み
const WOOD = 0, BRASS = 1, INSIDE = 2;

/** 側面の輪郭 [z, y]（反時計回りの凸多角形）を x0..x1 に押し出した板。木目は長手方向に流す */
type Point = [number, number];
function board(points: Point[], x0: number, x1: number, kind = WOOD): BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], size: number[] = [], idx: number[] = [];
  const quad = (verts: number[][], n: number[], uvs: Point[], [w, h]: Point) => {
    const at = pos.length / 3;
    verts.forEach((v, i) => { pos.push(...v); nor.push(...n); uv.push(...uvs[i]); size.push(w, h); });
    for (let i = 2; i < verts.length; i++) idx.push(at, at + i - 1, at + i);
  };
  const zs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const z0 = Math.min(...zs), y0 = Math.min(...ys), span: Point = [Math.max(...zs) - z0, Math.max(...ys) - y0];
  const cap = points.map(([z, y]): Point => [z - z0, y - y0]);
  // +x から見ると z は左へ向かうので、裏表で頂点の順を変える
  quad([...points].reverse().map(([z, y]) => [x1, y, z]), [1, 0, 0], [...cap].reverse(), span);
  quad(points.map(([z, y]) => [x0, y, z]), [-1, 0, 0], cap, span);
  points.forEach(([za, ya], i) => {
    const [zb, yb] = points[(i + 1) % points.length], l = Math.hypot(zb - za, yb - ya), w = x1 - x0;
    const along = l > w; // 長いほうへ木目を流す
    const c = [[0, 0], [0, w], [l, w], [l, 0]].map(([s, t]): Point => (along ? [s, t] : [t, s]));
    quad([[x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb]], [0, -(zb - za) / l, (yb - ya) / l], c, along ? [l, w] : [w, l]);
  });
  const g = new BufferGeometry();
  const n = pos.length / 3, id = hash([...pos.slice(0, 9), x1].join()) % 97;
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('aSize', new Float32BufferAttribute(size, 2));
  g.setAttribute('aBoard', new Float32BufferAttribute(Array.from({ length: n }, () => [id, kind]).flat(), 2));
  g.setIndex(idx);
  return g;
}
const rect = (z0: number, z1: number, y0: number, y1: number): Point[] => [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];

function crateGeometry() {
  const { half, floor, front, back, lip, side } = CRATE;
  const inner = half - T, z0 = back - T, z1 = front + T;
  const parts = [board(rect(back, front, 0, floor), -inner, inner, INSIDE)];
  // 側板: 手前の低い板へ向かって上端が斜めに下がる
  const slope = (y: number) => Math.min(z1, z1 + ((y - lip) / (side - lip)) * (back + 1.2 - z1)); // その高さの板が手前へどこまで届くか
  const rows = 3, gap = 0.028, h = (side - gap * (rows - 1)) / rows;
  for (let i = 0; i < rows; i++) {
    const a = i * (h + gap), b = a + h;
    const shape: Point[] = a < lip && b > lip ? [[z0, a], [z1, a], [z1, lip], [slope(b), b], [z0, b]] : [[z0, a], [slope(a), a], [slope(b), b], [z0, b]];
    for (const x of [-half, inner]) parts.push(board(shape, x, x + T));
    parts.push(board(rect(z0, back, a, b), -inner, inner));
  }
  const mid = lip / 2;
  parts.push(board(rect(front, z1, 0, mid - gap / 2), -inner, inner), board(rect(front, z1, mid + gap / 2, lip), -inner, inner));
  // 角の真鍮金具
  const t = 0.012, reach = 0.3, y0 = 0.05, y1 = lip - 0.05;
  for (const s of [-1, 1]) {
    const x = [s * (half - reach), s * (half + t)].sort((p, q) => p - q) as Point;
    parts.push(board(rect(z1, z1 + t, y0, y1), ...x, BRASS));
    parts.push(board(rect(z1 - reach, z1 + t, y0, y1), ...([s * half, s * (half + t)].sort((p, q) => p - q) as Point), BRASS));
  }
  return mergeGeometries(parts);
}

const crateMaterial = () => material(/* glsl */ `
attribute vec2 aSize, aBoard; attribute float aDim;
varying vec2 vUv, vSize, vBoard; varying float vSide, vX;
`, /* glsl */ `
  vUv = uv; vSize = aSize; vBoard = aBoard; vX = position.x; vSide = aDim;`, /* glsl */ `
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), col;
  vec2 e = min(vUv, vSize - vUv);
  if (vBoard.y > .5 && vBoard.y < 1.5) {
    // 金具: 叩いた面のうねりと、2 本の丸ねじ
    vec3 n = normalize(N + .05 * vec3(noise(vUv * 31.) - .5, noise(vUv * 29. + 7.) - .5, 0.));
    col = brass(n, V) * (.82 + .3 * noise(vUv * vec2(9., 60.)));
    float s = length(vec2(vUv.x - vSize.x * .5, abs(vUv.y - vSize.y * .5) - vSize.y * .30));
    col *= 1. - .55 * (1. - smoothstep(.024, .030, s)) + .75 * (1. - smoothstep(.016, .024, s));
    col *= smoothstep(0., .008, min(e.x, e.y)) * .5 + .5;
  } else {
    // 板: 年輪の縞と細い導管。角は手ずれで白く、木口は黒ずむ
    vec2 g = vUv + vec2(vBoard.x * 3.7, vBoard.x * 1.3);
    float bend = noise(vec2(g.x * .9, g.y * 2.)) * .22;
    float ring = noise(vec2(g.x * .5, (g.y + bend) * 17.)), pore = noise(vec2(g.x * 5., g.y * 130.));
    vec3 a = mix(vec3(.060, .030, .016), vec3(.60, .40, .21), uLight), b = mix(vec3(.170, .088, .044), vec3(.86, .66, .42), uLight);
    col = mix(a, b, ring * .75 + pore * .35) * (.82 + .36 * hash(vec2(floor(vBoard.x + .5), 5.)));
    float wear = 1. - smoothstep(0., .022 + .02 * noise(g * 14.), min(e.x, e.y));
    col = mix(col, mix(vec3(.33, .19, .10), vec3(.93, .80, .60), uLight), wear * .55);
    // 釘
    vec2 k = vec2(min(vUv.x, vSize.x - vUv.x) - .05, abs(vUv.y - vSize.y * .5) - vSize.y * .24);
    if (vSize.x > 1.) col *= 1. - .7 * (1. - smoothstep(.008, .013, length(k)));
    float light = lit(N);
    // 箱の内側は、ジャケットの陰で奥ほど暗い
    if (vBoard.y > 1.5 || N.x * vX < -.1 || (N.z > .5 && vW.z < ${(CRATE.front - 0.1).toFixed(2)})) light *= .12 + .5 * smoothstep(.2, 1.1, vW.y);
    // 足元と、板の合わせ目の陰
    light *= mix(.55, 1., smoothstep(0., .22, abs(vW.y)));
    col = col * light * mix(mix(vec3(1.), uGlow, .55) * 1.05, vec3(.80), uLight) + col * uAmb * mix(.35, .08, uLight);
  }
  col *= mix(1., mix(.42, .92, uLight), vSide); // 左右の箱は一歩引いた暗さ
  ${TAIL}
}`);

/** 箱の正面に留めた、ジャンル名の札 */
function createCard() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 768, height: 176 });
  const ctx = canvas.getContext('2d')!;
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  const w = 1.36, h = (w * canvas.height) / canvas.width;
  const mesh = new Mesh(new PlaneGeometry(w, h), material('varying vec2 vUv;', 'vUv = uv;', /* glsl */ `
uniform sampler2D tCard; uniform float uDim;
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  vec2 e = min(vUv, 1. - vUv) * vec2(${w.toFixed(3)}, ${h.toFixed(3)});
  float rim = min(e.x, e.y);
  vec3 col = texture2D(tCard, vUv).rgb * mix(.40, .92, uLight) * mix(uGlow, vec3(1.), .6);
  col *= mix(.55, 1., smoothstep(.018, .034, rim));
  col = mix(brass(normalize(N + vec3(0., rim < .009 ? .5 : -.35, 0.)), V), col, smoothstep(.016, .019, rim));
  col *= mix(1., mix(.62, .94, uLight), uDim);
  ${TAIL}
}`, { tCard: { value: tex }, uDim: { value: 0 } }));
  let shown: string | null = null;
  const card = {
    mesh,
    set(text: string) {
      if (text === shown) return;
      shown = text;
      const { width: W, height: H } = canvas;
      ctx.fillStyle = '#e8dcc2';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#2a1a10';
      ctx.fillRect(44, 34, W - 88, 2);
      ctx.fillRect(44, H - 36, W - 88, 2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 74px ${FONT.mincho}`;
      ctx.fillText(text, W / 2, H / 2 + 3, W - 110);
      tex.needsUpdate = true;
    },
  };
  return card;
}

/** 木箱の通路 */
export interface Aisle {
  /** 正面に来ている箱（小数可） */
  at: number;
  /** 指した箱と、その明るさ */
  lit: number | null;
  glow: number;
  /** まだ上にある高さ */
  drop: number;
  names: string[];
}

function createCrates() {
  const n = AISLE.side * 2 + 1, o = new Object3D(), group = new Group(), mirror = new Group();
  const boxes = new InstancedMesh(crateGeometry(), crateMaterial(), n), image = new InstancedMesh(boxes.geometry, boxes.material, n);
  const dim = new InstancedBufferAttribute(new Float32Array(n), 1);
  boxes.geometry.setAttribute('aDim', dim);
  image.instanceMatrix = boxes.instanceMatrix;
  boxes.frustumCulled = image.frustumCulled = false; // 箱は毎コマ動くので、置いたときの範囲では測れない
  mirror.scale.y = -1;
  mirror.add(image);
  const cards = Array.from({ length: n }, createCard);
  group.add(boxes, mirror, ...cards.map((c) => c.mesh));
  return {
    group,
    /** k=箱が揃っている度合い。床は深度を書かないので、下からではなく上から降ろす */
    place(k: number, aisle: Aisle) {
      const mid = Math.round(aisle.at);
      for (let slot = mid - AISLE.side; slot <= mid + AISLE.side; slot++) {
        const i = mod(slot, n), x = (slot - aisle.at) * AISLE.pitch, card = cards[i]; // 通路を進んでも、札を書き直すのは新しく現れた箱だけ
        o.position.x = x;
        o.updateMatrix();
        boxes.setMatrixAt(i, o.matrix);
        dim.array[i] = card.mesh.material.uniforms.uDim.value = dimOf(slot, aisle);
        card.set(aisle.names[mod(slot, aisle.names.length)]);
        card.mesh.position.set(x, CRATE.lip / 2 + aisle.drop, CRATE.front + T + 0.006);
      }
      boxes.instanceMatrix.needsUpdate = dim.needsUpdate = true;
      boxes.position.y = aisle.drop;
      mirror.position.y = -aisle.drop;
      // 影は、着地に合わせて濃くなる
      roomUniforms.uCrate.value.set(CRATE.half, CRATE.front + T, CRATE.back - T, k ** 6);
      roomUniforms.uAisle.value.set((mid - aisle.at) * AISLE.pitch, AISLE.side);
    },
  };
}

/* ---------- 壁の棚板 ---------- */

function createLedges() {
  const long = 60, thick = 0.13, z1 = WALL.z + CASE.D / 2 + 0.05, deep = z1 - WALL_Z;
  const bar = new BoxGeometry(long, thick, deep).translate(0, -thick / 2, WALL_Z + deep / 2);
  const lip = new BoxGeometry(long, 0.075, 0.03).translate(0, 0.0225, z1 + 0.017);
  const mesh = new InstancedMesh(mergeGeometries([bar, lip]), material('varying float vLip, vUnder;', `vLip = step(${(z1 + 0.001).toFixed(4)}, position.z); vUnder = position.y < -.12 ? 1. : -7.;`, /* glsl */ `
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), col;
  float x = vW.x + uPan.x, near = exp(-sq((vW.x - uSpot.x) / .9)) * step(vW.y, uSpot.y) * step(uSpot.y - ${WALL.gapY.toFixed(2)}, vW.y) * uSpot.w;
  if (vLip > .5 && N.y > -.5) {
    // 真鍮の縁。ジャケットの間からこぼれる灯りで、列ごとに艶が寄る
    float lamp = .5 + .5 * cos(x / uPan.y * 6.2832);
    col = brass(N, V) * (.50 + .45 * lamp + .9 * near) * (.94 + .12 * noise(vec2(x * 40., vW.y * 300.)));
  } else if (N.y < -.5) {
    col = uGlow * mix(1.25, 1.0, uLight); // 棚板の裏に仕込んだ灯り
  } else {
    float ring = noise(vec2(x * .5, vW.y * 60. + 3.)), pore = noise(vec2(x * 5., vW.y * 210.));
    col = mix(mix(vec3(.020, .010, .005), vec3(.52, .36, .20), uLight), mix(vec3(.062, .031, .015), vec3(.76, .58, .37), uLight), ring * .7 + pore * .4);
    col *= lit(N) * (1. + near);
    // 灯りは板の下端に回り込んで、細い光の線になる
    col += uGlow * max(0., vUnder) * mix(.95, .55, uLight);
  }
  ${TAIL}
}`), 5);
  mesh.frustumCulled = false; // 段数で置き場所が変わる
  // 選んだ 1 枚へ落ちる灯りの筋。空気中の埃で、ごく薄く見える
  const beam = new Mesh(new PlaneGeometry(1, 1).translate(0, -0.5, 0), new ShaderMaterial({
    uniforms: roomUniforms, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: 'varying vec2 vUv; varying float vH; void main() { vUv = uv; vH = length(modelMatrix[1].xyz); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; varying float vH; ${ROOM_GLSL}
void main() {
  float t = 1. - vUv.y, w = mix(.10, 1., t), x = abs(vUv.x - .5) * 2.;
  float a = (1. - smoothstep(w * .35, w, x)) * smoothstep(0., .12, t) * mix(1., .22, smoothstep(1. - 2.7 / vH, 1. - 2. / vH, t)) * (1. - smoothstep(1. - .5 / vH, 1., t));
  gl_FragColor = vec4(uGlow * a * uSpot.w * mix(.016, .010, uLight), 1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb += dither(gl_FragCoord.xy) * step(.001, a);
}`,
  }));
  beam.renderOrder = 200;
  const group = new Group();
  group.add(mesh, beam);
  const o = new Object3D();
  let rows = 0, lamps = 1;
  return {
    group,
    setTheme(name: ThemeName) { lamps = name === 'light' ? LAMP.light : LAMP.dark * 2; }, // dark は板の刻み 0.2 とも合う間隔
    place(k: number, n: number, pan: number, spot: { x: number; y: number; k: number }) {
      if (n !== rows) {
        rows = n;
        // いちばん上は、最上段を照らすためだけの 1 枚
        mesh.count = n + 1;
        for (let i = 0; i <= n; i++) { o.position.y = wallY(n - 1, n) - HALF + i * WALL.gapY; o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
        mesh.instanceMatrix.needsUpdate = true;
      }
      mesh.position.z = -(1 - smooth(k)) * (deep + 0.1); // 壁の中からせり出す
      roomUniforms.uGallery.value.set(wallY(n - 1, n) - HALF, WALL.gapY, n, smooth(k));
      // 壁を離れるときは、灯りが正面に来る位置まで流して止める
      roomUniforms.uPan.value.set(Math.round(pan / lamps) * lamps * (1 - smooth(k)) + pan * smooth(k), WALL.gapX);
      const top = wallY(0, n) + HALF + 1.6;
      beam.visible = spot.k * k > 0;
      beam.position.set(spot.x, top, WALL.z + 0.9);
      beam.scale.set(3.3, Math.max(0.01, top - spot.y + HALF + 0.3), 1);
      roomUniforms.uSpot.value.set(spot.x, spot.y, 0, spot.k * k);
    },
  };
}

/* ---------- 壁付けの小さな真空管（dark） ---------- */

function createBulbs() {
  const n = 20, lathe = (pts: Point[]) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 20);
  const y = LAMP.tubeY, z = WALL_Z + 0.2;
  const glass: Point[] = [[0.072, 0], [0.072, 0.21]];
  for (let i = 1; i <= 6; i++) glass.push([0.072 * Math.cos(i / 6 * 1.5), 0.21 + 0.075 * Math.sin(i / 6 * 1.5)]);
  const geometry = mergeGeometries([
    lathe(glass).translate(0, y - 0.13, z),
    lathe([[0.001, -0.09], [0.05, -0.085], [0.088, -0.03], [0.088, 0.012], [0.072, 0.013]]).translate(0, y - 0.13, z),
    new BoxGeometry(0.03, 0.03, 0.2).toNonIndexed().translate(0, y - 0.18, z - 0.1),
  ].map((g) => (g.index ? g.toNonIndexed() : g)));
  const mesh = new InstancedMesh(geometry, material('varying float vY, vGlass;', `vY = position.y - ${(y - 0.13).toFixed(3)}; vGlass = step(${(y - 0.116).toFixed(3)}, position.y);`, /* glsl */ `
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), col = brass(N, V) * .8;
  if (vY > .0145) {
    float s = dot(N, normalize(vec3(V.z, 0., -V.x))), px = distance(vW, cameraPosition) * uPixel;
    float wire = (1. - smoothstep(.002, .010 + px, abs(abs(s * .072) - .020))) * smoothstep(.02, .05, vY) * (1. - smoothstep(.19, .225, vY));
    col = vec3(1., .33, .055) * (.16 + .55 * exp(-s * s * 5.) * (1. - smoothstep(.06, .30, vY))) + vec3(1., .62, .24) * wire * 1.6;
    col += uGlow * .5 * smoothstep(.75, 1., abs(s)) + uGlow * .35 * smoothstep(.225, .27, vY);
  }
  ${TAIL}
}`), n);
  const o = new Object3D();
  for (let i = 0; i < n; i++) { o.position.x = (i - n / 2 + 0.5) * LAMP.tube; o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
  let night = true;
  return {
    group: mesh,
    setTheme(name: ThemeName) { night = name !== 'light'; },
    /** フローの背景だけに灯す。ほかの魅せ方と背の低い画面では、見出しの文字の裏に来てしまう */
    place(k: number) {
      const on = night && innerHeight >= 500 ? k : 0;
      mesh.visible = on > 0;
      mesh.position.x = -(roomUniforms.uPan.value.x % LAMP.tube);
      mesh.position.z = -(1 - smooth(on)) * 0.5; // 消えるときは壁の中へ引っ込む
      roomUniforms.uBulb.value = on;
    },
  };
}

/* ---------- 円形の台に立つ真空管 ---------- */

const TUBE = { r: 1.02, collar: 0.3, shoulder: 2.1, top: 2.76 };
function createTube() {
  const { r, collar, shoulder, top } = TUBE;
  const outline: Point[] = [[1.2, 0], [1.2, 0.1], [1.15, 0.125], [1.15, 0.2], [1.09, 0.23], [1.09, collar], [r, collar + 0.001]];
  const glass: Point[] = [[r, collar + 0.002], [r, shoulder]];
  // 肩から上は、吹きガラスの丸み。先端に封じ切りの突起が残る
  for (let i = 1; i <= 14; i++) { const a = (i / 14) * 1.44; glass.push([r * Math.cos(a), shoulder + (top - shoulder - 0.12) * Math.sin(a)]); }
  glass.push([0.09, top - 0.06], [0.05, top], [0.001, top + 0.01]);
  const lathe = (pts: Point[]) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 72);
  const mat = material('', '', /* glsl */ `
float glow(float d, float w) { return w * w / (d * d + w * w); }
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), col;
  vec3 lamp = mix(uGlow, vec3(1.), .4);
  float y = abs(vW.y);
  if (y < ${collar.toFixed(2)}) {
    // 口金。ローレットの刻みが台と一緒に回る
    float a = atan(vW.x, vW.z - uRing.x) - uRing.z;
    col = brass(N, V) * (.7 + .3 * smoothstep(-.4, .4, sin(a * 96.) * step(.125, y) * step(y, .2)));
    col += vec3(1., .36, .07) * .5 * smoothstep(.16, .30, y);
  } else {
    // 奥行きのある中身を、視線に正対する面へ描く
    vec2 side = normalize(vec2(V.z, -V.x));
    float s = dot(vW.xz - vec2(0., uRing.x), side), rim = abs(s) / ${r.toFixed(2)}, tilt = V.y / length(V.xz);
    float fres = pow(1. - max(0., dot(N, V)), 3.);
    float up = (y - ${collar.toFixed(2)}) / ${(shoulder - collar).toFixed(2)};
    vec3 amber = vec3(1., .33, .055);
    // 煙色のガラスにこもる灯り
    col = mix(vec3(.010, .0055, .003), vec3(.30, .17, .07), uLight);
    col += amber * (.030 + .13 * exp(-up * 2.8)) * (1. - rim * rim * .6) * (1. - smoothstep(.7, 1.5, up));
    // 円筒に並ぶ 10 本のフィラメント。手前を横切るものほど明るい
    float span = smoothstep(.10, .14, up) * (1. - smoothstep(.91, .95, up));
    for (int i = 0; i < 10; i++) {
      float f = float(i) * .62832 + uRing.z, front = .5 + .5 * cos(f - atan(V.x, V.z));
      float x = s - sin(f - atan(V.x, V.z)) * .66;
      float coil = .82 + .18 * sin(y * 96. + float(i));
      col += amber * (glow(x, .010) * 1.5 * coil + exp(-abs(x) * 13.) * .16) * mix(.12, 1., front * front) * span;
      col += vec3(1., .66, .28) * (1. - smoothstep(.004, .011, abs(x))) * 1.5 * front * front * span;
    }
    // 芯の陽極: 縦に襞の付いた黒い箱
    float core = (1. - smoothstep(.355, .37, abs(s))) * smoothstep(.13, .135, up) * (1. - smoothstep(.925, .93, up));
    vec3 plate = mix(vec3(.022, .018, .016), vec3(.10, .085, .07), uLight) * (.6 + .5 * cos(s * 42.)) + amber * .07 * (1. - up);
    col = mix(col, plate + amber * glow(abs(abs(s) - .18), .008) * .30, core * .82);
    // フィラメントを張る 2 枚の円盤
    for (int i = 0; i < 2; i++) {
      float h = i == 0 ? .12 : .94, w = sqrt(max(0., 1. - sq(s / .80)));
      float e = (up - h) * ${(shoulder - collar).toFixed(2)} / max(.03, tilt * .80);
      float disc = (1. - smoothstep(w, w + .06, abs(e))) * step(abs(s), .80);
      vec3 mica = mix(vec3(.085, .050, .026), vec3(.40, .28, .16), uLight) + amber * (i == 0 ? .30 : .16) * (1. - .5 * abs(s));
      col = mix(col, mica + lamp * .35 * (1. - smoothstep(.0, .10, abs(abs(e) - w))) , disc * .8);
    }
    // 頭部の内側に付いた銀色のゲッター膜
    float getter = smoothstep(${(shoulder + 0.02).toFixed(2)}, ${(shoulder + 0.34).toFixed(2)}, y);
    vec3 R = reflect(-V, N);
    vec3 silver = mix(vec3(.05, .036, .026), vec3(.27, .22, .17), uLight) + lamp * (mix(.55, .34, uLight) * exp(-sq((R.y - .75) / .16)) + .10 * smoothstep(0., 1., R.y)) + amber * .12 * (1. - smoothstep(.2, .9, N.y));
    col = mix(col, silver, getter * .92);
    // ガラスの縁と、両脇の縦長の映り込み
    col += amber * fres * .40 + lamp * fres * .12;
    col += lamp * (.30 * exp(-sq((s + .70) / .035)) + .13 * exp(-sq((s - .78) / .05))) * smoothstep(.0, .12, up) * (1. - smoothstep(.86, 1.02, up));
  }
  ${TAIL}
}`);
  const geometry = mergeGeometries([lathe(outline), lathe(glass)]);
  const mesh = new Mesh(geometry, mat), image = new Mesh(geometry, mat);
  const mirror = new Group();
  mirror.scale.y = -1;
  mirror.add(image);
  const group = new Group();
  group.position.z = RING.z;
  group.add(mesh, mirror);
  return {
    group,
    place(k: number, turn: number) {
      mesh.scale.y = image.scale.y = Math.max(0.001, smooth(k)); // 床から伸び上がる
      roomUniforms.uRing.value.set(RING.z, RING.radius, turn, smooth(k));
    },
  };
}

/** 什器の置き方。flow〜ring はそれぞれの什器がどれだけ現れているか（0..1） */
export interface Placing {
  flow: number; crate: number; wall: number; ring: number;
  pan: number; turn: number; rows: number;
  spot: { x: number; y: number; k: number };
  aisle: Aisle;
}

export function createProps({ scene, renderer }: { scene: Scene; renderer: WebGLRenderer }) {
  const group = new Group();
  const crates = createCrates(), ledges = createLedges(), tube = createTube(), bulbs = createBulbs();
  group.add(crates.group, ledges.group, tube.group, bulbs.group);
  scene.add(group);
  const buffer = new Vector2();
  return {
    group,
    setTheme(name: ThemeName) { ledges.setTheme(name); bulbs.setTheme(name); }, // 配色は roomUniforms.uLight に従う
    place({ flow, crate, wall, ring, pan, turn, rows, spot, aisle }: Placing) {
      crates.group.visible = crate > 0;
      ledges.group.visible = wall > 0;
      tube.group.visible = ring > 0;
      crates.place(crate, aisle);
      ledges.place(wall, rows, pan, spot);
      tube.place(ring, turn);
      bulbs.place(flow);
      roomUniforms.uPixel.value = (2 * TAN) / renderer.getDrawingBufferSize(buffer).y;
    },
  };
}
