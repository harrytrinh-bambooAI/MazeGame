import { describe, expect, it } from 'vitest';
import { ARROW, placeArrow, type R } from './coachLayout';

const hit = (a: R, b: R) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('coachLayout.placeArrow', () => {
  it('mũi tên nằm trong màn, không đè nút khác khi còn chỗ, và chỉ vào tâm nút', () => {
    const J: R = { x: 560, y: 280, w: 84, h: 84 };
    const K: R = { x: 490, y: 296, w: 56, h: 56 };
    const L: R = { x: 510, y: 225, w: 56, h: 56 };
    const p = placeArrow(J, [K, L], 667, 375);
    const box: R = { x: p.x - ARROW / 2, y: p.y - ARROW / 2, w: ARROW, h: ARROW };
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.w).toBeLessThanOrEqual(667);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(hit(box, J)).toBe(false);
    // hướng chỉ: từ tâm mũi tên theo góc `rot` tới được tâm nút
    const ang = Math.atan2(J.y + J.h / 2 - p.y, J.x + J.w / 2 - p.x);
    const diff = Math.abs(((ang * 180) / Math.PI - p.rot + 540) % 360 - 180);
    expect(diff).toBeLessThan(1);
  });
});
