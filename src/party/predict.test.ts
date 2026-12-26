import { describe, expect, it } from 'vitest';
import { PRED_SNAP_PX, SelfPredictor, type Pt } from './predict';

const SPEED = 200; // px/s
const DT = 1000 / 60;
const free = (p: Pt, fresh = true) => ({ x: p.x, y: p.y, free: true, fresh });
const slide = (q: Pt, dx: number, dy: number) => {
  q.x += dx;
  q.y += dy;
};

/** Host đi theo đúng đường của máy khách nhưng trễ `lagMs`. */
function hostSim() {
  const path: { t: number; x: number }[] = [];
  return {
    record(t: number, x: number) {
      path.push({ t, x });
    },
    at(t: number): Pt {
      let x = path[0]?.x ?? 0;
      for (const s of path) if (s.t <= t) x = s.x;
      return { x, y: 0 };
    },
  };
}

describe('SelfPredictor · tự đoán bước đi (NET-LAG-02 P1-b)', () => {
  it('host trễ ổn định 220 ms: đi đúng tốc độ, không chỉnh, không trôi', () => {
    const p = new SelfPredictor(slide);
    const h = hostSim();
    let now = 0;
    let hostPos: Pt = { x: 0, y: 0 };
    for (let i = 0; i < 180; i++) {
      now += DT;
      const out = p.step(now, DT, 1, 0, SPEED, free(hostPos, i % 3 === 0));
      h.record(now, out!.x);
      if (i % 3 === 0) hostPos = h.at(now - 220);
    }
    expect(p.pos!.x).toBeCloseTo((SPEED * 180 * DT) / 1000, 0);
    expect(p.stats.corrections).toBe(0);
  });

  it('chặn tường bằng hàm di chuyển được truyền vào: không bao giờ xuyên', () => {
    const WALL = 500;
    const p = new SelfPredictor((q, dx) => {
      q.x = Math.min(WALL, q.x + dx);
    });
    let now = 0;
    let host: Pt = { x: 0, y: 0 };
    for (let i = 0; i < 300; i++) {
      now += DT;
      const out = p.step(now, DT, 1, 0, SPEED, free(host));
      expect(out!.x).toBeLessThanOrEqual(WALL);
      host = { x: Math.min(WALL, Math.max(host.x, out!.x - 40)), y: 0 };
    }
  });

  it('host báo bị chặn sớm hơn (450) mà máy khách chưa biết (tường 500): chỉnh dần về host, không trôi', () => {
    const p = new SelfPredictor((q, dx) => {
      q.x = Math.min(500, q.x + dx);
    });
    let now = 0;
    const off: number[] = [];
    for (let i = 0; i < 480; i++) {
      now += DT;
      p.step(now, DT, 1, 0, SPEED, free({ x: Math.min(450, i * 3), y: 0 }));
      off.push(p.pos!.x - 450);
    }
    // vẫn giữ cần đẩy vào tường: lệch không vượt quá chênh lệch tường (50 px) và không dồn thêm; thả cần thì về đúng host
    expect(Math.max(...off.slice(160).map(Math.abs))).toBeLessThanOrEqual(50.001);
    expect(Math.min(...off.slice(300))).toBeLessThan(45); // và có kéo về phía host
    for (let i = 0; i < 90; i++) p.step((now += DT), DT, 0, 0, SPEED, free({ x: 450, y: 0 }));
    expect(Math.abs(p.pos!.x - 450)).toBeLessThan(2);
  });

  it('dịch chuyển xa (> 1 ô khỏi đường đi) thì gán thẳng vị trí host', () => {
    const p = new SelfPredictor(slide);
    let now = 0;
    for (let i = 0; i < 30; i++) p.step((now += DT), DT, 1, 0, SPEED, free({ x: i * 3, y: 0 }));
    p.step((now += DT), DT, 1, 0, SPEED, free({ x: 900 + PRED_SNAP_PX, y: 400 }));
    expect(p.pos).toEqual({ x: 900 + PRED_SNAP_PX, y: 400 });
  });

  it('host bận (đánh/niệm/ngã) → không đoán (null), quay lại thì bắt đầu từ vị trí host', () => {
    const p = new SelfPredictor(slide);
    expect(p.step(0, DT, 1, 0, SPEED, { x: 10, y: 0, free: true, fresh: true })).not.toBeNull();
    expect(p.step(16, DT, 1, 0, SPEED, { x: 10, y: 0, free: false, fresh: true })).toBeNull();
    expect(p.pos).toBeNull();
    const back = p.step(32, DT, 0, 0, SPEED, { x: 77, y: 5, free: true, fresh: true })!;
    expect(back).toEqual({ x: 77, y: 5 });
  });

  it('đứng yên: vị trí khớp host sau khi host bắt kịp, không rung', () => {
    const p = new SelfPredictor(slide);
    let now = 0;
    for (let i = 0; i < 30; i++) p.step((now += DT), DT, 1, 0, SPEED, free({ x: Math.max(0, i * 3.3 - 40), y: 0 }));
    const stop = p.pos!.x;
    for (let i = 0; i < 90; i++) p.step((now += DT), DT, 0, 0, SPEED, free({ x: stop, y: 0 }));
    expect(Math.abs(p.pos!.x - stop)).toBeLessThan(1.5);
  });
});
