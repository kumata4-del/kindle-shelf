// 読書用の BGM。すべて合成音で、外部音源は使わない。
// 曲は「ひと節」（和音 5〜8 個、30〜60 秒）ごとに組み立て、少し先までを予約しながら流す
import type { GenreId } from '../core/types.ts';

// --- 音色。使う高さだけを、AudioBuffer に描いておく

/** 高い音は使わないので、半分の細かさで足りる */
const RATE = 22050;
const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const noise = () => Math.random() * 2 - 1;

/** 描きかけの音。区切りごとに yield し、画面を止めない。できあがりは左右の波形（1 本なら中央） */
type Sound = Generator<void, Float32Array<ArrayBuffer>[]>;

/** 鳴り始めの大きさをそろえ、終わりは無音まで下げる */
function finish(wave: Float32Array<ArrayBuffer>, rms: number): Float32Array<ArrayBuffer> {
  const head = Math.min(wave.length, RATE * 0.4), tail = Math.floor(wave.length * 0.25);
  let sum = 0;
  for (let i = 0; i < head; i++) sum += wave[i]! ** 2;
  const scale = rms / Math.sqrt(sum / head);
  for (let i = 0; i < wave.length; i++) wave[i]! *= scale * Math.min(1, (wave.length - 1 - i) / tail);
  return wave;
}

/** 叩く音。減衰する倍音 [倍率, 大きさ, 消えるまでの秒] を足す。2 本の弦のわずかなずれが、うなりと余韻になる */
function* struck(hz: number, seconds: number, partials: number[][], knock = 0): Sound {
  const wave = new Float32Array(Math.ceil(seconds * RATE));
  for (const [ratio, amp, life] of partials as [number, number, number][]) {
    if (hz * ratio > 7000) continue;
    for (const [detune, share, last] of [[0.9997, 0.62, 0.6], [1.0004, 0.38, 1.5]] as const) {
      const w = (2 * Math.PI * hz * ratio * detune) / RATE, r = Math.exp(-1 / (life * last * RATE));
      const turn = 2 * r * Math.cos(w), damp = r * r;
      let a = 0, b = amp * share * r * Math.sin(w);
      for (let i = 1; i < wave.length; i++) { wave[i]! += b; const next = turn * b - damp * a; a = b; b = next; }
      yield;
    }
  }
  let soft = 0, felt = 0;
  for (let i = 0; i < RATE * 0.2; i++) {
    soft += (noise() - soft) * 0.12;
    felt += (soft - felt) * 0.03;
    wave[i] = wave[i]! * (1 - Math.exp(-i / (0.004 * RATE))) + (soft - felt) * knock * Math.exp(-i / (0.018 * RATE));
  }
  return [finish(wave, 0.16)];
}

/** はじく弦（Karplus-Strong）。mellow は指の柔らかさ（0〜1）、body は胴の響き（Hz） */
function* pluck(hz: number, seconds: number, mellow: number, life: number, body: number[]): Sound {
  const wave = new Float32Array(Math.ceil(seconds * RATE));
  // 高い弦ほど 1 秒に何度も回って早く減るので、そのぶん丸め方を弱める
  const loss = Math.min(0.24, 1 / (hz * ((2 * Math.PI * hz) / RATE) ** 2)), damp = 0.5 - Math.sqrt(0.25 - loss);
  const period = RATE / hz - damp, size = Math.floor(period - 0.2), rest = period - size;
  const bend = (1 - rest) / (1 + rest); // 端数の遅れ。これが無いと音程がずれる
  const keep = 10 ** (-3 / (hz * life));
  // 弦を端から 1/5 のところで離した形に、指のざらつきを少し混ぜ、角を丸める
  const burst = Float64Array.from({ length: size }, (_, i) => (i < size * 0.2 ? 0.8 : -0.2) + noise() * 0.12);
  for (let i = 0, soft = 0; i < size * 4; i++) burst[i % size] = soft += (burst[i % size]! - soft) * (1 - mellow);
  const mean = burst.reduce((sum, v) => sum + v, 0) / size;
  for (let i = 0; i < size; i++) burst[i]! -= mean;
  let last = 0, before = 0, after = 0;
  for (let i = 0; i < wave.length; i++) {
    const at = i % size, now = burst[at]!;
    const low = (1 - damp) * now + damp * last;
    last = now;
    after = bend * low + before - bend * after;
    before = low;
    burst[at] = after * keep;
    wave[i] = now;
  }
  yield;
  const dry = wave.slice();
  for (const mode of body) {
    const r = Math.exp(-1 / (0.02 * RATE)), turn = 2 * r * Math.cos((2 * Math.PI * mode) / RATE);
    let a = 0, b = 0;
    for (let i = 0; i < wave.length; i++) { const next = dry[i]! * 0.006 + turn * b - r * r * a; a = b; b = next; wave[i]! += b; }
    yield;
  }
  for (let i = 0; i < 60; i++) wave[i]! *= i / 60;
  return [finish(wave, 0.16)];
}

/** 伸ばす音。幅を持たせた倍音をばらばらの位相で逆フーリエ変換すると、継ぎ目なく回る合奏の響きになる */
function* choir(hz: number, cents: number, tone: (n: number, hz: number) => number): Sound {
  const size = 2 ** 17, re = new Float64Array(size), im = new Float64Array(size);
  for (let n = 1; hz * n < 5000; n++) {
    const middle = (hz * n * size) / RATE, width = Math.max(0.6, middle * (2 ** (cents / 1200) - 1));
    const amp = tone(n, hz * n) / Math.sqrt(width);
    re[Math.round(middle)]! += tone(n, hz * n) * (n % 2 ? 1.7 : -1.7); // 芯。これが無いと、うなりで音が消えかける
    for (let bin = Math.ceil(middle - width * 3); bin <= middle + width * 3; bin++) {
      const phase = Math.random() * 2 * Math.PI, level = amp * Math.exp(-(((bin - middle) / width) ** 2) / 2);
      re[bin]! += level * Math.cos(phase);
      im[bin]! += level * Math.sin(phase);
    }
    if (n % 8 === 0) yield;
  }
  for (let i = 1, j = 0; i < size; i++) {
    if (i % 30000 === 0) yield;
    let bit = size >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j]!, re[i]!]; [im[i], im[j]] = [im[j]!, im[i]!]; }
  }
  yield;
  for (let half = 1, work = 0; half < size; half *= 2) {
    const c = Math.cos(Math.PI / half), s = Math.sin(Math.PI / half);
    for (let k = 0, wr = 1, wi = 0; k < half; k++) {
      for (let a = k; a < size; a += half * 2) {
        const b = a + half, x = re[b]! * wr - im[b]! * wi, y = re[b]! * wi + im[b]! * wr;
        re[b] = re[a]! - x; im[b] = im[a]! - y; re[a]! += x; im[a]! += y;
      }
      const next = wr * c - wi * s;
      wi = wr * s + wi * c;
      wr = next;
      if ((work += size / half) > 40000) { work = 0; yield; }
    }
  }
  let sum = 0;
  for (let i = 0; i < size; i++) sum += re[i]! ** 2;
  const scale = 0.16 / Math.sqrt(sum / size);
  yield;
  const left = new Float32Array(size), right = new Float32Array(size);
  // 右は同じ音を半周ずらしたもの。描き足さずに左右へ広がる
  for (let i = 0; i < size; i++) left[i] = right[(i + size / 2) % size] = re[i]! * scale;
  return [left, right];
}

