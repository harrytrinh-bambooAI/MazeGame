// Rèn theo nhịp (đợt 3A): sau "Chế tạo" (đã thành công, đúng chỉ số) — 3 nhịp búa: vòng sáng khép vào nút ⚒ thì chạm.
// Cửa sổ rộng (data/album.json forge), ⏭ bỏ qua luôn có. 3/3 chuẩn → món có viền lấp lánh (cờ trang trí, không đổi chỉ số/giá).
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import { haptic } from '@/app/haptics';
import { beatExpired, beatTimes, isSparkling, judgeTap, type BeatResult } from '@/domain/forge';
import { CloseX } from './closeX';
import { useKeyboardNav } from './hooks';
import { Icon } from './icons';
import { reducedMotion } from './atlasSprite';
import './forgeGame.css';

let actx: AudioContext | null = null;
function tone(app: App, freq: number, dur: number, type: OscillatorType, slideTo?: number, delay = 0, vol = 0.08) {
  const s = app.store.get().settings;
  if (s.muted || s.sfxOn === false || s.sfxVolume <= 0) return;
  try {
    actx ??= new AudioContext();
    if (actx.state === 'suspended') void actx.resume();
    const t = actx.currentTime + delay;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol * s.sfxVolume, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination);
    o.start(t);
    o.stop(t + dur);
  } catch {
    // Không có âm thanh — vẫn chơi được.
  }
}

const RING_NEAR = 52;

/** Dấu lấp lánh trên biểu tượng món (balo/chi tiết/ô đồ). Chỉ hình. */
export function Sparkle({ on, children }: { on?: boolean; children: preact.ComponentChildren }) {
  return (
    <span class={`spark-wrap ${on ? 'spark' : ''}`} data-sparkle={on ? '1' : undefined}>
      {children}
      {on && (
        <i class="spark-mark" aria-label="Lấp lánh" role="img">
          ✨
        </i>
      )}
    </span>
  );
}

export interface ForgeItem {
  itemId: string;
  icon: string;
  color: string;
}

export function ForgeGame({ app, item, onClose }: { app: App; item: ForgeItem; onClose: () => void }) {
  const cfg = app.content.album.forge;
  const t0 = useRef(performance.now() + 700);
  const [t, setT] = useState(-700);
  const [results, setResults] = useState<BeatResult[]>([]);
  const res = useRef<BeatResult[]>([]);
  const [pulse, setPulse] = useState(0);
  const [sparkle, setSparkle] = useState(false);
  const calm = reducedMotion();
  const done = results.length >= cfg.beats;

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const now = performance.now() - t0.current;
      setT(now);
      // Nhịp quá hạn mà chưa chạm → trượt (nhẹ nhàng).
      while (res.current.length < cfg.beats && beatExpired(cfg, res.current.length, now)) push('miss');
      if (res.current.length < cfg.beats) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  function push(r: BeatResult) {
    res.current = [...res.current, r];
    setResults(res.current);
    if (res.current.length === cfg.beats) {
      const ok = isSparkling(cfg, res.current);
      setSparkle(ok);
      if (ok) {
        void app.cmd('craft.sparkle', { itemId: item.itemId });
        [660, 880, 1320].forEach((f, i) => tone(app, f, 0.25, 'triangle', undefined, i * 0.1 + 0.1));
      }
    }
  }

  const i = results.length;
  const tap = () => {
    if (i >= cfg.beats) return;
    const now = performance.now() - t0.current;
    if (now < beatTimes(cfg, i).start) return; // vòng chưa hiện: bỏ qua, không phạt
    const j = judgeTap(cfg, i, now);
    haptic(app.store.get().settings, j.result === 'perfect' ? 25 : 10);
    if (j.result === 'perfect') {
      tone(app, 240, 0.09, 'square', 90);
      tone(app, 1400, 0.05, 'sawtooth', 600, 0, 0.03);
      tone(app, 880, 0.16, 'triangle', 1320, 0.04);
    } else tone(app, 170, 0.15, 'triangle', 110);
    setPulse((n) => n + 1);
    push(j.result);
  };

  const bt = i < cfg.beats ? beatTimes(cfg, i) : null;
  const ringOn = !!bt && t >= bt.start;
  const p = bt ? Math.min(1, Math.max(0, (t - bt.start) / cfg.closeMs)) : 1;
  const inWin = !!bt && Math.abs(t - bt.target) <= cfg.windowMs;
  const R = RING_NEAR + (1 - p) * 34;
  const state = done ? 'done' : t < 0 ? 'ready' : 'play';
  const nav = useKeyboardNav(onClose); // Esc / ○ = bỏ qua rèn (UI-DLG-01)

  return (
    <div ref={nav} class={`forge-overlay ${calm ? 'calm' : ''}`} data-testid="forge-game" data-state={state} data-beat={i} data-ring={ringOn ? '1' : '0'} data-window={inWin ? '1' : '0'} data-results={results.join(',')} data-sparkle={sparkle ? '1' : '0'}>
      <div class="forge-card">
        <CloseX onClose={onClose} label="Bỏ qua" testid="forge-skip" />
        <div class="forge-left">
          <div class={`forge-item ${done && sparkle ? 'shiny' : ''}`}>
            <Icon atlas="icons_items" frame={item.icon} size={72} />
            {done && sparkle && <i class="spark-mark big">✨</i>}
          </div>
          <div class="forge-pips" aria-hidden="true">
            {Array.from({ length: cfg.beats }, (_, n) => (
              <span key={n} class={`pip ${results[n] ?? (n === i ? 'cur' : '')}`}>
                {results[n] === 'perfect' ? '⭐' : results[n] === 'miss' ? '💨' : '○'}
              </span>
            ))}
          </div>
        </div>
        <div class="forge-stage">
          <svg viewBox="-90 -90 180 180" width="170" height="170" aria-hidden="true">
            <circle r={RING_NEAR} fill="none" stroke={inWin ? '#9bff3c' : '#ffffff80'} stroke-width={inWin ? 5 : 3} stroke-dasharray={inWin ? undefined : '6 6'} />
            {ringOn && <circle r={R} fill="none" stroke={inWin ? '#9bff3c' : '#ff9a2e'} stroke-width="6" opacity={0.95} />}
          </svg>
          {!done ? (
            <button key={pulse} class={`forge-hammer ${pulse ? 'hit' : ''}`} data-nav data-testid="forge-hammer" aria-label="Đập búa" onPointerDown={(e) => (e.preventDefault(), tap())} onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), tap())}>
              ⚒
            </button>
          ) : (
            <button class="forge-hammer ok" data-nav data-testid="forge-done" aria-label="Xong" onClick={onClose}>
              ✅
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
