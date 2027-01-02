// Cài đặt (E14): âm thanh, cỡ chữ, giảm chuyển động, đánh lặp, đổi phím, nhắc nghỉ. Thao tác bằng bàn phím.
import { IdRow } from './accountId';
import { AutosellSettings } from './autosellSettings';
import { ReadAloudRow } from './readAloud';
import { Switch } from './switch';
import './uiShared.css';
import { useCallback, useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Icon } from './icons';
import type { App } from '@/app/App';
import { useKeyboardNav, usePhoneLand, useStore } from './hooks';
import { PadTest } from './padTest';
import { CheatSettings } from './cheats';
import { ConfigPanelButton } from './configPanel';
import { ErrorLogPanel } from './errorPanel';
import { SessionLogPanel } from './logPanel';
import { UpdateRow } from './updateChip';

const ACTIONS: { id: string; name: string; def: string[] }[] = [
  { id: 'up', name: 'Đi lên', def: ['W', 'UP'] },
  { id: 'down', name: 'Đi xuống', def: ['S', 'DOWN'] },
  { id: 'left', name: 'Sang trái', def: ['A', 'LEFT'] },
  { id: 'right', name: 'Sang phải', def: ['D', 'RIGHT'] },
  { id: 'attack', name: 'Đánh thường', def: ['J'] },
  { id: 'skillK', name: 'Kỹ năng K', def: ['K'] },
  { id: 'interact', name: 'Tương tác', def: ['E'] },
  { id: 'potion', name: 'Vật phẩm 1', def: ['H'] },
  { id: 'item2', name: 'Vật phẩm 2', def: ['U'] },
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
  const phone = usePhoneLand();
  const [tab, setTab] = useState<'sound' | 'touch' | 'pad' | 'display' | 'keys' | 'adv'>('sound');
  // Điện thoại ngang: nhãn có biểu tượng, bỏ chú thích dài.
  const L = (ic: string, t: string) => (phone ? `${ic} ${t}` : t);
  const slider = (label: string, value: number, set: (v: number) => void, min = 0, max = 1, step = 0.1, testid?: string) => (
    <label class="row setting">
      <span class="grow">{label}</span>
      <input type="range" data-nav data-testid={testid} aria-label={label} min={min} max={max} step={step} value={value} onInput={(e) => set(Number((e.target as HTMLInputElement).value))} />
      <b>{Math.round(value * 100)}%</b>
    </label>
  );
  const toggle = (label: string, value: boolean, set: (v: boolean) => void, note?: string, testid?: string, lead?: ComponentChildren) => (
    <label class="row setting">
      <span class="grow">
        {lead}{lead && ' '}{label}
        {note && !phone && <small class="muted"> — {note}</small>}
      </span>
      <Switch on={value} onToggle={() => set(!value)} label={label} testid={testid} />
    </label>
  );
  const sound = (
    <>
      {/* Ba bus âm lượng riêng (US-AUD-04): icon luôn đứng trước cho bé chưa biết đọc. */}
      {slider('🎵 Nhạc', s.musicVolume, (v) => app.updateSettings({ musicVolume: v }), 0, 1, 0.1, 'vol-music')}
      {slider('🔔 Hiệu ứng', s.sfxVolume, (v) => app.updateSettings({ sfxVolume: v }), 0, 1, 0.1, 'vol-sfx')}
      {slider('🗣️ Giọng', s.voiceVolume ?? 1, (v) => app.updateSettings({ voiceVolume: v }), 0, 1, 0.1, 'vol-voice')}
      {toggle(L('🎵', 'Bật nhạc'), s.bgmOn !== false, (v) => app.updateSettings({ bgmOn: v }), 'tắt nhạc vẫn nghe hiệu ứng', 'bgm-switch')}
      {toggle(L('🔔', 'Bật hiệu ứng'), s.sfxOn !== false, (v) => app.updateSettings({ sfxOn: v }), 'tiếng đánh, nhặt đồ…', 'sfx-switch')}
      {toggle('Tắt tiếng', s.muted, (v) => app.updateSettings({ muted: v }), undefined, undefined, phone ? <Icon atlas="icons_ui" frame="sound_off" size={22} /> : undefined)}
      <ReadAloudRow app={app} />
      {toggle(L('🔔', 'Nhắc nhiệm vụ'), s.voiceNudge !== false, (v) => app.updateSettings({ voiceNudge: v }), 'đứng yên lâu thì đọc to việc cần làm', 'voice-nudge-switch')}
    </>
  );
  const textRows = (
    <>
      {slider(L('🔠', 'Cỡ chữ'), s.textScale, (v) => app.updateSettings({ textScale: v }), 0.9, 1.5, 0.1)}
      {toggle(L('🌀', 'Giảm chuyển động'), s.reduceMotion, (v) => app.updateSettings({ reduceMotion: v }), 'tắt rung màn hình')}
      {toggle(L('🧥', 'Tự mặc đồ'), s.autoEquip !== false, (v) => app.updateSettings({ autoEquip: v }), 'đồ mới tốt hơn thì tự mặc', 'auto-equip-switch')}
      {toggle(L('📝', 'Chữ đầy đủ ở mục tiêu'), !!s.fullGoalText, (v) => app.updateSettings({ fullGoalText: v }), 'tắt = chỉ hiện hình')}
    </>
  );
  const holdRow = toggle(L('⚔️', 'Giữ J để đánh liên tục'), s.holdToAttack, (v) => app.updateSettings({ holdToAttack: v }));
  const autosellRow = <AutosellSettings app={app} />;
  const touchRows = (
    <>
      <label class="row setting">
        <span class="grow">
          {L('📱', 'Nút cảm ứng')} {!phone && <small class="muted">— cần điều khiển và nút trên màn hình</small>}
        </span>
        <select data-nav data-testid="touch-setting" value={s.touchControls ?? 'auto'} onChange={(e) => app.updateSettings({ touchControls: (e.target as HTMLSelectElement).value as 'auto' | 'on' | 'off' })}>
          <option value="auto">Tự động</option>
          <option value="on">Bật</option>
          <option value="off">Tắt</option>
        </select>
      </label>
      {s.touchControls !== 'off' && (
        <>
          <label class="row setting">
            <span class="grow">{L('🔘', 'Cỡ nút cảm ứng')}</span>
            <select data-nav data-testid="touch-size" value={s.touchSize ?? 'M'} onChange={(e) => app.updateSettings({ touchSize: (e.target as HTMLSelectElement).value as 'S' | 'M' | 'L' })}>
              <option value="S">Nhỏ</option>
              <option value="M">Vừa</option>
              <option value="L">Lớn</option>
            </select>
          </label>
          {slider(L('👻', 'Độ đậm nút'), s.touchOpacity ?? 0.85, (v) => app.updateSettings({ touchOpacity: v }), 0.4, 1, 0.05)}
          {toggle(L('🤚', 'Tay trái'), s.touchLefty ?? false, (v) => app.updateSettings({ touchLefty: v }), 'cần điều khiển bên phải, nút đánh bên trái')}
        </>
      )}
    </>
  );
  const hapticsRow = toggle(L('📳', 'Rung khi chạm'), s.haptics ?? true, (v) => app.updateSettings({ haptics: v }), 'rung nhẹ khi bị đánh / dùng kỹ năng (nếu máy hỗ trợ)');
  const fsRow = document.fullscreenEnabled && (
    <button class="btn ghost" data-nav onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}))}>
      {phone ? '⛶ Toàn màn hình' : 'Bật / tắt toàn màn hình'}
    </button>
  );
  const breakRow = (
    <label class="row setting">
      <span class="grow">
        {L('⏰', 'Nhắc nghỉ')} {!phone && <small class="muted">— do phụ huynh đặt</small>}
      </span>
      <select data-nav value={s.breakReminderMin} onChange={(e) => app.updateSettings({ breakReminderMin: Number((e.target as HTMLSelectElement).value) })}>
        <option value={0}>Tắt</option>
        <option value={20}>Sau 20 phút</option>
        <option value={30}>Sau 30 phút</option>
        <option value={45}>Sau 45 phút</option>
      </select>
    </label>
  );
  const keys = (
    <>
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
    </>
  );
  const adv = (
    <>
      <PlaytestPanel app={app} />
      <CheatSettings app={app} />
      <ConfigPanelButton app={app} />
      <ErrorLogPanel />
      <SessionLogPanel app={app} />
      <UpdateRow app={app} />
    </>
  );
  const close = (
    <button class="btn close-x inbar" data-nav data-testid="settings-close" aria-label="Đóng" onClick={back}>
      ✖
    </button>
  );
  if (phone) {
    const TABS = [
      ['sound', <Icon atlas="icons_ui" frame="sound_on" size={22} />, 'Âm thanh'],
      ['touch', '📱', 'Cảm ứng'],
      ['pad', '🎮', 'Tay cầm'],
      ['display', '👁', 'Hiển thị'],
      ['keys', '⌨️', 'Phím'],
      ['adv', '🛠', 'Phụ huynh'],
    ] as const;
    return (
      <div class="overlay center dim" ref={ref}>
        <div class="panel wide settings settings-phone">
          <div class="settings-bar">
            <h2><Icon atlas="icons_ui" frame="settings" size={32} /></h2>
            <div class="settings-tabs" role="tablist">
              {TABS.map(([id, ic, name]) => (
                <button key={id} role="tab" aria-selected={tab === id} aria-label={name} title={name} class={`chip tab-ico ${tab === id ? 'selected' : ''}`} data-nav data-testid={`settings-tab-${id}`} onClick={() => setTab(id)}>
                  {ic}
                </button>
              ))}
            </div>
            {close}
          </div>
          <div class={`settings-pane ${tab}`}>
            {tab === 'sound' && (
              <>
                {sound}
                <IdRow app={app} />
              </>
            )}
            {tab === 'touch' && (
              <>
                {touchRows}
                {hapticsRow}
                {holdRow}
                {autosellRow}
              </>
            )}
            {tab === 'pad' && <PadTest app={app} phone />}
            {tab === 'display' && (
              <>
                {textRows}
                {breakRow}
                {fsRow}
              </>
            )}
            {tab === 'keys' && keys}
            {tab === 'adv' && adv}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div class="overlay center dim" ref={ref}>
      <div class="panel wide settings">
        <div class="eyebrow">Cài đặt</div>
        <h2>Tùy chỉnh cho bạn</h2>
        <div class="settings-grid">
          <section>
            <h3>Âm thanh</h3>
            {sound}
            <h3>Hiển thị & hỗ trợ</h3>
            {textRows}
            {holdRow}
            {autosellRow}
            {touchRows}
            {hapticsRow}
            {fsRow}
            {breakRow}
          </section>
          <section>
            <h3>Phím</h3>
            {keys}
            <h3>🎮 Tay cầm</h3>
            <PadTest app={app} phone={false} />
          </section>
        </div>
        <IdRow app={app} />
        {adv}
        {close}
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
        <li><span>Thời gian TB một mê cung</span><b>{s.avgMinutes.toFixed(1).replace('.', ',')} phút</b></li>
        <li><span>Bị hạ TB mỗi lượt</span><b>{s.downsPerRun.toFixed(1).replace('.', ',')}</b></li>
        <li><span>Dùng gợi ý chỉ đường TB mỗi lượt</span><b>{s.hintsPerRun.toFixed(1).replace('.', ',')}</b></li>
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
