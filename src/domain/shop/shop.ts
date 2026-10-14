// Cửa hàng (Input 15.2–15.6): mỗi lần mở = lượt ghé mới với 8 ô; độ hiếm từng ô độc lập theo bảng;
// ≥ 4 món dùng được ngay; cấp ≤ min(cấp, trần vùng đã mở, 50) + 3; ưu tiên hàng hợp nghề, tối đa 2 món nghề khác.
import type { ClassId, Content } from '@/content';
import type { Rng } from '@/core/rng';
import type { CharacterRecord, OfferRecord } from '../records';
import { buyPrice, pickTemplate, rollItemSpec, usableByClass } from '../items/items';
import { rollRarity } from '../loot/loot';

/** Trần cấp của vùng cao nhất đã mở. */
export function unlockedLevelCap(content: Content, character: Pick<CharacterRecord, 'unlockedRegions'>): number {
  let cap = 1;
  for (const id of character.unlockedRegions) {
    const r = content.regionById.get(id);
    if (r?.levelRange) cap = Math.max(cap, r.levelRange[1]);
  }
  return Math.min(cap, content.progression.maxLevel);
}

/** Cấp tham chiếu của quầy = min(cấp nhân vật, trần vùng đã mở, 50) (Input 15.4). */
export function shopReferenceLevel(content: Content, character: Pick<CharacterRecord, 'level' | 'unlockedRegions'>): number {
  return Math.max(1, Math.min(character.level, unlockedLevelCap(content, character), content.progression.maxLevel));
}

type OfferKind = 'usable' | 'future' | 'other';

export function generateOffers(
  content: Content,
  rng: Rng,
  character: Pick<CharacterRecord, 'level' | 'unlockedRegions' | 'classId'>,
  visitId: string,
  newId: () => string,
): OfferRecord[] {
  const cfg = content.shop;
  const R = shopReferenceLevel(content, character);
  const futureMax = Math.min(R + cfg.maxAboveLevel, unlockedLevelCap(content, character), content.progression.maxLevel);
  const usableLo = Math.max(1, R - cfg.usableLevelSpan);
  // Nhánh RNG riêng: độ hiếm mỗi ô độc lập, không bị ảnh hưởng bởi việc chọn loại đồ (SHOP-05).
  const rarRng = rng.fork('rarity');
  const kindRng = rng.fork('kind');
  const itemRng = rng.fork('item');

  let others = 0;
  const kinds: OfferKind[] = [];
  for (let i = 0; i < cfg.offerCount; i++) {
    if (i < cfg.minUsable || !kindRng.chance(cfg.futureChance)) kinds.push('usable');
    else if (futureMax > R && (others >= cfg.maxOtherClass || kindRng.chance(0.5))) kinds.push('future');
    else if (others < cfg.maxOtherClass) {
      kinds.push('other');
      others++;
    } else kinds.push('usable');
  }
  kindRng.shuffle(kinds);

  return kinds.map((kind) => {
    const rarity = rollRarity(content, rarRng, cfg.rarityWeights);
    const spec = rollOffer(content, itemRng, character.classId, kind, { R, usableLo, futureMax }, rarity);
    return {
      offerId: newId(),
      visitId,
      ...spec,
      price: buyPrice(content, spec),
      purchased: false,
    };
  });
}

function rollOffer(
  content: Content,
  rng: Rng,
  classId: ClassId,
  kind: OfferKind,
  lv: { R: number; usableLo: number; futureMax: number },
  rarity: OfferRecord['rarity'],
) {
  let level = rng.int(lv.usableLo, lv.R);
  let t = null;
  if (kind === 'future') {
    level = rng.int(lv.R + 1, lv.futureMax);
    t = pickTemplate(content, rng, { level, classId });
  } else if (kind === 'other') {
    level = rng.int(lv.usableLo, lv.futureMax);
    t = pickTemplate(content, rng, { level, classId: null, excludeClass: classId });
  }
  if (!t) {
    // "usable" hoặc không có dải tương lai/nghề khác hợp lệ → đồ hiện tại/thấp hơn (Input 15.4).
    level = rng.int(lv.usableLo, lv.R);
    t = pickTemplate(content, rng, { level, classId });
  }
  if (!t) throw new Error(`Cửa hàng: không có mẫu đồ cấp ${level}`);
  return rollItemSpec(content, rng, { template: t, level, rarity, forClass: usableByClass(content, t, classId) ? classId : null });
}

/** Đề nghị dùng được ngay theo cấp & nghề. */
export function offerUsableNow(content: Content, character: Pick<CharacterRecord, 'level' | 'classId'>, o: Pick<OfferRecord, 'templateId' | 'level'>): boolean {
  const t = content.itemTemplates.get(o.templateId);
  return !!t && o.level <= character.level && usableByClass(content, t, character.classId);
}

/** "Bạn có 1.800 / 3.000 vàng — còn thiếu 1.200 vàng" (Input 15.6). */
export function savingProgress(gold: number, price: number): { have: number; price: number; missing: number } {
  return { have: gold, price, missing: Math.max(0, price - gold) };
}
