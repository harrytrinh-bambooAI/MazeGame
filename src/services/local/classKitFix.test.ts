// Sửa lỗi soát bec62af: R2 chiêu mốc thừa hưởng bậc sách + Ấn của chiêu cũ (`from`), R4 nghỉ lưu máu theo chỉ số kit.
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { kitProgressFlags, kitSkillsFor } from '@/domain/character/classKit';
import { runeOf } from '@/domain/character/skillBooks';
import { characterStats } from '@/domain/items/equipment';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const content = getContent();

async function setup(classId: 'mage' | 'guardian') {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId, gender: 'female' });
  await svc.openCharacter(c.id);
  const rune = content.progression.skillBooks.runes[0]!.id;
  const run = <R = unknown>(cmd: { type: string } & Record<string, unknown>) => svc.dispatch<R>({ charId: c.id, requestId: newRequestId(), ...cmd });
  await run({ type: 'dev.grant', exp: 50_000_000, stacks: { 'page:skill': 30, [`rune:${rune}`]: 2 } });
  const char = () => svc.view(c.id)!.character;
  return { run, char, rune, svc, id: c.id };
}

describe('R2: chiêu mốc thừa hưởng tiến độ chiêu cũ', () => {
  const kitFlags = (f: Readonly<Record<string, true>>) => ({ ...f, 'kitslot:1:kit_mage_lua_10': true as const });
  it('bậc sách của chiêu cũ (from) áp lên chiêu mốc, không mất trang đã tiêu', async () => {
    const { run, char } = await setup('mage');
    await run({ type: 'dev.grant', flags: ['skilltier:fireball_1:2'] }); // người chơi cũ đã nâng chiêu cũ lên bậc 2
    const k = kitSkillsFor(content, 'mage', char().level, kitFlags(char().flags)).K!;
    expect(k.id).toBe('kit_mage_lua_10');
    expect(k.name).toContain('Bậc 2');
  });
  it('nâng chiêu mốc từ bậc thừa hưởng lên bậc 3 chỉ tốn phí 2→3; gắn / tháo Ấn trên chiêu mốc', async () => {
    const { run, char, rune, svc, id } = await setup('mage');
    await run({ type: 'dev.grant', flags: ['skilltier:fireball_1:2'] });
    const pages = () => svc.view(id)!.stacks.get('page:skill')?.qty ?? 0;
    const p0 = pages();
    expect((await run({ type: 'skill.upgrade', skillId: 'kit_mage_lua_10' })).ok).toBe(true);
    expect(p0 - pages()).toBe(content.progression.skillBooks.tierCost[1]);
    expect((await run({ type: 'rune.equip', skillId: 'kit_mage_lua_10', runeId: rune })).ok).toBe(true);
    expect(kitSkillsFor(content, 'mage', char().level, kitFlags(char().flags)).K!.name).toContain('Bậc 3');
    expect((await run({ type: 'rune.equip', skillId: 'kit_mage_lua_10', runeId: null })).ok).toBe(true);
    expect(Object.keys(char().flags).filter((f) => f.startsWith('skillrune:'))).toEqual([]);
  });
  it('Ấn đã gắn ở chiêu cũ tính ở chiêu mốc; tháo trả đúng 1 Ấn, không nhân đôi', async () => {
    const { run, char, rune, svc, id } = await setup('mage');
    const runes = () => svc.view(id)!.stacks.get(`rune:${rune}`)?.qty ?? 0;
    await run({ type: 'dev.grant', flags: ['skilltier:fireball_1:2', 'skilltier:fireball_1:3', `skillrune:fireball_1:${rune}`] });
    const before = runes();
    const withRune = kitSkillsFor(content, 'mage', char().level, kitFlags(char().flags)).K!;
    const { [`skillrune:fireball_1:${rune}`]: _r, ...noRuneFlags } = char().flags;
    expect(JSON.stringify(withRune)).not.toBe(JSON.stringify(kitSkillsFor(content, 'mage', char().level, kitFlags(noRuneFlags)).K!));
    expect((await run({ type: 'rune.equip', skillId: 'kit_mage_lua_10', runeId: null })).ok).toBe(true);
    expect(Object.keys(char().flags).filter((f) => f.startsWith('skillrune:'))).toEqual([]);
    expect(runes()).toBe(before + 1);
  });
});

describe('CLASS-R2b: cặp chiêu mốc chung gốc (X / X_v) có Ấn cũ', () => {
  const A = 'kit_guardian_kim_10'; // from star_shield_1
  const B = 'kit_guardian_kim_30'; // from star_shield_1_v (biến thể)
  it('Ấn chỉ hiện trên chiêu from=gốc; bậc vẫn cả hai; tháo ở A không đổi B; túi đúng +1', async () => {
    const { run, char, rune, svc, id } = await setup('guardian');
    const runes = () => svc.view(id)!.stacks.get(`rune:${rune}`)?.qty ?? 0;
    await run({ type: 'dev.grant', flags: ['skilltier:star_shield_1:2', 'skilltier:star_shield_1:3', `skillrune:star_shield_1:${rune}`] });
    const sk = (i: string) => content.classKit.skills.find((x) => x.id === i)!;
    const eff = (i: string) => kitProgressFlags(content, sk(i), char().flags);
    expect(runeOf(eff(A), A)).toBe(rune);
    expect(runeOf(eff(B), B)).toBeNull();
    expect(eff(B)[`skilltier:${B}:3`]).toBe(true);
    const before = runes();
    expect((await run({ type: 'rune.equip', skillId: B, runeId: null })).ok).toBe(true); // tháo ở B: không có gì để trả
    expect(runes()).toBe(before);
    expect(runeOf(eff(A), A)).toBe(rune);
    expect((await run({ type: 'rune.equip', skillId: A, runeId: null })).ok).toBe(true);
    expect(runes()).toBe(before + 1);
    expect(runeOf(eff(A), A)).toBeNull();
    expect(runeOf(eff(B), B)).toBeNull();
    expect((await run({ type: 'rune.equip', skillId: B, runeId: rune })).ok).toBe(true); // gắn ở B không đụng A
    expect(runeOf(eff(A), A)).toBeNull();
    expect(runeOf(eff(B), B)).toBe(rune);
    expect(runes()).toBe(before);
  });
});

describe('R4: nghỉ ở điểm an toàn lưu máu theo chỉ số kit', () => {
  it('character.rest ghi hp / mana bằng characterStats(classKit)', async () => {
    const { run, char } = await setup('guardian');
    const c = char();
    const want = characterStats(content, { ...c, classKit: true }, new Map());
    const old = characterStats(content, { ...c, classKit: false }, new Map());
    expect(want.hp).not.toBe(old.hp);
    expect((await run({ type: 'character.rest' })).ok).toBe(true);
    expect(char().hp).toBe(want.hp);
  });
});
