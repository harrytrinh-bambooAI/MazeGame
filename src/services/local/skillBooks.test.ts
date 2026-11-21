// Sách kỹ năng (Docs/product/PROPOSAL-SACH.md): trang → bậc, sách/trang → biến thể, Ấn từ mảnh boss gắn ở bậc 3; skillsFor áp đủ 3 lớp.
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { skillsFor } from '@/domain/character/skills';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const content = getContent();
const RITUALS = ['story:MQ04-04', 'story:MQ08-04', 'story:MQ10-03'];

async function setup(opts: { level50?: boolean; rituals?: boolean } = {}) {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'mage', gender: 'female' });
  await svc.openCharacter(c.id);
  if (opts.level50 !== false) {
    await svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: newRequestId(), exp: 50_000_000, flags: opts.rituals === false ? [] : [...RITUALS, 'workshop_unlocked'] });
  }
  const run = <R = unknown>(cmd: { type: string } & Record<string, unknown>) => svc.dispatch<R>({ charId: c.id, requestId: newRequestId(), ...cmd });
  const char = () => svc.view(c.id)!.character;
  const stack = (k: string) => svc.view(c.id)!.stacks.get(k)?.qty ?? 0;
  return { svc, run, char, stack, charId: c.id };
}

const grant = (stacks: Record<string, number>) => ({ type: 'dev.grant', stacks });

