// Helen K-251227-116 · chạy KIT-ST (vitest phần máy) + KIT-SL (luật 3 ô). Không sửa src/.
import { getContent, type ClassId } from '@/content';
import { newRequestId } from '@/core/ids';
import { kitCombat, kitLoadoutIds, kitSkillsFor, kitSkillsOf, kitVault, kitSlotsAfter } from '@/domain/character/classKit';
import { characterStats, NO_GEAR } from '@/domain/items/equipment';
import { parseAsciiLevel } from '@/sim/level';
import { NO_INPUT } from '@/sim/types';
import { World } from '@/sim/world';
import { Rng } from '@/core/rng';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';

const content = getContent();
const ROWS = ['#############', '#...........#', '#.P...W.....#', '#...........#', '#############'];
const NO = { ...NO_INPUT };
const st = (classId: ClassId, level: number, classKit = true) => characterStats(content, { classId, level, equipment: {}, flags: {}, classKit }, new Map());
function mk(seed: string, cls: ClassId, level: number, classKit = true) {
  const stats = st(cls, level, classKit);
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed, heroStats: { ...stats, mana: 9999 }, classKit, heroKit: kitCombat(content, cls, level) });
  w.hero.mana = 9999;
  w.step(NO);
  w.drainEvents();
  return w;
}
const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;
function mk2(seed: string) {
  const rows = ['#############', '#...........#', '#.P...W...W.#', '#...........#', '#############'];
  const stats = st('ranger', 50);
  const w = new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed, heroStats: { ...stats, mana: 9999 }, classKit: true, heroKit: kitCombat(content, 'ranger', 50) });
  w.hero.mana = 9999; w.step(NO); w.drainEvents(); return w;
}
function hits(w: World, n: number, atk = 100) {
  const e = w.enemies[0]!;
  e.hp = 1e9; e.cooldownUntil = 1e9; e.defense = 0;
  const out: { d: number; crit: boolean }[] = [];
  for (let i = 0; i < n; i++) {
    w.hitEnemy(e, atk, w.hero.pos, 0, 0, { seat: 0 });
    for (const ev of w.drainEvents()) if (ev.type === 'enemyHit') out.push({ d: ev.damage, crit: !!ev.crit });
  }
  return out;
}
function hpAfter(cls: ClassId, kit: boolean, ticks: number, start = 100) {
  const w = mk('hp', cls, 50, kit);
  for (const e of w.enemies) e.cooldownUntil = 1e9;
  w.hero.hp = start;
  for (let i = 0; i < ticks; i++) w.step(NO);
  return w.hero.hp;
}
const fmt = (s: ReturnType<typeof st>) => `HP ${s.hp} Mana ${s.mana} Atk ${s.atk} Def ${s.def} Spd ${s.speed}`;

