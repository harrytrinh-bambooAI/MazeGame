// K-260101-284 (N7, AC-103M-4-5, AC-103N-4-7, PD-1067): năm danh hiệu nhiệm vụ đội — Bộ sưu tập + dòng dưới tên bé, không cộng chỉ số; thẻ có hình.
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { coopCardArt } from '@/domain/story/journeyView';
import { achievementMods, COOP_TITLE_FLAGS, earnedTitles, keepsakes, titleOf } from './collection';

const flags = (...f: string[]) => ({ flags: Object.fromEntries(f.map((k) => [k, true as const])) });
const NAMES = {
  coop_forest: 'Người Thắp Hai Đèn',
  coop_mine: 'Người Dẫn Xe',
  coop_swamp: 'Người Nối Cầu',
  coop_citadel: 'Người Neo Tường',
  coop_castle: 'Người Xoay Gương',
} as const;

describe('danh hiệu nhiệm vụ đội', () => {
  for (const [quest, name] of Object.entries(NAMES) as [keyof typeof NAMES, string][]) {
    it(`${quest} → «${name}»: Bộ sưu tập + dưới tên bé, không cộng chỉ số`, () => {
      const c = flags(COOP_TITLE_FLAGS[quest]);
      expect(earnedTitles(c).map((t) => t.name)).toEqual([name]);
      expect(titleOf(c)).toBe(name);
      expect(achievementMods(getContent(), c)).toEqual([]);
      expect(keepsakes(getContent(), c).some((k) => k.id === COOP_TITLE_FLAGS[quest])).toBe(false);
    });
  }
  it('danh hiệu cũ vẫn đứng trước ở dòng dưới tên', () =>
    expect(titleOf(flags('title:giu_den', 'title:nguoi_mo_loi'))).toBe('Người Mở Lối'));
  it('nhiệm vụ đội đã có dữ liệu thì cấp đúng cờ danh hiệu trong bảng', () => {
    for (const q of getContent().coopQuests) expect(q.grants.flags, q.id).toContain(COOP_TITLE_FLAGS[q.id as keyof typeof NAMES]);
  });
  it('mỗi nhiệm vụ đội có hình thẻ thật', () => {
    for (const quest of Object.keys(NAMES)) expect(existsSync(`public/ui/modes/${coopCardArt(quest)}.webp`), quest).toBe(true);
  });
});
