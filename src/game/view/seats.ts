// Ghế trong ván đội (TECH-101 T7): màu theo ghế, số ghế = chỗ trong sim + 1, và đếm GHẾ CÒN GIỮ (`PartyInfo.party[i] >= 0`).
// Bé vắng dưới 150 giây vẫn là ghế còn giữ; bé đã rời hẳn thành −1 (`forgetLeft`).

/** 6 màu ghế (PARTY-101-4-6 mục 1). 3 màu đầu giữ nguyên bản cũ. */
export const SEAT_CSS = ['#2DE2FF', '#FF7AB8', '#B8FF3C', '#FFFFFF', '#3F7DFF', '#12A577'] as const;
export const SEAT_COLORS = [0x2de2ff, 0xff7ab8, 0xb8ff3c, 0xffffff, 0x3f7dff, 0x12a577] as const;

export const heldCount = (party: readonly number[]) => party.filter((ls) => ls >= 0).length;
/** Từ 4 ghế còn giữ thì dùng mẫu 4–6 (HUD 6, thẻ viên thuốc); còn lại như đội 3. */
export const bigParty = (party: readonly number[]) => heldCount(party) > 3;
/** Bé ở chỗ `seat` đã rời hẳn: không vẽ thẻ, ô, chấm. */
export const leftSeat = (party: readonly number[], seat: number) => (party[seat] ?? 0) < 0;

/** Ô HUD 6 theo thứ tự vẽ: mình, các bạn còn giữ ghế theo số ghế, rồi bé đang chờ (`seat` null = chưa có số). */
export function hud6Tiles(party: readonly number[], myLan: number, members: readonly { seat: number }[]): { lan: number; seat: number | null }[] {
  const mySeat = party.indexOf(myLan);
  // Bạn không còn trong phòng (tin rời đến trước khi `forgetLeft` ghi −1) cũng không có ô.
  const mates = party.map((lan, seat) => ({ lan, seat })).filter((t) => t.lan !== myLan && members.some((m) => m.seat === t.lan));
  const waiting = members.filter((m) => m.seat !== myLan && !party.includes(m.seat)).map((m) => m.seat).sort((a, b) => a - b);
  return [{ lan: myLan, seat: mySeat < 0 ? null : mySeat }, ...mates, ...waiting.map((lan) => ({ lan, seat: null }))].slice(0, 6);
}
