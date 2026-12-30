// 0.9.6 S96-08: cơ chế sim Sát Thủ — tàng hình (3000 ms; hết khi đánh / bị trúng; bóng tự đánh và Màn Đêm không làm hết), aggro n = 1/2/3 + boss,
// quái mất mục tiêu giữ hướng (không RNG), lướt sau lưng, đòn hiểm ×2,5 (biên 120° / 121°, Màn Đêm chỉ sau lưng) và nghề cũ y nguyên.
import { describe, expect, it } from 'vitest';
import { getContent, type SkillDef } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Enemy } from './enemy';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT } from './types';
import { STEP_MS, World, type PartySeat } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('guardian')!, content.progression, 5);
const BIG = ['###################', '#.................#', '#.................#', '#.................#', '#........P........#', '#.................#', '#.................#', '#.................#', '###################'];
const seatOf: PartySeat = { stats };
const mk = (n: 1 | 2 | 3) => new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', ...(n > 1 ? { party: Array.from({ length: n }, () => seatOf) } : { heroStats: stats }) });
const skill = (behavior: string, params: Record<string, number> = {}) => ({ id: 'x', key: 'K', behavior, params, castMs: 0 }) as unknown as SkillDef;
const step = (w: World, n = 1) => {
  for (let i = 0; i < n; i++) w.step(w.heroes.length > 1 ? w.heroes.map(() => NO_INPUT) : NO_INPUT);
  w.drainEvents();
};
/** Quái đứng ở (dx, dy) px so với bé 0; chưa thấy bé (aggro tắt) cho tới khi test bật. */
function foe(w: World, dx: number, dy: number, id = 'moss_wolf'): Enemy {
  const h = w.heroes[0]!;
  const e = w.spawnEnemy(id, Math.floor((h.pos.x + dx) / TILE), Math.floor((h.pos.y + dy) / TILE));
  e.pos.x = h.pos.x + dx;
  e.pos.y = h.pos.y + dy;
  e.prev.x = e.pos.x;
  e.prev.y = e.pos.y;
  e.home = { ...e.pos };
  return e;
}
const hide = (w: World, seat: number, ms = 3000) => getSkill('stealth').release(w, skill('stealth', { durationMs: ms }), w.heroes[seat]!);
const spyRng = (w: World) => {
  let calls = 0;
  const orig = w.rng.next.bind(w.rng);
  w.rng.next = () => (calls++, orig());
  return () => calls;
};

