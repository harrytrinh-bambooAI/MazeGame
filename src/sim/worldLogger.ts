// Người quan sát mô phỏng cho nhật ký phiên (Docs/engineering/LOGGING.md). CHỈ ĐỌC world: không đổi trạng thái, không dùng rng,
// không gọi hàm có tác dụng phụ (vd. World.heroZoneMul dọn vùng) → bật/tắt logger không đổi kết quả mô phỏng
// (worldLogger.test.ts kiểm: cùng seed, snapshot + sự kiện giống hệt).
// Cách dùng: sau mỗi `world.step(input)` + `drainEvents()` gọi `logger.afterStep(events, input)`.
import type { LogProfile, LogSink } from '@/core/sessionLog';
import type { Enemy } from './enemy';
import { Grid, TILE } from './grid';
import { partyScaleVersion } from './party';
import type { HeroInput, SimEvent } from './types';
import type { World } from './world';

const R1 = (n: number) => Math.round(n * 10) / 10;
const R2 = (n: number) => Math.round(n * 100) / 100;
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const bad = (n: number) => !Number.isFinite(n);

interface Rates {
  heroMs: number;
  nearMs: number;
  farMs: number;
  bossMs: number;
  nearTiles: number;
}
const RATES: Record<LogProfile, Rates> = {
  full: { heroMs: 125, nearMs: 250, farMs: 3000, bossMs: 125, nearTiles: 9 },
  low: { heroMs: 500, nearMs: 1000, farMs: 6000, bossMs: 500, nearTiles: 7 },
};

export interface WorldLoggerOptions {
  profile?: LogProfile;
  /** Giữ phím di chuyển mà đứng yên quá ngần này ms thì WARN `hero_stuck` (mặc định 3000). */
  stuckMs?: number;
  /** Đạn tồn tại quá ngần này ms thì WARN `proj_stale` (mặc định 15000). */
  projMaxMs?: number;
  /** Mỗi mã WARN ghi tối đa ngần này dòng (mặc định 25), phần còn lại chỉ đếm. */
  warnCap?: number;
}

interface ProjInfo {
  t0: number;
  owner: string;
  uid: number;
  x: number;
  y: number;
}
interface EnLast {
  t: number;
  x: number;
  y: number;
  st: string;
  aggro: boolean;
  hp: number;
  attackHit: boolean;
}

export interface LogTotals {
  dealt: Record<string, number>;
  taken: Record<string, number>;
  kills: number;
  downs: number;
  hurts: number;
  attacks: number;
  casts: number;
  warns: Record<string, number>;
}

/** Đếm theo từng chỗ khi chơi chung (n ≥ 2). */
export interface SeatTotals {
  seat: number;
  /** Số lần bé này bị hạ (ngã). */
  downs: number;
  /** Số lần bé này được bạn đỡ dậy. */
  revived: number;
  /** Số lần bé này đỡ bạn dậy. */
  revives: number;
  /** Nút Giúp: số lần cho / nhận, tổng máu đã cho. */
  helpGiven: number;
  helpGot: number;
  helpHeal: number;
  /** Rớt mạng (bị gỡ chỗ) / vào lại. */
  lost: number;
  back: number;
}

export class WorldLogger {
  /** Chơi chung: đếm theo chỗ (null khi chơi một mình — nhật ký n = 1 giữ nguyên dạng cũ). */
  readonly seats: SeatTotals[] | null;
  private readonly rates: Rates;
  private readonly stuckMs: number;
  private readonly projMaxMs: number;
  private readonly warnCap: number;
  readonly totals: LogTotals = { dealt: {}, taken: {}, kills: 0, downs: 0, hurts: 0, attacks: 0, casts: 0, warns: {} };

  private steps = 0;
  private lastHeroSample = -1e9;
  private hLast = { x: NaN, y: NaN, st: '', hp: -1, t: 0 };
  private prevPos = { x: NaN, y: NaN };
  private lastHp: number;
  private unexplainedHp = 0;
  private lastInDir = '';
  private lastAtkLog = -1e9;
  private lastAtkEvent = -1e9;
  private lastSkill: { id: string; key: string; at: number } | null = null;
  private readonly shotSrc = new Map<number, { src: string; t0: number }>();
  private readonly proj = new Map<number, ProjInfo>();
  private readonly en = new Map<number, EnLast>();
  private enByUid = new Map<number, Enemy>();
  private readonly hurtsByUid = new Map<number, number>();
  private known = new Set<number>();
  private bossLast = { t: -1e9, x: NaN, y: NaN, st: '', ph: 0, hp: -1 };
  private visLast = { r: NaN, phase: '' };
  private slowLast = 1;
  private mechLast = new Map<string, string>();
  private mechAt = -1e9;
  private stuck = { ax: NaN, ay: NaN, since: 0, warned: false, held: false };
  private projCheckAt = 0;
  private checksAt = 0;
  private readonly flagged = new Set<string>();

  constructor(
    private readonly w: World,
    private readonly sink: LogSink,
    opts: WorldLoggerOptions = {},
  ) {
    this.rates = RATES[opts.profile ?? 'full'];
    this.stuckMs = opts.stuckMs ?? 3000;
    this.projMaxMs = opts.projMaxMs ?? 15_000;
    this.warnCap = opts.warnCap ?? 25;
    this.lastHp = w.hero.hp;
    this.prevPos = { ...w.hero.pos };
    this.seats = w.partyN > 1 ? w.heroes.map((h) => ({ seat: h.seat, downs: 0, revived: 0, revives: 0, helpGiven: 0, helpGot: 0, helpHeal: 0, lost: 0, back: 0 })) : null;
    this.refreshEnemyIndex();
  }

  /** Chơi chung: tick bắt đầu / thôi làm host của máy này (đếm theo chỗ chỉ phủ đoạn máy này chạy sim chuẩn). */
  private hostFromTick = 0;
  private hostToTick: number | null = null;

