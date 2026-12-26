// Lệnh kit.setSlot (chọn 3 chiêu) + nâng bậc chiêu mốc bằng trang sách (CLASS-SKILL-PROPOSAL v1.02 mục 3).
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { kitLoadoutIds, kitSkillsFor } from '@/domain/character/classKit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const content = getContent();

async function setup(exp: number) {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'mage', gender: 'female' });
  await svc.openCharacter(c.id);
  await svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: newRequestId(), exp, stacks: { 'page:skill': 10 } });
  const run = <R = unknown>(cmd: { type: string } & Record<string, unknown>) => svc.dispatch<R>({ charId: c.id, requestId: newRequestId(), ...cmd });
  const char = () => svc.view(c.id)!.character;
  return { run, char };
}

describe('lệnh nghề mới', () => {
  it('kit.setSlot lưu cờ, đổi chỗ khi chiêu đang ở ô khác, từ chối chiêu chưa mở / ô sai', async () => {
    const { run, char } = await setup(50_000_000);
    expect(char().level).toBeGreaterThanOrEqual(30);
    const lv = char().level;
    const r = await run({ type: 'kit.setSlot', slot: 1, skillId: 'kit_mage_set_20' });
    expect(r.ok).toBe(true);
    expect(kitLoadoutIds(content, 'mage', lv, char().flags)[0]).toBe('kit_mage_set_20');
    // đổi chỗ: chiêu của ô 1 vào ô 2 → ô 1 nhận chiêu cũ của ô 2
    const before = kitLoadoutIds(content, 'mage', lv, char().flags);
    await run({ type: 'kit.setSlot', slot: 2, skillId: before[0]! });
    const after = kitLoadoutIds(content, 'mage', lv, char().flags);
    expect(after[1]).toBe(before[0]);
    expect(after[0]).toBe(before[1]);
    expect(new Set(after).size).toBe(3);
    expect((await run({ type: 'kit.setSlot', slot: 4, skillId: after[0]! })).ok).toBe(false);
    expect((await run({ type: 'kit.setSlot', slot: 1, skillId: 'fire_spark' })).ok).toBe(false);
    expect((await run({ type: 'kit.setSlot', slot: 1, skillId: 'kit_nope' })).ok).toBe(false);
  });

  it('skill.upgrade nâng bậc chiêu mốc đã mở (2 trang), chiêu chưa mở thì khóa', async () => {
    const { run, char } = await setup(50_000_000);
    const id = 'kit_mage_lua_10';
    expect((await run({ type: 'skill.upgrade', skillId: id })).ok).toBe(true);
    expect(char().flags[`skilltier:${id}:2`]).toBe(true);
    const k = kitSkillsFor(content, 'mage', char().level, { ...char().flags, [`kitslot:1:${id}`]: true }).K!;
    expect(k.id).toBe(id);
    expect(k.name).toContain('Bậc 2');
  });
});
