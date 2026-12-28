// US-090-10 · lệnh thưởng chuỗi Lời Nhắn qua dịch vụ cục bộ (reward.claim kind 'chain'): so với hàm thưởng hiện có, một lần, cosmetic L5.
import { getContent, type Content } from '@/content';
import { newRequestId } from '@/core/ids';
import { characterPower } from '@/domain/character/power';
import { keepsakes, titleOf } from '@/domain/character/collection';
import { characterStats } from '@/domain/items/equipment';
import { chainFlag } from '@/domain/quest/chain';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from './LocalGameService';

const base = getContent();
const live: Content = { ...base, questChains: { ...base.questChains, live: true } };
const offContent: Content = { ...base, questChains: { ...base.questChains, live: false } };

async function setup(content: Content, flags: string[] = []) {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'guardian', gender: 'female' });
  await svc.openCharacter(c.id);
  const ops = [...flags.filter((f) => f !== 'cheat:regions').map((flag) => ({ op: 'flag', flag })), ...(flags.includes('cheat:regions') ? [{ op: 'regions' }] : [])];
  if (ops.length) await svc.dispatch({ type: 'cheat.apply', charId: c.id, requestId: newRequestId(), ops });
  return { svc, charId: c.id };
}
const claim = (charId: string, source: object) => ({ type: 'reward.claim', charId, requestId: newRequestId(), source });
type R = { duplicate: boolean; exp: number; gold: number; items: unknown[] };

