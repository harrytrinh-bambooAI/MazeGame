// Vùng 4 · Thành Cổ Bánh Răng: tường đổi chỗ theo nhịp (Docs/product/M4-REGIONS.md mục 4).
// Chu kỳ 8 s: mở 0–4 s · BÁO TRƯỚC 4–5 s (tường nhấp nháy, vẫn đi qua được) · đóng 5–8 s. Không đóng khi còn người/quái đứng trên ô.
// Luôn mở lại nên màn giải được; nhóm có `data.phase` lệch pha để các tường không cùng đóng.
import { Tile } from '../grid';
import { center, type World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const GEAR_ID = 'gear';
export const GEAR_CYCLE = { openMs: 4000, warnMs: 1000, closedMs: 3000 };
/** US-M4GEAR-08: đoạn tường vừa đổi chỗ chớp vàng trên bản đồ nhỏ trong 2,0 s (M4-DESIGN-NOTES GEAR-08). */
export const GEAR_FLASH_MS = 2000;
const TOTAL = GEAR_CYCLE.openMs + GEAR_CYCLE.warnMs + GEAR_CYCLE.closedMs;

export type GearPhase = 'open' | 'warn' | 'closed';
export const gearPhase = (t: number, phase: number): GearPhase => {
  const m = (((t + phase) % TOTAL) + TOTAL) % TOTAL;
  return m < GEAR_CYCLE.openMs ? 'open' : m < GEAR_CYCLE.openMs + GEAR_CYCLE.warnMs ? 'warn' : 'closed';
};

export interface GearInstance extends MechanismInstance {
  walls: { tx: number; ty: number; phase: number; closed: boolean; anchored?: boolean; /** Giờ sim hết chớp vàng trên bản đồ nhỏ (US-M4GEAR-08). */ flashUntil?: number }[];
  phaseAt(w: World, i: number): GearPhase;
}

registerMechanism({
  id: GEAR_ID,
  kinds: ['gwall'],
  create(_w: World, spawns): GearInstance {
    const walls: GearInstance['walls'] = spawns.map((s) => ({ tx: s.tx, ty: s.ty, phase: Number(s.data?.phase ?? 0), closed: false }));
    return {
      walls,
      phaseAt: (world: World, i: number) => gearPhase(world.time, walls[i]!.phase),
      update(world: World) {
        let changed = false;
        walls.forEach((c, i) => {
          const want = !c.anchored && gearPhase(world.time, c.phase) === 'closed';
          if (want === c.closed) return;
          if (want) {
            const x = center(c);
            const busy =
              world.heroes.some((h) => Math.hypot(h.pos.x - x.x, h.pos.y - x.y) < 56) ||
              world.enemies.some((e) => e.alive && Math.hypot(e.pos.x - x.x, e.pos.y - x.y) < 48) ||
              (world.cart && Math.hypot(world.cart.pos.x - x.x, world.cart.pos.y - x.y) < 56);
            if (busy) return;
          }
          c.closed = want;
          world.grid.set(c.tx, c.ty, want ? Tile.Wall : Tile.Floor);
          changed = true;
          // US-M4GEAR-08: báo "tường đổi chỗ xong" cho bản đồ nhỏ (chỉ phát sự kiện, không dùng rng, không đổi trạng thái chơi).
          c.flashUntil = world.time + GEAR_FLASH_MS;
          world.emit({ type: 'wallShift', tx: c.tx, ty: c.ty, closed: want, untilMs: c.flashUntil });
          void i;
        });
        if (changed) {
          world.refreshFlow(true);
          world.vision.bakeStatic();
        }
      },
      softWall: (tx: number, ty: number) => walls.some((c) => c.tx === tx && c.ty === ty && !c.anchored),
      onAnchor(_world: World, p) {
        // Điểm neo giữ các đoạn tường trong bán kính 5 ô luôn mở (bible MQ07-02: "điểm neo giữ một lối an toàn").
        for (const c of walls) if (Math.hypot(center(c).x - p.x, center(c).y - p.y) <= 5 * 64) c.anchored = true;
      },
      snapshot: () => null,
      restore: () => {},
    };
  },
});
