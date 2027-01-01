// US-091-11 · AC-091-11-1, 11-3, 11-6, 11-7, FC-091-11-8 (TC-091-11-1, 3, 6, 7, 8). AC-11-2 (HUD 3 nút) và AC-11-4 (tung chiêu trong ván) kiểm ở e2e / sim, không ở domain.
import { buildContent, RAW_CONTENT, type ClassId } from '@/content';
import { kitOtherClassSkillIds, kitLoadoutIds, kitPool, kitSkillsOf, kitSlotFlagDiff, kitSlotsAfter, kitVault, talentSkillsOf } from './classKit';
import { variantOfSkill } from './skillBooks';
import { storyFlag } from '../story/story';
import { talentFlag, talentRespecFlags } from './talents';

const on = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const t4off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: false } });
const off = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: false } });
type F = Record<string, true>;
const LANE: Record<ClassId, string> = { guardian: 'khien_day_len', mage: 'set_nhay', ranger: 'dau_chong', assassin: 'khien_day_len', alchemist: 'khien_day_len', beastmaster: 'khien_day_len' };
const flagsOf = (c: ClassId, tiers: number[]): F => ({
  ...Object.fromEntries(tiers.map((t) => [talentFlag(c, `${LANE[c]}.t${t}`), true as const])),
  ...Object.fromEntries([10, 20, 30, 40].map((l) => [storyFlag(`TL-${c}-${l}`), true as const])),
});
const classes = ['guardian', 'mage', 'ranger'] as const;
// PD-674 / 682: T4 tự mở, không còn "mua T4"; "chưa mở" = đủ nút T3 nhưng chưa xong TL-<nghề>-40.
const noTl40 = (c: ClassId): F => Object.fromEntries(Object.entries(flagsOf(c, [1, 2, 3])).filter(([k]) => k !== storyFlag(`TL-${c}-40`)));