describe('KIT-ST', () => {
  it('ST-01 Sữa L1', () => { const s = st('guardian', 1); console.log('ST-01', fmt(s)); expect([s.hp, s.mana, s.atk, s.def, s.speed]).toEqual([150, 30, 12, 10, 200]); });
  it('ST-02 Sữa L50', () => { const s = st('guardian', 50); console.log('ST-02', fmt(s)); expect(s.hp).toBe(1130); expect(near(s.mana, 104, 1)).toBe(true); expect(near(s.atk, 139, 1)).toBe(true); expect(near(s.def, 128, 1)).toBe(true); expect(near(s.speed, 200, 1)).toBe(true); });
  it('ST-03 hồi máu 1%/s Sữa', () => {
    const w = mk('c', 'guardian', 50, true); const per = w.hero.maxHp * 0.01;
    const gain = hpAfter('guardian', true, 600) - 100; const off = hpAfter('guardian', false, 600) - 100;
    // đầy máu không vượt tối đa
    const wf = mk('c', 'guardian', 50, true); for (const e of wf.enemies) e.cooldownUntil = 1e9; for (let i = 0; i < 600; i++) wf.step(NO);
    console.log('ST-03', { per, gain, off, full: wf.hero.hp, max: wf.hero.maxHp });
    expect(near(gain, per * 10, per * 1.5)).toBe(true); expect(off).toBe(0); expect(wf.hero.hp).toBeLessThanOrEqual(wf.hero.maxHp);
  });
  it('ST-04 đòn thường x1,15', () => {
    const run = (kit: boolean) => { const w = mk('d4', 'guardian', 50, kit); w.hero.critRate = 0; const e = w.enemies[0]!; e.hp = 1e9; e.defense = 0; e.cooldownUntil = 1e9; e.pos = { x: w.hero.pos.x + 20, y: w.hero.pos.y }; w.hero.setFacing(1, 0);
      (w as unknown as { swordHit(h: unknown): void }).swordHit(w.hero); const ev = w.drainEvents().find((x) => x.type === 'enemyHit'); return { dmg: ev && ev.type === 'enemyHit' ? ev.damage : 0, atk: w.hero.atk }; };
    const on = run(true), off = run(false); console.log('ST-04', { on, off, ratio: on.dmg / off.dmg, atkRatio: on.atk / off.atk });
    // so cùng chỉ số tấn công: cờ bật atk khác (chỉ số nghề mới), nên chuẩn hoá theo atk
    expect(near((on.dmg / on.atk) / (off.dmg / off.atk), 1.15, 0.03)).toBe(true);
  });
  it('ST-05 chí mạng Sữa L1/L50', () => {
    const a = kitCombat(content, 'guardian', 1)!, b = kitCombat(content, 'guardian', 50)!; console.log('ST-05', a.critRate, a.critMul, b.critRate, b.critMul);
    expect([a.critRate, a.critMul, b.critRate, b.critMul]).toEqual([0.05, 1.5, 0.05, 1.5]);
  });
  it('ST-06 Kem L1/L50', () => {
    const a = st('mage', 1), b = st('mage', 50); console.log('ST-06 L1', fmt(a), '| L50', fmt(b));
    expect([a.hp, a.mana, a.atk, a.def]).toEqual([95, 100, 13, 3]);
    expect(b.hp).toBe(536); expect(near(b.mana, 492, 1)).toBe(true); expect(near(b.atk, 150, 1)).toBe(true); expect(near(b.def, 37, 1)).toBe(true); expect(b.speed).toBe(200);
  });
  it('ST-07 hồi mana Kem 3/s', () => {
    const rec = (c: ClassId) => { const w = mk('m', c, 50, true); w.hero.mana = 0; for (const e of w.enemies) e.cooldownUntil = 1e9; for (let i = 0; i < 600; i++) w.step(NO); return w.hero.mana; };
    const k = rec('mage'), s = rec('guardian'); console.log('ST-07', { kem: k, sua: s });
    expect(near(k, 30, 1.5)).toBe(true); expect(k).toBeGreaterThan(s);
  });
  it('ST-08 Kem hồi chiêu 3400', () => {
    const w = mk('cd', 'mage', 50, true); const sk = kitSkillsOf(content, 'mage').find((s) => s.id === 'kit_mage_lua_10')!;
    w.hero.skills = { K: { ...sk, key: 'K' } }; const t0 = w.time; w.step({ ...NO, skill: 'K' }); const cd = w.hero.cooldownUntil.K! - t0;
    console.log('ST-08', { base: sk.cooldownMs, cd, cdMul: w.hero.cdMul, skillCooldown: w.hero.skillCooldown(sk) });
    expect(w.hero.skillCooldown(sk)).toBe(3400); expect(near(cd, 3400, 60)).toBe(true);
  });
  it('ST-09 Kem không hồi máu', () => { const g = hpAfter('mage', true, 600); console.log('ST-09 hp', g); expect(g).toBe(100); });
  it('ST-10 Bơ L1/L50', () => {
    const a = st('ranger', 1), b = st('ranger', 50); console.log('ST-10 L1', fmt(a), '| L50', fmt(b));
    expect([a.hp, a.mana, a.atk, a.def, a.speed]).toEqual([100, 60, 12, 5, 220]);
    expect(b.hp).toBe(639); expect(near(b.mana, 232, 1)).toBe(true); expect(near(b.atk, 130, 1)).toBe(true); expect(b.def).toBe(54); expect(b.speed).toBe(220);
  });
  it('ST-11 chí mạng Bơ 1/26/50', () => {
    const r = [1, 26, 50].map((l) => kitCombat(content, 'ranger', l)!.critRate); console.log('ST-11', r);
    expect(r[0]).toBeCloseTo(0.15, 6); expect(near(r[1]!, 0.227, 0.005)).toBe(true); expect(r[2]).toBeCloseTo(0.3, 6);
  });
  it('ST-12 hệ số chí mạng Bơ + kỳ vọng ×1,6', () => {
    const m = [1, 26, 50].map((l) => kitCombat(content, 'ranger', l)!.critMul); const k = kitCombat(content, 'ranger', 50)!; const ev = k.critRate * (k.critMul - 1) + 1;
    console.log('ST-12', m, 'EV', ev); expect(m[0]).toBeCloseTo(2, 6); expect(near(m[1]!, 2.5, 0.05)).toBe(true); expect(m[2]).toBeCloseTo(3, 6); expect(near(ev, 1.6, 0.01)).toBe(true);
  });
  it('ST-13 Bơ xuyên 2 quái (đòn thường + chiêu)', () => {
    const w = mk('e', 'ranger', 50, true); const shot = w.fireHeroShot({ x: 1, y: 0 }, { speed: 500, rangeTiles: 6, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0 }, w.hero);
    const m = mk('e', 'mage', 50, true); const ms = m.fireHeroShot({ x: 1, y: 0 }, { speed: 500, rangeTiles: 6, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0 }, m.hero);
    const g = mk('e', 'guardian', 50, true); const gs = g.fireHeroShot({ x: 1, y: 0 }, { speed: 500, rangeTiles: 6, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0 }, g.hero);
    console.log('ST-13 pierceLeft ranger/mage/guardian', shot.pierceLeft, ms.pierceLeft, gs.pierceLeft);
    // chiêu bắn xuyên: Tên Xuyên Lá bắn thật vào 2 quái
    const w2 = mk2('e2'); const sk = kitSkillsOf(content, 'ranger').find((s) => s.id === 'kit_ranger_thucvat_10')!;
    w2.hero.skills = { K: { ...sk, key: 'K' } }; w2.hero.setFacing(1, 0);
    const base = w2.enemies[0]!; const A = base; A.hp = 1e9; A.defense = 0; A.cooldownUntil = 1e9; A.pos = { x: w2.hero.pos.x + 120, y: w2.hero.pos.y };
    const B = w2.enemies[1]; let both = 'n/a (chỉ 1 quái trong màn thử, đo pierceLeft)';
    if (B) { B.hp = 1e9; B.defense = 0; B.cooldownUntil = 1e9; B.pos = { x: A.pos.x + 70, y: A.pos.y }; }
    const hpA = A.hp; const hpB = B?.hp ?? 0; w2.step({ ...NO, skill: 'K' }); for (let i = 0; i < 90; i++) w2.step(NO);
    if (B) both = `A -${hpA - A.hp}, B -${hpB - B.hp}`; console.log('ST-13 skill', both, 'enemies', w2.enemies.length);
    expect(shot.pierceLeft).toBe(99); expect(ms.pierceLeft).toBe(0); expect(gs.pierceLeft).toBe(0);
    if (B) { expect(A.hp).toBeLessThan(hpA); expect(B.hp).toBeLessThan(hpB); }
  });
  it('ST-14 Tên Xuyên Lá hồi 4050', () => {
    const w = mk('cd', 'ranger', 50, true); const sk = kitSkillsOf(content, 'ranger').find((s) => s.id === 'kit_ranger_thucvat_10')!;
    w.hero.skills = { K: { ...sk, key: 'K' } }; const t0 = w.time; w.step({ ...NO, skill: 'K' }); const cd = w.hero.cooldownUntil.K! - t0; console.log('ST-14', { base: sk.cooldownMs, cd, cdMul: w.hero.cdMul });
    expect(w.hero.skillCooldown(sk)).toBe(4050); expect(near(cd, 4050, 60)).toBe(true);
  });
  it('ST-15 trần giảm hồi chiêu 40%', () => {
    const w = mk('d', 'mage', 50, true); const sk = kitSkillsOf(content, 'mage').find((s) => s.id === 'kit_mage_lua_10')!;
    w.hero.applyGear({ ...NO_GEAR, cdr: 0.3 }); console.log('ST-15', { cdMul: w.hero.cdMul, cd: w.hero.skillCooldown(sk) }); expect(w.hero.skillCooldown(sk)).toBe(2400);
  });
  it('ST-16 tất định + 2 lần rng/đòn', () => {
    const a = hits(mk('s1', 'ranger', 50), 200), b = hits(mk('s1', 'ranger', 50), 200), c = hits(mk('s2', 'ranger', 50), 200);
    const w = mk('s3', 'ranger', 50); const s0 = w.rng.state; hits(w, 10); const r = new Rng(s0); for (let i = 0; i < 20; i++) r.next();
    console.log('ST-16', { same: JSON.stringify(a) === JSON.stringify(b), diff: JSON.stringify(a) !== JSON.stringify(c), crits: a.filter((x) => x.crit).length, rng2: JSON.stringify(w.rng.state) === JSON.stringify(r.state) });
    expect(a).toEqual(b); expect(a).not.toEqual(c); expect(w.rng.state).toEqual(r.state);
  });
  it('ST-17 chí mạng áp cả chiêu sát thương, khiên không roll', () => {
    const cast = (crit: number, id: string, cls: ClassId, enemyDist = 150) => {
      const w = mk('x', cls, 50, true); w.hero.critRate = crit; const e = w.enemies[0]!; e.hp = 1e9; e.defense = 0; e.cooldownUntil = 1e9; e.pos = { x: w.hero.pos.x + enemyDist, y: w.hero.pos.y };
      w.hero.skills = { K: { ...kitSkillsOf(content, cls).find((s) => s.id === id)!, key: 'K' } }; w.hero.setFacing(1, 0);
      const s0 = JSON.stringify(w.rng.state); w.step({ ...NO, skill: 'K' }); const evs: number[] = []; const crits: boolean[] = [];
      for (let i = 0; i < 90; i++) { w.step(NO); for (const ev of w.drainEvents()) if (ev.type === 'enemyHit') { evs.push(ev.damage); crits.push(!!ev.crit); } }
      return { evs, crits, rngMoved: JSON.stringify(w.rng.state) !== s0 };
    };
    const hi = cast(1, 'kit_ranger_gio_10', 'ranger'), lo = cast(0, 'kit_ranger_gio_10', 'ranger');
    const sh = cast(1, 'kit_guardian_kim_10', 'guardian');
    console.log('ST-17', { hi, lo, shield: sh });
    expect(hi.evs.length).toBeGreaterThan(0); expect(hi.crits.every(Boolean)).toBe(true);
    expect(near(hi.evs[0]! / lo.evs[0]!, 3, 0.35)).toBe(true);
    // khiên: rng không bị roll chí mạng (chỉ bước sim chung); kiểm không có enemyHit crit
    expect(sh.crits.some(Boolean)).toBe(false);
  });
  it('ST-18 hồi mana Sữa 2 / Bơ 2,5', () => { const g = mk('a', 'guardian', 50).hero.manaRegen, r = mk('a', 'ranger', 50).hero.manaRegen; console.log('ST-18', g, r); expect([g, r]).toEqual([2, 2.5]); });
  it('ST-19 Mana tối đa L50', () => { const v = (['guardian', 'mage', 'ranger'] as const).map((c) => st(c, 50).mana); console.log('ST-19', v); expect(near(v[0]!, 104, 1)).toBe(true); expect(v[1]).toBe(492); expect(near(v[2]!, 232, 1)).toBe(true); expect(v[1]).toBeGreaterThan(Math.max(v[0]!, v[2]!)); });
  it('ST-20 Tốc chạy L1', () => { const v = (['guardian', 'mage', 'ranger'] as const).map((c) => st(c, 1).speed); console.log('ST-20', v); expect(v).toEqual([200, 200, 220]); });
});

