// Thế giới mô phỏng một màn: bước cố định 60 Hz, xác định (cùng seed + cùng input → cùng kết quả).
// Không phụ thuộc Phaser → chạy được trong test/bot. Phaser chỉ đọc trạng thái để vẽ.
import type { Content } from '@/content';
import { Rng } from '@/core/rng';
import { mitigate, type Stats } from '@/domain/character/stats';
import { createBoss, type BossBase } from './boss';
import { inShape } from './shapes';
import { mechanismForKind, type MechGoal, type MechanismInstance, type MechanismModule } from './mechanisms';
import { Pet, type PetKind } from './pet';
import { Enemy, getBehavior } from './enemy';
import { FlowField } from './flowField';
import { Grid, Tile, TILE, type Vec } from './grid';
import { getSkill } from './skills';
import { isComplete, newQuestState, questLogic, type QuestEventHook, type QuestState } from './quests';
import { Hero } from './hero';
import type { LevelDef, Spawn } from './level';
import type { HeroInput, SimEvent, TelegraphShape } from './types';
import { clockAt, DAY_NIGHT, Vision, type ClockState } from './vision';

export const STEP_MS = 1000 / 60;

export interface WorldSnapshot {
  v: 1;
  time: number;
  hero: { x: number; y: number; hp: number; mana: number; keys: number };
  checkpoint: Vec;
  openedDoors: string[];
  openedChests: string[];
  takenKeys: string[];
  defeated: string[];
  explored?: string;
  bossDefeated?: boolean;
  /** Bản lưu cũ (Gấu Rêu 2 pha). */
  bossPhase2?: boolean;
  bossPhase?: number;
  questDone?: string[];
  quests?: { id: string; progress: number; done: boolean; revealed: boolean; step: string }[];
  /** Trạng thái cơ chế vùng theo id module. */
  mech?: Record<string, unknown>;
}

export interface Projectile {
  id: number;
  ownerUid: number;
  pos: Vec;
  prev: Vec;
  vel: Vec;
  radius: number;
  damage: number;
  knockback: number;
  rangeLeft: number;
}

export interface HeroShot {
  id: number;
  pos: Vec;
  prev: Vec;
  vel: Vec;
  radius: number;
  damage: number;
  rangeLeft: number;
  pierceLeft: number;
  hit: Set<number>;
  fx: string;
  aoeRadius: number;
  aoeDamage: number;
}

export interface Chest {
  spawn: Spawn;
  opened: boolean;
  /** Rương kho báu nhiệm vụ: ẩn tới khi đọc đủ mảnh bản đồ. */
  hidden: boolean;
}
export interface Trap {
  spawn: Spawn;
  /** Pha hiện tại: ẩn → báo trước → gai bật → thu. */
  phase: 'hidden' | 'warn' | 'active' | 'retract';
}

/** Vùng nguy hiểm đang báo trước (cam) — để bot và AI biết né; lớp vẽ dùng sự kiện telegraph. */
export interface Danger {
  shape: TelegraphShape;
  until: number;
  owner: unknown;
}

export interface WorldOptions {
  seed: string;
  heroStats: Stats;
  /** Rương đã mở từ trước (khóa phần thưởng đã cấp) → hiện mở sẵn khi vào lại. */
  openedChests?: ReadonlySet<string>;
  /** Pet đồng hành đã chọn (mở ở cấp 10). */
  petId?: PetKind | null;
}

const INTERACT_RANGE = TILE * 0.95;

export class World {
  readonly grid: Grid;
  readonly flow: FlowField;
  readonly rng: Rng;
  readonly hero: Hero;
  readonly enemies: Enemy[] = [];
  readonly projectiles: Projectile[] = [];
  readonly heroShots: HeroShot[] = [];
  readonly chests: Chest[] = [];
  readonly keysOnGround: Spawn[] = [];
  readonly doors: Spawn[] = [];
  readonly traps: Trap[] = [];
  readonly safes: Spawn[] = [];
  readonly exits: Spawn[] = [];
  boss: BossBase | null = null;
  readonly dangers: Danger[] = [];
  /** Cơ chế riêng của vùng (module đăng ký theo loại điểm sinh). */
  readonly mechs: { id: string; inst: MechanismInstance }[] = [];
  pet: Pet | null = null;
  readonly quests: QuestState[];
  /** Vật thể nhiệm vụ đã làm xong (id spawn). */
  readonly questDone = new Set<string>();
  readonly questObjects: Spawn[] = [];
  readonly supplies: Spawn[] = [];
  /** Làng: NPC, cổng vùng, tháp. */
  readonly npcs: Spawn[] = [];
  private pillars = new Set<number>();
  /** Ô rêu tối đang bật (đi chậm). */
  readonly slowTiles = new Set<number>();
  private mossSpawns: Spawn[] = [];
  readonly vision: Vision;
  readonly hasDayNight: boolean;
  clock: ClockState;
  /** Bán kính nhìn hiện tại (ô) — co giãn mượt theo ngày đêm. */
  visionRadius: number = DAY_NIGHT.dayRadius;
  time = 0;
  tick = 0;
  private events: SimEvent[] = [];
  private nextProjectileId = 1;
  private lastSafeId = '';

