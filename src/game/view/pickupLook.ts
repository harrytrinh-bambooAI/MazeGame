// Hình vật nhặt trên map (K-251227-192): sim chỉ có một loại spawn 'supply' cho mọi bước "nhặt" + nhiệm vụ "Thu hồi vật tư".
// Lớp hình tra câu mục tiêu của bước → khung riêng trong atlas props_quest (art/src/props_pickups.mjs). Không đổi sim/golden.

/** Từ khoá trong câu mục tiêu → khung (thứ tự quan trọng: "bản ghi" trước "bản vẽ"). */
const RULES: [RegExp, string][] = [
  [/chìa/, 'pickup_key'],
  [/bảng chỉ đường/, 'pickup_sign'],
  [/bản ghi|bản đo/, 'pickup_record'],
  [/sơ đồ|bản vẽ|bản thiết kế|bản rèn/, 'pickup_blueprint'],
  [/bánh xe/, 'pickup_wheel'],
  [/lá thư/, 'pickup_letter'],
  [/kiện hàng/, 'pickup_parcel'],
  [/ngọc/, 'pickup_gem'],
  [/vật liệu/, 'pickup_material'],
  [/bộ phận|chi tiết/, 'pickup_part'],
];

export const REGION_CRATE: Record<string, string> = {
  forest: 'supply_crate_forest',
  crystal_mine: 'supply_crate_crystal_mine',
  mist_swamp: 'supply_crate_mist_swamp',
  gear_citadel: 'supply_crate_gear_citadel',
  sun_moon_castle: 'supply_crate_sun_moon_castle',
};

/** Khung cho vật nhặt của bước có câu mục tiêu `goal` ở vùng `regionId`; còn lại (vật tư) = thùng theo vùng. */
export function pickupFrame(goal: string | undefined, regionId: string): string {
  const s = (goal ?? '').normalize('NFC').toLowerCase();
  for (const [re, frame] of RULES) if (re.test(s)) return frame;
  return REGION_CRATE[regionId] ?? 'supply_crate';
}
