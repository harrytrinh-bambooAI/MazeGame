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
import { CLS2_FLAG, CLS3_FLAG, COOP_FLAG, ENG_FLAG, SeatBase, SeatSummary } from '@/net/protocol';
import type { RoomView } from '@/net/room';
import { talentEffectsOf, talentLive } from '@/domain/character/talents';
import { armorOption, engineLoadoutOf, laneOfLoadout } from '@/sim/engines/lanes';
import type { EnginesOptions } from '@/sim/engines/types';
import type { Stats } from '@/domain/character/stats';

const WEAPON_OF: Record<string, HeroWeapon> = { sword: 'sword', hammer: 'hammer', bow: 'bow', crossbow: 'crossbow', gun: 'gun', wand: 'wand', scepter: 'scepter', beam_cannon: 'beam_cannon', dagger: 'dagger', shuriken: 'shuriken', claw: 'claw', flask: 'flask', cauldron: 'cauldron', bubbler: 'bubbler' };
const FALLBACK_WEAPON: Record<string, HeroWeapon> = { guardian: 'sword', ranger: 'bow', mage: 'wand', assassin: 'dagger', alchemist: 'flask' };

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
    weapon: weapon as SeatSummary['weapon'], // GT-4 mở danh sách trên dây cho 3 vũ khí mới (WEAPON_OF chưa ánh xạ chúng)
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

/**
 * Ghế Sát Thủ (0.9.6, S96-07): phòng có bé chọn nghề `assassin` chỉ bắt đầu được khi MỌI máy (kể cả host) có cờ `cls2` ở `hello.f`.
 * Máy cũ (0.9.5, không cờ) gặp `stealth` sẽ ném lỗi hành vi chưa đăng ký → chặn từ sảnh. Không có Sát Thủ → luôn true.
 */
export function cls2ForParty(room: Pick<RoomView, 'me' | 'members'>, meCls2: boolean): boolean {
  if (!room.members.some((m) => m.hero?.cls === 'assassin')) return true;
  return room.members.every((m) => (m.seat === room.me ? meCls2 : !!m.f?.includes(CLS2_FLAG)));
}

/**
 * K-251231-591 (M7): máy KHÁCH vào phòng mà host đã hello nhưng thiếu cờ `cls2` → không chọn được Sát Thủ trong phòng đó (host 0.9.5 gặp `stealth` sẽ sập).
 * Host chưa hello (chưa biết cờ) hoặc mình là host → false (host tự có cờ của mình, `cls2ForParty` vẫn chặn bắt đầu).
 */
export function cls2HostLock(room: Pick<RoomView, 'me' | 'host' | 'members'>): boolean {
  if (room.me < 0 || room.me === room.host) return false;
  const h = room.members.find((m) => m.seat === room.host);
  return !!h?.hero && !h.f?.includes(CLS2_FLAG);
}

/**
 * Ghế Dược Sĩ (0.9.7, S97-18, R2 của Ben): phòng có bé chọn nghề `alchemist` chỉ bắt đầu được khi MỌI máy (kể cả host) có cờ `cls3` ở `hello.f`.
 * Máy 0.9.6 (không cờ) từ chối vũ khí `flask` / gặp `potion` ném lỗi → chặn từ sảnh. Không gộp với `cls2`. Không có Dược Sĩ → luôn true.
 */
export function cls3ForParty(room: Pick<RoomView, 'me' | 'members'>, meCls3: boolean): boolean {
  if (!room.members.some((m) => m.hero?.cls === 'alchemist')) return true;
  return room.members.every((m) => (m.seat === room.me ? meCls3 : !!m.f?.includes(CLS3_FLAG)));
}

/** Máy KHÁCH vào phòng mà host đã hello nhưng thiếu cờ `cls3` → không chọn được Dược Sĩ trong phòng đó (chép `cls2HostLock`). */
export function cls3HostLock(room: Pick<RoomView, 'me' | 'host' | 'members'>): boolean {
  if (room.me < 0 || room.me === room.host) return false;
  const h = room.members.find((m) => m.seat === room.host);
  return !!h?.hero && !h.f?.includes(CLS3_FLAG);
}
