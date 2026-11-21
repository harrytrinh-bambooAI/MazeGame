// Kiểm tra điểm nằm trong vùng báo trước (dùng cho đòn boss/quái và để bot né vùng cam).
import type { Vec } from './grid';
import type { TelegraphShape } from './types';

/** Điểm p (bán kính pad) có chạm vùng s không. */
export function inShape(s: TelegraphShape, p: Vec, pad = 0): boolean {
  const dx = p.x - s.from.x;
  const dy = p.y - s.from.y;
  switch (s.type) {
    case 'circle':
      return Math.hypot(dx, dy) <= s.radius + pad;
    case 'lane':
    case 'aim': {
      const along = dx * s.dir.x + dy * s.dir.y;
      const across = Math.abs(dx * -s.dir.y + dy * s.dir.x);
      const half = s.type === 'lane' ? s.width / 2 : 8;
      return along >= -pad && along <= s.length + pad && across <= half + pad;
    }
    case 'fan': {
      const d = Math.hypot(dx, dy);
      if (d > s.radius + pad) return false;
      if (d < pad + 1) return true;
      return (dx * s.dir.x + dy * s.dir.y) / d >= Math.cos(((s.arcDeg / 2) * Math.PI) / 180);
    }
    case 'ring': {
      const d = Math.hypot(dx, dy);
      if (d < s.inner - pad || d > s.radius + pad) return false;
      if (s.gap && d > 1) {
        // Trong khe (trừ phần pad ở mép khe) → an toàn. Nhiều khe chia đều quanh vòng.
        const n = s.gap.count ?? 1;
        const half = (s.gap.deg / 2) * (Math.PI / 180) - Math.asin(Math.min(1, pad / d));
        const base = Math.atan2(s.gap.dir.y, s.gap.dir.x);
        const a = Math.atan2(dy, dx);
        for (let k = 0; k < n && half > 0; k++) {
          const diff = Math.abs(((a - base - (k * 2 * Math.PI) / n + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
          if (diff <= half) return false;
        }
      }
      return true;
    }
  }
}
