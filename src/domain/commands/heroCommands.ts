// K-251231-957 DN-3 (TECH-100 3.3): một lệnh cho nghề, bé và giới; mọi thay đổi trong một ChangeSet.
// Chưa có nút nào gọi (DN-6).
import { ClassId, type SlotId } from '@/content';
import { CLASS_KIT_LIVE } from '../character/classKit';
import { KIDS, kidOf, lookFlag, type Kid } from '../character/look';
import { talentRespecPlace } from '../character/talents';
import { canEquip, characterStats, SET_TIER_LIVE } from '../items/equipment';
import { getTemplate, isTwoHanded, makeItemRecord, rollItemSpec } from '../items/items';
import { Gender, type CharacterRecord } from '../records';
import { heldItemIds } from '../trade/trade';
import { ChangeSet } from './changeset';
import { STARTER_KIT } from './characterCommands';
import { fail, type BaseCommand, type CommandHandler } from './types';

/** `live` = HERO_PICK_LIVE (TẮT tới 1.0.0, PD-756); `locked` = nghề chưa mở (cờ cls2/3/4). DN-6 đặt theo cờ của app. */
export const HERO_GATE: { live: boolean; locked: Set<ClassId> } = { live: false, locked: new Set<ClassId>(['assassin', 'alchemist', 'beastmaster']) };

export interface ChangeHeroCommand extends BaseCommand {
  type: 'character.change';
  classId?: ClassId;
  kid?: Kid;
  gender?: Gender;
  /** Màn đang đứng. */
  levelId: string;
}
export interface ChangeHeroResult {
  changed: boolean;
  /** Đồ khởi đầu vừa cấp. */
  itemIds: string[];
}

export const changeHero: CommandHandler<ChangeHeroCommand, ChangeHeroResult> = (view, cmd, ctx) => {
  const c = view.character;
  const classId = cmd.classId ?? c.classId;
  const gender = cmd.gender ?? c.gender;
  if (!ClassId.safeParse(classId).success || !Gender.safeParse(gender).success || (cmd.kid !== undefined && !KIDS.includes(cmd.kid)))
    return fail('BAD_REQUEST', 'Lựa chọn không hợp lệ.');
  if (!HERO_GATE.live) return fail('LOCKED', 'Chưa đổi được.');
  if (typeof cmd.levelId !== 'string' || !talentRespecPlace(cmd.levelId)) return fail('LOCKED', 'Chỉ đổi ở Làng.');
  const switching = classId !== c.classId;
  const oldKid = kidOf(c);
  const kid = cmd.kid ?? oldKid;
  const changed = switching || kid !== oldKid || gender !== c.gender;
  if (changed && view.mazes.has('active')) return fail('RUN_ACTIVE', 'Đi xong mê cung đang dở đã.');
  if (heldItemIds(c).size) return fail('HELD', 'Đang đổi đồ với bạn.');
  if (switching && HERO_GATE.locked.has(classId)) return fail('CLASS_LOCKED', 'Nghề này chưa mở.');
  const cs = new ChangeSet(view, ctx);
  const result: ChangeHeroResult = { changed, itemIds: [] };
  if (!changed) return cs.ok('HERO_CHANGE', result);
  if (!kid) return fail('LOOK_REQUIRED', 'Chọn bé trước đã.');

  cs.setFlags([lookFlag(kid)], KIDS.filter((k) => k !== kid).map(lookFlag));
  cs.patchCharacter({ gender });
  if (!switching) return cs.ok('HERO_CHANGE', result);

  const outfits = { ...c.outfits, [c.classId]: { ...c.equipment } };
  // Nghề từng chơi: đúng bộ đã nhớ. Lần đầu: giữ món dùng chung đang mặc.
  const from: CharacterRecord['equipment'] = outfits[classId] ?? c.equipment;
  delete outfits[classId];
  cs.setFlags([`starter_kit:${c.classId}`]);
  const equipment: CharacterRecord['equipment'] = {};
  const next = { id: c.id, level: c.level, classId, equipment, trades: c.trades };
  const items = { get: (id: string) => cs.getItem(id) };
  const rank = (s: SlotId) => (s === 'weapon' ? 0 : s === 'shield' ? 1 : 2); // vũ khí trước, khiên sau
  for (const [slot, id] of (Object.entries(from) as [SlotId, string][]).sort(([a], [b]) => rank(a) - rank(b)))
    if (!canEquip(ctx.content, next, items, items.get(id))) equipment[slot] = id;

  if (!cs.hasFlag(`starter_kit:${classId}`)) {
    for (const templateId of STARTER_KIT[classId] ?? []) {
      if (!ctx.content.itemTemplates.has(templateId)) continue;
      const spec = rollItemSpec(ctx.content, ctx.rng, { template: getTemplate(ctx.content, templateId), level: 1, rarity: 'common', forClass: classId });
      const rec = makeItemRecord(spec, { id: ctx.newId(), charId: c.id, source: 'STARTER', now: ctx.now });
      cs.putItem({ ...rec, isNew: false });
      equipment[rec.slot] = rec.id;
      if (rec.slot === 'weapon' && isTwoHanded(ctx.content, rec.templateId)) delete equipment.shield;
      result.itemIds.push(rec.id);
    }
    cs.setFlags([`starter_kit:${classId}`]);
  }

  cs.patchCharacter({ classId, equipment, outfits });
  const s = characterStats(ctx.content, { ...cs.character, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, items);
  cs.patchCharacter({ hp: Math.max(1, Math.min(c.hp, s.hp)), mana: Math.min(c.mana, s.mana) });
  return cs.ok('HERO_CHANGE', result);
};
