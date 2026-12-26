// Chơi cùng · màn chọn cách chơi (A) + chip chế độ + nút ⇄ (DES-NET-01 v1.00, Dom 26/12).
// Hai thẻ lớn "Ở nhà" / "Qua Internet" luôn hiện; cách không dùng được thì mờ kèm huy hiệu lý do (không ẩn).
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { speech } from '@/app/speech';
import { LAN_ENABLED, type NetChoice, type NetState, type RelayKind } from '@/net/session';
import { useKeyboardNav, useStore } from './hooks';
import { CoopIcon, Icon } from './icons';
import { PartyGuide, partyGuideSeen } from './partyGuide';
import { SpeakButton, useAutoRead } from './readAloud';
import './lobbyNet.css';

export const INTRO_SPEECH = LAN_ENABLED ? 'Chơi ở nhà, hay với bạn ở xa?' : 'Chơi với bạn ở xa?';

export const KIND_NAME: Record<RelayKind, string> = { lan: 'Ở nhà', internet: 'Qua Internet' };
export const KIND_ICON: Record<RelayKind, string> = { lan: '🏠', internet: '🌐' };

const NAME: Record<RelayKind, Record<NetState, string>> = {
  lan: { ok: 'Ở nhà, cùng Wi-Fi', noserver: 'Ở nhà: cần máy chủ ở nhà', parent: 'Ở nhà: cần máy chủ ở nhà', nobuild: 'Ở nhà: cần máy chủ ở nhà', offline: 'Ở nhà: cần máy chủ ở nhà' },
  internet: { ok: 'Qua Internet, bạn ở xa', parent: 'Qua Internet: bố mẹ đã tắt', offline: 'Qua Internet: mất mạng', nobuild: 'Qua Internet: chưa có', noserver: 'Qua Internet: chưa có' },
};
const SAY: Record<NetState, string> = {
  ok: '',
  noserver: 'Cần máy tính ở nhà bật máy chủ',
  parent: 'Hỏi bố mẹ nhé',
  nobuild: 'Chưa có đường Internet',
  offline: 'Mất mạng rồi. Bấm thử lại nhé',
};
const BADGE: Record<NetState, [string, string]> = {
  ok: ['', ''],
  noserver: ['💻', '✖'],
  parent: ['🔒', '👪'],
  nobuild: ['🌐', '✖'],
  offline: ['📶', '✖'],
};
/** Tên truy cập của một cách (kèm lý do khi mờ). */
export const choiceName = (kind: RelayKind, state: NetState) => NAME[kind][state];

const HERO = ['guardian_male', 'ranger_female', 'mage_male'];

function HomeArt({ s }: { s: number }) {
  return (
    <span class="nc-art" aria-hidden="true">
      <svg viewBox="0 0 200 120" class="nc-svg">
        <path d="M30 62 L100 12 L170 62" fill="none" stroke="#9bff3c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" />
        <path d="M44 56 V108 H156 V56" fill="none" stroke="#9bff3c" stroke-width="5" stroke-linejoin="round" />
        <path d="M82 28 a24 24 0 0 1 36 0 M90 36 a14 14 0 0 1 20 0" fill="none" stroke="#2de2ff" stroke-width="4" stroke-linecap="round" />
        <circle cx="100" cy="42" r="3" fill="#2de2ff" />
      </svg>
      <span class="nc-heroes">
        {HERO.map((f) => (
          <Icon key={f} atlas="icons_portraits" frame={f} size={s} />
        ))}
      </span>
      <span class="nc-pc">💻</span>
    </span>
  );
}

function NetArt({ s }: { s: number }) {
  return (
    <span class="nc-art" aria-hidden="true">
      <svg viewBox="0 0 200 120" class="nc-svg">
        <path d="M40 40 Q100 -10 160 40" fill="none" stroke="#2de2ff" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 8" />
        <circle cx="100" cy="64" r="38" fill="#12335a" stroke="#2de2ff" stroke-width="5" />
        <ellipse cx="100" cy="64" rx="16" ry="38" fill="none" stroke="#2de2ff" stroke-width="3" />
        <path d="M62 64 H138 M70 44 H130 M70 84 H130" stroke="#2de2ff" stroke-width="3" fill="none" />
        <path d="M10 70 L30 52 L50 70 V104 H10 Z M150 70 L170 52 L190 70 V104 H150 Z" fill="none" stroke="#2de2ff" stroke-width="4" stroke-linejoin="round" />
      </svg>
      <span class="nc-far l">
        <Icon atlas="icons_portraits" frame={HERO[0]!} size={Math.round(s * 0.7)} />
      </span>
      <span class="nc-far r">
        <Icon atlas="icons_portraits" frame={HERO[2]!} size={Math.round(s * 0.7)} />
      </span>
    </span>
  );
}

