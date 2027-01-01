// Thông báo nhỏ dựng thẳng bằng DOM (không phụ thuộc Preact/store nên vẫn hiện khi giao diện lỗi). Dùng cho lỗi nặng + "có bản mới".
export function showNotice(id: string, text: string, actionLabel?: string, onAction?: () => void): void {
  try {
    document.getElementById(`notice-${id}`)?.remove();
    const box = document.createElement('div');
    box.id = `notice-${id}`;
    box.setAttribute('role', 'status');
    box.dataset.testid = `notice-${id}`;
    box.style.cssText =
      'position:fixed;left:50%;bottom:max(16px,var(--sa-b,env(safe-area-inset-bottom)));transform:translateX(-50%);z-index:99999;max-width:min(92vw,560px);box-sizing:border-box;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;padding:10px 14px;border-radius:14px;background:#10243a;color:#fff;border:2px solid #ffd84a;font:600 15px/1.3 system-ui,sans-serif;box-shadow:0 6px 24px #0008';
    const span = document.createElement('span');
    span.textContent = text;
    box.append(span);
    if (actionLabel && onAction) {
      const go = document.createElement('button');
      go.textContent = actionLabel;
      go.style.cssText = 'min-height:44px;padding:8px 16px;border-radius:10px;border:0;background:#ffd84a;color:#10243a;font:inherit;cursor:pointer';
      go.onclick = () => onAction();
      box.append(go);
    }
    const close = document.createElement('button');
    close.textContent = '✕';
    close.setAttribute('aria-label', 'Đóng');
    close.style.cssText = 'min-height:44px;min-width:44px;padding:6px 10px;border:0;background:transparent;color:#fff;opacity:.7;text-shadow:0 0 2px #000,0 1px 3px #000,0 0 8px #000c;font:inherit;cursor:pointer';
    close.onclick = () => box.remove();
    box.append(close);
    document.body.appendChild(box);
  } catch {
    /* không dựng được thì thôi */
  }
}
