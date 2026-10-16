// Khung boss chung: mỗi boss vùng là 1 module đăng ký (registerBoss) — lõi World không biết boss cụ thể.
// Phần chung: ngủ → thức khi thấy người chơi, nhận đòn, chuyển pha theo ngưỡng HP (bất tử lúc biến hình),
// người chơi bị hạ → boss về chỗ nhưng GIỮ mốc pha đã đạt (không bắt đánh lại từ đầu).
import { mitigate } from '@/domain/character/stats';
import { TILE, type Vec } from '../grid';
import type { Facing4, TelegraphShape } from '../types';
import type { World } from '../world';

export interface BossDef {
  id: string;
  name: string;
  atlas: string;
  /** Vùng của boss (khóa phòng boss / thưởng). */
  regionId: string;
  radius: number;
  hp: { base: number; perLevel: number };
  atk: { base: number; perLevel: number };
  def: { base: number; perLevel: number };
  /** Ngưỡng HP (tỉ lệ) chuyển pha, giảm dần. VD [0.5] = 2 pha; [0.65, 0.3] = 3 pha. */
  phases: readonly number[];
  phaseChangeMs: number;
  /** Lõi lộ → nhân sát thương nhận. */
  exposedDamageMul: number;
  aggroTiles: number;
  /** Tỉ lệ vẽ (khung 128 chung). */
  scale?: number;
}

/** Clip cho lớp hiển thị (sim chỉ nói "đang làm gì", Phaser tự tra khung). */
export interface BossClip {
  name: string;
  facing?: Facing4;
  /** Phát lại từ đầu khi vừa vào trạng thái này (đòn có báo trước). */
  restart?: boolean;
}

export abstract class BossBase {
  pos: Vec;
  prev: Vec;
  home: Vec;
  facing: Vec = { x: 0, y: 1 };
  facing4: Facing4 = 'down';
  flipX = false;
  state = 'dormant';
  stateSince = 0;
  stateUntil = 0;
  phase = 1;
  hp: number;
  readonly maxHp: number;
  readonly atk: number;
  readonly def: number;
  readonly radius: number;

  constructor(
    readonly spec: BossDef,
    readonly level: number,
    pos: Vec,
    readonly spawnId: string,
  ) {
    this.pos = { ...pos };
    this.prev = { ...pos };
    this.home = { ...pos };
    this.radius = spec.radius;
    const at = (s: { base: number; perLevel: number }) => Math.round(s.base + s.perLevel * (level - 1));
    this.hp = this.maxHp = at(spec.hp);
    this.atk = at(spec.atk);
    this.def = at(spec.def);
  }

  get id() {
    return this.spec.id;
  }

  get alive() {
    return this.state !== 'defeated';
  }

  /** Bất tử khi ngủ / biến hình / đã hạ, hoặc khi module báo đang có giáp. */
  get invulnerable() {
    return this.state === 'dormant' || this.state === 'phase_change' || this.state === 'defeated' || this.guarded();
  }

  /** Lõi lộ → nhận thêm sát thương (module quyết định). */
  get exposed() {
    return false;
  }

  /** Giáp tạm thời (VD cua cuộn mình) — đòn bị chặn. */
  protected guarded() {
    return false;
  }

