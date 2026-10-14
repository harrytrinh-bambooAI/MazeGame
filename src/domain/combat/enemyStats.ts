import type { Content, EnemyDef, RegionDef } from '@/content';

export interface EnemyStats {
  hp: number;
  atk: number;
  def: number;
}

const at = (s: { base: number; perLevel: number }, level: number) => s.base + s.perLevel * (level - 1);

export function enemyStats(def: EnemyDef, level: number): EnemyStats {
  return { hp: Math.round(at(def.hp, level)), atk: Math.round(at(def.atk, level)), def: Math.round(at(def.def, level)) };
}

export function enemyExp(def: EnemyDef, level: number): number {
  return Math.round(at(def.exp, level));
}

/** Kẹp cấp quái vào khoảng của vùng (MAP-01: không sinh quái ngoài khoảng cấu hình). */
export function clampEnemyLevel(region: RegionDef, level: number): number {
  if (!region.levelRange) throw new Error(`Vùng ${region.id} không có quái`);
  const [lo, hi] = region.levelRange;
  return Math.max(lo, Math.min(hi, Math.round(level)));
}

export function enemyRegion(content: Content, def: EnemyDef): RegionDef {
  const r = content.regionById.get(def.regionId);
  if (!r) throw new Error(`Quái ${def.id}: vùng không tồn tại`);
  return r;
}
