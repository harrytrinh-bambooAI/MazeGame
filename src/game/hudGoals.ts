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
}

/** Hàng icon mục tiêu chính: 🔑 giữ/cần → 🚪; boss ⚔️ → 🚪; làng 🌲⬆️; hết cửa khóa 🏁. */
export function goalIcons(s: GoalState): string {
  if (s.village) return '🌲 ⬆️';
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
