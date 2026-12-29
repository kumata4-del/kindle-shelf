import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { GENRES, type GenreId } from '../src/core/types.ts';
import { compose, createBgm, SCORES } from '../src/record/bgm.ts';

const IDS: GenreId[] = [...GENRES.map(({ id }) => id), 'none'];

// --- 音を出さない AudioContext。時計を手で進め、つながりと予約だけを記録する
type Source = FakeNode & { startAt: number; stopAt: number; loop: boolean; buffer: { duration: number } | null; onended: (() => void) | null };
interface FakeNode { kind: string; to: Set<FakeNode>; [key: string]: unknown }

function fakeContext() {
  const made: FakeNode[] = [], sources: Source[] = [], late: string[] = [];
  const ctx = { currentTime: 0, sampleRate: 8000 };
  const param = (value = 0) => {
    const own = { value };
    const at = (kind: string) => (to: number, time: number) => {
      if (!(time >= ctx.currentTime)) late.push(`${kind} ${time} < ${ctx.currentTime}`);
      own.value = to;
      return own;
    };
    return Object.assign(own, { setValueAtTime: at('set'), linearRampToValueAtTime: at('ramp'), setTargetAtTime: at('target'), cancelScheduledValues() {}, setValueCurveAtTime: (curve: Float32Array, time: number) => at('curve')(curve.at(-1)!, time) });
  };
  const node = (kind: string, extra: object = {}): FakeNode => {
    const own: FakeNode = { kind, to: new Set(), connect(next: FakeNode) { own.to.add(next); return next; }, disconnect() { own.to.clear(); }, ...extra };
    made.push(own);
    return own;
  };
  const out = node('out');
  Object.assign(ctx, {
    createGain: () => node('gain', { gain: param(1) }),
    createBiquadFilter: () => node('filter', { frequency: param(), Q: param() }),
    createStereoPanner: () => node('pan', { pan: param() }),
    createWaveShaper: () => node('shaper'),
    createConvolver: () => node('echo', { buffer: null }),
    createBuffer: (_: number, length: number, rate: number) => ({ duration: length / rate, copyToChannel(wave: Float32Array) { assert.ok(wave.every(Number.isFinite), '音色に数でない値がある'); } }),
    createBufferSource() {
      const own = node('source', { buffer: null, loop: false, onended: null, playbackRate: param(1), startAt: NaN, stopAt: Infinity }) as Source;
      Object.assign(own, {
        start(at: number) { if (!(at >= ctx.currentTime)) late.push(`start ${at} < ${ctx.currentTime}`); own.startAt = at; if (!own.loop) own.stopAt = Math.min(own.stopAt, at + own.buffer!.duration * 1.2); },
        stop(at: number) { own.stopAt = own.loop ? at : Math.min(own.stopAt, at); },
      });
      sources.push(own);
      return own;
    },
  });
  /** 出口までつながっている部品の数 */
  const joined = () => {
    const seen = new Set<FakeNode>([out]);
    for (let grew = true; grew;) { grew = false; for (const item of made) if (!seen.has(item) && [...item.to].some((next) => seen.has(next))) { seen.add(item); grew = true; } }
    return seen.size;
  };
  /** 時計を進め、鳴り終わった音を知らせてから、タイマーを動かす。step はタイマーが動く間隔 */
  const run = (seconds: number, step = 1) => {
    for (let t = 0; t < seconds; t += step) {
      ctx.currentTime += step;
      for (let i = sources.length - 1; i >= 0; i--) if (sources[i]!.stopAt <= ctx.currentTime) { const [ended] = sources.splice(i, 1); ended!.onended?.(); }
      mock.timers.tick(step * 1000);
    }
  };
  /** 時計を止めたまま、音色が描き終わるのを待つ */
  const settle = () => { for (let i = 0; i < 3000 && !sources.length; i++) mock.timers.tick(1); mock.timers.tick(50); };
  return { ctx: ctx as unknown as BaseAudioContext, clock: ctx, out: out as unknown as AudioNode, made, sources, late, joined, run, settle };
}
const notesOf = (sources: Source[]) => sources.filter(({ buffer }) => buffer!.duration < 10);

