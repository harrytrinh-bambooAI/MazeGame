// K-260101-475 · phần Làng của M4-103 (TC-103L): ca chặn chạy bằng bài đơn vị. Kỳ vọng lấy từ ca, không lấy từ mã.
import { describe, expect, it, vi } from 'vitest';

vi.mock('../assets/AssetLoader', () => ({
  frameSource: (_s: unknown, atlas: string, frame: string) => ({ key: atlas, frame }),
  whenLazy: () => {},
}));
vi.mock('../config', () => ({ DEPTH: { actors: 100, floorObjects: 5, walls: 2, fx: 900 }, RES: 2, FONT: 'x' }));
vi.mock('phaser', () => ({ default: { Display: { Color: { HexStringToColor: (h: string) => ({ color: parseInt(h.slice(1), 16) }) } } } }));

import { withClassPad } from '@/app/classPad';
import { getContent } from '@/content';
import { towerSegments } from '@/domain/story/progress';
import { villageLevel } from '@/sim/village';
import { LevelView } from './LevelView';
import { GATE_PATHS, PLAZA, REGION_FLOORS, ZONES, pathGate, regionCell, rugPieces } from './villageArt';
import { VillageView } from './villageView';

const content = getContent();
const all = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const flags = Object.fromEntries([...content.npcs.values()].flatMap((n) => [n.rescuedFlag, n.requires].filter(Boolean).map((f) => [f, true]))) as Record<string, true>;
const STATES = {
  B0: { unlockedRegions: ['forest'], flags: {} as Record<string, true> },
  B3: { unlockedRegions: all.slice(0, 3), flags },
  B5: { unlockedRegions: all, flags },
};
const level = villageLevel(content, STATES.B5);
const color = (region: string) => parseInt(content.regionById.get(region)!.gateColor.slice(1), 16);

/** Vật Phaser giả: ghi mọi lời gọi theo thứ tự. */
/* eslint-disable @typescript-eslint/no-explicit-any -- cảnh Phaser giả */
const fake = () => {
  const made: any[] = [];
  const node = (frame: string, x = 0, y = 0): any => {
    const o: any = { frame: { name: frame }, id: frame, x, y, visible: true, tint: null, calls: [] as [string, ...any[]][] };
    const p: any = new Proxy(o, {
      get: (t, k: string) =>
        k in t
          ? t[k]
          : k === 'then'
            ? undefined
            : (...a: any[]) => {
                t.calls.push([k, ...a]);
                if (k === 'setVisible') t.visible = a[0];
                if (k === 'setPosition') [t.x, t.y] = a;
                if (k === 'setTint') t.tint = a[0];
                if (k === 'clearTint') t.tint = null;
                if (k === 'setTexture') t.frame = { name: a[1] };
                return p;
              },
    });
    made.push(p);
    return p;
  };
  const add = {
    graphics: () => node('graphics'),
    image: (x: number, y: number, _k: string, frame: string) => node(frame, x, y),
    sprite: (x: number, y: number, _k: string, frame: string) => node(frame, x, y),
    text: () => node('text'),
  };
  return { scene: { add, textures: { exists: () => false }, anims: { exists: () => false } } as any, made };
};
const village = () => {
  const f = fake();
  const v = new VillageView(f.scene, { content, npcs: withClassPad(level, false, false).spawns.filter((s) => s.kind === 'npc' || s.kind === 'gate') } as any, 'tiles_village');
  const graphics = f.made.filter((m) => m.id === 'graphics');
  return { ...f, v, band: graphics[0]!, panels: (v as any).panels };
};
/** Các lần vẽ của dải lối, gộp theo vùng (nhận theo điểm đầu đoạn thuộc đường gấp khúc nào), giữ thứ tự vẽ. */
const strokes = (calls: [string, ...any[]][]) => {
  const out: { region: string; width: number; color: number; from: string; to: string }[] = [];
  let style = [0, 0];
  const tile = (x: number, y: number) => `(${(x - 32) / 64},${(y - 32) / 64})`;
  for (const [k, ...a] of calls) {
    if (k === 'clear') out.length = 0;
    if (k === 'lineStyle') style = a as number[];
    if (k !== 'lineBetween') continue;
    const [x1, y1, x2, y2] = a as number[];
    const region = Object.keys(GATE_PATHS).find((r) => GATE_PATHS[r]!.some((q, i, p) => i > 0 && p[i - 1]!.x === x1 && p[i - 1]!.y === y1 && q.x === x2 && q.y === y2))!;
    out.push({ region, width: style[0]!, color: style[1]!, from: tile(x1!, y1!), to: tile(x2!, y2!) });
  }
  return out;
};
const drawnPath = (s: ReturnType<typeof strokes>, region: string) => {
  const mine = s.filter((q) => q.region === region);
  const one = mine.filter((q) => q.width === mine[0]!.width && q.color === mine[0]!.color);
  return [one[0]!.from, ...one.map((q) => q.to)].join('→');
};

