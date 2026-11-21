import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Grid, Tile, TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type HeroInput, type SimEvent } from './types';
import { validateLevel } from './validate';
import { World } from './world';

const content = getContent();
const heroStats = baseStats(content.classes.get('guardian')!, content.progression, 5);

function world(rows: string[], seed = 's', level = 1) {
  return new World(parseAsciiLevel('t', 'forest', level, rows), content, { seed, heroStats });
}

function run(w: World, steps: number, input: HeroInput | ((i: number) => HeroInput) = NO_INPUT): SimEvent[] {
  const events: SimEvent[] = [];
  for (let i = 0; i < steps; i++) {
    w.step(typeof input === 'function' ? input(i) : input);
    events.push(...w.drainEvents());
  }
  return events;
}

describe('Grid', () => {
  it('trượt dọc tường, không xuyên tường khi đi nhanh', () => {
    const g = new Grid(5, 3, [1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1]);
    const p = { x: 96, y: 96 };
    g.moveCircle(p, 14, 500, 30);
    expect(p.x).toBeLessThanOrEqual(4 * TILE - 14 + 0.01);
    expect(p.y).toBeLessThanOrEqual(2 * TILE - 14 + 0.01);
  });
  it('tầm nhìn bị tường chặn', () => {
    const g = new Grid(5, 1, [0, 0, 1, 0, 0]);
    expect(g.lineOfSight(32, 32, 96, 32)).toBe(true);
    expect(g.lineOfSight(32, 32, 288, 32)).toBe(false);
  });
});

describe('màn forest_01', () => {
  it('MAZE-01 · hoàn thành được: mọi chìa, cửa, rương, lối thoát tới được', () => {
    const l = content.levels.get('forest_01')!;
    const report = validateLevel(parseAsciiLevel(l.id, l.regionId, l.level, l.rows));
    expect(report.errors).toEqual([]);
    expect(report.pathToExit).toBeGreaterThan(20);
  });
  it('phát hiện màn không giải được (chìa nằm sau cửa của nó)', () => {
    const r = validateLevel(parseAsciiLevel('bad', 'forest', 1, ['######', '#P.DK#', '#..#X#', '######']));
    expect(r.ok).toBe(false);
  });
});

