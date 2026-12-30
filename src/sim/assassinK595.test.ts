// K-251231-595 · L2: Phi Tiêu đang tàng hình, chỉ viên ĐẦU của lượt bắn là đòn hiểm ×2,5 (giống Song Đoản Đao chỉ nhát đầu); các viên sau tính thường.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { kitCombat } from '@/domain/character/classKit';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { World, type PartySeat } from './world';

const content = getContent();
const stats = baseStats(content.classes.get('guardian')!, content.progression, 5);
const BIG = ['#########################', '#.......................#', '#.......................#', '#.......................#', '#.........P.............#', '#.......................#', '#.......................#', '#.......................#', '#########################'];
const seat: PartySeat = { stats: { ...stats, mana: 9999 } };
const mk = (n: 1 | 2 = 1) => new World(parseAsciiLevel('t', 'forest', 1, BIG), content, { seed: 's', ...(n > 1 ? { party: [seat, seat] } : { heroStats: { ...stats, mana: 9999 } }) });

describe('K-595 L2 · Phi Tiêu lúc ẩn: chỉ viên đầu là đòn hiểm', () => {
  it('count 2 đang tàng hình: viên 1 stealthed (×2,5), viên 2 không; lần bắn kế (đã hết ẩn) cả hai không', () => {
    const w = mk();
    w.hero.weapon = 'shuriken';
    w.hero.applyKit({ ...kitCombat(content, 'assassin', 50)!, backstabMul: 2.5 });
    w.hero.setFacing(1, 0);
    w.hero.stealthUntil = w.time + 60000;
    w.step(NO_INPUT);
    for (let i = 0; i < 30 && w.heroShots.length < 2; i++) w.step({ ...NO_INPUT, ...(i === 0 ? { attack: true } : {}) } as typeof NO_INPUT);
    expect(w.heroShots.length).toBe(2);
    expect(w.heroShots.map((s) => !!s.stealthed)).toEqual([true, false]);
    expect(w.hero.stealthUntil).toBeLessThanOrEqual(w.time); // viên đầu làm hết ẩn
  });
});
