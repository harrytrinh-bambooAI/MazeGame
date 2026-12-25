import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { Bot } from './bot';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { gearPhase } from './mechanisms/gear';
import { Tile } from './grid';
import { World } from './world';

const content = getContent();
const gen = (seed: string) => generateMaze({ id: seed, regionId: 'gear_citadel', seed, level: 35, params: REGION_MAZE_PARAMS.gear_citadel! });

describe('Thành Cổ · tường đổi chỗ', () => {
  it('nhịp: mở → báo trước (≥ 1 s) → đóng → mở lại', () => {
    expect([0, 3999, 4000, 4999, 5000, 7999, 8000].map((t) => gearPhase(t, 0))).toEqual(['open', 'open', 'warn', 'warn', 'closed', 'closed', 'open']);
  });

  it('200 mê cung hợp lệ, có tường đổi chỗ', () => {
    let n = 0;
    for (let i = 0; i < 200; i++) {
      const g = gen(`gw-${i}`);
      expect(g.report.errors, `seed ${i}`).toEqual([]);
      n += g.level.spawns.filter((s) => s.kind === 'gwall').length;
    }
    expect(n).toBeGreaterThan(100);
  });

  it('tường đóng đúng pha, không đóng đè lên người chơi, mở lại sau đó', () => {
    const g = gen('gw-t');
    const sp = g.level.spawns.find((s) => s.kind === 'gwall')!;
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 35) });
    const ph = Number(sp.data?.phase ?? 0);
    const closed = () => w.grid.isSolid(sp.tx, sp.ty);
    // Người chơi đứng ngay trên ô: tới pha đóng vẫn không đóng.
    w.hero.pos = { x: sp.tx * 64 + 32, y: sp.ty * 64 + 32 };
    for (let i = 0; i < 60 * 8.2; i++) w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(w.time).toBeGreaterThan(8000 - ph);
    expect(closed()).toBe(false);
    // Dời đi → tường đóng ở pha đóng.
    w.hero.pos = { x: 2 * 64 + 32, y: 2 * 64 + 32 };
    let sawClosed = false;
    for (let i = 0; i < 60 * 16; i++) {
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      if (closed()) sawClosed = true;
    }
    expect(sawClosed).toBe(true);
  });

  it('bot hết được mê cung Thành Cổ (đợi tường mở)', () => {
    for (const seed of ['gb-1', 'gb-2', 'gb-3']) {
      const g = gen(seed);
      const w = new World(g.level, content, { seed: 's', heroStats: { ...baseStats(content.classes.get('guardian')!, content.progression, 40), hp: 9999 } });
      w.hero.skills = skillsFor(content, 'guardian', 40);
      const bot = new Bot(w);
      let done = false;
      for (let t = 0; t < 60 * 60 * 25 && !done; t++) {
        w.step(bot.input());
        for (const e of w.drainEvents()) if (e.type === 'exitReached') done = true;
      }
      expect(done, seed).toBe(true);
    }
  }, 300_000); // 3 mê cung lớn chơi bằng bot — chậm khi chạy song song
});

// ---------------------------------------------------------------- Lô 5 (Docs/qa/AUTOMATION-PLAN.md) · cơ chế Thành Cổ theo AC-M4GEAR (AC-M4.md v1.02)
// Lệch AC / thiếu tính năng → it.fails + "BUG?" (không sửa game).
const STILL5 = { mx: 0, my: 0, attack: false, interact: false };
const S5 = REGION_MAZE_PARAMS.gear_citadel!.cellSize;
/** Nhóm quái thường (không thuộc nhiệm vụ) theo ô lớn của mê cung. */
function groups(g: ReturnType<typeof gen>) {
  const m = new Map<string, string[]>();
  for (const s of g.level.spawns) {
    if (s.kind !== 'enemy' || s.questId) continue;
    const k = `${Math.floor((s.tx - 1) / S5)},${Math.floor((s.ty - 1) / S5)}`;
    m.set(k, [...(m.get(k) ?? []), s.enemyId!]);
  }
  return [...m.values()];
}

