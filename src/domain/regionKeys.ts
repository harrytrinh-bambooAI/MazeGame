// Tên chìa theo vùng (Docs/product/M4-REGIONS.md, mục "Ô gạch & đạo cụ" từng vùng). Dùng chung cho sim (mục tiêu) và giao diện
// (lời nhắc cửa khóa, toast nhặt chìa) để chữ khớp hình chìa của vùng (BUG-A-06 / H-03).

const KEYS: Record<string, { name: string; unit: string }> = {
  forest: { name: 'chìa khóa hình lá', unit: 'chìa' },
  crystal_mine: { name: 'chìa pha lê', unit: 'chìa' },
  mist_swamp: { name: 'chìa van', unit: 'chìa' },
  gear_citadel: { name: 'thẻ bánh răng', unit: 'thẻ' },
  sun_moon_castle: { name: 'chìa mặt trời', unit: 'chìa' },
};

/** Tên chìa của vùng (vùng lạ → "chìa khóa"). */
export const regionKeyName = (regionId: string | null | undefined): string => KEYS[regionId ?? '']?.name ?? 'chìa khóa';
/** Đơn vị đếm chìa của vùng ("chìa" / "thẻ"). */
export const regionKeyUnit = (regionId: string | null | undefined): string => KEYS[regionId ?? '']?.unit ?? 'chìa';
