// Vẽ cửa Nhật (vàng) / Nguyệt (xanh lam) khi đóng, và đĩa đổi pha (sáng theo pha hiện tại).
import { TILE } from '@/sim/grid';
import { SUNMOON_ID, type SunMoonInstance } from '@/sim/mechanisms/sunmoon';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

registerMechView(SUNMOON_ID, (scene, world, inst) => {
  const m = inst as SunMoonInstance;
  const g = scene.add.graphics().setDepth(6);
  const disks = world.level.spawns.filter((s) => s.kind === 'pdisk');
  const F = new MechFrames(scene, world);
  const diskImgs = disks.map((s) => F.img('sun_disc', s.tx * TILE + TILE / 2, s.ty * TILE + TILE / 2, 6));
  return {
    update(_a: number, now: number) {
      g.clear();
      for (const d of m.doors) {
        const col = d.when === 'sun' ? 0xffd23f : 0x6f8bff;
        if (d.closed) {
          g.fillStyle(col, 0.9).fillRect(d.tx * TILE, d.ty * TILE, TILE, TILE);
          g.lineStyle(3, 0xffffff, 0.6).strokeRect(d.tx * TILE + 3, d.ty * TILE + 3, TILE - 6, TILE - 6);
        } else g.lineStyle(2, col, 0.35 + 0.2 * Math.sin(now / 300)).strokeRect(d.tx * TILE + 6, d.ty * TILE + 6, TILE - 12, TILE - 12);
      }
      for (const [i, s] of disks.entries()) {
        if (diskImgs[i]) {
          F.set(diskImgs[i]!, m.phase === 'sun' ? 'sun_disc' : 'moon_disc');
          continue;
        }
        const x = s.tx * TILE + TILE / 2;
        const y = s.ty * TILE + TILE / 2;
        g.fillStyle(m.phase === 'sun' ? 0xffd23f : 0x6f8bff, 0.85).fillCircle(x, y, 20);
        g.lineStyle(3, 0xffffff, 0.9).strokeCircle(x, y, 20);
      }
    },
  };
});
