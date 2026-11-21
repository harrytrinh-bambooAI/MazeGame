// Khung nhìn trên máy cảm ứng: bàn phím ảo không che ô nhập, chặn zoom/cuộn trang/menu giữ lâu.
export function installViewport() {
  const root = document.documentElement;
  const vv = window.visualViewport;
  const sync = () => {
    if (!vv) return;
    // Bàn phím ảo = viewport nhìn thấy thấp hơn cửa sổ đáng kể → co khung giao diện theo phần nhìn thấy.
    const keyboard = window.innerHeight - vv.height > 120;
    if (keyboard) {
      root.style.setProperty('--vv-top', `${vv.offsetTop}px`);
      root.style.setProperty('--vv-h', `${vv.height}px`);
    } else {
      root.style.removeProperty('--vv-top');
      root.style.removeProperty('--vv-h');
    }
  };
  vv?.addEventListener('resize', () => {
    sync();
    const a = document.activeElement as HTMLElement | null;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) setTimeout(() => a.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
  });
  vv?.addEventListener('scroll', sync);
  document.addEventListener('focusin', (e) => {
    const t = e.target as HTMLElement;
    if (/^(INPUT|TEXTAREA)$/.test(t.tagName)) setTimeout(() => t.scrollIntoView({ block: 'center', behavior: 'smooth' }), 350);
  });
  // iOS Safari bỏ qua user-scalable=no: chặn cử chỉ chụm phóng to (chạm đúp đã chặn bằng touch-action: manipulation).
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => {
    if (!(e.target as HTMLElement).closest?.('input,textarea')) e.preventDefault();
  });
}
