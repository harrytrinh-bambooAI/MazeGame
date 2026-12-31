// K-251231-587: bản sắc 3 nghề (combat.classIdentity + bảng classKit), đo nhanh bằng sim headless ở cấp 30 và 50.
// Ba thứ tự: (1) dps đòn thường phép Pháp sư > 2 nghề; (2) tốc đánh / tốc đạn / tốc chạy Xạ thủ > 2 nghề; (3) sát thương nhận vào Hộ vệ < 2 nghề.
import { getContent, type ClassId } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const ROWS = ['#################', '#...............#', '#.P...W.........#', '#...............#', '#################'];
const CLS: ClassId[] = ['guardian', 'ranger', 'mage'];
const mk = (cls: ClassId, level: number, seed = 'ci') => {
  const stats = referenceHeroStats(content, cls, level, undefined, undefined, true);
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed, heroStats: stats, heroKit: kitCombat(content, cls, level), classKit: true });
  w.hero.weapon = content.classes.get(cls)!.starterWeapon as typeof w.hero.weapon;
  return { w, stats };
};
/** Sát thương đòn thường trong 30 s lên quái bất động (máu vô hạn, đứng sát), 3 seed. */
function dps(cls: ClassId, level: number): { dps: number; attacks: number } {
  let dmg = 0;
  let att = 0;
  for (const seed of ['a', 'b', 'c']) {
    const { w } = mk(cls, level, seed);
    const e = w.enemies[0]!;
    w.hero.pos = { x: w.hero.pos.x + 400, y: w.hero.pos.y }; // rời điểm xuất phát an toàn
    const home = { x: w.hero.pos.x + 56, y: w.hero.pos.y };
    for (let t = 0; t < 30000; t += STEP_MS) {
      e.hp = e.maxHp = 1e9;
      e.cooldownUntil = 1e9;
      e.pos = { ...home };
      w.hero.setFacing(1, 0);
      w.step({ ...NO_INPUT, attack: true });
      for (const ev of w.drainEvents()) {
        if (ev.type === 'enemyHit') dmg += ev.damage;
        if (ev.type === 'heroAttack') att++;
      }
    }
  }
  return { dps: dmg / 90, attacks: att / 90 };
}
/** Một đòn thô 100 trúng bé: máu mất (tuyệt đối và % máu tối đa). */
function taken(cls: ClassId, level: number) {
  const { w } = mk(cls, level);
  for (const e of w.enemies) e.cooldownUntil = 1e9;
  const hp0 = w.hero.hp;
  w.damageHero(100, { x: w.hero.pos.x + 20, y: w.hero.pos.y }, 0);
  return { lost: hp0 - w.hero.hp, pct: (hp0 - w.hero.hp) / w.hero.maxHp, maxHp: w.hero.maxHp };
}

