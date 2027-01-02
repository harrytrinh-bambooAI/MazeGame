// Hồ sơ bé: đặt PIN, đăng nhập bằng PIN, quên PIN (cổng phụ huynh). Ô nhập hiện ●, không lộ số (ACC-01, bước 1 trên máy).
import { portraitOf } from '@/domain/character/look';
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { PIN_LEN } from '@/app/accountPin';
import { speech } from '@/app/speech';
import type { CharacterRecord } from '@/domain/records';
import { Icon } from './icons';
import { useKeyboardNav } from './hooks';
import { Gate } from './parentCorner';
import './wave1b.css';
import './accountPin.css';
import { CloseX } from './closeX';
import './uiShared.css';

/** Bàn phím số: gõ đủ 4 số là tự gửi. Hiện ●/○, không hiện chữ số. Nhận cả phím số của bàn phím máy. */
function PinPad({ disabled, lockSecs, onDone, mark }: { disabled?: boolean; lockSecs?: number; onDone: (pin: string) => void; mark?: number }) {
  const [pin, setPin] = useState('');
  const sending = useRef(false);
  const ref = useRef(pin);
  ref.current = pin;
  useEffect(() => setPin(''), [mark]);
  const press = useCallback(
    (d: string) => {
      if (disabled || sending.current) return;
      const next = ref.current + d;
      if (next.length > PIN_LEN) return;
      setPin(next);
      if (next.length === PIN_LEN) {
        sending.current = true; // đang gửi: bỏ qua phím bấm dồn cho tới khi xóa ô
        setTimeout(() => ((sending.current = false), setPin(''), onDone(next)), 120);
      }
    },
    [disabled, onDone],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') setPin((p) => p.slice(0, -1));
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press]);
  const locked = (lockSecs ?? 0) > 0;
  return (
    <>
      <div class="ap-dots" data-testid="pin-dots" data-filled={pin.length} aria-label={`${pin.length} trên ${PIN_LEN} số`}>
        {Array.from({ length: PIN_LEN }, (_, i) => (
          <i key={i} class={i < pin.length ? 'on' : ''}>{i < pin.length ? '●' : '○'}</i>
        ))}
      </div>
      <div class="ap-pad" data-testid="pin-pad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} class="btn ghost ap-key" data-nav data-autofocus={d === '1' ? '' : undefined} data-testid={`pin-key-${d}`} disabled={disabled || locked} onClick={() => press(d)}>
            {d}
          </button>
        ))}
        <button class="btn ghost ap-key" data-nav aria-label="Xóa" data-testid="pin-back" disabled={disabled || locked} onClick={() => setPin((p) => p.slice(0, -1))}>
          ⌫
        </button>
        <button class="btn ghost ap-key" data-nav data-testid="pin-key-0" disabled={disabled || locked} onClick={() => press('0')}>
          0
        </button>
        {locked && (
          <div class="ap-lock" data-testid="pin-wait" role="status" aria-label={`Chờ ${lockSecs} giây`}>
            <i>⏳</i>
            <b data-testid="pin-wait-secs">{lockSecs}</b>
          </div>
        )}
      </div>
    </>
  );
}

function Who({ app, c }: { app: App; c: CharacterRecord }) {
  const cls = app.content.classes.get(c.classId);
  return (
    <div class="ap-who" data-testid="pin-who">
      <Icon atlas="icons_portraits" frame={portraitOf(c)} size={40} title={cls?.name ?? ''} />
      <span>{c.name}</span>
    </div>
  );
}

/** Đặt PIN mới: gõ hai lần cho khỏi nhầm. Dùng khi tạo hồ sơ, bé cũ lần đầu, và phụ huynh đặt lại. */
export function PinSetup({ who, onDone, onBack }: { who?: preact.ComponentChild; onDone: (pin: string) => void; onBack: () => void }) {
  const [first, setFirst] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [mark, setMark] = useState(0);
  const ref = useKeyboardNav(onBack);
  const submit = (pin: string) => {
    if (first === null) {
      setFirst(pin);
      setMsg('');
    } else if (pin === first) {
      onDone(pin);
    } else {
      setFirst(null);
      setMsg('❌ Hai lần chưa giống nhau');
      speech.speak('Chưa giống nhau, thử lại nhé');
    }
    setMark((m) => m + 1);
  };
  return (
    <div class="overlay center" ref={ref}>
      <div class="panel ap-panel" data-testid="pin-setup" data-step={first === null ? 1 : 2}>
        <CloseX onClose={onBack} label="Quay lại" />
        <div class="ap-main">
          <div class="ap-left">
            {who}
            <div class="ap-title" aria-label={first === null ? 'Đặt mã PIN 4 số' : 'Gõ lại mã PIN'}>{first === null ? '🔑' : '🔑🔑'}</div>
            <small class="muted">{first === null ? 'Chọn PIN 4 số' : 'Gõ lại lần nữa'}</small>
            <div class={`ap-msg${msg ? ' warn' : ''}`} data-testid="pin-msg">{msg}</div>
          </div>
          <div>
            <PinPad onDone={submit} mark={mark} />
          </div>
        </div>
        <div class="ap-foot">
          <button class="btn ghost" data-nav data-testid="pin-cancel" aria-label="Quay lại" onClick={onBack}>⬅</button>
        </div>
      </div>
    </div>
  );
}

