/**
 * AC-103G-57-3, 57-4: ngăn chi tiết phủ bên phải (`.drawer-host > .detail-col.drawer`). Chỉ phần tử bị nó che mới bị bỏ khỏi
 * danh sách phím / tay cầm; phần còn thấy vẫn chạm và đi tới được, lưới không xếp lại.
 * Đo mép trái của ngăn từ mép phải khung chứ không từ vị trí ngăn: lúc đang trượt vào (`sheet-in`) vị trí còn lệch.
 */
export function underDrawer(el: Element): boolean {
  const host = el.closest('.drawer-host');
  const drawer = host?.querySelector(':scope > .detail-col.drawer');
  if (!host || !drawer || drawer.contains(el)) return false;
  // Che một phần cũng tính là che (+1 px cho sai số làm tròn khi phóng giao diện).
  return el.getBoundingClientRect().right > host.getBoundingClientRect().right - drawer.getBoundingClientRect().width + 1;
}
