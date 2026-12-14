import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { resolveLevel } from '@/sim/resolveLevel';
import { dropPrefetched, lastGenTiming, prefetchedCount, prefetchLevel, prefetchThenLaunch, takePrefetched } from './asyncLevel';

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

describe('B14 · màn dựng sẵn không nằm lại khi cảnh bị huỷ / đổi màn', () => {
  const a = { levelId: 'gen:mist_swamp:fb', playerLevel: 12, partyN: 1 };
  it('lượt bị huỷ trước khi dựng xong (về màn chính / đổi màn) → không mở cảnh, bộ đệm rỗng', async () => {
    dropPrefetched();
    let launched = 0;
    await prefetchThenLaunch(getContent(), a, () => false, () => launched++);
    expect(launched).toBe(0);
    expect(prefetchedCount()).toBe(0);
    expect(takePrefetched(a)).toBeNull();
  });
  it('lượt còn hiệu lực → mở cảnh, cảnh lấy được màn đúng một lần', async () => {
    dropPrefetched();
    let launched = 0;
    await prefetchThenLaunch(getContent(), a, () => true, () => launched++);
    expect(launched).toBe(1);
    expect(prefetchedCount()).toBe(1);
    expect(takePrefetched(a)).not.toBeNull();
    expect(prefetchedCount()).toBe(0);
  });
  it('đã dựng sẵn nhưng cảnh chưa lấy mà bị huỷ → dropPrefetched() dọn hết', async () => {
    await prefetchLevel(getContent(), a);
    await prefetchLevel(getContent(), { ...a, partyN: 2 });
    expect(prefetchedCount()).toBe(2);
    dropPrefetched(a);
    expect(prefetchedCount()).toBe(1);
    dropPrefetched();
    expect(prefetchedCount()).toBe(0);
  });
});
