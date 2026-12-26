// Tốc độ đi 4 hướng (Harry 26/12: "đi LÊN có vẻ chậm hơn"). Sim phải đối xứng: cùng input → cùng quãng đường,
// cả khi trượt dọc tường và với nghề khác nhau; bàn phím (±1) và cần cảm ứng (độ lớn n < 1) đều đo.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const ROWS = Array.from({ length: 25 }, (_, y) => Array.from({ length: 25 }, (_, x) => (x === 0 || y === 0 || x === 24 || y === 24 ? '#' : x === 12 && y === 12 ? 'P' : '.')).join(''));
const DIRS = { len: [0, -1], xuong: [0, 1], trai: [-1, 0], phai: [1, 0] } as const;

function walk(cls: 'guardian' | 'ranger' | 'mage', mx: number, my: number, steps = 40) {
  const heroStats = baseStats(content.classes.get(cls)!, content.progression, 5);
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 's', heroStats });
  const x0 = w.hero.pos.x;
  const y0 = w.hero.pos.y;
  for (let i = 0; i < steps; i++) w.step({ ...NO_INPUT, mx, my });
  return Math.hypot(w.hero.pos.x - x0, w.hero.pos.y - y0);
}

describe('đi 4 hướng · tốc độ bằng nhau', () => {
  for (const cls of ['guardian', 'ranger', 'mage'] as const)
    for (const n of [1, 0.6]) // 1 = bàn phím / cần gạt hết cỡ; 0.6 = cần gạt nửa chừng
      it(`${cls} · độ lớn ${n}: lên = xuống = trái = phải`, () => {
        const d = Object.entries(DIRS).map(([k, [dx, dy]]) => [k, walk(cls, dx * n, dy * n)] as const);
        const base = d[0]![1];
        expect(base).toBeGreaterThan(TILE * 0.5);
        for (const [k, v] of d) expect(Math.abs(v - base), `${cls} ${k}`).toBeLessThan(0.01);
      });
});
