// US-092-2 · Động cơ CHUỖI (AC-092-2-1..7, FC-092-2-5) + EST-092 R1 (vòng chéo cùng loại `chain` dừng ở depth 4).
import type { SkillDef } from '@/content';
import { ENGINE_CAP } from './index';
import { addEnemy, content, idle, mkWorld, strike } from './testkit';
import type { EngineLane, EnginesOptions } from './types';
import type { World } from '../world';
import { NO_INPUT } from '../types';

const base = [...content.skills.values()].find((s) => s.behavior === 'shield')!;
/** Chiêu thử: hành vi `shield` (không rút rng, không gây sát thương), hồi chiêu / mana chỉnh được. */
const sk = (key: SkillDef['key'], cooldownMs = 0, manaCost = 0): SkillDef => ({ ...base, id: `t_${key}`, key, cooldownMs, manaCost });
const CAST: EngineLane = { kind: 'chain', params: { onCast: 1 } };
const KILL: EngineLane = { kind: 'chain', params: { onKill: 1, range: 3 } };

function setup(lane: EngineLane | null, skills: SkillDef[], seats = 1, opts?: EnginesOptions) {
  const w = mkWorld(opts ?? { lanes: [lane] }, seats);
  const h = w.heroes[0]!;
  h.skills = Object.fromEntries(skills.map((s) => [s.key, s]));
  h.mana = h.maxMana = 1e6;
  return { w, h };
}
const casts = (w: World) => w.drainEvents().filter((e) => e.type === 'skillCast') as { key: string; seat?: number }[];

describe('CHUỖI · tung chiêu kích chiêu kế', () => {
  it('AC-092-2-1: thả K → xếp 1 kích hoạt (không gọi thẳng); tick sau mới thả L', () => {
    const { w, h } = setup(CAST, [sk('K', 5000), sk('L', 5000)]);
    w.drainEvents();
    h.cooldownUntil.K = w.time + 5000; // như tryCast đã đặt
    w.engines!.onCast(w, h, h.skills.K!);
    expect(w.engines!.queues[0]!.map((a) => [a.kind, a.key, a.depth])).toEqual([['chain', 'K', 0]]);
    expect(casts(w)).toEqual([]);
    idle(w);
    expect(casts(w).map((e) => e.key)).toEqual(['L']);
    expect(h.cooldownUntil.L).toBeGreaterThan(w.time);
  });

  it('đường tung chiêu thật (phím K) qua móc world: L tự thả sau K', () => {
    const { w } = setup(CAST, [sk('K', 5000), sk('L', 5000)]);
    w.drainEvents();
    const keys: string[] = [];
    w.step({ ...NO_INPUT, skill: 'K' });
    for (let i = 0; i < 120; i++) {
      idle(w);
      keys.push(...casts(w).map((e) => e.key));
    }
    expect(keys).toEqual(['K', 'L']);
  });

  it('AC-092-2-2 + R1: vòng A → B → A (hồi chiêu 0, mana đủ) dừng ở depth 4, 60 giây không treo, ≤ 8 / tick, ≤ 64 / giây', () => {
    const { w, h } = setup(CAST, [sk('K'), sk('L')]);
    const depths: number[] = [];
    const orig = w.engines!.enqueue.bind(w.engines!);
    w.engines!.enqueue = (a, f) => {
      const ok = orig(a, f);
      if (ok) depths.push(a.depth);
      return ok;
    };
    w.engines!.onCast(w, h, h.skills.K!);
    const bySec = new Map<number, number>();
    let maxTick = 0;
    const keys: string[] = [];
    for (let t = 0; t < 3600; t++) {
      idle(w);
      const ev = w.drainEvents();
      const runs = ev.filter((e) => e.type === 'engRun').length;
      maxTick = Math.max(maxTick, runs);
      bySec.set(Math.floor(w.tick / 60), (bySec.get(Math.floor(w.tick / 60)) ?? 0) + runs);
      keys.push(...ev.filter((e) => e.type === 'skillCast').map((e) => (e as { key: string }).key));
    }
    expect(depths).toEqual([0, 1, 2, 3, 4]);
    expect(w.engines!.stats.dropped).toBe(1);
    expect(keys).toEqual(['L', 'K', 'L', 'K', 'L']);
    expect(maxTick).toBeLessThanOrEqual(ENGINE_CAP.perTick);
    expect(Math.max(...bySec.values())).toBeLessThanOrEqual(ENGINE_CAP.perSecond);
    expect(w.engines!.queues[0]!.length).toBe(0);
  }, 60_000);

  it('trần: 200 kích hoạt CHUỖI cùng lúc → ≤ 8 / tick / bé và ≤ 64 / giây / bé, dư dời sang sau', () => {
    const { w, h } = setup({ kind: 'chain', params: {} }, [sk('K'), sk('L')]);
    for (let i = 0; i < 200; i++) w.engines!.enqueue({ seat: 0, kind: 'chain', uid: -1, x: h.pos.x, y: h.pos.y, depth: 0, power: 0, key: 'K' });
    const bySec = new Map<number, number>();
    const perTick: number[] = [];
    for (let t = 0; t < 240; t++) {
      idle(w);
      const runs = w.drainEvents().filter((e) => e.type === 'engRun').length;
      perTick.push(runs);
      bySec.set(Math.floor(w.tick / 60), (bySec.get(Math.floor(w.tick / 60)) ?? 0) + runs);
    }
    expect(Math.max(...perTick)).toBe(ENGINE_CAP.perTick);
    expect(Math.max(...bySec.values())).toBe(ENGINE_CAP.perSecond);
    expect(perTick.reduce((a, b) => a + b, 0)).toBe(200);
  });

  it('chéo giữa CHUỖI và động cơ khác tăng depth; CHUỖI → CHUỖI cũng +1; LAN → LAN giữ nguyên', () => {
    const { w } = setup(CAST, [sk('K'), sk('L')]);
    const a = { seat: 0, kind: 'chain', uid: -1, x: 0, y: 0, depth: 2, power: 0 };
    const en = w.engines!;
    expect(en.enqueue({ ...a, depth: 0 }, a)).toBe(true);
    expect(en.enqueue({ ...a, kind: 'spread', depth: 0 }, a)).toBe(true);
    expect(en.enqueue({ ...a, kind: 'spread', depth: 0 }, { ...a, kind: 'spread' })).toBe(true);
    expect(en.queues[0]!.map((x) => x.depth)).toEqual([3, 3, 2]);
  });
});

