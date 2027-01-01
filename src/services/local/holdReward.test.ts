// US-102-6 · thưởng «Giữ Cổng» (reward.claim kind 'hold'): vàng cố định theo cấp, danh hiệu một lần, một ván một lần.
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { achievementMods, keepsakes, titleOf } from '@/domain/character/collection';
import { characterPower } from '@/domain/character/power';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from './LocalGameService';

const content = getContent();
const TITLE = 'title:nguoi_giu_cong';
const win = (seed: string, round = 1) => `run:hold-${seed}-${round}:win`;

type R = { duplicate: boolean; exp: number; gold: number; levelsGained: number; items: unknown[]; stacks: unknown[]; holdFirst?: boolean };

async function setup(level = 1, flags: string[] = []) {
  const storage = new MemoryStorage();
  const svc = new LocalGameService(storage, content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'guardian', gender: 'female' });
  await svc.openCharacter(c.id);
  const ops = [...(level > 1 ? [{ op: 'level', value: level }] : []), ...flags.map((flag) => ({ op: 'flag', flag }))];
  if (ops.length) await svc.dispatch({ type: 'cheat.apply', charId: c.id, requestId: newRequestId(), ops });
  const claim = (s: LocalGameService, key: string) => s.dispatch<R>({ type: 'reward.claim', charId: c.id, requestId: newRequestId(), source: { kind: 'hold', mode: 'gate', key } });
  /** Tải lại trang: dịch vụ mới trên cùng bộ nhớ. */
  const reload = async () => {
    const s = new LocalGameService(storage, content, { allowDev: true });
    await s.init();
    await s.openCharacter(c.id);
    return s;
  };
  const ch = (s = svc) => s.view(c.id)!.character;
  return { svc, claim, reload, ch, id: c.id };
}
const value = async (p: ReturnType<Awaited<ReturnType<typeof setup>>['claim']>) => {
  const r = await p;
  if (!r.ok) throw new Error(r.error.message);
  return r.value;
};

describe('thưởng Giữ Cổng (BALANCE v1.02 mục 2.5 · chưa đo)', () => {
  it('AC-102-6-1, 6-4 · lần đầu 150 + 45 × cấp, thắng lại 50 + 15 × cấp; không EXP, không đồ', async () => {
    for (const [level, first, again] of [[1, 195, 65], [10, 600, 200], [50, 2400, 800]] as const) {
      const t = await setup(level);
      const before = t.ch();
      const a = await value(t.claim(t.svc, win('s1')));
      expect([a.gold, a.exp, a.levelsGained, a.items.length, a.stacks.length, a.holdFirst], `cấp ${level}`).toEqual([first, 0, 0, 0, 0, true]);
      const b = await value(t.claim(t.svc, win('s2')));
      expect([b.gold, b.holdFirst], `cấp ${level}`).toEqual([again, false]);
      expect(t.ch().gold - before.gold).toBe(first + again);
      expect([t.ch().level, t.ch().exp]).toEqual([before.level, before.exp]);
    }
  });

  it('AC-102-6-6 · cùng một ván báo thắng hai lần (mất mạng, đổi chủ, tải lại) chỉ cộng một lần; 🔁 là lượt khác', async () => {
    const t = await setup(10);
    const gold = t.ch().gold;
    await value(t.claim(t.svc, win('s1')));
    expect(await value(t.claim(t.svc, win('s1')))).toMatchObject({ duplicate: true, gold: 0 });
    const again = await t.reload();
    expect(await value(t.claim(again, win('s1')))).toMatchObject({ duplicate: true, gold: 0 });
    expect(t.ch(again).gold - gold).toBe(600);
    expect(await value(t.claim(again, win('s1', 2)))).toMatchObject({ duplicate: false, gold: 200 });
  });

  it('AC-102-6-1, 7-9 · bé vắng lúc thắng không mất gì: lần thắng sau vẫn là lần đầu của bé đó', async () => {
    const t = await setup(20);
    // Ván 'vang' không báo cho bé này (đang vắng).
    expect(await value(t.claim(t.svc, win('sau')))).toMatchObject({ holdFirst: true, gold: 1050 });
  });

  it('AC-102-6-2 · danh hiệu không cộng chỉ số, không vào kỷ vật, xếp sau danh hiệu cũ', async () => {
    const t = await setup(10);
    const view = () => t.svc.view(t.id)!;
    const power = characterPower(content, view().character, view().items);
    const mods = achievementMods(content, view().character);
    await value(t.claim(t.svc, win('s1')));
    expect(view().character.flags[TITLE]).toBe(true);
    expect(characterPower(content, view().character, view().items)).toBe(power);
    expect(achievementMods(content, view().character)).toEqual(mods);
    expect(keepsakes(content, view().character).some((k) => k.id === TITLE)).toBe(false);
    expect(titleOf(view().character)).toBe('Người Giữ Cổng');
    for (const [flag, name] of [['title:nguoi_mo_loi', 'Người Mở Lối'], ['title:nguoi_chuyen_thu', 'Người Đưa Thư']]) expect(titleOf({ flags: { [TITLE]: true, [flag!]: true } })).toBe(name);
  });

  it('khóa sai dạng hoặc chế độ chưa có → từ chối, bản lưu không đổi', async () => {
    const t = await setup(10);
    const before = structuredClone(t.ch());
    for (const key of ['run:hold-s1:win', 'story:MQ01-01', 'run:hold-a:b-1:win']) expect((await t.claim(t.svc, key)).ok, key).toBe(false);
    const lamp = await t.svc.dispatch({ type: 'reward.claim', charId: t.id, requestId: newRequestId(), source: { kind: 'hold', mode: 'lamp', key: win('s1') } });
    expect(lamp.ok).toBe(false);
    expect(t.ch()).toEqual(before);
  });
});
