// E2-10 Q6 (Ben REVIEW-E2-9, PD-611): vai theo danh sách vai CỦA QUEST; k = min(số vai, số bé); ghế g làm vai r khi r mod k == g mod k.
import { parseAsciiLevel } from '../level';
import type { QuestPlan } from '../quests';
import { World } from '../world';
import { content, idle, press, seats } from './coopKit';

const ROWS = ['###############', '#.............#', '#.P...........#', '#.............#', '#.............#', '#.............#', '###############'];

/** Quest nhiều bước `role` song song (cùng storyId), mỗi bước một vật `b<i>` ở ô riêng. */
function mkRoles(n: number, roles: string[]) {
  const lv = parseAsciiLevel('t', 'forest', 1, ROWS);
  lv.quests = roles.map((r, i): QuestPlan => ({ id: `q${i + 1}`, templateId: 'st_role', difficulty: 'medium', name: 'Đội', goal: r, hint: '', target: 1, mark: r, storyId: 'cf' }));
  roles.forEach((r, i) => lv.spawns.push({ id: `b${i + 1}`, kind: 'beacon', tx: 3 + i * 2, ty: 4, questId: `q${i + 1}`, data: { label: r, mark: 'role', role: r } }));
  const w = new World(lv, content, { seed: 'roles', party: seats(n), coopQuests: true });
  return w;
}
const onto = (w: World, seat: number, k: number) => {
  const s = w.level.spawns.find((x) => x.id === `b${k}`)!;
  const p = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 };
  w.heroes[seat]!.pos = { ...p };
  w.heroes[seat]!.prev = { ...p };
};
/** Ghế `seat` bấm E ở vật `k`: có tiến bước không? */
function can(roles: string[], n: number, seat: number, k: number): boolean {
  const w = mkRoles(n, roles);
  onto(w, seat, k);
  w.step(press(n, seat));
  return w.quests[k - 1]!.progress === 1;
}

describe('E2-10 Q6 giao vai theo danh sách vai của quest', () => {
  it('3 bé / 2 vai: ghế 0 và 2 Giữ Cửa, ghế 1 Thắp Đèn', () => {
    const R = ['hold_door', 'light'];
    expect([0, 1, 2].map((g) => can(R, 3, g, 1))).toEqual([true, false, true]);
    expect([0, 1, 2].map((g) => can(R, 3, g, 2))).toEqual([false, true, false]);
  });

  it('2 bé / 4 vai: ghế 0 vai 0 + 2, ghế 1 vai 1 + 3 (giữ như cũ)', () => {
    const R = ['hold_door', 'light', 'guide', 'guard'];
    for (const [k, seat] of [[1, 0], [2, 1], [3, 0], [4, 1]] as const) {
      expect(can(R, 2, seat, k)).toBe(true);
      expect(can(R, 2, 1 - seat, k)).toBe(false);
    }
  });

  it('3 bé / 4 vai: ghế 0 vai 0 + 3, ghế 1 vai 1, ghế 2 vai 2', () => {
    const R = ['hold_door', 'light', 'guide', 'guard'];
    for (const [k, seat] of [[1, 0], [2, 1], [3, 2], [4, 0]] as const) {
      expect(can(R, 3, seat, k)).toBe(true);
      expect(can(R, 3, (seat + 1) % 3, k)).toBe(false);
    }
  });

  it('3 bé / 2 vai: ghế 0 rớt 5 s → ghế 2 vẫn giữ vai Giữ Cửa, KHÔNG hạ dạng một người nhầm', () => {
    const w = mkRoles(3, ['hold_door', 'light']);
    w.removeSeat(0);
    for (let t = 0; t < 400; t++) w.step(idle(3)); // ~6,6 s
    expect(w.quests[0]!.vals?.['solo']).toBeUndefined();
    expect(w.quests[1]!.vals?.['solo']).toBeUndefined();
    onto(w, 1, 1); // ghế 1 không làm được Giữ Cửa
    w.step(press(3, 1));
    expect(w.quests[0]!.progress).toBe(0);
    onto(w, 2, 1);
    w.step(press(3, 2));
    expect(w.quests[0]!.progress).toBe(1);
  });

  it('2 bé / 2 vai: ghế 1 rớt 5 s → vai Thắp Đèn hạ dạng một người (không còn ghế làm được)', () => {
    const w = mkRoles(2, ['hold_door', 'light']);
    w.removeSeat(1);
    for (let t = 0; t < 400; t++) w.step(idle(2));
    expect(w.quests[1]!.vals?.['solo']).toBe(1);
  });
});
