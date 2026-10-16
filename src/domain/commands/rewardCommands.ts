// Nhận thưởng từ nguồn trong maze (quái thường/tinh anh, rương, kho báu, boss). Mỗi nguồn có `key` duy nhất → chỉ cấp
// một lần, tải lại game hay gửi lại lệnh không nhận trùng (LOOT-02). Số thưởng do domain tính, không tin client.
// Quy trình (Input 13.3): tạo sự kiện → ghi vàng/EXP/vật phẩm → phân loại → kiểm bảo vệ → tự bán món đủ điều kiện
// → ghi giao dịch + tóm tắt "Đã nhặt N món · Giữ X · Tự bán Y · +Z vàng" (14.6).
import type { LootSourceKind, QuestDifficulty, RarityId, SlotId } from '@/content';
import { autosellVerdict } from '../autosell/autosell';
import { clampEnemyLevel, enemyExp, enemyRegion } from '../combat/enemyStats';
import { bossFlag } from '../craft/craft';
import { matKey } from '../inventory/keys';
import { sellInto } from '../inventory/selling';
import { stackName } from '../inventory/query';
import { itemName, makeItemRecord } from '../items/items';
import { rollLoot } from '../loot/loot';
import { ChangeSet } from './changeset';
import { applyExp } from './characterCommands';
import { fail, type BaseCommand, type CommandHandler } from './types';

export type RewardSource =
  /** elite: quái tinh anh do nhiệm vụ "Săn thủ lĩnh" đặt (thưởng & loot bậc tinh anh). */
  | { kind: 'enemy'; key: string; enemyId: string; level: number; elite?: boolean }
  /** Hoàn thành nhiệm vụ phụ trong mê cung (Input 11.3): thưởng theo mẫu × độ khó; rương nhiệm vụ = bảng kho báu. */
  | { kind: 'quest'; key: string; templateId: string; difficulty: QuestDifficulty; regionId: string; level: number }
  /** tier 'treasure' = rương nhiệm vụ/kho báu lớn (bảng 13.2). */
  | { kind: 'chest'; key: string; regionId: string; level: number; tier?: 'normal' | 'treasure' }
  | { kind: 'boss'; key: string; bossId: string; regionId: string; level: number };

export interface ClaimRewardCommand extends BaseCommand {
  type: 'reward.claim';
  source: RewardSource;
}

export interface RewardItem {
  itemId: string;
  templateId: string;
  name: string;
  slot: SlotId;
  level: number;
  rarity: RarityId;
  setId: string | null;
  autoSold: boolean;
  /** Vàng nhận nếu đã tự bán. */
  soldFor: number;
}

export interface RewardSummary {
  picked: number;
  kept: number;
  autoSold: number;
  /** Tổng vàng nhận (thưởng gốc + tự bán). */
  gold: number;
  /** "Đã nhặt 8 món · Giữ 6 · Tự bán 2 · +24 vàng" */
  text: string;
}

export interface RewardResult {
  duplicate: boolean;
  exp: number;
  /** Tổng vàng nhận trong lần này (thưởng gốc + tự bán). */
  gold: number;
  /** Vàng thưởng gốc của nguồn. */
  baseGold: number;
  autoSellGold: number;
  levelsGained: number;
  items: RewardItem[];
  stacks: { key: string; name: string; qty: number }[];
  summary: RewardSummary;
  /** Vùng vừa mở nhờ thanh tẩy boss. */
  unlockedRegion?: string;
}

const EMPTY_SUMMARY: RewardSummary = { picked: 0, kept: 0, autoSold: 0, gold: 0, text: '' };

export function summaryText(s: Omit<RewardSummary, 'text'>): string {
  const parts = [`Đã nhặt ${s.picked} món`, `Giữ ${s.kept}`];
  if (s.autoSold > 0) parts.push(`Tự bán ${s.autoSold}`);
  parts.push(`+${s.gold.toLocaleString('vi-VN')} vàng`);
  return parts.join(' · ');
}