  set(state: string, now: number, ms = 0) {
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

  faceHero(w: World) {
    this.face(w.hero.pos.x - this.pos.x, w.hero.pos.y - this.pos.y);
  }

  distToHero(w: World) {
    return Math.hypot(w.hero.pos.x - this.pos.x, w.hero.pos.y - this.pos.y);
  }

  /** Mốc HP của pha hiện tại (để về chỗ không mất tiến độ). */
  phaseHp(phase = this.phase) {
    return phase <= 1 ? this.maxHp : Math.round(this.maxHp * this.spec.phases[phase - 2]!);
  }

  /** Nhận đòn; trả về sát thương thực (0 nếu bất tử). */
  takeHit(w: World, atk: number): number {
    if (this.invulnerable) return 0;
    const dmg = Math.round(mitigate(atk, this.def) * (this.exposed ? this.spec.exposedDamageMul : 1));
    this.hp = Math.max(0, this.hp - dmg);
    this.onHit(w);
    if (this.hp <= 0) {
      this.set('defeated', w.time);
      w.clearDangers(this);
      this.onDefeated(w);
      w.emit({ type: 'bossDefeated', bossId: this.spec.id, spawnId: this.spawnId, level: this.level, x: this.pos.x, y: this.pos.y });
    } else {
      const next = this.spec.phases[this.phase - 1];
      if (next !== undefined && this.hp <= this.maxHp * next) {
        this.phase++;
        w.clearDangers(this);
        this.set('phase_change', w.time, this.spec.phaseChangeMs);
        w.emit({ type: 'bossPhase', phase: this.phase });
      }
    }
    return dmg;
  }

  update(w: World, dt: number) {
    const now = w.time;
    switch (this.state) {
      case 'defeated':
        return;
      case 'dormant': {
        const h = w.hero;
        if (h.state !== 'down' && this.distToHero(w) < this.spec.aggroTiles * TILE && w.grid.lineOfSight(this.pos.x, this.pos.y, h.pos.x, h.pos.y)) {
          this.set('recover', now, 1200); // "thức dậy" — chưa đánh ngay
          this.onAwake(w);
          w.emit({ type: 'bossAwake', name: this.spec.name });
        }
        return;
      }
      case 'phase_change':
        if (now >= this.stateUntil) {
          this.onPhase(w, this.phase);
          this.set('recover', now, 900);
        }
        return;
    }
    if (w.hero.state === 'down') {
      if (this.state !== 'idle') this.set('idle', now);
      return;
    }
    this.act(w, dt);
  }

  /** Báo trước 1 vùng (cam) gắn với boss này — bot/AI né được; vùng tự hết sau durationMs + lingerMs. */
  warn(w: World, shape: TelegraphShape, durationMs: number, lingerMs = 0) {
    w.warn(shape, durationMs, lingerMs, this);
  }

  /** Người chơi được giải cứu: boss về chỗ, giữ mốc pha. */
  reset(now: number) {
    if (!this.alive) return;
    this.pos = { ...this.home };
    this.prev = { ...this.home };
    this.hp = this.phaseHp();
    this.set('dormant', now);
    this.onReset();
  }

  /** Khôi phục từ bản lưu giữa trận. */
  restorePhase(w: World, phase: number) {
    for (let p = 2; p <= phase; p++) this.onPhase(w, p);
    this.phase = phase;
    this.reset(w.time);
  }

  /** Gợi ý cho bot test: tới điểm nào / tương tác / đánh vật gì (boss có cơ chế phòng). */
  botHint?(w: World): { goal: Vec; interact?: boolean; attack?: Vec } | null;

  /** Hành vi theo trạng thái riêng (đã lọc ngủ/biến hình/hạ/người chơi bị hạ). */
  protected abstract act(w: World, dt: number): void;
  abstract clip(): BossClip;
  protected onAwake(_w: World) {}
  protected onHit(_w: World) {}
  protected onDefeated(_w: World) {}
  /** Vừa sang pha mới (sau biến hình) — đổi phòng, bật vùng chậm… */
  protected onPhase(_w: World, _phase: number) {}
  protected onReset() {}
}

type BossCtor = new (level: number, pos: Vec, spawnId: string) => BossBase;
const REGISTRY = new Map<string, { def: BossDef; ctor: BossCtor }>();

export function registerBoss(def: BossDef, ctor: BossCtor) {
  REGISTRY.set(def.id, { def, ctor });
}

export function createBoss(id: string, level: number, pos: Vec, spawnId: string): BossBase {
  const b = REGISTRY.get(id);
  if (!b) throw new Error(`Boss chưa đăng ký: ${id}`);
  return new b.ctor(level, pos, spawnId);
}

export function bossDef(id: string): BossDef | undefined {
  return REGISTRY.get(id)?.def;
}

export function registeredBosses(): BossDef[] {
  return [...REGISTRY.values()].map((b) => b.def);
}
