// K-251231-753 · Khiên bong bóng (`bubble_shield`): hấp thụ 30 % máu tối đa trong 15 s, dùng lại thì thay mới; đang có khiên lớn hơn thì giữ món.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { parseAsciiLevel } from './level';
import { World } from './world';

const content = getContent();
const ROWS = ['#'.repeat(42), '#P' + '.'.repeat(28) + 'X' + '.'.repeat(10) + '#', '#'.repeat(42)];
const mk = () => new World(parseAsciiLevel('bs', 'forest', 1, ROWS), content, { seed: 's', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 10) });
/** Một đòn từ phía sau lưng (không được tự đỡ bằng khiên tay), bỏ bất tử của đòn trước. */
const hit = (w: World, atk: number) => {
  const h = w.hero;
  h.iframesUntil = 0;
  w.damageHero(atk, { x: h.pos.x - h.facing.x * 30, y: h.pos.y - h.facing.y * 30 }, 0, h);
};
const full = (w: World) => Math.round(w.hero.maxHp * 0.3);

describe('K-753 Khiên bong bóng trong sim', () => {
  it('dữ liệu không đổi: 30 %, 15 giây, thay mới', () => {
    expect(content.consumables.get('bubble_shield')!.effect).toEqual({ type: 'shield', amount: 0.3, durationMs: 15_000, stacking: 'replace' });
  });

  it('dùng → khiên 30 % máu tối đa, đỡ đòn trước khi trừ máu', () => {
    const w = mk();
    expect(w.useShield(w.hero)).toBe(true);
    expect(w.hero.gearShield).toBe(full(w));
    expect(w.hero.gearShieldUntil).toBe(w.time + 15_000);
    hit(w, 10);
    expect(w.hero.hp).toBe(w.hero.maxHp);
    expect(w.hero.gearShield).toBeLessThan(full(w));
  });

  it('hết 15 giây → khiên mất, đòn trừ thẳng máu', () => {
    const w = mk();
    w.useShield(w.hero);
    w.time += 15_000;
    hit(w, 10);
    expect(w.hero.gearShield).toBe(0);
    expect(w.hero.hp).toBeLessThan(w.hero.maxHp);
  });

  it('dùng lại → đầy lại 30 % và 15 giây mới, không cộng dồn', () => {
    const w = mk();
    w.useShield(w.hero);
    hit(w, 30);
    w.time += 9_000;
    expect(w.useShield(w.hero)).toBe(true);
    expect(w.hero.gearShield).toBe(full(w));
    expect(w.hero.gearShieldUntil).toBe(w.time + 15_000);
  });

  it('đang có khiên lớn hơn → giữ món, khiên kia nguyên; khiên lớn đã hết hạn thì dùng được', () => {
    const w = mk();
    w.hero.gearShield = full(w) + 20;
    w.hero.gearShieldUntil = w.time + 3000;
    expect(w.useShield(w.hero)).toBe(false);
    expect([w.hero.gearShield, w.hero.gearShieldUntil]).toEqual([full(w) + 20, w.time + 3000]);
    w.time += 3000;
    expect(w.useShield(w.hero)).toBe(true);
    expect(w.hero.gearShield).toBe(full(w));
  });

  it('khiên bộ đồ bật lúc trúng đòn không xoá khiên của món; khiên món hết thì khiên bộ đồ bật lại như cũ', () => {
    const w = mk();
    w.hero.gearShieldPct = 0.2;
    w.hero.gearShieldCdMs = 1000;
    w.useShield(w.hero);
    hit(w, 10);
    const left = w.hero.gearShield;
    w.time += 6_000; // khiên bộ đồ (5 s) nếu đã đè lên thì giờ đã hết
    hit(w, 10);
    expect(w.hero.hp).toBe(w.hero.maxHp);
    expect(w.hero.gearShield).toBeLessThan(left);
    w.time += 10_000;
    hit(w, 10);
    expect(w.hero.gearShield).toBe(Math.round(w.hero.maxHp * 0.2));
    expect(w.hero.gearShieldUntil).toBe(w.time + content.combat.gear.shieldMs);
  });

  it('khiên từ nguồn khác (🛡️ nhặt trên map) không bị xoá khi món tới hạn', () => {
    const w = mk();
    w.useShield(w.hero);
    w.time += 10_000;
    w.applyBuff(w.hero, 'shield');
    w.time += 6_000; // quá hạn của món, chưa quá hạn 🛡️
    hit(w, 10);
    expect(w.hero.hp).toBe(w.hero.maxHp);
  });

  it('bé đang ngã / chỗ đã gỡ → false', () => {
    const w = mk();
    w.hero.removed = true;
    expect(w.useShield(w.hero)).toBe(false);
    w.hero.removed = false;
    w.hero.state = 'down';
    expect(w.useShield(w.hero)).toBe(false);
  });

  it('chỉ hỏi (`check`) → true nhưng không đặt khiên', () => {
    const w = mk();
    expect(w.useShield(w.hero, true)).toBe(true);
    expect(w.hero.gearShield).toBe(0);
  });
});
