// US-102: đọc danh sách chế độ (`content.modes`) cho sảnh và mạng.
import type { ModeDef } from '@/content';
import { COOP_FLAG, type RoomPick } from '@/net/protocol';

/** Chế độ máy này hiện cho bé: đã ra mắt và cờ app (nếu cần) đang bật. */
export const appModes = (modes: readonly ModeDef[], on: Partial<Record<NonNullable<ModeDef['app']>, boolean>>): ModeDef[] => modes.filter((m) => m.open && (!m.app || on[m.app] === true));

/** Mã khả năng MỚI gửi trong `hello.x` (`coop` đã có sẵn trong `hello.f`). Chế độ mới đều tắt → rỗng, dây không đổi. */
export const peerCodes = (modes: readonly ModeDef[], on: Parameters<typeof appModes>[1]): string[] => appModes(modes, on).flatMap((m) => (m.peer && m.peer !== COOP_FLAG ? [m.peer] : []));

/** Chế độ của một tin `pick` (máy cũ chỉ có `m`). null = mã máy này chưa biết (thẻ 🔄, AC-102A-5-8). */
export const modeOfPick = (modes: readonly ModeDef[], p: RoomPick): ModeDef | null => modes.find((m) => m.id === (p.md ?? (p.m === 's' ? 'story' : 'free'))) ?? null;
