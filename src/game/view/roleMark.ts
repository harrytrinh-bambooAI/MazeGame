// E2-9 (AC-E2-9-11): dấu vai của MÌNH trong ván nhiệm vụ đội. Bảng 4 vai ở `party/roleBadge.ts`. Chỉ đọc sim.
import { ROLE_MARKS } from '@/party/roleBadge';
import { isComplete, seatHasRole } from '@/sim/quests';
import type { World } from '@/sim/world';

/** Vai của ghế `seat` ở bước `role` đang chạy (cờ coopQuests bật, ≥ 2 bé, chưa hạ dạng một người); giao vai theo Q6 (`seatHasRole` + `coopRoles`); không có thì null. */
export function roleMarkOf(w: World, seat: number): { role: string; frame: string; label: string } | null {
  if (!w.coopQuests || w.heroes.length < 2) return null;
  for (const q of w.quests) {
    if (q.templateId !== 'st_role' || isComplete(q) || q.vals?.['solo'] || w.stageLocked(q)) continue;
    const role = String(w.level.spawns.find((s) => s.questId === q.id)?.data?.['role'] ?? '');
    const m = ROLE_MARKS[role as keyof typeof ROLE_MARKS];
    if (m && seatHasRole(role, w.coopRoles(q), w.heroes.length, seat)) return { role, ...m };
  }
  return null;
}
