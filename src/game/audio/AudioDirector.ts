// Chọn nhạc theo màn hình/tình huống và áp âm lượng từ Cài đặt. MazeScene báo tình huống trong mê cung.
import Phaser from 'phaser';
import type { App } from '@/app/App';
import { speech } from '@/app/speech';
import { Music } from './Music';
import type { MusicMood } from './musicSelect';
import { Sfx } from './Sfx';

export class AudioDirector {
  private music: Music | null = null;
  /** Nhạc mê cung do MazeScene đặt (rừng ngày/đêm, boss). */
  mazeTrack = 'forest_day';
  mazeMood: MusicMood = { phase: 1, night: false };

  constructor(
    game: Phaser.Game,
    private app: App,
  ) {
    const apply = () => {
      const s = app.store.get().settings;
      // Đang đọc to thì hạ nhạc/hiệu ứng để bé nghe rõ giọng đọc; đọc xong trả lại.
      const duck = speech.speaking ? 0.3 : 1;
      Sfx.volume = s.sfxVolume * duck;
      Sfx.muted = s.muted;
      this.music?.setVolume(s.musicVolume * duck, s.muted);
      this.pick();
    };
    app.store.subscribe(apply);
    // Tiếng báo từ giao diện DOM (thẻ đom đóm, chọn quà…): dùng lại bộ âm hiệu ứng sẵn có.
    const ui = new Sfx({ sound: game.sound } as unknown as Phaser.Scene);
    app.bus.on('uiSfx', ({ name }) => ui[name]());
    speech.onChange(apply);
    // Trình duyệt chỉ cho phát âm thanh sau thao tác đầu tiên.
    const unlock = () => {
      const sm = game.sound as Phaser.Sound.WebAudioSoundManager;
      if (!sm.context) return;
      void sm.context.resume();
      this.music ??= Music.get(sm.context, sm.context.destination);
      this.music.setMood(this.mazeMood);
      apply();
    };
    // iOS Safari chỉ coi touchend/click là thao tác người dùng (pointerdown không đủ) — và cũng cần để bật lại
    // âm thanh sau khi iOS tạm ngưng context khi app quay lại từ nền.
    for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(ev, unlock, { passive: true });
  }

  /** GĐ boss / ngày-đêm của trận → lớp nhạc boss (PD-455). */
  setMazeMood(mood: MusicMood) {
    this.mazeMood = mood;
    this.music?.setMood(mood);
  }

  setMazeTrack(track: string, fadeMs = 8000) {
    if (this.mazeTrack === track) return;
    this.mazeTrack = track;
    this.pick(fadeMs);
  }

  private pick(fadeMs = 1500) {
    if (!this.music) return;
    const screen = this.app.store.get().screen;
    const track =
      screen === 'title' || screen === 'loading' ? 'title' : screen === 'base' ? 'village' : this.mazeTrack;
    this.music.play(track, fadeMs);
  }
}