describe('CHUỖI · cổng hồi chiêu / mana (AC-092-2-3)', () => {
  it('chiêu đích đang hồi chiêu → không thả, không trừ mana', () => {
    const { w, h } = setup(CAST, [sk('K'), sk('L', 0, 10)]);
    h.cooldownUntil.L = w.time + 10_000;
    const mana = h.mana;
    w.engines!.onCast(w, h, h.skills.K!);
    idle(w);
    expect(casts(w)).toEqual([]);
    expect(h.mana).toBe(mana);
  });
  it('thiếu mana → không thả; đủ mana → trừ đúng giá + đặt hồi chiêu', () => {
    const { w, h } = setup(CAST, [sk('K'), sk('L', 4000, 30)]);
    h.mana = 29;
    w.engines!.onCast(w, h, h.skills.K!);
    idle(w);
    expect(casts(w)).toEqual([]);
    expect(h.mana).toBeLessThan(30); // chỉ hồi mana tự nhiên, không bị trừ
    h.mana = 100;
    h.cooldownUntil.K = w.time + 10_000; // như tryCast đã đặt cho ô nguồn
    w.engines!.onCast(w, h, h.skills.K!);
    idle(w);
    expect(casts(w).map((e) => e.key)).toEqual(['L']);
    expect(h.mana).toBeCloseTo(100 - h.skillCost(h.skills.L!), 0); // + hồi mana tự nhiên 1 tick
    expect(h.cooldownUntil.L).toBeGreaterThan(w.time + 3000);
  });
  it('chỉ có một chiêu (ô nguồn) → không có chiêu đích, không thả', () => {
    const { w, h } = setup(CAST, [sk('K')]);
    w.engines!.onCast(w, h, h.skills.K!);
    idle(w);
    expect(casts(w)).toEqual([]);
  });
});

describe('CHUỖI · tham số theo tầng (K-251229-354)', () => {
  it('threshold 2: lần tung chiêu thứ nhất không kích, lần thứ hai kích, đếm lại từ đầu', () => {
    const { w, h } = setup({ kind: 'chain', params: { onCast: 1, threshold: 2 } }, [sk('K'), sk('L')]);
    const q = () => w.engines!.queues[0]?.length ?? 0;
    w.engines!.onCast(w, h, h.skills.K!);
    expect(q()).toBe(0);
    w.engines!.onCast(w, h, h.skills.K!);
    expect(q()).toBe(1);
    idle(w);
    w.engines!.queues[0]!.length = 0;
    w.engines!.onCast(w, h, h.skills.K!);
    expect(q()).toBe(0);
  });

  it('burstMul nhân damageMul của chiêu kích qua chuỗi; chiêu bé tự tung giữ nguyên', () => {
    const shot = [...content.skills.values()].find((s) => s.behavior === 'power_shot' && typeof s.params['damageMul'] === 'number')!;
    const dmgOf = (burstMul?: number) => {
      const { w, h } = setup({ kind: 'chain', params: { onCast: 1, ...(burstMul !== undefined ? { burstMul } : {}) } }, [sk('K'), { ...shot, key: 'L', cooldownMs: 0, manaCost: 0 }]);
      w.engines!.onCast(w, h, h.skills.K!);
      idle(w);
      return w.heroShots[0]!.damage; // đạn đầu tiên = chiêu L kích qua chuỗi
    };
    const full = dmgOf();
    expect(dmgOf(1)).toBe(full);
    expect(dmgOf(0.5)).toBeCloseTo(full / 2, -0.5);
  });
});

