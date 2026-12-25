import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import type { CharacterRecord, ItemRecord } from '../records';
import { equipmentBonuses, equipResult } from './equipment';
import { craftItemSpec, getTemplate, makeItemRecord } from './items';
import { setDrops, SET_WARN_MS } from './setWarning';

const content = getContent();
let seq = 0;
const make = (templateId: string): ItemRecord =>
  makeItemRecord(craftItemSpec(content, { template: getTemplate(content, templateId), level: 20, rarity: 'common', forClass: 'guardian', variant: 'defense' }), {
    id: `it${++seq}`,
    charId: 'c1',
    source: 'DROP',
    now: seq,
  });
const char = (equipment: CharacterRecord['equipment']) => ({ equipment });

// Hộ vệ mặc 6 món Vệ Binh Bình Minh, Khiên là món thứ 6.
const SLOTS = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'shield'] as const;
const pieces = SLOTS.map((s) => make(`set_dawn_guard_${s}`));
const hammer = make('forest_hammer');
const items = new Map([...pieces, hammer].map((i) => [i.id, i]));
const wear = (n: number): CharacterRecord['equipment'] => Object.fromEntries(pieces.slice(0, n).map((i) => [i.slot, i.id]));
const sets = (eq: CharacterRecord['equipment']) => equipmentBonuses(content, char(eq), items).sets;

describe('US-M4X-27 · cảnh báo rơi mốc bộ', () => {
  it('TC-M4X-27-1: dải cảnh báo khi 6→5, 4→3, 2→1 (tháo 1 món)', () => {
    for (const [from, lost] of [
      [6, 6],
      [4, 4],
      [2, 2],
    ] as const) {
      const d = setDrops(sets(wear(from)), sets(wear(from - 1)));
      expect(d).toEqual([{ setId: 'dawn_guard', name: 'Vệ Binh Bình Minh', from, to: from - 1, lost: [lost] }]);
    }
  });

  it('TC-M4X-27-1: tháo mà chưa qua mốc (5→4, 3→2, 1→0) hoặc mặc thêm → không cảnh báo', () => {
    expect(setDrops(sets(wear(5)), sets(wear(4)))).toEqual([]);
    expect(setDrops(sets(wear(3)), sets(wear(2)))).toEqual([]);
    expect(setDrops(sets(wear(1)), sets(wear(0)))).toEqual([]);
    expect(setDrops(sets(wear(5)), sets(wear(6)))).toEqual([]);
  });

  it('TC-M4X-27-1: đổi vũ khí 2 tay tự cất Khiên → 6→5 cũng cảnh báo', () => {
    const before = wear(6);
    const { equipment, unequipped } = equipResult(content, char(before), hammer);
    expect(unequipped).toContain(pieces[5]!.id);
    expect(setDrops(sets(before), sets(equipment))).toEqual([{ setId: 'dawn_guard', name: 'Vệ Binh Bình Minh', from: 6, to: 5, lost: [6] }]);
  });

  it('rơi nhiều mốc một lần (bộ về 0) liệt kê mốc giảm dần; dải hiện 1,5 s (PD-427)', () => {
    expect(setDrops(sets(wear(4)), sets(wear(0)))).toEqual([{ setId: 'dawn_guard', name: 'Vệ Binh Bình Minh', from: 4, to: 0, lost: [4, 2] }]);
    expect(SET_WARN_MS).toBe(1500);
  });
});
