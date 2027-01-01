// TECH-101 T8: chấm số ghế và màu ghế cho sảnh, màn kết quả, Thẻ Đội đội 4–6 (mẫu PARTY-101-4-6). Màu lấy từ bảng ghế dùng chung với ván.
import { SEAT_CSS } from '@/domain/seatColors';
import './partyScreens.css';

/** Đặt `--st` (màu ghế `seat` 0–5) cho một ô; null (bé chờ chưa có ghế) → xám. */
export const seatStyle = (seat: number | null) => ({ '--st': seat === null ? '#9AA0C4' : SEAT_CSS[seat] });

export function SeatNo({ seat }: { seat: number | null }) {
  return seat === null ? null : (
    <i class="seat-no" aria-hidden="true">
      {seat + 1}
    </i>
  );
}
