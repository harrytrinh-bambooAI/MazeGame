// Lớp vẽ cho cơ chế vùng: mỗi module cơ chế (src/sim/mechanisms) có thể đăng ký 1 view cùng id.
// Thiếu view → cơ chế vẫn chạy (vẽ tạm bằng hình khối do view mặc định của module tự lo).
import type Phaser from 'phaser';
import type { MechanismInstance } from '@/sim/mechanisms';
import type { SimEvent } from '@/sim/types';
import type { World } from '@/sim/world';

export interface MechView {
  update(alpha: number, now: number): void;
  onEvent?(ev: SimEvent): void;
  /** Trạng thái hình cho hook test (`mapDump`) — tùy chọn. */
  state?(): Record<string, unknown>;
}

export type MechViewFactory = (scene: Phaser.Scene, world: World, inst: MechanismInstance) => MechView;

const VIEWS = new Map<string, MechViewFactory>();

export function registerMechView(id: string, f: MechViewFactory) {
  VIEWS.set(id, f);
}

export function createMechViews(scene: Phaser.Scene, world: World): MechView[] {
  return world.mechs.flatMap((m) => {
    const f = VIEWS.get(m.id);
    return f ? [f(scene, world, m.inst)] : [];
  });
}
