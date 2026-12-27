// Sửa lỗi soát bec62af (Docs/review/CLASS-KIT-REVIEW.md): R1 ép xuyên vs nổ vùng/nảy, CLASS-DMG Tường Băng + Dây Trói, R5 Hộ Thần, R6 Lao Kim vs boss, R7 cờ chí mạng.
import { getContent, type ClassId } from '@/content';
import { kitCombat, kitSkillsOf } from '@/domain/character/classKit';
import { characterStats } from '@/domain/items/equipment';
import { bossArena } from './bossArenas';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const ROWS = ['#############', '#...........#', '#.P...W...W.#', '#...........#', '#############'];
const NO = { ...NO_INPUT };
const kit = (cls: ClassId, id: string) => ({ ...kitSkillsOf(content, cls).find((s) => s.id === id)!, key: 'K' as const });

function mk(cls: ClassId, level = 50) {
  const stats = characterStats(content, { classId: cls, level, equipment: {}, flags: {}, classKit: true }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'fix', heroStats: { ...stats, mana: 9999 }, classKit: true, heroKit: kitCombat(content, cls, level) });
  w.hero.weapon = content.classes.get(cls)!.starterWeapon as typeof w.hero.weapon; // chiêu mốc chỉ tung với đúng vũ khí của bộ
  w.hero.mana = 9999;
  w.step(NO);
  w.drainEvents();
  return w;
}
const park = (w: World, i: number, dx: number, dy: number) => {
  const e = w.enemies[i]!;
  e.pos = { x: w.hero.pos.x + dx, y: w.hero.pos.y + dy };
  e.hp = 1e6;
  e.cooldownUntil = 1e9;
  e.freezeUntil = 1e9; // đứng im tại chỗ (không đuổi theo bé)
  return e;
};
const cast = (w: World, ticks = 90) => {
  w.hero.setFacing(1, 0);
  w.step({ ...NO, skill: 'K' });
  for (let i = 0; i < ticks; i++) w.step(NO);
};

describe('R1: ép xuyên của Cung thủ không phá nổ vùng / nảy', () => {
  const o = { speed: 500, rangeTiles: 6, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0 };
  it('đạn có nổ vùng hoặc nảy giữ nguyên xuyên 0; đạn thường vẫn xuyên 99', () => {
    const w = mk('ranger');
    expect(w.fireHeroShot({ x: 1, y: 0 }, { ...o, aoeRadius: 160, aoeMul: 1 }, w.hero).pierceLeft).toBe(0);
    expect(w.fireHeroShot({ x: 1, y: 0 }, { ...o, bounces: 3, bounceMul: 0.7, bounceRangeTiles: 4 }, w.hero).pierceLeft).toBe(0);
    expect(w.fireHeroShot({ x: 1, y: 0 }, o, w.hero).pierceLeft).toBe(99);
  });
  it('Hạt Nổ (kit_ranger_thucvat_40): nổ ngay quái đầu, quái B cạnh A mất máu', () => {
    const w = mk('ranger');
    const a = park(w, 0, 200, 0);
    const b = park(w, 1, 270, 0);
    w.hero.skills = { K: kit('ranger', 'kit_ranger_thucvat_40') };
    cast(w, 120);
    expect(a.hp).toBeLessThan(1e6);
    expect(b.hp).toBeLessThan(1e6);
  });
  it('rà 35 chiêu: không chiêu nào ở lại xuyên 99 khi có nổ vùng / nảy (hành vi + tham số)', () => {
    for (const s of kitSkillsOf(content, 'ranger')) {
      const p = s.params;
      const w = mk('ranger');
      w.hero.skills = { K: { ...s, key: 'K' } };
      cast(w, 5);
      const conflict = (Number(p['aoeRadius'] ?? 0) > 0 || Number(p['bounces'] ?? 0) > 0) && w.heroShots.some((x) => x.pierceLeft > 0);
      expect(conflict, s.id).toBe(false);
    }
  });
});

