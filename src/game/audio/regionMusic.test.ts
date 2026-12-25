// PD-455 · US-M4MINE-23, US-M4SWAMP-24, US-M4GEAR-24, US-M4CASTLE-23, US-M4X-12, BUG-H-12: kiểm cấu hình nhạc 4 vùng M4.
// Nghe thật (âm sắc, cảm giác) vẫn cần người nghe — test này chỉ kiểm dữ liệu + logic chọn bài.
import { describe, expect, it } from 'vitest';
import { TILE } from '@/sim/grid';
import { bubbleCycle, canHearMud, MUD_BUBBLE_LEAD_MS, STRIKE_LEAD_MS } from './mudBubble';
import {
  activeLayers,
  BOSS_ENTER_TILES,
  BOSS_EXIT_FADE_MS,
  BOSS_FADE_MS,
  BOSS_LEAVE_TILES,
  DAY_NIGHT_FADE_MS,
  pickMazeMusic,
  type MusicInput,
} from './musicSelect';
import { DRUMS, TRACKS, type Instrument, type Parts } from './tracks';

// BPM theo AC-M4 (±2) và nhạc cụ theo US / M4-REGIONS "Âm".
const SPEC: Record<string, { day: number; night: number; boss: number; dayInst: Instrument[]; nightInst: Instrument[]; bossInst: Instrument[] }> = {
  crystal_mine: { day: 112, night: 80, boss: 126, dayInst: ['bass', 'brass', 'anvil'], nightInst: ['pad', 'bell'], bossInst: ['guitar', 'bell'] },
  mist_swamp: { day: 100, night: 80, boss: 120, dayInst: ['bass', 'marimba', 'kick', 'snare'], nightInst: ['pad', 'cello'], bossInst: ['marimba', 'flute'] },
  gear_citadel: { day: 120, night: 90, boss: 132, dayInst: ['kick', 'anvil', 'strings', 'brass'], nightInst: ['arp', 'tick'], bossInst: ['anvil', 'brass'] },
  sun_moon_castle: { day: 120, night: 96, boss: 140, dayInst: ['strings', 'brass'], nightInst: ['choir', 'arp', 'timpani'], bossInst: ['guitar', 'strings'] },
};

const base = (over: Partial<MusicInput> = {}): MusicInput => ({ village: false, regionId: 'crystal_mine', night: false, boss: null, current: null, ...over });
const has = (p: Parts | undefined, i: Instrument) => !!p?.[i]?.length;
const layerInst = (track: string, phase: number, night = false) => activeLayers(track, { phase, night }).flatMap((l) => Object.keys(l.parts));

describe('PD-455 cấu hình 12 bài vùng 2–5', () => {
  for (const [region, s] of Object.entries(SPEC)) {
    it(`${region}: đủ 3 bài ngày/đêm/boss, BPM theo AC ±2, nhạc cụ đúng mô tả`, () => {
      const day = TRACKS[`${region}_day`];
      const night = TRACKS[`${region}_night`];
      const boss = TRACKS[`${region}_boss`];
      expect(day && night && boss).toBeTruthy();
      expect(Math.abs(day!.bpm - s.day)).toBeLessThanOrEqual(2);
      expect(Math.abs(night!.bpm - s.night)).toBeLessThanOrEqual(2);
      expect(Math.abs(boss!.bpm - s.boss)).toBeLessThanOrEqual(2);
      for (const i of s.dayInst) expect(has(day!.parts, i), `${region}_day ${i}`).toBe(true);
      for (const i of s.nightInst) expect(has(night!.parts, i), `${region}_night ${i}`).toBe(true);
      for (const i of s.bossInst) expect(has(boss!.parts, i), `${region}_boss ${i}`).toBe(true);
      for (const t of [day!, night!, boss!]) expect(t.id).toBe(Object.entries(TRACKS).find(([, v]) => v === t)![0]);
    });
  }

  it('mọi mẫu 16 bước, ký tự hợp lệ (trống: x/. · giai điệu: 1–7 + - .)', () => {
    for (const t of Object.values(TRACKS)) {
      const parts = [t.parts, ...(t.layers ?? []).map((l) => l.parts)];
      for (const p of parts)
        for (const [inst, pats] of Object.entries(p) as [Instrument, string[]][])
          for (const pat of pats) {
            expect(pat, `${t.id}.${inst}`).toHaveLength(16);
            expect(pat).toMatch(DRUMS.includes(inst) ? /^[x.]{16}$/ : /^[1-7+\-.]{16}$/);
          }
    }
  });

  it('AC-M4MINE-23-2: boss Mỏ GĐ2 thêm lớp (arp + dàn dây)', () => {
    expect(layerInst('crystal_mine_boss', 1)).toEqual([]);
    expect(layerInst('crystal_mine_boss', 2)).toEqual(expect.arrayContaining(['arp', 'strings']));
  });

  it('M4-REGIONS §3: boss Đầm GĐ2 pad mờ; GĐ3 guitar + dàn dây + hợp xướng', () => {
    expect(layerInst('mist_swamp_boss', 2)).toEqual(['pad']);
    expect(layerInst('mist_swamp_boss', 3)).toEqual(expect.arrayContaining(['pad', 'guitar', 'strings', 'choir']));
  });

  it('BUG-H-12 / AC-M4GEAR-24-1: boss Thành Cổ 132 BPM, GĐ2 + guitar, GĐ3 + dây + hợp xướng', () => {
    expect(TRACKS['gear_citadel_boss']!.bpm).toBe(132);
    expect(layerInst('gear_citadel_boss', 1)).toEqual([]);
    expect(layerInst('gear_citadel_boss', 2)).toEqual(['guitar']);
    expect(layerInst('gear_citadel_boss', 3)).toEqual(expect.arrayContaining(['guitar', 'strings', 'choir']));
  });

  it('AC-M4CASTLE-23-1: boss cuối 140 BPM; GĐ2 ngày kèn đồng / đêm pad + chuông; GĐ3 chủ đề game (giai điệu bài tiêu đề)', () => {
    expect(TRACKS['sun_moon_castle_boss']!.bpm).toBe(140);
    expect(layerInst('sun_moon_castle_boss', 2, false)).toEqual(['brass']);
    expect(layerInst('sun_moon_castle_boss', 2, true)).toEqual(expect.arrayContaining(['pad', 'bell']));
    expect(layerInst('sun_moon_castle_boss', 2, true)).not.toContain('brass');
    const g3 = activeLayers('sun_moon_castle_boss', { phase: 3, night: false });
    expect(g3.flatMap((l) => l.parts.lead ?? [])).toEqual(TRACKS['title']!.parts.lead);
  });
});

