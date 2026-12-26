// IN-08: "Màn N · Cấp a–b" — số màn (thứ tự vùng) đang đi + khoảng cấp (cấp 1–10, 11–20…) của vùng. Dùng lại dữ liệu vùng sẵn có.
import type { Content } from '@/content';

type Reg = { index: number; levelRange: readonly [number, number] | null | undefined };

export const mapBadge = (r: Reg): string => (r.levelRange ? `Màn ${r.index} · Cấp ${r.levelRange[0]}–${r.levelRange[1]}` : '');

/** Vùng của màn đang chơi (gen:/boss:/màn làm sẵn); làng hoặc không rõ → null. */
export function playingRegion(content: Content, levelId: string | null | undefined) {
  const id = levelId ?? '';
  const m = /^(?:gen|boss):([a-z0-9_]+)/.exec(id);
  const r = content.regionById.get(m?.[1] ?? content.levels.get(id)?.regionId ?? '');
  return r?.levelRange ? r : null;
}
