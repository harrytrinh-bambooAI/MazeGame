// Nghề + chiêu mốc mới (Docs/design/CLASS-SKILL-PROPOSAL.md v1.02, Harry duyệt 27/12). TẤT CẢ chỉ chạy khi cờ `classKit` bật
// (WorldOptions.classKit / tham số `classKit` của characterStats); cờ tắt → đường cũ y hệt (golden n=1 giữ bit).
// Bảng nằm ở src/content/data/classKit.json — không đụng classes.json / skills.json / progression.json.
// Chọn chiêu lưu bằng cờ nhân vật (không đổi lược đồ bản ghi): `kitslot:<1|2|3>:<id chiêu>`; bậc sách dùng `skilltier:<id chiêu mốc>:<2|3>` như cũ.
import type { ClassDef, ClassId, Content, KitClassDef, KitSkillDef, SkillDef } from '@/content';
import { applySkillProgress, runeFlagPrefix, runeOf, tierFlag } from './skillBooks';
import { unlockLevel, type SkillKey } from './skills';

type Flags = Readonly<Record<string, true>>;

/** App người chơi thật bật cờ classKit ở một chỗ này (MazeScene / run3d / tóm tắt đội). Bot, golden, balance.test không đọc hằng này. */
export const CLASS_KIT_LIVE = true;

/** Ô 1/2/3 = phím K / L / Space (không thêm phím, không thêm nút). */
export const KIT_SLOT_KEYS: readonly SkillKey[] = ['K', 'L', 'SPACE'];
export type KitSlot = 1 | 2 | 3;
export const KIT_FIRST_LEVEL = 10;
export const kitSlotFlag = (slot: KitSlot, skillId: string) => `kitslot:${slot}:${skillId}`;
const SLOT_PREFIX = (slot: KitSlot) => `kitslot:${slot}:`;

/** Chiêu mốc (SkillDef + dòng, cấp mở, cờ chiêu mới). */
export type KitSkill = SkillDef & { line: string; level: number; kitOnly: boolean; from?: string; note?: string };

/** Phần chiến đấu của nghề (cấp L) mà sim dùng: chí mạng, hồi máu %/s, giảm hồi chiêu nghề, hồi mana, xuyên, hệ số đòn thường. */
export interface KitCombat {
  critRate: number;
  critMul: number;
  hpRegenPct: number;
  cdr: number;
  manaRegen: number;
  pierce: boolean;
  basicMul: number;
}

export function kitClassOf(content: Content, classId: ClassId): KitClassDef | undefined {
  return content.classKit.classes.find((c) => c.id === classId);
}

/** Nghề với chỉ số gốc / tăng / tốc chạy từ bảng mới (cho baseStats/finalStats). Không có bảng → trả nguyên nghề cũ. */
export function kitClassDef(content: Content, cls: ClassDef): ClassDef {
  const k = kitClassOf(content, cls.id);
  return k ? { ...cls, baseStats: k.baseStats, growth: k.growth, baseSpeed: k.baseSpeed } : cls;
}

const lerp = (pair: readonly [number, number], level: number, maxLevel: number) => pair[0] + ((pair[1] - pair[0]) * (Math.max(1, Math.min(level, maxLevel)) - 1)) / Math.max(1, maxLevel - 1);

export function kitCombat(content: Content, classId: ClassId, level: number): KitCombat | null {
  const k = kitClassOf(content, classId);
  if (!k) return null;
  const max = content.progression.maxLevel;
  return {
    critRate: lerp(k.crit.rate, level, max),
    critMul: lerp(k.crit.mul, level, max),
    hpRegenPct: k.hpRegenPct,
    cdr: k.cdr,
    manaRegen: k.manaRegen,
    pierce: k.pierce,
    basicMul: k.basicMul,
  };
}

/** Cả 35 chiêu mốc của nghề, theo thứ tự dữ liệu. */
export function kitSkillsOf(content: Content, classId: ClassId): KitSkill[] {
  return content.classKit.skills.filter((s) => s.classId === classId) as KitSkill[];
}

/** Chiêu nhập môn cấp 3 (giữ tới cấp 10; lấy từ skills.json, không đổi). */
export function kitIntro(content: Content, classId: ClassId): SkillDef | undefined {
  return [...content.skills.values()].find((s) => s.classId === classId && s.unlock === 'skill_k_intro' && !s.variantOf);
}

