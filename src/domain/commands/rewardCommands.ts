// Nhận thưởng từ nguồn trong maze (quái thường/tinh anh, rương, kho báu, boss). Mỗi nguồn có `key` duy nhất → chỉ cấp
// một lần, tải lại game hay gửi lại lệnh không nhận trùng (LOOT-02). Số thưởng do domain tính, không tin client.
// Quy trình (Input 13.3): tạo sự kiện → ghi vàng/EXP/vật phẩm → phân loại → kiểm bảo vệ → tự bán món đủ điều kiện
// → ghi giao dịch + tóm tắt "Đã nhặt N món · Giữ X · Tự bán Y · +Z vàng" (14.6).
import { HOLD_TITLE_FLAGS, type HoldMode } from '../race';
import type { Content, LootSourceKind, QuestDifficulty, RarityId, SlotId } from '@/content';
import { killPatch, petPointsFor } from '../album';
import { autosellVerdict } from '../autosell/autosell';
import { clampEnemyLevel, enemyExp, enemyRegion } from '../combat/enemyStats';
import { bossFlag } from '../craft/craft';
import { regionGateFlag } from './mazeCommands';
import { chainById, chainFlag, chainOpen } from '../quest/chain';
import { bossOfferKey, bossPickKey } from '../loot/bossPick';
import { matKey } from '../inventory/keys';
import { storyFlag, storyStatus } from '../story/story';
import { sellInto } from '../inventory/selling';
import { stackName } from '../inventory/query';
import { itemName, makeItemRecord, pickTemplate, rollItemSpec, type ItemSpec } from '../items/items';
import { chestPick, milestoneSpecs } from '../story/milestone';
import { rollEquipment, rollLoot, rollRegionSetPiece } from '../loot/loot';
import { ChangeSet } from './changeset';
import { applyExp } from './characterCommands';
import { expToNext } from '../character/progression';
import { CLASS_KIT_LIVE } from '../character/classKit';
import { PAGE_KEY, booksAsPages } from '../character/skillBooks';
import { fail, type BaseCommand, type CommandHandler } from './types';

export type RewardSource =
  /** elite: quái tinh anh do nhiệm vụ "Săn thủ lĩnh" đặt (thưởng & loot bậc tinh anh). */
  | { kind: 'enemy'; key: string; enemyId: string; level: number; elite?: boolean; /** Mức ⭐ của tinh anh (bảng rơi mới `lootLive`; thiếu = Dễ). */ difficulty?: QuestDifficulty; /** Quái hồi (`:r<k>`, PARTY-MAP-01): chỉ nhận tỉ lệ này (0..1) của EXP/vàng. */ rewardPct?: number; /** Quái hồi: không rơi đồ/rương, không đếm Sổ Quái/nhiệm vụ. */ noLoot?: boolean }
  /** Hoàn thành nhiệm vụ phụ trong mê cung (Input 11.3): thưởng theo mẫu × độ khó; rương nhiệm vụ = bảng kho báu. */
  | { kind: 'quest'; key: string; templateId: string; difficulty: QuestDifficulty; regionId: string; level: number }
  /** Bước chuỗi Lời Nhắn (US-090-10): thưởng = 1 hợp đồng Trung bình của vùng đích, đúng một lần; `key` = cờ `qchain:<chuỗi>:<bước>`. */
  | { kind: 'chain'; key: string; chainId: string; step: number }
  /** tier 'treasure' = rương nhiệm vụ/kho báu lớn (bảng 13.2). */
  | { kind: 'chest'; key: string; regionId: string; level: number; tier?: 'normal' | 'treasure' }
  /** difficulty: biến thể boss độ khó cao (`boss:<vùng>|d=…`) → EXP ×rewardMul, vàng ×goldMul như hợp đồng. */
  | { kind: 'boss'; key: string; bossId: string; regionId: string; level: number; difficulty?: QuestDifficulty }
  /** Hoàn thành nhiệm vụ cốt truyện (Story/): EXP/vàng/quà cố định theo content.story, chỉ một lần mỗi nhân vật. */
  | { kind: 'story'; key: string; storyId: string; /** Lựa chọn của rương "chọn 1" (một trong grants.chest.options). */ pick?: string; /** Đội Cốt truyện: bé dưới cấp vẫn được ghi nhiệm vụ (giúp nhau mở quest). */ party?: boolean }
  /** US-102-6, 102D-6 «Giữ Cổng» / «Giữ Đèn»: thắng một lượt. `key` = `run:hold-<hạt giống>-<lượt>:win` (đổi chủ, tải lại, nghe tin hai lần vẫn một khoá). */
  | { kind: 'hold'; mode: HoldMode; key: string };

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
  /** US-M4X-02: vùng kế đang chờ mở — mở vĩnh viễn khi tới lối thoát + xác nhận rời (lệnh `region.leave`). */
  pendingRegion?: string;
  /** EXP-CAP-01: cấp bé cao hơn quái / cận trên vùng → EXP chỉ còn +1 (UI hiện toast "EXP +1 🔼👑"). */
  expCapped?: 'enemy' | 'region';
  /** Bảo đảm Huyền thoại (boss, cờ `lootLive` bật): FE vẽ dải `need` chấm, sáng `count` chấm; `guaranteed` = lần này nhận món bảo đảm. */
  pity?: { count: number; need: number; guaranteed: boolean };
  /** Hai trò giữ: true = lần thắng đầu của trò đó (màn thắng hiện danh hiệu). */
  holdFirst?: boolean;
}

