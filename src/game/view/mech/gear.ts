// Vẽ tường đổi chỗ: khối đồng khi đóng, viền cam nhấp nháy khi báo trước.
import { TILE } from '@/sim/grid';
import { GEAR_ID, gearPhase } from '@/sim/mechanisms/gear';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

registerMechView(GEAR_ID, (scene, world) => {
  const g = scene.add.graphics().setDepth(6);
  const walls = world.level.spawns.filter((s) => s.kind === 'gwall');
  const F = new MechFrames(scene, world);
  // Khối tường trượt / ray nền / khung đích (art vùng) — thiếu thì vẽ khối đồng.
  const imgs = walls.map((s) => F.img('shift_rail', s.tx * TILE + TILE / 2, s.ty * TILE + TILE / 2, 5));
  return {
    update(_a: number, now: number) {
      g.clear();
      for (const [i, s] of walls.entries()) {
        const ph = gearPhase(world.time, Number(s.data?.phase ?? 0));
        const x = s.tx * TILE;
        const y = s.ty * TILE;
        const im = imgs[i];
        if (im) {
          // Khóa bởi điểm neo → luôn mở (anchored nằm trong sim; ở đây chỉ xét ô có đang đặc không).
          const closed = world.grid.isSolid(s.tx, s.ty);
          F.set(im, closed ? 'shift_block' : ph === 'warn' ? 'shift_target' : 'shift_rail');
          if (ph === 'warn' && !closed) g.fillStyle(0xff4d2e, 0.5 + 0.5 * Math.sin(now / 80)).fillCircle(x + 8, y + 8, 5).fillCircle(x + TILE - 8, y + TILE - 8, 5);
          continue;
        }
        if (ph === 'closed') {
          g.fillStyle(0xd08a4e, 1).fillRect(x, y, TILE, TILE);
          g.lineStyle(3, 0x5b3a1e, 1).strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
        } else if (ph === 'warn') {
          g.lineStyle(4, 0xff7a1a, 0.5 + 0.5 * Math.sin(now / 80)).strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
        }
      }
    },
  };
});
