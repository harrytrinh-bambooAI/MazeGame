// K-260101-214: lướt quãng lẻ (sau lưng quái, trượt dọc tường) không được lặp vô hạn khi phần còn lại nhỏ hơn sai số dấu phẩy động.
import { expect, it } from 'vitest';
import { getContent } from '@/content';
import { Rng } from '@/core/rng';
import { characterStats } from '@/domain/items/equipment';
import { parseAsciiLevel } from './level';
import { getSkill } from './skills';
import { World } from './world';

const W = 25;
const H = 13;
const ROWS = Array.from({ length: H }, (_, y) => (y === 0 || y === H - 1 ? '#'.repeat(W) : '#' + Array.from({ length: W - 2 }, (_, x) => (y === 6 && x === 2 ? 'P' : '.')).join('') + '#'));

it('6.000 lần lướt quãng lẻ trên sàn thật: lần nào cũng dừng', () => {
  const content = getContent();
  const heroStats = characterStats(content, { classId: 'assassin', level: 20, equipment: {}, flags: {}, classKit: true }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'run', heroStats });
  w.enemies.length = 0;
  const rng = new Rng('dash-hang');
  const move = w.moveHero.bind(w);
  let steps = 0;
  w.moveHero = (...a) => {
    if (++steps > 1000) throw new Error('lướt lặp vô hạn');
    return move(...a);
  };
  let hang = 0;
  for (let i = 0; i < 6000; i++) {
    const a = rng.next() * Math.PI * 2;
    w.hero.pos = { x: 100 + rng.next() * 1300, y: 100 + rng.next() * 600 };
    w.hero.setFacing(Math.cos(a), Math.sin(a));
    steps = 0;
    try {
      getSkill('dash').release(w, { id: 't', params: { tiles: Math.hypot(1 + rng.next() * 3, rng.next() * 2) } } as never, w.hero);
    } catch {
      hang++;
    }
  }
  expect(hang).toBe(0);
});
