import {
  BoxGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, RepeatWrapping, Scene, SpotLight, SRGBColorSpace, TorusGeometry, type Material, type Texture,
} from 'three';
import type { ModeId, ThemeId } from '../core/prefs.ts';
import { woodCanvas } from '../study/wood.ts';
import { CRATE, RING, WALL } from './layouts.ts';

interface Tone {
  wall: string;
  floor: string;
  glow: string;
  /** 部屋全体の明るさ、主灯、脇の灯り */
  ambient: number;
  key: number;
  lamp: number;
  /** 床の映り込みの濃さ */
  gloss: number;
}
export const TONES: Record<ThemeId, Tone> = {
  night: { wall: '#17110e', floor: '#0c0908', glow: '#ffb566', ambient: 0.55, key: 90, lamp: 16, gloss: 0.8 },
  wood: { wall: '#4d5a4b', floor: '#4a2f1b', glow: '#ffd08a', ambient: 1.25, key: 105, lamp: 9, gloss: 0.87 },
  nordic: { wall: '#e9e5dc', floor: '#d3c4a9', glow: '#fff0d6', ambient: 1.75, key: 58, lamp: 3, gloss: 0.9 },
};

const woods = new Map<ThemeId, Texture>();
export function woodTexture(theme: ThemeId): Texture {
  let texture = woods.get(theme);
  if (!texture) {
    texture = new CanvasTexture(woodCanvas(theme));
    texture.colorSpace = SRGBColorSpace;
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.anisotropy = 4;
    woods.set(theme, texture);
  }
  return texture;
}

/** 壁に落ちる灯り。中心から外へ消えていく丸い光の板 */
let glow: Texture | null = null;
function glowTexture(): Texture {
  if (glow) return glow;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d')!;
  const light = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [at, alpha] of [[0, 0.85], [0.25, 0.5], [0.55, 0.16], [1, 0]] as const) light.addColorStop(at, `rgba(255,255,255,${alpha})`);
  c.fillStyle = light;
  c.fillRect(0, 0, 256, 256);
  glow = new CanvasTexture(canvas);
  return glow;
}

/** 部屋と什器。魅せ方ごとの什器は groups に入れ、使うものだけを見せる */
export class Room {
  readonly scene = new Scene();
  readonly key = new SpotLight('#fff', 1, 0, 0.62, 0.7, 1.6);
  /** 映り込みを上に重ねて沈ませる、半透明の床 */
  readonly floor = new Mesh(new PlaneGeometry(80, 60), new MeshStandardMaterial({ transparent: true, roughness: 0.5, metalness: 0.1 }));
  private readonly wall = new Mesh(new PlaneGeometry(120, 40), new MeshStandardMaterial({ roughness: 0.95 }));
  private readonly ambient = new HemisphereLight('#fff', '#8a7a68', 1);
  private readonly lamps = [new PointLight('#fff', 1, 16, 1.6), new PointLight('#fff', 1, 16, 1.6)];
  private readonly pools: Mesh[] = [];
  private readonly groups: Record<ModeId, Group> = { flow: new Group(), crate: new Group(), wall: new Group(), ring: new Group() };
  private readonly wood = new MeshStandardMaterial({ roughness: 0.62 });
  private readonly brass = new MeshStandardMaterial({ color: '#b98d49', roughness: 0.34, metalness: 0.9 });
  private readonly dark = new MeshStandardMaterial({ roughness: 0.9 });
  private readonly strip = new MeshBasicMaterial();
  private ledges: Mesh[] = [];
  private rows = 0;
  private mode: ModeId = 'flow';

