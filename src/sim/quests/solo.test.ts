// E2-9 AC-E2-9-5/6/7: bước `role`, n = 1 / đội thiếu người → dạng một người; rớt mạng 5 s (world.time) → hạ dạng, bạn về trong 150 s không quay lại dạng đôi.
import { questLogic } from '../quests';
import { at, idle, mkCoop, press, quest } from './coopKit';

const TG = { templateId: 'st_together', target: 2 } as const;
const steps = (w: ReturnType<typeof mkCoop>, n: number, ms: number) => {
  for (let t = 0; t < Math.round(ms / 16.6667); t++) w.step(idle(n));
};

describe('E2-9 dạng một người', () => {
  it('n = 1: together tự đổi sang gạt lần lượt, hoàn thành, không kẹt (AC-E2-9-6)', () => {
    const w = mkCoop(1, TG);
    at(w, 0, 1);
    w.step(press(1, 0));
    expect(quest(w).progress).toBe(1);
    at(w, 0, 2);
    w.step(press(1, 0));
    expect(quest(w).progress).toBe(2);
    expect(w.drainEvents().some((e) => e.type === 'questComplete')).toBe(true);
  });

  it('role: đúng bé được giao gạt được; bé khác không (không phụ thuộc nghề) (AC-E2-9-5)', () => {
    const w = mkCoop(2, { templateId: 'st_role', target: 1, mark: 'light' }); // vai thứ 2 → ghế 1
    at(w, 0, 1);
    at(w, 1, 1);
    w.step(press(2, 0));
    expect(quest(w).progress).toBe(0);
    w.step(press(2, 1));
    expect(quest(w).progress).toBe(1);
  });

  it('role: vai lạ → ném lỗi lúc đặt vật (fail-loud)', () => {
    const noCtx = { spread: () => [0], put: () => ({}) } as never;
    expect(() => questLogic('st_role').place(noCtx, { id: 'q', templateId: 'st_role', difficulty: 'medium', name: '', goal: '', hint: '', target: 1, mark: 'ninja' })).toThrow(/vai không hợp lệ/);
    expect(() => questLogic('st_role').place(noCtx, { id: 'q', templateId: 'st_role', difficulty: 'medium', name: '', goal: '', hint: '', target: 1, mark: 'guide' })).not.toThrow();
  });

  it('role + n = 1: vai gộp lại, bé duy nhất làm được', () => {
    const w = mkCoop(1, { templateId: 'st_role', target: 1, mark: 'guard' });
    at(w, 0, 1);
    w.step(press(1, 0));
    expect(quest(w).progress).toBe(1);
  });

  it.each([
    ['đầu', 0],
    ['giữa', 1],
    ['cuối', 2],
  ])('bạn rớt mạng 5 s ở %s bước together → hạ dạng một người, bé còn lại làm tiếp, 0 kẹt (AC-E2-9-7)', (_n, phase) => {
    const w = mkCoop(2, TG);
    at(w, 0, 1);
    at(w, 1, 2);
    if (phase >= 1) w.step(press(2, 0)); // bé 0 đã gạt
    if (phase >= 2) steps(w, 2, 1000);
    w.removeSeat(1);
    steps(w, 2, 4900);
    expect(quest(w).vals?.['solo']).toBeUndefined(); // chưa đủ 5 s
    steps(w, 2, 200);
    expect(quest(w).vals?.['solo']).toBe(1);
    // dạng một người: bé 0 gạt lần lượt cả hai vật
    at(w, 0, 1);
    w.step(press(2, 0));
    at(w, 0, 2);
    w.step(press(2, 0));
    expect(quest(w).progress).toBe(2);
    expect(w.drainEvents().some((e) => e.type === 'questComplete')).toBe(true);
  });

  it('bạn về trong 150 s: bước đang chạy KHÔNG quay lại dạng đôi; không phạt', () => {
    const w = mkCoop(2, TG);
    at(w, 0, 1);
    w.removeSeat(1);
    steps(w, 2, 6000);
    w.rejoinSeat(1);
    steps(w, 2, 2000);
    expect(quest(w).vals?.['solo']).toBe(1);
    w.step(press(2, 0));
    expect(quest(w).progress).toBe(1);
  });

  it('bạn rớt dưới 5 s rồi về: vẫn dạng đôi (AC-E2-9-3 biên)', () => {
    const w = mkCoop(2, TG);
    w.removeSeat(1);
    steps(w, 2, 3000);
    w.rejoinSeat(1);
    steps(w, 2, 3000);
    expect(quest(w).vals?.['solo']).toBeUndefined();
  });
});
