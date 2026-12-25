// Tiến trình xuyên vùng (US-M4X-04, US-M4X-05): dữ liệu thuần cho Tháp Đèn Trụ ở làng và cấp gợi ý ở màn chọn vùng.
import type { Content } from '@/content';
import type { CharacterRecord } from '../records';

export interface TowerSegment {
  regionId: string;
  /** Màu cổng vùng (`regions.json › gateColor`). */
  color: string;
  /** Đã hạ boss vùng (cờ `boss:<bossId>`). */
  lit: boolean;
}

/** Tháp Đèn Trụ: một đoạn cho mỗi vùng có quái (theo thứ tự vùng); đoạn sáng = vùng đã hạ boss. */
export function towerSegments(content: Pick<Content, 'regions'>, flags: CharacterRecord['flags']): TowerSegment[] {
  return [...content.regions]
    .filter((r) => r.levelRange && r.bossId)
    .sort((a, b) => a.index - b.index)
    .map((r) => ({ regionId: r.id, color: r.gateColor, lit: !!flags[`boss:${r.bossId}`] }));
}

export interface RegionLevelHint {
  /** "11–20" (gạch nối dài). */
  range: string;
  /** Bé thấp hơn cấp gợi ý: chỉ nhắc nhẹ, KHÔNG khóa (cấp vùng = khuyến nghị). */
  below: boolean;
}

/** Cấp gợi ý của vùng; null nếu vùng không có quái (làng). Không bao giờ chặn vào vùng. */
export function regionLevelHint(region: { levelRange: readonly [number, number] | null | undefined }, level: number): RegionLevelHint | null {
  const lr = region.levelRange;
  if (!lr) return null;
  return { range: `${lr[0]}–${lr[1]}`, below: level < lr[0] };
}
