// Lệnh nhân vật cơ bản: hồi phục ở điểm an toàn, và các lệnh dev để thử nghiệm.
import { addExp, unlocksBetween } from '../character/progression';
import type { Content, RarityId } from '@/content';
import { CLASS_KIT_LIVE } from '../character/classKit';
import { unlockReady } from '../character/skills';
import { characterStats, SET_TIER_LIVE } from '../items/equipment';
import { getTemplate, makeItemRecord, rollItemSpec } from '../items/items';
import { skinFlag, skinUnlocked, SKIN_FLAG } from '../mapSkin';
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
  const s = characterStats(ctx.content, { ...view.character, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, view.items); // ván chơi dựng từ chỉ số kit: nghỉ lưu cùng chỉ số
  const cs = new ChangeSet(view, ctx);
  cs.patchCharacter({ hp: s.hp, mana: s.mana });
  return cs.ok('REST', { hp: s.hp, mana: s.mana });
};

export interface PlaytimeCommand extends BaseCommand {
  type: 'character.playtime';
  /** Số ms vừa chơi (từ lần ghi trước). */
  ms: number;
}

/** Cộng dồn thời gian chơi (màn chọn người chơi hiện tổng giờ chơi). Mỗi lần tối đa 1 giờ để chặn số lạ. */
export const playtime: CommandHandler<PlaytimeCommand, { playMs: number }> = (view, cmd, ctx) => {
  const ms = Math.trunc(cmd.ms);
  if (!Number.isFinite(ms) || ms <= 0 || ms > 3_600_000) return fail('BAD_REQUEST', 'Thời gian chơi không hợp lệ.');
  const cs = new ChangeSet(view, ctx);
  const playMs = (view.character.playMs ?? 0) + ms;
  cs.patchCharacter({ playMs });
  return cs.ok('PLAYTIME', { playMs });
};

/** Cộng EXP vào ChangeSet, phát sự kiện lên cấp và mở khóa. Dùng chung cho mọi nguồn thưởng. */
export function applyExp(cs: ChangeSet, amount: number, progression: Parameters<typeof addExp>[0], content?: Content): number {
  const c = cs.character;
  const r = addExp(progression, { level: c.level, exp: c.exp }, amount);
  cs.patchCharacter({ level: r.level, exp: r.exp });
  if (r.levelsGained > 0) {
    cs.emit({ type: 'character.levelUp', from: c.level - r.levelsGained, to: r.level });
    for (const unlock of unlocksBetween(progression, r.level - r.levelsGained, r.level)) {
      // Gói kỹ năng chờ nghi thức cốt truyện: chỉ báo mở khi đã xong nghi thức (bible 4.3).
      const u = progression.skillUnlocks.find((x) => x.unlock === unlock);
      if (u?.story && content && !unlockReady(content, u, r.level, cs.character.flags)) continue;
      cs.emit({ type: 'character.unlock', unlock });
    }
  }
  return r.levelsGained;
}

export const devGrant: CommandHandler<DevGrantCommand, { levelsGained: number; itemIds: string[] }> = (view, cmd, ctx) => {
  if (!ctx.allowDev) return fail('FORBIDDEN', 'Lệnh thử nghiệm chỉ dùng ở bản phát triển.');
  const cs = new ChangeSet(view, ctx);
  let levelsGained = 0;
  if (cmd.exp) levelsGained = applyExp(cs, cmd.exp, ctx.content.progression, ctx.content);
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
  assassin: ['forest_dagger'],
  alchemist: ['forest_flask'],
  beastmaster: ['forest_whistle'],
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
  petId: string;
}

/** Mốc cấp mở pet mặc định (nhiệm vụ pet cấp 10 — Input 6.1); số thật đọc từ content `pets.minLevel`. */
export const PET_LEVEL = 10;

