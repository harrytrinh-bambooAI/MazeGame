// TECH-101 T8: số ghế ngoài ván phải trùng số trong ván và trên Thẻ Đội (PARTY-101-4-6 mục 3, PD-968, PD-969).
import { describe, expect, it } from 'vitest';
import { SEAT_COLORS, SEAT_CSS, seatOf } from './seatColors';

describe('ghế', () => {
  it('6 màu, không lặp, hai dạng khớp nhau', () => {
    expect(new Set(SEAT_CSS).size).toBe(6);
    expect(SEAT_COLORS.map((c) => `#${c.toString(16).padStart(6, '0').toUpperCase()}`)).toEqual([...SEAT_CSS]);
  });
  it('ở sảnh (chưa có ván): số = thứ tự theo chỗ phòng', () => {
    expect(seatOf(undefined, [4, 0, 2], 0)).toBe(0);
    expect(seatOf(undefined, [4, 0, 2], 4)).toBe(2);
  });
  it('sau ván: theo chỗ trong ván vừa chơi, kể cả khi có bé đã rời (−1)', () => {
    expect(seatOf([2, -1, 0, 5], [0, 2, 5], 0)).toBe(2);
    expect(seatOf([2, -1, 0, 5], [0, 2, 5], 5)).toBe(3);
  });
  it('bé chờ chưa có ghế: không số', () => {
    expect(seatOf([0, 1], [0, 1, 3], 3)).toBeNull();
  });
});
