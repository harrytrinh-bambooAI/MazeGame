// Bảng hiệu ứng chiêu mạnh dần theo mốc 10–50 + thang tầng Lối T0–T4 (FX-PROGRESSION-094). Chỉ dữ liệu lớp vẽ, sim không đọc.
import { z } from 'zod';

const Hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const SkillFxRowSchema = z.object({
  level: z.union([z.literal(10), z.literal(20), z.literal(30), z.literal(40), z.literal(50)]),
  /** Đường kính vòng hào quang / cỡ nhìn thấy (px thế giới, tỉ lệ vẽ 1). */
  size: z.number().positive(),
  /** Số mảnh vỡ thêm bằng code. */
  hat: z.number().int().min(0).max(60),
  bright: z.number().positive(),
  /** Lõi nóng: % diện tích vòng. */
  hot: z.number().min(0).max(100),
  ms: z.number().int().positive().max(700),
  /** Alpha lớp sáng ADD. */
  glow: z.number().min(0).max(1),
  /** Số bậc màu (1..5) đang dùng trong dải 5 bậc của hệ. */
  colors: z.number().int().min(1).max(5),
  ring: z.boolean(),
  /** Đuôi mờ sau clip (ms). */
  tail: z.number().int().min(0),
});
export type SkillFxRow = z.infer<typeof SkillFxRowSchema>;

export const SkillFxTierSchema = z.object({
  size: z.number().positive(),
  glow: z.number().min(0).max(1),
  particles: z.number().int().min(0).max(60),
  /** Chi tiết thêm của tầng: icon (T1), vòng mảnh (T2), lõi trắng (T3), vòng đôi (T4). */
  extra: z.enum(['none', 'icon', 'ring1', 'core', 'ring2']),
});

export const SkillFxSchema = z
  .object({
    _note: z.string().optional(),
    elements: z.record(
      z.string(),
      z.object({ palette: z.array(Hex).length(5), rows: z.array(SkillFxRowSchema).length(5) }),
    ),
    tiers: z.array(SkillFxTierSchema).length(5),
  })
  .superRefine((v, ctx) => {
    for (const [e, el] of Object.entries(v.elements))
      el.rows.forEach((r, i) => {
        if (r.level !== (i + 1) * 10) ctx.addIssue({ code: 'custom', path: ['elements', e, 'rows', i, 'level'], message: `dòng ${i} phải là mốc ${(i + 1) * 10}` });
      });
  });
export type SkillFxConfig = z.infer<typeof SkillFxSchema>;
