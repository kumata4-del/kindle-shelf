// ターンテーブル。機種（decks/）の入れ替え、アーム・プラッター・電源の動き、灯りと床の影を受け持つ。
// 機種は実寸 (mm) で作り、最後に盤の半径 150mm = CASE.R へ縮尺する
import {
  BackSide, BoxGeometry, CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShadowMaterial,
  SpotLight, Vector3, VSMShadowMap, type Camera, type Material, type Texture, type WebGLRenderer,
} from 'three';
import { CASE, DECK_POS } from './shared.ts';
import { ARM_POINTS } from './disc.ts';
import type { DeckId } from '../core/prefs.ts';
import { DECKS } from './decks/index.ts';
import { ARM_END, createKit, D, LEAD_IN, LIFT, REACH, REST, RUN_OUT, sPipe, SPINDLE, TIP_DROP, W, type Kit, type Model, type Needle, type RoomLight, type ThemeName } from './decks/kit.ts';

const MM = CASE.R / 150;

const BASE: Record<ThemeName, RoomLight> = {
  dark: { key: '#ffe2bd', keyI: 135, env: 0.9, shadow: 0.62, ao: 0.75 },
  light: { key: '#fff6e8', keyI: 135, env: 0.8, shadow: 0.30, ao: 0.42 },
};

/** テーマ別の撮影スタジオ。金属と塗膜はこの映り込みで見える */
function studio(renderer: WebGLRenderer, name: ThemeName): Texture {
  const s = new Scene();
  const card = (color: string, k: number, w: number, h: number, x: number, y: number, z: number) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(k), side: 2 }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  const room = (color: string) => s.add(new Mesh(new BoxGeometry(24, 14, 24), new MeshBasicMaterial({ color, side: BackSide })));
  if (name === 'dark') {
    room('#1c130d');
    card('#ffca8c', 6, 8, 1.2, -3, 5.8, -7);
    card('#ffb469', 6, 1.4, 6, -9, 3, 1);
    card('#fff0dc', 3.4, 4, 2.4, 3, 6.4, 3);
    card('#8a5a34', 1.3, 16, 10, 0, -5, 7); // カウンターからの照り返し
    card('#9fb0cc', 1.6, 5, 6, 10, 3, 2);
    card('#ffd9ad', 2.2, 11, 1.1, 1, 1.5, 11);
    card('#d89a55', 1.8, 14, 0.5, 0, 0.8, -10);
  } else {
    room('#a9a7a3');
    card('#ffffff', 5, 9, 5, -2, 6.8, -4);
    card('#fffaf0', 3.4, 5, 7, -10, 3, 3);
    card('#ffffff', 2.4, 4, 3, 5, 6.5, 5);
    card('#26262a', 1, 9, 1.6, 2, 2.6, -11);
    card('#3a3a3d', 1, 2.5, 6, 11, 2, 1);
    card('#2c2c2f', 1, 12, 1.2, 0, 1.2, 11);
    card('#d8d3ca', 1.1, 16, 10, 0, -5, 7);
  }
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(s, 0.015).texture;
  pmrem.dispose();
  s.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as Material).dispose(); } });
  return env;
}

/** 接地影。round は丸い台座、そうでなければ角の立った筐体 */
function contactShadow(round: boolean): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d')!;
  // Safari の canvas には filter が無い。形は枠の外に描き、ぼけた影だけを枠の中へ落とす（shadowBlur は標準偏差の 2 倍）
  Object.assign(c, { shadowColor: '#000', shadowBlur: 26, shadowOffsetX: 256 });
  c.translate(-256, 0);
  if (round) { c.beginPath(); c.ellipse(128, 128, 80, 70, 0, 0, 7); c.fill(); } else c.fillRect(48, 58, 160, 140);
  return new CanvasTexture(canvas);
}

/** 組み立てて、いまのテーマの色に塗った 1 台 */
interface Built extends Model<object> { name: DeckId; kit: Kit; theme: ThemeName | null; palette: RoomLight; points: Vector3[] }

