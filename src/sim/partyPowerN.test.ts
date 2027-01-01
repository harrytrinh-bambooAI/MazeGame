// TECH-101 T5 (K-260101-98): sức mạnh theo số bé CÒN LẠI (`powerN`), luật đội vẫn theo `partyN`. AC-101-4-2, 5-3, 6-1, 6-3 (PD-888, PD-917; BALANCE 1.5).
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { parseAsciiLevel } from './level';
import { partyScaleRow } from './party';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT } from './types';
import { STEP_MS, World, type PartySeat, type WorldOptions } from './world';

const content = getContent();
const SEAT: PartySeat = { stats: baseStats(content.classes.get('guardian')!, content.progression, 10) };
const ROWS = ['#############', '#...........#', '#...........#', '#.....P.....#', '#...........#', '#...........#', '#############'];
const OPTS = { creepLive: true, partyCap: 6, foeRespawn: true, partyEase: true };
const level = () => parseAsciiLevel('t', 'forest', 20, ROWS);
const mk = (n: number, o: Partial<WorldOptions> = {}) => new World(level(), content, { seed: 's', party: Array(n).fill(SEAT), ...OPTS, ...o });
const mob = (w: World) => w.spawnEnemy([...content.enemies.values()].find((d) => d.regionId === 'forest')!.id, 2, 2);
const power = (e: { maxHp: number; atk: number; cdMul: number }) => [e.maxHp, e.atk, e.cdMul];
const step = (w: World, ms: number) => {
  for (let t = 0; t < ms; t += STEP_MS) w.step(w.heroes.map(() => NO_INPUT));
};
const retire = (w: World, from: number, to: number) => {
  for (let s = from - 1; s >= to; s--) w.retireSeat(s);
};
const CASES: [number, number][] = [[6, 4], [6, 2], [6, 1], [4, 3], [4, 1], [3, 2], [3, 1], [2, 1]];

describe.each(CASES)('bé rời hẳn %i → %i (AC-101-6-3)', (n, m) => {
  it('quái đang sống giữ hệ số; quái sinh sau theo hàng m; luật đội giữ theo n (AC-101-5-3)', () => {
    const w = mk(n);
    const old = mob(w);
    const before = power(old);
    retire(w, n, m);
    expect(power(old)).toEqual(before);
    expect([w.partyN, w.powerN]).toEqual([n, m]);
    const later = mob(w);
    expect(power(later)).toEqual(power(mob(mk(m))));
    expect(later.speedMul).toBe(1); // tốc quái của đội, không bật ×1,4 của chơi một mình (BALANCE 1.5)
    expect(w.scale).toBe(partyScaleRow(content.combat, n)); // trần một đòn, giờ nằm, giờ đỡ, máu dậy
    const h = w.heroes[0]!;
    w.damageHero(99_999, { x: h.pos.x + 10, y: h.pos.y }, 0, h);
    expect(h.maxHp - h.hp).toBe(Math.round(h.maxHp * partyScaleRow(content.combat, n).maxHitPct));
  });

  it('cả đội ngã → quái thường đặt lại theo hàng m rồi đầy máu (AC-101-4-2, PD-917)', () => {
    const w = mk(n);
    const old = mob(w);
    const want = power(mob(mk(m)));
    retire(w, n, m);
    old.hp = 1;
    for (const h of w.heroes) if (!h.removed) (h.hp = 0), h.setState('down', w.time), (h.downedUntil = w.time + 600_000);
    step(w, content.combat.hero.respawnMs + 200);
    expect(w.heroes.filter((h) => !h.removed).map((h) => h.state)).not.toContain('down');
    expect(power(old)).toEqual(want);
    expect(old.hp).toBe(old.maxHp);
  });
});

describe('không được đổi', () => {
  it('vắng dưới 150 giây (chỉ `removeSeat`) → sức mạnh giữ (AC-101-6-3)', () => {
    const w = mk(4);
    w.removeSeat(3);
    expect(w.powerN).toBe(4);
    expect(power(mob(w))).toEqual(power(mob(mk(4))));
  });

  it('cờ `partyEase` tắt: `retireSeat` chỉ là `removeSeat`', () => {
    const w = mk(4, { partyEase: false });
    w.retireSeat(3);
    expect([w.heroes[3]!.removed, w.powerN]).toEqual([true, 4]);
    expect(power(mob(w))).toEqual(power(mob(mk(4))));
  });

  it('gọi hai lần, ghế không có: không đổi thêm', () => {
    const w = mk(3);
    w.retireSeat(2);
    w.retireSeat(2);
    w.retireSeat(9);
    expect(w.powerN).toBe(2);
  });

  it.each([1, 2, 3, 4, 6])('%i bé không ai rời: bật cờ vẫn giống từng bit', (n) => {
    const play = (partyEase: boolean) => {
      const lv = resolveLevel(content, 'gen:forest:t5', 10, undefined, n).level;
      const w = new World(lv, content, { seed: 't5', party: Array(n).fill(SEAT), ...OPTS, partyEase });
      const bots = w.heroes.map((_, i) => new Bot(w, { chests: false }, i));
      const hash = createHash('sha256');
      for (let t = 0; t < 1800; t++) {
        w.step(bots.map((b) => b.input()));
        w.drainEvents();
        if (t % 300 === 0) hash.update(JSON.stringify([w.rng.state, w.heroes.map((h) => [h.pos, h.hp, h.state]), w.enemies.map((e) => [e.uid, e.pos, e.hp, e.maxHp, e.atk])]));
      }
      return hash.digest('hex');
    };
    expect(play(true)).toBe(play(false));
  }, 400_000);
});

describe('bé mới vào giữa ván (AC-101-6-1)', () => {
  it.each([4, 6])('đội %i có một bé đã rời, bạn mới vào → sức mạnh đếm số bé còn lại + 1; bé đang chơi không đổi', (n) => {
    const w = mk(n - 1);
    w.retireSeat(0);
    const old = mob(w);
    const at = w.heroes.map((h) => JSON.stringify([h.pos, h.hp, h.state]));
    w.addSeat(SEAT);
    expect([w.partyN, w.powerN]).toEqual([n, n - 1]);
    expect(power(mob(w))).toEqual(power(mob(mk(n - 1))));
    expect(w.heroes.slice(0, n - 1).map((h) => JSON.stringify([h.pos, h.hp, h.state]))).toEqual(at);
    expect(power(old)).toEqual(power(mob(mk(n - 2 || 1))));
  });
});

describe('đổi chủ (`rebuildCreep`)', () => {
  it('quái sinh sau khi bé rời (máu khớp hàng m) lấy lại đúng đòn của hàng m; quái cũ giữ nguyên', () => {
    const host = mk(4);
    const a = mob(host);
    host.retireSeat(3);
    host.retireSeat(2);
    const b = mob(host);
    // Bản phản chiếu dựng quái theo hàng lúc dựng màn (4 bé).
    const next = mk(4);
    const a2 = mob(next);
    const b2 = mob(next);
    next.retireSeat(3);
    next.retireSeat(2);
    next.rebuildCreep({ [a2.uid]: a.maxHp, [b2.uid]: b.maxHp });
    expect(power(a2)).toEqual(power(a));
    expect(power(b2)).toEqual(power(b));
  });
});