describe('chiêu lớn Trấn Phái vào 3 ô', () => {
  it('AC-091-11-1 · có trong kho cùng chiêu kho; chọn thì thay chiêu ở ô, đổi chỗ như chiêu thường', () => {
    for (const c of classes) {
      const f = flagsOf(c, [1, 2, 3, 4]);
      const id = `tal_${LANE[c]}_t4`;
      expect(kitPool(on, c, 40, undefined, f).map((s) => s.id)).toContain(id);
      const before = kitLoadoutIds(on, c, 40, f);
      const slots = kitSlotsAfter(on, c, 40, f, 2, id)!;
      expect(slots[1]).toBe(id);
      expect(new Set(slots).size).toBe(3);
      const { add, remove } = kitSlotFlagDiff(f, slots, kitOtherClassSkillIds(on, c));
      const f2: F = { ...f };
      for (const x of remove) delete f2[x];
      for (const x of add) f2[x] = true;
      expect(kitLoadoutIds(on, c, 40, f2)[1]).toBe(id);
      expect(kitLoadoutIds(on, c, 40, f2)).not.toEqual(before);
    }
  });

  it('BUG-T091-1 · AC-091-11-1: kho chiêu hiện cho giao diện (kitVault) có chiêu lớn đã mở; chưa mua / cờ tắt / không cờ thì không', () => {
    for (const c of classes) {
      const id = `tal_${LANE[c]}_t4`;
      const ids = (content: typeof on, f?: F) => kitVault(content, c, 40, f).flatMap((l) => l.skills.filter((s) => s.unlocked).map((s) => s.skill.id));
      expect(ids(on, flagsOf(c, [1, 2, 3, 4]))).toContain(id);
      expect(ids(on, noTl40(c))).not.toContain(id);
      expect(ids(off, flagsOf(c, [1, 2, 3, 4]))).not.toContain(id);
      expect(ids(on, {})).not.toContain(id);
      expect(ids(on, undefined)).not.toContain(id);
      expect(ids(on, flagsOf(c, [1, 2, 3, 4]))).toHaveLength(kitPool(on, c, 40, undefined, flagsOf(c, [1, 2, 3, 4])).length);
    }
  });

  it('chưa mở T4 (chưa xong TL-40) thì chiêu lớn chưa vào kho; chọn bị từ chối', () => {
    const f = noTl40('guardian');
    expect(kitPool(on, 'guardian', 40, undefined, f).some((s) => s.id.startsWith('tal_'))).toBe(false);
    expect(kitSlotsAfter(on, 'guardian', 40, f, 1, 'tal_khien_day_len_t4')).toBeNull();
  });

  it('AC-091-11-3 · behavior có sẵn, hồi 25–45 s, mana cao hơn chiêu kho của nghề', () => {
    const behaviors = new Set([...on.classKit.skills, ...on.classKit.weaponSkills, ...on.skills.values()].map((s) => s.behavior));
    for (const c of classes) {
      const sks = talentSkillsOf(on, c, flagsOf(c, [1, 2, 3, 4]));
      expect(sks).toHaveLength(1);
      const sk = sks[0]!;
      expect(behaviors.has(sk.behavior)).toBe(true);
      expect(sk.cooldownMs).toBeGreaterThanOrEqual(25_000);
      expect(sk.cooldownMs).toBeLessThanOrEqual(45_000);
      expect(sk.manaCost).toBeGreaterThan(Math.max(...kitSkillsOf(on, c).map((s) => s.manaCost)));
    }
  });

  it('AC-091-11-6 · không nằm trong 35 chiêu kho, không biến thể / bậc; mua rồi tẩy thì kho y như cũ', () => {
    expect(on.classKit.skills.filter((s) => !['assassin', 'alchemist', 'beastmaster'].includes(s.classId))).toHaveLength(35); // 35 chiêu 3 nghề cũ; Sát Thủ thêm 10 ở S96-10, Dược Sĩ 10 ở S97-15, Gọi Thú 10 ở GT-5
    for (const c of classes) {
      const base = kitPool(on, c, 40).map((s) => s.id);
      const id = `tal_${LANE[c]}_t4`;
      expect([...on.classKit.skills, ...on.classKit.weaponSkills].some((s) => s.id === id)).toBe(false);
      expect(variantOfSkill(on, id)).toBeFalsy();
      const f = flagsOf(c, [1, 2, 3, 4]);
      expect(kitPool(on, c, 40, undefined, f).map((s) => s.id).filter((x) => x !== id)).toEqual(base);
      const f2: F = { ...f };
      for (const x of talentRespecFlags(on, c, f)) delete f2[x];
      expect(kitPool(on, c, 40, undefined, f2).map((s) => s.id)).toEqual(base);
    }
  });

  it('AC-091-11-7 · cờ tắt: danh sách y như 0.9.0 dù save có cờ tal', () => {
    for (const c of classes) {
      const f = flagsOf(c, [1, 2, 3, 4]);
      expect(kitPool(off, c, 40, undefined, f).map((s) => s.id)).toEqual(kitPool(off, c, 40).map((s) => s.id));
      expect(kitLoadoutIds(off, c, 40, f)).toEqual(kitLoadoutIds(off, c, 40, Object.fromEntries(Object.keys(f).filter((k) => !k.startsWith('tal:')).map((k) => [k, true as const]))));
    }
  });

  it('FC-091-11-8 · chiêu lớn: fx / icon / mô tả cùng hệ với Lối (bảng elementStyles)', () => {
    for (const l of on.engines.lanes) {
      const st = on.engines.elementStyles[l.element]!;
      const t4 = l.tiers[4]!;
      expect(t4.skill).toBeDefined();
      expect(String(t4.skill!.params.fx).startsWith(st.fxPrefix)).toBe(true);
      expect(st.icons).toContain(t4.icon);
      expect(t4.skill!.classId).toBe(l.classId);
    }
  });
});

describe('t4Live=false: chiêu lớn T4 không vào kho (B-K-251229-332)', () => {
  it('save cũ đã có cờ T4: không có trong kitPool / kitVault / talentSkillsOf, không gắn được', () => {
    for (const c of classes) {
      const f = flagsOf(c, [1, 2, 3, 4]);
      const id = `tal_${LANE[c]}_t4`;
      expect(talentSkillsOf(t4off, c, f)).toEqual([]);
      expect(kitPool(t4off, c, 40, undefined, f).map((s) => s.id)).not.toContain(id);
      expect(kitVault(t4off, c, 40, f).flatMap((l) => l.skills.map((s) => s.skill.id))).not.toContain(id);
      expect(kitVault(t4off, c, 40, f).some((l) => l.id === 'talent')).toBe(false);
      expect(kitSlotsAfter(t4off, c, 40, f, 1, id)).toBeNull();
    }
  });
});
