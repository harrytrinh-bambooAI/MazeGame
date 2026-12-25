// Đòn riêng quái vùng 2–5: báo trước ≥ 0,9 s bằng vùng cam rồi mới trúng; không sát thương khi chạm; quái hỗ trợ không đánh;
// tinh anh biến hình ở 50% máu; bot vẫn hoàn thành mê cung từng vùng.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { bossArena } from './bossArenas';
import { Bot } from './bot';
import { Enemy } from './enemy';
import { MIN_TELEGRAPH_MS } from './enemyAttacks';
import { MIST_ID, type MistInstance } from './mechanisms/mist';
import { resolveLevel } from './resolveLevel';
import { Grid, Tile } from './grid';
import { World } from './world';

const content = getContent();
const NEW = ['golem_dam', 'tinh_the', 'nam_lao', 'nam_bao_tu', 'linh_cot', 'phao_banh_rang', 'long_giap', 'long_phun', 'long_vuot'] as const;
const STILL = { mx: 0, my: 0, attack: false, interact: false };

/** Phòng boss của vùng (phòng rộng) bỏ boss → sân thử quái. */
function yard(region: string, fogR = 0) {
  const lvl = content.regionById.get(region)!.levelRange![1];
  const a = bossArena(region, lvl)!;
  a.level.spawns = a.level.spawns.filter((s) => s.kind !== 'boss');
  // fogR > 0: phủ một mảng sương bán kính fogR ô quanh chỗ Bé (mechanism `mist`) — sân thử tinh anh Ảo Sương.
  if (fogR > 0) {
    const hs = a.level.spawns.find((s) => s.kind === 'hero')!;
    a.level.spawns.push({ id: 'fog-yard', kind: 'fog', tx: hs.tx, ty: hs.ty, data: { r: fogR } });
  }
  const w = new World(a.level, content, { seed: 'y', heroStats: baseStats(content.classes.get('guardian')!, content.progression, lvl) });
  w.enemies.length = 0;
  return w;
}

function spawnNear(w: World, id: string, dx: number, dy = 0): Enemy {
  const h = w.hero;
  // Ô nền thoáng gần (dx, dy) nhất, nhìn thấy người chơi (phòng boss có cột).
  const hx = Grid.tileOf(h.pos.x);
  const hy = Grid.tileOf(h.pos.y);
  let best: [number, number] = [hx + dx, hy + dy];
  let bestD = Infinity;
  for (let y = 0; y < w.grid.h; y++)
    for (let x = 0; x < w.grid.w; x++) {
      if (w.grid.isSolid(x, y) || (x === hx && y === hy) || !w.grid.lineOfSight(h.pos.x, h.pos.y, x * 64 + 32, y * 64 + 32)) continue;
      const d = Math.hypot(x - hx - dx, y - hy - dy);
      if (d < bestD && w.enemies.every((o) => Grid.tileOf(o.pos.x) !== x || Grid.tileOf(o.pos.y) !== y)) [bestD, best] = [d, [x, y]];
    }
  const e = w.spawnEnemy(id, best[0], best[1]);
  e.aggro = true;
  return e;
}

