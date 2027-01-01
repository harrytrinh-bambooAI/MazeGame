// S97-13 C3 · độc bám quái (TECH-DUOC-SI-097 §3, §11 B1 B2 B9; US-097 AC-097-2-1..2-13): nhịp 500 ms, trần 6 lớp, chốt lúc bám, boss có độc không chậm, bảng n = 1 / 2 / 3.
import { describe, expect, it } from 'vitest';
import { getContent, type ClassId } from '@/content';
import { kitCombat } from '@/domain/character/classKit';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { POISON_MAX_STACKS, POISON_TICK_MS, type PoisonSpec } from './buffs';
import { Enemy } from './enemy';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const BIG = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#.........P.............#', '#.......................#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const seat = (cls: ClassId, level = 30) => ({ stats: referenceHeroStats(content, cls, level, undefined, undefined, true), gear: referenceHeroGear(content, cls, level), kit: kitCombat(content, cls, level) });
const mk = (n = 1, cls: ClassId = 'alchemist', seed = 'poi') => new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed, classKit: true, party: Array.from({ length: n }, () => seat(cls)) });
function foe(w: World, dx = 150, dy = 0, id = 'moss_wolf'): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy(id, Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  e.pos = { x: h.pos.x + dx, y: h.pos.y + dy };
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e9;
  e.defense = 0;
  e.cooldownUntil = 1e9;
  e.freezeUntil = 1e9;
  return e;
}
const P = (o: Partial<PoisonSpec> = {}): PoisonSpec => ({ stacks: 1, ms: 5000, ...o });
/** Chạy `ms` ms sim, trả về các mốc thời gian (từ T0) quái mất máu. */
function drops(w: World, e: Enemy, ms: number): number[] {
  const t0 = w.time;
  const out: number[] = [];
  let hp = e.hp;
  for (let t = 0; t < ms; t += STEP_MS) {
    w.step(NO_INPUT);
    if (e.hp < hp) out.push(Math.round(w.time - t0));
    hp = e.hp;
  }
  return out;
}

describe('C3 nhịp độc', () => {
  it('AC-2-1: 1 lớp, độc 5 s → nhịp đầu T0+500 (T0 không trừ máu), 10 nhịp, hết đúng T0+5000', () => {
    const w = mk();
    w.step(NO_INPUT);
    const e = foe(w);
    const hp0 = e.hp;
    w.applyPoison(e, P(), 0, e);
    expect(e.hp).toBe(hp0); // T0: không trừ
    expect(e.poisonNextAt).toBeCloseTo(w.time + POISON_TICK_MS, 6);
    const d = drops(w, e, 5600);
    expect(d.length).toBe(10);
    d.forEach((t, k) => {
      expect(t).toBeGreaterThanOrEqual((k + 1) * 500 - 1);
      expect(t).toBeLessThan((k + 1) * 500 + STEP_MS + 1);
    });
    expect(e.poisonStacks).toBe(0);
    expect(e.poisonUntil).toBe(0);
    expect(w.anyPoison).toBe(false); // hết độc thì vòng nhịp tắt
  });

  it('AC-2-2: quái chạy ra xa vẫn mất máu theo nhịp (độc bám quái, không phải vùng)', () => {
    const w = mk();
    w.step(NO_INPUT);
    const e = foe(w);
    w.applyPoison(e, P(), 0, e);
    e.pos = { x: e.pos.x + 400, y: e.pos.y };
    expect(drops(w, e, 5600).length).toBe(10);
  });

  it('AC-2-5: áp 7 lần liên tiếp → 6 lớp (trần PD-667); quá trần chỉ làm mới poisonUntil', () => {
    const w = mk();
    w.step(NO_INPUT);
    const e = foe(w);
    for (let i = 0; i < 7; i++) w.applyPoison(e, P(), 0, e);
    expect(e.poisonStacks).toBe(POISON_MAX_STACKS);
    const until = e.poisonUntil;
    for (let i = 0; i < 120; i++) w.step(NO_INPUT);
    w.applyPoison(e, P(), 0, e);
    expect(e.poisonStacks).toBe(POISON_MAX_STACKS);
    expect(e.poisonUntil).toBeGreaterThan(until);
  });

  it('AC-2-13: thêm lớp giữa hai nhịp không dời poisonNextAt', () => {
    const w = mk();
    w.step(NO_INPUT);
    const e = foe(w);
    w.applyPoison(e, P(), 0, e);
    const next = e.poisonNextAt;
    for (let i = 0; i < 15; i++) w.step(NO_INPUT); // 250 ms
    w.applyPoison(e, P(), 0, e);
    expect(e.poisonStacks).toBe(2);
    expect(e.poisonNextAt).toBe(next);
  });

  it('AC-2-6: poisonDmg chốt lúc bám (đã gồm buff Sức Mạnh); buff hết sau đó không đổi', () => {
    const w = mk();
    w.step(NO_INPUT);
    const h = w.hero;
    const e = foe(w);
    h.buffUntil.damage = w.time + 1000;
    w.applyPoison(e, P(), 0, e);
    const dmg = e.poisonDmg;
    expect(dmg).toBeCloseTo(0.1 * h.atk * h.kitDmgMul * 1.3, 6);
    const d = drops(w, e, 2500);
    expect(h.buffOn('damage', w.time)).toBe(false);
    expect(e.poisonDmg).toBe(dmg);
    expect(d.length).toBe(5);
  });

  it('chậm theo quái (B1): có slowUntil thì đi chậm đúng slowMul, hết hạn thì về ×1; 💤 không choáng (không freeze)', () => {
    const w = mk();
    w.step(NO_INPUT);
    const e = foe(w, 300);
    e.freezeUntil = 0;
    e.aggro = true;
    e.targetSeat = 0;
    e.targetUntil = w.time + 60000;
    e.cooldownUntil = 1e9;
    const probe = foe(w, 100, 100); // đường hitEnemy: ghi slowUntil / slowMul lên đúng quái bị trúng
    w.hitEnemy(probe, 1, w.hero.pos, 0, 0, { seat: 0, slow: { ms: 2000, mul: 0.45 } });
    expect(probe.slowUntil).toBeCloseTo(w.time + 2000, 6);
    expect(probe.slowMul).toBe(0.45);
    expect(e.slowUntil).toBe(0);
    e.slowUntil = w.time + 2000;
    e.slowMul = 0.45;
    const base = (w2: World, e2: Enemy) => {
      const x0 = e2.pos.x;
      for (let i = 0; i < 30; i++) w2.step(NO_INPUT);
      return x0 - e2.pos.x;
    };
    const slowed = base(w, e);
    const w2 = mk();
    w2.step(NO_INPUT);
    const e2 = foe(w2, 300);
    e2.freezeUntil = 0;
    e2.aggro = true;
    e2.targetSeat = 0;
    e2.targetUntil = w2.time + 60000;
    e2.cooldownUntil = 1e9;
    const free = base(w2, e2);
    expect(free).toBeGreaterThan(0);
    expect(slowed / free).toBeCloseTo(0.45, 1);
  });

  it('nhịp độc không làm quái hurt / choáng / lùi (dot)', () => {
    const w = mk();
    w.step(NO_INPUT);
    const e = foe(w);
    e.freezeUntil = 0;
    e.knock = { vx: 0, vy: 0, until: 0 };
    w.applyPoison(e, P(), 0, e);
    drops(w, e, 1200);
    expect(e.state).not.toBe('hurt');
    expect(e.freezeUntil).toBe(0);
    expect(e.knock.until).toBe(0);
  });

  it('độc hạ quái: ghi công đúng ghế (enemyDefeated.seat)', () => {
    const w = mk(2);
    w.step(NO_INPUT);
    const e = foe(w);
    e.hp = e.maxHp = 5;
    w.drainEvents();
    w.applyPoison(e, P({ stacks: 6 }), 1, e);
    drops(w, e, 700);
    const ev = w.drainEvents().find((x) => x.type === 'enemyDefeated');
    expect(ev && ev.type === 'enemyDefeated' && ev.seat).toBe(1);
  });

  it('không rút rng: quái bất động bị độc 5 s, trạng thái rng như ván đối chứng không độc', () => {
    const a = mk();
    const b = mk();
    a.step(NO_INPUT);
    b.step(NO_INPUT);
    const ea = foe(a);
    foe(b);
    a.applyPoison(ea, P({ stacks: 3 }), 0, ea);
    for (let i = 0; i < 330; i++) {
      a.step(NO_INPUT);
      b.step(NO_INPUT);
    }
    expect(JSON.stringify(a.rng)).toBe(JSON.stringify(b.rng));
  });
});