/** Chiêu mốc đã mở theo cấp (mở theo cấp thuần, không nghi thức). */
export const kitUnlocked = (s: Pick<KitSkillDef, 'level'>, level: number) => level >= s.level;

/**
 * Cờ tiến độ sách của chiêu mốc: chiêu mốc có `from` thừa hưởng bậc và Ấn của chiêu cũ tương ứng (khóa theo chiêu gốc, biến thể dùng khóa của gốc),
 * nên người chơi cũ không mất trang đã tiêu. Bậc = cao hơn của cờ riêng và cờ thừa hưởng; Ấn riêng (nếu có) thắng Ấn thừa hưởng. Không `from` → nguyên cờ.
 */
export function kitProgressFlags(content: Content, skill: Pick<KitSkillDef, 'id'> & { from?: string }, flags: Flags): Flags {
  if (!skill.from) return flags;
  const base = content.skills.get(skill.from)?.variantOf ?? skill.from;
  const out: Record<string, true> = { ...flags };
  for (const t of [2, 3] as const) if (flags[tierFlag(base, t)]) out[tierFlag(skill.id, t)] = true;
  const rune = content.skills.get(skill.from)?.variantOf ? null : runeOf(flags, base); // Ấn chỉ sang chiêu mốc có from = gốc, không sang chiêu mốc từ biến thể (CLASS-R2b)
  if (rune && !runeOf(flags, skill.id)) out[runeFlagPrefix(skill.id) + rune] = true;
  return out;
}

/** Bậc sách áp lên chiêu mốc (±10%/bậc, Ấn; thừa hưởng từ chiêu cũ `from`) — dùng lại `applySkillProgress` (khóa theo id chiêu mốc). Không cờ nhân vật → chiêu gốc. */
export function kitResolve<T extends SkillDef>(content: Content, skill: T, flags?: Flags): T {
  if (!flags) return skill;
  return applySkillProgress(content, skill, kitProgressFlags(content, skill as T & { from?: string }, flags)) as T;
}

/** Kho chiêu mở theo dòng cho Balo → Sách: mỗi dòng gồm các chiêu mốc (đã mở hay chưa), đã áp bậc sách. */
export interface KitVaultLine {
  id: string;
  name: string;
  skills: { skill: KitSkill; level: number; unlocked: boolean }[];
}
export function kitVault(content: Content, classId: ClassId, level: number, flags?: Flags): KitVaultLine[] {
  const k = kitClassOf(content, classId);
  if (!k) return [];
  const all = kitSkillsOf(content, classId);
  return k.lines.map((l) => ({
    id: l.id,
    name: l.name,
    skills: all
      .filter((s) => s.line === l.id)
      .sort((a, b) => a.level - b.level)
      .map((s) => ({ skill: kitResolve(content, s, flags), level: s.level, unlocked: kitUnlocked(s, level) })),
  }));
}

/** Các chiêu người chơi được mang ở cấp này: dưới cấp 10 chỉ chiêu nhập môn (nếu đủ cấp 3); từ cấp 10 là mọi chiêu mốc đã mở. */
export function kitPool(content: Content, classId: ClassId, level: number): SkillDef[] {
  if (level < KIT_FIRST_LEVEL) {
    const intro = kitIntro(content, classId);
    const need = unlockLevel(content, 'skill_k_intro') ?? 3;
    return intro && level >= need ? [intro] : [];
  }
  return kitSkillsOf(content, classId).filter((s) => kitUnlocked(s, level));
}

/** IN-61: cấp mở chiêu kế tiếp (nhãn ô chiêu trống trên HUD): chiêu nhập môn (cấp 3) rồi các mốc 10/20/…; hết mốc → null. */
export function kitNextLevel(content: Content, classId: ClassId, level: number): number | null {
  const marks = [unlockLevel(content, 'skill_k_intro') ?? 3, ...kitSkillsOf(content, classId).map((s) => s.level)].filter((l) => l > level);
  return marks.length ? Math.min(...marks) : null;
}

