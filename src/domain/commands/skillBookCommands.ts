// Lệnh sách kỹ năng (Docs/product/PROPOSAL-SACH.md): nâng bậc bằng trang, học biến thể bằng sách (hoặc đổi trang), đổi dạng,
// chế Ấn ở Xưởng (mảnh boss + huy hiệu vùng), gắn/tháo Ấn ở kỹ năng bậc 3. Tháo Ấn trả Ấn về túi (đổi thoải mái).
import { WORKSHOP_FLAG } from '../craft/craft';
import { unlockedSet } from '../character/skills';
import { kitProgressFlags, kitSkillsOf, kitUnlocked } from '../character/classKit';
import {
  PAGE_KEY,
  VARIANT_BOOKS,
  bookFits,
  formFlag,
  ownsVariant,
  packSkills,
  runeFlagPrefix,
  runeKey,
  runeOf,
  tierFlag,
  tierOf,
  usesVariant,
  variantFlag,
  variantOfSkill,
} from '../character/skillBooks';
import { matKey } from '../inventory/keys';
import { ChangeSet } from './changeset';
import { fail, type BaseCommand, type CharacterView, type CommandContext, type CommandHandler } from './types';

/** Kỹ năng gói đã mở của nhân vật (gốc) theo id; null nếu không hợp lệ. */
function ownedPackSkill(view: CharacterView, ctx: CommandContext, skillId: string) {
  const c = view.character;
  const s = packSkills(ctx.content, c.classId).find((x) => x.id === skillId);
  if (!s) return null;
  return unlockedSet(ctx.content, c.level, c.flags).has(s.unlock) ? s : null;
}

/** Chiêu mốc (cờ classKit) đã mở của nhân vật theo id — nâng bậc bằng trang sách như chiêu gói (±10%/bậc). */
function ownedKitSkill(view: CharacterView, ctx: CommandContext, skillId: string) {
  const c = view.character;
  const s = [...kitSkillsOf(ctx.content, c.classId), ...ctx.content.classKit.weaponSkills.filter((x) => x.classId === c.classId && !x.variantOf)].find((x) => x.id === skillId);
  return s && kitUnlocked(s, c.level) ? s : null;
}

/** PD-790: sách biến thể đang có → trang, ghi một giao dịch (chạy lại không còn sách nên không cộng thêm). */
export const skillBooksToPages: CommandHandler<BaseCommand & { type: 'skill.booksToPages' }, { pages: number }> = (view, _cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  let books = 0;
  for (const k of VARIANT_BOOKS) {
    const n = cs.stackQty(k);
    if (n > 0 && cs.takeStack(k, n)) books += n;
  }
  const pages = books * ctx.content.progression.skillBooks.pagesPerBook;
  cs.addStack(PAGE_KEY, pages);
  return cs.ok('SKILL_BOOKS_TO_PAGES', { pages });
};

export interface SkillUpgradeCommand extends BaseCommand {
  type: 'skill.upgrade';
  skillId: string;
}

export const skillUpgrade: CommandHandler<SkillUpgradeCommand, { tier: number; pages: number }> = (view, cmd, ctx) => {
  const s = ownedPackSkill(view, ctx, cmd.skillId) ?? ownedKitSkill(view, ctx, cmd.skillId);
  if (!s) return fail('LOCKED', 'Kỹ năng này chưa mở.');
  const tier = tierOf(kitProgressFlags(ctx.content, s, view.character.flags), s.id); // chiêu mốc: bậc đã thừa hưởng từ chiêu cũ
  if (tier >= 3) return fail('MAXED', 'Kỹ năng đã ở bậc cao nhất.');
  const cost = ctx.content.progression.skillBooks.tierCost[tier - 1]!;
  const cs = new ChangeSet(view, ctx);
  if (!cs.takeStack(PAGE_KEY, cost)) return fail('NOT_ENOUGH', `Cần ${cost} trang sách kỹ năng.`);
  const next = (tier + 1) as 2 | 3;
  cs.setFlags([tierFlag(s.id, next)]);
  cs.emit({ type: 'skill.upgraded', skillId: s.id, tier: next });
  return cs.ok('SKILL_UPGRADE', { tier: next, pages: cost });
};

export interface SkillLearnVariantCommand extends BaseCommand {
  type: 'skill.learnVariant';
  skillId: string;
  /** Khóa sách dùng ("book:variant_1" …) hoặc "pages" (đổi trang). */
  using: string;
}

export const skillLearnVariant: CommandHandler<SkillLearnVariantCommand, { variantId: string }> = (view, cmd, ctx) => {
  const s = ownedPackSkill(view, ctx, cmd.skillId) ?? ownedKitSkill(view, ctx, cmd.skillId);
  if (!s) return fail('LOCKED', 'Kỹ năng này chưa mở.');
  const v = variantOfSkill(ctx.content, s.id);
  if (!v) return fail('BAD_REQUEST', 'Kỹ năng này không có dạng biến thể.');
  const key = (s as { counterpart?: string }).counterpart ?? s.id; // chiêu theo vũ khí: cờ dạng khóa theo chiêu gốc tương ứng
  if (ownsVariant(view.character.flags, key)) return fail('ALREADY', 'Đã học dạng biến thể này.');
  const cs = new ChangeSet(view, ctx);
  if (cmd.using === 'pages') {
    const n = ctx.content.progression.skillBooks.pagesPerBook;
    if (!cs.takeStack(PAGE_KEY, n)) return fail('NOT_ENOUGH', `Cần ${n} trang sách kỹ năng.`);
  } else {
    if (!bookFits(cmd.using, (s as { counterpart?: string }).counterpart ? v.unlock : s.unlock)) return fail('BAD_REQUEST', 'Sách này không dùng cho gói kỹ năng đó.');
    if (!cs.takeStack(cmd.using, 1)) return fail('NOT_ENOUGH', 'Không có sách này.');
  }
  // Học xong dùng luôn dạng mới (đổi lại được ở làng).
  cs.setFlags([variantFlag(key), formFlag(key)]);
  cs.emit({ type: 'skill.variantLearned', skillId: s.id, variantId: v.id });
  return cs.ok('SKILL_VARIANT', { variantId: v.id });
};