export function createDeck({ renderer, scene, reducedMotion }: { renderer: WebGLRenderer; scene: Scene; reducedMotion: boolean }) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap; // PCF は半影に点描ノイズが出る
  // 影は動いたときだけ焼き直す。棚を見ている間はコストゼロ
  renderer.shadowMap.autoUpdate = false;

  const group = new Group();
  group.position.copy(DECK_POS);
  const body = new Group();
  body.scale.setScalar(MM);
  group.add(body);

  // 床: 柔らかい接地影と、光源からの影
  const shadows = new Map<boolean, CanvasTexture>();
  const aoMat = new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  const ao = new Mesh(new PlaneGeometry(1, 1), aoMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.4;
  ao.renderOrder = 1;
  const floorMat = new ShadowMaterial({ depthWrite: false });
  const floor = new Mesh(new PlaneGeometry(1600, 1300), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.6;
  floor.receiveShadow = true;
  floor.renderOrder = 2;
  body.add(ao, floor);

  // 主光源
  const key = new SpotLight('#fff', 0, 0, 0.3, 0.6, 2);
  key.position.set(-2.6, 6.6, 2.4);
  key.target = new Object3D();
  group.add(key, key.target);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 4;
  key.shadow.camera.far = 11;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.006;
  key.shadow.radius = 3.5;
  key.shadow.blurSamples = 14;
  const keyDir = key.position.clone().normalize();

  // 機種が使える灯りは 1 つだけ。数が変わると、画面中の材質のシェーダが作り直しになる
  const lamp = new PointLight('#fff', 0, 1.6, 2);
  body.add(lamp);

  // アームの影・映り込み用の折れ線（盤のシェーダへ渡す）
  const pipe = sPipe();
  const armLocal = [new Vector3(0, 0, 14), ...[0.23, 0.35, 0.64, 0.7, 0.76, 0.82, 0.9].map((t) => pipe.getPointAt(t)), ARM_END.clone(), new Vector3(0, -4, REACH + 6)];
  const armPoints = armLocal.map(() => new Vector3());
  const tip = new Vector3(0, -TIP_DROP, REACH);
  const tipWorld = new Vector3();
  const needle: Needle = { x: 0, z: 0, r: 0, lift: 1 };

  const envs = new Map<ThemeName, Texture>();
  const built = new Map<DeckId, Built>(); // 一度出した機種は取っておき、選び直したときに待たせない
  let now: Built; // setModel を呼ぶまで空。舞台は、作った直後に必ず呼ぶ
  let theme: ThemeName = 'dark';
  let power = 0, powerTo = 0;
  let lid = 0, lidTo = 0;
  let clock = 0; // 電源が入っている間だけ進む秒数
  let turn = 0;
  let shown = true;
  const pose = { angle01: 0, lift01: 1 };

  function make(name: DeckId): Built {
    const known = built.get(name);
    if (known) return known;
    const kit = createKit();
    const model = DECKS[name].build(kit);
    // 写しを作らず足す。機種は自分が返した物の hover を書き換えて、盤を浮き沈みさせる
    const m: Built = Object.assign(model, { name, kit, theme: null, palette: BASE[theme], points: model.points ?? armLocal });
    if (m.points.length !== ARM_POINTS) throw new Error('points の点数が disc.ts の ARM_POINTS と違います');
    built.set(name, m);
    return m;
  }
  function dress(m: Built): void {
    if (m.theme === theme) return;
    m.theme = theme;
    m.palette = { ...BASE[theme], ...DECKS[m.name].palette[theme] };
    m.setTheme(m.palette, theme);
  }
  const applyPower = () => {
    now.power?.(power, now.palette);
    lamp.intensity = (now.lamp?.intensity ?? 0) * (now.palette.lamp ?? 1) * power;
  };
  /** 時間で動く飾り。hover は盤の浮き沈み (mm) */
  const applyTick = () => {
    now.tick?.(clock, power);
    deck.spindle.y = (SPINDLE.y + (now.hover ?? 0)) * MM;
  };

  const deck = {
    group, armPoints, keyDir,
    /** 盤の中心が載る位置（group ローカル） */
    spindle: SPINDLE.clone().multiplyScalar(MM),
    /** 押すと再生・停止するもの */
    get toggles(): Object3D[] { return [...now.toggle, now.kit.platter]; },
    /** アームの角度に応じた盤の影の濃さ（レスト位置では 0） */
    armShade: 0,
    /** 次に出す機種を組み立て、シェーダまで用意する。出すのは setModel */
    prepare(name: DeckId, camera: Camera): Promise<unknown> {
      const m = make(name);
      dress(m);
      return renderer.compileAsync(m.kit.body, camera, scene);
    },
    setModel(name: DeckId) {
      if (now) body.remove(now.kit.body);
      now = make(name);
      dress(now);
      body.add(now.kit.body);
      now.kit.body.visible = shown;
      const { w = W, d = D, round = false, x = 0, z = 0 } = now.foot ?? {};
      ao.position.x = x;
      ao.position.z = z;
      ao.scale.set(w * 1.6, d * 1.83, 1);
      if (!shadows.has(round)) shadows.set(round, contactShadow(round));
      aoMat.map = shadows.get(round)!;
      aoMat.needsUpdate = true;
      if (now.lamp) {
        lamp.position.copy(now.lamp.position);
        lamp.color.set(now.lamp.color);
        lamp.distance = now.lamp.distance ?? 1.6;
      }
      const p = now.palette;
      key.color.set(p.key);
      key.intensity = p.keyI;
      floorMat.opacity = p.shadow;
      aoMat.opacity = p.ao;
      if (!envs.has(theme)) envs.set(theme, studio(renderer, theme));
      scene.environment = envs.get(theme)!;
      scene.environmentIntensity = p.env;
      now.kit.platter.rotation.y = -turn;
      now.spin?.(turn);
      now.lid?.(lid);
      applyPower();
      applyTick();
      deck.setArm(pose.angle01, pose.lift01);
    },
    setTheme(name: ThemeName) {
      theme = name;
      if (now) deck.setModel(now.name);
    },
    /** WebGL が失われて戻ったあと。映り込みと影は GPU の上にしか無いので、作り直す */
    restore() {
      envs.clear();
      deck.setModel(now.name);
    },
    setArm(angle01: number, lift01: number) {
      Object.assign(pose, { angle01, lift01 });
      const { yaw, arm, lever } = now.kit;
      const a = angle01 <= 1 ? REST + (LEAD_IN - REST) * angle01 : LEAD_IN + (RUN_OUT - LEAD_IN) * (angle01 - 1);
      yaw.rotation.y = -a;
      arm.rotation.x = -LIFT * lift01;
      lever.rotation.x = -0.12 - 0.5 * lift01;
      group.updateWorldMatrix(true, true);
      now.points.forEach((p, i) => armPoints[i].copy(p).applyMatrix4(arm.matrixWorld));
      tipWorld.copy(tip).applyMatrix4(arm.matrixWorld);
      if (now.needle) {
        const p = body.worldToLocal(tipWorld.clone());
        Object.assign(needle, { x: p.x, z: p.z, r: Math.hypot(p.x - SPINDLE.x, p.z - SPINDLE.z), lift: lift01 });
        now.needle(needle);
      }
      deck.armShade = Math.min(1, Math.max(0, angle01) * 1.5) * (1 - 0.35 * lift01) * (now.shade ?? 1);
      deck.touchShadows();
    },
    /** 時計回り（上から見て）に回す。盤も rotation.z を -angle で回すと一致する */
    setPlatter(angle: number) {
      if (angle === turn) return;
      turn = angle;
      now.kit.platter.rotation.y = -angle;
      now.spin?.(angle);
    },
    setPower(on: boolean) { powerTo = on ? 1 : 0; },
    /** 本体だけを出す・隠す。group ごと隠すと灯りの数が変わり、シェーダが作り直しになる */
    setShown(on: boolean) {
      if (on === shown) return;
      now.kit.body.visible = shown = on;
      deck.touchShadows();
    },
    /** 透明カバー。針が下りている間だけ閉じる */
    setLid(closed: boolean): boolean { lidTo = closed ? 1 : 0; return lid !== lidTo; },
    /** 影を焼き直す。盤が飛んでいる間は毎フレーム、それ以外は不要 */
    touchShadows() { renderer.shadowMap.needsUpdate = true; },
    /** 灯りの明滅、カバー、時間で動く飾り。まだ変化の途中なら true */
    update(dt: number): boolean {
      let active = false;
      if (power !== powerTo) {
        power += Math.sign(powerTo - power) * Math.min(dt * 2.6, Math.abs(powerTo - power));
        applyPower();
        active = true;
      }
      if (lid !== lidTo) {
        lid = reducedMotion ? lidTo : lid + Math.sign(lidTo - lid) * Math.min(dt * (lidTo ? 1.1 : 2.4), Math.abs(lidTo - lid)); // 開くのは、盤が浮く前に間に合う速さ
        now.lid?.(lid);
        active = true;
      }
      if (now.tick && (power > 0 || active)) {
        if (!reducedMotion) clock += dt * power;
        applyTick();
        active ||= !reducedMotion;
      }
      return active;
    },
  };
  return deck;
}
