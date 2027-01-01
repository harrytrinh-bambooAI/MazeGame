// Boss 5 · Rồng Nhật Thực — A · Rồng Vành Nhật Thực (Docs/product/M4-REGIONS.md mục 5.2). Ngưỡng pha 70% / 35% (DEC).
// GĐ1 Mặt Đất: Hơi Thở Nhật Quang (nón trước mặt, cột chặn; sau đó cúi đầu xả nhiệt 2 s) + Quật Đuôi (vòng cung sau lưng khi người chơi đứng sau).
// GĐ2 Bay Ngày–Đêm: đổi mỗi 20 s (DEC), báo trước 3 s. Ngày · Bổ Nhào 3 điểm (sau lần thứ 3 vuốt cắm sàn 3 s).
//   Đêm · Cầu Trăng 2 quả; phòng tối (tầm nhìn 5 ô), 4 đèn góc tạo vùng sáng.
// GĐ3 Nhật Thực Toàn Phần: Tia Nhật Thực quay quanh rồng (10 bước/vòng). Gương Hội Tụ sáng = gương tia sắp quét;
//   đánh gương 1 lần (đánh thường, DEC) để xoay về phía rồng → tia phản ngược trúng lõi → rồng rơi xuống sàn 4 s.
//   Đứng sau gương = gương chặn tia. Gương không vỡ; 2 vòng chưa xoay gương → gương gần nhất nhấp nháy mạnh (gợi ý).
import { Grid, TILE, type Vec } from '../grid';
import type { Spawn } from '../level';
import type { Hero } from '../hero';
import { center, type World } from '../world';
import type { BossClip, BossProp } from './base';
import { PatternBoss, type Move, type PatternBossDef } from './pattern';

const BREATH_RADIUS = 5 * TILE;
const BREATH_ARC = 50;
const TAIL_RADIUS = 2.2 * TILE;
const TAIL_ARC = 140;
const VENT_MS = 2000;
/** AC-M4CASTLE-16-1 (BUG-L7-01): nón hơi thở GIỮ 0,8 s sau lúc phun — bước vào nón lúc này vẫn trúng (sát thương theo thời gian, khoá bằng iframes). */
const BREATH_HOLD_MS = 800;
const DAYNIGHT_MS = 20_000;
const DAYNIGHT_WARN_MS = 3000;
const DIVE_RADIUS = 1.4 * TILE;
const CLAW_MS = 3000;
const ORB_RADIUS = 0.9 * TILE;
const NIGHT_TILES = 5;
const LAMP_LIGHT = 3;
const BEAM_STEPS = 10;
const BEAM_STEP_MS = 1000;
const BEAM_WIDTH = 0.9 * TILE;
const MIRROR_REACH = 1.6 * TILE;
const FALL_MS = 4000;
const PILLAR_LIGHT = 4;

export class DragonBoss extends PatternBoss {
  private mirrors: Spawn[] | null = null;
  private lamps: Spawn[] | null = null;
  private turned = new Set<string>();
  private dayNightStart = 0;
  private diveLeft = 0;
  private diveAt: Vec = { x: 0, y: 0 };
  private orbs: Vec[] = [];
  private beamAngle = 0;
  private beamSteps = 0;
  private breathDir: Vec = { x: 0, y: 1 };
  /** Nón hơi thở còn cháy tới lúc này (GĐ1, trong lúc rồng cúi đầu xả nhiệt). */
  private breathUntil = 0;
  /** US-M4CASTLE-19: Đèn Trụ cuối (ngai) đã thắp lại sau thanh tẩy. */
  private pillarLit = false;
  private tailDir: Vec = { x: 0, y: -1 };
  /** Lần vung đòn gần nhất đã tính, theo từng chỗ (đánh gương: bé nào đánh cạnh gương sáng cũng xoay được). */
  private lastAttackSeen: number[] = [];
  /** Độ khó cao (M4 5.2): +1 lần bổ nhào; rất khó đổi ngày–đêm nhanh hơn (báo trước vẫn 3 s) + 3 cầu trăng. */
  private dives = 3;
  private dayNightMs = DAYNIGHT_MS;
  private orbCount = 2;

  constructor(P: PatternBossDef, level: number, pos: Vec, spawnId: string) {
    super(P, level, pos, spawnId);
  }

  private M(w: World) {
    return (this.mirrors ??= w.level.spawns.filter((s) => s.kind === 'bprop' && s.data?.tag === 'm'));
  }

  private N(w: World) {
    return (this.lamps ??= w.level.spawns.filter((s) => s.kind === 'bprop' && s.data?.tag === 'n'));
  }

