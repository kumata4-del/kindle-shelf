import {
  AdditiveBlending, BoxGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, CylinderGeometry, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, Scene, SphereGeometry, SpotLight, SRGBColorSpace, TubeGeometry, Vector3, type Object3D, type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BRAND } from '../brand.ts';
import type { ThemeId } from '../core/prefs.ts';
import { TONES, woodTexture } from './room.ts';

const TAU = Math.PI * 2;
const RADIUS = 1.5; // 盤
const CENTER = new Vector3(-0.42, 0.642, 0.08); // 盤が載る位置
const PIVOT = new Vector3(1.9, 0.89, -1.12); // アームの支点
const ARM = 2.66; // 支点から針先まで
const RPM = 100 / 3;
/** 盤を取り出してから、針が降りて回り続けるまでの秒数 */
const SET_TIME = 3.1;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const during = (time: number, from: number, to: number) => ease(clamp((time - from) / (to - from)));

function canvasTexture(size: number, draw: (c: CanvasRenderingContext2D, size: number) => void): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d')!, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** 溝。曲の切れ目に幅の違う筋を入れる */
export const grooves = () => canvasTexture(1024, (c, size) => {
  const half = size / 2;
  c.fillStyle = '#0b0b0c';
  c.fillRect(0, 0, size, size);
  for (let r = half * 0.36; r < half * 0.985; r += 1.15) {
    const track = [0.47, 0.6, 0.71, 0.84].some((at) => Math.abs(r / half - at) < 0.006);
    const shade = track ? 40 : 16 + ((r * 7919) % 1) * 15;
    c.strokeStyle = `rgb(${shade},${shade},${shade + 1})`;
    c.lineWidth = 0.8;
    c.beginPath();
    c.arc(half, half, r, 0, TAU);
    c.stroke();
  }
});

/** 盤に映る灯り。盤が回っても動かないので、溝とは別の板に描く */
export const sheen = () => canvasTexture(512, (c, size) => {
  const half = size / 2;
  for (const [from, spread, alpha] of [[-0.7, 0.3, 0.34], [-0.7 + Math.PI, 0.3, 0.24], [0.9, 0.16, 0.1], [0.9 + Math.PI, 0.16, 0.08]] as const) {
    for (let i = 0; i < 24; i++) {
      const width = spread * (1 - i / 24);
      c.fillStyle = `rgba(255,240,220,${alpha / 12})`;
      c.beginPath();
      c.moveTo(half, half);
      c.arc(half, half, half * 0.985, from - width, from + width);
      c.fill();
    }
  }
  c.globalCompositeOperation = 'destination-out';
  c.beginPath();
  c.arc(half, half, half * 0.35, 0, TAU);
  c.fill();
});

const strobe = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 32;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#8f8b84';
  c.fillRect(0, 0, 2048, 32);
  c.fillStyle = '#e9e4da';
  for (let i = 0; i < 128; i++) for (const y of [6, 19]) c.fillRect(i * 16 + (y > 10 ? 4 : 0), y, 8, 7);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
};

/** 針先が半径 r に来るときの、アームの向き */
function armAngle(r: number): number {
  const [dx, dz] = [CENTER.x - PIVOT.x, CENTER.z - PIVOT.z];
  const far = Math.hypot(dx, dz);
  return -(Math.atan2(dz, dx) - Math.acos((far * far + ARM * ARM - r * r) / (2 * far * ARM)));
}
const REST = armAngle(RADIUS + 0.42);
const START = armAngle(RADIUS - 0.07);
const LAST = armAngle(0.66);

interface Sleeve {
  position: Vector3;
  turn: number;
  tilt: number;
  scale: number;
}
export const BESIDE: Sleeve = { position: new Vector3(-3.35, 1.42, -1.75), turn: 0.42, tilt: -0.13, scale: 1.3 };
export const BEHIND: Sleeve = { position: new Vector3(-1.15, 1.5, -2.55), turn: 0.16, tilt: -0.16, scale: 1.3 };

/** ターンテーブル。盤がジャケットから滑り出て、プラッターに載り、針が降りる */
export class Deck {
  readonly scene = new Scene();
  /** ジャケットを立てかける場所。狭い画面では、横ではなく本体の後ろに立てる */
  sleeve = BESIDE;
  private readonly disc = new Group();
  private readonly platter = new Group();
  private readonly arm = new Group();
  private readonly label: MeshStandardMaterial;
  private readonly wood = new MeshStandardMaterial({ roughness: 0.5 });
  private readonly table = new MeshStandardMaterial({ roughness: 0.62 });
  private readonly wall = new MeshStandardMaterial({ roughness: 0.95 });
  private readonly ambient = new HemisphereLight('#fff', '#8a7a68', 1);
  private readonly key = new SpotLight('#fff', 1, 0, 0.6, 0.65, 1.6);
  private readonly lamp = new MeshBasicMaterial({ color: '#ff9d3c' });
  /** 盤を載せ始めてからの秒数 */
  private time = 0;
  private speed = 0;
  private angle = 0;
  private lift = 1;
  /** 針の進み 0〜1 */
  private progress = 0;
  playing = true;

