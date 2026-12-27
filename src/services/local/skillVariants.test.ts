// Charlie K-251227-183 · 22 biến thể chiêu theo vũ khí (Docs/product/WEAPON-SKILL-VARIANTS.md v1.00): dữ liệu + mở bằng sách + đổi dạng + giữ bậc.
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { kitResolve, kitVault } from '@/domain/character/classKit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const content = getContent();
const ws = content.classKit.weaponSkills;
const variants = ws.filter((s) => s.variantOf);

async function setup(classId: 'guardian' | 'mage' | 'ranger') {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId, gender: 'female' });
  await svc.openCharacter(c.id);
  await svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: newRequestId(), exp: 50_000_000 });
  const run = <R = unknown>(cmd: { type: string } & Record<string, unknown>) => svc.dispatch<R>({ charId: c.id, requestId: newRequestId(), ...cmd });
  const char = () => svc.view(c.id)!.character;
  const stack = (k: string) => svc.view(c.id)!.stacks.get(k)?.qty ?? 0;
  return { run, char, stack };
}
const grant = (stacks: Record<string, number>) => ({ type: 'dev.grant', stacks });

describe('biến thể chiêu theo vũ khí: dữ liệu', () => {
  it('22 biến thể (Búa 4, Gậy 2 tay 6, Súng 4, Nỏ 4, Pháo 4), id <gốc>_v1, mốc 10/20 mỗi chiêu gốc 0 hoặc 1', () => {
    expect(variants).toHaveLength(22);
    const per = (w: string) => variants.filter((s) => s.weapon === w).length;
    expect([per('hammer'), per('scepter'), per('gun'), per('crossbow'), per('beam_cannon')]).toEqual([4, 6, 4, 4, 4]);
    const seen = new Map<string, number>();
    for (const v of variants) {
      const b = ws.find((x) => x.id === v.variantOf);
      expect(b, v.id).toBeDefined();
      expect(v.id).toBe(`${v.variantOf}_v1`);
      expect(b!.variantOf).toBeUndefined();
      expect([10, 20]).toContain(v.level);
      expect(v.unlock).toBe(v.level === 10 ? 'pack_1' : 'pack_2');
      expect([v.weapon, v.counterpart, v.line, v.level, v.classId, v.key]).toEqual([b!.weapon, b!.counterpart, b!.line, b!.level, b!.classId, b!.key]);
      expect(Math.abs(v.manaCost - b!.manaCost), v.id).toBeLessThanOrEqual(3);
      seen.set(b!.id, (seen.get(b!.id) ?? 0) + 1);
    }
    expect([...seen.values()].every((n) => n === 1)).toBe(true);
  });

  it('kho chiêu không liệt kê biến thể như chiêu riêng (hammer vẫn 10, scepter 15)', () => {
    const n = (cls: 'guardian' | 'mage', w: string) => kitVault(content, cls, 50, {}, w).flatMap((l) => l.skills).length;
    expect([n('guardian', 'hammer'), n('mage', 'scepter')]).toEqual([10, 15]);
  });
});

describe('biến thể chiêu theo vũ khí: mở và đổi dạng', () => {
  it('Súng: sách variant_1 mở dạng cấp 10 (dùng luôn), khóa theo chiêu gốc nên Nỏ/Pháo cùng dòng cũng có; đổi dạng qua lại; sai sách bị từ chối', async () => {
    const { run, char, stack } = await setup('ranger');
    const G = 'kit_ranger_thucvat_10_gun';
    const slot = (_w: string, id: string) => kitResolve(content, ws.find((x) => x.id === id)!, char().flags);
    await run(grant({ 'book:variant_1': 1, 'book:variant_2': 1 }));
    expect((await run({ type: 'skill.learnVariant', skillId: G, using: 'book:variant_2' })).ok).toBe(false); // sách dạng cấp 20 không mở dạng cấp 10
    expect((await run({ type: 'skill.learnVariant', skillId: G, using: 'book:variant_1' })).ok).toBe(true);
    expect(stack('book:variant_1')).toBe(0);
    expect(char().flags['variant:kit_ranger_thucvat_10']).toBe(true);
    expect((await run({ type: 'skill.learnVariant', skillId: G, using: 'pages' })).ok).toBe(false); // đã học
    expect(slot('gun', G)?.id).toBe(`${G}_v1`);
    expect(slot('crossbow', 'kit_ranger_thucvat_10_crossbow')?.id).toBe('kit_ranger_thucvat_10_crossbow_v1');
    expect(kitResolve(content, content.classKit.skills.find((x) => x.id === 'kit_ranger_thucvat_10')!, char().flags).id).toBe('kit_ranger_thucvat_10'); // bộ gốc (cung) không đổi
    await run({ type: 'skill.setForm', skillId: G, variant: false });
    expect(slot('gun', G)?.id).toBe(G);
    await run({ type: 'skill.setForm', skillId: G, variant: true });
    expect(slot('gun', G)?.id).toBe(`${G}_v1`);
  });

  it('chiêu không có biến thể (mốc 30) và chiêu bộ gốc bị từ chối; đổi 6 trang lấy 1 sách; bậc giữ khi đổi dạng', async () => {
    const { run, char, stack } = await setup('guardian');
    await run(grant({ 'page:skill': 12 }));
    expect((await run({ type: 'skill.learnVariant', skillId: 'kit_guardian_kim_30_hammer', using: 'pages' })).ok).toBe(false);
    expect((await run({ type: 'skill.learnVariant', skillId: 'kit_guardian_kim_10', using: 'pages' })).ok).toBe(false);
    expect((await run({ type: 'skill.upgrade', skillId: 'kit_guardian_kim_20_hammer' })).ok).toBe(true); // bậc 2 (2 trang)
    expect((await run({ type: 'skill.upgrade', skillId: 'kit_guardian_kim_20_hammer_v1' })).ok).toBe(false); // biến thể không nâng riêng
    expect((await run({ type: 'skill.learnVariant', skillId: 'kit_guardian_kim_20_hammer', using: 'pages' })).ok).toBe(true);
    expect(stack('page:skill')).toBe(4);
    const s = kitResolve(content, ws.find((x) => x.id === 'kit_guardian_kim_20_hammer')!, char().flags);
    const v = variants.find((x) => x.id === s.id)!;
    expect(s.name).toContain('Bậc 2'); // bậc thừa hưởng từ chiêu gốc
    expect(s.params['stunMs']).toBeCloseTo((v.params['stunMs'] as number) * 1.1 /* tierPower */, 0);
    expect(s.cooldownMs).toBeLessThan(v.cooldownMs);
  });
});
