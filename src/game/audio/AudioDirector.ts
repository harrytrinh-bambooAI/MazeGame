// Chọn nhạc theo màn hình/tình huống và áp âm lượng từ Cài đặt. MazeScene báo tình huống trong mê cung.
import Phaser from 'phaser';
import type { App } from '@/app/App';
import { Music } from './Music';
import { Sfx } from './Sfx';

export class AudioDirector {
  private music: Music | null = null;
  /** Nhạc mê cung do MazeScene đặt (rừng ngày/đêm, boss). */
  mazeTrack = 'forest_day';

  constructor(
    game: Phaser.Game,
    private app: App,
  ) {
    const apply = () => {
      const s = app.store.get().settings;
      Sfx.volume = s.sfxVolume;
      Sfx.muted = s.muted;
      this.music?.setVolume(s.musicVolume, s.muted);
      this.pick();
    };
    app.store.subscribe(apply);
    // Trình duyệt chỉ cho phát âm thanh sau thao tác đầu tiên.
    const unlock = () => {
      const sm = game.sound as Phaser.Sound.WebAudioSoundManager;
      if (!sm.context) return;
      void sm.context.resume();
      this.music ??= Music.get(sm.context, sm.context.destination);
      apply();
    };
    window.addEventListener('pointerdown', unlock, { once: false });
    window.addEventListener('keydown', unlock, { once: false });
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
