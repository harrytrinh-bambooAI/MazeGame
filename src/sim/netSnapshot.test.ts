// Ảnh mạng (Giai đoạn 2): host chạy 3 bot, client dựng World phản chiếu từ cùng màn + hạt giống rồi áp ảnh → trạng thái nhìn thấy phải khớp;
// kích thước ảnh ở trận đông; ảnh đầy đủ == delta tích lũy; dữ liệu rác không làm hỏng.
import { getContent } from '@/content';
import { Bot } from './bot';
import { buildWorld, type Scenario } from './golden/scenarios';
import { compactEvents, emptyFrame, mergeSnap, NetMirror, reflect, type NetFrame } from './netSnapshot';
import { NO_INPUT } from './types';
import type { World } from './world';

const content = getContent();
void content;

const SC: Record<string, Scenario> = {
  forest: { id: 'n-forest', level: 'gen:forest:net1', cls: 'guardian', seed: 'n1', mode: 'bot', ticks: 3000, heroLevel: 10, mazeLevel: 10, pet: 'drone' },
  boss: { id: 'n-boss', level: 'boss:forest', cls: 'guardian', seed: 'n2', mode: 'bot', ticks: 4000, heroLevel: 10, mazeLevel: 10 },
  mine: { id: 'n-mine', level: 'gen:crystal_mine:net3', cls: 'ranger', seed: 'n3', mode: 'bot', ticks: 3000, heroLevel: 20, mazeLevel: 20 },
};

interface Run {
  host: World;
  frame: NetFrame;
  sizes: number[];
  fullSize: number;
  evs: number;
}

function play(sc: Scenario, ticks: number): Run {
  const host = buildWorld(sc, 3);
  const bots = host.heroes.map((_, i) => new Bot(host, i));
  let frame = emptyFrame();
  const sizes: number[] = [];
  let evs = 0;
  // Ảnh đầu tiên = đầy đủ (như máy nối vào lúc bắt đầu), rồi delta mỗi 3 tick.
  frame = mergeSnap(frame, host.netFull() as never);
  host.netSnapshot();
  host.netTap = true;
  ticks = Math.floor(ticks / 3) * 3; // ảnh cuối trùng bước cuối
  for (let i = 0; i < ticks; i++) {
    host.step(bots.map((b) => b.input()));
    host.drainEvents();
    if ((i + 1) % 3 === 0) {
      const d = host.netSnapshot();
      const ev = host.takeNetEvents();
      evs += ev.length;
      sizes.push(JSON.stringify({ k: 'snap', n: i, d, ev }).length);
      frame = mergeSnap(frame, JSON.parse(JSON.stringify(d)));
    }
  }
  return { host, frame, sizes, fullSize: JSON.stringify(host.netFull()).length, evs };
}

const mirrorOf = (sc: Scenario) => {
  const m = buildWorld(sc, 3);
  m.viewSeat = 1;
  return m;
};

function expectVisibleMatch(host: World, mirror: World) {
  for (const h of host.heroes) {
    const m = mirror.heroes[h.seat]!;
    expect(Math.abs(m.pos.x - h.pos.x), `hero${h.seat}.x`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(m.pos.y - h.pos.y), `hero${h.seat}.y`).toBeLessThanOrEqual(0.5);
    expect(m.state).toBe(h.state);
    expect(m.hp).toBe(Math.round(h.hp));
    expect(m.keys).toBe(h.keys);
    expect(m.facing4).toBe(h.facing4);
    expect(m.weapon).toBe(h.weapon);
  }
  expect(mirror.enemies.length).toBe(host.enemies.length);
  const byUid = new Map(mirror.enemies.map((e) => [e.uid, e]));
  for (const e of host.enemies) {
    const m = byUid.get(e.uid)!;
    expect(m, `enemy ${e.uid}`).toBeTruthy();
    expect(m.state).toBe(e.state);
    expect(m.hp).toBe(Math.round(e.hp));
    expect(Math.abs(m.pos.x - e.pos.x)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(m.pos.y - e.pos.y)).toBeLessThanOrEqual(0.5);
    expect(m.facing4).toBe(e.facing4);
    expect(m.hidden).toBe(e.hidden);
  }
  expect(mirror.chests.map((c) => c.opened)).toEqual(host.chests.map((c) => c.opened));
  expect(mirror.chests.map((c) => c.hidden)).toEqual(host.chests.map((c) => c.hidden));
  expect([...mirror.keysOnGround.map((k) => k.id)].sort()).toEqual([...host.keysOnGround.map((k) => k.id)].sort());
  expect([...mirror.usedSafes].sort()).toEqual([...host.usedSafes].sort());
  expect([...mirror.questDone].sort()).toEqual([...host.questDone].sort());
  expect(Array.from(mirror.grid.tiles)).toEqual(Array.from(host.grid.tiles));
  expect(mirror.quests.map((q) => [q.progress, q.done, q.revealed, q.step])).toEqual(host.quests.map((q) => [q.progress, q.done, q.revealed, q.step]));
  expect(mirror.projectiles.map((p) => p.id)).toEqual(host.projectiles.map((p) => p.id));
  expect(mirror.heroShots.map((p) => p.id)).toEqual(host.heroShots.map((p) => p.id));
  expect(mirror.traps.map((t) => t.phase)).toEqual(host.traps.map((t) => t.phase));
  expect(mirror.pets.map((p) => [Math.round(p.pos.x), p.state, p.moving])).toEqual(host.pets.map((p) => [Math.round(p.pos.x), p.state, p.moving]));
  if (host.boss && mirror.boss) {
    const skip = new Set(['pos', 'prev', 'home']);
    expect(reflect(mirror.boss, skip)).toEqual(reflect(host.boss, skip));
    expect(Math.abs(mirror.boss.pos.x - host.boss.pos.x)).toBeLessThanOrEqual(0.5);
  }
  host.mechs.forEach((hm, i) => expect(reflect(mirror.mechs[i]!.inst, new Set()), `mech ${hm.id}`).toEqual(reflect(hm.inst, new Set())));
}