export interface SkillSetFormCommand extends BaseCommand {
  type: 'skill.setForm';
  skillId: string;
  variant: boolean;
}

export const skillSetForm: CommandHandler<SkillSetFormCommand, { variant: boolean }> = (view, cmd, ctx) => {
  const s = ownedPackSkill(view, ctx, cmd.skillId) ?? ownedKitSkill(view, ctx, cmd.skillId);
  if (!s) return fail('LOCKED', 'Kỹ năng này chưa mở.');
  const key = (s as { counterpart?: string }).counterpart ?? s.id;
  if (cmd.variant && !ownsVariant(view.character.flags, key)) return fail('LOCKED', 'Chưa học dạng biến thể.');
  const cs = new ChangeSet(view, ctx);
  if (cmd.variant === usesVariant(view.character.flags, key)) return cs.ok('SKILL_FORM', { variant: cmd.variant });
  if (cmd.variant) cs.setFlags([formFlag(key)]);
  else cs.setFlags([], [formFlag(key)]);
  return cs.ok('SKILL_FORM', { variant: cmd.variant });
};

export interface RuneCraftCommand extends BaseCommand {
  type: 'rune.craft';
  runeId: string;
  regionId: string;
}

export const runeCraft: CommandHandler<RuneCraftCommand, { runeId: string }> = (view, cmd, ctx) => {
  const cfg = ctx.content.progression.skillBooks;
  const rune = cfg.runes.find((r) => r.id === cmd.runeId);
  if (!rune) return fail('BAD_REQUEST', 'Ấn lạ.');
  const mats = ctx.content.materialsByRegion.get(cmd.regionId);
  if (!mats) return fail('BAD_REQUEST', 'Vùng lạ.');
  const cs = new ChangeSet(view, ctx);
  if (!cs.hasFlag(WORKSHOP_FLAG)) return fail('LOCKED', 'Cần mở Xưởng trước.');
  if (cs.stackQty(matKey(mats.shard.id)) < cfg.rune.shards || cs.stackQty(matKey(mats.badge.id)) < cfg.rune.badges)
    return fail('NOT_ENOUGH', `Cần ${cfg.rune.shards} ${mats.shard.name} và ${cfg.rune.badges} ${mats.badge.name}.`);
  cs.takeStack(matKey(mats.shard.id), cfg.rune.shards);
  cs.takeStack(matKey(mats.badge.id), cfg.rune.badges);
  cs.addStack(runeKey(rune.id), 1);
  cs.emit({ type: 'rune.crafted', runeId: rune.id });
  return cs.ok('RUNE_CRAFT', { runeId: rune.id });
};

export interface RuneEquipCommand extends BaseCommand {
  type: 'rune.equip';
  skillId: string;
  /** null = tháo. */
  runeId: string | null;
}

export const runeEquip: CommandHandler<RuneEquipCommand, { runeId: string | null }> = (view, cmd, ctx) => {
  const s = ownedPackSkill(view, ctx, cmd.skillId) ?? ownedKitSkill(view, ctx, cmd.skillId);
  if (!s) return fail('LOCKED', 'Kỹ năng này chưa mở.');
  const flags = kitProgressFlags(ctx.content, s, view.character.flags); // chiêu mốc: bậc / Ấn thừa hưởng từ chiêu cũ
  if (tierOf(flags, s.id) < 3) return fail('LOCKED', 'Kỹ năng cần đạt bậc 3 để có ô Ấn.');
  const cs = new ChangeSet(view, ctx);
  const cur = runeOf(flags, s.id);
  if (cur === cmd.runeId) return cs.ok('RUNE_EQUIP', { runeId: cur });
  if (cmd.runeId) {
    if (!ctx.content.progression.skillBooks.runes.some((r) => r.id === cmd.runeId)) return fail('BAD_REQUEST', 'Ấn lạ.');
    if (!cs.takeStack(runeKey(cmd.runeId), 1)) return fail('NOT_ENOUGH', 'Không có Ấn này trong túi.');
  }
  // Ấn đang tính cho chiêu này (riêng hoặc thừa hưởng) trả về túi; cờ của cả hai nơi được gỡ để Ấn không sống lại / nhân đôi.
  const own = runeOf(view.character.flags, s.id);
  const sFrom = (s as { from?: string }).from;
  const from = sFrom ? (ctx.content.skills.get(sFrom)?.variantOf ?? sFrom) : null;
  const old = from && !ctx.content.skills.get(sFrom!)?.variantOf ? runeOf(view.character.flags, from) : null; // chiêu mốc từ biến thể không thừa hưởng Ấn (CLASS-R2b)
  const gone = [own ? runeFlagPrefix(s.id) + own : null, old && !own ? runeFlagPrefix(from!) + old : null].filter((x): x is string => !!x);
  if (cur) cs.addStack(runeKey(cur), 1);
  cs.setFlags(cmd.runeId ? [runeFlagPrefix(s.id) + cmd.runeId] : [], gone);
  return cs.ok('RUNE_EQUIP', { runeId: cmd.runeId });
};