  /** Máy này vừa lên host giữa ván (chuyển quyền): số đếm chỉ tính từ tick này; đặt lại mốc máu/vị trí để không cảnh báo giả. */
  markHost(tick: number) {
    this.hostFromTick = tick;
    this.hostToTick = null;
    this.lastHp = this.w.hero.hp;
    this.prevPos = { ...this.w.hero.pos };
    this.hLast = { x: NaN, y: NaN, st: '', hp: -1, t: 0 };
    this.stuck = { ax: NaN, ay: NaN, since: this.w.time, warned: false, held: false };
    this.shotSrc.clear();
    this.proj.clear();
    this.en.clear();
    this.known = new Set(this.w.enemies.map((e) => e.uid));
    this.ev('party.host', { tick, seat: this.w.viewSeat });
  }
  /** Máy này thôi làm host (host cũ về làm client): số đếm dừng ở tick này. */
  markClient(tick: number) {
    this.hostToTick = tick;
    this.ev('party.client', { tick, seat: this.w.viewSeat });
  }

  private seat(i: number | undefined): SeatTotals | null {
    return this.seats?.[i ?? 0] ?? null;
  }

  /** Phần "đội" của nhật ký (chỉ khi n ≥ 2): số người lúc dựng màn + phiên bản bảng cân bằng. */
  private partyInfo() {
    const w = this.w;
    return { n: w.partyN, scale: partyScaleVersion(w.content.combat) };
  }

  private ev(k: string, data?: Record<string, unknown>) {
    this.sink.event(k, data, this.w.time);
  }

  private refreshEnemyIndex() {
    if (this.enByUid.size !== this.w.enemies.length) this.enByUid = new Map(this.w.enemies.map((e) => [e.uid, e]));
  }

  warn(code: string, data: Record<string, unknown> = {}) {
    const n = (this.totals.warns[code] = (this.totals.warns[code] ?? 0) + 1);
    if (n > this.warnCap) return;
    this.ev('warn', { code, ...data, ...(n === this.warnCap ? { last: true } : {}) });
  }

  private warnOnce(key: string, code: string, data: Record<string, unknown>) {
    if (this.flagged.has(key)) return;
    this.flagged.add(key);
    this.warn(code, data);
  }

  // ------------------------------------------------------------------ mô tả màn lúc vào

  describe() {
    const w = this.w;
    const h = w.hero;
    const byId: Record<string, number> = {};
    for (const e of w.enemies) byId[e.def.id] = (byId[e.def.id] ?? 0) + 1;
    this.ev('lvl.world', {
      level: w.level.id,
      region: w.level.regionId,
      lv: w.level.level,
      grid: [w.grid.w, w.grid.h],
      tile: TILE,
      enemies: byId,
      chests: w.chests.length,
      doors: w.doors.length,
      safes: w.safes.length,
      exits: w.exits.length,
      boss: w.boss ? { id: w.boss.spec.id, lv: w.boss.level, hp: w.boss.maxHp, atk: w.boss.atk, def: w.boss.def } : null,
      mechs: w.mechs.map((m) => m.id),
      quests: w.quests.map((q) => ({ id: q.id, name: q.name })),
      dayNight: w.hasDayNight,
      ...(this.seats ? { party: { ...this.partyInfo(), seats: w.heroes.map((x) => ({ seat: x.seat, hp: x.maxHp, atk: x.atk, weapon: x.weapon })) } } : {}),
      hero: {
        x: R1(h.pos.x),
        y: R1(h.pos.y),
        hp: h.maxHp,
        mana: h.maxMana,
        atk: h.atk,
        def: h.def,
        speed: h.speed,
        weapon: h.weapon,
        shield: h.hasShield,
        skills: Object.fromEntries(Object.entries(h.skills).map(([k, s]) => [k, s ? `${s.id}(mana ${s.manaCost}, cd ${s.cooldownMs})` : null])),
      },
    });
    this.ev('en.list', {
      list: w.enemies.map((e) => ({ u: e.uid, id: e.def.id, x: R1(e.pos.x), y: R1(e.pos.y), lv: e.level, hp: e.maxHp, atk: e.atk, def: e.defense, ...(e.elite ? { elite: 1 } : {}), ...(e.questId ? { q: e.questId } : {}) })),
    });
    for (const e of w.enemies) this.known.add(e.uid);
  }

  // ------------------------------------------------------------------ mỗi bước

  afterStep(events: readonly SimEvent[], input: HeroInput, stepWorkMs?: number) {
    const w = this.w;
    const now = w.time;
    const h = w.hero;
    this.steps++;
    this.refreshEnemyIndex();

    for (const e of events) if (e.type === 'skillCast') this.lastSkill = { id: e.skillId, key: e.key, at: now };
    this.trackInput(input, now);
    this.scanProjectiles(now);
    this.scanHeroShots(now);

    const batch = this.batchCtx(events);
    for (const e of events) this.onEvent(e, now, batch);

    // Mất máu không có sự kiện (bẫy gai, hồi tự nhiên, bình thuốc, cheat…): gom lại ghi theo nhịp lấy mẫu.
    const dHp = h.hp - this.lastHp;
    if (dHp !== 0 && !batch.hpExplained) this.unexplainedHp += dHp;
    this.lastHp = h.hp;

    this.heroCheck(now, input);
    this.enemies(now);
    this.boss(now);
    this.vision(now);
    this.mechs(now);
    this.projStale(now);
    this.projHitters.length = 0;
    if (stepWorkMs !== undefined && stepWorkMs > 12) this.ev('perf.step', { ms: R1(stepWorkMs), enemies: w.enemies.length, projectiles: w.projectiles.length });
  }

