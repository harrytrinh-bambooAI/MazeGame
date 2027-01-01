// Đường nhiều lớp (Lâu Đài): cầu tầng trên + cầu thang; màn vẫn hợp lệ; đổi tầng qua cầu thang; không bước ra mép cầu;
// chui dưới cầu ở tầng 0; lưu/nạp; bot đi hết màn có cầu.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { Grid, TILE } from './grid';
import type { LevelDef } from './level';
import { LAYERS_ID, type LayersInstance } from './mechanisms/layers';
import { resolveLevel } from './resolveLevel';
import { validateLevel } from './validate';
import { World } from './world';

const content = getContent();
const stats = () => {
  const b = baseStats(content.classes.get('guardian')!, content.progression, 45);
  return { ...b, hp: b.hp * 3, atk: b.atk * 2, def: b.def * 2 };
};
const layersOf = (w: World) => w.mechs.find((m) => m.id === LAYERS_ID)?.inst as LayersInstance;

/** Màn tay: hai phòng cách nhau bởi cột tường x = 4; cầu ngang hàng y = 2 từ (2,2) tới (6,2); tầng dưới có lối dọc x = 3. */
function bridgeLevel(): LevelDef {
  const rows = [
    '#########', // 0
    '#...#...#', // 1
    '#...#...#', // 2  cầu: (2,2) thang · (3,2) (4,2) (5,2) mặt cầu · (6,2) thang
    '#...#...#', // 3
    '#########', // 4
  ];
  const w = rows[0]!.length;
  const h = rows.length;
  const tiles = rows.flatMap((r) => [...r].map((c) => (c === '#' ? 1 : 0)));
  const path = '2,2;3,2;4,2;5,2;6,2';
  return {
    id: 'test:layers',
    regionId: 'sun_moon_castle',
    level: 41,
    grid: new Grid(w, h, tiles),
    spawns: [
      { id: 'hero1', kind: 'hero', tx: 1, ty: 2 },
      { id: 'safe1', kind: 'safe', tx: 1, ty: 2 },
      { id: 'exit1', kind: 'exit', tx: 7, ty: 2, data: { decor: 1 } },
      { id: 'lstair1', kind: 'lstair', tx: 2, ty: 2, data: { bridge: 'lb0', path, decor: 1 } },
      { id: 'lstair2', kind: 'lstair', tx: 6, ty: 2, data: { bridge: 'lb0', path, decor: 1 } },
    ],
  };
}

/** Đi theo hướng (dx,dy) trong n bước mô phỏng. */
const walk = (w: World, dx: number, dy: number, n: number) => {
  for (let i = 0; i < n; i++) w.step({ mx: dx, my: dy, attack: false, interact: false });
};
const tileOf = (w: World) => [Grid.tileOf(w.hero.pos.x), Grid.tileOf(w.hero.pos.y)] as const;

