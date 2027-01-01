// Nhân vật tham chiếu cho test cân bằng (Docs/balance/BALANCE.md): người chơi đúng cấp mặc đủ 10 ô đồ vùng
// ở độ hiếm "tham chiếu" của mốc cấp đó (quà mốc + đồ rèn vùng), biến thể craft mặc định theo nghề.
import type { ClassId, Content, RarityId, SlotId } from '@/content';
import { characterStats, combatGear, equipmentBonuses, type CombatGear } from '../items/equipment';
import { craftItemSpec, makeItemRecord } from '../items/items';
import type { ItemRecord } from '../records';

const WEAPON: Record<ClassId, string> = { guardian: 'sword', ranger: 'bow', mage: 'wand', assassin: 'dagger', alchemist: 'flask', beastmaster: 'whistle' };
const PREFIX = ['forest', 'mine', 'swamp', 'citadel', 'castle'] as const;

/** Độ hiếm tham chiếu theo cấp: ≤10 Tốt, ≤20 Hiếm, sau đó Huyền thoại (quà mốc MQ06/08/10 là Huyền thoại). */
export function referenceRarity(level: number): RarityId {
  return level <= 10 ? 'uncommon' : level <= 20 ? 'rare' : 'legendary';
}

/** Đồ tham chiếu: đủ 10 ô đồ vùng (`gearLevel`, độ hiếm `rarity`). */
function referenceGear(content: Content, cls: ClassId, rarity: RarityId, gearLevel: number) {
  const items = new Map<string, ItemRecord>();
  const equipment: Partial<Record<SlotId, string>> = {};
  const prefix = PREFIX[Math.min(4, Math.floor((Math.max(1, gearLevel) - 1) / 10))]!;
  const slots: SlotId[] = ['helmet', 'armor', 'belt', 'pants', 'gloves', 'boots', 'ring', 'necklace', 'weapon'];
  if (cls === 'guardian') slots.push('shield');
  for (const slot of slots) {
    const t = content.itemTemplates.get(slot === 'weapon' ? `${prefix}_${WEAPON[cls]}` : `${prefix}_${slot}`);
    if (!t) continue;
    const lv = Math.max(t.minLevel, Math.min(t.maxLevel, gearLevel));
    const spec = craftItemSpec(content, { template: t, level: lv, rarity, forClass: cls, variant: content.itemization.defaultVariant[cls] });
    const rec = makeItemRecord(spec, { id: `ref-${slot}`, charId: 'ref', source: 'CRAFT', now: 0 });
    items.set(rec.id, rec);
    equipment[slot] = rec.id;
  }
  return { items, equipment };
}

/** Chỉ số người chơi tham chiếu; `rarity`/`gearLevel` đổi được để đo hồ sơ "đồ yếu". */
export function referenceHeroStats(content: Content, cls: ClassId, level: number, rarity: RarityId = referenceRarity(level), gearLevel = level, live = false) {
  const { items, equipment } = referenceGear(content, cls, rarity, gearLevel);
  // live: như khi chơi thật (cờ classKit + setTier bật, Balance 0.8).
  return characterStats(content, { classId: cls, level, equipment, flags: {}, ...(live ? { classKit: true, setTier: true } : {}) }, items);
}

/**
 * Chỉ số phụ (cdr, hồi mana… từ thuộc tính phụ của đồ tham chiếu) cho sim. `classSet`: cộng thêm cả 3 mốc bộ nghề
 * (chỉ phần chỉ số phụ + hiệu ứng 6 món, hệ số độ hiếm cao nhất) — hồ sơ "đủ bộ nghề" để kiểm hiệu ứng bộ không phá cân bằng.
 */
export function referenceHeroGear(content: Content, cls: ClassId, level: number, o: { rarity?: RarityId; gearLevel?: number; classSet?: boolean } = {}): CombatGear {
  const { items, equipment } = referenceGear(content, cls, o.rarity ?? referenceRarity(level), o.gearLevel ?? level);
  const b = equipmentBonuses(content, { equipment }, items);
  if (o.classSet) {
    const set = [...content.sets.values()].find((s) => s.classAffinity === cls);
    const mult = content.itemization.setRarityScale[1];
    for (const bonus of set?.bonuses ?? [])
      for (const e of bonus.effects) {
        if ('special' in e) b.specials.push({ id: e.special, value: e.value * mult, cooldownMs: e.cooldownMs, source: `set:${set!.id}:${bonus.pieces}` });
        else if (!['hp', 'mana', 'atk', 'def', 'speed'].includes(e.stat)) b.extras[e.stat] = (b.extras[e.stat] ?? 0) + e.value * mult;
      }
  }
  return combatGear(b);
}
