// K-251231-949 (DN-5, US-100-4): đổi qua lại nghề không mất gì ở phần chiêu; khoá các luật theo nghề đang đúng.
// Lệnh đổi nghề là DN-3, chưa có: ở đây đổi thẳng `classId` trong kho như thể lệnh đó đã chạy.
import { buildContent, RAW_CONTENT, type ClassId } from '@/content';
import { newRequestId } from '@/core/ids';
import { kitClassSkillIds, kitLoadoutIds, kitPool, talentSkillsOf } from '@/domain/character/classKit';
import { talentBuyCheck, talentSpend, talentOwned, talentTreeOf } from '@/domain/character/talents';
import { usableByClass } from '@/domain/items/items';
import { storyFlag } from '@/domain/story/story';
import { MemoryStorage } from '@/storage/memoryStorage';
import { LocalGameService } from './LocalGameService';

const live = buildContent({ ...RAW_CONTENT, talents: { ...(RAW_CONTENT.talents as object), live: true, t4Live: true } });
const CLASSES = live.classKit.classes.map((c) => c.id) as ClassId[];
const trials = (classId: ClassId, levels = [10, 20, 30, 40]) => levels.map((x) => storyFlag(`TL-${classId}-${x}`));

async function setup(classId: ClassId = 'guardian') {
  const storage = new MemoryStorage();
  let svc = new LocalGameService(storage, live, { allowDev: true });
  await svc.init();
  const { id } = await svc.createCharacter({ name: 'Bé', classId, gender: 'female' });
  await svc.openCharacter(id);
  const run = <R = unknown>(cmd: { type: string } & Record<string, unknown>) => svc.dispatch<R>({ charId: id, requestId: newRequestId(), ...cmd });
  const ok = async (cmd: { type: string } & Record<string, unknown>) => {
    const r = await run(cmd);
    if (!r.ok) throw new Error(`${cmd.type}: ${r.error.message}`);
    return r;
  };
  const view = () => svc.view(id)!;
  const change = async (next: ClassId) => {
    const [c] = await storage.listCharacters();
    await storage.commit([{ store: 'characters', op: 'put', value: { ...c!, classId: next, equipment: {} } }]);
    svc = new LocalGameService(storage, live, { allowDev: true });
    await svc.init();
    await svc.openCharacter(id);
    expect(view().character.classId).toBe(next);
  };
  const slots = () => kitLoadoutIds(live, view().character.classId, view().character.level, view().character.flags);
  const flagsWith = (re: RegExp) => Object.keys(view().character.flags).filter((f) => re.test(f)).sort();
  const pick = async (ids: string[]) => {
    for (const [i, skillId] of ids.entries()) await ok({ type: 'kit.setSlot', slot: i + 1, skillId });
  };
  return { run, ok, view, change, slots, flagsWith, pick };
}
/** 3 chiêu mở sẵn nhưng KHÁC gợi ý mặc định, để đọc lại được là do cờ đã lưu chứ không phải mặc định. */
const nonDefault = (classId: ClassId, level: number) => {
  const def = kitLoadoutIds(live, classId, level, {});
  return kitPool(live, classId, level).map((s) => s.id).filter((s) => !def.includes(s)).slice(0, 3);
};

describe('AC-100-4-2 · 3 ô chiêu riêng theo nghề', () => {
  it('Hộ vệ chọn 3 ô, sang Xạ thủ chọn 1 ô rồi đủ 3: đổi qua lại cả hai bộ còn đúng', async () => {
    const t = await setup();
    await t.ok({ type: 'dev.grant', exp: 50_000_000 });
    const g = nonDefault('guardian', t.view().character.level);
    const r = nonDefault('ranger', t.view().character.level);
    await t.pick(g);
    const saved = t.flagsWith(/^kitslot:/);
    await t.change('ranger');
    await t.pick(r.slice(0, 1));
    expect(t.flagsWith(/^kitslot:[123]:kit_guardian_/)).toEqual(saved);
    await t.pick(r);
    await t.change('guardian');
    expect(t.slots()).toEqual(g);
    await t.change('ranger');
    expect(t.slots()).toEqual(r);
  });

  it('mã chiêu của các nghề không trùng nhau (cờ ô phân biệt nghề bằng mã chiêu)', () => {
    const all = CLASSES.flatMap((c) => [...kitClassSkillIds(live, c)]);
    expect(all.length).toBe(new Set(all).size);
    for (const c of CLASSES) {
      const everything = Object.fromEntries((talentTreeOf(live, c)?.branches ?? []).flatMap((b) => b.nodes.map((n) => [`tal:${c}:${n.id}`, true as const])));
      for (const s of [...kitPool(live, c, 5), ...kitPool(live, c, 50), ...talentSkillsOf(live, c, everything)]) expect(kitClassSkillIds(live, c)).toContain(s.id);
    }
  });
});