describe('đòn riêng quái vùng 2–5', () => {
  it('mọi quái vùng 2–5 dùng hành vi đã đăng ký, đòn mới báo trước ≥ 0,9 s', () => {
    for (const id of NEW) {
      const d = content.enemies.get(id)!;
      expect(['slam', 'saw', 'fan', 'rivet', 'lob', 'burrow', 'dive', 'beam', 'moon_orb', 'claw_pounce']).toContain(d.behavior);
      expect(d.attack.telegraphMs).toBeGreaterThanOrEqual(MIN_TELEGRAPH_MS);
    }
    const supports = [...content.enemies.values()].filter((d) => d.role === 'support');
    expect(supports.map((d) => d.regionId).sort()).toEqual(['crystal_mine', 'gear_citadel', 'mist_swamp', 'sun_moon_castle']);
  });

  it.each(NEW)('%s: vùng cam hiện ≥ 0,9 s trước khi trúng, đứng yên thì trúng', (id) => {
    const d = content.enemies.get(id)!;
    const w = yard(d.regionId);
    const e = spawnNear(w, id, 2);
    let warnAt = -1;
    let hurtAt = -1;
    for (let i = 0; i < 60 * 12 && hurtAt < 0; i++) {
      w.step(STILL);
      for (const ev of w.drainEvents()) {
        if (ev.type === 'telegraph' && ev.uid === e.uid && warnAt < 0) warnAt = w.time;
        if (ev.type === 'heroHurt' && hurtAt < 0) hurtAt = w.time;
      }
    }
    expect(warnAt).toBeGreaterThanOrEqual(0);
    expect(hurtAt).toBeGreaterThan(0);
    expect(hurtAt - warnAt).toBeGreaterThanOrEqual(MIN_TELEGRAPH_MS - 20);
  });

  it('chui đất / bay lên: không trúng đòn lúc ẩn, trồi lên đúng vòng cam', () => {
    const w = yard('mist_swamp');
    const e = spawnNear(w, 'nam_lao', 3);
    let hid = false;
    for (let i = 0; i < 60 * 3 && !hid; i++) {
      w.step(STILL);
      hid = e.hidden;
    }
    expect(hid).toBe(true);
    const hp = e.hp;
    w.hitEnemy(e, 999, w.hero.pos, 0, 0);
    expect(e.hp).toBe(hp);
    expect(w.inDanger(w.hero.pos)).toBe(true);
  });

  it('Trụ Cộng Hưởng phủ khiên 1 đòn; trụ bị hạ → khiên vỡ', () => {
    const w = yard('crystal_mine');
    const g = spawnNear(w, 'golem_khien', 4);
    const t = spawnNear(w, 'tru_cong_huong', 5);
    for (let i = 0; i < 60 * 4 && g.ward === 0; i++) w.step(STILL);
    expect(g.ward).toBe(1);
    expect(g.wardBy).toBe(t.uid);
    const hp = g.hp;
    w.hitEnemy(g, 50, { x: g.pos.x - g.facing.x * 50, y: g.pos.y - g.facing.y * 50 }, 0, 0);
    expect(g.ward).toBe(0);
    expect(g.hp).toBe(hp);
    // Phủ lại rồi hạ trụ → khiên vỡ theo.
    g.ward = 1;
    g.wardBy = t.uid;
    w.hitEnemy(t, 99999, t.pos, 0, 0);
    expect(t.alive).toBe(false);
    expect(g.ward).toBe(0);
  });

  it('Nấm Đèn hồi máu đồng đội trong vòng; quái hỗ trợ không gây sát thương', () => {
    const w = yard('mist_swamp');
    const n = spawnNear(w, 'nam_dam', 4);
    spawnNear(w, 'nam_den', 5);
    n.hp = Math.round(n.maxHp * 0.3);
    const before = n.hp;
    w.hero.pos.x -= 64 * 3; // xa khiên để không bị húc
    for (let i = 0; i < 60 * 4; i++) w.step(STILL);
    expect(n.hp).toBeGreaterThan(before);
  });

  it('Thợ Vặn Ốc nối tia sửa chữa hồi máu 1 đồng đội', () => {
    const w = yard('gear_citadel');
    const k = spawnNear(w, 'linh_khien', 4);
    const t = spawnNear(w, 'tho_van_oc', 6);
    k.hp = Math.round(k.maxHp * 0.3);
    const before = k.hp;
    let linked = false;
    for (let i = 0; i < 60 * 5; i++) {
      w.step(STILL);
      linked ||= t.linkUid === k.uid;
    }
    expect(linked).toBe(true);
    expect(k.hp).toBeGreaterThan(before);
  });

  it('tinh anh biến hình ở 50% máu (bất tử lúc biến hình), sau đó ra đòn dày hơn', () => {
    const w = yard('crystal_mine');
    const elite = new Enemy(99, 'elite', content.enemies.get('golem_dam')!, 20, { x: w.hero.pos.x + 256, y: w.hero.pos.y }, true);
    elite.aggro = true;
    w.enemies.push(elite);
    elite.hp = Math.floor(elite.maxHp * 0.45);
    w.step(STILL);
    expect(elite.state).toBe('transform');
    expect(elite.transformed).toBe(true);
    const hp = elite.hp;
    w.hitEnemy(elite, 50, w.hero.pos, 0, 0);
    expect(elite.hp).toBe(hp);
    expect(elite.cdMul).toBeLessThan(1);
  });
});

// ---------------------------------------------------------------- Lô 3 (Docs/qa/AUTOMATION-PLAN.md): đòn quái báo trước Mỏ + Đầm
// Số theo AC-M4.md v1.02 (PD-403: Tinh Thể báo 1,0 s; Nấm Búa Thép = Nấm Lao Sương báo 1,2 s / nghỉ 2,0 s / bán kính 1,2 ô).
// `it.fails` + BUG? = game chưa khớp AC (không sửa game ở đây).

type Ev = ReturnType<World['drainEvents']>[number];
const FRAME = 1000 / 60;

/** Chạy tới khi `stop` đúng (hoặc hết `ms`); trả mọi sự kiện kèm thời điểm. */
function runUntil(w: World, ms: number, stop: (ev: Ev) => boolean = () => false): { ev: Ev; t: number }[] {
  const out: { ev: Ev; t: number }[] = [];
  for (let t = 0; t < ms; t += FRAME) {
    w.step(STILL);
    let done = false;
    for (const ev of w.drainEvents()) {
      out.push({ ev, t: w.time });
      done ||= stop(ev);
    }
    if (done) break;
  }
  return out;
}

const isAttackOf = (e: Enemy) => (ev: Ev) => ev.type === 'enemyAttack' && ev.uid === e.uid;

/** Tinh anh (2,2× máu) đặt cách người chơi 4 ô, đã ≤ 50% máu → bước kế tiếp biến hình. */
function eliteAtHalf(w: World, id: string): Enemy {
  const elite = new Enemy(99, 'elite', content.enemies.get(id)!, 20, { x: w.hero.pos.x + 256, y: w.hero.pos.y }, true);
  elite.aggro = true;
  w.enemies.push(elite);
  elite.hp = Math.floor(elite.maxHp * 0.45);
  return elite;
}

