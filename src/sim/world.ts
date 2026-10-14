// Thế giới mô phỏng một màn: bước cố định 60 Hz, xác định (cùng seed + cùng input → cùng kết quả).
// Không phụ thuộc Phaser → chạy được trong test/bot. Phaser chỉ đọc trạng thái để vẽ.
import type { Content } from '@/content';
import { Rng } from '@/core/rng';
import { mitigate, type Stats } from '@/domain/character/stats';
import { Enemy, getBehavior } from './enemy';
import { FlowField } from './flowField';
import { Grid, Tile, TILE, type Vec } from './grid';
import { Hero } from './hero';
import type { LevelDef, Spawn } from './level';
import type { HeroInput, SimEvent } from './types';

export const STEP_MS = 1000 / 60;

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

export interface Chest {
  spawn: Spawn;
  opened: boolean;
}
export interface Trap {
  spawn: Spawn;
  /** Pha hiện tại: ẩn → báo trước → gai bật → thu. */
  phase: 'hidden' | 'warn' | 'active' | 'retract';
}

export interface WorldOptions {
  seed: string;
  heroStats: Stats;
  /** Rương đã mở từ trước (khóa phần thưởng đã cấp) → hiện mở sẵn khi vào lại. */
  openedChests?: ReadonlySet<string>;
}

const INTERACT_RANGE = TILE * 0.95;

