// US-RACE-07 · B2 🛤️ Xe mỏ tốc hành: đường cố định + hợp lệ, xe tự chạy về đích, đụng đá chỉ chậm (không mất máu), bóng ma tất định.
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { isShortRun, raceKey, raceKindOf, raceLevelId, raceMedal, RACE_TRACKS } from '@/domain/race';
import { Bot } from './bot';
import { GhostRecorder } from './ghost';
import { CART, CART_LANES, CARTRUN_ID, cartBaseSpeed, type CartRunInstance } from './mechanisms/cartrun';
import { generateRaceTrack } from './maze/race';
import { resolveLevel } from './resolveLevel';
import { validateLevel } from './validate';
import { NO_INPUT, type HeroInput } from './types';
import { World } from './world';

const content = getContent();
const MINE = 'crystal_mine';
const lvl = content.regionById.get(MINE)!.levelRange![0];
const ids = Array.from({ length: RACE_TRACKS }, (_, i) => raceLevelId(MINE, i + 1, 'cart'));

function makeWorld(levelId: string) {
  const r = resolveLevel(content, levelId, lvl);
  const w = new World(r.level, content, { seed: 's', heroStats: referenceHeroStats(content, 'guardian', Math.max(5, r.level.level)) });
  const cart = w.mechs.find((m) => m.id === CARTRUN_ID)!.inst as CartRunInstance;
  return { w, cart, r };
}

/** Chạy tới đích với hàm chọn input; trả thời gian (ms sim kể từ lúc xe lăn), số lần đụng, bóng ma. */
function drive(levelId: string, pick: (w: World, cart: CartRunInstance) => HeroInput, maxSec = 120) {
  const { w, cart } = makeWorld(levelId);
  const rec = new GhostRecorder();
  const hp0 = w.hero.hp;
  let minHp = hp0;
  let start = -1;
  for (let t = 0; t < 60 * maxSec; t++) {
    w.step(pick(w, cart));
    if (start < 0 && cart.started) start = w.tick - 1;
    if (start >= 0) rec.record(w.tick - start, w.hero.pos.x, w.hero.pos.y);
    minHp = Math.min(minHp, w.hero.hp);
    if (w.drainEvents().some((e) => e.type === 'exitReached')) {
      rec.finish(w.tick - start, w.hero.pos.x, w.hero.pos.y);
      return { ms: Math.round((w.tick - start) * (1000 / 60)), bumps: cart.bumps, gems: cart.gemCount, hp0, minHp, ghost: rec.encode(), w };
    }
  }
  throw new Error(`không về đích: ${levelId}`);
}

/** Kịch bản "bé khéo": nhìn trước 4 ô, làn có đá thì chuyển sang làn trống gần nhất (ưu tiên làn có pha lê). */
function dodger(w: World, cart: CartRunInstance): HeroInput {
  const x = w.hero.pos.x;
  const ahead = (lane: number, list: { x: number; lane: number; hit: boolean }[]) => list.some((o) => !o.hit && o.lane === lane && o.x > x - 10 && o.x - x < 64 * 4);
  if (!ahead(cart.lane, cart.rocks) || Math.abs(w.hero.pos.y - cart.laneY[cart.lane]!) > 2) return { ...NO_INPUT, mx: 1 };
  const free = [0, 1, 2].filter((l) => !ahead(l, cart.rocks)).sort((a, b) => Math.abs(a - cart.lane) - Math.abs(b - cart.lane) || Number(ahead(b, cart.gems)) - Number(ahead(a, cart.gems)));
  const to = free[0] ?? cart.lane;
  return { ...NO_INPUT, mx: 1, my: Math.sign(to - cart.lane) };
}

const hash = (a: readonly number[]) => a.reduce((h, v) => (Math.imul(h ^ (v & 0xffff), 16777619) ^ (v >>> 16)) >>> 0, 2166136261);

