import type { Content } from '@/content';
import { activeSkin, MAP_SKIN_LIVE } from '@/domain/mapSkin';

/** Nhóm tile của vùng theo bộ map đã chọn; mọi trường hợp lỗi/khoá/cờ tắt → Gốc `tiles_<vùng>`. */
export function tileGroupFor(content: Pick<Content, 'mapSkins'>, regionId: string, flags: Readonly<Record<string, true>>, live = MAP_SKIN_LIVE): string {
  return activeSkin(content, regionId, flags, live)?.regions[regionId]?.tileset ?? `tiles_${regionId}`;
}
