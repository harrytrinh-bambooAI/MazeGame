// Boss 4 · Hiệp Sĩ Máy — A · Hiệp Sĩ Thành Lũy (Docs/product/M4-REGIONS.md mục 4.2). Ngưỡng pha 65% / 30% [cb].
// GĐ1 Tuần Tra: khiên tháp chặn mọi đòn từ phía trước (±55°) → vòng ra sau, hoặc đánh lúc khiên cắm sau Nện Khiên.
//   Chém Quét: quạt 120° trước mặt (báo 0,8 s). Nện Khiên: sóng tròn 3 ô (báo 1 s), sau đó khiên cắm 2 s (lõi lộ).
// GĐ2 Mở Giáp Pháo: Pháo Hơi Nước — 2 luồng hơi từ hai vai nhắm người chơi, cột chặn; sau mỗi loạt xả hơi 3 s.
//   Tường đổi chỗ: 2 đoạn trượt sang ô kế bên theo chu kỳ 8 s, báo trước 1 s; không trượt vào ô có người/boss.
// GĐ3 Lõi Lộ Diện: Lốc Bánh Răng — vòng chém quanh thân, luôn chừa 2 khe; sau 2 vòng quỳ nạp lõi 4 s.
//   Phòng xoay: vành sàn ngoài kéo người chơi theo chiều kim đồng hồ (không đẩy vào tường gây sát thương).
import { Grid, Tile, TILE, type Vec } from '../grid';
import type { Spawn } from '../level';
import type { Hero } from '../hero';
import { center, type World } from '../world';
import type { BossClip, BossProp } from './base';
import { PatternBoss, type Move, type PatternBossDef } from './pattern';

const SHIELD_COS = Math.cos((55 * Math.PI) / 180);
const SWEEP_RADIUS = 2.6 * TILE;
const SWEEP_ARC = 120;
const STEAM_WIDTH = 0.9 * TILE;
const VENT_MS = 3000;
const WALL_CYCLE_MS = 8000;
const WALL_WARN_MS = 1000;
const SPIN_RADIUS = 3 * TILE;
const SPIN_GAP_DEG = 50;
const KNEEL_MS = 4000;
const RING_INNER = 4.5 * TILE;
const RING_SPEED = 45;

export class KnightBoss extends PatternBoss {
  private wallsA: Spawn[] | null = null;
  private wallsB: Spawn[] | null = null;
  /** true = đoạn A đang đóng (B mở). */
  private aClosed = true;
  private wallsOn = false;
  private nextToggle = 0;
  private sweepDir: Vec = { x: 0, y: 1 };
  private steam: { from: Vec; dir: Vec }[] = [];
  private spinGap: Vec = { x: 1, y: 0 };
  private spins = 0;
  /** Độ khó cao: chu kỳ tường đổi chỗ ngắn hơn (báo trước vẫn 1 s); rất khó: Chém Quét 2 nhát liền. */
  private wallCycle = WALL_CYCLE_MS;
  private doubleSweep = false;
  private sweepChain = 0;

  constructor(P: PatternBossDef, level: number, pos: Vec, spawnId: string) {
    super(P, level, pos, spawnId);
  }

  private walls(w: World) {
    this.wallsA ??= w.level.spawns.filter((s) => s.kind === 'bprop' && s.data?.tag === 'w');
    this.wallsB ??= w.level.spawns.filter((s) => s.kind === 'bprop' && s.data?.tag === 'v');
    return { a: this.wallsA, b: this.wallsB };
  }

  override get exposed() {
    return super.exposed || this.state === 'kneel';
  }

  override clip(): BossClip {
    if (this.state === 'kneel') return { name: 'stunned', facing: 'down' };
    // US-M4GEAR-19: thanh tẩy xong → quỳ cắm kiếm (dáng quỳ, mặt nhìn xuống), không đổ gục như boss khác. Chỉ để vẽ.
    if (this.state === 'defeated') return { name: 'stunned', facing: 'down' };
    return super.clip();
  }