const page = Object.assign(new EventTarget(), { hidden: false });
const random = Math.random;
beforeEach(() => {
  mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  let state = 7;
  Math.random = () => (state = (state * 48271) % 2147483647) / 2147483647;
  page.hidden = false;
  Object.assign(globalThis, { document: page });
});
afterEach(() => {
  mock.timers.reset();
  Math.random = random;
  Reflect.deleteProperty(globalThis, 'document');
});

test('どのジャンルにも曲があり、曲名は画面に収まる長さで、重ならない', () => {
  assert.deepEqual(Object.keys(SCORES).sort(), [...IDS].sort());
  const names = IDS.map((id) => SCORES[id].name);
  assert.equal(new Set(names).size, IDS.length);
  for (const name of names) assert.ok(name.length > 0 && name.length <= 10, name);
});

test('和音の読み方: 転回形の低音と、調の移りが正しい', () => {
  const names = (list: number[]) => [...list].sort((a, b) => a - b).join(' ');
  // 1 つ目の区切り（節 0〜7）は元の調。終止形は 7 番目で、Bbmaj9 から始まり Fadd9 で終わる
  const { chords } = compose('novel', 7), later = compose('novel', 15).chords;
  assert.equal(names(chords[0]!.tones), '0 2 5 9 10');
  assert.equal(names(chords.at(-1)!.tones), '0 5 7 9');
  assert.equal(chords.at(-1)!.bass, 5);
  assert.equal(later.at(-1)!.bass, 10, '次の区切りは 4 度上の調');
  assert.deepEqual(compose('society', 7).chords[1], { tones: [5, 9, 7, 0], bass: 9 }, 'Fadd9/A');
});

for (const id of IDS) test(`${id}: 45 分ぶんの譜面が、和音と音階の音だけでできていて、弾きすぎず、繰り返しに聞こえない`, () => {
  const { parts, beats, bpm } = SCORES[id];
  const seen = new Map<string, number>();
  let seconds = 0, count = 0, phrases = 0, tunes = 0;
  for (let index = 0; seconds < 45 * 60; index++, phrases++) {
    const { notes, bars, chords, scale } = compose(id, index), total = bars.at(-1)!;
    assert.deepEqual(compose(id, index), { notes, bars, chords, scale }, '同じ節は、いつ組み立てても同じ');
    assert.ok(bars.every((at, i) => i === 0 || at > bars[i - 1]!) && total > (chords.length * beats * 60) / bpm * 0.97);
    let before = 0;
    for (const { at, len, midi, vel, part, bar } of notes) {
      const { low, range, lead } = parts[part]!;
      assert.ok(at >= before && at < total && len > 0 && at + len < total + 6 && vel > 0.2 && vel <= 1, `節 ${index}: 時刻か強さがおかしい`);
      before = at;
      if (!low && !range) { assert.equal(midi, 0); continue; }
      assert.ok(chords[bar]!.tones.includes(midi % 12) || scale.includes(midi % 12), `節 ${index} 小節 ${bar}: ${midi} は和音にも音階にも無い`);
      assert.ok(midi >= Math.min(...[low, range].flatMap((span) => (span ? [span[0]] : []))) && midi <= 88, `${midi} は音域の外`);
      // 旋律が、同じ小節の和音と半音でぶつからない
      if (lead) assert.ok(!notes.some((other) => other.bar === bar && other.part !== part && parts[other.part]!.range && other.midi >= 48 && [1, 13].includes(Math.abs(other.midi - midi))), `節 ${index} 小節 ${bar}: 旋律が濁る`);
    }
    if (notes.some(({ part }) => parts[part]!.lead)) tunes++;
    count += notes.length;
    seconds += total;
    // 静かな節は選べる形が少ない。同じ並びになっても、20 分は間があく
    const shape = JSON.stringify(notes.map(({ midi, bar, part }) => [midi, bar, part]));
    assert.ok(seconds - (seen.get(shape) ?? -Infinity) > 20 * 60, `節 ${index}: 同じ節が 20 分以内に戻ってきた`);
    seen.set(shape, seconds);
  }
  assert.ok(seen.size >= phrases * 0.98, `45 分のあいだに、同じ節が ${phrases - seen.size} 回重なる`);
  assert.ok(tunes < phrases * 0.95 && tunes > phrases * 0.4, `旋律の休む節がある（${tunes}/${phrases}）`);
  assert.ok((count / seconds) * 60 < 200, `1 分に ${Math.round((count / seconds) * 60)} 音は多すぎる`);
});

