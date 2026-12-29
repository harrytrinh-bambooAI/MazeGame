// Schema Lối Chơi / cây Trấn Phái (US-091-6, 091-7, 091-10). Tách khỏi schemas.ts để không đụng tệp chung.
// Mọi số trong `params` / `mastery` là [tạm] (Ben / QC đo bằng bot); kiểu `params` = `LaneParams` của sim (B-313).
import { z } from 'zod';
import { ClassId, SkillSchema } from './schemas';

/** Loại cỗ máy. 0.9.1 có Lối `spread` (LAN) và `stack` (TÍCH); các loại còn lại có trong schema nhưng chưa có Lối (dời 0.9.2+). */
export const EngineKind = z.enum(['spread', 'stack', 'chain', 'clone', 'bless', 'refund', 'charge']);
export type EngineKind = z.infer<typeof EngineKind>;

/** Tham số Lối = `LaneParams` của sim (src/sim/engines/types.ts, Will B-313): range / radius tính bằng ô. Khoá lạ bị từ chối. */
const Params = z
  .object({
    jumps: z.number(),
    growMul: z.number(),
    decay: z.number(),
    range: z.number(),
    threshold: z.number(),
    cap: z.number(),
    radius: z.number(),
    burstMul: z.number(),
    onBlock: z.number(),
    /** CHUỖI (US-092-2): > 0 = tung chiêu / hạ quái kích chiêu khác của chính bé. */
    onCast: z.number(),
    onKill: z.number(),
  })
  .partial()
  .strict();

/** Chiêu lớn của tầng: SkillDef thường (vào kitPool như chiêu mở thêm); `key` đặt theo ô khi mang. */
export const TalentSkillSchema = SkillSchema.omit({ variantOf: true });
export type TalentSkillDef = z.infer<typeof TalentSkillSchema>;

export const EngineTierSchema = z.object({
  id: z.string().min(1),
  tier: z.number().int().min(0).max(4),
  name: z.string().min(1),
  icon: z.string().min(1),
  params: Params,
  skill: TalentSkillSchema.optional(),
});

export const EngineLaneSchema = z.object({
  id: z.string().min(1),
  classId: ClassId,
  name: z.string().min(1),
  /** Câu mô tả cho bé: 6–10 chữ, không số / công thức. */
  desc: z.string().min(1),
  element: z.string().min(1),
  engine: EngineKind,
  style: z.object({ icon: z.string().min(1), color: z.string().min(1), fx: z.string().min(1), sfx: z.string().min(1) }),
  /** Điểm Gợi Ý Lối (PD-526): điểm 2 / 1 / 0 cho mỗi biểu tượng câu trả lời (👥 💥 🛡). Dữ liệu, không mã cứng. */
  laneHints: z.record(z.string(), z.number().int().min(0).max(2)).optional(),
  tiers: z.array(EngineTierSchema).length(5),
  mastery: z.object({
    perStar: Params,
    earlyT4Stars: z.number().int().min(1).max(5),
    /** Sao tối đa tăng được trong một ván [tạm]. */
    capPerRun: z.number().int().min(1).max(5),
    /** Số kích hoạt tích lũy đủ để lên sao 1..5 (một ván) [tạm]. */
    starAt: z.array(z.number().int().min(1)).length(5),
  }),
});
export type EngineLane = z.infer<typeof EngineLaneSchema>;

/** Bảng họ hình theo hệ (ART-SYNC-01): màu, icon, tiền tố hiệu ứng. */
export const ElementStyleSchema = z.object({
  colors: z.array(z.string()).min(1),
  icons: z.array(z.string()).min(1),
  fxPrefix: z.string().min(1),
});

export const EnginesSchema = z
  .object({
    _note: z.string().optional(),
    elementStyles: z.record(z.string(), ElementStyleSchema),
    lanes: z.array(EngineLaneSchema),
  })
  .superRefine((v, ctx) => {
    const seen = new Set<string>();
    v.lanes.forEach((l, i) => {
      if (seen.has(l.id)) ctx.addIssue({ code: 'custom', path: ['lanes', i, 'id'], message: `trùng id Lối ${l.id}` });
      seen.add(l.id);
      l.tiers.forEach((t, j) => {
        if (t.tier !== j) ctx.addIssue({ code: 'custom', path: ['lanes', i, 'tiers', j, 'tier'], message: `tầng thứ ${j} phải là T${j}` });
      });
    });
  });
export type EnginesConfig = z.infer<typeof EnginesSchema>;

/** Nút trong cây: T0 miễn phí, T1–T3 giá 1, T4 giá 3 (minor: giá 1, cần T1 cùng Lối; 0.9.1 chưa có). */
export const TalentNodeSchema = z.object({
  id: z.string().min(1),
  tier: z.number().int().min(0).max(4),
  kind: z.enum(['major', 'minor']).default('major'),
  cost: z.number().int().min(0),
  /** Nút phải có trước, cùng Lối. */
  requires: z.array(z.string()).default([]),
  gate: z.object({
    level: z.number().int().min(1),
    /** Cấp mở sớm khi ⭐ của Lối đạt `earlyT4Stars` (chỉ T4, G9). */
    earlyLevel: z.number().int().min(1).optional(),
    /** Nhiệm vụ Thử Luyện phải xong (id trong talentQuests). */
    story: z.string().optional(),
  }),
});
export type TalentNode = z.infer<typeof TalentNodeSchema>;

export const TalentBranchSchema = z.object({ id: z.string().min(1), laneId: z.string().min(1), nodes: z.array(TalentNodeSchema).min(1) });
export const TalentTreeSchema = z.object({ classId: ClassId, kind: z.enum(['class', 'element']), branches: z.array(TalentBranchSchema) });
export type TalentTree = z.infer<typeof TalentTreeSchema>;

export const TalentsSchema = z.object({
  _note: z.string().optional(),
  /** Cờ TALENT_LIVE (G3): tắt = game y như 0.9.0. */
  live: z.boolean().default(false),
  /** Khoá T4 riêng (PD-516, sửa PD-500): false = T4 không mua / không mở sớm, chiêu lớn T4 không vào kho, Lối dùng tối đa T3. Mở lại khi có Giáp Cỗ Máy (0.9.7). */
  t4Live: z.boolean().default(false),
  budget: z.number().int().min(1),
  trees: z.array(TalentTreeSchema),
});
export type TalentsConfig = z.infer<typeof TalentsSchema>;
