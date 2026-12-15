// 🛤️ Xe mỏ tốc hành (US-RACE-07): 3 đường ray ngang, đá chắn (vỡ khi đụng), pha lê (mất khi nhặt), xe mỏ chở anh hùng.
// Dùng lại khung của xe mỏ câu đố (rail_h, cart_0..3, rock_*) — không đụng view/luật xe mỏ câu đố. Thiếu khung → vẽ hình khối.
import { TILE } from '@/sim/grid';
import { CARTRUN_ID, type CartRunInstance } from '@/sim/mechanisms/cartrun';
import { DEPTH, RES } from '../../config';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

const GEM = 0x7df9ff;

registerMechView(CARTRUN_ID, (scene, world, inst) => {
  const m = inst as CartRunInstance;
  const F = new MechFrames(scene, world);
  const g = scene.add.graphics().setDepth(4);
  const fg = scene.add.graphics().setDepth(DEPTH.floorObjects + 1);
  const W = world.grid.w;
  // Ray: mỗi làn một dải rail_h từ ô 1 tới hết; vạch đích ở ô cuối.
  for (const y of m.laneY) {
    for (let x = 1; x < W - 1; x++) {
      if (F.img('rail_h', x * TILE + TILE / 2, y, 4)) continue;
      g.fillStyle(0x4a3a2a, 1);
      for (let k = 0; k < 4; k++) g.fillRect(x * TILE + k * 16 + 4, y - 16, 6, 32); // tà vẹt
      g.lineStyle(4, 0x9aa4bd, 1).lineBetween(x * TILE, y - 10, x * TILE + TILE, y - 10).lineBetween(x * TILE, y + 10, x * TILE + TILE, y + 10);
    }
  }
  // Vạch đích ca-rô ngang cả 3 làn.
  const fx = m.finishX + TILE / 2;
  for (let y = m.laneY[0]! - TILE / 2, k = 0; y < m.laneY[m.laneY.length - 1]! + TILE / 2; y += 16, k++) {
    g.fillStyle(k % 2 ? 0xffffff : 0x1a1a2a, 1).fillRect(fx - 8, y, 8, 16).fillStyle(k % 2 ? 0x1a1a2a : 0xffffff, 1).fillRect(fx, y, 8, 16);
  }
  // Đá chắn to gấp ~1,8 lần đá trang trí để bé thấy rõ từ xa.
  const rocks = m.rocks.map((r, i) => F.img(`rock_${i % 3}`, r.x, r.y, DEPTH.floorObjects)?.setScale(1.8 / RES) ?? null);
  const gemPhase = m.gems.map((_, i) => i * 0.7);
  const cartImg = F.img('cart_0', world.hero.pos.x, world.hero.pos.y, DEPTH.actors);
  let roll = 0;
  return {
    update(_a: number, now: number) {
      fg.clear();
      m.rocks.forEach((r, i) => {
        const im = rocks[i];
        if (im) im.setVisible(!r.hit);
        else if (!r.hit) fg.fillStyle(0x6b6f80, 1).fillCircle(r.x - 10, r.y + 6, 16).fillCircle(r.x + 12, r.y + 2, 14).fillCircle(r.x, r.y - 12, 13);
      });
      // Pha lê: hình thoi xanh lơ, nhấp nháy nhẹ (giảm chuyển động: vẫn đứng yên, chỉ đổi sáng).
      m.gems.forEach((gm, i) => {
        if (gm.hit) return;
        const a = 0.75 + 0.25 * Math.sin(now / 220 + gemPhase[i]!);
        fg.fillStyle(GEM, a).fillTriangle(gm.x, gm.y - 20, gm.x + 13, gm.y, gm.x - 13, gm.y).fillTriangle(gm.x, gm.y + 18, gm.x + 13, gm.y, gm.x - 13, gm.y);
        fg.lineStyle(2, 0xffffff, 0.8).strokeTriangle(gm.x, gm.y - 20, gm.x + 13, gm.y, gm.x - 13, gm.y);
      });
      // Xe chở anh hùng: vẽ ngay trước anh hùng (che chân) — lăn bánh theo tốc độ.
      const h = world.hero.pos;
      roll += m.speed / 60;
      const y = h.y + 18;
      if (cartImg) {
        F.set(cartImg, `cart_${m.speed > 1 ? Math.floor(roll / 18) % 4 : 0}`);
        cartImg.setPosition(h.x, y).setDepth(DEPTH.actors + h.y + 2);
      } else {
        fg.setDepth(DEPTH.actors + h.y + 2);
        fg.fillStyle(0x8a5426, 1).fillRoundedRect(h.x - 26, y - 14, 52, 30, 6);
        fg.lineStyle(3, 0x2de2ff, 0.9).strokeRoundedRect(h.x - 26, y - 14, 52, 30, 6);
      }
      // Chậm lại sau khi đụng đá: vài hạt bụi xám sau xe.
      if (now >= 0 && world.time < m.slowUntil) fg.fillStyle(0xb8b2a6, 0.7).fillCircle(h.x - 34, y + 8, 6).fillCircle(h.x - 46, y + 2, 4);
    },
  };
});
