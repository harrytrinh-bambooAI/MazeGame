// Helen · TC-091-6-8 (bản gần đúng, tools/bench-engine.mjs chưa có): bot đánh 20 quái trâu 3600 tick, mỗi nghề × cấp 1/10/20/30/35/40,
// tầng theo cấp (T0, T1, T2, T3, T4, T4), ⭐ 0; so "có cỗ máy" với "không cỗ máy" (cùng seed). Chạy từ src/sim/engines/ (bản sao tạm).
import { Bot } from '../bot';
import { getContent } from '@/content';
import { characterStats } from '@/domain/items/equipment';
import { parseAsciiLevel } from '../level';
import { World } from '../world';
import { addEnemy } from './testkit';

const content = getContent();
const ROW = '#'.repeat(60);
const ROWS = [ROW, ...Array.from({ length: 12 }, (_, i) => '#' + (i === 1 ? '.P' : '..') + '.'.repeat(56) + '#'), ROW];
function dmg(cls: 'guardian' | 'mage' | 'ranger', level: number, lane: any, star: number) {
  const stats = characterStats(content, { classId: cls, level, equipment: {}, flags: {}, classKit: false }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'h324-curve', party: [{ stats }], ...(lane ? { engines: { lanes: [lane] } } : {}) });
  w.enemies.length = 0;
  for (let i = 0; i < 20; i++) addEnemy(w, i + 1, 300 + (i % 5) * 50, 120 + Math.floor(i / 5) * 50, 1e9);
  w.enemies.forEach((e) => (e.freezeUntil = 0));
  const bot = new Bot(w, {}, 0);
  for (let i = 0; i < 3600; i++) w.step([bot.input()]);
  return { total: w.enemies.reduce((a, e) => a + (e.maxHp - e.hp), 0), single: 0 };
}
const TIER: Record<number, number> = { 1: 0, 10: 1, 20: 2, 30: 3, 35: 4, 40: 4 };
it('bảng đo', () => {
  const rows: string[] = [];
  for (const cls of ['guardian', 'mage', 'ranger'] as const) {
    const lane = content.engines.lanes.find((l: any) => l.classId === cls)!;
    for (const lv of [1, 10, 20, 30, 35, 40]) {
      const t = lane.tiers[TIER[lv]!]!;
      const mk = (star: number) => ({ kind: lane.engine, params: { ...t.params } as any });
      const off = dmg(cls, lv, null, 0).total;
      const on0 = dmg(cls, lv, mk(0), 0).total;
      rows.push(`${cls}|L${lv}|T${TIER[lv]}|off=${Math.round(off)}|on=${Math.round(on0)}|ratio=${(on0 / off).toFixed(3)}`);
    }
  }
  console.log('CURVE\n' + rows.join('\n'));
}, 600_000);