  private batchCtx(events: readonly SimEvent[]) {
    let hpExplained = false;
    let shotId = -1;
    let strike = false;
    let melee = false;
    for (const e of events) {
      if (e.type === 'heroHurt' || e.type === 'heroHeal' || e.type === 'heroRespawn' || e.type === 'heroDown') hpExplained = true;
      else if (e.type === 'heroShotGone') shotId = e.id;
      else if (e.type === 'strike') strike = true;
      else if (e.type === 'heroAttack') melee = true;
      // heroHurt được phát TRƯỚC projectileGone trong cùng bước → xếp hàng chủ đạn trước khi xử lý sự kiện.
      if (e.type === 'projectileGone' && e.hitHero) {
        const info = this.proj.get(e.id);
        this.projHitters.push({ name: info?.owner ?? 'projectile', uid: info && this.enByUid.has(info.uid) ? info.uid : undefined });
      }
    }
    return { hpExplained, shotId, strike, melee, hurtUsedProj: new Set<number>() };
  }

  /** Nguồn một đòn của anh hùng: kỹ năng nào hay đánh thường (suy từ ngữ cảnh gần nhất — xấp xỉ). */
  private via(b: { shotId: number; strike: boolean; melee: boolean }, now: number): string {
    if (b.shotId >= 0) return this.shotSrc.get(b.shotId)?.src ?? 'shot';
    if (b.strike) return this.lastSkill ? `skill:${this.lastSkill.id}` : 'strike';
    if (b.melee) return 'basic';
    // Đòn cận chiến trúng sau lúc vung vài chục ms: lấy hành động gần nhất (đánh thường hay kỹ năng).
    const sk = this.lastSkill && now - this.lastSkill.at < 1500 ? this.lastSkill : null;
    const atkRecent = now - this.lastAtkEvent < 800;
    if (sk && (!atkRecent || sk.at >= this.lastAtkEvent)) return `skill:${sk.id}`;
    if (atkRecent) return 'basic';
    return 'other';
  }

  private nameOfUid(uid: number): string {
    const e = this.enByUid.get(uid);
    return e ? e.def.id : this.w.boss && uid < 0 ? `boss:${this.w.boss.spec.id}` : `uid${uid}`;
  }

  private addTot(map: Record<string, number>, key: string, n: number) {
    if (Number.isFinite(n)) map[key] = (map[key] ?? 0) + n;
  }

  // ------------------------------------------------------------------ input

  private trackInput(input: HeroInput, now: number) {
    const q = (v: number) => (v > 0.3 ? 1 : v < -0.3 ? -1 : 0);
    const dir = `${q(input.mx)},${q(input.my)}`;
    const btn = input.attack || input.interact || input.skill;
    if (dir !== this.lastInDir) {
      this.lastInDir = dir;
      this.ev('in', { mx: R2(input.mx), my: R2(input.my) });
    }
    if (btn) {
      if (input.attack && now - this.lastAtkLog < 100 && !input.interact && !input.skill) return;
      if (input.attack) this.lastAtkLog = now;
      this.ev('in', { ...(input.attack ? { atk: 1 } : {}), ...(input.interact ? { use: 1 } : {}), ...(input.skill ? { skill: input.skill } : {}) });
    }
  }

  // ------------------------------------------------------------------ đạn

  private scanProjectiles(now: number) {
    for (const p of this.w.projectiles) {
      if (this.proj.has(p.id)) continue;
      const owner = this.nameOfUid(p.ownerUid);
      const o = p.prev;
      this.proj.set(p.id, { t0: now, owner, uid: p.ownerUid, x: o.x, y: o.y });
      const sp = Math.hypot(p.vel.x, p.vel.y);
      this.ev('proj.fire', { id: p.id, owner, u: p.ownerUid, x: R1(o.x), y: R1(o.y), dx: sp ? R2(p.vel.x / sp) : 0, dy: sp ? R2(p.vel.y / sp) : 0, speed: Math.round(sp), dmg: p.damage, range: Math.round(p.rangeLeft), ...(p.fx ? { fx: p.fx } : {}) });
    }
  }

  private scanHeroShots(now: number) {
    for (const s of this.w.heroShots) {
      if (this.shotSrc.has(s.id)) continue;
      const fresh = this.lastSkill && now - this.lastSkill.at <= 450;
      const src = fresh ? `skill:${this.lastSkill!.id}` : 'basic';
      this.shotSrc.set(s.id, { src, t0: now });
      const sp = Math.hypot(s.vel.x, s.vel.y);
      this.ev('shot', { id: s.id, src, fx: s.fx, x: R1(s.prev.x), y: R1(s.prev.y), dx: sp ? R2(s.vel.x / sp) : 0, dy: sp ? R2(s.vel.y / sp) : 0, speed: Math.round(sp), dmg: s.damage, pierce: s.pierceLeft, aoe: s.aoeRadius });
    }
  }

  private projStale(now: number) {
    if (now - this.projCheckAt < 1000) return;
    this.projCheckAt = now;
    for (const [id, p] of this.proj) {
      if (now - p.t0 > this.projMaxMs) {
        this.warnOnce(`proj${id}`, 'proj_stale', { id, owner: p.owner, ageMs: Math.round(now - p.t0), note: 'đạn tồn tại quá lâu mà chưa kết thúc' });
      }
    }
    for (const [id, s] of this.shotSrc) if (now - s.t0 > this.projMaxMs) this.warnOnce(`shot${id}`, 'proj_stale', { id, owner: 'hero', ageMs: Math.round(now - s.t0) });
  }

  // ------------------------------------------------------------------ sự kiện mô phỏng