/** 雨や針の音。終わりの 2 秒を頭へ重ねて、継ぎ目を消す */
function* loop(seconds: number, sample: () => number): Sound {
  const size = Math.floor(seconds * RATE), lap = 2 * RATE, wave = new Float32Array(size);
  for (let i = 0; i < size + lap; i++) {
    const v = sample();
    if (i < size) wave[i] = v * (i < lap ? Math.sin((i / lap) * Math.PI / 2) : 1);
    else wave[i - size]! += v * Math.cos(((i - size) / lap) * Math.PI / 2);
    if (i % 20000 === 0) yield;
  }
  return [wave];
}

/** さあさあと降る音に、ときどき近くの雫 */
function rain(): () => number {
  let low = 0, rumble = 0, level = 0, phase = 0, step = 0, fade = 0, t = 0;
  return () => {
    low += (noise() - low) * 0.3;
    rumble += (low - rumble) * 0.05;
    if (level < 0.002 && Math.random() < 9 / RATE) {
      level = 0.05 + 0.3 * Math.random() ** 3;
      step = (2 * Math.PI * (500 + 1100 * Math.random())) / RATE;
      fade = Math.exp(-1 / ((0.004 + 0.01 * Math.random()) * RATE));
      phase = 0;
    }
    level = level * fade + 1e-9; // 0 に近づきすぎた数の計算は極端に遅いので、手前で止める
    phase += step;
    t += 1 / RATE;
    return (low - rumble) * 0.3 * (1 + 0.22 * Math.sin(t * 0.71) + 0.13 * Math.sin(t * 1.93)) + Math.sin(phase) * level * 0.5;
  };
}

/** 針が拾う、まばらなチリチリ */
function crackle(): () => number {
  let pop = 0, slow = 0, dust = 0;
  return () => {
    if (Math.random() < 5 / RATE) pop += (Math.random() < 0.5 ? -1 : 1) * (0.06 + 0.5 * Math.random() ** 4);
    pop = pop * 0.8 + 1e-9;
    slow += (pop - slow) * 0.2;
    dust += (noise() - dust) * 0.35;
    return pop - slow + dust * 0.012;
  };
}

/** 刷毛で掃く音。rise 秒で立ち上がり、fall 秒で消える */
function* sweep(rise: number, fall: number, bright: number): Sound {
  let soft = 0, low = 0;
  return [finish(Float32Array.from({ length: Math.ceil((rise + fall * 5) * RATE) }, (_, i) => {
    soft += (noise() - soft) * bright;
    low += (soft - low) * 0.12;
    const t = i / RATE;
    return (soft - low) * (t < rise ? Math.sin((t / rise) * Math.PI / 2) ** 2 : Math.exp((rise - t) / fall));
  }), 0.1)];
}

function* thud(): Sound {
  let phase = 0;
  return [finish(Float32Array.from({ length: RATE * 0.5 }, (_, i) => {
    const t = i / RATE;
    phase += (2 * Math.PI * (46 + 50 * Math.exp(-t / 0.03))) / RATE;
    return Math.sin(phase) * Math.exp(-t / 0.11) * (1 - Math.exp(-t / 0.004));
  }), 0.16)];
}

/** 低すぎる音は胴に収まらない。小さなスピーカーでも聞こえるよう、倍音を主役にする */
const small = (hz: number) => (hz / (hz + 90)) ** 1.6;

/** 弦の胴が響く高さを持ち上げる */
const cello = (hz: number) => 1 + 1.4 * Math.exp(-(((hz - 270) / 110) ** 2)) + 0.9 * Math.exp(-(((hz - 520) / 160) ** 2)) + 0.4 * Math.exp(-(((hz - 1150) / 300) ** 2));

interface Voice {
  /** 立ち上がりと、離してから消えるまで（時定数）の秒 */
  attack: number;
  release: number;
  /** 強く弾いたときに残す高さの上限（Hz）。弱いほど丸くなる */
  bright: number;
  loop?: true;
  draw(midi: number): Sound;
}
const VOICES = {
  piano: {
    attack: 0.006, release: 0.3, bright: 3000,
    draw: (midi: number) => {
      const hz = hertz(midi), life = 3.4 * (220 / hz) ** 0.5;
      return struck(hz, Math.min(7, 2.2 + life * 1.1), Array.from({ length: 14 }, (_, i) => {
        const n = i + 1;
        return [n * Math.sqrt(1 + 0.0004 * n * n), n ** -1.1 * small(hz * n) * Math.exp((-hz * n) / 3000) * (0.4 + 0.6 * Math.abs(Math.sin(n * 0.42))), life / (1 + 0.3 * i)];
      }), 0.5);
    },
  },
  rhodes: {
    attack: 0.008, release: 0.22, bright: 2600,
    draw: (midi: number) => {
      const hz = hertz(midi), life = 2.6 * (220 / hz) ** 0.4;
      return struck(hz, Math.min(6, 1.5 + life * 1.2), [[1, 1, life], [2, 0.5, life * 0.65], [3, 0.24, life * 0.45], [4, 0.14, life * 0.35], [5, 0.09, life * 0.25], [Math.round(2100 / hz) + 0.13, 0.1, 0.09]], 0.2);
    },
  },
  bell: {
    attack: 0.02, release: 0.8, bright: 2600,
    draw: (midi: number) => struck(hertz(midi), 5, [[1, 1, 1.8], [2.004, 0.24, 1], [3.01, 0.1, 0.5], [4.2, 0.04, 0.2]]),
  },
  bass: {
    attack: 0.012, release: 0.1, bright: 1300,
    draw: (midi: number) => struck(hertz(midi), 2.8, Array.from({ length: 9 }, (_, i) => [i + 1, (i + 1) ** -1 * small(hertz(midi) * (i + 1)) * Math.exp((-hertz(midi) * i) / 900), 1.1 / (1 + 0.35 * i)]), 0.35),
  },
  guitar: { attack: 0.007, release: 0.3, bright: 3400, draw: (midi: number) => pluck(hertz(midi), 5, 0.55, 8, [104, 205]) },
  ukulele: { attack: 0.006, release: 0.2, bright: 3600, draw: (midi: number) => pluck(hertz(midi), 3.2, 0.45, 5, [270, 430]) },
  pad: { attack: 2.4, release: 1.4, bright: 1900, loop: true, draw: (midi: number) => choir(hertz(midi), 22, (n, hz) => n ** -1.2 * Math.exp(-hz / 2200)) },
  bow: { attack: 1.9, release: 0.9, bright: 1900, loop: true, draw: (midi: number) => choir(hertz(midi), 9, (n, hz) => n ** -0.9 * small(hz) * cello(hz) * Math.exp(-hz / 2200)) },
  kick: { attack: 0.002, release: 0.1, bright: 500, draw: thud },
  hat: { attack: 0.002, release: 0.05, bright: 4200, draw: () => sweep(0.006, 0.035, 0.6) },
  brush: { attack: 0.01, release: 0.1, bright: 3000, draw: () => sweep(0.16, 0.13, 0.45) },
  // 長さの違う 2 本を左右で回す。そろって一周するまで何時間もかかる
  rain: { attack: 1, release: 1, bright: 4000, loop: true, draw: (midi: number) => loop(17.3 + midi * 2.2, rain()) },
  crackle: { attack: 1, release: 1, bright: 4000, loop: true, draw: (midi: number) => loop(19.7 + midi * 2.5, crackle()) },
} satisfies Record<string, Voice>;
type VoiceName = keyof typeof VOICES;

