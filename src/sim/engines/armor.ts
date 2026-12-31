// Giáp Cỗ Máy (S97-19, US-097G-1/2, TECH-GIAP-T4-097 §4 GA2/GA13): trần sát thương cỗ máy lên tinh anh, phần dư thành thanh, thanh đầy thì vỡ giáp (choáng).
// Chỉ có khi `EnginesOptions.armor` có mặt (chỉ gắn lúc `talents.t4Live`); tắt = không có đối tượng này, không đổi một bit. Trạng thái nằm trong đối tượng (theo World), không có biến cấp module.
// Không rút `rng`, không gọi `damageHero`, vỡ giáp không gây sát thương và không kích móc `onHit`.
import type { CombatDef } from '@/content';
import type { BossBase } from '../boss/base';
import type { Enemy } from '../enemy';
import type { World } from '../world';

export type ArmorCfg = CombatDef['engineArmor'];

export class Armor {
  /** Số máu thực đã trừ trong cửa sổ giây cố định `floor(tick/60)` (tick toàn cục, cùng gốc `ENGINE_CAP.perSecond`, PD-676). */
  private readonly used = new Map<number, { sec: number; n: number }>();
  /** Thanh dư theo mục tiêu (không tự giảm; về 0 sau vỡ). */
  private readonly bar = new Map<number, number>();
  /** Lúc vỡ giáp gần nhất (ms sim), để tính hồi. */
  private readonly brokeAt = new Map<number, number>();

  constructor(readonly cfg: ArmorCfg) {}

  /** Tinh anh = cờ spawn `elite` hoặc Golem `role: elite` (PD-675). */
  isElite(e: Enemy): boolean {
    return e.elite || e.def.role === 'elite';
  }

  /** `cap = floor(maxHp × pct × diff[mức])`; mức = mức boss đang chạy, không có boss thì `medium` (GA15). */
  private cap(w: World, e: Enemy): number {
    const d = w.boss?.difficulty ?? 'medium';
    return Math.floor(e.maxHp * this.cfg.capPctElite * (this.cfg.diff[d] ?? this.cfg.diff.medium));
  }

  /** Cửa sổ giây hiện tại của mục tiêu `uid` (đổi giây thì làm mới, không mang dư). */
  private window(w: World, uid: number) {
    const sec = Math.floor(w.tick / 60);
    let u = this.used.get(uid);
    if (!u || u.sec !== sec) this.used.set(uid, (u = { sec, n: 0 }));
    return u;
  }

  /** Một đòn cỗ máy `dmg` lên tinh anh: trừ tối đa phần còn lại của trần, dư vào thanh. Hết trần thì không gọi `hitEnemy`. */
  hitElite(w: World, e: Enemy, dmg: number, seat: number, from: { x: number; y: number }) {
    const u = this.window(w, e.uid);
    const cap = this.cap(w, e);
    const room = Math.max(0, cap - u.n);
    const allowed = Math.min(dmg, room);
    if (allowed > 0) {
      const before = e.hp;
      w.hitEnemy(e, allowed, from, 0, 0, { seat, engine: true });
      const dealt = before - e.hp;
      if (dealt <= 0) return; // bất tử / khiên chặn / chui đất: trả 0, không trần, không tích (AC 1-11, 2-11)
      u.n += dealt;
      if (!e.alive) return;
    } else if (!e.targetable || e.state === 'transform' || w.time < e.invulUntil || e.shieldBlocks(from, w.time) || e.ward > 0) return; // như `hitEnemy` chặn đòn
    this.charge(w, e, dmg - allowed, cap);
  }

  /** Một đòn cỗ máy `dmg` lên boss (GA3): số thật sau lộ lõi / thử thách (`engineDamage`, 0 nếu bất tử / khiên chặn), kẹp phần còn lại của trần `floor(maxHp × capPctBoss × diff[mức])`, dư vào thanh. */
  hitBoss(w: World, b: BossBase, dmg: number, seat: number) {
    const real = b.engineDamage(w, dmg, seat);
    if (real <= 0) return;
    const u = this.window(w, b.uid);
    const cap = Math.floor(b.maxHp * this.cfg.capPctBoss * (this.cfg.diff[b.difficulty] ?? this.cfg.diff.medium));
    const allowed = Math.min(real, Math.max(0, cap - u.n));
    if (allowed > 0) {
      const exposed = b.exposed;
      b.applyDamage(w, allowed, seat);
      u.n += allowed;
      w.emit({ type: 'bossHit', damage: allowed, x: b.pos.x, y: b.pos.y, exposed, killed: !b.alive, seat });
      if (!b.alive) return;
    }
    if (real > allowed) this.bar.set(b.uid, (this.bar.get(b.uid) ?? 0) + real - allowed); // thanh dư của boss (vỡ giáp boss: bước C5)
  }

  /** Cộng phần dư vào thanh (trừ lúc đang hồi vỡ giáp); chạm `breakMul × cap` thì vỡ: thanh về 0, choáng `stunMs`, sự kiện `armorBreak`. */
  private charge(w: World, e: Enemy, excess: number, cap: number) {
    if (excess <= 0) return;
    const last = this.brokeAt.get(e.uid);
    if (last !== undefined && w.time < last + this.cfg.breakCdMsElite) return;
    const bar = (this.bar.get(e.uid) ?? 0) + excess;
    if (bar < this.cfg.breakMul * cap) {
      this.bar.set(e.uid, bar);
      return;
    }
    this.bar.set(e.uid, 0);
    this.brokeAt.set(e.uid, w.time);
    w.stunEnemy(e, this.cfg.stunMs);
    w.emit({ type: 'armorBreak', uid: e.uid, tick: w.tick });
  }

  /** Mục tiêu chết: xoá mọi trạng thái (AC 2-8). */
  forget(uid: number) {
    this.used.delete(uid);
    this.bar.delete(uid);
    this.brokeAt.delete(uid);
  }

  /** Thanh dư hiện tại (cho test). */
  barOf(uid: number): number {
    return this.bar.get(uid) ?? 0;
  }

  /** Số mục tiêu còn giữ trạng thái (cho test rò bộ nhớ). */
  size(): number {
    return new Set([...this.used.keys(), ...this.bar.keys(), ...this.brokeAt.keys()]).size;
  }
}
