// US-102: đọc danh sách chế độ (`content.modes`) cho sảnh và mạng.
import type { ModeDef } from '@/content';
import { COOP_FLAG, type RoomPick } from '@/net/protocol';
import type { RoomView } from '@/net/room';

/** Chế độ máy này hiện cho bé: đã ra mắt và cờ app (nếu cần) đang bật. */
export const appModes = (modes: readonly ModeDef[], on: Partial<Record<NonNullable<ModeDef['app']>, boolean>>): ModeDef[] => modes.filter((m) => m.open && (!m.app || on[m.app] === true));

/** US-103-PHAN-KHOA: trò máy này chưa mở (chưa ra mắt hoặc cờ tắt) → thẻ khoá, đứng sau các thẻ mở. */
export const soonModes = (modes: readonly ModeDef[], on: Parameters<typeof appModes>[1]): ModeDef[] => modes.filter((m) => !appModes([m], on).length);

/** PD-1156: công tắc trên đường dẫn — `=0` là tắt, có tham số (trống hoặc giá trị khác) là bật; không có thì theo bản phát hành. */
export const switchOn = (search: string, name: string, released = false): boolean => {
  const v = new URLSearchParams(search).get(name);
  return v === null ? released : v !== '0';
};

/** Bảng công tắc thử của App. Chế độ đã phát hành (`open` trong modes.json) tự bật, không cần tham số. */
export const appSwitches = (search: string, modes: readonly ModeDef[]) => {
  const mode = (id: string) => switchOn(search, id, modes.some((m) => m.id === id && m.open));
  return { gate: mode('gate'), lamp: mode('lamp'), quiz: mode('quiz'), petPick: switchOn(search, 'petpick'), party6: switchOn(search, 'party6') };
};

/** K-310: công tắc riêng từng nhiệm vụ đội (`open` trong coopQuests.json). `?coop` mở hết để thử; `?coop=0` tắt hết. */
export const openQuests = (quests: readonly { id: string; open?: boolean }[], search: string): ReadonlySet<string> => {
  const v = new URLSearchParams(search).get('coop');
  return new Set(v === '0' ? [] : quests.filter((q) => v !== null || q.open).map((q) => q.id));
};

/** Cờ máy của phần chưa mở: máy đội trưởng không dựng ván cần cờ này (kể cả 🔁 sau khi đổi chủ phòng). */
export const shutNeeds = (modes: readonly ModeDef[], on: Parameters<typeof appModes>[1], quests: readonly { id: string; peer: string }[], open: ReadonlySet<string>): string[] => [
  ...soonModes(modes, on).flatMap((m) => (m.peer && m.peer !== COOP_FLAG ? [m.peer] : [])),
  ...quests.filter((q) => !open.has(q.id)).map((q) => q.peer),
];

/** Cờ app của các chế độ phòng, đọc từ các công tắc của App. */
export const modeFlags = (a: Parameters<typeof appModes>[1]): Parameters<typeof appModes>[1] => ({ coop: a.coop === true, gate: a.gate === true, lamp: a.lamp === true, quiz: a.quiz === true });

/** Công tắc thử (`?gate`, `?lamp`): coi trò chưa ra mắt là đã ra mắt ở máy này; cờ app vẫn phải bật (AC-102A-4-7 giữ nguyên). */
export const trialModes = (modes: readonly ModeDef[], ids: readonly string[]): ModeDef[] => modes.map((m) => (ids.includes(m.id) ? { ...m, open: true } : m));

/** Mã khả năng MỚI gửi trong `hello.x` (`coop` đã có sẵn trong `hello.f`). Chế độ mới đều tắt → rỗng, dây không đổi. */
export const peerCodes = (modes: readonly ModeDef[], on: Parameters<typeof appModes>[1], quests: readonly { peer: string }[] = []): string[] =>
  [...appModes(modes, on), ...(on.coop ? quests : [])].flatMap((m) => (m.peer && m.peer !== COOP_FLAG ? [m.peer] : []));

/** Chế độ của một tin `pick` (máy cũ chỉ có `m`). null = mã máy này chưa biết (thẻ 🔄, AC-102A-5-8). */
export const modeOfPick = (modes: readonly ModeDef[], p: RoomPick): ModeDef | null => modes.find((m) => m.id === (p.md ?? (p.m === 's' ? 'story' : 'free'))) ?? null;

/** M10 (PD-895): câu cho bé ở lại chờ vì trò chỉ nhận ít bé hơn số bé trong phòng. */
export const TURN_LINE = 'Trò này mỗi lượt 3 bạn. Con chờ tới lượt nhé.';
export const waitsTurn = (modes: readonly ModeDef[], v: RoomView): boolean => {
  const p = v.picks[v.host];
  const m = p && modeOfPick(modes, p);
  return v.waiting && !!m && v.members.length > m.max;
};
