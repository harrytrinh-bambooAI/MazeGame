// Đi LÊN không được chậm hơn 3 hướng còn lại (Harry 26/12): vector cần ảo đối xứng 4 hướng, bất kể độ lệch.
import { joystickVector } from './joystick';

describe('cần ảo · 4 hướng đối xứng', () => {
  const R = 60;
  for (const d of [20, 30, 45, 60, 90]) {
    it(`lệch ${d}px: độ lớn lên = xuống = trái = phải`, () => {
      const up = joystickVector(0, -d, R);
      const down = joystickVector(0, d, R);
      const left = joystickVector(-d, 0, R);
      const right = joystickVector(d, 0, R);
      expect(up.my).toBeCloseTo(-down.my, 9);
      expect(Math.abs(up.my)).toBeCloseTo(Math.abs(left.mx), 9);
      expect(Math.abs(up.my)).toBeCloseTo(right.mx, 9);
    });
  }
  it('vùng chết như nhau mọi hướng, hết cỡ ở R', () => {
    for (const [x, y] of [[0, -5], [0, 5], [-5, 0], [5, 0]] as const) expect(joystickVector(x, y, R)).toEqual({ mx: 0, my: 0 });
    expect(joystickVector(0, -R, R).my).toBeCloseTo(-1, 9);
    expect(joystickVector(0, -3 * R, R).my).toBeCloseTo(-1, 9);
  });
});
