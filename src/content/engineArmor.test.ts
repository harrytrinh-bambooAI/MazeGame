// S97-19 C1 · AC-097G-1-1 / 4-1 (PD-678): `combat.engineArmor` đủ khoá phẳng, đúng miền, thiếu khoá thì nạp lỗi rõ ràng.
import { buildContent, ContentError, getContent, RAW_CONTENT } from '@/content';

type Armor = Record<string, unknown>;
const base = RAW_CONTENT.combat as { engineArmor: Armor };
const build = (armor: Armor) => buildContent({ ...RAW_CONTENT, combat: { ...base, engineArmor: armor } });
const without = (k: string) => Object.fromEntries(Object.entries(base.engineArmor).filter(([x]) => x !== k));

describe('combat.engineArmor (AC-097G-1-1)', () => {
  it('giá trị mặc định [TẠM] của US-097G-1, khoá phẳng', () => {
    expect(getContent().combat.engineArmor).toEqual({
      capPctBoss: 0.0015, capPctElite: 0.1, diff: { medium: 1, hard: 0.75, very_hard: 0.5 }, breakMul: 3, stunMs: 1000, breakCdMsBoss: 8000, breakCdMsElite: 5000,
    });
  });

  it.each(['capPctBoss', 'capPctElite', 'diff', 'breakMul', 'stunMs', 'breakCdMsBoss', 'breakCdMsElite'])('thiếu khoá %s thì nạp lỗi, không rơi về mặc định', (k) => {
    expect(() => build(without(k))).toThrow(ContentError);
  });

  it('khoá lồng breakCdMs bị từ chối, kể cả khi đủ khoá phẳng (TC 1-1 c1, c2)', () => {
    const nested = { boss: 8000, elite: 5000 };
    expect(() => build({ ...without('breakCdMsBoss'), breakCdMs: nested })).toThrow(/breakCdMs/);
    expect(() => build({ ...base.engineArmor, breakCdMs: nested })).toThrow(/breakCdMs/);
  });

  it('thiếu diff.hard thì nạp lỗi', () => {
    expect(() => build({ ...base.engineArmor, diff: { medium: 1, very_hard: 0.5 } })).toThrow(ContentError);
  });

  it('H6 · khoá lạ trong diff (vd easy) thì nạp lỗi', () => {
    expect(() => build({ ...base.engineArmor, diff: { ...(base.engineArmor.diff as Armor), easy: 1 } })).toThrow(ContentError);
  });

  it.each([
    ['capPctBoss', 0], ['capPctBoss', 1.01], ['capPctBoss', NaN], ['capPctElite', 0], ['capPctElite', -0.1], ['capPctElite', 2],
    ['stunMs', -1], ['stunMs', 1.5], ['stunMs', NaN], ['breakCdMsBoss', -1], ['breakCdMsBoss', 0.5], ['breakCdMsElite', -5], ['breakCdMsElite', NaN],
  ])('%s = %s bị từ chối', (k, v) => {
    expect(() => build({ ...base.engineArmor, [k]: v })).toThrow(ContentError);
  });

  it.each(['medium', 'hard', 'very_hard'])('diff.%s ngoài (0, 1] hoặc NaN bị từ chối', (k) => {
    for (const v of [0, -0.5, 1.2, NaN]) expect(() => build({ ...base.engineArmor, diff: { ...(base.engineArmor.diff as Armor), [k]: v } })).toThrow(ContentError);
  });

  it('biên hợp lệ: capPct = 1, diff = 1, stunMs / hồi = 0 nạp được', () => {
    expect(() => build({ ...base.engineArmor, capPctBoss: 1, capPctElite: 1, stunMs: 0, breakCdMsBoss: 0, breakCdMsElite: 0, diff: { medium: 1, hard: 1, very_hard: 1 } })).not.toThrow();
  });
});
