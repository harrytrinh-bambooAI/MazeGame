// Quà mốc tuyến chính (Story bible v1.2 mục 7.1): đồ có tên, nghề, cấp, độ hiếm xác định — không dùng bảng loot ngẫu nhiên.
// Vũ khí Dẫn Lối theo loại vũ khí nghề đang dùng + món bộ của nghề (sets.json theo classAffinity) + món thường cùng cấp.
// Thuộc tính phụ chọn cố định theo nghề (biến thể craft): Hộ vệ = Chống chịu, Xạ thủ = Tấn công, Pháp sư = Năng lượng.
import { templateClasses, type ClassId, type Content, type CraftVariantId, type RarityId, type SlotId, type StoryQuest } from '@/content';
import type { Rng } from '@/core/rng';
import { EQUIP_SLOTS, craftItemSpec, pickTemplate, rollItemSpec, type ItemSpec } from '../items/items';
import type { CharacterRecord } from '../records';

type Milestone = NonNullable<StoryQuest['grants']['milestone']>;

const VARIANT: Record<string, CraftVariantId> = { guardian: 'defense', ranger: 'attack', mage: 'energy', assassin: 'attack', alchemist: 'energy', beastmaster: 'energy' };

export function milestoneSpecs(content: Content, m: Milestone, classId: ClassId, weaponType: string | null): ItemSpec[] {
  const variant = VARIANT[classId] ?? 'attack';
  const cls = content.classes.get(classId);
  const rarity = m.rarity as RarityId;
  const make = (templateId: string, title?: string): ItemSpec | null => {
    const t = content.itemTemplates.get(templateId);
    if (!t) return null;
    const spec = craftItemSpec(content, { template: t, level: m.level, rarity, forClass: classId, variant });
    return title ? { ...spec, title } : spec;
  };
  const out: ItemSpec[] = [];
  // Vũ khí: giữ loại vũ khí đang dùng nếu nghề dùng được, không thì loại đầu tiên của nghề.
  const wt = weaponType && cls?.weapons.includes(weaponType as never) ? weaponType : cls?.weapons[0];
  const weapon = wt ? make(`guide_${wt}`, m.title) : null;
  if (weapon) out.push(weapon);
  const set = [...content.sets.values()].find((s) => s.classAffinity === classId);
  for (const slot of m.set) {
    const spec = set ? make(`set_${set.id}_${slot}`) : null;
    if (spec) out.push(spec);
  }
  for (const slot of m.other) {
    // Món thường: mẫu đầu tiên (theo id) hợp cấp + nghề, không thuộc bộ — cố định, không ngẫu nhiên.
    const t = content.itemTemplateList
      .filter(
        (x) =>
          x.slot === (slot as SlotId) &&
          !x.setId &&
          !x.craftOnly &&
          !x.questOnly &&
          x.minLevel <= m.level &&
          m.level <= x.maxLevel &&
          templateClasses(x, content.classes).includes(classId),
      )
      .sort((a, b) => a.id.localeCompare(b.id))[0];
    const spec = t ? make(t.id) : null;
    if (spec) out.push(spec);
  }
  return out;
}

/** Một lựa chọn của rương "chọn 1" → món đồ hoặc vật phẩm đếm. */
export function chestPick(
  content: Content,
  rng: Rng,
  view: { character: Pick<CharacterRecord, 'classId' | 'equipment'> },
  pick: string,
  level: number,
  rarity: RarityId,
): { spec?: ItemSpec; stacks: Record<string, number> } {
  const classId = view.character.classId;
  const [kind, arg] = pick.split(':') as [string, string | undefined];
  if (kind === 'pages') return { stacks: { 'page:skill': Number(arg) || 1 } };
  if (kind === 'book') return { stacks: { [pick]: 1 } };
  let slot = kind as SlotId;
  if (kind === 'set' || kind === 'missing') {
    if (kind === 'missing') {
      const eq = view.character.equipment as Partial<Record<string, string>>;
      slot = (EQUIP_SLOTS.find((s) => s !== 'shield' && s !== 'ring2' && !eq[s]) ?? 'armor') as SlotId;
    } else slot = arg as SlotId;
    const set = kind === 'set' ? [...content.sets.values()].find((s) => s.classAffinity === classId) : undefined;
    const t = set ? content.itemTemplates.get(`set_${set.id}_${slot}`) : undefined;
    if (t) return { spec: rollItemSpec(content, rng, { template: t, level, rarity, forClass: classId }), stacks: {} };
  }
  const t = pickTemplate(content, rng, { level, classId, slot }) ?? pickTemplate(content, rng, { level, classId: null, slot });
  return t ? { spec: rollItemSpec(content, rng, { template: t, level, rarity, forClass: classId }), stacks: {} } : { stacks: {} };
}
