// Nạp + kiểm dữ liệu nội dung. Domain nhận đối tượng Content qua tham số (dễ thay khi test).
import { z } from 'zod';
import classesJson from './data/classes.json';
import metaJson from './data/meta.json';
import progressionJson from './data/progression.json';
import raritiesJson from './data/rarities.json';
import regionsJson from './data/regions.json';
import slotsJson from './data/slots.json';
import weaponTypesJson from './data/weaponTypes.json';
import {
  ClassSchema,
  MetaSchema,
  ProgressionSchema,
  RaritySchema,
  RegionSchema,
  SlotSchema,
  WeaponTypeSchema,
  type ClassDef,
  type ClassId,
  type Progression,
  type RarityDef,
  type RarityId,
  type RegionDef,
  type SlotDef,
  type WeaponType,
  type WeaponTypeDef,
} from './schemas';

export * from './schemas';

export interface RawContent {
  meta: unknown;
  progression: unknown;
  classes: unknown;
  weaponTypes: unknown;
  slots: unknown;
  rarities: unknown;
  regions: unknown;
}

export interface Content {
  contentVersion: number;
  progression: Progression;
  classes: ReadonlyMap<ClassId, ClassDef>;
  weaponTypes: ReadonlyMap<WeaponType, WeaponTypeDef>;
  slots: readonly SlotDef[];
  rarities: readonly RarityDef[];
  rarityById: ReadonlyMap<RarityId, RarityDef>;
  regions: readonly RegionDef[];
  regionById: ReadonlyMap<string, RegionDef>;
}

export class ContentError extends Error {}

function parse<T>(name: string, schema: z.ZodType<T>, value: unknown): T {
  const r = schema.safeParse(value);
  if (!r.success) throw new ContentError(`Dữ liệu "${name}" không hợp lệ:\n${z.prettifyError(r.error)}`);
  return r.data;
}

const byId = <T extends { id: string }>(list: readonly T[], name: string): Map<T['id'], T> => {
  const m = new Map<T['id'], T>();
  for (const it of list) {
    if (m.has(it.id)) throw new ContentError(`"${name}": trùng id ${String(it.id)}`);
    m.set(it.id, it);
  }
  return m;
};

/** Kiểm schema + tham chiếu chéo. Ném ContentError nếu sai. */
export function buildContent(raw: RawContent): Content {
  const meta = parse('meta', MetaSchema, raw.meta);
  const progression = parse('progression', ProgressionSchema, raw.progression);
  const classesList = parse('classes', z.array(ClassSchema), raw.classes);
  const weaponList = parse('weaponTypes', z.array(WeaponTypeSchema), raw.weaponTypes);
  const slots = parse('slots', z.array(SlotSchema), raw.slots);
  const rarities = parse('rarities', z.array(RaritySchema), raw.rarities).sort((a, b) => a.tier - b.tier);
  const regions = parse('regions', z.array(RegionSchema), raw.regions).sort((a, b) => a.index - b.index);

  const classes = byId(classesList, 'classes');
  const weaponTypes = byId(weaponList, 'weaponTypes');
  byId(slots, 'slots');
  const rarityById = byId(rarities, 'rarities');
  const regionById = byId(regions, 'regions');

  const errors: string[] = [];
  for (const c of classesList) {
    for (const w of c.weapons) if (!weaponTypes.has(w)) errors.push(`Nghề ${c.id}: vũ khí ${w} chưa khai báo`);
    if (!c.weapons.includes(c.starterWeapon)) errors.push(`Nghề ${c.id}: vũ khí khởi đầu không nằm trong danh sách`);
  }
  rarities.forEach((r, i) => {
    if (r.tier !== i) errors.push(`Độ hiếm ${r.id}: tier phải liên tiếp từ 0`);
    if (i > 0 && r.statMultiplier <= rarities[i - 1]!.statMultiplier) errors.push(`Độ hiếm ${r.id}: hệ số chỉ số phải tăng dần`);
  });
  let prevMax = 0;
  for (const r of regions) {
    if (!r.levelRange) continue;
    const [lo, hi] = r.levelRange;
    if (lo > hi) errors.push(`Vùng ${r.id}: khoảng cấp ngược`);
    if (lo <= prevMax) errors.push(`Vùng ${r.id}: khoảng cấp chồng lấn vùng trước (Input 7.1)`);
    if (hi > progression.maxLevel) errors.push(`Vùng ${r.id}: vượt cấp tối đa`);
    prevMax = hi;
  }
  if (errors.length) throw new ContentError(errors.join('\n'));

  return {
    contentVersion: meta.contentVersion,
    progression,
    classes,
    weaponTypes,
    slots,
    rarities,
    rarityById,
    regions,
    regionById,
  };
}

export const RAW_CONTENT: RawContent = {
  meta: metaJson,
  progression: progressionJson,
  classes: classesJson,
  weaponTypes: weaponTypesJson,
  slots: slotsJson,
  rarities: raritiesJson,
  regions: regionsJson,
};

let cached: Content | undefined;
/** Nội dung mặc định của game (kiểm một lần, dùng lại). */
export function getContent(): Content {
  return (cached ??= buildContent(RAW_CONTENT));
}
