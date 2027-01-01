// GT-7 (K-251231-974): nút vũ khí Gọi Thú đi qua tin `SeatSummary` tới chủ phòng; thiếu khoá trong `KitWire` thì zod cắt mất.
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { newCharacter } from '@/domain/character/character';
import { kitCombat } from '@/domain/character/classKit';
import { talentEffectsOf, talentFlag, talentTreeOf } from '@/domain/character/talents';
import { parseAsciiLevel } from '@/sim/level';
import { World } from '@/sim/world';
import { SeatSummary } from '@/net/protocol';
import { buildSummary, seatFromSummary } from './summary';

const content = getContent();
const build = (classId: ClassId, templateId: string, nodes: string[]) => {
  const base = newCharacter(content, { name: 'x', classId, gender: 'male' }, 'c1', 0);
  const flags = Object.fromEntries(nodes.map((n) => [talentFlag(classId, n), true as const]));
  const char = { ...base, level: 40, flags, equipment: { weapon: 'w' } };
  return { char, sum: buildSummary(content, char, new Map([['w', { id: 'w', templateId, affixes: [], enhance: 0 } as never]])) };
};
const LEVEL = parseAsciiLevel('t', 'forest', 1, ['#######', '#P....#', '#.....#', '#######']);

describe('GT-7 · nút đòn thường qua mạng', () => {
  it.each([
    ['guide_beaststaff', 'beaststaff', ['vk2.1', 'vk2.2'], { shotRadius: 32 }],
    ['forest_whistle', 'whistle', ['vk1.1', 'vk1.2'], { shotRange: 0.1, projSpeed: 0.06 }],
    ['guide_vinewhip', 'vinewhip', ['vk3.1', 'vk3.f0'], { shotRange: 0.167, rootAdd: 100 }],
    ['guide_vinewhip', 'vinewhip', ['vk3.1', 'vk3.f1'], { shotRange: 0.167, bloomPct: 0.01 }],
  ] as const)('%s %s %j: chủ phòng dựng ghế ra đúng số máy khách', (templateId, weapon, nodes, want) => {
    const { char, sum } = build('beastmaster', templateId, [...nodes]);
    const local = kitCombat(content, 'beastmaster', 40, talentEffectsOf(content, 'beastmaster', char.flags, weapon))!;
    const wire = SeatSummary.parse(JSON.parse(JSON.stringify(sum)));
    expect(wire.kit).toEqual(local);
    expect(wire.kit).toMatchObject(want);
    const seat = seatFromSummary(wire);
    const w = new World(LEVEL, content, { seed: 's', heroStats: seat.stats, classKit: true });
    w.hero.applyKit(seat.kit!);
    for (const [k, v] of Object.entries(want)) expect((w.hero as unknown as Record<string, number>)[k], k).toBe(v);
  });

  it('nghề khác mua hết cây: tin không có khoá mới', () => {
    for (const c of ['guardian', 'ranger', 'mage', 'assassin', 'alchemist'] as const) {
      const ids = talentTreeOf(content, c)!.branches.flatMap((b) => b.nodes.map((n) => n.id));
      for (const t of content.itemTemplates.values())
        if (t.slot === 'weapon' && t.id.startsWith('forest_')) for (const k of ['shotRadius', 'rootAdd', 'bloomPct']) expect(build(c, t.id, ids).sum.kit).not.toHaveProperty(k);
    }
  });
});
