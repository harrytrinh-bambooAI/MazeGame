// K-251231-746 · Giày Gió (`wind_boots`): +15 % tốc trong 20 s, dùng lại làm mới hạn, chịu trần tốc của nghề; không tăng được thì không trừ món.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { parseAsciiLevel } from './level';
import { World } from './world';

const content = getContent();
const IDLE = { mx: 0, my: 0, attack: false, interact: false };
const ROWS = ['#'.repeat(42), '#P' + '.'.repeat(28) + 'X' + '.'.repeat(10) + '#', '#'.repeat(42)];
const mk = () => new World(parseAsciiLevel('wb', 'forest', 1, ROWS), content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 1) });
const cap = content.classes.get('guardian')!.baseSpeed * content.progression.speedMaxMultiplier;
const speedNow = (w: World) => w.hero.runSpeed(1, w.time);

describe('K-746 Giày Gió trong sim', () => {
  it('dữ liệu không đổi: +15 %, 20 giây, làm mới hạn', () => {
    expect(content.consumables.get('wind_boots')!.effect).toEqual({ type: 'speed', amount: 0.15, durationMs: 20_000, stacking: 'refresh' });
  });

  it('dùng → chạy nhanh hơn 15 % (cả quãng đi thật); hết 20 giây về tốc cũ', () => {
    const run = (boots: boolean) => {
      const w = mk();
      if (boots) expect(w.useBoots(w.hero, 'guardian')).toBe(true);
      const x0 = w.hero.pos.x;
      for (let i = 0; i < 60; i++) w.step({ ...IDLE, mx: 1 });
      return w.hero.pos.x - x0;
    };
    expect(run(true) / run(false)).toBeCloseTo(1.15, 2);
    const w = mk();
    const base = w.hero.speed;
    w.useBoots(w.hero, 'guardian');
    w.time += 19_999;
    expect(speedNow(w)).toBeCloseTo(base * 1.15, 6);
    w.time += 2;
    expect(speedNow(w)).toBe(base);
  });

  it('dùng lại → làm mới hạn 20 giây, không cộng dồn', () => {
    const w = mk();
    w.useBoots(w.hero, 'guardian');
    w.time += 15_000;
    expect(w.useBoots(w.hero, 'guardian')).toBe(true);
    w.time += 19_000;
    expect(speedNow(w)).toBeCloseTo(w.hero.speed * 1.15, 6);
  });

  it('trần tốc của nghề: chỉ tăng tới trần; đã kịch trần → false, không có gì đổi', () => {
    const w = mk();
    w.hero.speed = cap - 10;
    expect(w.useBoots(w.hero, 'guardian')).toBe(true);
    expect(speedNow(w)).toBe(cap);
    const full = mk();
    full.hero.speed = cap;
    expect(full.useBoots(full.hero, 'guardian')).toBe(false);
    expect(speedNow(full)).toBe(cap);
  });

  it('👟 nhặt trên map (+25 %) đang chạy → giữ món (false); 👟 đến sau → lấy lớn nhất, không cộng', () => {
    const w = mk();
    w.hero.buffUntil.speed = w.time + 5000;
    expect(w.useBoots(w.hero, 'guardian')).toBe(false);
    const w2 = mk();
    w2.useBoots(w2.hero, 'guardian');
    w2.applyBuff(w2.hero, 'speed');
    expect(speedNow(w2)).toBeCloseTo(w2.hero.speed * 1.25, 6);
  });

  it('bé đang ngã / chỗ đã gỡ / nghề lạ → false', () => {
    const w = mk();
    expect(w.useBoots(w.hero, 'khong_co')).toBe(false);
    w.hero.removed = true;
    expect(w.useBoots(w.hero, 'guardian')).toBe(false);
    w.hero.removed = false;
    w.hero.state = 'down';
    expect(w.useBoots(w.hero, 'guardian')).toBe(false);
  });

  it('chỉ hỏi (`check`) → true nhưng không áp giày', () => {
    const w = mk();
    expect(w.useBoots(w.hero, 'guardian', true)).toBe(true);
    expect(w.hero.boots).toBeNull();
  });
});