// --- 曲

interface Part {
  voice: VoiceName;
  gain: number;
  pan?: number;
  /** 残響へ送る量 */
  send?: number;
  /** R・V・A（低音）の音域と、0〜3・x（和音）や旋律の音域。MIDI 番号 */
  low?: [number, number];
  range?: [number, number];
  /** 和音の声の数 */
  size?: number;
  /** 和音をずらして弾く間隔（秒） */
  roll?: number;
  /** この盛り上がりから加わる。0 は息つぎ、1 は和音だけ、2 と 3 は旋律つき */
  from?: number;
  lead?: true;
  /**
   * 8 分音符きざみの弾き方。静かなものから順に。
   * R 根音 / V 五度 / A 次の和音への経過音 / 0〜3 和音の声 / x 和音をまとめて（旋律と打楽器では 1 打）
   */
  play: string[];
}
interface Score {
  /** 画面に出す曲名 */
  name: string;
  bpm: number;
  /** 和音 1 つの拍数 */
  beats: number;
  /** 裏拍の遅れ（拍） */
  swing?: number;
  /** 節の終わりのため。和音 1 つぶんに対する伸び */
  rubato?: number;
  /** 旋律に使う音 */
  scale: string;
  /** 和音の流れ。最後の 1 つは、曲の区切りで使う終止形 */
  forms: string[];
  parts: Part[];
  /** 曲の下に敷く環境音 */
  bed?: { voice: 'rain' | 'crackle'; gain: number };
  /** ジャンルどうしの大きさをそろえる */
  gain: number;
}

