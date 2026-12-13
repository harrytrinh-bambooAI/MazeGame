// Vẽ băng chuyền: dải thép + mũi tên chạy theo hướng đẩy.
import { TILE } from '@/sim/grid';
import { CONVEYOR_ID, type ConveyorInstance } from '@/sim/mechanisms/conveyor';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

registerMechView(CONVEYOR_ID, (scene, world, inst) => {
  const g = scene.add.graphics().setDepth(4);
  // US-M4GEAR-06 (AC-06-3): hộp, công tắc sàn, cửa liên kết — khối vẽ tạm (chưa có art), icon trước chữ.
  const box = scene.add.graphics().setDepth(6);
  const ci = inst as unknown as ConveyorInstance;
  const plates = world.level.spawns.filter((s) => s.kind === 'bplate');
  const doors = world.level.spawns.filter((s) => s.kind === 'bdoor');
  const drawBoxes = () => {
    box.clear();
    for (const p of plates) {
      const on = ci.open.has(String(p.data?.opens));
      box.fillStyle(on ? 0x9bff3c : 0xff7a1a, 0.9).fillRoundedRect(p.tx * TILE + 14, p.ty * TILE + 14, TILE - 28, TILE - 28, 6);
    }
    for (const d of doors) {
      if (ci.open.has(String(d.data?.blocks))) continue;
      box.fillStyle(0x6b4a2e, 1).fillRect(d.tx * TILE + 2, d.ty * TILE + 2, TILE - 4, TILE - 4);
      box.lineStyle(4, 0xff7a1a, 1).strokeRect(d.tx * TILE + 6, d.ty * TILE + 6, TILE - 12, TILE - 12);
    }
    for (const c of ci.crates) {
      box.fillStyle(0xc98a4b, 1).fillRect(c.pos.x - 20, c.pos.y - 20, 40, 40);
      box.lineStyle(3, 0x5a3a1e, 1).strokeRect(c.pos.x - 20, c.pos.y - 20, 40, 40).lineBetween(c.pos.x - 20, c.pos.y - 20, c.pos.x + 20, c.pos.y + 20);
    }
  };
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
      if (ci.crates.length) drawBoxes();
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
