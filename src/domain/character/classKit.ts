// Nghề + chiêu mốc mới (Docs/design/CLASS-SKILL-PROPOSAL.md v1.02, Harry duyệt 27/12). TẤT CẢ chỉ chạy khi cờ `classKit` bật
// (WorldOptions.classKit / tham số `classKit` của characterStats); cờ tắt → đường cũ y hệt (golden n=1 giữ bit).
// Bảng nằm ở src/content/data/classKit.json — không đụng classes.json / skills.json / progression.json.
// Chọn chiêu lưu bằng cờ nhân vật (không đổi lược đồ bản ghi): `kitslot:<1|2|3>:<id chiêu>`; bậc sách dùng `skilltier:<id chiêu mốc>:<2|3>` như cũ.
import type { ClassDef, ClassId, Content, KitClassDef, KitSkillDef, SkillDef } from '@/content';
import { applySkillProgress, formFlag, ownsVariant, runeFlagPrefix, runeOf, tierFlag, variantFlag, variantOfSkill } from './skillBooks';
import { unlockLevel, type SkillKey } from './skills';
import { applyAuxMinor, AUX_TILE_PX, talentEffectsOf, talentLaneTier, talentOwned, talentLive, talentMaxTier, talentTreeOf } from './talents';

type Flags = Readonly<Record<string, true>>;

/** App người chơi thật bật cờ classKit ở một chỗ này (MazeScene / run3d / tóm tắt đội). Bot, golden, balance.test không đọc hằng này. */
export const CLASS_KIT_LIVE = true;

/** Ô 1/2/3 = phím K / L / Space (không thêm phím, không thêm nút). */
export const KIT_SLOT_KEYS: readonly SkillKey[] = ['K', 'L', 'SPACE'];
export type KitSlot = 1 | 2 | 3;
export const KIT_FIRST_LEVEL = 10;
export const kitSlotFlag = (slot: KitSlot, skillId: string) => `kitslot:${slot}:${skillId}`;
const SLOT_PREFIX = (slot: KitSlot) => `kitslot:${slot}:`;

/** Chiêu mốc (SkillDef + dòng, cấp mở, cờ chiêu mới). */
export type KitSkill = SkillDef & { line: string; level: number; kitOnly: boolean; from?: string; note?: string; weapon?: string; counterpart?: string };

/** Phần chiến đấu của nghề (cấp L) mà sim dùng: chí mạng, hồi máu %/s, giảm hồi chiêu nghề, hồi mana, xuyên, hệ số đòn thường. */
export interface KitCombat {
  critRate: number;
  critMul: number;
  hpRegenPct: number;
  cdr: number;
  manaRegen: number;
  pierce: boolean;
  basicMul: number;
  /** Đòn hiểm (Sát Thủ); vắng = 0. */
  backstabMul?: number;
  /** Nút vũ khí Sát Thủ (K-590): `projSpeed` = tốc đạn phi tiêu đánh thường +δ (Tiêu Nhanh); `bounceAdd` = nảy thêm (Tiêu Nảy). Vắng = 0. */
  projSpeed?: number;
  bounceAdd?: number;
  /** Dược Sĩ · Ống Dài (vk3.1): đòn thường Ống Phun thêm `shotAdd` bong bóng, tầm × (1 + `shotRange`). Vắng = 0. */
  shotAdd?: number;
  shotRange?: number;
  /** Gọi Thú (chỉ có khi đã mua nút): Chỉ Rộng (px vùng nổ đòn Trượng), Roi Trói (ms trói thêm), Roi Hoa (phần máu tối đa hồi khi roi trúng). */
  shotRadius?: number;
  rootAdd?: number;
  bloomPct?: number;
  /** K-251231-587 (combat.classIdentity): tốc đánh / tốc đạn (nhân) / hệ số sát thương của nghề. Vắng = 1. Tên `projSpeedMul` để không trùng `projSpeed` (+δ) của Sát Thủ ở trên. */
  atkSpeed?: number;
  projSpeedMul?: number;
  dmgMul?: number;
  /** K-251231-608: nhân sát thương nhận vào (Hộ vệ < 1). Vắng = 1. */
  dmgTakenMul?: number;
}

