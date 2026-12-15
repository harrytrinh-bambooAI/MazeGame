// Vẽ bẫy chu kỳ (hình tạm): đá rơi = vết nứt trần + bóng; bùn phun = hố bùn; búa piston = bệ + 3 đèn đếm nhịp; tia nắng = khe sàn.
// Vùng cam báo trước do FxView vẽ (sự kiện telegraph); lúc đánh do sự kiện 'strike'. Có khung art vùng thì dùng ảnh.
import type Phaser from 'phaser';
import { TILE } from '@/sim/grid';
import { HAZARD_ID, HAZARDS, type HazardInstance } from '@/sim/mechanisms/hazard';
import { Sfx } from '../../audio/Sfx';
import { bubbleCycle, canHearMud } from '../../audio/mudBubble';
import { TRAP_OFF_ALPHA } from '../gearProps';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

registerMechView(HAZARD_ID, (scene, world, inst) => {
  const g = scene.add.graphics().setDepth(5);
  const list = (inst as HazardInstance).list;
  const F = new MechFrames(scene, world);
  // Khung art (nếu vùng có): piston/geyser/suntrap 4 pha; đá rơi = bóng + đá; xe mỏ = ray dọc dải + xe chạy.
  const art = list.map((hz) => {
    const P = HAZARDS[hz.kind] ?? HAZARDS['rockfall']!;
    if (hz.kind === 'piston' || hz.kind === 'geyser') return { main: F.img(`${hz.kind}_0`, hz.pos.x, hz.pos.y, 5), extra: [] as Phaser.GameObjects.Image[] };
    if (hz.kind === 'sunbeam') {
      const im = F.img('suntrap_0', hz.pos.x + hz.dir.x * TILE, hz.pos.y + hz.dir.y * TILE, 5);
      im?.setRotation(Math.atan2(hz.dir.y, hz.dir.x)).setScale((im.scaleX * (P.lane ?? 3)) / 1, im.scaleY);
      return { main: im, extra: [] };
    }
    if (hz.kind === 'rockfall') return { main: F.img('rock_shadow', hz.pos.x, hz.pos.y, 5)?.setVisible(false) ?? null, extra: [F.img('rock_0', hz.pos.x, hz.pos.y, 6)?.setVisible(false)].filter((x): x is Phaser.GameObjects.Image => !!x) };
    if (hz.kind === 'minecart') {
      const n = P.lane ?? 5;
      const rails = Array.from({ length: n }, (_, k) => F.img(hz.dir.x ? 'rail_h' : 'rail_v', hz.pos.x + hz.dir.x * TILE * (k - 0), hz.pos.y + hz.dir.y * TILE * (k - 0), 4)).filter((x): x is Phaser.GameObjects.Image => !!x);
      const cart = F.img('cart_0', hz.pos.x, hz.pos.y, 6);
      cart?.setVisible(false).setRotation(hz.dir.x ? (hz.dir.x < 0 ? Math.PI : 0) : hz.dir.y > 0 ? Math.PI / 2 : -Math.PI / 2);
      return { main: cart, extra: rails };
    }
    return { main: null, extra: [] };
  });
  // Cần gạt tắt búa: khung `trap_switch` (Thành Cổ) — tô lime khi đã tắt; thiếu khung → vẽ cần.
  const sfx = new Sfx(scene);
  const bubbleAt = new Map<number, number>();
  const leverImgs = (inst as HazardInstance).levers.map((l) => F.img('trap_switch', l.spawn.tx * TILE + TILE / 2, l.spawn.ty * TILE + TILE / 2, 5));
  return {
    update(_alpha: number, now: number) {
      g.clear();
      for (const [li, l] of (inst as HazardInstance).levers.entries()) {
        const off = list.find((x) => x.id === l.target)?.off;
        const lim = leverImgs[li];
        if (lim) {
          if (off) lim.setTint(0x9bff3c);
          else lim.clearTint();
          continue;
        }
        const lx = l.spawn.tx * TILE + TILE / 2;
        const ly = l.spawn.ty * TILE + TILE / 2;
        g.fillStyle(0x3e4656, 1).fillRect(lx - 10, ly + 4, 20, 8);
        g.lineStyle(4, off ? 0x9bff3c : 0xff4d2e, 1).lineBetween(lx, ly + 6, lx + (off ? 10 : -10), ly - 12);
      }
      for (const [hi, hz] of list.entries()) {
        const P = HAZARDS[hz.kind] ?? HAZARDS['rockfall']!;
        const A = art[hi]!;
        if (hz.kind === 'geyser' && !hz.off) {
          const k = bubbleCycle(world.time, hz.phase, P.cycleMs);
          const prev = bubbleAt.get(hi);
          bubbleAt.set(hi, k);
          if (prev !== undefined && k !== prev && canHearMud(hz.pos, world.hero.pos)) sfx.mudBubble();
        }
        if (hz.off) {
          // Bẫy đã tắt (cần gạt / cơ cấu hành lang US-M4GEAR-21): khung nghỉ, mờ đi, tĩnh.
          if (A.main) {
            F.set(A.main, `${hz.kind}_0`);
            A.main.setAlpha(TRAP_OFF_ALPHA);
            for (const r of A.extra) r.setAlpha(TRAP_OFF_ALPHA);
          } else g.fillStyle(0x3e4656, TRAP_OFF_ALPHA).fillRect(hz.pos.x - 20, hz.pos.y - 20, 40, 40);
          continue;
        }
        if (A.main) {
          const lc = (world.time + hz.phase) % P.cycleMs;
          const sa = P.cycleMs - 400;
          const ph = lc >= sa - P.warnMs && lc < sa ? 1 : lc >= sa && lc < sa + 250 ? 2 : lc >= sa + 250 && lc < sa + 400 ? 3 : 0;
          if (hz.kind === 'piston' || hz.kind === 'geyser') F.set(A.main, `${hz.kind}_${ph}`);
          else if (hz.kind === 'sunbeam') F.set(A.main, `suntrap_${ph}`);
          else if (hz.kind === 'rockfall') {
            const k = ph === 1 ? (lc - (sa - P.warnMs)) / P.warnMs : 0;
            A.main.setVisible(ph === 1).setScale((0.5 + 0.5 * k) / 2);
            for (const r of A.extra) r.setVisible(ph >= 2);
          } else if (hz.kind === 'minecart') {
            const run = lc - sa;
            A.main.setVisible(run >= 0 && run < 400);
            if (run >= 0 && run < 400) {
              const len = (P.lane ?? 5) * TILE;
              A.main.setPosition(hz.pos.x - hz.dir.x * TILE * 0.5 + hz.dir.x * len * (run / 400), hz.pos.y - hz.dir.y * TILE * 0.5 + hz.dir.y * len * (run / 400));
              F.set(A.main, `cart_${Math.floor(now / 60) % 4}`);
            }
            // Đèn báo của ray vẫn vẽ bằng hình (nhấp nháy khi sắp chạy).
            if (ph === 1) g.fillStyle(0xff7a1a, 0.5 + 0.5 * Math.sin(now / 60)).fillCircle(hz.pos.x - hz.dir.x * 42, hz.pos.y - hz.dir.y * 42, 6);
          }
          continue;
        }
        const local = (world.time + hz.phase) % P.cycleMs;
        const strikeAt = P.cycleMs - 400;
        const warn = local >= strikeAt - P.warnMs && local < strikeAt;
        const k = warn ? (local - (strikeAt - P.warnMs)) / P.warnMs : 0;
        const { x, y } = hz.pos;
        switch (hz.kind) {
          case 'rockfall':
            g.lineStyle(2, 0x5e6a8a, 0.8).lineBetween(x - 12, y - 10, x + 4, y + 2).lineBetween(x + 4, y + 2, x + 14, y - 6);
            if (warn) g.fillStyle(0x14122b, 0.25 + 0.4 * k).fillCircle(x, y, 10 + 30 * k); // bóng đá to dần
            break;
          case 'geyser':
            g.fillStyle(0x4a3f2e, 0.9).fillEllipse(x, y, 40, 26);
            if (warn) for (let i = 0; i < 3; i++) g.fillStyle(0x6b5a40, 0.8).fillCircle(x - 10 + i * 10, y - 4 - ((now / 120 + i * 3) % 10), 4);
            break;
          case 'piston': {
            g.fillStyle(0x3e4656, 1).fillRect(x - 20, y - 20, 40, 40).lineStyle(2, 0xb87333, 1).strokeRect(x - 20, y - 20, 40, 40);
            const lit = warn ? Math.min(3, Math.floor(k * 3) + 1) : 0; // 3 đèn sáng lần lượt
            for (let i = 0; i < 3; i++) g.fillStyle(i < lit ? 0xff4d2e : 0x4a4f5e, 1).fillCircle(x - 12 + i * 12, y - 26, 4);
            break;
          }
          case 'minecart': {
            // Ray + tà vẹt dọc hành lang; đèn báo nhấp nháy khi sắp chạy; xe lao qua lúc đánh.
            const len = (P.lane ?? 5) * TILE;
            const sx = x - hz.dir.x * TILE * 0.5;
            const sy = y - hz.dir.y * TILE * 0.5;
            const nx = -hz.dir.y;
            const ny = hz.dir.x;
            for (let d = 8; d < len; d += 20) g.fillStyle(0x6b4a3a, 0.9).fillRect(sx + hz.dir.x * d + nx * -14 - 2, sy + hz.dir.y * d + ny * -14 - 2, Math.abs(nx) * 28 + 4, Math.abs(ny) * 28 + 4);
            g.lineStyle(3, 0x8c97ad, 1).lineBetween(sx + nx * 9, sy + ny * 9, sx + hz.dir.x * len + nx * 9, sy + hz.dir.y * len + ny * 9);
            g.lineBetween(sx - nx * 9, sy - ny * 9, sx + hz.dir.x * len - nx * 9, sy + hz.dir.y * len - ny * 9);
            g.fillStyle(warn ? 0xff7a1a : 0x4a4f5e, warn ? 0.5 + 0.5 * Math.sin(now / 60) : 1).fillCircle(sx - hz.dir.x * 10, sy - hz.dir.y * 10, 6);
            const run = local - strikeAt;
            if (run >= 0 && run < 400) {
              const k2 = run / 400;
              const cx = sx + hz.dir.x * len * k2;
              const cy = sy + hz.dir.y * len * k2;
              g.fillStyle(0x6b4a2e, 1).fillRoundedRect(cx - 18, cy - 14, 36, 28, 5);
              g.fillStyle(0x2de2ff, 0.9).fillRect(cx - 12, cy - 18, 24, 6);
            }
            break;
          }
          case 'sunbeam': {
            const len = (P.lane ?? 3) * TILE;
            const sx = x - hz.dir.x * TILE * 0.5;
            const sy = y - hz.dir.y * TILE * 0.5;
            g.lineStyle(6, warn ? 0xff7a1a : 0x3a3468, warn ? 0.5 + 0.5 * k : 0.9).lineBetween(sx, sy, sx + hz.dir.x * len, sy + hz.dir.y * len);
            g.fillStyle(0xe6b84a, 1).fillCircle(sx, sy, 7); // thấu kính phát tia
            break;
          }
        }
      }
    },
  };
});
