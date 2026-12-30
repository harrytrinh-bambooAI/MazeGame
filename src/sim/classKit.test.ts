// Cờ classKit (CLASS-SKILL-PROPOSAL v1.02 mục 5): tắt = bit cũ (không gọi RNG thêm); bật = chí mạng dùng RNG của World, cùng seed cùng kết quả.
import { getContent, type ClassId } from '@/content';
import { kitCombat, kitSkillsFor, kitSkillsOf } from '@/domain/character/classKit';
import { characterStats } from '@/domain/items/equipment';
import { NO_GEAR } from '@/domain/items/equipment';
import { Rng, type RngState } from '@/core/rng';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const ROWS = ['#############', '#...........#', '#.P...W.....#', '#...........#', '#############'];
const NO = { ...NO_INPUT };

function mk(seed: string, cls: ClassId, level: number, classKit: boolean) {
  const stats = characterStats(content, { classId: cls, level, equipment: {}, flags: {}, classKit }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed, heroStats: { ...stats, mana: 9999 }, classKit, heroKit: kitCombat(content, cls, level) });
  w.hero.weapon = content.classes.get(cls)!.starterWeapon as typeof w.hero.weapon; // chiêu mốc chỉ tung với đúng vũ khí của bộ
  w.hero.mana = 9999;
  w.step(NO);
  w.drainEvents();
  return w;
}
/** Máu sau `ticks` bước, bắt đầu ở 100 máu, quái bị khóa (không đánh); cùng điều kiện để so cờ bật / tắt. */
function hpAfter(cls: ClassId, classKit: boolean, ticks: number): number {
  const w = mk('hp', cls, 50, classKit);
  for (const e of w.enemies) e.cooldownUntil = 1e9;
  w.hero.hp = 100;
  for (let i = 0; i < ticks; i++) w.step(NO);
  return w.hero.hp;
}
/** n đòn lên cùng một quái (máu khổng lồ, đứng im): trả danh sách sát thương. */
function hits(w: World, n: number): number[] {
  const e = w.enemies[0]!;
  e.hp = 1e9;
  e.cooldownUntil = 1e9;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    w.hitEnemy(e, 100, w.hero.pos, 0, 0, { seat: 0 });
    for (const ev of w.drainEvents()) if (ev.type === 'enemyHit') out.push(ev.damage);
  }
  return out;
}

describe('classKit: cờ tắt = bit cũ', () => {
  it('có heroKit nhưng cờ tắt: không roll chí mạng, dòng RNG và sát thương y hệt World không có kit', () => {
    const plain = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'a', heroStats: characterStats(content, { classId: 'ranger', level: 50, equipment: {}, flags: {} }, new Map()) });
    plain.step(NO);
    plain.drainEvents();
    const off = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'a', heroStats: characterStats(content, { classId: 'ranger', level: 50, equipment: {}, flags: {} }, new Map()), heroKit: kitCombat(content, 'ranger', 50) });
    off.step(NO);
    off.drainEvents();
    expect(hits(off, 60)).toEqual(hits(plain, 60));
    expect(off.rng.state).toEqual(plain.rng.state);
    expect(off.hero.critRate).toBe(0);
    expect(off.hero.kitPierce).toBe(false);
    expect(off.hero.hpRegenPct).toBe(0);
    expect(off.hero.cdMul).toBe(plain.hero.cdMul);
  });

  it('hộ vệ cờ tắt: đòn thường không nhân 15%, không hồi máu % (so với cờ bật cùng điều kiện)', () => {
    const w = mk('b', 'guardian', 50, false);
    expect(w.hero.basicMul).toBe(1);
    expect(hpAfter('guardian', false, 600)).toBe(hpAfter('guardian', false, 600));
    expect(hpAfter('guardian', true, 600)).toBeGreaterThan(hpAfter('guardian', false, 600) + 8);
  });
});

