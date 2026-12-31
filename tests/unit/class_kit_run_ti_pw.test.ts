// Jennie R1 (K-251227-122): chạy KIT-TI-01..13, KIT-PW-01..05/08/10, KIT-ST-02/06/10 ở tầng dịch vụ / domain / sim. Mỗi `it` ghi mã TC ở đầu tên.
import { getContent, type ClassId } from '@/content';
import { newRequestId } from '@/core/ids';
import { kitCombat, kitProgressFlags, kitResolve, kitSkillsFor, kitSkillsOf, kitVault } from '@/domain/character/classKit';
import { characterPower, powerOfStats } from '@/domain/character/power';
import { totalExpToReach } from '@/domain/character/progression';
import { runeOf, tierOf } from '@/domain/character/skillBooks';
import { pickAutoEquips } from '@/domain/autoequip/autoequip';
import { characterStats } from '@/domain/items/equipment';
import { craftItemSpec, getTemplate, makeItemRecord } from '@/domain/items/items';
import type { ItemRecord } from '@/domain/records';
import { LocalGameService } from '@/services/local/LocalGameService';
import { parseAsciiLevel } from '@/sim/level';
import { NO_INPUT } from '@/sim/types';
import { World } from '@/sim/world';
import { MemoryStorage } from '@/storage/memoryStorage';

const content = getContent();
const none = new Map();
const PAGES = content.progression.skillBooks.tierCost;
const log = (tc: string, msg: string) => console.log(`[EVID ${tc}] ${msg}`);

async function setup(classId: ClassId, level: number, pages = 30, runeQty = 2) {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId, gender: 'female' });
  await svc.openCharacter(c.id);
  const rune = content.progression.skillBooks.runes[0]!.id;
  const run = <R = unknown>(cmd: { type: string } & Record<string, unknown>) => svc.dispatch<R>({ charId: c.id, requestId: newRequestId(), ...cmd });
  await run({ type: 'dev.grant', exp: totalExpToReach(content.progression, level), stacks: { 'page:skill': pages, [`rune:${rune}`]: runeQty } });
  const char = () => svc.view(c.id)!.character;
  const stack = (k: string) => svc.view(c.id)!.stacks.get(k)?.qty ?? 0;
  return { run, char, stack, rune, svc, id: c.id };
}
const ks = (id: string) => content.classKit.skills.find((x) => x.id === id)!;
const flagsFor = (f: Readonly<Record<string, true>>, id: string) => ({ ...f, [`kitslot:1:${id}`]: true as const });

describe('KIT-ST chạy lại (tốc chạy)', () => {
  const st = (c: ClassId, lv: number) => characterStats(content, { classId: c, level: lv, equipment: {}, flags: {}, classKit: true }, none);
  it('KIT-ST-02 Sữa cấp 50', () => {
    const s = st('guardian', 50);
    log('KIT-ST-02', JSON.stringify(s));
    expect([s.hp, Math.round(s.mana), Math.round(s.atk), Math.round(s.def)]).toEqual([1130, 104, 139, 128]);
    expect(Math.abs(s.speed - 200)).toBeLessThanOrEqual(1);
  });
  it('KIT-ST-06 Kem cấp 1 và 50', () => {
    const a = st('mage', 1), b = st('mage', 50);
    log('KIT-ST-06', `L1 ${JSON.stringify(a)} | L50 ${JSON.stringify(b)}`);
    expect([a.hp, a.mana, a.atk, a.def]).toEqual([80, 100, 14, 2]) // K-587 (bản sắc Pháp sư, duyệt 31/12): hp 95→80, atk 13→14, def 3→2;
    expect([b.hp, b.mana, Math.round(b.atk), Math.round(b.def)]).toEqual([472, 492, 161, 31]);
    expect(Math.abs(b.speed - 200)).toBeLessThanOrEqual(1);
    expect(Math.abs(a.speed - 200)).toBeLessThanOrEqual(1);
  });
  it('KIT-ST-10 Bơ cấp 1 và 50', () => {
    const a = st('ranger', 1), b = st('ranger', 50);
    log('KIT-ST-10', `L1 ${JSON.stringify(a)} | L50 ${JSON.stringify(b)}`);
    expect([a.hp, a.mana, a.atk, a.def]).toEqual([100, 60, 12, 5]);
    expect(a.speed).toBe(228) // K-587 (bản sắc Xạ thủ nhanh): 220→228;
    expect([b.hp, Math.round(b.mana), Math.round(b.atk), b.def]).toEqual([639, 232, 130, 54]);
    expect(b.speed).toBe(228);
  });
});

