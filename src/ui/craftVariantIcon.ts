// US-M4X-22: icon atlas cho 3 nút biến thể Xưởng (icon trước chữ, cho bé chưa biết đọc).
// Tấn công = kiếm, Chống chịu = khiên (icons_items); Năng lượng = viên năng lượng `mana` (icons_core, chỉ số chính của biến thể).
export interface VariantIcon {
  atlas: string;
  frame: string;
}

export const VARIANT_ICON: Record<string, VariantIcon> = {
  attack: { atlas: 'icons_items', frame: 'sword' },
  defense: { atlas: 'icons_items', frame: 'shield' },
  energy: { atlas: 'icons_core', frame: 'mana' },
};
