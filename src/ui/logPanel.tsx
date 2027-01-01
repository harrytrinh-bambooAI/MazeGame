// "Nhật ký chơi" trong Cài đặt: bật/tắt ghi, xuất file NDJSON (Blob, chạy offline), xóa. Chỉ lưu trên máy, không gửi đi đâu.
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { downloadText } from '@/app/logSinks';
import { APP_VERSION } from '@/app/version';
import { useStore } from './hooks';

export async function exportSessionLog(app: App): Promise<number> {
  app.logs.log.flush();
  const text = await app.logs.exportText();
  if (!text) return 0;
  const d = new Date().toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-');
  downloadText(`me-cung-anh-sang-nhat-ky-${APP_VERSION}-${d}.ndjson`, text);
  return text.split('\n').length - 1;
}

export function SessionLogPanel({ app }: { app: App }) {
  const on = useStore(app.store, (s) => s.settings.diagLog);
  const [msg, setMsg] = useState('');
  const [st, setSt] = useState({ bytes: 0, sessions: 0 });
  const refresh = () => void app.logs.stats().then(setSt);
  useEffect(refresh, []);
  return (
    <details class="playtest" data-testid="sessionlog-panel">
      <summary data-nav>Nhật ký chơi (cho nhóm làm game)</summary>
      <p class="muted small">
        Ghi lại vị trí, đòn đánh, sát thương, quái, cửa hàng, nhiệm vụ… để tìm lỗi. Chỉ lưu trên máy này (tối đa ~20 MB, vài lượt gần nhất), không gửi đi đâu, không có thông tin cá nhân ngoài tên nhân vật.
        {app.logs.dev ? ' Bản dev luôn bật và ghi cả vào thư mục logs/.' : ' Mặc định tắt cho máy nhẹ; bật khi cần báo lỗi.'}
      </p>
      <label class="row setting">
        <span class="grow">Ghi nhật ký chơi</span>
        <input type="checkbox" data-nav data-testid="sessionlog-toggle" checked={on || app.logs.dev} disabled={app.logs.dev} onChange={(e) => app.updateSettings({ diagLog: (e.target as HTMLInputElement).checked })} />
      </label>
      <p class="muted small" data-testid="sessionlog-stats">
        Đang lưu: {st.sessions} lượt · {(st.bytes / 1024 / 1024).toFixed(2).replace('.', ',')} MB
      </p>
      <div class="row">
        <button
          class="btn ghost"
          data-nav
          data-testid="sessionlog-export"
          onClick={async () => {
            const n = await exportSessionLog(app);
            setMsg(n ? `Đã xuất ${n} dòng.` : 'Chưa có nhật ký nào.');
            refresh();
          }}
        >
          Xuất nhật ký
        </button>
        <button
          class="btn ghost"
          data-nav
          data-testid="sessionlog-clear"
          onClick={async () => {
            await app.logs.clear();
            setMsg('Đã xóa nhật ký.');
            refresh();
          }}
        >
          Xóa nhật ký
        </button>
      </div>
      {msg && <p class="muted small">{msg}</p>}
    </details>
  );
}
