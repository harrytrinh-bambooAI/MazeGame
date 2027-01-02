// US-102: đọc danh sách chế độ (`content.modes`) cho sảnh và mạng.
import type { ModeDef } from '@/content';
import { COOP_FLAG, type RoomPick } from '@/net/protocol';
import type { RoomView } from '@/net/room';

/** Chế độ máy này hiện cho bé: trò có cờ app thì theo cờ (công tắc thử mở được cả trò chưa ra mắt), không thì theo `open`. */
export const appModes = (modes: readonly ModeDef[], on: Partial<Record<NonNullable<ModeDef['app']>, boolean>>): ModeDef[] => modes.filter((m) => (m.app ? on[m.app] === true : m.open));

/** Mã khả năng MỚI gửi trong `hello.x` (`coop` đã có sẵn trong `hello.f`). Chế độ mới đều tắt → rỗng, dây không đổi. */
export const peerCodes = (modes: readonly ModeDef[], on: Parameters<typeof appModes>[1]): string[] => appModes(modes, on).flatMap((m) => (m.peer && m.peer !== COOP_FLAG ? [m.peer] : []));

/** Chế độ của một tin `pick` (máy cũ chỉ có `m`). null = mã máy này chưa biết (thẻ 🔄, AC-102A-5-8). */
export const modeOfPick = (modes: readonly ModeDef[], p: RoomPick): ModeDef | null => modes.find((m) => m.id === (p.md ?? (p.m === 's' ? 'story' : 'free'))) ?? null;

/** M10 (PD-895): câu cho bé ở lại chờ vì trò chỉ nhận ít bé hơn số bé trong phòng. */
export const TURN_LINE = 'Trò này mỗi lượt 3 bạn. Con chờ tới lượt nhé.';
export const waitsTurn = (modes: readonly ModeDef[], v: RoomView): boolean => {
  const p = v.picks[v.host];
  const m = p && modeOfPick(modes, p);
  return v.waiting && !!m && v.members.length > m.max;
};