/** Tinh anh ở ≤ 50% máu cách Bé 4 ô cùng hàng, trên sàn trống (không cột chắn) → đo đòn hàng gai. */
function openElite(w: World, id: string): Enemy {
  const e = openShooter(w);
  w.enemies.length = 0;
  const elite = new Enemy(99, 'elite', content.enemies.get(id)!, 20, { x: e.pos.x - 64, y: e.pos.y }, true);
  elite.aggro = true;
  w.enemies.push(elite);
  elite.hp = Math.floor(elite.maxHp * 0.45);
  return elite;
}

/** Tinh Thể cách Bé đúng 5 ô cùng hàng, trên khoảng sàn trống (5 ô ngang × ±2 hàng) để đo quạt mảnh. */
function openShooter(w: World): Enemy {
  const free = (x: number, y: number) => !w.grid.isSolid(x, y);
  for (let y = 2; y < w.grid.h - 2; y++)
    for (let x = 1; x < w.grid.w - 7; x++) {
      let ok = true;
      for (let dx = -1; dx <= 6 && ok; dx++) for (let dy = -2; dy <= 2 && ok; dy++) ok = free(x + dx, y + dy);
      if (!ok) continue;
      w.hero.pos = { x: x * 64 + 32, y: y * 64 + 32 };
      w.hero.prev = { ...w.hero.pos };
      const e = w.spawnEnemy('tinh_the', x + 5, y);
      e.aggro = true;
      return e;
    }
  throw new Error('không có khoảng sàn trống');
}