  /** GĐ1: khiên chặn đòn khi bé đang đánh đứng trước mặt (trừ lúc khiên cắm / bị choáng) — xét riêng từng bé: bé vòng ra sau vẫn đánh được. */
  protected override shieldBlocks(_w: World, h: Hero): boolean {
    if (this.phase !== 1 || this.exposed) return false;
    const dx = h.pos.x - this.pos.x;
    const dy = h.pos.y - this.pos.y;
    const d = Math.hypot(dx, dy) || 1;
    return (dx * this.facing.x + dy * this.facing.y) / d >= SHIELD_COS;
  }

  protected override onPhase(w: World, phase: number) {
    if (phase === 2) {
      this.wallsOn = true;
      this.aClosed = true;
      this.setWalls(w, true);
      this.nextToggle = w.time + this.wallCycle;
    }
    if (phase === 3) {
      // Phòng xoay thay tường: mở hết các đoạn tường.
      this.wallsOn = false;
      const { a, b } = this.walls(w);
      for (const s of [...a, ...b]) w.grid.set(s.tx, s.ty, Tile.Floor);
      w.gridChanged();
      this.spins = 0;
    }
  }

  protected override onDifficulty(w: World, d: 'medium' | 'hard' | 'very_hard') {
    super.onDifficulty(w, d);
    this.wallCycle = d === 'very_hard' ? 5000 : 6000;
    this.doubleSweep = d === 'very_hard';
  }

  protected override onReset() {
    super.onReset();
    this.spins = 0;
    this.sweepChain = 0;
  }

  private busy(w: World, s: Spawn): boolean {
    const c = center(s);
    return w.heroes.some((h) => Math.hypot(h.pos.x - c.x, h.pos.y - c.y) < 56) || Math.hypot(this.pos.x - c.x, this.pos.y - c.y) < this.radius + 34;
  }

  /** Đóng đoạn A (closeA) hoặc B; không đóng lên ô có người/boss (trả false → hoãn). */
  private setWalls(w: World, closeA: boolean): boolean {
    const { a, b } = this.walls(w);
    const closing = closeA ? a : b;
    const opening = closeA ? b : a;
    if (closing.some((s) => this.busy(w, s))) return false;
    for (const s of opening) w.grid.set(s.tx, s.ty, Tile.Floor);
    for (const s of closing) w.grid.set(s.tx, s.ty, Tile.Gate);
    w.gridChanged();
    return true;
  }

  private updateWalls(w: World) {
    if (!this.wallsOn || w.time < this.nextToggle) return;
    if (this.setWalls(w, !this.aClosed)) {
      this.aClosed = !this.aClosed;
      this.nextToggle = w.time + this.wallCycle;
      w.emit({ type: 'bossFx', fx: 'wall_shift', x: this.pos.x, y: this.pos.y });
    } else this.nextToggle = w.time + 250;
  }

  override heroPush(_w: World, h: Hero): Vec | null {
    if (this.phase < 3 || !this.alive || this.state === 'dormant') return null;
    const c = this.home;
    const dx = h.pos.x - c.x;
    const dy = h.pos.y - c.y;
    const d = Math.hypot(dx, dy);
    if (d < RING_INNER) return null;
    return { x: (-dy / d) * RING_SPEED, y: (dx / d) * RING_SPEED }; // chiều kim đồng hồ (trục y hướng xuống)
  }

  /** Độ dài luồng hơi từ điểm `from` theo hướng d tới ô chắn đầu tiên. */
  private reach(w: World, from: Vec, d: Vec): number {
    for (let l = 0; l < 18 * TILE; l += 8) if (w.grid.blocksSight(Grid.tileOf(from.x + d.x * l), Grid.tileOf(from.y + d.y * l))) return l;
    return 18 * TILE;
  }

