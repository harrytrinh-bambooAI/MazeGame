// Kỹ năng chủ động theo nghề + cấp (Input 6.1): tối đa 3 phím ngoài đánh thường.
import type { ClassId, Content, SkillDef } from '@/content';

export type SkillKey = SkillDef['key'];

/** Kỹ năng đang có theo phím. Mốc mở lấy từ progression.skillUnlocks (nhập môn cấp 3; gói I/II/III 20/40/50). */
export function skillsFor(content: Content, classId: ClassId, level: number): Partial<Record<SkillKey, SkillDef>> {
  const unlocked = new Set(content.progression.skillUnlocks.filter((u) => u.level <= level).map((u) => u.unlock));
  const out: Partial<Record<SkillKey, SkillDef>> = {};
  for (const s of content.skills.values()) {
    if (s.classId !== classId || !unlocked.has(s.unlock)) continue;
    const prev = out[s.key];
    // Gói sau thay bản nhập môn cùng phím (không tạo gói thứ tư).
    const rank = (x: SkillDef) => content.progression.skillUnlocks.findIndex((u) => u.unlock === x.unlock);
    if (!prev || rank(s) > rank(prev)) out[s.key] = s;
  }
  return out;
}

/** Cấp mở phím K của nghề (để HUD hiện "Cấp 3"). */
export function unlockLevel(content: Content, unlock: string): number | undefined {
  return content.progression.skillUnlocks.find((u) => u.unlock === unlock)?.level;
}