export function kitClassOf(content: Content, classId: ClassId): KitClassDef | undefined {
  return content.classKit.classes.find((c) => c.id === classId);
}

/** Nghề với chỉ số gốc / tăng / tốc chạy từ bảng mới (cho baseStats/finalStats). Không có bảng → trả nguyên nghề cũ. */
export function kitClassDef(content: Content, cls: ClassDef): ClassDef {
  const k = kitClassOf(content, cls.id);
  return k ? { ...cls, baseStats: k.baseStats, growth: k.growth, baseSpeed: k.baseSpeed } : cls;
}

const lerp = (pair: readonly [number, number], level: number, maxLevel: number) => pair[0] + ((pair[1] - pair[0]) * (Math.max(1, Math.min(level, maxLevel)) - 1)) / Math.max(1, maxLevel - 1);

/** `tal` = `talentEffectsOf(...)` (nút VŨ KHÍ / HỖ TRỢ của Trấn Phái, K-535 M1): cộng vào chí mạng, hồi máu, đòn thường; vắng = như cũ. */
export function kitCombat(content: Content, classId: ClassId, level: number, tal: Readonly<Record<string, number>> = {}): KitCombat | null {
  const k = kitClassOf(content, classId);
  if (!k) return null;
  const max = content.progression.maxLevel;
  return {
    critRate: lerp(k.crit.rate, level, max) + (tal['crit.rate'] ?? 0),
    critMul: lerp(k.crit.mul, level, max) + (tal['crit.mul'] ?? 0),
    hpRegenPct: k.hpRegenPct + (tal.hpRegenPct ?? 0),
    cdr: k.cdr,
    manaRegen: k.manaRegen,
    pierce: k.pierce,
    basicMul: k.basicMul + (tal.basicMul ?? 0),
    ...(k.backstabMul ? { backstabMul: k.backstabMul } : {}),
    ...(tal.projSpeed ? { projSpeed: tal.projSpeed } : {}),
    ...(tal.bounces ? { bounceAdd: tal.bounces } : {}),
    ...(tal.count ? { shotAdd: tal.count, shotRange: tal.range ?? 0 } : {}), // chỉ Ống Dài có `count`; `range` của nghề khác không chạm đòn thường
    // Gọi Thú: `tal` đã lọc theo vũ khí đang cầm, nên mỗi khoá chỉ đến từ nhánh của vũ khí đó.
    ...(classId === 'beastmaster'
      ? { ...(tal.range ? { shotRange: tal.range } : {}), ...(tal.radius ? { shotRadius: tal.radius * AUX_TILE_PX } : {}), ...(tal.dur ? { rootAdd: tal.dur } : {}), ...(tal.heal ? { bloomPct: tal.heal } : {}) }
      : {}),
    ...(content.combat.classIdentity?.[classId] ? (({ projSpeed, ...r }) => ({ ...r, projSpeedMul: projSpeed }))(content.combat.classIdentity[classId]!) : {}),
  };
}

/**
 * Bộ chiêu theo loại vũ khí (IN-59 phương án B): nghề có chiêu riêng cho loại vũ khí `weapon` (vd Hộ vệ cầm búa) thì dùng bộ đó,
 * ngược lại dùng bộ gốc (35 chiêu mốc). Trả loại vũ khí của bộ riêng, hoặc undefined = bộ gốc.
 */
const kitSetOf = (content: Content, classId: ClassId, weapon?: string) => (weapon && content.classKit.weaponSkills.some((s) => s.classId === classId && s.weapon === weapon) ? weapon : undefined);

/** Loại vũ khí đang cầm (id loại trong weaponTypes.json) của nhân vật, để chọn bộ chiêu. */
export function kitWeaponOf(content: Content, char: { equipment: { weapon?: string | null } }, items: ReadonlyMap<string, { templateId: string }>): string | undefined {
  const it = char.equipment.weapon ? items.get(char.equipment.weapon) : undefined;
  return (it ? content.itemTemplates.get(it.templateId)?.weaponType : undefined) ?? undefined;
}

