// Schema Lối Chơi / cây Trấn Phái (US-091-6, 091-7, 091-10). Tách khỏi schemas.ts để không đụng tệp chung.
// Mọi số trong `params` / `mastery` là [tạm] (Ben / QC đo bằng bot); kiểu `params` = `LaneParams` của sim (B-313).
import { z } from 'zod';
import { ClassId, ItemStatId, SkillSchema } from './schemas';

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
    bossBurstMul: z.number(),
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
  /** Lớp vẽ riêng của Lối (FX-PROGRESSION-094 §4.2): màu phụ tô hạt + vòng T2+, icon trên số, hình dạng co vào ('in': tích / giữ) hoặc bắn ra ('out': nổ / lan). */
  fx: z.object({ color2: z.string().regex(/^#[0-9a-fA-F]{6}$/), icon: z.string().min(1), shape: z.enum(['in', 'out']) }).optional(),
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

/** Khoá `effect.param` hợp lệ: chỉ số nhân vật (`characterStats`, kể cả manaRegen / cdr của ItemStatId) hoặc tham số Lối (`LaneParams`). */
export const EFFECT_PARAMS: readonly string[] = [...ItemStatId.options, ...Params.keyof().options, 'dur', 'slow', 'basicMul', 'hpRegenPct', 'baseSpeed', 'rangedDamage', 'crit.rate', 'crit.mul', 'projSpeed', 'bounces', 'stack', 'count', 'cubMul', 'lineCdr', 'lineCount', 'mark', 'heal'];

/**
 * Nút nhỏ của nhánh phụ (E2-2a, EST-093 §8.2 Q-E1 bảng quy đổi, PD-571): khoá là tham số của CHIÊU PHỤ, không bao giờ là chỉ số nhân vật.
 * Hành vi → tên tham số của chiêu: `range` (ô), `radius` (ô, đổi sang px ở domain), `dur` (ms), `slow` (hệ số); `cdr` áp cho mọi hành vi (cooldownMs). Khoá vắng = từ chối lúc nạp.
 */
export type AuxKey = 'range' | 'radius' | 'dur' | 'slow' | 'cdr';
export const AUX_PARAM_OF: Readonly<Record<string, Readonly<Partial<Record<AuxKey, string>>>>> = {
  dash: { range: 'tiles' },
  slow_zone: { radius: 'radius', dur: 'durationMs', slow: 'slowMul' },
  ice_wall: { range: 'widthTiles', dur: 'durationMs' },
  rain: { radius: 'radius' },
  root_zone: { radius: 'radius', dur: 'rootMs' },
  power_shot: { range: 'rangeTiles' },
};

/** Hiệu lực nút nhỏ (0.9.3, E1-6): cộng `delta` vào `param`, tổng không vượt `cap`. Chưa có hiệu lực tới khi E2 nối domain. */
export const TalentEffectSchema = z
  .object({ param: z.string().refine((k) => EFFECT_PARAMS.includes(k), { message: 'param không có trong characterStats / LaneParams' }), delta: z.number(), cap: z.number().positive() })
  .superRefine((e, ctx) => {
    if (e.delta === 0) ctx.addIssue({ code: 'custom', path: ['delta'], message: 'delta phải khác 0' });
    if (Math.abs(e.delta) > e.cap) ctx.addIssue({ code: 'custom', path: ['delta'], message: '|delta| vượt cap' });
  });

/** Nút trong cây: T0 miễn phí, T1–T3 giá 1, T4 giá 3 (nút lớn); nút nhỏ (`minor`) giá 1, có `effect`; nút lớn phụ có `skillId` (hành vi có sẵn). */
export const TalentNodeSchema = z.object({
  id: z.string().min(1),
  /** Tên hiển thị (≤ 2 từ, tiếng Việt); 30 nút cũ chưa có. */
  name: z.string().min(1).optional(),
  tier: z.number().int().min(0).max(4),
  kind: z.enum(['major', 'minor']).default('major'),
  cost: z.number().int().min(0),
  /** Nút phải có trước, cùng nhánh. */
  requires: z.array(z.string()).default([]),
  gate: z.object({
    level: z.number().int().min(1),
    /** Cấp mở sớm khi ⭐ của Lối đạt `earlyT4Stars` (chỉ T4, G9). */
    earlyLevel: z.number().int().min(1).optional(),
    /** Nhiệm vụ Thử Luyện phải xong (id trong talentQuests). */
    story: z.string().optional(),
  }),
  /** Khoá nhau: mua nút này thì không mua được các nút này (đối xứng). */
  excludes: z.array(z.string()).optional(),
  effect: TalentEffectSchema.optional(),
  /** Hiệu lực thứ hai của cùng nút (Dược Sĩ · Ống Dài: `range` + `count`); vắng = chỉ `effect`. */
  effect2: TalentEffectSchema.optional(),
  /** Hành vi chiêu có sẵn trong skills.json (nút lớn của hướng phụ); khớp với skills.json ở bước nạp nội dung. */
  skillId: z.string().min(1).optional(),
  /** Chiêu phụ [tạm] của nút lớn phụ (E2-2a): SkillDef như `tiers[4].skill` của Lối; `behavior` = `skillId`, id dạng `tal_<nghề>_<nút>` (không trùng giữa nghề, K-535 L1). */
  skill: TalentSkillSchema.optional(),
  icon: z.string().min(1).optional(),
  /** Tầng tự mở của Lối (cây vòng tròn): chỉ giữ cổng cấp + Thử Luyện của tầng, không mua được, không hiện trên cây (Ben D1). */
  auto: z.boolean().optional(),
  /** Nút cũ (0.9.2 / 0.9.3) mà cờ của nó cho nút này: đọc cờ cũ thành nút mới lúc đọc, không ghi (Ben D3). */
  legacy: z.array(z.string()).optional(),
  /** Dòng tác dụng cho bé ở bảng chi tiết: "<icon> <chữ ngắn>" (≤ 3 dòng, TRAN-PHAI-RING §5). */
  fx: z.array(z.string()).max(3).optional(),
});
export type TalentNode = z.infer<typeof TalentNodeSchema>;

/** `laneId` tuỳ chọn: hướng phụ không gắn Lối cỗ máy. */
/** Loại nhánh của cây vòng tròn (TRAN-PHAI L1): L DÒNG · F HỆ CHIÊU (rẽ) · V VŨ KHÍ · H HỖ TRỢ. Vắng `dir` = cây kiểu cũ (Pháp sư, Xạ thủ tới khi làm lại). */
export const BranchDir = z.enum(['L', 'F', 'V', 'H']);
export type BranchDir = z.infer<typeof BranchDir>;
export const TalentBranchSchema = z.object({
  id: z.string().min(1),
  laneId: z.string().min(1).optional(),
  dir: BranchDir.optional(),
  /** Tên nhánh cho bé ("Lối Khiên", "Vũ khí Kiếm"). */
  label: z.string().min(1).optional(),
  /** VŨ KHÍ: đúng một loại vũ khí (id trong weaponTypes). */
  weapon: z.string().min(1).optional(),
  /** Màu hệ của nhánh HỆ CHIÊU ("kim", "tho"); DÒNG lấy theo Lối. */
  el: z.string().min(1).optional(),
  nodes: z.array(TalentNodeSchema).min(1),
});
export const TalentTreeSchema = z.object({ classId: ClassId, kind: z.enum(['class', 'element']), branches: z.array(TalentBranchSchema),
  /** Thử Luyện phải hiện dù không nút nào gác bằng nó (mốc 40 của cây không có ô T4): vẫn cho điểm. */
  trials: z.array(z.string()).optional() });
export type TalentTree = z.infer<typeof TalentTreeSchema>;

export const TalentsSchema = z
  .object({
    _note: z.string().optional(),
    /** Cờ TALENT_LIVE (G3): tắt = game y như 0.9.0. */
    live: z.boolean().default(false),
    /** Khoá T4 riêng (PD-516, sửa PD-500): false = T4 không mua / không mở sớm, chiêu lớn T4 không vào kho, Lối dùng tối đa T3. Mở lại khi có Giáp Cỗ Máy (0.9.7). */
    t4Live: z.boolean().default(false),
    budget: z.number().int().min(1),
    /** Điểm theo mốc Thử Luyện (E2-1): bật = điểm = max(2 × mốc xong, đã tiêu); tắt = ngân sách `budget` như 0.9.2. Bật cùng 4a. */
    earnLive: z.boolean().default(false),
    trees: z.array(TalentTreeSchema),
  })
  .superRefine((v, ctx) => {
    v.trees.forEach((t, ti) => {
      const nodes = t.branches.flatMap((b) => b.nodes);
      const byId = new Map(nodes.map((n) => [n.id, n]));
      t.branches.forEach((b, bi) =>
        b.nodes.forEach((n, ni) => {
          const ring = b.dir !== undefined;
          const at = (...k: (string | number)[]) => ['trees', ti, 'branches', bi, 'nodes', ni, ...k];
          const bad = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message: `nút ${n.id}: ${message}` });
          if (!ring && n.kind === 'minor' && n.cost !== 1) bad(at('cost'), 'nút nhỏ phải có cost = 1');
          if (ring && !n.auto && n.tier > 0 && (n.cost < 1 || n.cost > 3)) bad(at('cost'), 'cây vòng tròn: giá nút 1 / 2 / 3');
          if (ring && n.auto && n.cost !== 0) bad(at('cost'), 'tầng tự mở phải có cost = 0');
          if (n.kind === 'minor' && n.skillId) bad(at('skillId'), 'nút nhỏ không được đổi cơ chế (skillId)');
          if (n.skill && n.kind === 'minor') bad(at('skill'), 'nút nhỏ không được mang chiêu (skill)');
          if (n.skill && n.skill.behavior !== n.skillId) bad(at('skill', 'behavior'), `skill.behavior (${n.skill.behavior}) phải bằng skillId (${n.skillId ?? 'vắng'})`);
          if (n.skill && n.skill.id !== `tal_${t.classId}_${n.id.replace('.', '_')}`) bad(at('skill', 'id'), `skill.id phải là tal_${t.classId}_${n.id.replace('.', '_')}`);
          // Nút nhỏ nhánh phụ: khoá là của chiêu phụ, theo bảng quy đổi hành vi của nút lớn trong nhánh (fail-loud).
          if (n.kind === 'minor' && n.effect && !b.laneId && !ring) {
            const behavior = b.nodes.find((x) => x.kind === 'major' && x.skillId)?.skillId;
            const p = n.effect.param;
            const ok = p === 'cdr' ? !!behavior && Object.hasOwn(AUX_PARAM_OF, behavior) : !!behavior && !!AUX_PARAM_OF[behavior]?.[p as AuxKey];
            if (!ok) bad(at('effect', 'param'), `khoá ${p} không áp cho chiêu phụ ${behavior ?? '(không có nút lớn)'} (bảng quy đổi nhánh phụ)`);
          }
          // Nút nhỏ của Lối: khoá là LaneParams của chính Lối (không dur / slow / chỉ số nhân vật).
          if (n.kind === 'minor' && n.effect && b.laneId && !(Params.keyof().options as readonly string[]).includes(n.effect.param)) bad(at('effect', 'param'), `khoá ${n.effect.param} không phải tham số Lối`);
          for (const r of n.requires) if (!byId.has(r)) bad(at('requires'), `requires trỏ nút không tồn tại: ${r}`);
          for (const x of n.excludes ?? []) {
            const o = byId.get(x);
            if (!o) bad(at('excludes'), `excludes trỏ nút không tồn tại: ${x}`);
            else if (x === n.id) bad(at('excludes'), 'tự loại chính mình');
            else if (!(o.excludes ?? []).includes(n.id)) bad(at('excludes'), `excludes không đối xứng với ${x}`);
          }
          // Hướng phụ (không laneId) không dùng phần chỉ của Lối: T0 (Lối đang chọn), T4 (khoá tới 0.9.7), mở sớm theo ⭐ Lối.
          if (!b.laneId && (n.tier === 0 || n.tier === 4 || n.gate.earlyLevel !== undefined)) bad(at('tier'), 'nhánh không có laneId nhưng nút có gate của Lối (T0 / T4 / earlyLevel)');
        }),
      );
      // Mỗi Lối chỉ áp 1 nút nhỏ (R2): hai nút nhỏ cùng nhánh có laneId phải loại trừ nhau, nếu không thì nút thứ hai mua được mà vô tác dụng.
      t.branches.forEach((b, bi) => {
        if (!b.laneId || b.dir) return;
        const minors = b.nodes.filter((n) => n.kind === 'minor');
        minors.forEach((a, i) =>
          minors.slice(i + 1).forEach((c) => {
            if (!(a.excludes ?? []).includes(c.id)) ctx.addIssue({ code: 'custom', path: ['trees', ti, 'branches', bi, 'nodes'], message: `Lối ${b.laneId}: hai nút nhỏ ${a.id} và ${c.id} phải loại trừ nhau (mỗi Lối chỉ áp 1 nút nhỏ)` });
          }),
        );
      });
    });
  });
export type TalentsConfig = z.infer<typeof TalentsSchema>;
