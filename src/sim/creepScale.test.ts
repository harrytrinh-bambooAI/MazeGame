// CREEP-X3 (IN-50): quái cơ bản mạnh gấp ba khi cờ creepLive bật; tắt thì y như cũ; boss và tinh anh không đổi.
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { bossArena } from './bossArenas';
import { resolveLevel } from './resolveLevel';
import { World } from './world';

const content = getContent();
const heroStats = referenceHeroStats(content, 'guardian', 5);
const mk = (creepLive: boolean) => new World(resolveLevel(content, 'gen:forest:s1', 5).level, content, { seed: 'x', heroStats, creepLive });
const K = content.combat.creepLiveScale;

describe('CREEP-X3 quái cơ bản', () => {
  it('số chỉnh nằm trong combat.json', () => {
    expect(K).toEqual({ hp: 3, atk: 3, speed: 1.25, react: 1.25 });
  });
  it('cờ bật: máu/công ×3, tốc + tầm phát hiện ×1,25, hồi đòn chia 1,25', () => {
    const off = mk(false).enemies.filter((e) => !e.elite);
    const on = mk(true).enemies.filter((e) => !e.elite);
    expect(on.length).toBe(off.length);
    expect(on.length).toBeGreaterThan(0);
    on.forEach((e, i) => {
      expect(e.maxHp).toBe(Math.round(off[i]!.maxHp * K.hp));
      expect(e.hp).toBe(e.maxHp);
      expect(e.atk).toBe(Math.round(off[i]!.atk * K.atk));
      expect(e.speedMul).toBe(K.speed);
      expect(e.sightMul).toBe(K.speed);
      expect(e.cdMul).toBeCloseTo(off[i]!.cdMul / K.react, 9);
    });
  });
  it('cờ tắt: y như cũ', () => {
    for (const e of mk(false).enemies) {
      expect(e.speedMul).toBe(1);
      expect(e.sightMul).toBe(1);
      expect(e.cdMul).toBe(1);
    }
  });
  it('tinh anh và boss không đổi', () => {
    const off = mk(false).enemies.filter((e) => e.elite);
    const on = mk(true).enemies.filter((e) => e.elite);
    on.forEach((e, i) => {
      expect(e.maxHp).toBe(off[i]!.maxHp);
      expect(e.speedMul).toBe(1);
    });
    const arena = bossArena('forest', 10)!.level;
    const b0 = new World(arena, content, { seed: 'b', heroStats }).boss!;
    const b1 = new World(arena, content, { seed: 'b', heroStats, creepLive: true }).boss!;
    expect(b1.maxHp).toBe(b0.maxHp);
  });
});
