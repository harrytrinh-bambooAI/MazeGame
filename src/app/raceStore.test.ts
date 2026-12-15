// Kỷ lục + bóng ma màn ngắn (Đợt 2): chỉ trên máy, theo nhân vật; dữ liệu hỏng/cũ bị bỏ qua, không làm hỏng game.
import { clearCartLane, queueCartLane, raceRecord, raceRecords, recordRaceFinish, takeCartLane } from './raceStore';

const mem = new Map<string, string>();
beforeEach(() => {
  mem.clear();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
  };
});
afterAll(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

const ghost = (n: number) => [1, 6, 100, 100, ...Array.from({ length: n * 2 }, () => 3)];

describe('raceStore', () => {
  it('lần đầu = kỷ lục; chậm hơn giữ kỷ lục + bóng ma cũ; nhanh hơn thay bóng ma; huy chương giữ mức cao nhất', () => {
    const a = recordRaceFinish({ levelId: 'race:forest:1', kind: 'race', charId: 'bo', ms: 20_000, parMs: 20_000, ghost: ghost(5), cls: 'guardian', g: 'm' });
    expect(a).toMatchObject({ newBest: true, prevBest: undefined, medal: 3 });
    const b = recordRaceFinish({ levelId: 'race:forest:1', kind: 'race', charId: 'bo', ms: 40_000, parMs: 20_000, ghost: ghost(9) });
    expect(b).toMatchObject({ newBest: false, prevBest: 20_000, medal: 1 });
    expect(raceRecord('race:forest:1', 'bo')).toMatchObject({ ms: 20_000, medal: 3, runs: 2, cls: 'guardian' });
    expect(raceRecord('race:forest:1', 'bo')!.ghost).toEqual(ghost(5));
    const c = recordRaceFinish({ levelId: 'race:forest:1', kind: 'race', charId: 'bo', ms: 18_000, parMs: 20_000, ghost: ghost(4) });
    expect(c.newBest).toBe(true);
    expect(raceRecord('race:forest:1', 'bo')!.ghost).toEqual(ghost(4));
  });

  it('mỗi nhân vật một kỷ lục (anh em cùng máy), "Nhanh" theo vùng, không bóng ma', () => {
    recordRaceFinish({ levelId: 'race:forest:2', kind: 'race', charId: 'bo', ms: 30_000, parMs: 20_000, ghost: ghost(3) });
    recordRaceFinish({ levelId: 'race:forest:2', kind: 'race', charId: 'sua', ms: 25_000, parMs: 20_000, ghost: ghost(3) });
    expect(Object.keys(raceRecords('race:forest:2')).sort()).toEqual(['bo', 'sua']);
    const q = recordRaceFinish({ levelId: 'quick:forest:abc', kind: 'quick', charId: 'bo', ms: 170_000, parMs: 0 });
    expect(q).toMatchObject({ inGoal: true, medal: 1 });
    const q2 = recordRaceFinish({ levelId: 'quick:forest:def', kind: 'quick', charId: 'bo', ms: 200_000, parMs: 0 });
    expect(q2).toMatchObject({ inGoal: false, medal: 0, newBest: false });
    expect(raceRecord('quick:forest', 'bo')).toMatchObject({ ms: 170_000, medal: 1, runs: 2 });
    expect(raceRecord('quick:forest', 'bo')!.ghost).toBeUndefined();
  });

  it('dữ liệu hỏng / phiên bản khác / thiếu localStorage → rỗng, ghi lại được', () => {
    mem.set('mca.race.v1', '{not json');
    expect(raceRecords('race:forest:1')).toEqual({});
    mem.set('mca.race.v1', JSON.stringify({ v: 2, tracks: { x: 1 } }));
    expect(raceRecords('race:forest:1')).toEqual({});
    mem.set('mca.race.v1', JSON.stringify({ v: 1, tracks: { 'race:forest:1': { bo: { ms: -5 } } } }));
    expect(raceRecords('race:forest:1')).toEqual({});
    recordRaceFinish({ levelId: 'race:forest:1', kind: 'race', charId: 'bo', ms: 1000, parMs: 1000 });
    expect(raceRecord('race:forest:1', 'bo')!.ms).toBe(1000);
    delete (globalThis as { localStorage?: unknown }).localStorage;
    expect(raceRecords('race:forest:1')).toEqual({});
    expect(recordRaceFinish({ levelId: 'race:forest:1', kind: 'race', charId: 'bo', ms: 1, parMs: 1 }).newBest).toBe(true);
  });

  it('id màn không phải màn ngắn → không lưu', () => {
    const r = recordRaceFinish({ levelId: 'gen:forest:x', kind: 'race', charId: 'bo', ms: 1, parMs: 1 });
    expect(r.newBest).toBe(false);
    expect(mem.size).toBe(0);
  });
});

describe('🛤️ Xe mỏ: hàng lệnh ▲▼ (lớp app)', () => {
  let t = 10_000;
  beforeEach(() => {
    t += 10_000;
    vi.spyOn(performance, 'now').mockImplementation(() => t);
    clearCartLane();
  });
  afterEach(() => vi.restoreAllMocks());
  const drain = () => {
    const out: number[] = [];
    for (let v = takeCartLane(); v !== undefined; v = takeCartLane()) out.push(v);
    return out;
  };

  it('TC-RACE-07-16: bấm ▲ lúc Tạm dừng / mở bản đồ rồi tiếp tục → lệnh cũ hơn 300 ms bị bỏ, xe không tự nhảy làn', () => {
    // Lúc chạy: bấm nhanh 2 lần = 2 lệnh (xen bước 0).
    queueCartLane(-1);
    queueCartLane(-1);
    expect(drain()).toEqual([-1, 0, -1, 0]);
    // Tạm dừng: bấm ▲ nhiều lần, game không lấy lệnh (sim đứng).
    for (let i = 0; i < 5; i++) queueCartLane(-1);
    t += 2_000; // mở lại sau 2 s
    expect(takeCartLane()).toBeUndefined();
    expect(drain()).toEqual([]);
    // Còn trong 300 ms thì vẫn nhận; quá 300 ms thì bỏ cả hàng.
    queueCartLane(1);
    t += 299;
    expect(takeCartLane()).toBe(1);
    queueCartLane(1);
    t += 301;
    expect(takeCartLane()).toBeUndefined();
    // Bấm mới sau khi tiếp tục chỉ còn lệnh mới, không kèm lệnh cũ.
    queueCartLane(-1);
    t += 400;
    queueCartLane(1);
    expect(drain()).toEqual([1, 0]);
  });
});