  private onEvent(e: SimEvent, now: number, b: ReturnType<WorldLogger['batchCtx']>) {
    const w = this.w;
    const h = w.hero;
    switch (e.type) {
      case 'heroStep':
        return;
      case 'heroAttack':
        this.totals.attacks++;
        this.lastAtkEvent = now;
        return this.ev('atk', { fx: R2(e.facing.x), fy: R2(e.facing.y), weapon: h.weapon, x: R1(h.pos.x), y: R1(h.pos.y) });
      case 'skillCast': {
        this.totals.casts++;
        const s = h.skills[e.key as 'K' | 'L' | 'SPACE'];
        return this.ev('skill', { key: e.key, id: e.skillId, behavior: e.behavior, mana: R1(h.mana), maxMana: h.maxMana, cost: s?.manaCost, cdMs: s ? Math.round(s.cooldownMs * h.cdMul) : undefined, x: R1(h.pos.x), y: R1(h.pos.y) });
      }
      case 'skillFail': {
        const s = h.skills[e.key as 'K' | 'L' | 'SPACE'];
        const left = Math.max(0, Math.round((h.cooldownUntil[e.key as 'K' | 'L' | 'SPACE'] ?? 0) - now));
        return this.ev('skill.fail', { key: e.key, reason: e.reason, mana: R1(h.mana), cost: s?.manaCost, cdLeftMs: left });
      }
      case 'heroShot':
        return;
      case 'heroShotGone': {
        const src = this.shotSrc.get(e.id)?.src ?? '?';
        this.shotSrc.delete(e.id);
        return this.ev('shot.end', { id: e.id, src, x: R1(e.x), y: R1(e.y), fx: e.fx, aoe: e.aoe, hit: this.shotHit.has(e.id) ? 1 : 0 });
      }
      case 'enemyHit': {
        const via = this.via(b, now);
        const en = this.enByUid.get(e.uid);
        if (bad(e.damage) || e.damage < 0) this.warn('dmg_invalid', { target: en?.def.id ?? e.uid, dmg: e.damage });
        this.addTot(this.totals.dealt, via, e.damage);
        if (b.shotId >= 0) this.shotHit.add(b.shotId);
        return this.ev('hit', { u: e.uid, id: en?.def.id, dmg: e.damage, hp: en ? Math.max(0, Math.round(en.hp)) : undefined, maxHp: en?.maxHp, killed: e.killed ? 1 : 0, via, x: R1(e.x), y: R1(e.y), d: R1(dist(e, h.pos)), ...(e.eng ? { eng: 1 } : {}) });
      }
      case 'blocked':
        return this.ev('hit.blocked', { u: e.uid, id: this.enByUid.get(e.uid)?.def.id ?? (e.uid < 0 ? 'boss' : undefined), x: R1(e.x), y: R1(e.y), via: this.via(b, now) });
      case 'enemyDefeated':
        this.totals.kills++;
        return this.ev('en.dead', { u: e.uid, id: e.enemyId, spawn: e.spawnId, lv: e.level, elite: e.elite ? 1 : 0, x: R1(e.x), y: R1(e.y) });
      case 'bossHit': {
        const via = this.via(b, now);
        if (bad(e.damage) || e.damage < 0) this.warn('dmg_invalid', { target: 'boss', dmg: e.damage });
        this.addTot(this.totals.dealt, via, e.damage);
        if (b.shotId >= 0) this.shotHit.add(b.shotId);
        const bo = w.boss;
        return this.ev('bhit', { dmg: e.damage, hp: bo ? Math.max(0, Math.round(bo.hp)) : undefined, maxHp: bo?.maxHp, exposed: e.exposed ? 1 : 0, killed: e.killed ? 1 : 0, via, x: R1(e.x), y: R1(e.y), ...(e.eng ? { eng: 1 } : {}) });
      }
      case 'telegraph': {
        const s = e.shape;
        const shape: Record<string, unknown> = { type: s.type, x: R1(s.from.x), y: R1(s.from.y) };
        if ('dir' in s) {
          shape.dx = R2(s.dir.x);
          shape.dy = R2(s.dir.y);
        }
        if (s.type === 'lane') Object.assign(shape, { len: Math.round(s.length), width: Math.round(s.width) });
        else if (s.type === 'aim') shape.len = Math.round(s.length);
        else if (s.type === 'fan') Object.assign(shape, { r: Math.round(s.radius), arc: s.arcDeg });
        else if (s.type === 'circle') shape.r = Math.round(s.radius);
        else Object.assign(shape, { inner: Math.round(s.inner), r: Math.round(s.radius) });
        const en = this.enByUid.get(e.uid);
        return this.ev('en.tele', { u: e.uid, id: en?.def.id ?? (w.boss ? `boss:${w.boss.spec.id}` : 'world'), ms: Math.round(e.durationMs), shape, d: en ? R1(dist(en.pos, h.pos)) : undefined });
      }
      case 'enemyAttack': {
        const en = this.enByUid.get(e.uid);
        return this.ev('en.atk', { u: e.uid, id: en?.def.id, x: en ? R1(en.pos.x) : undefined, y: en ? R1(en.pos.y) : undefined, dx: en ? R2(en.attackDir.x) : undefined, dy: en ? R2(en.attackDir.y) : undefined, atk: en?.atk, d: en ? R1(dist(en.pos, h.pos)) : undefined });
      }
      case 'enemyFx': {
        const en = this.enByUid.get(e.uid);
        return this.ev('en.fx', { u: e.uid, id: en?.def.id, fx: e.fx, x: R1(e.x), y: R1(e.y), ...(e.x2 !== undefined ? { x2: R1(e.x2), y2: R1(e.y2 ?? 0) } : {}), ...(e.radius ? { r: Math.round(e.radius) } : {}), ...(e.ms ? { ms: e.ms } : {}) });
      }
      case 'enemyStunned':
        return this.ev('en.stun', { u: e.uid, id: this.enByUid.get(e.uid)?.def.id, ms: e.ms });
      case 'projectileFired': {
        if (!this.proj.has(e.id) && !w.projectiles.some((p) => p.id === e.id)) this.ev('proj.fire', { id: e.id, note: 'bắn và biến mất ngay trong 1 bước (sát tường?)' });
        return;
      }
      case 'projectileGone': {
        const info = this.proj.get(e.id);
        this.proj.delete(e.id);
        // Lý do kết thúc: trúng anh hùng / hết tầm / (còn lại) chạm tường-vật cản.
        const reason = e.hitHero ? 'hero' : 'wall_or_expired';
        return this.ev('proj.end', { id: e.id, owner: info?.owner, reason, hitHero: e.hitHero ? 1 : 0, x: R1(e.x), y: R1(e.y), ageMs: info ? Math.round(now - info.t0) : undefined, travelled: info ? Math.round(Math.hypot(e.x - info.x, e.y - info.y)) : undefined });
      }
      case 'heroHurt': {
        this.totals.hurts++;
        const src = this.attributeHurt(e);
        this.addTot(this.totals.taken, src.name, e.damage);
        if (bad(e.damage) || e.damage < 0) this.warn('dmg_invalid', { target: 'hero', dmg: e.damage, src: src.name });
        else if (h.maxHp > 0 && e.damage > h.maxHp * 0.5) this.warn('dmg_outlier', { dmg: e.damage, maxHp: h.maxHp, src: src.name, note: 'một đòn trừ hơn 50% máu tối đa' });
        if (src.uid !== undefined) this.hurtsByUid.set(src.uid, (this.hurtsByUid.get(src.uid) ?? 0) + 1);
        return this.ev('hero.hurt', { dmg: e.damage, hp: h.hp, maxHp: h.maxHp, src: src.name, ...(src.uid !== undefined ? { u: src.uid } : {}), via: src.via, x: R1(e.x), y: R1(e.y), ...(h.state === 'block' ? { blocking: 1 } : {}) });
      }
      case 'heroHeal':
        return this.ev('hero.heal', { amount: e.amount, hp: h.hp, maxHp: h.maxHp, x: R1(e.x), y: R1(e.y) });
      case 'heroBlock':
        return this.ev('hero.block', { full: e.full ? 1 : 0, x: R1(e.x), y: R1(e.y), kind: now < h.starShieldUntil ? 'star_shield' : 'shield' });
      case 'gearShield':
        return this.ev('hero.gearShield', { on: e.on ? 1 : 0, amount: e.amount, absorbed: e.absorbed });
      case 'shieldOn':
        return this.ev('hero.shield', { untilMs: Math.round(e.untilMs) });
      case 'barrierOn':
        return this.ev('barrier', { id: e.id, fx: e.fx, ms: e.ms, x1: R1(e.x1), y1: R1(e.y1), x2: R1(e.x2), y2: R1(e.y2) });
      case 'barrierBlock':
        return this.ev('hero.block', { kind: 'barrier', fx: e.fx, x: R1(e.x), y: R1(e.y) });
      case 'rootOn':
        return this.ev('root.on', { id: e.id, x: R1(e.x), y: R1(e.y), r: Math.round(e.radius), ms: e.ms });
      case 'rootOff':
        return this.ev('root.off', { id: e.id, hit: e.hit ? 1 : 0 });
      case 'zoneOn':
        return this.ev('zone', { fx: e.fx, x: R1(e.x), y: R1(e.y), r: Math.round(e.radius), ms: e.ms });
      case 'strike':
        return this.ev('strike', { fx: e.fx, x: R1(e.x), y: R1(e.y), r: Math.round(e.radius) });
      case 'skillBounce':
        return this.ev('skill.bounce', { x1: R1(e.fromX), y1: R1(e.fromY), x2: R1(e.toX), y2: R1(e.toY) });
      case 'heroDown': {
        this.totals.downs++;
        const st = this.seat(e.seat);
        if (!st) return this.ev('hero.down', { x: R1(h.pos.x), y: R1(h.pos.y), hp: h.hp, lastSrc: this.lastHurtSrc });
        st.downs++;
        const d = w.heroes[st.seat] ?? h;
        return this.ev('hero.down', { seat: st.seat, x: R1(d.pos.x), y: R1(d.pos.y), hp: d.hp, ...(st.seat === w.viewSeat ? { lastSrc: this.lastHurtSrc } : {}) });
      }
      case 'heroRevived': {
        const a = this.seat(e.seat);
        const b = this.seat(e.by);
        if (a) a.revived++;
        if (b && e.by !== e.seat) b.revives++;
        return this.ev('party.revive', { seat: e.seat, by: e.by, hp: Math.round(e.hp), x: R1(e.x), y: R1(e.y) });
      }
      case 'helpOk': {
        const a = this.seat(e.from);
        const b = this.seat(e.to);
        if (a) {
          a.helpGiven++;
          a.helpHeal += Math.round(e.heal);
        }
        if (b) b.helpGot++;
        return this.ev('party.help', { from: e.from, to: e.to, heal: Math.round(e.heal) });
      }
      case 'seatLost': {
        const a = this.seat(e.seat);
        if (a) a.lost++;
        return this.ev('party.lost', { seat: e.seat });
      }
      case 'seatReplaced': {
        // L-3: bé mới ngồi ghế này, không cộng tiếp số của bé cũ.
        const a = this.seat(e.seat);
        if (a) Object.assign(a, { downs: 0, revived: 0, revives: 0, helpGiven: 0, helpGot: 0, helpHeal: 0, lost: 0, back: 0 });
        return;
      }
      case 'seatBack': {
        const a = this.seat(e.seat);
        if (a) a.back++;
        return this.ev('party.back', { seat: e.seat });
      }
      case 'heroRespawn':
        this.prevPos = { ...h.pos };
        return this.ev('hero.respawn', { x: R1(h.pos.x), y: R1(h.pos.y), hp: h.hp, maxHp: h.maxHp, checkpoint: [R1(h.checkpoint.x), R1(h.checkpoint.y)] });
      case 'safeEntered':
        return this.ev('safe', { id: e.spawnId, healed: e.healed ? 1 : 0, hp: h.hp, maxHp: h.maxHp });
      case 'bossAwake':
        return this.ev('boss.awake', { name: e.name, phase: w.boss?.phase });
      case 'bossPhase':
        return this.ev('boss.phase', { phase: e.phase, hp: w.boss ? Math.round(w.boss.hp) : undefined });
      case 'bossStunned':
        return this.ev('boss.fx', { fx: 'stunned', x: R1(e.x), y: R1(e.y) });
      case 'bossSlam':
        return this.ev('boss.fx', { fx: 'slam', x: R1(e.x), y: R1(e.y), d: R1(dist(e, h.pos)) });
      case 'bossSpore':
        return this.ev('boss.fx', { fx: 'spore', x: R1(e.x), y: R1(e.y) });
      case 'bossFx':
        return this.ev('boss.fx', { fx: e.fx, x: R1(e.x), y: R1(e.y), ...(e.radius ? { r: Math.round(e.radius) } : {}) });
      case 'bossDefeated':
        return this.ev('boss.dead', { id: e.bossId, lv: e.level, x: R1(e.x), y: R1(e.y), ...(e.difficulty ? { diff: e.difficulty } : {}) });
      case 'chestOpened':
        return this.ev('chest', { id: e.spawnId, treasure: e.treasure ? 1 : 0, x: R1(e.x), y: R1(e.y) });
      case 'keyTaken':
        return this.ev('key', { id: e.spawnId, keys: h.keys });
      case 'doorOpened':
        return this.ev('door', { id: e.spawnId, open: 1, keys: h.keys });
      case 'doorLocked':
        return this.ev('door', { id: e.spawnId, open: 0, keys: h.keys, note: 'cửa khóa, thiếu chìa' });
      case 'exitLocked':
        return this.ev('exit', { id: e.spawnId, ok: 0, note: 'lối thoát còn khóa' });
      case 'exitReached':
        return this.ev('exit', { id: e.spawnId, ok: 1 });
      case 'supplyTaken':
        return this.ev('supply', { id: e.spawnId });
      case 'lightLit':
        return this.ev('light', { id: e.spawnId, x: R1(e.x), y: R1(e.y) });
      case 'cageGuarded':
        return this.ev('cage', { id: e.spawnId, guards: e.guards });
      case 'cartStop':
        return this.ev('cart.stop', { index: e.index, x: R1(e.x), y: R1(e.y) });
      case 'questRevealed':
        return this.ev('quest.reveal', { id: e.questId, spawn: e.spawnId });
      case 'questProgress':
        return this.ev('quest.prog', { id: e.questId, progress: e.progress, target: e.target, step: e.step });
      case 'questComplete':
        return this.ev('quest.done', { id: e.questId, tpl: e.templateId, diff: e.difficulty, ...(e.storyId ? { story: e.storyId } : {}), ...(e.stepOf ? { stepOf: e.stepOf } : {}) });
      case 'storyComplete':
        return this.ev('story.done', { id: e.storyId });
      case 'questLocked':
        return this.ev('quest.locked', { id: e.questId, goal: e.goal, needs: e.needs });
      case 'npcTalk':
        return this.ev('npc.talk', { id: e.npcId });
      case 'gateUse':
        return this.ev('gate', { region: e.regionId });
      case 'petTeleport':
        return this.ev('pet.tp', { x: R1(e.x), y: R1(e.y) });
      case 'petAlert':
        return this.ev('pet.alert', { x: R1(e.x), y: R1(e.y), tx: R1(e.targetX), ty: R1(e.targetY) });
      case 'petBeam':
        return;
      case 'hint':
        return this.ev('hint', { text: e.text });
      default:
        return;
    }
  }

