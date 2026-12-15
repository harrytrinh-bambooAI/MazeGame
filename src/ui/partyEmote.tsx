// Emote khi chơi chung (US-PARTY-19, FEATURES-VIRAL §3k): nút 😀 mở vòng 8 biểu tượng (không chữ, không chat), hiện trên đầu bé gửi
// ở mọi máy 2 s (PartyMarks vẽ). Hồi chiêu 2 s: nút mờ + vòng đếm. Điện thoại: nút nằm bên trái nút Bình máu (cạnh cụm nút Giúp);
// máy tính (không có lớp nút cảm ứng): giữa mép phải. Vòng biểu tượng mở ở nửa phải màn — không che cần ảo bên trái.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { EMOTES, EMOTE_COOLDOWN_MS } from '@/party/emote';
import { useStore } from './hooks';
import './partyEmote.css';

const LABELS = ['Chào', 'Tuyệt', 'Thương', 'Vui', 'Ồ', 'Cứu', 'Ăn mừng', 'Chờ'];
const SIZE = 52;
const GAP = 8;

interface Pos {
  left: number;
  top: number;
}

/** Chỗ đặt nút: bên trái nút Bình máu nếu lớp nút cảm ứng đang hiện, không thì giữa mép phải. */
function anchor(): Pos {
  const potion = document.querySelector<HTMLElement>('[data-testid=touch-potion]');
  const r = potion && potion.offsetParent !== null ? potion.getBoundingClientRect() : null;
  if (r && r.width > 0) return { left: Math.round(r.left - GAP - SIZE), top: Math.round(r.top + r.height / 2 - SIZE / 2) };
  return { left: Math.round(innerWidth - SIZE - 12), top: Math.round(innerHeight / 2 - SIZE / 2) };
}

export function PartyEmote({ app }: { app: App }) {
  const screen = useStore(app.store, (s) => s.screen);
  const party = app.party;
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos>(() => anchor());
  const [left, setLeft] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const live = screen === 'playing' && !!party;

  // Bám chỗ nút cảm ứng (đổi theo xoay màn / thuận tay trái): đọc lại khung mỗi 500 ms, rẻ.
  useEffect(() => {
    if (!live) return;
    const f = () => setPos((p) => {
      const n = anchor();
      return n.left === p.left && n.top === p.top ? p : n;
    });
    f();
    const t = setInterval(f, 500);
    addEventListener('resize', f);
    return () => {
      clearInterval(t);
      removeEventListener('resize', f);
    };
  }, [live]);
  // Vòng đếm hồi chiêu.
  useEffect(() => {
    if (!live || left <= 0) return;
    const t = setTimeout(() => setLeft(party ? party.emotes.cooldownLeft(performance.now()) : 0), 100);
    return () => clearTimeout(t);
  }, [live, left]);
  // Mở vòng: focus biểu tượng đầu; Esc đóng (và trả focus về nút).
  useEffect(() => {
    if (!open) return;
    wheel.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      btn.current?.focus();
    };
    addEventListener('keydown', onKey, true);
    return () => removeEventListener('keydown', onKey, true);
  }, [open]);
  if (!live || !party) return null;

  const pick = (i: number) => {
    setOpen(false);
    if (party.sendEmote(i)) setLeft(EMOTE_COOLDOWN_MS);
  };
  const cooling = left > 0;
  const wheelR = 74;
  const cx = Math.min(innerWidth - wheelR - SIZE / 2 - 8, Math.max(innerWidth * 0.5 + wheelR + SIZE / 2, pos.left + SIZE / 2 - wheelR));
  const cy = Math.min(innerHeight - wheelR - SIZE / 2 - 8, Math.max(wheelR + SIZE / 2 + 8, pos.top + SIZE / 2));
  return (
    <>
      <button
        ref={btn}
        class={`pe-btn${cooling ? ' cool' : ''}${open ? ' on' : ''}`}
        data-testid="emote-btn"
        data-cooldown={cooling ? '1' : '0'}
        style={{ left: `${pos.left}px`, top: `${pos.top}px`, '--cd': `${Math.round((left / EMOTE_COOLDOWN_MS) * 360)}deg` }}
        disabled={cooling}
        aria-label="Biểu cảm"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        😀
      </button>
      {open && (
        <div class="pe-veil" data-testid="emote-veil" onPointerDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div class="pe-wheel" ref={wheel} data-testid="emote-wheel" role="menu" aria-label="Biểu cảm" style={{ left: `${cx}px`, top: `${cy}px` }}>
            {EMOTES.map((g, i) => {
              const a = (i / EMOTES.length) * Math.PI * 2 - Math.PI / 2;
              return (
                <button
                  key={i}
                  class="pe-item"
                  role="menuitem"
                  data-testid={`emote-${i}`}
                  aria-label={LABELS[i]}
                  style={{ transform: `translate(${Math.round(Math.cos(a) * wheelR)}px, ${Math.round(Math.sin(a) * wheelR)}px)` }}
                  onClick={() => pick(i)}
                >
                  {g}
                </button>
              );
            })}
            <button class="pe-item pe-close" data-testid="emote-close" aria-label="Đóng" onClick={() => setOpen(false)}>
              ✖
            </button>
          </div>
        </div>
      )}
    </>
  );
}
