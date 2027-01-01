// K-251231-963 (GT-6, TECH-099): bộ Bạn Thú Giáp, đồ rơi, quà, rèn; mẫu `cls4Only` không lọt sang 5 nghề cũ.
import { describe, expect, it } from 'vitest';
import { ClassId, type Content, type RarityId } from '@/content';
import { Rng } from '@/core/rng';
import { canEquip } from '@/domain/items/equipment';
import { craftItemSpec, makeItemRecord, usableByClass, type ItemSpec } from '@/domain/items/items';
import { rollEquipment, rollLoot, rollRegionSetPiece } from '@/domain/loot/loot';
import { generateOffers } from '@/domain/shop/shop';
import { craftPreview } from '@/domain/craft/craft';
import { chestPick, milestoneSpecs } from '@/domain/story/milestone';
import { MemoryStorage } from '@/storage/memoryStorage';
import { content, harness } from './testkit';

const N = 10_000;
const OLD = ClassId.options.filter((c) => c !== 'beastmaster');
const SET = content.sets.get('beast_friend')!;
const tpl = (s: ItemSpec) => content.itemTemplates.get(s.templateId)!;
const chests = [...content.storyById.values()].flatMap((q) => (q.grants.chest?.options ? [q.grants.chest] : []));
const milestoneQuests = [...content.storyById.values()].filter((q) => q.grants.milestone);

/** Mọi nguồn sinh trang bị, mỗi nguồn ≥ N món với hạt giống cố định (quà mốc, rèn là tất định: quét hết). */
function sources(c: Content, classId: ClassId): Record<string, () => ItemSpec[]> {
  // Mỗi lượt một hạt giống riêng: `rng.fork` chỉ phụ thuộc hạt giống, dùng chung một Rng sẽ lặp đúng một lượt rơi.
  const seed = (name: string, i: number) => new Rng(`gt6-${classId}-${name}-${i}`);
  const lv = (i: number) => 1 + (i % c.progression.maxLevel);
  const many = (name: string, f: (i: number, rng: Rng) => ItemSpec[]) => () => {
    const out: ItemSpec[] = [];
    for (let i = 0; out.length < N && i < N * 20; i++) out.push(...f(i, seed(name, i)));
    return out;
  };
  const held = c.classes.get(classId)!.weapons;
  const loot = Object.fromEntries(
    Object.keys(c.loot.sources).map((kind) => [
      kind,
      many(kind, (i, rng) => rollLoot(c, rng, { kind: kind as 'enemy', level: lv(i), classId, live: { difficulty: ['easy', 'medium', 'hard'][i % 3]!, first: i % 2 === 0, pityCount: i % 5 === 0 ? 999 : 0, weaponType: held[i % held.length]! } }).equipment),
    ]),
  );
  const regions = [...c.sets.values()].flatMap((s) => (s.regionId ? [s.regionId] : []));
  return {
    ...loot,
    regionSet: many('regionSet', (i, rng) => {
      const p = rollRegionSetPiece(c, rng, { regionId: regions[i % regions.length]!, level: lv(i), rarity: 'rare', classId });
      return p ? [p] : [];
    }),
    guaranteedChest: many('forced', (i, rng) => [rollEquipment(c, rng, { level: lv(i), rarity: 'rare', classId, forceClass: true })]),
    shop: many('shop', (i, rng) => generateOffers(c, rng, { level: lv(i), unlockedRegions: [...c.regions.map((r) => r.id)], classId }, `v${i}`, () => `o${i}`)),
    choiceChest: many('choice', (i, rng) => {
      const chest = chests[i % chests.length]!;
      const pick = chest.options![Math.floor(i / chests.length) % chest.options!.length]!;
      const r = chestPick(c, rng, { character: { classId, equipment: {} } }, pick, chest.level, chest.rarity as RarityId);
      return r.spec ? [r.spec] : [];
    }),
    milestone: () => milestoneQuests.flatMap((q) => [null, ...held].flatMap((w) => milestoneSpecs(c, q.grants.milestone!, classId, w))),
    craft: () => [...c.recipes.values()].map((r) => craftPreview(c, { classId, level: 50, flags: {}, gold: 0 }, r)),
  };
}