test('予約: 過ぎた時刻には置かず、止まっている間は溜めない。止めると音源も部品も残らない', () => {
  const fake = fakeContext(), bgm = createBgm(fake.ctx, fake.out), idle = fake.joined();
  bgm.play('novel');
  fake.settle();
  assert.ok(notesOf(fake.sources).length > 0, '音が予約される');
  const waiting = fake.sources.length;
  mock.timers.tick(600_000); // suspend 中は時計が進まない
  assert.equal(fake.sources.length, waiting, '時計が止まっている間に、予約が増えた');
  fake.run(40);
  bgm.play('novel');
  const now = fake.clock.currentTime;
  bgm.stop();
  assert.ok(fake.sources.every(({ stopAt }) => stopAt <= now + 1.3), '予約済みの音も、消える時間のうちに止める');
  fake.run(3);
  assert.equal(fake.sources.length, 0);
  assert.equal(fake.joined(), idle, '曲ごとの部品が、つながったまま残っている');
  fake.run(120);
  assert.equal(fake.sources.length, 0, '止めたあとに鳴り出した');
  bgm.stop();
  assert.deepEqual(fake.late, []);
});

test('曲を次々に替えても、残るのは最後の曲だけ', () => {
  const fake = fakeContext(), bgm = createBgm(fake.ctx, fake.out), idle = fake.joined();
  bgm.play('comic');
  fake.settle();
  for (const id of ['life', 'comic', 'life'] as const) { bgm.play(id); mock.timers.tick(3); }
  for (let i = 0; i < 300; i++) mock.timers.tick(1);
  fake.run(6);
  const beds = fake.sources.filter(({ buffer }) => buffer!.duration > 10);
  assert.equal(beds.length, 2, '針の音は 1 曲ぶん（左右）だけ');
  bgm.stop();
  fake.run(3);
  assert.deepEqual([fake.sources.length, fake.joined()], [0, idle]);
  assert.deepEqual(fake.late, []);
});

test('音量: 曲と針の音は別々に動き、0 と範囲の外を安全に扱う', () => {
  const fake = fakeContext(), bgm = createBgm(fake.ctx, fake.out);
  const [limiter] = fake.made.filter(({ kind }) => kind === 'shaper');
  const [volume, groove] = fake.made.filter(({ kind, to }) => kind === 'gain' && to.has(limiter!)).map(({ gain }) => gain as { value: number });
  assert.deepEqual([volume!.value, groove!.value], [1, 0], '針の音は、頼まれるまで鳴らない');
  bgm.setVolume(0);
  bgm.setCrackle(0.4);
  assert.deepEqual([volume!.value, groove!.value], [0, 0.4]);
  bgm.setVolume(7);
  bgm.setCrackle(NaN);
  assert.deepEqual([volume!.value, groove!.value], [1, 0]);
  // 音量 0 のまま流して止めても、音源は残らない
  bgm.setVolume(0);
  bgm.play('comic');
  fake.settle();
  fake.run(10);
  bgm.stop();
  fake.run(3);
  assert.equal(fake.sources.length, 0);
});

