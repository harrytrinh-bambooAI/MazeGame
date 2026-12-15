// Thành Cổ phần hình S4-b+c (thuần, không Phaser — test được): hình vật cơ chế theo phong cách đồng #D08A4E + bánh răng.
// - US-M4GEAR-06: hộp đẩy được, công tắc sàn nhấn/nhả, cửa ngõ cụt đóng/mở.
// - US-M4GEAR-21: cơ cấu tắt bẫy (công tắc sàn + cần gạt), bẫy đã tắt mờ đi.
// - US-M4GEAR-20: cổng cần giữ + mũi tên hướng đợt quái sắp ra + chấm đếm đợt (icon, không chữ).
// - US-M4GEAR-19: Hiệp Sĩ Máy đứng gác ở làng (hình vẽ khi chưa có atlas npc_knight).
// Mọi hình TĨNH theo trạng thái (không lóe / nhấp nháy) → giảm chuyển động không cần nhánh riêng.

export const GEAR_PAL = {
  bronze: 0xd08a4e,
  bronzeDark: 0x8a5a30,
  outline: 0x3a2614,
  steel: 0x3e4656,
  steelLight: 0x8c97ad,
  red: 0xff4d2e,
  orange: 0xff7a1a,
  lime: 0x9bff3c,
  cyan: 0x2de2ff,
  idle: 0x4a4f5e,
} as const;

/** Bẫy đã tắt (cơ cấu xong): vẽ mờ, tĩnh. */
export const TRAP_OFF_ALPHA = 0.35;

export type Shape =
  | { k: 'rect'; x: number; y: number; w: number; h: number; color: number; alpha?: number; r?: number }
  | { k: 'circle'; x: number; y: number; r: number; color: number; alpha?: number }
  | { k: 'ring'; x: number; y: number; r: number; w: number; color: number; alpha?: number }
  | { k: 'line'; x1: number; y1: number; x2: number; y2: number; w: number; color: number; alpha?: number }
  | { k: 'poly'; pts: number[]; color: number; alpha?: number };

/** Bánh răng: đa giác răng cưa quanh (cx, cy). */
export function gearPoly(cx: number, cy: number, rOut: number, rIn: number, teeth: number, color: number, alpha = 1): Shape {
  const pts: number[] = [];
  const n = teeth * 4;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = i % 4 < 2 ? rOut : rIn;
    pts.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  return { k: 'poly', pts, color, alpha };
}

const gearIcon = (cx: number, cy: number, r: number, color: number, hub: number, alpha = 1): Shape[] => [
  gearPoly(cx, cy, r, r * 0.72, 8, color, alpha),
  { k: 'circle', x: cx, y: cy, r: r * 0.35, color: hub, alpha },
];

/** Hộp đẩy được (tâm x, y): thùng đồng, nẹp chéo, đinh tán 4 góc, bánh răng giữa. */
export function crateShapes(x: number, y: number): Shape[] {
  const P = GEAR_PAL;
  const s = 20;
  return [
    { k: 'rect', x: x - s + 2, y: y - s + 4, w: s * 2, h: s * 2, color: 0x000000, alpha: 0.25, r: 4 }, // bóng
    { k: 'rect', x: x - s, y: y - s, w: s * 2, h: s * 2, color: P.bronze, r: 4 },
    { k: 'rect', x: x - s + 5, y: y - s + 5, w: s * 2 - 10, h: s * 2 - 10, color: P.bronzeDark, r: 2 },
    ...[-1, 1].flatMap((dx) => [-1, 1].map((dy): Shape => ({ k: 'circle', x: x + dx * (s - 4), y: y + dy * (s - 4), r: 2.5, color: P.outline }))),
    ...gearIcon(x, y, 10, P.bronze, P.outline),
  ];
}

