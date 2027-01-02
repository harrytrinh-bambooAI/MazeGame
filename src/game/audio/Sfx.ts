// Âm thanh tạm tổng hợp bằng WebAudio (phong cách "năng lượng & kim loại"). E13 thay bằng file thật
// cùng tên sự kiện. Giới hạn số âm cùng lúc để đông quái không bị ồn (US-AUD-05: ≤ 8 tiếng, cảnh báo ưu tiên).
import Phaser from 'phaser';
import { SfxVoicePool, type SfxCue } from './sfxCues';

export class Sfx {
  static muted = false;
  /** Bus âm lượng hiệu ứng (theo cài đặt). */
  static volume = 1;
  private static bus: GainNode | null = null;

  static busFor(ctx: AudioContext): GainNode {
    if (!Sfx.bus) {
      Sfx.bus = ctx.createGain();
      Sfx.bus.connect(ctx.destination);
    }
    Sfx.bus.gain.value = Sfx.muted ? 0 : Sfx.volume;
    return Sfx.bus;
  }
  /** Bể tiếng dùng chung cho mọi Sfx (mê cung + giao diện): tối đa MAX_SFX_VOICES tiếng cùng lúc. */
  static pool = new SfxVoicePool();
  /** Dao động của tiếng đang dựng (gom để dừng/giải phóng cả tiếng một lần). */
  private group: OscillatorNode[] | null = null;

  constructor(private scene: Phaser.Scene) {}

  /** Phát tiếng theo tên (sự kiện sim → `eventSfx`). */
  play(cue: SfxCue) {
    this[cue]();
  }