describe('KIT-TI', () => {
  it('KIT-TI-01 Kem cấp 30 nâng Mưa Lửa 1 lần', async () => {
    const { run, char, stack } = await setup('mage', 30, 10);
    expect(char().level).toBe(30);
    const id = 'kit_mage_lua_30';
    const p0 = stack('page:skill');
    const r = await run({ type: 'skill.upgrade', skillId: id });
    expect(r.ok).toBe(true);
    expect(p0 - stack('page:skill')).toBe(PAGES[0]);
    expect(PAGES[0]).toBe(2);
    expect(char().flags[`skilltier:${id}:2`]).toBe(true);
    const sk = kitVault(content, 'mage', 30, char().flags).flatMap((l) => l.skills).find((x) => x.skill.id === id)!;
    expect(sk.skill.name).toContain('Bậc 2');
    log('KIT-TI-01', `ok=${r.ok} trang ${p0}->${stack('page:skill')} cờ skilltier:${id}:2=${char().flags[`skilltier:${id}:2`]} tên="${sk.skill.name}"`);
  });
  it('KIT-TI-02 Kem cấp 20 nâng chiêu cấp 40 -> khoá, không tốn trang', async () => {
    const { run, char, stack } = await setup('mage', 20, 10);
    expect(char().level).toBe(20);
    const p0 = stack('page:skill');
    const r = await run({ type: 'skill.upgrade', skillId: 'kit_mage_lua_40' });
    expect(r.ok).toBe(false);
    expect(stack('page:skill')).toBe(p0);
    log('KIT-TI-02', `ok=${r.ok} code=${JSON.stringify((r as { error?: unknown }).error ?? r)} trang ${p0}->${stack('page:skill')}`);
  });
  it('KIT-TI-03 Núi Lửa bậc 3 = x1,2 sát thương so với bậc 1', () => {
    const base = ks('kit_mage_lua_50');
    const t1 = kitResolve(content, base as Parameters<typeof kitResolve>[1], {});
    const t3 = kitResolve(content, base as Parameters<typeof kitResolve>[1], { 'skilltier:kit_mage_lua_50:2': true, 'skilltier:kit_mage_lua_50:3': true });
    const d1 = t1.params['damageMul'] as number, d3 = t3.params['damageMul'] as number;
    log('KIT-TI-03', `damageMul bậc1=${d1} bậc3=${d3} tỉ lệ=${(d3 / d1).toFixed(4)}`);
    expect(d3 / d1).toBeCloseTo(1.2, 3);
  });
  it('KIT-TI-04 Bơ Bão Gió bậc 3: hồi chiêu 14400 ms', () => {
    const base = ks('kit_ranger_gio_50');
    const t3 = kitResolve(content, base as Parameters<typeof kitResolve>[1], { 'skilltier:kit_ranger_gio_50:2': true, 'skilltier:kit_ranger_gio_50:3': true });
    const rows = ['#############', '#...........#', '#.P...W.....#', '#...........#', '#############'];
    const stats = characterStats(content, { classId: 'ranger', level: 50, equipment: {}, flags: {}, classKit: true }, none);
    const w = new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed: 's', heroStats: stats, classKit: true, heroKit: kitCombat(content, 'ranger', 50) });
    w.step({ ...NO_INPUT });
    const cd1 = w.hero.skillCooldown(kitResolve(content, base as Parameters<typeof kitResolve>[1], {}));
    const cd3 = w.hero.skillCooldown(t3);
    log('KIT-TI-04', `cooldown gốc=${base.cooldownMs} sau bậc3 (trước nghề)=${t3.cooldownMs} thực tế bậc1=${cd1} bậc3=${cd3}`);
    expect(cd3).toBe(14400);
  });
  it('KIT-TI-05 Hộ Thần (khiên) bậc 3: thời gian 4,8 s', () => {
    const base = ks('kit_guardian_kim_50');
    const t3 = kitResolve(content, base as Parameters<typeof kitResolve>[1], { 'skilltier:kit_guardian_kim_50:2': true, 'skilltier:kit_guardian_kim_50:3': true });
    log('KIT-TI-05', `durationMs gốc=${base.params['durationMs']} bậc3=${t3.params['durationMs']}`);
    expect(t3.params['durationMs']).toBe(4800);
  });

  const PAIRS: Record<'guardian' | 'mage' | 'ranger', [string, string][]> = {
    guardian: [['star_shield_1', 'kit_guardian_kim_10'], ['thunder_step_2', 'kit_guardian_kim_20'], ['thunder_step_2_v', 'kit_guardian_tho_20'], ['star_shield_1_v', 'kit_guardian_kim_30'], ['light_dome_3', 'kit_guardian_kim_50']],
    mage: [['fireball_1', 'kit_mage_lua_10'], ['fireball_1_v', 'kit_mage_lua_20'], ['ice_ring_2', 'kit_mage_bang_20'], ['ice_ring_2_v', 'kit_mage_bang_30'], ['light_storm_3', 'kit_mage_lua_40']],
    ranger: [['leaf_arrow_1', 'kit_ranger_thucvat_10'], ['vine_trap_2', 'kit_ranger_thucvat_20'], ['leaf_arrow_1_v', 'kit_ranger_gio_20'], ['vine_trap_2_v', 'kit_ranger_thucvat_30'], ['star_rain_3', 'kit_ranger_gio_40']],
  };
  const TC07 = { guardian: 'KIT-TI-07a', mage: 'KIT-TI-07b', ranger: 'KIT-TI-07c' } as const;
  for (const cls of ['guardian', 'mage', 'ranger'] as const) {
    it(`${TC07[cls]} ${cls}: 5 cặp chiêu cũ bậc 3 -> chiêu mốc bậc 3`, async () => {
      const out: string[] = [];
      for (const [old, kit] of PAIRS[cls]) {
        const { run, char, stack } = await setup(cls, 50, 30);
        const def = content.skills.get(old)!;
        const base = def.variantOf ?? old; // biến thể dùng khoá của chiêu gốc
        // dựng bậc 3 chiêu cũ bằng lệnh thật nếu được, không thì bằng cờ (như classKitFix.test.ts)
        const u1 = await run({ type: 'skill.upgrade', skillId: base });
        const how = u1.ok ? 'skill.upgrade' : 'dev.grant cờ';
        if (u1.ok) await run({ type: 'skill.upgrade', skillId: base });
        else await run({ type: 'dev.grant', flags: [`skilltier:${base}:2`, `skilltier:${base}:3`] });
        const pagesBefore = stack('page:skill');
        const pf = kitProgressFlags(content, ks(kit), char().flags);
        const tier = tierOf(pf, kit);
        const nm = kitResolve(content, ks(kit) as Parameters<typeof kitResolve>[1], char().flags).name;
        out.push(`${old}->${kit}: ${how}, bậc=${tier}, "${nm}", trang=${pagesBefore}`);
        expect(tier, `${old}->${kit}`).toBe(3);
        expect(nm).toContain('Bậc 3');
        expect(stack('page:skill')).toBe(pagesBefore);
      }
      log(TC07[cls], out.join(' | '));
    });
  }
  it('KIT-TI-08 Ấn chiêu cũ tính ở chiêu mốc (Sữa kim_10)', async () => {
    const { run, char, rune } = await setup('guardian', 50);
    await run({ type: 'dev.grant', flags: ['skilltier:star_shield_1:2', 'skilltier:star_shield_1:3', `skillrune:star_shield_1:${rune}`] });
    const withRune = kitResolve(content, ks('kit_guardian_kim_10') as Parameters<typeof kitResolve>[1], char().flags);
    const { [`skillrune:star_shield_1:${rune}`]: _x, ...noRune } = char().flags;
    const without = kitResolve(content, ks('kit_guardian_kim_10') as Parameters<typeof kitResolve>[1], noRune);
    log('KIT-TI-08', `Ấn=${runeOf(kitProgressFlags(content, ks('kit_guardian_kim_10'), char().flags), 'kit_guardian_kim_10')} params có Ấn=${JSON.stringify(withRune.params)} / không=${JSON.stringify(without.params)}`);
    expect(JSON.stringify(withRune)).not.toBe(JSON.stringify(without));
    expect(runeOf(kitProgressFlags(content, ks('kit_guardian_kim_10'), char().flags), 'kit_guardian_kim_10')).toBe(rune);
  });
  it('KIT-TI-09 Sữa cấp 50: gắn / tháo Ấn trên kim_50', async () => {
    const { run, char, rune, stack } = await setup('guardian', 50);
    const id = 'kit_guardian_kim_50';
    const direct = await run({ type: 'rune.equip', skillId: id, runeId: rune });
    log('KIT-TI-09', `gắn thẳng (bậc 1): ok=${direct.ok} ${JSON.stringify(direct)}`);
    // Cần bậc 3 theo luật sách (ô Ấn mở ở bậc 3); nâng bậc rồi gắn
    await run({ type: 'skill.upgrade', skillId: id });
    await run({ type: 'skill.upgrade', skillId: id });
    const q0 = stack(`rune:${rune}`);
    const eq = await run({ type: 'rune.equip', skillId: id, runeId: rune });
    expect(eq.ok).toBe(true);
    expect(stack(`rune:${rune}`)).toBe(q0 - 1);
    const off = await run({ type: 'rune.equip', skillId: id, runeId: null });
    expect(off.ok).toBe(true);
    expect(stack(`rune:${rune}`)).toBe(q0);
    expect(Object.keys(char().flags).filter((f) => f.startsWith('skillrune:'))).toEqual([]);
    log('KIT-TI-09', `bậc 3 gắn ok=${eq.ok} Ấn ${q0}->${q0 - 1}; tháo ok=${off.ok} Ấn về ${stack(`rune:${rune}`)}`);
  });
  it('KIT-TI-10 thừa hưởng bậc 2 rồi nâng lên 3: chỉ tốn phí 2->3', async () => {
    const { run, stack } = await setup('mage', 50, 30);
    await run({ type: 'dev.grant', flags: ['skilltier:fireball_1:2'] });
    const p0 = stack('page:skill');
    const r = await run({ type: 'skill.upgrade', skillId: 'kit_mage_lua_10' });
    log('KIT-TI-10', `ok=${r.ok} trang ${p0}->${stack('page:skill')} (phí 2->3 = ${PAGES[1]}, 1->2 = ${PAGES[0]})`);
    expect(r.ok).toBe(true);
    expect(p0 - stack('page:skill')).toBe(PAGES[1]);
  });
  it('KIT-TI-11 chiêu mới kitOnly: bậc đầu 1, nâng 1 lần -> bậc 2 tốn 2 trang', async () => {
    const { run, char, stack } = await setup('mage', 50, 10);
    const id = 'kit_mage_lua_50';
    expect(ks(id).kitOnly).toBe(true);
    expect(tierOf(kitProgressFlags(content, ks(id), char().flags), id)).toBe(1);
    const p0 = stack('page:skill');
    const r = await run({ type: 'skill.upgrade', skillId: id });
    expect(r.ok).toBe(true);
    expect(tierOf(kitProgressFlags(content, ks(id), char().flags), id)).toBe(2);
    expect(p0 - stack('page:skill')).toBe(2);
    log('KIT-TI-11', `bậc đầu=1; nâng ok=${r.ok} bậc=2 trang ${p0}->${stack('page:skill')}`);
  });
  it('KIT-TI-12 6 biến thể cũ thành chiêu mốc riêng', async () => {
    const olds = ['star_shield_1_v', 'thunder_step_2_v', 'leaf_arrow_1_v', 'vine_trap_2_v', 'fireball_1_v', 'ice_ring_2_v']; // Khiên Neo, Sấm Rền, Tên Chẻ Ba, Dây Trói, Lửa Nảy, Tường Băng
    const found = olds.map((o) => content.classKit.skills.find((s) => (s as { from?: string }).from === o));
    log('KIT-TI-12', olds.map((o, i) => `${content.skills.get(o)?.name}(${o}) -> ${found[i]?.id ?? 'KHÔNG CÓ'} "${found[i]?.name}"`).join(' | '));
    for (const f of found) expect(f).toBeTruthy();
    // người chơi đã học biến thể cũ trước đó: cờ không mất, chiêu mốc vẫn dùng được
    const { run, char } = await setup('mage', 50);
    await run({ type: 'dev.grant', flags: ['variant:fireball_1', 'skillform:fireball_1'] });
    expect(char().flags['variant:fireball_1']).toBe(true);
    expect(kitSkillsOf(content, 'mage').some((s) => s.name === 'Lửa Nảy')).toBe(true);
  });
  it('KIT-TI-13 chưa nâng gì: ra chiêu đúng bảng mốc, không bậc ảo', async () => {
    const { char } = await setup('guardian', 30);
    const k = kitSkillsFor(content, 'guardian', 30, flagsFor(char().flags, 'kit_guardian_kim_10')).K!;
    const json = ks('kit_guardian_kim_10');
    const old = content.skills.get('star_shield_1')!;
    log('KIT-TI-13', `chiêu=${k.id} tên="${k.name}" mana=${k.manaCost} cd=${k.cooldownMs} (json ${json.manaCost}/${json.cooldownMs}; skills.json cũ ${old.manaCost}/${old.cooldownMs}, unlock=${old.unlock}, kit unlock=${json.unlock})`);
    expect(k.id).toBe('kit_guardian_kim_10');
    expect(k.name).not.toContain('Bậc');
    expect(k.manaCost).toBe(json.manaCost);
    expect(k.cooldownMs).toBe(json.cooldownMs);
  });
});

