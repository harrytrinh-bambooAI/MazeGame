// Lượt chờ bình trong ván (liveRules.potionCdMs). Game dùng kiểu `split` (mỗi loại một lượt, H-78);
// `shared` (uống loại nào cả hai cùng chờ, luật cũ) giữ cho bộ đo cân bằng so sánh.
export type PotionCdKind = 'hp_potion' | 'mana_potion';
export type PotionCdMode = 'shared' | 'split';

/**
 * `now` = giờ thế giới (ms); `play` = giờ chơi thật đã trôi. Máy giật thì world.time chậm hơn, nên phần còn lại lấy mốc nhỏ hơn;
 * world.time về 0 ở mê cung mới thì `play` giữ đúng phần còn lại. Bộ đo chạy một đồng hồ thì bỏ `play`.
 */
export function potionCooldowns(ms: () => number, mode: PotionCdMode = 'split') {
  const ready = new Map<PotionCdKind, { now: number; play: number }>();
  const key = (kind: PotionCdKind): PotionCdKind => (mode === 'shared' ? 'hp_potion' : kind);
  return {
    start(kind: PotionCdKind, now: number, play = now) {
      ready.set(key(kind), { now: now + ms(), play: play + ms() });
    },
    /** Phần còn lại 0..1. */
    frac(kind: PotionCdKind, now: number, play = now): number {
      const r = ready.get(key(kind));
      return r ? Math.max(0, Math.min(1, Math.min(r.now - now, r.play - play) / Math.max(1, ms()))) : 0;
    },
    clear: () => ready.clear(),
  };
}