/** Cả 35 chiêu mốc của nghề, theo thứ tự dữ liệu. */
export function kitSkillsOf(content: Content, classId: ClassId): KitSkill[] {
  return content.classKit.skills.filter((s) => s.classId === classId) as KitSkill[];
}

/** Chiêu nhập môn cấp 3 (giữ tới cấp 10; lấy từ skills.json, không đổi). */
export function kitIntro(content: Content, classId: ClassId): SkillDef | undefined {
  return [...content.skills.values()].find((s) => s.classId === classId && s.unlock === 'skill_k_intro' && !s.variantOf);
}

/** Chiêu mốc đã mở theo cấp (mở theo cấp thuần, không nghi thức). */
export const kitUnlocked = (s: Pick<KitSkillDef, 'level'>, level: number) => level >= s.level;

/**
 * Cờ tiến độ sách của chiêu mốc: chiêu mốc có `from` thừa hưởng bậc và Ấn của chiêu cũ tương ứng (khóa theo chiêu gốc, biến thể dùng khóa của gốc),
 * nên người chơi cũ không mất trang đã tiêu. Bậc = cao hơn của cờ riêng và cờ thừa hưởng; Ấn riêng (nếu có) thắng Ấn thừa hưởng. Không `from` → nguyên cờ.
 */
export function kitProgressFlags(content: Content, skill: Pick<KitSkillDef, 'id'> & { from?: string; counterpart?: string }, flags: Flags): Flags {
  if (skill.counterpart) {
    // Chiêu theo vũ khí thừa hưởng bậc + Ấn của chiêu gốc tương ứng (đổi vũ khí không mất tiến độ sách); cờ riêng (nếu có) cao hơn thì thắng.
    const cp = content.classKit.skills.find((x) => x.id === skill.counterpart);
    const inh = cp ? kitProgressFlags(content, cp, flags) : flags;
    const o: Record<string, true> = { ...inh };
    for (const t of [2, 3] as const) if (inh[tierFlag(skill.counterpart, t)]) o[tierFlag(skill.id, t)] = true;
    for (const f of [variantFlag, formFlag]) if (flags[f(skill.counterpart)]) o[f(skill.id)] = true; // dạng biến thể khóa theo chiêu gốc tương ứng
    const r = runeOf(inh, skill.counterpart);
    if (r && !runeOf(flags, skill.id)) o[runeFlagPrefix(skill.id) + r] = true;
    return o;
  }
  if (!skill.from) return flags;
  const base = content.skills.get(skill.from)?.variantOf ?? skill.from;
  const out: Record<string, true> = { ...flags };
  for (const t of [2, 3] as const) if (flags[tierFlag(base, t)]) out[tierFlag(skill.id, t)] = true;
  const rune = content.skills.get(skill.from)?.variantOf ? null : runeOf(flags, base); // Ấn chỉ sang chiêu mốc có from = gốc, không sang chiêu mốc từ biến thể (CLASS-R2b)
  if (rune && !runeOf(flags, skill.id)) out[runeFlagPrefix(skill.id) + rune] = true;
  return out;
}

/** Bậc sách áp lên chiêu mốc (±10%/bậc, Ấn; thừa hưởng từ chiêu cũ `from`) — dùng lại `applySkillProgress` (khóa theo id chiêu mốc). Không cờ nhân vật → chiêu gốc. */
export function kitResolve<T extends SkillDef>(content: Content, skill: T, flags?: Flags): T {
  if (!flags) return skill;
  return applySkillProgress(content, skill, kitProgressFlags(content, skill as T & { from?: string }, flags)) as T;
}

/** Kho chiêu mở theo dòng cho Balo → Sách: mỗi dòng gồm các chiêu mốc (đã mở hay chưa), đã áp bậc sách. */
export interface KitVaultLine {
  id: string;
  name: string;
  skills: { skill: KitSkill; level: number; unlocked: boolean }[];
}
/** Id các chiêu đã mở mà bé đã học dạng 2 (nút 📖 chỉ hiện khi có ít nhất 1). */
export function kitFormIds(content: Content, classId: ClassId, level: number, flags: Flags, weapon?: string): string[] {
  const set = kitSetOf(content, classId, weapon);
  const all = (set ? content.classKit.weaponSkills.filter((s) => s.classId === classId && s.weapon === set && !s.variantOf) : kitSkillsOf(content, classId)) as KitSkill[];
  return all.filter((s) => kitUnlocked(s, level) && variantOfSkill(content, s.id) && ownsVariant(flags, s.counterpart ?? s.id)).map((s) => s.id);
}

