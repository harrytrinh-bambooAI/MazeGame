import { getContent } from '@/content';
import { characterStats } from '../items/equipment';
import { kitCombat, kitLoadoutIds, kitSkillsFor, kitSkillsOf, kitSlotFlag, kitSlotFlagDiff, kitSlotsAfter, kitVault } from './classKit';
import { powerOfStats } from './power';
import { skillsFor } from './skills';

const content = getContent();
const CLASSES = ['guardian', 'ranger', 'mage'] as const;
const mk = (classId: (typeof CLASSES)[number], level: number, classKit?: boolean) => ({ classId, level, equipment: {}, flags: {}, ...(classKit === undefined ? {} : { classKit }) });
const none = new Map();

describe('classKit: bảng nghề + 35 chiêu mốc', () => {
  it('35 chiêu (Kem 15 / Bơ 10 / Sữa 10), 20 chiêu mới kitOnly, 15 giữ có `from` trỏ chiêu có thật; id không trùng skills.json', () => {
    const all = content.classKit.skills;
    expect(all).toHaveLength(35);
    expect(kitSkillsOf(content, 'mage')).toHaveLength(15);
    expect(kitSkillsOf(content, 'ranger')).toHaveLength(10);
    expect(kitSkillsOf(content, 'guardian')).toHaveLength(10);
    expect(all.filter((s) => s.kitOnly)).toHaveLength(20);
    for (const s of all.filter((x) => !x.kitOnly)) expect(content.skills.has(s.from!), s.id).toBe(true);
    for (const s of all) expect(content.skills.has(s.id), s.id).toBe(false);
    // mỗi dòng có đúng 1 chiêu ở mỗi mốc 10..50
    for (const c of content.classKit.classes)
      for (const l of c.lines) expect(all.filter((s) => s.classId === c.id && s.line === l.id).map((s) => s.level).sort((a, b) => a - b), `${c.id}/${l.id}`).toEqual([10, 20, 30, 40, 50]);
  });

  it('chỉ số mới ở cấp 50 đúng bảng mục 1 (HP / Mana / Công / Thủ)', () => {
    const at50 = (c: (typeof CLASSES)[number]) => {
      const s = characterStats(content, mk(c, 50, true), none);
      return [s.hp, s.mana, s.atk, s.def];
    };
    expect(at50('guardian')).toEqual([1130, 104, 139, 128]);
    expect(at50('mage')).toEqual([536, 492, 150, 37]);
    expect(at50('ranger')).toEqual([639, 232, 130, 54]);
    expect(characterStats(content, mk('ranger', 1, true), none).speed).toBe(220);
  });

  it('cờ tắt / vắng = chỉ số cũ y hệt (classes.json + nội tại gói)', () => {
    for (const c of CLASSES) for (const lv of [1, 20, 50]) expect(characterStats(content, mk(c, lv, false), none)).toEqual(characterStats(content, mk(c, lv), none));
    expect(characterStats(content, mk('guardian', 50), none).hp).not.toBe(1130);
  });

  it('chí mạng / hồi máu / giảm hồi chiêu theo cấp', () => {
    const r1 = kitCombat(content, 'ranger', 1)!;
    const r50 = kitCombat(content, 'ranger', 50)!;
    expect([r1.critRate, r1.critMul]).toEqual([0.15, 2]);
    expect(r50.critRate).toBeCloseTo(0.3, 10);
    expect(r50.critMul).toBeCloseTo(3, 10);
    expect(r50.pierce).toBe(true);
    expect(kitCombat(content, 'guardian', 30)).toMatchObject({ hpRegenPct: 0.01, basicMul: 1.15, critRate: 0.05, critMul: 1.5 });
    expect(kitCombat(content, 'mage', 30)).toMatchObject({ cdr: 0.15, manaRegen: 3 });
  });

  it('Chiến lực Q3: cờ bật Phòng thủ ×1 thay ×2', () => {
    const s = { hp: 100, mana: 50, atk: 10, def: 5, speed: 200 };
    expect(powerOfStats(s)).toBe(10 + 5 + 20 + 10 + 20);
    expect(powerOfStats(s, true)).toBe(10 + 5 + 20 + 5 + 20);
  });
});

