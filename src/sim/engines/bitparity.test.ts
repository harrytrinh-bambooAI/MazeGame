// US-091-1 · AC-091-1-4 (TC-091-1-4): bật khung `engines` nhưng chưa bé nào có Lối → trạng thái sim giống từng bit với tắt.
import { createHash } from 'node:crypto';
import { Bot } from '../bot';
import type { World } from '../world';
import { addEnemy, mkWorld } from './testkit';

const snap = (w: World) =>
  createHash('sha256')
    .update(JSON.stringify({ r: w.rng.state, t: w.tick, h: w.heroes.map((h) => [h.pos, h.hp, h.mana]), e: w.enemies.map((e) => [e.uid, e.pos, e.hp, e.state]) }))
    .digest('hex');

function run(seed: string, on: boolean, seats: number) {
  const w = mkWorld(on ? { lanes: [] } : undefined, seats, seed);
  for (let i = 0; i < 12; i++) addEnemy(w, i + 1, 400 + (i % 4) * 60, 150 + Math.floor(i / 4) * 60, 400);
  w.enemies.forEach((e) => (e.freezeUntil = 0));
  const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
  const out: string[] = [];
  for (let i = 1; i <= 3600; i++) {
    w.step(bots.map((b) => b.input()));
    if (i === 600 || i === 1800 || i === 3600) out.push(snap(w));
  }
  return out;
}

describe('bật khung chưa Lối = giống từng bit', () => {
  it.each(['a', 'b', 'c'])('seed %s: 1 và 3 bé, băm tại 600/1800/3600 bằng nhau', (seed) => {
    for (const seats of [1, 3]) expect(run(seed, true, seats), `${seed}/${seats}`).toEqual(run(seed, false, seats));
  }, 400_000); // T7: trần rộng để máy tải nặng không đỏ giả ở cổng "giống từng bit"
});
