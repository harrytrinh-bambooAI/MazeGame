import { getContent } from '@/content';
import { characterPower, powerOfStats } from './power';

const content = getContent();
describe('Chiến lực (IN-12)', () => {
  it('công thức: HP/10 + Mana/10 + 2·ATK + 2·DEF + SPD/10', () => {
    expect(powerOfStats({ hp: 100, mana: 50, atk: 10, def: 5, speed: 200 })).toBe(10 + 5 + 20 + 10 + 20);
  });
  it('nhân vật trần (không đồ) = công thức trên chỉ số cấp', () => {
    expect(characterPower(content, { classId: 'guardian', level: 1, equipment: {} }, new Map())).toBe(powerOfStats({ hp: 120, mana: 40, atk: 10, def: 8, speed: 200 }));
  });
});
