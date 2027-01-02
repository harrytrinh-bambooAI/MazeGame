// Đăng nhập bằng User ID (ACC-02/03): màn "nhớ ID này", nhập ID (1 chữ rồi 4 số), xem lại ID ở Cài đặt.
import { portraitOf } from '@/domain/character/look';
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { ID_DIGITS, speakId } from '@/app/accountId';
import { speech } from '@/app/speech';
import type { CharacterRecord } from '@/domain/records';
import { Icon } from './icons';
import { useKeyboardNav } from './hooks';
import './wave1b.css';
import './accountPin.css';
import { CloseX } from './closeX';
import './uiShared.css';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/** Hiện ID to + đọc to + nhắc nhớ (sau đăng ký, hoặc lần đầu mở save cũ). */
export function IdReveal({ app, character, onContinue }: { app: App; character: CharacterRecord; onContinue: () => void }) {
  const [id, setId] = useState<string | null>(null);
  const ref = useKeyboardNav();
  const [needNet, setNeedNet] = useState(false);
  useEffect(() => {
    const get = () =>
      void app.accounts.ensure(character.id, character.name).then((v) => {
        setId(v);
        setNeedNet(!v);
        speech.speak(v ? speakId(v) : 'Cần có mạng để nhận ID nhé');
      });
    get();
    globalThis.addEventListener?.('online', get); // có mạng lại thì tự đăng ký và hiện ID
    return () => globalThis.removeEventListener?.('online', get);
  }, [app, character.id, character.name]);
  const cls = app.content.classes.get(character.classId);
  return (
    <div class="overlay center" ref={ref}>
      <div class="panel ap-panel" data-testid="id-reveal">
        <CloseX onClose={() => void onContinue()} label="Tiếp tục" />
        <div class="ap-who">
          <Icon atlas="icons_portraits" frame={portraitOf(character)} size={40} title={cls?.name ?? ''} />
          <span>{character.name}</span>
        </div>
        <div class="ai-note" aria-label="Nhớ ID này">🆔 <span>Nhớ ID này nhé!</span></div>
        {needNet ? (
          <div class="ai-big" data-testid="need-net" aria-label="Cần có mạng để nhận ID">📶 ?</div>
        ) : (
          <div class="ai-big" data-testid="user-id" aria-label={id ? speakId(id) : ''}>{id ?? '…'}</div>
        )}
        <div class="ap-foot">
          <button class="btn ghost" data-nav data-testid="id-speak" aria-label="Đọc ID" disabled={!id} onClick={() => id && speech.speak(speakId(id))}>🔊</button>
          <button class="btn primary" data-nav data-autofocus data-testid="id-continue" aria-label="Tiếp tục" disabled={!id && !needNet} onClick={() => void (id ? app.accounts.markShown(character.id) : Promise.resolve()).then(onContinue)}>▶</button>
        </div>
      </div>
    </div>
  );
}

