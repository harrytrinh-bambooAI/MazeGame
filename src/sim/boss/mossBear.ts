// Boss 1 · Gấu Rêu (Design/05-boss/boss-1-gau-reu, option A "Gấu Xe Tăng Rêu").
// GĐ1 (xe tăng): Húc Lao (báo 1 s, đâm cột → choáng 3 s), Dậm Xích (khi người chơi sát, báo 0,8 s).
// 50% HP: biến hình 2 s (bất tử, không đánh) → GĐ2 (2 chân): Pháo Bào Tử 3–4 vòng (báo 1 s, sau đó lõi lộ 2 s),
// Húc Lao ×2 (dải thứ 2 chỉ hiện khi lần 1 dừng); rêu tối lan ra 2 góc (đi chậm).
// Số liệu [cân bằng]; độ khó cao thêm 1 lần húc & rút nghỉ, không chỉ tăng HP.
import { Grid, TILE, type Vec } from '../grid';
import type { World } from '../world';
import { BossBase, registerBoss, type BossClip, type BossDef, type BossDifficulty } from './base';

export const MOSS_BEAR = {
  id: 'moss_bear',
  name: 'Gấu Rêu',
  atlas: 'boss_moss_bear',
  regionId: 'forest',
  radius: 34,
  hp: { base: 700, perLevel: 60 },
  atk: { base: 14, perLevel: 3 },
  def: { base: 6, perLevel: 1 },
  phases: [0.5],
  phaseChangeMs: 2000,
  exposedDamageMul: 1.5,
  aggroTiles: 6,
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
  restMs: 900,
  phase2At: 0.5,
} as const satisfies BossDef & Record<string, unknown>;

const CLIP: Record<string, string> = {
  dormant: 'idle',
  idle: 'idle',
  walk: 'move',
  telegraph_charge: 'telegraph_charge',
  charge: 'attack_charge',
  telegraph_slam: 'telegraph_slam',
  slam: 'attack_slam',
  telegraph_cannon: 'telegraph_roar',
  vent: 'attack_roar',
  stunned: 'stunned',
  recover: 'idle',
  phase_change: 'phase_change',
  defeated: 'defeat',
};
/** Clip có bản dạng 2 chân (GĐ2). */
const P2 = new Set(['idle', 'move', 'telegraph_charge', 'attack_charge', 'hurt', 'stunned']);

export class MossBear extends BossBase {
  chargeDir: Vec = { x: 0, y: 1 };
  chargesLeft = 0;
  chargeHit = false;
  cannonTargets: Vec[] = [];
  nextMove: 'charge' | 'cannon' = 'charge';
  /** Độ khó cao: +1 lần húc mỗi giai đoạn (rất khó), +1 vòng pháo, nghỉ ngắn hơn; báo trước giữ nguyên. */
  private extraCharges = 0;
  private extraCannon = 0;

  constructor(level: number, pos: Vec, spawnId: string) {
    super(MOSS_BEAR, level, pos, spawnId);
  }

  override get exposed() {
    return this.state === 'stunned' || this.state === 'vent';
  }

  clip(): BossClip {
    const name = CLIP[this.state] ?? 'idle';
    const clip = this.phase === 2 && P2.has(name) ? `${name}_p2` : name;
    const still = name === 'phase_change' || name === 'defeat' || name.endsWith('roar');
    return { name: clip, facing: still ? 'down' : this.facing4, restart: this.state === 'charge' || this.state.startsWith('telegraph') };
  }

  protected override onPhase(w: World) {
    w.spawnSlowZones();
  }

  protected override onReset() {
    this.chargesLeft = 0;
  }

  protected override onDifficulty(_w: World, d: BossDifficulty) {
    this.extraCharges = d === 'very_hard' ? 1 : 0;
    this.extraCannon = 1;
  }

  /** Nghỉ sau đòn theo độ khó. */
  private get rest() {
    return Math.round(MOSS_BEAR.restMs * this.restK * this.restMul);
  }

