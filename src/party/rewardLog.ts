// TECH-103 K-260101-283: sự kiện mang thưởng chỉ gửi một lần trong ảnh, đứt đúng lúc đó là mất. Mọi máy giữ sổ; chủ phòng gửi bù khi bạn
// nối lại (và kèm tin `end`). Khoá theo vật trong ván (quái / rương / trùm / nhiệm vụ) nên mỗi thưởng tới màn chơi đúng một lần mỗi máy;
// ảnh ván không mang danh sách ghi công (`credit`) nên không suy ngược được như nhiệm vụ đội.
import { wireBytes } from '@/net/connection';
import type { SimEvent } from '@/sim/types';

/** `n` = số ghế lúc có thưởng: bé vào sau (ghế ≥ n) không nhận bù. */
export interface RewardEntry {
  n: number;
  e: Record<string, unknown>;
}

/** Trần số mục (quái đông nên tính riêng) và cỡ sổ gửi đi (chừa chỗ trong tin 16 KB của relay). */
const CAP = 32;
const CAP_ENEMY = 48;
const MAX_BYTES = 12_000;

function keyOf(e: SimEvent): string | null {
  // Quái kèm uid: số đợt hồi đếm lại sau khi đổi chủ phòng (chống nhận trùng thưởng vẫn do khoá của app).
  if (e.type === 'enemyDefeated') return `e:${e.spawnId}:${e.uid}`;
  if (e.type === 'questComplete') return e.storyId || e.stepOf ? null : `q:${e.questId}`;
  if (e.type === 'bossDefeated' || (e.type === 'chestOpened' && !e.treasure)) return `${e.type}:${e.spawnId}`;
  return null;
}

export class RewardLog {
  private log = new Map<string, RewardEntry>();
  private told = new Set<string>();
  private queue: SimEvent[] = [];

  /** Ghi sổ (chủ phòng lúc gửi, khách lúc nhận). */
  note(evs: readonly SimEvent[], n: number) {
    for (const e of evs) {
      const k = keyOf(e);
      if (!k || this.log.has(k)) continue;
      this.log.set(k, { n, e: e as unknown as Record<string, unknown> });
      const enemy = k.startsWith('e:');
      const same = [...this.log.keys()].filter((x) => x.startsWith('e:') === enemy);
      if (same.length > (enemy ? CAP_ENEMY : CAP)) this.log.delete(same[0]!);
    }
  }

  /** false = màn chơi máy này đã nhận thưởng đó rồi. Sự kiện không mang thưởng: luôn true. */
  first(e: SimEvent): boolean {
    const k = keyOf(e);
    if (!k) return true;
    if (this.told.has(k)) return false;
    this.told.add(k);
    return true;
  }

  /** Thưởng máy này đã được gửi nhưng chưa kịp tới giờ hiện khi dây nối đóng. */
  pending(evs: readonly SimEvent[]) {
    for (const e of evs) if (keyOf(e) && this.first(e)) this.queue.push(e);
  }

  /** Sổ gửi bù của chủ phòng, cho bé ngồi ghế `seat`. */
  later(list: readonly RewardEntry[], seat: number) {
    for (const { n, e } of list) {
      if (seat >= n) continue;
      const ev = e as unknown as SimEvent;
      this.note([ev], n);
      this.pending([{ ...(ev as object), replay: true } as unknown as SimEvent]);
    }
  }

  /** Bản gửi đi. Quá cỡ thì bỏ quái cũ nhất trước (nhẹ nhất), rồi mới tới mục khác. */
  dump(): RewardEntry[] {
    const out = [...this.log.values()];
    let size = wireBytes(JSON.stringify(out));
    while (size > MAX_BYTES) {
      const i = Math.max(0, out.findIndex((x) => x.e['type'] === 'enemyDefeated'));
      size -= wireBytes(JSON.stringify(out.splice(i, 1)[0])) + 1;
    }
    return out;
  }

  take(): SimEvent[] {
    return this.queue.splice(0);
  }
}
