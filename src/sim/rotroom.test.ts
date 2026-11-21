// Phòng xoay (Thành Cổ): đĩa 3 × 3 xoay 90°/lần gạt trong 1 s; người đứng trên xoay cùng, không kẹt tường;
// nút lime đặt lại; lưu/khôi phục; màn hợp lệ; bot gạt tới khi rương sau đĩa thông rồi mở rương.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { skillsFor } from '@/domain/character/skills';
import { Bot } from './bot';
import { Grid, TILE, type Vec } from './grid';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { ROTROOM_ID, rotCW, rotOpen, type RotRoom, type RotRoomInstance } from './mechanisms/rotroom';
import { center, World } from './world';

const content = getContent();
const gen = (seed: string) => generateMaze({ id: seed, regionId: 'gear_citadel', seed, level: 35, params: REGION_MAZE_PARAMS.gear_citadel! });
const idle = { mx: 0, my: 0, attack: false, interact: false };

function setup(seed = 'rr-0') {
  const g = gen(seed);
  const w = new World(g.level, content, { seed: 's', heroStats: { ...baseStats(content.classes.get('guardian')!, content.progression, 35), hp: 99999 } });
  // Quái không chen vào phép thử cơ chế.
  for (const e of w.enemies) e.setState('dead', 0);
  const inst = w.mechs.find((m) => m.id === ROTROOM_ID)!.inst as RotRoomInstance;
  return { g, w, inst, room: inst.rooms[0]! };
}
const put = (w: World, p: Vec) => {
  w.hero.pos = { ...p };
  w.hero.prev = { ...p };
};
const press = (w: World) => {
  w.step({ ...idle, interact: true });
  for (let i = 0; i < 70; i++) w.step(idle);
};
const discMatches = (w: World, r: RotRoom) => {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (w.grid.isSolid(r.cx + dx, r.cy + dy) === rotOpen(r.mask, r.rot, dx, dy)) return false;
  return true;
};
/** Hình tròn không chồng lên ô đặc nào (resolve không phải đẩy). */
const clear = (w: World, p: Vec, r: number) => {
  const q = { ...p };
  w.grid.resolve(q, r);
  return Math.hypot(q.x - p.x, q.y - p.y) < 0.01 && !w.grid.isSolid(Grid.tileOf(p.x), Grid.tileOf(p.y));
};

