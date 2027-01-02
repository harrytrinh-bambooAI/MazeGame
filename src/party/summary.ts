// Tóm tắt nhân vật → chỗ trong sim (Giai đoạn 2). Máy của mỗi bé dựng `SeatSummary` từ nhân vật của mình; host đọc để dựng World.
// Chỉ chứa thứ sim cần (chỉ số, vũ khí, khiên, kỹ năng, chỉ số phụ, pet, % máu của bình) — không túi đồ/vàng/cờ cốt truyện.
import type { CharacterRecord } from '@/domain/records';
import type { Content, SkillDef } from '@/content';
import { skillsFor } from '@/domain/character/skills';
import { CLASS_KIT_LIVE, kitCombat, kitSkillsFor, kitWeaponOf } from '@/domain/character/classKit';
import { characterGear, characterStats } from '@/domain/items/equipment';
import type { ItemRecord } from '@/domain/records';
import type { HeroWeapon } from '@/sim/hero';
import type { PartySeat } from '@/sim/world';
import { CLS2_FLAG, CLS3_FLAG, CLS4_FLAG, COOP_FLAG, HE_FLAG, HX_FLAG, ENG_FLAG, SeatBase, SeatSummary } from '@/net/protocol';
import type { RoomView } from '@/net/room';
import { talentEffectsOf, talentLive } from '@/domain/character/talents';
import { armorOption, engineLoadoutOf, laneOfLoadout } from '@/sim/engines/lanes';
import type { EnginesOptions } from '@/sim/engines/types';
import type { Stats } from '@/domain/character/stats';

const WEAPON_OF: Record<string, HeroWeapon> = { sword: 'sword', hammer: 'hammer', bow: 'bow', crossbow: 'crossbow', gun: 'gun', wand: 'wand', scepter: 'scepter', beam_cannon: 'beam_cannon', dagger: 'dagger', shuriken: 'shuriken', claw: 'claw', flask: 'flask', cauldron: 'cauldron', bubbler: 'bubbler', whistle: 'whistle', beaststaff: 'beaststaff', vinewhip: 'vinewhip' };
const FALLBACK_WEAPON: Record<string, HeroWeapon> = { guardian: 'sword', ranger: 'bow', mage: 'wand', assassin: 'dagger', alchemist: 'flask', beastmaster: 'whistle' };

/** Vũ khí/khiên của nhân vật (cùng luật với MazeScene.applyWeapon). */
export function weaponOf(content: Content, char: Pick<CharacterRecord, 'classId' | 'equipment'>, items: ReadonlyMap<string, ItemRecord>): { weapon: HeroWeapon; shield: boolean } {
  const weaponId = char.equipment.weapon;
  const item = weaponId ? items.get(weaponId) : undefined;
  const type = item ? content.itemTemplates.get(item.templateId)?.weaponType : undefined;
  return { weapon: (type && WEAPON_OF[type]) || FALLBACK_WEAPON[char.classId] || 'sword', shield: !!char.equipment.shield && !!items.get(char.equipment.shield) };
}

/** Phần trăm máu một bình hồi phục (nội dung chung cho mọi người chơi). */
export function potionPct(content: Content): number {
  const e = content.consumables.get('hp_potion')?.effect as { type?: string; amount?: number } | undefined;
  return e && e.type === 'heal_hp' && typeof e.amount === 'number' ? Math.min(1, Math.max(0, e.amount)) : 0.35;
}

export function buildSummary(content: Content, char: CharacterRecord, items: ReadonlyMap<string, ItemRecord>): SeatSummary {
  const stats = characterStats(content, { ...char, classKit: CLASS_KIT_LIVE }, items) as Stats;
  const { weapon, shield } = weaponOf(content, char, items);
  const skills = CLASS_KIT_LIVE ? kitSkillsFor(content, char.classId, char.level, char.flags, kitWeaponOf(content, char, items)) : skillsFor(content, char.classId, char.level, char.flags);
  const gear = characterGear(content, char, items);
  const clean = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, Number.isFinite(v) ? v : 0]));
  const sum: SeatSummary = {
    stats: clean,
    weapon,
    shield,
    pet: char.petId ?? null,
    skills: {},
    gear: { rangedDamage: gear.rangedDamage, skillCost: gear.skillCost, elementDamage: gear.elementDamage, cdr: gear.cdr, manaRegen: gear.manaRegen, specials: gear.specials.slice(0, 6).map((s) => ({ id: s.id, value: s.value, cooldownMs: s.cooldownMs })) },
    potionPct: potionPct(content),
    kit: CLASS_KIT_LIVE ? kitCombat(content, char.classId, char.level, talentEffectsOf(content, char.classId, char.flags, kitWeaponOf(content, char, items))) : null,
  };
  if (talentLive(content)) {
    const l = engineLoadoutOf(content, char.classId, char.flags);
    sum.eng = l && { ...l, params: l.params as Record<string, number> }; // loadout cỗ máy (G14): cờ tắt → không có khoá `eng`, hello y như 0.9.0
  }
  for (const k of ['K', 'L', 'SPACE'] as const) {
    const s = skills[k];
    if (s) sum.skills[k] = { id: s.id, classId: s.classId, name: s.name.slice(0, 60), key: s.key, unlock: s.unlock, manaCost: s.manaCost, cooldownMs: s.cooldownMs, castMs: s.castMs, behavior: s.behavior, params: s.params, desc: s.desc.slice(0, 240), ...(s.variantOf ? { variantOf: s.variantOf } : {}), ...(s.element ? { element: s.element } : {}) };
  }
  // Bảo đảm hợp lệ trước khi gửi (kích thước/kiểu); lỗi lập trình thì ném sớm ở máy gửi, không phải ở host.
  return SeatSummary.parse(sum);
}