describe('TC-103L-1-2-1 · bố cục Làng đủ NPC (B5)', () => {
  const regionZones = ZONES.filter((q) => all.includes(q.sign.slice(5)));
  const serviceZones = ZONES.filter((q) => !all.includes(q.sign.slice(5)));
  const patch = (region: string) => {
    const out = new Set<string>();
    const core = REGION_FLOORS[region]!.core;
    const at = (vx: number, vy: number) => core.some(([x, y, w, h]) => vx >= x && vx <= x + w && vy >= y && vy <= y + h);
    for (let y = 0; y < level.grid.h; y++)
      for (let x = 0; x < level.grid.w; x++) if (!level.grid.isWall(x, y) && (at(x, y) || at(x + 1, y) || at(x + 1, y + 1) || at(x, y + 1))) out.add(`${x},${y}`);
    return out;
  };
  it('đủ 10 NPC vùng, mỗi bé đứng trong mảng vùng mình; cổng và ô khu cùng chất liệu', () => {
    const npcs = regionZones.flatMap((q) => q.npcs.map((id) => ({ id, region: q.sign.slice(5) })));
    expect(npcs.map((n) => n.id).sort()).toEqual(['bear', 'crab', 'da', 'guardian', 'knight', 'mien', 'mushroom', 'ocvit', 'say']);
    for (const n of npcs) {
      const s = level.spawns.find((p) => p.npcId === n.id)!;
      expect(s, n.id).toBeTruthy();
      expect(regionCell(s.tx, s.ty)?.region, `${n.id} (${s.tx},${s.ty})`).toBe(n.region);
    }
    for (const region of all) {
      const gate = level.spawns.find((s) => s.kind === 'gate' && s.regionId === region)!;
      expect(regionCell(gate.tx, gate.ty)?.region, `cổng ${region}`).toBe(region);
      for (const { r } of regionZones.find((q) => q.sign === `sign_${region}`)!.rugs)
        for (const p of rugPieces(r)) expect(regionCell(p.tx, p.ty)?.region, `${region} thảm ${p.tx},${p.ty}`).toBe(region);
    }
  });
  it('giao từng cặp 5 mảng = 0 ô', () => {
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) {
        const b = patch(all[j]!);
        expect([...patch(all[i]!)].filter((t) => b.has(t)), `${all[i]} ∩ ${all[j]}`).toEqual([]);
      }
  });
  // PD-1221 (TC v1.15): thảm dịch vụ được phủ trên sàn vùng; điều phải giữ là thảm nằm trên sàn, đủ viền và có biển.
  it('thảm dịch vụ vẽ đè trên sàn vùng, đủ viền, biển thấy rõ (PD-1221)', () => {
    expect(serviceZones).toHaveLength(7);
    const t = village();
    const op = (m: any, k: string) => (m.calls as [string, ...any[]][]).filter((c) => c[0] === k).at(-1)?.[1];
    const FLOOR_TOP = 0.6; // sàn vùng 0,5 · viền mảng 0,6 (spec LANG-NEN-5-VUNG-103 N1)
    for (const q of serviceZones) {
      for (const { r, npcs } of q.rugs) {
        if (npcs && !npcs.some((id) => level.spawns.some((s) => s.npcId === id))) continue;
        for (const p of rugPieces(r)) {
          const here = t.made.filter((m) => m.id === p.frame && m.x === p.tx * 64 + 32 && m.y === p.ty * 64 + 32);
          expect(here, `${q.sign} thảm ${p.tx},${p.ty}`).toHaveLength(1);
          expect(op(here[0], 'setDepth'), `${q.sign} trên sàn`).toBeGreaterThan(FLOOR_TOP);
          expect(here[0].visible).toBe(true);
        }
        const frames = new Set(rugPieces(r).map((p) => p.frame));
        expect(frames.has('rug_corner') && frames.has('rug_edge'), `${q.sign} có viền`).toBe(true);
      }
      const sign = t.made.filter((m) => m.id === q.sign);
      expect(sign, q.sign).toHaveLength(1);
      expect(sign[0].visible).toBe(true);
      expect(op(sign[0], 'setDepth'), `${q.sign} trên thảm`).toBeGreaterThan(100); // cùng lớp nhân vật
    }
  });
});

