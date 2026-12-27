// B-K-251227-200-1: chiêu bị đòn ngắt trước khi thả → hoàn mana + hồi chiêu (cờ castRefund); cờ tắt thì như cũ.
import { getContent } from '@/content';
import { kitCombat, kitSkillsOf } from '@/domain/character/classKit';
import { characterStats } from '@/domain/items/equipment';
import { parseAsciiLevel } from './level';
import { NO_INPUT } from './types';
import { World } from './world';

const content = getContent();
const ROWS = ['#########', '#.......#', '#.P.....#', '#.......#', '#########'];
const skill = kitSkillsOf(content, 'guardian').find((s) => s.id === 'kit_guardian_tho_10')!;

function mk(castRefund: boolean) {
  const stats = characterStats(content, { classId: 'guardian', level: 50, equipment: {}, flags: {}, classKit: true }, new Map());
  const w = new World(parseAsciiLevel('t', 'forest', 1, ROWS), content, { seed: 'cr', heroStats: { ...stats, mana: 9999 }, classKit: true, heroKit: kitCombat(content, 'guardian', 50), castRefund });
  w.step({ ...NO_INPUT }); // vào vùng an toàn (hồi đầy) trước, rồi mới đặt mana
  w.hero.mana = 5000;
  w.hero.weapon = content.classes.get('guardian')!.starterWeapon as never;
  w.hero.skills.K = { ...skill, key: 'K' };
  return w;
}

describe('chiêu bị ngắt', () => {
  it('cờ bật: trúng đòn trong castMs → hoàn mana + hồi chiêu', () => {
    const w = mk(true);
    const before = w.hero.mana;
    w.step({ ...NO_INPUT, skill: 'K' });
    expect(w.hero.state).toBe('cast');
    expect(w.hero.mana).toBeLessThan(before);
    w.damageHero(5, { x: w.hero.pos.x + 20, y: w.hero.pos.y }, 100);
    expect(w.hero.mana).toBeCloseTo(before, 0);
    expect(w.hero.cooldownUntil.K ?? 0).toBe(0);
  });
  it('cờ tắt: mana và hồi chiêu vẫn mất như cũ', () => {
    const w = mk(false);
    const before = w.hero.mana;
    w.step({ ...NO_INPUT, skill: 'K' });
    w.damageHero(5, { x: w.hero.pos.x + 20, y: w.hero.pos.y }, 100);
    expect(w.hero.mana).toBeLessThan(before);
    expect(w.hero.cooldownUntil.K ?? 0).toBeGreaterThan(0);
  });
  it('cờ bật nhưng chiêu đã thả xong: bị đánh sau đó không hoàn', () => {
    const w = mk(true);
    const before = w.hero.mana;
    w.step({ ...NO_INPUT, skill: 'K' });
    for (let i = 0; i < 200 && !w.hero.castDone; i++) w.step({ ...NO_INPUT });
    expect(w.hero.castDone).toBe(true);
    const m = w.hero.mana;
    w.hero.iframesUntil = 0;
    w.damageHero(5, { x: w.hero.pos.x + 20, y: w.hero.pos.y }, 100);
    expect(w.hero.mana).toBe(m);
    expect(m).toBeLessThan(before);
  });
});
