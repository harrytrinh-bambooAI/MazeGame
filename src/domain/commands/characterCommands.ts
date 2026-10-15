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

export interface StarterKitCommand extends BaseCommand {
  type: 'character.starterKit';
}

/** Đồ khởi đầu theo nghề (nguồn STARTER, được bảo vệ khỏi tự bán) — chỉ cấp một lần. [cân bằng] */
export const STARTER_KIT: Record<string, string[]> = {
  guardian: ['forest_sword', 'forest_shield'],
  ranger: ['forest_bow'],
  mage: ['forest_wand', 'forest_shield'],
};

export const starterKit: CommandHandler<StarterKitCommand, { itemIds: string[] }> = (view, _cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  if (cs.hasFlag('starter_kit')) return cs.ok('STARTER_KIT', { itemIds: [] });
  const c = view.character;
  const equipment = { ...c.equipment };
  const itemIds: string[] = [];
  for (const templateId of STARTER_KIT[c.classId] ?? []) {
    if (!ctx.content.itemTemplates.has(templateId)) continue;
    const spec = rollItemSpec(ctx.content, ctx.rng, { template: getTemplate(ctx.content, templateId), level: 1, rarity: 'common', forClass: c.classId });
    const rec = makeItemRecord(spec, { id: ctx.newId(), charId: c.id, source: 'STARTER', now: ctx.now });
    cs.putItem({ ...rec, isNew: false });
    equipment[rec.slot] = rec.id;
    itemIds.push(rec.id);
  }
  cs.patchCharacter({ equipment });
  cs.setFlags(['starter_kit']);
  cs.addStack('use:hp_potion', 3);
  return cs.ok('STARTER_KIT', { itemIds });
};

export interface ChoosePetCommand extends BaseCommand {
  type: 'pet.choose';
  petId: 'drone' | 'fox' | 'turtle';
}

/** Mốc cấp mở pet (nhiệm vụ pet cấp 10 — Input 6.1). */
export const PET_LEVEL = 10;

/** Chọn / đổi pet: miễn phí, từ cấp 10. Chỉ đổi ở làng (App chặn khi đang trong mê cung). */
export const choosePet: CommandHandler<ChoosePetCommand, { petId: string; first: boolean }> = (view, cmd, ctx) => {
  if (!['drone', 'fox', 'turtle'].includes(cmd.petId)) return fail('BAD_REQUEST', 'Pet lạ.');
  if (view.character.level < PET_LEVEL) return fail('LOCKED', `Pet mở ở cấp ${PET_LEVEL}.`);
  const cs = new ChangeSet(view, ctx);
  const first = view.character.petId === null;
  cs.patchCharacter({ petId: cmd.petId });
  if (first) cs.emit({ type: 'pet.first', petId: cmd.petId });
  return cs.ok('PET_CHOOSE', { petId: cmd.petId, first });
};
