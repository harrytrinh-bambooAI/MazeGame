// Mục tiêu HUD dạng hàng icon + số (DES-UI-REVIEW-01 #4, DQ-UI-02): bé chưa biết đọc nhìn hình, chữ dài chỉ hiện khi bật "chữ đầy đủ".
// Hàm thuần (không Phaser) để test được; câu đầy đủ vẫn do sim/domain sinh (đọc to + aria-label dùng câu đó).

export interface GoalState {
  village: boolean;
  /** Boss còn sống? */
  boss: boolean;
  /** Số cửa khóa còn lại. */
  locked: number;
  /** Số chìa cả đội đang giữ. */
  keys: number;
  /** Làng: cổng của mục tiêu hiện tại (#60); null = không trỏ cổng nào; bỏ trống = chưa tính (cổng Rừng). */
  gate?: string | null;
}

/** Icon vùng (như tab bản đồ) + hướng tới cổng của nó trong Làng. */
const GATE_ICONS: Record<string, string> = { forest: '🌲 ⬆️', crystal_mine: '💎 ➡️', mist_swamp: '🌫️ ⬇️', gear_citadel: '⚙️ ↙️', sun_moon_castle: '🏰 ⬅️' };

/** Thẻ Làng (K-260101-398): thay hình hệ thống đầu hàng bằng khoảng trống em để đặt huy hiệu trên lối (`props_village_floor`). */
export function villageBadge(icons: string, gate: string | null | undefined): { line: string; frame: string } | undefined {
  return gate && GATE_ICONS[gate] ? { line: icons.replace(/^\S+/, '\u2003'), frame: `head_${gate}` } : undefined;
}

/** Hàng icon mục tiêu chính: 🔑 giữ/cần → 🚪; boss ⚔️ → 🚪; làng 🌲⬆️; hết cửa khóa 🏁. */
export function goalIcons(s: GoalState): string {
  if (s.village) return s.gate === null ? '🚪' : (GATE_ICONS[s.gate ?? 'forest'] ?? '🚪');
  if (s.boss) return '⚔️ → 🚪';
  if (s.locked > 0) return `🔑 ${s.keys}/${s.locked} → 🚪`;
  return '🏁 🚪';
}

export interface QuestChip {
  done: boolean;
  progress: number;
  target: number;
}

/** Chip nhiệm vụ: ✓ khi xong, ◇ n/m khi còn (n không vượt m). */
export function questChips(qs: QuestChip[]): string {
  return qs.map((q) => (q.done ? '✓' : `◇ ${Math.min(q.progress, q.target)}/${q.target}`)).join('  ');
}

/** Đố Vui (AC-103Q-2-9): 🪞 gương đúng / 2 · 💡 đèn sáng / 3; xong cả hai thì thêm cổng. */
export function quizIcons(qs: readonly (QuestChip & { templateId: string })[]): string {
  const part = (icon: string, templateId: string) => qs.filter((q) => q.templateId === templateId).map((q) => `${icon} ${Math.min(q.progress, q.target)}/${q.target}`);
  const line = [...part('🪞', 'st_rotate'), ...part('💡', 'st_sequence')].join('  ');
  return qs.every((q) => q.done) ? `${line} → 🚪` : line;
}

/** Tóm tắt thu gọn: số nhiệm vụ đã xong / tổng. */
export function questSummary(qs: QuestChip[]): string {
  return qs.length ? `📜 ${qs.filter((q) => q.done).length}/${qs.length}` : '';
}

/** Dòng việc của nhiệm vụ đội (K-260101-404): mỗi việc đã mở một dòng, việc còn khoá chưa hiện (AC-103M-2-2). */
export function teamLines(
  quests: readonly { id: string; goal: string; step?: string; progress: number; target: number; after?: readonly string[]; storyId?: string }[],
  isTeam: (storyId: string) => boolean,
): string[] {
  const done = (id: string) => quests.find((x) => x.id === id)?.step === 'Hoàn thành!';
  return quests
    .filter((q) => q.storyId && isTeam(q.storyId) && (done(q.id) || !q.after?.some((id) => !done(id))))
    .map((q) => (done(q.id) ? `✓ ${q.goal}` : `◇ ${q.goal}${q.target > 1 ? ` · ${Math.min(q.progress, q.target)}/${q.target}` : ''}`));
}

export const villageObjective = (gateName: string | undefined) => (gateName ? `Làng Đom Đóm · đi theo lối sáng tới cổng ${gateName}` : 'Làng Đom Đóm');
/** Thẻ thu gọn quá 2 dòng: bỏ phần đầu của chính câu trên để tên cổng hiện trọn (K-260101-393). Loa vẫn đọc câu đầy đủ. */
export const villageObjectiveShort = (gateName: string | undefined) => (gateName ? `Lối sáng tới cổng ${gateName}` : undefined);
