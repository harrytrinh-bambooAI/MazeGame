// Anh hùng trong mô phỏng: di chuyển, đánh thường (đệm phím + ngắm hỗ trợ), bị đánh, được giải cứu.
import type { CombatDef } from '@/content';
import type { Stats } from '@/domain/character/stats';
import type { Vec } from './grid';
import type { Facing4 } from './types';

export type HeroState = 'idle' | 'run' | 'attack' | 'hurt' | 'down';

export class Hero {
  pos: Vec;
  prev: Vec;
  facing: Vec = { x: 0, y: 1 };
  facing4: Facing4 = 'down';
  flipX = false;
  state: HeroState = 'idle';
  /** Thời điểm (ms) bắt đầu trạng thái hiện tại — renderer dùng để chọn khung hình. */
  stateSince = 0;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  atk: number;
  def: number;
  speed: number;
  readonly radius: number;
  keys = 0;
  /** Kiểu đánh cận chiến theo vũ khí đang cầm. */
  weapon: 'sword' | 'hammer' = 'sword';
  checkpoint: Vec;

  attackAt = -Infinity;
  attackHitDone = false;
  attackBufferedAt = -Infinity;
  iframesUntil = 0;
  knock = { vx: 0, vy: 0, until: 0 };
  downAt = 0;
  /** Quãng đường chạy tích lũy — phát âm bước chân. */
  stride = 0;

  constructor(
    start: Vec,
    stats: Stats,
    readonly cfg: CombatDef,
  ) {
    this.pos = { ...start };
    this.prev = { ...start };
    this.checkpoint = { ...start };
    this.maxHp = this.hp = stats.hp;
    this.maxMana = this.mana = stats.mana;
    this.atk = stats.atk;
    this.def = stats.def;
    this.speed = stats.speed;
    this.radius = cfg.hero.radius;
  }

  setState(s: HeroState, now: number) {
    if (this.state !== s) {
      this.state = s;
      this.stateSince = now;
    }
  }

  setFacing(dx: number, dy: number) {
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) return;
    this.facing = { x: dx / len, y: dy / len };
    // Đi chéo dùng hướng ngang (bảng Hoạt ảnh) trừ khi gần như dọc hẳn.
    if (Math.abs(this.facing.x) >= 0.38) {
      this.facing4 = 'side';
      this.flipX = this.facing.x < 0;
    } else this.facing4 = this.facing.y < 0 ? 'up' : 'down';
  }

  get attacking() {
    return this.state === 'attack';
  }

  invulnerable(now: number) {
    return now < this.iframesUntil || this.state === 'down';
  }
}