describe('CHUỖI · hạ quái bắn quái kề (AC-092-2-4)', () => {
  it('hạ quái, còn quái kề → thả chiêu nhắm quái gần nhất (khoảng cách, uid)', () => {
    const { w, h } = setup(KILL, [sk('K', 3000)]);
    const dead = addEnemy(w, 1, 300, 100, 1);
    addEnemy(w, 3, 300 + 60, 100); // cùng khoảng cách với uid 2 → uid nhỏ trước
    addEnemy(w, 2, 300, 100 + 60);
    w.drainEvents();
    strike(w, dead);
    expect(dead.alive).toBe(false);
    idle(w);
    expect(casts(w).map((e) => e.key)).toEqual(['K']);
    const dx = 300 - h.pos.x, dy = 160 - h.pos.y, d = Math.hypot(dx, dy);
    expect([h.facing.x, h.facing.y].map((v) => v.toFixed(3))).toEqual([dx / d, dy / d].map((v) => v.toFixed(3)));
  });
  it('hạ quái, không còn quái trong tầm → không xếp hàng, không bắn', () => {
    const { w } = setup(KILL, [sk('K')]);
    const dead = addEnemy(w, 1, 300, 100, 1);
    addEnemy(w, 2, 300 + 10 * 32, 100);
    w.drainEvents();
    strike(w, dead);
    expect(w.engines!.queues[0]?.length ?? 0).toBe(0);
    idle(w);
    expect(casts(w)).toEqual([]);
  });
  it('đòn không hạ quái → không kích', () => {
    const { w } = setup(KILL, [sk('K')]);
    const e = addEnemy(w, 1, 300, 100);
    addEnemy(w, 2, 330, 100);
    strike(w, e);
    expect(w.engines!.queues[0]?.length ?? 0).toBe(0);
  });
});

describe('CHUỖI · tất định, không rng (FC-092-2-5, AC-092-2-6, AC-092-2-7)', () => {
  function run(seed: string, opts: EnginesOptions | undefined) {
    const w = mkWorld(opts, 2, seed);
    for (const h of w.heroes) {
      h.skills = { K: sk('K', 400), L: sk('L', 700) };
      h.mana = h.maxMana = 1e6;
    }
    const es = Array.from({ length: 8 }, (_, i) => addEnemy(w, i + 1, 300 + i * 40, 300, 400));
    const spy = vi.spyOn(w.rng, 'next');
    const log: string[] = [];
    for (let t = 0; t < 10_000; t++) {
      if (t % 30 === 0) w.engines?.onCast(w, w.heroes[(t / 30) % 2]!, w.heroes[(t / 30) % 2]!.skills.K!);
      if (t % 6 === 0) strike(w, es[t % 8]!, t % 2);
      idle(w);
      for (const e of w.drainEvents()) if (e.type === 'skillCast' || e.type === 'engRun' || e.type === 'enemyHit') log.push(JSON.stringify(e));
    }
    const calls = spy.mock.calls.length;
    spy.mockRestore();
    return { calls, state: w.rng.state, log, max: Math.max(0, ...w.engines?.tickProcessed ?? [0]) };
  }
  const MIX: EnginesOptions = { lanes: [{ kind: 'spread', params: { jumps: 3, growMul: 1, range: 4 } }, { kind: 'chain', params: { onCast: 1, onKill: 1, range: 4 } }] };

  it('FC-092-2-5: 10 000 tick, CHUỖI bật → số lần rút rng y như tắt; không tràn ngăn xếp', () => {
    const on = run('c1', { lanes: [null, { kind: 'chain', params: { onCast: 1, onKill: 1, range: 4 } }] });
    const off = run('c1', { lanes: [] });
    expect(on.calls).toBe(off.calls);
    expect(on.state).toEqual(off.state);
  }, 120_000);
  it('AC-092-2-6: LAN (chỗ 0) + CHUỖI (chỗ 1) cùng ván: ≤ 8 / tick / bé; cùng seed chạy hai lần ra cùng kết quả', () => {
    const a = run('mix', MIX);
    const b = run('mix', MIX);
    expect(a.max).toBeLessThanOrEqual(ENGINE_CAP.perTick);
    expect(a.log).toEqual(b.log);
    expect(a.log.some((l) => l.includes('"skillCast"') && l.includes('"seat":1'))).toBe(true);
  }, 120_000);
  it('AC-092-2-7: bé không có Lối CHUỖI → móc tung chiêu không xếp gì', () => {
    const { w, h } = setup({ kind: 'spread', params: { jumps: 3 } }, [sk('K'), sk('L')]);
    w.engines!.onCast(w, h, h.skills.K!);
    expect(w.engines!.queues[0]?.length ?? 0).toBe(0);
    const n = setup(null, [sk('K'), sk('L')], 1, undefined);
    expect(n.w.engines!.queues.length).toBe(0);
  });
});

