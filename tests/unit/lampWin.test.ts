// US-102D-6 (thẻ Đ5): App xin thưởng đúng trò, lấy từ mã màn đang chơi.
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { holdLevelId } from '@/domain/race';

describe('holdWin', () => {
  it.each(['gate', 'lamp'] as const)('màn %s → lệnh thưởng mang đúng trò đó, kể cả ván đội đóng ngay sau đó', async (mode) => {
    const sent: unknown[] = [];
    const state = { levelId: holdLevelId('forest', 's', mode) as string | null, holdEnd: null as unknown };
    const app = {
      run: null,
      holdPaid: new Map(),
      party: {},
      endParty: () => (state.levelId = null),
      store: { get: () => state, set: (p: object) => Object.assign(state, p) },
      claim: async (source: unknown) => (sent.push(source), null),
      service: { backupNow: async () => {} },
    };
    await App.prototype.holdWin.call(app as unknown as App, 'run:hold-s-1:win', true);
    expect(sent).toEqual([{ kind: 'hold', mode, key: 'run:hold-s-1:win' }]);
  });
});
