// 1.0.3 #17 P1 (US-103-PHAN-UNG-HE, TECH-103-HE 3.4): lõi phản ứng hệ. Quyết định M4 (đòn hạ quái không nổ), lan 1 lần / 2 giây / quái.
import { describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { bossArena } from './bossArenas';
import type { Enemy } from './enemy';
import { Engines } from './engines';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type SimEvent } from './types';
import { World, type HitMods, type WorldOptions } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('guardian')!, content.progression, 5);
const ROWS = ['##############################', ...Array.from({ length: 12 }, () => '#............................#'), '##############################'];
ROWS[6] = '#...P........................#';
const mk = (extra: Partial<WorldOptions> = { elements: true, reactions: true }) => new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 's', heroStats: stats, ...extra });

/** Quái đứng yên, không giáp, không hệ (hệ số khắc chế ×1), cách bé `dx`, `dy` ô. */
function foe(w: World, dx = 3, dy = 0, element?: string): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', 1, 1);
  e.pos = { x: h.pos.x + dx * TILE, y: h.pos.y + dy * TILE };
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e9;
  e.defense = 0;
  (e as { def: unknown }).def = { ...e.def, element };
  return e;
}
const hit = (w: World, e: Enemy, element?: string, atk = 1000, mods: HitMods = {}) => w.hitEnemy(e, atk, w.hero.pos, 0, 0, { seat: 0, noCrit: true, ...(element ? { element } : {}), ...mods });
type Ev<T extends SimEvent['type']> = Extract<SimEvent, { type: T }>;
const of = <T extends SimEvent['type']>(ev: SimEvent[], type: T) => ev.filter((x) => x.type === type) as Ev<T>[];
/** Đánh `a` rồi `b` lên cùng một quái, trả sự kiện của đòn `b`. */
function pair(w: World, e: Enemy, a: string, b: string) {
  hit(w, e, a);
  w.drainEvents();
  hit(w, e, b);
  return w.drainEvents();
}

const PAIRS = [['R1', 'lua', 'bang'], ['R2', 'gio', 'lua'], ['R3', 'set', 'bang'], ['R4', 'am', 'sinhvat'], ['R5', 'gio', 'doc']] as const;

describe('AC-103R-1-1: đúng một phản ứng theo bảng, 5 cặp × 2 chiều', () => {
  it.each(PAIRS.flatMap(([id, a, b]) => [[id, a, b], [id, b, a]] as const))('%s: %s rồi %s', (id, a, b) => {
    const w = mk();
    const e = foe(w);
    const ev = pair(w, e, a, b);
    expect(of(ev, 'react')).toEqual([{ type: 'react', id, uid: e.uid, x: e.pos.x, y: e.pos.y, seat: 0, by: 0 }]);
  });

  it('R1: +0,4 × H lên chính quái, hoa mắt 0,8 s; không số khắc chế, không hệ', () => {
    const w = mk();
    const e = foe(w);
    const ev = pair(w, e, 'lua', 'bang');
    const [main, extra] = of(ev, 'enemyHit');
    expect(extra).toMatchObject({ uid: e.uid, damage: Math.round(0.4 * main!.damage), rx: true, killed: false, seat: 0 });
    expect(extra).not.toHaveProperty('el');
    expect(extra).not.toHaveProperty('crit');
    expect(of(ev, 'enemyStunned')).toMatchObject([{ uid: e.uid, ms: 800 }]);
    expect(e.freezeUntil).toBeCloseTo(w.time + 800);
  });

  it('H tính trước khắc chế: đòn kích ×1,25 vẫn cộng 0,4 × H gốc', () => {
    const w = mk();
    const e = foe(w, 3, 0, 'thucvat'); // Băng khắc Thực Vật ×1,25
    const [main, extra] = of(pair(w, e, 'lua', 'bang'), 'enemyHit');
    expect(extra!.damage).toBe(Math.round((0.4 * main!.damage) / 1.25));
  });

  it('R3: nảy 0,5 × H tới 2 quái gần nhất trong 3 ô; quái đang kích không ăn thêm', () => {
    const w = mk();
    const e = foe(w, 3);
    const far = foe(w, 3, 2.5);
    const near = foe(w, 4);
    const mid = foe(w, 5);
    const out = foe(w, 10);
    const ev = pair(w, e, 'set', 'bang');
    const [main, ...extra] = of(ev, 'enemyHit');
    const dmg = Math.round(0.5 * main!.damage);
    expect(extra).toMatchObject([{ uid: near.uid, damage: dmg, rx: true }, { uid: mid.uid, damage: dmg, rx: true }]);
    expect(extra).toHaveLength(2);
    for (const o of [far, out]) expect(o.hp).toBe(o.maxHp);
    expect(of(ev, 'react')).toHaveLength(1);
  });

  it('R3: mỗi quái nhận sát thương lan tối đa một lần mỗi 2 s', () => {
    const w = mk();
    const a = foe(w, 3);
    const b = foe(w, 3, 1);
    const mid = foe(w, 4);
    pair(w, a, 'set', 'bang'); // lan sang mid, b
    expect(of(pair(w, b, 'set', 'bang'), 'enemyHit').filter((x) => x.rx).map((x) => x.uid)).toEqual([a.uid]);
    const lost = mid.maxHp - mid.hp;
    w.time += 2000;
    pair(w, a, 'set', 'bang');
    expect(mid.maxHp - mid.hp).toBeGreaterThan(lost);
  });

  it('R2, R4, R5 ở P1 chỉ báo sự kiện (tác dụng ở P2)', () => {
    for (const [, a, b] of [PAIRS[1], PAIRS[3], PAIRS[4]]) {
      const w = mk();
      const ev = pair(w, foe(w), a, b);
      expect(of(ev, 'react')).toHaveLength(1);
      expect(of(ev, 'enemyHit')).toHaveLength(1);
    }
  });

  it('hai bé ghép: `seat` là bé kích, `by` là bé đặt hệ', () => {
    const w = mk({ elements: true, reactions: true, party: [{ stats }, { stats }] as never });
    const e = foe(w);
    hit(w, e, 'lua', 1000, { seat: 1 });
    hit(w, e, 'bang');
    expect(of(w.drainEvents(), 'react')).toMatchObject([{ seat: 0, by: 1 }]);
  });
});