function Card({ kind, c, probing, calm, onPick, focus, shake }: { kind: RelayKind; c: NetChoice; probing: boolean; calm: boolean; onPick: () => void; focus: boolean; shake: boolean }) {
  const dim = c.state !== 'ok';
  const wait = kind === 'lan' && probing;
  const s = typeof innerHeight === 'number' && innerHeight < 400 ? 30 : 40;
  const [b1, b2] = BADGE[c.state];
  return (
    <button
      data-nav
      data-autofocus={focus ? '' : undefined}
      class={`nc-card ${kind}${dim ? ' dim' : ''}${shake && !calm ? ' shake' : ''}`}
      data-testid={`net-pick-${kind}`}
      data-state={wait ? 'probing' : c.state}
      role="button"
      aria-disabled={dim || wait}
      aria-label={wait ? `${KIND_NAME[kind]}: đang tìm` : choiceName(kind, c.state)}
      onClick={onPick}
    >
      {kind === 'lan' ? <HomeArt s={s} /> : <NetArt s={s} />}
      {dim && !wait && (
        <span class="nc-badge" aria-hidden="true">
          <i>{b1}</i>
          <b>{b2}</b>
        </span>
      )}
      {wait && (
        <span class="nc-wait" aria-hidden="true">
          ⏳
        </span>
      )}
      <span class="nc-name">
        <span aria-hidden="true">{KIND_ICON[kind]}</span> {KIND_NAME[kind]}
      </span>
      <span class="nc-code" aria-hidden="true">
        {Array.from({ length: kind === 'lan' ? 4 : 6 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
      <span class="nc-sub">{kind === 'lan' ? 'cùng Wi-Fi' : 'bạn ở xa'}</span>
    </button>
  );
}

/** Màn (A): chọn Ở nhà / Qua Internet. `last` = cách lần trước (chỉ để focus). */
export function NetChooser({ app, choices, probing, last, saved, onPick, onRetry, onClose, onBackToMaze }: {
  app: App;
  choices: NetChoice[];
  probing: boolean;
  last: RelayKind | null;
  saved: boolean;
  onPick: (k: RelayKind) => void;
  onRetry: () => void;
  onClose: () => void;
  onBackToMaze?: () => void;
}) {
  const calm = useStore(app.store, (st) => st.settings.reduceMotion);
  const [guide, setGuide] = useState(() => !partyGuideSeen());
  useAutoRead(app, guide ? '' : INTRO_SPEECH);
  const escRef = useRef<() => void>(() => {});
  escRef.current = () => (guide ? setGuide(false) : onClose());
  const navRef = useKeyboardNav(useCallback(() => escRef.current(), []));
  const [shaken, setShaken] = useState<RelayKind | null>(null);
  useEffect(() => {
    if (!shaken) return;
    const t = setTimeout(() => setShaken(null), 400);
    return () => clearTimeout(t);
  }, [shaken]);
  const by = (k: RelayKind) => choices.find((c) => c.kind === k)!;
  const lan = by('lan');
  const net = by('internet');
  const lanOk = LAN_ENABLED && lan.state === 'ok' && !probing;
  const none = !probing && (!LAN_ENABLED || lan.state !== 'ok') && net.state !== 'ok';
  // Đang đo ping (≤ 1,5 s) thì chưa focus thẻ nào: tránh nhảy focus khi có kết quả.
  const focusKind: RelayKind | null = probing ? null : last && by(last).state === 'ok' ? last : lanOk ? 'lan' : net.state === 'ok' ? 'internet' : null;
  const autoEl = useRef<HTMLElement | null>(null);
  // Có kết quả đo ping thì focus sẵn cách dùng được (trừ khi bé đã tự chuyển focus sang thẻ).
  useEffect(() => {
    const root = navRef.current;
    if (!root || guide) return;
    const a = document.activeElement as HTMLElement | null;
    if (a && root.contains(a) && a.dataset['testid']?.startsWith('net-pick') && a !== autoEl.current) return; // bé tự chuyển focus: không cướp lại
    const t = root.querySelector<HTMLElement>('[data-autofocus]:not([disabled])');
    t?.focus();
    autoEl.current = t;
  }, [focusKind, none, guide]);
  const pick = (k: RelayKind) => {
    const c = by(k);
    if (c.state === 'ok' && !(k === 'lan' && probing)) return onPick(k);
    if (k === 'lan' && probing) return;
    setShaken(k);
    speech.speak(SAY[c.state]);
  };
  return (
    <div class="lobby" data-testid="lobby" data-phase="choose" ref={navRef}>
    <div class="nc" data-testid="net-choose" role="dialog" aria-label="Chọn cách chơi cùng">
      <div class="lb-top nc-top">
        <button data-nav class="lb-btn icon" data-testid="lobby-leave" onClick={onClose} aria-label="Rời">
          ⬅
        </button>
        <span class="nc-title">
          <CoopIcon size={36} /> <b>Chơi cùng</b>
        </span>
        {saved && (
          <span class="lb-saved" data-testid="lobby-saved" role="img" aria-label="Đã lưu">
            💾✓
          </span>
        )}
        <span class="grow" />
        <SpeakButton text={INTRO_SPEECH} testid="net-speak" />
        <button data-nav class="lb-btn icon" data-testid="lobby-guide" onClick={() => setGuide(true)} aria-label="Hướng dẫn" title="Hướng dẫn">
          ❓
        </button>
      </div>
      <div class="nc-cards">
        {LAN_ENABLED && <Card kind="lan" c={lan} probing={probing} calm={calm} focus={focusKind === 'lan'} shake={shaken === 'lan'} onPick={() => pick('lan')} />}
        <Card kind="internet" c={net} probing={false} calm={calm} focus={focusKind === 'internet'} shake={shaken === 'internet'} onPick={() => pick('internet')} />
      </div>
      {LAN_ENABLED && lan.state === 'noserver' && !probing && (
        <p class="nc-parent" data-testid="net-parent-note">
          Bố mẹ: bật máy chủ ở nhà (npm run lan)
        </p>
      )}
      {none && (
        <div class="nc-retry" role="group" aria-label="Không nối được">
          <button data-nav data-autofocus class="lb-btn nc-act" data-testid="lobby-retry" aria-label="Thử lại" onClick={onRetry}>
            🔄
          </button>
          {onBackToMaze && (
            <button data-nav class="lb-btn nc-act" data-testid="lobby-back-maze" aria-label="Quay lại mê cung" onClick={onBackToMaze}>
              ◀ 🗺️
            </button>
          )}
        </div>
      )}
    </div>
    {guide && <PartyGuide onClose={() => setGuide(false)} />}
    </div>
  );
}

/** Chip chế độ ở thanh đầu sảnh: icon + chữ, nền theo màu chế độ (giữ testid `lobby-kind`). */
export function ModeChip({ kind }: { kind: RelayKind }) {
  return (
    <span class={`lb-kind chip ${kind}`} data-testid="lobby-kind" data-kind={kind} role="img" aria-label={kind === 'internet' ? 'Đang chơi qua Internet' : 'Đang chơi ở nhà'}>
      <span aria-hidden="true">{KIND_ICON[kind]}</span>
      <b>{KIND_NAME[kind]}</b>
    </span>
  );
}

/** ⇄ đổi cách: chạm = về màn (A). `hold` = đang có bạn trong phòng → phải giữ ~1 s (như nút huỷ đổi đồ). */
export function SwitchButton({ hold, onSwitch, testid = 'lobby-switch', big = false, disabled = false, children }: { hold: boolean; onSwitch: () => void; testid?: string; big?: boolean; disabled?: boolean; children?: preact.ComponentChildren }) {
  const ref = useRef<HTMLButtonElement>(null);
  const raf = useRef(0);
  const t0 = useRef(0);
  const set = (p: number) => ref.current?.style.setProperty('--hold', String(p));
  const stop = () => {
    cancelAnimationFrame(raf.current);
    t0.current = 0;
    set(0);
  };
  const tick = () => {
    const p = Math.min(1, (performance.now() - t0.current) / 1000);
    set(p);
    if (p >= 1) {
      stop();
      onSwitch();
    } else raf.current = requestAnimationFrame(tick);
  };
  const start = () => {
    if (t0.current) return;
    t0.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const cls = `lb-btn ${big ? 'nc-act' : 'icon'} nc-switch${hold ? ' hold' : ''}`;
  if (!hold)
    return (
      <button data-nav class={cls} data-testid={testid} aria-label="Đổi cách chơi" disabled={disabled} onClick={onSwitch}>
        {children ?? '⇄'}
      </button>
    );
  return (
    <button
      ref={ref}
      data-nav
      class={cls}
      data-testid={testid}
      data-hold="1"
      aria-label="Đổi cách chơi (giữ 1 giây)"
      disabled={disabled}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          e.stopPropagation();
          start();
        }
      }}
      onKeyUp={(e) => (e.key === 'Enter' || e.key === ' ') && stop()}
      onClick={(e) => e.preventDefault()}
    >
      {children ?? '⇄'}
    </button>
  );
}