/** Nhập ID: chọn 1 chữ (A–Z) rồi 4 số; đủ là tự vào. Sai báo trung tính, sai nhiều bị chặn tạm ⏳. Nhận cả phím máy tính. */
export function IdLogin({ app, onBack, onOk }: { app: App; onBack: () => void; onOk: (charId: string) => void }) {
  const [val, setVal] = useState('');
  const [msg, setMsg] = useState('');
  const [lockEnd, setLockEnd] = useState(0);
  const [, tick] = useState(0);
  const sending = useRef(false);
  const cur = useRef('');
  cur.current = val;
  const alive = useRef(true); // bấm ⬅ chọn bé khác trong lúc chờ: trả lời tới muộn không được kéo bé vào game
  useEffect(() => () => void (alive.current = false), []);
  const ref = useKeyboardNav(onBack);

  useEffect(() => {
    if (!lockEnd) return;
    const t = setInterval(() => {
      tick((n) => n + 1);
      if (Date.now() >= lockEnd) setLockEnd(0);
    }, 250);
    return () => clearInterval(t);
  }, [lockEnd]);
  const lockSecs = lockEnd ? Math.max(0, Math.ceil((lockEnd - Date.now()) / 1000)) : 0;
  const locked = lockSecs > 0;

  const submit = useCallback(
    async (id: string) => {
      const slow = setTimeout(() => setMsg('⏳ Chờ một chút'), 1000);
      const r = await app.accounts.login(id);
      clearTimeout(slow);
      if (!alive.current) return;
      setMsg('');
      sending.current = false;
      setVal('');
      if (r.ok) return onOk(r.charId);
      if (r.newer) return setMsg('🔄'); // ID đúng, bản lưu của bản game mới hơn (PD-774): không báo sai ID
      if (r.lockLeftMs > 0) {
        setLockEnd(Date.now() + r.lockLeftMs);
        setMsg('⏳ Chờ một chút');
        speech.speak('Chờ một chút nhé');
      } else if (r.offline) {
        setMsg('📶 Chưa có mạng');
        speech.speak('Chưa có mạng. Nhờ bố mẹ bật mạng rồi thử lại nhé');
      } else {
        setMsg('❓ ID chưa đúng');
        speech.speak('ID chưa đúng, thử lại nhé');
      }
    },
    [app, onOk],
  );
  const press = useCallback(
    (ch: string) => {
      if (sending.current || locked) return;
      const v = cur.current;
      if (v === '' ? !/[A-Z]/.test(ch) : !/\d/.test(ch) || v.length > ID_DIGITS) return;
      const next = v + ch;
      setVal(next);
      setMsg('');
      if (next.length === ID_DIGITS + 1) {
        sending.current = true;
        setTimeout(() => void submit(next), 120);
      }
    },
    [locked, submit],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[a-zA-Z]$/.test(e.key) || /^\d$/.test(e.key)) press(e.key.toUpperCase());
      else if (e.key === 'Backspace') setVal((p) => p.slice(0, -1));
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press]);

  const slots = Array.from({ length: ID_DIGITS + 1 }, (_, i) => val[i] ?? '');
  return (
    <div class="overlay center" ref={ref}>
      <div class="panel ap-panel" data-testid="id-login" data-phase={val === '' ? 'letter' : 'digits'}>
        <CloseX onClose={onBack} label="Quay lại" />
        <div class="ai-note" aria-label="Nhập ID của bạn">🆔</div>
        <div class="ai-slots" data-testid="id-slots" data-filled={val.length} aria-label={`${val.length} trên ${ID_DIGITS + 1}`}>
          {slots.map((c, i) => (
            <b key={i}>{c || '·'}</b>
          ))}
        </div>
        <div class={`ap-msg${msg ? ' warn' : ''}`} data-testid="id-msg" role="status">{msg}</div>
        <div class="ap-pad-wrap" style={{ position: 'relative' }}>
          {val === '' ? (
            <div class="ai-letters" data-testid="id-letters">
              {LETTERS.map((l) => (
                <button key={l} class="btn ghost ai-key" data-nav data-autofocus={l === 'A' ? '' : undefined} data-testid={`id-key-${l}`} disabled={locked} onClick={() => press(l)}>
                  {l}
                </button>
              ))}
            </div>
          ) : (
            <div class="ap-pad" data-testid="id-digits" style={{ margin: '0 auto' }}>
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <button key={d} class="btn ghost ap-key" data-nav data-autofocus={d === '1' ? '' : undefined} data-testid={`id-key-${d}`} disabled={locked} onClick={() => press(d)}>
                  {d}
                </button>
              ))}
              <button class="btn ghost ap-key" data-nav aria-label="Xóa" data-testid="id-back" disabled={locked} onClick={() => setVal((p) => p.slice(0, -1))}>⌫</button>
              <button class="btn ghost ap-key" data-nav data-testid="id-key-0" disabled={locked} onClick={() => press('0')}>0</button>
            </div>
          )}
          {locked && (
            <div class="ap-lock" data-testid="id-wait" role="status" aria-label={`Chờ ${lockSecs} giây`}>
              <i>⏳</i>
              <b data-testid="id-wait-secs">{lockSecs}</b>
            </div>
          )}
        </div>
        <div class="ap-foot">
          <button class="btn ghost" data-nav data-testid="id-cancel" aria-label="Quay lại" onClick={onBack}>⬅</button>
        </div>
      </div>
    </div>
  );
}

/** Dòng xem lại ID trong Cài đặt (chỉ hiện khi đang có nhân vật). */
export function IdRow({ app }: { app: App }) {
  const charId = app.store.get().charId;
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    if (charId) void app.accounts.idOf(charId).then(setId);
  }, [app, charId]);
  if (!charId || !id) return null;
  return (
    <div class="ai-row" data-testid="settings-id">
      <span>🆔 Mã của bé</span>
      <b data-testid="settings-id-value">{id}</b>
      <button class="btn ghost" data-nav data-testid="settings-id-speak" aria-label="Đọc mã" onClick={() => speech.speak(speakId(id))}>🔊 Đọc mã</button>
    </div>
  );
}
