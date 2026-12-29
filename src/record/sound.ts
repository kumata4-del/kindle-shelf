// アナログ効果音。すべて合成音で、外部音源は使わない

/** 出力段。圧縮で山を抑えたうえで、最後に波形そのものを ±0.5 に制限する */
function buildOutput(ctx: AudioContext): AudioNode {
  const input = ctx.createGain();
  input.gain.value = 0.5;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 12;
  comp.attack.value = 0.002;
  comp.release.value = 0.12;
  const limit = ctx.createWaveShaper();
  limit.curve = Float32Array.from({ length: 1025 }, (_, i) => 0.5 * Math.tanh((i / 512 - 1) * 2));
  input.connect(comp).connect(limit).connect(ctx.destination);
  return input;
}

function noise(ctx: AudioContext, seconds: number, sample: (t: number) => number): AudioBufferSourceNode {
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = sample(i / ctx.sampleRate);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  return src;
}

function thump(ctx: AudioContext, out: AudioNode, t: number, from: number, to: number, gain: number, dur: number): void {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function hiss(ctx: AudioContext, out: AudioNode, t: number, { dur, gain, freq, q = 0.7, attack = 0.01 }: { dur: number; gain: number; freq: number; q?: number; attack?: number }): void {
  const src = noise(ctx, dur, () => Math.random() * 2 - 1);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t);
}

export type CueName = 'flip' | 'slide' | 'land' | 'needle' | 'lift';
/** 鳴らし方。あとで止める音だけ、その音源を返す */
const CUES: Record<CueName, (ctx: AudioContext, out: AudioNode, t: number) => AudioBufferSourceNode | void> = {
  // クレートのジャケットが手前へ倒れる「パタン」。紙がこすれて、前の 1 枚に当たる
  flip: (ctx, out, t) => { hiss(ctx, out, t, { dur: 0.13, gain: 0.14, freq: 2600, q: 0.5, attack: 0.05 }); thump(ctx, out, t + 0.09, 170, 85, 0.24, 0.09); },
  // ジャケットから盤が滑り出る紙ずれ
  slide: (ctx, out, t) => { hiss(ctx, out, t, { dur: 0.42, gain: 0.16, freq: 3200, q: 0.5, attack: 0.16 }); },
  // プラッターに盤が載る
  land: (ctx, out, t) => { thump(ctx, out, t, 150, 62, 0.5, 0.16); hiss(ctx, out, t, { dur: 0.09, gain: 0.12, freq: 900 }); },
  // 針が溝に落ちる「プツッ」と、導入溝のチリチリ（5 秒で消える。読書の邪魔をしない）
  needle: (ctx, out, t) => {
    thump(ctx, out, t, 210, 70, 0.42, 0.13);
    hiss(ctx, out, t, { dur: 0.05, gain: 0.3, freq: 2400, attack: 0.003 });
    let pop = 0;
    const src = noise(ctx, 5, () => {
      if (Math.random() < 9 / ctx.sampleRate) pop = (Math.random() - 0.5) * 1.6;
      pop *= 0.9;
      return (Math.random() * 2 - 1) * 0.05 + pop;
    });
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 700;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 5);
    src.connect(f).connect(g).connect(out);
    src.start(t);
    return src;
  },
  // キューレバー
  lift: (ctx, out, t) => { hiss(ctx, out, t, { dur: 0.035, gain: 0.22, freq: 1700, attack: 0.003 }); thump(ctx, out, t, 320, 180, 0.12, 0.05); },
};

export function createSound(enabled: boolean) {
  let ctx: AudioContext | null = null;
  let out: AudioNode | null = null;
  let groove: AudioBufferSourceNode | null = null;
  const api = {
    enabled,
    /** 音を出してよくなってからの、共通の土台。BGM もここで鳴らす */
    get context() { return ctx; },
    /** 自動再生制限のため、必ずユーザー操作の中から呼ぶ */
    unlock() {
      if (!api.enabled) return;
      if (!ctx) {
        ctx = new AudioContext();
        out = buildOutput(ctx);
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {}); // iPhone では、ほかのアプリから戻ると 'interrupted' になる
    },
    cue(name: CueName) {
      if (name !== 'land') api.hush(); // 音が止められている間に針を上げても、戻ったときに溝の音の続きを鳴らさない
      if (!api.enabled || !out || ctx?.state !== 'running') return;
      groove = CUES[name](ctx, out, ctx.currentTime + 0.01) || groove;
    },
    /** 針を上げたら溝の音も止める */
    hush() { try { groove?.stop(); } catch { /* 既に停止済み */ } groove = null; },
    set(on: boolean) {
      api.enabled = on;
      if (!on) { api.hush(); ctx?.suspend().catch(() => {}); } else api.unlock();
    },
  };
  return api;
}