  private readonly shotHit = new Set<number>();
  private projHitters: { name: string; uid?: number }[] = [];
  private lastHurtSrc = '';

  /** Ai gây sát thương cho anh hùng: ưu tiên đạn trúng cùng bước, rồi quái đang ra đòn gần nhất, rồi boss, rồi vùng nguy hiểm. */
  private attributeHurt(e: Extract<SimEvent, { type: 'heroHurt' }>): { name: string; uid?: number; via: string } {
    const w = this.w;
    const out = (name: string, via: string, uid?: number) => {
      this.lastHurtSrc = name;
      return { name, via, ...(uid !== undefined ? { uid } : {}) };
    };
    const ph = this.projHitters.shift();
    if (ph) return out(ph.name, 'projectile', ph.uid);
    let best: Enemy | null = null;
    let bd = Infinity;
    for (const en of w.enemies) {
      if (!en.alive) continue;
      const d = dist(en.pos, e) - en.radius - w.hero.radius;
      if ((en.state === 'attack' || en.attackHit) && d < bd && d < TILE * 3) {
        best = en;
        bd = d;
      }
    }
    if (best) return out(best.def.id, 'melee_guess', best.uid);
    const bo = w.boss;
    if (bo?.alive && bo.state !== 'dormant' && dist(bo.pos, e) < bo.radius + TILE * 10) return out(`boss:${bo.spec.id}`, 'boss_guess');
    if (w.inDanger(e, 8)) return out('hazard', 'danger_zone');
    return out('unknown', 'unknown');
  }

