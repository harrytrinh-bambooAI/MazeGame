// Boss 3 · Nấm Lò Phản Ứng (Docs/product/M4-REGIONS.md mục 3.2). Ngưỡng pha 65% / 30% (DEC).
// GĐ1: Dậm Bùn (sóng tròn 3 ô, sau đó chân lún 2 s) + Bắn Bào Tử (3 vòng, để lại vũng bùn tím: chậm ½, tan sau 6 s — DEC).
// GĐ2: Sương — tầm nhìn 5 ô (DEC); đứng cạnh đèn tín hiệu 1 s để thắp, đủ 3 đèn → sương tan, cánh kẹt 3 s (lõi lộ).
//   Lốc Bào Tử: 2 dải chữ thập, mỗi lần quay 45° (bản rút gọn của "quay chậm 1 vòng/8 s").
// GĐ3: Boss lùi về đảo, 2 đoạn cầu sập; đứng trên ô lime 2 s / đoạn để nối (cầu đã nối không bị phá lại).
//   Nối xong cả 2 → cánh khựng 4 s. Sóng Bùn: vành lan ra, luôn chừa 1 khe.
// Chống kẹt: đèn đã thắp & cầu đã nối giữ nguyên khi người chơi bị hạ.
// Thanh tẩy (US-M4SWAMP-18): hạ nấm → cầu tiếp theo tự nối — lối thẳng giữa 2 đoạn cầu ra lối thoát trên đảo.
import { Grid, Tile, TILE, type Vec } from '../grid';
import type { Hero } from '../hero';
import type { Spawn } from '../level';
import { center, type World } from '../world';
import type { BossClip, BossProp } from './base';
import { PatternBoss, type Move, type PatternBossDef } from './pattern';

const MUD_MS = 6000;
const MUD_MUL = 0.5;
const FOG_TILES = 5;
const LAMP_MS = 1000;
const LAMP_REACH = 1.4 * TILE;
const LAMP_LIGHT = 3;
const BRIDGE_MS = 2000;
const STUCK_FOG_MS = 3000;
const STUCK_BRIDGE_MS = 4000;
const CROSS_WIDTH = 1.3 * TILE;
const WAVE_GAP_DEG = 70;

export class MushroomBoss extends PatternBoss {
  private lamps: Spawn[] | null = null;
  private bridges: Spawn[] | null = null;
  private lit = new Set<string>();
  private lampSince = new Map<string, number>();
  private fixed = new Set<string>();
  private padSince = new Map<string, number>();
  private mud: { x: number; y: number; r: number; until: number }[] = [];
  private crossAngle = 0;
  private crossDirs: Vec[] = [];
  private waveGap: Vec = { x: 0, y: 1 };
  private fogCleared = false;
  /** Rất khó: Lốc Bào Tử bắn 2 loạt liền (loạt sau xoay 45°, báo trước đầy đủ). */
  private crossFollow = false;
  private crossChain = 0;
  private bridgesDone = false;

  constructor(P: PatternBossDef, level: number, pos: Vec, spawnId: string) {
    super(P, level, pos, spawnId);
  }

  private L(w: World) {
    return (this.lamps ??= w.level.spawns.filter((s) => s.kind === 'bprop' && s.data?.tag === 'l'));
  }

  private B(w: World) {
    return (this.bridges ??= w.level.spawns.filter((s) => s.kind === 'bprop' && s.data?.tag === 'b'));
  }

  /** Ô đứng để nối cầu: ngay dưới đoạn cầu (phía bãi chính). */
  private pad(b: Spawn): Vec {
    return center({ tx: b.tx, ty: b.ty + 1 });
  }

  /** Giữa đảo (trên các đoạn cầu). */
  private island(w: World): Vec {
    const b = this.B(w);
    const ty = Math.min(...b.map((s) => s.ty)) - 2;
    const tx = Math.round(b.reduce((a, s) => a + s.tx, 0) / Math.max(1, b.length));
    return center({ tx, ty });
  }

  private onIsland(w: World, p: Vec): boolean {
    const b = this.B(w);
    if (b.length === 0) return false;
    const ty = Grid.tileOf(p.y);
    const tx = Grid.tileOf(p.x);
    const minX = Math.min(...b.map((s) => s.tx)) - 1;
    const maxX = Math.max(...b.map((s) => s.tx)) + 1;
    return ty < b[0]!.ty && tx >= minX && tx <= maxX;
  }

  private get fog() {
    return this.alive && this.phase === 2 && !this.fogCleared; // thanh tẩy (SWAMP-18): hạ nấm → sương tan
  }

  private get onIslandGuard() {
    return this.phase >= 3 && !this.bridgesDone;
  }

  override get exposed() {
    return super.exposed || this.state === 'stuck';
  }

  protected override guarded() {
    return this.onIslandGuard;
  }