describe('Lô 3 · đòn quái báo trước Mỏ + Đầm', () => {
  it('TC-M4MINE-08-2: Golem Đấm Thạch nện xong cắm đất bất động đúng 1,0 s, đánh trúng bình thường', () => {
    const w = yard('crystal_mine');
    const e = spawnNear(w, 'golem_dam', 1);
    runUntil(w, 6000, isAttackOf(e));
    expect(e.state).toBe('recover');
    const t0 = w.time;
    const pos = { ...e.pos };
    while (e.state === 'recover' && w.time - t0 < 3000) {
      w.step(STILL);
      w.drainEvents();
      if (e.state === 'recover') expect(e.pos).toEqual(pos); // bất động suốt lúc cắm đất
    }
    expect(w.time - t0).toBeGreaterThanOrEqual(1000 - FRAME);
    expect(w.time - t0).toBeLessThanOrEqual(1000 + FRAME);
    // Đánh ngay sau cú nện: sát thương tính bình thường (> 0, không bị chặn).
    const w2 = yard('crystal_mine');
    const e2 = spawnNear(w2, 'golem_dam', 1);
    runUntil(w2, 6000, isAttackOf(e2));
    expect(e2.state).toBe('recover');
    const hp = e2.hp;
    w2.hitEnemy(e2, 60, w2.hero.pos, 0, 0);
    const evs = w2.drainEvents();
    expect(evs.some((ev) => ev.type === 'blocked')).toBe(false);
    expect(e2.hp).toBeLessThan(hp);
  });

  it('TC-M4MINE-09-1: Tinh Thể chiếu 3 đường ngắm 1,0 s (±0,05) rồi phóng 3 mảnh theo quạt hẹp', () => {
    const w = yard('crystal_mine');
    const e = openShooter(w);
    const evs = runUntil(w, 8000, isAttackOf(e));
    const lanes = evs.filter((x) => x.ev.type === 'telegraph' && x.ev.uid === e.uid);
    expect(lanes.length).toBe(3);
    for (const l of lanes) {
      const ev = l.ev as Extract<Ev, { type: 'telegraph' }>;
      expect(ev.shape.type).toBe('lane');
      expect(ev.durationMs).toBeGreaterThanOrEqual(950);
      expect(ev.durationMs).toBeLessThanOrEqual(1050);
      expect(ev.durationMs).toBeGreaterThanOrEqual(MIN_TELEGRAPH_MS);
    }
    const fireAt = evs[evs.length - 1]!.t;
    expect(fireAt - lanes[0]!.t).toBeGreaterThanOrEqual(950 - FRAME);
    expect(fireAt - lanes[0]!.t).toBeLessThanOrEqual(1050 + FRAME);
    // 3 mảnh cùng lúc, quạt hẹp (lệch nhau ≤ 20°).
    const shards = w.projectiles.filter((p) => p.ownerUid === e.uid);
    expect(shards.length).toBe(3);
    const ang = shards.map((p) => (Math.atan2(p.vel.y, p.vel.x) * 180) / Math.PI).sort((a, b) => a - b);
    const spread = (x: number) => ((x % 360) + 540) % 360 - 180;
    expect(Math.abs(spread(ang[2]! - ang[0]!))).toBeLessThanOrEqual(40);
    expect(Math.abs(spread(ang[1]! - ang[0]!))).toBeGreaterThan(5);
  });

  it('TC-M4MINE-09-2: mảnh pha lê không xuyên tường (cột chắn giữa quái và Bé)', () => {
    const w = yard('crystal_mine');
    const e = openShooter(w);
    const lanes = runUntil(w, 8000, (ev) => ev.type === 'telegraph' && ev.uid === e.uid);
    expect(lanes.length).toBeGreaterThan(0);
    w.drainEvents();
    // Dựng cột đá cách quái 2 ô trên cả 3 đường ngắm (quạt ±16°).
    const base = Math.atan2(w.hero.pos.y - e.pos.y, w.hero.pos.x - e.pos.x);
    for (const deg of [-20, -16, -8, 0, 8, 16, 20]) {
      const a = base + (deg * Math.PI) / 180;
      const tx = Grid.tileOf(e.pos.x + Math.cos(a) * 64 * 2);
      const ty = Grid.tileOf(e.pos.y + Math.sin(a) * 64 * 2);
      w.grid.set(tx, ty, Tile.Wall);
    }
    const evs = runUntil(w, 2500);
    expect(evs.some((x) => x.ev.type === 'projectileFired')).toBe(true);
    const gone = evs.filter((x) => x.ev.type === 'projectileGone').map((x) => x.ev as Extract<Ev, { type: 'projectileGone' }>);
    expect(gone.length).toBeGreaterThanOrEqual(3);
    for (const g of gone) {
      expect(g.hitHero).toBe(false);
      expect(Math.hypot(g.x - e.pos.x, g.y - e.pos.y)).toBeLessThan(64 * 3); // vỡ ở cột, không bay qua
    }
    expect(evs.some((x) => x.ev.type === 'heroHurt')).toBe(false);
  });

  it('TC-M4MINE-09-2: Bé đứng giữa 2 đường ngắm thì 3 mảnh bay sượt qua, không trúng', () => {
    const w = yard('crystal_mine');
    const e = openShooter(w);
    runUntil(w, 8000, (ev) => ev.type === 'telegraph' && ev.uid === e.uid);
    w.drainEvents();
    // Lùi vào khe giữa đường giữa và đường lệch 16° (xoay 8° quanh quái, giữ khoảng cách).
    const d = Math.hypot(w.hero.pos.x - e.pos.x, w.hero.pos.y - e.pos.y);
    const a = Math.atan2(w.hero.pos.y - e.pos.y, w.hero.pos.x - e.pos.x) + (8 * Math.PI) / 180;
    const spot = { x: e.pos.x + Math.cos(a) * d, y: e.pos.y + Math.sin(a) * d };
    expect(w.grid.isSolid(Grid.tileOf(spot.x), Grid.tileOf(spot.y))).toBe(false);
    w.hero.pos = { ...spot };
    w.hero.prev = { ...spot };
    const evs = runUntil(w, 2400);
    expect(evs.filter((x) => x.ev.type === 'projectileFired').length).toBe(3);
    expect(evs.some((x) => x.ev.type === 'heroHurt')).toBe(false);
  });

  it('TC-M4MINE-12-1: tinh anh Mỏ biến hình bất tử, xong biến hình lộ lõi (đánh trúng)', () => {
    const w = yard('crystal_mine');
    const elite = eliteAtHalf(w, 'golem_dam');
    w.step(STILL);
    expect(elite.state).toBe('transform');
    const hp = elite.hp;
    w.hitEnemy(elite, 60, w.hero.pos, 0, 0);
    expect(elite.hp).toBe(hp); // bất tử lúc biến hình
    while (elite.state === 'transform') w.step(STILL);
    w.drainEvents();
    w.hitEnemy(elite, 60, w.hero.pos, 0, 0);
    expect(elite.hp).toBeLessThan(hp); // lõi lộ: trúng đòn
  });

  // US-M4MINE-12: tinh anh riêng `golem_thach_anh` (hành vi `quartz`, sim/enemies/mine.ts).
  it('TC-M4MINE-12-1: Golem Thạch Anh Tím biến hình tách 4 mảnh vỏ, bất tử lúc biến hình, xong lộ lõi (đánh trúng)', () => {
    const w = yard('crystal_mine');
    const elite = eliteAtHalf(w, 'golem_thach_anh');
    w.step(STILL);
    expect(elite.state).toBe('transform');
    const hp = elite.hp;
    w.hitEnemy(elite, 60, w.hero.pos, 0, 0);
    expect(elite.hp).toBe(hp); // bất tử lúc biến hình
    const evs = w.drainEvents().map((ev) => ({ ev, t: w.time }));
    while (elite.state === 'transform') {
      w.step(STILL);
      for (const ev of w.drainEvents()) evs.push({ ev, t: w.time });
    }
    const shells = evs.filter((x) => x.ev.type === 'enemyFx' && x.ev.uid === elite.uid && /shell/.test(x.ev.fx));
    expect(shells.length).toBe(4);
    w.hitEnemy(elite, 60, w.hero.pos, 0, 0);
    expect(elite.hp).toBeLessThan(hp); // lõi lộ: trúng đòn
  });

  it('TC-M4MINE-12-2: sau biến hình nạp 1,0 s rồi mọc hàng gai 3,0 s chặn đạn', () => {
    const w = yard('crystal_mine');
    const elite = openElite(w, 'golem_thach_anh');
    const evs = runUntil(w, 8000);
    const spikes = evs.filter((x) => x.ev.type === 'enemyFx' && x.ev.uid === elite.uid && /spike/.test(x.ev.fx));
    expect(spikes.length).toBeGreaterThan(0);
    expect((spikes[0]!.ev as Extract<Ev, { type: 'enemyFx' }>).ms).toBe(3000);
  });

  it('TC-M4MINE-12-2: nạp 1,0 s với chuỗi ô cam về phía Bé, gai mọc dần (ô gần trước), mỗi gai đứng 3,0 s', () => {
    const w = yard('crystal_mine');
    const elite = openElite(w, 'golem_thach_anh');
    const evs = runUntil(w, 8000, (ev) => ev.type === 'enemyFx' && ev.uid === elite.uid && ev.fx === 'quartz_charge');
    const charge = evs.find((x) => x.ev.type === 'enemyFx' && x.ev.fx === 'quartz_charge')!;
    expect((charge.ev as Extract<Ev, { type: 'enemyFx' }>).ms).toBe(1000);
    const orange = evs.filter((x) => x.t === charge.t && x.ev.type === 'telegraph' && x.ev.uid === elite.uid).map((x) => x.ev as Extract<Ev, { type: 'telegraph' }>);
    expect(orange.length).toBeGreaterThanOrEqual(2);
    for (const o of orange) expect(o.durationMs).toBeGreaterThanOrEqual(1000);
    // Ô cam đi từ quái về phía Bé (càng xa quái càng gần Bé).
    const dHero = orange.map((o) => Math.hypot(o.shape.from.x - w.hero.pos.x, o.shape.from.y - w.hero.pos.y));
    for (let i = 1; i < dHero.length; i++) expect(dHero[i]!).toBeLessThan(dHero[i - 1]!);
    const after = runUntil(w, 3000);
    const rise = after.filter((x) => x.ev.type === 'enemyFx' && x.ev.uid === elite.uid && x.ev.fx === 'quartz_spike');
    expect(rise.length).toBe(orange.length);
    expect(rise[0]!.t - charge.t).toBeGreaterThanOrEqual(1000 - FRAME);
    expect(rise[0]!.t - charge.t).toBeLessThanOrEqual(1000 + FRAME);
    expect(rise[rise.length - 1]!.t).toBeGreaterThan(rise[0]!.t); // mọc dần
    for (const r of rise) expect((r.ev as Extract<Ev, { type: 'enemyFx' }>).ms).toBe(3000);
    const spike = w.barriers.filter((b) => b.fx === 'spike');
    expect(spike.length).toBe(orange.length);
    for (const b of spike) expect(b.until - rise[0]!.t).toBeLessThanOrEqual(3000 + (rise[rise.length - 1]!.t - rise[0]!.t) + FRAME);
  });

  it('TC-M4MINE-12-2: gai chặn đạn (mảnh pha lê bay vào gai thì vỡ), hết 3,0 s gai biến mất', () => {
    const w = yard('crystal_mine');
    const elite = openElite(w, 'golem_thach_anh');
    runUntil(w, 8000, (ev) => ev.type === 'enemyFx' && ev.uid === elite.uid && ev.fx === 'quartz_spike');
    const bar = w.barriers.find((b) => b.fx === 'spike')!;
    expect(bar).toBeDefined();
    // Mảnh pha lê bay xuyên qua thân gai (vuông góc với gai) → bị chặn.
    const mid = { x: (bar.a.x + bar.b.x) / 2, y: (bar.a.y + bar.b.y) / 2 };
    const n = { x: -(bar.b.y - bar.a.y), y: bar.b.x - bar.a.x };
    const nl = Math.hypot(n.x, n.y);
    const p = { x: mid.x - (n.x / nl) * 40, y: mid.y - (n.y / nl) * 40 };
    const q = { x: mid.x + (n.x / nl) * 40, y: mid.y + (n.y / nl) * 40 };
    expect(w.barrierBetween(p, q, () => true, 8)).toBe(bar);
    // Đòn bay ngang qua gai vào Bé cũng bị chặn (nấp sau gai).
    w.hero.pos = { ...q };
    w.hero.prev = { ...q };
    w.hero.iframesUntil = 0;
    const hp = w.hero.hp;
    w.damageHero(50, p, 0);
    expect(w.hero.hp).toBe(hp);
    // Đối chứng: cùng đòn từ phía Bé (không cắt gai) thì trúng.
    w.damageHero(50, { x: q.x + (n.x / nl) * 20, y: q.y + (n.y / nl) * 20 }, 0);
    expect(w.hero.hp).toBeLessThan(hp);
    runUntil(w, 3200);
    expect(w.barriers.some((b) => b.fx === 'spike' && b.id === bar.id)).toBe(false);
  });

  it('TC-M4SWAMP-09-1: Nấm Búa Thép (Nấm Lao Sương) báo 1,2 s (±0,05), vùng tròn cam bán kính 1,2 ô rồi đập', () => {
    const w = yard('mist_swamp');
    const e = spawnNear(w, 'nam_lao', 3);
    const evs = runUntil(w, 8000, (ev) => ev.type === 'heroHurt');
    const tel = evs.find((x) => x.ev.type === 'telegraph' && x.ev.uid === e.uid)!;
    expect(tel).toBeDefined();
    const ev = tel.ev as Extract<Ev, { type: 'telegraph' }>;
    expect(ev.shape.type).toBe('circle');
    expect((ev.shape as { radius: number }).radius).toBeCloseTo(1.2 * 64, 5);
    expect(ev.durationMs).toBeGreaterThanOrEqual(1150);
    expect(ev.durationMs).toBeLessThanOrEqual(1250);
    const hit = evs.find((x) => x.ev.type === 'enemyAttack' && x.ev.uid === e.uid)!;
    expect(hit.t - tel.t).toBeGreaterThanOrEqual(1150 - FRAME);
    expect(hit.t - tel.t).toBeLessThanOrEqual(1250 + FRAME);
    expect(evs.some((x) => x.ev.type === 'heroHurt')).toBe(true); // đứng yên trong vùng thì trúng
  });

  it('TC-M4SWAMP-09-2: búa cắm đất nghỉ 2,0 s sau cú đập, bất động và đánh được', () => {
    const w = yard('mist_swamp');
    const e = spawnNear(w, 'nam_lao', 3);
    runUntil(w, 8000, isAttackOf(e));
    expect(e.state).toBe('recover');
    expect(e.targetable).toBe(true);
    const t0 = w.time;
    const pos = { ...e.pos };
    while (e.state === 'recover' && w.time - t0 < 4000) {
      w.step(STILL);
      w.drainEvents();
      if (e.state === 'recover') expect(e.pos).toEqual(pos);
    }
    expect(w.time - t0).toBeGreaterThanOrEqual(2000 - FRAME);
    expect(w.time - t0).toBeLessThanOrEqual(2000 + FRAME);
    const w2 = yard('mist_swamp');
    const e2 = spawnNear(w2, 'nam_lao', 3);
    runUntil(w2, 8000, isAttackOf(e2));
    const hp = e2.hp;
    w2.hitEnemy(e2, 60, w2.hero.pos, 0, 0);
    expect(e2.hp).toBeLessThan(hp);
  });

  // AC-M4SWAMP-10-1 (PD-412: 1,0 s): nòng sáng hồng suốt lúc nạp, rồi bắn quả bào tử `spore` bay chậm theo đường thẳng đã báo.
  it('TC-M4SWAMP-10-1: Nấm Pháo Bào Tử nạp 1,0 s (±0,05, nòng sáng hồng) rồi bắn quả bào tử bay chậm theo dải đã báo', () => {
    const w = yard('mist_swamp');
    const e = spawnNear(w, 'nam_bao_tu', 4);
    const evs = runUntil(w, 8000, isAttackOf(e));
    const tel = evs.find((x) => x.ev.type === 'telegraph' && x.ev.uid === e.uid)!;
    const tev = tel.ev as Extract<Ev, { type: 'telegraph' }>;
    expect(tev.shape.type).toBe('lane');
    expect(tev.durationMs).toBeGreaterThanOrEqual(950);
    expect(tev.durationMs).toBeLessThanOrEqual(1050);
    const charge = evs.find((x) => x.ev.type === 'enemyFx' && x.ev.uid === e.uid && x.ev.fx === 'spore_charge')!;
    expect(charge).toBeDefined();
    expect((charge.ev as Extract<Ev, { type: 'enemyFx' }>).ms).toBe(tev.durationMs);
    const hit = evs.find((x) => x.ev.type === 'enemyAttack' && x.ev.uid === e.uid)!;
    expect(hit.t - tel.t).toBeGreaterThanOrEqual(1000 - FRAME);
    expect(hit.t - tel.t).toBeLessThanOrEqual(1000 + FRAME);
    // Đạn bay (không rơi thẳng chỗ Bé), chậm hơn đạn thường 200 px/s, không để mây làm chậm.
    const sp = w.projectiles.find((p) => p.ownerUid === e.uid)!;
    expect(sp).toBeDefined();
    expect(sp.fx).toBe('spore');
    expect(Math.hypot(sp.vel.x, sp.vel.y)).toBeLessThan(200);
    expect(w.heroSlowZones.length).toBe(0);
    const d0 = Math.hypot(sp.pos.x - w.hero.pos.x, sp.pos.y - w.hero.pos.y);
    runUntil(w, 100);
    const d1 = Math.hypot(sp.pos.x - w.hero.pos.x, sp.pos.y - w.hero.pos.y);
    expect(d1).toBeLessThan(d0); // bay về phía Bé
  });

  // AC-M4SWAMP-10-2: bào tử chạm tường vỡ 6 hạt, không để vũng.
  it('TC-M4SWAMP-10-2: bào tử chạm tường vỡ 6 hạt, không để vũng', () => {
    const w = yard('mist_swamp');
    const e = spawnNear(w, 'nam_bao_tu', 4);
    runUntil(w, 8000, isAttackOf(e));
    const sp = w.projectiles.find((p) => p.ownerUid === e.uid)!;
    expect(sp).toBeDefined();
    // Bé bước ngang khỏi đường bay → quả bào tử bay tiếp tới tường.
    const n = { x: -sp.vel.y, y: sp.vel.x };
    const nl = Math.hypot(n.x, n.y);
    w.hero.pos = { x: w.hero.pos.x + (n.x / nl) * 96, y: w.hero.pos.y + (n.y / nl) * 96 };
    w.hero.prev = { ...w.hero.pos };
    const evs = runUntil(w, 8000, (ev) => ev.type === 'projectileGone' && ev.id === sp.id);
    const gone = evs.find((x) => x.ev.type === 'projectileGone' && x.ev.id === sp.id)!.ev as Extract<Ev, { type: 'projectileGone' }>;
    expect(gone.hitHero).toBe(false);
    const g = w.grid;
    const fwd = { x: gone.x + (sp.vel.x / Math.hypot(sp.vel.x, sp.vel.y)) * 16, y: gone.y + (sp.vel.y / Math.hypot(sp.vel.x, sp.vel.y)) * 16 };
    expect(g.blocksSight(Math.floor(fwd.x / 64), Math.floor(fwd.y / 64)) || g.blocksSight(Math.floor(gone.x / 64), Math.floor(gone.y / 64))).toBe(true); // tắt ở tường
    const burst = evs.filter((x) => x.ev.type === 'enemyFx' && x.ev.uid === e.uid && x.ev.fx === 'spore_burst');
    expect(burst.length).toBe(6);
    expect(w.heroSlowZones.length).toBe(0);
    expect(evs.some((x) => x.ev.type === 'enemyFx' && x.ev.fx === 'spore_cloud')).toBe(false);
  });

  it('TC-M4SWAMP-12-2: hạ Nấm Đèn thì vòng hồi biến mất (không hồi nữa), nấm đèn không gây sát thương', () => {
    const w = yard('mist_swamp');
    const n = spawnNear(w, 'nam_dam', 4);
    const lamp = spawnNear(w, 'nam_den', 5);
    n.hp = Math.round(n.maxHp * 0.3);
    w.hero.pos.x -= 64 * 3;
    // Chờ đèn bắt đầu nạp (sáng dần) rồi hạ nó.
    const charge = runUntil(w, 4000, (ev) => ev.type === 'enemyFx' && ev.uid === lamp.uid && ev.fx === 'heal_charge');
    expect(charge.some((x) => x.ev.type === 'enemyFx' && x.ev.fx === 'heal_charge')).toBe(true);
    w.hitEnemy(lamp, 99999, lamp.pos, 0, 0);
    expect(lamp.alive).toBe(false);
    const hp = n.hp;
    const evs = runUntil(w, 8000);
    expect(evs.some((x) => x.ev.type === 'enemyFx' && x.ev.uid === lamp.uid)).toBe(false); // không còn vòng hồi
    expect(n.hp).toBeLessThanOrEqual(hp);
    expect(content.enemies.get('nam_den')!.role).toBe('support');
    expect(evs.some((x) => x.ev.type === 'telegraph' && x.ev.uid === lamp.uid)).toBe(false);
  });

  it('TC-M4SWAMP-13-1: tinh anh Nấm Ảo Sương (tinh anh Nấm Lao Sương) ẩn trong sương thì không trúng đòn', () => {
    const w = yard('mist_swamp', 6);
    const e = new Enemy(98, 'elite', content.enemies.get('nam_lao')!, 25, { x: w.hero.pos.x + 192, y: w.hero.pos.y }, true);
    e.aggro = true;
    w.enemies.push(e);
    let hid = false;
    for (let i = 0; i < 60 * 4 && !hid; i++) {
      w.step(STILL);
      hid = e.hidden;
    }
    expect(hid).toBe(true);
    expect(e.targetable).toBe(false);
    const hp = e.hp;
    w.hitEnemy(e, 999, w.hero.pos, 0, 0);
    expect(e.hp).toBe(hp);
  });

  // AC-M4SWAMP-13-1 (PD-414: 1,2 s): vòng hồng–cam hiện đúng chỗ trồi 1,2 s trước khi trồi.
  it('TC-M4SWAMP-13-1: vòng hồng–cam chỗ trồi hiện 1,2 s (±0,05) trước khi Ảo Sương trồi lên', () => {
    const w = yard('mist_swamp', 6);
    const e = new Enemy(98, 'elite', content.enemies.get('nam_lao')!, 25, { x: w.hero.pos.x + 192, y: w.hero.pos.y }, true);
    e.aggro = true;
    w.enemies.push(e);
    const evs = runUntil(w, 8000, isAttackOf(e));
    const tel = evs.find((x) => x.ev.type === 'telegraph' && x.ev.uid === e.uid)!;
    const hit = evs.find((x) => x.ev.type === 'enemyAttack' && x.ev.uid === e.uid)!;
    expect(evs.some((x) => x.ev.type === 'enemyFx' && x.ev.uid === e.uid && x.ev.fx === 'burrow')).toBe(true);
    const shape = (tel.ev as Extract<Ev, { type: 'telegraph' }>).shape as { type: string; from: { x: number; y: number } };
    expect(shape.type).toBe('circle');
    expect(Math.hypot(shape.from.x - e.pos.x, shape.from.y - e.pos.y)).toBeLessThan(33); // trồi đúng tâm vòng
    expect(hit.t - tel.t).toBeGreaterThanOrEqual(1150 - FRAME);
    expect(hit.t - tel.t).toBeLessThanOrEqual(1250 + FRAME);
  });

  it('TC-M4SWAMP-13-2: tinh anh trồi lên đứng thở 2,0 s, nhận sát thương bình thường', () => {
    const w = yard('mist_swamp', 6);
    const e = new Enemy(98, 'elite', content.enemies.get('nam_lao')!, 25, { x: w.hero.pos.x + 192, y: w.hero.pos.y }, true);
    e.aggro = true;
    w.enemies.push(e);
    runUntil(w, 8000, isAttackOf(e));
    expect(e.state).toBe('recover');
    expect(e.hidden).toBe(false);
    expect(e.stateUntil - e.stateSince).toBeCloseTo(2000, 6);
    const hp = e.hp;
    w.hitEnemy(e, 60, w.hero.pos, 0, 0);
    expect(e.hp).toBeLessThan(hp);
  });

  // AC-M4SWAMP-13-2: chỉ ẩn trong mảng sương; không có sương / sương đã bị đèn xua thì không ẩn, đập tại chỗ (vẫn báo vòng cam).
  it.each([
    ['không có sương', false],
    ['sương đã bị đèn xua', true],
  ] as const)('TC-M4SWAMP-13-2: %s thì Ảo Sương không ẩn được, vẫn báo vòng cam trước khi đập', (_n, fog) => {
    const w = yard('mist_swamp', fog ? 6 : 0);
    if (fog) {
      const m = w.mechs.find((x) => x.id === MIST_ID)!.inst as MistInstance;
      (m.cleared as Set<string>).add('fog-yard');
    } else expect(w.level.spawns.some((s) => s.kind === 'fog')).toBe(false);
    const e = new Enemy(98, 'elite', content.enemies.get('nam_lao')!, 25, { x: w.hero.pos.x + 192, y: w.hero.pos.y }, true);
    e.aggro = true;
    w.enemies.push(e);
    let hid = false;
    const evs: { ev: Ev; t: number }[] = [];
    for (let i = 0; i < 60 * 6; i++) {
      evs.push(...runUntil(w, FRAME));
      hid ||= e.hidden;
    }
    expect(hid).toBe(false);
    expect(evs.some((x) => x.ev.type === 'enemyFx' && x.ev.uid === e.uid && x.ev.fx === 'burrow')).toBe(false);
    // Đối chứng: cùng chỗ, còn sương thì ẩn.
    const w2 = yard('mist_swamp', 6);
    const e2 = new Enemy(98, 'elite', content.enemies.get('nam_lao')!, 25, { x: w2.hero.pos.x + 192, y: w2.hero.pos.y }, true);
    e2.aggro = true;
    w2.enemies.push(e2);
    let hid2 = false;
    for (let i = 0; i < 60 * 6 && !hid2; i++) {
      w2.step(STILL);
      hid2 = e2.hidden;
    }
    expect(hid2).toBe(true);
  });

  it('TC-M4SWAMP-13-2: không ẩn được thì Bé áp sát vẫn thấy vòng cam ≥ 0,9 s rồi mới bị đập', () => {
    const w = yard('mist_swamp');
    const e = new Enemy(98, 'elite', content.enemies.get('nam_lao')!, 25, { x: w.hero.pos.x + 64, y: w.hero.pos.y }, true);
    e.aggro = true;
    w.enemies.push(e);
    const evs = runUntil(w, 8000, isAttackOf(e));
    const tel = evs.find((x) => x.ev.type === 'telegraph' && x.ev.uid === e.uid)!;
    const hit = evs.find((x) => x.ev.type === 'enemyAttack' && x.ev.uid === e.uid)!;
    expect(tel).toBeDefined();
    expect(hit.t - tel.t).toBeGreaterThanOrEqual(MIN_TELEGRAPH_MS - FRAME);
    expect(e.hidden).toBe(false);
  });
});