describe('sách kỹ năng', () => {
  it('trang nâng bậc 1→2→3 (2 rồi 4 trang); bậc giảm hồi chiêu và tăng hiệu lực; tối đa bậc 3', async () => {
    const { run, char, stack } = await setup();
    await run(grant({ 'page:skill': 7 }));
    const base = skillsFor(content, 'mage', 50).K!;
    expect((await run({ type: 'skill.upgrade', skillId: base.id })).ok).toBe(true);
    expect(stack('page:skill')).toBe(5);
    expect((await run({ type: 'skill.upgrade', skillId: base.id })).ok).toBe(true);
    expect(stack('page:skill')).toBe(1);
    const maxed = await run({ type: 'skill.upgrade', skillId: base.id });
    expect(maxed.ok).toBe(false);
    const s = skillsFor(content, 'mage', 50, char().flags).K!;
    expect(s.cooldownMs).toBe(Math.round(base.cooldownMs * 0.8));
    expect(s.params['damageMul']).toBeCloseTo((base.params['damageMul'] as number) * 1.2, 3);
    expect(s.name).toContain('Bậc 3');
  });

  it('thiếu trang / gói chưa mở (chưa qua nghi thức) thì bị từ chối', async () => {
    const { run } = await setup({ rituals: false });
    await run(grant({ 'page:skill': 10 }));
    const base = skillsFor(content, 'mage', 50).K!;
    const r = await run<{ code: string }>({ type: 'skill.upgrade', skillId: base.id });
    expect(r.ok).toBe(false);
    const { run: run2 } = await setup();
    const r2 = await run2({ type: 'skill.upgrade', skillId: base.id });
    expect(r2.ok).toBe(false); // không có trang
  });

  it('sách biến thể đúng gói mở dạng thứ hai (dùng luôn); đổi dạng qua lại; sai gói bị từ chối; 6 trang đổi được 1 sách', async () => {
    const { run, char, stack } = await setup();
    const K = skillsFor(content, 'mage', 50).K!; // gói I
    const L = skillsFor(content, 'mage', 50).L!; // gói II
    await run(grant({ 'book:variant_2': 1, 'page:skill': 6 }));
    expect((await run({ type: 'skill.learnVariant', skillId: K.id, using: 'book:variant_2' })).ok).toBe(false);
    expect((await run({ type: 'skill.learnVariant', skillId: L.id, using: 'book:variant_2' })).ok).toBe(true);
    expect(stack('book:variant_2')).toBe(0);
    expect(skillsFor(content, 'mage', 50, char().flags).L!.variantOf).toBe(L.id);
    await run({ type: 'skill.setForm', skillId: L.id, variant: false });
    expect(skillsFor(content, 'mage', 50, char().flags).L!.id).toBe(L.id);
    await run({ type: 'skill.setForm', skillId: L.id, variant: true });
    expect(skillsFor(content, 'mage', 50, char().flags).L!.variantOf).toBe(L.id);
    // Đổi trang lấy sách (gói I).
    expect((await run({ type: 'skill.learnVariant', skillId: K.id, using: 'pages' })).ok).toBe(true);
    expect(stack('page:skill')).toBe(0);
    expect(skillsFor(content, 'mage', 50, char().flags).K!.variantOf).toBe(K.id);
    // Gói III không có biến thể.
    const S = skillsFor(content, 'mage', 50).SPACE!;
    expect((await run({ type: 'skill.learnVariant', skillId: S.id, using: 'pages' })).ok).toBe(false);
  });

  it('Ấn: chế ở Xưởng từ mảnh boss + huy hiệu; chỉ gắn khi bậc 3; tháo trả Ấn về túi; Ấn đổi thông số', async () => {
    const { run, char, stack } = await setup();
    const S = skillsFor(content, 'mage', 50).SPACE!;
    expect((await run({ type: 'rune.craft', runeId: 'thrift', regionId: 'forest' })).ok).toBe(false); // thiếu mảnh
    await run(grant({ 'mat:moss_shard': 8, 'mat:forest_badge': 2, 'page:skill': 6 }));
    expect((await run({ type: 'rune.craft', runeId: 'thrift', regionId: 'forest' })).ok).toBe(true);
    expect((await run({ type: 'rune.craft', runeId: 'wide', regionId: 'forest' })).ok).toBe(true);
    expect(stack('mat:moss_shard')).toBe(0);
    expect(stack('rune:thrift')).toBe(1);
    expect((await run({ type: 'rune.equip', skillId: S.id, runeId: 'thrift' })).ok).toBe(false); // chưa bậc 3
    await run({ type: 'skill.upgrade', skillId: S.id });
    await run({ type: 'skill.upgrade', skillId: S.id });
    expect((await run({ type: 'rune.equip', skillId: S.id, runeId: 'thrift' })).ok).toBe(true);
    expect(stack('rune:thrift')).toBe(0);
    expect(skillsFor(content, 'mage', 50, char().flags).SPACE!.manaCost).toBe(Math.round(S.manaCost * 0.8));
    // Đổi sang Ấn Rộng: Ấn cũ về túi.
    expect((await run({ type: 'rune.equip', skillId: S.id, runeId: 'wide' })).ok).toBe(true);
    expect(stack('rune:thrift')).toBe(1);
    expect(stack('rune:wide')).toBe(0);
    const w = skillsFor(content, 'mage', 50, char().flags).SPACE!;
    expect(w.manaCost).toBe(S.manaCost);
    expect(w.params['radius']).toBeCloseTo((S.params['radius'] as number) * 1.2 * 1.2, 3); // bậc 3 (+20%) × Ấn Rộng
    await run({ type: 'rune.equip', skillId: S.id, runeId: null });
    expect(stack('rune:wide')).toBe(1);
  });

  it('hợp đồng có thưởng "sách" (RQ02/03/06/09/14) trả trang theo độ khó; mẫu khác không', async () => {
    const { run, stack } = await setup({ level50: false });
    const q = (templateId: string, difficulty: string) => ({ type: 'reward.claim', source: { kind: 'quest', key: `q:${templateId}:${difficulty}`, templateId, difficulty, regionId: 'forest', level: 3 } });
    await run(q('light_maze', 'medium'));
    expect(stack('page:skill')).toBe(1);
    await run(q('find_key', 'very_hard'));
    expect(stack('page:skill')).toBe(3);
    await run(q('treasure', 'very_hard'));
    expect(stack('page:skill')).toBe(3);
  });

  it('chưa mở Xưởng thì không chế được Ấn', async () => {
    const { run } = await setup({ rituals: false });
    await run(grant({ 'mat:moss_shard': 8, 'mat:forest_badge': 2 }));
    expect((await run({ type: 'rune.craft', runeId: 'heal', regionId: 'forest' })).ok).toBe(false);
  });
});
