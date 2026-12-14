// Chọn nhạc mê cung (US-M4X-12, PD-455): hàm thuần để test được không cần WebAudio/Phaser.
// Vùng có bài `<vùng>_day|_night|_boss` thì dùng; thiếu (Rừng, vùng mới) → bài Rừng / `boss` chung.
import { TRACKS } from './tracks';

/** Crossfade ngày ↔ đêm (DECISIONS, M4-REGIONS §1.3). */
export const DAY_NIGHT_FADE_MS = 8000;
/** Vào trận boss: đổi nhanh. */
export const BOSS_FADE_MS = 1500;
/** Rời phòng boss về nhạc vùng. */
export const BOSS_EXIT_FADE_MS = 2000;
/** Bé cách boss ≤ ô này (boss đã thức) → nhạc boss; ra xa hơn BOSS_LEAVE_TILES → về nhạc vùng (trễ tránh đổi qua lại ở mép). */
export const BOSS_ENTER_TILES = 14;
export const BOSS_LEAVE_TILES = 18;

export interface MusicInput {
  village: boolean;
  regionId: string;
  night: boolean;
  /** null = màn không có boss hoặc boss đã thua. */
  boss: { awake: boolean; distTiles: number; phase: number; night: boolean } | null;
  /** Bài đang phát (để biết đang ở nhạc boss → trễ khi rời phòng, fade ra). */
  current: string | null;
}

export interface MusicMood {
  phase: number;
  night: boolean;
}

export interface MusicPick {
  track: string;
  fadeMs: number;
  mood: MusicMood;
}

export function bossTrackFor(regionId: string): string {
  const id = `${regionId}_boss`;
  return TRACKS[id] ? id : 'boss';
}

export function regionTrackFor(regionId: string, night: boolean): string {
  const id = `${regionId}_${night ? 'night' : 'day'}`;
  return TRACKS[id] ? id : night ? 'forest_night' : 'forest_day';
}

export function pickMazeMusic(i: MusicInput): MusicPick {
  if (i.village) return { track: 'village', fadeMs: 2000, mood: { phase: 1, night: false } };
  const bossTrack = bossTrackFor(i.regionId);
  const inBoss = i.current === bossTrack;
  const b = i.boss;
  if (b?.awake && b.distTiles <= (inBoss ? BOSS_LEAVE_TILES : BOSS_ENTER_TILES)) {
    return { track: bossTrack, fadeMs: BOSS_FADE_MS, mood: { phase: b.phase, night: b.night } };
  }
  return { track: regionTrackFor(i.regionId, i.night), fadeMs: inBoss ? BOSS_EXIT_FADE_MS : DAY_NIGHT_FADE_MS, mood: { phase: 1, night: false } };
}

/** Nhạc theo màn hình (US-AUD-01): tiêu đề/đang tải → 'title', làng → 'village', còn lại → nhạc mê cung đang chọn. */
export function screenTrack(screen: string, mazeTrack: string): string {
  return screen === 'title' || screen === 'loading' ? 'title' : screen === 'base' ? 'village' : mazeTrack;
}

/** Pha nhạc ép bằng hook test (`__mca.setMusicPhase`, chỉ dev/test). */
export type ForcedMusicPhase = 'day' | 'night' | 'boss';

/** Giai đoạn boss ép được (GĐ1 = không lớp thêm). */
export type ForcedBossStage = 1 | 2 | 3;

/** Bài + crossfade cho pha ép của vùng — cùng bài/cùng thời gian chuyển như khi chơi thật (ngày ↔ đêm 8 s, vào boss 1,5 s).
 * `stage`/`night` chỉ dùng cho 'boss': GĐ boss và pha ngày/đêm riêng của trận (Lâu Đài GĐ2). */
export function forcedMazeMusic(regionId: string, phase: ForcedMusicPhase, fadeMs?: number, stage: ForcedBossStage = 1, night = false): MusicPick {
  if (phase === 'boss') {
    if (![1, 2, 3].includes(stage)) throw new Error(`setMusicPhase: stage phải là 1 | 2 | 3 (nhận ${String(stage)})`);
    return { track: bossTrackFor(regionId), fadeMs: fadeMs ?? BOSS_FADE_MS, mood: { phase: stage, night } };
  }
  return { track: regionTrackFor(regionId, phase === 'night'), fadeMs: fadeMs ?? DAY_NIGHT_FADE_MS, mood: { phase: 1, night: false } };
}

/** Lớp nào của bài đang bật theo tâm trạng (GĐ boss, ngày/đêm của trận). */
export function activeLayers(trackId: string, mood: MusicMood) {
  return (TRACKS[trackId]?.layers ?? []).filter((l) => l.phases.includes(mood.phase) && (!l.sky || (l.sky === 'night') === mood.night));
}

/** Nhạc cụ đang phát của bài theo tâm trạng: phần nền + từng lớp GĐ đang bật (hook test `__mca.music()`). */
export function playingInstruments(trackId: string, mood: MusicMood): { layers: string[][]; instruments: string[] } {
  const base = Object.keys(TRACKS[trackId]?.parts ?? {});
  const layers = activeLayers(trackId, mood).map((l) => Object.keys(l.parts));
  return { layers, instruments: [...new Set([...base, ...layers.flat()])] };
}
