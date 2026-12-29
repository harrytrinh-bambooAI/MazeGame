// E1-6 · save 0.9.2: cờ `tal:<nghề>:<nút>` của 30 nút cũ vẫn hợp lệ trên cây 20 nút, điểm đã tiêu không đổi, không hoàn điểm (AC-E1-6-2 / §6.3; `earned` thuộc E2-1).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { talentFlag, talentOwned, talentSpend, talentTreeOf } from './talents';

const content = getContent();

describe('E1-6 · save cũ trên cây mới', () => {
  it('Lối trọn T1-T3 của save 0.9.2: spent 3, left 5, nút đã mua còn đủ; nút mới chưa ai có', () => {
    const flags = Object.fromEntries([1, 2, 3].map((i) => [talentFlag('guardian', `khien_day_len.t${i}`), true as const]));
    const owned = talentOwned(content, 'guardian', flags);
    expect([...owned].sort()).toEqual(['khien_day_len.t0', 'khien_day_len.t1', 'khien_day_len.t2', 'khien_day_len.t3']);
    const s = talentSpend(content, talentTreeOf(content, 'guardian')!, owned, 30, flags);
    expect([s.spent, s.left]).toEqual([3, 5]);
  });
  it('khoá cờ vẫn là tal:<nghề>:<nút> (B2: cờ nằm trong CharacterRecord.flags từng bé, không đổi khoá ở E1-6)', () => {
    expect(talentFlag('mage', 'set_nhay.t1')).toBe('tal:mage:set_nhay.t1');
  });
});