  /** GĐ2: ngày hay đêm (chu kỳ riêng của trận, không đổi đồng hồ thế giới). */
  private night(w: World): boolean {
    return this.phase === 2 && Math.floor((w.time - this.dayNightStart) / this.dayNightMs) % 2 === 1;
  }

  private untilSwitch(w: World): number {
    return this.dayNightMs - ((w.time - this.dayNightStart) % this.dayNightMs);
  }

  override get exposed() {
    return super.exposed || this.state === 'fallen';
  }

  override clip(): BossClip {
    if (this.state === 'fallen') return { name: 'stunned', facing: 'down' };
    return super.clip();
  }

  protected override onPhase(w: World, phase: number) {
    this.breathUntil = 0;
    if (phase === 2) this.dayNightStart = w.time;
    if (phase === 3) {
      // Về giữa ngai, đứng yên quay tia.
      this.pos = { ...this.home };
      this.prev = { ...this.home };
      this.beamSteps = 0;
      this.beamAngle = w.rng.next() * Math.PI * 2;
    }
  }

  protected override onDifficulty(w: World, d: 'medium' | 'hard' | 'very_hard') {
    super.onDifficulty(w, d);
    this.dives = 4;
    if (d === 'very_hard') {
      this.dayNightMs = 15_000;
      this.orbCount = 3;
    }
  }

  protected override onReset() {
    super.onReset();
    this.diveLeft = 0;
    this.beamSteps = 0;
    this.breathUntil = 0;
  }

  /** Đèn Trụ cuối ở ngai (ô lối thoát `X` của phòng). */
  private pillar(w: World): Spawn | undefined {
    return w.level.spawns.find((s) => s.kind === 'exit');
  }

  /** US-M4CASTLE-19 · thanh tẩy: rồng phục xuống cúi chào (clip defeat), mặt trời bừng (purifyTint), thắp lại Đèn Trụ cuối. */
  protected override onDefeated(w: World) {
    this.breathUntil = 0;
    this.pillarLit = true;
    const p = this.pillar(w);
    const c = p ? center(p) : this.pos;
    w.emit({ type: 'bossFx', fx: 'pillar_lit', x: c.x, y: c.y });
  }

  /** Nón hơi thở trúng ai đang đứng trong nón (cột đá chặn). */
  private breathHit(w: World) {
    for (const x of w.heroes) {
      if (x.state === 'down') continue;
      const dx = x.pos.x - this.pos.x;
      const dy = x.pos.y - this.pos.y;
      const d = Math.hypot(dx, dy) || 1;
      const inCone = (dx * this.breathDir.x + dy * this.breathDir.y) / d >= Math.cos(((BREATH_ARC / 2) * Math.PI) / 180);
      // Cột đá chặn hơi thở: không nhìn thẳng thấy người chơi thì không trúng.
      if (inCone && d <= BREATH_RADIUS + x.radius * 0.5 && w.grid.lineOfSight(this.pos.x, this.pos.y, x.pos.x, x.pos.y)) w.damageHero(this.atk, this.pos, 360, x);
    }
  }

  private eBeamDir: Vec = { x: 1, y: 0 };