export function kitVault(content: Content, classId: ClassId, level: number, flags?: Flags, weapon?: string): KitVaultLine[] {
  const k = kitClassOf(content, classId);
  if (!k) return [];
  const set = kitSetOf(content, classId, weapon);
  const all = (set ? content.classKit.weaponSkills.filter((s) => s.classId === classId && s.weapon === set && !s.variantOf) : kitSkillsOf(content, classId)) as KitSkill[];
  const lines: KitVaultLine[] = k.lines.map((l) => ({
    id: l.id,
    name: l.name,
    skills: all
      .filter((s) => s.line === l.id)
      .sort((a, b) => a.level - b.level)
      .map((s) => ({ skill: kitResolve(content, s, flags), level: s.level, unlocked: kitUnlocked(s, level) })),
  }));
  // Chiêu lớn Trấn Phái đã mua (US-091-11): thêm một dòng để bé chọn gắn ô K/L/Space qua giao diện (BUG-T091-1).
  const tal = talentSkillsOf(content, classId, flags);
  if (tal.length) lines.push({ id: 'talent', name: 'Trấn Phái', skills: tal.map((s) => ({ skill: { ...s, line: 'talent', level: 0, kitOnly: false } as KitSkill, level: 0, unlocked: true })) });
  return lines;
}

/** Các chiêu người chơi được mang ở cấp này: dưới cấp 10 chỉ chiêu nhập môn (nếu đủ cấp 3); từ cấp 10 là mọi chiêu mốc đã mở. */
export function kitPool(content: Content, classId: ClassId, level: number, weapon?: string, flags?: Flags): SkillDef[] {
  return [...kitBasePool(content, classId, level, weapon), ...talentSkillsOf(content, classId, flags)];
}

/** Chiêu lớn Trấn Phái đã mua (US-091-11): vào kho như chiêu mở thêm, không thuộc 35 chiêu kho, không chịu biến thể / sách bậc. Cờ TALENT_LIVE tắt hoặc không cờ → rỗng. */
export function talentSkillsOf(content: Content, classId: ClassId, flags?: Flags): SkillDef[] {
  if (!flags || !talentLive(content)) return [];
  const tree = talentTreeOf(content, classId);
  if (!tree) return [];
  const owned = talentOwned(content, classId, flags);
  const out: SkillDef[] = [];
  for (const b of tree.branches) {
    const lane = content.engines.lanes.find((l) => l.id === b.laneId);
    for (const n of b.nodes) {
      // Nút T4 tự mở của Lối không bao giờ có cờ mua (PD-682): "đã có" = tầng Lối đạt tới. T1..T3 giữ luật cờ cũ.
      const has = n.auto && n.tier === 4 && b.laneId ? (talentLaneTier(content, classId, b.laneId, flags) ?? 0) >= 4 : owned.has(n.id);
      if (!has || n.tier > talentMaxTier(content)) continue;
      if (b.laneId) {
        const sk = lane?.tiers[n.tier]?.skill;
        if (sk) out.push(sk);
      } else if (n.skill) {
        // Nhánh phụ (E2-2a): chiêu phụ đã áp các nút nhỏ phụ đã mua, theo thứ tự nút trong cây.
        let sk: SkillDef = n.skill;
        for (const m of b.nodes) if (m.kind === 'minor' && m.effect && owned.has(m.id) && m.tier <= talentMaxTier(content)) sk = applyAuxMinor(sk, m.effect);
        out.push(sk);
      }
    }
  }
  return out;
}

