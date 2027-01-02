// "Bé học chơi": lớp phủ hướng dẫn bằng hình. Mũi tên + vòng sáng + bàn tay chỉ vào NÚT THẬT (đọc khung từ DOM của lớp
// nút cảm ứng, tính lại khi xoay/đổi cỡ), dấu tích xanh khi làm xong, nút ⏭ bỏ qua luôn dùng được.
// Lớp phủ không bắt chạm (pointer-events: none) — chỉ nút ⏭ và công tắc đọc to nhận chạm.
import { useCallback, useEffect, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { CoachStep } from '@/app/coach';
import { COACH_ORDER } from '@/app/coach';
import { touchActive } from '@/app/touch';
import { placeArrow, type R } from './coachLayout';
import { useControlMode, useStore } from './hooks';
import { hintText } from '@/domain/input/controlHint';
import { Icon } from './icons';
import { ReadAloudToggle, useAutoRead } from './readAloud';
import './tutorial.css';

interface Meta {
  /** Selector các nút thật (nút đầu tiên đang hiện sẽ được chỉ). */
  sel: string[];
  icon: string;
  /** Câu ngắn (hiện và đọc to). */
  touch: string;
  keys: string;
  caps: string[];
  /** Kéo (cần ảo) hay chạm. */
  drag?: boolean;
}

const META: Record<CoachStep, Meta> = {
  move: { sel: ['[data-testid="touch-controls"] .tj-hint'], icon: '🕹️', touch: 'Kéo cần bên trái để đi', keys: 'Bấm W A S D để đi', caps: ['W', 'A', 'S', 'D'], drag: true },
  attack: { sel: ['[data-testid="touch-j"]'], icon: '⚔️', touch: 'Chạm nút lớn để đánh', keys: 'Bấm J để đánh', caps: ['J'] },
  skill: { sel: ['[data-testid="touch-k"]:not(.locked)', '[data-testid="touch-l"]:not(.locked)', '[data-testid="touch-space"]:not(.locked)'], icon: '✨', touch: 'Chạm nút kỹ năng', keys: 'Bấm K dùng kỹ năng', caps: ['K'] },
  bag: { sel: ['[data-testid="touch-bag"]'], icon: '🎒', touch: 'Chạm để mở balo', keys: 'Bấm Tab mở balo', caps: ['Tab'] },
  // Trong balo: chỉ vào nút "Mặc vào" nếu đã chọn món, không thì món đầu danh sách; ngoài màn chơi thì chỉ nút balo.
  equip: { sel: ['[data-testid="equip"]', '[data-testid="bag-list"] .item-line', '[data-testid="bag-list"] [data-testid="bag-item"]', '[data-testid="touch-bag"]'], icon: '👕', touch: 'Chạm món đồ, rồi chạm Mặc vào', keys: 'Chọn món đồ, rồi bấm Mặc vào', caps: ['Tab'] },
  interact: { sel: ['[data-testid="touch-e"]'], icon: '🤚', touch: 'Lại gần rương hoặc cửa, chạm E', keys: 'Lại gần rương hoặc cửa, bấm E', caps: ['E'] },
};

const rectOf = (el: Element): R | null => {
  if ((el as HTMLElement).hidden || el.closest('[hidden]')) return null;
  const b = el.getBoundingClientRect();
  return b.width > 0 && b.height > 0 ? { x: b.left, y: b.top, w: b.width, h: b.height } : null;
};

/** Khung nút thật đang hiện (đọc DOM của lớp nút cảm ứng) + khung các nút khác để mũi tên tránh. */
function useTargets(sel: string[], on: boolean) {
  const [t, setT] = useState<{ target: R | null; others: R[]; vw: number; vh: number }>({ target: null, others: [], vw: innerWidth, vh: innerHeight });
  useEffect(() => {
    if (!on) return setT({ target: null, others: [], vw: innerWidth, vh: innerHeight });
    const read = () => {
      let target: R | null = null;
      let el: Element | null = null;
      for (const s of sel) {
        el = document.querySelector(s);
        target = el ? rectOf(el) : null;
        if (target) break;
      }
      const others = [...document.querySelectorAll('.touch-controls .tb, .touch-controls .tj-hint')].filter((e) => e !== el).map(rectOf).filter((r): r is R => !!r);
      const key = JSON.stringify([target, others, innerWidth, innerHeight]);
      setT((old) => (JSON.stringify([old.target, old.others, old.vw, old.vh]) === key ? old : { target, others, vw: innerWidth, vh: innerHeight }));
    };
    read();
    const id = setInterval(read, 200);
    addEventListener('resize', read);
    return () => {
      clearInterval(id);
      removeEventListener('resize', read);
    };
  }, [on, sel.join('|')]);
  return t;
}

export function CoachOverlay({ app }: { app: App }) {
  const st = useStore(app.coach.store, (s) => s);
  const screen = useStore(app.store, (s) => s.screen);
  const blocked = useStore(app.store, (s) => !!s.tutorial || !!s.dialogue);
  // Bước mặc đồ chạy cả trong balo (màn 'bag'); các bước khác chỉ ở màn chơi.
  if (!st.active || blocked || !(screen === 'playing' || (screen === 'bag' && st.step === 'equip' && !st.ticking))) return null;
  return <CoachBody app={app} />;
}

function CoachBody({ app }: { app: App }) {
  const st = useStore(app.coach.store, (s) => s);
  const setting = useStore(app.store, (s) => s.settings.touchControls);
  const reduce = useStore(app.store, (s) => s.settings.reduceMotion);
  const touch = touchActive(setting);
  const mode = useControlMode(setting);
  const step = st.step;
  const meta = step ? META[step] : null;
  // Chỉ chỉ vào nút khi lớp nút cảm ứng đang hiện; bước E chỉ chỉ khi có thứ để bấm.
  const wantTarget = !!meta && (touch || step === 'equip') && !st.finished && (step !== 'interact' || st.interactNear);
  const { target, others, vw, vh } = useTargets(meta?.sel ?? [], wantTarget);
  const text = st.finished ? 'Giỏi quá!' : meta ? hintText(touch ? meta.touch : meta.keys, touch ? 'touch' : mode) : '';
  useAutoRead(app, st.finished || !meta ? text : touch ? meta.touch : meta.keys); // đọc chữ gốc: tệp giọng tra theo nó
  const skip = useCallback(() => app.coach.skip(), [app]);
  const arrow = target ? placeArrow(target, others, vw, vh) : null;
  const pad = 10;
  const cx = target ? target.x + target.w / 2 : 0;
  const cy = target ? target.y + target.h / 2 : 0;
  return (
    <div class={`coach${reduce ? ' static' : ''}${st.ticking ? ' ticking' : ''}`} data-testid="coach" data-step={step ?? 'finish'} data-touch={touch ? '1' : '0'}>
      {target && !st.ticking && (
        <>
          <div class="coach-ring" data-testid="coach-ring" style={{ left: `${target.x - pad}px`, top: `${target.y - pad}px`, width: `${target.w + pad * 2}px`, height: `${target.h + pad * 2}px` }} />
          {arrow && (
            <div class="coach-arrow" data-testid="coach-arrow" data-angle={Math.round(arrow.rot)} style={{ left: `${arrow.x}px`, top: `${arrow.y}px`, transform: `translate(-50%, -50%) rotate(${arrow.rot}deg)` }}>
              <svg viewBox="-20 -20 40 40" width="40" height="40" aria-hidden="true">
                <path class="coach-arrow-shape" d="M-16 -7 H2 V-15 L17 0 L2 15 V7 H-16 Z" />
              </svg>
            </div>
          )}
          <div class={`coach-hand${meta?.drag ? ' drag' : ''}`} data-testid="coach-hand" style={{ left: `${cx}px`, top: `${cy}px` }} aria-hidden="true">
            <svg viewBox="-6 -22 34 44" width="34" height="44">
              <path d="M0 0 L0 -12 a4 4 0 0 1 8 0 L8 -4 L18 -2 a5 5 0 0 1 4 6 L19 18 L4 18 L-4 6 a3 3 0 0 1 5 -3 L0 0 Z" fill="#ffe0bd" stroke="#8a5a2b" stroke-width="1.6" stroke-linejoin="round" />
            </svg>
          </div>
        </>
      )}
      <div class="coach-bubble" data-testid="coach-bubble">
        <span class={`coach-ico${st.ticking || st.finished ? ' done' : ''}`} aria-hidden="true">
          {st.finished ? '🎉' : meta?.icon}
          {(st.ticking || st.finished) && <i class="coach-tick">✔</i>}
        </span>
        <span class="coach-text" data-testid="coach-text">
          {!touch && meta && !st.finished && (
            <span class="coach-caps">
              {(mode === 'pad' && step === 'move' ? ['◐', 'D-pad'] : meta.caps.map((k) => hintText(k, mode))).map((k) => (
                <kbd key={k}>{k}</kbd>
              ))}
            </span>
          )}
          {text}
        </span>
        <span class="coach-dots" aria-hidden="true">
          {COACH_ORDER.filter((s) => (s !== 'skill' && s !== 'equip') || st.done.includes(s) || st.step === s).map((s) => (
            <i key={s} class={st.done.includes(s) ? 'ok' : s === step ? 'cur' : ''} />
          ))}
        </span>
        <span class="coach-tools">
          <ReadAloudToggle app={app} compact />
          <button type="button" class="coach-skip" data-testid="coach-skip" aria-label="Bỏ qua hướng dẫn" onClick={skip}>
            ✖
          </button>
        </span>
      </div>
    </div>
  );
}

/** Tạm dừng: ❓ học lại + công tắc Đọc to, cạnh nhau. */
export function CoachTools({ app, ic = 24 }: { app: App; ic?: number }) {
  return (
    <div class="coach-tools-row">
      <button type="button" class="btn ghost coach-replay" data-nav data-testid="replay-coach" aria-label="Học chơi lại" onClick={() => app.replayCoach()}>
        <span aria-hidden="true">
          <Icon atlas="icons_ui" frame="help" size={ic} />
        </span>{' '}
        Học chơi
      </button>
      <ReadAloudToggle app={app} ic={ic} />
    </div>
  );
}
