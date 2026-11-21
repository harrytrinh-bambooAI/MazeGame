import { shotPose } from './shotPose';

describe('shotPose: tư thế sprite đạn theo vận tốc thật', () => {
  it.each([
    [1, 0],
    [0, 1],
    [0, -1],
    [-1, 0],
    [1, 1],
    [-1, 2],
    [-3, -1],
  ])('góc xoay = atan2 và tâm đạn trùng điểm va chạm (%f, %f)', (vx, vy) => {
    const q = shotPose(vx, vy, 100, 200);
    expect(q.rot).toBeCloseTo(Math.atan2(vy, vx), 9);
    expect(q.flipY).toBe(vx < 0);
    // Tâm trong hệ sprite = (0, -48·sy) → sau xoay + tịnh tiến phải về đúng (100,200).
    const sy = q.flipY ? -1 : 1;
    const cy = -48 * sy;
    const wx = q.x + -cy * Math.sin(q.rot);
    const wy = q.y + cy * Math.cos(q.rot);
    expect(wx).toBeCloseTo(100, 6);
    expect(wy).toBeCloseTo(200, 6);
  });
  it('đạn bay thẳng đứng không còn nằm ngang', () => {
    expect(Math.abs(shotPose(0, 1, 0, 0).rot - Math.PI / 2)).toBeLessThan(1e-9);
    expect(Math.abs(shotPose(0, -1, 0, 0).rot + Math.PI / 2)).toBeLessThan(1e-9);
  });
});
