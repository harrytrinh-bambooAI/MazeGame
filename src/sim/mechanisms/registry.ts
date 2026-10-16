// Cơ chế riêng của vùng (xe mỏ, cửa pha lê, cầu, sương, tường đổi chỗ, gương…) — mỗi cơ chế là 1 module
// tự đăng ký theo loại điểm sinh (spawn kind). World chỉ gọi qua giao diện này → thêm vùng không sửa lõi.
import type { Spawn } from '../level';
import type { World } from '../world';

export interface MechGoal {
  tx: number;
  ty: number;
  label: string;
  /** Tới nơi thì bấm E. */
  interact: boolean;
}

export interface MechanismInstance {
  /** Mỗi bước mô phỏng (sau khi anh hùng di chuyển). */
  update?(w: World, dt: number): void;
  /** Bấm E gần vật của cơ chế; trả về true nếu đã xử lý. */
  interact?(w: World, near: (s: Spawn) => boolean): boolean;
  /** Vật tương tác được đang ở gần (HUD "Nhấn E"). */
  nearby?(w: World, near: (s: Spawn) => boolean): { kind: string; spawn: Spawn } | null;
  /** Hệ số tốc độ của anh hùng tại ô (bùn 0,55…); 1 = bình thường. */
  speedMul?(tx: number, ty: number): number;
  /** Hệ số bán kính nhìn (sương 0,6…); 1 = bình thường. */
  visionMul?(w: World): number;
  /** Việc người chơi cần làm để mở đường (gợi ý G mức 2–3, bot). Chỉ trả việc còn ý nghĩa. */
  goals?(w: World): MechGoal[];
  /** Anh hùng hồi sinh ở trạm. */
  onRespawn?(w: World): void;
  snapshot?(): unknown;
  restore?(w: World, data: unknown): void;
}

export interface MechanismModule {
  id: string;
  /** Loại điểm sinh mà module quản lý. */
  kinds: readonly string[];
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

export function mechanismModules(): MechanismModule[] {
  return [...MODULES.values()];
}