describe('AC-103R-1-2: cùng hệ, ngoài bảng, quá 3 s → không phản ứng, nhớ hệ mới', () => {
  it.each([['lua', 'lua'], ['lua', 'tho'], ['am', 'gio'], ['kim', 'bang']])('%s rồi %s', (a, b) => {
    const w = mk();
    const e = foe(w);
    expect(of(pair(w, e, a, b), 'react')).toEqual([]);
    expect(e.reactEl).toBe(b);
  });
  it('hệ mới thay hệ cũ: Lửa, Thổ, Băng không nổ', () => {
    const w = mk();
    const e = foe(w);
    pair(w, e, 'lua', 'tho');
    hit(w, e, 'bang');
    expect(of(w.drainEvents(), 'react')).toEqual([]);
  });
  it.each([[3000, 1], [3001, 0]])('cách %i ms → %i phản ứng', (ms, n) => {
    const w = mk();
    const e = foe(w);
    hit(w, e, 'lua');
    w.time += ms;
    w.drainEvents();
    hit(w, e, 'bang');
    expect(of(w.drainEvents(), 'react')).toHaveLength(n);
  });
});

describe('AC-103R-1-3: mỗi quái một phản ứng mỗi 2 s', () => {
  it.each([[1999, 0], [2000, 1]])('sau %i ms → %i phản ứng', (ms, n) => {
    const w = mk();
    const e = foe(w);
    pair(w, e, 'lua', 'bang');
    w.time += ms;
    hit(w, e, 'set'); // cặp khác (Sét + Băng)
    expect(of(w.drainEvents(), 'react')).toHaveLength(n);
  });
});

describe('AC-103R-1-4: tất định, không rút thêm RNG', () => {
  const play = (reactions: boolean) => {
    const w = mk({ elements: true, reactions, classKit: true });
    const es = [foe(w, 3), foe(w, 4), foe(w, 3, 1)];
    const rng = vi.spyOn(w.rng, 'next');
    const log: unknown[] = [];
    for (const el of ['set', 'bang', 'lua', 'bang', 'gio', 'lua']) {
      for (const e of es) hit(w, e, el);
      for (let i = 0; i < 40; i++) w.step(NO_INPUT);
      log.push(w.drainEvents(), es.map((e) => [e.hp, e.pos.x, e.pos.y, e.freezeUntil, e.reactEl, e.reactAt, e.reactLockUntil, e.splashLockUntil]));
    }
    return { json: JSON.stringify(log), calls: rng.mock.calls.length };
  };
  it('chạy hai lần giống nhau; số lượt gọi RNG bằng khi tắt', () => {
    const a = play(true);
    expect(a.json).toContain('"react"');
    expect(play(true)).toEqual(a);
    expect(a.calls).toBe(play(false).calls);
  });
});

