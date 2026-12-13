// US-M4X-33 · PD-429/PD-455 (Harry chọn A): cảnh kết thúc tuyến chính sau khi thanh tẩy Rồng + thắp Đèn Trụ cuối.
// Cảnh tĩnh: 5 tranh (5 vùng sáng lại, mỗi tranh một Đèn Trụ + một tiếng chuông) + tranh chào (Bơ/Sữa/Kem + pet), ~35 s,
// bỏ qua được. KHÔNG có thoại mới (cảnh không chữ, chỉ tên vùng có sẵn trong regions.json). Xong/bỏ qua → cờ bền
// `mainStoryDone` (không phát lại tự động; album có nút "Xem lại") → mở nội dung sau game. Thuần: UI chỉ việc dựng.
import type { Content } from '@/content';

/** Cờ bền: đã xem (hoặc bỏ qua) cảnh kết thúc tuyến chính. */
export const MAIN_STORY_DONE = 'mainStoryDone';
/** Mỗi tranh vùng (5 tranh). */
export const ENDING_SLIDE_MS = 6000;
/** Tranh chào cuối. */
export const ENDING_GREET_MS = 5000;

export interface EndingSlide {
  kind: 'region' | 'greet';
  /** Vùng (tranh vùng) — tranh chào không có. */
  regionId?: string;
  regionName?: string;
  bossId?: string;
  /** Số Đèn Trụ đã sáng ở tranh này (1..5; tranh chào = 5). */
  pillars: number;
  /** Mốc bắt đầu (ms từ lúc mở cảnh). */
  at: number;
  ms: number;
  /** Chuông: chỉ số nốt (0..4) ngân ở đầu tranh; tranh chào ngân cả 5. */
  bells: number[];
}

/** Các vùng có boss theo thứ tự (Rừng → Lâu Đài). */
export function bossRegions(content: Content) {
  return [...content.regions].filter((r) => r.bossId).sort((a, b) => a.index - b.index);
}

/** Kịch bản cảnh: 5 tranh vùng + 1 tranh chào. */
export function endingSlides(content: Content): EndingSlide[] {
  const out: EndingSlide[] = [];
  let at = 0;
  bossRegions(content).forEach((r, i) => {
    out.push({ kind: 'region', regionId: r.id, regionName: r.name, bossId: r.bossId!, pillars: i + 1, at, ms: ENDING_SLIDE_MS, bells: [i] });
    at += ENDING_SLIDE_MS;
  });
  out.push({ kind: 'greet', pillars: out.length, at, ms: ENDING_GREET_MS, bells: out.map((_, i) => i) });
  return out;
}

/** Atlas tranh cảnh kết (pipeline ảnh, kind scene 480×270, bundle `ending`) — art/src/ending_scenes.mjs. */
export const ENDING_ART_ATLAS = 'scenes_ending';
/** Tên tranh của một slide trong atlas: tranh vùng = id vùng, tranh chào = "greet". */
export const endingArtName = (s: Pick<EndingSlide, 'kind' | 'regionId'>) => (s.kind === 'greet' ? 'greet' : s.regionId!);

/** Tổng độ dài cảnh (PD-429: 30–45 s). */
export const endingDuration = (slides: readonly EndingSlide[]) => slides.reduce((s, x) => s + x.ms, 0);

/** Tranh đang hiện ở thời điểm `t` (ms); hết cảnh → -1. */
export function slideAt(slides: readonly EndingSlide[], t: number): number {
  return slides.findIndex((s) => t >= s.at && t < s.at + s.ms);
}

/** Phát cảnh TỰ ĐỘNG sau một màn: chỉ trận boss vùng cuối, đã thanh tẩy (cờ boss) và chưa xem (chưa có `mainStoryDone`). */
export function shouldPlayEnding(content: Content, flags: Readonly<Record<string, true>>, levelId: string): boolean {
  if (flags[MAIN_STORY_DONE] || !levelId.startsWith('boss:')) return false;
  const all = bossRegions(content);
  const last = all[all.length - 1];
  return !!last && levelId.slice(5).split('|')[0] === last.id && !!flags[`boss:${last.bossId}`];
}

export type EndingMode = 'auto' | 'replay';
/** Kết cảnh (hết giờ hoặc bấm Bỏ qua — cùng một đường): chỉ lần tự động mới ghi `mainStoryDone`; Xem lại không ghi gì. */
export const endingWritesFlag = (mode: EndingMode) => mode === 'auto';
/** Nút "Xem lại" ở album: chỉ hiện khi đã xong tuyến chính. */
export const canReplayEnding = (flags: Readonly<Record<string, true>>) => !!flags[MAIN_STORY_DONE];
