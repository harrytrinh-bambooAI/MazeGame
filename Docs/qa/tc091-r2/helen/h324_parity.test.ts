// Helen · TC-091-1-4 mở rộng đúng bảng TC: 10 seed × 3 nghề, cờ A engines tắt vs B engines bật 0 Lối, băm tại 600/1800/3600 (30 cặp × 3 mốc).
// Chạy từ src/sim/engines/ (bản sao tạm).
import { createHash } from 'node:crypto';
import { Bot } from '../bot';
import { getContent } from '@/content';
import { characterStats } from '@/domain/items/equipment';
import { parseAsciiLevel } from '../level';
import { World } from '../world';
import { addEnemy } from './testkit';

const content = getContent();
const ROW = '#'.repeat(60);
const ROWS = [ROW, ...Array.from({ length: 12 }, (_, i) => '#' + (i === 1 ? '.P' : '..') + '.'.repeat(56) + '#'), ROW];
const snap = (w: World) =>
  createHash('sha256').update(JSON.stringify({ r: w.rng.state, t: w.tick, h: w.heroes.map((h) => [h.pos, h.hp, h.mana]), e: w.enemies.map((e) => [e.uid, e.pos, e.hp, e.state]), p: (w as any).projectiles?.length ?? null })).digest('hex');
function run(seed: string, cls: 'guardian' | 'mage' | 'ranger', on: boolean) {
  const stats = characterStats(content, { classId: cls, level: 50, equipment: {}, flags: {}, classKit: false }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed, party: [{ stats }], ...(on ? { engines: { lanes: [] } } : {}) });
  w.enemies.length = 0;
  for (let i = 0; i < 12; i++) addEnemy(w, i + 1, 400 + (i % 4) * 60, 150 + Math.floor(i / 4) * 60, 400);
  w.enemies.forEach((e) => (e.freezeUntil = 0));
  const bots = w.heroes.map((_, i) => new Bot(w, {}, i));
  const out: string[] = [];
  for (let i = 1; i <= 3600; i++) { w.step(bots.map((b) => b.input())); if (i === 600 || i === 1800 || i === 3600) out.push(snap(w)); }
  return out;
}
let pairs = 0;
describe('TC-091-1-4 · bật khung 0 Lối = giống từng bit (10 seed × 3 nghề)', () => {
  const seeds = Array.from({ length: 10 }, (_, i) => `h324-${i}`);
  for (const cls of ['guardian', 'mage', 'ranger'] as const) {
    it(`${cls}: 10 seed × 3 mốc`, () => {
      for (const s of seeds) { expect(run(s, cls, true), `${cls}/${s}`).toEqual(run(s, cls, false)); pairs++; }
    }, 300_000);
  }
  it('đủ 30 cặp', () => expect(pairs).toBe(30));
});
