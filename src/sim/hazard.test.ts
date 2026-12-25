// Bẫy chu kỳ theo vùng: có trong mê cung vùng 2–5, luôn báo trước ≥ 1 s rồi mới đánh, đứng trong vùng thì mất máu.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { resolveLevel } from './resolveLevel';
import { validateLevel } from './validate';
import { World } from './world';

const content = getContent();
const REGIONS = { crystal_mine: 'rockfall', mist_swamp: 'geyser', gear_citadel: 'piston', sun_moon_castle: 'sunbeam' } as const;

describe.each(Object.entries(REGIONS))('bẫy chu kỳ %s', (region, variant) => {
  it(`mê cung có bẫy ${variant}; báo trước ≥ 1 s rồi đánh; đứng trong vùng bị mất máu`, () => {
    const lvl = content.regionById.get(region)!.levelRange![0];
    // Hạt giống đầu tiên có bẫy loại này (trang trí vùng khác có thể chiếm ô lớn của bẫy).
    const seeds = ['hz', 'hz1', 'hz2', 'hz3', 'hz4', 'hz5'];
    const seed = seeds.find((sd) => resolveLevel(content, `gen:${region}:${sd}`, lvl).level.spawns.some((s) => s.kind === 'hazard' && s.data?.variant === variant)) ?? 'hz';
    const r = resolveLevel(content, `gen:${region}:${seed}`, lvl);
    const hz = r.level.spawns.filter((s) => s.kind === 'hazard');
    expect(hz.length).toBeGreaterThan(0);
    expect(hz.every((s) => s.data?.variant === variant || (region === 'crystal_mine' && s.data?.variant === 'minecart'))).toBe(true);
    expect(hz.some((s) => s.data?.variant === variant)).toBe(true);
    const w = new World(r.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, lvl) });
    const target = hz.find((s) => s.data?.variant === variant)!;
    w.hero.pos = { x: (target.tx + 0.5) * 64, y: (target.ty + 0.5) * 64 };
    w.enemies.length = 0;
    let warnAt = -1;
    let strikeAt = -1;
    let hurt = false;
    for (let i = 0; i < 60 * 6; i++) {
      w.hero.pos = { x: (target.tx + 0.5) * 64, y: (target.ty + 0.5) * 64 };
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      for (const e of w.drainEvents()) {
        if (e.type === 'telegraph' && warnAt < 0) warnAt = w.time;
        if (e.type === 'strike' && warnAt >= 0 && strikeAt < 0) strikeAt = w.time;
        if (e.type === 'heroHurt') hurt = true;
      }
    }
    expect(warnAt).toBeGreaterThanOrEqual(0);
    expect(strikeAt - warnAt).toBeGreaterThanOrEqual(950);
    expect(hurt).toBe(true);
  });
});

describe('băng chuyền Thành Cổ', () => {
  it('đẩy người chơi theo mũi tên khi đứng yên', () => {
    let lv = null as ReturnType<typeof resolveLevel> | null;
    for (let i = 0; i < 20 && !lv; i++) {
      const r = resolveLevel(content, `gen:gear_citadel:cv${i}`, 31);
      if (r.level.spawns.some((s) => s.kind === 'conveyor')) lv = r;
    }
    expect(lv).not.toBeNull();
    const w = new World(lv!.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 31) });
    w.enemies.length = 0;
    const belt = lv!.level.spawns.find((s) => s.kind === 'conveyor')!;
    w.hero.pos = { x: (belt.tx + 0.5) * 64, y: (belt.ty + 0.5) * 64 };
    const start = { ...w.hero.pos };
    for (let i = 0; i < 20; i++) w.step({ mx: 0, my: 0, attack: false, interact: false });
    const moved = (w.hero.pos.x - start.x) * Number(belt.data?.dx) + (w.hero.pos.y - start.y) * Number(belt.data?.dy);
    expect(moved).toBeGreaterThan(10);
  });
});

describe('cần gạt búa piston', () => {
  it('gạt cần (E) → búa đó thôi báo và thôi đập', () => {
    let lv = null as ReturnType<typeof resolveLevel> | null;
    for (let i = 0; i < 20 && !lv; i++) {
      const r = resolveLevel(content, `gen:gear_citadel:pl${i}`, 31);
      if (r.level.spawns.some((s) => s.kind === 'hlever')) lv = r;
    }
    expect(lv).not.toBeNull();
    const w = new World(lv!.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 31) });
    w.enemies.length = 0;
    const lever = lv!.level.spawns.find((s) => s.kind === 'hlever')!;
    const target = lv!.level.spawns.find((s) => s.id === lever.data?.target)!;
    w.hero.pos = { x: (lever.tx + 0.5) * 64, y: (lever.ty + 0.5) * 64 };
    w.step({ mx: 0, my: 0, attack: false, interact: true });
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    let strikes = 0;
    for (let i = 0; i < 60 * 8; i++) {
      w.hero.pos = { x: (target.tx + 0.5) * 64, y: (target.ty + 0.5) * 64 };
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      for (const e of w.drainEvents()) if (e.type === 'strike' && Math.hypot(e.x - (target.tx + 0.5) * 64, e.y - (target.ty + 0.5) * 64) < 10) strikes++;
    }
    expect(strikes).toBe(0);
  });
});

// ---------------------------------------------------------------- Lô 2 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven
describe('bẫy đá rơi Mỏ Pha Lê · Lô 2', () => {
  it('TC-M4MINE-05-3 chu kỳ cố định 4,0 s (3 lần liên tiếp); bé ngoài vòng không mất máu; validator đạt (luôn có đường vòng)', () => {
    const seeds = ['hz', 'hz1', 'hz2', 'hz3', 'hz4', 'hz5'];
    const seed = seeds.find((sd) => resolveLevel(content, `gen:crystal_mine:${sd}`, 11).level.spawns.some((s) => s.kind === 'hazard' && s.data?.variant === 'rockfall'))!;
    const r = resolveLevel(content, `gen:crystal_mine:${seed}`, 11);
    expect(validateLevel(r.level).errors).toEqual([]);
    const target = r.level.spawns.find((s) => s.kind === 'hazard' && s.data?.variant === 'rockfall')!;
    // Bẫy không đặt lên ô đặc (không chặn lối) — đường vòng/đi qua luôn còn.
    expect(r.level.grid.isSolid(target.tx, target.ty)).toBe(false);
    const w = new World(r.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 11) });
    w.enemies.length = 0;
    const tx = (target.tx + 0.5) * 64;
    const ty = (target.ty + 0.5) * 64;
    // Bé đứng ngoài vòng (2 ô) nhưng trong tầm kích hoạt bẫy.
    const spot = ([[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2]] as const).find(([dx, dy]) => !w.grid.isSolid(target.tx + dx, target.ty + dy))!;
    const strikes: number[] = [];
    let hurt = false;
    for (let i = 0; i < 60 * 17 && strikes.length < 4; i++) {
      w.hero.pos = { x: tx + spot[0] * 64, y: ty + spot[1] * 64 };
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      for (const e of w.drainEvents()) {
        if (e.type === 'strike' && e.fx === 'rockfall' && Math.hypot(e.x - tx, e.y - ty) < 1) strikes.push(w.time);
        if (e.type === 'heroHurt') hurt = true;
      }
    }
    expect(strikes.length).toBe(4);
    const gaps = strikes.slice(1).map((t, i) => t - strikes[i]!);
    for (const g of gaps) expect(Math.abs(g - 4000)).toBeLessThanOrEqual(17); // lệch ≤ 1 khung hình
    expect(hurt).toBe(false);
  });
});
