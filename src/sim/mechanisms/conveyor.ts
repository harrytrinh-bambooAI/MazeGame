// Vùng 4 · Thành Cổ: băng chuyền đẩy nhân vật theo mũi tên (Docs/product/M4-REGIONS.md mục 4); đi ngược được nhưng chậm.
import { Grid } from '../grid';
import type { World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const CONVEYOR_ID = 'conveyor';
export const CONVEYOR_SPEED = 70;

export interface ConveyorInstance extends MechanismInstance {
  belts: Map<number, { dx: number; dy: number }>;
}

registerMechanism({
  id: CONVEYOR_ID,
  kinds: ['conveyor'],
  create(w: World, spawns): ConveyorInstance {
    const belts = new Map(spawns.map((s) => [s.ty * w.grid.w + s.tx, { dx: Number(s.data?.dx ?? 1), dy: Number(s.data?.dy ?? 0) }]));
    return {
      belts,
      heroPush(world: World, h) {
        const b = belts.get(Grid.tileOf(h.pos.y) * world.grid.w + Grid.tileOf(h.pos.x));
        return b ? { x: b.dx * CONVEYOR_SPEED, y: b.dy * CONVEYOR_SPEED } : null;
      },
      snapshot: () => null,
      restore: () => {},
    };
  },
});
