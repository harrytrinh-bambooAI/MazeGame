// Helen · TC-091 R2 · cấu hình PHÁT HÀNH thật (live=true, t4Live=false): kỳ vọng mới T4 KHOÁ. CHỈ ĐO.
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { masteryFlag } from '@/domain/character/mastery';
import { storyFlag } from '@/domain/story/story';
import { talentBuyCheck, talentFlag, talentOwned, talentSpend, talentTreeOf, talentMaxTier } from '@/domain/character/talents';
import { engineParamsAt } from '@/domain/character/mastery';

const c = getContent();
const CL: [ClassId, string][] = [['guardian', 'khien_day_len'], ['mage', 'set_nhay'], ['ranger', 'dau_chong']];
type F = Record<string, true>;
const done = (cls: string, ...lv: number[]): F => Object.fromEntries(lv.map((x) => [storyFlag(`TL-${cls}-${x}`), true as const]));
const own = (cls: string, L: string, ...t: number[]): F => Object.fromEntries(t.map((x) => [talentFlag(cls as ClassId, `${L}.t${x}`), true as const]));

describe('R2 cấu hình phát hành', () => {
  it('cờ thật', () => { console.log('R2FLAG', c.talents.live, c.talents.t4Live, talentMaxTier(c)); expect([c.talents.live, c.talents.t4Live]).toEqual([true, false]); });
  for (const [cls, L] of CL) {
    it(`${cls}: 7-4/7-7/7-11 với T4 khoá`, () => {
      const f = { ...done(cls, 10, 20, 30, 40) };
      for (const t of [2, 3, 4]) console.log('R2', cls, 'T' + t, 'chưa mua tầng trước →', JSON.stringify(talentBuyCheck(c, cls, `${L}.t${t}`, 40, f)));
      expect(talentBuyCheck(c, cls, `${L}.t1`, 40, f).ok).toBe(true);
      const all = { ...f, ...own(cls, L, 1, 2, 3) };
      const t4 = talentBuyCheck(c, cls, `${L}.t4`, 40, all);
      const t4early = talentBuyCheck(c, cls, `${L}.t4`, 35, { ...all, [masteryFlag(cls, L, 4)]: true });
      console.log('R2', cls, 'T4 đủ cấp 40/Thử Lòng/T1-T3/điểm →', JSON.stringify(t4), '· cấp 35 + ⭐4 →', JSON.stringify(t4early));
      expect(t4.ok).toBe(false); expect(t4early.ok).toBe(false);
      const s = talentSpend(c, talentTreeOf(c, cls)!, talentOwned(c, cls, all), 40, all);
      console.log('R2', cls, 'đã mua T1-T3: tiêu', s.spent, 'còn', s.left, 'nút mua được:', s.nodes.filter((n) => n.state === 'open').length, 'T4 state:', s.nodes.find((n) => n.id.endsWith('.t4'))?.state);
      expect(s.nodes.filter((n) => n.state === 'open')).toEqual([]);
      // 7-8 mua lại cùng nút
      expect(talentBuyCheck(c, cls, `${L}.t1`, 40, all).ok).toBe(false);
      // T4 params đang dùng thế nào khi có ⭐ (engineParamsAt không kẹp)
      console.log('R2', cls, 'engineParamsAt T3 ⭐0 →', JSON.stringify(engineParamsAt(c, L, 3, 0)));
    });
  }
});
