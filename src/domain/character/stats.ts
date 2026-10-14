// Chỉ số nhân vật (Input 4.2).
// Thứ tự cố định: Cơ bản(cấp) → + cộng phẳng (trang bị, nội tại, bộ, tạm thời) → × (1 + Σ phần trăm) → trần.
// Mỗi nguồn (source) chỉ được tính một lần cho mỗi chỉ số — chống áp một hiệu ứng hai lần.
import type { ClassDef, Progression, StatId } from '@/content';

export type Stats = Record<StatId, number>;

export interface StatModifier {
  stat: StatId;
  kind: 'flat' | 'pct';
  value: number;
  /** Mã nguồn duy nhất, ví dụ "item:<id>", "set:dawn_guard:4", "buff:wind_boots". */
  source: string;
}

/** Chỉ số cơ bản ở cấp L = cấp 1 + (L − 1) × tăng trưởng. Tốc độ: nền × (1 + thưởng mốc cấp). */
export function baseStats(cls: ClassDef, p: Progression, level: number): Stats {
  const l = Math.max(1, Math.min(level, p.maxLevel)) - 1;
  const milestones = p.speedMilestones.filter((m) => level >= m).length;
  return {
    hp: Math.round(cls.baseStats.hp + l * cls.growth.hp),
    mana: Math.round(cls.baseStats.mana + l * cls.growth.mana),
    atk: Math.round(cls.baseStats.atk + l * cls.growth.atk),
    def: Math.round(cls.baseStats.def + l * cls.growth.def),
    speed: cls.baseSpeed * (1 + milestones * p.speedBonusPerMilestone),
  };
}

/** Chỉ số cuối sau khi áp modifier. Tốc độ bị chặn ở baseSpeed × speedMaxMultiplier. */
export function finalStats(cls: ClassDef, p: Progression, level: number, mods: readonly StatModifier[]): Stats {
  const base = baseStats(cls, p, level);
  const flat: Stats = { hp: 0, mana: 0, atk: 0, def: 0, speed: 0 };
  const pct: Stats = { hp: 0, mana: 0, atk: 0, def: 0, speed: 0 };
  const seen = new Set<string>();
  for (const m of mods) {
    const key = `${m.source}|${m.stat}|${m.kind}`;
    if (seen.has(key)) continue;
    seen.add(key);
    (m.kind === 'flat' ? flat : pct)[m.stat] += m.value;
  }
  const out = {} as Stats;
  for (const k of Object.keys(base) as StatId[]) {
    out[k] = Math.max(0, (base[k] + flat[k]) * (1 + pct[k]));
  }
  out.speed = Math.min(out.speed, cls.baseSpeed * p.speedMaxMultiplier);
  for (const k of ['hp', 'mana', 'atk', 'def'] as const) out[k] = Math.round(out[k]);
  out.hp = Math.max(1, out.hp);
  return out;
}

/**
 * Sát thương nhận sau phòng thủ — công thức giảm dần, không bao giờ về 0 hay âm.
 * damage × K / (K + def). K = 50 [cân bằng].
 */
export function mitigate(damage: number, def: number, k = 50): number {
  return Math.max(1, Math.round((damage * k) / (k + Math.max(0, def))));
}
