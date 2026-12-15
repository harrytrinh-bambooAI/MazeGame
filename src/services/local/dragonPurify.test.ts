// Lô 7 (Docs/qa/AUTOMATION-PLAN.md) · TC-M4CASTLE-19-1 phần dịch vụ: thanh tẩy Rồng Vành Nhật Thực → cờ `boss:eclipse_dragon`.
// Phần sim (bossDefeated, lối thoát) ở src/sim/dragon.lot7.test.ts (services không import sim — check-boundaries).
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { bossFlag } from '@/domain/craft/craft';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

async function setup() {
  const svc = new LocalGameService(new MemoryStorage(), getContent(), { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'guardian', gender: 'female' });
  await svc.openCharacter(c.id);
  return { svc, charId: c.id };
}

describe('Lô 7 · thanh tẩy Rồng Vành Nhật Thực (dịch vụ)', () => {
  it('TC-M4CASTLE-19-1 · nhận thưởng boss: đặt cờ thanh tẩy boss:eclipse_dragon', async () => {
    const { svc, charId } = await setup();
    expect(bossFlag('eclipse_dragon')).toBe('boss:eclipse_dragon');
    expect(svc.view(charId)!.character.flags[bossFlag('eclipse_dragon')]).toBeFalsy();
    const r = await svc.dispatch({
      type: 'reward.claim', charId, requestId: newRequestId(),
      source: { kind: 'boss', key: 'run1:boss', bossId: 'eclipse_dragon', regionId: 'sun_moon_castle', level: 50 },
    });
    expect(r.ok).toBe(true);
    expect(svc.view(charId)!.character.flags[bossFlag('eclipse_dragon')]).toBe(true);
  });
});