describe('chiến đấu', () => {
  const arena = ['#########', '#.......#', '#.P..W..#', '#.......#', '#########'];

  it('sói báo trước ≥ 600 ms rồi mới gây sát thương', () => {
    const w = world(arena);
    const events = run(w, 600);
    const tele = events.findIndex((e) => e.type === 'telegraph');
    const hurt = events.findIndex((e) => e.type === 'heroHurt');
    expect(tele).toBeGreaterThanOrEqual(0);
    expect(hurt).toBeGreaterThan(tele);
    // tính lại thời điểm bằng cách chạy lại (xác định)
    const w2 = world(arena);
    let tTele = -1;
    let tHurt = -1;
    for (let i = 0; i < 600 && tHurt < 0; i++) {
      w2.step(NO_INPUT);
      for (const e of w2.drainEvents()) {
        if (e.type === 'telegraph' && tTele < 0) tTele = w2.time;
        if (e.type === 'heroHurt') tHurt = w2.time;
      }
    }
    expect(tHurt - tTele).toBeGreaterThanOrEqual(content.combat.minTelegraphMs - 1);
  });

  it('bước ngang khỏi làn lao thì không bị trúng', () => {
    const w = world(['#########', '#.......#', '#.......#', '#.P..W..#', '#.......#', '#.......#', '#########']);
    let dodged = false;
    const events: SimEvent[] = [];
    // Chạy tới khi sói lao xong lần đầu (vào trạng thái hồi).
    for (let i = 0; i < 300 && w.enemies[0]!.state !== 'recover'; i++) {
      if (w.enemies[0]!.state === 'telegraph') dodged = true;
      w.step(dodged && w.hero.pos.y > 1.6 * TILE ? { mx: 0, my: -1, attack: false, interact: false } : NO_INPUT);
      events.push(...w.drainEvents());
    }
    expect(events.some((e) => e.type === 'telegraph')).toBe(true);
    expect(events.filter((e) => e.type === 'heroHurt')).toHaveLength(0);
  });

  it('đánh thường hạ được sói và phát sự kiện thưởng đúng một lần', () => {
    const w = world(arena);
    // Bot đơn giản: tiến về phía sói, chém khi đủ gần.
    const events = run(w, 1800, () => {
      const e = w.enemies[0]!;
      const dx = e.pos.x - w.hero.pos.x;
      const dy = e.pos.y - w.hero.pos.y;
      const d = Math.hypot(dx, dy) || 1;
      return { mx: d > 60 ? dx / d : 0, my: d > 60 ? dy / d : 0, attack: d < 85, interact: false };
    });
    const defeated = events.filter((e) => e.type === 'enemyDefeated');
    expect(defeated).toHaveLength(1);
    expect(defeated[0]).toMatchObject({ enemyId: 'moss_wolf', spawnId: 'enemy1' });
  });

  it('khiên Tê Tê chặn đòn phía trước', () => {
    const w = world(['#########', '#.......#', '#.PT....#', '#.......#', '#########']);
    w.enemies[0]!.face(-1, 0);
    w.enemies[0]!.cooldownUntil = 1e9; // đứng thủ, không húc
    const events = run(w, 30, (i) => ({ mx: i === 0 ? 1 : 0, my: 0, attack: i === 0, interact: false }));
    expect(events.some((e) => e.type === 'blocked')).toBe(true);
    expect(events.some((e) => e.type === 'enemyHit')).toBe(false);
  });

  it('đạn không xuyên tường', () => {
    const w = world(['###########', '#.........#', '#.P.#..B..#', '#.........#', '###########']);
    w.grid.set(4, 1, Tile.Wall);
    w.grid.set(4, 3, Tile.Wall);
    const events = run(w, 600);
    expect(events.filter((e) => e.type === 'heroHurt')).toHaveLength(0);
  });

  it('hết máu → được giải cứu về điểm an toàn, đầy máu, giữ chìa', () => {
    const w = world(arena);
    run(w, 1); // bước đầu đứng trên điểm an toàn (hồi máu)
    w.hero.keys = 2;
    w.hero.hp = 1;
    const events: SimEvent[] = [];
    for (let i = 0; i < 600 && !events.some((e) => e.type === 'heroRespawn'); i++) {
      w.step(NO_INPUT);
      events.push(...w.drainEvents());
    }
    expect(events.map((e) => e.type)).toContain('heroDown');
    expect(events.map((e) => e.type)).toContain('heroRespawn');
    expect(w.hero.hp).toBe(w.hero.maxHp);
    expect(w.hero.keys).toBe(2);
    expect(Grid.tileOf(w.hero.pos.x)).toBe(2);
  });

  it('xác định: cùng seed + cùng input → cùng trạng thái', () => {
    const input = (i: number) => ({ mx: Math.sin(i / 30), my: Math.cos(i / 50), attack: i % 25 === 0, interact: false });
    const a = world(arena, 'x');
    const b = world(arena, 'x');
    run(a, 1200, input);
    run(b, 1200, input);
    expect(a.hero.pos).toEqual(b.hero.pos);
    expect(a.enemies.map((e) => [e.pos, e.hp])).toEqual(b.enemies.map((e) => [e.pos, e.hp]));
  });
});

