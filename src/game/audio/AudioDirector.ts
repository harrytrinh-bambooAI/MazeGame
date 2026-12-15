// Chọn nhạc theo màn hình/tình huống và áp âm lượng từ Cài đặt. MazeScene báo tình huống trong mê cung.
import Phaser from 'phaser';
import type { App } from '@/app/App';
import { speech } from '@/app/speech';
import { busGains } from './audioBus';
import { Music } from './Music';
import { screenTrack, type MusicMood, type MusicPick } from './musicSelect';
import { Sfx } from './Sfx';

export class AudioDirector {
  private music: Music | null = null;
  /** Nhạc mê cung do MazeScene đặt (rừng ngày/đêm, boss). */
  mazeTrack = 'forest_day';
  mazeMood: MusicMood = { phase: 1, night: false };
  /** Hook test (`__mca.setMusicPhase`): pha ép — MazeScene không đổi bài/tâm trạng cho tới khi trả về null. */
  forced: MusicPick | null = null;
  /** Thời gian crossfade của lần đổi bài mê cung gần nhất (hook test đọc). */
  lastFadeMs = 0;
  /** Âm lượng 3 bus đang áp (hook test đọc). */
  gains = { music: 0, sfx: 0, voice: 0 };

  constructor(
    game: Phaser.Game,
    private app: App,
  ) {
    const apply = () => {
      const s = app.store.get().settings;
      // Ba bus riêng (US-AUD-04). Đang đọc to thì hạ nhạc/hiệu ứng để bé nghe rõ giọng đọc; đọc xong trả lại.
      const g = busGains(s, speech.speaking);
      this.gains = g;
      Sfx.volume = g.sfx;
      Sfx.muted = s.muted;
      speech.volume = g.voice;
      this.music?.setVolume(g.music, s.muted);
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
    if (this.forced) return;
    this.mazeMood = mood;
    this.music?.setMood(mood);
  }

  setMazeTrack(track: string, fadeMs = 8000) {
    if (this.forced || this.mazeTrack === track) return;
    this.mazeTrack = track;
    this.lastFadeMs = fadeMs;
    this.pick(fadeMs);
  }

  /** Chỉ hook test: ép bài/tâm trạng mê cung (null = trả quyền chọn nhạc cho MazeScene ở khung kế tiếp). */
  force(pick: MusicPick | null) {
    this.forced = null;
    if (!pick) return;
    this.setMazeMood(pick.mood);
    this.setMazeTrack(pick.track, pick.fadeMs);
    this.forced = pick;
  }

  /** Bài đang phát thật (null = chưa mở khoá âm thanh hoặc đã dừng). */
  get playing(): string | null {
    return this.music?.current ?? null;
  }

  private pick(fadeMs = 1500) {
    if (!this.music) return;
    this.music.play(screenTrack(this.app.store.get().screen, this.mazeTrack), fadeMs);
  }
}
