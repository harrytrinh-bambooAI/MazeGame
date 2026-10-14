// Lệnh nhân vật cơ bản: hồi phục ở điểm an toàn, và các lệnh dev để thử nghiệm.
import { addExp, unlocksBetween } from '../character/progression';
import type { RarityId } from '@/content';
import { characterStats } from '../items/equipment';
import { getTemplate, makeItemRecord, rollItemSpec } from '../items/items';
import { ChangeSet } from './changeset';
import { fail, type BaseCommand, type CommandHandler } from './types';

export interface RestCommand extends BaseCommand {
  type: 'character.rest';
}

export interface DevGrantCommand extends BaseCommand {
  type: 'dev.grant';
  exp?: number;
  gold?: number;
  stacks?: Record<string, number>;
  /** Cờ tiến trình (vd "workshop_unlocked", "recipe:<id>", "boss:<id>"). */
  flags?: string[];
  /** Trang bị thử nghiệm (nguồn DROP). */
  items?: { templateId: string; level: number; rarity: RarityId }[];
}

/** Hồi đầy HP/mana (điểm an toàn, Input 9.2). */
export const rest: CommandHandler<RestCommand, { hp: number; mana: number }> = (view, _cmd, ctx) => {
  const s = characterStats(ctx.content, view.character, view.items);
  const cs = new ChangeSet(view, ctx);
  cs.patchCharacter({ hp: s.hp, mana: s.mana });
  return cs.ok('REST', { hp: s.hp, mana: s.mana });
};

/** Cộng EXP vào ChangeSet, phát sự kiện lên cấp và mở khóa. Dùng chung cho mọi nguồn thưởng. */
export function applyExp(cs: ChangeSet, amount: number, progression: Parameters<typeof addExp>[0]): number {
  const c = cs.character;
  const r = addExp(progression, { level: c.level, exp: c.exp }, amount);
  cs.patchCharacter({ level: r.level, exp: r.exp });
  if (r.levelsGained > 0) {
    cs.emit({ type: 'character.levelUp', from: c.level - r.levelsGained, to: r.level });
    for (const unlock of unlocksBetween(progression, r.level - r.levelsGained, r.level)) {
      cs.emit({ type: 'character.unlock', unlock });
    }
  }
  return r.levelsGained;
}

export const devGrant: CommandHandler<DevGrantCommand, { levelsGained: number; itemIds: string[] }> = (view, cmd, ctx) => {
  if (!ctx.allowDev) return fail('FORBIDDEN', 'Lệnh thử nghiệm chỉ dùng ở bản phát triển.');
  const cs = new ChangeSet(view, ctx);
  let levelsGained = 0;
  if (cmd.exp) levelsGained = applyExp(cs, cmd.exp, ctx.content.progression);
  if (cmd.gold) cs.addGold(cmd.gold);
  for (const [key, qty] of Object.entries(cmd.stacks ?? {})) cs.addStack(key, qty);
  if (cmd.flags?.length) cs.setFlags(cmd.flags);
  const itemIds: string[] = [];
  for (const it of cmd.items ?? []) {
    if (!ctx.content.itemTemplates.has(it.templateId) || !ctx.content.rarityById.has(it.rarity)) return fail('BAD_REQUEST', 'Mẫu đồ lạ.');
    const spec = rollItemSpec(ctx.content, ctx.rng, {
      template: getTemplate(ctx.content, it.templateId),
      level: it.level,
      rarity: it.rarity,
      forClass: view.character.classId,
    });
    const rec = makeItemRecord(spec, { id: ctx.newId(), charId: view.character.id, source: 'DROP', now: ctx.now });
    cs.putItem(rec);
    itemIds.push(rec.id);
  }
  return cs.ok('DEV_GRANT', { levelsGained, itemIds });
};
