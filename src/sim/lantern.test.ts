// US-VIS-05 · Đèn lồng: dùng món → tầm nhìn +2 ô trong thời lượng theo consumables.json; hết hạn về cũ.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { parseAsciiLevel } from './level';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { DAY_NIGHT, FOG_MIN_SIGHT } from './vision';
import { World } from './world';

const content = getContent();
const lantern = content.consumables.get('lantern')!.effect as { type: string; amount: number; durationMs: number; stacking: string };
const IDLE = { mx: 0, my: 0, attack: false, interact: false };
const stats = (lv = 1) => baseStats(content.classes.get('guardian')!, content.progression, lv);
// Hành lang dài 40 ô, bé ở ô 1; lối thoát (đèn tĩnh 2 ô) ở ô 30 — xa ngoài tầm nhìn của bé.
const ROWS = ['#'.repeat(42), '#P' + '.'.repeat(28) + 'X' + '.'.repeat(10) + '#', '#'.repeat(42)];
const forest = (petId?: 'drone') => new World(parseAsciiLevel('lt', 'forest', 1, ROWS), content, { seed: 's', heroStats: stats(), petId });
/** Đặt giờ rồi chạy 1 bước (bước cộng thêm 1 khung trước khi tính tầm nhìn). */
const at = (w: World, t: number) => {
  w.time = t;
  w.step(IDLE);
  return w.visionRadius;
};
/** Thắp đèn đúng lúc `t` (thời gian sim). */
const light = (w: World, t: number) => {
  w.time = t;
  w.useLantern(w.hero, lantern.amount, lantern.durationMs);
};
const DAY = 60_000;
const NIGHT = DAY_NIGHT.dayMs + 200_000;

describe('US-VIS-05 · Đèn lồng', () => {
  it('dữ liệu: +2 ô, 60 giây, gia hạn khi dùng lại', () => {
    expect(lantern).toEqual({ type: 'vision', amount: 2, durationMs: 60_000, stacking: 'refresh' });
  });

  it('ban ngày: dùng đèn → bán kính +2 ô; hết hạn → về như cũ', () => {
    const w = forest();
    const base = at(w, DAY);
    expect(base).toBe(DAY_NIGHT.dayRadius);
    expect(w.lanternActive(w.hero)).toBe(false);
    light(w, DAY);
    expect(w.lanternActive(w.hero)).toBe(true);
    expect(at(w, DAY + 1)).toBe(base + 2);
    expect(at(w, DAY + lantern.durationMs - 20)).toBe(base + 2);
    expect(at(w, DAY + lantern.durationMs)).toBe(base);
    expect(w.lanternActive(w.hero)).toBe(false);
  });

  it('ban đêm: 4,5 ô → 6,5 ô; hết hạn về 4,5', () => {
    const w = forest();
    expect(at(w, NIGHT)).toBe(DAY_NIGHT.nightRadius);
    light(w, NIGHT);
    expect(at(w, NIGHT + 1000)).toBe(DAY_NIGHT.nightRadius + 2);
    expect(at(w, NIGHT + lantern.durationMs + 1)).toBe(DAY_NIGHT.nightRadius);
  });

  it('đèn còn sáng khi trời chuyển ngày → đêm: luôn = gốc theo giờ + 2', () => {
    const w = forest();
    const t0 = DAY_NIGHT.dayMs - 30_000;
    light(w, t0);
    for (const t of [t0 + 1, DAY_NIGHT.dayMs + 10_000, t0 + lantern.durationMs - 20]) {
      const lit = at(w, t);
      const off = new World(parseAsciiLevel('lt', 'forest', 1, ROWS), content, { seed: 's', heroStats: stats() });
      expect(lit).toBe(at(off, t) + 2);
    }
  });

  it("dùng lại khi đang sáng ('refresh'): không cộng dồn thành +4, hạn tính lại từ lúc dùng", () => {
    const w = forest();
    at(w, DAY);
    light(w, DAY);
    at(w, DAY + 30_000);
    light(w, DAY + 30_000);
    expect(at(w, DAY + 30_001)).toBe(DAY_NIGHT.dayRadius + 2);
    expect(at(w, DAY + 30_000 + lantern.durationMs - 20)).toBe(DAY_NIGHT.dayRadius + 2); // quá hạn cũ, vẫn sáng
    expect(at(w, DAY + 30_000 + lantern.durationMs)).toBe(DAY_NIGHT.dayRadius);
  });

  it('đèn tĩnh (lối thoát) và pet vẫn sáng riêng, đèn lồng chỉ nới vòng của bé (hợp các vùng sáng)', () => {
    const w = forest('drone');
    at(w, NIGHT);
    const row = (tx: number) => w.vision.visible[42 + tx]!;
    const lamp = (tx: number) => w.vision.light[42 + tx]!;
    expect(lamp(30)).toBeGreaterThan(0); // đèn tĩnh lối thoát
    const farBefore = row(7); // bé ở ô 1, đêm 4,5 ô → ô 7 tối
    expect(farBefore).toBe(0);
    const petLight = w.pets.length;
    light(w, NIGHT + 100);
    at(w, NIGHT + 100);
    expect(row(7)).toBe(1); // 6,5 ô
    expect(lamp(30)).toBeGreaterThan(0); // đèn tĩnh không mất
    expect(w.pets.length).toBe(petLight);
  });

  it('sương ban ngày: phần gốc vẫn co theo sương, đèn cộng thêm 2 ô', () => {
    const g = generateMaze({ id: 'm', regionId: 'mist_swamp', seed: 'ms-t', level: 25, params: REGION_MAZE_PARAMS.mist_swamp! });
    const w = new World(g.level, content, { seed: 's', heroStats: stats(25) });
    const fog = g.level.spawns.find((s) => s.kind === 'fog')!;
    w.hero.pos = { x: fog.tx * 64 + 32, y: fog.ty * 64 + 32 };
    const base = at(w, DAY);
    expect(base).toBeCloseTo(5.5, 1);
    light(w, DAY);
    expect(at(w, DAY + 100)).toBe(base + 2);
    const night = at(w, NIGHT);
    expect(night).toBeGreaterThanOrEqual(FOG_MIN_SIGHT); // hết đèn: luật cũ
  });

  it('không dùng món: bé không có đèn (bot/golden không bao giờ bật)', () => {
    const w = forest();
    expect(w.hero.visionBonus).toBe(0);
    expect(w.hero.visionBonusUntil).toBe(0);
    expect(w.lanternActive(w.hero)).toBe(false);
  });
});