describe('S96-08 tàng hình', () => {
  it('Hóa Bóng: stealthUntil = time + 3000; còn ẩn ở 2999 ms, hết đúng 3000 ms', () => {
    const w = mk(1);
    step(w);
    const t0 = w.time;
    hide(w, 0);
    expect(w.hero.stealthUntil).toBe(t0 + 3000);
    w.hero.backstabMul = 2.5;
    const dummy = { pos: { x: w.hero.pos.x, y: w.hero.pos.y - 100 }, facing: { x: 0, y: 1 } }; // quái nhìn xuống về bé → bé ở trước mặt (không sau lưng)
    w.time = t0 + 2999;
    expect(w.backstabFor(0, dummy)).toBe(2.5); // còn ẩn → đòn hiểm
    w.time = t0 + 3000;
    expect(w.hero.stealthUntil > w.time).toBe(false);
    expect(w.backstabFor(0, dummy)).toBe(1); // đủ 3000 ms → hết
  });
  it('cờ anyStealth bật khi có bé ẩn và tắt sau 3 s chạy thật', () => {
    const w = mk(1);
    step(w);
    hide(w, 0);
    step(w, 2);
    expect(w.anyStealth).toBe(true);
    step(w, Math.ceil(3000 / STEP_MS) + 2);
    expect(w.anyStealth).toBe(false);
    expect(w.hero.stealthUntil).toBeLessThanOrEqual(w.time);
  });
  it('đánh thường (vung trượt cũng tính) → hết ẩn ngay ở tick đánh', () => {
    const w = mk(1);
    step(w);
    hide(w, 0);
    w.hero.mana = 100;
    w.step({ ...NO_INPUT, attack: true });
    for (let i = 0; i < 30 && w.hero.stealthUntil > 0; i++) w.step({ ...NO_INPUT });
    expect(w.hero.stealthUntil).toBe(0);
  });
  it('K-585 M1: hitEnemy KHÔNG phá ẩn (TECH §8.5: chỉ đánh thường / bắn / cast / bị trúng); đòn vẫn là đòn hiểm', () => {
    const w = mk(1);
    step(w);
    w.hero.backstabMul = 2.5;
    const e = foe(w, 0, 60);
    hide(w, 0);
    const hp = e.hp;
    w.hitEnemy(e, 10, w.hero.pos, 0, 0, { seat: 0 });
    expect(w.hero.stealthUntil).toBeGreaterThan(w.time);
    expect(hp - e.hp).toBeGreaterThan(0);
  });
  it('bé nhận sát thương → hết ẩn', () => {
    const w = mk(1);
    step(w);
    hide(w, 0);
    w.hero.iframesUntil = 0;
    w.damageHero(5, { x: w.hero.pos.x + 30, y: w.hero.pos.y }, 0);
    expect(w.hero.stealthUntil).toBe(0);
  });
  it('cast Hóa Bóng không tự hết; di chuyển không làm hết', () => {
    const w = mk(1);
    step(w);
    hide(w, 0);
    for (let i = 0; i < 20; i++) w.step({ ...NO_INPUT, mx: 1 });
    expect(w.hero.stealthUntil).toBeGreaterThan(w.time);
  });
  it('đòn của bóng (shadow) KHÔNG làm hết ẩn và không đòn hiểm', () => {
    const w = mk(1);
    step(w);
    hide(w, 0);
    const e = foe(w, 0, 60);
    w.hitEnemy(e, 10, w.hero.pos, 0, 0, { seat: 0, shadow: true });
    expect(w.hero.stealthUntil).toBeGreaterThan(w.time);
    const fake = { pos: { x: 0, y: 0 }, facing: { x: 0, y: 1 } };
    w.breakStealth(w.hero, true);
    expect(w.hero.stealthUntil).toBeGreaterThan(w.time);
    expect(w.backstabFor(0, fake)).toBe(1); // backstabMul = 0 (nghề thường): không đòn hiểm
  });
  it('vùng Màn Đêm (veilUntil): đánh / trúng đòn làm hết Hóa Bóng nhưng bé vẫn ẩn nhờ veilUntil; hai nguồn không cộng dồn', () => {
    const w = mk(1);
    step(w);
    hide(w, 0);
    w.hero.veilUntil = w.time + 5000;
    w.hero.iframesUntil = 0;
    w.breakStealth(w.hero);
    expect(w.hero.stealthUntil).toBe(0);
    expect(w.isHidden(w.hero)).toBe(true);
    expect(w.hero.veilUntil).toBeGreaterThan(w.time);
  });
});

describe('S96-08 nghề cũ y nguyên', () => {
  it('đội 3 nghề cũ chạy 600 tick: anyStealth luôn false, stealthUntil 0, backstabFor = 1', () => {
    const w = mk(3);
    foe(w, 3 * TILE, 0).aggro = true;
    for (let i = 0; i < 600; i++) {
      step(w);
      expect(w.anyStealth).toBe(false);
    }
    for (const h of w.heroes) {
      expect(h.stealthUntil).toBe(0);
      expect(w.backstabFor(h.seat, { pos: { x: h.pos.x - 50, y: h.pos.y }, facing: { x: -1, y: 0 } })).toBe(1);
    }
  });
});