describe('TC-103L-2-10-1 · năm tấm màu của bệ', () => {
  const regionAt = (x: number, y: number) => {
    const ang = (vx: number, vy: number) => Math.atan2(vy - (PLAZA.y - 4), vx - PLAZA.x);
    const diff = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    return Object.keys(GATE_PATHS).sort((a, b) => diff(ang(x, y), ang(GATE_PATHS[a]![0]!.x, GATE_PATHS[a]![0]!.y)) - diff(ang(x, y), ang(GATE_PATHS[b]![0]!.x, GATE_PATHS[b]![0]!.y)))[0]!;
  };
  const beaten = (n: number): Record<string, true> => Object.fromEntries(all.slice(0, n).map((id) => [`boss:${content.regionById.get(id)!.bossId}`, true as const]));
  const read = (unlocked: string[], f: Record<string, true>) => {
    const t = village();
    t.v.setGate(null, unlocked);
    t.v.setLit(towerSegments(content, f).filter((s) => s.lit).map((s) => s.regionId));
    const calls = t.panels.calls as [string, ...any[]][];
    const now = calls.slice(calls.map((c) => c[0]).lastIndexOf('clear') + 1);
    const dim = now.filter((c) => c[0] === 'fillPoints').map((c) => regionAt(c[1][2].x, c[1][2].y));
    const dot = now.filter((c) => c[0] === 'fillCircle').map((c) => regionAt(c[1], c[2]));
    return { dim: dim.sort(), dot: dot.sort() };
  };
  it.each([
    ['B0', ['forest'], 0],
    ['B3', all.slice(0, 3), 2],
    ['đã hạ Gấu Rêu', all.slice(0, 2), 1],
    ['hạ đủ 5 boss', all, 5],
  ] as [string, string[], number][])('%s: chưa mở phủ tối; đã hạ boss chấm trắng; mở chưa hạ để trơn', (_n, unlocked, n) => {
    expect(all.map((id) => !!content.regionById.get(id)?.bossId)).toEqual([true, true, true, true, true]);
    const got = read(unlocked, beaten(n));
    expect(got.dim).toEqual(all.filter((r) => !unlocked.includes(r)).sort());
    expect(got.dot).toEqual(all.slice(0, n).sort());
  });
});