export const claimReward: CommandHandler<ClaimRewardCommand, RewardResult> = (view, cmd, ctx) => {
  const src = cmd.source;
  if (!src?.key) return fail('BAD_REQUEST', 'Thiếu nguồn thưởng.');
  const cs = new ChangeSet(view, ctx);
  if (cs.isGranted(src.key))
    return cs.ok('REWARD_DUPLICATE', {
      duplicate: true,
      exp: 0,
      gold: 0,
      baseGold: 0,
      autoSellGold: 0,
      levelsGained: 0,
      items: [],
      stacks: [],
      summary: EMPTY_SUMMARY,
    });

  const { content } = ctx;
  let exp: number;
  let gold: number;
  let level: number;
  let lootKind: LootSourceKind;
  let unlockedRegion: string | undefined;
  const stacks: Record<string, number> = {};
  if (src.kind === 'enemy') {
    const def = content.enemies.get(src.enemyId);
    if (!def) return fail('BAD_REQUEST', `Quái lạ: ${src.enemyId}`);
    level = clampEnemyLevel(enemyRegion(content, def), src.level);
    exp = enemyExp(def, level);
    const scale = 1 + def.gold.perLevel * (level - 1);
    gold = Math.round(ctx.rng.int(def.gold.min, def.gold.max) * scale);
    lootKind = def.role === 'elite' || src.elite ? 'elite' : 'enemy';
    if (lootKind === 'elite') {
      exp = Math.round(exp * content.loot.elite.expMultiplier);
      gold = Math.round(gold * content.loot.elite.goldMultiplier);
    }
  } else if (src.kind === 'chest') {
    const region = content.regionById.get(src.regionId);
    if (!region?.levelRange) return fail('BAD_REQUEST', `Vùng lạ: ${src.regionId}`);
    level = clampEnemyLevel(region, src.level);
    const { chestGold, chestExp } = content.combat;
    exp = Math.round(chestExp.base + chestExp.perLevel * (level - 1));
    gold = Math.round((chestGold.base + chestGold.perLevel * (level - 1)) * (0.8 + ctx.rng.next() * 0.4));
    lootKind = src.tier === 'treasure' ? 'treasure' : 'chest';
    if (lootKind === 'treasure') {
      exp = Math.round(exp * content.loot.treasure.expMultiplier);
      gold = Math.round(gold * content.loot.treasure.goldMultiplier);
    }
  } else if (src.kind === 'quest') {
    const t = content.quests.templates.find((q) => q.id === src.templateId);
    const diff = content.quests.difficulties.find((d) => d.id === src.difficulty);
    const region = content.regionById.get(src.regionId);
    if (!t || !diff || !region?.levelRange) return fail('BAD_REQUEST', `Nhiệm vụ lạ: ${src.templateId}`);
    level = clampEnemyLevel(region, src.level);
    const r = content.quests.reward;
    exp = Math.round((r.exp.base + r.exp.perLevel * (level - 1)) * diff.rewardMul);
    gold = Math.round((r.gold.base + r.gold.perLevel * (level - 1)) * diff.rewardMul);
    lootKind = 'treasure';
    // Nhớ loại vừa hoàn thành để lần sau không lặp ngay (Input 11.1).
    cs.setFlags([`qlast:${t.id}`], Object.keys(cs.character.flags).filter((f) => f.startsWith('qlast:')));
  } else if (src.kind === 'boss') {
    const region = content.regionById.get(src.regionId);
    if (!region?.levelRange || region.bossId !== src.bossId) return fail('BAD_REQUEST', `Boss lạ: ${src.bossId}`);
    level = clampEnemyLevel(region, src.level);
    const b = content.loot.boss;
    exp = Math.round(b.exp.base + b.exp.perLevel * (level - 1));
    gold = Math.round(b.gold.base + b.gold.perLevel * (level - 1));
    lootKind = 'boss';
    // Nguyên liệu bảo đảm: ≥ 2 mảnh + huy hiệu; lõi hiếm 20% độc lập với lượt rơi trang bị (Input 16.5).
    const mats = content.materialsByRegion.get(region.id);
    if (mats) {
      const matRng = ctx.rng.fork('boss-mats');
      stacks[matKey(mats.shard.id)] = matRng.int(b.shards[0], b.shards[1]);
      stacks[matKey(mats.badge.id)] = b.badges;
      if (matRng.chance(b.coreChance)) stacks[matKey(mats.core.id)] = 1;
    }
    cs.setFlags([bossFlag(src.bossId)]);
    // Thanh tẩy boss mở vùng kế tiếp (cổng làng sáng lên).
    const next = content.regions.find((r) => r.index === region.index + 1);
    if (next && !cs.character.unlockedRegions.includes(next.id)) {
      cs.patchCharacter({ unlockedRegions: [...cs.character.unlockedRegions, next.id] });
      unlockedRegion = next.id;
    }
  } else {
    return fail('BAD_REQUEST', 'Loại nguồn thưởng lạ.');
  }

  cs.markGranted(src.key);
  cs.addGold(gold);
  const levelsGained = applyExp(cs, exp, content.progression);

  // Đồ rơi: tự nhặt ngay (ghi thẳng vào balo) — hiệu ứng bay về chỉ là hình (LOOT-01).
  const loot = rollLoot(content, ctx.rng.fork('loot'), { kind: lootKind, level, classId: view.character.classId });
  for (const [k, q] of Object.entries(loot.stacks)) stacks[k] = (stacks[k] ?? 0) + q;
  for (const [k, q] of Object.entries(stacks)) cs.addStack(k, q);

  const policy = cs.character.autosell;
  const items: RewardItem[] = [];
  let autoSellGold = 0;
  for (const spec of loot.equipment) {
    const item = makeItemRecord(spec, { id: ctx.newId(), charId: view.character.id, source: 'DROP', now: ctx.now });
    cs.putItem(item);
    // Bảo vệ trước, quy tắc sau — chỉ xét món vừa nhặt; không quét lại balo cũ.
    const v = policy.enabled ? autosellVerdict(content, cs.character, view.items, item, policy) : null;
    let soldFor = 0;
    if (v?.sell) {
      soldFor = sellInto(cs, ctx, item, v.gold, true).gold;
      autoSellGold += soldFor;
    }
    items.push({
      itemId: item.id,
      templateId: item.templateId,
      name: itemName(content, item),
      slot: item.slot,
      level: item.level,
      rarity: item.rarity,
      setId: item.setId,
      autoSold: soldFor > 0 || !!v?.sell,
      soldFor,
    });
  }

  const stackList = Object.entries(stacks).map(([key, qty]) => ({ key, name: stackName(content, key), qty }));
  const picked = items.length + stackList.reduce((a, s) => a + s.qty, 0);
  const autoSold = items.filter((i) => i.autoSold).length;
  const total = gold + autoSellGold;
  const base = { picked, kept: picked - autoSold, autoSold, gold: total };
  const summary: RewardSummary = { ...base, text: summaryText(base) };
  cs.emit({ type: 'reward.granted', key: src.key, exp, gold: total, items: items.length, autoSold });
  return cs.ok('LOOT', {
    duplicate: false,
    exp,
    gold: total,
    baseGold: gold,
    autoSellGold,
    levelsGained,
    items,
    stacks: stackList,
    summary,
    unlockedRegion,
  });
};