/** Công tắc sàn (tâm ô): nhả = tấm đồng nổi + đèn cam; nhấn = tấm lún xuống ngang sàn + đèn lime. */
export function plateShapes(x: number, y: number, pressed: boolean): Shape[] {
  const P = GEAR_PAL;
  const lift = pressed ? 0 : 4;
  return [
    { k: 'rect', x: x - 22, y: y - 22, w: 44, h: 44, color: P.steel, r: 6 },
    ...(pressed ? [] : [{ k: 'rect', x: x - 16, y: y - 12, w: 32, h: 30, color: 0x000000, alpha: 0.3, r: 4 } as Shape]),
    { k: 'rect', x: x - 16, y: y - 16 - lift, w: 32, h: 32, color: pressed ? P.bronzeDark : P.bronze, r: 4 },
    ...gearIcon(x, y - lift, 9, pressed ? P.bronze : P.bronzeDark, P.outline),
    { k: 'circle', x: x + 15, y: y - 17, r: 4, color: pressed ? P.lime : P.orange },
  ];
}

/**
 * Cửa ngõ cụt (tâm ô). `across` = hướng lối đi chạy qua cửa ('h' = lối ngang → song cửa dọc).
 * Đóng: khung thép + 3 song đồng + khóa bánh răng viền cam. Mở: chỉ còn 2 trụ hai bên + đèn lime (đi qua được).
 */
export function doorShapes(x: number, y: number, open: boolean, across: 'h' | 'v'): Shape[] {
  const P = GEAR_PAL;
  const h = across === 'h';
  // Trụ hai bên (sát tường): lối ngang → trụ trên/dưới; lối dọc → trụ trái/phải.
  const posts: Shape[] = h
    ? [
        { k: 'rect', x: x - 22, y: y - 26, w: 44, h: 7, color: P.steel, r: 2 },
        { k: 'rect', x: x - 22, y: y + 19, w: 44, h: 7, color: P.steel, r: 2 },
      ]
    : [
        { k: 'rect', x: x - 26, y: y - 22, w: 7, h: 44, color: P.steel, r: 2 },
        { k: 'rect', x: x + 19, y: y - 22, w: 7, h: 44, color: P.steel, r: 2 },
      ];
  if (open) return [...posts, { k: 'circle', x: h ? x : x - 22, y: h ? y - 22 : y, r: 3, color: P.lime }];
  const bars: Shape[] = [-12, 0, 12].map((o) =>
    h ? { k: 'line', x1: x + o, y1: y - 20, x2: x + o, y2: y + 20, w: 6, color: P.bronze } : { k: 'line', x1: x - 20, y1: y + o, x2: x + 20, y2: y + o, w: 6, color: P.bronze },
  );
  return [
    { k: 'rect', x: x - 24, y: y - 24, w: 48, h: 48, color: P.outline, alpha: 0.85, r: 3 },
    ...posts,
    ...bars,
    { k: 'ring', x, y, r: 11, w: 3, color: P.orange },
    ...gearIcon(x, y, 9, P.bronze, P.outline),
  ];
}

/** Cơ cấu tắt bẫy (tâm ô): `switch` = nút sàn đỏ nổi → lime lún; `lever` = cần gạt nghiêng trái đỏ → nghiêng phải lime. */
export function trapMechShapes(x: number, y: number, mark: 'switch' | 'lever', done: boolean): Shape[] {
  const P = GEAR_PAL;
  const c = done ? P.lime : P.red;
  if (mark === 'switch') {
    return [
      { k: 'circle', x, y, r: 20, color: P.steel },
      { k: 'ring', x, y, r: 20, w: 3, color: P.bronze },
      ...(done ? [] : [{ k: 'circle', x, y: y + 3, r: 12, color: 0x000000, alpha: 0.3 } as Shape]),
      { k: 'circle', x, y: y - (done ? 0 : 4), r: 12, color: c },
      ...gearIcon(x, y - (done ? 0 : 4), 6, P.bronze, P.outline),
    ];
  }
  const tip = done ? { x: x + 14, y: y - 16 } : { x: x - 14, y: y - 16 };
  return [
    { k: 'rect', x: x - 16, y: y + 2, w: 32, h: 12, color: P.steel, r: 3 },
    ...gearIcon(x, y + 8, 7, P.bronze, P.outline),
    { k: 'line', x1: x, y1: y + 8, x2: tip.x, y2: tip.y, w: 5, color: P.bronze },
    { k: 'circle', x: tip.x, y: tip.y, r: 6, color: c },
  ];
}

