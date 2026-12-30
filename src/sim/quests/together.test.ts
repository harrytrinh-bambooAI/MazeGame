// E2-9 (K-251230-466) AC-E2-9-3/4/10: bước `together` — N bé KHÁC NHAU cùng giữ / gạt trong cửa sổ ≥ 1,5 s (world.time).
import { at, idle, mkCoop, press, quest } from './coopKit';

const TG = { templateId: 'st_together', target: 2 } as const;
const steps = (w: ReturnType<typeof mkCoop>, n: number, ms: number) => {
  for (let t = 0; t < Math.round(ms / 16.6667); t++) w.step(idle(n));
};

describe('E2-9 together', () => {
  it('hai bé khác nhau cùng gạt trong cửa sổ → bước hoàn thành', () => {
    const w = mkCoop(2, TG);
    at(w, 0, 1);
    at(w, 1, 2);
    w.step(press(2, 0));
    expect(quest(w).progress).toBe(1);
    steps(w, 2, 800);
    w.step(press(2, 1));
    expect(quest(w).progress).toBe(2);
    expect(w.drainEvents().some((e) => e.type === 'questComplete')).toBe(true);
  });

  it('quá cửa sổ 1,5 s: bé kia gạt muộn → KHÔNG hoàn thành', () => {
    const w = mkCoop(2, TG);
    at(w, 0, 1);
    at(w, 1, 2);
    w.step(press(2, 0));
    steps(w, 2, 1700);
    w.step(press(2, 1));
    expect(quest(w).progress).toBe(1);
    expect(w.drainEvents().some((e) => e.type === 'questComplete')).toBe(false);
  });

  it('một bé gạt hai lần không tính là hai bé', () => {
    const w = mkCoop(2, TG);
    at(w, 0, 1);
    w.step(press(2, 0));
    steps(w, 2, 300);
    at(w, 0, 2);
    w.step(press(2, 0));
    expect(quest(w).progress).toBe(1);
    expect(w.drainEvents().some((e) => e.type === 'questComplete')).toBe(false);
  });

  it('cửa sổ dữ liệu < 1500 ms bị nâng lên 1500 (AC-E2-9-4)', () => {
    const w = mkCoop(2, { ...TG, windowMs: 200 });
    at(w, 0, 1);
    at(w, 1, 2);
    w.step(press(2, 0));
    steps(w, 2, 1000);
    w.step(press(2, 1));
    expect(quest(w).progress).toBe(2);
  });

  it('bước chờ theo world.time, không dùng đồng hồ thật (AC-E2-9-4)', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(new URL('../quests.ts', import.meta.url), 'utf8');
    expect(src).not.toMatch(/Date\.now|Math\.random/);
  });

  it('bé ngã giữa bước: bước không thất bại, bé dậy làm tiếp (AC-E2-9-10)', () => {
    const w = mkCoop(2, TG);
    at(w, 0, 1);
    at(w, 1, 2);
    w.heroes[1]!.hp = 0;
    w.heroes[1]!.setState('down', w.time);
    w.step(press(2, 0));
    expect(quest(w).done).toBe(false);
    expect(quest(w).progress).toBe(1);
  });
});
