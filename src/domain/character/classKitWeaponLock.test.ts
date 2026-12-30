// K-251227-199: chiêu khóa theo vũ khí. Mỗi lớp × vũ khí có đủ mọi hệ × 5 mốc (10/20/30/40/50), không lẫn chiêu của vũ khí khác; đổi vũ khí → ô map sang chiêu cùng hệ cùng mốc.
import { getContent } from '@/content';
import { kitLoadoutIds, kitPool, kitSlotsAfter, kitVault, type KitSkill } from './classKit';

const content = getContent();
const MARKS = [10, 20, 30, 40, 50];
// Sát Thủ chưa có kho chiêu (S96-10 thêm 10 chiêu + 30 ô): loại khỏi bảng này tới khi có.
const cases = [...content.classes.values()].filter((c) => c.id !== 'assassin').flatMap((c) => c.weapons.map((w) => [c.id, w, c.starterWeapon] as const));

describe('chiêu khóa theo vũ khí', () => {
  it.each(cases)('%s · %s: đủ mọi hệ × 5 mốc, không chiêu lạ', (cls, weapon, starter) => {
    const lines = content.classKit.classes.find((c) => c.id === cls)!.lines;
    const vault = kitVault(content, cls, 50, {}, weapon);
    expect(vault.map((l) => l.id)).toEqual(lines.map((l) => l.id));
    const seen = new Set<string>();
    for (const l of vault) {
      expect(l.skills.map((s) => s.level), `${cls}/${weapon}/${l.id}`).toEqual(MARKS);
      for (const { skill } of l.skills) {
        const k = skill as KitSkill;
        expect(k.classId).toBe(cls);
        expect(k.line).toBe(l.id);
        expect(k.variantOf).toBeUndefined();
        if (weapon === starter) expect(k.weapon).toBeUndefined(); // bộ gốc = vũ khí khởi đầu
        else expect(k.weapon).toBe(weapon); // bộ riêng: chỉ chiêu của đúng vũ khí này
        expect(seen.has(k.id)).toBe(false);
        seen.add(k.id);
      }
    }
    expect(seen.size).toBe(lines.length * MARKS.length);
    expect(kitPool(content, cls, 50, weapon).map((s) => s.id).sort()).toEqual([...seen].sort());
  });

  it.each(cases)('%s · %s: ô chiêu chỉ nhận chiêu của vũ khí, đổi vũ khí → cùng hệ cùng mốc', (cls, weapon, starter) => {
    const other = content.classes.get(cls)!.weapons.find((w) => w !== weapon)!;
    const pool = kitPool(content, cls, 50, weapon);
    const foreign = kitPool(content, cls, 50, other).find((s) => !pool.some((p) => p.id === s.id))!;
    expect(kitSlotsAfter(content, cls, 50, {}, 1, foreign.id, weapon)).toBeNull(); // chiêu của vũ khí khác không gắn được
    const pick = pool.find((s) => (s as KitSkill).level === 30)!;
    const saved = kitSlotsAfter(content, cls, 50, {}, 2, pick.id, weapon)!;
    const flags = Object.fromEntries(saved.map((id, i) => [`kitslot:${i + 1}:${id}`, true as const]));
    const lineLevel = (ids: (string | null)[], w: string) => ids.map((id) => { const s = kitPool(content, cls, 50, w).find((x) => x.id === id) as KitSkill; return [s.line, s.level]; });
    expect(lineLevel(kitLoadoutIds(content, cls, 50, flags, other), other)).toEqual(lineLevel(kitLoadoutIds(content, cls, 50, flags, weapon), weapon));
    void starter;
  });
});
