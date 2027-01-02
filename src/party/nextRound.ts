// PARTY-NEXT-01: sau màn thắng, đội trưởng bấm "Chơi tiếp" → CẢ ĐỘI cùng sang màn kế (một lệnh, giữ phòng/đội).
// Thuần dữ liệu: quyết định nút theo `elig` (mỗi máy tự báo đủ điều kiện vào bản đồ kế) + dựng thông tin ván cho lệnh Bắt đầu.
import type { Content } from '@/content';
import type { StartInfo } from '@/net/protocol';
import type { LanSession } from '@/net/session';
import { holdsAway, hostGroup, lacks, matchNeed, regionOf, type RoomView } from '@/net/room';
import { baseOf, classesForParty, type ClassFlags } from './summary';

/** Chờ tin `elig` của bạn này tối đa bao lâu (ms) trước khi coi là máy cũ (không gửi) → giữ hành vi cũ. */
export const ELIG_WAIT_MS = 3500;

/** Một bé đủ điều kiện vào bản đồ `regionId`: đã mở vùng (Rừng luôn mở) và đủ cấp khởi điểm của vùng (nếu có). */
export function eligibleFor(content: Content, regionId: string, unlocked: readonly string[], level: number): boolean {
  const reg = content.regionById.get(regionId);
  if (!reg?.levelRange) return false;
  if (regionId !== 'forest' && !unlocked.includes(regionId)) return false;
  return level >= reg.levelRange[0];
}

export type NextState =
  /** Không có phòng dùng được (một mình trong phòng / không có phòng) → Chơi tiếp chạy như cũ (một mình). */
  | { kind: 'solo' }
  /** Khách: 👑⏳ chờ đội trưởng. */
  | { kind: 'guest'; blocked: number[] }
  /** Đội trưởng: chưa đủ tin `elig` của cả đội. */
  | { kind: 'wait' }
  /** Đội trưởng: cả đội đủ điều kiện → Chơi tiếp sáng. */
  | { kind: 'ready' }
  /** Đội trưởng: có bé chưa đủ → Chơi tiếp mờ + 🔒 trên các bé đó. */
  | { kind: 'blocked'; blocked: number[] };

/**
 * Trạng thái nút Chơi tiếp của đội. `due` = đã quá `ELIG_WAIT_MS` kể từ lúc hiện màn thắng.
 * Chỉ tính bạn đang nối có hồ sơ (bạn 📡 mất sóng không chặn, như hostGroup). Một mình trong phòng = chơi như cũ;
 * còn bạn chỉ đang vắng (K-147) thì vẫn là nút của đội: chơi ngay, giữ phòng.
 */
export function nextState(room: RoomView, regionId: string, due: boolean): NextState {
  if (room.phase !== 'lobby' || room.me < 0) return { kind: 'solo' };
  const mates = room.members.filter((m) => !m.away && m.hero);
  const isHost = room.me === room.host;
  // IN-54: khách còn trong phòng ≥ 2 người luôn là khách (chờ đội trưởng), không tự rẽ chơi lẻ dù bạn khác đang 📡 mất sóng.
  if (!isHost && room.members.length >= 2) return { kind: 'guest', blocked: mates.filter((m) => room.elig[m.seat]?.r === regionId && room.elig[m.seat]!.ok === false).map((m) => m.seat) };
  if (mates.length < 2 && !(isHost && holdsAway(room))) return { kind: 'solo' };
  const rep = (seat: number) => room.elig[seat]?.r === regionId ? room.elig[seat]! : null;
  const blocked = mates.filter((m) => rep(m.seat)?.ok === false).map((m) => m.seat);
  const missing = mates.some((m) => !rep(m.seat));
  if (!isHost) return { kind: 'guest', blocked };
  if (blocked.length) return { kind: 'blocked', blocked };
  // Quá hạn mà vẫn thiếu tin `elig` = máy cũ (không gửi): đội trưởng vẫn dẫn cả đội đi (không bỏ phòng chơi lẻ).
  if (missing) return due ? { kind: 'ready' } : { kind: 'wait' };
  return { kind: 'ready' };
}

