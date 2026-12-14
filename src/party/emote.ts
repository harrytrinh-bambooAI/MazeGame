// Emote khi chơi chung (US-PARTY-19, FEATURES-VIRAL §3k): bộ 8 biểu tượng đóng (EMOTES ở net/protocol), không chữ, không nhập liệu.
// Ngoài sim (không ảnh hưởng World). Thuần dữ liệu: máy gửi bị giới hạn 1 emote / 2 s; máy nhận bỏ emote đến dồn từ cùng một bạn
// (< 1,5 s — dư cho trễ mạng) để một máy lạ/lỗi không spam được; mỗi emote hiện trên đầu bé gửi 2 s.
import { EMOTES } from '@/net/protocol';

export { EMOTES };
/** §3k: "emote cooldown 2 s". */
export const EMOTE_COOLDOWN_MS = 2000;
/** Máy nhận: khoảng tối thiểu giữa hai emote của cùng một bạn (nhỏ hơn hồi chiêu để không nuốt emote hợp lệ khi mạng dồn gói). */
export const EMOTE_RECV_MIN_MS = 1500;
/** §3k: hiện trên đầu hero 2 s. */
export const EMOTE_SHOW_MS = 2000;

export interface ShownEmote {
  /** Chỗ trong sim (0..n-1). */
  seat: number;
  /** Chỉ số trong EMOTES. */
  e: number;
  at: number;
}

export class EmoteBoard {
  private shown = new Map<number, ShownEmote>();
  private sentAt = -Infinity;
  /** Số emote đã bỏ vì dồn (đo/test). */
  dropped = 0;

  constructor(
    /** Chỗ phòng chờ theo thứ tự chỗ trong sim (`PartyInfo.party`). */
    private readonly party: readonly number[],
    /** Chỗ trong sim của máy này. */
    private readonly mySeat: number,
  ) {}

  cooldownLeft(now: number): number {
    return Math.max(0, this.sentAt + EMOTE_COOLDOWN_MS - now);
  }
  canSend(now: number): boolean {
    return this.cooldownLeft(now) === 0;
  }

  /** Máy này gửi: false nếu còn hồi chiêu hoặc emote không hợp lệ. Hiện ngay trên đầu mình (relay không gửi lại cho người gửi). */
  send(e: number, now: number): boolean {
    if (!valid(e) || !this.canSend(now)) return false;
    this.sentAt = now;
    this.shown.set(this.mySeat, { seat: this.mySeat, e, at: now });
    return true;
  }

  /** Emote của một bạn đến (chỗ phòng chờ). false: không thuộc đội, không hợp lệ, hoặc dồn quá nhanh. */
  receive(lobbySeat: number, e: number, now: number): boolean {
    const seat = this.party.indexOf(lobbySeat);
    if (seat < 0 || seat === this.mySeat || !valid(e)) return false;
    const prev = this.shown.get(seat);
    if (prev && now - prev.at < EMOTE_RECV_MIN_MS) {
      this.dropped++;
      return false;
    }
    this.shown.set(seat, { seat, e, at: now });
    return true;
  }

  /** Emote đang hiện của một chỗ (null nếu hết 2 s). */
  at(seat: number, now: number): ShownEmote | null {
    const s = this.shown.get(seat);
    return s && now - s.at < EMOTE_SHOW_MS ? s : null;
  }

  active(now: number): ShownEmote[] {
    return [...this.shown.values()].filter((s) => now - s.at < EMOTE_SHOW_MS).sort((a, b) => a.seat - b.seat);
  }
}

const valid = (e: number) => Number.isInteger(e) && e >= 0 && e < EMOTES.length;
