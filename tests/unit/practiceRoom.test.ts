// K-260101-102 DN-11: nhân vật tạm và sân bù nhìn (AC-100-6-1, 6-3, 6-5, 6-7), đủ 6 nghề.
import { describe, expect, it } from 'vitest';
import { ClassId } from '@/content';
import { kitLoadoutIds, kitSkillsFor, kitVault } from '@/domain/character/classKit';
import { practiceView } from '@/domain/character/practice';
import { STARTER_KIT } from '@/domain/commands/characterCommands';
import { talentOwned } from '@/domain/character/talents';
import { characterStats, SET_TIER_LIVE } from '@/domain/items/equipment';
import { content, factories, harness } from '@/services/local/testkit';
import { addDummies, DUMMY_ID, pinDummies, practiceLevel } from '@/sim/practice';
import { World } from '@/sim/world';
import { NO_INPUT } from '@/sim/types';

async function guardian() {
  const h = await harness(await factories[0]!.make(), 'guardian');
  await h.ok('character.starterKit');
  await h.ok('dev.grant', { level: 20 });
  return h;
}

describe.each(ClassId.options)('Phòng Thử · %s', (classId) => {
  it('nhân vật tạm: cấp của bé, vũ khí cho mượn không vào kho, đủ 3 chiêu, Lối đủ tầng đang mở', async () => {
    const h = await guardian();
    const real = h.view();
    const snapshot = JSON.stringify([real.character, [...real.items]]);
    const v = practiceView(content, real, classId);
    const c = v.character;
    expect([c.classId, c.level, c.gold]).toEqual([classId, real.character.level, real.character.gold]);
    const weapon = v.items.get(c.equipment.weapon!)!;
    if (classId === 'guardian') expect(c.equipment).toEqual(real.character.equipment);
    else {
      expect(weapon.templateId).toBe(STARTER_KIT[classId]![0]);
      expect(real.items.has(weapon.id)).toBe(false);
    }
    expect(c.hp).toBe(characterStats(content, { ...c, classKit: true, setTier: SET_TIER_LIVE }, v.items).hp);
    expect(Object.keys(kitSkillsFor(content, classId, content.progression.maxLevel, c.flags, weapon.templateId))).toHaveLength(3);
    const tree = content.talents.trees.find((t) => t.classId === classId);
    if (tree) for (const b of tree.branches.filter((x) => x.laneId)) {
      const owned = talentOwned(content, classId, practiceView(content, real, classId, b.laneId).character.flags);
      expect(b.nodes.some((n) => n.tier > 0 && owned.has(n.id)), b.laneId).toBe(true);
    }
    expect(JSON.stringify([real.character, [...real.items]])).toBe(snapshot); // không sửa bản thật
  });

  it('bù nhìn trúng đòn mà đứng yên, không chết, không đánh lại; bé không mất máu', async () => {
    const h = await guardian();
    const v = practiceView(content, h.view(), classId);
    const world = new World(practiceLevel(), content, {
      seed: 's',
      heroStats: characterStats(content, { ...v.character, classKit: true, setTier: SET_TIER_LIVE }, v.items),
      classKit: true,
    });
    addDummies(world);
    const hero = world.hero;
    hero.skills = kitSkillsFor(content, classId, content.progression.maxLevel, v.character.flags, v.items.get(v.character.equipment.weapon!)!.templateId);
    const dummies = world.enemies.filter((e) => e.def.id === DUMMY_ID);
    const at = dummies.map((e) => ({ ...e.pos }));
    // Đứng ngay dưới bù nhìn giữa, quay lên, đánh và tung 3 chiêu trong 20 giây.
    hero.pos = { x: at[1]!.x, y: at[1]!.y + 60 };
    hero.facing = { x: 0, y: -1 };
    const hp = hero.hp;
    let hits = 0;
    for (let i = 0; i < 1200; i++) {
      hero.mana = hero.maxMana;
      world.step({ ...NO_INPUT, attack: true, skill: i % 240 === 10 ? 'K' : i % 240 === 90 ? 'L' : i % 240 === 170 ? 'SPACE' : null });
      pinDummies(world);
      for (const e of world.drainEvents()) {
        if (e.type === 'enemyHit') hits++;
        expect(['heroHurt', 'enemyDefeated', 'telegraph']).not.toContain(e.type);
      }
    }
    expect(hits).toBeGreaterThan(0);
    expect(hero.hp).toBe(hp);
    expect(dummies.map((e) => e.pos)).toEqual(at);
    expect(dummies.every((e) => e.alive && e.hp === e.maxHp)).toBe(true);
    expect(world.enemies).toHaveLength(3);
  });
});

describe.each(ClassId.options)('K-260101-103 DN-12 · chọn chiêu trong Phòng Thử · %s', (classId) => {
  it('3 ô chiêu bé chọn (kể cả chiêu chưa mở theo cấp) vào đúng nhân vật tạm, bản thật không đổi', async () => {
    const h = await guardian();
    const real = h.view();
    const snapshot = JSON.stringify(real.character);
    const max = content.progression.maxLevel;
    const first = practiceView(content, real, classId);
    const weapon = first.items.get(first.character.equipment.weapon!)!.templateId;
    const all = kitVault(content, classId, max, first.character.flags, weapon).flatMap((l) => l.skills);
    expect(all.every((s) => s.unlocked)).toBe(true);
    // Ba chiêu cuối kho, đảo thứ tự.
    const slots = all.slice(-3).map((s) => s.skill.variantOf ?? s.skill.id).reverse();
    const v = practiceView(content, real, classId, undefined, slots);
    expect(kitLoadoutIds(content, classId, max, v.character.flags, weapon)).toEqual(slots);
    expect(JSON.stringify(real.character)).toBe(snapshot);
  });
});