describe('lệnh thưởng chuỗi', () => {
  it('AC-090-10-11 · mỗi bước = 1 hợp đồng Trung bình của vùng đích theo hàm thưởng hiện có (đúng cấp tính thưởng)', async () => {
    for (const c of live.questChains.chains) {
      for (let step = 1; step <= 3; step++) {
        const a = await setup(live, ['story:MQ01-01', 'cheat:regions']);
        const b = await setup(live, ['story:MQ01-01', 'cheat:regions']);
        const step1 = c.steps[step - 1]!;
        for (let k = 1; k < step; k++) await a.svc.dispatch(claim(a.charId, { kind: 'chain', key: chainFlag(c.id, k), chainId: c.id, step: k }));
        const got = await a.svc.dispatch<R>(claim(a.charId, { kind: 'chain', key: chainFlag(c.id, step), chainId: c.id, step }));
        const want = await b.svc.dispatch<R>(claim(b.charId, { kind: 'quest', key: 'ref', templateId: step1.variant, difficulty: 'medium', regionId: c.region, level: c.reward.level }));
        expect(got.ok && want.ok, `${c.id}:${step}`).toBe(true);
        if (got.ok && want.ok) {
          expect(got.value.exp).toBe(want.value.exp);
          expect(got.value.gold).toBe(want.value.gold);
          expect(got.value.items).toHaveLength(0);
        }
      }
    }
  });

  it('Ben b301 #3 · cờ của chính bước đã có (nhưng khoá thưởng chưa ghi) → từ chối, không thưởng', async () => {
    const { svc, charId } = await setup(live, ['story:MQ01-01', chainFlag('L1', 1)]);
    const gold = svc.view(charId)!.character.gold;
    const r = await svc.dispatch<R>(claim(charId, { kind: 'chain', key: chainFlag('L1', 1), chainId: 'L1', step: 1 }));
    expect(r.ok && !r.value.duplicate ? 'paid' : 'no').toBe('no');
    expect(svc.view(charId)!.character.gold).toBe(gold);
  });

  it('AC-090-10-6 · cờ qchain ghi tuần tự, làm lại không ghi trùng / không thưởng thêm; bước nhảy cóc bị từ chối', async () => {
    const { svc, charId } = await setup(live, ['story:MQ01-01']);
    const c1 = (step: number) => svc.dispatch<R>(claim(charId, { kind: 'chain', key: chainFlag('L1', step), chainId: 'L1', step }));
    expect((await c1(2)).ok).toBe(false);
    expect((await c1(1)).ok).toBe(true);
    expect(svc.view(charId)!.character.flags[chainFlag('L1', 1)]).toBe(true);
    expect(svc.view(charId)!.character.flags[chainFlag('L1', 2)]).toBeUndefined();
    const gold = svc.view(charId)!.character.gold;
    const again = await c1(1);
    expect(again.ok && again.value.duplicate).toBe(true);
    expect(svc.view(charId)!.character.gold).toBe(gold);
    expect((await c1(2)).ok).toBe(true);
    expect((await c1(3)).ok).toBe(true);
  });

  it('chuỗi đóng hoặc cờ tắt: từ chối, không ghi cờ', async () => {
    const closed = await setup(live);
    expect((await closed.svc.dispatch(claim(closed.charId, { kind: 'chain', key: chainFlag('L1', 1), chainId: 'L1', step: 1 }))).ok).toBe(false);
    const off = await setup(offContent, ['story:MQ01-01']);
    expect((await off.svc.dispatch(claim(off.charId, { kind: 'chain', key: chainFlag('L1', 1), chainId: 'L1', step: 1 }))).ok).toBe(false);
    expect(off.svc.view(off.charId)!.character.flags[chainFlag('L1', 1)]).toBeUndefined();
  });

  it('AC-090-10-12 · bước 3 của L5 cho cờ title:nguoi_chuyen_thu đúng một lần; L1 không cho', async () => {
    const { svc, charId } = await setup(live, ['story:MQ01-01', 'cheat:regions']);
    for (const step of [1, 2, 3]) await svc.dispatch(claim(charId, { kind: 'chain', key: chainFlag('L5', step), chainId: 'L5', step }));
    const f = svc.view(charId)!.character.flags;
    expect(f['title:nguoi_chuyen_thu']).toBe(true);
    expect(f[chainFlag('L5', 3)]).toBe(true);
    const flagsBefore = { ...f };
    await svc.dispatch(claim(charId, { kind: 'chain', key: chainFlag('L5', 3), chainId: 'L5', step: 3 }));
    expect(svc.view(charId)!.character.flags).toEqual(flagsBefore);
    const other = await setup(live, ['story:MQ01-01']);
    for (const step of [1, 2, 3]) await other.svc.dispatch(claim(other.charId, { kind: 'chain', key: chainFlag('L1', step), chainId: 'L1', step }));
    expect(other.svc.view(other.charId)!.character.flags['title:nguoi_chuyen_thu']).toBeUndefined();
  });

  it('FC-090-10-13 · cosmetic không đổi chỉ số, không nằm trong kỷ vật; danh hiệu Người Mở Lối ưu tiên', async () => {
    for (const classId of ['guardian', 'mage', 'ranger'] as const) {
      const svc = new LocalGameService(new MemoryStorage(), live, { allowDev: true });
      await svc.init();
      const c = await svc.createCharacter({ name: 'A', classId, gender: 'female' });
      await svc.openCharacter(c.id);
      const v0 = svc.view(c.id)!;
      const s0 = characterStats(live, v0.character, v0.items);
      const p0 = characterPower(live, v0.character, v0.items);
      const withFlag = { ...v0.character, flags: { ...v0.character.flags, 'title:nguoi_chuyen_thu': true as const } };
      expect(characterStats(live, withFlag, v0.items)).toEqual(s0);
      expect(characterPower(live, withFlag, v0.items)).toEqual(p0);
    }
    expect(keepsakes(live, { flags: {} }).map((k) => k.id)).not.toContain('title:nguoi_chuyen_thu');
    expect(titleOf({ flags: { 'title:nguoi_chuyen_thu': true } })).toBe('Người Đưa Thư');
    expect(titleOf({ flags: { 'title:nguoi_chuyen_thu': true, 'title:nguoi_mo_loi': true } })).toBe('Người Mở Lối');
  });
});