  override clip(): BossClip {
    if (this.state === 'stuck') return { name: 'stunned', facing: 'down' };
    return super.clip();
  }

  protected override onPhase(w: World, phase: number) {
    if (phase !== 3) return;
    // Lùi về đảo; cầu sập (đoạn chưa nối). Người chơi đang ở trên đảo / trên cầu → bị sóng đẩy về bãi chính.
    const first = this.B(w)[0];
    for (const h of w.heroes) {
      if (first && (this.onIsland(w, h.pos) || this.B(w).some((b) => Grid.tileOf(h.pos.x) === b.tx && Grid.tileOf(h.pos.y) === b.ty))) {
        h.pos = { ...this.pad(first) };
        h.prev = { ...h.pos };
      }
    }
    for (const b of this.B(w)) if (!this.fixed.has(b.id)) w.grid.set(b.tx, b.ty, Tile.Pit);
    w.gridChanged();
    this.pos = this.island(w);
    this.prev = { ...this.pos };
    w.emit({ type: 'bossFx', fx: 'bridge_down', x: this.pos.x, y: this.pos.y });
  }

  /** US-M4SWAMP-18: nấm được thanh tẩy → nối cầu tiếp theo (nước giữa 2 đoạn cầu thành sàn) và đoạn nào chưa nối. */
  protected override onDefeated(w: World) {
    const b = this.B(w);
    if (b.length === 0) return;
    const ty = b[0]!.ty;
    const x0 = Math.min(...b.map((s) => s.tx));
    const x1 = Math.max(...b.map((s) => s.tx));
    let changed = false;
    for (let tx = x0; tx <= x1; tx++) {
      if (w.grid.get(tx, ty) !== Tile.Pit) continue;
      w.grid.set(tx, ty, Tile.Floor);
      changed = true;
    }
    for (const s of b) this.fixed.add(s.id);
    this.bridgesDone = true;
    if (!changed) return;
    w.gridChanged();
    const c = center({ tx: Math.round((x0 + x1) / 2), ty });
    w.emit({ type: 'bossFx', fx: 'bridge_next', x: c.x, y: c.y });
  }

  protected override onDifficulty(w: World, d: 'medium' | 'hard' | 'very_hard') {
    super.onDifficulty(w, d);
    this.crossFollow = d === 'very_hard';
  }

  protected override onReset() {
    super.onReset();
    this.crossChain = 0;
    this.mud = [];
  }

  protected override beginCustom(w: World, mv: Move, ux: number, uy: number): boolean {
    const now = w.time;
    const T = this.P.telegraphMs;
    if (mv === 'cross') {
      this.crossDirs = [0, 1, 2, 3].map((i) => {
        const a = this.crossAngle + (i * Math.PI) / 2;
        return { x: Math.cos(a), y: Math.sin(a) };
      });
      this.crossAngle += Math.PI / 4;
      for (const d of this.crossDirs) this.warn(w, { type: 'lane', from: { ...this.pos }, dir: d, length: this.beamReach(w, d).length, width: CROSS_WIDTH }, T);
      this.set('telegraph_cross', now, T);
      return true;
    }
    if (mv === 'wave') {
      // Khe hướng gần phía người chơi (lệch ngẫu nhiên ≤ 30°) — luôn tới được trong thời gian báo trước.
      const base = Math.atan2(uy, ux) + (w.rng.next() - 0.5) * (Math.PI / 3);
      this.waveGap = { x: Math.cos(base), y: Math.sin(base) };
      this.warn(w, { type: 'ring', from: { ...this.pos }, inner: this.radius + 24, radius: 12 * TILE, gap: { dir: { ...this.waveGap }, deg: WAVE_GAP_DEG } }, Math.max(T, 1000));
      this.set('telegraph_wave', now, Math.max(T, 1000));
      return true;
    }
    return false;
  }