describe('US-M4X-12 chọn bài theo vùng / pha / boss', () => {
  it('mỗi vùng 2–5: ngày ↔ đêm đúng bài, crossfade 8000 ms', () => {
    expect(DAY_NIGHT_FADE_MS).toBe(8000);
    for (const region of Object.keys(SPEC)) {
      expect(pickMazeMusic(base({ regionId: region }))).toMatchObject({ track: `${region}_day`, fadeMs: 8000 });
      expect(pickMazeMusic(base({ regionId: region, night: true, current: `${region}_day` }))).toMatchObject({ track: `${region}_night`, fadeMs: 8000 });
    }
  });

  it('Rừng và vùng chưa có bài: giữ bài Rừng + boss chung (n=1 không đổi)', () => {
    expect(pickMazeMusic(base({ regionId: 'forest' })).track).toBe('forest_day');
    expect(pickMazeMusic(base({ regionId: 'forest', boss: { awake: true, distTiles: 3, phase: 1, night: false } })).track).toBe('boss');
    expect(pickMazeMusic(base({ regionId: 'unknown', night: true })).track).toBe('forest_night');
    expect(pickMazeMusic(base({ village: true })).track).toBe('village');
  });

  it('AC-M4X-12-2: boss thức + bé trong phòng → nhạc boss của vùng; thoát phòng → về nhạc vùng', () => {
    for (const region of Object.keys(SPEC)) {
      const awake = (d: number, current: string | null) => base({ regionId: region, current, boss: { awake: true, distTiles: d, phase: 2, night: false } });
      expect(pickMazeMusic(base({ regionId: region, boss: { awake: false, distTiles: 2, phase: 1, night: false } })).track).toBe(`${region}_day`);
      const enter = pickMazeMusic(awake(BOSS_ENTER_TILES, `${region}_day`));
      expect(enter).toMatchObject({ track: `${region}_boss`, fadeMs: BOSS_FADE_MS, mood: { phase: 2 } });
      // Trễ ở mép: đang nghe nhạc boss, đứng giữa ENTER và LEAVE vẫn giữ.
      expect(pickMazeMusic(awake(BOSS_ENTER_TILES + 2, `${region}_boss`)).track).toBe(`${region}_boss`);
      expect(pickMazeMusic(awake(BOSS_ENTER_TILES + 2, `${region}_day`)).track).toBe(`${region}_day`);
      const leave = pickMazeMusic(awake(BOSS_LEAVE_TILES + 1, `${region}_boss`));
      expect(leave).toMatchObject({ track: `${region}_day`, fadeMs: BOSS_EXIT_FADE_MS, mood: { phase: 1 } });
    }
  });

  it('boss thua (null) → nhạc vùng', () => {
    expect(pickMazeMusic(base({ regionId: 'gear_citadel', current: 'gear_citadel_boss' })).track).toBe('gear_citadel_day');
  });
});

describe('AC-M4SWAMP-24-2 bùn sủi 1,0 s trước khi phun', () => {
  const cycle = 4000;
  const strike = cycle - STRIKE_LEAD_MS;
  it('chu kỳ âm sủi đổi đúng 1,0 s trước mốc phun, mỗi chu kỳ một lần', () => {
    expect(MUD_BUBBLE_LEAD_MS).toBe(1000);
    const before = bubbleCycle(strike - 1001, 0, cycle);
    const at = bubbleCycle(strike - 1000, 0, cycle);
    expect(at).toBe(before + 1);
    expect(bubbleCycle(strike - 1, 0, cycle)).toBe(at);
    expect(bubbleCycle(strike + cycle - 1000, 0, cycle)).toBe(at + 1);
    // Lệch pha của từng mạch bùn.
    expect(bubbleCycle(strike - 1000 - 500, 500, cycle)).toBe(at);
  });
  it('chỉ nghe trong bán kính gần bé', () => {
    expect(canHearMud({ x: 0, y: 0 }, { x: 3 * TILE, y: 0 })).toBe(true);
    expect(canHearMud({ x: 0, y: 0 }, { x: 20 * TILE, y: 0 })).toBe(false);
  });
});