describe.each([30, 50])('bản sắc 3 nghề ở cấp %i', (L) => {
  const rows = CLS.map((c) => {
    const s = mk(c, L).stats;
    const id = content.combat.classIdentity?.[c];
    const d = dps(c, L);
    const t = taken(c, L);
    const proj = (content.combat.ranged as Record<string, { projectileSpeed: number; windupMs: number; recoverMs: number }>)[content.classes.get(c)!.starterWeapon];
    const cycle = proj ? (proj.windupMs + proj.recoverMs) / (id?.atkSpeed ?? 1) : 0;
    return { c, hp: s.hp, def: s.def, speed: s.speed, dps: d.dps, att: d.attacks, cycle, projSpeed: proj ? proj.projectileSpeed * (id?.projSpeed ?? 1) : 0, lost: t.lost, pct: t.pct };
  });
  const by = Object.fromEntries(rows.map((r) => [r.c, r])) as Record<ClassId, (typeof rows)[number]>;
  it('in bảng đo', () => {
    process.stderr.write(`cấp ${L}\n` + rows.map((r) => `${r.c.padEnd(9)} hp ${r.hp} def ${r.def} chạy ${r.speed} dps ${r.dps.toFixed(1)} đòn/s ${r.att.toFixed(2)} chu kỳ ${r.cycle.toFixed(0)}ms đạn ${r.projSpeed.toFixed(0)} nhận100→ -${r.lost} (${(r.pct * 100).toFixed(1)}% máu)`).join('\n') + '\n');
  });
  it('(1) dps đòn thường phép Pháp sư > Hộ vệ và Xạ thủ', () => {
    expect(by.mage.dps).toBeGreaterThan(by.guardian.dps);
    expect(by.mage.dps).toBeGreaterThan(by.ranger.dps);
  });
  it('(1b) Pháp sư máu và thủ thấp nhất', () => {
    expect(by.mage.hp).toBeLessThan(by.ranger.hp);
    expect(by.mage.hp).toBeLessThan(by.guardian.hp);
    expect(by.mage.def).toBeLessThan(by.ranger.def);
    expect(by.mage.def).toBeLessThan(by.guardian.def);
  });
  it('(2) Xạ thủ: tốc đánh, tốc đạn, tốc chạy cao nhất', () => {
    expect(by.ranger.att).toBeGreaterThan(by.guardian.att);
    expect(by.ranger.att).toBeGreaterThan(by.mage.att);
    expect(by.ranger.projSpeed).toBeGreaterThan(by.mage.projSpeed);
    expect(by.ranger.speed).toBeGreaterThan(by.guardian.speed);
    expect(by.ranger.speed).toBeGreaterThan(by.mage.speed);
    expect(by.ranger.speed / Math.min(by.guardian.speed, by.mage.speed)).toBeLessThanOrEqual(1.3); // giới hạn phím ảo: tối đa +30% so với nghề chậm nhất (kể cả giày)
  });
  it('(3) Hộ vệ nhận sát thương ít nhất (tuyệt đối và % máu) và hồi máu cao nhất', () => {
    expect(by.guardian.lost).toBeLessThan(by.ranger.lost);
    expect(by.guardian.lost).toBeLessThan(by.mage.lost);
    expect(by.guardian.pct).toBeLessThan(by.ranger.pct);
    expect(by.guardian.pct).toBeLessThan(by.mage.pct);
    const regen = (c: ClassId) => kitCombat(content, c, L)!.hpRegenPct;
    expect(regen('guardian')).toBeGreaterThan(regen('ranger'));
    expect(regen('guardian')).toBeGreaterThan(regen('mage'));
  });
  it('(4) K-608: Hộ vệ nhận ít hơn rõ (dmgTakenMul < 1) và gây nhiều hơn bản cũ (dmgMul > 1); nghề khác không giảm nhận', () => {
    const id = content.combat.classIdentity!;
    expect(id.guardian!.dmgTakenMul).toBe(0.5);
    expect(id.guardian!.dmgMul).toBeGreaterThan(1);
    expect(id.ranger!.dmgTakenMul).toBe(1);
    expect(id.mage!.dmgTakenMul).toBe(1);
    expect(kitCombat(content, 'guardian', L)!.dmgTakenMul).toBe(id.guardian!.dmgTakenMul);
  });
  it('(5) K-622: nghề ẩn Sát Thủ không có bản sắc (không khoá classIdentity, kit không mang atkSpeed/projSpeedMul/dmgMul/dmgTakenMul)', () => {
    expect(content.combat.classIdentity!.assassin).toBeUndefined();
    const k = kitCombat(content, 'assassin', L)!;
    for (const key of ['atkSpeed', 'projSpeedMul', 'dmgMul', 'dmgTakenMul'] as const) expect(k[key]).toBeUndefined();
  });
});

// K-251231-624 R3-H1: dmgTakenMul của bản sắc KHÔNG được biến mọi đòn thành "đỡ đòn" (khiên); không khiên thì phải bị đẩy lùi / hurt như thường.
describe('Hộ vệ live: đòn không đỡ vẫn là hurt (R3-H1)', () => {
  const hit = (shield: boolean) => {
    const { w } = mk('guardian', 30);
    for (const e of w.enemies) e.cooldownUntil = 1e9;
    w.hero.hasShield = shield;
    w.hero.setFacing(1, 0);
    w.hero.iframesUntil = 0;
    w.drainEvents();
    w.damageHero(100, { x: w.hero.pos.x + 20, y: w.hero.pos.y }, 0);
    return { w, ev: w.drainEvents() };
  };
  it('không khiên: không heroBlock, state hurt, bị đẩy lùi', () => {
    const { w, ev } = hit(false);
    expect(w.hero.kitDmgTaken).toBe(0.5);
    expect(ev.some((e) => e.type === 'heroBlock')).toBe(false);
    expect(w.hero.state).toBe('hurt');
    expect(w.hero.knock.until).toBeGreaterThan(w.time);
  });
  it('có khiên, đòn trực diện: vẫn heroBlock, không đẩy lùi', () => {
    const { w, ev } = hit(true);
    expect(ev.some((e) => e.type === 'heroBlock')).toBe(true);
    expect(w.hero.state).toBe('block');
  });
});

// K-251231-624 R3-M2: đòn pet (noKit) không nhận dmgMul bản sắc của chủ; đòn của chủ thì có.
describe('dmgMul bản sắc: pet không thừa hưởng (R3-M2)', () => {
  it('Pháp sư: hitEnemy thường ×dmgMul, noKit ×1', () => {
    const dmgOf = (noKit: boolean) => {
      const { w } = mk('mage', 30);
      const e = w.enemies[0]!;
      e.hp = e.maxHp = 1e9;
      w.drainEvents();
      w.hitEnemy(e, 100, { x: e.pos.x - 10, y: e.pos.y }, 0, 0, { seat: 0, noCrit: true, noKit });
      return 1e9 - e.hp;
    };
    expect(dmgOf(false)).toBeGreaterThan(dmgOf(true) * 1.5);
  });
});
