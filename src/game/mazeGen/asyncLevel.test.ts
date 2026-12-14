import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { resolveLevel } from '@/sim/resolveLevel';
import { lastGenTiming, prefetchLevel, takePrefetched } from './asyncLevel';

describe('US-MAZE-07 dựng màn khi không có Web Worker', () => {
  it('không có Worker → dựng đồng bộ, kết quả = resolveLevel; lấy sẵn được đúng một lần', async () => {
    expect(typeof Worker).toBe('undefined'); // vitest node
    const content = getContent();
    const a = { levelId: 'gen:mist_swamp:fb', playerLevel: 12, partyN: 1 };
    const r = await prefetchLevel(content, a);
    expect(r).toEqual(resolveLevel(content, a.levelId, 12));
    expect(lastGenTiming()).toMatchObject({ levelId: a.levelId, via: 'sync', workerMs: 0 });
    expect(takePrefetched(a)).toBe(r);
    expect(takePrefetched(a)).toBeNull();
  });
  it('làng không giữ sẵn (cần thông tin người chơi)', async () => {
    const a = { levelId: 'village', playerLevel: 1, partyN: 1 };
    await prefetchLevel(getContent(), a);
    expect(takePrefetched(a)).toBeNull();
  });
});