  protected act(w: World, dt: number) {
    const B = MOSS_BEAR;
    const h = this.target(w);
    const now = w.time;
    const toHero = { x: h.pos.x - this.pos.x, y: h.pos.y - this.pos.y };
    const dist = Math.hypot(toHero.x, toHero.y);
    switch (this.state) {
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
        if (!this.chargeHit) {
          // Húc trúng bé nào chạm thân boss (đòn húc chỉ trúng một lần mỗi cú).
          for (const x of w.heroes) {
            if (x.state === 'down' || Math.hypot(x.pos.x - this.pos.x, x.pos.y - this.pos.y) > this.radius + x.radius) continue;
            this.chargeHit = true;
            w.damageHero(this.atk, before, 420, x);
          }
        }
        const moved = Math.hypot(this.pos.x - before.x, this.pos.y - before.y);
        if (hitWall && moved < step * 0.5) {
          w.clearDangers(this);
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
            this.set('recover', now, this.rest);
          }
        } else if (now >= this.stateUntil) {
          w.clearDangers(this);
          this.set('recover', now, this.rest);
        }
        return;
      }
      case 'telegraph_slam':
        if (now >= this.stateUntil) {
          for (const x of w.heroes) if (x.state !== 'down' && Math.hypot(x.pos.x - this.pos.x, x.pos.y - this.pos.y) <= B.slamRadius + x.radius * 0.5) w.damageHero(this.atk, this.pos, 380, x);
          w.emit({ type: 'bossSlam', x: this.pos.x, y: this.pos.y });
          this.set('slam', now, 350);
        }
        return;
      case 'slam':
        if (now >= this.stateUntil) this.set('recover', now, this.rest);
        return;
      case 'telegraph_cannon':
        if (now >= this.stateUntil) {
          for (const t of this.cannonTargets) {
            for (const x of w.heroes) if (x.state !== 'down' && Math.hypot(x.pos.x - t.x, x.pos.y - t.y) <= B.cannonRadius + x.radius * 0.5) w.damageHero(this.atk, t, 300, x);
            w.emit({ type: 'bossSpore', x: t.x, y: t.y });
          }
          this.set('vent', now, B.ventMs);
        }
        return;
      default: {
        // idle / walk: chọn đòn.
        if (this.phase === 1 && dist < B.slamRangeTiles * TILE) {
          this.face(toHero.x, toHero.y);
          this.set('telegraph_slam', now, B.slamTelegraphMs);
          this.warn(w, { type: 'circle', from: { ...this.pos }, radius: B.slamRadius }, B.slamTelegraphMs);
          return;
        }
        if (now - this.stateSince > 700) {
          if (this.phase === 2 && this.nextMove === 'cannon') {
            this.nextMove = 'charge';
            this.beginCannon(w);
          } else {
            if (this.phase === 2) this.nextMove = 'cannon';
            // Khó: GĐ2 húc 3 lần; rất khó: GĐ1 húc 2, GĐ2 húc 3.
            this.chargesLeft = (this.phase === 2 ? 2 : 1) + (this.difficulty === 'medium' ? 0 : this.phase === 2 ? 1 : this.extraCharges);
            this.beginCharge(w);
          }
          return;
        }
        // Đi chậm về phía người chơi.
        this.state = 'walk';
        this.face(toHero.x, toHero.y);
        const s = (B.walkSpeed * this.moveMul * dt) / 1000;
        if (dist > this.radius * 2) w.grid.moveCircle(this.pos, this.radius, (toHero.x / dist) * s, (toHero.y / dist) * s);
      }
    }
  }

  private beginCharge(w: World) {
    const h = this.target(w);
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
    // Dải giữ tới khi cú húc dừng (bot/AI biết còn nguy hiểm).
    this.warn(w, { type: 'lane', from: { ...this.pos }, dir: { ...this.chargeDir }, length: length + this.radius, width: this.radius * 2 }, MOSS_BEAR.chargeTelegraphMs, 2500);
  }

  private beginCannon(w: World) {
    const h = this.target(w);
    const n = 3 + (w.rng.chance(0.5) ? 1 : 0) + this.extraCannon;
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
    for (const t of this.cannonTargets) this.warn(w, { type: 'circle', from: t, radius: MOSS_BEAR.cannonRadius }, MOSS_BEAR.cannonTelegraphMs);
  }
}

registerBoss(MOSS_BEAR, MossBear);
