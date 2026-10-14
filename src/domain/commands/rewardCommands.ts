// Nhận thưởng từ nguồn trong maze (quái, rương). Mỗi nguồn có `key` duy nhất → chỉ cấp một lần,
// tải lại game hay gửi lại lệnh không nhận trùng (LOOT-02). Số thưởng do domain tính, không tin số từ client.
import { clampEnemyLevel, enemyExp, enemyRegion } from '../combat/enemyStats';
import { ChangeSet } from './changeset';
import { applyExp } from './characterCommands';
import { fail, type BaseCommand, type CommandHandler } from './types';

export type RewardSource =
  | { kind: 'enemy'; key: string; enemyId: string; level: number }
  | { kind: 'chest'; key: string; regionId: string; level: number };

export interface ClaimRewardCommand extends BaseCommand {
  type: 'reward.claim';
  source: RewardSource;
}

export interface RewardResult {
  duplicate: boolean;
  exp: number;
  gold: number;
  levelsGained: number;
}

export const claimReward: CommandHandler<ClaimRewardCommand, RewardResult> = (view, cmd, ctx) => {
  const src = cmd.source;
  if (!src?.key) return fail('BAD_REQUEST', 'Thiếu nguồn thưởng.');
  const cs = new ChangeSet(view, ctx);
  if (cs.isGranted(src.key)) return cs.ok('REWARD_DUPLICATE', { duplicate: true, exp: 0, gold: 0, levelsGained: 0 });

  let exp: number;
  let gold: number;
  if (src.kind === 'enemy') {
    const def = ctx.content.enemies.get(src.enemyId);
    if (!def) return fail('BAD_REQUEST', `Quái lạ: ${src.enemyId}`);
    const level = clampEnemyLevel(enemyRegion(ctx.content, def), src.level);
    exp = enemyExp(def, level);
    const scale = 1 + def.gold.perLevel * (level - 1);
    gold = Math.round(ctx.rng.int(def.gold.min, def.gold.max) * scale);
  } else if (src.kind === 'chest') {
    const region = ctx.content.regionById.get(src.regionId);
    if (!region?.levelRange) return fail('BAD_REQUEST', `Vùng lạ: ${src.regionId}`);
    const level = clampEnemyLevel(region, src.level);
    const { chestGold, chestExp } = ctx.content.combat;
    exp = Math.round(chestExp.base + chestExp.perLevel * (level - 1));
    gold = Math.round((chestGold.base + chestGold.perLevel * (level - 1)) * (0.8 + ctx.rng.next() * 0.4));
  } else {
    return fail('BAD_REQUEST', 'Loại nguồn thưởng lạ.');
  }

  cs.markGranted(src.key);
  cs.addGold(gold);
  const levelsGained = applyExp(cs, exp, ctx.content.progression);
  cs.emit({ type: 'reward.granted', key: src.key, exp, gold });
  return cs.ok('LOOT', { duplicate: false, exp, gold, levelsGained });
};