function kitBasePool(content: Content, classId: ClassId, level: number, weapon?: string): SkillDef[] {
  if (level < KIT_FIRST_LEVEL) {
    const intro = kitIntro(content, classId);
    const need = unlockLevel(content, 'skill_k_intro') ?? 3;
    return intro && level >= need ? [intro] : [];
  }
  const set = kitSetOf(content, classId, weapon);
  const all = (set ? content.classKit.weaponSkills.filter((s) => s.classId === classId && s.weapon === set && !s.variantOf) : kitSkillsOf(content, classId)) as KitSkill[];
  return all.filter((s) => kitUnlocked(s, level));
}

/** Id gốc (bộ chiêu gốc) của một chiêu: chiêu theo vũ khí → id chiêu gốc tương ứng. Ô chọn lưu theo id gốc để đổi vũ khí không mất lựa chọn. */
const kitCanon = (s: SkillDef) => (s as KitSkill).counterpart ?? s.id;

/** IN-61: cấp mở chiêu kế tiếp (nhãn ô chiêu trống trên HUD): chiêu nhập môn (cấp 3) rồi các mốc 10/20/…; hết mốc → null. */
export function kitNextLevel(content: Content, classId: ClassId, level: number): number | null {
  const marks = [unlockLevel(content, 'skill_k_intro') ?? 3, ...kitSkillsOf(content, classId).map((s) => s.level)].filter((l) => l > level);
  return marks.length ? Math.min(...marks) : null;
}

/** Gợi ý mặc định: chiêu mới nhất của từng dòng (theo thứ tự dòng), rồi các chiêu còn lại từ cao xuống thấp. */
function defaultOrder(content: Content, classId: ClassId, pool: SkillDef[]): string[] {
  const k = kitClassOf(content, classId);
  const kit = pool as KitSkill[];
  if (!k || !kit.every((s) => 'line' in s)) return pool.map((s) => s.id);
  const picks = k.lines.map((l) => kit.filter((s) => s.line === l.id).sort((a, b) => b.level - a.level)[0]?.id).filter((x): x is string => !!x);
  const rest = kit.filter((s) => !picks.includes(s.id)).sort((a, b) => b.level - a.level).map((s) => s.id);
  return [...picks, ...rest];
}

/** Id chiêu Trấn Phái cũ (0.9.2 / 0.9.3: `tal_<nút cũ>`) → id mới `tal_<nghề>_<nút>` theo `legacy` của nút (K-535 M2). Cờ ô `kitslot:N:<id cũ>` được đọc thành id mới, không ghi lại. */
function legacySkillIds(content: Content, classId: ClassId): Map<string, string> {
  const out = new Map<string, string>();
  for (const b of talentTreeOf(content, classId)?.branches ?? []) for (const n of b.nodes) if (n.skill) for (const l of n.legacy ?? []) out.set(`tal_${l.replace('.', '_')}`, n.skill.id);
  return out;
}

/** Ba ô chiêu hiện tại (id), theo cờ `kitslot:*` hợp lệ (chiêu có trong kho, không lặp); ô chưa chọn tự điền gợi ý mặc định; hết chiêu thì null. */
export function kitLoadoutIds(content: Content, classId: ClassId, level: number, flags?: Flags, weapon?: string): (string | null)[] {
  const pool = kitPool(content, classId, level, weapon, flags);
  const byCanon = new Map(pool.map((s) => [kitCanon(s), s.id]));
  const ids = new Set(byCanon.keys());
  const out: (string | null)[] = [null, null, null];
  const used = new Set<string>();
  const legacy = legacySkillIds(content, classId);
  for (const slot of [1, 2, 3] as KitSlot[]) {
    const pre = SLOT_PREFIX(slot);
    const idOf = (x: string) => legacy.get(x.slice(pre.length)) ?? x.slice(pre.length);
    const f = flags ? Object.keys(flags).find((x) => x.startsWith(pre) && ids.has(idOf(x)) && !used.has(idOf(x))) : undefined;
    if (f) {
      out[slot - 1] = byCanon.get(idOf(f))!;
      used.add(idOf(f));
    }
  }
  const usedIds = new Set(out.filter((x): x is string => !!x));
  const extra = talentSkillsOf(content, classId, flags).map((s) => s.id); // chiêu Trấn Phái xếp sau gợi ý mặc định của kho
  const fill = [...defaultOrder(content, classId, pool.filter((s) => !extra.includes(s.id))), ...extra].filter((id) => !usedIds.has(id));
  for (let i = 0; i < 3; i++) if (!out[i]) out[i] = fill.shift() ?? null;
  return out;
}

