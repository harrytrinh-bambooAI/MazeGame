// US-091-3 (TC-091-3-1..6): động cơ LAN. Tham số [tạm] khai ở TIER bên dưới (khi có engines.json của B-314: đọc từ đó); test tính lại bằng CÙNG công thức dữ liệu.
import { ENGINE_CAP, withStars } from './index';
import type { LaneParams } from './types';
import { addEnemy, engineDamages, idle, mkWorld, strike } from './testkit';

const TIER: Record<string, LaneParams> = { T0: {}, T1: { jumps: 3, growMul: 1.25, decay: 0.1, range: 6 }, T4: { jumps: 6, growMul: 1.3, decay: 0.05, range: 8 } };
const mk = (p: LaneParams, seats = 1) => mkWorld({ lanes: [{ kind: 'spread', params: p }] }, seats);
const drain = (w: ReturnType<typeof mk>, n = 30) => {
  const out: ReturnType<typeof engineDamages> = [];
  for (let i = 0; i < n; i++) {
    idle(w);
    out.push(...engineDamages(w));
  }
  return out;
};

describe('động cơ LAN', () => {
  it('AC-3-1: nhảy tới quái gần nhất chưa trúng theo (khoảng cách, uid), tối đa jumps', () => {
    const w = mk(TIER.T1!);
    const a = addEnemy(w, 1, 300, 300);
    addEnemy(w, 5, 340, 300); // gần a nhất
    addEnemy(w, 4, 260, 300); // hoà khoảng cách với uid 5 (bên kia) → uid 4 thắng
    addEnemy(w, 6, 440, 300); // nhảy 3 từ quái 5 (340) sang 6 (440); quái 4 đã trúng
    addEnemy(w, 7, 700, 300);
    strike(w, a);
    w.drainEvents();
    expect(drain(w).map((h) => h.uid)).toEqual([4, 5, 6]);
  });
  it('AC-3-2: sát thương nhảy k = nhảy k−1 × growMul × (1 − decay)', () => {
    const w = mk(TIER.T1!);
    const a = addEnemy(w, 1, 300, 300);
    [2, 3, 4].forEach((u, i) => addEnemy(w, u, 340 + i * 40, 300));
    w.drainEvents();
    w.hitEnemy(a, 100, { x: 290, y: 300 }, 0, 0, { seat: 0, noCrit: true });
    const first = w.drainEvents().find((e) => e.type === 'enemyHit' && !e.eng) as { damage: number };
    const f = TIER.T1!.growMul! * (1 - TIER.T1!.decay!);
    const hits = drain(w);
    let expected = first.damage;
    hits.forEach((h) => {
      expected *= f;
      expect(Math.abs(h.damage - Math.max(1, Math.round(expected)))).toBeLessThanOrEqual(1);
    });
    expect(hits.length).toBe(3);
    expect(f).toBeGreaterThan(1);
    expect(hits[2]!.damage).toBeGreaterThan(hits[0]!.damage);
  });
  it('AC-3-3: chỉ 1 quái → không nhảy; không nhảy lại quái đã trúng', () => {
    const w = mk(TIER.T1!);
    const a = addEnemy(w, 1, 300, 300);
    strike(w, a);
    w.drainEvents();
    expect(drain(w)).toEqual([]);
    const b = addEnemy(w, 2, 340, 300);
    strike(w, b);
    w.drainEvents();
    expect(drain(w).map((h) => h.uid)).toEqual([1]); // chuỗi mới từ b: nhảy tới a (chưa trúng trong CHUỖI này), rồi hết quái
  });
  it('AC-3-4: T0 (không có jumps) → không lan', () => {
    const w = mk(TIER.T0!);
    const a = addEnemy(w, 1, 300, 300);
    addEnemy(w, 2, 340, 300);
    strike(w, a);
    w.drainEvents();
    expect(drain(w)).toEqual([]);
  });
  it('AC-3-5: mỗi nhảy là một mục hàng đợi, ≤ 8 / tick, không đệ quy', () => {
    const w = mk({ ...TIER.T4!, jumps: 20 });
    const a = addEnemy(w, 1, 300, 300);
    for (let i = 0; i < 12; i++) addEnemy(w, i + 2, 340 + i * 40, 300);
    strike(w, a);
    expect(w.engines!.queues[0]!.length).toBe(1);
    let perTick = 0;
    for (let i = 0; i < 30; i++) {
      idle(w);
      perTick = Math.max(perTick, w.engines!.tickProcessed[0]!);
      expect(w.engines!.queues[0]!.length).toBeLessThanOrEqual(1); // mỗi nhảy xếp nhảy kế: không dồn, không đệ quy
    }
    expect(perTick).toBeLessThanOrEqual(ENGINE_CAP.perTick);
    expect(w.engines!.stats.processed).toBe(13); // 12 nhảy trúng + 1 kích hoạt cuối hết mục tiêu
  });
  it('FC-3-6: T0..T4 × ⭐ 0..5: hữu hạn, tổng nhảy ≤ jumps, 0 gọi rng', () => {
    for (const tier of Object.values(TIER)) {
      for (let star = 0; star <= 5; star++) {
        const p = withStars(tier, { jumps: 1, growMul: 0.02 }, star);
        const w = mk(p);
        const a = addEnemy(w, 1, 300, 300);
        for (let i = 0; i < 20; i++) addEnemy(w, i + 2, 340 + (i % 10) * 30, 300 + Math.floor(i / 10) * 30);
        w.drainEvents();
        strike(w, a);
        const spy = vi.spyOn(w.rng, 'next');
        w.drainEvents();
        const hits = drain(w, 40);
        expect(spy).not.toHaveBeenCalled();
        expect(hits.length).toBeLessThanOrEqual(p.jumps ?? 0);
        hits.forEach((h) => expect(Number.isFinite(h.damage)).toBe(true));
      }
    }
  });
});

describe('động cơ LAN: lõi (B-318)', () => {
  it('T1: quái bị hạ giữa nhịp không còn bị chọn dù lưới đã dựng trong nhịp đó', () => {
    const w = mk(TIER.T1!);
    addEnemy(w, 1, 300, 300);
    const b = addEnemy(w, 2, 340, 300, 10);
    expect(w.engines!.query(w, 300, 300, 200).map((e) => e.uid)).toEqual([1, 2]); // dựng lưới
    strike(w, b); // hạ b ngay trong nhịp
    expect(b.alive).toBe(false);
    expect(w.engines!.query(w, 300, 300, 200).map((e) => e.uid)).toEqual([1]);
  });
  it('T2: lần nhảy chỉ trừ giáp một lần (giáp quái đầu), không trừ thêm giáp quái kế', () => {
    const w = mk({ jumps: 1, growMul: 1.25, decay: 0.1, range: 6 });
    const a = addEnemy(w, 1, 300, 300);
    const b = addEnemy(w, 2, 340, 300);
    a.defense = 50;
    b.defense = 50;
    w.drainEvents();
    w.hitEnemy(a, 1000, { x: 290, y: 300 }, 0, 0, { seat: 0, noCrit: true });
    const first = w.drainEvents().find((e) => e.type === 'enemyHit' && !e.eng) as { damage: number };
    idle(w);
    const jump = engineDamages(w)[0]!;
    expect(jump.uid).toBe(2);
    expect(jump.damage).toBe(Math.round(first.damage * 1.25 * 0.9));
  });
});
