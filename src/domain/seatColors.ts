// Màu và số ghế của đội (PARTY-101-4-6 mục 1): một chỗ định nghĩa cho cả ván (game) lẫn sảnh, màn kết quả, Thẻ Đội (ui).

/** 6 màu ghế. 3 màu đầu giữ nguyên bản cũ. */
export const SEAT_CSS = ['#2DE2FF', '#FF7AB8', '#B8FF3C', '#FFFFFF', '#3F7DFF', '#12A577'] as const;
export const SEAT_COLORS = [0x2de2ff, 0xff7ab8, 0xb8ff3c, 0xffffff, 0x3f7dff, 0x12a577] as const;

/**
 * Ghế (0–5) của bé ở chỗ phòng `lan` khi vẽ ngoài ván. `order` = chỗ phòng theo ghế của ván vừa chơi (`PartyInfo.party`):
 * bé không có trong đó (đang chờ) → null. Chưa có ván (sảnh) → thứ tự theo chỗ phòng, đúng cách ván kế xếp ghế.
 */
export function seatOf(order: readonly number[] | undefined, members: readonly number[], lan: number): number | null {
  const i = (order ?? [...members].sort((a, b) => a - b)).indexOf(lan);
  return i < 0 ? null : i;
}

/**
 * Màu + số (0–5) của chỗ sim `i` trong ván: theo GHẾ PHÒNG (`look[i]`, xem `PartyContext.lookParty`), mọi cỡ phòng, không đổi khi bạn vào / rời.
 * `look` rỗng (phòng có máy bản cũ): theo chỗ sim, để hai máy tô giống nhau. Đây là nguồn màu duy nhất của ván.
 */
export function lookSeat(look: readonly number[], i: number): number {
  const s = look[i];
  return s !== undefined && s >= 0 && s < SEAT_CSS.length ? s : i;
}
