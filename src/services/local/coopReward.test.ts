// K-251230-489 · PD-617 (thưởng quest đội theo cấp bé = hợp đồng Trung bình) + PD-616 (chỉ lần đầu, làm lại không cộng).
// Ghi chú: exp 40 / gold 39 trong coopQuests.json chỉ là chỗ giữ chỗ cho zod (cấp 5), không dùng khi trả thưởng.
import { getContent } from '@/content';
import { expToNext } from '@/domain/character/progression';
import { newRequestId } from '@/core/ids';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const content = getContent();
const f10 = (v: number) => Math.floor(v / 10) * 10;
/** Hợp đồng Trung bình cấp L (cùng công thức contractReward). */
function medium(L: number) {
  const r = content.quests.reward;
  const d = content.quests.difficulties.find((x) => x.id === 'medium')!;
  return {
    gold: Math.round(r.goldShare * f10((r.gold.a + r.gold.b * L + r.gold.c * L * L) * d.goldMul)),
    exp: Math.round(r.expShare * f10(r.expRate * expToNext(content.progression, L) * d.rewardMul)),
  };
}

async function setup() {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'guardian', gender: 'female' });
  await svc.openCharacter(c.id);
  return { svc, charId: c.id };
}
const claim = (charId: string) => ({ type: 'reward.claim', charId, requestId: newRequestId(), source: { kind: 'story', key: 'story:coop_forest', storyId: 'coop_forest' } });
type R = { duplicate: boolean; exp: number; baseGold: number; expCapped?: string };

async function levelTo(svc: LocalGameService, charId: string, lv: number) {
  for (let i = 0; i < 400 && svc.view(charId)!.character.level < lv; i++) await svc.dispatch({ type: 'dev.grant', charId, requestId: newRequestId(), exp: 50 });
  expect(svc.view(charId)!.character.level).toBe(lv);
}

describe('PD-617 thưởng quest đội theo cấp bé', () => {
  it('cấp 1: = hợp đồng Trung bình cấp 1', async () => {
    const { svc, charId } = await setup();
    const r = await svc.dispatch<R>(claim(charId));
    expect(r.ok && [r.value.exp, r.value.baseGold]).toEqual([medium(1).exp, medium(1).gold]);
  });
  it('cấp 5: = hợp đồng Trung bình cấp 5 (40 / 39)', async () => {
    const { svc, charId } = await setup();
    await levelTo(svc, charId, 5);
    const r = await svc.dispatch<R>(claim(charId));
    expect(r.ok && [r.value.exp, r.value.baseGold]).toEqual([medium(5).exp, medium(5).gold]);
    expect(medium(5)).toEqual({ exp: 40, gold: 39 });
  });
  it('cao hơn Rừng (cấp 11): EXP +1, vàng vẫn tính theo cận trên vùng', async () => {
    const { svc, charId } = await setup();
    await levelTo(svc, charId, 11);
    const r = await svc.dispatch<R>(claim(charId));
    expect(r.ok && [r.value.exp, r.value.baseGold, r.value.expCapped]).toEqual([1, medium(10).gold, 'region']);
  });
});

describe('PD-616 chỉ lần đầu', () => {
  it('làm lại: trả duplicate êm, không cộng EXP / vàng', async () => {
    const { svc, charId } = await setup();
    await svc.dispatch(claim(charId));
    const before = svc.view(charId)!.character;
    const again = await svc.dispatch<R>(claim(charId));
    expect(again).toMatchObject({ ok: true, value: { duplicate: true } });
    const after = svc.view(charId)!.character;
    expect([after.gold, after.exp, after.level]).toEqual([before.gold, before.exp, before.level]);
  });
});
