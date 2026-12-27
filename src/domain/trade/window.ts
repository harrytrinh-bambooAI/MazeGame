// Máy trạng thái cửa sổ giao dịch (PD-478, LAN-SOCIAL §6.3): pha chỉnh → khóa ✔ → (cả hai khóa) đếm → hết giờ thì mới giữ chỗ.
// Thuần: không đồng hồ, không mạng. Người gọi (TradeEngine, SOC-3) đếm 10 s rồi mới gọi `windowSettle`; chưa gọi thì chưa có gì rời bản lưu ai
// (giữ chỗ = lệnh trade.prepare, 2 pha như cũ), nên hủy/rớt mạng trước đó không cần hoàn gì.
import { TRADE_MAX_GOLD, TRADE_MAX_ITEMS } from './trade';

export interface WindowSide {
  /** Khóa món đã đặt (id bản lưu của chính bên đó). */
  items: string[];
  gold: number;
  locked: boolean;
}
export interface TradeWindow {
  sides: [WindowSide, WindowSide];
  /** Cả hai đã khóa → đang đếm ngược. */
  counting: boolean;
  /** `drop` = rớt mạng / host rớt → hủy cả giao dịch; undefined = còn mở. */
  closed?: 'drop';
}
export type WindowResult = { ok: true; w: TradeWindow } | { ok: false; code: string };

export const newWindow = (): TradeWindow => ({ sides: [{ items: [], gold: 0, locked: false }, { items: [], gold: 0, locked: false }], counting: false });

const other = (i: 0 | 1): 0 | 1 => (i === 0 ? 1 : 0);
const err = (code: string): WindowResult => ({ ok: false, code });
const setSide = (w: TradeWindow, i: 0 | 1, s: WindowSide): TradeWindow => ({ ...w, sides: i === 0 ? [s, w.sides[1]] : [w.sides[0], s] });

/** Một bên sửa phần của mình: bị từ chối nếu mình đã khóa; sửa xong thì xóa ✔ của bên kia và dừng đếm (AC-SOC-4-18/19). */
function edit(w: TradeWindow, i: 0 | 1, change: (s: WindowSide) => WindowSide | string): WindowResult {
  if (w.closed) return err('CLOSED');
  if (w.sides[i].locked) return err('LOCKED_SIDE');
  const s = change(w.sides[i]);
  if (typeof s === 'string') return err(s);
  const o = other(i);
  const next = setSide(w, i, s);
  return { ok: true, w: { ...setSide(next, o, { ...next.sides[o], locked: false }), counting: false } };
}

/** Đặt một món. `why` = kết quả `whyNotTradable` của món (mặc / khóa ⭐ / nhiệm vụ / pet / đang giữ): khác null thì từ chối (AC-SOC-4-7..9). */
export function windowPut(w: TradeWindow, i: 0 | 1, itemId: string, why: string | null): WindowResult {
  return edit(w, i, (s) => {
    if (why) return why;
    if (s.items.includes(itemId)) return 'DUPLICATE';
    if (s.items.length >= TRADE_MAX_ITEMS) return 'FULL';
    return { ...s, items: [...s.items, itemId] };
  });
}

export function windowTake(w: TradeWindow, i: 0 | 1, itemId: string): WindowResult {
  return edit(w, i, (s) => (s.items.includes(itemId) ? { ...s, items: s.items.filter((x) => x !== itemId) } : 'NOT_PUT'));
}

/** Đổi vàng: số nguyên 0..999 999 và ≤ vàng khả dụng (`character.gold`, đã không gồm escrowGold) — AC-SOC-4-10. */
export function windowGold(w: TradeWindow, i: 0 | 1, gold: number, available: number): WindowResult {
  return edit(w, i, (s) => {
    if (!Number.isInteger(gold) || gold < 0 || gold > TRADE_MAX_GOLD) return 'BAD_GOLD';
    if (gold > Math.max(0, available)) return 'NO_GOLD';
    return { ...s, gold };
  });
}

/** ✔ Xác nhận = khóa phần của mình. Giao dịch rỗng (cả hai bên không đồ không vàng) không khóa được. Cả hai khóa → bắt đầu đếm MỘT lần (AC-SOC-4-20). */
export function windowConfirm(w: TradeWindow, i: 0 | 1): WindowResult {
  if (w.closed) return err('CLOSED');
  if (w.sides[i].locked) return { ok: true, w };
  const empty = w.sides.every((s) => s.items.length === 0 && s.gold === 0);
  if (empty) return err('EMPTY');
  const next = setSide(w, i, { ...w.sides[i], locked: true });
  return { ok: true, w: { ...next, counting: next.sides[0].locked && next.sides[1].locked } };
}

/** ✖ Hủy: đang đếm → dừng đếm, mở khóa CẢ HAI (phải ✔ lại từ đầu, AC-SOC-4-17); chưa đếm → chỉ mở khóa bên bấm. */
export function windowCancel(w: TradeWindow, i: 0 | 1): WindowResult {
  if (w.closed) return err('CLOSED');
  if (w.counting) return { ok: true, w: { ...w, counting: false, sides: [{ ...w.sides[0], locked: false }, { ...w.sides[1], locked: false }] } };
  return { ok: true, w: setSide(w, i, { ...w.sides[i], locked: false }) };
}

/** Rớt mạng / chủ phòng rớt ở bất kỳ pha trước giữ chỗ: hủy cả giao dịch, không có gì để hoàn (AC-SOC-4-21..23). */
export function windowDrop(): TradeWindow {
  return { sides: [{ items: [], gold: 0, locked: false }, { items: [], gold: 0, locked: false }], counting: false, closed: 'drop' };
}

/** Hết 10 s không ai hủy: trả phần mỗi bên để chạy `trade.prepare`; chưa đủ điều kiện (chưa đếm / đã đóng) thì null. */
export function windowSettle(w: TradeWindow): [WindowSide, WindowSide] | null {
  return w.counting && !w.closed && w.sides[0].locked && w.sides[1].locked ? w.sides : null;
}
