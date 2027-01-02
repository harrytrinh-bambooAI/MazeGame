// Kỷ lục + bóng ma của màn ngắn Đợt 2 — CHỈ trên máy này (localStorage), theo từng nhân vật (Bơ / Sữa / Kem cùng máy so với nhau, E1).
// Không gửi đi đâu, không bảng xếp hạng chung, không lưu tên (chỉ id nhân vật; tên đọc từ danh sách nhân vật lúc hiển thị).
// Không thuộc save nhân vật → save cũ không đổi; dữ liệu hỏng/khác phiên bản → bỏ qua (zod), không làm hỏng game.
import { z } from 'zod';
import { createStore, type Store } from './store';
import { raceKey, raceMedal, QUICK_GOAL_MS, type RaceKind } from '@/domain/race';

const KEY = 'mca.race.v1';
/** Giới hạn để localStorage không phình: mỗi đường tối đa 8 nhân vật, tối đa 40 khóa. */
const MAX_PER_TRACK = 8;
const MAX_KEYS = 40;

const RecordSchema = z.object({
  /** Thời gian tốt nhất (ms, theo tick mô phỏng). */
  ms: z.number().int().nonnegative(),
  /** Huy chương tốt nhất 1–3 (đường đua) hoặc 1 = đạt mục tiêu 3 phút ("Nhanh"). */
  medal: z.number().int().min(0).max(3).optional(),
  /** 🛤️ Xe mỏ: pha lê của lượt kỷ lục (trang trí). */
  gems: z.number().int().nonnegative().max(999).optional(),
  /** Bóng ma đã mã hóa (`GhostRecorder.encode`); "Nhanh" không có. */
  ghost: z.array(z.number().int()).max(4000).optional(),
  /** Nghề + giới (để vẽ bóng ma đúng hình). */
  cls: z.string().max(24).optional(),
  g: z.enum(['m', 'f']).optional(),
  /** Số lần về đích (chỉ đếm, không chuỗi ngày). */
  runs: z.number().int().nonnegative().optional(),
});
export type RaceRecord = z.infer<typeof RecordSchema>;

const FileSchema = z.object({
  v: z.literal(1),
  tracks: z.record(z.string().max(64), z.record(z.string().max(64), RecordSchema)),
});
type RaceFile = z.infer<typeof FileSchema>;

function load(): RaceFile {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    const parsed = raw ? FileSchema.safeParse(JSON.parse(raw)) : null;
    return parsed?.success ? parsed.data : { v: 1, tracks: {} };
  } catch {
    return { v: 1, tracks: {} };
  }
}

function save(f: RaceFile) {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(f));
  } catch {
    // Trình duyệt chặn lưu / đầy — vẫn chơi được, chỉ không nhớ kỷ lục.
  }
}

export function raceRecords(levelOrKey: string): Record<string, RaceRecord> {
  const key = raceKey(levelOrKey) ?? levelOrKey;
  return load().tracks[key] ?? {};
}

/** Bóng ma của nhân vật khác cùng máy được vẽ: còn trên máy, nhanh nhất trước, vừa đủ `max` chỗ (bóng của mình chiếm một). */
export function ghostRivals(records: Record<string, RaceRecord>, myId: string, alive: ReadonlySet<string>, max: number): (RaceRecord & { id: string })[] {
  return Object.entries(records)
    .filter(([id, r]) => id !== myId && alive.has(id) && r.ghost)
    .sort((a, b) => a[1].ms - b[1].ms)
    .slice(0, max - (records[myId]?.ghost ? 1 : 0))
    .map(([id, r]) => ({ ...r, id }));
}

export function raceRecord(levelOrKey: string, charId: string): RaceRecord | undefined {
  return raceRecords(levelOrKey)[charId];
}

export interface RaceFinish {
  levelId: string;
  kind: RaceKind | 'quick';
  charId: string;
  ms: number;
  parMs: number;
  ghost?: number[];
  cls?: string;
  g?: 'm' | 'f';
  /** 🛤️ Xe mỏ: pha lê nhặt được lượt này. */
  gems?: number;
}

export interface RaceOutcome {
  levelId: string;
  kind: RaceKind | 'quick';
  ms: number;
  medal: number;
  /** Kỷ lục trước lượt này (undefined = lần đầu). */
  prevBest?: number;
  newBest: boolean;
  /** "Nhanh": về trong 3 phút. */
  inGoal: boolean;
  /** 🛤️ Xe mỏ: pha lê nhặt được lượt này. */
  gems?: number;
}

