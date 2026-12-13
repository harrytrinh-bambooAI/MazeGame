// Vẽ cầu gãy (nước + tấm ván "bóng ma" viền cyan chỉ chỗ đặt) và bộ phận cầu phát sáng cyan.
import { TILE } from '@/sim/grid';
import { BRIDGE_ID, type BridgeInstance } from '@/sim/mechanisms/bridge';
import { lampNetDots } from '../swampMechs';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

registerMechView(BRIDGE_ID, (scene, world, inst) => {
  const g = scene.add.graphics().setDepth(5);
  const dg = scene.add.graphics().setDepth(6.5); // chấm mạng đèn: trên ảnh ô gãy
  const b = inst as BridgeInstance;
  const gaps = world.level.spawns.filter((s) => s.kind === 'bgap');
  const parts = world.level.spawns.filter((s) => s.kind === 'bpart');
  const grp = (s: { data?: Record<string, string | number> }) => String(s.data?.blocks ?? s.data?.opens);
  const F = new MechFrames(scene, world);
  const gapImgs = new Map(gaps.map((s) => [s.id, F.img('bridge_broken', s.tx * TILE + TILE / 2, s.ty * TILE + TILE / 2, 5)] as const));
  const partImgs = new Map(parts.map((s) => [s.id, F.img('bridge_part', s.tx * TILE + TILE / 2, s.ty * TILE + TILE / 2, 6)] as const));
  return {
    update(_alpha: number, now: number) {
      g.clear();
      dg.clear();
      const blink = 0.5 + 0.5 * Math.sin(now / 200);
      for (const s of gaps) {
        const x = s.tx * TILE;
        const y = s.ty * TILE;
        const im = gapImgs.get(s.id);
        const lamps = b.network.get(grp(s));
        if (lamps && !b.fixed.has(grp(s))) {
          // Cầu ánh sáng (SWAMP-04/22): mỗi đèn của mạng một chấm trên ô gãy — sáng vàng = đã bật; đủ hết thì cầu tự hiện.
          const d = lampNetDots(world, lamps);
          const step = 14;
          const x0 = x + TILE / 2 - ((d.total - 1) * step) / 2;
          d.lit.forEach((on, i) => {
            dg.fillStyle(on ? 0xffd23f : 0x14122b, on ? 1 : 0.7).fillCircle(x0 + i * step, y + TILE / 2, 5);
            dg.lineStyle(2, 0xffd23f, 1).strokeCircle(x0 + i * step, y + TILE / 2, 5);
          });
        }
        if (im) {
          F.set(im, b.fixed.has(grp(s)) ? 'bridge_fixed' : 'bridge_broken');
          if (!b.fixed.has(grp(s)) && b.carried.has(grp(s))) g.lineStyle(3, 0x2de2ff, blink).strokeRect(x + 6, y + 6, TILE - 12, TILE - 12);
          continue;
        }
        if (b.fixed.has(grp(s))) {
          g.fillStyle(0x7a6a52, 1).fillRect(x + 4, y, TILE - 8, TILE).lineStyle(2, 0x2de2ff, 0.6).strokeRect(x + 4, y, TILE - 8, TILE);
          continue;
        }
        g.fillStyle(0x1f5a55, 1).fillRect(x, y, TILE, TILE);
        g.lineStyle(2, 0x2de2ff, b.carried.has(grp(s)) ? blink : 0.4).strokeRect(x + 6, y + 6, TILE - 12, TILE - 12); // tấm "bóng ma"
        g.fillStyle(0xffd23f, 1).fillRect(x, y, 6, TILE).fillRect(x + TILE - 6, y, 6, TILE); // vạch vàng mép gãy
      }
      for (const p of parts) {
        const pim = partImgs.get(p.id);
        if (pim) pim.setVisible(!b.carried.has(grp(p)) && !b.fixed.has(grp(p)));
        if (pim || b.carried.has(grp(p)) || b.fixed.has(grp(p))) continue;
        const x = p.tx * TILE + TILE / 2;
        const y = p.ty * TILE + TILE / 2;
        g.fillStyle(0x2de2ff, 0.25 * blink).fillCircle(x, y, 22);
        g.fillStyle(0x7a6a52, 1).fillRect(x - 14, y - 6, 28, 12).lineStyle(2, 0x2de2ff, 1).strokeRect(x - 14, y - 6, 28, 12);
      }
    },
  };
});
