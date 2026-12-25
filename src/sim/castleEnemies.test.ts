// Lô 7 (Docs/qa/AUTOMATION-PLAN.md) · quái Lâu Đài Nhật–Nguyệt + chu kỳ ngày/đêm (US-M4CASTLE-08…14).
// Sân thử = phòng boss Lâu Đài bỏ boss. Ngày/đêm: đặt thẳng `w.time` (đồng hồ thế giới), độ Khó: `w.level.quests` — không thêm hook vào game.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { bossArena } from './bossArenas';
import type { Enemy } from './enemy';
import { TILE, type Vec } from './grid';
import type { HeroInput, SimEvent } from './types';
import { DAY_NIGHT } from './vision';
import { CLAW_CROUCH_FRAMES, MOON_ORB_FX } from './enemies/castle';
import { MIN_TELEGRAPH_MS } from './enemies/shared';
import { World } from './world';

const content = getContent();
const STILL: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const NIGHT = DAY_NIGHT.dayMs + 200_000;
const tc = (tx: number, ty: number): Vec => ({ x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });

/** Phòng boss Lâu Đài (hàng 5 trống từ x=1 tới x=19), bỏ boss; bé ở ô (hx, 5). */
function yard(opts: { night?: boolean; hard?: boolean; hx?: number } = {}) {
  const a = bossArena('sun_moon_castle', 50)!;
  a.level.spawns = a.level.spawns.filter((s) => s.kind !== 'boss');
  if (opts.hard) a.level.quests = [{ difficulty: 'hard' } as never];
  const w = new World(a.level, content, { seed: 'c7', heroStats: { ...baseStats(content.classes.get('guardian')!, content.progression, 50), hp: 99_999 } });
  w.enemies.length = 0;
  w.hero.pos = tc(opts.hx ?? 3, 5);
  w.hero.prev = { ...w.hero.pos };
  expect(w.hasDayNight).toBe(true);
  w.time = opts.night ? NIGHT : 60_000;
  w.step(STILL); // cập nhật đồng hồ + tầm nhìn
  w.drainEvents();
  return w;
}
function spawn(w: World, id: string, tx: number, ty = 5): Enemy {
  expect(w.grid.isSolid(tx, ty)).toBe(false);
  const e = w.spawnEnemy(id, tx, ty);
  e.face(w.hero.pos.x - e.pos.x, w.hero.pos.y - e.pos.y);
  return e;
}
function run(w: World, ms: number, stop?: (evs: SimEvent[]) => boolean): SimEvent[] {
  const all: SimEvent[] = [];
  for (let t = 0; t < ms; t += 1000 / 60) {
    w.step(STILL);
    const evs = w.drainEvents();
    all.push(...evs);
    if (stop?.(evs)) break;
  }
  return all;
}
const castle = () => [...content.enemies.values()].filter((e) => e.regionId === 'sun_moon_castle');

describe('Lô 7 · Lâu Đài — chu kỳ ngày/đêm', () => {
  it('TC-M4CASTLE-08-1 · đêm: quái ngoài vùng sáng bị ẩn, tới gần (trong vùng sáng) mới thấy; ngày thì thấy', () => {
    const day = yard();
    const d = spawn(day, 'long_giap', 10);
    d.freezeUntil = 1e12;
    day.step(STILL);
    expect(day.nightNow).toBe(false);
    expect(day.vision.isVisible(d.pos.x, d.pos.y)).toBe(true);
    const night = yard({ night: true });
    const far = spawn(night, 'long_giap', 10); // 7 ô > tầm đêm 4,5 ô
    const near = spawn(night, 'long_giap', 3, 6); // sát bé
    far.freezeUntil = near.freezeUntil = 1e12;
    night.step(STILL);
    expect(night.nightNow).toBe(true);
    expect(night.visionRadius).toBe(DAY_NIGHT.nightRadius);
    expect(night.vision.isVisible(far.pos.x, far.pos.y)).toBe(false);
    expect(night.vision.isVisible(near.pos.x, near.pos.y)).toBe(true);
  });

  it('TC-M4CASTLE-14-1 · Khó + ban ngày: Rùa Long mang mai mặt trời (chỉ dội đạn vật lý); độ thường không có mai đổi', () => {
    const hard = yard({ hard: true });
    const r = spawn(hard, 'long_khien', 6);
    expect(hard.nightNow).toBe(false);
    expect(hard.shellKinds(r)).toEqual(['physical']);
    const hardNight = yard({ hard: true, night: true });
    expect(hardNight.shellKinds(spawn(hardNight, 'long_khien', 6))).toEqual(['physical', 'magic']);
    const normal = yard();
    expect(normal.shellKinds(spawn(normal, 'long_khien', 6))).toBeNull();
  });

  // AC-M4CASTLE-14-1 (S5-a): Khó + ban ngày — quái rồng đuổi nhanh hơn (SUN_HARD.chaseMul), vồ xa hơn (+0,5 ô).
  it('TC-M4CASTLE-14-1 · Khó + ban ngày: Long Giáp đuổi nhanh hơn độ thường', () => {
    const moved = (hard: boolean) => {
      const w = yard({ hard });
      const e = spawn(w, 'long_giap', 8); // dời tới 5,8 ô: thấy bé (6 ô) nhưng chưa tới tầm vồ (5 ô)
      e.pos.x = w.hero.pos.x + 5.8 * TILE;
      e.prev = { ...e.pos };
      // Tốc độ đuổi trung bình mỗi khung (chỉ tính khung còn đuổi: Khó ban ngày vồ xa hơn nên dừng lại báo trước sớm hơn).
      let x0 = e.pos.x;
      let sum = 0;
      let n = 0;
      for (let i = 0; i < 12; i++) {
        w.step(STILL);
        if (e.state !== 'chase') break;
        sum += x0 - e.pos.x;
        x0 = e.pos.x;
        n++;
      }
      expect(n).toBeGreaterThan(4);
      return sum / n;
    };
    expect(moved(true)).toBeGreaterThan(moved(false) * 1.05);
  });

  it('TC-M4CASTLE-14-1 · Khó + ban ngày: vồ xa hơn (Long Giáp bổ nhào từ 5,3 ô; Trung bình và Khó ban đêm thì chưa)', () => {
    const dives = (o: { hard?: boolean; night?: boolean }) => {
      const w = yard(o);
      const e = spawn(w, 'long_giap', 9);
      e.pos.x = w.hero.pos.x + 5.3 * TILE;
      e.prev = { ...e.pos };
      w.step(STILL);
      return e.hidden;
    };
    expect(dives({ hard: true })).toBe(true);
    expect(dives({})).toBe(false);
    expect(dives({ hard: true, night: true })).toBe(false);
  });
});

