// Bảo đảm Huyền thoại (K-251, LOOT-BOSS-ELITE §3): dải N chấm cam, đã đếm = đặc, còn lại = viền. Không chữ số, không ⭐.
import './pityDots.css';

export function PityDots({ count, need, pulse = false, reduceMotion = false }: { count: number; need: number; pulse?: boolean; reduceMotion?: boolean }) {
  const filled = Math.max(0, Math.min(count, need));
  return (
    <span class={`pity-dots${pulse && !reduceMotion ? ' pulse' : ''}`} role="img" aria-label="🟠" data-testid="pity-dots" data-count={filled} data-need={need} data-guaranteed={pulse ? '1' : '0'}>
      {Array.from({ length: need }, (_, i) => (
        <i key={i} class={`pity-dot${i < filled ? ' on' : ''}`} />
      ))}
    </span>
  );
}
