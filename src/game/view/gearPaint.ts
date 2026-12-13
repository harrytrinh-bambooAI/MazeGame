// Vẽ danh sách hình thuần (gearProps.ts) lên một Graphics của Phaser.
import type Phaser from 'phaser';
import type { Shape } from './gearProps';

export function paintShapes(g: Phaser.GameObjects.Graphics, shapes: readonly Shape[], alphaMul = 1) {
  for (const s of shapes) {
    const a = (s.alpha ?? 1) * alphaMul;
    switch (s.k) {
      case 'rect':
        g.fillStyle(s.color, a);
        if (s.r) g.fillRoundedRect(s.x, s.y, s.w, s.h, s.r);
        else g.fillRect(s.x, s.y, s.w, s.h);
        break;
      case 'circle':
        g.fillStyle(s.color, a).fillCircle(s.x, s.y, s.r);
        break;
      case 'ring':
        g.lineStyle(s.w, s.color, a).strokeCircle(s.x, s.y, s.r);
        break;
      case 'line':
        g.lineStyle(s.w, s.color, a).lineBetween(s.x1, s.y1, s.x2, s.y2);
        break;
      case 'poly': {
        g.fillStyle(s.color, a).beginPath();
        g.moveTo(s.pts[0]!, s.pts[1]!);
        for (let i = 2; i < s.pts.length; i += 2) g.lineTo(s.pts[i]!, s.pts[i + 1]!);
        g.closePath().fillPath();
        break;
      }
    }
  }
}
