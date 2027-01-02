// US-103G-30 (PD-1124, PD-1125): vai đội bằng icon ở sảnh + dòng gợi ý "2 giữ · 1 buff · 3 đánh". Chỉ suy từ nghề đã gửi; không chặn vào ván.
import './lobbyRoles.css';

type Role = 'hold' | 'hit' | 'buff' | 'pet';
const ICON: Record<Role, string> = { hold: '🛡', hit: '⚔️', buff: '🧪', pet: '🐾' };
const NAME: Record<Role, string> = { hold: 'Giữ Quái', hit: 'Gây Sát Thương', buff: 'Buff', pet: 'Thú' };
/** Vai theo nghề. Nghề lạ (máy bản mới hơn) thì không có icon. */
export const ROLE_OF: Record<string, Role> = { guardian: 'hold', ranger: 'hit', mage: 'hit', assassin: 'hit', alchemist: 'buff', beastmaster: 'pet' };
/** Đội hình gợi ý theo trần phòng đang mở. 🐾 không có ô. */
const PLAN: Record<number, Role[]> = {
  3: ['hold', 'buff', 'hit'],
  4: ['hold', 'buff', 'hit', 'hit'],
  5: ['hold', 'hold', 'buff', 'hit', 'hit'],
  6: ['hold', 'hold', 'buff', 'hit', 'hit', 'hit'],
};

/** Ô thứ n của một vai sáng khi đội có ≥ n bé vai đó; ✔ khi đủ 🛡, 🧪, ⚔️. */
export function roleHint(max: number, classes: readonly string[]) {
  const left: Record<string, number> = {};
  for (const c of classes) {
    const r = ROLE_OF[c];
    if (r) left[r] = (left[r] ?? 0) + 1;
  }
  const full = !!(left.hold && left.buff && left.hit);
  const slots = PLAN[Math.max(3, Math.min(6, max))]!.map((role) => {
    const on = (left[role] ?? 0) > 0;
    if (on) left[role]!--;
    return { role, on };
  });
  return { slots, full };
}

export function RoleIcon({ cls }: { cls: string }) {
  const r = ROLE_OF[cls];
  return r ? <span class="lb-role" data-testid="member-role" data-role={r} role="img" aria-label={NAME[r]}>{ICON[r]}</span> : null;
}

export function RoleHint({ max, classes }: { max: number; classes: readonly string[] }) {
  const { slots, full } = roleHint(max, classes);
  const label = `Đội hình gợi ý: ${slots.map((s) => `${NAME[s.role]}${s.on ? ' (đã có)' : ''}`).join(', ')}${full ? '. Đủ vai' : ''}`;
  return (
    <span class="lb-roles" data-testid="role-hint" data-full={full ? '1' : '0'} role="img" aria-label={label}>
      {slots.map((s, i) => (
        <i key={i} class={`lb-role-slot${s.on ? ' on' : ''}`} data-role={s.role} data-on={s.on ? '1' : '0'}>{ICON[s.role]}</i>
      ))}
      {full && <i class="lb-role-full" data-testid="role-hint-full">✔</i>}
    </span>
  );
}
