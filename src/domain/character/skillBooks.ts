// Sách kỹ năng (Docs/product/PROPOSAL-SACH.md — đã chốt 2026-10-24), 3 lớp mở dần:
//  1. Bậc: trang sách nâng kỹ năng gói đã mở lên bậc 2/3 (−hồi chiêu, +hiệu lực).
//  2. Biến thể: sách biến thể (hoặc đổi trang) mở dạng thứ hai của gói I/II; đổi dạng miễn phí ở làng.
//  3. Ấn: kỹ năng bậc 3 có 1 ô Ấn; Ấn chế ở Xưởng từ mảnh boss + huy hiệu vùng.
// Lưu bằng cờ nhân vật (không đổi lược đồ bản ghi): skilltier:<id>:2|3 · variant:<id> · skillform:<id> · skillrune:<id>:<ấn>.
import type { ClassId, Content, SkillDef } from '@/content';

export const PAGE_KEY = 'page:skill';
export const runeKey = (runeId: string) => `rune:${runeId}`;
export const tierFlag = (skillId: string, tier: 2 | 3) => `skilltier:${skillId}:${tier}`;
export const variantFlag = (skillId: string) => `variant:${skillId}`;
export const formFlag = (skillId: string) => `skillform:${skillId}`;
export const runeFlagPrefix = (skillId: string) => `skillrune:${skillId}:`;

type Flags = Readonly<Record<string, true>>;

export const PACKS = ['pack_1', 'pack_2', 'pack_3'] as const;

/** Kỹ năng gốc của các gói I/II/III theo nghề (không gồm nhập môn, không gồm biến thể). */
export function packSkills(content: Content, classId: ClassId): SkillDef[] {
  return [...content.skills.values()]
    .filter((s) => s.classId === classId && !s.variantOf && (PACKS as readonly string[]).includes(s.unlock))
    .sort((a, b) => PACKS.indexOf(a.unlock as never) - PACKS.indexOf(b.unlock as never));
}

export function variantOfSkill(content: Content, baseId: string): SkillDef | undefined {
  for (const s of content.skills.values()) if (s.variantOf === baseId) return s;
  for (const s of content.classKit.weaponSkills) if (s.variantOf === baseId) return s as SkillDef; // chiêu theo vũ khí
  return undefined;
}

export function tierOf(flags: Flags, skillId: string): 1 | 2 | 3 {
  return flags[tierFlag(skillId, 3)] ? 3 : flags[tierFlag(skillId, 2)] ? 2 : 1;
}

export const ownsVariant = (flags: Flags, skillId: string) => !!flags[variantFlag(skillId)];
export const usesVariant = (flags: Flags, skillId: string) => ownsVariant(flags, skillId) && !!flags[formFlag(skillId)];

export function runeOf(flags: Flags, skillId: string): string | null {
  const pre = runeFlagPrefix(skillId);
  for (const f of Object.keys(flags)) if (f.startsWith(pre)) return f.slice(pre.length);
  return null;
}

/** Sách biến thể nào dùng được cho kỹ năng gói này (variant_1 = gói I, variant_2 = gói II, variant = gói đang dùng I/II). */
export function bookFits(book: string, unlock: string): boolean {
  if (book === 'book:variant_1') return unlock === 'pack_1';
  if (book === 'book:variant_2') return unlock === 'pack_2';
  if (book === 'book:variant') return unlock === 'pack_1' || unlock === 'pack_2';
  return false;
}

export const VARIANT_BOOKS = ['book:variant_1', 'book:variant_2', 'book:variant'] as const;

/** PD-790 (cờ classKit): vật phẩm đếm có sách biến thể → đổi thành trang (1 sách = `pagesPerBook` trang). */
export function booksAsPages(stacks: Readonly<Record<string, number>>, perBook: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(stacks)) {
    const book = (VARIANT_BOOKS as readonly string[]).includes(k);
    const key = book ? PAGE_KEY : k;
    out[key] = (out[key] ?? 0) + (book ? n * perBook : n);
  }
  return out;
}

/** Thông số tăng theo bậc (hiệu lực). Hệ số làm chậm (slowMul) không đổi để tránh khó đọc. */
const POWER_KEYS = ['durationMs', 'damageMul', 'radius', 'tiles', 'aoeRadius', 'aoeMul', 'counterMul', 'pushRadius', 'rootMs', 'stunMs', 'wallMs'];

/** Áp bậc + dạng + Ấn lên kỹ năng gốc → kỹ năng sim nhận. */
export function applySkillProgress(content: Content, base: SkillDef, flags: Flags): SkillDef {
  const cfg = content.progression.skillBooks;
  const variant = usesVariant(flags, base.id) ? variantOfSkill(content, base.id) : undefined;
  const s = variant ?? base;
  const tier = tierOf(flags, base.id);
  const params: Record<string, number | string> = { ...s.params };
  let cooldownMs = s.cooldownMs;
  let manaCost = s.manaCost;
  if (tier > 1) {
    const k = tier - 1;
    cooldownMs = Math.round(cooldownMs * (1 - cfg.tierCdr * k));
    for (const key of POWER_KEYS) {
      const v = params[key];
      if (typeof v === 'number') params[key] = Number((v * (1 + cfg.tierPower * k)).toFixed(3));
    }
  }
  const runeId = tier === 3 ? runeOf(flags, base.id) : null;
  const rune = runeId ? cfg.runes.find((r) => r.id === runeId) : undefined;
  if (rune) {
    for (const [key, v] of Object.entries(rune.add)) params[key] = (typeof params[key] === 'number' ? (params[key] as number) : 0) + v;
    for (const [key, v] of Object.entries(rune.mul)) {
      if (key === 'manaCost') manaCost = Math.round(manaCost * v);
      else if (typeof params[key] === 'number') params[key] = Number(((params[key] as number) * v).toFixed(3));
    }
  }
  if (tier === 1 && !rune && !variant) return base;
  return { ...s, cooldownMs, manaCost, params, name: tier > 1 ? `${s.name} · Bậc ${tier}` : s.name };
}
