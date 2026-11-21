import { describe, expect, it } from 'vitest';
import { parseInsets, sameInsets } from './safeArea';

describe('vùng an toàn: cú pháp ghi đè ?sa=t,r,b,l', () => {
  it('đủ 4 cạnh, thiếu cạnh = 0, một số = cả bốn', () => {
    expect(parseInsets('0,47,21,47')).toEqual({ t: 0, r: 47, b: 21, l: 47 });
    expect(parseInsets('0,59')).toEqual({ t: 0, r: 59, b: 0, l: 0 });
    expect(parseInsets('20')).toEqual({ t: 20, r: 20, b: 20, l: 20 });
    expect(parseInsets('0 48 0 24')).toEqual({ t: 0, r: 48, b: 0, l: 24 });
  });
  it('sai cú pháp → null', () => {
    for (const s of [null, '', 'a,b', '1,2,3,4,5', '-3,0,0,0']) expect(parseInsets(s)).toBeNull();
  });
  it('so sánh', () => {
    expect(sameInsets({ t: 0, r: 1, b: 2, l: 3 }, { t: 0, r: 1, b: 2, l: 3 })).toBe(true);
    expect(sameInsets({ t: 0, r: 1, b: 2, l: 3 }, { t: 0, r: 3, b: 2, l: 1 })).toBe(false);
  });
});
