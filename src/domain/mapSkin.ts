// US-090: bộ map (chỉ đổi hình). Cờ nhân vật `mapskin:<vùng>:<bộ>` (giá trị true) trong `flags`; Gốc = không có cờ.
import type { Content } from '@/content';
import type { MapSkinDef } from '@/content/schemas';

/** Cờ tính năng bộ map (PD-488: bật khi phát hành). Tắt = game y như 0.8.3. */
export const MAP_SKIN_LIVE = !(globalThis as { __mapSkinOff?: boolean }).__mapSkinOff;

export const SKIN_FLAG = 'mapskin:';
export const skinFlag = (regionId: string, skinId: string) => `${SKIN_FLAG}${regionId}:${skinId}`;

/** Bộ có hình thật (chưa có atlas thì `soon`, ẩn khỏi thẻ và bị bỏ qua khi vẽ). */
export const skinsOfRegion = (content: Pick<Content, 'mapSkins'>, regionId: string): MapSkinDef[] => content.mapSkins.filter((s) => !s.soon && s.regions[regionId]);

export function skinUnlocked(skin: MapSkinDef, flags: Readonly<Record<string, true>>): boolean {
  return !skin.unlock?.flag || flags[skin.unlock.flag] === true;
}

/** Bộ đang dùng của vùng: cờ đầu tiên (theo thứ tự khai báo) hợp lệ + đã mở; không có thì null (Gốc). */
export function activeSkin(content: Pick<Content, 'mapSkins'>, regionId: string, flags: Readonly<Record<string, true>>, live = MAP_SKIN_LIVE): MapSkinDef | null {
  if (!live) return null;
  return skinsOfRegion(content, regionId).find((s) => flags[skinFlag(regionId, s.id)] === true && skinUnlocked(s, flags)) ?? null;
}

/** Atlas bộ không tải được trong phiên này → thẻ ⚠ ở Căn cứ, map dùng Gốc. */
const failed = new Set<string>();
export const markSkinFailed = (regionId: string, skinId: string) => void failed.add(skinFlag(regionId, skinId));
export const skinFailed = (regionId: string, skinId: string) => failed.has(skinFlag(regionId, skinId));
