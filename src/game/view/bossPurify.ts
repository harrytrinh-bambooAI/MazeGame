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
  return `THANH TẨY! ${name} đã được cứu.`;
}