/** Phần "nhìn thấy" của một chỗ — mọi máy dựng cùng một World phản chiếu từ danh sách này. */
export function baseOf(sum: SeatSummary): SeatBase {
  return { stats: sum.stats, weapon: sum.weapon, shield: sum.shield, pet: sum.pet };
}

/** Chỗ trong sim từ tóm tắt đầy đủ (host: có kỹ năng + chỉ số phụ). */
export function seatFromSummary(sum: SeatSummary): PartySeat {
  return {
    stats: sum.stats as Stats,
    gear: { rangedDamage: sum.gear.rangedDamage, skillCost: sum.gear.skillCost, elementDamage: sum.gear.elementDamage ?? 0, cdr: sum.gear.cdr, manaRegen: sum.gear.manaRegen, specials: sum.gear.specials },
    petId: sum.pet,
    weapon: sum.weapon,
    hasShield: sum.shield,
    skills: sum.skills as Partial<Record<SkillDef['key'], SkillDef>>,
    kit: sum.kit ?? null,
  };
}

/** Chỗ trong sim từ phần cơ bản (client: World phản chiếu, không chạy luật nên không cần kỹ năng). */
export function seatFromBase(b: SeatBase): PartySeat {
  return { stats: b.stats as Stats, petId: b.pet, weapon: b.weapon, hasShield: b.shield };
}

/**
 * Cỗ máy cho ván chơi chung (B-K-251229-319, host): lane theo loadout từng ghế. Null (tắt cho cả ván) khi TALENT_LIVE tắt hoặc BẤT KỲ máy nào trong nhóm
 * thiếu cờ `eng` (máy cũ). Máy này (host) có cờ khi chính tóm tắt của nó mang `eng`; máy khác theo `hello.f`.
 */
export function enginesForParty(content: Content, sums: readonly (SeatSummary | undefined)[], party: readonly number[], room: Pick<RoomView, 'me' | 'members'>): EnginesOptions | null {
  if (!talentLive(content)) return null;
  const has = party.map((ls, i) => (ls === room.me ? sums[i]?.eng !== undefined : !!room.members.find((m) => m.seat === ls)?.f?.includes(ENG_FLAG)));
  if (!has.length || !has.every(Boolean)) return null;
  return { lanes: sums.map((s) => (s?.eng ? laneOfLoadout(content, s.eng) : null)), ...armorOption(content) }; // Giáp do host quyết (TC-097G-9-4); khách không dựng cỗ máy
}

/**
 * Nhiệm vụ đội (E2-9, host): bật `WorldOptions.coopQuests` khi MỌI bé khác trong nhóm có cờ `coop` ở `hello.f` (máy này — host — phải bật `session.coop`).
 * Một máy cũ (v6 không cờ) → false, chơi nhiệm vụ thường, không treo.
 */
export function coopForParty(party: readonly number[], room: Pick<RoomView, 'me' | 'members'>, meCoop: boolean): boolean {
  return meCoop && party.every((ls) => ls === room.me || !!room.members.find((m) => m.seat === ls)?.f?.includes(COOP_FLAG));
}

/** Hệ khắc chế (TECH-103-HE 3.3, host): cùng khuôn `coopForParty` — một máy trong ván thiếu cờ `he` → cả ván tắt, không chặn 🚀. */
export function heForParty(party: readonly number[], room: Pick<RoomView, 'me' | 'members'>, meHe: boolean): boolean {
  return meHe && party.every((ls) => ls === room.me || !!room.members.find((m) => m.seat === ls)?.f?.includes(HE_FLAG));
}