  constructor() {
    const steel = new MeshStandardMaterial({ color: '#c9c5bd', roughness: 0.24, metalness: 0.95 });
    const brass = new MeshStandardMaterial({ color: '#c4964c', roughness: 0.28, metalness: 0.95 });
    const black = new MeshStandardMaterial({ color: '#141210', roughness: 0.55 });
    const put = (parent: Object3D, mesh: Mesh, x: number, y: number, z: number) => {
      mesh.position.set(x, y, z);
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const { scene } = this;
    const table = put(scene, new Mesh(new BoxGeometry(26, 0.3, 9), this.table), 0, -0.15, -0.4);
    table.castShadow = false;
    const wall = put(scene, new Mesh(new PlaneGeometry(60, 24), this.wall), 0, 9, -4.2);
    wall.castShadow = false;

    // 本体
    put(scene, new Mesh(new RoundedBoxGeometry(5, 0.42, 3.9, 4, 0.07), this.wood), 0, 0.31, 0);
    put(scene, new Mesh(new RoundedBoxGeometry(4.86, 0.05, 3.76, 2, 0.02), black), 0, 0.53, 0);
    for (const [x, z] of [[-2.1, -1.6], [2.1, -1.6], [-2.1, 1.6], [2.1, 1.6]] as const) put(scene, new Mesh(new CylinderGeometry(0.2, 0.24, 0.12, 28), steel), x, 0.06, z);

    // プラッター
    this.platter.position.set(CENTER.x, 0.55, CENTER.z);
    const rim = new Mesh(new CylinderGeometry(1.6, 1.6, 0.13, 96), [new MeshStandardMaterial({ map: strobe(), roughness: 0.35, metalness: 0.7 }), steel, steel]);
    put(this.platter, rim, 0, 0, 0);
    put(this.platter, new Mesh(new CylinderGeometry(1.54, 1.54, 0.02, 72), black), 0, 0.07, 0);
    put(this.platter, new Mesh(new CylinderGeometry(0.022, 0.022, 0.16, 12), steel), 0, 0.13, 0);
    scene.add(this.platter);

    // 盤
    const vinyl = new MeshStandardMaterial({ map: grooves(), roughness: 0.32, metalness: 0.25 });
    const edge = new MeshStandardMaterial({ color: '#0c0c0d', roughness: 0.4 });
    put(this.disc, new Mesh(new CylinderGeometry(RADIUS, RADIUS, 0.022, 96), [edge, vinyl, vinyl]), 0, 0, 0);
    this.label = new MeshStandardMaterial({ roughness: 0.75 });
    const label = put(this.disc, new Mesh(new CircleGeometry(0.52, 64), this.label), 0, 0.0125, 0);
    label.rotation.x = -Math.PI / 2;
    label.castShadow = false;
    scene.add(this.disc);
    const shine = new Mesh(new CircleGeometry(RADIUS, 72), new MeshBasicMaterial({ map: sheen(), transparent: true, blending: AdditiveBlending, depthWrite: false }));
    shine.rotation.x = -Math.PI / 2;
    shine.position.set(CENTER.x, CENTER.y + 0.03, CENTER.z);
    this.shine = shine;
    scene.add(shine);

    // アームの台と腕。腕は支点から +x へ伸ばして作り、向きは回転で決める
    put(scene, new Mesh(new CylinderGeometry(0.36, 0.4, 0.1, 48), steel), PIVOT.x, 0.6, PIVOT.z);
    put(scene, new Mesh(new CylinderGeometry(0.15, 0.17, 0.26, 32), brass), PIVOT.x, 0.73, PIVOT.z);
    this.arm.position.copy(PIVOT);
    const curve = new CatmullRomCurve3([[-0.42, 0, 0], [0, 0, 0], [0.9, 0, 0.02], [1.6, 0, 0.14], [2.1, -0.02, 0.1], [2.4, -0.05, 0.02]].map(([x, y, z]) => new Vector3(x, y, z)));
    put(this.arm, new Mesh(new TubeGeometry(curve, 48, 0.031, 12), steel), 0, 0, 0);
    const weight = put(this.arm, new Mesh(new CylinderGeometry(0.15, 0.15, 0.27, 36), black), -0.42, 0, 0);
    weight.rotation.z = Math.PI / 2;
    const ring = put(this.arm, new Mesh(new CylinderGeometry(0.152, 0.152, 0.03, 36), brass), -0.32, 0, 0);
    ring.rotation.z = Math.PI / 2;
    put(this.arm, new Mesh(new BoxGeometry(0.36, 0.05, 0.16), black), 2.52, -0.07, 0);
    put(this.arm, new Mesh(new BoxGeometry(0.17, 0.1, 0.11), brass), ARM - 0.07, -0.13, 0);
    put(this.arm, new Mesh(new CylinderGeometry(0.008, 0.002, 0.06, 8), steel), ARM, -0.205, 0);
    scene.add(this.arm);

    // 操作部
    for (const [x, r] of [[1.35, 0.19], [1.86, 0.13]] as const) {
      put(scene, new Mesh(new CylinderGeometry(r, r * 1.06, 0.1, 40), x < 1.5 ? steel : brass), x, 0.6, 1.48);
    }
    put(scene, new Mesh(new BoxGeometry(0.035, 0.012, 0.9), steel), 2.18, 0.56, 0.55);
    put(scene, new Mesh(new BoxGeometry(0.16, 0.05, 0.1), brass), 2.18, 0.58, 0.72);
    const light = new Mesh(new SphereGeometry(0.034, 16, 12), this.lamp);
    light.position.set(-2.12, 0.565, 1.6);
    scene.add(light);
    const plate = new Mesh(new PlaneGeometry(1.3, 0.13), new MeshBasicMaterial({ transparent: true, map: nameplate() }));
    plate.rotation.x = -Math.PI / 2;
    plate.position.set(-1.35, 0.557, 1.6);
    scene.add(plate);

    this.key.position.set(-3.2, 7.2, 4.6);
    this.key.target.position.set(-0.2, 0.4, -0.2);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.bias = -0.0005;
    this.key.shadow.normalBias = 0.02;
    this.key.shadow.radius = 5;
    scene.add(this.key, this.key.target, this.ambient);
  }
  private readonly shine: Mesh;

  setLabel(map: Texture | null, color: string): void {
    this.label.map = map;
    this.label.color.set(map ? '#ffffff' : color);
    this.label.needsUpdate = true;
  }

  retheme(theme: ThemeId): void {
    const tone = TONES[theme];
    this.scene.background = new Color(tone.wall);
    this.wall.color.set(tone.wall);
    this.wood.map = this.table.map = woodTexture(theme);
    this.table.color.set(theme === 'night' ? '#7d6f66' : '#ffffff');
    this.wood.needsUpdate = this.table.needsUpdate = true;
    this.ambient.intensity = tone.ambient * 0.9;
    this.key.intensity = tone.key * 1.15;
    this.key.color.set(theme === 'night' ? '#ffdcae' : '#fff4e4');
  }

  /** 盤をジャケットに戻した状態から始める。still なら、もう回っているところから */
  start(still: boolean): void {
    this.time = still ? SET_TIME : 0;
    this.speed = still ? 1 : 0;
    this.lift = still ? 0 : 1;
    this.progress = 0;
    this.playing = true;
    this.pose();
  }

  /** dt 秒だけ進める。まだ動きが続くなら true */
  step(dt: number, still: boolean): boolean {
    this.time = Math.min(SET_TIME, this.time + dt);
    const down = this.playing && this.time >= SET_TIME - 0.75;
    const wanted = this.playing && this.time > 1.5 ? 1 : 0;
    this.speed += Math.sign(wanted - this.speed) * Math.min(Math.abs(wanted - this.speed), dt * 1.1);
    this.lift += Math.sign((down ? 0 : 1) - this.lift) * Math.min(Math.abs((down ? 0 : 1) - this.lift), dt * 1.6);
    if (still) this.speed = 0;
    this.angle = (this.angle - (this.speed * dt * RPM * TAU) / 60) % TAU;
    if (down) this.progress = Math.min(1, this.progress + dt / 900);
    this.pose();
    return this.time < SET_TIME || this.speed > 0 || (this.lift > 0 && this.lift < 1);
  }

  private pose(): void {
    const { time, sleeve: from } = this;
    // ジャケットの右の口から出て、弧を描いて水平になり、軸に落ちる
    const out = during(time, 0.15, 0.75);
    const fly = during(time, 0.6, 1.55);
    const drop = during(time, 1.45, 1.75);
    const right = new Vector3(Math.cos(from.turn), 0, -Math.sin(from.turn));
    const start = from.position.clone().addScaledVector(right, out * 2.5);
    const above = CENTER.clone().setY(CENTER.y + 0.75);
    this.disc.position.lerpVectors(start, above, fly);
    this.disc.position.y += Math.sin(fly * Math.PI) * 0.5 - drop * 0.75;
    const standing = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), from.turn).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2 + from.tilt));
    const lying = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), this.angle);
    this.disc.quaternion.slerpQuaternions(standing, lying, fly);
    this.disc.scale.setScalar(1 - (1 - fly) * 0.16);
    this.platter.rotation.y = this.angle;
    const swing = during(time, SET_TIME - 1.4, SET_TIME - 0.75);
    this.arm.rotation.set(0, REST + (START + (LAST - START) * this.progress - REST) * swing, this.lift * 0.05);
    (this.shine.material as MeshBasicMaterial).opacity = drop * 0.9;
    this.lamp.color.set(this.playing ? '#ff9d3c' : '#5a2f12');
  }
}

function nameplate(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 64;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#c9a25c';
  c.font = '700 36px "Zen Kaku Gothic New", sans-serif';
  c.letterSpacing = '9px';
  c.textBaseline = 'middle';
  c.fillText(BRAND.short.toUpperCase(), 6, 34);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
