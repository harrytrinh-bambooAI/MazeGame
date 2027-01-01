// 0.9.9 K-251231-994 (GT-10 · AC-099-10-7, 11-5): bot Người Gọi Thú gọi thú ≥ 1 lần mỗi ván (mỗi bé), qua được màn (0 lượt kẹt).
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { kitSkillsFor } from '@/domain/character/classKit';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import { resolveLevel } from './resolveLevel';
import { World } from './world';

const content = getContent();
const WEAPONS = ['whistle', 'beaststaff', 'vinewhip'] as const;
/** Trùm không bật `creepLive`: bật thì bot tổ 3 chưa hạ được Gấu Rêu trong 8 phút, kể cả tổ 3 Xạ thủ (giới hạn của bot, không riêng Gọi Thú). */
/** [màn, cấp bé và quái]: hai vùng mê cung + một trận trùm. Đủ cấp để ô chiêu có cả chiêu không phải gọi thú. */
const GAMES = [
  ['gen:forest:gt10', 10],
  ['gen:crystal_mine:gt10', 20],
  ['boss:forest', 10],
] as const;

const play = (levelId: string, lv: number, weapon: (typeof WEAPONS)[number], n: number) => {
  const level = resolveLevel(content, levelId, lv, undefined, n).level;
  const seat = { stats: referenceHeroStats(content, 'beastmaster', lv, undefined, undefined, true), gear: referenceHeroGear(content, 'beastmaster', lv), weapon, skills: kitSkillsFor(content, 'beastmaster', lv, undefined, weapon) };
  const w = new World(level, content, { seed: 'gt10', classKit: true, creepLive: !levelId.startsWith('boss:'), party: Array.from({ length: n }, () => seat) });
  const bots = w.heroes.map((_, i) => new Bot(w, i));
  const calls = w.heroes.map(() => 0);
  let done = false;
  let i = 0;
  for (; i < 60 * 60 * 8 && !done; i++) {
    w.step(bots.map((b) => b.input()));
    for (const e of w.drainEvents()) {
      if (e.type === 'skillCast' && e.behavior.startsWith('beast_')) calls[e.seat ?? 0]!++;
      if (e.type === 'exitReached') done = true;
    }
  }
  console.log(`[GT-10] ${levelId} ${weapon} x${n}: xong=${done} ${(w.time / 60000).toFixed(1)} phút · gọi thú ${calls.join('/')} · còn máu ${w.heroes.map((h) => Math.round(h.hp)).join('/')}`);
  return { done, calls, w };
};

describe.each(GAMES)('bot Người Gọi Thú · %s', (levelId, lv) => {
  describe.each([1, 3])('%i bé', (n) => {
    it.each(WEAPONS)('%s: qua màn, mỗi bé gọi thú ≥ 1 lần', (weapon) => {
      const r = play(levelId, lv, weapon, n);
      expect(r.done).toBe(true); // không qua được màn trong 8 phút chơi = kẹt
      expect(Math.min(...r.calls)).toBeGreaterThanOrEqual(1);
    }, 400_000);
  });
});
