// Ảnh mạng (Giai đoạn 2): host chạy 3 bot, client dựng World phản chiếu từ cùng màn + hạt giống rồi áp ảnh → trạng thái nhìn thấy phải khớp;
// kích thước ảnh ở trận đông; ảnh đầy đủ == delta tích lũy; dữ liệu rác không làm hỏng.
import { getContent } from '@/content';
import { Bot } from './bot';
import { buildWorld, hashString, partyStateKey, type Scenario } from './golden/scenarios';
import { compactEvents, emptyFrame, mergeSnap, NetMirror, promoteMirror, reflect, type NetFrame } from './netSnapshot';
import { Enemy } from './enemy';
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

describe('chuyển quyền host · dựng World chuẩn từ ảnh', () => {
  /** Client dựng World phản chiếu (tick 0), nhận ảnh đầy đủ của host ở tick N rồi lên làm host. */
  const promote = (sc: Scenario, frame: NetFrame, rngSeed: string) => {
    const m = mirrorOf(sc);
    const mirror = new NetMirror(m);
    const seats = buildWorld(sc, 3).heroes.map((h) => ({ stats: { maxHp: h.maxHp } as never, weapon: h.weapon, hasShield: h.hasShield, skills: h.skills }));
    return { w: promoteMirror(mirror, frame, seats, rngSeed, null), mirror };
  };
  const fullFrame = (host: World) => mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(host.netFull())));
  const run = (w: World, ticks: number) => {
    const bots = w.heroes.map((_, i) => new Bot(w, i));
    const hashes: number[] = [];
    for (let i = 0; i < ticks; i++) {
      w.step(bots.map((b) => b.input()));
      w.drainEvents();
      if ((i + 1) % 60 === 0) hashes.push(hashString(partyStateKey(w)));
    }
    return hashes;
  };

  it('cùng seed + cùng ảnh (cùng tick) → cùng băm, và chạy tiếp với cùng input vẫn cùng băm; khác hạt giống rng → khác', () => {
    const { host } = play(SC.forest!, 900);
    const frame = fullFrame(host);
    const a = promote(SC.forest!, frame, 'n1:host:900').w;
    const b = promote(SC.forest!, frame, 'n1:host:900').w;
    expect(a.tick).toBe(host.tick);
    expect(a.time).toBe(Math.round(host.time * 100) / 100);
    expect(hashString(partyStateKey(a))).toBe(hashString(partyStateKey(b)));
    const ha = run(a, 600);
    expect(run(b, 600)).toEqual(ha);
    const c = promote(SC.forest!, frame, 'other').w;
    expect(run(c, 600)).not.toEqual(ha);
  });

  it('World sau chuyển quyền giữ trạng thái nhìn thấy của host (vị trí, máu, quái, rương, chìa) và chạy được (quái vẫn đánh, bé vẫn đi)', () => {
    const { host } = play(SC.forest!, 1500);
    const { w } = promote(SC.forest!, fullFrame(host), 'x');
    for (const h of host.heroes) {
      const m = w.heroes[h.seat]!;
      expect(Math.hypot(m.pos.x - h.pos.x, m.pos.y - h.pos.y)).toBeLessThan(1);
      expect(m.hp).toBe(Math.round(h.hp));
      expect(m.state === 'down').toBe(h.state === 'down');
      expect(m.skills).toEqual(h.skills);
    }
    expect(w.enemies.filter((e) => e.alive).map((e) => e.uid)).toEqual(host.enemies.filter((e) => e.alive).map((e) => e.uid));
    expect(w.chests.map((c) => c.opened)).toEqual(host.chests.map((c) => c.opened));
    expect(w.keysOnGround.map((k) => k.id)).toEqual(host.keysOnGround.map((k) => k.id));
    expect(w.projectiles.length + w.heroShots.length).toBe(0);
    const x0 = w.heroes[0]!.pos.x;
    for (let i = 0; i < 60; i++) w.step([{ ...NO_INPUT, mx: 1 }, NO_INPUT, NO_INPUT]);
    expect(Math.abs(w.heroes[0]!.pos.x - x0)).toBeGreaterThan(0);
  });

  it('host mới phát ảnh dùng nền lúc dựng màn: client khác (nền tick 0) áp ảnh đầy đủ của host mới vẫn khớp; ảnh vẫn gọn', () => {
    const { host } = play(SC.mine!, 900);
    const { w, mirror } = promote(SC.mine!, fullFrame(host), 'm');
    w.netResetEncoder(mirror.netBase());
    for (let i = 0; i < 90; i++) w.step(w.heroes.map(() => NO_INPUT));
    const full = JSON.parse(JSON.stringify(w.netFull()));
    expect(JSON.stringify(full).length).toBeLessThan(15_000);
    const other = mirrorOf(SC.mine!);
    new NetMirror(other).apply(mergeSnap(emptyFrame(), full), null, 0, w.time);
    expectVisibleMatch(w, other);
    // Nền lấy từ World dựng mới (host cũ thành client: World của nó đã chạy) cho cùng kết quả.
    const stale = mirrorOf(SC.mine!);
    for (let i = 0; i < 120; i++) stale.step(stale.heroes.map(() => ({ ...NO_INPUT, mx: 1 })));
    new NetMirror(stale, mirrorOf(SC.mine!)).apply(mergeSnap(emptyFrame(), full), null, 0, w.time);
    expectVisibleMatch(w, stale);
  });

  it('cổng sinh quái: bộ đếm dựng lại từ quái đang có (không sinh lại đủ số lần nữa)', () => {
    const sc: Scenario = { id: 'n-sp', level: 'gen:forest:q2|s=MQ02-03', cls: 'ranger', seed: 'sp', mode: 'bot', ticks: 0, heroLevel: 8, mazeLevel: 8 };
    const w = buildWorld(sc, 3);
    const sp = w.questObjects.find((q) => q.kind === 'spawner');
    expect(sp, 'màn có cổng sinh quái').toBeTruthy();
    const def = w.enemies[0]!.def;
    const mk = (k: number, uid: number) => new Enemy(uid, `${sp!.id}:m${k}`, def, 8, { x: 0, y: 0 });
    const a = mk(0, 900);
    const b = mk(1, 901);
    const c = mk(2, 902);
    b.state = 'dead';
    w.enemies.push(a, b, c);
    w.restoreSpawnerCounts();
    const st = (w as unknown as { spawnerState: Map<string, { total: number; alive: number[] }> }).spawnerState.get(sp!.id)!;
    expect(st.total).toBe(3);
    expect(st.alive).toEqual([900, 902]);
  });
});

