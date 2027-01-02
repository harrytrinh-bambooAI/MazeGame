// Lớp DOM của HUD đứng ngay TRƯỚC #ui (không z-index): mọi cửa sổ DOM luôn nằm trên, vẫn trên canvas và cần ảo (K-260101-225, -250).
export function underUi(el: HTMLElement): void {
  const ui = document.getElementById('ui');
  if (ui) ui.before(el);
  else document.body.append(el);
}
