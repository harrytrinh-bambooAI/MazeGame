// K-260101-101 DN-10 (AC-100-3-2): bộ đồ Bệ cho xem trước phải đúng bộ lệnh đổi nghề sẽ mặc, và xem thì không ghi gì.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ClassId, SlotId } from '@/content';
import { HERO_GATE, planOutfit } from '@/domain/commands/heroCommands';
import { MemoryStorage } from '@/storage/memoryStorage';
import { content, harness, type Harness } from './testkit';

const ALL: ClassId[] = ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster'];
const LOCKED = [...HERO_GATE.locked];
beforeEach(() => {
  HERO_GATE.live = true;
  HERO_GATE.locked.clear();
});
afterEach(() => {
  HERO_GATE.live = false;
  for (const c of LOCKED) HERO_GATE.locked.add(c);
});

const plan = (h: Harness, classId: ClassId) => planOutfit(content, h.view().character, (id) => h.view().items.get(id), classId);
const worn = (h: Harness) => Object.fromEntries(Object.entries(h.view().character.equipment).map(([slot, id]) => [slot, h.view().items.get(id!)!.templateId]));
const planned = (h: Harness, p: ReturnType<typeof plan>) => ({
  ...Object.fromEntries(Object.entries(p.equipment).map(([slot, id]) => [slot, h.view().items.get(id!)!.templateId])),
  ...Object.fromEntries(p.starter.map((t) => [content.itemTemplates.get(t)!.slot as SlotId, t])),
});

describe('planOutfit', () => {
  it('6 nghề: xem trước không đổi dữ liệu và khớp đúng bộ sau khi đổi; đổi về thì đủ bộ đã nhớ', async () => {
    const h = await harness(new MemoryStorage(), 'guardian');
    await h.ok('character.starterKit');
    const g = await h.ok<{ itemIds: string[] }>('dev.grant', { items: ['forest_helmet', 'forest_ring'].map((templateId) => ({ templateId, level: 1, rarity: 'common' })) });
    for (const itemId of g.itemIds) await h.ok('item.equip', { itemId });
    const first = worn(h);
    for (const classId of [...ALL.slice(1), ALL[0]!]) {
      const before = structuredClone(h.view().character);
      const p = plan(h, classId);
      expect(h.view().character, classId).toEqual(before);
      const expected = planned(h, p);
      await h.ok('character.change', { levelId: 'village', classId, kid: 'sua' });
      expect(worn(h), classId).toEqual(expected);
    }
    expect(worn(h)).toEqual(first);
    expect(plan(h, 'guardian')).toEqual({ equipment: h.view().character.equipment, starter: [] });
  });
});
