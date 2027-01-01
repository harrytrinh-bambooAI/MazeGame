// K-260101-147 (TC 6-10-16): màu, số của bé theo ghế phòng, không đổi khi bạn ghế thấp hơn vắng.
import { describe, expect, it } from 'vitest';
import { lookSeat } from '@/game/view/seatLook';

const looks = (party: number[]) => party.map((_, i) => lookSeat(party, i));

describe('lookSeat', () => {
  it('đủ đội: như chỗ sim', () => expect(looks([0, 1, 2])).toEqual([0, 1, 2]));
  it('bé ghế 2 vắng: bé ghế 3 vẫn màu, số 3', () => expect(looks([0, 2])).toEqual([0, 2]));
  it('bé vào bằng ↩ (xếp cuối): mỗi bé giữ ghế, không trùng', () => expect(looks([0, 2, 1])).toEqual([0, 2, 1]));
  it('ghế phòng trùng màu (phòng hơn 3 bé): theo chỗ sim, không trùng', () => expect(looks([0, 3, 4])).toEqual([0, 1, 2]));
  it('có máy bản cũ (`lookParty` rỗng): theo chỗ sim như máy cũ tô', () => expect(lookSeat([], 1)).toBe(1));
  it('bé đã rời (ghế -1): các bé còn lại không đổi', () => expect(looks([0, -1, 2])).toEqual([0, 1, 2]));
  it('ván hơn 3 chỗ: theo chỗ sim (6 màu), kể cả khi đội đã về ≤ 3', () => {
    expect(looks([5, 4, 3, 2, 1, 0])).toEqual([0, 1, 2, 3, 4, 5]);
    expect(looks([-1, 1, 2, 3])).toEqual([0, 1, 2, 3]);
  });
  it('ghế phòng số lớn không trùng màu: trả chỉ số trong ba màu đầu', () => expect(looks([0, 4])).toEqual([0, 1]));
});