/** Ba ô chiêu (đã áp bậc sách) cho giao diện. */
export function kitLoadout(content: Content, classId: ClassId, level: number, flags?: Flags, weapon?: string): (SkillDef | null)[] {
  const pool = new Map(kitPool(content, classId, level, weapon, flags).map((s) => [s.id, s]));
  const tal = talentEffectsOf(content, classId, flags, weapon);
  return kitLoadoutIds(content, classId, level, flags, weapon).map((id) => (id ? lineFx(weaponFx(kitResolve(content, pool.get(id)!, flags), tal), tal) : null));
}

/** Hành vi mà `radius` của chiêu là vùng nổ / vùng đặt (px); `power_shot` / `bounce_shot` thì vùng nổ là `aoeRadius` (nếu có), `radius` của đạn không đổi. */
const ZONE_BEHAVIORS: readonly string[] = ['slam', 'shield_slam', 'slow_zone', 'root_zone', 'rain'];

/** Nút VŨ KHÍ của Trấn Phái (K-535 M1): chiêu theo vũ khí `radius` + δ ô (vùng nổ / vùng đặt), `range` + δ × tầm bắn (`rangeTiles`). Khoá vắng → giữ nguyên chiêu. */
function weaponFx(skill: SkillDef, tal: Readonly<Record<string, number>>): SkillDef {
  // Dược Sĩ: Bình Ném là bộ gốc (chiêu không mang `weapon`); nút vk1 chỉ có trong `tal` khi đang cầm Bình Ném.
  const k = skill as Partial<KitSkill>;
  if ((!k.weapon && !(skill.classId === 'alchemist' && k.line)) || (!tal.radius && !tal.range && !tal.projSpeed && !tal.dur && !tal.count)) return skill;
  const params = { ...skill.params };
  const aoe = typeof params.aoeRadius === 'number' ? 'aoeRadius' : ZONE_BEHAVIORS.includes(skill.behavior) && typeof params.radius === 'number' ? 'radius' : undefined;
  if (tal.radius && aoe) params[aoe] = (params[aoe] as number) + tal.radius * AUX_TILE_PX;
  if (skill.classId === 'alchemist') {
    if (tal.radius && skill.behavior === 'potion' && params.pick === 'self_zone' && typeof params.radius === 'number') params.radius += tal.radius * AUX_TILE_PX; // Vạc Rộng: vùng thuốc quanh mình
    if (tal.dur && skill.behavior === 'slow_zone' && typeof params.durationMs === 'number') params.durationMs += tal.dur; // Vạc Lâu
    if (tal.count && typeof params.count === 'number') params.count += tal.count; // Ống Dài
  }
  if (tal.range && typeof params.rangeTiles === 'number') params.rangeTiles = params.rangeTiles * (1 + tal.range);
  if (tal.radius && typeof params.burstRadius === 'number') params.burstRadius += tal.radius * AUX_TILE_PX; // Sát Thủ: Móng Xé rộng cả vùng xé cuối (stealth / dash b, c)
  if (tal.projSpeed && typeof params.projectileSpeed === 'number') params.projectileSpeed = params.projectileSpeed * (1 + tal.projSpeed); // Tiêu Nhanh: tốc đạn chiêu phi tiêu
  return { ...skill, params };
}

/**
 * Nút Dòng của Sát Thủ (K-585 M9, TECH §7.3): chiêu `shadow`: `jumps` → `count` +δ (thêm bóng), `dur` → `durationMs` +δ (Bóng Lâu), `radius` → `radius` và `burstRadius` +δ ô (khi chiêu đã có vùng / vùng nổ cuối).
 * `burstMul` (loi2.2 Nhát Sâu, US-096 v1.06) chỉ áp cho Nhát Sau Lưng (`dash` có `behind`): `damageMul` +δ; không áp cho Phân Thân Bóng (K-595 N2). Khoá vắng / chiêu khác → nguyên chiêu.
 */
