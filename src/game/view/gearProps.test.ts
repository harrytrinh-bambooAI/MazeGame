// S4-b+c phần hình Thành Cổ (gearProps.ts): hộp/công tắc/cửa (GEAR-06), cơ cấu tắt bẫy + bẫy mờ (GEAR-21),
// cổng giữ + mũi tên đợt sắp ra (GEAR-20), Hiệp Sĩ Máy ở làng (GEAR-19). Chỉ đọc sim.
import { describe, expect, it } from 'vitest';
import { getContent, type QuestDifficulty } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { generateMaze } from '@/sim/maze/generate';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';
import type { ConveyorInstance } from '@/sim/mechanisms/conveyor';
import { buildQuestPlans } from '@/sim/quests';
import { center, World } from '@/sim/world';
import {
  GEAR_PAL,
  TRAP_OFF_ALPHA,
  crateShapes,
  doorAcross,
  doorShapes,
  gearQuestKey,
  gearQuestLayout,
  QUEST_MARKER_BOB,
  QUEST_MARKER_PX,
  questMarkerBob,
  questMarkerLook,
  waveIdsStale,
  knightNpcShapes,
  plateShapes,
  trapMechShapes,
  waveArrow,
  wavePips,
  waveStatus,
  type Shape,
} from './gearProps';

const content = getContent();
const NO = { mx: 0, my: 0, attack: false, interact: false };
const colors = (s: Shape[]) => s.map((x) => x.color);
const world = (templateId: string | null, difficulty: QuestDifficulty, seed: string) => {
  const quests = templateId ? buildQuestPlans(content, [{ templateId, difficulty }]) : undefined;
  const g = generateMaze({ id: 'q', regionId: 'gear_citadel', seed, level: 35, params: REGION_MAZE_PARAMS.gear_citadel!, ...(quests ? { quests } : {}) });
  return { quests, w: new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 35) }) };
};
const alive = (w: World) => new Set(w.enemies.filter((e) => e.alive).map((e) => e.spawnId));
const layout = (w: World) => gearQuestLayout(w.questObjects, w.questDone, w.waveSpawns, alive(w));
const use = (w: World, s: { tx: number; ty: number }) => {
  w.hero.pos = { ...center(s) };
  for (let i = 0; i < 4; i++) {
    w.hero.hp = w.hero.maxHp;
    w.step({ ...NO, interact: i === 0 });
  }
  w.drainEvents();
};

describe('US-M4GEAR-06 · hộp, công tắc sàn, cửa ngõ cụt (hình đồng)', () => {
  it('hộp: thân đồng #D08A4E + bánh răng giữa', () => {
    const s = crateShapes(100, 100);
    expect(colors(s)).toContain(GEAR_PAL.bronze);
    expect(s.some((x) => x.k === 'poly')).toBe(true);
  });

  it('công tắc nhả = nổi + đèn cam; nhấn = lún + đèn lime', () => {
    const up = plateShapes(0, 0, false);
    const down = plateShapes(0, 0, true);
    expect(colors(up)).toContain(GEAR_PAL.orange);
    expect(colors(up)).not.toContain(GEAR_PAL.lime);
    expect(colors(down)).toContain(GEAR_PAL.lime);
    const top = (s: Shape[]) => s.find((x) => x.k === 'rect' && x.w === 32 && x.h === 32)! as { y: number };
    expect(top(down).y).toBeGreaterThan(top(up).y);
  });

  it('cửa đóng có song + khóa cam; mở chỉ còn trụ + đèn lime; song cửa vuông góc lối đi', () => {
    const closed = doorShapes(0, 0, false, 'h');
    const open = doorShapes(0, 0, true, 'h');
    expect(closed.filter((x) => x.k === 'line')).toHaveLength(3);
    expect(colors(closed)).toContain(GEAR_PAL.orange);
    expect(open.some((x) => x.k === 'line')).toBe(false);
    expect(colors(open)).toContain(GEAR_PAL.lime);
    const bar = closed.find((x) => x.k === 'line')! as { x1: number; x2: number };
    expect(bar.x1).toBe(bar.x2); // lối ngang → song dọc
    expect(doorAcross((x) => x !== 5, 5, 5)).toBe('v');
    expect(doorAcross(() => false, 5, 5)).toBe('h');
  });

  it('theo sim: trước khi đẩy hộp công tắc nhả + cửa đóng; hộp tới công tắc → nhấn + cửa mở', () => {
    let w: World | null = null;
    for (let i = 0; i < 30 && !w; i++) {
      const c = world(null, 'medium', `gx-${i}`).w;
      if (c.level.spawns.some((s) => s.kind === 'crate')) w = c;
    }
    expect(w).not.toBeNull();
    const ci = w!.mechs.find((m) => m.id === 'conveyor')!.inst as unknown as ConveyorInstance;
    const plate = w!.level.spawns.find((s) => s.kind === 'bplate')!;
    const pressed = () => ci.open.has(String(plate.data?.opens));
    expect(colors(plateShapes(0, 0, pressed()))).toContain(GEAR_PAL.orange);
    w!.enemies.length = 0;
    const crate = w!.level.spawns.find((s) => s.kind === 'crate')!;
    use(w!, crate);
    for (let i = 0; i < 60 * 6; i++) w!.step(NO);
    expect(colors(plateShapes(0, 0, pressed()))).toContain(GEAR_PAL.lime);
    expect(doorShapes(0, 0, pressed(), 'h').some((x) => x.k === 'line')).toBe(false);
  });
});

