// Luật thuần của màn ngắn Đợt 2 (hợp đồng "Nhanh" D2, Đường Đua Ánh Sáng B1, hành lang bẫy B3, bóng ma anh em E1).
// Dùng chung cho sim (dựng màn), game (đồng hồ, bóng ma) và giao diện (chọn đường, kết quả). Không đồng hồ thật, không ngẫu nhiên.

/** Mục tiêu của hợp đồng "Nhanh": tới cổng trong 3 phút (đồng hồ đếm LÊN, quá giờ không thua — chỉ không có tem ⏱). */
export const QUICK_GOAL_MS = 180_000;
/** Số đường đua cố định mỗi vùng (đường 1..N). */
export const RACE_TRACKS = 3;

/** race = Đường Đua Ánh Sáng · trap = hành lang bẫy · cart = 🛤️ Xe mỏ tốc hành (US-RACE-07, chỉ vùng có mỏ). */
export type RaceKind = 'race' | 'trap' | 'cart';
/** Vùng có đường xe mỏ tốc hành (3 đường, như đường đua). */
export const CART_REGIONS: readonly string[] = ['crystal_mine'];

/** Màn ngắn (Nhanh, đua) và «Giữ Cổng»: không lưu lượt dở (không xóa mê cung đang dở của bé). */
export const isShortRun = (levelId: string | null | undefined) => !!levelId && /^(quick|race|hold|quiz):/.test(levelId);
/** Màn «Giữ Cổng» (US-102). */
export const isHoldLevel = (levelId: string | null | undefined) => !!levelId?.startsWith('hold:');
/** Trò giữ của màn: Giữ Cổng (`gate`) hay Giữ Đèn (`lamp`), đọc từ mã màn (TECH-102-GIU-DEN 3.1). */
export type HoldMode = 'gate' | 'lamp';
export const holdModeOf = (levelId: string): HoldMode => (levelId.startsWith('hold:lamp:') ? 'lamp' : 'gate');
export const holdLevelId = (regionId: string, seed: string, mode: HoldMode = 'gate') => `hold:${mode}:${regionId}:${seed}`;
/** Phòng Đố Vui (#66): một phòng cố định, không thưởng, không lưu lượt dở. */
export const isQuizLevel = (levelId: string | null | undefined) => !!levelId?.startsWith('quiz:');
export const quizLevelId = (seed: string) => `quiz:crystal_mine:${seed}`;
/** Cờ danh hiệu của từng trò giữ; cũng là dấu «đã thắng lần đầu» nên hai trò tính riêng. Không cộng chỉ số (AC-102-6-2, 102D-6-5). */
export const HOLD_TITLE_FLAGS: Readonly<Record<HoldMode, string>> = { gate: 'title:nguoi_giu_cong', lamp: 'title:nguoi_giu_den' };
export const quickLevelId = (regionId: string, seed: string) => `quick:${regionId}:${seed}`;
/** `trap`: true = hành lang bẫy (giữ chữ ký cũ) hoặc loại đường; 'race' / false = đường đua thường. */
export const raceLevelId = (regionId: string, track: number, trap: boolean | RaceKind = false) => {
  const kind: RaceKind = trap === true ? 'trap' : trap === false ? 'race' : trap;
  return `race:${regionId}:${track}${kind === 'race' ? '' : `|t=${kind}`}`;
};

/** Khóa lưu kỷ lục: đường đua/hành lang theo id màn; "Nhanh" theo vùng (mỗi lần một mê cung mới nên không có bóng ma). */
export function raceKey(levelId: string): string | null {
  const q = /^quick:([a-z_]+):/.exec(levelId);
  if (q) return `quick:${q[1]}`;
  return /^race:[a-z_]+:[1-9](\|t=(trap|cart))?$/.test(levelId) ? levelId : null;
}

export function raceKindOf(levelId: string): RaceKind | 'quick' | null {
  if (levelId.startsWith('quick:')) return 'quick';
  if (!levelId.startsWith('race:')) return null;
  return levelId.endsWith('|t=trap') ? 'trap' : levelId.endsWith('|t=cart') ? 'cart' : 'race';
}

/**
 * Huy chương (thuần trang trí): 3 = ≤ 1,3× chuẩn · 2 = ≤ 1,7× · 1 = về đích. Hành lang bẫy nới 1,5× vì phải chờ nhịp.
 * Xe mỏ: chuẩn = xe chạy không đụng đá (xe tự chạy nên thời gian sát chuẩn) → 3 = ≤ 1,1× · 2 = ≤ 1,3×.
 */
export function raceMedal(ms: number, parMs: number, kind: RaceKind = 'race'): 1 | 2 | 3 {
  if (kind === 'cart') return ms <= parMs * 1.1 ? 3 : ms <= parMs * 1.3 ? 2 : 1;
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

/** Mục tiêu ngắn (icon trước) của ⏱ Nhanh (BUG-J-04): 🔑 tìm chìa → 🚪 mở cửa → 🏁 ra cổng. */
export function quickObjective(locked: number, keys: number): string {
  if (locked <= 0) return '🏁 Ra cổng';
  return keys > 0 ? '🚪 Mở cửa → 🏁' : '🔑 → 🚪 → 🏁';
}
