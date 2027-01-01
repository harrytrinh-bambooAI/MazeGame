// Cơ chế riêng của vùng (xe mỏ, cửa pha lê, cầu, sương, tường đổi chỗ, gương…) — mỗi cơ chế là 1 module
// tự đăng ký theo loại điểm sinh (spawn kind). World chỉ gọi qua giao diện này → thêm vùng không sửa lõi.
import type { Enemy } from '../enemy';
import type { Hero } from '../hero';
import type { Spawn } from '../level';
import type { Vec } from '../grid';
import type { HeroInput } from '../types';
import type { World } from '../world';
import type { PartyScaleRow } from '../party';

export interface MechGoal {
  tx: number;
  ty: number;
  label: string;
  /** Tới nơi thì bấm E. */
  interact: boolean;
}

/**
 * US-102: luật lõi mà một màn đặc biệt đổi (Giữ Cổng). World chỉ đọc; màn không có module khai luật → `NO_MECH_RULES`,
 * mọi nhánh đều tắt.
 */
export interface MechRules {
  /** Trần số chỗ của màn; thắng `partyCap` của phòng. */
  maxSeats?: number;
  /**
   * Luật ngã riêng. Có trường này thì một bé cũng tự dậy ở điểm an toàn, cả đội ngã không đặt lại màn.
   */
  down?: Partial<Pick<PartyScaleRow, 'downedMs' | 'reviveChannelMs' | 'reviveHpPct' | 'riseHpPct'>>;
  /** `atk` của quái là phần nghìn máu tối đa của bé bị đánh; giáp không giảm, khiên và nghề vẫn giảm. */
  atkPermille?: boolean;
  /** Tinh anh không có khiên bất tử và đòn chí tử. */
  noEliteLive?: boolean;
  /** Hạ quái không cho EXP / vàng / đồ, không rơi vật bổ trợ. */
  noKillReward?: boolean;
  /** Bé rời hẳn thì phần VỀ SAU tính theo số bé còn lại, không đợi cờ app `partyEase`. */
  partyEase?: boolean;
  /** Gửi máu tối đa của quái trong ảnh mạng cả khi không có bảng sức quái. */
  sendMaxHp?: boolean;
}

export const NO_MECH_RULES: Readonly<MechRules> = Object.freeze({});

export interface MechanismInstance {
  /**
   * Gọi cho từng quái còn sống, TRƯỚC phép cho ngủ; true = module đã lái con này trong bước. Chỉ màn có module này mới gọi.
   */
  enemyDrive?(w: World, e: Enemy, dt: number): boolean;
  /**
   * Mỗi bước mô phỏng (sau khi MỌI anh hùng đã hành động). Đội nhiều anh hùng: module tự duyệt `w.heroes` theo thứ tự chỗ.
   */
  update?(w: World, dt: number): void;
  /** Máy khách (không chạy `update`), mỗi khung sau khi áp ảnh mạng: dựng lại trạng thái cho chỉ dẫn (`goals`). Không được đổi màn. */
  netRefresh?(w: World): void;
  /** Bấm E gần vật của cơ chế (`h` = bé bấm; `near` đã tính theo vị trí bé); trả về true nếu đã xử lý. */
  interact?(w: World, near: (s: Spawn) => boolean, h: Hero): boolean;
  /** Vật tương tác được đang ở gần bé `h` (HUD "Nhấn E"). */
  nearby?(w: World, near: (s: Spawn) => boolean, h: Hero): { kind: string; spawn: Spawn } | null;
  /** Ô tường tạm thời (sẽ mở lại) — bot coi như đi được và chờ. */
  softWall?(tx: number, ty: number): boolean;
  /** Hệ số tốc độ của anh hùng tại ô (bùn 0,55…); 1 = bình thường. */
  speedMul?(tx: number, ty: number): number;
  /** Hệ số bán kính nhìn của bé `h` (sương 0,6…); 1 = bình thường. Sim lấy HỢP tầm nhìn của cả đội. */
  visionMul?(w: World, h: Hero): number;
  /** Việc người chơi cần làm để mở đường (gợi ý G mức 2–3, bot). Chỉ trả việc còn ý nghĩa. */
  goals?(w: World): MechGoal[];
  /** Vận tốc (px/s) kéo anh hùng `h` (băng chuyền…); null = không. */
  heroPush?(w: World, h: Hero): Vec | null;
  /** Va chạm riêng của anh hùng `h` (đường nhiều lớp, tầng theo từng bé): true/false = ghi đè ô (tx,ty); undefined = theo lưới. */
  heroSolid?(w: World, tx: number, ty: number, h: Hero): boolean | undefined;
  /** Tầng của anh hùng `h` (0 dưới, 1 trên cầu) — view vẽ anh hùng trên mặt cầu. */
  heroLayer?(w: World, h: Hero): number;
  /** Anh hùng `h` đang ở chỗ đòn quái/bẫy tầng dưới không với tới (mặt cầu tầng trên). */
  heroSafe?(w: World, h: Hero): boolean;
  /** Điểm neo nhiệm vụ vừa bật tại p (Thành Cổ: giữ tường quanh đó mở). */
  onAnchor?(w: World, p: Vec): void;
  /** Anh hùng hồi sinh ở trạm / đứng dậy / nối lại. `h` vắng = cả đội (đặt lại màn). */
  onRespawn?(w: World, h?: Hero): void;
  /**
   * Cơ chế tự lái anh hùng `h` thay cho di chuyển/đánh thường trong bước này (xe mỏ tốc hành); true = đã xử lý.
   * Chỉ màn có cơ chế này mới gọi → màn cũ không đổi một bit.
   */
  heroDrive?(w: World, h: Hero, input: HeroInput, dt: number): boolean;
  /** Màn sáng toàn bộ (không sương tối), vd đường xe mỏ chạy nhanh cần thấy đá phía trước. */
  lightAll?: boolean;
  /** G1: chỗ `seat` đổi sang bé khác → bỏ trạng thái cơ chế đang giữ theo chỗ (trạng thái đặt lại qua `onRespawn` thì khỏi). */
  forgetSeat?(seat: number): void;
  snapshot?(): unknown;
  restore?(w: World, data: unknown): void;
}

export interface MechanismModule {
  id: string;
  /** Loại điểm sinh mà module quản lý. */
  kinds: readonly string[];
  /** Luật lõi của màn có điểm sinh thuộc module này. */
  rules?: Readonly<MechRules>;
  create(w: World, spawns: Spawn[]): MechanismInstance;
}

const MODULES = new Map<string, MechanismModule>();
const BY_KIND = new Map<string, MechanismModule>();

export function registerMechanism(m: MechanismModule) {
  MODULES.set(m.id, m);
  for (const k of m.kinds) BY_KIND.set(k, m);
}

export function mechanismForKind(kind: string): MechanismModule | undefined {
  return BY_KIND.get(kind);
}

/** Gộp luật lõi của mọi module có mặt trong màn. */
export function mechanismRules(spawns: readonly Spawn[]): Readonly<MechRules> {
  let out: MechRules | null = null;
  for (const s of spawns) {
    const r = BY_KIND.get(s.kind)?.rules;
    if (r) out = Object.assign(out ?? {}, r);
  }
  return out ?? NO_MECH_RULES;
}

export function mechanismModules(): MechanismModule[] {
  return [...MODULES.values()];
}