describe.each(['crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'])('bot hoàn thành mê cung %s với quái mới', (region) => {
  it.each(['guardian', 'ranger', 'mage'] as const)('%s', (cls) => {
    const lvl = content.regionById.get(region)!.levelRange![0];
    const r = resolveLevel(content, `gen:${region}:ea${region === 'sun_moon_castle' ? '5' : ''}-${cls}`, lvl);
    // Chỉ số có đồ (như contracts.test): mê cung vùng sau không dành cho nhân vật cởi trần.
    // Lâu Đài (quái ×2,6×1,45, cuối game): đồ Huyền thoại = người chơi tham chiếu cấp 41+ (BALANCE §1; MQ06/08/10 tặng đồ Huyền thoại). Đồ vùng độ hiếm Tốt đúng cấp (Docs/balance/BALANCE.md — quái đã cân cho người chơi có đồ).
    const tier = region === 'sun_moon_castle' ? 'legendary' : 'uncommon';
    const w = new World(r.level, content, { seed: 'b', heroStats: referenceHeroStats(content, cls, lvl, tier), heroGear: referenceHeroGear(content, cls, lvl, { rarity: tier }) });
    if (cls === 'ranger') w.hero.weapon = 'bow';
    if (cls === 'mage') {
      w.hero.weapon = 'wand';
      w.hero.hasShield = true;
    }
    const bot = new Bot(w, { chests: false });
    let done = false;
    let downs = 0;
    for (let i = 0; i < 60 * 60 * 15 && !done; i++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) {
        if (e.type === 'exitReached') done = true;
        if (e.type === 'heroDown') downs++;
      }
    }
    console.log(`${region}/${cls}: ${(w.time / 60000).toFixed(1)} phút, bị hạ ${downs}`);
    expect(done).toBe(true);
    expect(downs).toBeLessThanOrEqual(3);
  }, 300_000);
});