describe('Lô 7 · Lâu Đài — quái', () => {
  // AC-M4CASTLE-09-x (S5-a): Long Vuốt Thép `long_vuot` (hành vi `claw_pounce`, enemies/castle.ts).
  it('TC-M4CASTLE-09-1 · Long Vuốt Thép: nhún 4 khung (fx claw_crouch suốt lúc báo), dải cam thẳng 3 ô, rồi lao vồ', () => {
    const w = yard();
    const e = spawn(w, 'long_vuot', 6);
    const evs = run(w, 1500, () => e.state === 'attack');
    const crouch = evs.find((v) => v.type === 'enemyFx' && v.fx === 'claw_crouch') as Extract<SimEvent, { type: 'enemyFx' }>;
    expect(crouch).toBeDefined();
    expect(CLAW_CROUCH_FRAMES).toBe(4);
    const tel = evs.find((v) => v.type === 'telegraph' && v.uid === e.uid) as Extract<SimEvent, { type: 'telegraph' }>;
    expect(tel.shape.type).toBe('lane');
    expect((tel.shape as { length: number }).length).toBe(3 * TILE);
    expect(tel.durationMs).toBeGreaterThanOrEqual(MIN_TELEGRAPH_MS);
    expect(crouch.ms).toBe(tel.durationMs);
    expect(e.state).toBe('attack');
  });

  it('TC-M4CASTLE-09-2 · Long Vuốt Thép: sau vồ trượt thêm 0,5 ô rồi dừng, quay đầu; đánh được lúc đó', () => {
    const def = castle().find((e) => e.behavior === 'claw_pounce');
    expect(def?.id).toBe('long_vuot');
    const w = yard();
    const e = spawn(w, def!.id, 6);
    run(w, 1500, () => e.state === 'attack');
    const x0 = e.pos.x;
    // Bé né lên 2 ô khỏi dải cam (đứng giữa đường thì thân bé đẩy quái lùi lại sau cú vồ).
    w.hero.pos = { x: w.hero.pos.x, y: w.hero.pos.y - 2 * TILE };
    w.hero.prev = { ...w.hero.pos };
    expect(w.grid.isSolid(3, 3)).toBe(false);
    const evs = run(w, 3000, () => e.state === 'recover');
    expect(e.state).toBe('recover');
    const dash = (def!.attack.dashTiles ?? 3) * TILE;
    expect(Math.abs(x0 - e.pos.x)).toBeCloseTo(dash + 0.5 * TILE, -1);
    expect(evs.some((v) => v.type === 'enemyFx' && v.fx === 'claw_slide')).toBe(true);
    expect(evs.some((v) => v.type === 'enemyFx' && v.fx === 'claw_turn')).toBe(true);
    expect(e.facing.x).toBeGreaterThan(0.9); // lao sang trái, quay đầu lại phía phải
    expect(e.targetable).toBe(true);
    const hp = e.hp;
    w.hitEnemy(e, 10, { x: e.pos.x + 40, y: e.pos.y }, 0, 0);
    expect(e.hp).toBeLessThan(hp);
  });

  it('TC-M4CASTLE-10-1 · Long Phun Nguyệt cách Bé ≥ 3 ô: miệng sáng ≥ 0,8 s rồi phun cầu bay chậm có vệt', () => {
    const w = yard();
    const e = spawn(w, 'long_phun', 8);
    const evs = run(w, 2500, () => w.projectiles.length > 0);
    const glow = evs.find((v) => v.type === 'enemyFx' && v.fx === 'mouth_glow') as Extract<SimEvent, { type: 'enemyFx' }>;
    expect(glow?.ms).toBeGreaterThanOrEqual(800);
    const p = w.projectiles.find((x) => x.ownerUid === e.uid)!;
    expect(p.fx).toBe(MOON_ORB_FX.day);
    expect(Math.hypot(p.vel.x, p.vel.y)).toBeLessThan(w.hero.speed); // chậm hơn bé chạy → né ngang được
  });
  it('TC-M4CASTLE-10-2 · đêm: cầu trăng sáng hơn ban ngày (fx moon_orb_night); cầu vỡ khi chạm tường', () => {
    const orb = (night: boolean) => {
      const w = yard({ night });
      const e = spawn(w, 'long_phun', 8);
      run(w, 2500, () => w.projectiles.length > 0);
      const p = w.projectiles.find((x) => x.ownerUid === e.uid)!;
      // Bé né ngang ra khỏi đường bay → cầu bay tới tường trái (x = 1 ô) và vỡ ở đó.
      w.hero.pos = { x: w.hero.pos.x, y: w.hero.pos.y + 2 * TILE };
      w.hero.prev = { ...w.hero.pos };
      const gone = run(w, 6000, (x) => x.some((v) => v.type === 'projectileGone' && v.id === p.id)).find((v) => v.type === 'projectileGone' && v.id === p.id) as Extract<SimEvent, { type: 'projectileGone' }>;
      return { fx: p.fx, gone };
    };
    const day = orb(false);
    const night = orb(true);
    expect(day.fx).toBe(MOON_ORB_FX.day);
    expect(night.fx).toBe(MOON_ORB_FX.night);
    for (const g of [day.gone, night.gone]) {
      expect(g).toBeDefined();
      expect(g.hitHero).toBe(false);
      expect(g.x).toBeLessThanOrEqual(2 * TILE);
    }
  });

  it('TC-M4CASTLE-12-2 · Xà Long bị hạ giữa lúc nạp: vòng hồi biến mất, quái gần không được hồi', () => {
    const w = yard();
    const ally = spawn(w, 'long_giap', 10);
    ally.freezeUntil = 1e12;
    ally.hp = Math.round(ally.maxHp / 2);
    const xa = spawn(w, 'xa_long', 9);
    const charge = run(w, 4000, (x) => x.some((e) => e.type === 'enemyFx' && e.fx === 'heal_charge'));
    expect(charge.some((e) => e.type === 'enemyFx' && e.fx === 'heal_charge')).toBe(true);
    // Hạ Xà Long trước khi vòng hồi trải ra.
    for (let i = 0; i < 50 && xa.alive; i++) {
      w.hitEnemy(xa, 99_999, { x: xa.pos.x - 40, y: xa.pos.y }, 0, 0, { ignoreShield: true });
      w.step(STILL);
    }
    expect(xa.alive).toBe(false);
    const hp = ally.hp;
    const after = run(w, 8000);
    expect(after.filter((e) => e.type === 'enemyFx' && e.uid === xa.uid && /heal/.test(e.fx))).toEqual([]);
    expect(ally.hp).toBe(hp);
  });

  it('TC-M4CASTLE-13-2 · Phi Long (code: Long Giáp, kiểu bổ nhào) đáp: sóng tròn gây sát thương trong vòng, ngoài vòng không; rồi đứng thở 2,0 s', () => {
    const hit = (dodge: boolean) => {
      const w = yard();
      const e = spawn(w, 'long_giap', 6);
      run(w, 2000, () => e.hidden);
      expect(e.hidden).toBe(true); // đang bay, không trúng đòn
      const ring = w.dangers.find((d) => d.owner === e) ?? w.dangers[w.dangers.length - 1]!;
      expect(ring.shape.type).toBe('circle');
      const R = (ring.shape as unknown as { radius: number }).radius;
      expect(R).toBeCloseTo(1.3 * TILE, 6);
      if (dodge) {
        w.hero.pos = { x: w.hero.pos.x, y: w.hero.pos.y + R + 1.2 * TILE };
        w.hero.prev = { ...w.hero.pos };
      }
      const hp = w.hero.hp;
      run(w, 2000, (x) => x.some((v) => v.type === 'enemyFx' && v.fx === 'land'));
      expect(e.state).toBe('recover');
      return { w, e, lost: hp - w.hero.hp };
    };
    const inRing = hit(false);
    expect(inRing.lost).toBeGreaterThan(0);
    expect(inRing.e.stateUntil - inRing.w.time).toBeGreaterThan(2000 - 40);
    expect(inRing.e.stateUntil - inRing.w.time).toBeLessThanOrEqual(2000 + 1e-6);
    expect(hit(true).lost).toBe(0);
  });
});
