// Lô 6 (Docs/qa/AUTOMATION-PLAN.md) · TC-M4GEAR-19-x phần dịch vụ: thanh tẩy Hiệp Sĩ Máy → cờ + mở cổng vùng kế.
// Phần sim (bossDefeated, lối thoát, NPC làng) ở src/sim/knight.test.ts (services không import sim — check-boundaries).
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
const claimKnight = (charId: string, key = 'run1:boss') => ({
  type: 'reward.claim', charId, requestId: newRequestId(),
  source: { kind: 'boss', key, bossId: 'mech_knight', regionId: 'gear_citadel', level: 40 },
});

describe('Lô 6 · thanh tẩy Hiệp Sĩ Máy (dịch vụ)', () => {
  it('TC-M4GEAR-19-1 · nhận thưởng boss: đặt cờ thanh tẩy boss:mech_knight', async () => {
    const { svc, charId } = await setup();
    expect(svc.view(charId)!.character.flags[bossFlag('mech_knight')]).toBeFalsy();
    const r = await svc.dispatch(claimKnight(charId));
    expect(r.ok).toBe(true);
    expect(svc.view(charId)!.character.flags[bossFlag('mech_knight')]).toBe(true);
  });

  it('TC-M4GEAR-19-2 · thanh tẩy xong: cổng vùng kế (Lâu Đài Nhật Nguyệt) mở, giữ khi nhận trùng', async () => {
    const { svc, charId } = await setup();
    expect(svc.view(charId)!.character.unlockedRegions).not.toContain('sun_moon_castle');
    const r = await svc.dispatch<{ pendingRegion?: string }>(claimKnight(charId));
    expect(r.ok && r.value.pendingRegion).toBe('sun_moon_castle');
    // US-M4X-02: cổng mở vĩnh viễn khi tới lối thoát + xác nhận rời.
    await svc.dispatch({ type: 'region.leave', charId, requestId: newRequestId(), confirm: true });
    expect(svc.view(charId)!.character.unlockedRegions).toContain('sun_moon_castle');
    await svc.dispatch(claimKnight(charId, 'run2:boss'));
    expect(svc.view(charId)!.character.unlockedRegions).toContain('sun_moon_castle');
  });
});