describe('US-M4GEAR-21 · cơ cấu tắt bẫy + bẫy đã tắt mờ đi', () => {
  it('công tắc: đỏ nổi → lime lún; cần gạt: nghiêng trái đỏ → nghiêng phải lime', () => {
    expect(colors(trapMechShapes(0, 0, 'switch', false))).toContain(GEAR_PAL.red);
    expect(colors(trapMechShapes(0, 0, 'switch', true))).toContain(GEAR_PAL.lime);
    const tip = (done: boolean) => trapMechShapes(0, 0, 'lever', done).find((x) => x.k === 'line')! as { x2: number };
    expect(tip(false).x2).toBeLessThan(0);
    expect(tip(true).x2).toBeGreaterThan(0);
    expect(TRAP_OFF_ALPHA).toBeLessThan(0.5);
  });

  it('theo sim (Khó): 2 loại cơ cấu switch + lever; làm xong một cơ cấu → hình chuyển "đã tắt" và bẫy gắn nó tắt', () => {
    const { w } = world('trap_corridor', 'hard', 'g6-trap_corridor-hard');
    const L = layout(w);
    expect(new Set(L.mechs.map((m) => m.mark))).toEqual(new Set(['switch', 'lever']));
    expect(L.mechs.every((m) => !m.done)).toBe(true);
    const m = L.mechs[0]!;
    use(w, m);
    expect(layout(w).mechs.find((x) => x.id === m.id)!.done).toBe(true);
    const hz = (w.mechs.find((x) => x.id === 'hazard')!.inst as { list: { offBy?: string; off: boolean }[] }).list.filter((x) => x.offBy === m.id);
    for (let i = 0; i < 3; i++) w.step(NO);
    expect(hz.every((x) => x.off)).toBe(true);
  });
});

describe('US-M4GEAR-20 · cổng giữ + mũi tên hướng đợt quái sắp ra', () => {
  it('waveStatus: chưa ra → next = 1; đợt 1 trên sân → next = 2; hạ hết → không còn mũi tên', () => {
    const sp = [
      { id: 'a', tx: 1, ty: 0, wave: 1 },
      { id: 'b', tx: 1, ty: 0, wave: 1 },
      { id: 'c', tx: 0, ty: 1, wave: 2 },
    ];
    expect(waveStatus(sp, new Set(), new Set())).toMatchObject({ total: 2, cleared: 0, current: null, next: 1, nextCells: [{ tx: 1, ty: 0 }] });
    expect(waveStatus(sp, new Set(), new Set(['a', 'b']))).toMatchObject({ current: 1, next: 2, nextCells: [{ tx: 0, ty: 1 }] });
    expect(waveStatus(sp, new Set(['a', 'b']), new Set(['c']))).toMatchObject({ cleared: 1, current: 2, next: null, nextCells: [] });
    expect(waveStatus(sp, new Set(['a', 'b', 'c']), new Set())).toMatchObject({ cleared: 2, current: null, next: null });
  });

  it('mũi tên đặt ở lối vào, mũi chỉ về cổng; chấm đợt lime/đỏ/xám, không chữ', () => {
    const arr = waveArrow({ x: 0, y: 0 }, { x: 100, y: 0 });
    const head = arr.find((x) => x.k === 'poly')! as { pts: number[] };
    expect(head.pts[0]).toBeGreaterThan(0);
    expect(colors(arr).every((c) => c === GEAR_PAL.orange)).toBe(true);
    expect(colors(wavePips(0, 0, { total: 3, cleared: 1, current: 2 }))).toEqual([GEAR_PAL.outline, GEAR_PAL.lime, GEAR_PAL.outline, GEAR_PAL.red, GEAR_PAL.outline, GEAR_PAL.idle]);
  });

  it('theo sim (Trung bình): cổng có 2 đợt; tới cổng → đợt 1 ra, mũi tên chỉ đợt 2 ở lối vào kề cổng', () => {
    const { w } = world('defend_gate', 'medium', 'g6-defend_gate-medium');
    let L = layout(w);
    expect(L.gates).toHaveLength(1);
    const g = L.gates[0]!;
    expect(g.reached).toBe(false);
    expect(g.waves).toMatchObject({ total: 2, next: 1 });
    use(w, g);
    L = layout(w);
    expect(L.gates[0]!.reached).toBe(true);
    expect(L.gates[0]!.waves).toMatchObject({ current: 1, next: 2 });
    for (const c of L.gates[0]!.waves!.nextCells) expect(Math.hypot(c.tx - g.tx, c.ty - g.ty)).toBeLessThanOrEqual(12);
  });
});

