// K-251231-957 DN-3 (TECH-100 3.3): một lệnh cho nghề, bé và giới; mọi thay đổi trong một ChangeSet.
// Chưa có nút nào gọi (DN-6).
import { ClassId, type Content, type SlotId } from '@/content';
import { CLASS_KIT_LIVE } from '../character/classKit';
import { KIDS, kidOf, lookFlag, type Kid } from '../character/look';
import { talentRespecPlace } from '../character/talents';
import { canEquip, characterStats, SET_TIER_LIVE } from '../items/equipment';
import { getTemplate, isTwoHanded, makeItemRecord, rollItemSpec } from '../items/items';
import { Gender, type CharacterRecord, type ItemRecord } from '../records';
import { heldItemIds } from '../trade/trade';
import { ChangeSet } from './changeset';
import { STARTER_KIT } from './characterCommands';
import { fail, type BaseCommand, type CommandHandler } from './types';

/** Ba nghề mới mở cho mọi bé từ 1.0.0 (PD-730). Tắt một nghề: đổi đúng dòng của nó thành `false` (bé đang là nghề đó vẫn chơi được, AC-100-9-2). */
export const CLASS_OPEN = {
  cls2: true, // Sát Thủ
  cls3: true, // Dược Sĩ
  cls4: true, // Người Gọi Thú
};
/** Cờ một nghề trên máy này: theo `CLASS_OPEN`; tham số `?clsN=0` ép tắt, `?clsN` ép mở. */
export function classFlag(flag: keyof typeof CLASS_OPEN, search: string): boolean {
  const q = new URLSearchParams(search).get(flag);
  return q === null ? CLASS_OPEN[flag] : q !== '0';
}

/** `live` = HERO_PICK_LIVE (bật từ 1.0.0); `locked` = nghề chưa mở (cờ cls2/3/4). DN-6 đặt theo cờ của app. */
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

/**
 * Bộ sẽ mặc khi sang `classId` (chỉ đọc): món giữ / mặc lại + đồ khởi đầu còn phải cấp.
 * Lệnh đổi nghề và phần xem trước ở Bệ (DN-10) dùng chung.
 */
export function planOutfit(
  content: Content,
  c: Pick<CharacterRecord, 'id' | 'level' | 'classId' | 'equipment' | 'outfits' | 'flags' | 'trades'>,
  itemOf: (id: string) => ItemRecord | undefined,
  classId: ClassId,
): { equipment: CharacterRecord['equipment']; starter: string[] } {
  if (classId === c.classId) return { equipment: c.equipment, starter: [] };
  // Nghề từng chơi: đúng bộ đã nhớ. Lần đầu: giữ món dùng chung đang mặc.
  const from: CharacterRecord['equipment'] = c.outfits?.[classId] ?? c.equipment;
  const equipment: CharacterRecord['equipment'] = {};
  const next = { id: c.id, level: c.level, classId, equipment, trades: c.trades };
  const rank = (s: SlotId) => (s === 'weapon' ? 0 : s === 'shield' ? 1 : 2); // vũ khí trước, khiên sau
  for (const [slot, id] of (Object.entries(from) as [SlotId, string][]).sort(([a], [b]) => rank(a) - rank(b)))
    if (!canEquip(content, next, { get: itemOf }, itemOf(id))) equipment[slot] = id;
  const starter = c.flags[`starter_kit:${classId}`] ? [] : (STARTER_KIT[classId] ?? []).filter((t) => content.itemTemplates.has(t));
  if (starter.some((t) => getTemplate(content, t).slot === 'weapon' && isTwoHanded(content, t))) delete equipment.shield;
  return { equipment, starter };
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
  const plan = planOutfit(ctx.content, c, (id) => cs.getItem(id), classId);
  const equipment = plan.equipment;
  delete outfits[classId];
  cs.setFlags([`starter_kit:${c.classId}`]);
  for (const templateId of plan.starter) {
    const spec = rollItemSpec(ctx.content, ctx.rng, { template: getTemplate(ctx.content, templateId), level: 1, rarity: 'common', forClass: classId });
    const rec = makeItemRecord(spec, { id: ctx.newId(), charId: c.id, source: 'STARTER', now: ctx.now });
    cs.putItem({ ...rec, isNew: false });
    equipment[rec.slot] = rec.id;
    result.itemIds.push(rec.id);
  }
  cs.setFlags([`starter_kit:${classId}`]);

  cs.patchCharacter({ classId, equipment, outfits });
  const s = characterStats(ctx.content, { ...cs.character, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, { get: (id) => cs.getItem(id) });
  cs.patchCharacter({ hp: Math.max(1, Math.min(c.hp, s.hp)), mana: Math.min(c.mana, s.mana) });
  return cs.ok('HERO_CHANGE', result);
};
