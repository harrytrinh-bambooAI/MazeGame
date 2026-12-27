// Công thức vùng 2–5 (B9), bộ vùng (B10), dây chuyền thuộc bộ (A4/SLOT-01).
import type { CraftResult } from '@/domain/commands/craftCommands';
import { craftPreview, defaultVariant, recipesFor, recipeUnlocked } from '@/domain/craft/craft';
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
      for (const slot of content.sets.get(setId)!.slots.filter((x) => !['ring2', 'weapon', 'shield'].includes(x))) expect(outs, `${flag} ${slot}`).toContain(`set_${setId}_${slot}`);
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

  it('TC-M4X-20-2: có < 4 Huy hiệu vùng 2–5 → đổi lỗi NOT_ENOUGH, số dư huy hiệu/lõi/vàng không đổi', async () => {
    const per = content.loot.boss.badgesPerCore;
    expect(per).toBe(4);
    for (const regionId of ['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle']) {
      const mats = content.materialsByRegion.get(regionId)!;
      const badge = matKey(mats.badge.id);
      const core = matKey(mats.core.id);
      const h = await harness(new MemoryStorage(), 'guardian');
      await h.ok('dev.grant', { stacks: { [badge]: per - 1, [core]: 2 }, gold: 500 });
      const before = h.view();
      const r = await h.run('craft.exchangeBadges', { regionId });
      expect(r, regionId).toMatchObject({ ok: false, error: { code: 'NOT_ENOUGH' } });
      // Đổi nhiều lần cũng chặn nếu tổng không đủ.
      await h.ok('dev.grant', { stacks: { [badge]: 1 } });
      expect(await h.run('craft.exchangeBadges', { regionId, times: 2 })).toMatchObject({ ok: false, error: { code: 'NOT_ENOUGH' } });
      const after = h.view();
      expect(after.stacks.get(badge)?.qty).toBe(per);
      expect(after.stacks.get(core)?.qty).toBe(before.stacks.get(core)?.qty);
      expect(after.character.gold).toBe(before.character.gold);
    }
  });

  it('TC-M4X-22-1: món rèn vùng 2–5 có đủ 3 biến thể Tấn công / Chống chịu / Năng lượng, mỗi biến thể ra thuộc tính khác nhau', async () => {
    const v = content.itemization.craftVariants;
    expect(Object.keys(v).sort()).toEqual(['attack', 'defense', 'energy']);
    expect([v.attack.name, v.defense.name, v.energy.name]).toEqual(['Tấn công', 'Chống chịu', 'Năng lượng']);
    const ch = { classId: 'ranger' as const, level: 50, flags: { workshop_unlocked: true } as Record<string, true>, gold: 0 };
    for (const id of ['crystal_helmet', 'mist_armor', 'citadel_armor', 'sunmoon_armor']) {
      const recipe = content.recipes.get(id)!;
      const sets = (['attack', 'defense', 'energy'] as const).map((k) => craftPreview(content, ch, recipe, k).affixes.map((a) => a.stat).join(','));
      expect(new Set(sets).size, id).toBe(3);
    }
    // Rèn thật với từng biến thể: món nhận được đúng thuộc tính của biến thể đã chọn.
    const h = await harness(new MemoryStorage(), 'ranger');
    await h.ok('dev.grant', {
      flags: ['workshop_unlocked', 'recipe:crystal_armor'],
      stacks: { [matKey('crystal_shard')]: 100, [matKey('crystal_core')]: 10, [matKey('mine_badge')]: 10 },
      gold: 200_000,
      exp: 60_000,
    });
    const recipe = content.recipes.get('crystal_helmet')!;
    for (const variant of ['attack', 'defense', 'energy'] as const) {
      const out = await h.ok<CraftResult>('craft.make', { recipeId: 'crystal_helmet', variant });
      expect(out.item.affixes, variant).toEqual(craftPreview(content, h.view().character, recipe, variant).affixes);
      expect(out.item.affixes[0]!.stat).toBe(v[variant].affixes.find((s) => out.item.affixes.some((a) => a.stat === s)));
    }
  });

  it.each([
    ['guardian', 'defense'],
    ['ranger', 'attack'],
    ['mage', 'energy'],
  ] as const)('TC-M4X-22-2: không chọn biến thể → mặc định theo nghề (%s → %s)', async (classId, variant) => {
    expect(defaultVariant(content, classId)).toBe(variant);
    const h = await harness(new MemoryStorage(), classId);
    await h.ok('dev.grant', {
      flags: ['workshop_unlocked', 'recipe:crystal_armor'],
      stacks: { [matKey('crystal_shard')]: 100, [matKey('crystal_core')]: 10, [matKey('mine_badge')]: 10 },
      gold: 200_000,
      exp: 60_000,
    });
    const recipe = content.recipes.get('crystal_helmet')!;
    const out = await h.ok<CraftResult>('craft.make', { recipeId: 'crystal_helmet' });
    const others = (['attack', 'defense', 'energy'] as const).filter((x) => x !== variant);
    expect(out.item.affixes).toEqual(craftPreview(content, h.view().character, recipe, variant).affixes);
    for (const o of others) expect(out.item.affixes).not.toEqual(craftPreview(content, h.view().character, recipe, o).affixes);
  });
});
