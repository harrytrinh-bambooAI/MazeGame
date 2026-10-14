import { getContent, type RarityId } from '@/content';
import { Rng } from '@/core/rng';
import type { CharacterRecord, ItemRecord } from '../records';
import { canEquip, characterStats, equipmentBonuses, equipResult } from './equipment';
import {
  affixPool,
  buyPrice,
  craftItemSpec,
  getTemplate,
  makeItemRecord,
  rollItemSpec,
  sellPrice,
  type ItemSpec,
} from './items';

const content = getContent();
const RARITIES: RarityId[] = ['common', 'uncommon', 'rare', 'legendary', 'mythic'];

const roll = (templateId: string, level: number, rarity: RarityId, seed = 's', forClass: 'guardian' | 'ranger' | 'mage' | null = 'guardian') =>
  rollItemSpec(content, new Rng(seed), { template: getTemplate(content, templateId), level, rarity, forClass });

let seq = 0;
const rec = (spec: ItemSpec, extra: Partial<ItemRecord> = {}): ItemRecord => ({
  ...makeItemRecord(spec, { id: `it${++seq}`, charId: 'c1', source: 'DROP', now: seq }),
  ...extra,
});

const char = (extra: Partial<CharacterRecord> = {}): CharacterRecord => ({
  id: 'c1',
  name: 'A',
  classId: 'guardian',
  gender: 'male',
  level: 50,
  exp: 0,
  gold: 0,
  hp: 1,
  mana: 1,
  unlockedRegions: ['village', 'forest'],
  flags: {},
  equipment: {},
  petId: null,
  teleports: [],
  createdAt: 0,
  updatedAt: 0,
  contentVersion: 1,
  autosell: { enabled: false, rarities: ['common'] },
  ...extra,
});

describe('sinh trang bị', () => {
  it('xác định theo seed', () => {
    expect(roll('forest_sword', 5, 'rare', 'x')).toEqual(roll('forest_sword', 5, 'rare', 'x'));
  });

  it('số thuộc tính phụ đúng theo độ hiếm 0/1/2/3/4, không trùng', () => {
    RARITIES.forEach((r, i) => {
      const s = roll('mine_armor', 15, r, `a${i}`);
      expect(s.affixes).toHaveLength(i);
      expect(new Set(s.affixes.map((a) => a.stat)).size).toBe(i);
    });
  });

  it('không sinh thuộc tính vô dụng cho nghề (Hộ vệ không có hồi mana)', () => {
    for (let i = 0; i < 300; i++) {
      const s = roll('castle_helmet', 45, 'mythic', `g${i}`, 'guardian');
      expect(s.affixes.map((a) => a.stat)).not.toContain('manaRegen');
    }
    // Vũ khí riêng nghề: pool chỉ gồm thuộc tính hữu ích cho nghề dùng được.
    expect(affixPool(content, getTemplate(content, 'forest_sword'), null)).not.toContain('manaRegen');
  });

  it('cùng ô/loại/cấp: độ hiếm cao có chỉ số cơ bản cao hơn; cấp cao hơn có chỉ số cao hơn', () => {
    const base = (r: RarityId) => craftItemSpec(content, { template: getTemplate(content, 'mine_sword'), level: 15, rarity: r, forClass: 'guardian', variant: 'attack' }).stats[0]!.value;
    const vals = RARITIES.map(base);
    for (let i = 1; i < vals.length; i++) expect(vals[i]!).toBeGreaterThan(vals[i - 1]!);
    expect(vals[4]! / vals[0]!).toBeCloseTo(1.9, 1);
    // Bạch kim vùng đầu không bằng đồ trắng cấp 50 (Input 13.2: ngân sách theo cấp).
    const mythicLow = craftItemSpec(content, { template: getTemplate(content, 'forest_sword'), level: 3, rarity: 'mythic', forClass: 'guardian', variant: 'attack' });
    const commonHigh = craftItemSpec(content, { template: getTemplate(content, 'castle_sword'), level: 50, rarity: 'common', forClass: 'guardian', variant: 'attack' });
    expect(mythicLow.stats[0]!.value).toBeLessThan(commonHigh.stats[0]!.value);
  });

  it('cấp bị kẹp vào dải của mẫu', () => {
    expect(roll('forest_sword', 99, 'common').level).toBe(10);
  });
});