  constructor(
    readonly level: LevelDef,
    readonly content: Content,
    opts: WorldOptions,
  ) {
    this.grid = new Grid(level.grid.w, level.grid.h, level.grid.tiles);
    this.flow = new FlowField(this.grid);
    this.rng = new Rng(opts.seed);
    const heroSpawn = level.spawns.find((s) => s.kind === 'hero')!;
    this.hero = new Hero(center(heroSpawn), opts.heroStats, content.combat);
    let uid = 1;
    const mechSpawns = new Map<MechanismModule, Spawn[]>();
    for (const s of level.spawns) {
      switch (s.kind) {
        case 'enemy': {
          const def = content.enemies.get(s.enemyId ?? '');
          if (!def) throw new Error(`Màn ${level.id}: quái lạ ${s.enemyId}`);
          this.enemies.push(new Enemy(uid++, s.id, def, level.level, center(s), !!s.elite, s.questId, s.guardOf));
          break;
        }
        case 'chest':
          this.chests.push({ spawn: s, opened: opts.openedChests?.has(s.id) ?? false, hidden: false });
          break;
        case 'treasure':
          this.chests.push({ spawn: s, opened: false, hidden: true });
          this.questObjects.push(s);
          break;
        case 'light':
        case 'cage':
        case 'clue':
          this.questObjects.push(s);
          break;
        case 'supply':
          this.supplies.push(s);
          this.questObjects.push(s);
          break;
        case 'key':
          this.keysOnGround.push(s);
          break;
        case 'door':
          this.doors.push(s);
          break;
        case 'spike':
          this.traps.push({ spawn: s, phase: 'hidden' });
          break;
        case 'safe':
          this.safes.push(s);
          break;
        case 'exit':
          this.exits.push(s);
          break;
        case 'boss': {
          const bossId = s.bossId ?? content.regionById.get(level.regionId)?.bossId;
          if (!bossId) throw new Error(`Màn ${level.id}: vùng ${level.regionId} không có boss`);
          this.boss = createBoss(bossId, level.level, center(s), s.id);
          break;
        }
        case 'pillar':
          this.pillars.add(s.ty * level.grid.w + s.tx);
          break;
        case 'moss':
          this.mossSpawns.push(s);
          break;
        case 'npc':
        case 'gate':
        case 'tower':
          this.npcs.push(s);
          break;
        case 'hero':
          break;
        default: {
          const mod = mechanismForKind(s.kind);
          if (!mod) throw new Error(`Màn ${level.id}: loại vật lạ ${s.kind}`);
          mechSpawns.set(mod, [...(mechSpawns.get(mod) ?? []), s]);
        }
      }
    }
    for (const [mod, list] of mechSpawns) this.mechs.push({ id: mod.id, inst: mod.create(this, list) });
    this.flow.update(Grid.tileOf(this.hero.pos.x), Grid.tileOf(this.hero.pos.y), true);
    this.quests = (level.quests ?? []).map(newQuestState);
    if (opts.petId) this.pet = new Pet(opts.petId, { x: this.hero.pos.x - TILE * 0.6, y: this.hero.pos.y });
    this.hasDayNight = content.regionById.get(level.regionId)?.hasDayNight ?? false;
    this.clock = clockAt(0, this.hasDayNight);
    this.vision = new Vision(this.grid, [
      ...this.safes.map((s) => ({ pos: center(s), radius: 2.5 })),
      ...this.exits.map((s) => ({ pos: center(s), radius: 2 })),
      // Phòng boss luôn sáng — trẻ phải thấy rõ đòn và cột để nấp.
      ...level.spawns.filter((s) => s.kind === 'boss').map((s) => ({ pos: center(s), radius: 9 })),
    ]);
    if (level.regionId === 'village') this.vision.lightAll();
    this.updateVision();
  }

  private updateVision() {
    const prevNight = this.clock.phase === 'night' || this.clock.phase === 'dusk';
    this.clock = clockAt(this.time, this.hasDayNight);
    const nowNight = this.clock.phase === 'night' || this.clock.phase === 'dusk';
    if (nowNight !== prevNight) this.emit({ type: 'hint', text: nowNight ? 'nightfall' : 'daybreak' });
    let mul = 1;
    for (const m of this.mechs) mul = Math.min(mul, m.inst.visionMul?.(this) ?? 1);
    const target = (DAY_NIGHT.dayRadius + (DAY_NIGHT.nightRadius - DAY_NIGHT.dayRadius) * this.clock.nightness) * mul;
    // Làm tròn 0,5 ô để không tính lại tầm nhìn mỗi bước khi đang co giãn.
    this.visionRadius = Math.round(target * 2) / 2;
    // Pet chỉ CỘNG vùng sáng quanh nó (không có pet vẫn đủ tầm nhìn tối thiểu).
    this.vision.update(this.hero.pos, this.visionRadius, this.pet ? [{ pos: this.pet.pos, radius: this.pet.def.light }] : []);
  }

  emit(e: SimEvent) {
    this.events.push(e);
  }

  /** Báo trước vùng đòn: vẽ cam (sự kiện) + ghi vào danh sách nguy hiểm tới hết durationMs + lingerMs. */
  warn(shape: TelegraphShape, durationMs: number, lingerMs = 0, owner: unknown = null) {
    this.dangers.push({ shape, until: this.time + durationMs + lingerMs, owner });
    this.emit({ type: 'telegraph', uid: -1, shape, durationMs });
  }

  /** Bỏ các vùng nguy hiểm của một chủ (đòn đã kết thúc sớm). */
  clearDangers(owner: unknown) {
    for (let i = this.dangers.length - 1; i >= 0; i--) if (this.dangers[i]!.owner === owner) this.dangers.splice(i, 1);
  }

  /** Điểm có nằm trong vùng đang báo trước nào không. */
  inDanger(p: Vec, pad = 0): boolean {
    return this.dangers.some((d) => inShape(d.shape, p, pad));
  }

  /** Lấy và xóa sự kiện tích lũy từ lần gọi trước. */
  drainEvents(): SimEvent[] {
    const out = this.events;
    this.events = [];
    return out;
  }