function lineFx(skill: SkillDef, tal: Readonly<Record<string, number>>): SkillDef {
  if (skill.classId === 'alchemist') return poisonLineFx(skill, tal);
  if (skill.classId === 'beastmaster') return beastLineFx(skill, tal);
  if (skill.classId !== 'assassin') return skill;
  if (skill.behavior === 'dash' && tal.burstMul && Number(skill.params.behind ?? 0) > 0) return { ...skill, params: { ...skill.params, damageMul: (typeof skill.params.damageMul === 'number' ? skill.params.damageMul : 0) + tal.burstMul } };
  if (skill.behavior !== 'shadow' || (!tal.jumps && !tal.dur && !tal.radius)) return skill;
  const p = { ...skill.params };
  if (tal.jumps) p.count = (typeof p.count === 'number' ? p.count : 1) + tal.jumps;
  if (tal.radius && typeof p.radius === 'number' && p.radius > 0) p.radius += tal.radius * AUX_TILE_PX;
  if (tal.radius && typeof p.burstRadius === 'number' && p.burstRadius > 0) p.burstRadius += tal.radius * AUX_TILE_PX; // loi1.f0 Bóng Nổ: bóng hết giờ nổ rộng thêm (K-595 M9)
  if (tal.dur && typeof p.durationMs === 'number') p.durationMs += tal.dur;
  return { ...skill, params: p };
}

/**
 * Nút Dòng của Gọi Thú (GT-7, TECH-099 §5.4), chỉ áp chiêu dòng Sinh Vật: Sói (`beast_rush`): `lineCdr` hồi × (1 − δ), `lineCount` số sói + δ,
 * `cubMul` (Sói Con, chỉ mốc 10) sói con = δ × `damageMul`; Chim: `mark` → `markMul`. Chiêu phụ của cây không có `line` nên giữ số bảng.
 */
function beastLineFx(skill: SkillDef, tal: Readonly<Record<string, number>>): SkillDef {
  const k = skill as Partial<KitSkill>;
  if (k.line !== 'sinhvat') return skill;
  if (skill.params.summon === 'bird') return tal.mark ? { ...skill, params: { ...skill.params, markMul: tal.mark } } : skill;
  if (skill.behavior !== 'beast_rush' || (!tal.lineCdr && !tal.lineCount && !tal.cubMul)) return skill;
  const p = { ...skill.params };
  if (tal.lineCount) p.count = (typeof p.count === 'number' ? p.count : 1) + tal.lineCount;
  if (tal.cubMul && k.level === 10 && typeof p.damageMul === 'number') p.cubMul = tal.cubMul * p.damageMul;
  return { ...skill, cooldownMs: tal.lineCdr ? Math.round(skill.cooldownMs * (1 - tal.lineCdr)) : skill.cooldownMs, params: p };
}

/**
 * Nút Dòng của Dược Sĩ (PD-658: chỉ đổi tham số, không có động cơ Lối), chỉ áp chiêu dòng Độc (`line: 'doc'`; chiêu phụ của cây không có `line` nên giữ số bảng 3.1):
 * Độc Xa `rangeTiles` × (1 + δ); Độc Nảy `bounces` + δ (chiêu vốn nảy); Độc Chồng `poisonStacks` + δ và `burstAt` + δ (trần 6 lớp do sim kẹp; vùng tăng lớp dần `poisonEveryMs` không đổi). Khoá vắng → nguyên chiêu.
 */
function poisonLineFx(skill: SkillDef, tal: Readonly<Record<string, number>>): SkillDef {
  if ((skill as Partial<KitSkill>).line !== 'doc' || (!tal.lineRange && !tal.jumps && !tal.stack)) return skill;
  const p = { ...skill.params };
  if (tal.lineRange && typeof p.rangeTiles === 'number') p.rangeTiles *= 1 + tal.lineRange;
  if (tal.jumps && typeof p.bounces === 'number') p.bounces += tal.jumps;
  if (tal.stack && typeof p.poisonStacks === 'number' && !p.poisonEveryMs) {
    p.poisonStacks += tal.stack;
    if (typeof p.burstAt === 'number') p.burstAt += tal.stack;
  }
  return { ...skill, params: p };
}