describe('TC-103L-3-1-1 · đường của 5 lối', () => {
  const WANT: Record<string, string> = {
    forest: '(13,6)→(15,6)→(15,2)→(13,2)',
    crystal_mine: '(15,8)→(17,8)→(17,10)→(24,10)→(24,8)',
    mist_swamp: '(14,10)→(14,17)→(19,17)',
    gear_citadel: '(12,10)→(12,17)→(7,17)',
    sun_moon_castle: '(11,7)→(2,7)→(2,8)',
  };
  it.each(Object.entries(STATES))('%s, có và không có vùng mục tiêu: đủ 5 lối, đúng điểm gấp, kề cổng, không qua tường', (_k, who) => {
    const grid = villageLevel(content, who).grid;
    for (const hot of ['forest', null]) {
      const t = village();
      t.v.setGate(hot, who.unlockedRegions);
      const s = strokes(t.band.calls);
      expect([...new Set(s.map((q) => q.region))].sort()).toEqual([...all].sort());
      for (const region of all) {
        expect(drawnPath(s, region), region).toBe(WANT[region]);
        const pts = WANT[region]!.split('→').map((p) => p.slice(1, -1).split(',').map(Number) as [number, number]);
        const gate = level.spawns.find((g) => g.kind === 'gate' && g.regionId === region)!;
        const end = pts.at(-1)!;
        expect(Math.abs(end[0] - gate.tx) + Math.abs(end[1] - gate.ty), `${region} kề cổng`).toBe(1);
        for (let i = 1; i < pts.length; i++) {
          const [a, b] = [pts[i - 1]!, pts[i]!];
          const n = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
          for (let k = 0; k <= n; k++) {
            const q = [a[0] + Math.sign(b[0] - a[0]) * k, a[1] + Math.sign(b[1] - a[1]) * k] as const;
            expect(grid.isWall(q[0], q[1]), `${region} tường ${q}`).toBe(false);
          }
        }
      }
    }
  });
});

describe('TC-103L-3-2-1 · B5, đích lần lượt 5 vùng', () => {
  it.each(all)('%s: đúng 1 lối nổi (rộng hơn, viền trắng), vẽ sau cùng, chỉ mũi tên của nó chạy', (hot) => {
    const t = village();
    t.v.setGate(hot, all);
    const s = strokes(t.band.calls);
    const width = (r: string) => Math.max(...s.filter((q) => q.region === r).map((q) => q.width));
    for (const r of all.filter((x) => x !== hot)) expect(width(hot), `${hot} > ${r}`).toBeGreaterThan(width(r));
    expect([...new Set(s.filter((q) => q.color === 0xffffff).map((q) => q.region))]).toEqual([hot]);
    const first = s.findIndex((q) => q.region === hot);
    expect(s.slice(first).every((q) => q.region === hot), 'lối nổi vẽ sau cùng').toBe(true);
    const arrows = () => t.made.filter((m) => m.id === 'road_arrow' && m.visible).map((m) => ({ m, at: `${m.x},${m.y}` }));
    const before = arrows();
    t.v.update(250, false);
    const moved = before.filter((a) => `${a.m.x},${a.m.y}` !== a.at);
    expect(moved.length).toBeGreaterThan(0);
    const on = (region: string, x: number, y: number) => GATE_PATHS[region]!.some((q, i, p) => i > 0 && x >= Math.min(p[i - 1]!.x, q.x) && x <= Math.max(p[i - 1]!.x, q.x) && y >= Math.min(p[i - 1]!.y, q.y) && y <= Math.max(p[i - 1]!.y, q.y));
    for (const a of moved) expect(on(hot, a.m.x, a.m.y), `mũi tên chạy ở ${a.m.x},${a.m.y}`).toBe(true);
    for (const a of before.filter((q) => !moved.includes(q))) expect(on(hot, a.m.x, a.m.y)).toBe(false);
  });
  it('năm lối không đè, không chạm nhau (PD-1190): khoảng hở giữa hai mép > 0 dù lối nào đang nổi', () => {
    const dist = (a: [number, number, number, number], b: [number, number, number, number]) => {
      // Đoạn ngang / dọc: khoảng cách giữa hai hình chữ nhật suy biến.
      const dx = Math.max(0, Math.min(b[0], b[2]) - Math.max(a[0], a[2]), Math.min(a[0], a[2]) - Math.max(b[0], b[2]));
      const dy = Math.max(0, Math.min(b[1], b[3]) - Math.max(a[1], a[3]), Math.min(a[1], a[3]) - Math.max(b[1], b[3]));
      return Math.hypot(dx, dy);
    };
    const segs = (r: string) => GATE_PATHS[r]!.slice(1).map((q, i) => [GATE_PATHS[r]![i]!.x, GATE_PATHS[r]![i]!.y, q.x, q.y] as [number, number, number, number]);
    for (const hot of all) {
      const t = village();
      t.v.setGate(hot, all);
      const s = strokes(t.band.calls);
      const width = (r: string) => Math.max(...s.filter((q) => q.region === r).map((q) => q.width));
      for (let i = 0; i < all.length; i++)
        for (let j = i + 1; j < all.length; j++) {
          const [a, b] = [all[i]!, all[j]!];
          const gap = Math.min(...segs(a).flatMap((x) => segs(b).map((y) => dist(x, y)))) - (width(a) + width(b)) / 2;
          expect(gap, `đích ${hot}: ${a} – ${b}`).toBeGreaterThan(0);
        }
    }
  });
});