describe('ảnh mạng · khớp trạng thái nhìn thấy', () => {
  for (const [name, sc] of Object.entries(SC)) {
    it(`${name}: delta tích lũy áp vào World phản chiếu khớp host (3 bot)`, () => {
      const r = play(sc, sc.ticks);
      const mirror = mirrorOf(sc);
      new NetMirror(mirror).apply(r.frame, null, 0, r.frame.t);
      mirror.netRefresh();
      expectVisibleMatch(r.host, mirror);
    });
  }

  it('ảnh đầy đủ áp lên World mới (máy nối lại) cũng khớp host, và ảnh đầy đủ giữa chừng sửa được World lệch', () => {
    const r = play(SC.forest!, 2400);
    const fromFull = mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(r.host.netFull())));
    const mirror = mirrorOf(SC.forest!);
    new NetMirror(mirror).apply(fromFull, null, 0, fromFull.t);
    mirror.netRefresh();
    expectVisibleMatch(r.host, mirror);
    // World phản chiếu đã chạy lâu rồi bị lệch (vd. lỡ delta): ảnh đầy đủ đưa về đúng — kể cả quái đã quay lại như lúc dựng màn.
    const drifted = mirrorOf(SC.forest!);
    const nm = new NetMirror(drifted);
    nm.apply(r.frame, null, 0, r.frame.t);
    for (const e of drifted.enemies) e.hp = 1;
    drifted.heroes[2]!.hp = 3;
    nm.apply(fromFull, null, 0, fromFull.t);
    drifted.netRefresh();
    expectVisibleMatch(r.host, drifted);
  });

  it('nội suy: giữa hai khung vị trí nằm giữa hai ảnh', () => {
    const host = buildWorld(SC.forest!, 3);
    const bots = host.heroes.map((_, i) => new Bot(host, i));
    let f = mergeSnap(emptyFrame(), host.netFull() as never);
    for (let i = 0; i < 12; i++) host.step(bots.map((b) => b.input()));
    const f2 = mergeSnap(f, JSON.parse(JSON.stringify(host.netSnapshot())));
    const m = mirrorOf(SC.forest!);
    new NetMirror(m).apply(f, f2, 0.5, (f.t + f2.t) / 2);
    const x0 = Number(f.h['0']!['x']);
    const x1 = Number(f2.h['0']!['x']);
    expect(Math.abs(m.heroes[0]!.pos.x - (x0 + x1) / 2)).toBeLessThanOrEqual(0.5);
    f = f2;
  });
});

describe('ảnh mạng · kích thước', () => {
  it('trận đông 3 bot (rừng/boss/mỏ): trung bình·lớn nhất mỗi ảnh và băng thông 20 Hz dưới 30 KB/s', () => {
    const rows: string[] = [];
    for (const [name, sc] of Object.entries(SC)) {
      const r = play(sc, sc.ticks);
      const avg = r.sizes.reduce((s, x) => s + x, 0) / r.sizes.length;
      const max = Math.max(...r.sizes);
      const p95 = [...r.sizes].sort((a, b) => a - b)[Math.floor(r.sizes.length * 0.95)]!;
      rows.push(`${name}: avg ${Math.round(avg)} B · p95 ${p95} B · max ${max} B · full ${r.fullSize} B · ${Math.round((avg * 20) / 1024 * 10) / 10} KB/s · ev ${r.evs}`);
      expect(avg * 20, name).toBeLessThan(30 * 1024);
      expect(max, name).toBeLessThan(15_000);
      expect(r.fullSize, `${name} full`).toBeLessThan(15_000);
    }
    console.log('NET SIZES\n' + rows.join('\n'));
  });
});