  // ------------------------------------------------------------------ anh hùng

  private heroCheck(now: number, input: HeroInput) {
    const w = this.w;
    const h = w.hero;
    if (bad(h.pos.x) || bad(h.pos.y)) this.warnOnce('hero_nan', 'nan_pos', { who: 'hero', x: h.pos.x, y: h.pos.y });
    if (bad(h.hp) || bad(h.mana)) this.warnOnce('hero_nan_hp', 'nan_value', { who: 'hero', hp: h.hp, mana: h.mana });
    if (h.hp > h.maxHp + 1e-6) this.warnOnce(`hp_over${Math.round(h.hp)}`, 'hp_over_max', { hp: h.hp, maxHp: h.maxHp });
    if (h.hp < 0) this.warnOnce('hp_neg', 'negative_value', { what: 'hero.hp', v: h.hp });
    if (h.mana < -1e-6) this.warnOnce('mana_neg', 'negative_value', { what: 'hero.mana', v: h.mana });
    if (h.mana > h.maxMana + 1e-6) this.warnOnce('mana_over', 'mana_over_max', { mana: h.mana, maxMana: h.maxMana });

    // Dịch chuyển tức thời (> 3 ô trong 1 bước) không do hồi sinh.
    if (!bad(h.pos.x) && dist(h.pos, this.prevPos) > TILE * 3) this.ev('hero.tp', { from: [R1(this.prevPos.x), R1(this.prevPos.y)], to: [R1(h.pos.x), R1(h.pos.y)] });
    this.prevPos = { x: h.pos.x, y: h.pos.y };

    if (now - this.checksAt >= 250) {
      this.checksAt = now;
      this.wallChecks(now);
    }

    // Đứng yên dù đang giữ phím di chuyển.
    const held = Math.abs(input.mx) + Math.abs(input.my) > 0.2 && (h.state === 'idle' || h.state === 'run');
    const st = this.stuck;
    if (!held || Number.isNaN(st.ax) || dist(h.pos, { x: st.ax, y: st.ay }) > 6) {
      if (st.warned) this.ev('hero.unstuck', { ms: Math.round(now - st.since), x: R1(h.pos.x), y: R1(h.pos.y) });
      st.ax = h.pos.x;
      st.ay = h.pos.y;
      st.since = now;
      st.warned = false;
    } else if (!st.warned && now - st.since >= this.stuckMs) {
      st.warned = true;
      const tx = Grid.tileOf(h.pos.x);
      const ty = Grid.tileOf(h.pos.y);
      const g = w.grid;
      this.warn('hero_stuck', { ms: Math.round(now - st.since), x: R1(h.pos.x), y: R1(h.pos.y), tile: [tx, ty], input: [R2(input.mx), R2(input.my)], solidNESW: [g.isSolid(tx, ty - 1), g.isSolid(tx + 1, ty), g.isSolid(tx, ty + 1), g.isSolid(tx - 1, ty)].map((b) => (b ? 1 : 0)).join(''), note: 'giữ phím di chuyển nhưng không nhúc nhích' });
    }

    // Trạng thái đặc biệt.
    if (h.state !== this.hLast.st && h.state !== 'idle' && h.state !== 'run') this.ev('hero.st', { from: this.hLast.st, to: h.state });

    // Làm chậm (mây bào tử) — chỉ đọc, không dọn vùng hết hạn.
    let slow = 1;
    for (const z of w.heroSlowZones) if (z.until > now && dist(h.pos, z) <= z.r) slow = Math.min(slow, z.mul);
    if (slow !== this.slowLast) {
      this.slowLast = slow;
      this.ev('hero.slow', { mul: R2(slow) });
    }

    if (now - this.lastHeroSample >= this.rates.heroMs) {
      const dt = (now - this.lastHeroSample) / 1000;
      const moved = dist(h.pos, { x: this.hLast.x, y: this.hLast.y });
      const changed = !(moved < 0.5) || h.state !== this.hLast.st || h.hp !== this.hLast.hp;
      if (changed || now - this.hLast.t >= 1000) {
        if (this.unexplainedHp !== 0) {
          this.ev('hero.hp', { delta: R1(this.unexplainedHp), hp: R1(h.hp), maxHp: h.maxHp, cause: this.unexplainedHp > 0 ? 'regen_or_potion' : 'untracked_damage' });
          this.unexplainedHp = 0;
        }
        const vx = dt > 0 && dt < 5 && !bad(moved) ? (h.pos.x - this.hLast.x) / dt : 0;
        const vy = dt > 0 && dt < 5 && !bad(moved) ? (h.pos.y - this.hLast.y) / dt : 0;
        this.ev('h', { x: R1(h.pos.x), y: R1(h.pos.y), tx: Grid.tileOf(h.pos.x), ty: Grid.tileOf(h.pos.y), vx: Math.round(vx), vy: Math.round(vy), fx: R2(h.facing.x), fy: R2(h.facing.y), st: h.state, hp: Math.round(h.hp), mp: Math.round(h.mana), layer: w.heroLayer() || undefined });
        this.hLast = { x: h.pos.x, y: h.pos.y, st: h.state, hp: h.hp, t: now };
      }
      this.lastHeroSample = now;
    }
  }

