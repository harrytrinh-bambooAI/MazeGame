// CLASS-FX: Tường Đá (chiêu mốc) hiện hình khiên 'anchor' thay vì băng; Tường Băng cũ (vắng tham số fx) vẫn 'ice'.
import { getContent, type SkillDef } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { parseAsciiLevel } from './level';
import { NO_INPUT, type SimEvent } from './types';
import { World } from './world';

const content = getContent();

function barrierFx(skill: SkillDef): string | undefined {
  const rows = ['#############', '#...........#', '#.P.....B...#', '#...........#', '#############'];
  const w = new World(parseAsciiLevel('v', 'forest', 1, rows), content, { seed: 'v', heroStats: { ...baseStats(content.classes.get('guardian')!, content.progression, 50), hp: 9999 } });
  w.hero.skills = { K: skill };
  w.hero.mana = 9999;
  w.hero.setFacing(1, 0);
  w.step(NO_INPUT);
  w.drainEvents();
  const ev: SimEvent[] = [];
  for (let i = 0; i < 40; i++) {
    w.step(i === 0 ? { ...NO_INPUT, skill: 'K' } : NO_INPUT);
    ev.push(...w.drainEvents());
  }
  return (ev.find((e) => e.type === 'barrierOn') as { fx?: string } | undefined)?.fx;
}

describe('hình tường dựng bởi ice_wall', () => {
  it('Tường Đá (kit_guardian_tho_30): fx rock (hình đá riêng, IN-41a), không phải băng', () => {
    expect(barrierFx(content.classKit.skills.find((s) => s.id === 'kit_guardian_tho_30') as unknown as SkillDef)).toBe('rock');
  });
  it('Tường Băng cũ (ice_wall không tham số fx): vẫn ice', () => {
    const old = [...content.skills.values()].find((s) => s.behavior === 'ice_wall')!;
    expect(old.params['fx']).toBeUndefined();
    expect(barrierFx(old)).toBe('ice');
  });
});
