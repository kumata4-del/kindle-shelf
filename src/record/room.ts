// 壁と床。灯りの計算は shared.ts の ROOM_GLSL にあり、床への映り込みと同じ式を使う
import { Color, Mesh, PlaneGeometry, ShaderMaterial, type Scene, type Vector3 } from 'three';
import type { ThemeName } from './decks/kit.ts';
import { ROOM_GLSL, THEMES, WALL_Z, roomUniforms } from './shared.ts';

const VERT = /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const surface = (color: string) => new ShaderMaterial({
  uniforms: { ...roomUniforms },
  vertexShader: VERT,
  fragmentShader: /* glsl */ `
varying vec3 vW;
${ROOM_GLSL}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec3 col;
  ${color}
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb += dither(gl_FragCoord.xy);
}`,
});

const WALL = /* glsl */ `
  col = wallColor(vW);
  // dark: 縦の木製ルーバー。1 本ごとに木目の濃さを変え、間は奥の闇
  float n = (vW.x + uPan.x) / .2, id = floor(n), x = fract(n) - .5, aa = fwidth(n);
  float face = 1. - smoothstep(.33 - aa, .33 + aa, abs(x));
  float round = .62 + .5 * sqrt(max(0., 1. - sq(x / .36))) - x * .35;
  float grain = .78 + .34 * hash(vec2(id, 3.)) + .22 * (noise(vec2((vW.x + uPan.x) * 34., vW.y * 1.3 + id * 7.)) - .5);
  vec3 slats = col * mix(.10, round * grain, face);
  // light: 漆喰のごくわずかなコテむら
  vec3 plaster = col * (.988 + .024 * noise(vW.xy * vec2(2.3, 1.7)) + .008 * noise(vW.xy * 19.));
  col = mix(slats, plaster, uLight);
  // 選んだ 1 枚へ、真上から細く絞った灯りを落とす
  if (uSpot.w > 0.) {
    float t = uSpot.y + 2.3 - vW.y;
    float cone = (1. - smoothstep(.45, 1., abs(vW.x - uSpot.x) / (.22 + max(t, 0.) * .52))) * smoothstep(0., .7, t) * exp(-max(0., t - 1.) * .42);
    col += uWall * uGlow * cone * uSpot.w * mix(.62, .28, uLight) * mix(mix(.25, 1., face), 1., uLight);
  }
  // 床との取り合いの陰
  col *= mix(.45, 1., smoothstep(0., mix(.9, .35, uLight), vW.y + .12));`;

const FLOOR = /* glsl */ `
  col = floorColor(vW);
  // 研ぎ出しの石の粒（light のみ）。遠くでは平均色へ溶かしてちらつきを防ぐ
  float px = fwidth(vW.x) + fwidth(vW.z);
  float speck = noise(vW.xz * 46.) * .6 + noise(vW.xz * 17.) * .4;
  col *= 1. + (speck - .5) * .06 * uLight * (1. - smoothstep(.004, .022, px));
  // dark のカウンターは黒く染めた無垢板。灯りの当たるところだけ木目が浮く
  float board = noise(vec2(vW.x * .9, vW.z * 26.)) * .55 + noise(vec2(vW.x * 2.6 + 7., vW.z * 90.)) * .45;
  col *= 1. + (board - .5) * .75 * (1. - uLight) * min(1., deckPool(vW) * 1.6);
  col *= mix(.55, 1., smoothstep(0., 1.1, vW.z - WALL_Z));`;

export function createRoom(scene: Scene) {
  const wall = new Mesh(new PlaneGeometry(60, 20), surface(WALL));
  wall.position.set(0, 10, WALL_Z);
  const floor = new Mesh(new PlaneGeometry(60, 64), surface(FLOOR));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, WALL_Z + 32); // ウォールでは、カメラもターンテーブルも壁から遠く離れる
  // 鏡像は床より下に置くので、床は先に塗って深度を書かない
  floor.renderOrder = -10;
  // 壁は最後に塗り、ジャケットに隠れる部分の計算を省く
  wall.renderOrder = 100;
  floor.material.depthWrite = false;
  scene.add(wall, floor);

  const target = new Color().copy(roomUniforms.uAmb.value);
  return {
    setTheme(name: ThemeName) {
      const t = THEMES[name];
      roomUniforms.uWall.value.set(t.wall);
      roomUniforms.uGlow.value.set(t.glow);
      roomUniforms.uFloorNear.value.set(t.floorNear);
      roomUniforms.uFloorFar.value.set(t.floorFar);
      roomUniforms.uLight.value = t.light;
    },
    /** 中央ジャケットの色。部屋の灯りがゆっくり追いかける */
    setTint(color: Color) { target.copy(color); },
    /** ターンテーブルを照らす灯り。k=0..1 */
    setDeck(k: number, position: Vector3) { roomUniforms.uDeck.value.set(position.x, position.y, position.z, k); },
    /** まだ色が動いていれば true */
    update(dt: number): boolean {
      const c = roomUniforms.uAmb.value;
      const gap = Math.max(Math.abs(c.r - target.r), Math.abs(c.g - target.g), Math.abs(c.b - target.b));
      if (gap < 0.002) return false;
      c.lerp(target, 1 - Math.exp(-dt * 3.2));
      return true;
    },
  };
}