/** Chiêu gắn phím cho sim (ô 1/2/3 → K/L/Space; `key` của chiêu được đặt theo ô). Thay cho `skillsFor` khi cờ classKit bật. */
export function kitSkillsFor(content: Content, classId: ClassId, level: number, flags?: Flags, weapon?: string): Partial<Record<SkillKey, SkillDef>> {
  const out: Partial<Record<SkillKey, SkillDef>> = {};
  kitLoadout(content, classId, level, flags, weapon).forEach((s, i) => {
    if (s) out[KIT_SLOT_KEYS[i]!] = { ...s, key: KIT_SLOT_KEYS[i]! };
  });
  return out;
}

/**
 * Đặt chiêu `skillId` vào ô `slot`. Chiêu đang ở ô khác thì hai ô đổi chỗ. Trả 3 ô mới (id) hoặc null nếu chiêu chưa mở / không thuộc kho.
 * Trả luôn cả ba ô để lưu tường minh (cờ cũ của ba ô bị thay).
 */
export function kitSlotsAfter(content: Content, classId: ClassId, level: number, flags: Flags | undefined, slot: KitSlot, skillId: string, weapon?: string): (string | null)[] | null {
  const pool = kitPool(content, classId, level, weapon, flags);
  if (!pool.some((s) => s.id === skillId)) return null;
  const canon = new Map(pool.map((s) => [s.id, kitCanon(s)]));
  const cur = kitLoadoutIds(content, classId, level, flags, weapon);
  const from = cur.indexOf(skillId);
  const next = [...cur];
  if (from >= 0) next[from] = cur[slot - 1] ?? null;
  next[slot - 1] = skillId;
  return next.map((id) => (id ? canon.get(id) ?? id : null)); // lưu theo id gốc
}

/** Mọi mã chiêu có thể nằm trong ô của một nghề (mọi cấp, mọi vũ khí, cả Trấn Phái và mã cũ): để biết cờ `kitslot:*` là của nghề nào. */
export function kitClassSkillIds(content: Content, classId: ClassId): Set<string> {
  const out = new Set<string>(legacySkillIds(content, classId).keys());
  for (const s of [...content.classKit.skills, ...content.classKit.weaponSkills, ...content.skills.values()]) if (s.classId === classId) out.add(s.id);
  for (const b of talentTreeOf(content, classId)?.branches ?? []) {
    for (const t of content.engines.lanes.find((l) => l.id === b.laneId)?.tiers ?? []) if (t.skill) out.add(t.skill.id);
    for (const n of b.nodes) if (n.skill) out.add(n.skill.id);
  }
  return out;
}

/** Mã chiêu của mọi nghề KHÁC `classId`: ô đang trỏ vào các mã này là của nghề kia, không được đụng. */
export const kitOtherClassSkillIds = (content: Content, classId: ClassId) =>
  new Set([...content.classes.keys()].filter((c) => c !== classId).flatMap((c) => [...kitClassSkillIds(content, c)]));

/** Cờ ô chiêu được phép thay / xoá khi thao tác trên một nghề: mọi `kitslot:*` trừ ô của nghề khác (AC-100-4-2, 4-5). Mã lạ vẫn được dọn như cũ. */
export const kitOwnSlotFlags = (flags: Flags, others: ReadonlySet<string>) => Object.keys(flags).filter((f) => f.startsWith('kitslot:') && !others.has(f.slice(SLOT_PREFIX(1).length)));

/** Cờ cần thêm/bớt để lưu ba ô (ô null không có cờ). `others` = `kitOtherClassSkillIds` của nghề đang chơi. */
export function kitSlotFlagDiff(flags: Flags, ids: readonly (string | null)[], others: ReadonlySet<string>): { add: string[]; remove: string[] } {
  const want = ids.flatMap((id, i) => (id ? [kitSlotFlag((i + 1) as KitSlot, id)] : []));
  const old = kitOwnSlotFlags(flags, others);
  return { add: want.filter((f) => !flags[f]), remove: old.filter((f) => !want.includes(f)) };
}
