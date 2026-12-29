// K-251229-361 · luật 14 + B-350: thẻ tên của các bé đứng sát nhau không được chồng chữ (AC-092-12, đội 6 bé ở làng).
import { describe, expect, it } from 'vitest';
import { spreadTags } from './tagSpread';

const H = 20;
const lifted = (xs: number[], w = 60) => {
  const lift = spreadTags(xs.map((x) => ({ x, w })), H);
  return xs.map((x, i) => ({ l: x - w / 2, r: x + w / 2, y: -lift[i]! }));
};
const overlaps = (r: { l: number; r: number; y: number }[]) => {
  let n = 0;
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (Math.min(r[i]!.r, r[j]!.r) > Math.max(r[i]!.l, r[j]!.l) && Math.abs(r[i]!.y - r[j]!.y) < H) n++;
  return n;
};

describe('spreadTags', () => {
  it('6 bé đứng chồng đúng một chỗ: không cặp nào chồng, chỗ thấp nhất ở dưới', () => {
    const lift = spreadTags(Array.from({ length: 6 }, () => ({ x: 100, w: 60 })), H);
    expect(lift).toEqual([0, 20, 40, 60, 80, 100]);
    expect(overlaps(lifted([100, 100, 100, 100, 100, 100]))).toBe(0);
  });
  it('đứng sát (lệch 20 px, thẻ rộng 60): vẫn không chồng', () => {
    expect(overlaps(lifted([100, 120, 140, 160, 180, 200]))).toBe(0);
  });
  it('đứng xa nhau: không nâng thẻ nào', () => {
    expect(spreadTags([{ x: 0, w: 60 }, { x: 200, w: 60 }, { x: 400, w: 60 }], H)).toEqual([0, 0, 0]);
  });
  it('thẻ thứ ba rảnh chỗ thì rơi về hàng dưới (không nâng thừa)', () => {
    expect(spreadTags([{ x: 0, w: 60 }, { x: 30, w: 60 }, { x: 300, w: 60 }], H)).toEqual([0, 20, 0]);
  });
  it('xếp dọc cách nhau 48 px (thẻ cao 20): thẻ không chồng sẵn nên không nâng', () => {
    expect(spreadTags([{ x: 100, w: 60, y: 0 }, { x: 100, w: 60, y: 48 }, { x: 100, w: 60, y: 96 }], H)).toEqual([0, 0, 0]);
    expect(spreadTags([{ x: 100, w: 60, y: 0 }, { x: 100, w: 60, y: 10 }], H)).toEqual([0, 40]);
  });
  it('tất định: cùng đầu vào cho cùng kết quả; không đổi đầu vào', () => {
    const t = [{ x: 5, w: 40 }, { x: 9, w: 40 }];
    const a = spreadTags(t, H);
    expect(spreadTags(t, H)).toEqual(a);
    expect(t).toEqual([{ x: 5, w: 40 }, { x: 9, w: 40 }]);
  });
});

describe('spreadTags: toạ độ thật 6 bé ở làng seed p6 (Ben e008d4d6, TILE 64)', () => {
  const pos = [[864, 736], [892.8, 736], [835.2, 736], [864, 672], [864, 800], [928, 736]] as const;
  it('thẻ rộng 61 px, cao 34 px: không cặp nào chồng', () => {
    const tags = pos.map(([x, y]) => ({ x: x + 10, w: 61, y: y - 100 }));
    const lift = spreadTags(tags, 34);
    for (let i = 0; i < 6; i++)
      for (let j = i + 1; j < 6; j++) {
        const dx = Math.abs(tags[i]!.x - tags[j]!.x);
        const dy = Math.abs(tags[i]!.y - lift[i]! - (tags[j]!.y - lift[j]!));
        expect(dx >= 61 || dy >= 24, `${i}/${j}`).toBe(true);
      }
  });
});
