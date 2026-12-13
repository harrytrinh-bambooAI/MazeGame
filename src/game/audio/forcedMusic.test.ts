// Hook test `__mca.setMusicPhase` (TC-M4CASTLE-23-1): ép pha nhạc ngày/đêm/boss của vùng hiện tại mà không cần đánh tới boss.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { BOSS_FADE_MS, DAY_NIGHT_FADE_MS, forcedMazeMusic } from './musicSelect';
import { TRACKS } from './tracks';

vi.mock('phaser', () => ({ default: {} }));
vi.mock('@/app/speech', () => ({ speech: { speaking: false, onChange: () => {} } }));

describe('forcedMazeMusic: bài + crossfade theo pha ép', () => {
  it('Lâu Đài: ngày 120 / đêm 96 / boss 140 BPM, ngày ↔ đêm 8 s, boss 1,5 s', () => {
    const day = forcedMazeMusic('sun_moon_castle', 'day');
    const night = forcedMazeMusic('sun_moon_castle', 'night');
    const boss = forcedMazeMusic('sun_moon_castle', 'boss');
    expect([day.track, night.track, boss.track]).toEqual(['sun_moon_castle_day', 'sun_moon_castle_night', 'sun_moon_castle_boss']);
    expect([TRACKS[day.track]!.bpm, TRACKS[night.track]!.bpm, TRACKS[boss.track]!.bpm]).toEqual([120, 96, 140]);
    expect([day.fadeMs, night.fadeMs, boss.fadeMs]).toEqual([DAY_NIGHT_FADE_MS, DAY_NIGHT_FADE_MS, BOSS_FADE_MS]);
    expect(DAY_NIGHT_FADE_MS).toBe(8000);
  });

  it('vùng không có bài riêng → bài Rừng / boss chung; fadeMs truyền vào được ghi đè', () => {
    expect(forcedMazeMusic('forest', 'night').track).toBe('forest_night');
    expect(forcedMazeMusic('forest', 'boss').track).toBe('boss');
    expect(forcedMazeMusic('crystal_mine', 'day', 500).fadeMs).toBe(500);
  });
});

describe('AudioDirector.force: MazeScene không đổi bài khi đang ép', () => {
  beforeAll(() => vi.stubGlobal('window', { addEventListener: () => {} }));
  afterAll(() => vi.unstubAllGlobals());

  const make = async () => {
    const { AudioDirector } = await import('./AudioDirector');
    const app = { store: { get: () => ({ settings: { sfxVolume: 1, musicVolume: 1, muted: false }, screen: 'maze' }), subscribe: () => {} }, bus: { on: () => {} } };
    return new AudioDirector({ sound: {} } as never, app as never);
  };

  it('ép đêm → giữ bài đêm dù scene báo ngày; trả null → scene chọn lại', async () => {
    const a = await make();
    a.setMazeTrack('sun_moon_castle_day', 8000);
    a.force(forcedMazeMusic('sun_moon_castle', 'night'));
    expect(a.mazeTrack).toBe('sun_moon_castle_night');
    expect(a.lastFadeMs).toBe(8000);
    a.setMazeTrack('sun_moon_castle_day', 8000); // khung kế tiếp của MazeScene
    a.setMazeMood({ phase: 2, night: true });
    expect(a.mazeTrack).toBe('sun_moon_castle_night');
    expect(a.mazeMood).toEqual({ phase: 1, night: false });
    a.force(forcedMazeMusic('sun_moon_castle', 'boss'));
    expect([a.mazeTrack, a.lastFadeMs]).toEqual(['sun_moon_castle_boss', BOSS_FADE_MS]);
    a.force(null);
    a.setMazeTrack('sun_moon_castle_day', 8000);
    expect(a.mazeTrack).toBe('sun_moon_castle_day');
  });
});