describe('S96-08 aggro n = 1 / 2 / 3', () => {
  it('n=1: quái đang đuổi bỏ mục tiêu từ tick kế tiếp, đứng yên, không gọi rng; hết ẩn thì đuổi lại', () => {
    const w = mk(1);
    step(w);
    const e = foe(w, 6 * TILE, 0); // xa tầm đánh: đang đuổi, chưa báo trước
    e.aggro = true;
    step(w, 3);
    expect(e.aggro).toBe(true);
    const calls = spyRng(w);
    hide(w, 0);
    step(w, 2);
    expect(e.aggro).toBe(false);
    const p = { ...e.pos };
    step(w, 60);
    expect(calls()).toBe(0);
    expect(e.pos).toEqual(p); // đứng yên, không đuổi, không đi quanh
    expect(e.hp).toBe(e.maxHp);
    w.hero.stealthUntil = 0; // hết ẩn
    step(w, 5);
    expect(e.aggro).toBe(true);
  });
  it('quái chưa từng đi: nhìn xuống; đã đi thì giữ hướng cuối', () => {
    const w = mk(1);
    step(w);
    const e = foe(w, 5 * TILE, 0);
    hide(w, 0);
    step(w, 30);
    expect(e.facing).toEqual({ x: 0, y: 1 });
    expect(e.facing4).toBe('down');
    const e2 = foe(w, -5 * TILE, TILE);
    e2.face(-1, 0); // vừa đi sang trái
    step(w, 30);
    expect(e2.facing.x).toBeCloseTo(-1, 5);
  });
  it('n=2: Sát Thủ ẩn, bé B còn đứng → quái chọn B (và không phải bé ẩn) dù bé ẩn gần hơn', () => {
    const w = mk(2);
    step(w);
    w.heroes[1]!.pos.x += 8 * TILE;
    hide(w, 0);
    step(w, 1);
    const e = foe(w, 0, 2 * TILE); // sát bé 0
    e.aggro = true;
    const t = w.pickTarget(e.pos, e, e.uid);
    expect(t.seat).toBe(1);
  });
  it('n=2: mọi bé đều ẩn → quái lang thang (không đuổi)', () => {
    const w = mk(2);
    step(w);
    hide(w, 0);
    hide(w, 1);
    const e = foe(w, 3 * TILE, 0);
    e.aggro = true;
    step(w, 3);
    expect(e.aggro).toBe(false);
  });
  it('n=2: bé còn lại đã ngã, Sát Thủ ẩn → quái bỏ mục tiêu', () => {
    const w = mk(2);
    step(w);
    w.heroes[1]!.iframesUntil = 0;
    w.heroes[1]!.hp = 1;
    w.damageHero(99999, { x: 0, y: 0 }, 0, w.heroes[1]!);
    expect(w.heroes[1]!.state).toBe('down');
    hide(w, 0);
    const e = foe(w, 3 * TILE, 0);
    e.aggro = true;
    step(w, 3);
    expect(e.aggro).toBe(false);
  });
  it('n=3: 1 Sát Thủ ẩn + 2 bé thường → chọn trong 2 bé thường theo luật cũ (gần hơn thắng, không đụng bé ẩn)', () => {
    const w = mk(3);
    step(w);
    w.heroes[1]!.pos.x += 2 * TILE;
    w.heroes[2]!.pos.x += 5 * TILE;
    hide(w, 0);
    step(w, 1);
    const e = foe(w, -TILE, 0); // sát bé 0 (ẩn)
    e.aggro = true;
    const t = w.pickTarget(e.pos, e, e.uid);
    expect(t.seat).toBe(1);
    // không ẩn → bé 0 (gần nhất) như luật cũ
    w.heroes[0]!.stealthUntil = 0;
    step(w, 1);
    const e2 = foe(w, -TILE, 0);
    expect(w.pickTarget(e2.pos, e2, e2.uid).seat).toBe(0);
  });
  it('n=3: cả 3 ẩn → quái bỏ mục tiêu', () => {
    const w = mk(3);
    step(w);
    for (let i = 0; i < 3; i++) hide(w, i);
    const e = foe(w, 3 * TILE, 0);
    e.aggro = true;
    step(w, 3);
    expect(e.aggro).toBe(false);
  });
  it('boss: không bỏ mục tiêu — pool chỉ còn bé ẩn vẫn chọn bé ẩn (n=1 / n=2 một bé ngã); n=2 giảm ưu tiên bé ẩn', () => {
    const w1 = mk(1);
    step(w1);
    hide(w1, 0);
    step(w1);
    const holder = { targetSeat: -1, targetUntil: 0 };
    expect(w1.pickTarget({ x: w1.hero.pos.x + 100, y: w1.hero.pos.y }, holder, 0, true).seat).toBe(0);
    const w = mk(2);
    step(w);
    w.heroes[1]!.pos.x += 3 * TILE; // bé 1 xa hơn bé 0 (ẩn) 3 ô
    const from = { x: w.heroes[0]!.pos.x - TILE, y: w.heroes[0]!.pos.y };
    expect(w.pickTarget(from, { targetSeat: -1, targetUntil: 0 }, 0, true).seat).toBe(0); // chưa ẩn: bé 0 gần nhất
    hide(w, 0);
    step(w);
    const mul = content.combat.stealth.bossPriorityMul;
    expect(mul).toBeLessThan(1);
    // bé 0 cách 1 ô, bé 1 cách 4 ô: 64 / 0,5 = 128 < 256 → vẫn bé 0 (chỉ giảm ưu tiên)
    expect(w.pickTarget(from, { targetSeat: -1, targetUntil: 0 }, 0, true).seat).toBe(0);
    // đẩy bé 1 gần boss hơn đủ để vượt hệ số: bé 1 cách ~1,5 ô < 2 ô (đã chia) → chọn bé 1
    w.heroes[1]!.pos = { x: from.x + 1.5 * TILE, y: from.y + 0.001 };
    w.heroes[0]!.pos = { x: from.x + TILE, y: from.y };
    expect(w.pickTarget(from, { targetSeat: -1, targetUntil: 0 }, 0, true).seat).toBe(1);
  });
  it('boss: tick thật, boss.target không bao giờ null khi còn bé sống (n=1)', () => {
    const w = mk(1);
    step(w);
    hide(w, 0);
    step(w, 5);
    expect(w.pickTarget({ x: 0, y: 0 }, { targetSeat: -1, targetUntil: 0 }, 0, true)).toBe(w.hero);
  });
});