describe('Lô 5 · cơ chế Thành Cổ', () => {
  it('TC-M4GEAR-03-2 · mọi trạng thái tường đổi chỗ (pha 0–8 s, kể cả mọi tường cùng đóng): lối vào trạm sạc không bị chặn', () => {
    let safes = 0;
    for (let i = 0; i < 60; i++) {
      const g = gen(`gs-${i}`);
      const grid = g.level.grid;
      const walls = g.level.spawns.filter((s) => s.kind === 'gwall');
      const gw = new Set(walls.map((s) => `${s.tx},${s.ty}`));
      for (const sf of g.level.spawns.filter((s) => s.kind === 'safe')) {
        safes++;
        // Trạm sạc và 8 ô quanh nó không bao giờ là tường đổi chỗ.
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) expect(gw.has(`${sf.tx + dx},${sf.ty + dy}`), `seed ${i} trạm (${sf.tx},${sf.ty})`).toBe(false);
        // Mọi pha (và trường hợp xấu nhất: mọi tường cùng đóng): trạm vẫn có ô nền kề để bước vào.
        for (const t of [0, 2000, 4000, 4500, 5000, 6000, 7000, 'all'] as const) {
          const closed = (x: number, y: number) => gw.has(`${x},${y}`) && (t === 'all' || gearPhase(t, Number(walls.find((s) => s.tx === x && s.ty === y)!.data?.phase ?? 0)) === 'closed');
          const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => grid.tiles[(sf.ty + dy!) * grid.w + sf.tx + dx!] !== Tile.Wall && !closed(sf.tx + dx!, sf.ty + dy!));
          expect(open, `seed ${i} pha ${t}`).toBe(true);
        }
      }
    }
    expect(safes).toBeGreaterThan(60);
  });

  it('TC-M4GEAR-06-2 · đi ngược băng chuyền: vẫn tiến được nhưng chậm hơn tốc độ nền', () => {
    let seed = 0;
    let g = gen(`gc-${seed}`);
    const belt = () => g.level.spawns.find((s) => s.kind === 'conveyor' && Number(s.data?.dx ?? 0) !== 0);
    while (!belt() && seed < 40) g = gen(`gc-${++seed}`);
    const b = belt()!;
    expect(b).toBeDefined();
    const dx = Number(b.data!.dx);
    // Ô cuối băng (theo chiều đẩy) → đi ngược về đầu băng.
    const run = g.level.spawns.filter((s) => s.kind === 'conveyor' && s.ty === b.ty && Number(s.data?.dx) === dx).map((s) => s.tx);
    const endTx = dx > 0 ? Math.max(...run) : Math.min(...run);
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 35) });
    w.enemies.length = 0;
    w.hero.hp = w.hero.maxHp = 1e7;
    w.hero.pos = { x: endTx * 64 + 32, y: b.ty * 64 + 32 };
    const x0 = w.hero.pos.x;
    const frames = 15;
    for (let i = 0; i < frames; i++) w.step({ ...STILL5, mx: -dx });
    const moved = (w.hero.pos.x - x0) * -dx; // quãng tiến ngược chiều đẩy
    const base = (w.hero.speed * frames) / 60;
    expect(moved).toBeGreaterThan(0);
    expect(moved).toBeLessThan(base * 0.9);
  });

  // S4-c (BUG-L5-01 đã sửa): hộp cạnh đầu băng — E đẩy hộp lên băng, băng chở tới công tắc sàn, cửa ngõ cụt có rương mở.
  it('TC-M4GEAR-06-3 · hộp trên băng chuyền tới công tắc → công tắc bị đè, cửa liên kết mở', () => {
    let found = 0;
    let seed = '';
    for (let i = 0; i < 30; i++) {
      const g = gen(`gx-${i}`);
      expect(g.report.errors, `seed ${i}`).toEqual([]);
      if (g.level.spawns.some((s) => s.kind === 'crate')) {
        found++;
        seed ||= `gx-${i}`;
      }
    }
    expect(found).toBeGreaterThanOrEqual(10);
    const g = gen(seed);
    const crate = g.level.spawns.find((s) => s.kind === 'crate')!;
    const plate = g.level.spawns.find((s) => s.kind === 'bplate')!;
    const doors = g.level.spawns.filter((s) => s.kind === 'bdoor');
    expect(doors.length).toBeGreaterThan(0);
    // Hàng thẳng: hộp → 3 ô băng (đẩy về phía công tắc) → công tắc.
    const dx = Number(crate.data!.dx);
    const dy = Number(crate.data!.dy);
    expect([plate.tx, plate.ty]).toEqual([crate.tx + 4 * dx, crate.ty + 4 * dy]);
    for (let i = 1; i <= 3; i++) expect(g.level.spawns.find((s) => s.kind === 'conveyor' && s.tx === crate.tx + i * dx && s.ty === crate.ty + i * dy)?.data).toMatchObject({ dx, dy });
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 35) });
    w.enemies.length = 0;
    w.hero.hp = w.hero.maxHp = 1e7;
    for (const d of doors) expect(w.grid.get(d.tx, d.ty)).toBe(Tile.Wall);
    // Chưa đẩy hộp: cửa vẫn đóng.
    for (let i = 0; i < 60 * 3; i++) w.step(STILL5);
    for (const d of doors) expect(w.grid.get(d.tx, d.ty)).toBe(Tile.Wall);
    w.hero.pos = { x: crate.tx * 64 + 32, y: crate.ty * 64 + 32 };
    w.step({ ...STILL5, interact: true });
    const fx: string[] = [];
    for (let i = 0; i < 60 * 6; i++) {
      w.step(STILL5);
      fx.push(...w.drainEvents().flatMap((e) => (e.type === 'bossFx' ? [e.fx] : [])));
    }
    expect(fx).toContain('plate_open');
    for (const d of doors) expect(w.grid.get(d.tx, d.ty)).toBe(Tile.Floor);
    // Lưu giữa màn: cửa mở giữ nguyên khi khôi phục.
    const w2 = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 35) });
    w2.restore(w.snapshot());
    for (const d of doors) expect(w2.grid.get(d.tx, d.ty)).toBe(Tile.Floor);
  });

  /** Đọc mốc chớp vàng trên bản đồ nhỏ của tường đổi chỗ (đề xuất: `walls[i].flashUntil`, ms thời gian sim). */
  function flashAfterShift() {
    const g = gen('gw-t');
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 35) });
    w.enemies.length = 0;
    w.hero.pos = { x: 2 * 64 + 32, y: 2 * 64 + 32 };
    const gear = w.mechs.find((m) => m.id === 'gear')!.inst as unknown as { walls: { closed: boolean; flashUntil?: unknown }[] };
    // Lấy một lần ĐÓNG giữa chừng (mở → đóng), bỏ các đoạn đã đóng ngay bước đầu (pha ban đầu): đoạn vừa đóng giữ yên 3 s > 2 s chớp.
    w.step(STILL5);
    let prev = gear.walls.map((c) => c.closed);
    let shiftAt = -1;
    let wall: (typeof gear.walls)[number] | undefined;
    for (let i = 0; i < 60 * 9 && shiftAt < 0; i++) {
      w.step(STILL5);
      wall = gear.walls.find((c, k) => c.closed && !prev[k]);
      if (wall) shiftAt = w.time;
      prev = gear.walls.map((c) => c.closed);
    }
    expect(shiftAt).toBeGreaterThan(0);
    return { w, wall: wall!, shiftAt };
  }

  // AC-M4GEAR-08-1/08-2 (S4-d Will): sim đặt `flashUntil` + phát sự kiện `wallShift`; HUD chớp theo sự kiện
  // (logic hình ở src/game/view/gearLights.test.ts; e2e đọc `mapDump().gear.flashes`).
  it('TC-M4GEAR-08-1 · tường vừa đổi chỗ → đoạn đó chớp vàng 2,0 s trên bản đồ nhỏ', () => {
    const { wall, shiftAt } = flashAfterShift();
    expect(typeof wall.flashUntil).toBe('number');
    expect(Math.abs((wall.flashUntil as number) - shiftAt - 2000)).toBeLessThanOrEqual(20);
  });

  it('TC-M4GEAR-08-2 · hết 2,0 s → đoạn tường về màu thường', () => {
    const { w, wall, shiftAt } = flashAfterShift();
    expect(typeof wall.flashUntil).toBe('number');
    while (w.time < shiftAt + 2050) w.step(STILL5);
    expect(w.time).toBeGreaterThanOrEqual(wall.flashUntil as number);
  });

  // BUG-L5-07 đã sửa (S4-a): `difficulty.avoid` rroom 2 ô. Ô 5×5 = đĩa + hành lang vào + ngăn rương (regions.ts, phòng xoay).
  it('TC-M4GEAR-14-1 · quái không sinh trong phòng xoay (ô 5×5 quanh tâm đĩa)', () => {
    let rooms = 0;
    for (let i = 0; i < 60; i++) {
      const g = gen(`gq-${i}`);
      for (const r of g.level.spawns.filter((s) => s.kind === 'rroom')) {
        rooms++;
        const inside = g.level.spawns.filter((s) => s.kind === 'enemy' && Math.abs(s.tx - r.tx) <= 2 && Math.abs(s.ty - r.ty) <= 2);
        expect(inside, `seed ${i}`).toEqual([]);
      }
    }
    expect(rooms).toBeGreaterThan(0);
  });

  // BUG-L5-08 đã sửa (S4-a): groupSize [2, 3] + oneTypeGroups. "Không trùng nhịp" đo ở gearEnemies.test.ts (PD-422).
  it('TC-M4GEAR-14-1 · độ khó Trung bình: mỗi nhóm 2–3 quái, cùng 1 loại', () => {
    for (let i = 0; i < 30; i++)
      for (const grp of groups(gen(`gq-${i}`))) {
        expect(grp.length, `seed ${i}`).toBeLessThanOrEqual(3);
        expect(new Set(grp).size, `seed ${i} ${grp.join('+')}`).toBe(1);
      }
  });

  // BUG-L5-09 đã sửa (S4-a): MazeGenOptions.difficulty + bảng gear_citadel.difficulty (hard/very_hard).
  it('TC-M4GEAR-14-2 · Khó: Thợ luôn đi kèm Khiên; Rất khó: nhóm có Đội Trưởng (tinh anh) đi cùng Khiên', () => {
    const genD = (seed: string, difficulty: 'hard' | 'very_hard') =>
      generateMaze({ id: seed, regionId: 'gear_citadel', seed, level: 35, params: REGION_MAZE_PARAMS.gear_citadel!, difficulty });
    for (let i = 0; i < 30; i++) {
      for (const grp of groups(genD(`gd-${i}`, 'hard'))) if (grp.includes('tho_van_oc')) expect(grp, `hard seed ${i}`).toContain('linh_khien');
      const vh = genD(`gd-${i}`, 'very_hard');
      const cap = vh.level.spawns.find((s) => s.kind === 'enemy' && s.elite && s.enemyId === 'linh_cot' && !s.questId);
      expect(cap, `very_hard seed ${i}`).toBeDefined();
      // Khiên đi trước: cùng nhóm, đứng gần lối vào hơn Đội Trưởng.
      const hero = vh.level.spawns.find((s) => s.kind === 'hero')!;
      const cell = (s: { tx: number; ty: number }) => `${Math.floor((s.tx - 1) / S5)},${Math.floor((s.ty - 1) / S5)}`;
      const sh = vh.level.spawns.find((s) => s.kind === 'enemy' && s.enemyId === 'linh_khien' && cell(s) === cell(cap!));
      expect(sh, `very_hard seed ${i}`).toBeDefined();
      const d = (s: { tx: number; ty: number }) => Math.hypot(s.tx - hero.tx, s.ty - hero.ty);
      expect(d(sh!), `very_hard seed ${i}`).toBeLessThanOrEqual(d(cap!));
    }
  });

});
