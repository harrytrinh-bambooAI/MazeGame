// Lệnh xưởng & nhiệm vụ mở xưởng (Input 16). Craft nguyên tử: trừ nguyên liệu + phí và cấp món cùng lúc.
import { CraftVariantId } from '@/content';
import {
  bossFlag,
  craftFee,
  craftPreview,
  recipeUnlocked,
  TUTORIAL_AVAILABLE_FLAG,
  TUTORIAL_DONE_FLAG,
  TUTORIAL_LEVEL_PREFIX,
  WORKSHOP_FLAG,
} from '../craft/craft';
import { matKey } from '../inventory/keys';
import { makeItemRecord, type ItemSpec } from '../items/items';
import { ChangeSet } from './changeset';
import { fail, type BaseCommand, type CommandHandler } from './types';

export interface CraftCommand extends BaseCommand {
  type: 'craft.make';
  recipeId: string;
  /** Mặc định theo nghề: Hộ vệ Chống chịu / Xạ thủ Tấn công / Pháp sư Năng lượng. */
  variant?: CraftVariantId;
}

export interface CraftResult {
  itemId: string;
  item: ItemSpec;
  fee: number;
  materials: Record<string, number>;
  tutorial: boolean;
}

export const craftMake: CommandHandler<CraftCommand, CraftResult> = (view, cmd, ctx) => {
  const recipe = ctx.content.recipes.get(cmd.recipeId);
  if (!recipe) return fail('NOT_FOUND', 'Công thức lạ.');
  if (cmd.variant !== undefined && !CraftVariantId.safeParse(cmd.variant).success) return fail('BAD_REQUEST', 'Biến thể lạ.');
  const c = view.character;
  if (!recipeUnlocked(c, recipe)) {
    if (c.flags[WORKSHOP_FLAG] !== true) return fail('LOCKED', 'Xưởng chưa mở — hoàn thành nhiệm vụ "Ánh Lửa Trong Xưởng".');
    return fail('LOCKED', recipe.tutorial ? 'Lượt rèn hướng dẫn đã dùng.' : `Chưa mở công thức — ${recipe.unlockText}.`);
  }
  const spec = craftPreview(ctx.content, c, recipe, cmd.variant);
  const fee = craftFee(ctx.content, recipe, spec);
  const cs = new ChangeSet(view, ctx);
  const missing = Object.entries(recipe.materials).filter(([id, need]) => cs.stackQty(matKey(id)) < need);
  if (missing.length) {
    const text = missing
      .map(([id, need]) => `${need - cs.stackQty(matKey(id))} ${ctx.content.materials.get(id)?.name ?? id}`)
      .join(', ');
    return fail('MISSING_MATERIALS', `Còn thiếu ${text}.`);
  }
  if (!cs.spendGold(fee)) return fail('NOT_ENOUGH_GOLD', `Cần ${fee} vàng phí chế tạo.`);
  for (const [id, need] of Object.entries(recipe.materials)) cs.takeStack(matKey(id), need);
  const item = makeItemRecord(spec, { id: ctx.newId(), charId: c.id, source: 'CRAFT', now: ctx.now });
  cs.putItem(item);
  if (recipe.tutorial) cs.setFlags([TUTORIAL_DONE_FLAG], [TUTORIAL_AVAILABLE_FLAG]);
  cs.emit({ type: 'craft.made', itemId: item.id, recipeId: recipe.id });
  return cs.ok('CRAFT', { itemId: item.id, item: spec, fee, materials: { ...recipe.materials }, tutorial: recipe.tutorial });
};

export interface ExchangeBadgesCommand extends BaseCommand {
  type: 'craft.exchangeBadges';
  regionId: string;
  times?: number;
}

/** Đổi 4 huy hiệu → 1 lõi cùng vùng; không giới hạn theo lịch (Input 16.5). */
export const exchangeBadges: CommandHandler<ExchangeBadgesCommand, { coreId: string; cores: number; badgesUsed: number }> = (
  view,
  cmd,
  ctx,
) => {
  const mats = ctx.content.materialsByRegion.get(cmd.regionId);
  if (!mats) return fail('BAD_REQUEST', 'Vùng lạ.');
  const times = cmd.times ?? 1;
  if (!Number.isInteger(times) || times < 1) return fail('BAD_REQUEST', 'Số lần đổi không hợp lệ.');
  const per = ctx.content.loot.boss.badgesPerCore;
  const cs = new ChangeSet(view, ctx);
  if (!cs.takeStack(matKey(mats.badge.id), per * times)) return fail('NOT_ENOUGH', `Cần ${per * times} ${mats.badge.name}.`);
  cs.addStack(matKey(mats.core.id), times);
  return cs.ok('EXCHANGE', { coreId: mats.core.id, cores: times, badgesUsed: per * times });
};

export interface WorkshopUnlockCommand extends BaseCommand {
  type: 'quest.workshopUnlock';
}

export interface WorkshopUnlockResult {
  alreadyUnlocked: boolean;
  flags: string[];
  tutorialLevel: number | null;
}

/**
 * Mốc "Ánh Lửa Trong Xưởng": sau khi hạ boss Gấu Rêu (cờ boss:moss_bear do reward.claim boss đặt),
 * mở xưởng vĩnh viễn + công thức nhập môn + MỘT lượt rèn hướng dẫn. Gọi lại không cấp lại lượt hướng dẫn.
 */
export const workshopUnlock: CommandHandler<WorkshopUnlockCommand, WorkshopUnlockResult> = (view, _cmd, ctx) => {
  const q = ctx.content.quests.workshop;
  const cs = new ChangeSet(view, ctx);
  if (cs.hasFlag(WORKSHOP_FLAG)) return cs.ok('QUEST', { alreadyUnlocked: true, flags: [], tutorialLevel: null });
  if (!cs.hasFlag(bossFlag(q.requiresBoss))) return fail('NOT_READY', 'Cần hoàn thành thử thách boss của vùng trước.');
  const recipe = ctx.content.recipes.get(q.tutorialRecipe)!;
  // Phiên bản công thức có cấp yêu cầu không vượt cấp người chơi khi nhận; lưu cố định (Input 16.2).
  const level = Math.max(1, Math.min(view.character.level, recipe.level));
  const flags = [...q.grantFlags, TUTORIAL_AVAILABLE_FLAG, `${TUTORIAL_LEVEL_PREFIX}${level}`];
  cs.setFlags(flags);
  cs.emit({ type: 'quest.completed', questId: q.id, name: q.name });
  return cs.ok('QUEST', { alreadyUnlocked: false, flags, tutorialLevel: level });
};

export interface CraftSparkleCommand extends BaseCommand {
  type: 'craft.sparkle';
  itemId: string;
}

/**
 * Rèn theo nhịp 3/3 (đợt 3A): gắn cờ viền lấp lánh lên món vừa chế. THUẦN TRANG TRÍ — không chạm chỉ số, độ hiếm, giá.
 * Chỉ món tự chế (nguồn CRAFT) của nhân vật; gửi lại không đổi gì.
 */
export const craftSparkle: CommandHandler<CraftSparkleCommand, { itemId: string; sparkle: true }> = (view, cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  const it = cs.getItem(cmd.itemId);
  if (!it || it.charId !== view.character.id || it.state !== 'OWNED') return fail('NOT_FOUND', 'Không thấy món này.');
  if (it.source !== 'CRAFT') return fail('BAD_REQUEST', 'Chỉ món tự rèn mới lấp lánh.');
  if (!it.sparkle) cs.putItem({ ...it, sparkle: true });
  return cs.ok('CRAFT_SPARKLE', { itemId: it.id, sparkle: true });
};
