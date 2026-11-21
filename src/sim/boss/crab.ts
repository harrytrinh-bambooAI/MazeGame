// Boss 2 · Cua Xe Khoan (Docs/product/M4-REGIONS.md mục 2.2).
// GĐ1: Kẹp Đập (vùng 3×2 ô trước mặt) + Lướt Ngang (chui đất → trồi ở đầu ray → lướt trái→phải theo dải 2 ô → đỗ trên ray).
//   Cua đỗ trên ray → ray + công tắc cùng hàng sáng; giẫm công tắc → xe mỏ lao tới đâm → cua lật ngửa 3 s, lõi lộ.
//   Chống kẹt (DEC): không bấm công tắc → cua tự lật sau 2 lần lướt.
// GĐ2: Tia Lăng Kính (cột chặn; mỗi tia làm cột nứt, vỡ sau 3 lần — DEC) + Mưa Pha Lê; sau tia quá nhiệt 3 s.
//   Đứng trên công tắc 2 s → dựng lại cột đã vỡ (luôn có chỗ nấp).
import { Grid, TILE, type Vec } from '../grid';
import type { Spawn } from '../level';
import type { Hero } from '../hero';
import { center, type World } from '../world';
import type { BossClip, BossProp } from './base';
import { PatternBoss, type Move, type PatternBossDef } from './pattern';

const SWEEP_SPEED = 520;
const CART_SPEED = 640;
const PARK_MS = 3500;
const FLIP_MS = 3000;
const BURROW_MS = 700;
const REBUILD_MS = 2000;
const PILLAR_HP = 3;
const CLAMP_DEPTH = 2 * TILE;
const CLAMP_WIDTH = 3 * TILE;

export class CrabBoss extends PatternBoss {
  private switches: Spawn[] | null = null;
  private railY = 0;
  private cart: Vec | null = null;
  private sweepsNoFlip = 0;
  private sweepHit = false;
  /** Rất khó: lúc đỗ trên ray, cua bắn thêm 1 loạt mưa pha lê quanh người chơi (vẫn đủ thời gian tới công tắc). */
  private parkRain = false;
  private parkRainAt = 0;
  private parkTargets: Vec[] = [];
  private clampDir: Vec = { x: 0, y: 1 };
  private cracks = new Map<number, number>();
  private standOn: Spawn | null = null;
  private standSince = 0;

  constructor(P: PatternBossDef, level: number, pos: Vec, spawnId: string) {
    super(P, level, pos, spawnId);
  }

  private sw(w: World): Spawn[] {
    return (this.switches ??= w.level.spawns.filter((s) => s.kind === 'bprop' && s.data?.tag === 's'));
  }

  override get exposed() {
    return super.exposed || this.state === 'flipped';
  }

  protected override guarded() {
    return this.state === 'burrow';
  }

  override clip(): BossClip {
    if (this.state === 'parked') return { name: 'idle', facing: this.facing4 };
    if (this.state === 'flipped') return { name: 'stunned', facing: 'down' };
    return super.clip();
  }

  protected override onDifficulty(w: World, d: 'medium' | 'hard' | 'very_hard') {
    super.onDifficulty(w, d);
    this.parkRain = d === 'very_hard';
  }

  /** Mưa pha lê lúc đỗ (rất khó): 1 vòng đúng chỗ người chơi + 2 vòng quanh, báo trước như đòn thường. */
  private startParkRain(w: World) {
    const h = this.target(w).pos;
    const T = Math.max(1000, this.P.telegraphMs);
    this.parkTargets = [{ ...h }];
    for (let i = 1; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + w.rng.next();
      const t = { x: h.x + Math.cos(a) * 2 * TILE, y: h.y + Math.sin(a) * 2 * TILE };
      if (!w.grid.isSolid(Grid.tileOf(t.x), Grid.tileOf(t.y))) this.parkTargets.push(t);
    }
    for (const t of this.parkTargets) this.warn(w, { type: 'circle', from: t, radius: this.P.rainRadius }, T);
    this.parkRainAt = w.time + T;
  }

  protected override onReset() {
    super.onReset();
    this.parkRainAt = 0;
    this.cart = null;
    this.sweepsNoFlip = 0;
    this.standOn = null;
  }

  /** Công tắc của hàng ray cua đang đỗ. */
  private parkedSwitch(w: World): Spawn | undefined {
    return this.sw(w).find((s) => center(s).y === this.railY);
  }

  /** Công tắc đang có bé còn đứng giẫm lên (bé nào cũng được; chỗ thấp nhất thắng nếu hai bé đứng hai công tắc). */
  private heroSwitch(w: World): Spawn | undefined {
    for (const h of w.heroes) {
      if (h.state === 'down') continue;
      const s = this.sw(w).find((q) => Grid.tileOf(h.pos.x) === q.tx && Grid.tileOf(h.pos.y) === q.ty);
      if (s) return s;
    }
    return undefined;
  }

