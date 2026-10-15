// Anh hùng trong mô phỏng: di chuyển, đánh thường (đệm phím + ngắm hỗ trợ), bị đánh, được giải cứu.
import type { CombatDef, SkillDef } from '@/content';
import type { Stats } from '@/domain/character/stats';
import type { Vec } from './grid';
import type { Facing4 } from './types';

export type HeroState = 'idle' | 'run' | 'attack' | 'cast' | 'hurt' | 'block' | 'down';
export type HeroWeapon = 'sword' | 'hammer' | 'bow' | 'gun' | 'wand' | 'scepter';
export const RANGED_WEAPONS: readonly HeroWeapon[] = ['bow', 'gun', 'wand', 'scepter'];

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
  /** Hồi mana mỗi giây (nền + trang bị). */
  manaRegen: number;
  readonly radius: number;
  keys = 0;
  /** Kiểu đánh thường theo vũ khí đang cầm. */
  weapon: HeroWeapon = 'sword';
  /** Đang cầm khiên (tự đỡ đòn trực diện khi không đánh). */
  hasShield = false;
  /** Kỹ năng gắn phím (theo nghề + cấp). */
  skills: Partial<Record<SkillDef['key'], SkillDef>> = {};
  cooldownUntil: Partial<Record<SkillDef['key'], number>> = {};
  castSkill: SkillDef | null = null;
  castAt = 0;
  castDone = false;
  /** Khiên Sao đang bật tới thời điểm này. */
  starShieldUntil = 0;
  starShieldArcDeg = 170;
  blockUntil = 0;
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
    this.manaRegen = cfg.manaRegenPerSec;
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
    return this.state === 'attack' || this.state === 'cast';
  }

  get ranged() {
    return RANGED_WEAPONS.includes(this.weapon);
  }

  /** Đòn đến từ `from` có nằm trong cung phía trước (độ) không. */
  facesToward(from: Vec, arcDeg: number): boolean {
    const dx = from.x - this.pos.x;
    const dy = from.y - this.pos.y;
    const len = Math.hypot(dx, dy) || 1;
    return (dx * this.facing.x + dy * this.facing.y) / len >= Math.cos(((arcDeg / 2) * Math.PI) / 180);
  }

  invulnerable(now: number) {
    return now < this.iframesUntil || this.state === 'down';
  }
}
