import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { Bot } from './bot';
import { Tile } from './grid';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { buildQuestPlans } from './quests';
import { World } from './world';

const content = getContent();

describe('Mỏ Pha Lê · công tắc & cửa pha lê', () => {
  it('300 mê cung hợp lệ, có cửa pha lê và công tắc đi cặp', () => {
    let pairs = 0;
    for (let i = 0; i < 300; i++) {
      const g = generateMaze({ id: `c${i}`, regionId: 'crystal_mine', seed: `cr-${i}`, level: 15, params: REGION_MAZE_PARAMS.crystal_mine! });
      expect(g.report.errors, `seed ${i}`).toEqual([]);
      const d = g.level.spawns.filter((s) => s.kind === 'cdoor').length;
      expect(g.level.spawns.filter((s) => s.kind === 'cswitch').length).toBe(d);
      pairs += d;
    }
    expect(pairs).toBeGreaterThan(100);
  });

  it('bot giẫm công tắc → cửa mở → hết mê cung; lưu/khôi phục giữ trạng thái cửa', () => {
    const g = generateMaze({ id: 'b', regionId: 'crystal_mine', seed: 'bot-1', level: 15, params: REGION_MAZE_PARAMS.crystal_mine! });
    const make = () => {
      const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 40) });
      w.hero.skills = skillsFor(content, 'guardian', 40);
      return w;
    };
    const w = make();
    const bot = new Bot(w);
    let done = false;
    let snap = null as ReturnType<World['snapshot']> | null;
    for (let t = 0; t < 60 * 60 * 15 && !done; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'exitReached') done = true;
        if (e.type === 'hint' && e.text === 'crystal_door' && !snap) snap = w.snapshot();
      }
    }
    expect(done).toBe(true);
    expect(snap).not.toBeNull();
    const w2 = make();
    w2.restore(snap!);
    const open = (w2.mechs.find((m) => m.id === 'crystal')!.inst as unknown as { open: Set<string> }).open;
    expect(open.size).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------- Lô 2 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven
type Lvl = ReturnType<typeof generateMaze>['level'];
const S = REGION_MAZE_PARAMS.crystal_mine!.cellSize;
const cellOf = (tx: number, ty: number) => `${Math.floor((tx - 1) / S)},${Math.floor((ty - 1) / S)}`;
const mineMaze = (seed: string, quests?: Parameters<typeof generateMaze>[0]['quests']) =>
  generateMaze({ id: 'm', regionId: 'crystal_mine', seed, level: 15, params: REGION_MAZE_PARAMS.crystal_mine!, ...(quests ? { quests } : {}) });

/** Ô đi được từ xuất phát khi cửa pha lê các nhóm `closed` còn đóng (cửa thường/chìa coi như mở được). */
function reach(level: Lvl, closed: ReadonlySet<string>): Set<string> {
  const g = level.grid;
  const blocked = new Set(level.spawns.filter((s) => s.kind === 'cdoor' && closed.has(String(s.data?.blocks))).map((s) => `${s.tx},${s.ty}`));
  const hero = level.spawns.find((s) => s.kind === 'hero')!;
  const seen = new Set([`${hero.tx},${hero.ty}`]);
  const q: [number, number][] = [[hero.tx, hero.ty]];
  while (q.length) {
    const [x, y] = q.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      const k = `${nx},${ny}`;
      if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h || seen.has(k) || blocked.has(k)) continue;
      const t = g.get(nx, ny);
      if (t === Tile.Wall || t === Tile.Pit) {
        if (!level.spawns.some((s) => s.kind === 'cdoor' && s.tx === nx && s.ty === ny)) continue;
      }
      seen.add(k);
      q.push([nx, ny]);
    }
  }
  return seen;
}

function crystalWorld(level: Lvl) {
  const w = new World(level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 40) });
  w.enemies.length = 0;
  return w;
}
const stand = (w: World, s: { tx: number; ty: number }, frames = 3) => {
  w.hero.pos = { x: s.tx * 64 + 32, y: s.ty * 64 + 32 };
  for (let i = 0; i < frames; i++) w.step({ mx: 0, my: 0, attack: false, interact: false });
};
const away = (w: World) => {
  const h = w.level.spawns.find((s) => s.kind === 'hero')!;
  stand(w, h);
};

