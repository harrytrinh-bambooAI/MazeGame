// Luật thuần của màn ngắn Đợt 2 (hợp đồng "Nhanh" D2, Đường Đua Ánh Sáng B1, hành lang bẫy B3, bóng ma anh em E1).
// Dùng chung cho sim (dựng màn), game (đồng hồ, bóng ma) và giao diện (chọn đường, kết quả). Không đồng hồ thật, không ngẫu nhiên.

/** Mục tiêu của hợp đồng "Nhanh": tới cổng trong 3 phút (đồng hồ đếm LÊN, quá giờ không thua — chỉ không có tem ⏱). */
export const QUICK_GOAL_MS = 180_000;
/** Số đường đua cố định mỗi vùng (đường 1..N). */
export const RACE_TRACKS = 3;

export type RaceKind = 'race' | 'trap';

/** Màn ngắn chơi một mình, không lưu lượt dở (không xóa mê cung đang dở của bé). */
export const isShortRun = (levelId: string | null | undefined) => !!levelId && (levelId.startsWith('quick:') || levelId.startsWith('race:'));
export const quickLevelId = (regionId: string, seed: string) => `quick:${regionId}:${seed}`;
export const raceLevelId = (regionId: string, track: number, trap = false) => `race:${regionId}:${track}${trap ? '|t=trap' : ''}`;

/** Khóa lưu kỷ lục: đường đua/hành lang theo id màn; "Nhanh" theo vùng (mỗi lần một mê cung mới nên không có bóng ma). */
export function raceKey(levelId: string): string | null {
  const q = /^quick:([a-z_]+):/.exec(levelId);
  if (q) return `quick:${q[1]}`;
  return /^race:[a-z_]+:[1-9](\|t=trap)?$/.test(levelId) ? levelId : null;
}

export function raceKindOf(levelId: string): RaceKind | 'quick' | null {
  if (levelId.startsWith('quick:')) return 'quick';
  if (!levelId.startsWith('race:')) return null;
  return levelId.endsWith('|t=trap') ? 'trap' : 'race';
}

/** Huy chương (thuần trang trí): 3 = ≤ 1,3× chuẩn · 2 = ≤ 1,7× · 1 = về đích. Hành lang bẫy nới 1,5× vì phải chờ nhịp. */
export function raceMedal(ms: number, parMs: number, kind: RaceKind = 'race'): 1 | 2 | 3 {
  const par = kind === 'trap' ? parMs * 1.5 : parMs;
  return ms <= par * 1.3 ? 3 : ms <= par * 1.7 ? 2 : 1;
}

/** "1:05.3" (phút:giây.phần mười) — số, không chữ, bé chưa biết đọc vẫn so được. */
export function fmtRaceMs(ms: number, tenths = true): string {
  const t = Math.max(0, Math.floor(ms / 100));
  const m = Math.floor(t / 600);
  const s = Math.floor((t % 600) / 10);
  return `${m}:${String(s).padStart(2, '0')}${tenths ? `.${t % 10}` : ''}`;
}