describe('classKit: cờ bật', () => {
  it('chí mạng dùng RNG của World: cùng seed cùng kết quả, khác seed khác, có đòn ×(hệ số) so với đòn thường', () => {
    const a = hits(mk('s1', 'ranger', 50, true), 200);
    const b = hits(mk('s1', 'ranger', 50, true), 200);
    const c = hits(mk('s2', 'ranger', 50, true), 200);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    const lo = Math.min(...a);
    const crit = a.filter((d) => d > lo * 2.2);
    expect(crit.length).toBeGreaterThan(20); // ~30% của 200
    expect(crit.length).toBeLessThan(110);
  });

  it('bật tốn đúng 2 lần rng.next() mỗi đòn (biên độ + chí mạng), tắt 1 lần: dùng dòng chung của World, không RNG riêng', () => {
    const advance = (from: RngState, n: number) => {
      const r = new Rng(from);
      for (let i = 0; i < n; i++) r.next();
      return r.state;
    };
    const on = mk('s3', 'ranger', 50, true);
    const off = mk('s3', 'ranger', 50, false);
    const s0 = on.rng.state;
    expect(off.rng.state).toEqual(s0);
    hits(on, 10);
    hits(off, 10);
    expect(off.rng.state).toEqual(advance(s0, 10));
    expect(on.rng.state).toEqual(advance(s0, 20));
  });

  it('hồi máu 1%/s (Hộ vệ): hồi theo giây, không vượt máu tối đa; Kem không hồi', () => {
    const per = mk('c', 'guardian', 50, true).hero.maxHp * 0.01;
    const gain = hpAfter('guardian', true, 600) - hpAfter('guardian', false, 600); // 10 s
    expect(gain).toBeGreaterThan(per * 8);
    expect(gain).toBeLessThan(per * 12);
    expect(hpAfter('mage', true, 600)).toBe(hpAfter('mage', false, 600));
  });

  it('giảm hồi chiêu nghề cộng đồ, trần 40%; hồi mana nghề ghi đè nền', () => {
    const w = mk('d', 'mage', 50, true);
    expect(w.hero.cdMul).toBeCloseTo(0.85, 10); // Kem 15%
    expect(w.hero.manaRegen).toBe(3);
    w.hero.applyGear({ ...NO_GEAR, cdr: 0.3 });
    expect(w.hero.cdMul).toBeCloseTo(0.6, 10); // 15% + 30% = 45% → trần 40%
    w.hero.applyGear({ ...NO_GEAR, cdr: 0.1, manaRegen: 1 });
    expect(w.hero.cdMul).toBeCloseTo(0.75, 10);
    expect(w.hero.manaRegen).toBe(4);
    expect(mk('d', 'ranger', 50, true).hero.manaRegen).toBe(2.5);
  });

  it('Cung thủ: đạn thường và chiêu bắn xuyên hết; Hộ vệ đánh thường +15%', () => {
    const r = mk('e', 'ranger', 50, true);
    const shot = r.fireHeroShot({ x: 1, y: 0 }, { speed: 500, rangeTiles: 6, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0 }, r.hero);
    expect(shot.pierceLeft).toBe(99);
    const m = mk('e', 'mage', 50, true);
    expect(m.fireHeroShot({ x: 1, y: 0 }, { speed: 500, rangeTiles: 6, radius: 8, damageMul: 1, fx: 'arrow', pierce: 0, aoeRadius: 0, aoeMul: 0 }, m.hero).pierceLeft).toBe(0);
    expect(mk('e', 'guardian', 50, true).hero.basicMul).toBe(1.15);
  });
});

describe('classKit: chiêu mốc chạy được trong sim', () => {
  it('cả 35 chiêu dùng hành vi đã đăng ký', () => {
    // Sát Thủ: `stealth` (Hóa Bóng) do S96-08 đăng ký; classKitAssassin.test.ts giữ it.todo cho 3 ô Hóa Bóng
    for (const s of content.classKit.skills.filter((x) => !(x.classId === 'assassin' && x.behavior === 'stealth'))) expect(() => getSkill(s.behavior), s.id).not.toThrow();
  });

  it('cả 35 chiêu: ra chiêu không ném lỗi, trừ mana, có hồi chiêu', () => {
    for (const cls of ['guardian', 'ranger', 'mage'] as const) {
      for (const sk of kitSkillsOf(content, cls)) {
        const w = mk('f', cls, 50, true);
        w.hero.skills = { K: { ...sk, key: 'K' } };
        w.hero.setFacing(1, 0);
        const mana = w.hero.mana;
        w.step({ ...NO, skill: 'K' });
        for (let i = 0; i < 90; i++) w.step(NO);
        expect(w.hero.mana, sk.id).toBeLessThan(mana);
        expect(w.hero.cooldownUntil.K, sk.id).toBeGreaterThan(0);
      }
    }
  });

  it('chiêu có sát thương vùng (Vòng Băng, Lao Kim) làm quái mất máu; Hộ Thần hồi máu cả đội', () => {
    for (const [cls, id] of [['mage', 'kit_mage_bang_20'], ['guardian', 'kit_guardian_kim_20']] as const) {
      const w = mk('g', cls, 50, true);
      const e = w.enemies[0]!;
      e.pos = { x: w.hero.pos.x + 150, y: w.hero.pos.y };
      e.hp = 1e6;
      e.cooldownUntil = 1e9;
      const hp0 = e.hp;
      w.hero.skills = { K: { ...kitSkillsOf(content, cls).find((s) => s.id === id)!, key: 'K' } };
      w.hero.setFacing(1, 0);
      w.step({ ...NO, skill: 'K' });
      for (let i = 0; i < 60; i++) w.step(NO);
      expect(e.hp, id).toBeLessThan(hp0);
    }
    const w = mk('h', 'guardian', 50, true);
    w.hero.hp = 50;
    w.hero.skills = { K: { ...kitSkillsOf(content, 'guardian').find((s) => s.id === 'kit_guardian_kim_50')!, key: 'K' } };
    w.step({ ...NO, skill: 'K' });
    for (let i = 0; i < 60; i++) w.step(NO);
    expect(w.hero.hp).toBeGreaterThan(50 + w.hero.maxHp * 0.09);
  });

  it('kitSkillsFor gắn đúng ba phím cho sim', () => {
    expect(Object.keys(kitSkillsFor(content, 'mage', 50))).toEqual(['K', 'L', 'SPACE']);
  });
});
