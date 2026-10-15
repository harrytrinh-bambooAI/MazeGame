// Bộ phát nhạc WebAudio: lập lịch trước 0,12 s (không phụ thuộc khung hình → không lệch nhịp khi game nặng),
// crossfade giữa các bài (ngày ↔ đêm 8 s theo DECISIONS). Âm lượng nhạc/hiệu ứng theo cài đặt.
import { TRACKS, type Instrument, type Track } from './tracks';

const LOOKAHEAD_S = 0.12;
const TICK_MS = 25;

interface Voice {
  track: Track;
  gain: GainNode;
  step: number;
  nextTime: number;
}

export class Music {
  private static inst: Music | null = null;
  static get(ctx: AudioContext, destination: AudioNode): Music {
    return (Music.inst ??= new Music(ctx, destination));
  }

  readonly bus: GainNode;
  private voices: Voice[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private noise: AudioBuffer;
  current: string | null = null;
  volume = 0.7;
  muted = false;

  private constructor(
    private ctx: AudioContext,
    destination: AudioNode,
  ) {
    this.bus = ctx.createGain();
    this.bus.gain.value = this.volume;
    this.bus.connect(destination);
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  setVolume(v: number, muted = this.muted) {
    this.volume = v;
    this.muted = muted;
    this.bus.gain.setTargetAtTime(muted ? 0 : v, this.ctx.currentTime, 0.1);
  }

  /** Chuyển bài: bài cũ nhỏ dần, bài mới to dần trong `fadeMs`. Gọi lại cùng bài thì bỏ qua. */
  play(trackId: string, fadeMs = 1500) {
    if (this.current === trackId) return;
    const track = TRACKS[trackId];
    if (!track) return;
    this.current = trackId;
    const t = this.ctx.currentTime;
    for (const v of this.voices) {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(v.gain.gain.value, t);
      v.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1000);
      setTimeout(() => (this.voices = this.voices.filter((x) => x !== v)), fadeMs + 200);
    }
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(track.gain, t + fadeMs / 1000);
    gain.connect(this.bus);
    this.voices.push({ track, gain, step: 0, nextTime: t + 0.05 });
    this.timer ??= setInterval(() => this.schedule(), TICK_MS);
  }

  stop(fadeMs = 1000) {
    this.current = null;
    const t = this.ctx.currentTime;
    for (const v of this.voices) v.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1000);
    setTimeout(() => {
      if (this.current) return;
      this.voices = [];
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
    }, fadeMs + 200);
  }

  private schedule() {
    if (this.ctx.state !== 'running') return;
    const horizon = this.ctx.currentTime + LOOKAHEAD_S;
    for (const v of this.voices) {
      const stepDur = 60 / v.track.bpm / 4;
      while (v.nextTime < horizon) {
        this.playStep(v, v.step, v.nextTime, stepDur);
        v.step++;
        v.nextTime += stepDur;
      }
    }
  }

  private playStep(v: Voice, step: number, time: number, stepDur: number) {
    const tr = v.track;
    const bar = Math.floor(step / 16);
    const s = step % 16;
    const chordDeg = tr.chords[bar % tr.chords.length]!;
    for (const [inst, patterns] of Object.entries(tr.parts) as [Instrument, string[]][]) {
      const pat = patterns[bar % patterns.length]!;
      const ch = pat[s] ?? '.';
      if (ch === '.' || ch === '-') continue;
      if (inst === 'kick' || inst === 'snare' || inst === 'hat') {
        this.drum(inst, time, v.gain);
        continue;
      }
      // Bậc trong hợp âm: 1 = gốc, 3 = quãng ba, 5 = quãng năm… "+" ở ký tự trước = lên quãng tám.
      const up = pat[s - 1] === '+' || ch === '+' ? 12 : 0;
      const n = ch === '+' ? 1 : Number(ch);
      if (!n) continue;
      const deg = chordDeg + (n - 1);
      const oct = Math.floor(deg / 7);
      const midi = tr.root + tr.scale[((deg % 7) + 7) % 7]! + oct * 12 + up;
      this.note(inst, midi, time, stepDur, v.gain, chordDeg, tr);
    }
  }

  private osc(type: OscillatorType, freq: number, time: number, dur: number, peak: number, out: AudioNode, attack = 0.005) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(peak, time + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    o.connect(g).connect(out);
    o.start(time);
    o.stop(time + dur + 0.02);
    return o;
  }

  private note(inst: Instrument, midi: number, time: number, step: number, out: AudioNode, chordDeg: number, tr: Track) {
    const f = (m: number) => 440 * 2 ** ((m - 69) / 12);
    switch (inst) {
      case 'lead':
        this.osc('square', f(midi + 12), time, step * 2.6, 0.06, out);
        this.osc('sawtooth', f(midi + 12) * 1.004, time, step * 2.6, 0.03, out);
        break;
      case 'arp':
        this.osc('square', f(midi + 12), time, step * 0.9, 0.035, out);
        break;
      case 'bass': {
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 600;
        lp.connect(out);
        this.osc('sawtooth', f(midi - 12), time, step * 1.6, 0.12, lp);
        break;
      }
      case 'pad': {
        // Hợp âm 3 nốt kéo dài cả ô nhịp.
        const bar = step * 16;
        for (const k of [0, 2, 4]) {
          const deg = chordDeg + k;
          const m = tr.root + tr.scale[deg % 7]! + Math.floor(deg / 7) * 12;
          this.osc('triangle', f(m), time, bar, 0.035, out, 0.4);
        }
        break;
      }
      default:
        break;
    }
  }

  private drum(inst: 'kick' | 'snare' | 'hat', time: number, out: AudioNode) {
    if (inst === 'kick') {
      const o = this.osc('sine', 120, time, 0.22, 0.4, out);
      o.frequency.exponentialRampToValueAtTime(40, time + 0.18);
      return;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const filt = this.ctx.createBiquadFilter();
    filt.type = inst === 'hat' ? 'highpass' : 'bandpass';
    filt.frequency.value = inst === 'hat' ? 7000 : 1800;
    const g = this.ctx.createGain();
    const dur = inst === 'hat' ? 0.04 : 0.14;
    g.gain.setValueAtTime(inst === 'hat' ? 0.05 : 0.14, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(filt).connect(g).connect(out);
    src.start(time);
    src.stop(time + dur + 0.02);
  }
}
