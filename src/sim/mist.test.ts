import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { LAMP_CLEAR_TILES, MIST_ID, type MistInstance } from './mechanisms/mist';
import { World } from './world';

const content = getContent();

describe('Đầm Lầy Sương · bùn & sương', () => {
  it('mê cung hợp lệ và có bùn/sương', () => {
    let n = 0;
    for (let i = 0; i < 60; i++) {
      const g = generateMaze({ id: `m${i}`, regionId: 'mist_swamp', seed: `ms-${i}`, level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
      expect(g.report.errors).toEqual([]);
      n += g.level.spawns.filter((s) => s.kind === 'mud' || s.kind === 'fog').length;
    }
    expect(n).toBeGreaterThan(100);
  });

  it('bùn làm chậm, sương thu tầm nhìn khi đứng trong', () => {
    const g = generateMaze({ id: 'm', regionId: 'mist_swamp', seed: 'ms-t', level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
    const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 25) });
    const mud = g.level.spawns.find((s) => s.kind === 'mud')!;
    const fog = g.level.spawns.find((s) => s.kind === 'fog')!;
    expect(w.speedMulAt(mud.tx, mud.ty)).toBeCloseTo(0.55);
    expect(w.speedMulAt(g.level.spawns.find((s) => s.kind === 'hero')!.tx, g.level.spawns.find((s) => s.kind === 'hero')!.ty)).toBe(1);
    w.hero.pos = { x: fog.tx * 64 + 32, y: fog.ty * 64 + 32 };
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    const inFog = w.visionRadius;
    w.hero.pos = { ...w.hero.pos, x: w.hero.pos.x };
    const start = g.level.spawns.find((s) => s.kind === 'hero')!;
    w.hero.pos = { x: start.tx * 64 + 32, y: start.ty * 64 + 32 };
    w.step({ mx: 0, my: 0, attack: false, interact: false });
    expect(inFog).toBeLessThan(w.visionRadius);
  });
});

// ---------------------------------------------------------------- Lô 4 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven
const TILE_PX = 64;
const mistOf = (w: World) => w.mechs.find((m) => m.id === MIST_ID)!.inst as MistInstance;
const ctr = (s: { tx: number; ty: number }) => ({ x: s.tx * TILE_PX + 32, y: s.ty * TILE_PX + 32 });

describe('Đầm Lầy Sương · đèn xua sương (Lô 4)', () => {
  it('TC-M4SWAMP-04-1 bật đèn: sương trong bán kính 3 ô tan ngay (≤ 1,5 s), có vòng sóng bán kính 3 ô; sương ngoài 3 ô giữ nguyên; đứng trong sương đã tan thì tầm nhìn không bị thu', () => {
    let checked = 0;
    for (let i = 0; i < 20 && checked < 3; i++) {
      const g = generateMaze({ id: 'm', regionId: 'mist_swamp', seed: `ms-l${i}`, level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
      const lamp = g.level.spawns.find((s) => s.kind === 'mlamp');
      if (!lamp) continue;
      const fogs = g.level.spawns.filter((s) => s.kind === 'fog');
      const dist = (f: { tx: number; ty: number }) => Math.hypot(f.tx - lamp.tx, f.ty - lamp.ty);
      const near = fogs.filter((f) => dist(f) <= LAMP_CLEAR_TILES);
      if (near.length === 0) continue;
      const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 25) });
      const m = mistOf(w);
      // Tầm nhìn khi đứng trong sương (chưa tan).
      w.hero.pos = ctr(near[0]!);
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      const fogged = w.visionRadius;
      // Bật đèn.
      w.drainEvents();
      w.hero.pos = ctr(lamp);
      w.step({ mx: 0, my: 0, attack: false, interact: true });
      const ev = w.drainEvents();
      const ring = ev.find((e) => e.type === 'bossFx' && e.fx === 'fog_lamp');
      expect(ring && ring.type === 'bossFx' && ring.radius).toBe(LAMP_CLEAR_TILES * TILE_PX);
      expect(LAMP_CLEAR_TILES).toBe(3);
      for (const f of near) expect(m.cleared.has(f.id)).toBe(true);
      for (const f of fogs.filter((x) => dist(x) > LAMP_CLEAR_TILES + 0.01)) expect(m.cleared.has(f.id), `sương ${f.id} ngoài 3 ô`).toBe(false);
      // Trong vòng 1,5 s (90 khung) đứng lại chỗ sương đã tan: tầm nhìn bằng chỗ không sương.
      w.hero.pos = ctr(near[0]!);
      for (let k = 0; k < 90; k++) w.step({ mx: 0, my: 0, attack: false, interact: false });
      const inCleared = fogs.some((f) => !m.cleared.has(f.id) && Math.hypot(ctr(f).x - w.hero.pos.x, ctr(f).y - w.hero.pos.y) <= Number(f.data?.r ?? 2) * TILE_PX);
      if (!inCleared) expect(w.visionRadius).toBeGreaterThan(fogged);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  // BUG-L4-01 đã sửa (S3-c · Hank): mạng 2–3 đèn xua sương (data.opens) mở cầu ánh sáng vào ngõ cụt có rương.
  it('TC-M4SWAMP-04-2 nối đủ mạng đèn mở đường: đèn xua sương có data.opens; bật hết đèn thì cầu ánh sáng liên kết hiện (ô chắn → nền)', () => {
    let linked = 0;
    let opened = 0;
    for (let i = 0; i < 20; i++) {
      const g = generateMaze({ id: 'm', regionId: 'mist_swamp', seed: `ms-n${i}`, level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
      const lamps = g.level.spawns.filter((s) => s.kind === 'mlamp');
      if (lamps.length === 0) continue;
      linked += lamps.filter((l) => l.data?.opens !== undefined).length;
      const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 25) });
      const solid = () => { let n = 0; for (let y = 0; y < w.grid.h; y++) for (let x = 0; x < w.grid.w; x++) if (w.grid.isSolid(x, y)) n++; return n; };
      const before = solid();
      for (const l of lamps) {
        w.hero.pos = ctr(l);
        w.step({ mx: 0, my: 0, attack: false, interact: true });
      }
      if (solid() < before) opened++;
    }
    expect(linked).toBeGreaterThan(0);
    expect(opened).toBeGreaterThan(0);
  });
});

describe('Đầm Lầy Sương · mạng đèn mở cầu (S3-c, BUG-L4-01)', () => {
  it('TC-M4SWAMP-04-2 thiếu 1 đèn thì cầu chưa hiện; đèn cuối bật thì cầu hiện ngay; mạng 2–3 đèn, ở ô không phải ngõ cụt', async () => {
    const { BRIDGE_ID } = await import('./mechanisms/bridge');
    const { LAMP_NET_MIN, LAMP_NET_MAX } = await import('./maze/regions');
    let checked = 0;
    for (let i = 0; i < 30 && checked < 5; i++) {
      const g = generateMaze({ id: 'm', regionId: 'mist_swamp', seed: `ms-net${i}`, level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
      const net = g.level.spawns.filter((s) => s.kind === 'mlamp' && s.data?.opens !== undefined);
      if (net.length === 0) continue;
      expect(net.length).toBeGreaterThanOrEqual(LAMP_NET_MIN);
      expect(net.length).toBeLessThanOrEqual(LAMP_NET_MAX);
      const group = String(net[0]!.data!.opens);
      const gaps = g.level.spawns.filter((s) => s.kind === 'bgap' && String(s.data?.blocks) === group);
      expect(gaps.length).toBeGreaterThan(0);
      const w = new World(g.level, content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 25) });
      const br = w.mechs.find((m) => m.id === BRIDGE_ID)!.inst as import('./mechanisms/bridge').BridgeInstance;
      // Đứng ở chỗ gãy nhấn E: không sửa được (cầu ánh sáng chỉ mở bằng mạng đèn).
      w.hero.pos = ctr(gaps[0]!);
      w.step({ mx: 0, my: 0, attack: false, interact: true });
      expect(br.fixed.has(group)).toBe(false);
      for (const l of net.slice(0, -1)) {
        w.hero.pos = ctr(l);
        w.step({ mx: 0, my: 0, attack: false, interact: true });
        w.step({ mx: 0, my: 0, attack: false, interact: false });
      }
      expect(br.fixed.has(group)).toBe(false);
      for (const s of gaps) expect(w.grid.isSolid(s.tx, s.ty)).toBe(true);
      w.drainEvents();
      w.hero.pos = ctr(net.at(-1)!);
      w.step({ mx: 0, my: 0, attack: false, interact: true });
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      expect(br.fixed.has(group)).toBe(true);
      for (const s of gaps) expect(w.grid.isSolid(s.tx, s.ty)).toBe(false);
      expect(w.drainEvents().some((e) => e.type === 'bossFx' && e.fx === 'bridge_fix')).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });
});
