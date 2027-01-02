// Anh hùng trong mô phỏng: di chuyển, đánh thường (đệm phím + ngắm hỗ trợ), bị đánh, được giải cứu.
import type { CombatDef, SkillDef } from '@/content';
import type { Stats } from '@/domain/character/stats';
import { NO_GEAR, type CombatGear } from '@/domain/items/equipment';
import type { KitCombat } from '@/domain/character/classKit';
import type { Vec } from './grid';
import type { Facing4 } from './types';
import { ALCH_BUFF_CAP, BUFFS, type AlchBuffKind, type AlchBuffSrc, type BuffId } from './buffs';

export type HeroState = 'idle' | 'run' | 'attack' | 'cast' | 'hurt' | 'block' | 'down';
export type HeroWeapon = 'sword' | 'hammer' | 'bow' | 'crossbow' | 'gun' | 'wand' | 'scepter' | 'beam_cannon' | 'dagger' | 'shuriken' | 'claw' | 'flask' | 'cauldron' | 'bubbler' | 'whistle' | 'beaststaff' | 'vinewhip';
export const RANGED_WEAPONS: readonly HeroWeapon[] = ['bow', 'crossbow', 'gun', 'wand', 'scepter', 'beam_cannon', 'shuriken', 'flask', 'bubbler', 'whistle', 'beaststaff'];
/** Vũ khí cận chiến: khuôn đòn ở `combat.<tên>`; còn lại ở `combat.ranged`. */
export const MELEE_WEAPONS = ['sword', 'hammer', 'dagger', 'claw', 'cauldron', 'vinewhip'] as const;
export const isMelee = (w: HeroWeapon): w is (typeof MELEE_WEAPONS)[number] => (MELEE_WEAPONS as readonly HeroWeapon[]).includes(w);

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
  /** Cờ castRefund: mana đã trừ + hồi chiêu cũ của lần tung đang chờ thả; bị ngắt trước khi thả thì trả lại. */
  castUndo: { key: SkillDef['key']; mana: number; cd: number } | null = null;
  /** Bóng Đánh Theo / Phân Thân Bóng (S96-10): các nhát bóng chờ tới giờ; rỗng với nghề cũ. Bóng không phải thực thể. */
  /** Song Đoản Đao: giờ các nhát còn lại của một lần đánh; Móng Vuốt: số đòn liên tiếp (xé vùng mỗi `rendEvery` đòn). Nghề cũ: rỗng / 0. */
  extraHits: number[] = [];
  clawStreak = 0;
  /** Còi Thú: số đòn thường đã trúng, đủ `beastEvery` thì gọi thú nhỏ rồi về 0; đổi vũ khí hoặc ngã cũng về 0. */
  whistleHits = 0;
  /** Roi Dây Leo · Roi Trói (vk3.f0, GT-7 gắn): ms cộng vào thời gian trói của đòn thường. */
  rootAdd = 0;
  /** Roi Dây Leo · Roi Hoa (vk3.f1): phần máu tối đa hồi khi roi trúng; giờ sim được nở lần kế. */
  bloomPct = 0;
  bloomReadyAt = 0;
  /** Bóng Đánh Theo: hạn của bóng (t0 + durationMs; 0 = không có). Chỉ snapshot `sdu` khi > time. */
  shadowUntil = 0;
  shadowJobs: { at: number; ox: number; oy: number; fromHero: boolean; rank: number; rangePx: number; radius: number; dmg: number; fx: string; element?: string }[] = [];
  /** Khiên Sao đang bật tới thời điểm này. */
  starShieldUntil = 0;
  starShieldArcDeg = 170;
  /** Id clip hình khiên đang bật (atlas fx_skills; rỗng = hình cũ). Chỉ lớp hình đọc, không ảnh hưởng mô phỏng. */
  starShieldFx = '';
  /** Khiên Sao gói I: sau khi đỡ đòn, bắn trả với hệ số này (0 = không). */
  starCounterMul = 0;
  starCounterRange = 7;
  starCounterFx = 'arrow_pierce';
  /** Ấn gắn vào Khiên Sao truyền sang tia phản công. */
  starCounterStunMs = 0;
  starCounterHealPct = 0;
  /** Hệ của chiêu khiên: đòn bắn trả mang theo (chỉ có tác dụng khi cờ `elements`). */
  starCounterElement: string | undefined;
  blockUntil = 0;
  checkpoint: Vec;

  // --- Trang bị chiến đấu (chỉ số phụ + hiệu ứng 6 món bộ nghề), đặt qua applyGear — đã kẹp trần.
  /** Hệ số sát thương đạn (1 + rangedDamage). */
  rangedMul = 1;
  /** Hệ số sát thương chiêu hệ Ám (1 + elementDamage, kẹp rangedDamageCap); PD-652. */
  elementMul = 1;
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
  /** K-753 Khiên bong bóng dùng chung `gearShield`; tới hạn này (còn khiên) thì khiên bộ đồ chưa bật đè lên. 0 = chưa dùng. */
  itemShieldUntil = 0;
  /** Xuyên (bộ Lữ Khách Gió): đạn đánh thường xuyên thêm 1 quái, sát thương sau xuyên × hệ số này; 0 = không. */
  pierceMul = 0;
  /** Phép hỗ trợ (bộ Tinh Tú): dùng kỹ năng → sao rơi xuống quái gần nhất; hệ số value, hồi chiêu. */
  bonusSpellValue = 0;
  bonusSpellCdMs = 0;
  bonusSpellReadyAt = 0;

  // --- Nghề mới (cờ classKit của World; mặc định 0 / false = sim cũ y hệt, không gọi RNG thêm). Đặt qua applyKit.
  /** Chí mạng: tỉ lệ (0 = không roll RNG) và hệ số sát thương. */
  critRate = 0;
  critMul = 1;
  /** 0.9.6 Sát Thủ: tàng hình tới world.time này (0 = không; nghề cũ luôn 0); đòn hiểm ×`backstabMul` (0 = không có); `veilUntil` > time = đang trong vùng Màn Đêm (ẩn riêng, không hết khi đánh/trúng; đòn hiểm chỉ từ sau lưng). */
  stealthUntil = 0;
  veilUntil = 0;
  backstabMul = 0;
  /** K-590 nút vũ khí Sát Thủ: tốc đạn đánh thường +`projSpeed`, nảy thêm `bounceAdd` (chỉ phi tiêu có nảy). Nghề cũ: 0. */
  projSpeed = 0;
  bounceAdd = 0;
  /** Dược Sĩ · Ống Dài: đòn thường thêm bong bóng / tầm × (1 + `shotRange`). Nghề khác: 0. */
  shotAdd = 0;
  shotRange = 0;
  /** Trượng Bạn Thú · Chỉ Rộng (vk2.2, GT-7 gắn): bán kính vùng nổ đòn thường cộng thêm (px). */
  shotRadius = 0;
  /** Hồi máu: tỉ lệ HP tối đa mỗi giây; phần lẻ cộng dồn tới khi đủ 1 máu. */
  hpRegenPct = 0;
  hpRegenAcc = 0;
  /** Đạn (đòn thường + chiêu bắn) xuyên hết quái. */
  kitPierce = false;
  /** Hệ số sát thương đòn thường cận chiến (nội tại Hộ vệ). */
  basicMul = 1;
  /** K-251231-587: bản sắc nghề (tốc đánh, tốc đạn, nhân sát thương); 1 = không đổi. */
  kitAtkSpeed = 1;
  kitProjSpeed = 1;
  kitDmgMul = 1;
  /** K-251231-608: nhân sát thương nhận vào (bản sắc Hộ vệ). */
  kitDmgTaken = 1;
  /** Giảm hồi chiêu của nghề (cộng với đồ, tổng kẹp ở combat.gear.cdrCap) và phần từ đồ gần nhất. */
  kitCdr = 0;
  gearCdr = 0;
  private gearCur: CombatGear = NO_GEAR;
  /** Hồi mana nền (mặc định combat.manaRegenPerSec; nghề mới ghi đè). */
  manaRegenBase: number;

  attackAt = -Infinity;
  attackHitDone = false;
  attackBufferedAt = -Infinity;
  iframesUntil = 0;
  knock = { vx: 0, vy: 0, until: 0 };
  /** US-VIS-05 Đèn lồng: cộng thêm số ô tầm nhìn tới hạn `visionBonusUntil` (ms thời gian sim). Không dùng món → 0, sim không đổi. */
  visionBonus = 0;
  visionBonusUntil = 0;
  /** K-393 vật bổ trợ (cờ `buffDrops`): hạn (ms sim) từng loại đang chạy; `buffLive` = cờ bật (ảnh mạng gửi `bf`). Cờ tắt → rỗng, sim không đổi. */
  buffUntil: Partial<Record<BuffId, number>> = {};
  buffLive = false;
  /** K-746 Giày Gió: mức tăng, hạn (ms sim), trần tốc của nghề. null = chưa dùng (máy khách: chủ phòng chưa gửi `wb` → không hiểu món này). */
  boots: { amt: number; until: number; cap: number } | null = null;
  /** S97-13 buff Dược Sĩ (PD-666): danh sách nguồn {ghế × chiêu, loại, mức, hạn}; đọc tại chỗ dùng, KHÔNG sửa chỉ số gốc (applyGear / applyKit gọi lại không cộng đôi). Nghề cũ: rỗng. */
  alchBuff: AlchBuffSrc[] = [];
  buffRegenAcc = 0;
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
  /** Bước mà người đỡ chỉ đang giữ chỗ (gói phím trễ): tiến độ đứng yên. */
  reviveWaitTick = -1;
  /** Chỗ bị gỡ (rớt mạng): đứng yên như bóng, quái bỏ qua. */
  removed = false;
  /** Hồi chiêu nút Giúp; lần Ấn Hồi / phản công Khiên Sao gần nhất (mỗi anh hùng một đồng hồ riêng). */
  helpCdUntil = 0;
  lastSkillHealAt = -1e9;
  /** Lần cuối trúng đòn / đánh trúng (luật hồi máu ngoài trận khi creepLive). */
  lastCombatAt = -1e9;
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
    this.manaRegenBase = cfg.manaRegenPerSec;
  }

  /** Áp trang bị chiến đấu (gọi lại được khi đổi đồ; giữ khiên/hồi chiêu đang chạy). Kẹp trần theo combat.gear. */
  applyGear(g: CombatGear = NO_GEAR) {
    this.gearCur = g;
    const caps = this.cfg.gear;
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : 0));
    this.rangedMul = 1 + clamp(g.rangedDamage, -0.5, caps.rangedDamageCap);
    this.elementMul = 1 + clamp(g.elementDamage ?? 0, 0, caps.rangedDamageCap);
    this.costMul = 1 + clamp(g.skillCost, -caps.skillCostCap, 1);
    this.gearCdr = clamp(g.cdr, 0, caps.cdrCap);
    // kitCdr = 0 (cờ tắt): 1 − min(cap, 0 + đồ) = 1 − đồ, giống hệt cũ.
    this.cdMul = 1 - Math.min(caps.cdrCap, this.kitCdr + this.gearCdr);
    this.manaRegen = this.manaRegenBase + clamp(g.manaRegen, 0, caps.manaRegenCap);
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

  /** Áp phần chiến đấu của nghề mới (cờ classKit): chí mạng, hồi máu %/s, giảm hồi chiêu nghề, hồi mana, xuyên, đòn thường. Giữ nguyên đồ đang mặc. */
  applyKit(k: KitCombat) {
    this.critRate = k.critRate;
    this.critMul = k.critMul;
    this.hpRegenPct = k.hpRegenPct;
    this.kitPierce = k.pierce;
    this.basicMul = k.basicMul;
    this.backstabMul = k.backstabMul ?? 0;
    this.projSpeed = k.projSpeed ?? 0;
    this.bounceAdd = k.bounceAdd ?? 0;
    this.shotAdd = k.shotAdd ?? 0;
    this.shotRange = k.shotRange ?? 0;
    this.shotRadius = k.shotRadius ?? 0;
    this.rootAdd = k.rootAdd ?? 0;
    this.bloomPct = k.bloomPct ?? 0;
    this.kitAtkSpeed = k.atkSpeed ?? 1;
    this.kitProjSpeed = k.projSpeedMul ?? 1;
    this.kitDmgMul = k.dmgMul ?? 1;
    this.kitDmgTaken = k.dmgTakenMul ?? 1;
    this.kitCdr = k.cdr;
    this.manaRegenBase = k.manaRegen;
    this.applyGear(this.gearCur);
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

  /** Vật bổ trợ `id` còn hiệu lực lúc `now`. */
  buffOn(id: BuffId, now: number): boolean {
    return now < (this.buffUntil[id] ?? 0);
  }

  /** Ghi buff Dược Sĩ: cùng nguồn + cùng loại thì GHI ĐÈ (làm mới, không chồng); nguồn hết hạn được dọn. */
  addAlchBuff(src: string, kind: AlchBuffKind, amt: number, until: number, now: number, max?: number) {
    this.alchBuff = this.alchBuff.filter((b) => b.until > now && !(b.src === src && b.kind === kind));
    this.alchBuff.push({ src, kind, amt, until, ...(max ? { max } : {}) });
  }

  /** Tổng buff Dược Sĩ loại `kind` còn hạn lúc `now`, kẹp trần (PD-666: cộng dồn mọi nguồn, không nhân). */
  alchAmt(kind: AlchBuffKind, now: number): number {
    if (!this.alchBuff.length) return 0;
    let sum = 0;
    for (const b of this.alchBuff) if (b.kind === kind && b.until > now) sum += b.amt;
    return Math.min(ALCH_BUFF_CAP, sum);
  }

  /** Mức tăng (0 = không) của buff `damage` / `speed` lúc `now`: LẤY LỚN NHẤT giữa vật bổ trợ K-393 và tổng Dược Sĩ (AC-097-3-13, không nhân, không cộng). */
  buffAmt(id: 'damage' | 'speed', now: number): number {
    const k = this.buffOn(id, now) ? BUFFS[id].amount : 0;
    return this.alchBuff.length ? Math.max(k, this.alchAmt(id, now)) : k;
  }

  /** Tốc độ chạy (px/s) lúc `now` với hệ số `factor` (ô, boss, vùng chậm, đánh/niệm/đỡ): host (`updateHero`) và máy khách tự đoán dùng chung. */
  runSpeed(factor: number, now: number): number {
    const v = this.speed * factor * (1 + this.buffAmt('speed', now)); // K-393 + buff Dược Sĩ: lấy lớn nhất
    const b = this.boots;
    return b && now < b.until ? Math.max(v, this.bootsSpeed(b.amt, b.cap) * factor) : v;
  }

  /** K-746: tốc (chưa nhân hệ số ô) khi đi Giày Gió; chịu trần tốc nhưng không bao giờ làm chậm đi. */
  bootsSpeed(amt: number, cap: number): number {
    return Math.min(this.speed * (1 + amt), Math.max(this.speed, cap));
  }

  invulnerable(now: number) {
    return now < this.iframesUntil || this.state === 'down';
  }
}
