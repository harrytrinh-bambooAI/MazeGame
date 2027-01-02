// S98-27 (PD-777) chiêu nhập môn cấp 3 của Sát Thủ, Dược Sĩ: AC-NM-1..4, 6.
import { getContent, type ClassId } from '@/content';
import { kitPool, kitSkillsFor, kitVault } from '@/domain/character/classKit';
import { skillsFor } from '@/domain/character/skills';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { Bot } from './bot';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT } from './types';
import { STEP_MS, World } from './world';

const content = getContent();
const CASES = [
  { cls: 'assassin' as ClassId, id: 'wind_dash_intro', from: 'kit_assassin_gio_10', weapons: ['dagger', 'shuriken', 'claw'] },
  { cls: 'alchemist' as ClassId, id: 'sleep_bubble_intro', from: 'kit_alchemist_doc_10', weapons: ['flask', 'bubbler', 'cauldron'] },
  { cls: 'beastmaster' as ClassId, id: 'wolf_call_intro', from: 'kit_beastmaster_sinhvat_10', weapons: ['whistle', 'beaststaff', 'vinewhip'] },
];
/** Số ở BALANCE-NEW-CLASSES v1.00 mục 2. */
const TABLE: Record<string, object> = {
  // GOI-THU-SKILL-NUMBERS mục 2 (PD-777, AC-099-5-17..19); hành vi `beast_rush` theo TECH-099 5.1.
  wolf_call_intro: { manaCost: 12, cooldownMs: 4500, castMs: 300, behavior: 'beast_rush', params: { damageMul: 1.7, projectileSpeed: 640, rangeTiles: 6, radius: 10, fx: 'kit_beastmaster_sinhvat_10' } },
  wind_dash_intro: { manaCost: 12, cooldownMs: 3500, castMs: 300, behavior: 'dash', params: { tiles: 2.4, damageMul: 1.6, fx: 'kit_assassin_gio_10' } },
  sleep_bubble_intro: {
    manaCost: 12, cooldownMs: 3500, castMs: 300, behavior: 'power_shot',
    params: { damageMul: 0.9, rangeTiles: 6, radius: 9, projectileSpeed: 400, aoeRadius: 64, aoeMul: 1, poisonStacks: 1, poisonMs: 4000, slowMs: 1500, slowMul: 0.45, fx: 'kit_alchemist_doc_10' },
  },
};

describe.each(CASES)('S98-27 · $cls', ({ cls, id, from, weapons }) => {
  it('số đúng bảng, tên "· Nhập môn", lấy hình của chiêu mốc 10', () => {
    const s = content.skills.get(id)!;
    expect(s).toMatchObject({ classId: cls, key: 'K', unlock: 'skill_k_intro', art: from, ...TABLE[id] });
    expect(s.name).toBe(`${content.classKit.skills.find((x) => x.id === from)!.name} · Nhập môn`);
    expect(s.element).toBeUndefined(); // 1.0.3: chiêu nhập môn của sáu nghề đều không hệ
  });

  it.each(weapons)('AC-NM-1/2/4 · %s: cấp 1–2 trống; 3–9 chỉ ô K; cấp 10 chiêu mốc thay chỗ', (weapon) => {
    for (const lv of [1, 2]) expect(kitSkillsFor(content, cls, lv, {}, weapon)).toEqual({});
    for (let lv = 3; lv <= 9; lv++) {
      const k = kitSkillsFor(content, cls, lv, {}, weapon);
      expect(Object.keys(k)).toEqual(['K']);
      expect(k.K!.id).toBe(id);
    }
    expect(kitSkillsFor(content, cls, 10, {}, weapon).K!.id).toMatch(new RegExp(`^kit_${cls}_`));
    expect(kitPool(content, cls, 10, weapon, {}).map((s) => s.id)).not.toContain(id);
    expect(kitVault(content, cls, 10, {}, weapon).flatMap((l) => l.skills.map((s) => s.skill.id))).not.toContain(id);
    expect(skillsFor(content, cls, 3, {}).K!.id).toBe(id);
  });

  it.each(weapons.flatMap((w) => [3, 6, 9].map((lv) => [w, lv] as const)))('AC-NM-3 · %s cấp %i: nhân vật cũ tung K ngay, MQ01-03 bước 1 đạt 1/1', (weapon, lv) => {
    const r = resolveLevel(content, 'gen:forest:a|s=MQ01-03', 3);
    const w = new World(r.level, content, { seed: 's', heroStats: referenceHeroStats(content, cls, lv), classKit: true });
    w.hero.weapon = weapon as typeof w.hero.weapon;
    w.hero.skills = kitSkillsFor(content, cls, lv, {}, weapon);
    const q = w.quests.find((x) => x.templateId === 'st_skill')!;
    expect(q.progress).toBe(0);
    const ev: { type: string }[] = [];
    for (let i = 0; i < Math.ceil(600 / STEP_MS); i++) {
      w.step(i === 0 ? { ...NO_INPUT, skill: 'K' } : NO_INPUT);
      ev.push(...w.drainEvents());
    }
    expect(ev.filter((e) => e.type === 'skillCast')).toMatchObject([{ skillId: id }]);
    expect(q.progress).toBe(1);
    expect(w.quests.filter((x) => w.stageLocked(x)).map((x) => x.templateId)).not.toContain('st_skill');
  });

  it.each(['MQ01-01', 'MQ01-02', 'MQ01-03', 'MQ01-04'])('AC-NM-6 · %s: bot chơi xong, không bước nào đứng', (storyId) => {
    const q = content.storyById.get(storyId)!;
    const r = resolveLevel(content, `gen:forest:a|s=${storyId}`, q.minLevel);
    const w = new World(r.level, content, { seed: 's', heroStats: referenceHeroStats(content, cls, Math.max(q.minLevel, 5)), classKit: true });
    w.hero.weapon = weapons[0] as typeof w.hero.weapon;
    w.hero.skills = kitSkillsFor(content, cls, Math.max(q.minLevel, 3), {}, weapons[0]);
    const bot = new Bot(w);
    let done = false;
    for (let t = 0; t < 60 * 60 * 30 && !done; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) done ||= e.type === 'storyComplete';
    }
    expect(done).toBe(true);
  }, 400_000);
});

// K-260101-11 (K993 BT-8, TC-099-5-20): trần 900 s giờ sim cho bot, đủ 3 vũ khí Gọi Thú.
describe('BT-8 · bot Gọi Thú MQ01-01..04 trong 900 s', () => {
  it.each(['whistle', 'beaststaff', 'vinewhip'].flatMap((w) => ['MQ01-01', 'MQ01-02', 'MQ01-03', 'MQ01-04'].map((q) => [w, q] as const)))('%s %s: xong trước 900 s', (weapon, storyId) => {
    const q = content.storyById.get(storyId)!;
    const r = resolveLevel(content, `gen:forest:a|s=${storyId}`, q.minLevel);
    const w = new World(r.level, content, { seed: 's', heroStats: referenceHeroStats(content, 'beastmaster', Math.max(q.minLevel, 5)), classKit: true });
    w.hero.weapon = weapon as typeof w.hero.weapon;
    w.hero.skills = kitSkillsFor(content, 'beastmaster', Math.max(q.minLevel, 3), {}, weapon);
    const bot = new Bot(w);
    let done = false;
    for (let t = 0; t < 900_000 / STEP_MS && !done; t++) {
      w.step(bot.input());
      for (const e of w.drainEvents()) done ||= e.type === 'storyComplete';
    }
    expect(done).toBe(true);
  }, 400_000);
});