describe('TC-103L-3-4-1 · không có lối đích', () => {
  it.each([
    ['(a) xong cốt truyện: vùng rỗng', null, all],
    ['(b) mục tiêu ở vùng khoá', 'gear_citadel', all.slice(0, 2)],
    ['(b) bé mới, mục tiêu ở Đầm còn khoá', 'mist_swamp', ['forest']],
  ] as [string, string | null, string[]][])('%s', (_n, target, unlocked) => {
    const gate = pathGate(target, unlocked);
    expect(gate).toBeNull();
    const t = village();
    t.v.setGate(gate, unlocked);
    const locked = all.filter((r) => !unlocked.includes(r));
    const s = strokes(t.band.calls);
    const widest = (r: string) => Math.max(...s.filter((q) => q.region === r).map((q) => q.width));
    // Lối đã mở cùng một mức dịu, không lối nào viền trắng; lối khoá không rộng hơn lối mở.
    expect(s.filter((q) => q.color === 0xffffff)).toEqual([]);
    expect(new Set(unlocked.map(widest)).size).toBe(1);
    for (const r of locked) expect(widest(r), r).toBeLessThanOrEqual(widest(unlocked[0]!));
    for (const r of locked) expect(s.some((q) => q.region === r && q.color === color(r)), `${r} mờ, không dùng màu cổng nguyên`).toBe(false);
    // Không mũi tên trên lối khoá; không mũi tên nào chạy.
    const arrows = t.made.filter((m) => m.id === 'road_arrow' && m.visible);
    const on = (region: string, x: number, y: number) => GATE_PATHS[region]!.some((q, i, p) => i > 0 && x >= Math.min(p[i - 1]!.x, q.x) && x <= Math.max(p[i - 1]!.x, q.x) && y >= Math.min(p[i - 1]!.y, q.y) && y <= Math.max(p[i - 1]!.y, q.y));
    for (const r of locked) expect(arrows.filter((m) => on(r, m.x, m.y)), r).toEqual([]);
    const at = arrows.map((m) => `${m.x},${m.y}`);
    t.v.update(500, false);
    expect(arrows.map((m) => `${m.x},${m.y}`)).toEqual(at);
    // 🔒 đúng cổng khoá.
    const locks = t.made.filter((m) => m.id === 'lock' && m.visible);
    for (const r of all) {
      const g = level.spawns.find((q) => q.kind === 'gate' && q.regionId === r)!;
      const here = locks.filter((m) => m.x === g.tx * 64 + 32 && m.y === g.ty * 64 + 38);
      expect(here, `ổ khoá cổng ${r}`).toHaveLength(locked.includes(r) ? 1 : 0);
    }
  });
});

describe('TC-103L-3-6-3 · hình 5 cổng theo vùng đã mở', () => {
  it('B0 rồi mở dần tới đủ 5: mở = exit_open màu cổng, khoá = exit_closed + ổ khoá', () => {
    const f = fake();
    const gates = level.spawns.filter((s) => s.kind === 'gate');
    const world = new Proxy({ content, level: { id: 'gate-only', spawns: gates }, npcs: gates, cart: undefined } as any, { get: (t, k) => (k in t ? t[k] : []) });
    const lv: any = Object.assign(Object.create(LevelView.prototype), { scene: f.scene, world, tileGroup: 'tiles_village', baseGroup: 'tiles_village', gates: new Map() });
    lv.buildObjects();
    const t = village();
    for (let n = 1; n <= 5; n++) {
      const unlocked = all.slice(0, n);
      lv.setGates(unlocked);
      t.v.setGate(null, unlocked);
      for (const r of all) {
        const img = lv.gates.get(r);
        expect(img.frame.name, `mở ${n}: ${r}`).toBe(unlocked.includes(r) ? 'exit_open' : 'exit_closed');
        expect(img.tint, `màu ${r}`).toBe(color(r));
      }
      expect(t.made.filter((m) => m.id === 'lock' && m.visible && gates.some((g) => m.x === g.tx * 64 + 32 && m.y === g.ty * 64 + 38)), `ổ khoá khi mở ${n}`).toHaveLength(5 - n);
    }
  });
});

