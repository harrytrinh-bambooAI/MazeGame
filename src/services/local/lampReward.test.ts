// US-102D-6 (thẻ Đ5) · thưởng «Giữ Đèn»: cùng mức vàng với Giữ Cổng, danh hiệu «Người Giữ Đèn» và «lần đầu» tính riêng.
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { achievementMods, keepsakes, titleOf } from '@/domain/character/collection';
import { characterPower } from '@/domain/character/power';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from './LocalGameService';

const content = getContent();
const TITLE = 'title:nguoi_giu_den';
const GATE_TITLE = 'title:nguoi_giu_cong';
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
  const claim = (s: LocalGameService, key: string, mode: 'gate' | 'lamp' = 'lamp') => s.dispatch<R>({ type: 'reward.claim', charId: c.id, requestId: newRequestId(), source: { kind: 'hold', mode, key } });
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

describe('thưởng Giữ Đèn (PD-908, 909, 1060 · số chưa đo)', () => {
  it('AC-102D-6-1, 6-2, 6-3 · lần đầu 150 + 45 × cấp, thắng lại 50 + 15 × cấp; không EXP, không đồ', async () => {
    for (const [level, first, again] of [[1, 195, 65], [10, 600, 200], [50, 2400, 800]] as const) {
      const t = await setup(level);
      const before = t.ch();
      const a = await value(t.claim(t.svc, win('d1')));
      expect([a.gold, a.exp, a.levelsGained, a.items.length, a.stacks.length, a.holdFirst], `cấp ${level}`).toEqual([first, 0, 0, 0, 0, true]);
      const b = await value(t.claim(t.svc, win('d2')));
      expect([b.gold, b.holdFirst], `cấp ${level}`).toEqual([again, false]);
      expect(t.ch().gold - before.gold).toBe(first + again);
      expect([t.ch().level, t.ch().exp, t.ch().flags[TITLE], t.ch().flags[GATE_TITLE]]).toEqual([before.level, before.exp, true, undefined]);
    }
  });

  it('AC-102D-6-5 · gọi hai lần, tải lại trang: chỉ nhận một; 🔁 là lượt khác', async () => {
    const t = await setup(10);
    const gold = t.ch().gold;
    await value(t.claim(t.svc, win('d1')));
    expect(await value(t.claim(t.svc, win('d1')))).toMatchObject({ duplicate: true, gold: 0 });
    const again = await t.reload();
    expect(await value(t.claim(again, win('d1')))).toMatchObject({ duplicate: true, gold: 0 });
    expect(t.ch(again).gold - gold).toBe(600);
    expect(await value(t.claim(again, win('d1', 2)))).toMatchObject({ duplicate: false, gold: 200 });
  });

  it('AC-102D-6-5 · «lần đầu» của Đèn và của Cổng tính riêng, theo cả hai chiều', async () => {
    for (const order of [['gate', 'lamp'], ['lamp', 'gate']] as const) {
      const t = await setup(10);
      expect(await value(t.claim(t.svc, win('a'), order[0]))).toMatchObject({ holdFirst: true, gold: 600 });
      expect(await value(t.claim(t.svc, win('b'), order[1]))).toMatchObject({ holdFirst: true, gold: 600 });
      expect(await value(t.claim(t.svc, win('c'), order[0]))).toMatchObject({ holdFirst: false, gold: 200 });
      expect([t.ch().flags[TITLE], t.ch().flags[GATE_TITLE]]).toEqual([true, true]);
    }
  });

  it('AC-102D-7-9 · bé vắng lúc thắng không mất gì: lần thắng sau vẫn là lần đầu', async () => {
    const t = await setup(20);
    expect(await value(t.claim(t.svc, win('sau')))).toMatchObject({ holdFirst: true, gold: 1050 });
  });

  it('AC-102D-5-5, 6-1 · danh hiệu không cộng chỉ số, không vào kỷ vật, xếp cuối sau Giữ Cổng', async () => {
    const t = await setup(10);
    const view = () => t.svc.view(t.id)!;
    const power = characterPower(content, view().character, view().items);
    const mods = achievementMods(content, view().character);
    await value(t.claim(t.svc, win('d1')));
    expect(characterPower(content, view().character, view().items)).toBe(power);
    expect(achievementMods(content, view().character)).toEqual(mods);
    expect(keepsakes(content, view().character).some((k) => k.id === TITLE)).toBe(false);
    expect(titleOf(view().character)).toBe('Người Giữ Đèn');
    for (const [flag, name] of [['title:nguoi_mo_loi', 'Người Mở Lối'], ['title:nguoi_chuyen_thu', 'Người Đưa Thư'], [GATE_TITLE, 'Người Giữ Cổng']]) expect(titleOf({ flags: { [TITLE]: true, [flag!]: true } })).toBe(name);
  });

  it('AC-102D-2-7 · thắng không tiến nhiệm vụ nào: tiến trình nhiệm vụ trước = sau', async () => {
    const t = await setup(30);
    const quests = () => structuredClone({ ...t.ch(), flags: undefined, gold: undefined, granted: undefined, updatedAt: undefined, revision: undefined });
    const before = quests();
    const flags = Object.keys(t.ch().flags);
    await value(t.claim(t.svc, win('d1')));
    expect(Object.keys(t.ch().flags).filter((f) => !flags.includes(f))).toEqual([TITLE]);
    const after = quests();
    for (const k of Object.keys(before) as (keyof typeof before)[]) if (/quest|story|contract|bounty/i.test(k)) expect(after[k], k).toEqual(before[k]);
  });

  it('khóa sai dạng hoặc chế độ lạ → từ chối, bản lưu không đổi', async () => {
    const t = await setup(10);
    const before = structuredClone(t.ch());
    for (const key of ['run:hold-d1:win', 'story:MQ01-01', 'run:hold-a:b-1:win']) expect((await t.claim(t.svc, key)).ok, key).toBe(false);
    for (const mode of ['tower', '', '__proto__', 'toString']) expect((await t.claim(t.svc, win('d1'), mode as 'lamp')).ok, String(mode)).toBe(false);
    expect(t.ch()).toEqual(before);
  });
});

describe('số thưởng riêng của Đèn (K-260101-253 lỗi 8, PD-1060)', () => {
  it('`hold.lamp.reward` có khai thì Đèn dùng số đó, Cổng giữ số chung', async () => {
    const hold = content.hold;
    const mine = { first: { base: 7, perLevel: 1 }, again: { base: 3, perLevel: 1 } };
    const lamp = hold.lamp;
    hold.lamp = { ...lamp, reward: mine };
    try {
      const t = await setup(10);
      expect((await value(t.claim(t.svc, win('a')))).gold).toBe(17);
      expect((await value(t.claim(t.svc, win('b'), 'gate'))).gold).toBe(600);
    } finally {
      hold.lamp = lamp;
    }
  });
});