  protected override actCustom(w: World, _dt: number): boolean {
    const now = w.time;
    const h = this.target(w);
    this.updateLamps(w);
    this.updateBridges(w);
    if (this.mud.length && this.mud[0]!.until <= now) this.mud = this.mud.filter((m) => m.until > now);
    switch (this.state) {
      case 'telegraph_rain':
        if (now >= this.stateUntil) {
          // Bào tử để lại vũng bùn tím (đòn chung xử lý sát thương).
          const r = this.P.rainRadius;
          for (const t of this.rainTargets) this.mud.push({ x: t.x, y: t.y, r, until: now + MUD_MS });
        }
        return false;
      case 'telegraph_cross':
        if (now >= this.stateUntil) {
          // Mỗi bé trúng nhiều nhất một tia (tia đầu tiên chạm bé).
          for (const x of w.heroes) {
            if (x.state === 'down') continue;
            for (const d of this.crossDirs) {
              const rx = x.pos.x - this.pos.x;
              const ry = x.pos.y - this.pos.y;
              const along = rx * d.x + ry * d.y;
              const across = Math.abs(rx * -d.y + ry * d.x);
              if (along > 0 && along < this.beamReach(w, d).length + x.radius && across <= CROSS_WIDTH / 2 + x.radius * 0.5) {
                w.damageHero(this.atk, this.pos, 300, x);
                break;
              }
            }
          }
          for (const d of this.crossDirs) w.emit({ type: 'bossFx', fx: 'beam', x: this.pos.x, y: this.pos.y, dir: d, radius: this.beamReach(w, d).length });
          if (this.crossFollow && this.crossChain++ === 0) {
            this.beginCustom(w, 'cross', 1, 0);
            return true;
          }
          this.crossChain = 0;
          this.set('recover', now, this.P.restMs + 600);
        }
        return true;
      case 'telegraph_wave':
        if (now >= this.stateUntil) {
          const ring = { type: 'ring' as const, from: this.pos, inner: this.radius + 24, radius: 12 * TILE, gap: { dir: this.waveGap, deg: WAVE_GAP_DEG } };
          for (const x of w.heroes) if (x.state !== 'down' && inRing(ring, x.pos)) w.damageHero(this.atk, this.pos, 320, x);
          w.emit({ type: 'bossSlam', x: this.pos.x, y: this.pos.y });
          this.set('recover', now, this.P.restMs + 400);
        }
        return true;
      case 'stuck':
        if (now >= this.stateUntil) this.set('recover', now, this.P.restMs);
        return true;
    }
    // GĐ3 chưa nối cầu: đứng yên trên đảo (không đi bộ), chỉ phát sóng / bào tử.
    if (this.onIslandGuard && (this.state === 'walk' || this.state === 'idle' || this.state === 'recover' || this.state === 'open')) {
      const isl = this.island(w);
      if (Math.hypot(this.pos.x - isl.x, this.pos.y - isl.y) > TILE) {
        // Sau khi người chơi được cứu (boss về chỗ cũ) → nhảy lại về đảo.
        this.pos = isl;
        this.prev = { ...isl };
        w.emit({ type: 'bossFx', fx: 'burrow', x: isl.x, y: isl.y });
      }
      if (this.state === 'recover' || this.state === 'open') {
        if (now >= this.stateUntil) this.set('idle', now);
      } else if (now - this.stateSince > 900) {
        const dx = h.pos.x - this.pos.x;
        const dy = h.pos.y - this.pos.y;
        const d = Math.hypot(dx, dy) || 1;
        this.begin(w, this.nextIslandMove(w), dx / d, dy / d);
      } else this.state = 'idle';
      return true;
    }
    return false;
  }

  private islandToggle = false;
  private nextIslandMove(_w: World): Move {
    this.islandToggle = !this.islandToggle;
    return this.islandToggle ? 'wave' : 'rain';
  }

  private updateLamps(w: World) {
    if (!this.fog) return;
    for (const l of this.L(w)) {
      if (this.lit.has(l.id)) continue;
      const c = center(l);
      // Đèn tín hiệu thắp dần khi CÓ ÍT NHẤT MỘT bé còn đứng ở cạnh (đồng hồ chung; hai bé không thắp nhanh gấp đôi).
      const near = w.heroes.some((h) => Math.hypot(h.pos.x - c.x, h.pos.y - c.y) <= LAMP_REACH && h.state !== 'down');
      if (!near) {
        this.lampSince.delete(l.id);
        continue;
      }
      const since = this.lampSince.get(l.id) ?? w.time;
      this.lampSince.set(l.id, since);
      if (w.time - since >= LAMP_MS) {
        this.lit.add(l.id);
        w.emit({ type: 'bossFx', fx: 'lamp_on', x: c.x, y: c.y });
      }
    }
    if (this.lit.size >= this.L(w).length && this.L(w).length > 0) {
      this.fogCleared = true;
      w.clearDangers(this);
      this.set('stuck', w.time, STUCK_FOG_MS);
      w.emit({ type: 'bossFx', fx: 'fog_clear', x: this.pos.x, y: this.pos.y });
      w.emit({ type: 'bossStunned', x: this.pos.x, y: this.pos.y });
    }
  }

