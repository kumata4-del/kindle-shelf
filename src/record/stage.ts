import {
  AdditiveBlending, BoxGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PMREMGenerator, Raycaster, SRGBColorSpace, Texture, Vector2, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { prefs, type ModeId } from '../core/prefs.ts';
import type { Item } from '../core/types.ts';
import { paletteOf } from '../cover/palette.ts';
import { needFonts } from '../cover/type.ts';
import { paint } from '../cover/view.ts';
import { BEHIND, BESIDE, Deck, grooves, sheen } from './deck.ts';
import { deckShot, limit, pose, positionOf, reach, shot, wallRows, type Pose, type Shot } from './layouts.ts';
import { Room } from './room.ts';

export interface Inset {
  top: number;
  right: number;
  bottom: number;
  left: number;
}
export interface StageEvents {
  select: (index: number) => void;
  play: (index: number) => void;
}
/** 3D と、WebGL が使えないときの平面。操作のしかたは同じ */
export interface Stage {
  readonly el: HTMLElement;
  readonly flat: boolean;
  setItems: (items: Item[], index: number) => void;
  setMode: (mode: ModeId) => void;
  go: (index: number) => void;
  play: (item: Item) => void;
  toggle: (playing: boolean) => void;
  eject: () => void;
  setInset: (inset: Inset) => void;
  retheme: () => void;
  resume: () => void;
  pause: () => void;
}

const still = matchMedia('(prefers-reduced-motion: reduce)');
const FOV = 32;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** ジャケットの絵。近くの本から 1 枚ずつ描き、古いものから捨てる */
class Jackets {
  private readonly made = new Map<string, { texture: Texture; ready: boolean }>();
  private readonly waiting = new Map<string, Item>();
  /** いま見えている本を、近い順に並べたもの */
  private order: string[] = [];
  private working = false;
  private readonly size = innerWidth < 700 ? 320 : 416;
  private readonly limit = 96;
  private readonly ready: () => void;
  constructor(ready: () => void) {
    this.ready = ready;
  }

  static key(item: Item): string {
    return [item.id, item.design, item.image, item.genre, item.title, item.author].join('\n');
  }
  /** 描けていれば絵を返す。まだなら描く予定に入れて null を返す */
  get(item: Item): Texture | null {
    const key = Jackets.key(item);
    const known = this.made.get(key);
    if (!known) {
      this.waiting.set(key, item);
      return null;
    }
    this.made.delete(key);
    this.made.set(key, known);
    return known.ready ? known.texture : null;
  }
  /** この場面で要るものだけを残し、近い順に描き始める */
  settle(wanted: string[]): void {
    this.order = wanted;
    for (const key of this.waiting.keys()) if (!wanted.includes(key)) this.waiting.delete(key);
    if (!this.waiting.size) return;
    // 書体は 1 枚ずつ待たず、見えている分をまとめて取り寄せておく
    void needFonts([...this.waiting.values()].map(({ title, author }) => title + author).join(''));
    if (!this.working) void this.work();
  }
  private async work(): Promise<void> {
    this.working = true;
    while (this.waiting.size) {
      const key = this.order.find((name) => this.waiting.has(name))!;
      const item = this.waiting.get(key)!;
      this.waiting.delete(key);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = this.size;
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 8;
      const entry = { texture, ready: false };
      this.made.set(key, entry);
      await paint(canvas, item);
      entry.ready = true;
      for (const [old, { texture: gone }] of this.made) {
        if (this.made.size <= this.limit) break;
        gone.dispose();
        this.made.delete(old);
      }
      this.ready();
      await new Promise(requestAnimationFrame); // 1 コマに 1 枚まで
    }
    this.working = false;
  }
}

interface Slot {
  index: number;
  mesh: Mesh<BoxGeometry, MeshStandardMaterial[]>;
  mirror: Mesh<BoxGeometry, MeshStandardMaterial[]>;
  front: MeshStandardMaterial;
  /** 並べ方が替わる前にいた場所 */
  from: Pose | null;
  now: Pose;
  /** ウォールで選ばれている度合い 0〜1 */
  hot: number;
}

export class Stage3D implements Stage {
  readonly el = document.createElement('div');
  readonly flat = false;
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: WebGLRenderer;
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 80);
  private readonly room = new Room();
  private readonly deck = new Deck();
  private readonly jackets = new Jackets(() => this.invalidate());
  private readonly geometry = new BoxGeometry(2, 2, 0.05);
  private readonly side = new MeshStandardMaterial({ color: '#a4977f', roughness: 0.95 });
  private readonly back = new MeshStandardMaterial({ color: '#26201c', roughness: 0.85 });
  private readonly vinyl = new Mesh(new CylinderGeometry(0.95, 0.95, 0.014, 64), new MeshStandardMaterial({ map: grooves(), roughness: 0.45, emissive: '#0c0c0e' }));
  private readonly hero: Mesh<BoxGeometry, MeshStandardMaterial[]>;
  private readonly slots = new Map<number, Slot>();
  private readonly spare: Slot[] = [];
  private readonly events: StageEvents;
  private items: Item[] = [];
  private index = 0;
  private position = 0;
  private target = 0;
  private morph = 0;
  private mode: ModeId = 'flow';
  private rows = 3;
  private inset: Inset = { top: 0, right: 0, bottom: 0, left: 0 };
  private view: Shot = shot('flow', 1.6, 3);
  private playing: Item | null = null;
  private running = false;
  private awake = false;
  private last = 0;
  private slow = 0;
  private ratio = Math.min(devicePixelRatio || 1, 1.75);

  /** WebGL が使えなければ null。three に任せるとコンソールにエラーが出るので、先に自分で確かめる */
  static create(events: StageEvents): Stage3D | null {
    const canvas = document.createElement('canvas');
    try {
      const context = canvas.getContext('webgl2', { antialias: true, powerPreference: 'default' });
      return context ? new Stage3D(canvas, context, events) : null;
    } catch {
      return null;
    }
  }

  private constructor(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, events: StageEvents) {
    this.canvas = canvas;
    this.events = events;
    this.el.className = 'stage';
    this.el.append(canvas);
    this.renderer = new WebGLRenderer({ canvas, context, antialias: true });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.setPixelRatio(this.ratio);

    // 正面・裏・四辺の 3 つに分け直し、1 枚を 3 回の描画で済ませる
    const index = [...this.geometry.index!.array];
    this.geometry.setIndex([...index.slice(24, 30), ...index.slice(30, 36), ...index.slice(0, 24)]);
    this.geometry.clearGroups();
    this.geometry.addGroup(0, 6, 0);
    this.geometry.addGroup(6, 6, 1);
    this.geometry.addGroup(12, 24, 2);
    this.hero = new Mesh(this.geometry, [this.newFront(), this.back, this.side]);
    this.hero.castShadow = true;
    this.deck.scene.add(this.hero);
    this.vinyl.rotation.x = Math.PI / 2;
    const shine = new Mesh(new CircleGeometry(0.95, 64), new MeshBasicMaterial({ map: sheen(), transparent: true, blending: AdditiveBlending, depthWrite: false }));
    shine.position.y = 0.009;
    shine.rotation.set(-Math.PI / 2, 0, 0.5);
    this.vinyl.add(shine);

    this.light();
    this.retheme();
    this.listen();
    new ResizeObserver(() => this.resize()).observe(this.el);
    canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => {
      this.light();
      this.invalidate();
    });
  }

  private newFront(): MeshStandardMaterial {
    return new MeshStandardMaterial({ roughness: 0.58, envMapIntensity: 0.5 });
  }
  /** 金属に映る、ぼんやりした部屋 */
  private light(): void {
    const maker = new PMREMGenerator(this.renderer);
    const environment = maker.fromScene(new RoomEnvironment(), 0.04).texture;
    this.room.scene.environment = this.deck.scene.environment = environment;
    maker.dispose();
  }

  setItems(items: Item[], index: number): void {
    this.items = items;
    this.index = Math.min(index, Math.max(0, items.length - 1));
    this.position = this.target = positionOf(this.mode, this.index, this.rows);
    for (const slot of [...this.slots.values()]) this.release(slot);
    if (this.playing) {
      const next = items.find(({ id }) => id === this.playing!.id);
      if (next) this.playing = next;
    }
    this.invalidate();
  }

  setMode(mode: ModeId): void {
    if (mode === this.mode && this.awake) return;
    for (const slot of this.slots.values()) slot.from = { ...slot.now };
    this.mode = mode;
    this.morph = still.matches ? 0 : 1;
    this.position = this.target = positionOf(mode, this.index, this.rows);
    this.room.setMode(mode, this.rows);
    this.invalidate();
  }

  go(index: number): void {
    this.index = Math.min(Math.max(0, index), Math.max(0, this.items.length - 1));
    this.target = positionOf(this.mode, this.index, this.rows);
    // 遠くへ飛ぶときは、途中を全部めくらず、近くまで寄せてから滑り込む
    const far = this.target - this.position;
    if (Math.abs(far) > 14) this.position = this.target - Math.sign(far) * 6;
    if (still.matches) this.position = this.target;
    this.invalidate();
  }

  play(item: Item): void {
    const swapped = this.playing !== null;
    this.playing = item;
    this.canvas.classList.remove('dip');
    void this.canvas.offsetWidth; // 同じ動きを続けて始められるよう、いったん外した状態を反映させる
    this.canvas.classList.add('dip');
    this.deck.start(still.matches);
    if (swapped) this.deck.step(0.1, still.matches);
    this.invalidate();
  }
  toggle(playing: boolean): void {
    this.deck.playing = playing;
    this.invalidate();
  }
  eject(): void {
    this.playing = null;
    this.canvas.classList.remove('dip');
    void this.canvas.offsetWidth;
    this.canvas.classList.add('dip');
    this.invalidate();
  }

  setInset(inset: Inset): void {
    this.inset = inset;
    this.invalidate();
  }
  retheme(): void {
    this.room.retheme(prefs.theme);
    this.deck.retheme(prefs.theme);
    this.room.scene.environmentIntensity = this.deck.scene.environmentIntensity = { night: 0.28, wood: 0.5, nordic: 0.62 }[prefs.theme];
    this.invalidate();
  }
  resume(): void {
    this.awake = true;
    this.resize();
  }
  pause(): void {
    this.awake = false;
  }

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.el;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.invalidate();
  }

  private get still(): boolean {
    return !this.awake || document.hidden || !this.el.clientWidth;
  }
  invalidate(): void {
    if (this.running || this.still) return;
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame((now) => this.frame(now));
  }

  private frame(now: number): void {
    this.running = false;
    if (this.still) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    const busy = this.playing ? this.frameDeck(dt) : this.frameShelf(dt);
    this.pace(dt, busy);
    if (!busy) return;
    this.running = true;
    requestAnimationFrame((next) => this.frame(next));
  }

  /** 重い端末では、動きが続くあいだに描画の細かさを下げる */
  private pace(dt: number, busy: boolean): void {
    this.slow = busy && dt > 0.034 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow < 24 || this.ratio <= 1) return;
    this.slow = 0;
    this.ratio = Math.max(1, this.ratio - 0.25);
    this.renderer.setPixelRatio(this.ratio);
    this.resize();
  }

  private aim(next: Shot, dt: number, snap: boolean): boolean {
    const t = snap ? 1 : 1 - Math.exp(-dt * 7);
    const { view } = this;
    const gap = Math.abs(next.w - view.w) + Math.abs(next.h - view.h) + Math.abs(next.above - view.above) + Math.abs(next.center[1] - view.center[1]);
    this.view = {
      w: lerp(view.w, next.w, t), h: lerp(view.h, next.h, t), above: lerp(view.above, next.above, t),
      center: view.center.map((value, i) => lerp(value, next.center[i]!, t)) as Shot['center'],
    };
    const { w, h, center, above } = this.view;
    const [W, H] = [this.el.clientWidth, this.el.clientHeight];
    const { top, right, bottom, left } = this.inset;
    const [free, tall] = [Math.max(120, W - left - right), Math.max(100, H - top - bottom)];
    const half = Math.tan((FOV * Math.PI) / 360);
    const far = Math.max((h * H) / tall / (2 * half), (w * W) / free / (2 * half * this.camera.aspect));
    this.camera.position.set(center[0], center[1] + Math.sin(above) * far, center[2] + Math.cos(above) * far);
    this.camera.lookAt(...center);
    // 操作パネルに隠れない場所の真ん中へ、絵ごとずらす
    this.camera.setViewOffset(W, H, Math.round(W / 2 - (left + free / 2)), Math.round(H / 2 - (top + tall / 2)), W, H);
    this.camera.updateProjectionMatrix();
    return gap > 0.01;
  }

  private frameDeck(dt: number): boolean {
    const narrow = this.el.clientWidth - this.inset.right < 620;
    const spot = this.deck.sleeve = narrow ? BEHIND : BESIDE;
    this.hero.position.copy(spot.position);
    this.hero.rotation.set(spot.tilt, spot.turn, 0, 'YXZ');
    this.hero.scale.setScalar(spot.scale);
    this.aim(deckShot(narrow), dt, true);
    const item = this.playing!;
    const map = this.jackets.get(item);
    this.jackets.settle([Jackets.key(item)]);
    const front = this.hero.material[0]!;
    if (front.map !== map) {
      front.map = map;
      front.needsUpdate = true;
      this.deck.setLabel(map, paletteOf(item).base);
    }
    front.color.set(map ? '#ffffff' : paletteOf(item).base);
    const moving = this.deck.step(dt, still.matches);
    this.renderer.render(this.deck.scene, this.camera);
    return moving;
  }

  private frameShelf(dt: number): boolean {
    const aspect = (this.el.clientWidth - this.inset.left - this.inset.right) / Math.max(100, this.el.clientHeight - this.inset.top - this.inset.bottom);
    const rows = wallRows(aspect);
    if (rows !== this.rows) {
      this.rows = rows;
      this.position = this.target = positionOf(this.mode, this.index, rows);
      this.room.setMode(this.mode, rows);
    }
    const gap = this.target - this.position;
    this.position = Math.abs(gap) < 0.0015 || still.matches ? this.target : this.position + gap * (1 - Math.exp(-dt * 9));
    this.morph = Math.max(0, this.morph - dt / 0.7);
    const turning = this.aim(shot(this.mode, aspect, rows), dt, this.morph === 0 && still.matches);
    const warm = this.place(dt);
    this.renderer.render(this.room.scene, this.camera);
    return this.pressed || this.position !== this.target || this.morph > 0 || turning || warm;
  }

  /** 見える範囲のジャケットに、本と場所を割り当てる */
  private place(dt: number): boolean {
    const { mode, rows, items } = this;
    const [before, after] = reach(mode);
    const unit = mode === 'wall' ? rows : 1;
    const middle = Math.round(this.position);
    const [first, last] = [Math.max(0, (middle - before) * unit), Math.min(items.length, (middle + after + 1) * unit)];
    for (const slot of [...this.slots.values()]) if (slot.index < first || slot.index >= last) this.release(slot);
    const t = this.morph * this.morph * (3 - 2 * this.morph);
    const ease = 1 - Math.exp(-dt * 10);
    const wanted: [number, string][] = [];
    let warm = false;
    const mirrored = mode === 'flow';
    for (let index = first; index < last; index++) {
      const slot = this.slots.get(index) ?? this.take(index);
      const item = items[index]!;
      const chosen = Number(index === this.index);
      slot.hot = Math.abs(chosen - slot.hot) < 0.01 || still.matches ? chosen : lerp(slot.hot, chosen, ease);
      if (slot.hot !== chosen) warm = true;
      const to = pose(mode, index, this.position, rows, items.length);
      if (mode === 'wall') {
        to.z += slot.hot * 0.42;
        to.light = 0.76 + slot.hot * 0.24;
      }
      const { from } = slot;
      if (from && t > 0) for (const key of ['x', 'y', 'z', 'tilt', 'turn', 'light'] as const) to[key] = lerp(to[key], from[key], t);
      else slot.from = null;
      slot.now = to;
      for (const mesh of [slot.mesh, slot.mirror]) {
        const sign = mesh === slot.mesh ? 1 : -1;
        mesh.position.set(to.x, to.y * sign, to.z);
        mesh.rotation.set(to.tilt * sign, to.turn, 0, 'YXZ');
        mesh.scale.y = sign;
      }
      slot.mirror.visible = mirrored;
      const map = this.jackets.get(item);
      wanted.push([Math.abs(index / unit - this.position), Jackets.key(item)]);
      if (slot.front.map !== map) {
        slot.front.map = map;
        slot.front.needsUpdate = true;
      }
      slot.front.color.set(map ? '#ffffff' : paletteOf(item).base).multiplyScalar(to.light);
    }
    this.jackets.settle(wanted.sort((a, b) => a[0] - b[0]).map(([, key]) => key));
    // 選んだジャケットの右の口から、盤を少しのぞかせる
    const chosen = this.slots.get(this.index);
    this.vinyl.visible = Boolean(chosen) && mode !== 'crate';
    if (chosen) {
      if (this.vinyl.parent !== chosen.mesh) chosen.mesh.add(this.vinyl);
      this.vinyl.position.set(0.05 + 0.33 * chosen.hot * (1 - this.morph), 0, 0);
    }
    return warm;
  }

  private take(index: number): Slot {
    let slot = this.spare.pop();
    if (!slot) {
      const front = this.newFront();
      const mesh = new Mesh(this.geometry, [front, this.back, this.side]);
      const mirror = new Mesh(this.geometry, [front, this.back, this.side]);
      mesh.castShadow = mesh.receiveShadow = true;
      this.room.scene.add(mesh, mirror);
      slot = { index, mesh, mirror, front, from: null, now: { x: 0, y: 0, z: 0, tilt: 0, turn: 0, light: 1 }, hot: 0 };
    }
    slot.index = index;
    slot.hot = 0;
    slot.from = null;
    slot.mesh.visible = true;
    slot.mesh.userData.index = index;
    this.slots.set(index, slot);
    return slot;
  }
  private release(slot: Slot): void {
    this.slots.delete(slot.index);
    slot.mesh.visible = slot.mirror.visible = false;
    this.spare.push(slot);
  }

  // --- 指とホイール。キー操作は RecordView が受ける
  private pressed = false;
  private listen(): void {
    const { canvas } = this;
    let id = -1;
    let [x, y, moved, speed, stamp] = [0, 0, 0, 0, 0];
    canvas.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button) return;
      id = event.pointerId;
      [x, y, moved, speed, stamp] = [event.clientX, event.clientY, 0, 0, event.timeStamp];
    });
    canvas.addEventListener('pointermove', (event) => {
      if (event.pointerId !== id) {
        if (event.pointerType === 'mouse') canvas.style.cursor = !this.playing && this.hit(event) >= 0 ? 'pointer' : '';
        return;
      }
      const [dx, dy] = [event.clientX - x, event.clientY - y];
      [x, y] = [event.clientX, event.clientY];
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved < 7 || this.playing) return;
      if (!this.pressed) {
        this.pressed = true;
        canvas.setPointerCapture(id);
      }
      const unit = this.el.clientHeight / this.view.h; // 1 単位が画面で何 px か（おおよそ）
      const step = this.mode === 'crate' ? (dy - dx) / 34 : this.mode === 'wall' ? -dx / (unit * 1.5) : -dx / Math.max(46, unit * 0.45);
      const time = Math.max(1, event.timeStamp - stamp);
      stamp = event.timeStamp;
      speed = lerp(speed, (step / time) * 1000, 0.4);
      this.position = this.target = limit(this.mode, this.position + step, this.items.length, this.rows);
      this.choose(Math.round(this.position));
      this.invalidate();
    });
    const end = (event: PointerEvent) => {
      if (event.pointerId !== id) return;
      id = -1;
      if (!this.pressed) return;
      this.pressed = false;
      const coast = event.type === 'pointerup' && event.timeStamp - stamp < 90 ? speed * 0.32 : 0;
      this.target = Math.round(limit(this.mode, this.position + coast, this.items.length, this.rows));
      this.choose(this.target);
      this.invalidate();
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('click', (event) => {
      if (moved >= 7 || this.playing) return;
      const index = this.hit(event);
      if (index < 0) return;
      if (index === this.index) this.events.play(index);
      else {
        this.go(index);
        this.events.select(index);
      }
    });
    let rolled = 0;
    canvas.addEventListener('wheel', (event) => {
      if (this.playing || event.ctrlKey) return;
      event.preventDefault();
      rolled += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const steps = Math.trunc(rolled / 60);
      if (!steps) return;
      rolled -= steps * 60;
      this.target = Math.round(limit(this.mode, this.target + Math.max(-3, Math.min(3, steps)), this.items.length, this.rows));
      this.choose(this.target);
      this.invalidate();
    }, { passive: false });
    document.addEventListener('visibilitychange', () => this.invalidate());
  }

  /** 位置から、選ばれている本を決める。ウォールでは同じ段のまま列だけ動く */
  private choose(position: number): void {
    const next = Math.min(this.items.length - 1, this.mode === 'wall' ? position * this.rows + (this.index % this.rows) : position);
    if (next === this.index || next < 0) return;
    this.index = next;
    this.events.select(next);
  }

  private readonly ray = new Raycaster();
  private hit(event: MouseEvent): number {
    const box = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), this.camera);
    const found = this.ray.intersectObjects([...this.slots.values()].map(({ mesh }) => mesh), false)[0];
    return found ? Number(found.object.userData.index) : -1;
  }
}
