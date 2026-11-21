// Ván chơi chung đang diễn ra, giữ ở App (`app.party`): phiên LAN + dây nối host/client. MazeScene đọc để biết đang chơi một mình hay cùng bạn.
import type { LanSession } from '@/net/session';
import type { SeatSummary } from '@/net/protocol';
import { ClientLink, HostLink, partyInfoFromSession, type PartyInfo, type PartyLink } from './link';

export class PartyContext {
  readonly info: PartyInfo;
  readonly link: PartyLink;
  private closed = false;

  constructor(
    readonly session: LanSession,
    info: PartyInfo,
    /** Tóm tắt đầy đủ theo chỗ trong sim (chỉ host có đủ; client chỉ có của mình). */
    readonly sums: readonly (SeatSummary | undefined)[],
  ) {
    this.info = info;
    this.link = info.isHost ? new HostLink(session, info, sums) : new ClientLink(session, info);
  }

  get isHost() {
    return this.info.isHost;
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

  /** Rời ván: ngắt dây nối và thoát phòng (host rời = đóng phòng). */
  close() {
    if (this.closed) return;
    this.closed = true;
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
