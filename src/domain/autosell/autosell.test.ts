import { getContent, type RarityId } from '@/content';
import { Rng } from '@/core/rng';
import { craftItemSpec, getTemplate, makeItemRecord, rollItemSpec } from '../items/items';
import type { AutoSellPolicy, CharacterRecord, ItemRecord } from '../records';
import { autosellVerdict, previewAutosell, validatePolicy } from './autosell';

const content = getContent();
const ON: AutoSellPolicy = { enabled: true, rarities: ['common', 'uncommon'] };
let n = 0;

function item(templateId: string, level: number, rarity: RarityId, extra: Partial<ItemRecord> = {}, variant: 'attack' | 'defense' | 'energy' = 'attack'): ItemRecord {
  const spec = craftItemSpec(content, { template: getTemplate(content, templateId), level, rarity, forClass: 'guardian', variant });
  return { ...makeItemRecord(spec, { id: `i${++n}`, charId: 'c', source: 'DROP', now: n }), ...extra };
}

const strongSword = item('mine_sword', 15, 'uncommon');
const strongRing = item('mine_ring', 15, 'uncommon', {}, 'energy');
const base = (extra: Partial<CharacterRecord> = {}): CharacterRecord => ({
  id: 'c',
  name: 'A',
  classId: 'guardian',
  gender: 'male',
  level: 15,
  exp: 0,
  gold: 0,
  hp: 1,
  mana: 1,
  unlockedRegions: [],
  flags: {},
  equipment: { weapon: strongSword.id, ring: strongRing.id },
  petId: null,
  teleports: [],
  createdAt: 0,
  updatedAt: 0,
  contentVersion: 1,
  autosell: ON,
  ...extra,
});

const verdict = (it: ItemRecord, c = base(), policy = ON) => {
  const items = new Map([strongSword, strongRing, it].map((x) => [x.id, x]));
  return autosellVerdict(content, c, items, it, policy);
};

describe('tự bán — bảo vệ trước, quy tắc sau', () => {
  const weakSword = item('forest_sword', 3, 'common');

  it('bán kiếm trắng cấp thấp không hơn kiếm đang dùng (ví dụ Input 14.5)', () => {
    expect(verdict(weakSword)).toMatchObject({ sell: true });
  });
  it('mặc định tắt → không bán', () => {
    expect(verdict(weakSword, base(), { enabled: false, rarities: ['common'] })).toEqual({ sell: false, reason: 'policy_off' });
    expect(verdict(item('forest_sword', 3, 'uncommon'), base(), { enabled: true, rarities: ['common'] })).toEqual({
      sell: false,
      reason: 'rarity_not_allowed',
    });
  });

  it('SELL-01 · đồ vàng/bạch kim, đồ bộ luôn giữ (kể cả trắng)', () => {
    for (const r of ['legendary', 'mythic'] as const) expect(verdict(item('forest_sword', 3, r))).toEqual({ sell: false, reason: 'rare' });
    expect(verdict(item('set_dawn_guard_helmet', 6, 'common'))).toEqual({ sell: false, reason: 'set' });
  });

  it('SELL-02 · điểm thấp hơn nhưng tăng hồi mana hữu ích → giữ; thuộc tính vô dụng với nghề thì không tính', () => {
    // Nhẫn cấp thấp yếu hơn mọi mặt, chỉ có thêm "hồi mana" mà nhẫn đang đeo không có.
    const weakRing = item('forest_ring', 3, 'uncommon', { affixes: [{ stat: 'manaRegen', value: 0.3 }] });
    expect(verdict(weakRing, base({ classId: 'mage' }))).toEqual({ sell: false, reason: 'upgrade' });
    // Hộ vệ không dùng hồi mana → không coi là cải thiện.
    expect(verdict(weakRing, base({ classId: 'guardian' }))).toMatchObject({ sell: true });
  });

  it('SELL-03 · chưa đủ cấp, nghề khác, vừa mua, vừa craft → giữ; đánh dấu "không cần" mới bán', () => {
    expect(verdict(item('forest_sword', 3, 'common', { level: 30 }))).toEqual({ sell: false, reason: 'not_usable' });
    const bow = { ...makeItemRecord(rollItemSpec(content, new Rng('b'), { template: getTemplate(content, 'forest_bow'), level: 2, rarity: 'common', forClass: null }), { id: 'bow', charId: 'c', source: 'DROP', now: 1 }) };
    expect(verdict(bow)).toEqual({ sell: false, reason: 'not_usable' });
    expect(verdict(item('forest_sword', 3, 'common', { source: 'SHOP', paidPrice: 50 }))).toEqual({ sell: false, reason: 'active_source' });
    expect(verdict(item('forest_sword', 3, 'common', { source: 'CRAFT' }))).toEqual({ sell: false, reason: 'active_source' });
    expect(verdict(item('forest_sword', 3, 'common', { source: 'CRAFT', junk: true }))).toMatchObject({ sell: true });
  });

  it('đang mặc, khóa, ưa thích → giữ; ô chưa lấp → giữ', () => {
    expect(verdict(strongSword)).toEqual({ sell: false, reason: 'equipped' });
    expect(verdict(item('forest_sword', 3, 'common', { locked: true }))).toEqual({ sell: false, reason: 'locked' });
    expect(verdict(item('forest_sword', 3, 'common', { favorite: true }))).toEqual({ sell: false, reason: 'locked' });
    expect(verdict(item('forest_boots', 3, 'common'))).toEqual({ sell: false, reason: 'no_comparison' });
  });

  it('cho bật tự bán đồ tím, không cho vàng trở lên', () => {
    expect(validatePolicy(content, { enabled: true, rarities: ['rare'] })).toBeNull();
    expect(validatePolicy(content, { enabled: true, rarities: ['legendary'] })).toMatch(/Không được tự bán/);
    expect(validatePolicy(content, ON)).toBeNull();
  });

  it('xem trước chỉ liệt kê, không đổi gì', () => {
    const items = new Map([strongSword, strongRing, weakSword].map((x) => [x.id, x]));
    const before = structuredClone([...items.values()]);
    const p = previewAutosell(content, { character: base(), items });
    expect(p.items.map((i) => i.itemId)).toEqual([weakSword.id]);
    expect([...items.values()]).toEqual(before);
  });
});
