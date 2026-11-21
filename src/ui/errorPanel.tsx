// Bảng "Nhật ký lỗi" trong Cài đặt: xem / sao chép / tải về / xóa. Chỉ lưu trên máy, không gửi đi đâu.
import { useState } from 'preact/hooks';
import { errorLog } from '@/app/errors';
import { APP_VERSION } from '@/app/version';

function download(text: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = `me-cung-anh-sang-nhat-ky-loi-${APP_VERSION}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Sao chép được cả khi không có navigator.clipboard (http, WebView cũ): chọn ô văn bản + execCommand, cuối cùng tải file. */
async function copyText(text: string, area: HTMLTextAreaElement | null): Promise<'clipboard' | 'selected' | 'download'> {
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return 'clipboard';
    }
  } catch {
    /* thử đường khác */
  }
  try {
    if (area) {
      area.focus();
      area.select();
      if (document.execCommand('copy')) return 'selected';
    }
  } catch {
    /* thử đường khác */
  }
  download(text);
  return 'download';
}

export function ErrorLogPanel() {
  const [, force] = useState(0);
  const [msg, setMsg] = useState('');
  const [area, setArea] = useState<HTMLTextAreaElement | null>(null);
  const list = errorLog.list();
  const text = errorLog.toJson();
  return (
    <details class="playtest" data-testid="errorlog">
      <summary data-nav data-testid="errorlog-open">
        Nhật ký lỗi ({list.length})
      </summary>
      <p class="muted small">Chỉ lưu trên máy này (tối đa 50 mục), không gửi đi đâu và không có tên người chơi. Nếu game gặp trục trặc, phụ huynh có thể sao chép gửi cho nhóm làm game.</p>
      <p class="muted small">Phiên bản: {APP_VERSION}</p>
      {list.length === 0 ? (
        <p class="muted small" data-testid="errorlog-empty">Chưa có lỗi nào.</p>
      ) : (
        <ul class="stats-list" data-testid="errorlog-list">
          {list
            .slice(-8)
            .reverse()
            .map((e, i) => (
              <li key={i}>
                <span>
                  {e.t.slice(11, 19)} · {e.screen}
                </span>
                <b>{e.msg.slice(0, 90)}</b>
              </li>
            ))}
        </ul>
      )}
      <textarea
        ref={setArea}
        readOnly
        rows={4}
        value={text}
        aria-label="Nội dung nhật ký lỗi"
        style="width:100%;font:12px monospace"
        onFocus={(e) => (e.target as HTMLTextAreaElement).select()}
      />
      <div class="row">
        <button
          class="btn ghost"
          data-nav
          data-testid="errorlog-copy"
          onClick={async () => setMsg({ clipboard: 'Đã sao chép.', selected: 'Đã sao chép.', download: 'Không sao chép được — đã tải file về.' }[await copyText(text, area)])}
        >
          Sao chép
        </button>
        <button class="btn ghost" data-nav data-testid="errorlog-download" onClick={() => download(text)}>
          Tải về .json
        </button>
        <button class="btn ghost" data-nav data-testid="errorlog-clear" onClick={() => (errorLog.clear(), setMsg('Đã xóa.'), force((n) => n + 1))}>
          Xóa
        </button>
      </div>
      {msg && <p class="muted small" role="status">{msg}</p>}
    </details>
  );
}
