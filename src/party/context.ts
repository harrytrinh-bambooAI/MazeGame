// Ván chơi chung đang diễn ra, giữ ở App (`app.party`): phiên LAN + dây nối host/client. MazeScene đọc để biết đang chơi một mình hay cùng bạn.
// Chuyển quyền chủ phòng (relay gửi `host`): client được chọn dựng World chuẩn từ ảnh gần nhất và thành host; host cũ nối lại thì thành client.
import type { LanSession } from '@/net/session';
import type { SeatSummary } from '@/net/protocol';
import { World } from '@/sim/world';
import { ClientLink, HostLink, partyInfoFromSession, type LinkClock, type PartyInfo, type PartyLink } from './link';
import { seatFromBase, seatFromSummary } from './summary';

/** Giữa ván: máy tự nối lại bằng đúng thời gian relay giữ chỗ (máy rớt lâu — kể cả host cũ — vẫn tự về đội). */
export const IN_GAME_RECONNECT_MS = 150_000;

export type PartyEnd = 'win' | 'quit' | 'closed';

export class PartyContext {
  info: PartyInfo;
  link: PartyLink;
  /** Tóm tắt đầy đủ theo chỗ trong sim (host cần; client giữ để dựng lại khi được chuyển quyền). */
  sums: readonly (SeatSummary | undefined)[];
  private closed = false;
  /** Đã từ chối làm chủ phòng (không dựng lại được) — chờ relay chọn bạn khác, không từ chối lặp. */
  private declined = false;
  private endFns = new Set<(why: PartyEnd) => void>();
  private roleFns = new Set<(role: 'host' | 'client', ok: boolean) => void>();
  private offRoom: () => void;
  /** Số lần đổi vai trong ván (đo/test). */
  roleChanges = 0;

  constructor(
    readonly session: LanSession,
    info: PartyInfo,
    sums: readonly (SeatSummary | undefined)[],
    /** Đồng hồ cho dây nối (test truyền đồng hồ giả). */
    private readonly clock?: LinkClock,
  ) {
    this.info = info;
    this.sums = sums;
    this.link = this.wire(info.isHost ? new HostLink(session, info, sums, clock) : new ClientLink(session, info, clock));
    this.offRoom = session.subscribe(() => this.onRoom());
    session.conn.setGraceMs(IN_GAME_RECONNECT_MS);
  }

  get isHost() {
    return this.link.role === 'host';
  }
  get mySeat() {
    return this.info.mySeat;
  }
  get host(): HostLink | null {
    return this.link.role === 'host' ? (this.link as HostLink) : null;
  }
  get client(): ClientLink | null {
    return this.link.role === 'client' ? (this.link as ClientLink) : null;
  }

  /** Ván kết thúc (dây nối nào đang dùng cũng báo về đây — kể cả sau khi đổi vai). */
  onEnd(fn: (why: PartyEnd) => void): () => void {
    this.endFns.add(fn);
    return () => this.endFns.delete(fn);
  }
  /** Máy này vừa đổi vai (chuyển quyền chủ phòng). `ok` = false: không dựng lại được, ván kết thúc. */
  onRole(fn: (role: 'host' | 'client', ok: boolean) => void): () => void {
    this.roleFns.add(fn);
    return () => this.roleFns.delete(fn);
  }

  private wire<L extends PartyLink>(link: L): L {
    link.onEnd((why) => {
      if (link !== this.link) return;
      for (const f of [...this.endFns]) f(why);
    });
    return link;
  }

  private onRoom() {
    if (this.closed) return;
    const r = this.session.room;
    if (r.phase !== 'started') return;
    const amHost = r.me === r.host;
    if (!amHost) this.declined = false;
    if (this.declined) return;
    if (amHost && this.link.role === 'client') this.promote();
    else if (!amHost && this.link.role === 'host' && this.session.connState === 'open') this.demote();
  }

  /** Tóm tắt mới nhất của từng chỗ (hello của mỗi bạn mang tóm tắt; bạn đã rời thì dùng bản lúc bắt đầu). */
  private freshSums(): (SeatSummary | undefined)[] {
    const r = this.session.room;
    return this.info.party.map((ls, i) => r.members.find((m) => m.seat === ls)?.sum ?? this.sums[i]);
  }

  /**
   * Relay chọn máy này làm chủ phòng: World phản chiếu → World chuẩn, rồi chạy HostLink.
   * Không dựng được (chưa có ảnh, hoặc ảnh có thể cũ) → `decline`: relay chọn bạn kế tiếp; không còn ai thì relay đóng phòng → "đội nghỉ".
   */
  private promote() {
    const c = this.link as ClientLink;
    const sums = this.freshSums();
    const t = c.takeOver(sums.map((s) => (s ? seatFromSummary(s) : undefined)));
    this.roleChanges++;
    if (!t) {
      this.declined = true;
      this.session.decline();
      for (const f of [...this.roleFns]) f('host', false);
      return;
    }
    c.close();
    this.sums = sums;
    this.info = { ...this.info, isHost: true };
    const h = new HostLink(this.session, this.info, sums, this.clock);
    this.link = this.wire(h);
    h.attach(t.world, t.base);
    for (const f of [...this.roleFns]) f('host', true);
  }

  /** Máy này (host cũ) nối lại sau khi đã chuyển quyền: World đang có thành World phản chiếu, nền lấy từ một World dựng mới. */
  private demote() {
    const h = this.link as HostLink;
    const w = h.attached;
    h.close();
    this.roleChanges++;
    this.info = { ...this.info, isHost: false };
    const c = new ClientLink(this.session, this.info, this.clock);
    this.link = this.wire(c);
    if (w) c.attach(w, new World(w.level, w.content, { seed: this.info.start.seed, party: this.info.start.seats.map(seatFromBase) }));
    for (const f of [...this.roleFns]) f('client', true);
  }

  /** Rời ván: ngắt dây nối và thoát phòng (host rời = đóng phòng). */
  close() {
    if (this.closed) return;
    this.closed = true;
    this.offRoom();
    this.link.close();
    this.session.leave();
    this.session.forget();
  }
}

/** Dựng ngữ cảnh ván từ phiên đã `started` (có `g`); null nếu chưa đủ thông tin. */
export function createPartyContext(session: LanSession): PartyContext | null {
  const info = partyInfoFromSession(session);
  if (!info) return null;
  const sums = info.party.map((ls) => session.room.members.find((m) => m.seat === ls)?.sum);
  return new PartyContext(session, info, sums);
}
