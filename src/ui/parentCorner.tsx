// Góc phụ huynh (từ menu Tạm dừng, nút 🔒): cổng câu hỏi tính nhẩm → thời gian chơi 7 ngày, nhắc nghỉ, mặc định Đọc to.
import { useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { voiceMegabytes, voicePack } from '@/app/voiceOffline';
import { gateQuestion, lastDays, minutesOf, type GateQuestion } from '@/app/parentTime';
import { useKeyboardNav, useStore } from './hooks';
import './wave1b.css';
import './parentVoice.css';

const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const BREAKS = [0, 20, 30, 45];

export function ParentCorner({ app }: { app: App }) {
  const open = useStore(app.store, (s) => s.parentOpen);
  if (!open) return null;
  return <ParentBody app={app} />;
}

export function Gate({ onPass, onClose }: { onPass: () => void; onClose: () => void }) {
  const [q, setQ] = useState<GateQuestion>(() => gateQuestion(Math.random));
  const [txt, setTxt] = useState('');
  const [wrong, setWrong] = useState(0);
  const press = (d: string) => setTxt((t) => (t.length < 3 ? t + d : t));
  const ok = () => {
    if (Number(txt) === q.answer && txt !== '') return onPass();
    setWrong((n) => n + 1);
    setTxt('');
    setQ(gateQuestion(Math.random));
  };
  return (
    <div class="pc-gate" data-testid="parent-gate">
      <div class="pc-q">
        <div class="pc-lock" aria-hidden="true">🔒</div>
        <div class="pc-qtext" data-testid="parent-question" data-answer={q.answer}>{q.text} = ?</div>
        <div key={wrong} class={`pc-ans${wrong ? ' shake' : ''}`} data-testid="parent-answer" aria-live="polite">{txt || '·'}</div>
      </div>
      <div class="pc-pad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} class="btn ghost pc-key" data-nav data-testid={`gate-${d}`} onClick={() => press(d)}>{d}</button>
        ))}
        <button class="btn ghost pc-key" data-nav aria-label="Xóa" data-testid="gate-del" onClick={() => setTxt((t) => t.slice(0, -1))}>⌫</button>
        <button class="btn ghost pc-key" data-nav data-testid="gate-0" onClick={() => press('0')}>0</button>
        <button class="btn primary pc-key" data-nav aria-label="Xong" data-testid="gate-ok" onClick={ok}>✔</button>
      </div>
      <button class="btn ghost pc-x" data-nav aria-label="Đóng" data-testid="parent-close" onClick={onClose}>✖</button>
    </div>
  );
}

/** 🔊⬇ Giọng đọc offline: tải trọn bộ giọng vào cache để chơi không mạng vẫn nghe giọng Google. Ẩn khi không có service worker. */
function VoiceOffline() {
  const pack = voicePack();
  const [st, setSt] = useState(pack.state);
  useEffect(() => {
    const off = pack.onChange(() => setSt({ ...pack.state }));
    void pack.refresh();
    return off;
  }, []);
  if (st.phase === 'unavailable') return null;
  const { phase, done, total } = st;
  const busy = phase === 'downloading';
  const ready = phase === 'ready';
  const mb = total ? `${voiceMegabytes(total)} MB` : '';
  const label = ready ? '✅ Đã sẵn sàng offline' : busy ? `${done}/${total}` : phase === 'paused' ? `📵 ⏯ ${done}/${total}` : phase === 'stale' ? `🔄 ⬇ ${mb}` : done > 0 ? `⬇ ${done}/${total}` : `⬇ ${mb}`;
  return (
    <div class="pc-row pc-voice" data-testid="voice-pack" data-phase={phase} data-done={done} data-total={total}>
      <span class="pc-ico" aria-hidden="true">🔊</span>
      <button class={`chip pc-chip wide${ready ? ' on' : ''}`} data-nav aria-label="Tải giọng đọc để nghe khi không có mạng" disabled={busy || ready} data-testid="voice-download" onClick={() => void pack.download()}>
        {label}
      </button>
      {(ready || done > 0) && !busy && (
        <button class="chip pc-chip" data-nav aria-label="Xóa giọng đã tải" data-testid="voice-remove" onClick={() => void pack.remove()}>🗑</button>
      )}
      {busy && (
        <div class="pc-prog" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} data-testid="voice-progress">
          <span style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
        </div>
      )}
    </div>
  );
}

