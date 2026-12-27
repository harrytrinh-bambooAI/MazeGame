import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { weaponOf } from '@/party/summary';
import { RANGED_WEAPONS } from '@/sim/hero';
import { kitLoadout, kitLoadoutIds, kitResolve, kitSkillsFor, kitSlotFlag, kitSlotFlagDiff, kitSlotsAfter, kitVault, kitWeaponOf } from './classKit';

// Charlie K-251227-152 · IN-59 pha 1: bộ chiêu Hộ vệ theo vũ khí (Kiếm = bộ gốc, Búa = 10 chiêu riêng), đổi vũ khí không mất lựa chọn.
const content = getContent();
const ws = content.classKit.weaponSkills;
const base = (id: string) => content.classKit.skills.find((s) => s.id === id)!;

describe('chiêu theo vũ khí: dữ liệu', () => {
  it.each([['guardian', 'hammer', 10], ['mage', 'scepter', 15], ['ranger', 'gun', 10], ['ranger', 'crossbow', 10]] as const)('%s cầm %s có %i chiêu (hệ × 5 mốc), mỗi chiêu cùng nghề/dòng/mốc/hành vi với chiêu gốc nhưng khác chỉ số', (cls, weapon, n) => {
    const h = ws.filter((s) => s.classId === cls && s.weapon === weapon);
    expect(h).toHaveLength(n);
    expect(new Set(h.map((s) => `${s.line}${s.level}`)).size).toBe(n);
    for (const s of h) {
      const b = base(s.counterpart);
      expect(s.behavior, s.id).toBe(b.behavior);
      expect(s.line).toBe(b.line);
      expect(s.level).toBe(b.level);
      expect(s.name).not.toBe(b.name);
      expect(s.cooldownMs, s.id).not.toBe(b.cooldownMs);
      const diff = Object.keys({ ...b.params, ...s.params }).filter((k) => b.params[k] !== s.params[k] && typeof (s.params[k] ?? b.params[k]) === 'number');
      expect(diff.length, `${s.id} khác chỉ số`).toBeGreaterThan(0);
    }
  });
});

