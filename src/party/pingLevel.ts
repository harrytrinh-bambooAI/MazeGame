// Mức ping hiển thị (NET-PING-01): xanh < 80 ms, vàng 80–200, đỏ > 200; chưa biết (máy cũ / chưa đo) = "?". Thuần.
export type PingLevel = 'good' | 'fair' | 'bad' | 'unknown';

export function pingLevel(ms: number | undefined | null): PingLevel {
  if (ms === undefined || ms === null || !Number.isFinite(ms)) return 'unknown';
  return ms < 80 ? 'good' : ms <= 200 ? 'fair' : 'bad';
}

/** Số cột sóng sáng (0–3) theo mức. */
export const PING_BARS: Record<PingLevel, number> = { good: 3, fair: 2, bad: 1, unknown: 0 };
export const PING_COLORS: Record<PingLevel, string> = { good: '#46d36a', fair: '#ffc933', bad: '#ff4d4d', unknown: '#8a90b4' };
