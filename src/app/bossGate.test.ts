// TECH-103 K-260101-283: quà trùm gửi bù tới ngay trước tin thắng, cổng vùng kế vẫn mở.
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';

describe('quà trùm ngay trước tin kết ván', () => {
  it('completeLevel chờ lệnh thưởng trùm rồi mới chốt cổng', async () => {
    const leaveRegion = vi.fn(async () => {});
    const app = Object.assign(Object.create(App.prototype), {
      run: { exp: 0, gold: 0, defeated: 0, chests: 0, rescues: 0 },
      runGates: [] as string[],
      runStart: 0,
      party: { teamCard: () => null, info: { start: { level: 'gen:forest:x', seed: 's' } } },
      chainRuns: new Map(),
      chainDone: new Set(),
      store: { get: () => ({ levelId: 'gen:forest:x', charId: 'c' }), set: () => {} },
      content: { regionById: new Map(), storyById: new Map() },
      claim: async () => {
        for (let i = 0; i < 20; i++) await Promise.resolve(); // ghi xuống kho mất vài nhịp
        return { pendingRegion: 'village2', duplicate: true, exp: 0, gold: 0 };
      },
      endParty: () => {},
      leaveRegion,
      toast: () => {},
      telemetry: { endRun: () => {} },
      logs: { log: { event: () => {} } },
      service: { dispatch: async () => ({ ok: false }), backupNow: async () => {} },
      grantedKeys: () => new Set(),
      emitCharacter: () => {},
    }) as App;
    Object.defineProperty(app, 'character', { get: () => null });
    void app.bossDefeated({ bossId: 'b', key: 'k', regionId: 'forest', level: 5 }).catch(() => {}); // phần sau quà cần nội dung thật
    await app.completeLevel().catch(() => {}); // phần bảng kết quả sau cổng cần cả App, không thuộc bài này
    expect(leaveRegion).toHaveBeenCalledWith('c', true, ['village2']);
  });
});