describe('S96-08 đòn hiểm ×2,5', () => {
  const E = (angleDeg: number) => {
    // quái ở gốc nhìn +x; bé đứng ở góc `angleDeg` so với hướng nhìn, cách 80 px
    const w = mk(1);
    step(w);
    w.hero.backstabMul = 2.5;
    const r = (angleDeg * Math.PI) / 180;
    const target = { pos: { x: w.hero.pos.x - Math.cos(r) * 80, y: w.hero.pos.y - Math.sin(r) * 80 }, facing: { x: 1, y: 0 } };
    return { w, target };
  };
  it('biên: 120° → ×1; 121° → ×2,5; 180° (đúng sau lưng) → ×2,5; 0° → ×1', () => {
    const a = E(120);
    expect(a.w.backstabFor(0, a.target)).toBe(1);
    const b = E(121);
    expect(b.w.backstabFor(0, b.target)).toBe(2.5);
    const c = E(180);
    expect(c.w.backstabFor(0, c.target)).toBe(2.5);
    const d = E(0);
    expect(d.w.backstabFor(0, d.target)).toBe(1);
  });
  it('không RNG: backstabFor không gọi rng', () => {
    const { w, target } = E(150);
    const calls = spyRng(w);
    w.backstabFor(0, target);
    expect(calls()).toBe(0);
  });
  it('sự kiện enemyHit mang cờ backstab chỉ khi đòn hiểm (sau lưng); trước mặt / nghề cũ không có cờ', () => {
    const flag = (mul: number, behind: boolean) => {
      const w = mk(1);
      step(w);
      w.hero.backstabMul = mul;
      const e = foe(w, 0, TILE);
      e.defense = 0;
      e.hp = e.maxHp = 100000;
      e.facing = behind ? { x: 0, y: 1 } : { x: 0, y: -1 };
      w.drainEvents();
      w.hitEnemy(e, 100, w.hero.pos, 0, 0, { seat: 0, noCrit: true });
      const ev = w.drainEvents().find((x) => x.type === 'enemyHit');
      return ev && 'backstab' in ev ? ev.backstab : undefined;
    };
    expect(flag(2.5, true)).toBe(true);
    expect(flag(2.5, false)).toBeUndefined();
    expect(flag(0, true)).toBeUndefined();
  });
  it('trong hitEnemy: từ sau lưng sát thương gấp 2,5 (giáp 0), trước mặt thì không; nghề cũ (backstabMul 0) không đổi', () => {
    const run = (mul: number, behind: boolean) => {
      const w = mk(1);
      step(w);
      w.hero.backstabMul = mul;
      const e = foe(w, 0, TILE);
      e.defense = 0;
      e.hp = e.maxHp = 100000;
      e.facing = behind ? { x: 0, y: 1 } : { x: 0, y: -1 }; // bé ở phía trên (y nhỏ hơn) quái: nhìn xuống = quay lưng về bé; nhìn lên = bé ở trước mặt
      const rngBefore = w.rng.state.join('.');
      const before = e.hp;
      w.hitEnemy(e, 100, w.hero.pos, 0, 0, { seat: 0, noCrit: true });
      return { dmg: before - e.hp, rngMoved: w.rng.state.join('.') !== rngBefore };
    };
    const front = run(2.5, false);
    const back = run(2.5, true);
    expect(front.dmg).toBeGreaterThan(0);
    expect(back.dmg / front.dmg).toBeGreaterThan(2.3);
    expect(back.dmg / front.dmg).toBeLessThan(2.7);
    expect(back.rngMoved).toBe(front.rngMoved); // cùng số lần gọi rng (biên độ ±10 % như nhau)
    const old = run(0, true);
    expect(old.dmg).toBe(front.dmg);
  });
  it('đang ẩn → ×2,5 dù trước mặt; trong Màn Đêm (veil) trước mặt ×1, sau lưng ×2,5 (biên 120° / 121°)', () => {
    const a = E(0);
    hide(a.w, 0);
    expect(a.w.backstabFor(0, a.target)).toBe(2.5);
    a.w.hero.veilUntil = a.w.time + 5000;
    expect(a.w.backstabFor(0, a.target)).toBe(2.5); // Hóa Bóng thắng, không nhân chồng
    a.w.hero.stealthUntil = 0;
    expect(a.w.backstabFor(0, a.target)).toBe(1); // chỉ còn Màn Đêm, trước mặt
    const b = E(120);
    b.w.hero.veilUntil = b.w.time + 5000;
    expect(b.w.backstabFor(0, b.target)).toBe(1);
    const c = E(121);
    c.w.hero.veilUntil = c.w.time + 5000;
    expect(c.w.backstabFor(0, c.target)).toBe(2.5);
  });
  it('boss: takeHit nhân ×2,5 từ sau lưng', () => {
    const w = mk(1);
    step(w);
    w.hero.backstabMul = 2.5;
    const calc = (ang: number) => {
      const r = (ang * Math.PI) / 180;
      return w.backstabFor(0, { pos: { x: w.hero.pos.x - Math.cos(r) * 90, y: w.hero.pos.y - Math.sin(r) * 90 }, facing: { x: 1, y: 0 } });
    };
    expect(calc(121)).toBe(2.5);
    expect(calc(120)).toBe(1);
  });
});