/**
 * Phản ứng hệ (TECH-103-HE 3.3, host): mọi máy trong ván có cờ `hx` (hệ thì xét riêng ở `heForParty`). Ván đã có bé vào giữa / thay chỗ thì bỏ ghế
 * của bé đã rời hẳn, đúng như `countedSeats` của `link.ts`.
 */
export function hxForParty(info: { party: number[]; baseN?: number; start: { seats: readonly unknown[] } }, room: Pick<RoomView, 'me' | 'members' | 'swaps'>, meHx: boolean): boolean {
  const late = (info.baseN ?? info.start.seats.length) < info.start.seats.length || !!room.swaps;
  const party = late ? info.party.filter((ls) => room.members.some((m) => m.seat === ls)) : info.party;
  return meHx && party.every((ls) => ls === room.me || !!room.members.find((m) => m.seat === ls)?.f?.includes(HX_FLAG));
}

/**
 * Bảng `nghề → cờ`: phòng có bé chọn nghề mới chỉ bắt đầu được khi MỌI máy (kể cả host) có cờ của nghề đó trong `hello.f` / `hello.x`.
 * Máy cũ không có cờ sẽ vỡ nếu nhận ván: 0.9.5 gặp `stealth` ném lỗi; 0.9.6 từ chối vũ khí `flask` / gặp `potion` ném lỗi;
 * 0.9.8 từ chối vũ khí `whistle`. Các cờ độc lập nhau. Nghề mới sau này chỉ thêm một dòng ở đây.
 */
const CLASS_FLAG: Record<string, keyof ClassFlags> = { assassin: CLS2_FLAG, alchemist: CLS3_FLAG, beastmaster: CLS4_FLAG };
/** Cờ nghề mới của máy này (`LanSession` khớp sẵn). */
export interface ClassFlags {
  cls2?: boolean;
  cls3?: boolean;
  cls4?: boolean;
}

/** Riêng nghề `cls`: không bé nào chọn nghề đó, hoặc mọi máy đều có cờ. */
function classReady(room: Pick<RoomView, 'me' | 'members'>, cls: string, mine: boolean): boolean {
  const flag = CLASS_FLAG[cls]!;
  if (!room.members.some((m) => m.hero?.cls === cls)) return true;
  return room.members.every((m) => (m.seat === room.me ? mine : !!m.f?.includes(flag)));
}

/** Luật phòng cho mọi nghề mới; `mine` = cờ của máy này. */
export function classesForParty(room: Pick<RoomView, 'me' | 'members'>, mine: ClassFlags): boolean {
  return Object.entries(CLASS_FLAG).every(([cls, flag]) => classReady(room, cls, !!mine[flag]));
}

/**
 * K-251231-591 (M7): máy KHÁCH vào phòng mà host đã hello nhưng thiếu cờ của nghề `cls` → không chọn được nghề đó trong phòng.
 * Host chưa hello (chưa biết cờ) hoặc mình là host → false (host tự có cờ của mình, `classesForParty` vẫn chặn bắt đầu).
 */
export function classHostLock(room: Pick<RoomView, 'me' | 'host' | 'members'>, cls: string): boolean {
  const flag = CLASS_FLAG[cls];
  if (!flag || room.me < 0 || room.me === room.host) return false;
  const h = room.members.find((m) => m.seat === room.host);
  return !!h?.hero && !h.f?.includes(flag);
}

/** PD-869: nghề mới mà trong phòng có máy (kể cả máy này) thiếu cờ → thẻ nhân vật nghề đó 🔒 trong hàng đổi. */
export function classRoomLock(room: Pick<RoomView, 'me' | 'members'>, mine: ClassFlags, cls: string): boolean {
  const flag = CLASS_FLAG[cls];
  return !!flag && room.members.some((m) => !!m.hero && (m.seat === room.me ? !mine[flag] : !m.f?.includes(flag)));
}

export const cls2ForParty = (room: Pick<RoomView, 'me' | 'members'>, meCls2: boolean) => classReady(room, 'assassin', meCls2);
export const cls2HostLock = (room: Pick<RoomView, 'me' | 'host' | 'members'>) => classHostLock(room, 'assassin');
export const cls3ForParty = (room: Pick<RoomView, 'me' | 'members'>, meCls3: boolean) => classReady(room, 'alchemist', meCls3);
export const cls4ForParty = (room: Pick<RoomView, 'me' | 'members'>, meCls4: boolean) => classReady(room, 'beastmaster', meCls4);
export const cls3HostLock = (room: Pick<RoomView, 'me' | 'host' | 'members'>) => classHostLock(room, 'alchemist');
