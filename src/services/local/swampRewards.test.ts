// Lô 4 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven: thưởng/cờ của Đầm Lầy Sương đi qua lệnh domain reward.claim.
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

async function setup() {
  const svc = new LocalGameService(new MemoryStorage(), getContent(), { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'guardian', gender: 'female' });
  await svc.openCharacter(c.id);
  return { svc, charId: c.id };
}
const claim = (charId: string, source: object) => ({ type: 'reward.claim', charId, requestId: newRequestId(), source });
type R = { duplicate: boolean; exp: number; baseGold: number; unlockedRegion?: string };
const bossSrc = { kind: 'boss', key: 'l4:mush', bossId: 'giant_mushroom', regionId: 'mist_swamp', level: 30 };

describe('Đầm Lầy Sương · thưởng (Lô 4)', () => {
  it('TC-M4SWAMP-18-1 thanh tẩy Nấm Lò Phản Ứng: đặt cờ boss:giant_mushroom, mở vùng kế (Thành Cổ)', async () => {
    const { svc, charId } = await setup();
    const r = await svc.dispatch<R>(claim(charId, bossSrc));
    expect(r.ok).toBe(true);
    const c = svc.view(charId)!.character;
    expect(c.flags['boss:giant_mushroom']).toBe(true);
    // US-M4X-02: vùng kế mở khi tới lối thoát + xác nhận rời.
    await svc.dispatch({ type: 'region.leave', charId, requestId: newRequestId(), confirm: true });
    expect(svc.view(charId)!.character.unlockedRegions).toContain('gear_citadel');
  });

  it.each(['MQ05-01', 'MQ06-04'])('TC-M4SWAMP-23-2 thưởng cố định nhiệm vụ cốt truyện Đầm (%s) chỉ nhận 1 lần', async (storyId) => {
    const { svc, charId } = await setup();
    const mains = getContent().story.quests.filter((q) => q.kind === 'main').map((q) => q.id);
    for (const id of mains.slice(0, mains.indexOf(storyId))) await svc.dispatch(claim(charId, { kind: 'story', key: `story:${id}`, storyId: id }));
    const src = { kind: 'story', key: `story:${storyId}`, storyId };
    const first = await svc.dispatch<R>(claim(charId, src));
    expect(first.ok && first.value.duplicate).toBe(false);
    expect(first.ok && first.value.exp).toBeGreaterThan(0);
    const v1 = svc.view(charId)!.character;
    const before = { gold: v1.gold, exp: v1.exp, level: v1.level };
    const again = await svc.dispatch<R>(claim(charId, src));
    expect(again.ok && again.value.duplicate).toBe(true);
    const v2 = svc.view(charId)!.character;
    expect({ gold: v2.gold, exp: v2.exp, level: v2.level }).toEqual(before);
  });
});
