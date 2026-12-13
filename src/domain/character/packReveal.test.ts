import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import {
  CLASS_COLOR,
  PACK_REVEAL_FRAMES,
  PACK_REVEAL_MS,
  PACK_REVEAL_VARIANT,
  packRevealFor,
  revealLength,
  revealSteps,
} from './packReveal';

const c = getContent();
const CLASSES = ['guardian', 'ranger', 'mage'] as const;

describe('TC-M4X-32-1 · clip mở gói kỹ năng 0,8 s + icon Lõi Lục Giác (PD-428 TẠM A)', () => {
  it('3 nghề × 3 gói = 9 kỹ năng riêng, mỗi cái có icon trong icons_skills, màu theo nghề', () => {
    const ids = new Set<string>();
    for (const cls of CLASSES)
      for (const [i, unlock] of (['pack_1', 'pack_2', 'pack_3'] as const).entries()) {
        const r = packRevealFor(c, cls, unlock)!;
        expect(r).toMatchObject({ pack: i + 1, classId: cls, color: CLASS_COLOR[cls] });
        expect(existsSync(`art/icons/icons_skills/${r.skillId}.svg`)).toBe(true);
        ids.add(r.skillId);
      }
    expect(ids.size).toBe(9);
  });

  it('không phải gói (nhập môn, khác) → không phát clip', () => {
    expect(packRevealFor(c, 'mage', 'skill_k_intro')).toBeNull();
    expect(packRevealFor(c, 'mage', 'pack_9')).toBeNull();
  });

  it('mặc định là phương án A: lõi sáng → 6 mặt lục giác ráp lại → nở thành icon, đúng 0,8 s / 12 khung', () => {
    expect(PACK_REVEAL_VARIANT).toBe('A');
    const s = revealSteps();
    expect(s.map((x) => x.part)).toEqual(['core', 'face', 'face', 'face', 'face', 'face', 'face', 'icon']);
    expect(s.filter((x) => x.part === 'face').map((x) => x.index)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(revealLength(s)).toBeCloseTo(PACK_REVEAL_MS, 6);
    const frame = PACK_REVEAL_MS / PACK_REVEAL_FRAMES;
    for (const x of s) expect((x.at / frame) % 1).toBeCloseTo(0, 6); // mọi bước bắt đầu đúng biên khung
    // icon nở sau khi sáu mặt đã ráp
    const icon = s.find((x) => x.part === 'icon')!;
    expect(icon.at).toBeGreaterThanOrEqual(Math.max(...s.filter((x) => x.part === 'face').map((x) => x.at)));
  });

  it('đổi phương án không đụng UI: C = vòng sáng + icon trượt vào, vẫn ≤ 0,8 s; B tạm như A', () => {
    const cs = revealSteps('C');
    expect(cs.map((x) => x.part)).toEqual(['ring', 'icon']);
    expect(revealLength(cs)).toBeLessThanOrEqual(PACK_REVEAL_MS);
    expect(revealSteps('B')).toEqual(revealSteps('A'));
  });

  it('giảm chuyển động → icon tĩnh ngay, không clip (mọi phương án)', () => {
    for (const v of ['A', 'B', 'C'] as const) expect(revealSteps(v, true)).toEqual([{ at: 0, ms: 0, part: 'icon' }]);
    expect(revealLength(revealSteps('A', true))).toBe(0);
  });
});
