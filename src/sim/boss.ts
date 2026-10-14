// Boss Gấu Rêu (Design/05-boss/boss-1-gau-reu, option A "Gấu Xe Tăng Rêu").
// GĐ1 (xe tăng): Húc Lao (báo 1 s, đâm cột → choáng 3 s), Dậm Xích (khi người chơi sát, báo 0,8 s).
// 50% HP: biến hình 2 s (bất tử, không đánh) → GĐ2 (2 chân): Pháo Bào Tử 3–4 vòng (báo 1 s, sau đó lõi lộ 2 s),
// Húc Lao ×2 (dải thứ 2 chỉ hiện khi lần 1 dừng); rêu tối lan ra 2 góc (đi chậm).
// Số liệu [cân bằng]; độ khó cao thêm 1 lần húc & rút nghỉ, không chỉ tăng HP.
import { mitigate } from '@/domain/character/stats';
import { Grid, TILE, type Vec } from './grid';
import type { Facing4 } from './types';
import type { World } from './world';

export const MOSS_BEAR = {
  id: 'moss_bear',
  name: 'Gấu Rêu',
  atlas: 'boss_moss_bear',
  radius: 34,
  hp: { base: 700, perLevel: 60 },
  atk: { base: 14, perLevel: 3 },
  def: { base: 6, perLevel: 1 },
  walkSpeed: 70,
  chargeSpeed: 460,
  chargeTelegraphMs: 1000,
  slamTelegraphMs: 800,
  slamRadius: 92,
  slamRangeTiles: 1.8,
  cannonTelegraphMs: 1000,
  cannonRadius: 54,
  ventMs: 2000,
  stunMs: 3000,
  phaseChangeMs: 2000,
  restMs: 900,
  exposedDamageMul: 1.5,
  phase2At: 0.5,
  aggroTiles: 6,
} as const;

export type BossState =
  | 'dormant'
  | 'idle'
  | 'walk'
  | 'telegraph_charge'
  | 'charge'
  | 'telegraph_slam'
  | 'slam'
  | 'telegraph_cannon'
  | 'vent'
  | 'stunned'
  | 'recover'
  | 'phase_change'
  | 'defeated';

export class Boss {
  pos: Vec;
  prev: Vec;
  home: Vec;
  facing: Vec = { x: 0, y: 1 };
  facing4: Facing4 = 'down';
  flipX = false;
  state: BossState = 'dormant';
  stateSince = 0;
  stateUntil = 0;
  phase: 1 | 2 = 1;
  hp: number;
  readonly maxHp: number;
  readonly atk: number;
  readonly def: number;
  readonly radius = MOSS_BEAR.radius;
  chargeDir: Vec = { x: 0, y: 1 };
  chargesLeft = 0;
  chargeHit = false;
  cannonTargets: Vec[] = [];
  nextMove: 'charge' | 'cannon' = 'charge';

  constructor(
    readonly level: number,
    pos: Vec,
    readonly spawnId: string,
  ) {
    this.pos = { ...pos };
    this.prev = { ...pos };
    this.home = { ...pos };
    const at = (s: { base: number; perLevel: number }) => Math.round(s.base + s.perLevel * (level - 1));
    this.hp = this.maxHp = at(MOSS_BEAR.hp);
    this.atk = at(MOSS_BEAR.atk);
    this.def = at(MOSS_BEAR.def);
  }

  get alive() {
    return this.state !== 'defeated';
  }

  /** Bất tử khi đang ngủ / biến hình. */
  get invulnerable() {
    return this.state === 'dormant' || this.state === 'phase_change' || this.state === 'defeated';
  }

  /** Lõi lộ → nhận thêm sát thương. */
  get exposed() {
    return this.state === 'stunned' || this.state === 'vent';
  }

  set(state: BossState, now: number, ms = 0) {
    this.state = state;
    this.stateSince = now;
    this.stateUntil = now + ms;
  }

