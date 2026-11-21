// Font đóng gói kèm game (E17, chơi offline): không tải từ Google Fonts. Mỗi trọng lượng chia theo unicode-range,
// trình duyệt chỉ tải phần cần (latin + vietnamese).
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/700.css';
import '@fontsource/be-vietnam-pro/800.css';

/** Chờ font sẵn sàng trước khi Phaser vẽ chữ (canvas không tự vẽ lại khi font tải xong). Tối đa 2 s. */
export async function fontsReady(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  const want = ["800 16px 'Baloo 2'", "700 16px 'Baloo 2'", "400 16px 'Be Vietnam Pro'", "800 16px 'Be Vietnam Pro'"];
  const load = Promise.all(want.map((f) => document.fonts.load(f, 'Mê Cung Ánh Sáng'))).catch(() => undefined);
  await Promise.race([load, new Promise((r) => setTimeout(r, 2000))]);
}