  private updateBridges(w: World) {
    if (!this.onIslandGuard) return;
    for (const b of this.B(w)) {
      if (this.fixed.has(b.id)) continue;
      const p = this.pad(b);
      // Ô nối cầu: CÓ ÍT NHẤT MỘT bé còn đứng trên ô (đồng hồ chung).
      const on = w.heroes.some((h) => Grid.tileOf(h.pos.x) === b.tx && Grid.tileOf(h.pos.y) === b.ty + 1 && h.state !== 'down');
      if (!on) {
        this.padSince.delete(b.id);
        continue;
      }
      const since = this.padSince.get(b.id) ?? w.time;
      this.padSince.set(b.id, since);
      if (w.time - since >= BRIDGE_MS) {
        this.fixed.add(b.id);
        w.grid.set(b.tx, b.ty, Tile.Floor);
        w.gridChanged();
        w.emit({ type: 'bossFx', fx: 'bridge_fix', x: p.x, y: p.y - TILE });
      }
    }
    if (this.fixed.size >= this.B(w).length) {
      this.bridgesDone = true;
      w.clearDangers(this);
      this.set('stuck', w.time, STUCK_BRIDGE_MS);
      w.emit({ type: 'bossStunned', x: this.pos.x, y: this.pos.y });
    }
  }

  override visionCap(): number | null {
    return this.fog ? FOG_TILES : null;
  }

  override lights(w: World) {
    return this.L(w)
      .filter((l) => this.lit.has(l.id))
      .map((l) => ({ pos: center(l), radius: LAMP_LIGHT }));
  }

  override heroSpeedMul(_w: World, p: Vec): number {
    return this.mud.some((m) => Math.hypot(p.x - m.x, p.y - m.y) <= m.r) ? MUD_MUL : 1;
  }

  override botHint(w: World, h: Hero = w.hero) {
    if (this.state.startsWith('telegraph')) return null;
    const nearest = (pts: Vec[]) => pts.reduce<Vec | null>((a, b) => (!a || Math.hypot(b.x - h.pos.x, b.y - h.pos.y) < Math.hypot(a.x - h.pos.x, a.y - h.pos.y) ? b : a), null);
    if (this.fog) {
      const goal = nearest(this.L(w).filter((l) => !this.lit.has(l.id)).map(center));
      if (goal) return { goal, hold: true };
    }
    if (this.onIslandGuard) {
      const goal = nearest(this.B(w).filter((b) => !this.fixed.has(b.id)).map((b) => this.pad(b)));
      if (goal) return { goal, hold: true };
    }
    return null;
  }

  override props(w: World): BossProp[] {
    const out: BossProp[] = [];
    // Nước quanh đảo + đoạn cầu sập.
    for (let ty = 0; ty < w.grid.h; ty++)
      for (let tx = 0; tx < w.grid.w; tx++) if (w.grid.get(tx, ty) === Tile.Pit) out.push({ kind: 'water', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    const bs = this.B(w);
    if (bs.length) {
      // Cầu tiếp theo (nối khi thanh tẩy, US-M4SWAMP-18): ô giữa 2 đoạn cầu đã thành sàn → vẽ ván cầu.
      const ty = bs[0]!.ty;
      for (let tx = Math.min(...bs.map((s) => s.tx)) + 1; tx < Math.max(...bs.map((s) => s.tx)); tx++)
        if (w.grid.get(tx, ty) === Tile.Floor) out.push({ kind: 'bridge', x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }
    for (const b of bs) {
      const c = center(b);
      if (w.grid.get(b.tx, b.ty) !== Tile.Pit) out.push({ kind: 'bridge', x: c.x, y: c.y });
      if (this.onIslandGuard && !this.fixed.has(b.id)) {
        const since = this.padSince.get(b.id);
        const p = this.pad(b);
        out.push({ kind: 'pad', x: p.x, y: p.y, p: since === undefined ? 0 : Math.min(1, (w.time - since) / BRIDGE_MS) });
      }
    }
    for (const l of this.L(w)) {
      const since = this.lampSince.get(l.id);
      out.push({ kind: 'lamp', x: center(l).x, y: center(l).y, on: this.lit.has(l.id), w: LAMP_LIGHT * TILE, p: since === undefined ? 0 : Math.min(1, (w.time - since) / LAMP_MS) });
    }
    for (const m of this.mud) out.push({ kind: 'zone', x: m.x, y: m.y, w: m.r });
    return out;
  }

  override tip(w: World): string | null {
    if (this.fog) return `Sương dày! Đứng cạnh đèn tín hiệu để thắp (${this.lit.size}/${this.L(w).length}).`;
    if (this.onIslandGuard) return `Cầu sập! Đứng trên ô xanh 2 giây để nối cầu (${this.fixed.size}/${this.B(w).length}).`;
    if (this.state === 'telegraph_wave') return 'Sóng Bùn — chạy vào khe trắng!';
    return null;
  }
}

function inRing(s: { from: Vec; inner: number; radius: number; gap: { dir: Vec; deg: number } }, p: Vec): boolean {
  const dx = p.x - s.from.x;
  const dy = p.y - s.from.y;
  const d = Math.hypot(dx, dy);
  if (d < s.inner || d > s.radius) return false;
  return (dx * s.gap.dir.x + dy * s.gap.dir.y) / (d || 1) < Math.cos((s.gap.deg / 2) * (Math.PI / 180));
}
