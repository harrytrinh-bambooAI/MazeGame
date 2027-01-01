// Thuần (không Phaser) để bài đơn vị chạy được.

/** Số màu chỗ (`SEAT_COLORS`). */
const COLORS = 3;

/**
 * Màu + số của chỗ sim `i` theo GHẾ PHÒNG (`party[i]`): bé đi cùng ván kế giữ màu, số dù bạn ghế thấp hơn vắng (AC-101-6-10).
 * Hai ghế trùng màu (phòng hơn 3 bé) hoặc chỗ của bé đã rời: theo chỗ sim.
 */
export function lookSeat(party: readonly number[], i: number): number {
  const live = party.filter((s) => s >= 0);
  const seat = party[i] ?? -1;
  return seat >= 0 && new Set(live.map((s) => s % COLORS)).size === live.length ? seat : i;
}