  /** Hướng tia của bước này: tia quay quét qua góc của một gương (trong nửa bước) → ngắm thẳng gương đó. */
  private stepDir(w: World): Vec {
    const half = Math.PI / BEAM_STEPS;
    let a = this.beamAngle;
    for (const m of this.M(w)) {
      const c = center(m);
      const am = this.angleTo(c);
      const diff = Math.abs(((am - this.beamAngle + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
      if (diff <= half && w.grid.lineOfSight(this.pos.x, this.pos.y, c.x, c.y)) a = am;
    }
    this.eBeamDir = { x: Math.cos(a), y: Math.sin(a) };
    return this.eBeamDir;
  }

  /** Góc từ rồng tới gương. */
  private angleTo(p: Vec) {
    return Math.atan2(p.y - this.pos.y, p.x - this.pos.x);
  }

  /** Gương tia sắp quét tới (gương "sáng"). */
  private nextMirror(w: World): Spawn | null {
    let best: Spawn | null = null;
    let bestSteps = Infinity;
    for (const m of this.M(w)) {
      const da = (((this.angleTo(center(m)) - this.beamAngle) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const steps = Math.round(da / ((2 * Math.PI) / BEAM_STEPS));
      if (steps < bestSteps) {
        bestSteps = steps;
        best = m;
      }
    }
    return best;
  }

  /** Độ dài tia theo hướng d: tới ô chắn hoặc gương nằm trên đường tia. */
  private beamLen(w: World, d: Vec): { len: number; mirror: Spawn | null } {
    let len = this.beamReach(w, d).length;
    let mirror: Spawn | null = null;
    for (const m of this.M(w)) {
      const c = center(m);
      const rx = c.x - this.pos.x;
      const ry = c.y - this.pos.y;
      const along = rx * d.x + ry * d.y;
      const across = Math.abs(rx * -d.y + ry * d.x);
      if (along > 0 && along < len && across <= BEAM_WIDTH / 2 + 20) {
        len = along;
        mirror = m;
      }
    }
    return { len, mirror };
  }

  protected override beginCustom(w: World, mv: Move, ux: number, uy: number): boolean {
    const now = w.time;
    const T = this.P.telegraphMs;
    const h = this.target(w).pos;
    if (mv === 'breath' || mv === 'tail') {
      // BUG-L7-02: begin() đã quay về phía bé → xét "sau lưng" theo hướng TRƯỚC khi quay.
      const f = this.facingBefore;
      const behind = (h.x - this.pos.x) * f.x + (h.y - this.pos.y) * f.y < 0;
      if (mv === 'tail' && behind) {
        this.face(f.x, f.y); // rồng giữ hướng cũ, quật đuôi ra sau lưng
        this.tailDir = { x: -f.x, y: -f.y };
        this.warn(w, { type: 'fan', from: { ...this.pos }, dir: { ...this.tailDir }, radius: TAIL_RADIUS, arcDeg: TAIL_ARC }, Math.max(800, T - 100));
        this.set('telegraph_tail', now, Math.max(800, T - 100));
        return true;
      }
      this.face(ux, uy);
      this.breathDir = { x: ux, y: uy };
      // Vùng cam còn lại thêm 0,8 s (nón giữ) để bot/bé thấy chỗ vẫn cháy.
      this.warn(w, { type: 'fan', from: { ...this.pos }, dir: { ...this.breathDir }, radius: BREATH_RADIUS, arcDeg: BREATH_ARC }, Math.max(T, 1000), BREATH_HOLD_MS);
      this.set('telegraph_breath', now, Math.max(T, 1000));
      return true;
    }
    if (mv === 'sky') {
      // GĐ2: ngày → bổ nhào 3 điểm; đêm → 2 cầu trăng.
      if (this.night(w)) {
        const a = w.rng.next() * Math.PI * 2;
        this.orbs = [{ ...h }];
        for (let i = 1; i < this.orbCount; i++) {
          const b = a + ((i - 1) * 2 * Math.PI) / Math.max(1, this.orbCount - 1);
          this.orbs.push({ x: h.x + Math.cos(b) * 2 * TILE, y: h.y + Math.sin(b) * 2 * TILE });
        }
        this.orbs = this.orbs.filter((p) => !w.grid.isSolid(Grid.tileOf(p.x), Grid.tileOf(p.y)));
        for (const o of this.orbs) this.warn(w, { type: 'circle', from: o, radius: ORB_RADIUS }, Math.max(800, T - 100));
        this.set('telegraph_orbs', now, Math.max(800, T - 100));
      } else {
        this.diveLeft = this.dives;
        this.startDive(w);
      }
      return true;
    }
    if (mv === 'ebeam') {
      const d = this.stepDir(w);
      this.warn(w, { type: 'lane', from: { ...this.pos }, dir: d, length: this.beamLen(w, d).len, width: BEAM_WIDTH }, BEAM_STEP_MS);
      this.set('telegraph_ebeam', now, BEAM_STEP_MS);
      return true;
    }
    return false;
  }

  private startDive(w: World) {
    this.diveAt = { ...this.target(w).pos };
    this.warn(w, { type: 'circle', from: { ...this.diveAt }, radius: DIVE_RADIUS }, 1000);
    this.set('telegraph_dive', w.time, 1000);
  }

  protected override actCustom(w: World, _dt: number): boolean {
    const now = w.time;
    this.updateMirrors(w);
    // Nón hơi thở còn giữ (0,8 s đầu lúc cúi đầu xả nhiệt): ai bước vào vẫn trúng.
    if (this.state === 'open' && now < this.breathUntil) this.breathHit(w);
    switch (this.state) {
      case 'telegraph_breath':
        if (now >= this.stateUntil) {
          this.breathHit(w);
          this.breathUntil = now + BREATH_HOLD_MS;
          w.emit({ type: 'bossFx', fx: 'breath', x: this.pos.x, y: this.pos.y, dir: { ...this.breathDir }, radius: BREATH_RADIUS });
          this.set('open', now, VENT_MS); // cúi đầu xả nhiệt
        }
        return true;
      case 'telegraph_tail':
        if (now >= this.stateUntil) {
          for (const x of w.heroes) {
            if (x.state === 'down') continue;
            const dx = x.pos.x - this.pos.x;
            const dy = x.pos.y - this.pos.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d <= TAIL_RADIUS + x.radius * 0.5 && (dx * this.tailDir.x + dy * this.tailDir.y) / d >= Math.cos(((TAIL_ARC / 2) * Math.PI) / 180)) w.damageHero(this.atk, this.pos, 380, x);
          }
          w.emit({ type: 'bossSlam', x: this.pos.x + this.tailDir.x * TILE, y: this.pos.y + this.tailDir.y * TILE });
          this.set('recover', now, this.P.restMs);
        }
        return true;
      case 'telegraph_dive':
        if (now >= this.stateUntil) {
          for (const x of w.heroes) if (x.state !== 'down' && Math.hypot(x.pos.x - this.diveAt.x, x.pos.y - this.diveAt.y) <= DIVE_RADIUS + x.radius * 0.5) w.damageHero(this.atk, this.diveAt, 380, x);
          // Rồng đáp xuống điểm bổ nhào (nếu đứng được).
          const p = { ...this.diveAt };
          w.grid.resolve(p, this.radius);
          this.pos = p;
          this.prev = { ...p };
          w.emit({ type: 'bossSlam', x: p.x, y: p.y });
          this.diveLeft--;
          if (this.diveLeft > 0) this.startDive(w);
          else this.set('open', now, CLAW_MS); // vuốt cắm sàn
        }
        return true;
      case 'telegraph_orbs':
        if (now >= this.stateUntil) {
          for (const o of this.orbs) {
            for (const x of w.heroes) if (x.state !== 'down' && Math.hypot(x.pos.x - o.x, x.pos.y - o.y) <= ORB_RADIUS + x.radius * 0.5) w.damageHero(this.atk, o, 300, x);
            w.emit({ type: 'bossSpore', x: o.x, y: o.y });
          }
          this.set('recover', now, this.P.restMs);
        }
        return true;
      case 'telegraph_ebeam':
        if (now >= this.stateUntil) {
          const d = this.eBeamDir;
          const { len, mirror } = this.beamLen(w, d);
          for (const x of w.heroes) {
            if (x.state === 'down') continue;
            const rx = x.pos.x - this.pos.x;
            const ry = x.pos.y - this.pos.y;
            const along = rx * d.x + ry * d.y;
            const across = Math.abs(rx * -d.y + ry * d.x);
            if (along > 0 && along < len + x.radius * 0.5 && across <= BEAM_WIDTH / 2 + x.radius * 0.5) w.damageHero(this.atk, this.pos, 340, x);
          }
          w.emit({ type: 'bossFx', fx: 'beam', x: this.pos.x, y: this.pos.y, dir: d, radius: len });
          this.beamAngle += (2 * Math.PI) / BEAM_STEPS;
          this.beamSteps++;
          if (mirror && this.turned.has(mirror.id)) {
            // Gương đã xoay về phía rồng → tia phản ngược trúng lõi.
            this.turned.delete(mirror.id);
            this.beamSteps = 0;
            w.emit({ type: 'bossFx', fx: 'mirror_reflect', x: center(mirror).x, y: center(mirror).y, dir: { x: -d.x, y: -d.y }, radius: len });
            w.emit({ type: 'bossStunned', x: this.pos.x, y: this.pos.y });
            this.set('fallen', now, FALL_MS);
          } else this.set('idle', now);
        }
        return true;
      case 'fallen':
        if (now >= this.stateUntil) this.set('idle', now);
        return true;
    }
    // GĐ3: đứng giữa ngai, quay tia liên tục.
    if (this.phase >= 3 && (this.state === 'walk' || this.state === 'idle' || this.state === 'recover' || this.state === 'open')) {
      if ((this.state === 'recover' || this.state === 'open') && now < this.stateUntil) return true;
      this.pos = { ...this.home };
      this.begin(w, 'ebeam', 1, 0);
      return true;
    }
    return false;
  }

  /** Đánh thường cạnh gương sáng (trong GĐ3) → xoay gương về phía rồng. */
  private updateMirrors(w: World) {
    if (this.phase < 3) return;
    for (const h of w.heroes) {
      if (h.state !== 'attack' || h.stateSince === (this.lastAttackSeen[h.seat] ?? -1)) continue;
      this.lastAttackSeen[h.seat] = h.stateSince;
      for (const m of this.M(w)) {
        const c = center(m);
        if (this.turned.has(m.id) || Math.hypot(h.pos.x - c.x, h.pos.y - c.y) > MIRROR_REACH) continue;
        this.turned.add(m.id);
        w.emit({ type: 'bossFx', fx: 'mirror_turn', x: c.x, y: c.y });
      }
    }
  }

  override forgetSeat(seat: number) {
    super.forgetSeat(seat);
    if (seat < this.lastAttackSeen.length) this.lastAttackSeen[seat] = -1;
  }

  override visionCap(w: World): number | null {
    return this.night(w) ? NIGHT_TILES : null;
  }

  override lights(w: World) {
    return this.night(w) ? this.N(w).map((n) => ({ pos: center(n), radius: LAMP_LIGHT })) : [];
  }

  override botHint(w: World, hero: Hero = w.hero) {
    if (this.phase < 3 || this.state === 'fallen') return null;
    // Gương đã xoay giữ nguyên tới khi tia quét qua → tới gương gần nhất chưa xoay và đánh nó.
    const h = hero.pos;
    const m = this.M(w)
      .filter((x) => !this.turned.has(x.id))
      .sort((a, b) => Math.hypot(center(a).x - h.x, center(a).y - h.y) - Math.hypot(center(b).x - h.x, center(b).y - h.y))[0];
    if (!m) return null;
    const c = center(m);
    const toward = { x: this.pos.x - c.x, y: this.pos.y - c.y };
    const d = Math.hypot(toward.x, toward.y) || 1;
    const goal = { x: c.x + (toward.x / d) * 0.7 * TILE, y: c.y + (toward.y / d) * 0.7 * TILE };
    return { goal, attack: c };
  }

  override props(w: World): BossProp[] {
    const out: BossProp[] = [];
    const next = this.phase >= 3 ? this.nextMirror(w) : null;
    const hintHard = this.beamSteps >= 2 * BEAM_STEPS;
    // AC-M4CASTLE-18-3 (BUG-L7-04): sau 2 vòng tia, gương GẦN BÉ NHẤT cũng sáng (gợi ý), không chỉ gương kế tiếp trong tia.
    const h = w.hero.pos;
    const dist = (m: { tx: number; ty: number }) => Math.hypot(center(m).x - h.x, center(m).y - h.y);
    const near = hintHard && this.phase >= 3 ? [...this.M(w)].sort((a, b) => dist(a) - dist(b))[0] ?? null : null;
    for (const m of this.M(w)) {
      const c = center(m);
      const turned = this.turned.has(m.id);
      // Gương xoay về rồng: mặt gương vuông góc hướng tới rồng.
      const a = turned ? this.angleTo(c) + Math.PI : this.angleTo(c) + Math.PI / 2;
      out.push({ kind: 'mirror', x: c.x, y: c.y, on: m === next || m === near, dir: { x: Math.cos(a), y: Math.sin(a) }, p: turned ? 1 : 0 });
    }
    const night = this.night(w);
    for (const n of this.N(w)) out.push({ kind: 'lamp', x: center(n).x, y: center(n).y, on: night, w: LAMP_LIGHT * TILE });
    // Đèn Trụ cuối ở ngai: tắt suốt trận, thắp lại khi rồng được thanh tẩy.
    const p = this.pillar(w);
    if (p) out.push({ kind: 'lamp', x: center(p).x, y: center(p).y, on: this.pillarLit, w: PILLAR_LIGHT * TILE });
    return out;
  }

  override tip(w: World): string | null {
    if (this.phase === 2) {
      const left = this.untilSwitch(w);
      if (left <= DAYNIGHT_WARN_MS) return this.night(w) ? `Trời sắp sáng — Bổ Nhào sau ${Math.ceil(left / 1000)} giây!` : `Trời sắp tối — Cầu Trăng sau ${Math.ceil(left / 1000)} giây!`;
      return this.night(w) ? 'Đêm: đứng gần đèn góc để thấy đường.' : null;
    }
    if (this.phase >= 3 && this.state !== 'fallen') {
      const m = this.nextMirror(w);
      if (m && !this.turned.has(m.id)) return 'Gương đang sáng — đánh gương để xoay về phía rồng!';
    }
    if (this.state === 'fallen') return 'Rồng rơi xuống sàn — đánh lõi ngay!';
    return null;
  }
}