describe('chiêu theo vũ khí: bộ chiêu theo vũ khí đang cầm', () => {
  const kit = (w?: string) => kitVault(content, 'guardian', 50, {}, w).flatMap((l) => l.skills.map((x) => x.skill.id));
  it('kiếm / không vũ khí / nghề không có bộ riêng → bộ gốc; búa → 10 chiêu búa', () => {
    expect(kit('sword')).toEqual(kit(undefined));
    expect(kit('sword').every((id) => !id.endsWith('_hammer'))).toBe(true);
    expect(kit('hammer')).toHaveLength(10);
    expect(kit('hammer').every((id) => id.endsWith('_hammer'))).toBe(true);
    expect(kitVault(content, 'mage', 50, {}, 'hammer').flatMap((l) => l.skills).every((x) => !x.skill.id.endsWith('_hammer'))).toBe(true);
  });

  it('Phù thuỷ: gậy 1 tay = bộ gốc, quyền trượng = 15 chiêu riêng; đổi gậy ↔ trượng giữ ô chọn', () => {
    const flags = { [kitSlotFlag(1, 'kit_mage_lua_50')]: true, [kitSlotFlag(2, 'kit_mage_bang_20')]: true, [kitSlotFlag(3, 'kit_mage_set_30')]: true } as const;
    expect(kitLoadoutIds(content, 'mage', 50, flags, 'wand')).toEqual(['kit_mage_lua_50', 'kit_mage_bang_20', 'kit_mage_set_30']);
    expect(kitLoadoutIds(content, 'mage', 50, flags, 'scepter')).toEqual(['kit_mage_lua_50_scepter', 'kit_mage_bang_20_scepter', 'kit_mage_set_30_scepter']);
    expect(kitVault(content, 'mage', 50, {}, 'scepter').flatMap((l) => l.skills)).toHaveLength(15);
    expect(kitVault(content, 'mage', 50, {}, 'beam_cannon').flatMap((l) => l.skills).every((x) => !x.skill.id.endsWith('_scepter'))).toBe(true);
  });

  it('Xạ thủ: cung = bộ gốc, súng = 10 chiêu riêng; đổi cung ↔ súng giữ ô chọn', () => {
    const flags = { [kitSlotFlag(1, 'kit_ranger_gio_50')]: true, [kitSlotFlag(2, 'kit_ranger_thucvat_20')]: true, [kitSlotFlag(3, 'kit_ranger_gio_20')]: true } as const;
    expect(kitLoadoutIds(content, 'ranger', 50, flags, 'bow')).toEqual(['kit_ranger_gio_50', 'kit_ranger_thucvat_20', 'kit_ranger_gio_20']);
    expect(kitLoadoutIds(content, 'ranger', 50, flags, 'gun')).toEqual(['kit_ranger_gio_50_gun', 'kit_ranger_thucvat_20_gun', 'kit_ranger_gio_20_gun']);
    expect(kitSkillsFor(content, 'ranger', 50, flags, 'gun').K!.params['waves']).toBeGreaterThan(base('kit_ranger_gio_50').params['waves'] as number);
  });

  it('đổi kiếm ↔ búa: ô chọn giữ nguyên (map sang chiêu tương ứng), cờ lưu theo id gốc', () => {
    const flags = { [kitSlotFlag(1, 'kit_guardian_tho_20')]: true, [kitSlotFlag(2, 'kit_guardian_kim_40')]: true, [kitSlotFlag(3, 'kit_guardian_tho_50')]: true } as const;
    expect(kitLoadoutIds(content, 'guardian', 50, flags, 'sword')).toEqual(['kit_guardian_tho_20', 'kit_guardian_kim_40', 'kit_guardian_tho_50']);
    expect(kitLoadoutIds(content, 'guardian', 50, flags, 'hammer')).toEqual(['kit_guardian_tho_20_hammer', 'kit_guardian_kim_40_hammer', 'kit_guardian_tho_50_hammer']);
    const skills = kitSkillsFor(content, 'guardian', 50, flags, 'hammer');
    expect(skills.K!.id).toBe('kit_guardian_tho_20_hammer');
    expect(skills.K!.params['radius']).toBeGreaterThan(base('kit_guardian_tho_20').params['radius'] as number);
  });

  it('chọn chiêu khi đang cầm búa lưu id gốc; quay lại kiếm vẫn thấy đúng chiêu đã chọn', () => {
    const slots = kitSlotsAfter(content, 'guardian', 50, {}, 1, 'kit_guardian_kim_30_hammer', 'hammer')!;
    expect(slots[0]).toBe('kit_guardian_kim_30');
    const { add } = kitSlotFlagDiff({}, slots);
    const flags = Object.fromEntries(add.map((f) => [f, true as const]));
    expect(kitLoadoutIds(content, 'guardian', 50, flags, 'sword')[0]).toBe('kit_guardian_kim_30');
    expect(kitLoadoutIds(content, 'guardian', 50, flags, 'hammer')[0]).toBe('kit_guardian_kim_30_hammer');
    expect(kitSlotsAfter(content, 'guardian', 50, {}, 1, 'kit_guardian_kim_30', 'hammer')).toBeNull(); // chiêu gốc không thuộc bộ búa
  });

  it('bậc sách của chiêu gốc được chiêu búa thừa hưởng', () => {
    const flags = { 'skilltier:kit_guardian_tho_20:2': true } as const;
    const h = ws.find((s) => s.id === 'kit_guardian_tho_20_hammer')!;
    const r = kitResolve(content, h, flags);
    expect(r.name).toContain('Bậc 2');
    expect(kitLoadout(content, 'guardian', 50, flags, 'hammer')[0]?.name).toBeTruthy();
  });

  it('kitWeaponOf đọc loại vũ khí từ đồ đang mặc', () => {
    const tpl = [...content.itemTemplates.values()].find((t) => t.weaponType === 'hammer')!;
    expect(kitWeaponOf(content, { equipment: { weapon: 'w1' } }, new Map([['w1', { templateId: tpl.id }]]))).toBe('hammer');
    expect(kitWeaponOf(content, { equipment: {} }, new Map())).toBeUndefined();
  });
});

describe('Nỏ và Pháo tách khỏi Cung và Quyền trượng (Harry 27/12)', () => {
  it('sim có loại crossbow / beam_cannon riêng, có thông số đòn thường riêng, tóm tắt đội không gộp', () => {
    for (const w of ['crossbow', 'beam_cannon'] as const) {
      expect(RANGED_WEAPONS).toContain(w);
      expect(content.combat.ranged[w]).toBeTruthy();
      const t = [...content.itemTemplates.values()].find((x) => x.weaponType === w)!;
      expect(weaponOf(content, { classId: 'ranger', equipment: { weapon: 'w' } }, new Map([['w', { templateId: t.id } as never]])).weapon).toBe(w);
    }
    expect(content.combat.ranged.crossbow.projectileSpeed).toBe(content.combat.ranged.bow.projectileSpeed); // chưa đổi chỉ số
    expect(content.combat.ranged.beam_cannon.damageMul).toBe(content.combat.ranged.scepter.damageMul);
  });
});