describe('B2 · 🛤️ Xe mỏ tốc hành', () => {
  it('id màn: race:<vùng>:<n>|t=cart — nhận dạng, khóa kỷ lục, chỉ vùng có mỏ', () => {
    expect(ids).toEqual(['race:crystal_mine:1|t=cart', 'race:crystal_mine:2|t=cart', 'race:crystal_mine:3|t=cart']);
    expect(raceLevelId(MINE, 1, true)).toBe('race:crystal_mine:1|t=trap');
    expect(raceLevelId(MINE, 1)).toBe('race:crystal_mine:1');
    expect(isShortRun(ids[0])).toBe(true);
    expect(raceKey(ids[1]!)).toBe(ids[1]);
    expect(raceKindOf(ids[2]!)).toBe('cart');
    expect(raceMedal(10_000, 10_000, 'cart')).toBe(3);
    expect(raceMedal(12_000, 10_000, 'cart')).toBe(2);
    expect(raceMedal(14_000, 10_000, 'cart')).toBe(1);
    expect(resolveLevel(content, ids[0]!, lvl).name).toContain('🛤️');
    expect(() => resolveLevel(content, raceLevelId('forest', 1, 'cart'), lvl)).toThrow();
    expect(() => resolveLevel(content, 'race:crystal_mine:4|t=cart', lvl)).toThrow();
  });

  it('3 đường cố định theo (vùng, đường), hợp lệ, luôn chừa làn trống, đường sau dài hơn', () => {
    const lens: number[] = [];
    for (const [i, id] of ids.entries()) {
      const a = generateRaceTrack({ id, regionId: MINE, track: String(i + 1), level: lvl, kind: 'cart' });
      const b = resolveLevel(content, id, lvl).level;
      expect(JSON.stringify(b.spawns)).toBe(JSON.stringify(a.level.spawns));
      expect(Array.from(b.grid.tiles)).toEqual(Array.from(a.level.grid.tiles));
      expect(validateLevel(a.level).errors).toEqual([]);
      const rocks = a.level.spawns.filter((s) => s.kind === 'cartrock');
      const gems = a.level.spawns.filter((s) => s.kind === 'cartgem');
      expect(rocks.length).toBeGreaterThan(5);
      expect(gems.length).toBeGreaterThan(0);
      for (const s of [...rocks, ...gems]) expect(CART_LANES).toContain(s.ty);
      const byX = new Map<number, number>();
      for (const r of rocks) byX.set(r.tx, (byX.get(r.tx) ?? 0) + 1);
      for (const [x, n] of byX) expect(n, `cụm x=${x}`).toBeLessThan(3);
      // Pha lê không nằm trên ô đá.
      for (const g of gems) expect(rocks.some((r) => r.tx === g.tx && r.ty === g.ty)).toBe(false);
      expect(a.level.spawns.filter((s) => s.kind === 'enemy' || s.kind === 'spike')).toEqual([]);
      expect(a.parMs).toBeGreaterThan(15_000);
      lens.push(a.level.grid.w);
    }
    expect(lens[0]!).toBeLessThan(lens[2]!);
  });

  it('kịch bản né đá: về đích cả 3 đường, không đụng đá, 3 sao', () => {
    for (const [i, id] of ids.entries()) {
      const par = generateRaceTrack({ id, regionId: MINE, track: String(i + 1), level: lvl, kind: 'cart' }).parMs;
      const r = drive(id, dodger);
      expect(r.bumps, id).toBe(0);
      expect(r.ms).toBeLessThanOrEqual(par + 50);
      expect(raceMedal(r.ms, par, 'cart')).toBe(3);
    }
  });

  it('bé không bấm gì: xe tự lăn sau 1,2 s, vẫn về đích; đụng đá chỉ chậm lại, không mất máu', () => {
    const id = ids[1]!;
    const par = generateRaceTrack({ id, regionId: MINE, track: '2', level: lvl, kind: 'cart' }).parMs;
    const r = drive(id, () => NO_INPUT);
    expect(r.bumps).toBeGreaterThan(0);
    expect(r.minHp).toBe(r.hp0);
    expect(r.w.hero.state).not.toBe('down');
    expect(r.ms).toBeGreaterThan(par);
    // Mỗi lần đụng mất ≈ 0,65 s × tốc độ (≤ 1 s).
    expect(r.ms - par).toBeLessThanOrEqual(r.bumps * CART.bumpMs + 100);
  });

  it('đụng đá: tốc độ còn 35 % trong 1 s rồi chạy lại; đá đã vỡ không đụng lần 2', () => {
    const { w, cart } = makeWorld(ids[0]!);
    const rock = cart.rocks.find((r) => r.lane === 1)!;
    let speedAtHit = 0;
    for (let t = 0; t < 60 * 60 && cart.bumps === 0; t++) w.step(NO_INPUT);
    expect(cart.bumps).toBe(1);
    expect(rock.hit).toBe(true);
    w.step(NO_INPUT);
    speedAtHit = cart.speed;
    expect(speedAtHit).toBeLessThan(CART.vMax * CART.bumpMul + 1);
    for (let t = 0; t < 30; t++) w.step(NO_INPUT);
    expect(cart.speed).toBeLessThan(speedAtHit * 1.1); // vẫn chậm sau 0,5 s
    expect(cart.bumps).toBe(1);
    for (let t = 0; t < 40; t++) w.step(NO_INPUT);
    expect(cart.speed).toBeGreaterThan(speedAtHit * 2.5);
    expect(w.hero.hp).toBe(w.hero.maxHp);
  });

  it('đổi làn: bấm xuống/lên đổi đúng 1 làn, không ra ngoài 3 làn; chưa bấm thì đứng chờ', () => {
    const { w, cart } = makeWorld(ids[0]!);
    const x0 = w.hero.pos.x;
    for (let t = 0; t < 30; t++) w.step(NO_INPUT);
    expect(w.hero.pos.x).toBe(x0); // 0,5 s đầu: xe chờ
    w.step({ ...NO_INPUT, my: 1 });
    expect(cart.started).toBe(true);
    expect(cart.lane).toBe(2);
    for (let t = 0; t < 30; t++) w.step(NO_INPUT);
    expect(w.hero.pos.y).toBe(cart.laneY[2]);
    w.step({ ...NO_INPUT, my: 1 });
    expect(cart.lane).toBe(2); // đã ở làn dưới cùng
    w.step(NO_INPUT);
    w.step({ ...NO_INPUT, my: -1 });
    w.step(NO_INPUT);
    w.step({ ...NO_INPUT, my: -1 });
    expect(cart.lane).toBe(0); // chạm nhanh 2 lần = 2 làn
    expect(w.hero.pos.x).toBeGreaterThan(x0);
  });

  it('bóng ma: cùng input → cùng bản ghi (hash), cùng thời gian; khác input → khác', () => {
    const a = drive(ids[2]!, dodger);
    const b = drive(ids[2]!, dodger);
    const c = drive(ids[2]!, () => NO_INPUT);
    expect(hash(a.ghost)).toBe(hash(b.ghost));
    expect(a.ms).toBe(b.ms);
    expect(a.ghost).toEqual(b.ghost);
    expect(hash(c.ghost)).not.toBe(hash(a.ghost));
  });

  it('Bot tự chơi (autoplay) vẫn về đích', () => {
    const { w } = makeWorld(ids[0]!);
    const bot = new Bot(w);
    let done = false;
    for (let t = 0; t < 60 * 120 && !done; t++) {
      w.step(bot.input());
      done = w.drainEvents().some((e) => e.type === 'exitReached');
    }
    expect(done).toBe(true);
    expect(w.hero.hp).toBe(w.hero.maxHp);
  });

  it('TC-RACE-07-11: tốc độ xe bắt đầu 170 px/s, tăng +8 px/s², dừng ở 300 px/s', () => {
    // Công thức gốc.
    expect([CART.v0, CART.accel, CART.vMax]).toEqual([170, 8, 300]);
    expect(cartBaseSpeed(0)).toBe(170);
    expect(cartBaseSpeed(1000)).toBe(178);
    expect(cartBaseSpeed(10_000)).toBe(250);
    expect(cartBaseSpeed(16_250)).toBe(300);
    expect(cartBaseSpeed(60_000)).toBe(300);
    // Chạy thật đường 3, né đá: đo tốc độ những bước không bị chậm (đá) / không tăng tốc (pha lê).
    const { w, cart } = makeWorld(ids[2]!);
    const samples: { t: number; v: number }[] = [];
    for (let i = 0; i < 60 * 120; i++) {
      w.step(dodger(w, cart));
      const ended = w.drainEvents().some((e) => e.type === 'exitReached');
      if (cart.started && cart.speed > 0 && w.time > cart.slowUntil + 20 && w.time > cart.boostUntil + 20) samples.push({ t: w.time - cart.startedAt, v: cart.speed });
      if (ended) break;
    }
    expect(samples.length).toBeGreaterThan(60);
    expect(samples[0]!.v).toBeGreaterThanOrEqual(170);
    expect(samples[0]!.v).toBeLessThan(172);
    for (let i = 1; i < samples.length; i++) expect(samples[i]!.v).toBeGreaterThanOrEqual(samples[i - 1]!.v);
    for (const s of samples) {
      expect(s.v).toBeLessThanOrEqual(300);
      expect(Math.abs(s.v - cartBaseSpeed(s.t))).toBeLessThanOrEqual(CART.accel * 0.05); // lệch ≤ 1 bước sim
    }
    const last = samples[samples.length - 1]!;
    if (last.t >= 16_250 + 50) expect(last.v).toBe(300);
  });
});