export const SCORES: Record<GenreId, Score> = {
  novel: {
    name: '雨の日のピアノ', bpm: 56, beats: 4, rubato: 0.12, gain: 1.43, scale: 'F G A Bb C D E',
    forms: [
      'Fmaj9 Dm9 Bbmaj9 C9sus Am7 Dm9 Gm9 C9sus',
      'Bbmaj9 Fadd9/A Gm9 Fmaj9 Bbmaj9 Am7 Gm9 C9sus',
      'Dm9 Bbmaj9 Fadd9/A C9sus Bbmaj9 Bbm6 Fadd9/A C9sus',
      'Bbmaj9 Am7 Gm9 C9sus Dm9 Gm9 Fadd9 Fadd9',
    ],
    parts: [
      { voice: 'piano', gain: 0.5, pan: -0.15, send: 0.25, low: [33, 47], play: ['R.......', 'R...V...', 'R..V....'] },
      { voice: 'piano', gain: 0.36, pan: -0.05, send: 0.35, range: [50, 71], size: 3, roll: 0.045, play: ['..x.....', 'x.......', '..0.1.2.', '.0.1.2..', '..0.1.21'] },
      { voice: 'piano', gain: 0.55, pan: 0.12, send: 0.45, range: [67, 82], lead: true, from: 2, play: ['..x...x.x.......', 'x..x..x.........', '....x.x.x...x...', 'x.....x.x.......'] },
    ],
    bed: { voice: 'rain', gain: 0.35 },
  },
  mystery: {
    name: '深夜のジャズ', bpm: 63, beats: 4, swing: 0.16, gain: 1.65, scale: 'C D Eb F G Ab Bb',
    forms: [
      'Cm9 Fm9 Dm7b5 G7b9 Cm9 Abmaj9 Dm7b5 G7b9',
      'Fm9 Bb13 Ebmaj9 Abmaj9 Dm7b5 G7b9 Cm9 Cm6',
      'Abmaj9 Gm7 Fm9 Ebmaj9 Dm7b5 G7b9 Cm9 G7b9',
      'Fm9 Bb13 Ebmaj9 Abmaj9 Dm7b5 G7b9 Cm9 Cm9',
    ],
    parts: [
      { voice: 'bass', gain: 0.62, send: 0.08, low: [31, 47], play: ['R.......', 'R...V...', 'R...V..A', 'R.V.R.A.'] },
      { voice: 'rhodes', gain: 0.34, pan: -0.2, send: 0.3, range: [50, 70], size: 4, roll: 0.012, play: ['x.......', '...x....', 'x..x....', '.x....x.'] },
      { voice: 'piano', gain: 0.46, pan: 0.2, send: 0.4, range: [65, 81], lead: true, from: 2, play: ['...xx.x.........', '..x..xx.........', '.....x.xx..x....', 'x..x.x..........'] },
      { voice: 'brush', gain: 0.1, pan: 0.15, send: 0.15, from: 1, play: ['..x...x.'] },
      { voice: 'hat', gain: 0.07, pan: 0.25, send: 0.1, from: 2, play: ['..x...x.', '..xx..x.'] },
    ],
    bed: { voice: 'crackle', gain: 0.35 },
  },
  sf: {
    name: '星をわたる夢', bpm: 54, beats: 8, gain: 1.08, scale: 'D E F# A B',
    forms: [
      'Dmaj9 Bm9 Gmaj9 Dadd9/F# Em9 A9sus',
      'Gmaj9 F#m7 Em9 Bm9 Gmaj9 A9sus',
      'Dmaj9 Fmaj9 Gmaj9 Dadd9 Bbmaj9 Cadd9',
      'Gmaj9 Em9 Bm9 Gmaj9 Dadd9 Dadd9',
    ],
    parts: [
      { voice: 'pad', gain: 0.3, send: 0.3, low: [38, 49], play: ['R...............'] },
      { voice: 'pad', gain: 0.2, send: 0.5, range: [52, 74], size: 4, play: ['x...............'] },
      { voice: 'pad', gain: 0.06, send: 0.8, range: [74, 86], size: 2, from: 1, play: ['.....x..........', '........x.......'] },
      { voice: 'bell', gain: 0.2, pan: 0.25, send: 0.9, range: [69, 84], lead: true, from: 1, play: ['....x.....x.....', '..x...x.........', '......x.x...x...'] },
    ],
  },
  society: {
    name: '古い書庫のチェロ', bpm: 52, beats: 8, rubato: 0.05, gain: 1.46, scale: 'D F G A C',
    forms: [
      'Dm9 Gm9/D Bbmaj9 Fadd9/A Gm9 A7sus',
      'Bbmaj9 Fadd9/A Gm9 Dm9 Bbmaj9 A7sus',
      'Dm9 Cadd9 Bbmaj9 Am7 Gm9 A7sus',
      'Gm9 Fadd9/A Bbmaj9 Am7 Dm9 Dm9',
    ],
    parts: [
      { voice: 'bow', gain: 0.32, pan: -0.15, send: 0.3, low: [36, 48], play: ['R...............', 'R.......V.......'] },
      { voice: 'bow', gain: 0.17, pan: 0.15, send: 0.45, range: [48, 67], size: 3, play: ['x...............', '..x.............'] },
      { voice: 'piano', gain: 0.4, pan: 0.05, send: 0.55, range: [62, 79], lead: true, from: 1, play: ['....x...x.......', '..x.x.....x.....', '....x.x.x.......'] },
    ],
  },
  mind: {
    name: '静かな思索', bpm: 50, beats: 8, rubato: 0.05, gain: 1.72, scale: 'E F# G# B C#',
    forms: [
      'C#m9 Amaj9 Eadd9/G# F#m9 Amaj9 B9sus',
      'Amaj9 Eadd9/G# F#m9 C#m9 Amaj9 B9sus',
      'Emaj9 G#m7 Amaj9 Am6 Eadd9/G# B9sus',
      'F#m9 B9sus C#m9 Amaj9 Eadd9 Eadd9',
    ],
    parts: [
      { voice: 'bow', gain: 0.26, pan: -0.1, send: 0.4, low: [40, 52], play: ['R...............'] },
      { voice: 'bow', gain: 0.13, pan: 0.2, send: 0.5, range: [52, 69], size: 2, from: 1, play: ['......x.........', '....x...........'] },
      { voice: 'rhodes', gain: 0.34, pan: 0.05, send: 0.5, range: [52, 72], size: 3, roll: 0.09, play: ['x...............', 'x.......1.......', 'x.......0.1.2...'] },
      { voice: 'bell', gain: 0.24, pan: 0.15, send: 0.6, range: [68, 81], lead: true, from: 2, play: ['......x...x.....', '....x.x.....x...'] },
    ],
  },
  business: {
    name: '朝のカフェ', bpm: 72, beats: 4, swing: 0.08, gain: 1.5, scale: 'Eb F G Bb C',
    forms: [
      'Fm9 Bb13 Ebmaj9 Cm9 Fm9 Bb13 Ebmaj9 Ebmaj9',
      'Abmaj9 Gm7 Fm9 Ebmaj9 Abmaj9 Gm7 Cm9 Bb9sus',
      'Ebmaj9 Cm9 Abmaj9 Abm6 Ebmaj9 Cm9 Fm9 Bb13',
      'Abmaj9 Gm7 Fm9 Bb13 Ebmaj9 Abmaj9 Eb69 Eb69',
    ],
    parts: [
      { voice: 'bass', gain: 0.5, send: 0.04, low: [32, 46], play: ['R.......', 'R....V..', 'R..R.V..'] },
      { voice: 'rhodes', gain: 0.34, pan: -0.12, send: 0.25, range: [51, 71], size: 4, roll: 0.014, play: ['x.......', '.x......', 'x....x..', 'x..x....'] },
      { voice: 'rhodes', gain: 0.4, pan: 0.18, send: 0.4, range: [67, 82], lead: true, from: 2, play: ['..x.xx..........', 'x..x..x.........', '...x.x..x.......'] },
      { voice: 'kick', gain: 0.4, from: 1, play: ['x.......', 'x...x...', 'x..x....'] },
      { voice: 'hat', gain: 0.1, pan: 0.2, send: 0.1, from: 1, play: ['..x...x.', '..x...xx'] },
    ],
  },
  tech: {
    name: '夜ふけのローファイ', bpm: 68, beats: 4, swing: 0.12, gain: 1.6, scale: 'A C D E G',
    forms: [
      'Fmaj9 Em7 Dm9 Am9 Fmaj9 Em7 Am9 Am9',
      'Am9 Dm9 Fmaj9 Em7 Am9 Dm9 Fmaj9 E7sus',
      'Dm9 G13 Cmaj9 Fmaj9 Bm7b5 E7b9 Am9 Am9',
      'Fmaj9 Em7 Dm9 Em7 Fmaj9 Em7 Am9 Am9',
    ],
    parts: [
      { voice: 'bass', gain: 0.52, send: 0.04, low: [33, 46], play: ['R.......', 'R.....V.', 'R..R....'] },
      { voice: 'rhodes', gain: 0.34, pan: 0.1, send: 0.3, range: [49, 69], size: 4, roll: 0.02, play: ['x.......', '..x.....', 'x..0.1.2', 'x....x..'] },
      { voice: 'piano', gain: 0.34, pan: -0.2, send: 0.45, range: [64, 79], lead: true, from: 2, play: ['....x.xx........', '..x...x.........', 'x..x....x.......'] },
      { voice: 'kick', gain: 0.42, from: 1, play: ['x.......', 'x....x..', 'x..x....'] },
      { voice: 'hat', gain: 0.1, pan: -0.15, send: 0.1, from: 1, play: ['..x...x.', '.xx...x.'] },
    ],
  },
  science: {
    // 3 拍子ふたつで和音 1 つ
    name: '観測所のワルツ', bpm: 88, beats: 6, gain: 2.19, scale: 'G A B D E',
    forms: [
      'Gmaj9 Em9 Cmaj9 D9sus Bm7 Em9 Am9 D9sus',
      'Cmaj9 Bm7 Am9 Gmaj9 Cmaj9 Bm7 Em9 D9sus',
      'Gmaj9 F#m7b5 B7b9 Em9 Cmaj9 Cm6 Gadd9/B D9sus',
      'Cmaj9 Bm7 Am9 D13 Gmaj9 Cmaj9 G69 G69',
    ],
    parts: [
      { voice: 'bass', gain: 0.48, send: 0.06, low: [33, 47], play: ['R...........', 'R.....V.....'] },
      { voice: 'rhodes', gain: 0.32, pan: -0.1, send: 0.35, range: [50, 71], size: 3, roll: 0.02, play: ['..x.........', '..x.....x...', '..0.1...2.1.', '..x...0.1.2.'] },
      { voice: 'bell', gain: 0.3, pan: 0.2, send: 0.5, range: [67, 82], lead: true, from: 2, play: ['x...x.x.....', '....x...x...', 'x.....x...x.'] },
      { voice: 'kick', gain: 0.32, from: 1, play: ['x...........', 'x.....x.....'] },
      { voice: 'hat', gain: 0.09, pan: 0.2, send: 0.1, from: 2, play: ['..x.x...x.x.', '....x.....x.'] },
    ],
  },
  life: {
    name: '木もれ日のギター', bpm: 72, beats: 4, rubato: 0.06, gain: 2.26, scale: 'A B C# E F#',
    forms: [
      'Aadd9 F#m7 Dmaj9 E9sus Aadd9 C#m7 Dmaj9 E9sus',
      'Dmaj9 Aadd9/C# Bm7 E9sus Dmaj9 C#m7 F#m7 E9sus',
      'F#m9 Dmaj9 Aadd9/C# E9sus F#m9 Dmaj9 Dm6 E9sus',
      'Dmaj9 C#m7 Bm7 E9sus Aadd9 Dmaj9 A69 A69',
    ],
    parts: [
      { voice: 'guitar', gain: 0.4, pan: -0.12, send: 0.25, low: [40, 51], range: [52, 72], size: 3, roll: 0.03, play: ['R...x...', 'R.0.1.2.', 'R.2.1.0.', 'R.1.V.2.', 'R...012.', 'R.012.1.', 'R.1.V120'] },
      { voice: 'guitar', gain: 0.46, pan: 0.18, send: 0.4, range: [66, 81], lead: true, from: 2, play: ['..x...x.x.......', 'x...x.x.........', '....x..xx...x...'] },
    ],
  },
  comic: {
    name: '日なたのウクレレ', bpm: 84, beats: 4, swing: 0.12, gain: 2, scale: 'C D E G A',
    forms: [
      'C69 Am7 Dm9 G13 Em7 Am7 Dm9 G13',
      'Fmaj9 Em7 Dm9 C69 Fmaj9 Em7 Dm9 G9sus',
      'Cadd9 Cadd9/E Fmaj9 Fm6 Cadd9/E Am7 Dm9 G13',
      'Fmaj9 G13 Em7 Am7 Dm9 G13 C69 C69',
    ],
    parts: [
      { voice: 'bass', gain: 0.42, send: 0.05, low: [36, 48], play: ['R.......', 'R...V...'] },
      { voice: 'ukulele', gain: 0.3, pan: -0.15, send: 0.25, range: [58, 77], size: 4, roll: 0.022, play: ['x.......', 'x...x...', 'x..1..2.', '0.1.2.3.', 'x.....x.'] },
      { voice: 'ukulele', gain: 0.42, pan: 0.2, send: 0.35, range: [69, 84], lead: true, from: 2, play: ['x.xx..x.........', '..x.x.x.x.......', 'x...x..xx.......'] },
    ],
  },
  none: {
    name: 'いつもの午後', bpm: 84, beats: 6, rubato: 0.06, gain: 1.72, scale: 'Bb C D F G',
    forms: [
      'Bbmaj9 Gm9 Ebmaj9 F9sus Dm7 Gm9 Cm9 F9sus',
      'Ebmaj9 Bbadd9/D Cm9 Bbmaj9 Ebmaj9 Dm7 Cm9 F9sus',
      'Gm9 Ebmaj9 Bbadd9/D F9sus Ebmaj9 Ebm6 Bbadd9/D F9sus',
      'Ebmaj9 Dm7 Cm9 F9sus Gm9 Ebmaj9 Bbadd9 Bbadd9',
    ],
    parts: [
      { voice: 'pad', gain: 0.12, send: 0.4, range: [48, 68], size: 3, play: ['x...........'] },
      { voice: 'piano', gain: 0.42, pan: -0.12, send: 0.3, low: [34, 48], range: [51, 71], size: 3, roll: 0.05, play: ['R.....x.....', 'R...x.......', 'R.0.1.2.....', 'R.0.1.2.1.0.'] },
      { voice: 'piano', gain: 0.48, pan: 0.14, send: 0.45, range: [66, 81], lead: true, from: 2, play: ['....x.x.....', 'x...x.......', '..x.x...x...'] },
    ],
  },
};

