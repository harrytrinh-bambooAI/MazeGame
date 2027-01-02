// US-102 K-220: hai bot đo mới của BALANCE 2.9 phải khác bot thường đúng chỗ.
import { describe, expect, it } from 'vitest';
import { Bot, type BotOptions } from './bot';
import { at, content, mk, seats } from './holdTestKit';
import { holdLevelId } from '@/domain/race';
import { resolveLevel } from './resolveLevel';
import { World } from './world';
import { holdOf } from './mechanisms/hold';

const MELEE = content.hold.enemyByRegion['forest']![0];

/** Đợt đang chạy, bé ở giữa sân; trả hướng đi của bot sau `ticks` bước đứng yên (giờ vẫn trôi). */
function scene(opts: BotOptions) {
  const w = mk(1);
  const h = holdOf(w);
  h.ph = 'wave';
  h.sent = 99;
  w.heroes[0]!.pos = at(15, 11);
  return { w, h, bot: new Bot(w, opts, 0) };
}

describe('bot «quên cổng»', () => {
  it('còn con khác thì đi tới con đó dù quái phá cổng ở sát; hết con khác thì mới tới quái phá cổng', () => {
    const { w, h, bot } = scene({ holdPersona: 'forget' });
    const rush = h.spawnFoe(w, MELEE, 17, 11);
    rush.rusher = true;
    const far = h.spawnFoe(w, MELEE, 9, 8);
    const first = bot.input();
    expect([first.attack, first.mx < 0]).toEqual([false, true]);
    w.hitEnemy(far, 1e9, far.pos, 0, 0);
    expect(bot.input().mx).toBeGreaterThan(0);
  });

  it('bot thường thì đánh ngay con gần', () => {
    const { w, h, bot } = scene({});
    h.spawnFoe(w, MELEE, 16, 11).rusher = true;
    h.spawnFoe(w, MELEE, 9, 8);
    expect(bot.input().mx).toBeGreaterThan(0);
  });
});

describe('bot «bé nhỏ»', () => {
  it('thấy quái chậm 1 giây, chỉ đánh thường', () => {
    const { w, h, bot } = scene({ holdPersona: 'child' });
    h.spawnFoe(w, MELEE, 16, 11);
    const t0 = w.time;
    let first = -1;
    const skills = new Set<unknown>();
    for (let i = 0; i < 300; i++) {
      const input = bot.input();
      if (input.skill) skills.add(input.skill);
      if (input.attack && first < 0) first = w.time - t0;
      w.time += 1000 / 60;
    }
    expect(first).toBeGreaterThanOrEqual(999);
    expect(first).toBeLessThan(1100);
    expect([...skills]).toEqual([]);
  });
});

describe('bot «Giữ Đèn»', () => {
  /** Đợt đang chạy, cả đội đứng cạnh Đèn; một con ở đường trái, một con ở đường phải, đều ngoài tầm đánh. */
  function lampScene(n: number, opts: BotOptions = {}) {
    const w = new World(resolveLevel(content, holdLevelId('forest', 'thu', 'lamp'), 5).level, content, { seed: 's', party: seats(n) });
    const h = holdOf(w);
    h.ph = 'wave';
    h.sent = 99;
    w.heroes.forEach((hero, i) => (hero.pos = at(12, 9 + i)));
    const left = h.spawnFoe(w, MELEE, 5, 9);
    const right = h.spawnFoe(w, MELEE, 22, 10);
    const go = () => w.heroes.map((_, i) => Math.sign(new Bot(w, opts, i).input().mx));
    return { w, h, left, right, go };
  }

  it('chạy về phía có quái; đội 2, 3 bé chia hai phía, phía mình hết quái thì sang phía kia', () => {
    const one = lampScene(1);
    one.left.setState('dead', 0);
    one.left.hp = 0;
    expect(one.go()).toEqual([1]);
    const three = lampScene(3);
    expect(three.go()).toEqual([-1, 1, -1]);
    three.right.hp = 0;
    three.right.setState('dead', 0);
    expect(three.go()).toEqual([-1, -1, -1]);
  });

  it('«dính nhau»: cả đội cùng một phía', () => {
    expect(new Set(lampScene(3, { holdPersona: 'stick' }).go()).size).toBe(1);
  });
});
