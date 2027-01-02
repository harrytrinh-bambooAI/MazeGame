// Giáp Cỗ Máy (S97-19, US-097G-1/2, TECH-GIAP-T4-097 §4 GA2/GA13): trần sát thương cỗ máy lên tinh anh, phần dư thành thanh, thanh đầy thì vỡ giáp (choáng).
// Chỉ có khi `EnginesOptions.armor` có mặt (chỉ gắn lúc `talents.t4Live`); tắt = không có đối tượng này, không đổi một bit. Trạng thái nằm trong đối tượng (theo World), không có biến cấp module.
// Không rút `rng`, không gọi `damageHero`, vỡ giáp không gây sát thương và không kích móc `onHit`.
import type { CombatDef } from '@/content';
import type { BossBase } from '../boss/base';
import type { Enemy } from '../enemy';
import type { World } from '../world';
import { TICKS_PER_SECOND } from './types';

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

  /** `cap = max(1, floor(maxHp × pct × diff[mức]))` (PD-685); mức = mức boss đang chạy, không có boss thì `medium` (GA15). */
  private cap(w: World, e: Enemy): number {
    const d = w.boss?.difficulty ?? 'medium';
    return Math.max(1, Math.floor(e.maxHp * this.cfg.capPctElite * (this.cfg.diff[d] ?? this.cfg.diff.medium)));
  }

  /** Cửa sổ giây hiện tại của mục tiêu `uid` (đổi giây thì làm mới, không mang dư). */
  private window(w: World, uid: number) {
    const sec = Math.floor(w.tick / TICKS_PER_SECOND);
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
    } else if (w.blockHit(e, from)) return; // trần đầy: chặn như `hitEnemy` (khiên pha lê vẫn vỡ 1 lớp), không tích
    if (this.charge(w, e.uid, dmg - allowed, cap, this.cfg.breakCdMsElite)) w.stunEnemy(e, this.cfg.stunMs);
  }

  /** Một đòn cỗ máy `dmg` lên boss (GA3): số thật sau lộ lõi / thử thách (`engineDamage`, 0 nếu bất tử / khiên chặn), kẹp phần còn lại của trần `max(1, floor(maxHp × capPctBoss × diff[mức]))`, dư vào thanh. */
  hitBoss(w: World, b: BossBase, dmg: number, seat: number) {
    const real = b.engineDamage(w, dmg, seat);
    if (real <= 0) return;
    const u = this.window(w, b.uid);
    const cap = Math.max(1, Math.floor(b.maxHp * this.cfg.capPctBoss * (this.cfg.diff[b.difficulty] ?? this.cfg.diff.medium))); // sàn 1: trần 0 thì thanh nào cũng vỡ ngay
    const allowed = Math.min(real, Math.max(0, cap - u.n));
    if (allowed > 0) {
      const exposed = b.exposed;
      b.applyDamage(w, allowed, seat);
      u.n += allowed;
      w.emit({ type: 'bossHit', damage: allowed, x: b.pos.x, y: b.pos.y, exposed, killed: !b.alive, seat, eng: true });
      if (!b.alive) return;
    }
    this.charge(w, b.uid, real - allowed, cap, this.cfg.breakCdMsBoss); // boss vỡ giáp chỉ có hình + thanh về 0, không choáng (PD-675)
  }

  /** Cộng phần dư vào thanh (trừ lúc đang hồi vỡ giáp `cdMs`); chạm `breakMul × cap` thì vỡ: thanh về 0, sự kiện `armorBreak`, trả true. */
  private charge(w: World, uid: number, excess: number, cap: number, cdMs: number): boolean {
    if (excess <= 0) return false;
    const last = this.brokeAt.get(uid);
    if (last !== undefined && w.time < last + cdMs) return false;
    const bar = (this.bar.get(uid) ?? 0) + excess;
    if (bar < this.cfg.breakMul * cap) {
      this.bar.set(uid, bar);
      return false;
    }
    this.bar.set(uid, 0);
    this.brokeAt.set(uid, w.time);
    w.emit({ type: 'armorBreak', uid, tick: w.tick });
    return true;
  }

  /** Quái rời `World.enemies` mà không chết (G6, AC 2-8 "rời ván: xoá"): bỏ trạng thái. Boss (uid −1) giữ tới khi bị hạ. */
  prune(enemies: readonly Enemy[]) {
    if (!this.size()) return;
    const live = new Set(enemies.map((e) => e.uid)).add(-1);
    for (const m of [this.used, this.bar, this.brokeAt]) for (const uid of m.keys()) if (!live.has(uid)) m.delete(uid);
  }

  /** Mục tiêu chết: xoá mọi trạng thái (AC 2-8). */
  forget(uid: number) {
    this.used.delete(uid);
    this.bar.delete(uid);
    this.brokeAt.delete(uid);
  }

  /** Chuyển chủ phòng: thanh / trần / hồi là của World cũ → xoá, không vỡ dồn. */
  reset() {
    this.used.clear();
    this.bar.clear();
    this.brokeAt.clear();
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