describe('KIT-SL', () => {
  const CL = ['guardian', 'ranger', 'mage'] as const;
  it('SL-01 cấp 2 / 3–9', () => {
    const out: Record<string, unknown> = {};
    for (const c of CL) { out[c] = [2, 3, 9].map((l) => kitLoadoutIds(content, c, l)); }
    console.log('SL-01', JSON.stringify(out));
    for (const c of CL) { expect(kitLoadoutIds(content, c, 2)).toEqual([null, null, null]); for (const l of [3, 9]) { const r = kitLoadoutIds(content, c, l); expect(r[0]).toBeTruthy(); expect(r[1]).toBeNull(); expect(r[2]).toBeNull(); expect(r[0]!.startsWith('kit_')).toBe(false); } }
  });
  it('SL-02 cấp 10', () => { const n = (c: ClassId) => kitLoadoutIds(content, c, 10); console.log('SL-02', JSON.stringify(CL.map(n)), Object.keys(kitSkillsFor(content, 'mage', 10)), Object.keys(kitSkillsFor(content, 'guardian', 10)));
    expect(n('mage').filter(Boolean)).toHaveLength(3); expect(n('guardian').filter(Boolean)).toHaveLength(2); expect(n('ranger').filter(Boolean)).toHaveLength(2); expect(n('guardian')[2]).toBeNull(); expect(Object.keys(kitSkillsFor(content, 'mage', 10))).toEqual(['K', 'L', 'SPACE']); });
  it('SL-03 ba chiêu cùng dòng Lửa', async () => {
    const { run, char } = await setup(); const lv = char().level;
    for (const [i, id] of ['kit_mage_lua_10', 'kit_mage_lua_20', 'kit_mage_lua_30'].entries()) expect((await run({ type: 'kit.setSlot', slot: i + 1, skillId: id })).ok).toBe(true);
    const f = Object.keys(char().flags).filter((k) => k.startsWith('kitslot:')); console.log('SL-03', lv, f, kitLoadoutIds(content, 'mage', lv, char().flags));
    expect(kitLoadoutIds(content, 'mage', lv, char().flags)).toEqual(['kit_mage_lua_10', 'kit_mage_lua_20', 'kit_mage_lua_30']); expect(f.sort()).toEqual(['kitslot:1:kit_mage_lua_10', 'kitslot:2:kit_mage_lua_20', 'kitslot:3:kit_mage_lua_30']);
  });
  it('SL-04 ba dòng khác nhau + phím K/L/SPACE', async () => {
    const { run, char } = await setup(); const lv = char().level;
    for (const [i, id] of ['kit_mage_lua_10', 'kit_mage_bang_20', 'kit_mage_set_30'].entries()) expect((await run({ type: 'kit.setSlot', slot: i + 1, skillId: id })).ok).toBe(true);
    const ks = kitSkillsFor(content, 'mage', lv, char().flags); console.log('SL-04', Object.entries(ks).map(([k, s]) => `${k}=${s!.id}`));
    expect([ks.K!.id, ks.L!.id, ks.SPACE!.id]).toEqual(['kit_mage_lua_10', 'kit_mage_bang_20', 'kit_mage_set_30']);
  });
  it('SL-05 đổi chỗ', async () => {
    const { run, char } = await setup(); const lv = char().level;
    await run({ type: 'kit.setSlot', slot: 1, skillId: 'kit_mage_lua_30' }); await run({ type: 'kit.setSlot', slot: 2, skillId: 'kit_mage_bang_20' }); await run({ type: 'kit.setSlot', slot: 3, skillId: 'kit_mage_set_10' });
    await run({ type: 'kit.setSlot', slot: 1, skillId: 'kit_mage_set_10' }); const a = kitLoadoutIds(content, 'mage', lv, char().flags); console.log('SL-05', a);
    expect(a).toEqual(['kit_mage_set_10', 'kit_mage_bang_20', 'kit_mage_lua_30']); expect(new Set(a).size).toBe(3);
  });
  it('SL-06 chiêu khoá (L20 Bơ)', async () => {
    const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true }); await svc.init(); const c = await svc.createCharacter({ name: 'B', classId: 'ranger', gender: 'female' }); await svc.openCharacter(c.id);
    await svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: newRequestId(), exp: 0 }); // cấp mặc định
    const lvOf = () => svc.view(c.id)!.character.level; await svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: newRequestId(), exp: 8000 });
    console.log('SL-06 level', lvOf());
    const flags0 = JSON.stringify(svc.view(c.id)!.character.flags); const r = await svc.dispatch({ charId: c.id, requestId: newRequestId(), type: 'kit.setSlot', slot: 1, skillId: 'kit_ranger_thucvat_30' } as never);
    console.log('SL-06', JSON.stringify(r), 'flags đổi?', flags0 !== JSON.stringify(svc.view(c.id)!.character.flags));
    expect((r as { ok: boolean }).ok).toBe(false); expect(JSON.stringify(svc.view(c.id)!.character.flags)).toBe(flags0);
  });
  it('SL-07 ô 0 và ô 4', async () => { const { run, char } = await setup(); const f0 = JSON.stringify(char().flags); const r0 = await run({ type: 'kit.setSlot', slot: 0, skillId: 'kit_mage_lua_10' }); const r4 = await run({ type: 'kit.setSlot', slot: 4, skillId: 'kit_mage_lua_10' }); console.log('SL-07', JSON.stringify(r0), JSON.stringify(r4));
    expect(r0.ok).toBe(false); expect(r4.ok).toBe(false); expect(JSON.stringify(char().flags)).toBe(f0); });
  it('SL-10 cờ cũ hỏng', () => { const ids = kitLoadoutIds(content, 'mage', 30, { 'kitslot:1:kit_mage_set_50': true, 'kitslot:2:kit_mage_lua_30': true, 'kitslot:3:kit_mage_lua_30': true, 'kitslot:3:nope': true }); console.log('SL-10', ids);
    expect(new Set(ids).size).toBe(3); expect(ids.every(Boolean)).toBe(true); expect(ids).not.toContain('kit_mage_set_50'); });
  it('SL-13 hạ cấp', () => { const flags = { 'kitslot:1:kit_mage_set_30': true } as Record<string, true>; const hi = kitLoadoutIds(content, 'mage', 30, flags); const lo = kitLoadoutIds(content, 'mage', 20, flags); console.log('SL-13', hi, lo, kitVault(content, 'mage', 20, flags).flatMap((l) => l.skills).find((s) => s.id === 'kit_mage_set_30')?.unlocked);
    expect(hi[0]).toBe('kit_mage_set_30'); expect(lo).not.toContain('kit_mage_set_30'); expect(lo.every(Boolean)).toBe(true); });
  it('SL-14 giữ lựa chọn khi lên cấp', () => { const flags = { 'kitslot:1:kit_ranger_gio_10': true } as Record<string, true>; const l10 = kitLoadoutIds(content, 'ranger', 10, flags); const l20 = kitLoadoutIds(content, 'ranger', 20, flags); console.log('SL-14', l10, l20); expect(l10[0]).toBe('kit_ranger_gio_10'); expect(l20[0]).toBe('kit_ranger_gio_10'); });
  it('SL-15 gợi ý mặc định L30 Kem', () => { const l = kitLoadoutIds(content, 'mage', 30); console.log('SL-15', l); expect(l).toEqual(['kit_mage_lua_30', 'kit_mage_bang_30', 'kit_mage_set_30']); });
  it('SL-16 kho đầy L50', () => { const n = (c: ClassId) => kitVault(content, c, 50, {}); const cnt = (c: ClassId) => n(c).reduce((a, l) => a + l.skills.length, 0); console.log('SL-16', cnt('mage'), cnt('ranger'), cnt('guardian'), n('mage').map((l) => l.id), n('mage').map((l) => (l as unknown as { name?: string }).name));
    expect([cnt('mage'), cnt('ranger'), cnt('guardian')]).toEqual([15, 10, 10]); expect(n('mage').every((l) => l.skills.every((s) => s.unlocked))).toBe(true); });
});

async function setup() {
  const svc = new LocalGameService(new MemoryStorage(), content, { allowDev: true }); await svc.init();
  const c = await svc.createCharacter({ name: 'A', classId: 'mage', gender: 'female' }); await svc.openCharacter(c.id);
  await svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: newRequestId(), exp: 50_000_000, stacks: { 'page:skill': 10 } });
  const run = <R = unknown>(cmd: { type: string } & Record<string, unknown>) => svc.dispatch<R>({ charId: c.id, requestId: newRequestId(), ...cmd }) as Promise<{ ok: boolean }>;
  const char = () => svc.view(c.id)!.character; return { run, char };
}
