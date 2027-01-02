// 1.0.3 #17 P2 (US-103-PHAN-UNG-HE, TECH-103-HE 5.1): tác dụng R2, R4, R5 và R6 «Thuốc Lâu». Lan (R2) tối đa một lần mỗi 2 s mỗi quái.
import { describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { BUFFS, POISON_TICK_MS } from './buffs';
import type { Enemy } from './enemy';
import { Engines } from './engines';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { NO_INPUT, type SimEvent } from './types';
import { World, type HitMods, type WorldOptions } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('guardian')!, content.progression, 5);
const ROWS = ['##############################', ...Array.from({ length: 12 }, () => '#............................#'), '##############################'];
ROWS[6] = '#...P........................#';
const mk = (extra: Partial<WorldOptions> = {}) => new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 's', heroStats: stats, elements: true, reactions: true, ...extra });

function foe(w: World, dx = 3, dy = 0): Enemy {
  const h = w.hero;
  const e = w.spawnEnemy('moss_wolf', 1, 1);
  e.pos = { x: h.pos.x + dx * TILE, y: h.pos.y + dy * TILE };
  e.prev = { ...e.pos };
  e.home = { ...e.pos };
  e.hp = e.maxHp = 1e9;
  e.defense = 0;
  (e as { def: unknown }).def = { ...e.def, element: undefined };
  return e;
}
const hit = (w: World, e: Enemy, element?: string, mods: HitMods = {}) => w.hitEnemy(e, 1000, w.hero.pos, 0, 0, { seat: 0, noCrit: true, ...(element ? { element } : {}), ...mods });
type Ev<T extends SimEvent['type']> = Extract<SimEvent, { type: T }>;
const of = <T extends SimEvent['type']>(ev: SimEvent[], type: T) => ev.filter((x) => x.type === type) as Ev<T>[];
function pair(w: World, e: Enemy, a: string, b: string) {
  hit(w, e, a);
  w.drainEvents();
  hit(w, e, b);
  return w.drainEvents();
}
const rxUids = (ev: SimEvent[]) => of(ev, 'enemyHit').filter((x) => x.rx).map((x) => x.uid);

describe('AC-103R-1-1 · R2 Cuộn Lửa: +0,6 × H mọi quái trong 1,5 ô', () => {
  it('gồm chính quái bị kích; ngoài tầm không ăn', () => {
    const w = mk();
    const e = foe(w);
    const near = [foe(w, 4), foe(w, 3, 1), foe(w, 2), foe(w, 4, 1)];
    const out = foe(w, 6);
    const ev = pair(w, e, 'gio', 'lua');
    const [main, ...extra] = of(ev, 'enemyHit');
    expect(extra.map((x) => x.uid).sort()).toEqual([e, ...near].map((x) => x.uid).sort());
    for (const x of extra) expect(x).toMatchObject({ damage: Math.round(0.6 * main!.damage), rx: true });
    expect(out.hp).toBe(out.maxHp);
    expect(of(ev, 'react')).toHaveLength(1);
  });

  it('năm quái cùng nổ: mỗi con chỉ nhận lan một lần mỗi 2 s', () => {
    const w = mk();
    const es = [foe(w, 3), foe(w, 3.4), foe(w, 3.8), foe(w, 3, 0.4), foe(w, 3.4, 0.4)];
    for (const e of es) hit(w, e, 'gio');
    w.drainEvents();
    for (const e of es) hit(w, e, 'lua');
    const ev = w.drainEvents();
    expect(of(ev, 'react')).toHaveLength(5);
    expect(rxUids(ev).sort()).toEqual(es.map((e) => e.uid).sort());
  });
});

describe('AC-103R-1-1 · R4 Thú Bóng: +0,4 × H; bé kích chạy nhanh +20 % trong 3 s', () => {
  it('cộng lên quái, bùa tốc trên đúng bé kích, hết sau 3 s', () => {
    const w = mk();
    const e = foe(w);
    const base = w.hero.runSpeed(1, w.time);
    const ev = pair(w, e, 'am', 'sinhvat');
    const [main, extra] = of(ev, 'enemyHit');
    expect(extra).toMatchObject({ uid: e.uid, damage: Math.round(0.4 * main!.damage), rx: true });
    expect(w.hero.buffAmt('speed', w.time)).toBeCloseTo(0.2);
    expect(w.hero.runSpeed(1, w.time)).toBeCloseTo(base * 1.2);
    expect(w.hero.buffAmt('speed', w.time + 3000)).toBe(0);
  });

  it('nổ lại thì làm mới, không chồng; không đè vật bổ trợ mạnh hơn', () => {
    const w = mk();
    pair(w, foe(w), 'am', 'sinhvat');
    pair(w, foe(w, 5), 'am', 'sinhvat');
    expect(w.hero.buffAmt('speed', w.time)).toBeCloseTo(0.2);
    w.hero.buffUntil.speed = w.time + 5000;
    expect(w.hero.buffAmt('speed', w.time)).toBe(BUFFS.speed.amount);
  });
});