  protected override beginCustom(w: World, mv: Move, ux: number, uy: number): boolean {
    const now = w.time;
    const T = this.P.telegraphMs;
    if (mv === 'sweep') {
      this.sweepDir = { x: ux, y: uy };
      this.warn(w, { type: 'fan', from: { ...this.pos }, dir: { ...this.sweepDir }, radius: SWEEP_RADIUS, arcDeg: SWEEP_ARC }, Math.max(1000, T - 100));
      this.set('telegraph_sweep', now, Math.max(1000, T - 100));
      return true;
    }
    if (mv === 'steam') {
      const h = this.target(w).pos;
      this.steam = [-1, 1].map((side) => {
        const from = { x: this.pos.x + -uy * side * this.radius * 0.7, y: this.pos.y + ux * side * this.radius * 0.7 };
        const dx = h.x - from.x;
        const dy = h.y - from.y;
        const d = Math.hypot(dx, dy) || 1;
        return { from, dir: { x: dx / d, y: dy / d } };
      });
      for (const s of this.steam) this.warn(w, { type: 'lane', from: s.from, dir: s.dir, length: this.reach(w, s.from, s.dir), width: STEAM_WIDTH }, Math.max(T, 1000));
      this.set('telegraph_steam', now, Math.max(T, 1000));
      return true;
    }
    if (mv === 'spin') {
      const a = Math.atan2(uy, ux) + Math.PI / 2 + (w.rng.next() - 0.5) * 0.6; // khe lệch ngang so với hướng người chơi
      this.spinGap = { x: Math.cos(a), y: Math.sin(a) };
      this.warn(w, { type: 'ring', from: { ...this.pos }, inner: this.radius * 0.6, radius: SPIN_RADIUS, gap: { dir: { ...this.spinGap }, deg: SPIN_GAP_DEG, count: 2 } }, Math.max(T, 1000));
      this.set('telegraph_spin', now, Math.max(T, 1000));
      return true;
    }
    return false;
  }

  protected override actCustom(w: World, _dt: number): boolean {
    const now = w.time;
    const h = this.target(w);
    this.updateWalls(w);
    switch (this.state) {
      case 'telegraph_sweep':
        if (now >= this.stateUntil) {
          for (const x of w.heroes) {
            if (x.state === 'down') continue;
            const dx = x.pos.x - this.pos.x;
            const dy = x.pos.y - this.pos.y;
            const d = Math.hypot(dx, dy) || 1;
            const inArc = (dx * this.sweepDir.x + dy * this.sweepDir.y) / d >= Math.cos(((SWEEP_ARC / 2) * Math.PI) / 180);
            if (d <= SWEEP_RADIUS + x.radius * 0.5 && (inArc || d < this.radius + x.radius)) w.damageHero(this.atk, this.pos, 360, x);
          }
          w.emit({ type: 'bossSlam', x: this.pos.x + this.sweepDir.x * TILE, y: this.pos.y + this.sweepDir.y * TILE });
          if (this.doubleSweep && this.sweepChain++ === 0) {
            const d = Math.hypot(h.pos.x - this.pos.x, h.pos.y - this.pos.y) || 1;
            this.begin(w, 'sweep', (h.pos.x - this.pos.x) / d, (h.pos.y - this.pos.y) / d);
            return true;
          }
          this.sweepChain = 0;
          this.set('recover', now, this.P.restMs);
        }
        return true;
      case 'telegraph_steam':
        if (now >= this.stateUntil) {
          for (const x of w.heroes) {
            if (x.state === 'down') continue;
            for (const s of this.steam) {
              const rx = x.pos.x - s.from.x;
              const ry = x.pos.y - s.from.y;
              const along = rx * s.dir.x + ry * s.dir.y;
              const across = Math.abs(rx * -s.dir.y + ry * s.dir.x);
              const len = this.reach(w, s.from, s.dir);
              if (along > 0 && along < len + x.radius && across <= STEAM_WIDTH / 2 + x.radius * 0.5) {
                w.damageHero(this.atk, s.from, 320, x);
                break;
              }
            }
          }
          for (const s of this.steam) w.emit({ type: 'bossFx', fx: 'beam', x: s.from.x, y: s.from.y, dir: s.dir, radius: this.reach(w, s.from, s.dir) });
          this.set('open', now, VENT_MS); // xả hơi ở vai
        }
        return true;
      case 'telegraph_spin':
        if (now >= this.stateUntil) {
          const ring = { type: 'ring' as const, from: this.pos, inner: this.radius * 0.6, radius: SPIN_RADIUS, gap: { dir: this.spinGap, deg: SPIN_GAP_DEG, count: 2 } };
          for (const x of w.heroes) if (x.state !== 'down' && inRing2(ring, x.pos)) w.damageHero(this.atk, this.pos, 340, x);
          w.emit({ type: 'bossSlam', x: this.pos.x, y: this.pos.y });
          this.spins++;
          if (this.spins >= 2) {
            this.spins = 0;
            this.set('kneel', now, KNEEL_MS); // quỳ nạp lõi — đánh lõi
            w.emit({ type: 'bossStunned', x: this.pos.x, y: this.pos.y });
          } else this.set('recover', now, this.P.restMs);
        }
        return true;
      case 'kneel':
        if (now >= this.stateUntil) this.set('recover', now, this.P.restMs);
        return true;
    }
    return false;
  }