  face(dx: number, dy: number) {
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) return;
    this.facing = { x: dx / len, y: dy / len };
    if (Math.abs(this.facing.x) >= 0.38) {
      this.facing4 = 'side';
      this.flipX = this.facing.x < 0;
    } else this.facing4 = this.facing.y < 0 ? 'up' : 'down';
  }

  /** Nhận đòn; trả về sát thương thực (0 nếu bất tử). */
  takeHit(w: World, atk: number): number {
    if (this.invulnerable) return 0;
    const dmg = Math.round(mitigate(atk, this.def) * (this.exposed ? MOSS_BEAR.exposedDamageMul : 1));
    this.hp = Math.max(0, this.hp - dmg);
    if (this.state === 'idle' || this.state === 'walk') this.state = 'walk';
    if (this.hp <= 0) {
      this.set('defeated', w.time);
      w.emit({ type: 'bossDefeated', bossId: MOSS_BEAR.id, spawnId: this.spawnId, level: this.level, x: this.pos.x, y: this.pos.y });
    } else if (this.phase === 1 && this.hp <= this.maxHp * MOSS_BEAR.phase2At) {
      this.phase = 2;
      this.set('phase_change', w.time, MOSS_BEAR.phaseChangeMs);
      w.emit({ type: 'bossPhase', phase: 2 });
    }
    return dmg;
  }

  update(w: World, dt: number) {
    const B = MOSS_BEAR;
    const h = w.hero;
    const now = w.time;
    const toHero = { x: h.pos.x - this.pos.x, y: h.pos.y - this.pos.y };
    const dist = Math.hypot(toHero.x, toHero.y);

    switch (this.state) {
      case 'defeated':
        return;
      case 'dormant':
        if (h.state !== 'down' && dist < B.aggroTiles * TILE && w.grid.lineOfSight(this.pos.x, this.pos.y, h.pos.x, h.pos.y)) {
          this.set('recover', now, 1200); // "thức dậy" — chưa đánh ngay
          w.emit({ type: 'bossAwake', name: B.name });
        }
        return;
      case 'phase_change':
        if (now >= this.stateUntil) {
          w.spawnSlowZones();
          this.set('recover', now, B.restMs);
        }
        return;
      case 'stunned':
      case 'vent':
      case 'recover':
        if (now >= this.stateUntil) this.set('walk', now);
        return;
      case 'telegraph_charge':
        if (now >= this.stateUntil) {
          this.chargeHit = false;
          this.set('charge', now, 2500);
        }
        return;
      case 'charge': {
        const step = (B.chargeSpeed * dt) / 1000;
        const before = { ...this.pos };
        const hitWall = w.grid.moveCircle(this.pos, this.radius, this.chargeDir.x * step, this.chargeDir.y * step);
        if (!this.chargeHit && Math.hypot(h.pos.x - this.pos.x, h.pos.y - this.pos.y) <= this.radius + h.radius) {
          this.chargeHit = true;
          w.damageHero(this.atk, before, 420);
        }
        const moved = Math.hypot(this.pos.x - before.x, this.pos.y - before.y);
        if (hitWall && moved < step * 0.5) {
          const ahead = { x: this.pos.x + this.chargeDir.x * (this.radius + 12), y: this.pos.y + this.chargeDir.y * (this.radius + 12) };
          if (w.isPillar(Grid.tileOf(ahead.x), Grid.tileOf(ahead.y))) {
            this.set('stunned', now, B.stunMs);
            w.emit({ type: 'bossStunned', x: ahead.x, y: ahead.y });
            this.chargesLeft = 0;
          } else if (this.chargesLeft > 1) {
            this.chargesLeft--;
            this.beginCharge(w);
          } else {
            this.chargesLeft = 0;
            this.set('recover', now, B.restMs);
          }
        } else if (now >= this.stateUntil) this.set('recover', now, B.restMs);
        return;
      }
      case 'telegraph_slam':
        if (now >= this.stateUntil) {
          if (Math.hypot(h.pos.x - this.pos.x, h.pos.y - this.pos.y) <= B.slamRadius + h.radius * 0.5) w.damageHero(this.atk, this.pos, 380);
          w.emit({ type: 'bossSlam', x: this.pos.x, y: this.pos.y });
          this.set('slam', now, 350);
        }
        return;
      case 'slam':
        if (now >= this.stateUntil) this.set('recover', now, B.restMs);
        return;
      case 'telegraph_cannon':
        if (now >= this.stateUntil) {
          for (const t of this.cannonTargets) {
            if (Math.hypot(h.pos.x - t.x, h.pos.y - t.y) <= B.cannonRadius + h.radius * 0.5) w.damageHero(this.atk, t, 300);
            w.emit({ type: 'bossSpore', x: t.x, y: t.y });
          }
          this.set('vent', now, B.ventMs);
        }
        return;
      case 'idle':
      case 'walk': {
        if (h.state === 'down') {
          this.set('idle', now);
          return;
        }
        // Chọn đòn.
        if (this.phase === 1 && dist < B.slamRangeTiles * TILE) {
          this.face(toHero.x, toHero.y);
          this.set('telegraph_slam', now, B.slamTelegraphMs);
          w.emit({ type: 'telegraph', uid: -1, shape: { type: 'circle', from: { ...this.pos }, radius: B.slamRadius }, durationMs: B.slamTelegraphMs });
          return;
        }
        if (now - this.stateSince > 700) {
          if (this.phase === 2 && this.nextMove === 'cannon') {
            this.nextMove = 'charge';
            this.beginCannon(w);
          } else {
            if (this.phase === 2) this.nextMove = 'cannon';
            this.chargesLeft = this.phase === 2 ? 2 : 1;
            this.beginCharge(w);
          }
          return;
        }
        // Đi chậm về phía người chơi.
        this.state = 'walk';
        this.face(toHero.x, toHero.y);
        const s = (B.walkSpeed * dt) / 1000;
        if (dist > this.radius * 2) w.grid.moveCircle(this.pos, this.radius, (toHero.x / dist) * s, (toHero.y / dist) * s);
        return;
      }
    }
  }

  private beginCharge(w: World) {
    const h = w.hero;
    const dx = h.pos.x - this.pos.x;
    const dy = h.pos.y - this.pos.y;
    const len = Math.hypot(dx, dy) || 1;
    this.chargeDir = { x: dx / len, y: dy / len };
    this.face(dx, dy);
    this.set('telegraph_charge', w.time, MOSS_BEAR.chargeTelegraphMs);
    // Độ dài dải cam = tới khi chạm tường/cột.
    let length = 0;
    const probe = { ...this.pos };
    while (length < 20 * TILE && !w.grid.isSolid(Grid.tileOf(probe.x + this.chargeDir.x * this.radius), Grid.tileOf(probe.y + this.chargeDir.y * this.radius))) {
      probe.x += this.chargeDir.x * 16;
      probe.y += this.chargeDir.y * 16;
      length += 16;
    }
    w.emit({
      type: 'telegraph',
      uid: -1,
      shape: { type: 'lane', from: { ...this.pos }, dir: { ...this.chargeDir }, length: length + this.radius, width: this.radius * 2 },
      durationMs: MOSS_BEAR.chargeTelegraphMs,
    });
  }

  private beginCannon(w: World) {
    const h = w.hero;
    const n = 3 + (w.rng.chance(0.5) ? 1 : 0);
    // Một vòng đúng chỗ người chơi, các vòng còn lại quanh đó — luôn chừa chỗ trống an toàn.
    this.cannonTargets = [{ ...h.pos }];
    for (let i = 1; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + w.rng.next();
      const r = TILE * (1.6 + w.rng.next() * 1.4);
      const t = { x: h.pos.x + Math.cos(ang) * r, y: h.pos.y + Math.sin(ang) * r };
      if (!w.grid.isSolid(Grid.tileOf(t.x), Grid.tileOf(t.y))) this.cannonTargets.push(t);
    }
    this.face(h.pos.x - this.pos.x, h.pos.y - this.pos.y);
    this.set('telegraph_cannon', w.time, MOSS_BEAR.cannonTelegraphMs);
    for (const t of this.cannonTargets) {
      w.emit({ type: 'telegraph', uid: -1, shape: { type: 'circle', from: t, radius: MOSS_BEAR.cannonRadius }, durationMs: MOSS_BEAR.cannonTelegraphMs });
    }
  }

  /** Người chơi được giải cứu: boss về chỗ. Đã sang GĐ2 thì giữ mốc GĐ2 (50% HP) — không bắt đánh lại từ đầu. */
  reset(now: number) {
    if (!this.alive) return;
    this.pos = { ...this.home };
    this.prev = { ...this.home };
    this.hp = this.phase === 2 ? Math.round(this.maxHp * MOSS_BEAR.phase2At) : this.maxHp;
    this.chargesLeft = 0;
    this.set('dormant', now);
  }
}