  swing() {
    this.sound('swing', () => {
      this.tone(520, 0.08, 'triangle', 160, 0, 0.05);
    });
  }
  hit() {
    this.sound('hit', () => {
      this.tone(240, 0.09, 'square', 90, 0, 0.06);
      this.tone(1400, 0.04, 'sawtooth', 600, 0, 0.025);
    });
  }
  clang() {
    this.sound('clang', () => {
      this.tone(1800, 0.12, 'square', 1500, 0, 0.04);
      this.tone(2600, 0.1, 'triangle', 2400, 0.01, 0.03);
    });
  }
  defeat() {
    this.sound('defeat', () => {
      this.tone(700, 0.18, 'sine', 1400, 0, 0.06);
    });
  }
  coin() {
    this.sound('coin', () => {
      this.tone(1180, 0.06, 'square', undefined, 0, 0.035);
      this.tone(1760, 0.1, 'square', undefined, 0.06, 0.035);
    });
  }
  hurt() {
    this.sound('hurt', () => {
      this.tone(300, 0.22, 'sawtooth', 80, 0, 0.06);
    });
  }
  /** Mai Rùa Long đổi ngày↔đêm: ngày = hai nốt sáng đi lên, đêm = hai nốt trầm đi xuống. */
  shellSwap(night: boolean) {
    this.sound('shellSwap', () => {
      const f = night ? [660, 440] : [440, 660];
      f.forEach((x, i) => this.tone(x, 0.14, night ? 'sine' : 'triangle', undefined, i * 0.08, 0.045));
      this.tone(night ? 1200 : 1800, 0.18, 'sine', night ? 700 : 2400, 0.04, 0.02);
    });
  }
  telegraph() {
    this.sound('telegraph', () => {
      this.tone(180, 0.35, 'sawtooth', 420, 0, 0.025);
    });
  }
  shoot() {
    this.sound('shoot', () => {
      this.tone(900, 0.1, 'square', 300, 0, 0.03);
    });
  }
  step() {
    this.sound('step', () => {
      this.tone(120, 0.04, 'triangle', 80, 0, 0.025);
    });
  }
  key() {
    this.sound('key', () => {
      [988, 1319, 1976].forEach((f, i) => this.tone(f, 0.1, 'triangle', undefined, i * 0.06, 0.05));
    });
  }
  door() {
    this.sound('door', () => {
      this.tone(160, 0.25, 'sawtooth', 320, 0, 0.04);
    });
  }
  locked() {
    this.sound('locked', () => {
      this.tone(200, 0.12, 'square', 150, 0, 0.04);
    });
  }
  chest() {
    this.sound('chest', () => {
      [523, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'square', undefined, i * 0.08, 0.04));
    });
  }
  heal() {
    this.sound('heal', () => {
      [440, 660, 880].forEach((f, i) => this.tone(f, 0.16, 'sine', undefined, i * 0.07, 0.05));
    });
  }
  /** Tiếng hót của Tí Tách theo chặng (đợt 3A): chặng càng cao càng nhiều nốt, càng cao. Chỉ âm thanh. */
  chirp(stage: number) {
    this.sound('chirp', () => {
      const notes = [[1180, 1560], [1000, 1250, 1670], [1000, 1250, 1500, 2000]][Math.max(1, Math.min(3, stage)) - 1]!;
      notes.forEach((f, i) => this.tone(f, 0.11, 'sine', f * 1.15, i * 0.07, 0.05));
    });
  }
  levelUp() {
    this.sound('levelUp', () => {
      [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.18, 'square', undefined, i * 0.09, 0.045));
    });
  }
  win() {
    this.sound('win', () => {
      [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.2, 'square', undefined, i * 0.12, 0.05));
    });
  }
  rescued() {
    this.sound('rescued', () => {
      [784, 659, 523].forEach((f, i) => this.tone(f, 0.2, 'triangle', undefined, i * 0.14, 0.05));
    });
  }

  /** AC-103E-2-3: trúng yếu hệ «ting» cao dần · trúng kháng «bụp» đục. */
  elemUp() {
    this.sound('elemUp', () => {
      this.tone(1568, 0.09, 'triangle', 2093, 0, 0.045);
      this.tone(2349, 0.14, 'sine', 3136, 0.06, 0.04);
    });
  }
  elemDown() {
    this.sound('elemDown', () => {
      this.tone(170, 0.12, 'sine', 60, 0, 0.1);
    });
  }
  /** AC-103R-2-2: sáu tiếng phản ứng — xì hơi, lửa cuộn, điện giật, thú phóng, bong bóng, bùa dài thêm. */
  react1() {
    this.sound('react1', () => {
      this.tone(2400, 0.3, 'sawtooth', 500, 0, 0.025);
    });
  }
  react2() {
    this.sound('react2', () => {
      this.tone(220, 0.32, 'triangle', 1400, 0, 0.06);
      this.tone(110, 0.32, 'sawtooth', 500, 0, 0.025);
    });
  }
  react3() {
    this.sound('react3', () => {
      [0, 0.07, 0.14].forEach((d) => this.tone(1800, 0.05, 'square', 220, d, 0.035));
    });
  }
  react4() {
    this.sound('react4', () => {
      this.tone(500, 0.18, 'sine', 1500, 0, 0.055);
      this.tone(750, 0.14, 'triangle', 2200, 0.1, 0.035);
    });
  }
  react5() {
    this.sound('react5', () => {
      [420, 560, 760].forEach((f, i) => this.tone(f, 0.07, 'sine', f * 2, i * 0.09, 0.07));
    });
  }
  react6() {
    this.sound('react6', () => {
      [784, 988].forEach((f) => this.tone(f, 0.3, 'triangle', undefined, 0.12, 0.035));
    });
  }
  /** Đợt 1A: tiếng chuỗi đòn — cao dần theo `pitch` (×1 = nốt gốc). */
  combo(pitch: number) {
    this.sound('combo', () => {
      this.tone(880 * pitch, 0.09, 'triangle', 1320 * pitch, 0, 0.04);
    });
  }
  /** Đợt 1A: né hoàn hảo — chuỗi nốt lấp lánh đi lên. */
  sparkle() {
    this.sound('sparkle', () => {
      [1320, 1760, 2350].forEach((f, i) => this.tone(f, 0.12, 'sine', f * 1.2, i * 0.05, 0.04));
    });
  }
  /** Chuông ngân (US-M4CASTLE-19: Đèn Trụ cuối thắp — 5 tiếng). */
  bell(notes: readonly { freq: number; delay: number }[]) {
    this.sound('bell', () => {
      for (const n of notes) {
        this.tone(n.freq, 0.9, 'sine', n.freq * 0.995, n.delay, 0.06);
        this.tone(n.freq * 2.01, 0.5, 'triangle', undefined, n.delay, 0.02);
      }
    });
  }
  /** US-M4SWAMP-24: bùn sủi tăng dần trong 1 s trước khi mạch bùn phun (bọt "lục bục" to và cao dần). */
  mudBubble() {
    this.sound('mudBubble', () => {
      for (let i = 0; i < 7; i++) this.tone(160 + i * 28, 0.07, 'sine', (160 + i * 28) * 1.9, i * 0.14, 0.012 + i * 0.007);
    });
  }
  /** Đợt 1A: nhặt Pin kỹ năng. */
  charge() {
    this.sound('charge', () => {
      this.tone(330, 0.3, 'sawtooth', 1320, 0, 0.035);
      this.tone(1320, 0.16, 'triangle', 1980, 0.26, 0.04);
    });
  }

  /** Xin chỗ trong bể rồi dựng tiếng; hết chỗ (và không ưu tiên hơn tiếng nào) thì bỏ. */
  private sound(cue: string, build: () => void) {
    if (Sfx.muted) return;
    const manager = this.scene.sound;
    if (!(manager instanceof Phaser.Sound.WebAudioSoundManager) || manager.context.state !== 'running') return;
    const oscs: OscillatorNode[] = [];
    const voice = Sfx.pool.acquire(cue, () => oscs.forEach((o) => {
      try {
        o.stop();
      } catch {
        // đã dừng
      }
    }));
    if (!voice) return;
    this.group = oscs;
    try {
      build();
    } finally {
      this.group = null;
    }
    let left = oscs.length;
    if (!left) return Sfx.pool.release(voice);
    for (const o of oscs) o.onended = () => --left === 0 && Sfx.pool.release(voice);
  }

  private tone(freq: number, duration: number, type: OscillatorType, slideTo?: number, delay = 0, volume = 0.06) {
    const ctx = (this.scene.sound as Phaser.Sound.WebAudioSoundManager).context;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(Sfx.busFor(ctx));
    osc.start(t);
    osc.stop(t + duration);
    this.group?.push(osc);
  }
}