test('続きから: 止めて流し直すと、止めた小節の頭から始まる', () => {
  const fake = fakeContext(), bgm = createBgm(fake.ctx, fake.out);
  const heard = new Map<Source, [at: number, rate: number]>();
  const listen = () => { for (const source of notesOf(fake.sources)) heard.set(source, [source.startAt, (source.playbackRate as { value: number }).value]); };
  bgm.play('comic');
  fake.settle();
  for (let i = 0; i < 50; i++) { listen(); fake.run(1); }
  const stopped = fake.clock.currentTime, first = [...heard.values()].sort(([a], [b]) => a - b);
  bgm.stop();
  fake.run(3);
  heard.clear();
  bgm.play('comic');
  fake.settle();
  listen();
  const again = [...heard.values()].sort(([a], [b]) => a - b).slice(0, 8);
  const bar = (60 / SCORES.comic.bpm) * SCORES.comic.beats * 1.03;
  // 止めた時刻から 1 小節以内のどこかから、同じ音が同じ間隔で並ぶ
  const same = first.findIndex(([at], i) => at > stopped - bar && at <= stopped + 0.1 && again.every(([time, rate], k) => first[i + k]?.[1] === rate && Math.abs(first[i + k]![0] - at - (time - again[0]![0])) < 1e-6));
  assert.ok(again.length === 8 && same >= 0, '止めたところと違う小節から始まった');
  bgm.stop();
});

test('裏に回ってタイマーが 1 分に 1 回になっても、途切れず、戻ったときに音が固まって鳴らない', () => {
  const fake = fakeContext(), bgm = createBgm(fake.ctx, fake.out);
  bgm.play('tech');
  fake.settle();
  fake.run(10);
  page.hidden = true;
  page.dispatchEvent(new Event('visibilitychange'));
  for (let i = 0; i < 10; i++) mock.timers.tick(1000); // 足りない音色を描き終える
  const starts = new Set<number>();
  for (let minute = 0; minute < 10; minute++) {
    for (const { startAt } of notesOf(fake.sources)) starts.add(startAt);
    const ahead = Math.max(...notesOf(fake.sources).map(({ startAt }) => startAt)) - fake.clock.currentTime;
    assert.ok(ahead > 75, `${minute} 分: ${ahead.toFixed(1)} 秒先までしか予約が無い`);
    fake.run(60, 60);
  }
  const times = [...starts].sort((a, b) => a - b);
  const gap = Math.max(...times.map((at, i) => (i ? at - times[i - 1]! : 0)));
  assert.ok(gap < 5, `音が ${gap.toFixed(1)} 秒途切れた`);

  // 端末がタイマーを 20 分止め、音の時計だけが進んだとき
  page.hidden = false;
  fake.clock.currentTime += 1200;
  const before = new Set(fake.sources), now = fake.clock.currentTime;
  page.dispatchEvent(new Event('visibilitychange'));
  for (let i = 0; i < 300; i++) mock.timers.tick(1);
  const fresh = fake.sources.filter((source) => !before.has(source));
  assert.ok(fresh.length > 0 && fresh.length < 40, `戻ったとたんに ${fresh.length} 音`);
  assert.ok(fresh.every(({ startAt }) => startAt > now && startAt < now + 6));
  assert.deepEqual(fake.late, []);
  bgm.stop();
});

test('45 分流し続けても、つながっている部品と鳴っている音が増え続けない', () => {
  const fake = fakeContext(), bgm = createBgm(fake.ctx, fake.out);
  bgm.play('business'); // 音の数がいちばん多い曲
  fake.settle();
  const joined: number[] = [];
  for (let minute = 0; minute < 45; minute++) {
    fake.run(60);
    joined.push(fake.joined());
    fake.made.splice(0, fake.made.length, ...fake.made.filter(({ to, kind }) => to.size || kind === 'out')); // 切れた部品は回収される
  }
  const early = Math.max(...joined.slice(0, 15)), after = Math.max(...joined.slice(30));
  assert.ok(early < 260 && after < early * 1.25, `最初の 15 分 ${early}、最後の 15 分 ${after}`);
  assert.deepEqual(fake.late, []);
  bgm.stop();
});

test('音源ファイルも通信も使わない', () => {
  const code = readFileSync(new URL('../src/record/bgm.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(code, /fetch|XMLHttpRequest|decodeAudioData|https?:|WebSocket|new Audio\b|import\(/);
  assert.deepEqual(code.match(/^import .*$/gm), ["import type { GenreId } from '../core/types.ts';"]);
});
