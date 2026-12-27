// K-251227-199: lệnh tung chặn chiêu mốc không khớp vũ khí đang cầm (chỉ khi cờ classKit bật).
import { getContent } from '@/content';
import { kitCombat, kitSkillsOf } from '@/domain/character/classKit';
import { characterStats } from '@/domain/items/equipment';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const ROWS = ['#########', '#.......#', '#.P.....#', '#.......#', '#########'];
const hammerSkill = content.classKit.weaponSkills.find((s) => s.id === 'kit_guardian_tho_10_hammer')!;
const baseSkill = kitSkillsOf(content, 'guardian').find((s) => s.id === 'kit_guardian_tho_10')!;

function cast(classKit: boolean, weapon: 'sword' | 'hammer', skill: typeof baseSkill) {
  const stats = characterStats(content, { classId: 'guardian', level: 50, equipment: {}, flags: {}, classKit }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'lock', heroStats: { ...stats, mana: 9999 }, classKit, heroKit: classKit ? kitCombat(content, 'guardian', 50) : undefined });
  w.hero.mana = 9999;
  w.hero.weapon = weapon;
  w.hero.skills.K = { ...skill, key: 'K' };
  w.step({ ...NO_INPUT, skill: 'K' });
  return w.drainEvents().filter((e) => e.type === 'skillCast' || e.type === 'skillFail').map((e) => (e.type === 'skillFail' ? `fail:${e.reason}` : `cast:${e.skillId}`));
}

describe('tung chiêu khóa theo vũ khí', () => {
  it('cầm Kiếm: chiêu Búa bị chặn, chiêu Kiếm tung được', () => {
    expect(cast(true, 'sword', hammerSkill as never)).toEqual(['fail:locked']);
    expect(cast(true, 'sword', baseSkill)).toEqual([`cast:${baseSkill.id}`]);
  });
  it('cầm Búa: chiêu Búa tung được, chiêu Kiếm bị chặn', () => {
    expect(cast(true, 'hammer', hammerSkill as never)).toEqual([`cast:${hammerSkill.id}`]);
    expect(cast(true, 'hammer', baseSkill)).toEqual(['fail:locked']);
  });
  it('cờ classKit tắt: không chặn (đường cũ)', () => {
    expect(cast(false, 'sword', hammerSkill as never)).toEqual([`cast:${hammerSkill.id}`]);
  });
});