describe('giá', () => {
  const spec = { slot: 'helmet' as const, level: 12, setId: null };
  it('tỉ lệ giá theo độ hiếm ×1 / ×2,5 / ×6 / ×15 / ×35 (Input 15.5)', () => {
    const p = RARITIES.map((rarity) => buyPrice(content, { ...spec, rarity }));
    expect(p[0]).toBe(194); // 40 + 14 × 11 [cân bằng]
    expect(p.map((x) => x / p[0]!)).toEqual([1, 2.5, 6, 15, 35].map((m) => Math.round(194 * m) / 194));
  });
  it('đồ bộ ×1,15', () => {
    expect(buyPrice(content, { ...spec, rarity: 'common', setId: 'dawn_guard' })).toBe(Math.round(194 * 1.15));
  });
  it('giá bán = floor(20% tham chiếu), món shop không quá 20% giá thực trả', () => {
    const s = roll('mine_helmet', 12, 'rare');
    const ref = buyPrice(content, s);
    expect(sellPrice(content, rec(s))).toBe(Math.floor(ref * 0.2));
    expect(sellPrice(content, rec(s, { paidPrice: 100 }))).toBe(20);
  });
});

describe('mặc đồ — quy tắc tay (DECISIONS)', () => {
  const sword = rec(roll('forest_sword', 5, 'common'));
  const hammer = rec(roll('forest_hammer', 5, 'common'));
  const shield = rec(roll('forest_shield', 5, 'common'));
  const bow = rec(roll('forest_bow', 5, 'common', 'b', 'ranger'));
  const items = new Map([sword, hammer, shield, bow].map((i) => [i.id, i]));

  it('kiếm 1 tay đi được với khiên', () => {
    const c = char({ equipment: { weapon: sword.id } });
    expect(canEquip(content, c, items, shield)).toBeNull();
  });
  it('cầm búa 2 tay → khiên tự cất về balo', () => {
    const c = char({ equipment: { weapon: sword.id, shield: shield.id } });
    expect(canEquip(content, c, items, hammer)).toBeNull();
    const r = equipResult(content, c, hammer);
    expect(r.equipment).toEqual({ weapon: hammer.id });
    expect(r.unequipped.sort()).toEqual([sword.id, shield.id].sort());
  });
  it('ô khiên bị khóa khi cầm vũ khí 2 tay', () => {
    expect(canEquip(content, char({ equipment: { weapon: hammer.id } }), items, shield)).toBe('SHIELD_LOCKED');
  });
  it('kiểm cấp và nghề', () => {
    expect(canEquip(content, char({ level: 2 }), items, sword)).toBe('LEVEL_TOO_LOW');
    expect(canEquip(content, char(), items, bow)).toBe('WRONG_CLASS');
    expect(canEquip(content, char({ classId: 'ranger' }), items, bow)).toBeNull();
  });
});

describe('chỉ số từ trang bị & bộ', () => {
  it('trang bị cộng vào finalStats, mỗi món một lần', () => {
    const helm = rec(craftItemSpec(content, { template: getTemplate(content, 'forest_helmet'), level: 10, rarity: 'common', forClass: 'guardian', variant: 'defense' }));
    const items = new Map([[helm.id, helm]]);
    const naked = characterStats(content, char({ level: 10 }), items);
    const worn = characterStats(content, char({ level: 10, equipment: { helmet: helm.id } }), items);
    const hp = helm.stats.find((s) => s.stat === 'hp')!.value;
    expect(worn.hp - naked.hp).toBe(hp);
  });

  it('mốc bộ 2/4/6 cộng dồn; hệ số theo độ hiếm TRUNG BÌNH ×1,0–1,4', () => {
    const slots = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots'] as const;
    const make = (rarity: RarityId) =>
      slots.map((s) => rec(craftItemSpec(content, { template: getTemplate(content, `set_dawn_guard_${s}`), level: 20, rarity, forClass: 'guardian', variant: 'defense' })));
    const commons = make('common');
    const items = new Map(commons.map((i) => [i.id, i]));
    const wear = (list: ItemRecord[], n: number) => char({ equipment: Object.fromEntries(list.slice(0, n).map((i) => [i.slot, i.id])) });
    expect(equipmentBonuses(content, wear(commons, 1), items).sets[0]!.active).toEqual([]);
    expect(equipmentBonuses(content, wear(commons, 3), items).sets[0]!.active).toEqual([2]);
    const full = equipmentBonuses(content, wear(commons, 6), items);
    expect(full.sets[0]).toMatchObject({ pieces: 6, active: [2, 4, 6], multiplier: 1 });
    expect(full.specials.map((s) => s.id)).toEqual(['periodic_shield']);
    const hpPct = full.mods.filter((m) => m.source.startsWith('set:') && m.stat === 'hp');
    expect(hpPct).toHaveLength(1);
    expect(hpPct[0]!.value).toBeCloseTo(0.08);

    // 3 thần thoại + 3 thường → trung bình tier 2 → ×1,2 (không lấy món hiếm nhất).
    const mixed = [...make('mythic').slice(0, 3), ...commons.slice(3)];
    const mixedItems = new Map(mixed.map((i) => [i.id, i]));
    expect(equipmentBonuses(content, wear(mixed, 6), mixedItems).sets[0]!.multiplier).toBeCloseTo(1.2);
  });
});
