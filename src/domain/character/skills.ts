// Kỹ năng chủ động theo nghề + cấp (Input 6.1): tối đa 3 phím ngoài đánh thường.
import type { ClassId, Content, SkillDef } from '@/content';
import { storyDone } from '../story/story';
import { applySkillProgress } from './skillBooks';

export type SkillKey = SkillDef['key'];
type Unlock = Content['progression']['skillUnlocks'][number];

/** Mốc đã mở: đủ cấp và (nếu có) đã xong nghi thức cốt truyện. `flags` vắng = chỉ xét cấp (mô phỏng/test). */
export function unlockReady(content: Content, u: Unlock, level: number, flags?: Readonly<Record<string, true>>): boolean {
  if (u.level > level) return false;
  if (!u.story || !flags) return true;
  const q = content.storyById.get(u.story);
  return !q || storyDone(content, { level, flags }, q);
}

export function unlockedSet(content: Content, level: number, flags?: Readonly<Record<string, true>>): Set<string> {
  return new Set(content.progression.skillUnlocks.filter((u) => unlockReady(content, u, level, flags)).map((u) => u.unlock));
}

/** Đủ cấp nhưng chưa tới nghi thức → tên nhiệm vụ nghi thức (HUD: "Đã đủ cấp — tiếp tục tới …"). */
export function pendingRitual(content: Content, key: SkillKey, classId: ClassId, level: number, flags: Readonly<Record<string, true>>): string | null {
  for (const s of content.skills.values()) {
    if (s.classId !== classId || s.key !== key || s.variantOf) continue;
    const u = content.progression.skillUnlocks.find((x) => x.unlock === s.unlock);
    if (u?.story && u.level <= level && !unlockReady(content, u, level, flags)) return content.storyById.get(u.story)?.title ?? u.story;
  }
  return null;
}

/** Cấp mở phím trên HUD (khớp nhãn "Cấp 3/40/50"). */
const LOCK_LEVEL: Record<SkillKey, number> = { K: 3, L: 40, SPACE: 50 };

/**
 * Lời nhắc khi chạm phím kỹ năng còn khoá (BUG-J-02): đủ cấp nhưng chưa xong nghi thức → nhắc nghi thức (khớp nhãn "Nghi thức"),
 * chưa đủ cấp → nói cấp mở.
 */
export function lockedSkillHint(content: Content, key: SkillKey, classId: ClassId, level: number, flags: Readonly<Record<string, true>>): string {
  const name = key === 'SPACE' ? 'Space' : key;
  const ritual = pendingRitual(content, key, classId, level, flags);
  if (ritual) return `Kỹ năng ${name}: làm nghi thức «${ritual}» để mở.`;
  // Đủ cấp mà không có nghi thức chờ (lẽ ra không xảy ra): không nói "mở ở cấp N" sai (review F1 #6).
  if (level >= LOCK_LEVEL[key]) return `Kỹ năng ${name} đang khoá.`;
  return `Kỹ năng ${name} mở ở cấp ${LOCK_LEVEL[key]}.`;
}

/** Kỹ năng đang có theo phím. Mốc mở lấy từ progression.skillUnlocks (nhập môn cấp 3; gói I/II/III 20/40/50 + nghi thức). */
export function skillsFor(content: Content, classId: ClassId, level: number, flags?: Readonly<Record<string, true>>): Partial<Record<SkillKey, SkillDef>> {
  const unlocked = unlockedSet(content, level, flags);
  const out: Partial<Record<SkillKey, SkillDef>> = {};
  for (const s of content.skills.values()) {
    if (s.classId !== classId || !unlocked.has(s.unlock) || s.variantOf) continue;
    const prev = out[s.key];
    // Gói sau thay bản nhập môn cùng phím (không tạo gói thứ tư).
    const rank = (x: SkillDef) => content.progression.skillUnlocks.findIndex((u) => u.unlock === x.unlock);
    if (!prev || rank(s) > rank(prev)) out[s.key] = s;
  }
  // Bậc / dạng biến thể / Ấn của người chơi (sách kỹ năng) — chỉ khi có cờ nhân vật.
  if (flags) for (const k of Object.keys(out) as SkillKey[]) out[k] = applySkillProgress(content, out[k]!, flags);
  return out;
}

/** Cấp mở phím K của nghề (để HUD hiện "Cấp 3"). */
export function unlockLevel(content: Content, unlock: string): number | undefined {
  return content.progression.skillUnlocks.find((u) => u.unlock === unlock)?.level;
}
