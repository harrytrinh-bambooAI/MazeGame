// Tên chìa theo vùng (PD-408; nguồn Docs/product/M4-REGIONS.md dòng đạo cụ từng vùng). Chỉ đổi TÊN chìa, phần còn lại của câu
// giữ nguyên ("còn N cửa · có N chìa"). Dùng chung cho sim (mục tiêu) và giao diện (lời nhắc cửa khóa, toast nhặt chìa).

const KEYS: Record<string, string> = {
  forest: 'chìa khóa hình lá',
  crystal_mine: 'chìa khóa pha lê',
  mist_swamp: 'chìa khóa van',
  gear_citadel: 'chìa khóa dây cót',
  sun_moon_castle: 'chìa khóa mặt trời',
};

/** Tên chìa của vùng (vùng lạ → "chìa khóa"). */
export const regionKeyName = (regionId: string | null | undefined): string => KEYS[regionId ?? ''] ?? 'chìa khóa';
