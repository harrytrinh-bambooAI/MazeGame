// US-092-6: AC-092-6-2 (gợi ý + dự phòng, hòa → Lối cũ), AC-092-6-6 (ánh xạ trong dữ liệu, mọi tổ hợp ra Lối hợp lệ của nghề), PD-526 (chưa có ánh xạ → không gợi ý).
import { buildContent, getContent, RAW_CONTENT } from '@/content';
import { describe, expect, it } from 'vitest';
import { hintSetOf, suggestLanes } from './laneHintModel';

const content = getContent();
const CLASSES = ['guardian', 'mage', 'ranger'] as const;

describe('Gợi Ý Lối', () => {
  it('AC-092-6-1 · mỗi nghề có đúng 3 biểu tượng 👥 💥 🛡 (không 🏃)', () => {
    for (const c of CLASSES) expect(hintSetOf(content, c)!.icons.sort()).toEqual(['👥', '💥', '🛡'].sort());
  });

  it('AC-092-6-6 · mọi tổ hợp 2 câu ra Lối hợp lệ của nghề, gợi ý + dự phòng = cả hai Lối của nghề', () => {
    for (const c of CLASSES) {
      const s = hintSetOf(content, c)!;
      const ids = s.lanes.map((l) => l.id).sort();
      for (const a of s.icons) for (const b of s.icons) {
        const r = suggestLanes(s, [a, b]);
        expect(r.pick.classId).toBe(c);
        expect([r.pick.id, ...r.alt.map((l) => l.id)].sort()).toEqual(ids);
      }
    }
  });

  it('PD-526 · điểm cao hơn thắng (Hộ vệ: 🛡🛡 → Khiên, 💥💥 → Giáo; Xạ thủ: 💥💥 → Dấu, 👥👥 → Hạ Một Nổ Nhiều)', () => {
    expect(suggestLanes(hintSetOf(content, 'guardian')!, ['🛡', '🛡']).pick.id).toBe('khien_day_len');
    expect(suggestLanes(hintSetOf(content, 'guardian')!, ['💥', '💥']).pick.id).toBe('giao_xuyen_nay');
    expect(suggestLanes(hintSetOf(content, 'ranger')!, ['💥', '💥']).pick.id).toBe('dau_chong');
    expect(suggestLanes(hintSetOf(content, 'ranger')!, ['👥', '👥']).pick.id).toBe('ha_mot_no_nhieu');
  });

  it('AC-092-6-2 · hòa điểm → Lối cũ (đứng đầu trong nghề) là gợi ý', () => {
    // Hộ vệ: 👥+💥 → Khiên 1+0 = 1, Giáo 1+2 = 3 (không hòa); 👥+🛡 → Khiên 3, Giáo 1. Dựng hòa bằng dữ liệu: cả hai Lối cùng điểm.
    const raw = structuredClone(RAW_CONTENT.engines) as { lanes: { classId: string; laneHints: Record<string, number> }[] };
    for (const l of raw.lanes) l.laneHints = { '👥': 1, '💥': 1, '🛡': 1 };
    const c = buildContent({ ...RAW_CONTENT, engines: raw });
    for (const cls of CLASSES) {
      const s = hintSetOf(c, cls)!;
      const first = s.lanes[0]!.id;
      for (const a of s.icons) for (const b of s.icons) expect(suggestLanes(s, [a, b]).pick.id).toBe(first);
    }
  });

  it('PD-526 · chưa có ánh xạ (thiếu laneHints) → không gợi ý gì', () => {
    const raw = structuredClone(RAW_CONTENT.engines) as { lanes: { classId: string; laneHints?: unknown }[] };
    delete raw.lanes.find((l) => l.classId === 'mage')!.laneHints;
    const c = buildContent({ ...RAW_CONTENT, engines: raw });
    expect(hintSetOf(c, 'mage')).toBeNull();
    expect(hintSetOf(c, 'guardian')).not.toBeNull();
  });
});

describe('Gợi Ý Lối · FC-092-6-5 quét mã màn', () => {
  it('không "Thử 3 phút", không ô nhập chữ, không dữ liệu cá nhân', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(new URL('./laneHint.tsx', import.meta.url), 'utf8');
    expect(src).not.toMatch(/Thử 3 phút|<input|<textarea|contentEditable|localStorage|\bname\b\s*[:=]/i);
  });
});