  private wallChecks(now: number) {
    const w = this.w;
    const h = w.hero;
    const hasHeroOverride = w.mechs.some((m) => m.inst.heroSolid);
    if (!hasHeroOverride && !bad(h.pos.x) && w.grid.isSolid(Grid.tileOf(h.pos.x), Grid.tileOf(h.pos.y))) {
      this.warn('hero_in_wall', { x: R1(h.pos.x), y: R1(h.pos.y), tile: [Grid.tileOf(h.pos.x), Grid.tileOf(h.pos.y)] });
    }
    const maxX = w.grid.w * TILE;
    const maxY = w.grid.h * TILE;
    const out = (p: { x: number; y: number }) => p.x < -TILE * 2 || p.y < -TILE * 2 || p.x > maxX + TILE * 2 || p.y > maxY + TILE * 2;
    if (out(h.pos)) this.warnOnce('hero_far', 'out_of_map', { who: 'hero', x: R1(h.pos.x), y: R1(h.pos.y) });
    for (const e of w.enemies) {
      if (!e.alive) continue;
      if (bad(e.pos.x) || bad(e.pos.y)) {
        this.warnOnce(`en_nan${e.uid}`, 'nan_pos', { who: e.def.id, u: e.uid });
        continue;
      }
      if (out(e.pos)) this.warnOnce(`en_far${e.uid}`, 'out_of_map', { who: e.def.id, u: e.uid, x: R1(e.pos.x), y: R1(e.pos.y) });
      else if (!e.hidden && w.grid.isSolid(Grid.tileOf(e.pos.x), Grid.tileOf(e.pos.y))) {
        this.warnOnce(`en_wall${e.uid}`, 'enemy_in_wall', { who: e.def.id, u: e.uid, x: R1(e.pos.x), y: R1(e.pos.y), state: e.state });
      }
    }
    const b = w.boss;
    if (b) {
      if (bad(b.pos.x) || bad(b.pos.y)) this.warnOnce('boss_nan', 'nan_pos', { who: 'boss' });
      else if (out(b.pos)) this.warnOnce('boss_far', 'out_of_map', { who: 'boss', x: R1(b.pos.x), y: R1(b.pos.y) });
      if (bad(b.hp) || b.hp > b.maxHp + 1e-6 || b.hp < 0) this.warnOnce('boss_hp', 'negative_value', { what: 'boss.hp', v: b.hp, maxHp: b.maxHp });
    }
    for (const p of w.projectiles) if (bad(p.pos.x) || bad(p.pos.y)) this.warnOnce(`pr_nan${p.id}`, 'nan_pos', { who: 'projectile', id: p.id });
    void now;
  }