  protected override beginCustom(w: World, mv: Move, ux: number, uy: number): boolean {
    const now = w.time;
    if (mv === 'sweep') {
      const rails = this.sw(w);
      if (rails.length === 0) return false;
      // Hàng ray gần người chơi nhất (để người chơi luôn thấy và kịp tới công tắc).
      const hy = this.target(w).pos.y;
      const pick = rails.reduce((a, b) => (Math.abs(center(b).y - hy) < Math.abs(center(a).y - hy) ? b : a));
      this.railY = center(pick).y;
      this.set('burrow', now, BURROW_MS);
      w.emit({ type: 'bossFx', fx: 'burrow', x: this.pos.x, y: this.pos.y });
      return true;
    }
    if (mv === 'clamp') {
      this.clampDir = { x: ux, y: uy };
      this.set('telegraph_clamp', now, this.P.telegraphMs);
      this.warn(w, { type: 'lane', from: { ...this.pos }, dir: { x: ux, y: uy }, length: this.radius + CLAMP_DEPTH, width: CLAMP_WIDTH }, this.P.telegraphMs);
      return true;
    }
    return false;
  }

  protected override actCustom(w: World, dt: number): boolean {
    const now = w.time;
    this.updateRebuild(w);
    switch (this.state) {
      case 'burrow':
        if (now >= this.stateUntil) {
          // Trồi lên ở đầu trái ray, báo trước dải lướt 1 s.
          const startX = 2.5 * TILE;
          this.pos = { x: startX, y: this.railY };
          this.prev = { ...this.pos };
          this.face(1, 0);
          w.emit({ type: 'bossFx', fx: 'burrow', x: this.pos.x, y: this.pos.y });
          const length = (w.grid.w - 4) * TILE - startX + TILE;
          this.set('telegraph_sweep', now, Math.max(this.P.telegraphMs, 1000));
          this.warn(w, { type: 'lane', from: { ...this.pos }, dir: { x: 1, y: 0 }, length, width: 2 * TILE }, Math.max(this.P.telegraphMs, 1000), 3000);
        }
        return true;
      case 'telegraph_sweep':
        if (now >= this.stateUntil) {
          this.sweepHit = false;
          this.set('sweep', now, 3000);
        }
        return true;
      case 'sweep': {
        const step = (SWEEP_SPEED * dt) / 1000;
        const before = this.pos.x;
        const hitWall = w.grid.moveCircle(this.pos, this.radius, step, 0);
        if (!this.sweepHit) {
          for (const x of w.heroes) {
            if (x.state === 'down' || Math.hypot(x.pos.x - this.pos.x, x.pos.y - this.pos.y) > this.radius + x.radius) continue;
            this.sweepHit = true;
            w.damageHero(this.atk, { x: this.pos.x - 20, y: this.pos.y }, 420, x);
          }
        }
        const endX = (w.grid.w - 3.5) * TILE;
        if (this.pos.x >= endX || (hitWall && this.pos.x - before < step * 0.5) || now >= this.stateUntil) {
          w.clearDangers(this);
          this.pos.y = this.railY;
          this.set('parked', now, PARK_MS);
          if (this.parkRain) this.startParkRain(w);
          w.emit({ type: 'bossFx', fx: 'rail_on', x: this.pos.x, y: this.railY });
        }
        return true;
      }
      case 'parked': {
        if (this.parkRainAt && now >= this.parkRainAt) {
          this.parkRainAt = 0;
          for (const t of this.parkTargets) {
            for (const x of w.heroes) if (x.state !== 'down' && Math.hypot(x.pos.x - t.x, x.pos.y - t.y) <= this.P.rainRadius + x.radius * 0.5) w.damageHero(this.atk, t, 300, x);
            w.emit({ type: 'bossSpore', x: t.x, y: t.y });
          }
        }
        const sw = this.parkedSwitch(w);
        if (!this.cart && sw && this.heroSwitch(w) === sw) {
          this.cart = { x: center(sw).x, y: this.railY };
          w.emit({ type: 'bossFx', fx: 'cart_go', x: this.cart.x, y: this.cart.y });
        }
        if (this.cart) {
          this.cart.x += (CART_SPEED * dt) / 1000;
          if (this.cart.x >= this.pos.x - this.radius) this.flip(w, true);
          return true;
        }
        if (now >= this.stateUntil) {
          this.sweepsNoFlip++;
          if (this.sweepsNoFlip >= 2) this.flip(w, false);
          else this.set('recover', now, this.P.restMs);
        }
        return true;
      }
      case 'flipped':
        if (now >= this.stateUntil) this.set('recover', now, this.P.restMs);
        return true;
      case 'telegraph_clamp':
        if (now >= this.stateUntil) {
          const d = this.clampDir;
          for (const x of w.heroes) {
            if (x.state === 'down') continue;
            const rx = x.pos.x - this.pos.x;
            const ry = x.pos.y - this.pos.y;
            const along = rx * d.x + ry * d.y;
            const across = Math.abs(rx * -d.y + ry * d.x);
            if (along > -x.radius && along <= this.radius + CLAMP_DEPTH + x.radius * 0.5 && across <= CLAMP_WIDTH / 2 + x.radius * 0.5) w.damageHero(this.atk, this.pos, 380, x);
          }
          w.emit({ type: 'bossSlam', x: this.pos.x + d.x * TILE, y: this.pos.y + d.y * TILE });
          this.set('recover', now, this.P.restMs);
        }
        return true;
    }
    return false;
  }

