// Hook test `__mca.setMusicPhase` (TC-M4CASTLE-23-1): ép pha nhạc ngày/đêm/boss của vùng hiện tại mà không cần đánh tới boss.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { BOSS_FADE_MS, DAY_NIGHT_FADE_MS, forcedMazeMusic, playingInstruments } from './musicSelect';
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

describe('forcedMazeMusic: GĐ boss + lớp nhạc cụ (TC-M4GEAR-24-1)', () => {
  it('Thành Cổ: GĐ1 chỉ phần nền; GĐ2 thêm guitar; GĐ3 thêm dây + hợp xướng', () => {
    const at = (stage: 1 | 2 | 3) => {
      const p = forcedMazeMusic('gear_citadel', 'boss', undefined, stage);
      expect(p.mood).toEqual({ phase: stage, night: false });
      return playingInstruments(p.track, p.mood);
    };
    expect(at(1).layers).toEqual([]);
    expect(at(1).instruments).not.toContain('guitar');
    expect(at(2).layers).toEqual([['guitar']]);
    expect(at(3).layers).toEqual([['guitar'], ['strings', 'choir']]);
    expect(at(3).instruments).toEqual(expect.arrayContaining(['anvil', 'brass', 'guitar', 'strings', 'choir']));
  });

  it('Lâu Đài: GĐ2 ngày kèn đồng / đêm pad + chuông; GĐ3 chủ đề (lead + kèn)', () => {
    const lay = (stage: 1 | 2 | 3, night = false) => {
      const p = forcedMazeMusic('sun_moon_castle', 'boss', undefined, stage, night);
      return playingInstruments(p.track, p.mood).layers;
    };
    expect(lay(1)).toEqual([]);
    expect(lay(2)).toEqual([['brass']]);
    expect(lay(2, true)).toEqual([['pad', 'bell']]);
    expect(lay(3)).toEqual([['lead', 'brass']]);
  });

  it('stage sai → ném lỗi; pha ngày/đêm bỏ qua stage (GĐ1)', () => {
    expect(() => forcedMazeMusic('gear_citadel', 'boss', undefined, 4 as never)).toThrow(/stage/);
    expect(forcedMazeMusic('gear_citadel', 'day', undefined, 3).mood).toEqual({ phase: 1, night: false });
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
    a.force(forcedMazeMusic('gear_citadel', 'boss', undefined, 3));
    expect([a.mazeTrack, a.mazeMood]).toEqual(['gear_citadel_boss', { phase: 3, night: false }]);
    a.setMazeMood({ phase: 1, night: false }); // scene không ghi đè GĐ ép
    expect(a.mazeMood.phase).toBe(3);
    a.force(null);
    a.setMazeTrack('sun_moon_castle_day', 8000);
    expect(a.mazeTrack).toBe('sun_moon_castle_day');
  });
});