describe('tương tác', () => {
  it('cửa cần chìa; nhặt chìa tự động; rương mở một lần; tới lối thoát', () => {
    const w = world(['#######', '#PK.C.#', '###D###', '#..X..#', '#######']);
    const right = { mx: 1, my: 0, attack: false, interact: false };
    let events = run(w, 30, right);
    expect(events.some((e) => e.type === 'keyTaken')).toBe(true);
    events = run(w, 40, (i) => (i < 30 ? right : { mx: 0, my: 0, attack: false, interact: i % 2 === 0 }));
    expect(events.filter((e) => e.type === 'chestOpened')).toHaveLength(1);
    // quay lại cửa
    w.hero.pos = { x: 3.5 * TILE, y: 1.5 * TILE };
    events = run(w, 2, { mx: 0, my: 0, attack: false, interact: true });
    expect(events.some((e) => e.type === 'doorOpened')).toBe(true);
    events = run(w, 60, { mx: 0, my: 1, attack: false, interact: false });
    events = run(w, 2, { mx: 0, my: 0, attack: false, interact: true });
    expect(events.some((e) => e.type === 'exitReached')).toBe(true);
  });
});

describe('lưu giữa màn', () => {
  it('snapshot → restore giữ cửa, rương, chìa, quái đã hạ; vào lại ở điểm an toàn', () => {
    const rows = ['#########', '#P.K.C.W#', '###D#####', '#..X....#', '#########'];
    const a = world(rows);
    a.hero.keys = 1;
    a.grid.set(3, 2, Tile.Floor);
    a.chests[0]!.opened = true;
    a.keysOnGround.length = 0;
    a.enemies[0]!.setState('dead', 0);
    a.step(NO_INPUT);
    const snap = JSON.parse(JSON.stringify(a.snapshot()));
    const b = world(rows);
    b.restore(snap);
    expect(b.grid.get(3, 2)).toBe(Tile.Floor);
    expect(b.chests[0]!.opened).toBe(true);
    expect(b.keysOnGround).toHaveLength(0);
    expect(b.aliveEnemies).toBe(0);
    expect(b.hero.keys).toBe(1);
    expect(b.hero.pos).toEqual(b.hero.checkpoint);
  });
});

describe('làng', () => {
  it('hợp lệ: mọi NPC, cổng, trạm sạc tới được; không quái', async () => {
    const { villageLevel } = await import('./village');
    const l = villageLevel(content);
    const r = validateLevel({ ...l, spawns: [...l.spawns.filter((s) => s.kind !== 'tower' && s.kind !== 'deco'), { id: 'exit1', kind: 'exit', tx: 13, ty: 1 }] });
    expect(r.errors).toEqual([]);
    expect(l.spawns.some((s) => s.kind === 'enemy')).toBe(false);
    // Không chồng ô: NPC, trang trí, cổng, trạm sạc, chỗ xuất phát mỗi thứ một ô sàn.
    const cells = l.spawns.filter((s) => s.kind !== 'tower').map((s) => `${s.tx},${s.ty}`);
    expect(new Set(cells).size).toBe(cells.length);
    for (const s of l.spawns.filter((x) => x.kind === 'npc' || x.kind === 'deco')) expect(l.grid.isSolid(s.tx, s.ty)).toBe(false);
  });

  it('NPC trạm vùng chỉ có mặt khi vùng đã mở; trang trí theo cờ', async () => {
    const { villageLevel } = await import('./village');
    const ids = (who: { unlockedRegions: string[]; flags: Record<string, true> }) => villageLevel(content, who).spawns.map((s) => s.id);
    const fresh = ids({ unlockedRegions: ['village', 'forest'], flags: {} });
    expect(fresh).toContain('npc_hai');
    expect(fresh).not.toContain('npc_say');
    expect(fresh).not.toContain('npc_bear');
    expect(fresh).not.toContain('deco_mailbox');
    const later = ids({ unlockedRegions: ['village', 'forest', 'mist_swamp'], flags: { 'boss:moss_bear': true, 'deco:mailbox': true } });
    expect(later).toEqual(expect.arrayContaining(['npc_say', 'npc_mien', 'npc_bear', 'deco_mailbox']));
  });
});
