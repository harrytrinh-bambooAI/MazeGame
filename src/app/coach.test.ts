import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { Coach, COACH_ORDER, MOVE_GOAL, TICK_MS, ZERO_SIGNALS, nextStep, stepComplete, type CoachHost } from './coach';

function host(done: string[] = []) {
  const h = { done, saved: [] as string[][], charId: () => 'c1', doneIds: () => h.done, saveDone: (ids: string[]) => ((h.done = ids), h.saved.push(ids)), log: () => {} };
  return h satisfies CoachHost & { saved: string[][] };
}

describe('coach · hàm thuần', () => {
  it('stepComplete tính theo số đếm từ lúc bắt đầu bước', () => {
    const base = { ...ZERO_SIGNALS, moved: 100, attacks: 2 };
    expect(stepComplete('move', { ...base, moved: 100 + MOVE_GOAL - 1 }, base)).toBe(false);
    expect(stepComplete('move', { ...base, moved: 100 + MOVE_GOAL }, base)).toBe(true);
    expect(stepComplete('attack', base, base)).toBe(false);
    expect(stepComplete('attack', { ...base, attacks: 3 }, base)).toBe(true);
    expect(stepComplete('bag', { ...base, bags: 1 }, base)).toBe(true);
  });
  it('nextStep bỏ bước kỹ năng khi chưa mở khóa', () => {
    expect(nextStep(null, false)).toBe('move');
    expect(nextStep('attack', false)).toBe('bag');
    expect(nextStep('attack', true)).toBe('skill');
    expect(nextStep('interact', true)).toBeNull();
    expect(COACH_ORDER[COACH_ORDER.length - 1]).toBe('interact');
  });
  it('bước mặc đồ chỉ khi có đồ để mặc, sau balo', () => {
    expect(nextStep('bag', false)).toBe('interact');
    expect(nextStep('bag', false, true)).toBe('equip');
    expect(nextStep('equip', false, true)).toBe('interact');
    expect(stepComplete('equip', { ...ZERO_SIGNALS, equips: 1 }, ZERO_SIGNALS)).toBe(true);
  });
});

describe('coach · tiến trình', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('đi → đánh → balo → E, ghi nhớ khi xong', () => {
    const h = host();
    const c = new Coach(h);
    expect(c.start()).toBe(true);
    expect(c.store.get().step).toBe('move');
    c.signal('move', MOVE_GOAL / 2);
    expect(c.store.get().ticking).toBe(false);
    c.signal('move', MOVE_GOAL / 2);
    expect(c.store.get()).toMatchObject({ ticking: true, done: ['move'] });
    c.signal('attack'); // đang hiện dấu tích: chưa tính bước sau
    vi.advanceTimersByTime(TICK_MS);
    expect(c.store.get().step).toBe('attack');
    c.signal('attack');
    vi.advanceTimersByTime(TICK_MS);
    expect(c.store.get().step).toBe('bag');
    c.signal('bag');
    vi.advanceTimersByTime(TICK_MS);
    expect(c.store.get().step).toBe('interact');
    c.signal('interact'); // chưa đứng cạnh thứ gì → không tính
    expect(c.store.get().ticking).toBe(false);
    c.signal('near', 1);
    c.signal('interact');
    vi.advanceTimersByTime(TICK_MS);
    expect(c.store.get().finished).toBe(true);
    expect(h.saved).toEqual([['c1']]);
    vi.advanceTimersByTime(5000);
    expect(c.active).toBe(false);
  });

  it('có kỹ năng thì thêm bước kỹ năng', () => {
    const c = new Coach(host());
    c.signal('hasSkill', 1);
    c.start();
    c.signal('move', MOVE_GOAL);
    vi.advanceTimersByTime(TICK_MS);
    c.signal('attack');
    vi.advanceTimersByTime(TICK_MS);
    expect(c.store.get().step).toBe('skill');
  });

  it('bỏ qua luôn được và được ghi nhớ; đã xong thì không tự bắt đầu, nhưng ❓ vẫn chạy lại', () => {
    const h = host();
    const c = new Coach(h);
    c.start();
    c.skip();
    expect(c.active).toBe(false);
    expect(h.saved).toEqual([['c1']]);
    expect(c.start()).toBe(false);
    expect(c.start(true)).toBe(true);
    expect(c.store.get().step).toBe('move');
  });

  it("'*' = mọi người đã xong (test/e2e)", () => {
    expect(new Coach(host(['*'])).start()).toBe(false);
  });

  it('đếm cũ không tính cho bước mới', () => {
    const c = new Coach(host());
    c.start();
    c.signal('attack');
    c.signal('attack'); // đánh trước khi biết đi — không làm xong bước đánh sau này
    c.signal('move', MOVE_GOAL);
    vi.advanceTimersByTime(TICK_MS);
    expect(c.store.get().step).toBe('attack');
    expect(c.store.get().ticking).toBe(false);
  });
  it('balo có đồ chưa mặc → bước mặc đồ, mặc xong mới sang E', () => {
    vi.useFakeTimers();
    const c = new Coach(host());
    c.start();
    c.signal('move', MOVE_GOAL);
    vi.advanceTimersByTime(TICK_MS);
    c.signal('attack');
    vi.advanceTimersByTime(TICK_MS);
    expect(c.store.get().step).toBe('bag');
    c.signal('hasEquip', 1);
    c.signal('bag');
    vi.advanceTimersByTime(TICK_MS);
    expect(c.store.get().step).toBe('equip');
    c.signal('interact');
    expect(c.store.get().ticking).toBe(false);
    c.signal('equip');
    vi.advanceTimersByTime(TICK_MS);
    expect(c.store.get()).toMatchObject({ step: 'interact', done: ['move', 'attack', 'bag', 'equip'] });
    vi.useRealTimers();
  });
});