/** EXP-CAP-01: mức EXP khi bé cấp cao hơn nguồn thưởng. */
export const EXP_CAPPED = 1;

/** Thưởng một hợp đồng (vàng + EXP) theo cấp, độ khó và vùng — công thức duy nhất cho nhiệm vụ phụ và bước chuỗi Lời Nhắn. */
function contractReward(content: Content, diff: { goldMul: number; rewardMul: number }, region: { levelRange: readonly [number, number] }, level: number, heroLevel: number) {
  const r = content.quests.reward;
  const floor10 = (v: number) => Math.floor(v / 10) * 10;
  const gold = Math.round(r.goldShare * floor10((r.gold.a + r.gold.b * level + r.gold.c * level * level) * diff.goldMul));
  let exp = level >= content.progression.maxLevel ? 0 : Math.round(r.expShare * floor10(r.expRate * expToNext(content.progression, level) * diff.rewardMul));
  // EXP-CAP-01: bé cấp cao hơn cận trên của vùng → EXP qua nhiệm vụ của màn chỉ +1.
  let expCapped: 'region' | undefined;
  if (heroLevel > region.levelRange[1] && exp > EXP_CAPPED) {
    exp = EXP_CAPPED;
    expCapped = 'region';
  }
  return { gold, exp, expCapped };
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
  let lootKind: LootSourceKind | null;
  /** Quà nhiệm vụ cốt truyện: nguồn QUEST, vào thẳng balo, không qua tự bán (bible 7.2 / 15.4). */
  const questEquip: ItemSpec[] = [];
  let pendingRegion: string | undefined;
  let expCapped: 'enemy' | 'region' | undefined;
  /** Bảng rơi mới (cờ `lootLive`): ngữ cảnh truyền cho rollLoot. */
  let liveCtx: { difficulty?: string; first?: boolean; pityCount?: number; weaponType?: string | null; pagesThisRun?: number } | undefined;
  let runPg = '';
  let holdFirst: boolean | undefined;
  const heroLevel = view.character.level;
  const stacks: Record<string, number> = {};
  const liveLoot = content.loot.lootLive ? content.loot.live : undefined; // US-093-8: số vàng / sách mới chỉ khi cờ bật
  if (src.kind === 'enemy') {
    const def = content.enemies.get(src.enemyId);
    if (!def) return fail('BAD_REQUEST', `Quái lạ: ${src.enemyId}`);
    level = clampEnemyLevel(enemyRegion(content, def), src.level);
    exp = enemyExp(def, level);
    const scale = 1 + def.gold.perLevel * (level - 1);
    gold = Math.round(ctx.rng.int(def.gold.min, def.gold.max) * scale * (liveLoot?.goldMultiplier ?? 1));
    lootKind = def.role === 'elite' || src.elite ? 'elite' : 'enemy';
    if (lootKind === 'elite') {
      exp = Math.round(exp * content.loot.elite.expMultiplier);
      gold = Math.round(gold * content.loot.elite.goldMultiplier);
    }
    // Quái hồi: giảm theo rewardPct (kẹp 0..1, không tin client để nhân > 100 %).
    if (src.rewardPct !== undefined) {
      const pct = Math.min(1, Math.max(0, Number.isFinite(src.rewardPct) ? src.rewardPct : 1));
      exp = Math.round(exp * pct);
      gold = Math.round(gold * pct);
    }
    if (src.noLoot) lootKind = null;
    liveCtx = { difficulty: src.difficulty };
    // Trần trang sách quái mỗi màn: đếm bằng dấu `runpg:<màn>:<n>` (khóa nhận thưởng `run:<màn>:<quái>`), lưu cùng giao dịch.
    if (liveLoot && src.key.startsWith('run:')) {
      runPg = `runpg:${src.key.split(':')[1]}:`;
      let n = 0;
      while (cs.isGranted(`${runPg}${n + 1}`)) n++;
      liveCtx.pagesThisRun = n;
    }
    // EXP-CAP-01: bé cấp CAO HƠN cấp quái → hạ quái chỉ +1 EXP (xét theo từng bé; không đụng sim).
    if (heroLevel > level && exp > EXP_CAPPED) {
      exp = EXP_CAPPED;
      expCapped = 'enemy';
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
    // EXP-CAP-01: bé cấp cao hơn cận trên của vùng → EXP qua rương của màn chỉ +1.
    if (heroLevel > region.levelRange[1] && exp > EXP_CAPPED) {
      exp = EXP_CAPPED;
      expCapped = 'region';
    }
  } else if (src.kind === 'quest') {
    const t = content.quests.templates.find((q) => q.id === src.templateId);
    const diff = content.quests.difficulties.find((d) => d.id === src.difficulty);
    const region = content.regionById.get(src.regionId);
    if (!t || !diff || !region?.levelRange) return fail('BAD_REQUEST', `Nhiệm vụ lạ: ${src.templateId}`);
    level = clampEnemyLevel(region, src.level);
    const r = content.quests.reward;
    const cr = contractReward(content, diff, { levelRange: region.levelRange }, level, heroLevel);
    gold = cr.gold;
    exp = cr.exp;
    expCapped = cr.expCapped;
    lootKind = 'treasure';
    // Mẫu có thưởng "sách" (RQ02/03/06/09/14): trang sách kỹ năng theo độ khó.
    const pg = r.pages && r.pages.templates.includes(t.id) ? (r.pages.byDifficulty[diff.id] ?? 0) : 0;
    if (pg > 0) stacks['page:skill'] = (stacks['page:skill'] ?? 0) + pg;
    // Nhớ loại vừa hoàn thành để lần sau không lặp ngay (Input 11.1).
    cs.setFlags([`qlast:${t.id}`], Object.keys(cs.character.flags).filter((f) => f.startsWith('qlast:')));
  } else if (src.kind === 'chain') {
    const chain = chainById(content, src.chainId);
    const region = chain && content.regionById.get(chain.region);
    if (!chain || !region?.levelRange || !Number.isInteger(src.step) || src.step < 1 || src.step > chain.steps.length) return fail('BAD_REQUEST', `Chuỗi lạ: ${src.chainId}:${src.step}`);
    if (src.key !== chainFlag(chain.id, src.step)) return fail('BAD_REQUEST', 'Khóa thưởng chuỗi sai.');
    // Chuỗi đóng (hoặc cờ tắt) / bước trước chưa xong → không ghi, không thưởng.
    if (cs.character.flags[src.key]) return fail('LOCKED', 'Bước Lời Nhắn này đã xong.');
    if (!chainOpen(content, cs.character, chain) || (src.step > 1 && !cs.character.flags[chainFlag(chain.id, src.step - 1)])) return fail('LOCKED', 'Chuỗi Lời Nhắn chưa mở bước này.');
    level = clampEnemyLevel(region, chain.reward.level);
    const cr = contractReward(content, content.quests.difficulties.find((d) => d.id === 'medium')!, { levelRange: region.levelRange }, level, heroLevel);
    gold = cr.gold;
    exp = cr.exp;
    expCapped = cr.expCapped;
    lootKind = null; // chỉ vàng + EXP, không rơi đồ
    const last = src.step === chain.steps.length;
    cs.setFlags([chainFlag(chain.id, src.step), ...(last && chain.reward.flag ? [chain.reward.flag] : [])]);
  } else if (src.kind === 'boss') {
    const region = content.regionById.get(src.regionId);
    if (!region?.levelRange || region.bossId !== src.bossId) return fail('BAD_REQUEST', `Boss lạ: ${src.bossId}`);
    level = clampEnemyLevel(region, src.level);
    const b = content.loot.boss;
    const bd = content.quests.difficulties.find((d) => d.id === (src.difficulty ?? 'medium'));
    exp = Math.round((b.exp.base + b.exp.perLevel * (level - 1)) * (bd?.rewardMul ?? 1));
    if (liveLoot) exp = Math.round(exp * liveLoot.bossExpMultiplier); // AC-E1-5-13: nhân trên EXP bản 0.9.2
    gold = Math.round((b.gold.base + b.gold.perLevel * (level - 1)) * (bd?.goldMul ?? 1) * (liveLoot?.goldMultiplier ?? 1));
    lootKind = 'boss';
    // Nguyên liệu bảo đảm: ≥ 2 mảnh + huy hiệu; lõi hiếm 20% độc lập với lượt rơi trang bị (Input 16.5).
    const mats = content.materialsByRegion.get(region.id);
    if (mats) {
      const matRng = ctx.rng.fork('boss-mats');
      // Vùng sau rơi nhiều mảnh hơn (công thức vùng sau cần nhiều mảnh hơn — Docs/balance/BALANCE.md).
      const extra = b.shardsPerRegion * Math.max(0, region.index - 1);
      stacks[matKey(mats.shard.id)] = matRng.int(b.shards[0], b.shards[1]) + extra + (liveLoot?.bossShardBonus ?? 0);
      stacks[matKey(mats.badge.id)] = b.badges;
      if (matRng.chance(b.coreChance)) stacks[matKey(mats.core.id)] = 1;
    }
    // Bảng rơi mới: "lần đầu" = chưa có cờ boss trước lần nhận này; loại vũ khí đang cầm cho món bảo đảm.
    const wItem = view.character.equipment.weapon ? view.items.get(view.character.equipment.weapon) : undefined;
    liveCtx = {
      difficulty: src.difficulty,
      first: !view.character.flags[bossFlag(src.bossId)],
      pityCount: view.character.bossPity ?? 0,
      weaponType: (wItem && content.itemTemplates.get(wItem.templateId)?.weaponType) ?? null,
    };
    cs.setFlags([bossFlag(src.bossId)]);
    // Lượt "chọn 1 trong 3" đang chờ (lưu cùng giao dịch) — đóng app trước khi chọn vẫn còn lượt.
    const offer = bossOfferKey(view.character.id, src.bossId);
    if (!cs.isGranted(bossPickKey(view.character.id, src.bossId)) && !cs.isGranted(offer)) cs.markGranted(offer);
    // US-M4X-02: thanh tẩy boss chỉ đặt cổng vùng kế "chờ mở"; mở vĩnh viễn khi bé tới lối thoát + xác nhận rời (region.leave).
    const next = content.regions.find((r) => r.index === region.index + 1);
    if (next && !cs.character.unlockedRegions.includes(next.id)) {
      cs.setFlags([regionGateFlag(next.id)]);
      pendingRegion = next.id;
    }
  } else if (src.kind === 'story') {
    const q = content.storyById.get(src.storyId);
    if (!q) return fail('BAD_REQUEST', `Nhiệm vụ cốt truyện lạ: ${src.storyId}`);
    if (src.key !== storyFlag(q.id)) return fail('BAD_REQUEST', 'Khóa thưởng cốt truyện sai.');
    const st = storyStatus(content, view.character, q);
    if (st === 'need_prereq' || (st === 'need_level' && !src.party)) return fail('LOCKED', 'Chưa đủ điều kiện nhận nhiệm vụ này.');
    level = q.minLevel;
    exp = q.exp;
    gold = q.gold;
    if ('flag' in q && q.flag === 'coopQuests') {
      // PD-617: quest đội thưởng theo cấp bé = hợp đồng Trung bình của vùng (exp/gold trong JSON chỉ giữ chỗ cho zod).
      const region = content.regionById.get(q.region)!;
      ({ gold, exp, expCapped } = contractReward(content, content.quests.difficulties.find((d) => d.id === 'medium')!, { levelRange: region.levelRange! }, clampEnemyLevel(region, heroLevel), heroLevel));
    }
    lootKind = null; // thưởng cố định, không có lượt rơi ngẫu nhiên
    const g = q.grants;
    cs.setFlags([storyFlag(q.id), ...(g.flags ?? [])]);
    for (const [k, qty] of Object.entries(g.stacks ?? {})) stacks[k] = qty; // khóa dạng "mat:…" / "use:…"
    const gr = ctx.rng.fork('story-gear');
    const classId = view.character.classId;
    for (const slot of g.gear?.slots ?? []) {
      const t = pickTemplate(content, gr, { level: g.gear!.level, classId, slot: slot as SlotId });
      if (t) questEquip.push(rollItemSpec(content, gr, { template: t, level: g.gear!.level, rarity: g.gear!.rarity as RarityId, forClass: classId }));
    }
    if (g.milestone) {
      const wId = view.character.equipment.weapon;
      const wItem = wId ? view.items.get(wId) : undefined;
      const wt = wItem ? (content.itemTemplates.get(wItem.templateId)?.weaponType ?? null) : null;
      questEquip.push(...milestoneSpecs(content, g.milestone, classId, wt));
    }
    if (g.pages) stacks['page:skill'] = (stacks['page:skill'] ?? 0) + g.pages;
    if (g.chest) {
      const opts = g.chest.options;
      if (!opts?.length) questEquip.push(rollEquipment(content, gr, { level: g.chest.level, rarity: g.chest.rarity as RarityId, classId, forceClass: true }));
      else {
        // Rương "chọn 1": chỉ cấp đúng lựa chọn đã chọn (mặc định lựa chọn đầu).
        const pick = src.pick ?? opts[0]!;
        if (!opts.includes(pick)) return fail('BAD_REQUEST', 'Lựa chọn rương không hợp lệ.');
        const r = chestPick(content, gr, view, pick, g.chest.level, g.chest.rarity as RarityId);
        if (r.spec) questEquip.push(r.spec);
        for (const [k, n] of Object.entries(r.stacks)) stacks[k] = (stacks[k] ?? 0) + n;
      }
    }
  } else if (src.kind === 'hold') {
    if (!Object.hasOwn(HOLD_TITLE_FLAGS, src.mode) || !/^run:hold-[A-Za-z0-9-]+-\d+:win$/.test(src.key)) return fail('BAD_REQUEST', 'Khóa thưởng trò giữ sai.');
    const title = HOLD_TITLE_FLAGS[src.mode];
    // Vàng cố định theo cấp của bé; không EXP, không đồ, không nhân +%. Bé vắng không gửi lệnh nên lần đầu còn nguyên.
    holdFirst = !cs.character.flags[title];
    const row = ((src.mode === 'lamp' && content.hold.lamp?.reward) || content.hold.reward)[holdFirst ? 'first' : 'again'];
    level = heroLevel;
    exp = 0;
    gold = row.base + row.perLevel * heroLevel;
    lootKind = null;
    if (holdFirst) cs.setFlags([title]);
  } else {
    return fail('BAD_REQUEST', 'Loại nguồn thưởng lạ.');
  }

  cs.markGranted(src.key);
  // Đợt 3A (thuần trang trí): đếm quái cho Sổ Quái; chiến công cho pet đang đi cùng. Không đổi thưởng.
  if (src.kind === 'enemy' && !src.noLoot) {
    const def = content.enemies.get(src.enemyId);
    cs.patchCharacter(killPatch(cs.character, src.enemyId, !!src.elite || def?.role === 'elite'));
  }
  const petId = cs.character.petId;
  if ((src.kind === 'boss' || src.kind === 'quest') && petId) {
    const pts = petPointsFor(content, src.kind);
    cs.patchCharacter({ petDeeds: { ...(cs.character.petDeeds ?? {}), [petId]: (cs.character.petDeeds?.[petId] ?? 0) + pts } });
  }
  cs.addGold(gold);
  const levelBefore = cs.character.level;
  const levelsGained = applyExp(cs, exp, content.progression, content);
  if (src.kind === 'story') {
    // Nghi thức kỹ năng (MQ04-04/08-04/10-03): người đã đủ cấp từ trước nhận gói ngay khi xong nghi thức.
    for (const u of content.progression.skillUnlocks) {
      if (u.story === src.storyId && u.level <= levelBefore) cs.emit({ type: 'character.unlock', unlock: u.unlock });
    }
  }

  // Đồ rơi: tự nhặt ngay (ghi thẳng vào balo) — hiệu ứng bay về chỉ là hình (LOOT-01).
  const loot = lootKind ? rollLoot(content, ctx.rng.fork('loot'), { kind: lootKind, level, classId: view.character.classId, live: liveCtx }) : { equipment: [], stacks: {} as Record<string, number> };
  // Boss: món bảo đảm có `regionSetChance` là món bộ vùng (B10), giữ độ hiếm đã quay.
  if (loot.pity) {
    cs.patchCharacter({ bossPity: loot.pity.count });
    cs.emit({ type: 'boss.pity', count: loot.pity.count, need: loot.pity.need, guaranteed: loot.pity.guaranteed });
  }
  if (src.kind === 'boss' && loot.equipment[0] && !loot.pity?.guaranteed) {
    const setRng = ctx.rng.fork('boss-set');
    if (setRng.chance(content.loot.boss.regionSetChance)) {
      const piece = rollRegionSetPiece(content, setRng, { regionId: src.regionId, level, rarity: loot.equipment[0].rarity, classId: view.character.classId });
      if (piece) loot.equipment[0] = piece;
    }
  }
  if (runPg && loot.stacks[PAGE_KEY]) cs.markGranted(`${runPg}${(liveCtx?.pagesThisRun ?? 0) + 1}`);
  for (const [k, q] of Object.entries(loot.stacks)) stacks[k] = (stacks[k] ?? 0) + q;
  // PD-790: cờ classKit bật → không trao sách biến thể, trao trang (nhiệm vụ trao thẳng và rương chọn).
  const given = CLASS_KIT_LIVE ? booksAsPages(stacks, content.progression.skillBooks.pagesPerBook) : stacks;
  for (const [k, q] of Object.entries(given)) cs.addStack(k, q);

  const policy = cs.character.autosell;
  const items: RewardItem[] = [];
  let autoSellGold = 0;
  for (const [spec, quest] of [...questEquip.map((x) => [x, true] as const), ...loot.equipment.map((x) => [x, false] as const)]) {
    const item = makeItemRecord(spec, { id: ctx.newId(), charId: view.character.id, source: quest ? 'QUEST' : 'DROP', now: ctx.now });
    cs.putItem(item);
    // Bảo vệ trước, quy tắc sau — chỉ xét món vừa nhặt; không quét lại balo cũ. Quà nhiệm vụ không bao giờ tự bán.
    const v = policy.enabled && !quest ? autosellVerdict(content, cs.character, view.items, item, policy) : null;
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

  const stackList = Object.entries(given).map(([key, qty]) => ({ key, name: stackName(content, key), qty }));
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
    pendingRegion,
    ...(expCapped ? { expCapped } : {}),
    ...(loot.pity ? { pity: loot.pity } : {}),
    ...(holdFirst === undefined ? {} : { holdFirst }),
  });
};