describe('AC-099-7-13/14: nguồn cho đồ × nghề', () => {
  it.each(OLD)('%s: 0 mẫu cls4Only, 0 món bộ Bạn Thú Giáp từ mọi nguồn', (classId) => {
    for (const [name, roll] of Object.entries(sources(content, classId))) {
      const got = roll();
      expect(got.length, name).toBeGreaterThan(0);
      expect([name, [...new Set(got.filter((s) => tpl(s).cls4Only || s.setId === SET.id).map((s) => s.templateId))]]).toEqual([name, []]);
    }
  });

  it('Gọi Thú: 0 mẫu cls2Only / cls3Only; vũ khí không dùng được chỉ ở phần "đồ bất kỳ" sẵn có', () => {
    for (const [name, roll] of Object.entries(sources(content, 'beastmaster'))) {
      const got = roll();
      expect([name, got.filter((s) => tpl(s).cls2Only || tpl(s).cls3Only).map((s) => s.templateId)]).toEqual([name, []]);
      const foreign = got.filter((s) => s.slot === 'weapon' && !usableByClass(content, tpl(s), 'beastmaster')).length / got.length;
      // Nguồn "hợp nghề": không món vũ khí lạ nào. Nguồn ngẫu nhiên: không quá phần không ưu tiên nghề của bảng rơi.
      if (['regionSet', 'guaranteedChest', 'choiceChest', 'milestone', 'craft'].includes(name)) expect([name, foreign]).toEqual([name, 0]);
      else expect(foreign, name).toBeLessThan(1 - content.loot.classBias);
    }
  });
});

describe('thêm món Gọi Thú không làm lệch lượt rút của 5 nghề cũ', () => {
  const list = content.itemTemplateList.filter((t) => !t.cls4Only);
  const before: Content = { ...content, itemTemplateList: list, itemTemplates: new Map(list.map((t) => [t.id, t])), sets: new Map([...content.sets].filter(([id]) => id !== SET.id)) };

  it.each(OLD)('%s: cùng hạt giống → giống từng món so với bảng không có món Gọi Thú', (classId) => {
    const now = sources(content, classId);
    for (const [name, roll] of Object.entries(sources(before, classId))) {
      if (name === 'craft') continue; // `byClass` buộc phải có khoá Gọi Thú; tất định theo nghề, không rút.
      expect(JSON.stringify(now[name]!()) === JSON.stringify(roll()), name).toBe(true);
    }
  });
});

describe('bộ Bạn Thú Giáp', () => {
  it('AC-099-7-2: đủ mốc 2/4/6/8/10/12 và phần cộng mốc 2, không hiệu ứng số mới', () => {
    const rows = content.setTiers.bySet[SET.id]!;
    expect(Object.keys(rows)).toEqual(['2', '4', '6', '8', '10', '12']);
    const known = new Set(Object.entries(content.setTiers.bySet).filter(([id]) => id !== SET.id).flatMap(([, r]) => Object.values(r).flatMap(Object.keys)));
    for (const stat of Object.values(rows).flatMap(Object.keys)) expect(known.has(stat), stat).toBe(true);
    expect(content.setTiers.pieces2.stat[SET.id]).toBeTruthy();
  });

  it('AC-099-7-4: Gọi Thú rơi được mọi ô và đủ 3 vũ khí của bộ từ boss / tinh anh; ô nào cũng có công thức hoặc nguồn rơi', () => {
    const s = sources(content, 'beastmaster');
    for (const kind of ['boss', 'elite']) {
      const got = new Set(s[kind]!().map((x) => x.templateId));
      const want = content.itemTemplateList.filter((t) => t.setId === SET.id).map((t) => t.id);
      expect([kind, want.filter((id) => !got.has(id))]).toEqual([kind, []]);
    }
  });

  it('AC-099-7-5: rương "chọn 1" và quà mốc có món bộ đều ra Bạn Thú Giáp', () => {
    const rng = new Rng('gt6-set');
    for (const chest of chests) for (const pick of chest.options!.filter((o) => o.startsWith('set:'))) {
      const r = chestPick(content, rng, { character: { classId: 'beastmaster', equipment: {} } }, pick, chest.level, chest.rarity as RarityId);
      expect(r.spec?.templateId).toBe(`set_${SET.id}_${pick.slice(4)}`);
    }
    for (const q of milestoneQuests) {
      const set = milestoneSpecs(content, q.grants.milestone!, 'beastmaster', null).filter((x) => x.setId);
      expect([set.length, set.every((x) => x.setId === SET.id)]).toEqual([q.grants.milestone!.set.length, true]);
    }
  });

  it('AC-099-7-10: quà mốc của Gọi Thú mang biến thể energy (như Dược Sĩ), không rơi về attack', () => {
    const m = milestoneQuests.at(-1)!.grants.milestone!;
    for (const w of content.classes.get('beastmaster')!.weapons) {
      const got = milestoneSpecs(content, m, 'beastmaster', w).find((x) => x.slot === 'weapon')!;
      const as = (variant: 'energy' | 'attack') => craftItemSpec(content, { template: tpl(got), level: m.level, rarity: got.rarity, forClass: 'beastmaster', variant }).affixes;
      expect(got.affixes, w).toEqual(as('energy'));
      expect(got.affixes, w).not.toEqual(as('attack'));
    }
    expect(content.itemization.defaultVariant.beastmaster).toBe(content.itemization.defaultVariant.alchemist);
  });
});

