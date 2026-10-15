// Cài đặt (E14): âm thanh, cỡ chữ, giảm chuyển động, đánh lặp, đổi phím, nhắc nghỉ. Thao tác bằng bàn phím.
import { useCallback, useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { useKeyboardNav, useStore } from './hooks';

const ACTIONS: { id: string; name: string; def: string[] }[] = [
  { id: 'up', name: 'Đi lên', def: ['W', 'UP'] },
  { id: 'down', name: 'Đi xuống', def: ['S', 'DOWN'] },
  { id: 'left', name: 'Sang trái', def: ['A', 'LEFT'] },
  { id: 'right', name: 'Sang phải', def: ['D', 'RIGHT'] },
  { id: 'attack', name: 'Đánh thường', def: ['J'] },
  { id: 'skillK', name: 'Kỹ năng K', def: ['K'] },
  { id: 'interact', name: 'Tương tác', def: ['E'] },
  { id: 'potion', name: 'Bình máu', def: ['H'] },
  { id: 'bag', name: 'Balo', def: ['TAB'] },
];

/** Tên phím Phaser từ KeyboardEvent.code. */
function phaserKey(e: KeyboardEvent): string {
  if (e.code.startsWith('Key')) return e.code.slice(3);
  if (e.code.startsWith('Digit')) return ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'][Number(e.code.slice(5))]!;
  const map: Record<string, string> = { ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Space: 'SPACE', Tab: 'TAB', ShiftLeft: 'SHIFT', Enter: 'ENTER' };
  return map[e.code] ?? e.code.toUpperCase();
}

export function SettingsScreen({ app }: { app: App }) {
  const s = useStore(app.store, (st) => st.settings);
  const back = useCallback(() => app.closeSettings(), [app]);
  const ref = useKeyboardNav(back);
  const [rebinding, setRebinding] = useState<string | null>(null);
  useEffect(() => {
    if (!rebinding) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key !== 'Escape') app.updateSettings({ bindings: { ...s.bindings, [rebinding]: [phaserKey(e)] } });
      setRebinding(null);
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [rebinding]);
  const slider = (label: string, value: number, set: (v: number) => void, min = 0, max = 1, step = 0.1) => (
    <label class="row setting">
      <span class="grow">{label}</span>
      <input type="range" data-nav min={min} max={max} step={step} value={value} onInput={(e) => set(Number((e.target as HTMLInputElement).value))} />
      <b>{Math.round(value * 100)}%</b>
    </label>
  );
  const toggle = (label: string, value: boolean, set: (v: boolean) => void, note?: string) => (
    <label class="row setting">
      <span class="grow">
        {label}
        {note && <small class="muted"> — {note}</small>}
      </span>
      <input type="checkbox" data-nav checked={value} onChange={() => set(!value)} />
    </label>
  );
  return (
    <div class="overlay center dim" ref={ref}>
      <div class="panel wide settings">
        <div class="eyebrow">Cài đặt</div>
        <h2>Tùy chỉnh cho bạn</h2>
        <div class="settings-grid">
          <section>
            <h3>Âm thanh</h3>
            {slider('Nhạc', s.musicVolume, (v) => app.updateSettings({ musicVolume: v }))}
            {slider('Hiệu ứng', s.sfxVolume, (v) => app.updateSettings({ sfxVolume: v }))}
            {toggle('Tắt tiếng', s.muted, (v) => app.updateSettings({ muted: v }))}
            <h3>Hiển thị & hỗ trợ</h3>
            {slider('Cỡ chữ', s.textScale, (v) => app.updateSettings({ textScale: v }), 0.9, 1.5, 0.1)}
            {toggle('Giảm chuyển động', s.reduceMotion, (v) => app.updateSettings({ reduceMotion: v }), 'tắt rung màn hình')}
            {toggle('Giữ J để đánh liên tục', s.holdToAttack, (v) => app.updateSettings({ holdToAttack: v }))}
            <label class="row setting">
              <span class="grow">
                Nhắc nghỉ <small class="muted">— do phụ huynh đặt</small>
              </span>
              <select data-nav value={s.breakReminderMin} onChange={(e) => app.updateSettings({ breakReminderMin: Number((e.target as HTMLSelectElement).value) })}>
                <option value={0}>Tắt</option>
                <option value={20}>Sau 20 phút</option>
                <option value={30}>Sau 30 phút</option>
                <option value={45}>Sau 45 phút</option>
              </select>
            </label>
          </section>
          <section>
            <h3>Phím</h3>
            {ACTIONS.map((a) => (
              <div key={a.id} class="row setting">
                <span class="grow">{a.name}</span>
                <button class="chip" data-nav onClick={() => setRebinding(a.id)}>
                  {rebinding === a.id ? 'Bấm phím mới…' : (s.bindings[a.id] ?? a.def).join(' / ')}
                </button>
              </div>
            ))}
            <button class="btn ghost" data-nav onClick={() => app.updateSettings({ bindings: {} })}>
              Về phím mặc định
            </button>
          </section>
        </div>
        <PlaytestPanel app={app} />
        <button class="btn primary" data-nav data-testid="settings-close" onClick={back}>
          Xong
        </button>
      </div>
    </div>
  );
}

/** Nhật ký chơi thử (phụ huynh / nhóm phát triển): chỉ số cục bộ, xuất JSON để gửi nhóm cân bằng nếu muốn. */
function PlaytestPanel({ app }: { app: App }) {
  const [, force] = useState(0);
  const s = app.telemetry.summary();
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(app.telemetry.data, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'me-cung-anh-sang-choi-thu.json';
    a.click();
  };
  return (
    <details class="playtest">
      <summary data-nav>Thống kê chơi thử (cho phụ huynh)</summary>
      <p class="muted small">Chỉ lưu trên máy này, không gửi đi đâu, không có thông tin cá nhân.</p>
      <ul class="stats-list">
        <li><span>Số lượt chơi / hoàn thành</span><b>{s.runs} / {s.completed}</b></li>
        <li><span>Thời gian TB một mê cung</span><b>{s.avgMinutes.toFixed(1)} phút</b></li>
        <li><span>Bị hạ TB mỗi lượt</span><b>{s.downsPerRun.toFixed(1)}</b></li>
        <li><span>Dùng gợi ý chỉ đường TB mỗi lượt</span><b>{s.hintsPerRun.toFixed(1)}</b></li>
        <li><span>Nhiệm vụ phụ đã xong</span><b>{s.questsDone}</b></li>
        <li><span>Số lần mở cửa hàng</span><b>{s.shopOpens}</b></li>
        <li><span>Món tự bán</span><b>{s.autoSold}</b></li>
      </ul>
      <div class="row">
        <button class="btn ghost" data-nav onClick={exportJson}>Xuất file</button>
        <button class="btn ghost" data-nav onClick={() => (app.telemetry.reset(), force((n) => n + 1))}>Xóa thống kê</button>
      </div>
    </details>
  );
}
