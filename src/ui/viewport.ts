// Khung nhìn trên máy cảm ứng: bàn phím ảo không che ô nhập, chặn zoom/cuộn trang/menu giữ lâu.
export function installViewport() {
  const root = document.documentElement;
  const vv = window.visualViewport;
  // D11: iPad/web dùng bố cục điện thoại ngang phóng theo cạnh ngắn: Z = cạnh ngắn / 430 (khung logic ≥ 860 rộng như điện thoại lớn); điện thoại Z = 1.
  const zoom = () => {
    const a = Math.max(window.innerWidth, window.innerHeight);
    const b = Math.min(window.innerWidth, window.innerHeight);
    root.style.setProperty('--ui-z', String(Math.round(Math.max(1, Math.min(b / 430, a / 860)) * 100) / 100));
  };
  zoom();
  window.addEventListener('resize', zoom);
  const sync = () => {
    if (!vv) return;
    // Bàn phím ảo = viewport nhìn thấy thấp hơn cửa sổ đáng kể → co khung giao diện theo phần nhìn thấy.
    const keyboard = window.innerHeight - vv.height > 120;
    if (keyboard) {
      // K-260101-43: #ui có zoom --ui-z nên độ dài đặt cho nó bị nhân lên; chia lại để khung đúng bằng phần còn thấy (iPad).
      const z = Number(root.style.getPropertyValue('--ui-z')) || 1;
      root.style.setProperty('--vv-top', `${vv.offsetTop / z}px`);
      root.style.setProperty('--vv-h', `${vv.height / z}px`);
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