describe('Thành Cổ · phòng xoay', () => {
  it('rotOpen: xoay theo chiều kim đồng hồ, 4 nấc về như cũ', () => {
    const mask = 0b010_111_000; // T: Tây, tâm, Đông, Nam mở (bit (dy+1)*3+(dx+1))
    expect(rotOpen(mask, 0, -1, 0)).toBe(true);
    expect(rotOpen(mask, 0, 0, -1)).toBe(false);
    // Sau 1 nấc: cạnh Bắc đóng → cạnh Đông đóng.
    expect(rotOpen(mask, 1, 1, 0)).toBe(false);
    expect(rotOpen(mask, 1, 0, -1)).toBe(true);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) expect(rotOpen(mask, 4, dx, dy)).toBe(rotOpen(mask, 0, dx, dy));
    expect(rotCW(0, -1)).toEqual([1, 0]); // Bắc → Đông
  });

  it('nhiều mê cung Thành Cổ có phòng xoay; màn hợp lệ; rương sau đĩa chưa thông lúc đầu', () => {
    let n = 0;
    for (let i = 0; i < 80; i++) {
      const g = gen(`rr-${i}`);
      expect(g.report.errors, `seed ${i}`).toEqual([]);
      const rooms = g.level.spawns.filter((s) => s.kind === 'rroom');
      n += rooms.length;
      for (const rs of rooms) {
        // Đủ bộ: 2 cần (1 cần chính có opens), 1 nút đặt lại, rương tồn tại.
        const of = (k: string) => g.level.spawns.filter((s) => s.kind === k && s.data?.room === rs.data?.room);
        expect(of('rlever').length).toBe(2);
        expect(of('rlever').filter((s) => s.data?.opens !== undefined).length).toBe(1);
        expect(of('rreset').length).toBe(1);
        expect(g.level.spawns.some((s) => s.id === rs.data?.chest)).toBe(true);
      }
    }
    expect(n).toBeGreaterThan(20);
    const { inst } = setup();
    for (const r of inst.rooms) expect(r.open).toBe(false);
  });

  it('gạt cần: đĩa xoay 90° sau 1 s (lưới khớp mẫu), tối đa 3 lần là thông tới rương', () => {
    const { w, room } = setup();
    const lever = room.levers[0]!;
    put(w, center(lever));
    expect(w.nearbyInteractable()?.kind).toBe('rlever');
    w.step({ ...idle, interact: true });
    expect(room.turn).not.toBeNull();
    expect(room.rot).toBe(0);
    // Giữa lúc xoay bấm tiếp không cộng dồn.
    for (let i = 0; i < 30; i++) w.step({ ...idle, interact: i % 2 === 0 });
    expect(room.rot).toBe(0);
    for (let i = 0; i < 40; i++) w.step(idle);
    expect(room.turn).toBeNull();
    expect(room.rot).toBe(1);
    expect(discMatches(w, room)).toBe(true);
    let pulls = 1;
    while (!room.open && pulls < 4) {
      put(w, center(lever));
      press(w);
      pulls++;
      expect(discMatches(w, room)).toBe(true);
    }
    expect(room.open).toBe(true);
    expect(pulls).toBeLessThanOrEqual(3);
  });

  it('người đứng trên đĩa xoay cùng, không bao giờ nằm trong ô đặc', () => {
    const { w, room } = setup();
    const lever = room.levers[0]!;
    const C = center(room.spawn);
    // Thử 8 lần gạt (2 vòng), mỗi lần đứng ở một ô trống của đĩa còn với tới cần (nếu có), lệch khỏi tâm ô.
    let rides = 0;
    for (let k = 0; k < 8; k++) {
      const spots: Vec[] = [];
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (!rotOpen(room.mask, room.rot, dx, dy)) continue;
          const base = { x: C.x + dx * TILE, y: C.y + dy * TILE };
          for (const [ox, oy] of [[0, 0], [12, -10], [-14, 14]] as const) {
            const p = { x: base.x + ox, y: base.y + oy };
            if (clear(w, p, w.hero.radius) && Math.hypot(center(lever).x - p.x, center(lever).y - p.y) <= TILE * 0.95 + w.hero.radius) spots.push(p);
          }
        }
      const start = spots[k % Math.max(1, spots.length)] ?? center(lever);
      put(w, start);
      const onDisc = spots.length > 0;
      w.step({ ...idle, interact: true });
      expect(room.turn).not.toBeNull();
      for (let i = 0; i < 70; i++) {
        w.step(idle);
        if (onDisc && room.turn) {
          // Trong lúc xoay: luôn cách tâm đĩa đúng như lúc đầu (quay quanh tâm).
          expect(Math.hypot(w.hero.pos.x - C.x, w.hero.pos.y - C.y)).toBeCloseTo(Math.hypot(start.x - C.x, start.y - C.y), 3);
        }
      }
      expect(room.turn).toBeNull();
      expect(clear(w, w.hero.pos, w.hero.radius)).toBe(true);
      if (onDisc) {
        rides++;
        const [ex, ey] = rotCW(start.x - C.x, start.y - C.y);
        expect(w.hero.pos.x).toBeCloseTo(C.x + ex, 3);
        expect(w.hero.pos.y).toBeCloseTo(C.y + ey, 3);
      }
    }
    expect(rides).toBeGreaterThan(0);
  });

  it('ai bước lên đĩa giữa lúc xoay bị đẩy ra ô trống, không kẹt', () => {
    const { w, room } = setup();
    const C = center(room.spawn);
    put(w, center(room.levers[0]!));
    w.step({ ...idle, interact: true });
    // Dịch người chơi sang một ô góc của đĩa (luôn đóng) giữa lúc xoay — mô phỏng lọt vào ô sắp đóng.
    for (let i = 0; i < 10; i++) w.step(idle);
    put(w, { x: C.x - TILE, y: C.y - TILE });
    for (let i = 0; i < 70; i++) w.step(idle);
    expect(clear(w, w.hero.pos, w.hero.radius)).toBe(true);
  });

  it('nút lime đặt lại về trạng thái đầu', () => {
    const { w, room, g } = setup();
    const lever = room.levers[0]!;
    for (let i = 0; i < 3; i++) {
      put(w, center(lever));
      press(w);
    }
    expect(room.rot).toBe(3);
    put(w, center(room.resets[0]!));
    expect(w.nearbyInteractable()?.kind).toBe('rreset');
    press(w);
    expect(room.rot).toBe(0);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) expect(w.grid.isSolid(room.cx + dx, room.cy + dy), `${dx},${dy}`).toBe(g.level.grid.isSolid(room.cx + dx, room.cy + dy));
  });

  it('lưu → khôi phục giữ góc xoay và lưới', () => {
    const { w, room, g } = setup();
    put(w, center(room.levers[0]!));
    press(w);
    press(w);
    const snap = JSON.parse(JSON.stringify(w.snapshot()));
    const w2 = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 35) });
    w2.restore(snap);
    const r2 = (w2.mechs.find((m) => m.id === ROTROOM_ID)!.inst as RotRoomInstance).rooms[0]!;
    expect(r2.rot).toBe(2);
    expect(r2.open).toBe(room.open);
    expect(discMatches(w2, r2)).toBe(true);
  });

  it('bot gạt cần tới khi rương sau phòng xoay thông, rồi mở rương', () => {
    let seed = '';
    for (let i = 0; i < 40 && !seed; i++) if (gen(`rb-${i}`).level.spawns.some((s) => s.kind === 'rroom')) seed = `rb-${i}`;
    const g = gen(seed);
    const w = new World(g.level, content, { seed: 's', heroStats: { ...baseStats(content.classes.get('guardian')!, content.progression, 40), hp: 9999 } });
    w.hero.skills = skillsFor(content, 'guardian', 40);
    const inst = w.mechs.find((m) => m.id === ROTROOM_ID)!.inst as RotRoomInstance;
    const chestIds = inst.rooms.map((r) => r.chestId!);
    const bot = new Bot(w);
    let turns = 0;
    const opened = new Set<string>();
    for (let t = 0; t < 60 * 60 * 25 && opened.size < chestIds.length; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'bossFx' && e.fx === 'rot_turn') turns++;
        if (e.type === 'chestOpened' && chestIds.includes(e.spawnId)) opened.add(e.spawnId);
      }
      if (inst.rooms.every((r) => !r.turn)) expect(w.grid.isSolid(Grid.tileOf(w.hero.pos.x), Grid.tileOf(w.hero.pos.y))).toBe(false);
    }
    expect(turns).toBeGreaterThan(0);
    expect(opened.size).toBe(chestIds.length);
  }, 300_000);
});
