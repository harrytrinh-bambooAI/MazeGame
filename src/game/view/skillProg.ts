// Hiệu ứng chiêu mạnh dần (FX-PROGRESSION-094): từ id chiêu kit_* → kế hoạch vẽ 4 núm (vòng hào quang, mảnh vỡ, lớp sáng + lõi, đuôi mờ).
// Thuần số, không Phaser, không sim: bán kính trúng đòn / art / cân bằng không đổi. Dữ liệu ở src/content/data/skillFx.json.
import type { SkillFxConfig } from '@/content/skillFxSchemas';

/** `kit_<nghề>_<hệ>_<mốc>` (+ vũ khí biến thể, + `_hit`); `_counter` / `_wrap` / `_bind` không khớp (không phải chiêu chính). */
export const KIT_FX_RE = /^kit_(?:guardian|mage|ranger|assassin|alchemist|beastmaster)_(kim|tho|lua|bang|set|gio|thucvat|am|doc|yduoc|sinhvat)_(10|20|30|40|50)(?:_(?:hammer|scepter|gun|crossbow|beam_cannon|shuriken|claw|cauldron|bubbler|beaststaff|vinewhip)(?:_v1)?)?(_hit)?$/;

/** Sát Thủ (K-251231-847): Phi Tiêu / Móng Vuốt chưa có hình riêng → dùng hình gốc cùng chiêu. null = không phải biến thể Sát Thủ. */
export const assassinBaseClip = (id: string): string | null => /^(kit_assassin_(?:am|gio)_\d0)_(?:shuriken|claw)$/.exec(id)?.[1] ?? null;

/** Hướng lướt = từ chỗ tung tới chỗ đến; gần như không nhích (kẹt tường) → hướng bé đang nhìn. */
export function dashDir(from: { x: number; y: number }, to: { x: number; y: number }, facing: { x: number; y: number }): { x: number; y: number } {
  const x = to.x - from.x;
  const y = to.y - from.y;
  const l = Math.hypot(x, y);
  return l < 8 ? facing : { x: x / l, y: y / l };
}

/** Chiêu của Người Gọi Thú, cả chiêu phụ Trấn Phái (`tal_…`, Dây Siết): trói thì quấn dây thay sao choáng. */
export const isBeastCast = (id: string): boolean => /^(kit|tal)_beastmaster_/.test(id);

/** Hình trúng đòn theo vũ khí đang cầm (vũ khí không có đạn); null = không vẽ thêm. */
export const weaponHitClip = (weapon: string): string | null => (weapon === 'sword' || weapon === 'hammer' || weapon === 'vinewhip' ? `${weapon}_hit` : weapon === 'cauldron' ? 'alc_bubble_pop' : null);

/** Gọi Thú, giảm chuyển động: khung đứng yên. Vùng = khung 0; đòn một lần = khung 1; Roi Hoa = khung 3 (hoa nở đủ, khung 1 bị thân bé che gần hết). */
export const stillFrame = (clip: string, hold: boolean): number => (hold ? 0 : clip === 'vinewhip_bloom' ? 3 : 1);

export function kitFxOf(id: string): { element: string; level: number } | null {
  const m = KIT_FX_RE.exec(id);
  return m ? { element: m[1]!, level: Number(m[2]) } : null;
}

/** Chấm lõi trắng không quá 16 % diện tích vòng (lõi 56 % của Băng 50 sẽ che hết clip, thành đĩa trắng chói). */
const CORE_MAX_PCT = 16;

const hexNum = (h: string) => parseInt(h.slice(1), 16);

export interface ProgPlan {
  /** Đường kính vòng hào quang (0 = không vẽ vòng, clip đã đủ cỡ). */
  ringD: number;
  /** Màu viền ngoài / viền trong của vòng (bậc cao nhất đang dùng / bậc 2). */
  ringColor: number;
  ringInner: number | null;
  glow: number;
  /** Bán kính chấm lõi trắng nóng (px): diện tích ≈ hot% × diện tích vòng. */
  coreR: number;
  coreColor: number;
  /** Mảnh vỡ chia theo bậc màu (tổng = hat; rỗng khi giảm chuyển động). */
  burst: { color: number; n: number }[];
  /** Cả hiệu ứng sống bao lâu (clip + đuôi mờ); giảm chuyển động = chỉ đúng thời lượng clip. */
  lifeMs: number;
  tailMs: number;
}

/** Chia `total` mảnh đều cho các màu (phần dư dồn vào màu đầu). */
export function splitBurst(total: number, colors: readonly number[]): { color: number; n: number }[] {
  if (total <= 0 || colors.length === 0) return [];
  const base = Math.floor(total / colors.length);
  const rest = total - base * colors.length;
  return colors.map((color, i) => ({ color, n: base + (i < rest ? 1 : 0) })).filter((b) => b.n > 0);
}

/** Kế hoạch vẽ cho một id chiêu; null nếu không phải chiêu kit hoặc bảng không có hệ đó. */
export function planProg(cfg: SkillFxConfig, id: string, reduce: boolean): ProgPlan | null {
  const k = kitFxOf(id);
  const el = k && cfg.elements[k.element];
  const row = el?.rows.find((r) => r.level === k!.level);
  if (!el || !row) return null;
  const pal = el.palette.map(hexNum);
  const used = pal.slice(0, row.colors);
  const ringD = row.ring ? row.size : 0;
  const tailMs = reduce ? 0 : row.tail;
  return {
    ringD,
    ringColor: used[used.length - 1]!,
    ringInner: used.length >= 2 ? used[1]! : null,
    glow: row.glow,
    coreR: Math.sqrt(Math.min(row.hot, CORE_MAX_PCT) / 100) * (row.size / 2),
    coreColor: used[Math.min(2, used.length - 1)]!,
    burst: reduce ? [] : splitBurst(row.hat, used),
    lifeMs: row.ms - row.tail + tailMs,
    tailMs,
  };
}

export interface TierPlan {
  size: number;
  glow: number;
  particles: number;
  /** Màu phụ của Lối (tô hạt + vòng T2+), null khi tầng thấp hoặc Lối không có. */
  color2: number | null;
  icon: boolean;
  /** Số nét vòng: 0 (T0, T1), 1 (T2, T3), 2 (T4). */
  rings: 0 | 1 | 2;
  core: boolean;
  shape: 'in' | 'out';
  ring1Color: number | null;
  ring2Color: number | null;
}

/** Thang tầng mới thay tierFx: tầng sau luôn tăng ≥ 2 trục và thêm 1 chi tiết nhìn thấy. */
export function planTier(cfg: SkillFxConfig, tier: number, element: string, lane?: { color2: string; shape: 'in' | 'out' }): TierPlan {
  const t = Math.max(0, Math.min(4, Math.floor(tier)));
  const row = cfg.tiers[t]!;
  const pal = cfg.elements[element]?.palette;
  const order = ['none', 'icon', 'ring1', 'core', 'ring2'];
  const at = order.indexOf(row.extra);
  return {
    size: row.size,
    glow: row.glow,
    particles: row.particles,
    color2: t >= 2 && lane ? hexNum(lane.color2) : null,
    icon: at >= 1,
    rings: at >= 4 ? 2 : at >= 2 ? 1 : 0,
    core: at >= 3,
    shape: lane?.shape ?? 'out',
    ring1Color: pal && at >= 2 ? hexNum(pal[1]!) : null,
    ring2Color: pal && at >= 4 ? hexNum(pal[4]!) : null,
  };
}