describe('AC-103R-1-5: trùm, đòn thường, pet, cỗ máy, chính phản ứng không đặt hệ nhớ, không nổ', () => {
  it('đòn không hệ (đòn thường, pet) không đặt và không xoá hệ nhớ', () => {
    const w = mk();
    const e = foe(w);
    hit(w, e);
    expect(e.reactEl).toBeUndefined();
    hit(w, e, 'lua');
    hit(w, e, undefined, 1000, { shadow: true, noKit: true });
    hit(w, e, 'bang');
    expect(of(w.drainEvents(), 'react')).toHaveLength(1);
  });
  it('đòn cỗ máy / nhịp độc mang hệ: không đặt, không nổ', () => {
    const w = mk();
    const e = foe(w);
    hit(w, e, 'lua', 1000, { engine: true });
    expect(e.reactEl).toBeUndefined();
    hit(w, e, 'lua');
    hit(w, e, 'bang', 1000, { engine: true, dot: true });
    expect(of(w.drainEvents(), 'react')).toEqual([]);
    expect(e.reactEl).toBe('lua');
  });
  it('đòn trượt (quái bất tử) không đặt hệ nhớ', () => {
    const w = mk();
    const e = foe(w);
    e.invulUntil = w.time + 1000;
    hit(w, e, 'lua');
    expect(e.reactEl).toBeUndefined();
  });
  it('trùm: trúng hai hệ đúng cặp không nổ', () => {
    const w = new World(bossArena('forest', 10)!.level, content, { seed: 's', heroStats: stats, elements: true, reactions: true });
    const b = w.boss!;
    b.hp = b.maxHp = 1e9;
    w.hero.pos = { x: b.pos.x - 150, y: b.pos.y };
    for (let i = 0; i < 1800 && b.invulnerable; i++) {
      w.hero.hp = w.hero.maxHp;
      w.step(NO_INPUT);
    }
    w.drainEvents();
    for (const element of ['lua', 'bang']) {
      w.strikes.push({ at: w.time, x: b.pos.x, y: b.pos.y, r: 40, dmg: 100, fx: 'light', seat: 0, element });
      w.step(NO_INPUT);
    }
    const ev = w.drainEvents();
    expect(of(ev, 'bossHit').length).toBeGreaterThan(0);
    expect(of(ev, 'react')).toEqual([]);
  });
  it('sát thương lan không đặt hệ nhớ, không gọi phản ứng khác', () => {
    const w = mk();
    const a = foe(w, 3);
    const b = foe(w, 4);
    hit(w, b, 'set');
    pair(w, a, 'set', 'bang'); // lan sang b (đang chờ Sét)
    expect(b.reactEl).toBe('set');
    expect(b.reactLockUntil).toBe(0);
  });
});

describe('M4 và không nạp Lối', () => {
  it('đòn kích hạ luôn quái → không nổ', () => {
    const w = mk();
    const e = foe(w);
    hit(w, e, 'lua');
    e.hp = 1;
    w.drainEvents();
    hit(w, e, 'bang');
    const ev = w.drainEvents();
    expect(of(ev, 'react')).toEqual([]);
    expect(of(ev, 'enemyDefeated')).toHaveLength(1);
  });
  it('phản ứng hạ quái: có enemyDefeated ghi công bé kích, KHÔNG gọi onHit / onKill của cỗ máy', () => {
    const w = mk({ elements: true, reactions: true, engines: { lanes: [] } });
    const onKill = vi.spyOn(Engines.prototype, 'onKill');
    const onHit = vi.spyOn(Engines.prototype, 'onHit');
    const a = foe(w, 3);
    const b = foe(w, 4);
    hit(w, a, 'set');
    b.hp = 1;
    w.drainEvents();
    onHit.mockClear();
    hit(w, a, 'bang');
    const ev = w.drainEvents();
    expect(b.alive).toBe(false);
    expect(of(ev, 'enemyDefeated')).toMatchObject([{ uid: b.uid, seat: 0 }]);
    expect(of(ev, 'enemyHit').at(-1)).toMatchObject({ uid: b.uid, killed: true, rx: true });
    expect(onHit).toHaveBeenCalledTimes(1); // chỉ đòn kích
    expect(onKill).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });
});

describe('AC-103R-1-7: chỉ chạy khi `elements` và `reactions` cùng bật', () => {
  it.each([{}, { elements: true }, { reactions: true }] as Partial<WorldOptions>[])('%o → không nhớ, không nổ', (opts) => {
    const w = mk(opts);
    const e = foe(w);
    const ev = pair(w, e, 'lua', 'bang');
    expect(of(ev, 'react')).toEqual([]);
    expect(of(ev, 'enemyHit')).toHaveLength(1);
    expect(e.reactEl).toBeUndefined();
  });
});