/** Cổng cần giữ (tâm ô): khung vòm đồng + bánh răng trên đỉnh (cổng đã tới → đèn lime). */
export function gateShapes(x: number, y: number, reached: boolean): Shape[] {
  const P = GEAR_PAL;
  return [
    { k: 'rect', x: x - 24, y: y - 20, w: 8, h: 40, color: P.bronze, r: 2 },
    { k: 'rect', x: x + 16, y: y - 20, w: 8, h: 40, color: P.bronze, r: 2 },
    { k: 'rect', x: x - 26, y: y - 26, w: 52, h: 9, color: P.bronzeDark, r: 3 },
    ...gearIcon(x, y - 22, 9, P.bronze, reached ? P.lime : P.outline),
  ];
}

export interface WaveSpawn {
  id: string;
  tx: number;
  ty: number;
  wave: number;
  questId?: string | undefined;
}

export interface WaveStatus {
  total: number;
  /** Số đợt đã hạ hết. */
  cleared: number;
  /** Đợt đang có quái trên sân (null = chưa ra / đã xong). */
  current: number | null;
  /** Đợt sắp ra kế tiếp (null = không còn). */
  next: number | null;
  /** Ô lối vào của đợt sắp ra (không trùng). */
  nextCells: { tx: number; ty: number }[];
}

/** Trạng thái đợt của một nhóm quái giữ cổng: suy từ quái đã hạ (`done`) và quái đang sống (`alive` = spawnId). */
export function waveStatus(spawns: readonly WaveSpawn[], done: ReadonlySet<string>, alive: ReadonlySet<string>): WaveStatus {
  const waves = [...new Set(spawns.map((s) => s.wave))].sort((a, b) => a - b);
  const left = (w: number) => spawns.filter((s) => s.wave === w && !done.has(s.id));
  const cleared = waves.filter((w) => left(w).length === 0).length;
  const current = waves.find((w) => left(w).some((s) => alive.has(s.id))) ?? null;
  const next = waves.find((w) => (current === null || w > current) && left(w).length > 0 && !left(w).some((s) => alive.has(s.id))) ?? null;
  const nextCells: { tx: number; ty: number }[] = [];
  if (next !== null) for (const s of left(next)) if (!nextCells.some((c) => c.tx === s.tx && c.ty === s.ty)) nextCells.push({ tx: s.tx, ty: s.ty });
  return { total: waves.length, cleared, current, next, nextCells };
}

/** Mũi tên cam tĩnh đặt ở lối vào, chỉ về phía cổng (hướng đợt quái sắp kéo tới). */
export function waveArrow(from: { x: number; y: number }, to: { x: number; y: number }): Shape[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const nx = -uy;
  const ny = ux;
  const tail = { x: from.x - ux * 16, y: from.y - uy * 16 };
  const head = { x: from.x + ux * 18, y: from.y + uy * 18 };
  const base = { x: from.x + ux * 4, y: from.y + uy * 4 };
  return [
    { k: 'line', x1: tail.x, y1: tail.y, x2: base.x, y2: base.y, w: 8, color: GEAR_PAL.orange, alpha: 0.9 },
    { k: 'poly', pts: [head.x, head.y, base.x + nx * 13, base.y + ny * 13, base.x - nx * 13, base.y - ny * 13], color: GEAR_PAL.orange, alpha: 0.95 },
  ];
}

/** Chấm đếm đợt trên cổng: đã hạ = lime, đang đánh = đỏ, chưa ra = xám (icon, không chữ). */
export function wavePips(x: number, y: number, st: Pick<WaveStatus, 'total' | 'cleared' | 'current'>): Shape[] {
  const out: Shape[] = [];
  const gap = 14;
  const x0 = x - ((st.total - 1) * gap) / 2;
  for (let i = 0; i < st.total; i++) {
    const w = i + 1;
    const color = i < st.cleared ? GEAR_PAL.lime : st.current === w ? GEAR_PAL.red : GEAR_PAL.idle;
    out.push({ k: 'circle', x: x0 + i * gap, y, r: 6, color: GEAR_PAL.outline }, { k: 'circle', x: x0 + i * gap, y, r: 4.5, color });
  }
  return out;
}

