// Vẽ bãi bùn (nâu) và sương (trắng hồng mờ) bằng vòng tròn tạm.
import { TILE } from '@/sim/grid';
import { MIST_ID, type MistInstance } from '@/sim/mechanisms/mist';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

registerMechView(MIST_ID, (scene, world, inst) => {
  const g = scene.add.graphics().setDepth(4);
  const m = inst as MistInstance;
  const F = new MechFrames(scene, world);
  const lampImgs = new Map(
    world.level.spawns.filter((s) => s.kind === 'mlamp').map((s) => [s.id, F.img('fog_lamp_off', s.tx * TILE + TILE / 2, s.ty * TILE + TILE / 2, 6)] as const),
  );
  const draw = (now: number) => {
    g.clear();
    for (const s of world.level.spawns) {
      if (s.kind !== 'mud' && s.kind !== 'fog' && s.kind !== 'mlamp') continue;
      const x = s.tx * TILE + TILE / 2;
      const y = s.ty * TILE + TILE / 2;
      const r = Number(s.data?.r ?? 2) * TILE;
      if (s.kind === 'mud') g.fillStyle(0x4a3a2a, 0.55).fillCircle(x, y, r);
      else if (s.kind === 'fog') {
        if (!m.cleared.has(s.id)) g.fillStyle(0xbfe3da, 0.22).fillCircle(x, y, r);
      } else {
        // Đèn tín hiệu cam trên cọc; đã bật thì sáng + quầng.
        const on = m.lit.has(s.id);
        const im = lampImgs.get(s.id);
        if (im) {
          F.set(im, on ? 'fog_lamp_on' : 'fog_lamp_off');
          if (on) g.fillStyle(0xff7a1a, 0.1).fillCircle(x, y, 2.5 * TILE);
          continue;
        }
        g.fillStyle(0x3e4656, 1).fillRect(x - 3, y - 18, 6, 22);
        g.fillStyle(on ? 0xff7a1a : 0x4a4f5e, on ? 0.75 + 0.25 * Math.sin(now / 300) : 1).fillCircle(x, y - 20, 8);
        if (on) g.fillStyle(0xff7a1a, 0.1).fillCircle(x, y, 2.5 * TILE);
      }
    }
  };
  return { update: (_a: number, now: number) => draw(now) };
});
