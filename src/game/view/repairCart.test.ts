// US-M4MINE-21 phần hình (Will, nợ của S2-c): xe mỏ sửa xong đứng còi rồi chạy dọc ray, đậu ở cuối. Chỉ đọc sim.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { TILE } from '@/sim/grid';
import { CART_SPEED } from '@/sim/mechanisms/minecart';
import { encodeQuests } from '@/sim/quests';
import { resolveLevel } from '@/sim/resolveLevel';
import { REPAIR_CART_HORN_MS, World } from '@/sim/world';
import { WARN_LEAD_MS } from './cartWarn';
import { REPAIR_TRACK_MAX, isMechHorn, repairCartPose, repairTrack } from './repairCart';

/** Lưới giả: '#' tường, '.' sàn. */
const grid = (rows: string[]) => ({ w: rows[0]!.length, h: rows.length, isSolid: (x: number, y: number) => rows[y]![x] === '#' });
const at = (tx: number, ty: number) => ({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 });
const c = (tx: number) => tx * TILE + TILE / 2;
const msPerTile = (TILE / CART_SPEED) * 1000;

describe('repairTrack — ray từ chỗ lắp', () => {
  it('chọn hướng có lối trống dài nhất, dừng ở tường', () => {
    const g = grid(['#######', '#.....#', '#.#####', '#.#####', '#######']);
    expect(repairTrack(g, at(1, 1))).toEqual([
      [1, 1],
      [2, 1],
      [3, 1],
      [4, 1],
      [5, 1],
    ]);
    expect(repairTrack(g, at(1, 3))).toEqual([
      [1, 3],
      [1, 2],
      [1, 1],
    ]);
  });
  it(`tối đa ${REPAIR_TRACK_MAX} ô sau ô lắp; bị bao kín → chỉ ô lắp`, () => {
    expect(repairTrack(grid(['.'.repeat(20)]), at(0, 0))).toHaveLength(REPAIR_TRACK_MAX + 1);
    expect(repairTrack(grid(['###', '#.#', '###']), at(1, 1))).toEqual([[1, 1]]);
  });
});

describe('repairCartPose — vị trí xe theo trạng thái sim', () => {
  const track: [number, number][] = [
    [2, 1],
    [3, 1],
    [4, 1],
    [5, 1],
  ];
  it('còi: xe đứng ở ô lắp; ô kế sáng vàng ngay từ lúc còi → cảnh báo ≥ 1 s', () => {
    const p = repairCartPose(track, 1000, null, 1000);
    expect(p).toMatchObject({ phase: 'horn', x: c(2), y: c(1), vertical: false });
    expect(p.warn).toContainEqual([3, 1]);
    expect(p.warn).not.toContainEqual([2, 1]);
    expect(REPAIR_CART_HORN_MS + msPerTile).toBeLessThanOrEqual(WARN_LEAD_MS);
  });
  it('chạy: đi CART_SPEED dọc ray, hết ray thì đậu ở cuối, đậu thì tắt đèn', () => {
    const mid = repairCartPose(track, 0, 1000, 1000 + msPerTile * 1.5);
    expect(mid.phase).toBe('moving');
    expect(mid.x).toBeCloseTo(c(2) + 1.5 * TILE, 5);
    expect(mid.y).toBe(c(1));
    expect(mid.warn).toEqual([[5, 1]]);
    const end = repairCartPose(track, 0, 1000, 1000 + msPerTile * 10);
    expect(end).toMatchObject({ phase: 'parked', x: c(5), y: c(1), warn: [] });
  });
  it('xe di chuyển đơn điệu theo thời gian (không giật lùi)', () => {
    let last = -Infinity;
    for (let t = 0; t <= 3000; t += 50) {
      const p = repairCartPose(track, 0, 1000, t);
      expect(p.x).toBeGreaterThanOrEqual(last);
      last = p.x;
    }
  });
  it('ray dọc → xoay xe', () => {
    expect(
      repairCartPose(
        [
          [1, 3],
          [1, 2],
        ],
        0,
        null,
        0,
      ).vertical,
    ).toBe(true);
  });
});

describe('isMechHorn — tách còi xe cơ quan với xe sửa', () => {
  it('còi tại xe cơ quan đang còi → bỏ qua; chỗ khác → xe sửa', () => {
    const carts = [{ state: 'horn', pos: { x: 100, y: 100 } }];
    expect(isMechHorn(carts, { x: 100, y: 100 })).toBe(true);
    expect(isMechHorn(carts, { x: 300, y: 100 })).toBe(false);
    expect(isMechHorn([{ state: 'idle', pos: { x: 100, y: 100 } }], { x: 100, y: 100 })).toBe(false);
  });
});

describe('US-M4MINE-21 · sim thật Mỏ: lắp xong → xe hình còi rồi chạy hết ray', () => {
  it('theo cart_horn/cart_go của sim: còi → chạy → đậu cuối ray, ray không đi xuyên tường', () => {
    const content = getContent();
    const r = resolveLevel(content, `gen:crystal_mine:l2${encodeQuests([{ templateId: 'repair', difficulty: 'medium' }])}`, 15);
    const w = new World(r.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 40) });
    w.enemies.length = 0;
    const objs = (n: number, kind: string) => r.level.spawns.filter((s) => s.questId === `q1s${n}` && s.kind === kind);
    let horn: { at: { x: number; y: number }; t: number } | null = null;
    let goAt: number | null = null;
    const step = (interact = false) => {
      w.hero.hp = w.hero.maxHp;
      w.step({ mx: 0, my: 0, attack: false, interact });
      for (const e of w.drainEvents()) {
        if (e.type !== 'bossFx') continue;
        if (e.fx === 'cart_horn' && !isMechHorn([], e)) horn = { at: { x: e.x, y: e.y }, t: w.time };
        if (e.fx === 'cart_go' && horn && e.x === horn.at.x && e.y === horn.at.y) goAt = w.time;
      }
    };
    for (const s of objs(1, 'supply')) {
      w.hero.pos = at(s.tx, s.ty);
      step();
      step();
    }
    const spot = objs(2, 'beacon')[0]!;
    w.hero.pos = at(spot.tx, spot.ty);
    step(true);
    expect(horn, 'có cart_horn của xe sửa').not.toBeNull();
    const h = horn!;
    const track = repairTrack(w.grid, h.at);
    expect(track.length).toBeGreaterThanOrEqual(2);
    for (const [x, y] of track) expect(w.grid.isSolid(x, y)).toBe(false);
    const phases: string[] = [];
    for (let i = 0; i < 300; i++) {
      step();
      const p = repairCartPose(track, h.t, goAt, w.time);
      if (phases[phases.length - 1] !== p.phase) phases.push(p.phase);
      if (p.phase === 'parked') {
        const [ex, ey] = track[track.length - 1]!;
        expect(p).toMatchObject({ x: c(ex), y: c(ey) });
        break;
      }
    }
    expect(phases).toEqual(['horn', 'moving', 'parked']);
    expect(goAt! - h.t).toBeGreaterThan(999);
  });
});
