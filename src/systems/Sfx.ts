import Phaser from 'phaser';

/**
 * Hiệu ứng âm thanh tạo bằng WebAudio, không cần file âm thanh.
 * Khi có file .mp3/.ogg thật thì thay bằng this.load.audio(...) trong BootScene.
 */
export class Sfx {
  static muted = false;

  constructor(private scene: Phaser.Scene) {}

  coin() {
    this.tone(880, 0.07, 'square');
    this.tone(1320, 0.12, 'square', undefined, 0.07);
  }
  swing() { this.tone(500, 0.08, 'triangle', 180, 0, 0.06); }
  hit() { this.tone(260, 0.1, 'square', 90); }
  pop() { this.tone(600, 0.15, 'sine', 1200); }
  hurt() { this.tone(320, 0.3, 'sawtooth', 70, 0, 0.06); }
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'square', undefined, i * 0.12)); }
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.25, 'triangle', undefined, i * 0.2)); }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    slideTo?: number,
    delay = 0,
    volume = 0.08,
  ) {
    if (Sfx.muted) return;
    const manager = this.scene.sound;
    if (!(manager instanceof Phaser.Sound.WebAudioSoundManager)) return;
    const ctx = manager.context;
    const t = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  }
}
