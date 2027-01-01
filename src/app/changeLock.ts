// K-251231-978 DN-6 (TECH-100 4, PD-787): khi nào nút Đổi nghề bị khoá. Hàm thuần, giao diện (DN-10) và `App.changeHero` dùng chung.
import type { PartyContext } from '@/party/context';

type Room = PartyContext['session']['room']; // App không import tầng net

export type ChangeLock = 'friends' | 'maze' | 'trade';
export interface ChangeLockState {
  /** Đang trong ván chung, kể cả làng chung. */
  inParty: boolean;
  /** Đang chờ ⏳ ở làng. */
  waiting: boolean;
  /** Phòng giữ lại sau ván (nếu có). */
  room?: Pick<Room, 'phase' | 'waiting' | 'count'>;
  /** Còn lượt mê cung dở. */
  activeRun: boolean;
  /** Đang có đổi đồ dở. */
  holding: boolean;
}

export function changeLock(s: ChangeLockState): ChangeLock | null {
  const r = s.room;
  if (s.inParty || s.waiting || (r && (r.phase === 'started' || r.waiting || r.count))) return 'friends';
  if (s.activeRun) return 'maze';
  return s.holding ? 'trade' : null;
}