describe('S96-08 lướt sau lưng (dash behind)', () => {
  it('điểm đến = vị trí quái + 1 ô ngược hướng quái nhìn; quay mặt về quái', () => {
    const w = mk(1);
    step(w);
    const e = foe(w, 2 * TILE, 0); // bé bên trái quái 2 ô
    e.facing = { x: 1, y: 0 }; // quái nhìn sang phải → lưng ở bên trái; điểm sau lưng = e.x - 1 ô
    w.hero.facing = { x: 1, y: 0 };
    getSkill('dash').release(w, skill('dash', { tiles: 3, behind: 1 }), w.hero);
    expect(w.hero.pos.x).toBeCloseTo(e.pos.x - TILE, 0);
    expect(w.hero.pos.y).toBeCloseTo(e.pos.y, 0);
    expect(w.hero.facing.x).toBeGreaterThan(0.99);
  });
  it('quái nhìn về phía bé: lướt vòng ra sau lưng (phía bên kia quái)', () => {
    const w = mk(1);
    step(w);
    const e = foe(w, 2 * TILE, 0);
    e.facing = { x: -1, y: 0 }; // quái nhìn sang trái (về phía bé) → lưng ở bên phải
    getSkill('dash').release(w, skill('dash', { tiles: 4, behind: 1 }), w.hero);
    expect(w.hero.pos.x).toBeCloseTo(e.pos.x + TILE, 0);
  });
  it('điểm sau lưng bị tường chắn → lướt thường tới quái, không xuyên tường', () => {
    const w = mk(1);
    step(w);
    const e = foe(w, 2 * TILE, 0);
    e.facing = { x: 1, y: 0 };
    const tx = Math.floor((e.pos.x - TILE) / TILE);
    const ty = Math.floor(e.pos.y / TILE);
    w.grid.isSolid = (x: number, y: number) => (x === tx && y === ty) || Object.getPrototypeOf(w.grid).isSolid.call(w.grid, x, y);
    const x0 = w.hero.pos.x;
    getSkill('dash').release(w, skill('dash', { tiles: 3, behind: 1 }), w.hero);
    expect(w.hero.pos.x).toBeGreaterThan(x0);
    expect(w.hero.pos.x).toBeLessThan(e.pos.x);
  });
  it('không có quái trong tầm / không có behind → lướt theo hướng nhìn như cũ', () => {
    const w1 = mk(1);
    step(w1);
    const x0 = w1.hero.pos.x;
    w1.hero.facing = { x: 1, y: 0 };
    getSkill('dash').release(w1, skill('dash', { tiles: 3, behind: 1 }), w1.hero);
    expect(w1.hero.pos.x - x0).toBeCloseTo(3 * TILE, 0);
    const w2 = mk(1);
    step(w2);
    const e = foe(w2, 2 * TILE, 0);
    e.facing = { x: 1, y: 0 };
    w2.hero.facing = { x: 0, y: -1 };
    const y0 = w2.hero.pos.y;
    getSkill('dash').release(w2, skill('dash', { tiles: 3 }), w2.hero);
    expect(y0 - w2.hero.pos.y).toBeCloseTo(3 * TILE, 0); // không `behind`: hướng nhìn, bỏ qua quái
  });
});
