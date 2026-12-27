// Bảng nhân vật (IN-32): chạm khung nhân vật trên HUD → mở bảng (3 ô chiêu + chỉ số). Cầu nối game (HudScene) ↔ ui (charPanel.tsx),
// giống questBoardApi. `onClose` do HudScene truyền để tiếp tục ván + áp chiêu mới.
let on: { onClose: () => void } | null = null;
const subs = new Set<() => void>();

export const charPanel = {
  isOpen: (): boolean => !!on,
  open(onClose: () => void) {
    if (on) return;
    on = { onClose };
    subs.forEach((f) => f());
  },
  close() {
    if (!on) return;
    const cur = on;
    on = null;
    cur.onClose();
    subs.forEach((f) => f());
  },
  subscribe(f: () => void) {
    subs.add(f);
    return () => void subs.delete(f);
  },
};