  override botHint(w: World, h: Hero = w.hero) {
    // GĐ1: khiên đang chắn và boss đang khựng (báo đòn) → vòng ra sau lưng.
    if (this.phase === 1 && this.shieldBlocks(w, h) && this.state.startsWith('telegraph') && !w.inDanger(h.pos, h.radius)) {
      const behind = { x: this.pos.x - this.facing.x * (this.radius + 44), y: this.pos.y - this.facing.y * (this.radius + 44) };
      if (!w.grid.isSolid(Grid.tileOf(behind.x), Grid.tileOf(behind.y)) && !w.inDanger(behind, h.radius)) return { goal: behind };
    }
    return null;
  }

  override props(w: World): BossProp[] {
    const out: BossProp[] = [];
    if (this.wallsOn) {
      const warn = this.nextToggle - w.time <= WALL_WARN_MS;
      const { a, b } = this.walls(w);
      for (const s of [...a, ...b]) {
        const closed = w.grid.get(s.tx, s.ty) === Tile.Gate;
        out.push({ kind: 'gwall', x: center(s).x, y: center(s).y, on: closed, p: warn ? 1 : 0 });
      }
    }
    if (this.phase >= 3 && this.state !== 'dormant') out.push({ kind: 'spinfloor', x: this.home.x, y: this.home.y, w: RING_INNER, p: (w.time / 8000) % 1 });
    return out;
  }

  override tip(w: World): string | null {
    if (this.phase === 1 && this.shieldBlocks(w, this.target(w))) return 'Khiên chặn phía trước — vòng ra sau, hoặc đánh lúc khiên cắm xuống đất.';
    if (this.wallsOn && this.nextToggle - w.time <= WALL_WARN_MS) return 'Tường sắp đổi chỗ!';
    if (this.state === 'telegraph_spin') return 'Lốc Bánh Răng — chạy vào một trong hai khe trắng!';
    if (this.state === 'kneel') return 'Hiệp Sĩ quỳ nạp lõi — đánh ngay!';
    return null;
  }
}

function inRing2(s: { from: Vec; inner: number; radius: number; gap: { dir: Vec; deg: number; count: number } }, p: Vec): boolean {
  const dx = p.x - s.from.x;
  const dy = p.y - s.from.y;
  const d = Math.hypot(dx, dy);
  if (d < s.inner || d > s.radius) return false;
  const base = Math.atan2(s.gap.dir.y, s.gap.dir.x);
  const a = Math.atan2(dy, dx);
  const half = (s.gap.deg / 2) * (Math.PI / 180);
  for (let k = 0; k < s.gap.count; k++) {
    const diff = Math.abs(((a - base - (k * 2 * Math.PI) / s.gap.count + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
    if (diff <= half) return false;
  }
  return true;
}