  // ------------------------------------------------------------------ quái + boss

  private enemies(now: number) {
    const w = this.w;
    const h = w.hero;
    for (const e of w.enemies) {
      let l = this.en.get(e.uid);
      if (!l) {
        if (!this.known.has(e.uid)) {
          this.known.add(e.uid);
          this.ev('en.spawn', { u: e.uid, id: e.def.id, x: R1(e.pos.x), y: R1(e.pos.y), lv: e.level, hp: e.maxHp });
        }
        l = { t: -1e9, x: e.pos.x, y: e.pos.y, st: e.state, aggro: e.aggro, hp: e.hp, attackHit: false };
        this.en.set(e.uid, l);
      }
      if (e.hp < 0 || bad(e.hp) || e.hp > e.maxHp + 1e-6) this.warnOnce(`en_hp${e.uid}`, 'negative_value', { what: `${e.def.id}.hp`, v: e.hp, maxHp: e.maxHp });
      if (e.state !== l.st) {
        if (l.st === 'attack') this.ev('en.atk.end', { u: e.uid, id: e.def.id, hit: this.hurtsByUid.get(e.uid) ? 1 : 0, to: e.state });
        if (e.state === 'attack') this.hurtsByUid.delete(e.uid);
        if (e.state !== 'dead') this.ev('en.st', { u: e.uid, id: e.def.id, from: l.st, to: e.state, x: R1(e.pos.x), y: R1(e.pos.y), hp: Math.round(e.hp), d: R1(dist(e.pos, h.pos)) });
        l.st = e.state;
      }
      if (e.aggro !== l.aggro) {
        l.aggro = e.aggro;
        this.ev('en.aggro', { u: e.uid, id: e.def.id, on: e.aggro ? 1 : 0, d: R1(dist(e.pos, h.pos)), x: R1(e.pos.x), y: R1(e.pos.y) });
      }
      if (!e.alive) continue;
      const d = dist(e.pos, h.pos);
      const near = d <= this.rates.nearTiles * TILE || e.aggro;
      const period = near ? this.rates.nearMs : this.rates.farMs;
      if (now - l.t >= period) {
        l.t = now;
        const moved = dist(e.pos, { x: l.x, y: l.y });
        if (moved > 1 || (near && now % 2000 < 20)) {
          l.x = e.pos.x;
          l.y = e.pos.y;
          this.ev('e', { u: e.uid, id: e.def.id, x: R1(e.pos.x), y: R1(e.pos.y), st: e.state, hp: Math.round(e.hp), d: Math.round(d), ...(e.aggro ? { ag: 1 } : {}), ...(e.hidden ? { hid: 1 } : {}) });
        }
      }
    }
    if (this.shotHit.size > 400) this.shotHit.clear();
  }

  private boss(now: number) {
    const b = this.w.boss;
    if (!b) return;
    const h = this.w.hero;
    const l = this.bossLast;
    if (b.state !== l.st) {
      this.ev('boss.state', { from: l.st, to: b.state, phase: b.phase, x: R1(b.pos.x), y: R1(b.pos.y), hp: Math.round(b.hp), d: R1(dist(b.pos, h.pos)) });
      l.st = b.state;
    }
    const awake = b.state !== 'dormant' && b.alive;
    if (now - l.t >= (awake ? this.rates.bossMs : 5000)) {
      l.t = now;
      if (dist(b.pos, { x: l.x, y: l.y }) > 0.5 || b.hp !== l.hp || b.phase !== l.ph || !awake) {
        l.x = b.pos.x;
        l.y = b.pos.y;
        l.hp = b.hp;
        l.ph = b.phase;
        this.ev('b', { x: R1(b.pos.x), y: R1(b.pos.y), st: b.state, ph: b.phase, hp: Math.round(b.hp), d: Math.round(dist(b.pos, h.pos)) });
      }
    }
  }

  // ------------------------------------------------------------------ tầm nhìn + cơ chế

  private vision(now: number) {
    const w = this.w;
    const v = this.visLast;
    if (w.clock.phase !== v.phase || Math.abs(w.visionRadius - v.r) >= 0.25 || Number.isNaN(v.r)) {
      this.ev('vis', { r: w.visionRadius, phase: w.clock.phase, night: R2(w.clock.nightness), untilSwitchMs: Math.round(w.clock.untilSwitchMs) });
      v.r = w.visionRadius;
      v.phase = w.clock.phase;
    }
    if (w.visionRadius <= 0 || bad(w.visionRadius)) this.warnOnce('vis_bad', 'bad_vision', { r: w.visionRadius });
    void now;
  }

  private mechs(now: number) {
    const w = this.w;
    if (!w.mechs.length || now - this.mechAt < 1000) return;
    this.mechAt = now;
    for (const m of w.mechs) {
      let s: string;
      try {
        s = JSON.stringify(m.inst.snapshot?.() ?? null);
      } catch {
        continue;
      }
      if (this.mechLast.get(m.id) === s) continue;
      this.mechLast.set(m.id, s);
      this.ev('mech.state', { id: m.id, s: s.length > 600 ? `${s.slice(0, 600)}…` : s });
    }
  }

  // ------------------------------------------------------------------ kết thúc

  summary(result: string, extra: Record<string, unknown> = {}) {
    const w = this.w;
    const h = w.hero;
    this.ev('lvl.sum', {
      result,
      simMs: Math.round(w.time),
      steps: this.steps,
      hp: Math.round(h.hp),
      maxHp: h.maxHp,
      ...this.totals,
      ...(this.seats
        ? { party: { ...this.partyInfo(), hostFromTick: this.hostFromTick, ...(this.hostToTick !== null ? { hostToTick: this.hostToTick } : {}), seats: this.seats.map((x) => ({ ...x })) } }
        : {}),
      ...extra,
    });
  }
}
