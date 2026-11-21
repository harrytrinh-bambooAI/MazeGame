// Vẽ phòng xoay: đĩa 3 × 3 vành răng đồng (khung `turntable`) + khối đồng ở ô đóng, cả cụm xoay 90° trong 1 s;
// cần gạt điện (`rot_lever_off/on`) nối dây cáp sáng tới đĩa; nút lime đặt lại. Thiếu khung → vẽ hình khối.
import { TILE } from '@/sim/grid';
import { ROTROOM_ID, type RotRoomInstance } from '@/sim/mechanisms/rotroom';
import type { SimEvent } from '@/sim/types';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

const COPPER = 0xb87333;
const COPPER_DARK = 0x8a5424;
const LIME = 0x9bff3c;
const STEEL = 0x5b6478;

registerMechView(ROTROOM_ID, (scene, world, inst) => {
  const ri = inst as RotRoomInstance;
  const F = new MechFrames(scene, world);
  const c = (s: { tx: number; ty: number }) => ({ x: s.tx * TILE + TILE / 2, y: s.ty * TILE + TILE / 2 });
  const cable = scene.add.graphics().setDepth(4);
  const fg = scene.add.graphics().setDepth(6);
  const discs = ri.rooms.map((r) => {
    const p = c(r.spawn);
    const cont = scene.add.container(p.x, p.y).setDepth(5);
    const art = F.img('turntable', 0, 0, 5);
    if (art) {
      art.setDisplaySize(TILE * 3, TILE * 3);
      cont.add(art);
    } else {
      // Vành răng đồng + mặt thép.
      const g = scene.add.graphics();
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        g.fillStyle(COPPER_DARK, 1).fillCircle(Math.cos(a) * TILE * 1.45, Math.sin(a) * TILE * 1.45, 9);
      }
      g.fillStyle(COPPER, 1).fillCircle(0, 0, TILE * 1.42);
      g.fillStyle(0x3a4152, 1).fillCircle(0, 0, TILE * 1.3);
      g.lineStyle(2, 0x8c97ad, 0.6).strokeCircle(0, 0, TILE * 0.5);
      cont.add(g);
    }
    // Khối đồng ở ô đóng (theo trạng thái đầu — cả cụm quay theo góc hiện tại).
    const blocks = scene.add.graphics();
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if ((r.mask >> ((dy + 1) * 3 + (dx + 1))) & 1) continue;
        const x = dx * TILE - TILE / 2;
        const y = dy * TILE - TILE / 2;
        blocks.fillStyle(0x3e4656, 1).fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
        blocks.fillStyle(STEEL, 1).fillRect(x + 2, y + 2, TILE - 4, 14);
        blocks.lineStyle(3, COPPER, 1).strokeRect(x + 4, y + 4, TILE - 8, TILE - 8);
      }
    // Mũi tên chỉ chiều xoay (theo chiều kim đồng hồ) ở tâm.
    // (khung `turntable` 64×64 đã có mũi tên lime chỉ lên = nấc 0, phóng 3× phủ cả đĩa).
    if (!art) blocks.fillStyle(LIME, 0.85).fillTriangle(10, -16, 22, -4, 4, -2);
    cont.add(blocks);
    const levers = r.levers.map((s) => F.img('rot_lever_off', c(s).x, c(s).y, 6));
    const resets = r.resets.map((s) => F.img('rot_reset', c(s).x, c(s).y, 6));
    return { cont, levers, resets };
  });
  return {
    update(_alpha: number, now: number) {
      cable.clear();
      fg.clear();
      ri.rooms.forEach((r, i) => {
        const d = discs[i]!;
        d.cont.setRotation(ri.angle(r, world.time));
        const turning = !!r.turn;
        const P = c(r.spawn);
        const pulse = 0.55 + 0.45 * Math.sin(now / 160);
        const col = r.open ? LIME : 0xff7a1a;
        // Dây cáp sáng từ cần/nút tới đĩa (chạy theo trục ô: ngang rồi dọc).
        for (const s of [...r.levers, ...r.resets]) {
          const a = c(s);
          const mid = { x: P.x, y: a.y };
          cable.lineStyle(8, col, 0.18 * pulse).lineBetween(a.x, a.y, mid.x, mid.y).lineBetween(mid.x, mid.y, P.x, P.y);
          cable.lineStyle(3, col, 0.9).lineBetween(a.x, a.y, mid.x, mid.y).lineBetween(mid.x, mid.y, P.x, P.y);
          if (turning) {
            // Đốm điện chạy dọc dây trong lúc xoay.
            const t = Math.min(1, (world.time - r.turn!.t0) / 1000);
            const l1 = Math.abs(mid.x - a.x);
            const l2 = Math.abs(P.y - mid.y);
            const k = t * (l1 + l2);
            const q = k <= l1 ? { x: a.x + Math.sign(mid.x - a.x) * k, y: a.y } : { x: P.x, y: mid.y + Math.sign(P.y - mid.y) * (k - l1) };
            cable.fillStyle(0xffffff, 1).fillCircle(q.x, q.y, 5);
          }
        }
        r.levers.forEach((s, k) => {
          const im = d.levers[k] ?? null;
          F.set(im, turning || r.open ? 'rot_lever_on' : 'rot_lever_off');
          if (im) return;
          const p = c(s);
          fg.fillStyle(STEEL, 1).fillRoundedRect(p.x - 14, p.y + 4, 28, 12, 4);
          const ang = turning || r.open ? 0.6 : -0.6;
          fg.lineStyle(5, 0xdde6f5, 1).lineBetween(p.x, p.y + 8, p.x + Math.sin(ang) * 22, p.y + 8 - Math.cos(ang) * 22);
          fg.fillStyle(turning || r.open ? LIME : 0xff4d2e, 1).fillCircle(p.x + Math.sin(ang) * 22, p.y + 8 - Math.cos(ang) * 22, 6);
        });
        r.resets.forEach((s, k) => {
          const im = d.resets[k];
          if (im) return void im.setAlpha(r.rot === 0 ? 0.6 : 0.75 + 0.25 * pulse); // khung `rot_reset`: mờ khi không có gì để đặt lại
          const p = c(s);
          fg.fillStyle(STEEL, 1).fillCircle(p.x, p.y, 15);
          fg.fillStyle(LIME, r.rot === 0 ? 0.55 : pulse).fillCircle(p.x, p.y, 10);
          fg.lineStyle(2, 0x1d2a10, 1).beginPath().arc(p.x, p.y, 5, -2.4, 1.6).strokePath(); // mũi vòng "đặt lại"
        });
      });
    },
    onEvent(ev: SimEvent) {
      if (ev.type !== 'bossFx' || (ev.fx !== 'rot_turn' && ev.fx !== 'rot_open')) return;
      const ring = scene.add.graphics().setDepth(7);
      ring.lineStyle(4, ev.fx === 'rot_open' ? LIME : 0xff7a1a, 1).strokeCircle(ev.x, ev.y, TILE * 1.5);
      scene.tweens.add({ targets: ring, alpha: 0, duration: 500, onComplete: () => ring.destroy() });
    },
  };
});
