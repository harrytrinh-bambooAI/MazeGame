// E2-10: coop_forest chạy qua đường thật (resolveLevel → World). R1 (Ben REVIEW-E2-9): bé chơi MỘT MÌNH không được kẹt; PD-613: bạn về >150 s.
import { readFileSync } from 'node:fs';
import { resolveLevel } from '../resolveLevel';
import { World } from '../world';
import { content, idle, press, seats } from './coopKit';

const level = () => resolveLevel(content, 'gen:forest:abc12345|s=coop_forest', 5).level;
const onto = (w: World, seat: number, id: string) => {
  const s = w.level.spawns.find((x) => x.id === id)!;
  const p = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 };
  w.heroes[seat]!.pos = { ...p };
  w.heroes[seat]!.prev = { ...p };
};
const beacons = (w: World) => w.level.spawns.filter((s) => s.kind === 'beacon').sort((a, b) => a.questId!.localeCompare(b.questId!));

describe('R1: ván một mình (đường MazeScene) hoàn thành coop_forest', () => {
  it('MazeScene ván một mình bật coopQuests (cùng nhánh với World dưới)', () => {
    const src = readFileSync('src/game/scenes/MazeScene.ts', 'utf8');
    const solo = src.slice(src.indexOf('if (!party) {'), src.indexOf('const start = party.info.start'));
    expect(solo).toMatch(/coopQuests:\s*true/);
  });

  it('1 bé, cờ bật: gạt công tắc rồi 3 đèn lần lượt → xong, không kẹt', () => {
    const w = new World(level(), content, { seed: 's', coopQuests: true, party: seats(1) });
    const b = beacons(w);
    expect(b).toHaveLength(4); // 1 công tắc + 3 đèn
    for (const s of b) {
      onto(w, 0, s.id);
      w.step(press(1, 0));
    }
    expect(w.quests.every((q) => q.progress >= q.target)).toBe(true);
    expect(w.drainEvents().some((e) => e.type === 'storyComplete')).toBe(true);
  });
});

describe('E2-10 2 bé: mỗi bé một việc (AC-E2-10-2)', () => {
  it('ghế 0 giữ công tắc, ghế 1 thắp đủ 3 đèn → hoàn thành; ghế sai không gạt được', () => {
    const w = new World(level(), content, { seed: 's', coopQuests: true, party: seats(2) });
    const [door, ...lamps] = beacons(w).sort((a, b) => (a.data!['role'] === 'hold_door' ? -1 : b.data!['role'] === 'hold_door' ? 1 : 0));
    onto(w, 1, door!.id);
    w.step(press(2, 1));
    expect(w.quests[0]!.progress).toBe(0); // ghế 1 không giữ được công tắc
    onto(w, 0, door!.id);
    w.step(press(2, 0));
    expect(w.quests[0]!.progress).toBe(1);
    for (const l of lamps) {
      onto(w, 0, l.id);
      w.step(press(2, 0));
    }
    expect(w.quests[1]!.progress).toBe(0); // ghế 0 không thắp đèn được
    for (const l of lamps) {
      onto(w, 1, l.id);
      w.step(press(2, 1));
    }
    expect(w.quests.every((q) => q.progress >= q.target)).toBe(true);
  });
});

describe('PD-613: bạn rớt rồi về', () => {
  const away = (w: World, ms: number) => {
    for (let t = 0; t < Math.round(ms / 16.6667); t++) w.step(idle(2));
  };
  it('rớt 6 s → dạng một người; về ≤ 150 s KHÔNG quay lại dạng đôi, bé còn lại làm tiếp', () => {
    const w = new World(level(), content, { seed: 's', coopQuests: true, party: seats(2) });
    w.removeSeat(1);
    away(w, 6000);
    expect(w.quests.every((q) => q.vals?.['solo'] === 1)).toBe(true);
    away(w, 100_000); // bạn về lúc ~106 s: ghế còn giữ
    expect(w.quests.every((q) => q.vals?.['solo'] === 1)).toBe(true);
    for (const s of beacons(w)) {
      onto(w, 0, s.id);
      w.step(press(2, 0));
    }
    expect(w.quests.every((q) => q.progress >= q.target)).toBe(true);
  });

  it('về sau > 150 s: vẫn dạng một người (không khôi phục vai cũ), không kẹt', () => {
    const w = new World(level(), content, { seed: 's', coopQuests: true, party: seats(2) });
    w.removeSeat(1);
    away(w, 160_000);
    expect(w.quests.every((q) => q.vals?.['solo'] === 1)).toBe(true);
    for (const s of beacons(w)) {
      onto(w, 0, s.id);
      w.step(press(2, 0));
    }
    expect(w.quests.every((q) => q.progress >= q.target)).toBe(true);
  });
});
