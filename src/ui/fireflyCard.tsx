// Thẻ Ba Đom Đóm cuối chuyến: 3 ô đom đóm, mỗi ô một mục tiêu bằng hình; lần lượt sáng lên (kèm tiếng), rồi bay vào bộ đếm.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { App } from '@/app/App';
import type { FireflyResult } from '@/app/fireflies';
import './wave1b.css';

const GOAL_ICON = { exit: '🚪', nodown: '❤️', all: '🧰' } as const;
const GOAL_LABEL = { exit: 'Tới lối ra', nodown: 'Không ai ngã', all: 'Xong hết rương / hợp đồng' } as const;

/** Con đom đóm (SVG nhỏ, sáng hay tắt). */
export function Firefly({ lit, size = 30 }: { lit: boolean; size?: number }) {
  return (
    <svg class={`ff${lit ? ' lit' : ''}`} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <ellipse cx="12" cy="10" rx="7" ry="4" fill="#cfe6ff" opacity={lit ? 0.7 : 0.25} transform="rotate(-30 12 10)" />
      <ellipse cx="20" cy="10" rx="7" ry="4" fill="#cfe6ff" opacity={lit ? 0.7 : 0.25} transform="rotate(30 20 10)" />
      <ellipse cx="16" cy="19" rx="6" ry="7" fill={lit ? '#f4ff7a' : '#3a3f70'} />
      <circle cx="16" cy="11" r="3.4" fill={lit ? '#2b3a10' : '#1c2045'} />
    </svg>
  );
}

export function FireflyTotal({ n, testid, pulse }: { n: number; testid?: string; pulse?: boolean }) {
  return (
    <span class={`ff-total${pulse ? ' pulse' : ''}`} data-testid={testid} title="Đom đóm">
      <Firefly lit size={22} /> <b>{n}</b>
    </span>
  );
}

/** Phát lần lượt: 0 = chưa, 1..3 = đã sáng tới ô i, 4 = đang bay lên bộ đếm, 5 = xong. */
export function FireflyCard({ app, result, onDone }: { app: App; result: FireflyResult; onDone?: () => void }) {
  const rm = typeof window !== 'undefined' && (app.store.get().settings.reduceMotion || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [step, setStep] = useState(rm ? 5 : 0);
  const counter = useRef<HTMLSpanElement>(null);
  const slots = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    if (rm) {
      onDone?.();
      return;
    }
    const timers: number[] = [];
    result.goals.forEach((g, i) => {
      timers.push(
        window.setTimeout(() => {
          setStep(i + 1);
          if (g.ok) app.bus.emit('uiSfx', { name: i === 2 ? 'win' : 'key' });
        }, 500 + i * 650),
      );
    });
    timers.push(window.setTimeout(() => setStep(4), 500 + 3 * 650 + 200));
    timers.push(
      window.setTimeout(() => {
        setStep(5);
        if (result.earned > 0) app.bus.emit('uiSfx', { name: 'coin' });
        onDone?.();
      }, 500 + 3 * 650 + 1200),
    );
    return () => timers.forEach(clearTimeout);
  }, []);
  // Bay lên: đặt hướng bay của từng ô về phía bộ đếm.
  useEffect(() => {
    if (step !== 4 || !counter.current) return;
    const c = counter.current.getBoundingClientRect();
    slots.current.forEach((el) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--dx', `${c.left + c.width / 2 - (r.left + r.width / 2)}px`);
      el.style.setProperty('--dy', `${c.top + c.height / 2 - (r.top + r.height / 2)}px`);
    });
  }, [step]);
  const shown = step >= 5 ? result.total : result.total - result.earned;
  return (
    <div class="ff-card" data-testid="firefly-card" data-step={step} role="group" aria-label={`Đom đóm: ${result.earned} trên 3`}>
      <div class="ff-slots">
        {result.goals.map((g, i) => {
          const lit = g.ok && step > i;
          return (
            <div
              key={g.id}
              ref={(el) => void (slots.current[i] = el)}
              class={`ff-slot${lit ? ' lit' : ''}${lit && step === 4 ? ' fly' : ''}${lit && step >= 5 ? ' gone' : ''}${!g.ok && step > i ? ' miss' : ''}`}
              data-testid={`firefly-slot-${i}`}
              data-lit={lit ? '1' : '0'}
              data-goal={g.id}
              aria-label={`${GOAL_LABEL[g.id]}: ${g.ok ? 'đạt' : 'chưa'}`}
            >
              <span class="ff-goal" aria-hidden="true">{GOAL_ICON[g.id]}</span>
              <Firefly lit={lit} size={34} />
            </div>
          );
        })}
      </div>
      <span ref={counter} class="ff-counter-wrap">
        <FireflyTotal n={shown} testid="firefly-total" pulse={step >= 5 && result.earned > 0} />
      </span>
    </div>
  );
}
