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
      return d >= s.inner - pad && d <= s.radius + pad;
    }
  }
}
