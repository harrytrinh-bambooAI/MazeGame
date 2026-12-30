// E2-9 (SPEC-093-D2 D7, DEVREADY-093-D2 AC-E2-9-11): dấu vai của MÌNH trong ván nhiệm vụ đội. Chỉ đọc sim; icon tạm (Dom chốt D7).
import { COOP_ROLES, isComplete, seatHasRole } from '@/sim/quests';
import type { World } from '@/sim/world';

export const ROLE_MARKS: Record<(typeof COOP_ROLES)[number], { icon: string; label: string }> = {
  hold_door: { icon: '✋', label: 'Giữ Cửa' },
  light: { icon: '💡', label: 'Thắp Đèn' },
  guide: { icon: '🚩', label: 'Dẫn Đường' },
  guard: { icon: '👀', label: 'Canh Gác' },
};

/** Vai của ghế `seat` ở bước `role` đang chạy (cờ coopQuests bật, ≥ 2 bé, chưa hạ dạng một người); giao vai theo Q6 (`seatHasRole` + `coopRoles`); không có thì null. */
export function roleMarkOf(w: World, seat: number): { role: string; icon: string; label: string } | null {
  if (!w.coopQuests || w.heroes.length < 2) return null;
  for (const q of w.quests) {
    if (q.templateId !== 'st_role' || isComplete(q) || q.vals?.['solo'] || w.stageLocked(q)) continue;
    const role = String(w.level.spawns.find((s) => s.questId === q.id)?.data?.['role'] ?? '');
    const m = ROLE_MARKS[role as keyof typeof ROLE_MARKS];
    if (m && seatHasRole(role, w.coopRoles(q), w.heroes.length, seat)) return { role, ...m };
  }
  return null;
}
