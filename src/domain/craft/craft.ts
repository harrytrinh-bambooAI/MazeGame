// Chế tạo (Input 16): công thức mở bằng cờ nhiệm vụ, thành công 100%, chọn biến thể rõ ràng,
// phí = 25% giá mua tham chiếu (làm tròn lên), lượt hướng dẫn miễn phí đúng 1 lần.
import type { ClassId, Content, CraftVariantId, ItemTemplate, RecipeDef } from '@/content';
import type { CharacterRecord } from '../records';
import { matKey } from '../inventory/keys';
import { buyPrice, craftItemSpec, getTemplate, usableByClass, type ItemSpec } from '../items/items';

export const WORKSHOP_FLAG = 'workshop_unlocked';
export const TUTORIAL_AVAILABLE_FLAG = 'craft_tutorial:available';
export const TUTORIAL_DONE_FLAG = 'craft_tutorial:done';
/** Cấp đã chốt của phiên bản công thức hướng dẫn: cờ "craft_tutorial_level:<n>" (Input 16.2). */
export const TUTORIAL_LEVEL_PREFIX = 'craft_tutorial_level:';
export const recipeFlag = (recipeId: string) => `recipe:${recipeId}`;
export const bossFlag = (bossId: string) => `boss:${bossId}`;

type CharLike = Pick<CharacterRecord, 'classId' | 'level' | 'flags' | 'gold'>;

export function tutorialLevel(character: Pick<CharacterRecord, 'flags'>): number | null {
  for (const f of Object.keys(character.flags)) if (f.startsWith(TUTORIAL_LEVEL_PREFIX)) return Number(f.slice(TUTORIAL_LEVEL_PREFIX.length));
  return null;
}

export function recipeTemplate(content: Content, recipe: RecipeDef, classId: ClassId): ItemTemplate {
  return getTemplate(content, 'templateId' in recipe.output ? recipe.output.templateId : recipe.output.byClass[classId]);
}

export function recipeUnlocked(character: Pick<CharacterRecord, 'flags'>, recipe: RecipeDef): boolean {
  if (character.flags[WORKSHOP_FLAG] !== true) return false;
  if (recipe.tutorial) return character.flags[TUTORIAL_AVAILABLE_FLAG] === true;
  // Cờ riêng của công thức hoặc cờ chung của nhiệm vụ thợ rèn vùng (unlockFlag).
  return character.flags[recipeFlag(recipe.id)] === true || (!!recipe.unlockFlag && character.flags[recipe.unlockFlag] === true);
}

/** Công thức chưa mở chỉ hiện trước khi cấp người chơi còn cách ≤ 10 (đỡ dài danh sách xưởng). */
export const RECIPE_PREVIEW_LEVELS = 10;

export function defaultVariant(content: Content, classId: ClassId): CraftVariantId {
  return content.itemization.defaultVariant[classId];
}

export function recipeLevel(character: Pick<CharacterRecord, 'flags'>, recipe: RecipeDef): number {
  return recipe.tutorial ? (tutorialLevel(character) ?? recipe.level) : recipe.level;
}

/** Xem trước món đầu ra (Input 16.7: xem đủ cấp, ô, độ hiếm, chỉ số, bộ trước khi bấm). */
export function craftPreview(content: Content, character: CharLike, recipe: RecipeDef, variant?: CraftVariantId): ItemSpec {
  return craftItemSpec(content, {
    template: recipeTemplate(content, recipe, character.classId),
    level: recipeLevel(character, recipe),
    rarity: recipe.rarity,
    forClass: character.classId,
    variant: variant ?? defaultVariant(content, character.classId),
  });
}

export function craftFee(content: Content, recipe: RecipeDef, spec: ItemSpec): number {
  return recipe.feeRate === 0 ? 0 : Math.ceil(recipe.feeRate * buyPrice(content, spec));
}

export interface MaterialNeed {
  materialId: string;
  name: string;
  have: number;
  need: number;
}

export interface RecipeStatus {
  recipe: RecipeDef;
  unlocked: boolean;
  materials: MaterialNeed[];
  fee: number;
  enoughMaterials: boolean;
  enoughGold: boolean;
  /** Đủ điều kiện chế tạo (khác với đủ cấp mặc — Input 16.6). */
  canCraft: boolean;
  /** Đủ cấp & đúng nghề để mặc món đầu ra. */
  canWear: boolean;
  output: ItemSpec;
}

export function recipeStatus(
  content: Content,
  character: CharLike,
  stackQty: (key: string) => number,
  recipe: RecipeDef,
  variant?: CraftVariantId,
): RecipeStatus {
  const output = craftPreview(content, character, recipe, variant);
  const fee = craftFee(content, recipe, output);
  const materials = Object.entries(recipe.materials).map(([materialId, need]) => ({
    materialId,
    name: content.materials.get(materialId)?.name ?? materialId,
    have: stackQty(matKey(materialId)),
    need,
  }));
  const unlocked = recipeUnlocked(character, recipe);
  const enoughMaterials = materials.every((m) => m.have >= m.need);
  const enoughGold = character.gold >= fee;
  const t = getTemplate(content, output.templateId);
  return {
    recipe,
    unlocked,
    materials,
    fee,
    enoughMaterials,
    enoughGold,
    canCraft: unlocked && enoughMaterials && enoughGold,
    canWear: output.level <= character.level && usableByClass(content, t, character.classId),
    output,
  };
}

/** Công thức hiển thị cho nghề (vũ khí riêng từng nghề — DECISIONS: chỉ thấy bản nghề mình). */
export function recipesFor(content: Content, character: CharLike): RecipeDef[] {
  return [...content.recipes.values()].filter((r) => {
    if (r.tutorial) return character.flags[TUTORIAL_AVAILABLE_FLAG] === true;
    return recipeUnlocked(character, r) || r.level <= character.level + RECIPE_PREVIEW_LEVELS;
  });
}
