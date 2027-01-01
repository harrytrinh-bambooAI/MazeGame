// Phòng Thử (US-100-6, TECH-100 7, PD-769): nhân vật TẠM để thử một nghề. Chỉ dựng trong bộ nhớ, không lệnh nào ghi nó.
// Cấp và chỉ số theo bé; nghề khác thì giữ món dùng chung đang mặc, vũ khí (và khiên) khởi đầu cho mượn; Lối đủ tầng đang mở.
import type { ClassId, Content, SlotId } from '@/content';
import { Rng } from '@/core/rng';
import { STARTER_KIT } from '../commands/characterCommands';
import type { CharacterView } from '../commands/types';
import { canEquip, characterStats, SET_TIER_LIVE } from '../items/equipment';
import { getTemplate, isTwoHanded, makeItemRecord, rollItemSpec } from '../items/items';
import type { CharacterRecord } from '../records';
import { CLASS_KIT_LIVE, kitSlotFlag, type KitSlot } from './classKit';
import { talentFlag, talentLaneOf, talentMaxTier, talentTreeOf } from './talents';

/** Mã màn của Phòng Thử. */
export const PRACTICE_ID = 'practice';

/** Cờ Trấn Phái của nghề đang thử: đủ các tầng đang mở của một Lối, không tốn điểm (AC-100-6-3). */
function laneFlags(content: Content, classId: ClassId, flags: Readonly<Record<string, true>>, lane?: string): Record<string, true> {
  const tree = talentTreeOf(content, classId);
  if (!tree) return { ...flags };
  const laneId = tree.branches.some((b) => b.laneId === lane) ? lane : talentLaneOf(content, classId, flags);
  const out = Object.fromEntries(Object.entries(flags).filter(([k]) => !k.startsWith(`tal:${classId}:`))) as Record<string, true>;
  const taken = new Set<string>();
  for (const n of [...(tree.branches.find((b) => b.laneId === laneId)?.nodes ?? [])].sort((a, b) => a.tier - b.tier)) {
    if (n.tier > talentMaxTier(content) || (n.excludes ?? []).some((x) => taken.has(x))) continue;
    taken.add(n.id);
    out[talentFlag(classId, n.id)] = true;
  }
  return out;
}

/** `slots` = 3 chiêu bé chọn ở màn «Chọn chiêu» (DN-12); vắng = 3 ô gợi ý của nghề. */
export function practiceView(content: Content, real: CharacterView, classId: ClassId, lane?: string, slots?: readonly (string | null)[]): CharacterView {
  const c = real.character;
  const items = new Map(real.items);
  let equipment: CharacterRecord['equipment'] = { ...c.equipment };
  if (classId !== c.classId) {
    equipment = {};
    const next = { id: c.id, level: c.level, classId, equipment, trades: c.trades };
    for (const [slot, id] of Object.entries(c.equipment) as [SlotId, string][])
      if (slot !== 'weapon' && slot !== 'shield' && !canEquip(content, next, items, items.get(id))) equipment[slot] = id;
    for (const templateId of STARTER_KIT[classId] ?? []) {
      if (!content.itemTemplates.has(templateId)) continue;
      const spec = rollItemSpec(content, new Rng(`practice:${templateId}`), { template: getTemplate(content, templateId), level: 1, rarity: 'common', forClass: classId });
      const rec = makeItemRecord(spec, { id: `practice:${templateId}`, charId: c.id, source: 'STARTER', now: c.updatedAt });
      items.set(rec.id, { ...rec, isNew: false });
      equipment[rec.slot] = rec.id;
      if (rec.slot === 'weapon' && isTwoHanded(content, rec.templateId)) delete equipment.shield;
    }
  }
  let flags = laneFlags(content, classId, c.flags, lane);
  if (slots) {
    flags = Object.fromEntries(Object.entries(flags).filter(([k]) => !k.startsWith('kitslot:'))) as Record<string, true>;
    slots.forEach((id, i) => id && (flags[kitSlotFlag((i + 1) as KitSlot, id)] = true));
  }
  const character: CharacterRecord = { ...c, classId, equipment, flags };
  const s = characterStats(content, { ...character, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, items);
  return { ...real, character: { ...character, hp: s.hp, mana: s.mana }, items };
}
