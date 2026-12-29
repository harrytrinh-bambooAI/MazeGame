// US-091-4 (TC-091-4-1..6): động cơ TÍCH. Tham số [tạm] ở TIER; test đọc cùng tham số.
import { withStars } from './index';
import type { LaneParams } from './types';
import { addEnemy, engineDamages, idle, mkWorld, strike } from './testkit';

const T1: LaneParams = { threshold: 4, radius: 3, burstMul: 2 };
const mk = (p: LaneParams, seats = 1) => mkWorld({ lanes: Array.from({ length: seats }, () => ({ kind: 'stack', params: p })) }, seats);
const stacksOf = (w: ReturnType<typeof mk>, uid: number) => w.engines!.stacks.get(uid);

describe('động cơ TÍCH', () => {
  it('AC-4-1: mỗi đòn +1 lớp đúng bé; cap rỗng không chặn (trước threshold), cap đặt thì không vượt', () => {
    const w = mk({ threshold: 99, radius: 2 });
    const e = addEnemy(w, 1, 300, 300);
    for (let i = 1; i <= 5; i++) {
      strike(w, e);
      expect(stacksOf(w, 1)![0]).toBe(i);
    }
    const w2 = mk({ threshold: 99, cap: 3, radius: 2 });
    const e2 = addEnemy(w2, 1, 300, 300);
    for (let i = 0; i < 6; i++) strike(w2, e2);
    expect(stacksOf(w2, 1)![0]).toBe(3);
  });
  it('AC-4-2: đủ threshold → nổ đúng 1 lần qua hàng đợi, xoá lớp, trong bán kính bị / ngoài không', () => {
    const w = mk(T1);
    const e = addEnemy(w, 1, 300, 300);
    const near = addEnemy(w, 2, 300 + 64 * 2, 300);
    const far = addEnemy(w, 3, 300 + 64 * 5, 300);
    for (let i = 0; i < 3; i++) strike(w, e);
    expect(w.engines!.queues[0] ?? []).toHaveLength(0);
    const before = [e.hp, near.hp, far.hp];
    w.drainEvents();
    strike(w, e);
    expect(stacksOf(w, 1)![0]).toBe(0);
    expect(w.engines!.queues[0]).toHaveLength(1); // nổ xếp hàng, chưa nổ trong chính đòn trúng
    idle(w);
    const hits = engineDamages(w);
    expect(w.engines!.stats.bursts).toBe(1);
    expect(hits.map((h) => h.uid).sort()).toEqual([1, 2]);
    expect(near.hp).toBeLessThan(before[1]!);
    expect(far.hp).toBe(before[2]);
    idle(w, 5);
    expect(w.engines!.stats.bursts).toBe(1);
  });
  it('AC-4-3: lớp riêng từng bé; bé A nổ không đụng lớp bé B', () => {
    const w = mk(T1, 2);
    const e = addEnemy(w, 1, 300, 300);
    for (let i = 0; i < 3; i++) {
      strike(w, e, 0);
      strike(w, e, 1);
    }
    strike(w, e, 0);
    idle(w, 3);
    expect(stacksOf(w, 1)).toEqual([0, 3]);
  });
  it('AC-4-4: quái chết → xoá trạng thái; 30 quái hạ hết = 0 trạng thái, không tăng thêm sau 600 tick', () => {
    const w = mk(T1);
    const es = Array.from({ length: 30 }, (_, i) => addEnemy(w, i + 1, 200 + (i % 10) * 60, 200 + Math.floor(i / 10) * 60, 50));
    es.forEach((e) => strike(w, e, 0, 1));
    expect(w.engines!.stacks.size).toBe(30);
    es.forEach((e) => strike(w, e, 0, 5000));
    expect(w.engines!.stacks.size).toBe(0);
    idle(w, 600);
    expect(w.engines!.stacks.size).toBe(0);
  });
  it('AC-4-5: ⭐ tăng cap / bán kính theo perStar; sát thương đòn đơn không đổi', () => {
    const base: LaneParams = { threshold: 3, cap: 5, radius: 2, burstMul: 1 };
    const perStar = { cap: 1, radius: 0.5 };
    const dmg: number[] = [];
    for (const star of [0, 3, 5]) {
      const p = withStars(base, perStar, star);
      expect([p.cap, p.radius]).toEqual([5 + star, 2 + star * 0.5]);
      expect(p.threshold).toBe(3);
      const w = mk(p);
      const e = addEnemy(w, 1, 300, 300);
      w.drainEvents();
      w.hitEnemy(e, 100, { x: 290, y: 300 }, 0, 0, { seat: 0, noCrit: true });
      dmg.push((w.drainEvents().find((x) => x.type === 'enemyHit') as { damage: number }).damage);
    }
    expect(new Set(dmg).size).toBe(1);
    expect(withStars({ threshold: 3 }, perStar, 5).cap).toBeUndefined();
  });
  it('FC-4-6: 40 quái dày, 3 bé: 0 gọi rng, ≤ 8 / tick / bé, ≤ 64 / giây / bé', () => {
    const w = mk({ threshold: 1, radius: 9, burstMul: 1 }, 3);
    const es = Array.from({ length: 40 }, (_, i) => addEnemy(w, i + 1, 200 + (i % 8) * 30, 200 + Math.floor(i / 8) * 30));
    const spy = vi.spyOn(w.rng, 'next');
    let perSec = [0, 0, 0];
    for (let t = 1; t <= 60; t++) {
      for (let s = 0; s < 3; s++) strike(w, es[(t + s) % 40]!, s);
      spy.mockClear();
      idle(w);
      for (let s = 0; s < 3; s++) {
        expect(w.engines!.tickProcessed[s]!).toBeLessThanOrEqual(8);
        perSec[s]! += w.engines!.tickProcessed[s]!;
      }
    }
    perSec.forEach((n) => expect(n).toBeLessThanOrEqual(64));
  });
});

