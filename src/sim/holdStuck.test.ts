// US-102 K-219: quái bị bé chắn hoặc đánh bật lùi không phải quái kẹt (AC-102-4-10, 4-14, 4-18). Gốc của các lần cứu ở Thành Cổ.
import { describe, expect, it } from 'vitest';
import { at, away, content, mk, REGIONS, run } from './holdTestKit';
import { holdOf } from './mechanisms/hold';
import { STEP_MS, type World } from './world';
import type { Enemy } from './enemy';

/** Mọi loại quái của mọi vùng, và boss nhỏ (con cận chiến dạng tinh anh). */
const KINDS = REGIONS.flatMap((region) => {
  const ids = content.hold.enemyByRegion[region]!;
  return [...ids.map((id) => ({ region, id, boss: false })), { region, id: ids[0], boss: true }];
});

function one(region: string, id: string, boss: boolean) {
  const w = mk(1, { region });
  away(w);
  const e = holdOf(w).spawnFoe(w, id, 3, 3, boss);
  e.hp = e.maxHp = 1e9;
  return { w, e };
}
/** Bé ẩn (quái thường không thấy nên không rẽ) đứng chắn ngay trước mặt quái, bên phải nó. */
const block = (w: World, e: Enemy) => {
  const h = w.heroes[0]!;
  h.stealthUntil = h.veilUntil = 1e12;
  h.pos = { x: e.pos.x + (e.radius + h.radius) / 2, y: e.pos.y };
};

describe('bé đứng chắn đường', () => {
  it('quái đang đi không bị đẩy lùi: mọi loại vẫn tiến, 0 lần cứu', () => {
    for (const { region, id, boss } of KINDS) {
      const { w, e } = one(region, id, boss);
      const x = e.pos.x;
      for (let i = 0; i < 300; i++) (block(w, e), run(w, STEP_MS));
      expect([holdOf(w).rescued, e.pos.x > x + 128], `${id}${boss ? ' boss' : ''}`).toEqual([0, true]);
    }
  });

  it('quái phá cổng đang đứng đánh: bé đứng đè lên cũng không đẩy nó ra, cổng vẫn mất máu', () => {
    const w = mk(1);
    away(w);
    const h = holdOf(w);
    const e = h.spawnFoe(w, content.hold.enemyByRegion['forest']![0], 16, 8);
    e.rusher = true;
    run(w, 4000);
    expect(h.modeOf(e.uid)).toBe('slot');
    const gate = h.hp;
    const stand = { ...e.pos };
    for (let i = 0; i < 300; i++) ((w.heroes[0]!.pos = { x: e.pos.x - 10, y: e.pos.y }), run(w, STEP_MS));
    expect(Math.hypot(e.pos.x - stand.x, e.pos.y - stand.y)).toBeLessThan(8);
    expect(gate - h.hp).toBeGreaterThanOrEqual(2);
    expect(h.rescued).toBe(0);
  });
});

describe('bé đánh bật lùi liên tục', () => {
  it('không tính là kẹt: 0 lần cứu', () => {
    for (const { region, id, boss } of KINDS) {
      const { w, e } = one(region, id, boss);
      const h = w.heroes[0]!;
      h.stealthUntil = h.veilUntil = 1e12;
      run(w, 2000);
      for (let i = 0; i < 40; i++) {
        w.hitEnemy(e, 1, { x: e.pos.x + 40, y: e.pos.y }, 400, 0);
        run(w, 550);
      }
      expect(holdOf(w).rescued, `${id}${boss ? ' boss' : ''}`).toBe(0);
    }
  });

  it('bật lùi xong thì kẹt thật vẫn được cứu', () => {
    const { w, e } = one('forest', content.hold.enemyByRegion['forest']![0], false);
    w.heroes[0]!.stealthUntil = w.heroes[0]!.veilUntil = 1e12;
    w.hitEnemy(e, 1, { x: e.pos.x + 40, y: e.pos.y }, 400, 0);
    run(w, 500);
    const pin = { ...at(3, 3) };
    for (let i = 0; i < 200; i++) ((e.pos = { ...pin }), run(w, STEP_MS));
    expect(holdOf(w).rescued).toBe(1);
  });
});

describe('bị làm chậm', () => {
  it('chậm nặng không phải kẹt: vẫn tiến, 0 lần cứu', () => {
    const { w, e } = one('forest', content.hold.enemyByRegion['forest']![0], false);
    w.slowAt = () => 0.2;
    const x = e.pos.x;
    run(w, 20000);
    expect([holdOf(w).rescued, e.pos.x > x + 128]).toEqual([0, true]);
  });

  it('kẹt thật trong vùng chậm vẫn được cứu', () => {
    const { w, e } = one('forest', content.hold.enemyByRegion['forest']![0], false);
    w.slowAt = () => 0.5;
    const pin = { ...at(3, 3) };
    for (let i = 0; i < 420; i++) ((e.pos = { ...pin }), run(w, STEP_MS));
    expect(holdOf(w).rescued).toBe(1);
  });
});