describe('Mỏ Pha Lê · Lô 2 · cửa pha lê', () => {
  /** Màn có cửa pha lê nhóm g, thêm công tắc thứ hai cùng nhóm ở ô sàn trống cạnh công tắc gốc (chuỗi N = 2). */
  function chainLevel() {
    const g = mineMaze('chain-1');
    const sw = g.level.spawns.find((s) => s.kind === 'cswitch')!;
    const used = new Set(g.level.spawns.map((s) => `${s.tx},${s.ty}`));
    const spot = ([[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1]] as const)
      .map(([dx, dy]) => ({ tx: sw.tx + dx, ty: sw.ty + dy }))
      .find((t) => g.level.grid.get(t.tx, t.ty) === Tile.Floor && !used.has(`${t.tx},${t.ty}`))!;
    const sw2 = { ...sw, id: `${sw.id}_b`, tx: spot.tx, ty: spot.ty };
    g.level.spawns.push(sw2);
    const door = g.level.spawns.find((s) => s.kind === 'cdoor' && String(s.data?.blocks) === String(sw.data?.opens))!;
    return { level: g.level, sw, sw2, door };
  }

  // BUG? AC-M4MINE-02-2: cửa nối chuỗi N công tắc phải chờ đủ N. Code (mechanisms/crystal.ts) mở nhóm ngay khi giẫm BẤT KỲ công tắc nào.
  it.fails('TC-M4MINE-02-2 chuỗi N=2 công tắc: giẫm 1 → cửa vẫn đóng; giẫm đủ 2 → cửa mở', () => {
    const { level, sw, sw2, door } = chainLevel();
    const w = crystalWorld(level);
    expect(w.grid.get(door.tx, door.ty)).toBe(Tile.Wall);
    stand(w, sw);
    away(w);
    expect(w.grid.get(door.tx, door.ty), 'sau N-1 công tắc cửa phải còn đóng').toBe(Tile.Wall);
    stand(w, sw2);
    expect(w.grid.get(door.tx, door.ty)).toBe(Tile.Floor);
  });

  // BUG? AC-M4MINE-02-3: gạt lại công tắc → cửa về đóng. Code: mở cửa pha lê là vĩnh viễn (không có thao tác gạt lại).
  it.fails('TC-M4MINE-02-3 gạt lại công tắc đã gạt → cửa về đóng', () => {
    const g = mineMaze('regate-1');
    const sw = g.level.spawns.find((s) => s.kind === 'cswitch')!;
    const door = g.level.spawns.find((s) => s.kind === 'cdoor' && String(s.data?.blocks) === String(sw.data?.opens))!;
    const w = crystalWorld(g.level);
    stand(w, sw);
    expect(w.grid.get(door.tx, door.ty)).toBe(Tile.Floor);
    away(w);
    stand(w, sw);
    expect(w.grid.get(door.tx, door.ty), 'gạt lại → cửa về đóng').toBe(Tile.Wall);
  });

  it('TC-M4MINE-02-3 gạt lại không khóa đường: 300 mê cung, công tắc luôn ở phía trước cửa nó mở, mở dần được tới lối thoát', () => {
    for (let i = 0; i < 300; i++) {
      const g = mineMaze(`cr-${i}`);
      expect(g.report.errors, `seed ${i}`).toEqual([]);
      const groups = new Set(g.level.spawns.filter((s) => s.kind === 'cdoor').map((s) => String(s.data?.blocks)));
      const closed = new Set(groups);
      for (let guard = 0; guard <= groups.size; guard++) {
        const r = reach(g.level, closed);
        const next = g.level.spawns.find((s) => s.kind === 'cswitch' && closed.has(String(s.data?.opens)) && r.has(`${s.tx},${s.ty}`));
        if (!next) break;
        closed.delete(String(next.data?.opens)); // công tắc tới được khi chính cửa của nó còn đóng
      }
      expect([...closed], `seed ${i}: công tắc nằm sau cửa nó mở`).toEqual([]);
      const exit = g.level.spawns.find((s) => s.kind === 'exit')!;
      expect(reach(g.level, closed).has(`${exit.tx},${exit.ty}`), `seed ${i}`).toBe(true);
    }
  });
});

