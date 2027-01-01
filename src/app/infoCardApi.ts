// Thẻ thông tin bạn (US-SOC-2): chạm bạn trong ván chung (MazeScene) → mở thẻ (ui/infoCard.tsx). Cầu nối game ↔ ui, cùng kiểu charPanelApi.
// `lan` = chỗ của bạn trong phòng LAN (đích của iAsk), `cls/g` = hồ sơ lúc vào ván (hình chân dung khi thẻ còn đang tải).
export interface InfoCardTarget {
  lan: number;
  cls: string;
  g: 'm' | 'f';
  lk?: 'bo' | 'sua' | 'kem' | undefined;
}
let cur: InfoCardTarget | null = null;
const subs = new Set<() => void>();

export const infoCard = {
  current: (): InfoCardTarget | null => cur,
  open(t: InfoCardTarget) {
    cur = t;
    subs.forEach((f) => f());
  },
  close() {
    if (!cur) return;
    cur = null;
    subs.forEach((f) => f());
  },
  subscribe(f: () => void) {
    subs.add(f);
    return () => void subs.delete(f);
  },
};

/** Nhiều bạn đứng chồng (tổ 6, AC-092-14-3): danh sách ≤ 5 icon để chọn đúng một bạn rồi mở thẻ. Chỉ khi phiên bật `party6`. */
let pick: InfoCardTarget[] | null = null;
const pickSubs = new Set<() => void>();
export const friendPick = {
  current: (): InfoCardTarget[] | null => pick,
  open(l: InfoCardTarget[]) {
    pick = l;
    pickSubs.forEach((f) => f());
  },
  close() {
    if (!pick) return;
    pick = null;
    pickSubs.forEach((f) => f());
  },
  subscribe(f: () => void) {
    pickSubs.add(f);
    return () => void pickSubs.delete(f);
  },
};

/** Việc của hai nút trên thẻ: MỘT chỗ duy nhất để luồng mời tổ (K-223 / SOC-7) và cửa sổ giao dịch (SOC-6) cắm vào. Chưa cắm → nút xám. */
export const infoCardActions: { invite?: (lan: number) => void; trade?: (lan: number) => void } = {};