/** Chọn / đổi pet: miễn phí, từ cấp mở pet. Chỉ đổi ở làng (App chặn khi đang trong mê cung). */
export const choosePet: CommandHandler<ChoosePetCommand, { petId: string; first: boolean }> = (view, cmd, ctx) => {
  if (typeof cmd.petId !== 'string' || !ctx.content.petById.has(cmd.petId)) return fail('BAD_REQUEST', 'Pet lạ.');
  const min = ctx.content.pets.minLevel;
  if (view.character.level < min) return fail('LOCKED', `Pet mở ở cấp ${min}.`);
  const cs = new ChangeSet(view, ctx);
  const first = view.character.petId === null;
  cs.patchCharacter({ petId: cmd.petId });
  if (first) cs.emit({ type: 'pet.first', petId: cmd.petId });
  return cs.ok('PET_CHOOSE', { petId: cmd.petId, first });
};

export interface MapSkinCommand extends BaseCommand {
  type: 'mapskin.choose';
  regionId: string;
  /** null = chọn lại Gốc (xoá cờ bộ của vùng). */
  skinId: string | null;
}

/** US-090-7/4: chọn bộ map của một vùng (chỉ đổi hình). Cờ `mapskin:<vùng>:<bộ>` trên nhân vật, mỗi vùng tối đa một cờ; bộ khoá bị từ chối. */
export const chooseMapSkin: CommandHandler<MapSkinCommand, { regionId: string; skinId: string | null }> = (view, cmd, ctx) => {
  if (!ctx.content.regionById.has(cmd.regionId)) return fail('BAD_REQUEST', 'Vùng lạ.');
  const old = Object.keys(view.character.flags).filter((f) => f.startsWith(`${SKIN_FLAG}${cmd.regionId}:`));
  const cs = new ChangeSet(view, ctx);
  if (cmd.skinId === null) {
    cs.setFlags([], old);
    return cs.ok('MAPSKIN_CHOOSE', { regionId: cmd.regionId, skinId: null });
  }
  const skin = ctx.content.mapSkins.find((s) => s.id === cmd.skinId && s.regions[cmd.regionId]);
  if (!skin) return fail('BAD_REQUEST', 'Bộ map lạ.');
  if (!skinUnlocked(skin, view.character.flags)) return fail('LOCKED', `Chưa mở bộ "${skin.name}".`);
  if (skin.soon) return fail('BAD_REQUEST', `Bộ "${skin.name}" chưa có hình.`);
  cs.setFlags([skinFlag(cmd.regionId, skin.id)], old);
  return cs.ok('MAPSKIN_CHOOSE', { regionId: cmd.regionId, skinId: skin.id });
};

export interface PetSkinCommand extends BaseCommand {
  type: 'pet.skin';
  /** Mã ngoại hình trong pets.json → skins; null = mặc định. */
  skinId: string | null;
}

/** Đổi ngoại hình pet (phần thưởng nhiệm vụ PET): cần cờ mở khóa của ngoại hình đó. Chỉ là hình, không thêm chỉ số. */
export const setPetSkin: CommandHandler<PetSkinCommand, { petSkin: string | null }> = (view, cmd, ctx) => {
  const cs = new ChangeSet(view, ctx);
  if (cmd.skinId === null) {
    cs.patchCharacter({ petSkin: undefined });
    return cs.ok('PET_SKIN', { petSkin: null });
  }
  const skin = ctx.content.pets.skins.find((s) => s.id === cmd.skinId);
  if (!skin) return fail('BAD_REQUEST', 'Ngoại hình lạ.');
  if (!view.character.flags[skin.flag]) return fail('LOCKED', `Chưa mở ngoại hình "${skin.name}".`);
  cs.patchCharacter({ petSkin: skin.id });
  return cs.ok('PET_SKIN', { petSkin: skin.id });
};

export interface CartNameCommand extends BaseCommand {
  type: 'cart.name';
  name: string;
}

/** Đặt tên xe hàng (thẻ tên xe — SQ-BUON-01): hiện trên xe hộ tống. Rỗng = bỏ tên. */
export const setCartName: CommandHandler<CartNameCommand, { cartName: string }> = (view, cmd, ctx) => {
  if (!view.character.flags['item:cart_tag']) return fail('LOCKED', 'Cần thẻ tên xe hàng (nhiệm vụ của Cô Bông).');
  const name = String(cmd.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 16).trim();
  const cs = new ChangeSet(view, ctx);
  cs.patchCharacter({ cartName: name || undefined });
  return cs.ok('CART_NAME', { cartName: name });
};
