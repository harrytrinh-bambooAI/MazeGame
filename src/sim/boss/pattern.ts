// Boss vùng 2–5 dựng từ bộ đòn chung (đòn nào cũng báo trước ≥ 0,8 s bằng vùng cam, sau đòn lớn có "sơ hở" cho người chơi đánh).
// Mỗi boss chỉ khai báo: số liệu + đòn theo giai đoạn. Ngoại hình/clip riêng thay sau khi có art (hiện tô màu theo `tint`).
// Số liệu [cân bằng]. Nguồn đòn: Docs/product/M4-REGIONS.md mục 2.2, 3.2, 4.2, 5.2 (rút gọn về 5 kiểu đòn).
import { Grid, TILE, type Vec } from '../grid';
import type { World } from '../world';
import { BossBase, registerBoss, type BossClip, type BossDef, type BossDifficulty } from './base';

export type Move = 'slam' | 'lunge' | 'rain' | 'beam' | (string & {});

export interface PatternBossDef extends BossDef {
  tint: number;
  /** Đòn theo giai đoạn (xoay vòng); giai đoạn cuối dùng tiếp phần tử cuối nếu có nhiều giai đoạn hơn mảng. */
  moves: readonly (readonly Move[])[];
  walkSpeed: number;
  telegraphMs: number;
  lungeSpeed: number;
  slamRadius: number;
  rainCount: [number, number];
  rainRadius: number;
  beamWidth: number;
  /** Sơ hở sau đòn: lõi lộ, nhận thêm sát thương. */
  openMs: number;
  restMs: number;
  /** Đòn dùng khi người chơi đứng sát (mặc định dậm). */
  closeMove?: Move;
}

const CLIP: Record<string, string> = { dormant: 'idle', idle: 'idle', walk: 'move', recover: 'idle', defeated: 'defeat', phase_change: 'phase_change' };

export class PatternBoss extends BossBase {
  protected queue: Move[] = [];
  private lungeDir: Vec = { x: 0, y: 1 };
  private lungeHit = false;
  protected rainTargets: Vec[] = [];
  private beamDir: Vec = { x: 0, y: 1 };
  /** Hướng boss nhìn ngay TRƯỚC khi quay về phía bé ở begin() (module con xét "bé sau lưng"). */
  protected facingBefore: Vec = { x: 0, y: 1 };

  constructor(
    protected P: PatternBossDef,
    level: number,
    pos: Vec,
    spawnId: string,
  ) {
    super(P, level, pos, spawnId);
  }

  override get exposed() {
    return this.state === 'open' || this.state === 'stunned';
  }

  override makeEcho(w?: World, questId?: string) {
    super.makeEcho(w, questId);
    this.P = { ...this.P, restMs: Math.round(this.P.restMs * 0.7), walkSpeed: Math.round(this.P.walkSpeed * 1.15) };
  }

  override refit(f: BossBase) {
    super.refit(f);
    this.P = (f as PatternBoss).P;
  }

  protected override onPartyRest(mul: number) {
    this.P = { ...this.P, restMs: Math.round(this.P.restMs * mul) };
  }

  /** Độ khó cao (M4 2.2/3.2/4.2/5.2): rút nghỉ & sơ hở, đi nhanh hơn, +1 vòng mưa; báo trước giữ nguyên. */
  protected override onDifficulty(_w: World, d: BossDifficulty) {
    const P = this.P;
    const extra = d === 'very_hard' ? 2 : 1;
    this.P = {
      ...P,
      restMs: Math.round(P.restMs * this.restK),
      openMs: Math.round(P.openMs * 0.9),
      walkSpeed: Math.round(P.walkSpeed * (this.live ? 1 : d === 'very_hard' ? 1.2 : 1.1)),
      rainCount: [P.rainCount[0] + extra, P.rainCount[1] + extra],
    };
  }

  clip(): BossClip {
    const name = CLIP[this.state] ?? (this.state.startsWith('telegraph') ? this.state : 'attack');
    return { name, facing: this.facing4, restart: this.state.startsWith('telegraph') };
  }

  protected override onReset() {
    this.queue = [];
  }

  /** Module con: trạng thái riêng (trả true = đã xử lý). */
  protected actCustom(_w: World, _dt: number): boolean {
    return false;
  }