/** `villageLevel` của bản f851ccfd (chụp bằng cách chạy mã bản đó, 03/01/2027): lưới đặc và spawn. */
const BASE = {
  grid: [
    '###########################',
    '#.........................#',
    '#.........................#',
    '#.........................#',
    '#....#...............#....#',
    '#.........................#',
    '#.........................#',
    '#...........###...........#',
    '#...........###...........#',
    '#...........###...........#',
    '#.........................#',
    '#.........................#',
    '#.........................#',
    '#....#...............#....#',
    '#.........................#',
    '#.........................#',
    '#.........................#',
    '#.........................#',
    '###########################',
  ],
  B0: [
    'hero:hero1@13,11',
    'tower:tower1@13,8',
    'safe:safe1@18,13',
    'npc:bao@8,4',
    'npc:thiet@18,4',
    'npc:hai@13,4',
    'npc:lan@8,13',
    'npc:bin@5,9',
    'npc:pedestal@20,14',
    'gate:forest@13,1',
    'gate:crystal_mine@25,8',
    'gate:mist_swamp@20,17',
    'gate:gear_citadel@6,17',
    'gate:sun_moon_castle@1,8',
    'npc:class_pad@16,12',
  ],
  B3: [
    'hero:hero1@13,11',
    'tower:tower1@13,8',
    'safe:safe1@18,13',
    'npc:bao@8,4',
    'npc:thiet@18,4',
    'npc:hai@13,4',
    'npc:lan@8,13',
    'npc:bin@5,9',
    'npc:pedestal@20,14',
    'npc:bear@10,2',
    'npc:crab@22,6',
    'npc:da@22,9',
    'npc:say@17,16',
    'npc:mushroom@25,15',
    'npc:mien@23,16',
    'gate:forest@13,1',
    'gate:crystal_mine@25,8',
    'gate:mist_swamp@20,17',
    'gate:gear_citadel@6,17',
    'gate:sun_moon_castle@1,8',
    'npc:class_pad@16,12',
  ],
  B5: [
    'hero:hero1@13,11',
    'tower:tower1@13,8',
    'safe:safe1@18,13',
    'npc:bao@8,4',
    'npc:thiet@18,4',
    'npc:hai@13,4',
    'npc:lan@8,13',
    'npc:bin@5,9',
    'npc:pedestal@20,14',
    'npc:bear@10,2',
    'npc:crab@22,6',
    'npc:da@22,9',
    'npc:say@17,16',
    'npc:mushroom@25,15',
    'npc:mien@23,16',
    'npc:ocvit@9,16',
    'npc:knight@5,16',
    'npc:guardian@3,5',
    'gate:forest@13,1',
    'gate:crystal_mine@25,8',
    'gate:mist_swamp@20,17',
    'gate:gear_citadel@6,17',
    'gate:sun_moon_castle@1,8',
    'npc:class_pad@16,12',
  ],
};

describe('TC-103L-4-4-1 · villageLevel giống hệt bản f851ccfd', () => {
  it.each(Object.entries(STATES))('%s: lưới đi / chặn 27×19 và danh sách spawn', (k, who) => {
    const now = villageLevel(content, who);
    expect([now.grid.w, now.grid.h]).toEqual([27, 19]);
    expect(Array.from({ length: now.grid.h }, (_, y) => Array.from({ length: now.grid.w }, (_, x) => (now.grid.isSolid(x, y) ? '#' : '.')).join(''))).toEqual(BASE.grid);
    expect(withClassPad(now, false, false).spawns.map((s: any) => `${s.kind}:${s.npcId ?? s.regionId ?? s.id ?? ''}@${s.tx},${s.ty}`)).toEqual(BASE[k as 'B0']);
  });
});
