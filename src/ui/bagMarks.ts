/** AC-103G-61-3 (PD-1130): mỗi ô / dòng Balo chỉ một dấu ưu tiên ▲ mạnh hơn > dấu bộ > ★. Dấu 🔒 chưa đủ cấp và dấu đồ nghề là trạng thái, không tính. */
export const bagMark = (delta: 'up' | 'same' | 'down' | undefined, set: boolean, star = false): 'up' | 'set' | 'star' | undefined =>
  delta === 'up' ? 'up' : set ? 'set' : star ? 'star' : undefined;