describe('đường nhiều lớp Lâu Đài Nhật Nguyệt', () => {
  it('nhiều mê cung Lâu Đài có cầu tầng trên; màn hợp lệ; cầu vắt qua tường, hai đầu là cầu thang trên sàn', () => {
    let n = 0;
    for (let i = 0; i < 30; i++) {
      const r = resolveLevel(content, `gen:sun_moon_castle:l${i}`, 41);
      expect(validateLevel(r.level).errors, `seed l${i}`).toEqual([]);
      const stairs = r.level.spawns.filter((s) => s.kind === 'lstair');
      if (stairs.length) n++;
      const g = new Grid(r.level.grid.w, r.level.grid.h, r.level.grid.tiles);
      for (const s of stairs) {
        expect(g.isSolid(s.tx, s.ty)).toBe(false);
        const path = String(s.data!.path).split(';').map((p) => p.split(',').map(Number) as [number, number]);
        expect(path.length === 3 || path.length === 5).toBe(true);
        expect(path.some(([x, y]) => g.isWall(x, y))).toBe(true);
      }
    }
    expect(n).toBeGreaterThan(15);
  });

  it('lên cầu bằng cầu thang → tầng 1, đi qua tường, xuống ở cầu thang bên kia → tầng 0', () => {
    const w = new World(bridgeLevel(), content, { seed: 's', heroStats: stats() });
    const L = layersOf(w);
    expect(L.layer).toBe(0);
    walk(w, 1, 0, 400);
    expect(tileOf(w)[0]).toBe(7);
    expect(L.layer).toBe(0);
    // Quay lại: qua cầu thang (6,2) lên tầng 1, qua tường (4,2), xuống (2,2).
    walk(w, -1, 0, 60);
    let up = false;
    for (let i = 0; i < 400 && tileOf(w)[0] > 1; i++) {
      w.step({ mx: -1, my: 0, attack: false, interact: false });
      if (tileOf(w)[0] === 4) up ||= L.layer === 1 && w.heroSafeFromBelow();
    }
    expect(up).toBe(true);
    expect(tileOf(w)[0]).toBe(1);
    expect(L.layer).toBe(0);
  });

  it('tầng 1 không bước ra mép cầu; tầng 0 chui dưới cầu được', () => {
    const w = new World(bridgeLevel(), content, { seed: 's', heroStats: stats() });
    const L = layersOf(w);
    // Lên mặt cầu ô (3,2).
    for (let i = 0; i < 200 && !(tileOf(w)[0] === 3 && L.layer === 1); i++) walk(w, 1, 0, 1);
    expect(tileOf(w)).toEqual([3, 2]);
    expect(L.layer).toBe(1);
    walk(w, 0, 1, 120);
    expect(tileOf(w)).toEqual([3, 2]);
    walk(w, 0, -1, 120);
    expect(tileOf(w)).toEqual([3, 2]);
    // Xuống lại cầu thang (2,2), vòng xuống hàng 3 rồi chui dưới cầu theo cột x = 3 từ hàng 3 lên hàng 1.
    walk(w, -1, 0, 40);
    expect(L.layer).toBe(0);
    w.hero.pos = { x: 3 * TILE + TILE / 2, y: 3 * TILE + TILE / 2 };
    w.hero.prev = { ...w.hero.pos };
    walk(w, 0, 0, 2);
    walk(w, 0, -1, 200);
    expect(tileOf(w)).toEqual([3, 1]);
    expect(L.layer).toBe(0);
  });

  it('trên mặt cầu không bị đòn tầng dưới; lưu/nạp đặt lại tầng 0', () => {
    const w = new World(bridgeLevel(), content, { seed: 's', heroStats: stats() });
    const L = layersOf(w);
    for (let i = 0; i < 200 && !(tileOf(w)[0] === 4 && L.layer === 1); i++) walk(w, 1, 0, 1);
    expect(w.heroSafeFromBelow()).toBe(true);
    const hp = w.hero.hp;
    w.damageHero(50, { x: w.hero.pos.x, y: w.hero.pos.y + 40 }, 200);
    expect(w.hero.hp).toBe(hp);
    const snap = w.snapshot();
    const w2 = new World(bridgeLevel(), content, { seed: 's', heroStats: stats() });
    w2.restore(JSON.parse(JSON.stringify(snap)));
    const L2 = layersOf(w2);
    expect(L2.layer).toBe(0);
    walk(w2, 1, 0, 400);
    expect(tileOf(w2)[0]).toBe(7);
  });

  it(
    'bot đi hết mê cung Lâu Đài có cầu (mở rương, tới lối thoát)',
    () => {
      let done = 0;
      let used = 0;
      for (let i = 0, tried = 0; i < 40 && tried < 2; i++) {
        const r = resolveLevel(content, `gen:sun_moon_castle:l${i}`, 41);
        if (!r.level.spawns.some((s) => s.kind === 'lstair')) continue;
        tried++;
        const w = new World(r.level, content, { seed: 's', heroStats: stats() });
        const L = layersOf(w);
        const bot = new Bot(w);
        let wasUp = false;
        let exit = false;
        for (let t = 0; t < 60 * 60 * 30 && !exit; t++) {
          w.step(bot.input());
          wasUp ||= L.layer === 1;
          for (const e of w.drainEvents()) if (e.type === 'exitReached') exit = true;
        }
        if (exit) done++;
        if (wasUp) used++;
      }
      expect(done).toBe(2);
      // Bot tìm đường theo (ô, tầng) → có lúc đi tắt qua cầu.
      expect(used).toBeGreaterThan(0);
    },
    1_200_000,
  );
});