describe('DN-5 · luật theo nghề đang đúng (khoá lại)', () => {
  it.each(CLASSES)('AC-100-4-3 · %s chơi lần đầu: 3 ô theo mặc định của nghề dù đã có ô của nghề khác', (classId) => {
    const others = Object.fromEntries(CLASSES.filter((c) => c !== classId).flatMap((c) => kitLoadoutIds(live, c, 40, {}).map((s, i) => [`kitslot:${i + 1}:${s}`, true as const])));
    for (const level of [1, 5, 10, 40]) expect(kitLoadoutIds(live, classId, level, others)).toEqual(kitLoadoutIds(live, classId, level, {}));
  });

  it('AC-100-4-4 · cấp cao sang nghề mới: 0 điểm, Thử Luyện và nút của nghề cũ không tính', async () => {
    const t = await setup();
    await t.ok({ type: 'dev.grant', exp: 50_000_000, flags: trials('guardian') });
    await t.ok({ type: 'talent.buy', nodeId: 'loi1.1' });
    await t.change('ranger');
    const tree = talentTreeOf(live, 'ranger')!;
    const points = () => {
      const { level, flags } = t.view().character;
      return talentSpend(live, tree, talentOwned(live, 'ranger', flags), level, flags).left;
    };
    expect(points()).toBe(0);
    const owned = [...talentOwned(live, 'ranger', t.view().character.flags)];
    expect(owned).toEqual([tree.branches[0]!.nodes.find((n) => n.tier === 0)!.id]);
    const { level, flags } = t.view().character;
    const first = 'loi1.1';
    expect(talentBuyCheck(live, 'ranger', first, level, flags)).toEqual({ ok: false, reason: 'quest' });
    const got: number[] = [];
    for (const lv of [10, 20, 30, 40]) {
      await t.ok({ type: 'dev.grant', flags: trials('ranger', [lv]) });
      got.push(points());
    }
    expect(got).toEqual([2, 5, 8, 12]);
  });

  it('AC-100-4-5 · tẩy điểm ở nghề B: điểm và ô chiêu Trấn Phái của nghề A không đổi', async () => {
    const t = await setup();
    await t.ok({ type: 'dev.grant', exp: 50_000_000, flags: [...trials('guardian'), ...trials('ranger')] });
    await t.ok({ type: 'talent.buy', nodeId: 'he1.f0' });
    const big = talentSkillsOf(live, 'guardian', t.view().character.flags).map((s) => s.id);
    await t.pick(big.slice(0, 1));
    const keep = [t.flagsWith(/^tal:guardian:/), t.slots()];
    await t.change('ranger');
    await t.ok({ type: 'talent.respec', levelId: 'village' });
    await t.change('guardian');
    expect([t.flagsWith(/^tal:guardian:/), t.slots()]).toEqual(keep);
    await t.ok({ type: 'talent.respec', levelId: 'village' }); // tẩy đúng nghề A thì chiêu lớn vẫn rời ô như cũ (AC-091-11-5)
    expect(t.flagsWith(/^kitslot:[123]:tal_/)).toEqual([]);
  });

  it('AC-100-4-6 / 4-7 · đồ thưởng theo nghề đang chơi lúc nhận; đã nhận thì đổi nghề không phát lại', async () => {
    const t = await setup();
    const q = live.storyById.get('MQ01-04')!;
    await t.ok({ type: 'dev.grant', exp: 50_000_000, flags: q.prereq.map(storyFlag) });
    await t.change('ranger');
    const claim = { type: 'reward.claim', source: { kind: 'story', key: storyFlag(q.id), storyId: q.id } };
    await t.ok(claim);
    const got = [...t.view().items.values()].filter((i) => i.source === 'QUEST');
    expect(got.length).toBeGreaterThan(0);
    for (const i of got) expect(usableByClass(live, live.itemTemplates.get(i.templateId)!, 'ranger')).toBe(true);
    const n = t.view().items.size;
    await t.change('mage');
    await t.run(claim);
    expect(t.view().items.size).toBe(n);
  });
});