describe('classKit: kho chiêu + 3 ô tự chọn', () => {
  it('cấp 3–9: chỉ chiêu nhập môn ở ô 1; cấp 2: không có gì', () => {
    expect(kitLoadoutIds(content, 'mage', 2)).toEqual([null, null, null]);
    expect(kitLoadoutIds(content, 'mage', 5)).toEqual(['fire_spark', null, null]);
    expect(Object.keys(kitSkillsFor(content, 'mage', 9))).toEqual(['K']);
  });

  it('cấp 10: Kem 3 chiêu, Bơ / Sữa 2 chiêu + ô trống; gán phím K/L/SPACE theo ô', () => {
    const mage = kitSkillsFor(content, 'mage', 10);
    expect(Object.keys(mage)).toEqual(['K', 'L', 'SPACE']);
    expect(mage.K!.key).toBe('K');
    expect(mage.SPACE!.key).toBe('SPACE');
    expect(Object.keys(kitSkillsFor(content, 'ranger', 10))).toEqual(['K', 'L']);
    expect(Object.keys(kitSkillsFor(content, 'guardian', 10))).toEqual(['K', 'L']);
  });

  it('kho theo dòng: Kem 3 dòng, đủ 5 mốc, đã mở theo cấp', () => {
    const v = kitVault(content, 'mage', 30, {});
    expect(v.map((l) => l.id)).toEqual(['lua', 'bang', 'set']);
    expect(v[0]!.skills.map((s) => s.level)).toEqual([10, 20, 30, 40, 50]);
    expect(v[0]!.skills.map((s) => s.unlocked)).toEqual([true, true, true, false, false]);
  });

  it('đặt chiêu vào ô: cho phép 3 chiêu cùng dòng; chiêu đang ở ô khác thì đổi chỗ; chưa mở thì từ chối', () => {
    const lv = 30;
    const cur = kitLoadoutIds(content, 'mage', lv, {});
    expect(cur).toHaveLength(3);
    // ba chiêu cùng dòng Lửa
    let flags: Record<string, true> = {};
    for (const [i, id] of ['kit_mage_lua_10', 'kit_mage_lua_20', 'kit_mage_lua_30'].entries()) {
      const next = kitSlotsAfter(content, 'mage', lv, flags, (i + 1) as 1 | 2 | 3, id)!;
      expect(next).not.toBeNull();
      const d = kitSlotFlagDiff(flags, next);
      flags = { ...Object.fromEntries(Object.keys(flags).filter((f) => !d.remove.includes(f)).map((f) => [f, true])), ...Object.fromEntries(d.add.map((f) => [f, true])) } as Record<string, true>;
    }
    expect(kitLoadoutIds(content, 'mage', lv, flags)).toEqual(['kit_mage_lua_10', 'kit_mage_lua_20', 'kit_mage_lua_30']);
    // đổi chỗ: đặt lua_10 vào ô 3 → ô 1 nhận chiêu cũ của ô 3
    expect(kitSlotsAfter(content, 'mage', lv, flags, 3, 'kit_mage_lua_10')).toEqual(['kit_mage_lua_30', 'kit_mage_lua_20', 'kit_mage_lua_10']);
    expect(kitSlotsAfter(content, 'mage', lv, flags, 1, 'kit_mage_lua_40')).toBeNull(); // chưa mở (cấp 40)
    expect(kitSlotsAfter(content, 'mage', lv, flags, 1, 'fire_spark')).toBeNull(); // nhập môn không còn trong kho từ cấp 10
    expect(kitSlotFlag(2, 'x')).toBe('kitslot:2:x');
  });

  it('cờ cũ trỏ chiêu chưa mở / lặp bị bỏ, ô tự điền gợi ý mặc định (chiêu mới nhất mỗi dòng)', () => {
    const ids = kitLoadoutIds(content, 'mage', 50, { 'kitslot:1:kit_mage_set_50': true, 'kitslot:2:kit_mage_set_50': true, 'kitslot:3:nope': true });
    expect(ids[0]).toBe('kit_mage_set_50');
    expect(new Set(ids).size).toBe(3);
    expect(kitLoadoutIds(content, 'mage', 50)).toEqual(['kit_mage_lua_50', 'kit_mage_bang_50', 'kit_mage_set_50']);
  });

  it('bậc sách áp lên chiêu mốc theo id chiêu mốc (±10%/bậc)', () => {
    const base = kitSkillsFor(content, 'guardian', 10, {}).K!;
    const t2 = kitSkillsFor(content, 'guardian', 10, { 'skilltier:kit_guardian_kim_10:2': true }).K!;
    expect(base.id).toBe('kit_guardian_kim_10');
    expect(t2.cooldownMs).toBeLessThan(base.cooldownMs);
    expect(Number(t2.params['durationMs'])).toBeGreaterThan(Number(base.params['durationMs']));
  });

  it('đường cũ skillsFor không đổi (không biết chiêu mốc)', () => {
    expect(skillsFor(content, 'mage', 10, {}).K!.id).toBe('fire_spark');
  });
});
