// Lô 2 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven: phần thưởng/cờ của Mỏ Pha Lê đi qua lệnh domain reward.claim.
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

describe('Mỏ Pha Lê · thưởng (Lô 2)', () => {
  it('TC-M4MINE-18-1 thanh tẩy Cua Xe Khoan: đặt cờ boss:crystal_crab, mở vùng kế (lối đi tiếp)', async () => {
    const { svc, charId } = await setup();
    const r = await svc.dispatch<R>(claim(charId, { kind: 'boss', key: 'l2:crab', bossId: 'crystal_crab', regionId: 'crystal_mine', level: 20 }));
    expect(r.ok).toBe(true);
    const c = svc.view(charId)!.character;
    expect(c.flags['boss:crystal_crab']).toBe(true);
    // US-M4X-02: vùng kế mở khi tới lối thoát + xác nhận rời.
    await svc.dispatch({ type: 'region.leave', charId, requestId: newRequestId(), confirm: true });
    expect(svc.view(charId)!.character.unlockedRegions).toContain('mist_swamp');
  });

  it('TC-M4MINE-19-1 / TC-M4MINE-19-3 thưởng Tìm chìa ở Mỏ: Trung bình ×1,0, Rất khó ×1,5 (EXP)', async () => {
    const { svc, charId } = await setup();
    const exp: Record<string, number> = {};
    for (const difficulty of ['medium', 'very_hard']) {
      const r = await svc.dispatch<R>(claim(charId, { kind: 'quest', key: `l2:fk:${difficulty}`, templateId: 'find_key', difficulty, regionId: 'crystal_mine', level: 15 }));
      expect(r.ok).toBe(true);
      if (r.ok) exp[difficulty] = r.value.exp;
    }
    expect(exp['medium']).toBeGreaterThan(0);
    expect(exp['very_hard']! / exp['medium']!).toBeCloseTo(1.5, 1);
  });

  it('TC-M4MINE-22-2 thưởng cố định nhiệm vụ cốt truyện Mỏ (MQ03-01) chỉ nhận 1 lần', async () => {
    const { svc, charId } = await setup();
    const mains = getContent().story.quests.filter((q) => q.kind === 'main').map((q) => q.id);
    for (const id of mains.slice(0, mains.indexOf('MQ03-01'))) await svc.dispatch(claim(charId, { kind: 'story', key: `story:${id}`, storyId: id }));
    const src = { kind: 'story', key: 'story:MQ03-01', storyId: 'MQ03-01' };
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
