// Mời vào tổ (US-SOC-3, K-251228-SOC-7): đội trưởng gửi `inv` riêng một bạn, bạn ✔/✖ bằng `invAns`; ✔ → host `addMember` (cơ chế K-222/223, không làm cơ chế thứ hai).
// Một lời mời mở mỗi bạn một lúc, 30 s tự đóng, không chữ tự do. Logic thuần (giờ + hẹn giờ tiêm vào) để test không cần trình duyệt.
import type { AppMsg } from '@/net/protocol';

export const INVITE_MS = 30_000;
export const MAX_TEAM = 3;
/** Vì sao một lời mời kết thúc không vào tổ. */
export type InviteEnd = 'declined' | 'expired' | 'lost';

type Net = { sendApp(d: AppMsg, to?: number | '*' | 'all'): boolean; onApp(fn: (from: number, d: AppMsg) => void): () => void };
type Timers = { now: () => number; set: (fn: () => void, ms: number) => unknown; clear: (h: unknown) => void };
const REAL: Timers = { now: () => Date.now(), set: (fn, ms) => setTimeout(fn, ms), clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>) };

/** Phía đội trưởng: các lời mời đang chờ + kết quả gần nhất của từng bạn. */
export class Inviter {
  private open = new Map<number, { endAt: number; h: unknown }>();
  private last = new Map<number, InviteEnd>();
  private subs = new Set<() => void>();
  private off: () => void;
  constructor(
    private net: Net,
    /** ✔ của bạn: host đưa bạn vào ván (false = không đủ điều kiện nữa). */
    private accept: (seat: number) => boolean,
    private onEnd: (seat: number, why: InviteEnd) => void = () => {},
    private t: Timers = REAL,
  ) {
    this.off = net.onApp((from, d) => {
      if (d.k !== 'invAns' || !this.open.has(from)) return; // chỉ nhận từ bạn đang được mời
      this.close(from);
      if (d.ok) {
        if (!this.accept(from)) this.end(from, 'lost');
      } else this.end(from, 'declined');
    });
  }
  /** Đang chờ bạn trả lời? */
  waiting(seat: number): boolean {
    return this.open.has(seat);
  }
  /** Các bạn đang được mời. */
  pending(): number[] {
    return [...this.open.keys()];
  }
  /** Giờ treo tường hết hạn (cho thanh 30 s). */
  endAt(seat: number): number | null {
    return this.open.get(seat)?.endAt ?? null;
  }
  /** Kết quả gần nhất (đến lần mời kế). */
  lastEnd(seat: number): InviteEnd | undefined {
    return this.last.get(seat);
  }
  /** Gửi lời mời; false nếu đã có lời mời mở cho bạn này (trùng thì bỏ) hoặc không gửi được. */
  invite(seat: number): boolean {
    if (this.open.has(seat) || !this.net.sendApp({ k: 'inv' }, seat)) return false;
    this.last.delete(seat);
    this.open.set(seat, { endAt: this.t.now() + INVITE_MS, h: this.t.set(() => (this.close(seat), this.end(seat, 'expired')), INVITE_MS) });
    this.emit();
    return true;
  }
  /** Bạn rớt mạng / rời phòng khi lời mời đang chờ → đóng, không `addSeat` dở dang (AC-SOC-3-7). */
  drop(seat: number): void {
    if (this.open.has(seat)) {
      this.close(seat);
      this.end(seat, 'lost');
    }
  }
  /** Chính đội trưởng rớt/đóng phiên: đóng hết. */
  dispose(): void {
    this.off();
    for (const s of [...this.open.keys()]) this.drop(s);
  }
  subscribe(fn: () => void): () => void {
    this.subs.add(fn);
    return () => void this.subs.delete(fn);
  }
  private close(seat: number) {
    const o = this.open.get(seat);
    if (o) this.t.clear(o.h);
    this.open.delete(seat);
  }
  private end(seat: number, why: InviteEnd) {
    this.last.set(seat, why);
    this.onEnd(seat, why);
    this.emit();
  }
  private emit() {
    for (const f of [...this.subs]) f();
  }
}

/** Phía bạn được mời: giữ một lời mời mở từ đội trưởng (trùng thì bỏ), tự đóng sau 30 s hoặc khi đội trưởng rời. */
export class InviteInbox {
  from: number | null = null;
  endAt = 0;
  private h: unknown = null;
  private subs = new Set<() => void>();
  private off: () => void;
  constructor(
    private net: Net,
    /** Chỗ đội trưởng hiện tại (chỉ nhận lời mời từ đó). */
    private host: () => number,
    private t: Timers = REAL,
  ) {
    this.off = net.onApp((from, d) => {
      if (d.k !== 'inv' || from !== this.host() || this.from !== null) return;
      this.from = from;
      this.endAt = this.t.now() + INVITE_MS;
      this.h = this.t.set(() => this.shut(), INVITE_MS);
      this.emit();
    });
  }
  /** ✔ (ok) / ✖ → trả lời đội trưởng rồi đóng. */
  answer(ok: boolean): void {
    if (this.from === null) return;
    this.net.sendApp({ k: 'invAns', ok }, this.from);
    this.shut();
  }
  /** Gọi khi phòng đổi: đội trưởng không còn là người mời → đóng khung. */
  sync(): void {
    if (this.from !== null && this.from !== this.host()) this.shut();
  }
  dispose(): void {
    this.off();
    this.shut();
  }
  subscribe(fn: () => void): () => void {
    this.subs.add(fn);
    return () => void this.subs.delete(fn);
  }
  private shut() {
    this.t.clear(this.h);
    this.from = null;
    this.emit();
  }
  private emit() {
    for (const f of [...this.subs]) f();
  }
}