describe('Mỏ Pha Lê · Lô 2 · máy khoan địa danh + quái theo độ khó', () => {
  // AC-M4MINE-07-1: máy khoan địa danh 3×2 = spawn `deco` data.landmark 'drill' (maze/regions.ts, S2-d).
  it('TC-M4MINE-07-1 mỗi nhánh lớn có đúng 1 máy khoan, đèn mắt mỗi nhánh khác màu', () => {
    for (let i = 0; i < 20; i++) {
      const g = mineMaze(`drill-${i}`);
      const drills = g.level.spawns.filter((s) => s.kind === ('drill' as never) || s.data?.landmark === 'drill');
      expect(drills.length, `seed ${i}`).toBeGreaterThan(0);
      const branches = new Set(drills.map((d) => String(d.data?.branch)));
      expect(branches.size, `seed ${i}: 1 máy / nhánh`).toBe(drills.length);
      expect(new Set(drills.map((d) => String(d.data?.eye))).size, `seed ${i}: đèn mắt khác màu`).toBe(drills.length);
    }
  });

  it('TC-M4MINE-07-1 máy khoan 3×2 nằm trọn trên nền, ≤ 4 máy, màu mắt + biểu tượng riêng (PD-420), không đổi chỗ quái (100 màn)', () => {
    for (let i = 0; i < 100; i++) {
      const g = mineMaze(`drill-${i}`);
      const drills = g.level.spawns.filter((s) => s.data?.landmark === 'drill');
      expect(drills.length, `seed ${i}`).toBeLessThanOrEqual(4);
      expect(new Set(drills.map((d) => String(d.data?.icon))).size, `seed ${i}`).toBe(drills.length);
      for (const d of drills) {
        expect(d.kind).toBe('deco');
        expect([d.data?.w, d.data?.h]).toEqual([3, 2]);
        for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 3; dx++) expect(g.level.grid.isSolid(d.tx + dx, d.ty + dy), `seed ${i}`).toBe(false);
      }
      expect(g.report.errors, `seed ${i}`).toEqual([]);
    }
  });

  const plain = (l: Lvl) => l.spawns.filter((s) => s.kind === 'enemy' && !s.questId);
  const tinhThe = (id?: string) => content.enemies.get(id ?? '')?.role === 'ranged';

  it('TC-M4MINE-13-1 độ khó Trung bình: quái thường đi nhóm 2–3 mỗi ô lớn (20 màn)', () => {
    for (let i = 0; i < 20; i++) {
      const g = mineMaze(`grp-${i}`);
      const groups = new Map<string, number>();
      for (const e of plain(g.level)) groups.set(cellOf(e.tx, e.ty), (groups.get(cellOf(e.tx, e.ty)) ?? 0) + 1);
      expect(groups.size, `seed ${i}`).toBeGreaterThan(0);
      for (const [c, n] of groups) {
        expect(n, `seed ${i} ô ${c}`).toBeGreaterThanOrEqual(2);
        expect(n, `seed ${i} ô ${c}`).toBeLessThanOrEqual(3);
      }
    }
  });

  // US-M4MINE-13: luật `gateShy` (maze/params.ts) đổi Tinh Thể canh cửa pha lê thành Golem Đấm Thạch.
  it('TC-M4MINE-13-1 độ khó Trung bình: không có quái đánh xa (Tinh Thể) canh cửa pha lê (≤ 3 ô) trong 20 màn', () => {
    for (let i = 0; i < 20; i++) {
      const g = mineMaze(`grp-${i}`);
      const doors = g.level.spawns.filter((s) => s.kind === 'cdoor');
      const near = plain(g.level).filter((e) => tinhThe(e.enemyId) && doors.some((d) => Math.max(Math.abs(d.tx - e.tx), Math.abs(d.ty - e.ty)) <= 3));
      expect(near, `seed ${i}`).toEqual([]);
    }
  });

  const withDiff = (seed: string, difficulty: 'medium' | 'hard' | 'very_hard') =>
    mineMaze(seed, buildQuestPlans(content, [{ templateId: 'supplies', difficulty }]));

  // US-M4MINE-13: bảng `difficulty` của crystal_mine (maze/params.ts) — Khó: Trụ sau cửa; Rất khó: + Thạch Anh Tím (tinh anh) + Tinh Thể.
  it('TC-M4MINE-13-2 Khó: Trụ đứng sau cửa pha lê; Rất khó: có Thạch Anh Tím + Tinh Thể', () => {
    for (let i = 0; i < 10; i++) {
      const hard = withDiff(`hd-${i}`, 'hard').level;
      const groups = new Set(hard.spawns.filter((s) => s.kind === 'cdoor').map((s) => String(s.data?.blocks)));
      const front = reach(hard, groups);
      const behind = hard.spawns.filter((s) => s.kind === 'enemy' && s.enemyId === 'tru_cong_huong' && !front.has(`${s.tx},${s.ty}`));
      expect(behind.length, `Khó seed ${i}: Trụ sau cửa pha lê`).toBeGreaterThan(0);
      const vh = withDiff(`vh-${i}`, 'very_hard').level.spawns.filter((s) => s.kind === 'enemy').map((s) => s.enemyId);
      expect(vh.some((id) => /thach_anh/.test(id ?? '')), `Rất khó seed ${i}: Thạch Anh Tím`).toBe(true);
      expect(vh).toContain('tinh_the');
    }
  });

  it('TC-M4MINE-13-2 Khó / Rất khó: báo trước đòn quái không ngắn hơn bản Trung bình', () => {
    const tele = (l: Lvl) => l.spawns.filter((s) => s.kind === 'enemy').map((s) => content.enemies.get(s.enemyId!)!.attack.telegraphMs);
    const minMed = Math.min(...Array.from({ length: 5 }, (_, i) => Math.min(...tele(withDiff(`t-${i}`, 'medium').level))));
    for (const d of ['hard', 'very_hard'] as const) {
      for (let i = 0; i < 5; i++) {
        const t = tele(withDiff(`t-${i}`, d).level);
        expect(t.length).toBeGreaterThan(0);
        expect(Math.min(...t), `${d} seed ${i}`).toBeGreaterThanOrEqual(minMed);
      }
    }
  });

  it('TC-M4MINE-13-2 Rất khó: Thạch Anh Tím là tinh anh, Golem Khiên chắn trước Trụ sau cửa; mê cung Khó/Rất khó vẫn hợp lệ', () => {
    for (let i = 0; i < 10; i++) {
      for (const d of ['hard', 'very_hard'] as const) {
        const g = withDiff(`vx-${i}`, d);
        expect(g.report.errors, `${d} seed ${i}`).toEqual([]);
      }
      const vh = withDiff(`vx-${i}`, 'very_hard').level;
      const quartz = vh.spawns.filter((s) => s.enemyId === 'golem_thach_anh');
      expect(quartz.length, `seed ${i}`).toBe(1);
      expect(quartz[0]!.elite).toBe(true);
      const tru = vh.spawns.filter((s) => s.kind === 'enemy' && s.enemyId === 'tru_cong_huong');
      const shield = vh.spawns.filter((s) => s.kind === 'enemy' && s.enemyId === 'golem_khien');
      expect(tru.some((t) => shield.some((k) => Math.abs(k.tx - t.tx) + Math.abs(k.ty - t.ty) === 1)), `seed ${i}: Golem Khiên cạnh Trụ`).toBe(true);
      // Trung bình không có tinh anh Thạch Anh Tím.
      expect(withDiff(`vx-${i}`, 'medium').level.spawns.some((s) => s.enemyId === 'golem_thach_anh')).toBe(false);
    }
  });
});