/** Ghi lượt về đích: giữ thời gian + bóng ma tốt nhất của nhân vật; trả kết quả để màn kết quả hiển thị. */
export function recordRaceFinish(r: RaceFinish): RaceOutcome {
  const key = raceKey(r.levelId);
  const inGoal = r.kind === 'quick' ? r.ms <= QUICK_GOAL_MS : true;
  const medal = r.kind === 'quick' ? (inGoal ? 1 : 0) : raceMedal(r.ms, r.parMs, r.kind);
  const out: RaceOutcome = { levelId: r.levelId, kind: r.kind, ms: r.ms, medal, newBest: false, inGoal, ...(r.gems !== undefined ? { gems: r.gems } : {}) };
  if (!key) return out;
  const f = load();
  const track = (f.tracks[key] ??= {});
  const prev = track[r.charId];
  out.prevBest = prev?.ms;
  out.newBest = !prev || r.ms < prev.ms;
  const best = out.newBest ? { ms: r.ms, ...(r.ghost ? { ghost: r.ghost } : {}), ...(r.cls ? { cls: r.cls } : {}), ...(r.g ? { g: r.g } : {}), ...(r.gems !== undefined ? { gems: r.gems } : {}) } : prev!;
  track[r.charId] = { ...best, medal: Math.max(prev?.medal ?? 0, medal), runs: (prev?.runs ?? 0) + 1 };
  // Cắt bớt: giữ nhân vật nhanh nhất trên đường; bỏ khóa cũ nhất khi quá nhiều.
  const ids = Object.keys(track).sort((a, b) => track[a]!.ms - track[b]!.ms);
  for (const id of ids.slice(MAX_PER_TRACK)) if (id !== r.charId) delete track[id];
  const keys = Object.keys(f.tracks);
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_KEYS))) if (k !== key) delete f.tracks[k];
  save(f);
  return out;
}

/** Trạng thái trực tiếp trong lúc chạy (đồng hồ, bóng ma) + kết quả cuối — game ghi, giao diện DOM đọc. */
export interface RaceLive {
  levelId: string | null;
  kind: RaceKind | 'quick' | null;
  /** Thời gian đã chạy (ms, tick mô phỏng). */
  ms: number;
  /** "Nhanh": 3 phút; đường đua: kỷ lục của bé (0 = chưa có). */
  goalMs: number;
  /** Số bóng ma đang chạy cùng (của mình + anh em). */
  ghosts: number;
  /** Kết quả lượt vừa xong (đường đua: hiện bảng kết quả; "Nhanh": hiện tem trên màn thắng). */
  result: RaceOutcome | null;
  /** 🛤️ Xe mỏ: số pha lê đã nhặt trong lượt (trang trí). */
  gems?: number;
}

export const raceLive: Store<RaceLive> = createStore<RaceLive>({ levelId: null, kind: null, ms: 0, goalMs: 0, ghosts: 0, result: null });

/**
 * 🛤️ Xe mỏ: nút ▲/▼ (DOM) xếp lệnh đổi làn; game lấy mỗi bước sim một lệnh (xen một bước 0 để chạm nhanh 2 lần = 2 làn).
 * Không lưu, không gửi đi đâu.
 */
const laneQueue: number[] = [];
/** Lúc bấm gần nhất (đồng hồ trình duyệt — chỉ lớp app, sim không thấy): lệnh cũ hơn 300 ms bị bỏ (bấm lúc Tạm dừng / mở bản đồ). */
let laneAt = 0;
const LANE_TTL_MS = 300;
const nowMs = () => globalThis.performance?.now() ?? 0;
export function queueCartLane(dir: -1 | 1) {
  if (nowMs() - laneAt > LANE_TTL_MS) laneQueue.length = 0;
  laneAt = nowMs();
  if (laneQueue.length < 8) laneQueue.push(dir, 0);
}
export function takeCartLane(): number | undefined {
  if (laneQueue.length && nowMs() - laneAt > LANE_TTL_MS) laneQueue.length = 0;
  return laneQueue.shift();
}
export function clearCartLane() {
  laneQueue.length = 0;
}
