// Thuần (không Phaser) để bài đơn vị chạy được.

/** Ván tới 3 chỗ dùng 3 màu đầu của `SEAT_COLORS`. */
const COLORS = 3;

/**
 * Màu + số của chỗ sim `i` theo GHẾ PHÒNG (`party[i]`): bé đi cùng ván kế giữ màu, số dù bạn ghế thấp hơn vắng (AC-101-6-10).
 * Hai ghế trùng màu (phòng hơn 3 bé) hoặc chỗ của bé đã rời: theo chỗ sim.
 * Ván có hơn 3 chỗ: luôn theo chỗ sim (6 màu, số 1–6 của PARTY-101), kể cả khi đội đã về ≤ 3.
 * Trả chỉ số vào `SEAT_COLORS`: đây là nguồn màu duy nhất trong ván.
 */
export function lookSeat(party: readonly number[], i: number): number {
  if (party.length > COLORS) return i;
  const live = party.filter((s) => s >= 0);
  const seat = party[i] ?? -1;
  return seat >= 0 && new Set(live.map((s) => s % COLORS)).size === live.length ? seat % COLORS : i;
}