/** Gợi ý mặc định: chiêu mới nhất của từng dòng (theo thứ tự dòng), rồi các chiêu còn lại từ cao xuống thấp. */
function defaultOrder(content: Content, classId: ClassId, pool: SkillDef[]): string[] {
  const k = kitClassOf(content, classId);
  const kit = pool as KitSkill[];
  if (!k || !kit.every((s) => 'line' in s)) return pool.map((s) => s.id);
  const picks = k.lines.map((l) => kit.filter((s) => s.line === l.id).sort((a, b) => b.level - a.level)[0]?.id).filter((x): x is string => !!x);
  const rest = kit.filter((s) => !picks.includes(s.id)).sort((a, b) => b.level - a.level).map((s) => s.id);
  return [...picks, ...rest];
}

/** Ba ô chiêu hiện tại (id), theo cờ `kitslot:*` hợp lệ (chiêu có trong kho, không lặp); ô chưa chọn tự điền gợi ý mặc định; hết chiêu thì null. */
export function kitLoadoutIds(content: Content, classId: ClassId, level: number, flags?: Flags): (string | null)[] {
  const pool = kitPool(content, classId, level);
  const ids = new Set(pool.map((s) => s.id));
  const out: (string | null)[] = [null, null, null];
  const used = new Set<string>();
  for (const slot of [1, 2, 3] as KitSlot[]) {
    const pre = SLOT_PREFIX(slot);
    const f = flags ? Object.keys(flags).find((x) => x.startsWith(pre) && ids.has(x.slice(pre.length)) && !used.has(x.slice(pre.length))) : undefined;
    if (f) {
      out[slot - 1] = f.slice(pre.length);
      used.add(f.slice(pre.length));
    }
  }
  const fill = defaultOrder(content, classId, pool).filter((id) => !used.has(id));
  for (let i = 0; i < 3; i++) if (!out[i]) out[i] = fill.shift() ?? null;
  return out;
}

/** Ba ô chiêu (đã áp bậc sách) cho giao diện. */
export function kitLoadout(content: Content, classId: ClassId, level: number, flags?: Flags): (SkillDef | null)[] {
  const pool = new Map(kitPool(content, classId, level).map((s) => [s.id, s]));
  return kitLoadoutIds(content, classId, level, flags).map((id) => (id ? kitResolve(content, pool.get(id)!, flags) : null));
}

/** Chiêu gắn phím cho sim (ô 1/2/3 → K/L/Space; `key` của chiêu được đặt theo ô). Thay cho `skillsFor` khi cờ classKit bật. */
export function kitSkillsFor(content: Content, classId: ClassId, level: number, flags?: Flags): Partial<Record<SkillKey, SkillDef>> {
  const out: Partial<Record<SkillKey, SkillDef>> = {};
  kitLoadout(content, classId, level, flags).forEach((s, i) => {
    if (s) out[KIT_SLOT_KEYS[i]!] = { ...s, key: KIT_SLOT_KEYS[i]! };
  });
  return out;
}

/**
 * Đặt chiêu `skillId` vào ô `slot`. Chiêu đang ở ô khác thì hai ô đổi chỗ. Trả 3 ô mới (id) hoặc null nếu chiêu chưa mở / không thuộc kho.
 * Trả luôn cả ba ô để lưu tường minh (cờ cũ của ba ô bị thay).
 */
export function kitSlotsAfter(content: Content, classId: ClassId, level: number, flags: Flags | undefined, slot: KitSlot, skillId: string): (string | null)[] | null {
  if (!kitPool(content, classId, level).some((s) => s.id === skillId)) return null;
  const cur = kitLoadoutIds(content, classId, level, flags);
  const from = cur.indexOf(skillId);
  const next = [...cur];
  if (from >= 0) next[from] = cur[slot - 1] ?? null;
  next[slot - 1] = skillId;
  return next;
}

/** Cờ cần thêm/bớt để lưu ba ô (ô null không có cờ). */
export function kitSlotFlagDiff(flags: Flags, ids: readonly (string | null)[]): { add: string[]; remove: string[] } {
  const want = ids.flatMap((id, i) => (id ? [kitSlotFlag((i + 1) as KitSlot, id)] : []));
  const old = Object.keys(flags).filter((f) => f.startsWith('kitslot:'));
  return { add: want.filter((f) => !flags[f]), remove: old.filter((f) => !want.includes(f)) };
}
