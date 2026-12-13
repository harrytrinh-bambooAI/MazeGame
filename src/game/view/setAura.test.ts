import { describe, expect, it } from 'vitest';
import type { SetStatus } from '@/domain/items/equipment';
import { setDrops } from '@/domain/items/setWarning';
import { auraFrame, auraLayers, setAura, SET_GOLD, SET_LIME } from './setAura';

const st = (setId: string, pieces: number): SetStatus => ({
  setId,
  name: setId,
  pieces,
  active: [2, 4, 6].filter((m) => pieces >= m),
  multiplier: 1,
});

describe('TC-M4X-27-2 · VFX bộ chồng lớp (AC-M4X-27-2)', () => {
  it('2 món viền sáng, 4 thêm vòng chân, 6 thêm hào quang (chồng dần, không thay)', () => {
    expect(auraLayers(1)).toEqual([]);
    expect(auraLayers(2)).toEqual(['rim']);
    expect(auraLayers(4)).toEqual(['rim', 'ring']);
    expect(auraLayers(6)).toEqual(['rim', 'ring', 'halo']);
    expect(setAura([st('dawn_guard', 3)])!.layers).toEqual(['rim']);
    expect(setAura([st('dawn_guard', 5)])!.layers).toEqual(['rim', 'ring']);
    expect(setAura([st('dawn_guard', 6)])!.layers).toEqual(['rim', 'ring', 'halo']);
    expect(setAura([st('dawn_guard', 1)])).toBeNull();
    expect(setAura([])).toBeNull();
  });

  it('màu và hình hào quang 6 món theo bộ: Vệ Binh vàng/lục giác, Lữ Khách lime/lốc gió, Tinh Tú vàng/chòm sao', () => {
    expect(setAura([st('dawn_guard', 6)])).toMatchObject({ color: SET_GOLD, halo: 'hex_shield' });
    expect(setAura([st('wind_traveler', 6)])).toMatchObject({ color: SET_LIME, halo: 'whirlwind' });
    expect(setAura([st('starlight', 6)])).toMatchObject({ color: SET_GOLD, halo: 'constellation' });
  });

  it('nhiều bộ cùng lúc → lấy bộ mốc cao nhất', () => {
    expect(setAura([st('wind_traveler', 2), st('starlight', 4)])).toMatchObject({ setId: 'starlight', tier: 4 });
  });

  it('rơi mốc 6→5, 4→3, 2→1: lớp tắt đúng lúc dải đỏ hiện (cùng một so sánh trước/sau)', () => {
    for (const [from, to, layersAfter] of [
      [6, 5, ['rim', 'ring']],
      [4, 3, ['rim']],
      [2, 1, null],
    ] as const) {
      const before = [st('dawn_guard', from)];
      const after = [st('dawn_guard', to)];
      expect(setDrops(before, after)).toHaveLength(1);
      expect(setAura(before)!.layers.length).toBeGreaterThan(setAura(after)?.layers.length ?? 0);
      expect(setAura(after)?.layers ?? null).toEqual(layersAfter);
    }
  });

  it('khung vẽ: đúng lớp; giảm chuyển động → tĩnh (không nhịp, không xoay)', () => {
    const a = setAura([st('starlight', 6)]);
    const f = auraFrame(a, 1234, false);
    expect(Object.keys(f).sort()).toEqual(['halo', 'rim', 'ring']);
    expect(auraFrame(setAura([st('starlight', 4)]), 0, false).halo).toBeUndefined();
    expect(auraFrame(a, 100, true)).toEqual(auraFrame(a, 9999, true));
    expect(auraFrame(a, 100, true).halo!.rot).toBe(0);
    expect(auraFrame(a, 100, false)).not.toEqual(auraFrame(a, 900, false));
    expect(auraFrame(null, 0, false)).toEqual({});
  });
});
