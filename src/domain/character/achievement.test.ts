import { getContent } from '@/content';
import { achievementMods, ACHIEVEMENT_BONUS, decos, keepsakes, petSkins, stamps } from './collection';
import { characterPower } from './power';
import { characterStats } from '../items/equipment';

const content = getContent();
const base = { classId: 'guardian' as const, level: 1, equipment: {} };
describe('Thành tựu cộng thuộc tính (IN-17)', () => {
  it('chưa mở món nào → không cộng, chỉ số y nguyên (golden n=1 không đổi)', () => {
    expect(achievementMods(content, { flags: {} })).toEqual([]);
    expect(characterStats(content, { ...base, flags: {} }, new Map())).toEqual(characterStats(content, base, new Map()));
  });
  it('mở kỷ vật + trang trí → cộng đúng bảng, tăng Chiến lực', () => {
    const flags = { 'item:compass': true, 'deco:mailbox': true } as const;
    const mods = achievementMods(content, { flags });
    expect(mods.map((m) => `${m.stat}+${m.value}`).sort()).toEqual([`atk+${ACHIEVEMENT_BONUS.keep.value}`, `mana+${ACHIEVEMENT_BONUS.deco.value}`]);
    const s0 = characterStats(content, base, new Map());
    const s1 = characterStats(content, { ...base, flags }, new Map());
    expect(s1.atk).toBe(s0.atk + 1);
    expect(s1.mana).toBe(s0.mana + 4);
    expect(characterPower(content, { ...base, flags }, new Map())).toBeGreaterThan(characterPower(content, base, new Map()));
  });
  it('mọi món đều có bonus', () => {
    for (const x of [...stamps(content, { flags: {} }), ...keepsakes(content, { flags: {} }), ...petSkins(content, { flags: {} }), ...decos(content, { flags: {} })]) expect(x.bonus.value).toBeGreaterThan(0);
  });
});
