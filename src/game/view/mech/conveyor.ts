// Vẽ băng chuyền: dải thép + mũi tên chạy theo hướng đẩy.
import { TILE } from '@/sim/grid';
import { CONVEYOR_ID } from '@/sim/mechanisms/conveyor';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

registerMechView(CONVEYOR_ID, (scene, world) => {
  const g = scene.add.graphics().setDepth(4);
  const belts = world.level.spawns.filter((s) => s.kind === 'conveyor');
  const F = new MechFrames(scene, world);
  // Khung băng chuyền cuộn theo trục x → xoay theo hướng đẩy.
  const imgs = belts.map((s) => {
    const im = F.img('conveyor_0', s.tx * TILE + TILE / 2, s.ty * TILE + TILE / 2, 4);
    im?.setRotation(Math.atan2(Number(s.data?.dy ?? 0), Number(s.data?.dx ?? 1)));
    return im;
  });
  return {
    update(_alpha: number, now: number) {
      g.clear();
      if (imgs[0]) {
        for (const im of imgs) F.set(im, `conveyor_${Math.floor(now / 90) % 4}`);
        return;
      }
      const off = (now / 25) % 20;
      for (const s of belts) {
        const dx = Number(s.data?.dx ?? 1);
        const dy = Number(s.data?.dy ?? 0);
        const x = s.tx * TILE;
        const y = s.ty * TILE;
        g.fillStyle(0x2c3240, 1).fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
        const cx = x + TILE / 2;
        const cy = y + TILE / 2;
        for (let k = -1; k <= 1; k++) {
          const d = k * 20 + off - 10;
          const px = cx + dx * d;
          const py = cy + dy * d;
          g.fillStyle(0xffd23f, 0.8).fillTriangle(px + dx * 8, py + dy * 8, px - dx * 4 - dy * 7, py - dy * 4 + dx * 7, px - dx * 4 + dy * 7, py - dy * 4 - dx * 7);
        }
      }
    },
  };
});