describe('C3 boss (G5, AC-2-4)', () => {
  it('boss nhận sát thương độc theo nhịp, không chậm, không 💤', () => {
    const w = new World(parseAsciiLevel('t', 'forest', 1, ['###########', '#.........#', '#.P.......#', '#.........#', '#....G....#', '#.........#', '###########']), content, { seed: 'pb', classKit: true, party: [seat('alchemist')] });
    for (let i = 0; i < 5; i++) w.step(NO_INPUT);
    const b = w.boss!;
    expect(b).toBeTruthy();
    const hp0 = b.hp;
    const slow0 = (b as unknown as { slowUntil?: number }).slowUntil;
    w.applyPoison(b, P(), 0);
    expect(b.poisonStacks).toBe(1);
    for (let i = 0; i < 40; i++) w.step(NO_INPUT); // 667 ms → 1 nhịp
    expect(b.hp).toBeLessThan(hp0);
    expect(b.poisonStacks).toBe(1);
    expect((b as unknown as { slowUntil?: number }).slowUntil).toBe(slow0);
  });
});

describe('C3 bảng n = 1 / 2 / 3 Dược Sĩ cùng độc 1 quái (AC-2-7)', () => {
  it.each([1, 2, 3])('n = %i: 6 lớp chung một mốc; trong 1 s tổng độc ≤ 1,2 × ATK; poisonDmg không cộng theo số bé', (n) => {
    const w = mk(n);
    w.step(NO_INPUT);
    const e = foe(w);
    for (let s = 0; s < n; s++) for (let i = 0; i < 6; i++) w.applyPoison(e, P({ ms: 10000 }), s, e);
    expect(e.poisonStacks).toBe(6);
    const atk = Math.max(...w.heroes.map((h) => h.atk * h.kitDmgMul));
    expect(e.poisonDmg).toBeCloseTo(0.6 * atk, 6);
    const hp0 = e.hp;
    drops(w, e, 1000 + STEP_MS);
    const lost = hp0 - e.hp;
    expect(lost).toBeLessThanOrEqual(1.2 * atk + 2);
    expect(lost).toBeGreaterThan(0);
  });
});
