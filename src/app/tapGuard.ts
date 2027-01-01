// K-251231-905: cú chạm mở (hoặc đóng) một màn không được bấm luôn vào thứ vừa hiện dưới ngón tay.
// Nút cảm ứng làm việc ngay lúc pointerdown, còn `click` của cùng cú chạm đó tới sau và rơi vào phần tử đang nằm ở chỗ ấy.
// Chặn đúng cú `click` đó: đích bấm không dính gì tới nơi ngón đặt xuống, và nơi ấy là mặt game hoặc đã biến mất.
export function installTapGuard(win: Pick<Window, 'addEventListener'> = window): void {
  let down: Element | null = null;
  let button: Element | null = null; // nút chứa nơi đặt ngón, nhớ ngay lúc đó vì vẽ lại là mất đường lên cha
  let testId: string | null | undefined;
  const buttonOf = (el: Element | null) => el?.closest?.('button,[role="button"]') ?? null;
  win.addEventListener(
    'pointerdown',
    (e) => {
      const p = e as PointerEvent;
      if (!p.isPrimary) return;
      down = p.pointerType === 'mouse' ? null : (p.target as Element);
      button = buttonOf(down);
      testId = button?.getAttribute('data-testid');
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
      // Z3: nút (hoặc hình trong nút) bị vẽ lại lúc ngón còn giữ → vẫn là nút đó (cùng phần tử hoặc cùng data-testid).
      const hit = buttonOf(to as Element);
      if (hit && (hit === button || (testId && hit.getAttribute('data-testid') === testId))) return;
      const gone = !from.isConnected || !from.getClientRects().length || getComputedStyle(from).visibility === 'hidden';
      if (!gone && !from.closest('.touch-controls, canvas')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
}