describe('CLASS-DMG: Tường Băng và Dây Trói giữ sát thương đề xuất', () => {
  it('Tường Băng (kit_mage_bang_30) đánh quái đứng trên tường, 1 lần', () => {
    const w = mk('mage');
    const e = park(w, 0, 128, 0); // tâm tường: cách 2 ô
    w.hero.skills = { K: kit('mage', 'kit_mage_bang_30') };
    cast(w, 30);
    expect(e.hp).toBeLessThan(1e6);
  });
  it('Tường Đá (không có damageMul) vẫn không gây sát thương', () => {
    const w = mk('guardian');
    const e = park(w, 0, 128, 0);
    w.hero.skills = { K: kit('guardian', 'kit_guardian_tho_30') };
    cast(w, 30);
    expect(e.hp).toBe(1e6);
  });
  it('Dây Trói (kit_ranger_thucvat_30): quái chạm bẫy sập thì mất máu', () => {
    const w = mk('ranger');
    const e = park(w, 0, 128, 0);
    w.hero.skills = { K: kit('ranger', 'kit_ranger_thucvat_30') };
    cast(w, 30);
    expect(e.hp).toBeLessThan(1e6);
  });
});

describe('R5: Hộ Thần không dùng chung khoá 1 giây của Ấn Hồi', () => {
  it('vừa được Ấn Hồi hồi rồi bật Hộ Thần trong cùng giây vẫn nhận 10%', () => {
    const w = mk('guardian');
    w.hero.hp = 50;
    w.hero.lastSkillHealAt = w.time;
    w.hero.skills = { K: kit('guardian', 'kit_guardian_kim_50') };
    w.step({ ...NO, skill: 'K' });
    for (let i = 0; i < 40; i++) w.step(NO);
    expect(w.hero.hp).toBeGreaterThan(50 + w.hero.maxHp * 0.09);
  });
});

describe('R6 + R7: Lao Kim trúng boss; sự kiện trúng đòn có cờ chí mạng', () => {
  it('Lao Kim lao qua boss làm boss mất máu; chí mạng 100% → bossHit.crit', () => {
    const a = bossArena('mist_swamp', 30)!;
    const stats = characterStats(content, { classId: 'guardian', level: 50, equipment: {}, flags: {}, classKit: true }, new Map());
    const w = new World(a.level, content, { seed: 'r6', heroStats: { ...stats, hp: 99999, mana: 9999 }, classKit: true, heroKit: kitCombat(content, 'guardian', 50) });
    w.hero.weapon = content.classes.get('guardian')!.starterWeapon as typeof w.hero.weapon; // chiêu mốc chỉ tung với đúng vũ khí của bộ
    const b = w.boss!;
    b.set('idle', 0);
    w.hero.pos = { x: b.pos.x - 2 * 64, y: b.pos.y };
    w.hero.setFacing(1, 0);
    w.hero.critRate = 1;
    w.hero.skills = { K: kit('guardian', 'kit_guardian_kim_20') };
    const hp = b.hp;
    w.drainEvents();
    w.step({ ...NO, skill: 'K' });
    const evs: any[] = [];
    for (let i = 0; i < 60; i++) {
      w.step(NO);
      evs.push(...w.drainEvents());
    }
    expect(b.hp).toBeLessThan(hp);
    expect(evs.some((e) => e.type === 'bossHit' && e.crit === true)).toBe(true);
  });
  it('enemyHit: chí mạng 100% → crit true; cờ tắt không có khoá crit', () => {
    const on = mk('ranger');
    on.hero.critRate = 1;
    const e = on.enemies[0]!;
    e.hp = 1e9;
    on.hitEnemy(e, 100, on.hero.pos, 0, 0, { seat: 0 });
    expect(on.drainEvents().find((x) => x.type === 'enemyHit')).toMatchObject({ crit: true });
    const stats = characterStats(content, { classId: 'ranger', level: 50, equipment: {}, flags: {} }, new Map());
    const off = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'fix', heroStats: stats });
    const e2 = off.enemies[0]!;
    e2.hp = 1e9;
    off.hitEnemy(e2, 100, off.hero.pos, 0, 0, { seat: 0 });
    expect('crit' in off.drainEvents().find((x) => x.type === 'enemyHit')!).toBe(false);
  });
});