/** Làng chung (K-223): cả nhóm (cùng bản đồ như `buildNextStart`) có cờ `vlg`; có máy cũ thì "Về làng" giữ như cũ (mỗi bé về làng riêng). */
export function canShareVillage(room: RoomView): boolean {
  const g = room.members.filter((m) => !m.away && m.hero && regionOf(room, m.seat) === regionOf(room, room.host));
  return g.length >= 2 && g.every((m) => !!m.sum && (m.seat === room.me || !!m.f?.includes('vlg'))) // máy mình đương nhiên có cờ (không tự nhận hello của mình);
}

/** 🔁 không dựng được VÌ trò: màn `level` cần cờ máy mà trong nhóm chỉ còn dưới 2 bé có (TECH-103 3.2, N13). */
export function againLacks(room: RoomView, level: string | null | undefined): boolean {
  const need = level && room.quests ? matchNeed(room, { level, lv: 1, seed: '', seats: [] }) : null;
  if (!need) return false;
  const group = room.members.filter((m) => !m.away && m.hero && regionOf(room, m.seat) === regionOf(room, room.host));
  const fit = group.filter((m) => !lacks(room, m, need));
  return fit.length < group.length && fit.length < 2;
}

/**
 * Thông tin ván cho lệnh Bắt đầu của đội trưởng (`level` = màn mới hoặc đúng màn vừa chơi); null nếu thiếu tóm tắt nhân vật của ai đó,
 * hoặc trong nhóm có nghề mới mà có máy thiếu cờ (cùng luật như sảnh; `me` = cờ của máy đội trưởng).
 */
export function buildNextStart(full: RoomView, level: string, lv: number, seed: string, me: ClassFlags = {}): StartInfo | null {
  // TECH-103: bạn thiếu cờ của màn này đứng ngoài nhóm (cùng cách lọc như `LanSession.start`).
  const need = full.quests ? matchNeed(full, { level, lv, seed, seats: [] }) : null;
  const room = need ? { ...full, members: full.members.filter((m) => !lacks(full, m, need)) } : full;
  // TECH-101 3.5: phòng đông hơn trần ván → đúng nhóm `hostGroup` (cũng là nhóm `start` gửi đi), không lệch người.
  const group = hostGroup(room, false, true);
  const party = room.members.filter((m) => !m.away && m.hero && regionOf(room, m.seat) === regionOf(room, room.host) && (!group || group.includes(m.seat))).sort((a, b) => a.seat - b.seat);
  if (party.length < (holdsAway(room) ? 1 : 2) || party.some((m) => !m.sum)) return null;
  if (!classesForParty({ me: room.me, members: party }, me)) return null;
  return { level, lv: Math.max(1, Math.min(999, lv)), seed, seats: party.map((m) => baseOf(m.sum!)) };
}

/**
 * 🔁 ở bảng THẮNG của hai trò giữ. `room` = đã gửi lệnh vào ván qua phòng (một bé cũng vậy: phòng còn, bạn gõ mã vẫn vào);
 * `solo` = không còn phòng, App tự mở màn; `none` = chưa làm được (khách, đang nối lại).
 * Không dùng `nextState`: trò giữ mở sẵn cho mọi cấp (PD-882) nên không xét tin `elig` của mê cung thường.
 */
export function holdReplay(s: LanSession | null, mode: string): 'room' | 'solo' | 'none' {
  if (!s || s.room.me < 0) return 'solo';
  return s.replayHold(mode) ? 'room' : 'none';
}

/** Ở bảng thắng máy này có bấm 🔁 được không: còn trong phòng thì theo chủ phòng LÚC NÀY (chủ cũ rời thì bạn lên thay). */
export function holdCaptain(room: RoomView | undefined, atWin: boolean): boolean {
  return room && room.me >= 0 && room.phase === 'lobby' ? room.me === room.host : atWin;
}
