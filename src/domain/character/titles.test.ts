// K-260101-269 (AC-103N-4-7, PD-1067): danh hiệu đã được cấp cờ phải có ở Bộ sưu tập, không cộng chỉ số.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { HOLD_TITLE_FLAGS } from '../race';
import { achievementMods, earnedTitles, keepsakes } from './collection';

const flags = (...f: string[]) => ({ flags: Object.fromEntries(f.map((k) => [k, true as const])) });
/** Mọi cờ `title:*` game cấp được: từ dữ liệu nội dung và hai trò giữ. */
const GRANTED = [...new Set([...['story', 'questChains', 'coopQuests'].flatMap((n) => readFileSync(`src/content/data/${n}.json`, 'utf8').match(/title:[a-z_]+/g) ?? []), ...Object.values(HOLD_TITLE_FLAGS)])];

describe('danh hiệu ở Bộ sưu tập', () => {
  it('«Hai Đèn» → «Người Thắp Hai Đèn»', () => expect(earnedTitles(flags('title:giu_den')).map((t) => t.name)).toEqual(['Người Thắp Hai Đèn']));
  it('mọi cờ danh hiệu game cấp đều hiện đúng một lần', () => {
    expect(GRANTED.length).toBeGreaterThanOrEqual(5);
    for (const flag of GRANTED) {
      const c = flags(flag);
      const shown = [...keepsakes(getContent(), c).filter((x) => x.owned && x.id.startsWith('title:')), ...earnedTitles(c)];
      expect(shown.map((x) => x.id), flag).toEqual([flag]);
    }
  });
  it('chưa có thì không hiện; có cũng không cộng chỉ số', () => {
    expect(earnedTitles(flags())).toEqual([]);
    expect(achievementMods(getContent(), flags(...GRANTED.filter((f) => f !== 'title:nguoi_mo_loi')))).toEqual([]);
  });
});