/** 根音を除いた和音の音。抜くと困る順 */
const CHORDS: Record<string, number[]> = {
  add9: [4, 14, 7], maj9: [4, 11, 14, 7], 69: [4, 14, 9, 7], 13: [4, 10, 21, 14, 7], '9sus': [5, 10, 14, 7], '7sus': [5, 10, 7],
  m7: [3, 10, 7], m9: [3, 10, 14, 7], m6: [3, 9, 7], m7b5: [3, 10, 6], '7b9': [4, 10, 13, 7],
};
const pitch = (name: string) => 'C D EF G A B'.indexOf(name[0]!) + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0);
const mod = (value: number) => ((value % 12) + 12) % 12;

interface Chord {
  /** 根音から先に、抜くと困る順の音名（0〜11） */
  tones: number[];
  bass: number;
}
interface Note {
  /** 節の頭からの秒と、伸ばす秒 */
  at: number;
  len: number;
  midi: number;
  vel: number;
  part: number;
  bar: number;
}
interface Phrase {
  notes: Note[];
  /** 和音ごとの始まり（秒）。最後に節の長さ */
  bars: number[];
  chords: Chord[];
  scale: number[];
}

/** 種から決まる乱数。同じ節は、いつ組み立てても同じになる */
function dice(seed: number): () => number {
  let state = Math.imul(seed + 1, 0x9e3779b1);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let v = Math.imul(state ^ (state >>> 15), 1 | state);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** 半音でぶつかる 2 音（1 オクターブ離れても濁る）。長 7 度は濁らない */
const rubs = (low: number, high: number) => high - low === 1 || high - low === 13;

/** 和音の並べ方。前の和音から、なるべく動かない形を選ぶ */
function voicing({ tones, bass }: Chord, size: number, [lo, hi]: [number, number], last: number[], middle: number, heard: number[]): number[] {
  // 根音は低音にまかせる。転回形では、低音にある音を重ねない
  const used = [...tones.slice(1).filter((tone) => tone !== bass), tones[0]!].slice(0, size);
  let best: number[] = [], least = Infinity;
  for (let base = lo; base <= hi; base++) if (used.includes(mod(base))) for (const open of [false, true]) {
    const chord = used.map((tone) => base + mod(tone - base)).sort((a, b) => a - b);
    if (open && size > 2) { chord[size - 2]! -= 12; chord.sort((a, b) => a - b); }
    if (chord[0]! < lo || chord[size - 1]! > hi) continue;
    let cost = Math.abs(chord.reduce((sum, v) => sum + v, 0) / size - middle) * 0.6;
    chord.forEach((v, i) => {
      cost += Math.abs(v - (last[i] ?? middle));
      for (const upper of chord.slice(i + 1)) if (rubs(v, upper)) cost += upper - v === 1 ? 14 : 40;
      if (heard.some((other) => rubs(v, other) || rubs(other, v))) cost += 40;
    });
    if (cost < least) [best, least] = [chord, cost];
  }
  return best;
}

/** 盛り上がりの流れ。8 節（4〜7 分）でひと区切り。静かに始まり、途中で息をつき、静かに終わる */
const ARCS = [[1, 2, 3, 0, 2, 3, 2, 0], [1, 2, 1, 3, 0, 2, 3, 0], [1, 2, 2, 1, 3, 2, 1, 0]];

/** index 番目の節を組み立てる */
export function compose(genre: GenreId, index: number): Phrase {
  const score = SCORES[genre], step = index % 8, chapter = (index - step) / 8;
  const theme = dice(chapter * 31 + score.bpm), roll = dice(index * 17 + score.bpm * 1000);
  const pick = <T>(list: readonly T[], from = roll) => list[Math.floor(from() * list.length)]!;
  const level = pick(ARCS, theme)[step]!;
  // 近い調へ移る。区切りの息つぎのあとなので、唐突にならない
  const key = [0, 5, 0, 7][chapter % 4]!;
  const scale = score.scale.split(' ').map((name) => mod(pitch(name) + key));
  const last = score.forms.length - 1;
  const form = score.forms[step === 7 ? last : (Math.floor(theme() * last) + [0, 1, 0, 2, 1, 2, 0][step]!) % last]!;
  const chords = form.split(' ').map((name): Chord => {
    const [, root, kind, bass] = /^([A-G][b#]?)([^/]*)(?:\/(.+))?$/.exec(name)!;
    const low = pitch(root!) + key;
    return { tones: [0, ...CHORDS[kind!]!].map((tone) => mod(low + tone)), bass: mod(bass ? pitch(bass) + key : low) };
  });
  const beat = (60 / score.bpm) * (0.98 + 0.04 * theme()), grid = score.beats * 2;
  const bars = [0];
  chords.forEach((_, bar) => bars.push(bars[bar]! + score.beats * beat * (1 + (score.rubato ?? 0) * (bar === chords.length - 1 ? 1 : bar === chords.length - 2 ? 0.3 : 0))));
  const total = bars.at(-1)!, notes: Note[] = [];
  /** 8 分音符の位置を秒にする。弾き手の揺れを少し混ぜる */
  const time = (bar: number, slot: number, sway = 0.011) => {
    const length = bars[bar + 1]! - bars[bar]!;
    return Math.max(0, bars[bar]! + ((slot + (slot % 2) * 2 * (score.swing ?? 0)) / grid) * length + (roll() + roll() - 1) * sway);
  };
  /** 節の真ん中へ向けて少し強く、拍の頭をわずかに立てる */
  const touch = (at: number, slot: number) => 0.52 + 0.14 * Math.sin((Math.PI * at) / total) + (level ? 0.03 * level : 0.08) + (slot === 0 ? 0.07 : 0) + (roll() - 0.5) * 0.16;
  const heard: number[][] = chords.map(() => []); // 旋律とぶつけないために、鳴っている和音を控える

  /** 和音の音か、和音のどの音とも半音でぶつからない音階の音 */
  const fits = (midi: number, bar: number) => {
    const { tones } = chords[bar]!, name = mod(midi);
    return !heard[bar]!.some((v) => rubs(v, midi) || rubs(midi, v))
      && (tones.includes(name) || (scale.includes(name) && !tones.some((tone) => [1, 11].includes(mod(name - tone)))));
  };

  score.parts.forEach((part, id) => {
    if (level < (part.from ?? 0)) return;
    const { range = [0, 0], low = [0, 0], size = 1 } = part;
    if (part.lead) {
      const span = part.play[0]!.length / grid, slots = Math.floor(chords.length / span);
      const rhythms = [pick(part.play, theme), pick(part.play, theme)];
      // 節をまたいで同じ動機が戻ってくるように、形は区切りごとに 1 度だけ決める
      const shapes = rhythms.map(() => { let at = Math.floor(theme() * 3); return Array.from({ length: 6 }, () => (at = Math.max(-3, Math.min(4, at + pick([-2, -1, -1, 1, 1, 2], theme))))); });
      let before = -1;
      for (let slot = 0; slot < slots; slot++) {
        const ending = slot === slots - 1;
        if (level < 3 ? slot % 2 === 1 : !ending && slot > 0 && roll() < 0.2) continue;
        // 戻ってくる動機も、入りの位置と音の数を少しずつ変える
        const rhythm = rhythms[slot % 2]!, late = pick([0, 0, 2, 4]), skip = roll() < 0.3 ? 1 + Math.floor(roll() * 2) : -1;
        const hits = [...rhythm].flatMap((mark, i) => (mark === 'x' ? [i + late] : [])).filter((hit, i) => i !== skip && hit < rhythm.length);
        const lift = pick([0, 0, 2, -2]);
        (ending ? hits.slice(0, 2) : hits).forEach((hit, i, all) => {
          const bar = slot * span + Math.floor(hit / grid), place = hit % grid, chord = chords[bar]!;
          const gap = (all[i + 1] ?? rhythm.length + 2) - hit, long = gap >= 3;
          const wish = (range[0] + range[1]) / 2 + shapes[slot % 2]![i]! * 2.2 + lift;
          let best = -1, least = Infinity;
          for (let midi = range[0]; midi <= range[1]; midi++) {
            if (!fits(midi, bar) || (long && !chord.tones.includes(mod(midi)))) continue;
            const cost = Math.abs(midi - wish) + (midi <= Math.max(...heard[bar]!) + 1 ? 6 : 0) + (midi === before ? 2.5 : 0) + (before > 0 ? Math.max(0, Math.abs(midi - before) - 5) : 0);
            if (cost < least) [best, least] = [midi, cost];
          }
          if (best < 0) return;
          before = best;
          const at = time(bar, place), room = Math.min((gap * beat) / 2, beat * 5), left = bars[bar + 1]! - at;
          notes.push({ at, len: room > left && !(bar + 1 < chords.length && fits(best, bar + 1)) ? left : room, midi: best, vel: touch(at, place) + (i === 0 ? -0.06 : 0.04), part: id, bar });
        });
      }
      return;
    }
    const plays = part.play.slice(0, level === 0 ? Math.ceil(part.play.length / 2) : level === 1 ? undefined : Math.ceil(part.play.length * 0.75));
    const main = pick(plays);
    let chord: number[] = [], root = 0;
    let tilt = pick([-3, 0, 0, 3]); // 弾く高さを少しずつ動かし、同じ和音でも響きを変える
    /** 低音を、前の低音に近いほうのオクターブで取る */
    const deep = (tone: number) => {
      const midi = low[0] + mod(tone - low[0]);
      return midi + 12 <= low[1] && root - midi > 6 ? midi + 12 : midi;
    };
    chords.forEach((now, bar) => {
      tilt = Math.max(-4, Math.min(4, tilt + pick([-2, -1, 0, 1, 2])));
      if (part.range) heard[bar]!.push(...(chord = voicing(now, size, range, chord, (range[0] + range[1]) / 2 + tilt, heard[bar]!)));
      const closing = bar === chords.length - 1;
      const marks = [...(closing ? plays[0]! : roll() < 0.72 ? main : pick(plays))];
      if (part.low) root = deep(now.bass);
      marks.forEach((mark, slot) => {
        if (mark === '.') return;
        const at = time(bar, slot), end = bars[bar + 1]!;
        const add = (midi: number, len: number, wait = 0, vel = touch(at, slot)) => notes.push({ at: at + wait, len, midi, vel, part: id, bar });
        if ('RVA'.includes(mark)) {
          const later = [...marks].findIndex((next, i) => i > slot && 'RVA'.includes(next));
          const len = (later < 0 ? end : time(bar, later, 0)) - at;
          if (mark === 'R') add(root, len);
          else if (mark === 'V') add(root + ([7, 6, 8, 5].find((up) => now.tones.includes(mod(root + up))) ?? 12), len, 0, touch(at, slot) - 0.1);
          else {
            const goal = deep((chords[bar + 1] ?? chords[0]!).bass);
            const near = [-1, 1, -2, 2].map((d) => goal + d).find((midi) => midi !== root && scale.includes(mod(midi)) && midi >= low[0]);
            add(near ?? root, len, 0, touch(at, slot) - 0.14);
          }
        } else if (!part.range) add(0, 1);
        else if (mark === 'x') chord.forEach((midi, i) => add(midi, end - at, i * (part.roll ?? 0) * (0.8 + 0.4 * roll())));
        else if (chord[+mark]) add(chord[+mark]!, end - at, 0, touch(at, slot) - 0.05);
      });
    });
  });
  notes.sort((a, b) => a.at - b.at);
  return { notes, bars, chords, scale };
}

// --- 演奏

export interface Bgm {
  /** ジャンルの曲を流す。別の曲が流れていれば、ゆっくり入れ替える。同じ曲なら続ける */
  play(genre: GenreId): void;
  /** 静かに消して止める。続けて play すると、同じ曲の続きから */
  stop(): void;
  /** 0〜1。急に変えても音が跳ねない */
  setVolume(volume: number): void;
  /** レコードの針の音（チリチリ）。0〜1。曲とは別の大きさ。演奏中（play〜stop）だけ鳴る */
  setCrackle(level: number): void;
}

interface Take {
  genre: GenreId;
  /** 鳴らす分を予約する。何度呼んでもよい */
  fill(): void;
  /** seconds かけて消し、予約した音も片づける */
  end(seconds: number): void;
}

/** 部屋の残響。これだけは ctx と同じ細かさで描く */
const ROOM = 'room';

export function createBgm(ctx: BaseAudioContext, out: AudioNode): Bgm {
  /** 書き出し（OfflineAudioContext）なら、その長さ。先に全部を予約する */
  const whole = 'length' in ctx ? (ctx.length as number) / ctx.sampleRate : 0;
  const hidden = () => typeof document !== 'undefined' && document.hidden;
  const gain = (value: number, to: AudioNode) => {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(to);
    return node;
  };

  // ふだんは素通しで、重なって大きくなった山だけを丸める
  const limiter = ctx.createWaveShaper();
  limiter.curve = Float32Array.from({ length: 4097 }, (_, i) => {
    const x = i / 2048 - 1, over = Math.abs(x) - 0.4;
    return over > 0 ? Math.sign(x) * (0.4 + 0.26 * Math.tanh(over / 0.26)) : x;
  });
  limiter.connect(out);
  const volume = gain(1, limiter), groove = gain(0, limiter);
  // 低すぎる揺れと、耳に刺さる高さを落とす
  const floor = ctx.createBiquadFilter(), ceiling = ctx.createBiquadFilter();
  floor.type = 'highpass';
  floor.frequency.value = 34;
  ceiling.type = 'lowpass';
  ceiling.frequency.value = 4200;
  ceiling.Q.value = -3;
  floor.connect(ceiling).connect(volume);
  // 残響は用意に 10 ミリ秒以上かかるので、曲ごとに作り直さず 1 つを使い回す
  const echo = ctx.createConvolver();
  echo.connect(floor);
  const slide = (param: AudioParam, value: number) => {
    param.cancelScheduledValues(ctx.currentTime);
    param.setTargetAtTime(Math.max(0, Math.min(1, value || 0)), ctx.currentTime, 0.08);
  };

  // --- 音色の用意。画面を止めないよう、少しずつ描く
  const sounds = new Map<string, AudioBuffer>();
  const jobs = new Map<string, Sound>();
  let drawing: ReturnType<typeof setTimeout> | undefined;
  let take: Take | null = null, beat: ReturnType<typeof setInterval> | undefined;
  const places = new Map<GenreId, [phrase: number, bar: number]>();

  function draw(): void {
    drawing = undefined;
    // 裏に回っている間はタイマーが 1 秒に 1 回になるので、まとめて進める
    const until = performance.now() + (hidden() ? 200 : 4);
    for (const [key, job] of jobs) {
      let step = job.next();
      while (!step.done && (whole || performance.now() < until)) step = job.next();
      if (!step.done) break;
      jobs.delete(key);
      const waves = step.value, buffer = ctx.createBuffer(waves.length, waves[0]!.length, key === ROOM ? ctx.sampleRate : RATE);
      waves.forEach((wave, i) => buffer.copyToChannel(wave, i));
      sounds.set(key, buffer);
      if (!whole && performance.now() >= until) break;
    }
    if (jobs.size) drawing = setTimeout(draw, 0);
    if (!whole) take?.fill();
  }
  /** できていれば返す。無ければ描き始める */
  function sound(key: string, make: () => Sound): AudioBuffer | undefined {
    if (!sounds.has(key) && !jobs.has(key)) {
      jobs.set(key, make());
      if (whole) draw(); else drawing ??= setTimeout(draw, 0);
    }
    return sounds.get(key);
  }
  const zone = (midi: number) => Math.round(midi / 3) * 3; // 短 3 度ごとに描き、間は回す速さで補う
  const tone = (name: VoiceName, midi: number) => sound(`${name}:${zone(midi)}`, () => VOICES[name].draw(zone(midi)));
  const room = () => sound(ROOM, function* () {
    const size = Math.floor(ctx.sampleRate * 2.4), waves = [new Float32Array(size), new Float32Array(size)];
    for (const wave of waves) {
      let soft = 0;
      for (let i = 0; i < size; i++) {
        const t = i / ctx.sampleRate;
        soft += (noise() - soft) * (0.08 + 0.4 * Math.exp(-t / 0.5)); // 奥へ行くほど、高い音から消える
        wave[i] = soft * Math.min(1, t / 0.02) * Math.exp(-t / 0.5) * Math.min(1, (size - 1 - i) / 8000);
        if (i % 20000 === 0) yield;
      }
    }
    return waves;
  });

  function perform(genre: GenreId, before: Take | null): Take {
    const score = SCORES[genre];
    let [index, bar] = places.get(genre) ?? [8 * Math.floor(Math.random() * 500), 0];
    let phrase = compose(genre, index), notes = phrase.notes.filter((note) => note.bar >= bar);
    let origin = -phrase.bars[bar]!, open = false, over = false;
    /** 止めたときに続きから始めるための、小節の頭の時刻 */
    const marks: [at: number, phrase: number, bar: number][] = [];
    const live = new Set<AudioScheduledSourceNode>(), nodes: AudioNode[] = [], falls: GainNode[] = [], parts: GainNode[] = [];
    // 針の音はどの曲でも用意する。gain の無いものは setCrackle の側へ流す
    const beds = [0, 3].flatMap((side) => [{ voice: 'crackle' as const, side, gain: 0 }, ...(score.bed ? [{ ...score.bed, side }] : [])]);
    /** この節で使う音を、鳴る順に描き始めておく */
    const prepare = () => { for (const note of notes) tone(score.parts[note.part]!.voice, note.midi); };
    const own = <T extends AudioNode>(node: T) => { nodes.push(node); return node; };

    function start(source: AudioScheduledSourceNode, at: number, ...after: AudioNode[]): void {
      live.add(source);
      source.onended = () => { live.delete(source); for (const node of [source, ...after]) node.disconnect(); };
      source.start(at);
    }
    /** ゆっくり現れて、end で消える出口 */
    function gate(to: AudioNode, at: number): GainNode {
      const fall = own(gain(1, to)), rise = own(gain(0, fall));
      rise.gain.setValueCurveAtTime(Float32Array.from({ length: 65 }, (_, i) => Math.sin((i / 64) * Math.PI / 2)), at, 2);
      falls.push(fall);
      return rise;
    }
    function begin(): void {
      const at = ctx.currentTime + 0.1;
      origin += at + 0.5; // 最初の和音が、消えたままにならないところまで待つ
      open = true;
      before?.end(2);
      before = null;
      const used = new Set([ROOM, ...[...score.parts, ...beds].map(({ voice }) => voice as string)]);
      for (const key of sounds.keys()) if (!used.has(key.split(':')[0]!)) sounds.delete(key);
      echo.buffer ??= room()!;
      const dry = own(gain(score.gain, gate(floor, at))), wet = own(gain(score.gain, gate(echo, at)));
      for (const { gain: level, pan = 0, send = 0 } of score.parts) {
        const side = own(ctx.createStereoPanner());
        side.pan.value = pan;
        side.connect(dry);
        side.connect(own(gain(send, wet)));
        parts.push(own(gain(level, side)));
      }
      const surface = own(ctx.createBiquadFilter());
      surface.type = 'lowpass';
      surface.frequency.value = 4500;
      surface.connect(gate(groove, at));
      for (const { voice, side, gain: level } of beds) {
        const source = ctx.createBufferSource(), pan = ctx.createStereoPanner();
        source.buffer = tone(voice, side)!;
        source.loop = true;
        pan.pan.value = side ? 0.8 : -0.8;
        source.connect(pan).connect(level ? own(gain(level, dry)) : surface);
        start(source, at, pan);
      }
    }
    function strike({ at, len, midi, vel, part }: Note, buffer: AudioBuffer): void {
      const { voice } = score.parts[part]!, { attack, release, bright, loop }: Voice = VOICES[voice];
      const from = origin + at, until = from + Math.max(len, attack);
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), shape = ctx.createGain();
      source.buffer = buffer;
      source.playbackRate.value = 2 ** ((midi - zone(midi)) / 12);
      source.loop = !!loop;
      filter.type = 'lowpass';
      filter.Q.value = -3;
      const top = Math.min(5000, bright * (0.45 + vel) + hertz(midi));
      filter.frequency.value = top;
      if (loop) { // 弓を押し込むと明るく、抜くと丸くなる
        filter.frequency.setValueAtTime(top * 0.5, from);
        filter.frequency.linearRampToValueAtTime(top, from + attack);
        filter.frequency.setTargetAtTime(top * 0.4, until, release);
      }
      shape.gain.value = 0;
      shape.gain.setValueAtTime(0, from);
      shape.gain.linearRampToValueAtTime(vel ** 1.5, from + attack);
      shape.gain.setTargetAtTime(0, until, release);
      source.connect(filter).connect(shape).connect(parts[part]!);
      start(source, from, filter, shape);
      source.stop(until + release * 7);
    }
    prepare();
    room();
    for (const { voice, side } of beds) tone(voice, side);

    return {
      genre,
      fill() {
        if (over) return;
        if (!open) {
          before?.fill();
          const lead = notes[0]!.at + 5;
          if (!room() || !beds.every(({ voice, side }) => tone(voice, side)) || !notes.every((note) => note.at > lead || tone(score.parts[note.part]!.voice, note.midi))) return;
          begin();
        }
        const now = ctx.currentTime, until = whole || now + (hidden() ? 100 : 5);
        for (;;) {
          while (notes.length && origin + notes[0]!.at < until) {
            const note = notes[0]!;
            if (origin + note.at > now + 0.02) { // 遅れた音は、まとめて鳴らさずに飛ばす
              const buffer = tone(score.parts[note.part]!.voice, note.midi);
              if (!buffer) return; // 描けたら、また呼ばれる
              strike(note, buffer);
            }
            notes.shift();
          }
          for (; bar < phrase.chords.length && origin + phrase.bars[bar]! < until; bar++) marks.push([origin + phrase.bars[bar]!, index, bar]);
          while (marks.length > 1 && marks[1]![0] <= now) marks.shift();
          if (notes.length || origin + phrase.bars.at(-1)! >= until) return;
          origin += phrase.bars.at(-1)!;
          phrase = compose(genre, ++index);
          [notes, bar] = [phrase.notes, 0];
          prepare();
        }
      },
      end(seconds) {
        over = true;
        before?.end(seconds);
        if (!open) return;
        const now = ctx.currentTime;
        while (marks.length > 1 && marks[1]![0] <= now) marks.shift();
        if (marks[0]) places.set(genre, [marks[0][1], marks[0][2]]);
        for (const { gain: level } of falls) { level.setValueAtTime(1, now); level.linearRampToValueAtTime(0, now + seconds); }
        for (const source of live) source.stop(now + seconds + 0.05);
        setTimeout(() => { for (const node of nodes) node.disconnect(); }, (seconds + 0.3) * 1000);
      },
    };
  }

  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => take?.fill());
  return {
    play(genre) {
      if (take?.genre === genre) return;
      take = perform(genre, take);
      beat ??= setInterval(() => take?.fill(), 1000);
      take.fill();
    },
    stop() {
      take?.end(1.2);
      take = null;
      clearInterval(beat);
      beat = undefined;
    },
    setVolume(level) { slide(volume.gain, level); },
    setCrackle(level) { slide(groove.gain, level); },
  };
}