describe('US-M4GEAR-19 · Hiệp Sĩ Máy ở làng + thanh tẩy', () => {
  it('NPC knight có trong npcs.json, hình vẽ đồng + mắt cyan (không khối tạm)', () => {
    expect(content.npcs.get('knight')).toBeTruthy();
    const s = knightNpcShapes(0, 0);
    expect(colors(s)).toContain(GEAR_PAL.bronze);
    expect(colors(s)).toContain(GEAR_PAL.cyan);
  });
});

describe('BUG-H-13 · dấu "!" không che màu trạng thái cơ cấu tắt bẫy', () => {
  type Box = { x0: number; y0: number; x1: number; y1: number };
  const hit = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  // Hộp bao các hình mang màu trạng thái (đỏ/lime) của cơ cấu, tâm ô = (0,0).
  const stateBoxes = (mark: 'switch' | 'lever', done: boolean): Box[] =>
    trapMechShapes(0, 0, mark, done)
      .filter((s) => s.color === GEAR_PAL.red || s.color === GEAR_PAL.lime)
      .map((s) => {
        const c = s as { x: number; y: number; r: number };
        return { x0: c.x - c.r, y0: c.y - c.r, x1: c.x + c.r, y1: c.y + c.r };
      });

  for (const mark of ['switch', 'lever'] as const) {
    it(`${mark}: "!" nhỏ, lệch góc, không chồng lên vùng màu trạng thái (cả lúc nhấp nhô)`, () => {
      const m = questMarkerLook(mark);
      const half = (QUEST_MARKER_PX * m.scale) / 2;
      const boxes = stateBoxes(mark, false);
      expect(boxes.length).toBeGreaterThan(0);
      for (const bob of [0, QUEST_MARKER_BOB]) {
        const mk = { x0: m.dx - half, y0: m.dy - bob - half, x1: m.dx + half, y1: m.dy - bob + half };
        for (const b of [...boxes, ...stateBoxes(mark, true)]) expect(hit(mk, b)).toBe(false);
      }
      expect(m.scale).toBeLessThan(1);
    });
    it(`${mark}: "!" mang màu trạng thái chưa gạt (đỏ), không phải cyan chung`, () => {
      expect(questMarkerLook(mark).tint).toBe(GEAR_PAL.red);
      expect(colors(trapMechShapes(0, 0, mark, false))).toContain(GEAR_PAL.red);
    });
  }

  it('beacon khác giữ dấu cyan giữa ô như cũ', () => {
    expect(questMarkerLook(undefined)).toEqual({ dx: 0, dy: 0, scale: 1, tint: GEAR_PAL.cyan });
    expect(questMarkerLook('gate').tint).toBe(GEAR_PAL.cyan);
  });
});

describe('GearView.drawQuest · khóa rẻ chỉ đổi khi trạng thái nhiệm vụ đổi (Ben)', () => {
  const objs = [
    { id: 'b1', kind: 'beacon' },
    { id: 'c1', kind: 'clue' },
  ];
  const waves = [{ id: 'w1' }, { id: 'w2' }];
  const waveIds = new Set(['w1', 'w2']);
  it('quái thường chết/sống hay di chuyển không đổi khóa', () => {
    const a = gearQuestKey(objs, new Set(), waves, [{ alive: true, spawnId: 'x' }, { alive: true, spawnId: 'w1' }], waveIds);
    const b = gearQuestKey(objs, new Set(['c1']), waves, [{ alive: false, spawnId: 'x' }, { alive: true, spawnId: 'w1' }], waveIds);
    expect(b).toBe(a);
  });
  it('gạt cơ cấu, quái đợt ra/chết đều đổi khóa', () => {
    const base = gearQuestKey(objs, new Set(), waves, [], waveIds);
    expect(gearQuestKey(objs, new Set(['b1']), waves, [], waveIds)).not.toBe(base);
    expect(gearQuestKey(objs, new Set(['w2']), waves, [], waveIds)).not.toBe(base);
    const spawned = gearQuestKey(objs, new Set(), waves, [{ alive: true, spawnId: 'w1' }], waveIds);
    expect(spawned).not.toBe(base);
    expect(gearQuestKey(objs, new Set(), waves, [{ alive: false, spawnId: 'w1' }], waveIds)).toBe(base);
  });
});

describe('Nit Ben B9b: dấu "!" giảm chuyển động + khóa waveIds', () => {
  it('giảm chuyển động → dấu nhiệm vụ đứng yên (biên độ 0); bình thường nhấp nhô', () => {
    expect(questMarkerBob(true)).toBe(0);
    expect(questMarkerBob(true, 8)).toBe(0);
    expect(questMarkerBob(false)).toBe(QUEST_MARKER_BOB);
    expect(questMarkerBob(false, 6)).toBe(6);
  });
  it('waveIds cũ khi đổi id cùng số lượng (không chỉ so số)', () => {
    const cur = new Set(['w1', 'w2']);
    expect(waveIdsStale(cur, [{ id: 'w1' }, { id: 'w2' }])).toBe(false);
    expect(waveIdsStale(cur, [{ id: 'w1' }, { id: 'w3' }])).toBe(true);
    expect(waveIdsStale(cur, [{ id: 'w1' }])).toBe(true);
  });
});