/** Hiệp Sĩ Máy đã thanh tẩy đứng gác ở làng (gốc = chân, tâm ô): giáp đồng, bánh răng ngực, mắt cyan, kiếm cắm đất. */
export function knightNpcShapes(x: number, y: number): Shape[] {
  const P = GEAR_PAL;
  const top = y - 48;
  return [
    { k: 'rect', x: x - 14, y: y - 4, w: 28, h: 6, color: 0x000000, alpha: 0.25, r: 3 }, // bóng
    { k: 'rect', x: x - 10, y: top + 30, w: 8, h: 18, color: P.steel, r: 2 },
    { k: 'rect', x: x + 2, y: top + 30, w: 8, h: 18, color: P.steel, r: 2 },
    { k: 'rect', x: x - 14, y: top + 12, w: 28, h: 22, color: P.bronze, r: 4 },
    { k: 'rect', x: x - 18, y: top + 12, w: 7, h: 9, color: P.bronzeDark, r: 2 },
    { k: 'rect', x: x + 11, y: top + 12, w: 7, h: 9, color: P.bronzeDark, r: 2 },
    ...gearIcon(x, top + 22, 6, P.bronzeDark, P.cyan),
    { k: 'rect', x: x - 9, y: top, w: 18, h: 14, color: P.bronze, r: 4 },
    { k: 'rect', x: x - 7, y: top + 5, w: 14, h: 3, color: P.cyan },
    // Kiếm cắm đất bên phải: chuôi đồng, lưỡi thép.
    { k: 'line', x1: x + 22, y1: top + 14, x2: x + 22, y2: y, w: 4, color: P.steelLight },
    { k: 'line', x1: x + 16, y1: top + 16, x2: x + 28, y2: top + 16, w: 4, color: P.bronze },
  ];
}

/** Hướng lối đi qua ô cửa: tường hai bên trái/phải → lối dọc ('v'); còn lại → lối ngang ('h'). */
export function doorAcross(isWall: (tx: number, ty: number) => boolean, tx: number, ty: number): 'h' | 'v' {
  return isWall(tx - 1, ty) && isWall(tx + 1, ty) ? 'v' : 'h';
}

interface QuestSpawnLike {
  id: string;
  kind: string;
  tx: number;
  ty: number;
  questId?: string | undefined;
  data?: Record<string, unknown> | undefined;
}

export interface GearQuestLayout {
  /** Cơ cấu tắt bẫy (beacon mark switch/lever): đã làm = nhấn/gạt. */
  mechs: { id: string; tx: number; ty: number; mark: 'switch' | 'lever'; done: boolean }[];
  /** Cổng cần giữ (beacon mark gate) + đợt quái của nhóm gần nhất. */
  gates: { id: string; tx: number; ty: number; reached: boolean; waves: WaveStatus | null }[];
}

