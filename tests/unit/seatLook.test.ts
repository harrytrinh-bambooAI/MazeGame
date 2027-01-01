// K-260101-147 (TC 6-10-16): màu, số của bé theo ghế phòng, không đổi khi bạn ghế thấp hơn vắng.
import { describe, expect, it } from 'vitest';
import { lookSeat } from '@/game/view/seatLook';

const looks = (party: number[]) => party.map((_, i) => lookSeat(party, i));

describe('lookSeat', () => {
  it('đủ đội: như chỗ sim', () => expect(looks([0, 1, 2])).toEqual([0, 1, 2]));
  it('bé ghế 2 vắng: bé ghế 3 vẫn màu, số 3', () => expect(looks([0, 2])).toEqual([0, 2]));
  it('bé vào bằng ↩ (xếp cuối): mỗi bé giữ ghế, không trùng', () => expect(looks([0, 2, 1])).toEqual([0, 2, 1]));
  it('phòng hơn 3 bé: vẫn theo ghế phòng (Jarvis chốt L-7), không trùng', () => expect(looks([0, 3, 4])).toEqual([0, 3, 4]));
  it('có máy bản cũ (`lookParty` rỗng): theo chỗ sim như máy cũ tô', () => expect(lookSeat([], 1)).toBe(1));
  it('bé đã rời (ghế -1): các bé còn lại không đổi', () => expect(looks([0, -1, 2])).toEqual([0, 1, 2]));
  it('ván hơn 3 chỗ: theo ghế phòng (6 màu), có bé rời các bé khác không đổi', () => {
    expect(looks([5, 4, 3, 2, 1, 0])).toEqual([5, 4, 3, 2, 1, 0]);
    expect(looks([-1, 1, 2, 3])).toEqual([0, 1, 2, 3]);
  });
  it('ghế phòng số lớn: giữ đúng ghế', () => expect(looks([0, 4])).toEqual([0, 4]));
});