describe('quà và rèn qua lệnh thật', () => {
  it('AC-099-7-9: không cầm vũ khí → mỗi mốc cho guide_whistle, mặc được ngay, nhận đúng 1 lần', async () => {
    for (const q of milestoneQuests) {
      const h = await harness(new MemoryStorage(), 'beastmaster');
      await h.ok('dev.grant', { exp: 50_000_000, flags: q.prereq.map((p) => `story:${p}`) });
      const claim = () => h.ok('reward.claim', { source: { kind: 'story', key: `story:${q.id}`, storyId: q.id } });
      await claim();
      const items = [...h.view().items.values()];
      expect(items.filter((i) => i.slot === 'weapon').map((i) => i.templateId), q.id).toEqual(['guide_whistle']);
      for (const i of items) expect([q.id, i.templateId, canEquip(content, h.view().character, h.view().items, i)]).toEqual([q.id, i.templateId, null]);
      await claim();
      expect(h.view().items.size, q.id).toBe(items.length);
    }
  });

  it('AC-099-7-9: cầm Còi / Trượng / Roi → quà đúng loại, mặc được', () => {
    for (const w of content.classes.get('beastmaster')!.weapons)
      for (const q of milestoneQuests) {
        const m = q.grants.milestone!;
        const spec = milestoneSpecs(content, m, 'beastmaster', w).find((x) => x.slot === 'weapon')!;
        expect(spec.templateId).toBe(`guide_${w}`);
        const item = makeItemRecord(spec, { id: 'i', charId: 'c', source: 'QUEST', now: 1 });
        expect(canEquip(content, { id: 'c', classId: 'beastmaster', level: m.level, equipment: {} }, new Map([[item.id, item]]), item)).toBeNull();
      }
  });

  it('AC-099-7-11: rèn đủ 14 công thức theo nghề', async () => {
    const recipes = [...content.recipes.values()].filter((r) => 'byClass' in r.output);
    expect(recipes).toHaveLength(14);
    const h = await harness(new MemoryStorage(), 'beastmaster');
    const stacks: Record<string, number> = {};
    for (const r of recipes) for (const [id, n] of Object.entries(r.materials)) stacks[`mat:${id}`] = (stacks[`mat:${id}`] ?? 0) + n;
    await h.ok('dev.grant', { exp: 50_000_000, gold: 10_000_000, stacks, flags: ['workshop_unlocked', 'craft_tutorial:available', ...recipes.map((r) => `recipe:${r.id}`)] });
    for (const r of recipes) {
      const made = await h.ok<{ item: ItemSpec }>('craft.make', { recipeId: r.id });
      const t = tpl(made.item);
      expect([r.id, t.cls4Only, t.slot === 'weapon' ? t.weaponType : t.setId]).toEqual([r.id, true, t.slot === 'weapon' ? 'whistle' : SET.id]);
    }
    for (const [key, qty] of h.view().stacks) if (key.startsWith('mat:')) expect([key, qty.qty]).toEqual([key, 0]);
  });
});

// K-260101-11 (K993 BT-10 hệ số nấc).
describe('BT-10 · nấc màu chung (AC-099-7-2)', () => {
  it('Xanh / Tím / Hoàng kim / Huyền thoại = 1,1 / 1,2 / 1,3 / 1,4; không màu riêng theo hệ Sinh Vật', () => {
    const st = content.setTiers;
    expect(Object.values(st.tiers).map((t) => [t.name, t.mult])).toEqual([['Xanh', 1.1], ['Tím', 1.2], ['Hoàng kim', 1.3], ['Huyền thoại', 1.4]]);
    expect(Object.keys(st.colorByElement ?? {})).not.toContain('sinhvat');
  });
});
