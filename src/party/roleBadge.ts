// US-103H: huy hiệu vai kết trận — bảng 4 vai và ai nhận huy hiệu nào. Thuần, chỉ đọc.
import type { COOP_ROLES } from '@/sim/quests';
import type { World } from '@/sim/world';
import type { TeamCardData } from './teamCard';

/** Bốn vai: khung hình của Dom (atlas `props_quest`) + chữ ngắn (cũng là câu đọc khi chạm huy hiệu). */
export const ROLE_MARKS: Record<(typeof COOP_ROLES)[number], { frame: string; label: string }> = {
  hold_door: { frame: 'role_hold_door', label: 'Giữ Cửa' },
  light: { frame: 'role_light', label: 'Thắp Đèn' },
  guide: { frame: 'role_guide', label: 'Dẫn Đường' },
  guard: { frame: 'role_guard', label: 'Canh Gác' },
};

/** US-103H: danh sách vai của ván đội ĐÃ TỪNG có ≥ 2 bé (ghế không bao giờ bị xoá khỏi `heroes`); không thì null. */
export function teamRoles(w: World): string[] | null {
  const q = w.coopQuests && w.heroes.length >= 2 ? w.quests.find((x) => x.templateId === 'st_role') : undefined;
  return q ? w.coopRoles(q) : null;
}

export interface RoleBadge {
  seat: number;
  /** Số + màu ghế (cùng nguồn với trong ván). */
  no: number;
  cls: string;
  g: 'm' | 'f';
  lk?: 'bo' | 'sua' | 'kem' | undefined;
  role: string;
  label: string;
  me: boolean;
}

/**
 * US-103H: một ô cho mỗi bé còn trong ván (bé rời hẳn: `party[ghế]` = -1), xếp theo số ghế.
 * Huy hiệu = vai ĐẦU TIÊN theo thứ tự bước được giao cho ghế (`seatHasRole`): vì số bé luôn > số ghế đang xét nên đó là `roles[ghế % số vai]`,
 * không phụ thuộc lúc vào, đổi đội trưởng hay ghế dùng lại → không phải nhớ hay gửi gì thêm.
 */
export function roleBadges(roles: readonly string[] | null | undefined, team: TeamCardData | undefined, mySeat: number): RoleBadge[] {
  if (!roles?.length || !team) return [];
  return team.heroes
    .filter((h) => (team.party?.[h.seat] ?? 0) >= 0)
    .flatMap((h) => {
      const role = roles[h.seat % roles.length]!;
      const m = ROLE_MARKS[role as keyof typeof ROLE_MARKS];
      return m ? [{ seat: h.seat, no: h.no ?? h.seat, cls: h.cls, g: h.g, ...(h.lk ? { lk: h.lk } : {}), role, label: m.label, me: h.seat === mySeat }] : [];
    })
    .sort((a, b) => a.no - b.no);
}
