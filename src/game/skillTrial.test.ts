import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { generateMaze } from '@/sim/maze/generate';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';
import { Tile } from '@/sim/grid';
import { pickTrialTile, trialAllowed, trialSkillFor, TrialTimer } from './skillTrial';

const content = getContent();
const cfg = content.juice.skillTrial;
const maze = () => generateMaze({ id: 'st', regionId: 'forest', seed: 'st-1', level: 8, params: REGION_MAZE_PARAMS.forest! }).level;

describe('Pin kỹ năng (đợt 1A · A4)', () => {
  it('chọn phím L khi chưa mở, Space khi đã có L, null khi có cả hai; mốc mở thật không đổi', () => {
    expect(trialSkillFor(content, 'guardian', 10)?.key).toBe('L');
    expect(trialSkillFor(content, 'mage', 45)?.key).toBe('SPACE');
    expect(trialSkillFor(content, 'ranger', 50)).toBeNull();
    expect(trialSkillFor(content, 'guardian', 10)!.skill.variantOf).toBeUndefined();
    // Dùng thử không đổi bộ kỹ năng thật theo cấp.
    expect(skillsFor(content, 'guardian', 10).L).toBeUndefined();
    const lv = (u: string) => content.progression.skillUnlocks.find((x) => x.unlock === u)?.level;
    expect([lv('pack_1'), lv('pack_2'), lv('pack_3')]).toEqual([20, 40, 50]);
  });

  it('chỉ một mình, ngoài làng, đủ cấp tối thiểu', () => {
    expect(trialAllowed({ village: false, party: false, level: 10 }, cfg)).toBe(true);
    expect(trialAllowed({ village: true, party: false, level: 10 }, cfg)).toBe(false);
    expect(trialAllowed({ village: false, party: true, level: 10 }, cfg)).toBe(false);
    expect(trialAllowed({ village: false, party: false, level: cfg.minLevel - 1 }, cfg)).toBe(false);
  });

  it('vị trí tất định theo hạt giống, trên ô nền, không sát vật thể; không chạm Rng của màn', () => {
    const level = maze();
    const before = JSON.stringify(level.spawns);
    const a = pickTrialTile(level, 'run-1', 1, true)!;
    const b = pickTrialTile(level, 'run-1', 1, true)!;
    expect(a).toEqual(b);
    const tx = Math.floor(a.x / 64);
    const ty = Math.floor(a.y / 64);
    expect(level.grid.get(tx, ty)).toBe(Tile.Floor);
    for (const s of level.spawns) expect(Math.max(Math.abs(s.tx - tx), Math.abs(s.ty - ty))).toBeGreaterThan(1);
    expect(JSON.stringify(level.spawns)).toBe(before);
    expect(pickTrialTile(level, 'run-1', 0)).toBeNull();
  });

  it('tỉ lệ xuất hiện ≈ chance trên nhiều lượt', () => {
    const level = maze();
    let n = 0;
    for (let i = 0; i < 200; i++) if (pickTrialTile(level, `r${i}`, cfg.chance)) n++;
    expect(n / 200).toBeGreaterThan(cfg.chance - 0.12);
    expect(n / 200).toBeLessThan(cfg.chance + 0.12);
  });

  it('đồng hồ dùng thử hết giờ đúng một lần', () => {
    const t = new TrialTimer();
    const pick = trialSkillFor(content, 'guardian', 10)!;
    t.start(1000, 45000, pick);
    expect(t.active(2000)).toBe(true);
    expect(t.left(2000)).toBe(44000);
    expect(t.expired(30000)).toBe(false);
    expect(t.expired(46000)).toBe(true);
    expect(t.expired(47000)).toBe(false);
    expect(t.active(47000)).toBe(false);
  });
});