function ParentBody({ app }: { app: App }) {
  const [pass, setPass] = useState(false);
  const s = useStore(app.store, (st) => st.settings);
  const ref = useKeyboardNav(() => app.closeParent());
  const days = lastDays(s.playLog, Date.now());
  const max = Math.max(30 * 60_000, ...days.map((d) => d.ms));
  return (
    <div class="overlay center dim pc-veil" ref={ref} style={{ zIndex: 30 }}>
      <div class="panel pc-panel" role="dialog" aria-label="Góc phụ huynh" data-testid="parent-corner">
        {!pass ? (
          <Gate onPass={() => setPass(true)} onClose={() => app.closeParent()} />
        ) : (
          <div class="pc-main" data-testid="parent-content">
            <div class="pc-left">
            <div class="pc-chart" aria-label="Phút chơi 7 ngày gần nhất">
              <div class="pc-bars">
                {days.map((d, i) => (
                  <div key={d.day} class={`pc-day${i === days.length - 1 ? ' today' : ''}`} data-testid="parent-day" data-ms={d.ms}>
                    <small class="pc-min">{minutesOf(d.ms)}′</small>
                    <span class="pc-bar" style={{ height: `${Math.max(3, (d.ms / max) * 100)}%` }} />
                    <small>{WD[d.weekday]}</small>
                  </div>
                ))}
              </div>
            </div>
            <VoiceOffline />
            </div>
            <div class="pc-set">
              <div class="pc-row" role="radiogroup" aria-label="Nhắc nghỉ">
                <span class="pc-ico" aria-hidden="true">⏰</span>
                {BREAKS.map((m) => (
                  <button key={m} class={`chip pc-chip${s.breakReminderMin === m ? ' on' : ''}`} data-nav role="radio" aria-checked={s.breakReminderMin === m} data-testid={`break-${m}`} onClick={() => app.updateSettings({ breakReminderMin: m })}>
                    {m === 0 ? '🚫' : `${m}′`}
                  </button>
                ))}
              </div>
              <div class="pc-row">
                <span class="pc-ico" aria-hidden="true">🔊</span>
                <button class={`chip pc-chip wide${s.readAloud ? ' on' : ''}`} data-nav role="switch" aria-checked={s.readAloud} aria-label="Đọc to tiếng Việt" data-testid="parent-readaloud" onClick={() => app.updateSettings({ readAloud: !s.readAloud })}>
                  {s.readAloud ? '✅ Đọc to' : '🔇 Đọc to'}
                </button>
              </div>
              <div class="pc-row">
                <span class="pc-ico" aria-hidden="true">🌐</span>
                <button class={`chip pc-chip wide${s.internetPlay ? ' on' : ''}`} data-nav role="switch" aria-checked={s.internetPlay} aria-label="Chơi qua Internet" data-testid="parent-internet" onClick={() => app.updateSettings({ internetPlay: !s.internetPlay })}>
                  {s.internetPlay ? '✅ Chơi qua Internet' : '🚫 Chơi qua Internet'}
                </button>
              </div>
              <div class="pc-row">
                <span class="pc-ico" aria-hidden="true">🔁</span>
                <button class={`chip pc-chip wide${s.tradeOn ? ' on' : ''}`} data-nav role="switch" aria-checked={s.tradeOn} aria-label="Đổi đồ giữa bạn" data-testid="parent-trade" onClick={() => app.updateSettings({ tradeOn: !s.tradeOn })}>
                  {s.tradeOn ? '✅ Đổi đồ giữa bạn' : '🚫 Đổi đồ giữa bạn'}
                </button>
              </div>
              <button class="btn primary pc-done" data-nav data-testid="parent-close" aria-label="Xong" onClick={() => app.closeParent()}>✔</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