/** Bố cục vật nhiệm vụ Thành Cổ từ trạng thái sim (chỉ đọc): cơ cấu bẫy, cổng, đợt quái theo cổng gần nhất. */
export function gearQuestLayout(objs: readonly QuestSpawnLike[], done: ReadonlySet<string>, waveSpawns: readonly QuestSpawnLike[], alive: ReadonlySet<string>): GearQuestLayout {
  const beacons = objs.filter((o) => o.kind === 'beacon');
  const mechs = beacons
    .filter((o) => o.data?.mark === 'switch' || o.data?.mark === 'lever')
    .map((o) => ({ id: o.id, tx: o.tx, ty: o.ty, mark: o.data!.mark as 'switch' | 'lever', done: done.has(o.id) }));
  const gateObjs = beacons.filter((o) => o.data?.mark === 'gate');
  // Mỗi nhóm quái (questId) gắn với cổng gần quái đầu tiên của nhóm nhất.
  const byGate = new Map<string, WaveSpawn[]>();
  const groups = new Map<string, QuestSpawnLike[]>();
  for (const s of waveSpawns) groups.set(s.questId ?? '', [...(groups.get(s.questId ?? '') ?? []), s]);
  for (const list of groups.values()) {
    const a = list[0]!;
    let best: QuestSpawnLike | null = null;
    for (const g of gateObjs) if (!best || Math.hypot(g.tx - a.tx, g.ty - a.ty) < Math.hypot(best.tx - a.tx, best.ty - a.ty)) best = g;
    if (!best) continue;
    byGate.set(best.id, [...(byGate.get(best.id) ?? []), ...list.map((s) => ({ id: s.id, tx: s.tx, ty: s.ty, wave: Number(s.data?.wave ?? 1), questId: s.questId }))]);
  }
  const gates = gateObjs.map((g) => {
    const ws = byGate.get(g.id);
    return { id: g.id, tx: g.tx, ty: g.ty, reached: done.has(g.id), waves: ws ? waveStatus(ws, done, alive) : null };
  });
  return { mechs, gates };
}

/**
 * BUG-H-13: dấu "!" nhiệm vụ (icons_core/quest_marker 64×64, LevelView) đặt giữa ô cơ cấu tắt bẫy
 * che mất màu đỏ/lime của công tắc/cần. Ô có cơ cấu (mark switch/lever): "!" thu nhỏ, lệch góc trên-phải
 * (ngoài vùng màu trạng thái, kể cả khi nhấp nhô 8 px) và tô ĐỎ theo trạng thái "chưa gạt".
 * Beacon khác giữ dấu cyan chuẩn giữa ô.
 */
export const QUEST_MARKER_PX = 64;
export const QUEST_MARKER_BOB = 8;
export interface QuestMarkerLook {
  dx: number;
  dy: number;
  scale: number;
  tint: number;
}
export function questMarkerLook(mark: unknown): QuestMarkerLook {
  if (mark === 'switch' || mark === 'lever') return { dx: 24, dy: -36, scale: 0.4, tint: GEAR_PAL.red };
  return { dx: 0, dy: 0, scale: 1, tint: GEAR_PAL.cyan };
}

/** Biên độ nhấp nhô dấu nhiệm vụ: giảm chuyển động → 0 (đứng yên). */
export const questMarkerBob = (reduceMotion: boolean, amp = QUEST_MARKER_BOB): number => (reduceMotion ? 0 : amp);

/** Tập id quái đợt đã cũ? So cả số lượng lẫn từng id (O(n), không cấp phát) — đổi danh sách cùng cỡ vẫn bắt được. */
export function waveIdsStale(cur: ReadonlySet<string>, waveSpawns: readonly { id: string }[]): boolean {
  if (cur.size !== waveSpawns.length) return true;
  for (const s of waveSpawns) if (!cur.has(s.id)) return true;
  return false;
}

/**
 * Khóa rẻ cho GearView.drawQuest (Ben): chỉ đọc cờ xong của beacon/quái đợt + quái đợt còn sống,
 * không dựng Set toàn bộ quái hay JSON.stringify mỗi khung. Đổi khóa ⇔ cần vẽ lại.
 */
export function gearQuestKey(
  objs: readonly { id: string; kind: string }[],
  done: ReadonlySet<string>,
  waveSpawns: readonly { id: string }[],
  enemies: readonly { alive: boolean; spawnId: string }[],
  waveIds: ReadonlySet<string>,
): string {
  let k = '';
  for (const o of objs) if (o.kind === 'beacon') k += done.has(o.id) ? '1' : '0';
  k += '|';
  for (const s of waveSpawns) k += done.has(s.id) ? '1' : '0';
  k += '|';
  for (const e of enemies) if (e.alive && waveIds.has(e.spawnId)) k += `${e.spawnId},`;
  return k;
}