describe('KIT-PW', () => {
  const mk = (c: ClassId, kit: boolean) => characterStats(content, { classId: c, level: 50, equipment: {}, flags: {}, classKit: kit }, none);
  it('KIT-PW-01 Sữa cấp 50: Phòng thủ x1 ~549 (không phải 677)', () => {
    const s = mk('guardian', true);
    const p = powerOfStats(s, true);
    const pc = characterPower(content, { classId: 'guardian', level: 50, equipment: {}, flags: {}, classKit: true }, none);
    log('KIT-PW-01', `stats=${JSON.stringify(s)} powerOfStats(true)=${p} characterPower=${pc}`);
    expect(Math.abs(p - 549)).toBeLessThanOrEqual(2);
    expect(pc).toBe(p);
    expect(p).not.toBe(677);
  });
  it('KIT-PW-02 Kem ~469 (K-587), Bơ ~423, Sữa > Kem > Bơ', () => {
    const g = powerOfStats(mk('guardian', true), true), m = powerOfStats(mk('mage', true), true), r = powerOfStats(mk('ranger', true), true);
    log('KIT-PW-02', `Sữa=${g} Kem=${m} Bơ=${r}`);
    expect(Math.abs(m - 469)).toBeLessThanOrEqual(2);
    expect(Math.abs(r - 423)).toBeLessThanOrEqual(2);
    expect(g).toBeGreaterThan(m);
    expect(m).toBeGreaterThan(r);
  });
  it('KIT-PW-03 cờ tắt: công thức cũ 502', () => {
    const s = mk('guardian', false);
    const p = powerOfStats(s);
    log('KIT-PW-03', `stats cũ=${JSON.stringify(s)} power=${p}`);
    expect(Math.abs(p - 502)).toBeLessThanOrEqual(2);
    expect(p).toBe(Math.round(s.hp / 10 + s.mana / 10 + 2 * s.atk + 2 * s.def + s.speed / 10)); // Phòng thủ x2
  });
  it('KIT-PW-05 tự mặc đồ chọn theo Phòng thủ x1', () => {
    let n = 0;
    const item = (stats: [string, number][]): ItemRecord => {
      const spec = craftItemSpec(content, { template: getTemplate(content, 'forest_helmet'), level: 5, rarity: 'common', forClass: 'guardian', variant: 'defense' });
      const rec = makeItemRecord(spec, { id: `a${++n}`, charId: 'c', source: 'DROP', now: n });
      return { ...rec, stats: stats.map(([stat, value]) => ({ stat, value })) as ItemRecord['stats'], affixes: [] };
    };
    const A = item([['atk', 10]]), B = item([['def', 10]]);
    const hero = { id: 'c', level: 50, classId: 'guardian', equipment: {} } as never;
    const items = new Map([A, B].map((x) => [x.id, x]));
    const on = pickAutoEquips(content, hero, items, [B.id, A.id], true, true);
    const off = pickAutoEquips(content, hero, items, [B.id, A.id], true, false);
    log('KIT-PW-05', `A=+10 Công, B=+10 Thủ; cờ bật chọn ${on.map((i) => (i === A.id ? 'A(Công)' : 'B(Thủ)'))}; cờ tắt chọn ${off.map((i) => (i === A.id ? 'A(Công)' : 'B(Thủ)'))}`);
    expect(on).toEqual([A.id]);
  });
  it('KIT-PW-08 chí mạng 100%: enemyHit / bossHit có crit:true; cờ tắt không có khoá crit', () => {
    const rows = ['#############', '#...........#', '#.P...W.....#', '#...........#', '#############'];
    const mkw = (kit: boolean) => {
      const stats = characterStats(content, { classId: 'ranger', level: 50, equipment: {}, flags: {}, classKit: kit }, none);
      const hk = kitCombat(content, 'ranger', 50)!;
      const w = new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed: 'pw8', heroStats: { ...stats, mana: 9999 }, classKit: kit, heroKit: { ...hk, critRate: 1 } });
      w.step({ ...NO_INPUT });
      w.drainEvents();
      return w;
    };
    const hit = (w: World) => {
      const e = w.enemies[0]!;
      e.hp = 1e9;
      e.cooldownUntil = 1e9;
      w.hitEnemy(e, 100, w.hero.pos, 0, 0, { seat: 0 });
      return w.drainEvents().filter((x) => x.type === 'enemyHit') as unknown as { crit?: boolean; damage: number }[];
    };
    const on = hit(mkw(true)), off = hit(mkw(false));
    log('KIT-PW-08', `cờ bật: ${JSON.stringify(on)} | cờ tắt: ${JSON.stringify(off)}`);
    expect(on[0]!.crit).toBe(true);
    expect('crit' in off[0]!).toBe(false);
  });
  it('KIT-PW-10 Sữa cấp 50 nghỉ: HP 1130, Mana ~104', async () => {
    const { run, char, svc, id } = await setup('guardian', 50);
    await run({ type: 'character.rest' });
    log('KIT-PW-10', `hp=${char().hp} mana=${char().mana}`);
    expect(char().hp).toBe(1130);
    expect(Math.abs((char().mana ?? 0) - 104)).toBeLessThanOrEqual(1);
    void svc; void id;
  });
});