describe('AC-103R-1-1 · R5 Bong Bóng Bay: +0,4 × H; lây 1 lớp độc cho quái trong 2 ô', () => {
  it('quái trong 2 ô dính 1 lớp 5 s; quái bị kích và quái xa không dính', () => {
    const w = mk();
    const e = foe(w, 3);
    const a = foe(w, 4);
    const b = foe(w, 3, 1.8);
    const out = foe(w, 7);
    const ev = pair(w, e, 'gio', 'doc');
    const [main, extra] = of(ev, 'enemyHit');
    expect(extra).toMatchObject({ uid: e.uid, damage: Math.round(0.4 * main!.damage), rx: true });
    for (const o of [a, b]) expect([o.poisonStacks, o.poisonUntil - w.time]).toEqual([1, 5000]);
    for (const o of [e, out]) expect(o.poisonStacks).toBe(0);
  });

  it('nhịp độc của phản ứng hạ quái thì không kích Lối; độc của chiêu thì như cũ', () => {
    const kill = (own: boolean) => {
      const w = mk({ engines: { lanes: [] } });
      const e = foe(w, 3);
      const o = foe(w, 4);
      if (own) w.applyPoison(o, { stacks: 1, ms: 5000 }, 0, o);
      pair(w, e, 'gio', 'doc');
      if (own) w.applyPoison(o, { stacks: 1, ms: 5000 }, 0, o);
      o.hp = 1;
      const onKill = vi.spyOn(Engines.prototype, 'onKill');
      for (let i = 0; i < (POISON_TICK_MS / 1000) * 60 + 2; i++) w.step(NO_INPUT);
      expect(o.alive).toBe(false);
      const n = onKill.mock.calls.length;
      vi.restoreAllMocks();
      return n;
    };
    expect(kill(false)).toBe(0);
    expect(kill(true)).toBe(1);
  });
});

describe('AC-103R-1-5 · tác dụng của phản ứng không đặt hệ nhớ, không gọi phản ứng khác', () => {
  it('R2 lan sang quái đang chờ: giữ nguyên hệ nhớ, không nổ', () => {
    const w = mk();
    const e = foe(w, 3);
    const o = foe(w, 4);
    hit(w, o, 'gio');
    const ev = pair(w, e, 'gio', 'lua');
    expect(of(ev, 'react')).toHaveLength(1);
    expect([o.reactEl, o.reactLockUntil]).toEqual(['gio', 0]);
  });
});

describe('AC-103R-1-6 · R6 Thuốc Lâu', () => {
  const alch = (w: World, dur = 6000, src = '1:mist') => w.hero.addAlchBuff(src, 'damage', 0.2, w.time + dur, w.time, w.time + 2 * dur);
  const until = (w: World) => w.hero.alchBuff.find((b) => b.src === '1:mist')!.until - w.time;

  it.each([['lua', 'bang'], ['gio', 'lua'], ['set', 'bang'], ['am', 'sinhvat'], ['gio', 'doc']])('%s + %s: bùa Dược Sĩ dài thêm 2 s, sự kiện có `ext`', (a, b) => {
    const w = mk();
    alch(w);
    const ev = pair(w, foe(w), a, b);
    expect(until(w)).toBe(8000);
    expect(of(ev, 'react')).toMatchObject([{ ext: true }]);
  });

  it('không quá gấp đôi thời gian gốc', () => {
    const w = mk();
    alch(w, 3000);
    for (let i = 0; i < 3; i++) pair(w, foe(w, 3 + 3 * i), 'lua', 'bang');
    expect(until(w)).toBe(6000);
  });

  it('không có bùa Dược Sĩ (chỉ vật bổ trợ, hoặc bùa của Thú Bóng, hoặc bùa đã hết) → không dài thêm', () => {
    const w = mk();
    w.hero.buffUntil.damage = w.time + 5000;
    pair(w, foe(w), 'am', 'sinhvat');
    const ev = pair(w, foe(w, 6), 'am', 'sinhvat');
    expect(w.hero.buffUntil.damage).toBe(w.time + 5000);
    expect(w.hero.alchBuff.map((b) => b.until - w.time)).toEqual([3000]);
    expect(of(ev, 'react')[0]).not.toHaveProperty('ext');
  });

  it.each([true, false])('chiêu bùa Dược Sĩ thật ghi hạn tối đa = 2 lần thời gian gốc chỉ khi phản ứng bật (%s)', (reactions) => {
    const w = mk({ reactions, classKit: true });
    const s = content.classKit.skills.find((x) => x.classId === 'alchemist' && (x.params.buffDamage as number) > 0)!;
    getSkill(s.behavior).release(w, s, w.hero);
    const b = w.hero.alchBuff[0]!;
    expect(b.max).toBe(reactions ? w.time + 2 * (b.until - w.time) : undefined);
  });

  it('bùa của bé khác không đổi', () => {
    const w = mk({ party: [{ stats }, { stats }] as never });
    const other = w.heroes[1]!;
    other.addAlchBuff('1:mist', 'damage', 0.2, w.time + 6000, w.time, w.time + 12000);
    pair(w, foe(w), 'lua', 'bang');
    expect(other.alchBuff[0]!.until - w.time).toBe(6000);
  });
});

describe('công tắc tắt', () => {
  it.each([{ reactions: false }, { elements: false }] as Partial<WorldOptions>[])('%o → không lan, không bùa, không độc, không dài thêm', (opts) => {
    const w = mk(opts);
    w.hero.addAlchBuff('1:mist', 'damage', 0.2, w.time + 6000, w.time);
    const e = foe(w, 3);
    const o = foe(w, 4);
    for (const [a, b] of [['gio', 'lua'], ['am', 'sinhvat'], ['gio', 'doc']]) expect(rxUids(pair(w, e, a!, b!))).toEqual([]);
    expect([o.hp, o.poisonStacks, w.hero.alchBuff.length, w.hero.alchBuff[0]!.until - w.time]).toEqual([o.maxHp, 0, 1, 6000]);
  });
});