// US-091-4 · Khiên Dày Lên (Hộ vệ): mỗi đòn CHẶN thêm một lớp khiên lên bé; đủ threshold thì nổ vùng quanh bé. Lối bật bằng tham số `onBlock`.
describe('động cơ TÍCH: Khiên Dày Lên (chồng lớp khi chặn)', () => {
  const K: LaneParams = { threshold: 4, radius: 3, burstMul: 2, onBlock: 1 };
  const block = (w: ReturnType<typeof mk>, seat = 0) => {
    const h = w.heroes[seat]!;
    h.starShieldUntil = 1e12;
    h.starShieldArcDeg = 360;
    w.damageHero(100, { x: h.pos.x + 50, y: h.pos.y }, 0, h);
  };
  const layersOf = (w: ReturnType<typeof mk>) => w.engines!.layers;
  it('AC-4-1: mỗi đòn chặn +1 lớp đúng bé; cap đặt thì không vượt; đòn trúng quái không cộng lớp', () => {
    const w = mk({ ...K, threshold: 99 });
    const e = addEnemy(w, 1, 300, 300);
    for (let i = 1; i <= 5; i++) {
      block(w);
      expect(layersOf(w)[0]).toBe(i);
    }
    strike(w, e);
    expect(layersOf(w)[0]).toBe(5);
    expect(stacksOf(w, 1)).toBeUndefined();
    const w2 = mk({ ...K, threshold: 99, cap: 3 });
    for (let i = 0; i < 6; i++) block(w2);
    expect(layersOf(w2)[0]).toBe(3);
  });
  it('AC-4-2: đủ threshold → nổ đúng 1 lần qua hàng đợi quanh bé, xoá lớp, trong bán kính bị / ngoài không', () => {
    const w = mk(K);
    const h = w.heroes[0]!;
    const near = addEnemy(w, 1, h.pos.x + 64 * 2, h.pos.y);
    const far = addEnemy(w, 2, h.pos.x + 64 * 5, h.pos.y);
    for (let i = 0; i < 3; i++) block(w);
    expect(w.engines!.queues[0] ?? []).toHaveLength(0);
    const before = [near.hp, far.hp];
    w.drainEvents();
    block(w);
    expect(layersOf(w)[0]).toBe(0);
    expect(w.engines!.queues[0]).toHaveLength(1);
    idle(w);
    expect(w.engines!.stats.bursts).toBe(1);
    expect(engineDamages(w).map((x) => x.uid)).toEqual([1]);
    expect(near.hp).toBeLessThan(before[0]!);
    expect(far.hp).toBe(before[1]);
    idle(w, 5);
    expect(w.engines!.stats.bursts).toBe(1);
  });
  it('AC-4-3: lớp riêng từng bé; bé A nổ không đụng lớp bé B', () => {
    const w = mk(K, 2);
    for (let i = 0; i < 3; i++) {
      block(w, 0);
      block(w, 1);
    }
    block(w, 0);
    idle(w, 3);
    expect(layersOf(w)).toEqual([0, 3]);
    expect(w.engines!.stats.bursts).toBe(1);
  });
  it('AC-4-4: không tạo trạng thái trên quái; quái chết xong vẫn 0 trạng thái', () => {
    const w = mk(K);
    const es = Array.from({ length: 10 }, (_, i) => addEnemy(w, i + 1, 200 + i * 60, 300, 50));
    es.forEach((e) => strike(w, e, 0, 1));
    expect(w.engines!.stacks.size).toBe(0);
    es.forEach((e) => strike(w, e, 0, 5000));
    idle(w, 60);
    expect(w.engines!.stacks.size).toBe(0);
  });
  it('AC-4-5: ⭐ tăng cap theo perStar; threshold giữ nguyên', () => {
    const p = withStars({ ...K, cap: 5 }, { cap: 1 }, 3);
    expect([p.cap, p.threshold, p.onBlock]).toEqual([8, 4, 1]);
  });
  it('FC-4-6: 3 bé chặn dồn dập: 0 gọi rng, ≤ 8 / tick / bé, ≤ 64 / giây / bé', () => {
    const w = mk({ ...K, threshold: 1, radius: 9 }, 3);
    Array.from({ length: 40 }, (_, i) => addEnemy(w, i + 1, 200 + (i % 8) * 30, 200 + Math.floor(i / 8) * 30));
    const spy = vi.spyOn(w.rng, 'next');
    const perSec = [0, 0, 0];
    for (let t = 1; t <= 60; t++) {
      for (let s = 0; s < 3; s++) block(w, s);
      spy.mockClear();
      idle(w);
      expect(spy).not.toHaveBeenCalled();
      for (let s = 0; s < 3; s++) {
        expect(w.engines!.tickProcessed[s]!).toBeLessThanOrEqual(8);
        perSec[s]! += w.engines!.tickProcessed[s]!;
      }
    }
    perSec.forEach((n) => expect(n).toBeLessThanOrEqual(64));
  });
});

describe('BUG-T091-2 · AC-091-9-1: đếm theo số kích hoạt đã xử, không theo số đòn', () => {
  it('một lần nổ TÍCH trúng nhiều quái = 1 kích hoạt (sự kiện engRun), nhiều đòn eng', () => {
    const w = mk({ threshold: 2, radius: 6, burstMul: 1 });
    const e = addEnemy(w, 1, 300, 300);
    for (let i = 2; i <= 6; i++) addEnemy(w, i, 300 + 20 * i, 300);
    w.drainEvents();
    strike(w, e);
    strike(w, e);
    idle(w);
    const ev = w.drainEvents();
    expect(ev.filter((x) => x.type === 'engRun' && x.seat === 0)).toHaveLength(1);
    expect(ev.filter((x) => x.type === 'enemyHit' && x.eng).length).toBeGreaterThan(1);
  });
});
