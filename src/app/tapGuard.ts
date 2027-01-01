// K-251231-905: cú chạm mở (hoặc đóng) một màn không được bấm luôn vào thứ vừa hiện dưới ngón tay.
// Nút cảm ứng làm việc ngay lúc pointerdown, còn `click` của cùng cú chạm đó tới sau và rơi vào phần tử đang nằm ở chỗ ấy.
// Chặn đúng cú `click` đó: đích bấm không dính gì tới nơi ngón đặt xuống, và nơi ấy là mặt game hoặc đã biến mất.
export function installTapGuard(win: Pick<Window, 'addEventListener'> = window): void {
  let down: Element | null = null;
  win.addEventListener(
    'pointerdown',
    (e) => {
      const p = e as PointerEvent;
      if (p.isPrimary) down = p.pointerType === 'mouse' ? null : (p.target as Element);
    },
    true,
  );
  win.addEventListener(
    'click',
    (e) => {
      const from = down;
      if (!from || !(e as MouseEvent).detail) return; // phím, tay cầm, el.click(): detail 0
      down = null;
      const to = e.target as Node;
      if (from.contains(to) || to.contains(from)) return;
      const gone = !from.isConnected || !from.getClientRects().length || getComputedStyle(from).visibility === 'hidden';
      if (!gone && !from.closest('.touch-controls, canvas')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
}
