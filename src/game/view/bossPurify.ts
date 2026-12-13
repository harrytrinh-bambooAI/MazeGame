// Thanh tẩy boss (US-M4MINE-18): màu vẽ sau khi hạ và lời báo. Thuần hàm, không Phaser — để test được.

export interface PurifyTintSpec {
  tint?: number;
  purifyTint?: number;
}

/** Màu tô cho boss: đã hạ + có `purifyTint` → màu thanh tẩy (cả khi có art riêng); còn sống → `tint` chỉ khi chưa có art. */
export function bossViewTint(spec: PurifyTintSpec, alive: boolean, hasAtlas: boolean): number | null {
  if (!alive && spec.purifyTint !== undefined) return spec.purifyTint;
  return !hasAtlas && spec.tint !== undefined ? spec.tint : null;
}

/** Lời báo khi boss được thanh tẩy (chữ ngắn cho bé). */
export function purifyToast(bossId: string, name: string): string {
  if (bossId === 'moss_bear') return 'THANH TẨY! Gấu Rêu trở lại làm hộ vệ của rừng.';
  if (bossId === 'crystal_crab') return 'THANH TẨY! Cua Xe Khoan sáng xanh trở lại — về làng, cua giúp thợ mỏ đào hầm.';
  if (bossId === 'giant_mushroom') return 'THANH TẨY! Sương tím tan thành đốm sáng, cầu tự nối — về làng, nấm lọc sương cho mọi người.';
  return `THANH TẨY! ${name} đã được cứu.`;
}

/** Hạt nổ lúc thanh tẩy (US-M4SWAMP-18: sương tím bay khỏi mũ nấm tan thành đốm sáng). Rỗng = không thêm hạt. */
export function purifyBursts(bossId: string): { color: number; count: number }[] {
  if (bossId === 'giant_mushroom') return [{ color: 0xb266ff, count: 16 }, { color: 0xfff4c2, count: 24 }, { color: 0xc6ff8a, count: 12 }];
  return [];
}
