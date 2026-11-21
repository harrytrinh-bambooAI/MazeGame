// Công thức vùng 2–5 (B9), bộ vùng (B10), dây chuyền thuộc bộ (A4/SLOT-01).
import type { CraftResult } from '@/domain/commands/craftCommands';
import { recipesFor, recipeUnlocked } from '@/domain/craft/craft';
import { matKey } from '@/domain/inventory/keys';
import { equipmentBonuses } from '@/domain/items/equipment';
import { MemoryStorage } from '@/storage/memoryStorage';
import { content, harness } from './testkit';

describe('xưởng vùng 2–5', () => {
  it('mỗi cờ SQ-REN mở vũ khí + đủ 7 món bộ vùng; cờ trong story trỏ đúng công thức', () => {
    // Cờ đúng như grants.flags của SQ-REN-02..05 trong story.json.
    const groups: [string, string][] = [
      ['SQ-REN-02', 'mine_crystal'],
      ['SQ-REN-03', 'swamp_mist'],
      ['SQ-REN-04', 'citadel_gear'],
      ['SQ-REN-05', 'castle_sunmoon'],
    ];
    for (const [qid, setId] of groups) {
      const flag = qid;
      const granted = content.storyById.get(qid)!.grants.flags ?? [];
      const ch = { flags: Object.fromEntries([['workshop_unlocked', true], ...granted.map((f) => [f, true])]) as Record<string, true> };
      const open = [...content.recipes.values()].filter((r) => recipeUnlocked(ch, r));
      const outs = open.flatMap((r) => ('templateId' in r.output ? [r.output.templateId] : Object.values(r.output.byClass)));
      for (const slot of content.sets.get(setId)!.slots) expect(outs, `${flag} ${slot}`).toContain(`set_${setId}_${slot}`);
      expect(open.some((r) => r.id.endsWith('_weapon'))).toBe(true);
    }
    for (const q of content.story.quests)
      for (const f of q.grants.flags ?? []) if (f.startsWith('recipe:')) expect(content.recipes.has(f.slice(7)), f).toBe(true);
  });

  it('danh sách xưởng chỉ xem trước công thức trong 10 cấp tới', () => {
    const list = recipesFor(content, { classId: 'guardian', level: 12, flags: { workshop_unlocked: true }, gold: 0 });
    expect(list.every((r) => r.level <= 22)).toBe(true);
    expect(list.some((r) => r.id === 'crystal_helmet')).toBe(true);
  });

  it('rèn đủ bộ Pha Lê (7 món, cả dây chuyền) → mốc 2/4/6 kích hoạt', async () => {
    const h = await harness(new MemoryStorage(), 'ranger');
    await h.ok('dev.grant', {
      flags: ['workshop_unlocked', 'recipe:crystal_armor', 'recipe:crystal_boots'],
      stacks: { [matKey('crystal_shard')]: 100, [matKey('crystal_core')]: 10, [matKey('mine_badge')]: 10 },
      gold: 200_000,
      exp: 60_000,
    });
    const ids: string[] = [];
    for (const r of ['crystal_helmet', 'crystal_armor', 'crystal_belt', 'crystal_pants', 'crystal_gloves', 'crystal_boots', 'crystal_necklace']) {
      ids.push((await h.ok<CraftResult>('craft.make', { recipeId: r })).itemId);
    }
    for (const itemId of ids) await h.ok('item.equip', { itemId });
    const v = h.view();
    const b = equipmentBonuses(content, v.character, v.items);
    const st = b.sets.find((s) => s.setId === 'mine_crystal')!;
    expect(st.pieces).toBe(7);
    expect(st.active).toEqual([2, 4, 6]);
    expect(b.mods.filter((m) => m.source.startsWith('set:mine_crystal')).length).toBeGreaterThanOrEqual(4);
  });
});
