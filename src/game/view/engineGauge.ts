// Đồng hồ cỗ máy cạnh chân dung (US-091-13, SPEC-091 mục 5): TÍCH = chấm lớp trên quái bé vừa đánh trúng gần nhất (DQ-3), LAN = ↗×N của chuỗi mới nhất, kèm ⭐.
// Thuần: nhận số, trả mô hình; HudScene chỉ vẽ. Cờ TALENT_LIVE tắt / bé không có Lối / cỗ máy tắt cả ván → null (đồng hồ ẩn).
import type { ClassId, Content } from '@/content';
import { talentLive } from '@/domain/character/talents';
import { engineLoadoutOf } from '@/sim/engines/lanes';

export interface GaugeModel {
  laneId: string;
  name: string;
  el: 'kim' | 'set' | 'tv';
  kind: 'stack' | 'chain';
  /** Ngưỡng nổ (TÍCH) hoặc số nhảy tối đa (LAN) theo dữ liệu. */
  max: number;
  layers: number;
  jumps: number;
  stars: number;
  /** Tên đọc cho người dùng và test. */
  label: string;
}
const EL: Record<string, GaugeModel['el']> = { kim: 'kim', set: 'set', thucvat: 'tv' };

export interface GaugeInput {
  classId: ClassId;
  flags: Readonly<Record<string, true>>;
  seat: number;
  /** Lớp TÍCH theo quái (`world.engines.stacks`); null khi cỗ máy tắt. */
  stacks: ReadonlyMap<number, number[]> | null;
  lastHitUid: number;
  jumps: number;
  /** Số lần tung chiêu đã đếm của Lối CHUỖI (K-260101-431). */
  casts?: number;
  /** Cỗ máy tắt cả ván (máy cũ trong phòng, cờ tắt) → ẩn. */
  engineOn: boolean;
}

export function gaugeModel(content: Content, g: GaugeInput): GaugeModel | null {
  if (!g.engineOn || !talentLive(content)) return null;
  // Cùng nguồn số với sim (kể cả nút nhỏ Nổ Sớm / Nhảy Thêm): lấy từ engineLoadoutOf.
  const ld = engineLoadoutOf(content, g.classId, g.flags);
  const lane = ld && content.engines.lanes.find((l) => l.id === ld.id);
  if (!ld || !lane) return null;
  const stars = ld.s;
  const params = ld.params as Record<string, number | undefined>;
  const kind = lane.engine === 'spread' ? 'chain' : 'stack';
  const max = Math.max(0, Math.round((kind === 'chain' ? params['jumps'] : params['threshold']) ?? 0));
  const chain = lane.engine === 'chain';
  const layers = kind === 'stack' ? Math.min(max, (chain ? g.casts : g.stacks?.get(g.lastHitUid)?.[g.seat]) ?? 0) : 0;
  const jumps = kind === 'chain' ? Math.max(0, g.jumps) : 0;
  const label = kind === 'stack' ? `Cỗ máy ${lane.name}: ${layers} trên ${max} ${chain ? 'lần tung chiêu' : 'lớp'}, ${stars} sao` : `Cỗ máy ${lane.name}: nhảy ${jumps} lần, ${stars} sao`;
  return { laneId: lane.id, name: lane.name, el: EL[lane.element] ?? 'kim', kind, max, layers, jumps, stars, label };
}

/** LAN hiện "↗×99+" khi quá lớn. */
export const jumpsText = (n: number) => `↗×${n > 99 ? '99+' : n}`;