  /** Module con: bắt đầu đòn riêng (trả true = đã xử lý). */
  protected beginCustom(_w: World, _mv: Move, _ux: number, _uy: number): boolean {
    return false;
  }

  /** Tia trúng ô đặc (cột nấp…) tại (tx, ty). */
  protected onBeamBlocked(_w: World, _tx: number, _ty: number) {}

  /** Độ dài tia từ boss theo hướng d tới ô đặc đầu tiên (cột chặn tia) + ô chặn. */
  protected beamReach(w: World, d: Vec): { length: number; tx: number; ty: number } {
    const max = 18 * TILE;
    for (let l = this.radius; l < max; l += 8) {
      const tx = Grid.tileOf(this.pos.x + d.x * l);
      const ty = Grid.tileOf(this.pos.y + d.y * l);
      if (w.grid.blocksSight(tx, ty)) return { length: l, tx, ty };
    }
    return { length: max, tx: -1, ty: -1 };
  }

  private nextMove(w: World): Move {
    if (this.queue.length === 0) {
      const set = this.P.moves[Math.min(this.phase, this.P.moves.length) - 1]!;
      this.queue = w.rng.shuffle([...set]);
    }
    return this.queue.shift()!;
  }

  protected act(w: World, dt: number) {
    const P = this.P;
    const h = this.target(w);
    const now = w.time;
    const dx = h.pos.x - this.pos.x;
    const dy = h.pos.y - this.pos.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (this.actCustom(w, dt)) return;
    switch (this.state) {
      case 'recover':
      case 'open':
      case 'stunned':
        if (now >= this.stateUntil) this.set('walk', now);
        return;
      case 'telegraph_slam':
        if (now >= this.stateUntil) {
          for (const x of w.heroes) if (x.state !== 'down' && Math.hypot(x.pos.x - this.pos.x, x.pos.y - this.pos.y) <= P.slamRadius + x.radius * 0.5) w.damageHero(this.atk, this.pos, 380, x);
          w.emit({ type: 'bossSlam', x: this.pos.x, y: this.pos.y });
          this.set('open', now, P.openMs);
        }
        return;
      case 'telegraph_lunge':
        if (now >= this.stateUntil) {
          this.lungeHit = false;
          this.set('lunge', now, 2500);
        }
        return;
      case 'lunge': {
        const step = (P.lungeSpeed * dt) / 1000;
        const before = { ...this.pos };
        const hitWall = w.grid.moveCircle(this.pos, this.radius, this.lungeDir.x * step, this.lungeDir.y * step);
        if (!this.lungeHit) {
          for (const x of w.heroes) {
            if (x.state === 'down' || Math.hypot(x.pos.x - this.pos.x, x.pos.y - this.pos.y) > this.radius + x.radius) continue;
            this.lungeHit = true;
            w.damageHero(this.atk, before, 420, x);
          }
        }
        const moved = Math.hypot(this.pos.x - before.x, this.pos.y - before.y);
        if ((hitWall && moved < step * 0.5) || now >= this.stateUntil) {
          w.clearDangers(this);
          const ahead = { x: this.pos.x + this.lungeDir.x * (this.radius + 12), y: this.pos.y + this.lungeDir.y * (this.radius + 12) };
          if (hitWall && w.isPillar(Grid.tileOf(ahead.x), Grid.tileOf(ahead.y))) {
            this.set('stunned', now, P.openMs * 1.5);
            w.emit({ type: 'bossStunned', x: ahead.x, y: ahead.y });
          } else this.set('open', now, P.openMs * 0.6);
        }
        return;
      }
      case 'telegraph_rain':
        if (now >= this.stateUntil) {
          for (const t of this.rainTargets) {
            for (const x of w.heroes) if (x.state !== 'down' && Math.hypot(x.pos.x - t.x, x.pos.y - t.y) <= P.rainRadius + x.radius * 0.5) w.damageHero(this.atk, t, 300, x);
            w.emit({ type: 'bossSpore', x: t.x, y: t.y });
          }
          this.set('open', now, P.openMs);
        }
        return;
      case 'telegraph_beam':
        if (now >= this.stateUntil) {
          const d = this.beamDir;
          const r = this.beamReach(w, d);
          for (const x of w.heroes) {
            if (x.state === 'down') continue;
            const rx = x.pos.x - this.pos.x;
            const ry = x.pos.y - this.pos.y;
            const along = rx * d.x + ry * d.y;
            const across = Math.abs(rx * -d.y + ry * d.x);
            if (along > 0 && along < r.length + x.radius && across <= P.beamWidth / 2 + x.radius * 0.5) w.damageHero(this.atk, this.pos, 340, x);
          }
          w.emit({ type: 'bossFx', fx: 'beam', x: this.pos.x, y: this.pos.y, dir: { ...d }, radius: r.length });
          if (r.tx >= 0) this.onBeamBlocked(w, r.tx, r.ty);
          this.set('open', now, P.openMs);
        }
        return;
      default: {
        // idle / walk: sát thì dậm, còn lại theo hàng đợi đòn.
        if (now - this.stateSince > 700 || dist < 1.6 * TILE) {
          const close = P.closeMove ?? 'slam';
          const i = dist < 1.6 * TILE ? this.queue.indexOf(close) : -1;
          const mv = i >= 0 ? this.queue.splice(i, 1)[0]! : this.nextMove(w);
          this.begin(w, mv, dx / dist, dy / dist);
          return;
        }
        this.state = 'walk';
        this.face(dx, dy);
        const s = (P.walkSpeed * this.moveMul * dt) / 1000;
        if (dist > this.radius * 2) w.grid.moveCircle(this.pos, this.radius, (dx / dist) * s, (dy / dist) * s);
      }
    }
  }