export class World {
  readonly grid: Grid;
  readonly flow: FlowField;
  readonly rng: Rng;
  readonly hero: Hero;
  readonly enemies: Enemy[] = [];
  readonly projectiles: Projectile[] = [];
  readonly chests: Chest[] = [];
  readonly keysOnGround: Spawn[] = [];
  readonly doors: Spawn[] = [];
  readonly traps: Trap[] = [];
  readonly safes: Spawn[] = [];
  readonly exits: Spawn[] = [];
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
    for (const s of level.spawns) {
      switch (s.kind) {
        case 'enemy': {
          const def = content.enemies.get(s.enemyId ?? '');
          if (!def) throw new Error(`Màn ${level.id}: quái lạ ${s.enemyId}`);
          this.enemies.push(new Enemy(uid++, s.id, def, level.level, center(s)));
          break;
        }
        case 'chest':
          this.chests.push({ spawn: s, opened: opts.openedChests?.has(s.id) ?? false });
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
        case 'hero':
          break;
      }
    }
    this.flow.update(Grid.tileOf(this.hero.pos.x), Grid.tileOf(this.hero.pos.y), true);
  }

  emit(e: SimEvent) {
    this.events.push(e);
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
    this.updateHero(input, dt);
    this.flow.update(Grid.tileOf(h.pos.x), Grid.tileOf(h.pos.y));
    for (const e of this.enemies) if (e.alive) getBehavior(e.def.behavior)(e, this, dt);
    this.separate();
    this.updateProjectiles(dt);
    this.updateTraps();
  }

  // ------------------------------------------------------------------ anh hùng

  private updateHero(input: HeroInput, dt: number) {
    const h = this.hero;
    const cfg = this.content.combat;
    const now = this.time;

    if (h.state === 'down') {
      if (now - h.downAt >= cfg.hero.respawnMs) this.respawnHero();
      return;
    }
    if (input.attack) h.attackBufferedAt = now;

    // Kết thúc đòn đánh.
    if (h.state === 'attack' && now - h.attackAt >= cfg.sword.windupMs + cfg.sword.recoverMs) h.setState('idle', now);
    if (h.state === 'hurt' && now >= h.knock.until) h.setState('idle', now);

    // Bắt đầu đòn (có đệm phím: bấm sớm trong lúc đang vung vẫn được tính).
    if (h.state !== 'attack' && h.state !== 'hurt' && now - h.attackBufferedAt <= cfg.hero.inputBufferMs) {
      h.attackBufferedAt = -Infinity;
      if (input.mx || input.my) h.setFacing(input.mx, input.my);
      this.aimAssist();
      h.attackAt = now;
      h.attackHitDone = false;
      h.setState('attack', now);
      this.emit({ type: 'heroAttack', facing: { ...h.facing } });
    }
    if (h.state === 'attack' && !h.attackHitDone && now - h.attackAt >= cfg.sword.windupMs) {
      h.attackHitDone = true;
      this.swordHit();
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
      const factor = h.state === 'attack' ? cfg.sword.moveFactor : 1;
      const step = (h.speed * factor * dt) / 1000;
      if (len > 0.1) {
        if (h.state !== 'attack') h.setFacing(mx, my);
        this.grid.moveCircle(h.pos, h.radius, mx * step, my * step);
        if (h.state !== 'attack') h.setState('run', now);
        h.stride += step;
        if (h.stride >= TILE * 0.9) {
          h.stride = 0;
          this.emit({ type: 'heroStep' });
        }
      } else if (h.state === 'run') h.setState('idle', now);
    }

    this.pickUpKeys();
    this.checkSafe();
    if (input.interact) this.interact();
  }

  /** Ngắm hỗ trợ: xoay đòn về quái gần nhất trong tầm & trong ±60° hướng đang nhìn. */
  private aimAssist() {
    const h = this.hero;
    const range = this.content.combat.sword.range + 40;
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
    if (best) h.setFacing(best.pos.x - h.pos.x, best.pos.y - h.pos.y);
  }

  private swordHit() {
    const h = this.hero;
    const sw = this.content.combat.sword;
    const halfArc = Math.cos(((sw.arcDeg / 2) * Math.PI) / 180);
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dx = e.pos.x - h.pos.x;
      const dy = e.pos.y - h.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > sw.range + e.radius) continue;
      if (d > e.radius && (dx * h.facing.x + dy * h.facing.y) / d < halfArc) continue;
      if (!this.grid.lineOfSight(h.pos.x, h.pos.y, e.pos.x, e.pos.y)) continue;
      this.hitEnemy(e, h.atk, h.pos, sw.knockback, sw.hitstopMs);
    }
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
      });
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
    const dmg = mitigate(atk, h.def);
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
    this.projectiles.length = 0;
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
    const chest = this.chests.find((c) => !c.opened && near(c.spawn));
    if (chest) {
      chest.opened = true;
      const c = center(chest.spawn);
      this.emit({ type: 'chestOpened', spawnId: chest.spawn.id, x: c.x, y: c.y });
      return;
    }
    const door = this.doors.find((d) => this.grid.get(d.tx, d.ty) === Tile.Door && near(d));
    if (door) {
      if (h.keys > 0) {
        h.keys--;
        this.grid.set(door.tx, door.ty, Tile.Floor);
        this.flow.update(Grid.tileOf(h.pos.x), Grid.tileOf(h.pos.y), true);
        this.emit({ type: 'doorOpened', spawnId: door.id });
      } else this.emit({ type: 'doorLocked', spawnId: door.id });
      return;
    }
    const exit = this.exits.find(near);
    if (exit) this.emit({ type: 'exitReached', spawnId: exit.id });
  }

  /** Vật tương tác được đang ở gần (để HUD hiện "Nhấn E"). */
  nearbyInteractable(): { kind: 'chest' | 'door' | 'exit'; spawn: Spawn } | null {
    const h = this.hero;
    const near = (s: Spawn) => {
      const c = center(s);
      return Math.hypot(c.x - h.pos.x, c.y - h.pos.y) <= INTERACT_RANGE + h.radius;
    };
    const chest = this.chests.find((c) => !c.opened && near(c.spawn));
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
        if (d2 >= min * min || d2 < 1e-6) continue;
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
      if (d2 < min * min && d2 > 1e-6) {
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

  get aliveEnemies() {
    return this.enemies.filter((e) => e.alive).length;
  }
}

export function center(s: { tx: number; ty: number }): Vec {
  return { x: s.tx * TILE + TILE / 2, y: s.ty * TILE + TILE / 2 };
}
