// Bộ phát nhạc WebAudio: lập lịch trước 0,12 s (không phụ thuộc khung hình → không lệch nhịp khi game nặng),
// crossfade giữa các bài (ngày ↔ đêm 8 s theo DECISIONS). Âm lượng nhạc/hiệu ứng theo cài đặt.
import { activeLayers, type MusicMood } from './musicSelect';
import { DRUMS, TRACKS, type Instrument, type Parts, type Track } from './tracks';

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
  /** GĐ boss + ngày/đêm của trận: bật lớp nhạc (Track.layers). */
  mood: MusicMood = { phase: 1, night: false };
  private distCurve: Float32Array<ArrayBuffer> | null = null;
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

  setMood(m: MusicMood) {
    this.mood = m;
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
    // Lớp theo giai đoạn chỉ áp cho bài đang phát (bài cũ đang fade ra giữ nguyên).
    const layers = tr.layers && tr.id === this.current ? activeLayers(tr.id, this.mood) : [];
    const all: Parts[] = [tr.parts, ...layers.map((l) => l.parts)];
    for (const [inst, patterns] of all.flatMap((p) => Object.entries(p) as [Instrument, string[]][])) {
      const pat = patterns[bar % patterns.length]!;
      const ch = pat[s] ?? '.';
      if (ch === '.' || ch === '-') continue;
      if (DRUMS.includes(inst)) {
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
      case 'pad':
      case 'choir': {
        // Hợp âm 3 nốt kéo dài cả ô nhịp. Choir: 2 sine lệch nhẹ qua bộ lọc formant "a" (~800 Hz) — xấp xỉ, không phải giọng thật.
        const bar = step * 16;
        const dest = inst === 'choir' ? this.filter('bandpass', 800, out, 0.8) : out;
        for (const k of [0, 2, 4]) {
          const deg = chordDeg + k;
          const m = tr.root + tr.scale[deg % 7]! + Math.floor(deg / 7) * 12;
          if (inst === 'pad') this.osc('triangle', f(m), time, bar, 0.035, out, 0.4);
          else {
            this.osc('sawtooth', f(m), time, bar, 0.03, dest, 0.5);
            this.osc('sawtooth', f(m) * 1.006, time, bar, 0.03, dest, 0.5);
          }
        }
        break;
      }
      case 'brass': {
        // Kèn đồng: 2 saw lệch + lọc thấp mở dần (vang "pàaa").
        const lp = this.filter('lowpass', 500, out);
        lp.frequency.setValueAtTime(500, time);
        lp.frequency.linearRampToValueAtTime(2400, time + 0.06);
        lp.frequency.linearRampToValueAtTime(1200, time + step * 3);
        this.osc('sawtooth', f(midi), time, step * 3, 0.05, lp, 0.03);
        this.osc('sawtooth', f(midi) * 1.005, time, step * 3, 0.04, lp, 0.03);
        break;
      }
      case 'bell':
        // Chuông pha lê / celesta: sine cao + bội âm lệch (×2,76) tắt nhanh.
        this.osc('sine', f(midi + 24), time, 1.2, 0.045, out, 0.002);
        this.osc('sine', f(midi + 24) * 2.76, time, 0.35, 0.015, out, 0.002);
        break;
      case 'marimba':
        // Gõ gỗ: sine ngắn + bội ×4 rất ngắn.
        this.osc('sine', f(midi + 12), time, 0.35, 0.08, out, 0.002);
        this.osc('sine', f(midi + 12) * 4, time, 0.06, 0.02, out, 0.002);
        break;
      case 'flute':
        this.osc('sine', f(midi + 12), time, step * 3, 0.05, out, 0.06);
        this.osc('triangle', f(midi + 12) * 2, time, step * 3, 0.008, out, 0.06);
        break;
      case 'cello':
        this.osc('sawtooth', f(midi - 12), time, step * 4, 0.06, this.filter('lowpass', 900, out), 0.12);
        break;
      case 'strings': {
        const lp = this.filter('lowpass', 2600, out);
        for (const d of [0.996, 1, 1.004]) this.osc('sawtooth', f(midi) * d, time, step * 4, 0.022, lp, 0.15);
        break;
      }
      case 'guitar': {
        // Guitar điện: power chord (gốc + quãng 5) qua méo tiếng rồi lọc.
        const lp = this.filter('lowpass', 3000, out);
        const ws = this.ctx.createWaveShaper();
        ws.curve = this.dist();
        ws.connect(lp);
        this.osc('sawtooth', f(midi - 12), time, step * 1.5, 0.05, ws);
        this.osc('sawtooth', f(midi - 5), time, step * 1.5, 0.04, ws);
        break;
      }
      default:
        break;
    }
  }

  private filter(type: BiquadFilterType, freq: number, out: AudioNode, q = 1) {
    const b = this.ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = freq;
    b.Q.value = q;
    b.connect(out);
    return b;
  }

  private dist() {
    if (!this.distCurve) {
      const c = new Float32Array(new ArrayBuffer(256 * 4));
      for (let i = 0; i < c.length; i++) {
        const x = (i / (c.length - 1)) * 2 - 1;
        c[i] = Math.tanh(x * 4);
      }
      this.distCurve = c;
    }
    return this.distCurve;
  }

  private drum(inst: Instrument, time: number, out: AudioNode) {
    if (inst === 'kick' || inst === 'timpani') {
      // Timpani: trống định âm trầm, ngân dài hơn kick.
      const tim = inst === 'timpani';
      const o = this.osc('sine', tim ? 98 : 120, time, tim ? 0.7 : 0.22, tim ? 0.32 : 0.4, out);
      o.frequency.exponentialRampToValueAtTime(tim ? 82 : 40, time + (tim ? 0.5 : 0.18));
      return;
    }
    if (inst === 'anvil') {
      // Gõ đe / kim loại: 2 sine cao không hoà âm, tắt nhanh.
      this.osc('square', 1760, time, 0.12, 0.03, out, 0.001);
      this.osc('sine', 2637, time, 0.25, 0.03, out, 0.001);
      return;
    }
    if (inst === 'tick') {
      this.osc('sine', 3200, time, 0.025, 0.05, out, 0.001);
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