  private flip(w: World, byCart: boolean) {
    this.cart = null;
    this.sweepsNoFlip = 0;
    this.set('flipped', w.time, FLIP_MS);
    w.emit({ type: 'bossStunned', x: this.pos.x, y: this.pos.y });
    if (byCart) w.emit({ type: 'bossFx', fx: 'cart_hit', x: this.pos.x, y: this.pos.y });
  }

  protected override onBeamBlocked(w: World, tx: number, ty: number) {
    if (!w.isPillar(tx, ty)) return;
    const i = ty * w.grid.w + tx;
    const n = (this.cracks.get(i) ?? 0) + 1;
    if (n >= PILLAR_HP) {
      this.cracks.delete(i);
      w.breakPillar(tx, ty);
      w.emit({ type: 'bossFx', fx: 'pillar_break', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    } else this.cracks.set(i, n);
  }

  /** Cột vỡ (ô cột gốc không còn là cột). */
  private broken(w: World): Spawn[] {
    return w.level.spawns.filter((s) => s.kind === 'pillar' && !w.isPillar(s.tx, s.ty));
  }

  /** GĐ2: đứng trên công tắc 2 s → dựng lại các cột đã vỡ. */
  private updateRebuild(w: World) {
    if (this.phase < 2) return;
    const s = this.heroSwitch(w);
    if (s !== this.standOn) {
      this.standOn = s ?? null;
      this.standSince = w.time;
    }
    if (!s || w.time - this.standSince < REBUILD_MS) return;
    let any = false;
    for (const p of this.broken(w)) any = w.restorePillar(p.tx, p.ty) || any;
    if (any) w.emit({ type: 'bossFx', fx: 'pillar_up', x: center(s).x, y: center(s).y });
    this.standSince = w.time;
  }

  override botHint(w: World, h: Hero = w.hero) {
    if (this.state === 'parked' && !this.cart) {
      const sw = this.parkedSwitch(w);
      if (sw) return { goal: center(sw) };
    }
    // GĐ2: còn ≤ 1 cột → về công tắc gần nhất dựng lại (khi cua không đang nạp tia).
    if (this.phase >= 2 && this.broken(w).length >= 2 && !this.state.startsWith('telegraph')) {
      const sw = this.sw(w).reduce<Spawn | null>((a, b) => {
        const db = Math.hypot(center(b).x - h.pos.x, center(b).y - h.pos.y);
        return !a || db < Math.hypot(center(a).x - h.pos.x, center(a).y - h.pos.y) ? b : a;
      }, null);
      if (sw) return { goal: center(sw), hold: true };
    }
    return null;
  }

  override props(w: World): BossProp[] {
    const out: BossProp[] = [];
    const parked = this.state === 'parked' ? this.railY : -1;
    for (const s of this.sw(w)) {
      const c = center(s);
      out.push({ kind: 'rail', x: c.x, y: c.y, w: (w.grid.w - 2) * TILE - c.x + TILE / 2, on: c.y === parked });
      const holding = this.standOn === s && this.phase >= 2 ? Math.min(1, (w.time - this.standSince) / REBUILD_MS) : 0;
      out.push({ kind: 'switch', x: c.x, y: c.y, on: c.y === parked, p: holding });
    }
    if (this.cart) out.push({ kind: 'cart', x: this.cart.x, y: this.cart.y });
    for (const [i, n] of this.cracks) out.push({ kind: 'crack', x: ((i % w.grid.w) + 0.5) * TILE, y: (Math.floor(i / w.grid.w) + 0.5) * TILE, p: n / PILLAR_HP });
    for (const s of this.broken(w)) out.push({ kind: 'rubble', x: center(s).x, y: center(s).y });
    return out;
  }

  override tip(w: World): string | null {
    if (this.state === 'parked' && !this.cart) return 'Cua đỗ trên ray — giẫm công tắc cùng hàng để xe mỏ lao tới!';
    if (this.phase >= 2 && this.broken(w).length > 0) return 'Cột vỡ — đứng trên công tắc 2 giây để dựng lại.';
    return null;
  }
}