  step(input: HeroInput) {
    const dt = STEP_MS;
    this.time += dt;
    this.tick++;
    const h = this.hero;
    h.prev.x = h.pos.x;
    h.prev.y = h.pos.y;
    for (const e of this.enemies) {
      e.prev.x = e.pos.x;
      e.prev.y = e.pos.y;
    }
    if (this.boss) {
      this.boss.prev.x = this.boss.pos.x;
      this.boss.prev.y = this.boss.pos.y;
    }
    this.updateHero(input, dt);
    for (const m of this.mechs) m.inst.update?.(this, dt);
    this.flow.update(Grid.tileOf(h.pos.x), Grid.tileOf(h.pos.y));
    // Quái ở xa và chưa phát hiện người chơi thì "ngủ" — mê cung lớn trăm quái vẫn nhẹ.
    const wake = 16 * TILE;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (!e.aggro && Math.abs(e.pos.x - h.pos.x) + Math.abs(e.pos.y - h.pos.y) > wake * 1.4) continue;
      getBehavior(e.def.behavior)(e, this, dt);
    }
    for (let i = this.dangers.length - 1; i >= 0; i--) if (this.dangers[i]!.until <= this.time) this.dangers.splice(i, 1);
    if (this.boss) this.boss.update(this, dt);
    if (this.pet) {
      this.pet.prev.x = this.pet.pos.x;
      this.pet.prev.y = this.pet.pos.y;
      if (this.hero.state !== 'down') this.pet.update(this, dt);
    }
    this.separate();
    this.updateProjectiles(dt);
    this.updateHeroShots(dt);
    this.updateTraps();
    this.updateVision();
  }

  // ------------------------------------------------------------------ anh hùng

  /** Thông số đòn đánh thường theo vũ khí (cận chiến hoặc tầm xa). */
  private swing() {
    const h = this.hero;
    const c = this.content.combat;
    return h.weapon === 'sword' || h.weapon === 'hammer' ? c[h.weapon] : c.ranged[h.weapon];
  }

  private updateHero(input: HeroInput, dt: number) {
    const h = this.hero;
    const cfg = this.content.combat;
    const now = this.time;

    if (h.state === 'down') {
      if (now - h.downAt >= cfg.hero.respawnMs) this.respawnHero();
      return;
    }
    h.mana = Math.min(h.maxMana, h.mana + (h.manaRegen * dt) / 1000);
    if (input.attack) h.attackBufferedAt = now;
    const sw = this.swing();

    // Kết thúc đòn / kỹ năng / đỡ.
    if (h.state === 'attack' && now - h.attackAt >= sw.windupMs + sw.recoverMs) h.setState('idle', now);
    if (h.state === 'cast' && h.castSkill && now - h.castAt >= h.castSkill.castMs + 180) {
      h.castSkill = null;
      h.setState('idle', now);
    }
    if (h.state === 'hurt' && now >= h.knock.until) h.setState('idle', now);
    if (h.state === 'block' && now >= h.blockUntil) h.setState('idle', now);
    const busy = h.state === 'attack' || h.state === 'cast' || h.state === 'hurt';

    // Kỹ năng (K / L / Space).
    if (input.skill && !busy) this.tryCast(input.skill, input);

    // Đánh thường (có đệm phím: bấm sớm trong lúc đang vung vẫn được tính).
    if (!busy && h.state !== 'cast' && now - h.attackBufferedAt <= cfg.hero.inputBufferMs) {
      h.attackBufferedAt = -Infinity;
      if (input.mx || input.my) h.setFacing(input.mx, input.my);
      if (!h.ranged) this.aimAssist();
      h.attackAt = now;
      h.attackHitDone = false;
      h.setState('attack', now);
      this.emit({ type: 'heroAttack', facing: { ...h.facing } });
    }
    if (h.state === 'attack' && !h.attackHitDone && now - h.attackAt >= sw.windupMs) {
      h.attackHitDone = true;
      if (h.ranged) {
        const r = cfg.ranged[h.weapon as keyof typeof cfg.ranged];
        this.fireHeroShot(this.aimRanged(r.rangeTiles), { speed: r.projectileSpeed, rangeTiles: r.rangeTiles, radius: r.radius, damageMul: r.damageMul, fx: r.fx, pierce: 0, aoeRadius: 0, aoeMul: 0 });
      } else this.swordHit();
    }
    if (h.state === 'cast' && h.castSkill && !h.castDone && now - h.castAt >= h.castSkill.castMs) {
      h.castDone = true;
      getSkill(h.castSkill.behavior).release(this, h.castSkill);
    }

    // Di chuyển.
    let mx = input.mx;
    let my = input.my;
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    if (now < h.knock.until) {
      this.grid.moveCircle(h.pos, h.radius, (h.knock.vx * dt) / 1000, (h.knock.vy * dt) / 1000);
    } else if (h.state !== 'hurt') {
      const slow = this.speedMulAt(Grid.tileOf(h.pos.x), Grid.tileOf(h.pos.y));
      const factor = (h.state === 'attack' ? sw.moveFactor : h.state === 'cast' ? 0.3 : h.state === 'block' ? 0.5 : 1) * slow;
      const step = (h.speed * factor * dt) / 1000;
      const locked = h.state === 'attack' || h.state === 'cast' || h.state === 'block';
      if (len > 0.1) {
        if (!locked) h.setFacing(mx, my);
        this.grid.moveCircle(h.pos, h.radius, mx * step, my * step);
        if (!locked) h.setState('run', now);
        h.stride += step;
        if (h.stride >= TILE * 0.9) {
          h.stride = 0;
          this.emit({ type: 'heroStep' });
        }
      } else if (h.state === 'run') h.setState('idle', now);
    }

    this.pickUpKeys();
    this.pickUpSupplies();
    this.checkSafe();
    if (input.interact) this.interact();
  }

  private tryCast(key: 'K' | 'L' | 'SPACE', input: HeroInput) {
    const h = this.hero;
    const skill = h.skills[key];
    const now = this.time;
    if (!skill) return this.emit({ type: 'skillFail', key, reason: 'locked' });
    if (now < (h.cooldownUntil[key] ?? 0)) return this.emit({ type: 'skillFail', key, reason: 'cooldown' });
    if (h.mana < skill.manaCost) return this.emit({ type: 'skillFail', key, reason: 'mana' });
    h.mana -= skill.manaCost;
    h.cooldownUntil[key] = now + skill.cooldownMs;
    if (input.mx || input.my) h.setFacing(input.mx, input.my);
    h.castSkill = skill;
    h.castAt = now;
    h.castDone = false;
    h.setState('cast', now);
    this.emit({ type: 'skillCast', key, skillId: skill.id, behavior: skill.behavior });
  }

  /** Hướng bắn hỗ trợ: quái/boss gần nhất trong tầm, ±50° hướng nhìn, không bị tường chặn (Input 3.2). */
  aimRanged(rangeTiles: number): Vec {
    const h = this.hero;
    const range = rangeTiles * TILE;
    let best: Vec | null = null;
    let bestScore = Infinity;
    const consider = (pos: Vec) => {
      const dx = pos.x - h.pos.x;
      const dy = pos.y - h.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > range || d < 1) return;
      const cos = (dx * h.facing.x + dy * h.facing.y) / d;
      if (cos < 0.64 || !this.grid.lineOfSight(h.pos.x, h.pos.y, pos.x, pos.y)) return;
      const score = d * (2 - cos);
      if (score < bestScore) {
        bestScore = score;
        best = { x: dx / d, y: dy / d };
      }
    };
    for (const e of this.enemies) if (e.alive) consider(e.pos);
    if (this.boss?.alive && this.boss.state !== 'dormant') consider(this.boss.pos);
    if (best) h.setFacing((best as Vec).x, (best as Vec).y);
    return best ?? { ...h.facing };
  }

  fireHeroShot(dir: Vec, o: { speed: number; rangeTiles: number; radius: number; damageMul: number; fx: string; pierce: number; aoeRadius: number; aoeMul: number }) {
    const h = this.hero;
    const shot: HeroShot = {
      id: this.nextProjectileId++,
      pos: { x: h.pos.x + dir.x * (h.radius + 6), y: h.pos.y + dir.y * (h.radius + 6) },
      prev: { x: h.pos.x, y: h.pos.y },
      vel: { x: dir.x * o.speed, y: dir.y * o.speed },
      radius: o.radius,
      damage: Math.round(h.atk * o.damageMul),
      rangeLeft: o.rangeTiles * TILE,
      pierceLeft: o.pierce,
      hit: new Set(),
      fx: o.fx,
      aoeRadius: o.aoeRadius,
      aoeDamage: Math.round(h.atk * o.damageMul * o.aoeMul),
    };
    this.heroShots.push(shot);
    this.emit({ type: 'heroShot', id: shot.id, fx: shot.fx });
  }

  private updateHeroShots(dt: number) {
    for (let i = this.heroShots.length - 1; i >= 0; i--) {
      const p = this.heroShots[i]!;
      p.prev.x = p.pos.x;
      p.prev.y = p.pos.y;
      const sx = (p.vel.x * dt) / 1000;
      const sy = (p.vel.y * dt) / 1000;
      p.pos.x += sx;
      p.pos.y += sy;
      p.rangeLeft -= Math.hypot(sx, sy);
      let gone = false;
      let hitAt: Vec | null = null;
      {
        for (const e of this.enemies) {
          if (!e.alive || p.hit.has(e.uid)) continue;
          if (Math.hypot(e.pos.x - p.pos.x, e.pos.y - p.pos.y) > e.radius + p.radius) continue;
          p.hit.add(e.uid);
          hitAt = { ...e.pos };
          // Đánh xa: hit-stop chỉ dừng quái (DECISIONS), đẩy nhẹ.
          this.hitEnemy(e, p.damage, p.prev, 120, 60);
          if (p.pierceLeft-- <= 0) {
            gone = true;
            break;
          }
        }
        const b = this.boss;
        if (!gone && b?.alive && !p.hit.has(-1) && Math.hypot(b.pos.x - p.pos.x, b.pos.y - p.pos.y) <= b.radius + p.radius) {
          p.hit.add(-1);
          if (b.invulnerable) this.emit({ type: 'blocked', uid: -1, x: b.pos.x, y: b.pos.y });
          else {
            const exposed = b.exposed;
            const dmg = b.takeHit(this, p.damage);
            this.emit({ type: 'bossHit', damage: dmg, x: b.pos.x, y: b.pos.y, exposed, killed: !b.alive });
          }
          hitAt = { ...b.pos };
          gone = true;
        }
      }
      if (!gone && (this.grid.isSolid(Grid.tileOf(p.pos.x), Grid.tileOf(p.pos.y)) || p.rangeLeft <= 0)) gone = true;
      if (gone) {
        if (hitAt) p.pos = hitAt;
        if (p.aoeRadius > 0) this.explode(p);
        this.heroShots.splice(i, 1);
        this.emit({ type: 'heroShotGone', id: p.id, x: p.pos.x, y: p.pos.y, fx: p.fx, aoe: p.aoeRadius });
      }
    }
  }

  /** Nổ vùng nhỏ (Tia Lửa): trúng quái quanh điểm nổ, không xuyên tường. */
  private explode(p: HeroShot) {
    for (const e of this.enemies) {
      if (!e.alive || p.hit.has(e.uid)) continue;
      if (Math.hypot(e.pos.x - p.pos.x, e.pos.y - p.pos.y) > p.aoeRadius + e.radius) continue;
      if (!this.grid.lineOfSight(p.prev.x, p.prev.y, e.pos.x, e.pos.y)) continue;
      this.hitEnemy(e, p.aoeDamage, p.pos, 160, 40);
    }
  }

  /** Ngắm hỗ trợ: xoay đòn về quái gần nhất trong tầm & trong ±60° hướng đang nhìn. */
  private aimAssist() {
    const h = this.hero;
    const sw = this.swing();
    const range = ('range' in sw ? sw.range : 80) + 40;
    let best: Enemy | null = null;
    let bestScore = Infinity;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dx = e.pos.x - h.pos.x;
      const dy = e.pos.y - h.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > range + e.radius || d < 1) continue;
      const cos = (dx * h.facing.x + dy * h.facing.y) / d;
      if (cos < 0.5) continue;
      const score = d * (2 - cos);
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    const b = this.boss;
    if (b?.alive && b.state !== 'dormant') {
      const d = Math.hypot(b.pos.x - h.pos.x, b.pos.y - h.pos.y);
      if (d <= range + b.radius && (!best || d < bestScore)) best = b as unknown as Enemy;
    }
    if (best) h.setFacing(best.pos.x - h.pos.x, best.pos.y - h.pos.y);
  }

  private swordHit() {
    const h = this.hero;
    const sw = this.content.combat[h.weapon === 'hammer' ? 'hammer' : 'sword'];
    const atk = Math.round(h.atk * sw.damageMul);
    const halfArc = Math.cos(((sw.arcDeg / 2) * Math.PI) / 180);
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dx = e.pos.x - h.pos.x;
      const dy = e.pos.y - h.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > sw.range + e.radius) continue;
      if (d > e.radius && (dx * h.facing.x + dy * h.facing.y) / d < halfArc) continue;
      if (!this.grid.lineOfSight(h.pos.x, h.pos.y, e.pos.x, e.pos.y)) continue;
      this.hitEnemy(e, atk, h.pos, sw.knockback, sw.hitstopMs);
    }
    const b = this.boss;
    if (b?.alive) {
      const dx = b.pos.x - h.pos.x;
      const dy = b.pos.y - h.pos.y;
      const d = Math.hypot(dx, dy);
      if (d <= sw.range + b.radius && (d <= b.radius || (dx * h.facing.x + dy * h.facing.y) / d >= halfArc)) {
        if (b.invulnerable) this.emit({ type: 'blocked', uid: -1, x: b.pos.x, y: b.pos.y });
        else {
          const exposed = b.exposed;
          const dmg = b.takeHit(this, Math.round(atk * (0.9 + this.rng.next() * 0.2)));
          this.emit({ type: 'bossHit', damage: dmg, x: b.pos.x, y: b.pos.y, exposed, killed: !b.alive });
        }
      }
    }
  }

  /** Hệ số tốc độ tại ô (rêu tối của boss, bùn…). */
  speedMulAt(tx: number, ty: number): number {
    let mul = this.slowTiles.has(ty * this.grid.w + tx) ? 0.55 : 1;
    for (const m of this.mechs) mul = Math.min(mul, m.inst.speedMul?.(tx, ty) ?? 1);
    return mul;
  }

  /** Lưới vừa đổi (cửa mở, cầu sửa, tường dịch) → tính lại đường đi và tầm nhìn tĩnh. */
  gridChanged() {
    this.flow.update(Grid.tileOf(this.hero.pos.x), Grid.tileOf(this.hero.pos.y), true);
    this.vision.bakeStatic();
  }

  /** Việc cơ chế vùng đang chờ người chơi làm (gợi ý / bot). */
  mechGoals(): MechGoal[] {
    return this.mechs.flatMap((m) => m.inst.goals?.(this) ?? []);
  }

  isPillar(tx: number, ty: number): boolean {
    return this.pillars.has(ty * this.grid.w + tx);
  }

  /** GĐ2 boss: rêu tối lan ra các góc. */
  spawnSlowZones() {
    for (const m of this.mossSpawns) this.slowTiles.add(m.ty * this.grid.w + m.tx);
  }

  hitEnemy(e: Enemy, atk: number, from: Vec, knockback: number, hitstopMs: number) {
    const now = this.time;
    if (e.shieldBlocks(from, now)) {
      this.emit({ type: 'blocked', uid: e.uid, x: e.pos.x, y: e.pos.y });
      return;
    }
    const variance = 0.9 + this.rng.next() * 0.2;
    const dmg = mitigate(Math.round(atk * variance), e.defense);
    e.hp = Math.max(0, e.hp - dmg);
    e.aggro = true;
    const killed = e.hp <= 0;
    this.emit({ type: 'enemyHit', uid: e.uid, damage: dmg, x: e.pos.x, y: e.pos.y, killed });
    if (killed) {
      e.setState('dead', now);
      this.emit({
        type: 'enemyDefeated',
        uid: e.uid,
        enemyId: e.def.id,
        spawnId: e.spawnId,
        level: e.level,
        x: e.pos.x,
        y: e.pos.y,
        elite: e.elite,
      });
      const spawn = this.level.spawns.find((x) => x.id === e.spawnId);
      if (spawn) this.questHook('enemyDefeated', spawn);
      return;
    }
    e.freezeUntil = now + hitstopMs;
    const dx = e.pos.x - from.x;
    const dy = e.pos.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const k = this.content.combat;
    e.knock = { vx: (dx / len) * knockback, vy: (dy / len) * knockback, until: now + hitstopMs + k.enemyKnockbackMs };
    // Đang báo trước/ra đòn thì không bị ngắt (đòn đã báo phải giữ lời) — chỉ bị đẩy.
    if (e.state !== 'telegraph' && e.state !== 'attack') e.setState('hurt', now, hitstopMs + k.enemyHurtStunMs);
  }

  damageHero(atk: number, from: Vec, knockback: number) {
    const h = this.hero;
    const now = this.time;
    if (h.invulnerable(now)) return;
    // Khiên Sao: chặn hết đòn phía trước.
    if (now < h.starShieldUntil && h.facesToward(from, h.starShieldArcDeg)) {
      this.emit({ type: 'heroBlock', x: h.pos.x, y: h.pos.y, full: true });
      return;
    }
    let mul = 1;
    // Cầm khiên + không đang đánh + đòn trực diện → tự đỡ (clip block thay hurt), nhận ít sát thương hơn.
    const sb = this.content.combat.shieldBlock;
    if (h.hasShield && !h.attacking && h.facesToward(from, sb.frontArcDeg)) mul = sb.damageTaken;
    const dmg = Math.max(1, Math.round(mitigate(atk, h.def) * mul));
    h.hp = Math.max(0, h.hp - dmg);
    this.emit({ type: 'heroHurt', damage: dmg, x: h.pos.x, y: h.pos.y });
    if (h.hp <= 0) {
      h.setState('down', now);
      h.downAt = now;
      h.knock.until = 0;
      this.emit({ type: 'heroDown' });
      return;
    }
    const cfg = this.content.combat.hero;
    h.iframesUntil = now + cfg.iframesMs;
    if (mul < 1) {
      this.emit({ type: 'heroBlock', x: h.pos.x, y: h.pos.y, full: false });
      h.blockUntil = now + 250;
      h.setState('block', now);
      return;
    }
    const dx = h.pos.x - from.x;
    const dy = h.pos.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const kb = knockback || cfg.knockbackSpeed;
    h.knock = { vx: (dx / len) * kb, vy: (dy / len) * kb, until: now + cfg.knockbackMs };
    h.setState('hurt', now);
  }

  private respawnHero() {
    const h = this.hero;
    h.pos = { ...h.checkpoint };
    h.prev = { ...h.checkpoint };
    h.hp = h.maxHp;
    h.mana = h.maxMana;
    h.iframesUntil = this.time + 2000;
    h.setState('idle', this.time);
    for (const e of this.enemies) e.reset(this.time);
    this.boss?.reset(this.time);
    if (this.pet) this.pet.pos = { x: h.checkpoint.x - TILE * 0.6, y: h.checkpoint.y };
    this.projectiles.length = 0;
    this.heroShots.length = 0;
    this.dangers.length = 0;
    for (const m of this.mechs) m.inst.onRespawn?.(this);
    this.emit({ type: 'heroRespawn' });
  }

  // ------------------------------------------------------------------ vật thể

  private pickUpKeys() {
    const h = this.hero;
    for (let i = this.keysOnGround.length - 1; i >= 0; i--) {
      const k = this.keysOnGround[i]!;
      const c = center(k);
      if (Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= h.radius + 20) {
        this.keysOnGround.splice(i, 1);
        h.keys++;
        this.emit({ type: 'keyTaken', spawnId: k.id });
      }
    }
  }

  private pickUpSupplies() {
    const h = this.hero;
    for (const s of this.supplies) {
      if (this.questDone.has(s.id)) continue;
      const c = center(s);
      if (Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= h.radius + 22) {
        this.emit({ type: 'supplyTaken', spawnId: s.id });
        this.questHook('pickup', s);
      }
    }
  }

  guardsAlive(spawn: Spawn): number {
    return this.enemies.filter((e) => e.alive && e.guardOf === spawn.id).length;
  }

  /** Báo sự kiện cho logic nhiệm vụ của vật thể; phát tiến độ / hoàn thành. */
  private questHook(hook: QuestEventHook, spawn: Spawn) {
    if (!spawn.questId) return;
    const q = this.quests.find((x) => x.id === spawn.questId);
    if (!q || isComplete(q)) return;
    const wasRevealed = q.revealed;
    const changed = questLogic(q.templateId).on(q, hook, spawn, { done: this.questDone, guardsAlive: (s) => this.guardsAlive(s) });
    if (!changed) return;
    if (!wasRevealed && q.revealed) {
      const t = this.chests.find((c) => c.spawn.kind === 'treasure' && c.spawn.questId === q.id);
      if (t) {
        t.hidden = false;
        this.emit({ type: 'questRevealed', questId: q.id, spawnId: t.spawn.id });
      }
    }
    if (isComplete(q)) {
      q.step = 'Hoàn thành!';
      this.emit({ type: 'questComplete', questId: q.id, templateId: q.templateId, difficulty: q.difficulty, name: q.name });
    } else this.emit({ type: 'questProgress', questId: q.id, progress: q.progress, target: q.target, step: q.step });
  }

  private checkSafe() {
    const h = this.hero;
    const here = this.safes.find((s) => Grid.tileOf(h.pos.x) === s.tx && Grid.tileOf(h.pos.y) === s.ty);
    if (!here) {
      this.lastSafeId = '';
      return;
    }
    if (here.id === this.lastSafeId) return;
    this.lastSafeId = here.id;
    h.checkpoint = center(here);
    h.hp = h.maxHp;
    h.mana = h.maxMana;
    this.emit({ type: 'safeEntered', spawnId: here.id });
  }

  /** Tương tác E với vật gần nhất trong tầm: rương → cửa → lối thoát. */
  private interact() {
    const h = this.hero;
    const near = (s: Spawn) => {
      const c = center(s);
      return Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= INTERACT_RANGE + h.radius;
    };
    const npc = this.npcs.find((n) => n.kind !== 'tower' && near(n));
    if (npc) {
      if (npc.kind === 'gate') this.emit({ type: 'gateUse', regionId: npc.regionId ?? '' });
      else this.emit({ type: 'npcTalk', npcId: npc.npcId ?? '' });
      return;
    }
    for (const m of this.mechs) if (m.inst.interact?.(this, near)) return;
    const obj = this.questObjects.find((o) => (o.kind === 'light' || o.kind === 'cage' || o.kind === 'clue') && !this.questDone.has(o.id) && near(o));
    if (obj) {
      if (obj.kind === 'cage') {
        const guards = this.guardsAlive(obj);
        if (guards > 0) {
          this.emit({ type: 'cageGuarded', spawnId: obj.id, guards });
          return;
        }
      }
      this.questHook('interact', obj);
      if (obj.kind === 'light') {
        const c = center(obj);
        this.vision.addSource({ pos: c, radius: 3.5 });
        this.emit({ type: 'lightLit', spawnId: obj.id, x: c.x, y: c.y });
      }
      return;
    }
    const chest = this.chests.find((c) => !c.opened && !c.hidden && near(c.spawn));
    if (chest) {
      chest.opened = true;
      const c = center(chest.spawn);
      this.emit({ type: 'chestOpened', spawnId: chest.spawn.id, x: c.x, y: c.y, treasure: chest.spawn.kind === 'treasure' });
      this.questHook('chestOpened', chest.spawn);
      return;
    }
    const door = this.doors.find((d) => this.grid.get(d.tx, d.ty) === Tile.Door && near(d));
    if (door) {
      if (h.keys > 0) {
        h.keys--;
        this.grid.set(door.tx, door.ty, Tile.Floor);
        this.flow.update(Grid.tileOf(h.pos.x), Grid.tileOf(h.pos.y), true);
        this.vision.bakeStatic();
        this.emit({ type: 'doorOpened', spawnId: door.id });
      } else this.emit({ type: 'doorLocked', spawnId: door.id });
      return;
    }
    const exit = this.exits.find(near);
    if (exit) {
      if (this.boss?.alive) this.emit({ type: 'exitLocked', spawnId: exit.id });
      else this.emit({ type: 'exitReached', spawnId: exit.id });
    }
  }

  /** Vật tương tác được đang ở gần (để HUD hiện "Nhấn E"). */
  nearbyInteractable(): { kind: string; spawn: Spawn } | null {
    const h = this.hero;
    const near = (s: Spawn) => {
      const c = center(s);
      return Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= INTERACT_RANGE + h.radius;
    };
    const npc = this.npcs.find((n) => n.kind !== 'tower' && near(n));
    if (npc) return { kind: npc.kind, spawn: npc };
    for (const m of this.mechs) {
      const n = m.inst.nearby?.(this, near);
      if (n) return n;
    }
    const obj = this.questObjects.find((o) => (o.kind === 'light' || o.kind === 'cage' || o.kind === 'clue') && !this.questDone.has(o.id) && near(o));
    if (obj) return { kind: obj.kind, spawn: obj };
    const chest = this.chests.find((c) => !c.opened && !c.hidden && near(c.spawn));
    if (chest) return { kind: 'chest', spawn: chest.spawn };
    const door = this.doors.find((d) => this.grid.get(d.tx, d.ty) === Tile.Door && near(d));
    if (door) return { kind: 'door', spawn: door };
    const exit = this.exits.find(near);
    return exit ? { kind: 'exit', spawn: exit } : null;
  }

  fireProjectile(e: Enemy, dir: Vec) {
    const a = e.def.attack;
    const speed = a.projectileSpeed ?? 200;
    const p: Projectile = {
      id: this.nextProjectileId++,
      ownerUid: e.uid,
      pos: { x: e.pos.x + dir.x * e.radius, y: e.pos.y + dir.y * e.radius },
      prev: { x: e.pos.x, y: e.pos.y },
      vel: { x: dir.x * speed, y: dir.y * speed },
      radius: a.projectileRadius ?? 6,
      damage: e.atk,
      knockback: a.knockback,
      rangeLeft: (a.projectileRangeTiles ?? 6) * TILE,
    };
    this.projectiles.push(p);
    this.emit({ type: 'projectileFired', id: p.id });
  }

  private updateProjectiles(dt: number) {
    const h = this.hero;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i]!;
      p.prev.x = p.pos.x;
      p.prev.y = p.pos.y;
      const sx = (p.vel.x * dt) / 1000;
      const sy = (p.vel.y * dt) / 1000;
      p.pos.x += sx;
      p.pos.y += sy;
      p.rangeLeft -= Math.hypot(sx, sy);
      let gone = false;
      let hitHero = false;
      if (this.grid.isSolid(Grid.tileOf(p.pos.x), Grid.tileOf(p.pos.y)) || p.rangeLeft <= 0) gone = true;
      else if (
        h.state !== 'down' &&
        !h.invulnerable(this.time) &&
        Math.hypot(p.pos.x - h.pos.x, p.pos.y - h.pos.y) <= p.radius + h.radius
      ) {
        this.damageHero(p.damage, p.prev, p.knockback);
        gone = hitHero = true;
      }
      if (gone) {
        this.projectiles.splice(i, 1);
        this.emit({ type: 'projectileGone', id: p.id, x: p.pos.x, y: p.pos.y, hitHero });
      }
    }
  }

  private updateTraps() {
    const t = this.content.combat.trap;
    const cycle = t.hiddenMs + t.warnMs + t.activeMs + t.retractMs;
    const h = this.hero;
    for (const trap of this.traps) {
      const local = (this.time + (trap.spawn.phaseMs ?? 0)) % cycle;
      trap.phase =
        local < t.hiddenMs
          ? 'hidden'
          : local < t.hiddenMs + t.warnMs
            ? 'warn'
            : local < t.hiddenMs + t.warnMs + t.activeMs
              ? 'active'
              : 'retract';
      if (trap.phase !== 'active' || h.state === 'down') continue;
      const c = center(trap.spawn);
      if (Math.abs(h.pos.x - c.x) < TILE / 2 + h.radius * 0.6 && Math.abs(h.pos.y - c.y) < TILE / 2 + h.radius * 0.6) {
        this.damageHero(Math.round(h.maxHp * t.damagePctMaxHp * 2), c, 260);
      }
    }
  }

  /** Quái không chồng lên nhau và không đè lên anh hùng (đẩy quái, không đẩy người chơi). */
  private separate() {
    const list = this.enemies;
    const h = this.hero;
    for (let i = 0; i < list.length; i++) {
      const a = list[i]!;
      if (!a.alive) continue;
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j]!;
        if (!b.alive) continue;
        const dx = b.pos.x - a.pos.x;
        const dy = b.pos.y - a.pos.y;
        const min = a.radius + b.radius;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min) continue;
        if (d2 < 1e-6) {
          // Trùng tâm: đẩy theo hướng xác định để tách ra.
          this.grid.moveCircle(b.pos, b.radius, min * 0.5, min * 0.3);
          continue;
        }
        const d = Math.sqrt(d2);
        const push = (min - d) / 2;
        this.grid.moveCircle(a.pos, a.radius, (-dx / d) * push, (-dy / d) * push);
        this.grid.moveCircle(b.pos, b.radius, (dx / d) * push, (dy / d) * push);
      }
      if (h.state === 'down' || a.state === 'attack') continue;
      const dx = a.pos.x - h.pos.x;
      const dy = a.pos.y - h.pos.y;
      const min = a.radius + h.radius;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1e-6) {
        this.grid.moveCircle(a.pos, a.radius, -h.facing.x * min, -h.facing.y * min);
      } else if (d2 < min * min) {
        const d = Math.sqrt(d2);
        this.grid.moveCircle(a.pos, a.radius, (dx / d) * (min - d), (dy / d) * (min - d));
      }
    }
  }

  /** Thêm quái lúc chạy (công cụ dev / kịch bản đo hiệu năng). */
  spawnEnemy(enemyId: string, tx: number, ty: number): Enemy {
    const def = this.content.enemies.get(enemyId);
    if (!def) throw new Error(`Quái lạ ${enemyId}`);
    const uid = this.enemies.reduce((m, e) => Math.max(m, e.uid), 0) + 1;
    const e = new Enemy(uid, `dev${uid}`, def, this.level.level, center({ tx, ty }));
    this.enemies.push(e);
    return e;
  }

  /** Ảnh chụp trạng thái để lưu khi đang chơi dở (bố cục sinh lại từ seed, chỉ lưu phần thay đổi). */
  snapshot(): WorldSnapshot {
    const h = this.hero;
    return {
      v: 1,
      time: Math.round(this.time),
      hero: { x: Math.round(h.pos.x), y: Math.round(h.pos.y), hp: h.hp, mana: h.mana, keys: h.keys },
      checkpoint: { x: h.checkpoint.x, y: h.checkpoint.y },
      openedDoors: this.doors.filter((d) => this.grid.get(d.tx, d.ty) !== Tile.Door).map((d) => d.id),
      openedChests: this.chests.filter((c) => c.opened).map((c) => c.spawn.id),
      takenKeys: this.level.spawns.filter((s) => s.kind === 'key' && !this.keysOnGround.includes(s)).map((s) => s.id),
      defeated: this.enemies.filter((e) => !e.alive).map((e) => e.spawnId),
      explored: this.vision.exploredBase64(),
      bossDefeated: this.boss ? !this.boss.alive : undefined,
      questDone: [...this.questDone],
      quests: this.quests.map((q) => ({ id: q.id, progress: q.progress, done: q.done, revealed: q.revealed, step: q.step })),
      bossPhase: this.boss && this.boss.phase > 1 ? this.boss.phase : undefined,
      mech: this.mechs.length ? Object.fromEntries(this.mechs.map((m) => [m.id, m.inst.snapshot?.() ?? null])) : undefined,
    };
  }

  restore(s: WorldSnapshot) {
    const h = this.hero;
    this.time = s.time;
    h.checkpoint = { ...s.checkpoint };
    // Vào lại luôn ở điểm an toàn gần nhất (an toàn hơn vị trí cũ có thể đang giữa trận).
    h.pos = { ...s.checkpoint };
    h.prev = { ...s.checkpoint };
    h.hp = Math.max(1, Math.min(h.maxHp, s.hero.hp));
    h.mana = Math.min(h.maxMana, s.hero.mana);
    h.keys = s.hero.keys;
    for (const id of s.openedDoors) {
      const d = this.doors.find((x) => x.id === id);
      if (d) this.grid.set(d.tx, d.ty, Tile.Floor);
    }
    for (const c of this.chests) if (s.openedChests.includes(c.spawn.id)) c.opened = true;
    for (let i = this.keysOnGround.length - 1; i >= 0; i--) if (s.takenKeys.includes(this.keysOnGround[i]!.id)) this.keysOnGround.splice(i, 1);
    for (const e of this.enemies) if (s.defeated.includes(e.spawnId)) e.setState('dead', this.time);
    this.flow.update(Grid.tileOf(h.pos.x), Grid.tileOf(h.pos.y), true);
    if (s.explored) this.vision.loadExplored(s.explored);
    for (const m of this.mechs) if (s.mech?.[m.id] != null) m.inst.restore?.(this, s.mech[m.id]);
    for (const id of s.questDone ?? []) this.questDone.add(id);
    for (const qs of s.quests ?? []) {
      const q = this.quests.find((x) => x.id === qs.id);
      if (q) Object.assign(q, qs);
    }
    for (const c of this.chests) if (c.spawn.kind === 'treasure') c.hidden = !this.quests.find((q) => q.id === c.spawn.questId)?.revealed;
    for (const o of this.questObjects) if (o.kind === 'light' && this.questDone.has(o.id)) this.vision.addSource({ pos: center(o), radius: 3.5 });
    if (this.boss && s.bossDefeated) this.boss.set('defeated', this.time);
    else if (this.boss && (s.bossPhase ?? (s.bossPhase2 ? 2 : 1)) > 1) this.boss.restorePhase(this, s.bossPhase ?? 2);
    this.vision.bakeStatic();
    this.updateVision();
  }

  /** Mục tiêu chính hiện tại (chữ cho HUD). */
  mainObjective(): string {
    if (this.level.id === 'village') return 'Làng Đom Đóm · đi tới cổng Rừng (phía trên) để lên đường';
    if (this.boss?.alive) return `Thanh tẩy ${this.boss.spec.name}, rồi ra cổng`;
    const locked = this.doors.filter((d) => this.grid.get(d.tx, d.ty) === Tile.Door).length;
    if (locked > 0) return `Tìm chìa khóa hình lá mở cổng · còn ${locked} cửa · có ${this.hero.keys} chìa`;
    return 'Tìm lối thoát (cổng xanh lá)';
  }

  /** Mục tiêu kế tiếp gần nhất theo đường đi (cho gợi ý mức 2–3): vật nhiệm vụ → chìa → cửa → lối thoát. */
  nextGoal(): { x: number; y: number; label: string } | null {
    const cands: { tx: number; ty: number; label: string }[] = [];
    for (const q of this.quests) {
      if (isComplete(q)) continue;
      for (const sp of questLogic(q.templateId).pending(q, this.level.spawns, this.questDone)) {
        const e = this.enemies.find((x) => x.spawnId === sp.id);
        if (e && !e.alive) continue;
        cands.push(e ? { tx: Grid.tileOf(e.pos.x), ty: Grid.tileOf(e.pos.y), label: q.name } : { tx: sp.tx, ty: sp.ty, label: q.name });
      }
    }
    for (const k of this.keysOnGround) cands.push({ tx: k.tx, ty: k.ty, label: 'Chìa khóa' });
    for (const g of this.mechGoals()) cands.push(g);
    if (this.hero.keys > 0) for (const d of this.doors) if (this.grid.get(d.tx, d.ty) === Tile.Door) cands.push({ tx: d.tx, ty: d.ty, label: 'Cửa khóa' });
    const reach = (c: { tx: number; ty: number }) =>
      Math.min(...[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => this.flow.distanceAt(c.tx + dx!, c.ty + dy!)));
    let best: { tx: number; ty: number; label: string } | undefined = cands
      .map((c) => ({ c, d: reach(c) }))
      .filter((x) => Number.isFinite(x.d))
      .sort((a, b) => a.d - b.d)[0]?.c;
    if (!best && !this.boss?.alive) best = this.exits[0] ? { tx: this.exits[0].tx, ty: this.exits[0].ty, label: 'Lối thoát' } : undefined;
    return best ? { x: best.tx * TILE + TILE / 2, y: best.ty * TILE + TILE / 2, label: best.label } : null;
  }

  get aliveEnemies() {
    return this.enemies.filter((e) => e.alive).length;
  }
}

export function center(s: { tx: number; ty: number }): Vec {
  return { x: s.tx * TILE + TILE / 2, y: s.ty * TILE + TILE / 2 };
}