  protected begin(w: World, mv: Move, ux: number, uy: number) {
    const P = this.P;
    const now = w.time;
    this.facingBefore = { ...this.facing };
    this.face(ux, uy);
    if (this.beginCustom(w, mv, ux, uy)) return;
    this.set(`telegraph_${mv}`, now, P.telegraphMs);
    switch (mv) {
      case 'slam':
        this.warn(w, { type: 'circle', from: { ...this.pos }, radius: P.slamRadius }, P.telegraphMs);
        break;
      case 'lunge': {
        this.lungeDir = { x: ux, y: uy };
        let length = 0;
        const probe = { ...this.pos };
        while (length < 20 * TILE && !w.grid.isSolid(Grid.tileOf(probe.x + ux * this.radius), Grid.tileOf(probe.y + uy * this.radius))) {
          probe.x += ux * 16;
          probe.y += uy * 16;
          length += 16;
        }
        this.warn(w, { type: 'lane', from: { ...this.pos }, dir: { x: ux, y: uy }, length: length + this.radius, width: this.radius * 2 }, P.telegraphMs, 2500);
        break;
      }
      case 'rain': {
        const h = this.target(w);
        const n = w.rng.int(P.rainCount[0], P.rainCount[1]);
        this.rainTargets = [{ ...h.pos }];
        for (let i = 1; i < n; i++) {
          const ang = (i / n) * Math.PI * 2 + w.rng.next();
          const r = TILE * (1.6 + w.rng.next() * 1.4);
          const t = { x: h.pos.x + Math.cos(ang) * r, y: h.pos.y + Math.sin(ang) * r };
          if (!w.grid.isSolid(Grid.tileOf(t.x), Grid.tileOf(t.y))) this.rainTargets.push(t);
        }
        for (const t of this.rainTargets) this.warn(w, { type: 'circle', from: t, radius: P.rainRadius }, P.telegraphMs);
        break;
      }
      case 'beam':
        this.beamDir = { x: ux, y: uy };
        this.warn(w, { type: 'lane', from: { ...this.pos }, dir: { x: ux, y: uy }, length: this.beamReach(w, this.beamDir).length, width: P.beamWidth }, P.telegraphMs);
        break;
    }
  }
}

type PatternCtor = new (P: PatternBossDef, level: number, pos: Vec, spawnId: string) => PatternBoss;

export function registerPatternBoss(def: PatternBossDef, Base: PatternCtor = PatternBoss) {
  registerBoss(def, class extends Base {
    constructor(level: number, pos: Vec, spawnId: string) {
      super(def, level, pos, spawnId);
    }
  });
}