describe('ảnh mạng · ảnh đầy đủ mọi vùng', () => {
  const REGIONS: Scenario[] = [
    { id: 'r-swamp', level: 'gen:mist_swamp:net4', cls: 'mage', seed: 'r1', mode: 'bot', ticks: 600, heroLevel: 30, mazeLevel: 30 },
    { id: 'r-citadel', level: 'gen:gear_citadel:net5', cls: 'guardian', seed: 'r2', mode: 'bot', ticks: 600, heroLevel: 40, mazeLevel: 40 },
    { id: 'r-castle', level: 'gen:sun_moon_castle:net6', cls: 'ranger', seed: 'r3', mode: 'bot', ticks: 600, heroLevel: 50, mazeLevel: 50 },
    { id: 'r-boss-mine', level: 'boss:crystal_mine', cls: 'ranger', seed: 'r4', mode: 'bot', ticks: 900, heroLevel: 20, mazeLevel: 20 },
    { id: 'r-boss-swamp', level: 'boss:mist_swamp', cls: 'mage', seed: 'r5', mode: 'bot', ticks: 900, heroLevel: 30, mazeLevel: 30 },
    { id: 'r-boss-citadel', level: 'boss:gear_citadel', cls: 'guardian', seed: 'r6', mode: 'bot', ticks: 900, heroLevel: 40, mazeLevel: 40 },
    { id: 'r-boss-castle', level: 'boss:sun_moon_castle', cls: 'ranger', seed: 'r7', mode: 'bot', ticks: 900, heroLevel: 50, mazeLevel: 50 },
  ];
  for (const sc of REGIONS) {
    it(`${sc.id}: ảnh đầy đủ < 15 KB và World phản chiếu khớp`, () => {
      const r = play(sc, sc.ticks);
      console.log(`FULL ${sc.id}: ${r.fullSize} B`);
      expect(r.fullSize).toBeLessThan(15_000);
      const mirror = mirrorOf(sc);
      const f = mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(r.host.netFull())));
      new NetMirror(mirror).apply(f, null, 0, f.t);
      mirror.netRefresh();
      expectVisibleMatch(r.host, mirror);
    });
  }
});

describe('ảnh mạng · an toàn', () => {
  it('ảnh rác/thiếu trường không ném lỗi và không làm hỏng khung', () => {
    const f = mergeSnap(emptyFrame(), { tick: 'x', t: null, h: 5, e: { a: 1 }, b: 'zz', m: [1], pr: 'no', g: [[1]], ch: 3, ct: 'q' } as never);
    expect(f.tick).toBe(0);
    const w = mirrorOf(SC.forest!);
    expect(() => new NetMirror(w).apply(f, null, 0, 0)).not.toThrow();
  });
  it('compactEvents làm tròn số và bỏ enemyAttack', () => {
    const out = compactEvents([{ type: 'enemyAttack', uid: 1 }, { type: 'heroAttack', facing: { x: 0.70710678, y: 0.70710678 }, seat: 1 }]);
    expect(out).toEqual([{ type: 'heroAttack', facing: { x: 0.71, y: 0.71 }, seat: 1 }]);
  });
  it('World.netSnapshot/netFull không đổi kết quả sim (n=3 vẫn tất định, có/không gọi ảnh)', () => {
    const run = (tap: boolean) => {
      const w = buildWorld(SC.forest!, 3);
      const bots = w.heroes.map((_, i) => new Bot(w, i));
      for (let i = 0; i < 1500; i++) {
        w.step(bots.map((b) => b.input()));
        w.drainEvents();
        if (tap && i % 3 === 0) (w.netSnapshot(), w.takeNetEvents(), w.netFull());
      }
      return JSON.stringify(w.heroes.map((h) => [h.pos, h.hp, h.state])) + w.enemies.map((e) => e.hp).join();
    };
    expect(run(true)).toBe(run(false));
  });
  it('NO_INPUT dùng được làm input rỗng', () => {
    expect(NO_INPUT.mx).toBe(0);
  });
});