/** Cửa vào hồ sơ: có PIN → nhập PIN; chưa có (save cũ) → đặt PIN lần đầu; quên PIN → cổng phụ huynh rồi đặt lại. */
export function AccountGate({ app, character, onOk, onBack }: { app: App; character: CharacterRecord; onOk: () => void; onBack: () => void }) {
  const [mode, setMode] = useState<'loading' | 'login' | 'setup' | 'forgot'>('loading');
  const [msg, setMsg] = useState('');
  const [lockMs, setLockMs] = useState(0);
  const [lockEnd, setLockEnd] = useState(0);
  const [, tick] = useState(0);
  const [mark, setMark] = useState(0);
  const ref = useKeyboardNav(mode === 'login' ? onBack : undefined);

  useEffect(() => {
    void (async () => {
      const has = await app.pins.has(character.id);
      const left = await app.pins.lockLeftMs(character.id);
      if (left > 0) setLockEnd(Date.now() + left);
      setMode(has ? 'login' : 'setup');
    })();
  }, [app, character.id]);
  useEffect(() => {
    if (!lockEnd) return;
    const t = setInterval(() => {
      tick((n) => n + 1);
      if (Date.now() >= lockEnd) setLockEnd(0);
    }, 250);
    return () => clearInterval(t);
  }, [lockEnd]);
  void lockMs;
  const lockSecs = lockEnd ? Math.max(0, Math.ceil((lockEnd - Date.now()) / 1000)) : 0;

  const login = async (pin: string) => {
    const r = await app.pins.verify(character.id, pin);
    if (r.ok) return onOk();
    setMark((m) => m + 1);
    if (r.lockLeftMs > 0) {
      setLockMs(r.lockLeftMs);
      setLockEnd(Date.now() + r.lockLeftMs);
      setMsg('⏳ Sai nhiều lần, chờ một chút');
      speech.speak('Sai nhiều lần, chờ một chút nhé');
    } else {
      setMsg(`❌ Sai PIN · còn ${r.triesLeft} lần`);
      speech.speak('Sai rồi, thử lại nhé');
    }
  };

  if (mode === 'loading') return <div class="overlay center"><div class="loading">…</div></div>;
  if (mode === 'setup') {
    return (
      <PinSetup
        who={<Who app={app} c={character} />}
        onBack={onBack}
        onDone={(pin) => void app.pins.set(character.id, pin).then(onOk)}
      />
    );
  }
  if (mode === 'forgot') {
    return (
      <div class="overlay center" ref={ref}>
        <div class="panel ap-panel ap-forgot" data-testid="pin-forgot-gate">
          <Gate onPass={() => setMode('setup')} onClose={() => setMode('login')} />
        </div>
      </div>
    );
  }
  return (
    <div class="overlay center" ref={ref}>
      <div class="panel ap-panel" data-testid="pin-login">
        <CloseX onClose={onBack} label="Quay lại" />
        <div class="ap-main">
          <div class="ap-left">
            <Who app={app} c={character} />
            <div class="ap-title" aria-label="Nhập mã PIN">🔑</div>
            <div class={`ap-msg${msg ? ' warn' : ''}`} data-testid="pin-msg">{msg}</div>
          </div>
          <div>
            <PinPad onDone={(p) => void login(p)} lockSecs={lockSecs} mark={mark} />
          </div>
        </div>
        <div class="ap-foot">
          <button class="btn ghost" data-nav data-testid="pin-cancel" aria-label="Quay lại" onClick={onBack}>⬅</button>
          <button class="btn ghost" data-nav data-testid="pin-forgot" aria-label="Quên PIN (người lớn)" onClick={() => setMode('forgot')}>
            🔒❓
          </button>
        </div>
      </div>
    </div>
  );
}
