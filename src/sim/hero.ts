// Anh hùng trong mô phỏng: di chuyển, đánh thường (đệm phím + ngắm hỗ trợ), bị đánh, được giải cứu.
import type { CombatDef, SkillDef } from '@/content';
import type { Stats } from '@/domain/character/stats';
import { NO_GEAR, type CombatGear } from '@/domain/items/equipment';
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
  /** Khiên Sao gói I: sau khi đỡ đòn, bắn trả với hệ số này (0 = không). */
  starCounterMul = 0;
  starCounterRange = 7;
  starCounterFx = 'arrow_pierce';
  /** Ấn gắn vào Khiên Sao truyền sang tia phản công. */
  starCounterStunMs = 0;
  starCounterHealPct = 0;
  blockUntil = 0;
  checkpoint: Vec;

  // --- Trang bị chiến đấu (chỉ số phụ + hiệu ứng 6 món bộ nghề), đặt qua applyGear — đã kẹp trần.
  /** Hệ số sát thương đạn (1 + rangedDamage). */
  rangedMul = 1;
  /** Hệ số mana kỹ năng (1 + skillCost, ≥ 1 − skillCostCap). */
  costMul = 1;
  /** Hệ số hồi chiêu kỹ năng (1 − cdr, cdr ≤ cdrCap). */
  cdMul = 1;
  /** Khiên định kỳ (bộ Vệ Binh): % máu tối đa, hồi chiêu; 0 = không có. */
  gearShieldPct = 0;
  gearShieldCdMs = 0;
  /** Lượng khiên còn lại + hạn; lần bật kế tiếp được phép từ thời điểm này. */
  gearShield = 0;
  gearShieldUntil = 0;
  gearShieldReadyAt = 0;
  /** Xuyên (bộ Lữ Khách Gió): đạn đánh thường xuyên thêm 1 quái, sát thương sau xuyên × hệ số này; 0 = không. */
  pierceMul = 0;
  /** Phép hỗ trợ (bộ Tinh Tú): dùng kỹ năng → sao rơi xuống quái gần nhất; hệ số value, hồi chiêu. */
  bonusSpellValue = 0;
  bonusSpellCdMs = 0;
  bonusSpellReadyAt = 0;

  attackAt = -Infinity;
  attackHitDone = false;
  attackBufferedAt = -Infinity;
  iframesUntil = 0;
  knock = { vx: 0, vy: 0, until: 0 };
  /** US-VIS-05 Đèn lồng: cộng thêm số ô tầm nhìn tới hạn `visionBonusUntil` (ms thời gian sim). Không dùng món → 0, sim không đổi. */
  visionBonus = 0;
  visionBonusUntil = 0;
  downAt = 0;
  /** Quãng đường chạy tích lũy — phát âm bước chân. */
  stride = 0;

  // --- Đội nhiều anh hùng (Docs/platform/MULTIPLAYER.md §A.5). Chơi một mình: các trường này không đổi.
  /** Chỗ trong đội (0..2); thứ tự chỗ = thứ tự áp input mỗi tick. */
  seat = 0;
  /** Hạn tự dậy (ms) khi đang ngã trong đội; tiến độ người cứu giữ nút (ms); chỗ người cứu hiện tại (−1 = không có). */
  downedUntil = 0;
  reviveMs = 0;
  reviveBy = -1;
  reviveSeenTick = -1;
  /** Chỗ bị gỡ (rớt mạng): đứng yên như bóng, quái bỏ qua. */
  removed = false;
  /** Hồi chiêu nút Giúp; lần Ấn Hồi / phản công Khiên Sao gần nhất (mỗi anh hùng một đồng hồ riêng). */
  helpCdUntil = 0;
  lastSkillHealAt = -1e9;
  lastCounterAt = -1e9;
  lastSafeId = '';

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

  /** Áp trang bị chiến đấu (gọi lại được khi đổi đồ; giữ khiên/hồi chiêu đang chạy). Kẹp trần theo combat.gear. */
  applyGear(g: CombatGear = NO_GEAR) {
    const caps = this.cfg.gear;
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : 0));
    this.rangedMul = 1 + clamp(g.rangedDamage, -0.5, caps.rangedDamageCap);
    this.costMul = 1 + clamp(g.skillCost, -caps.skillCostCap, 1);
    this.cdMul = 1 - clamp(g.cdr, 0, caps.cdrCap);
    this.manaRegen = this.cfg.manaRegenPerSec + clamp(g.manaRegen, 0, caps.manaRegenCap);
    const sp = (id: string) => g.specials.filter((s) => s.id === id).sort((a, b) => b.value - a.value)[0];
    const shield = sp('periodic_shield');
    this.gearShieldPct = shield ? clamp(shield.value, 0, 0.5) : 0;
    this.gearShieldCdMs = shield ? Math.max(1000, shield.cooldownMs) : 0;
    const pierce = sp('pierce');
    this.pierceMul = pierce ? clamp(pierce.value, caps.pierceMinMul, 1) : 0;
    const spell = sp('bonus_spell');
    this.bonusSpellValue = spell ? clamp(spell.value, 0, 1) : 0;
    this.bonusSpellCdMs = spell ? Math.max(1000, spell.cooldownMs) : 0;
  }

  /** Mana thực tế của kỹ năng (sau skillCost). */
  skillCost(skill: Pick<SkillDef, 'manaCost'>): number {
    return Math.max(0, Math.round(skill.manaCost * this.costMul));
  }

  /** Hồi chiêu thực tế của kỹ năng (sau cdr). */
  skillCooldown(skill: Pick<SkillDef, 'cooldownMs'>): number {
    return Math.round(skill.cooldownMs * this.cdMul);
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

  /** Ngã (chờ cứu / chờ hồi sinh). */
  get downed() {
    return this.state === 'down';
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
