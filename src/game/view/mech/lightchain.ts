// Vẽ chuỗi ánh sáng: thấu kính (vàng), tia nắng, gương xoay (thanh trắng + mũi hướng), bộ thu lục giác, cửa nắng.
import { TILE } from '@/sim/grid';
import { LDIRS, LIGHT_ID, type LightInstance } from '@/sim/mechanisms/lightchain';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

registerMechView(LIGHT_ID, (scene, world, inst) => {
  const g = scene.add.graphics().setDepth(5);
  const chains = (inst as LightInstance).chains;
  const c = (s: { tx: number; ty: number }) => ({ x: s.tx * TILE + TILE / 2, y: s.ty * TILE + TILE / 2 });
  const F = new MechFrames(scene, world);
  const imgs = chains.map((ch) => ({
    lens: F.img('sun_lens', c(ch.lens).x, c(ch.lens).y, 6),
    mirror: F.img('mirror', c(ch.mirror).x, c(ch.mirror).y, 6),
    receptor: F.img('receptor_off', c(ch.receptor).x, c(ch.receptor).y, 6),
    gates: ch.gates.map((gt) => F.img('sun_gate_closed', c(gt).x, c(gt).y, 5)),
  }));
  return {
    update(_alpha: number, now: number) {
      g.clear();
      const blink = 0.55 + 0.45 * Math.sin(now / 180);
      chains.forEach((ch, ci) => {
        const im = imgs[ci]!;
        F.set(im.receptor, ch.open ? 'receptor_on' : 'receptor_off');
        for (const gi of im.gates) F.set(gi, ch.open ? 'sun_gate_open' : 'sun_gate_closed');
        if (im.mirror) im.mirror.setRotation(((ch.dir + 1) % 4) * (Math.PI / 2));
      });
      for (const ch of chains) {
        const art = !!imgs[chains.indexOf(ch)]!.lens;
        // Tia
        for (let i = 0; i + 1 < ch.path.length; i++) {
          const a = ch.path[i]!;
          const b = ch.path[i + 1]!;
          g.lineStyle(10, 0xffb627, 0.3).lineBetween(a.x, a.y, b.x, b.y);
          g.lineStyle(4, 0xffd23f, 1).lineBetween(a.x, a.y, b.x, b.y);
        }
        const L = c(ch.lens);
        if (!art) g.fillStyle(0xe6b84a, 1).fillCircle(L.x, L.y, 12).fillStyle(0xfff4c2, 1).fillCircle(L.x, L.y, 6);
        const M = c(ch.mirror);
        const [dx, dy] = LDIRS[ch.dir]!;
        if (!art) {
          g.fillStyle(0x5b6478, 1).fillCircle(M.x, M.y, 16);
          g.lineStyle(6, 0xddf3ff, ch.open ? 1 : blink).lineBetween(M.x - dy * 14, M.y + dx * 14, M.x + dy * 14, M.y - dx * 14);
        }
        g.fillStyle(0xffd23f, 1).fillTriangle(M.x + dx * 22, M.y + dy * 22, M.x + dx * 12 - dy * 6, M.y + dy * 12 + dx * 6, M.x + dx * 12 + dy * 6, M.y + dy * 12 - dx * 6);
        if (art) continue;
        const R = c(ch.receptor);
        const pts = Array.from({ length: 6 }, (_, k) => ({ x: R.x + Math.cos((k / 6) * Math.PI * 2) * 16, y: R.y + Math.sin((k / 6) * Math.PI * 2) * 16 }));
        g.fillStyle(ch.open ? 0x9bff3c : 0x3a3468, 1).fillPoints(pts, true);
        g.lineStyle(3, 0xe6b84a, 1).strokePoints(pts, true);
        for (const gt of ch.gates) {
          if (ch.open) continue;
          g.fillStyle(0xe6e9f5, 1).fillRect(gt.tx * TILE, gt.ty * TILE, TILE, TILE);
          g.lineStyle(3, 0xe6b84a, 1).strokeRect(gt.tx * TILE + 3, gt.ty * TILE + 3, TILE - 6, TILE - 6);
          g.fillStyle(0xffd23f, 1).fillCircle(gt.tx * TILE + TILE / 2, gt.ty * TILE + TILE / 2, 8); // ổ khóa mặt trời
        }
      }
    },
  };
});
