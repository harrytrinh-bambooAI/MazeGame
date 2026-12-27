// Bộ atlas dùng chung cho Phaser + icon DOM + sprite DOM (IN-53): @2x khi điện thoại dpr ≥ 1,5 HOẶC khung game bị phóng ≥ 1,5×
// (máy tính dpr 1 cửa sổ Full HD: canvas 1280×720 CSS-phóng 1,5× thì mờ). Cùng công thức khung logic với src/game/viewport.ts.
function pick(): '1' | '2' {
  const dpr = window.devicePixelRatio ?? 1;
  if (dpr >= 1.5) return '2';
  const lw = Math.max(window.innerWidth, window.innerHeight);
  const lh = Math.min(window.innerWidth, window.innerHeight);
  const w = Math.max(1280, Math.min(1680, (720 * lw) / lh));
  return (Math.min(lh, (lw * 720) / w) * dpr) / 720 >= 1.5 ? '2' : '1';
}
export const ATLAS_RES: '1' | '2' = pick();
