// IN-54: nút đội trưởng kick 👢 và thành viên rời đội 🚪 (bấm lần 1 → ✔/✖ xác nhận bằng icon, tự huỷ sau 4 s).
// TẠM: `kickMember` là lệnh của Justin (lõi mạng) — chưa có thì nút chỉ báo toast, không tự viết logic mạng.
import { useEffect, useState } from 'preact/hooks';
import type { LanSession } from '@/net/session';

type Kickable = LanSession & { kickMember?: (seat: number) => boolean };
export const kickMember = (s: LanSession, seat: number): boolean => (typeof (s as Kickable).kickMember === 'function' ? !!(s as Kickable).kickMember!(seat) : false);

export function ConfirmBtn({ icon, label, testid, cls = '', onYes }: { icon: string; label: string; testid: string; cls?: string; onYes: () => void }) {
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    if (!ask) return;
    const t = setTimeout(() => setAsk(false), 4000);
    return () => clearTimeout(t);
  }, [ask]);
  if (!ask)
    return (
      <button class={`party-ctl ${cls}`} data-nav data-testid={testid} aria-label={label} title={label} onClick={() => setAsk(true)}>
        {icon}
      </button>
    );
  return (
    <span class="party-ask" role="group" aria-label={`${label}?`}>
      <button class="party-ctl yes" data-nav data-testid={`${testid}-yes`} aria-label="Đồng ý" onClick={() => (setAsk(false), onYes())}>✔</button>
      <button class="party-ctl no" data-nav data-testid={`${testid}-no`} aria-label="Không" onClick={() => setAsk(false)}>✖</button>
    </span>
  );
}