  constructor() {
    const { scene, key, floor, wall } = this;
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.001;
    floor.renderOrder = 2;
    floor.receiveShadow = true;
    wall.position.set(0, 12, -9);
    wall.receiveShadow = true;
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 26;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 5;
    this.lamps[0]!.position.set(-4.7, 2.5, -5.2);
    this.lamps[1]!.position.set(4.7, 2.5, -5.2);
    for (const x of [-4.7, 4.7]) {
      const pool = new Mesh(new PlaneGeometry(9, 9), new MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false }));
      pool.position.set(x, 2.9, -8.9);
      this.pools.push(pool);
    }
    scene.add(floor, wall, key, key.target, this.ambient, ...this.lamps, ...this.pools, ...Object.values(this.groups));
    this.buildFlow();
    this.buildCrate();
    this.buildRing();
  }

  private box(group: Group, size: [number, number, number], at: [number, number, number], material: Material = this.wood): Mesh {
    const mesh = new Mesh(new BoxGeometry(...size), material);
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  /** 両脇の床置きランプ */
  private buildFlow(): void {
    for (const side of [-1, 1]) {
      const pole = new Mesh(new CylinderGeometry(0.03, 0.03, 2.2, 12), this.brass);
      pole.position.set(side * 4.7, 1.1, -5.6);
      const foot = new Mesh(new CylinderGeometry(0.42, 0.46, 0.07, 32), this.brass);
      foot.position.set(side * 4.7, 0.035, -5.6);
      const shade = new Mesh(new CylinderGeometry(0.34, 0.56, 0.62, 40, 1, true), this.strip);
      shade.position.set(side * 4.7, 2.5, -5.6);
      this.groups.flow.add(pole, foot, shade);
    }
  }

  private buildCrate(): void {
    const { half, back, front, lip } = CRATE;
    const depth = front - back;
    const middle = (front + back) / 2;
    const group = this.groups.crate;
    this.box(group, [half * 2 + 0.2, 0.08, depth], [0, 0, middle]);
    for (const side of [-1, 1]) {
      for (const y of [0.3, 0.83]) this.box(group, [0.09, 0.44, depth], [side * (half + 0.055), y, middle]);
      for (const z of [back + 0.1, front - 0.1]) this.box(group, [0.13, 1.12, 0.13], [side * (half + 0.03), 0.53, z]);
    }
    this.box(group, [half * 2 + 0.2, 1.02, 0.09], [0, 0.52, back]);
    this.box(group, [half * 2 + 0.2, lip, 0.09], [0, lip / 2, front]);
    // 箱を載せる台
    this.box(group, [9.5, 0.22, 8.6], [0, -0.16, -0.6]);
  }

  /** 円い台と、縁の灯り */
  private buildRing(): void {
    const { radius } = RING;
    const plate = new Mesh(new CylinderGeometry(radius + 1.35, radius + 1.45, 0.2, 96), this.wood);
    plate.position.set(0, -0.1, -radius);
    plate.receiveShadow = true;
    const edge = new Mesh(new TorusGeometry(radius + 1.42, 0.022, 8, 128), this.strip);
    edge.rotation.x = Math.PI / 2;
    edge.position.set(0, -0.16, -radius);
    const inner = new Mesh(new CircleGeometry(radius - 1.2, 72), this.dark);
    inner.rotation.x = -Math.PI / 2;
    inner.position.set(0, 0.006, -radius);
    inner.receiveShadow = true;
    this.groups.ring.add(plate, edge, inner);
  }

  /** 壁の棚板。段数が変わったときだけ作り直す */
  private buildWall(rows: number): void {
    if (rows === this.rows) return;
    this.rows = rows;
    const group = this.groups.wall;
    for (const mesh of this.ledges) {
      mesh.geometry.dispose();
      group.remove(mesh);
    }
    this.ledges = Array.from({ length: rows }, (_, row) => WALL.base + row * WALL.pitch - 1.06).flatMap((y) => [
      this.box(group, [60, 0.09, 0.5], [0, y, 0.12]),
      this.box(group, [60, 0.13, 0.05], [0, y + 0.06, 0.37]),
    ]);
  }

  setMode(mode: ModeId, rows: number): void {
    this.mode = mode;
    for (const [id, group] of Object.entries(this.groups)) group.visible = id === mode;
    if (mode === 'wall') this.buildWall(rows);
    const flat = mode === 'flow' || mode === 'ring';
    this.wall.position.z = mode === 'wall' ? -0.2 : mode === 'ring' ? -16 : -9;
    this.floor.visible = mode !== 'wall';
    this.floor.position.y = mode === 'crate' ? -0.28 : mode === 'ring' ? -0.21 : -0.001;
    for (const pool of this.pools) pool.visible = mode === 'flow';
    for (const lamp of this.lamps) lamp.visible = mode !== 'wall';
    const { key } = this;
    if (mode === 'wall') {
      key.position.set(-1.5, rows * WALL.pitch + 4, 10);
      key.target.position.set(0, (rows * WALL.pitch) / 2, 0);
      key.angle = 0.85;
    } else {
      key.position.set(flat ? 1.6 : 2.6, flat ? 7.5 : 8.6, flat ? 7 : 4.6);
      key.target.position.set(0, 0.8, mode === 'crate' ? -0.6 : 0);
      key.angle = 0.62;
    }
    this.floor.material.opacity = mode === 'flow' ? this.gloss : 1;
  }

  private gloss = 0.8;
  retheme(theme: ThemeId): void {
    const tone = TONES[theme];
    this.scene.background = new Color(tone.wall);
    this.wall.material.color.set(tone.wall);
    this.floor.material.color.set(tone.floor);
    this.dark.color.set(tone.floor);
    this.gloss = tone.gloss;
    this.ambient.intensity = tone.ambient;
    this.key.intensity = tone.key;
    this.key.color.set(theme === 'night' ? '#ffe3bd' : '#fff4e4');
    for (const lamp of this.lamps) {
      lamp.intensity = tone.lamp;
      lamp.color.set(tone.glow);
    }
    this.strip.color.set(tone.glow);
    for (const pool of this.pools) {
      const material = pool.material as MeshBasicMaterial;
      material.color.set(tone.glow);
      material.opacity = theme === 'night' ? 0.34 : 0.3;
    }
    this.wood.map = woodTexture(theme);
    this.wood.needsUpdate = true;
    this.setMode(this.mode, this.rows || 3);
  }
}
