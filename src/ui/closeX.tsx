// UI-DLG-01: nút [X] dùng chung cho MỌI hộp thoại/bảng phủ — góc trên phải, ≥ 44 px (48), bấm = hành động an toàn (đóng/quay lại, không mất tiến trình).
// Esc và ○ trên tay cầm đi qua useKeyboardNav(onBack) của chính hộp thoại (gamepad ○ = Esc) → mỗi hộp thoại truyền CÙNG hàm cho cả hai.
// Khung cha: `.panel` (hoặc khung có position) — kiểu ở uiShared.css (`.close-x.dlg`).
import type { JSX } from 'preact';

export function CloseX({ onClose, label = 'Đóng', testid = 'dlg-close', autofocus = false }: { onClose: () => void; label?: string; testid?: string; autofocus?: boolean }): JSX.Element {
  return (
    <button type="button" class="btn close-x dlg" data-nav data-autofocus={autofocus ? true : undefined} data-testid={testid} aria-label={label} title={label} onClick={onClose}>
      <span aria-hidden="true">✖</span>
    </button>
  );
}

/** Dòng phản hồi "đang chờ / đang tải" dưới hộp thoại: icon trước, chữ ngắn (bé chưa biết đọc). */
export function DlgWait({ icon = '⏳', text }: { icon?: string; text: string }): JSX.Element {
  return (
    <div class="dlg-wait" data-testid="dlg-wait" role="status" aria-live="polite">
      <span class="dlg-wait-ico" aria-hidden="true">{icon}</span> {text}
    </div>
  );
}
