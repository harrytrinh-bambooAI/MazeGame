// Vẽ ray + bộ ghi (đèn cam chỉ nhánh đang chọn), xe mỏ (cart_0..3 lăn bánh, xoay khi chạy dọc), nút đặt lại lime, đống đá.
import { TILE } from '@/sim/grid';
import { MINECART_ID, type MineCartInstance } from '@/sim/mechanisms/minecart';
import { cartWarnTiles } from '../cartWarn';
import { MechFrames } from './frames';
import { registerMechView } from './registry';

const ORANGE = 0xff9a1f;
const LIME = 0x9bff3c;
const AMBER = 0xffd23f;
type ReduceHost = { app?: { store: { get(): { settings: { reduceMotion?: boolean } } } } };

registerMechView(MINECART_ID, (scene, world, inst) => {
  const m = inst as MineCartInstance;
  const F = new MechFrames(scene, world);
  const g = scene.add.graphics().setDepth(5);
  const fg = scene.add.graphics().setDepth(7);
  // PD-409: đèn vàng báo sớm trên ray (dưới nhân vật), tổng cảnh báo đèn + còi ≥ 1 s.
  const warn = scene.add.graphics().setDepth(5.5);
  const reduce = () => !!(scene as unknown as ReduceHost).app?.store.get().settings.reduceMotion;
  const cx = (t: number) => t * TILE + TILE / 2;
  // Ray tĩnh: ảnh rail_h/rail_v/rail_end theo hướng đoạn; thiếu khung → vẽ 2 thanh ray.
  for (const c of m.carts) {
    for (const seg of [c.main, [c.main[c.j]!, ...c.alt]]) {
      seg.forEach(([x, y], i) => {
        const nb = seg[i + 1] ?? seg[i - 1];
        const horiz = !!nb && nb[1] === y;
        const end = i === seg.length - 1 && seg !== c.main;
        const im = F.img(end ? 'rail_end' : horiz ? 'rail_h' : 'rail_v', cx(x), cx(y), 4);
        if (end && im && !horiz) im.setRotation(Math.PI / 2);
        if (im) return;
        g.lineStyle(3, 0x8c97ad, 1);
        if (horiz) g.lineBetween(x * TILE, cx(y) - 10, x * TILE + TILE, cx(y) - 10).lineBetween(x * TILE, cx(y) + 10, x * TILE + TILE, cx(y) + 10);
        else g.lineBetween(cx(x) - 10, y * TILE, cx(x) - 10, y * TILE + TILE).lineBetween(cx(x) + 10, y * TILE, cx(x) + 10, y * TILE + TILE);
      });
    }
  }
  // Trang trí: máy khoan ở đầu ray (quay khi xe chạy), bánh xe rơi ở cuối nhánh cụt.
  const drillImgs = m.carts.map((c) => {
    // Gắn vào tường sau điểm xuất phát (lệch nửa ô ngược hướng ray) để không đè lên xe.
    const [x0, y0] = c.main[0]!;
    const [x1, y1] = c.main[1] ?? [x0 + 1, y0];
    return F.img('drill_0', cx(x0) - (x1 - x0) * TILE * 0.55, cx(y0) - (y1 - y0) * TILE * 0.55, 11)?.setScale(0.6) ?? null;
  });
  for (const c of m.carts) {
    const e = c.alt[c.alt.length - 1];
    if (e) F.img('cart_part', cx(e[0]) + 14, cx(e[1]) + 12, 4)?.setScale(0.45);
  }
  const cartImgs = m.carts.map((c) => F.img('cart_0', c.pos.x, c.pos.y, 7));
  const rubbleImgs = m.carts.map((c) => c.rubble.map((r) => F.img('rock_2', cx(r.tx), cx(r.ty), 6)));
  const switchImgs = m.carts.map((c) => (c.switch ? F.img('lever_off', cx(c.switch.tx), cx(c.switch.ty), 6) : null));
  return {
    update(_a: number, now: number) {
      fg.clear();
      warn.clear();
      const blink = 0.55 + 0.45 * Math.sin(now / 160);
      const still = reduce();
      const fast = still ? 0.9 : Math.sin(now / 70) > -0.2 ? 1 : 0.25;
      m.carts.forEach((c, i) => {
        const done = c.state === 'done';
        // Đèn báo sớm: bé đứng sát xe đang đậu (sắp bấm) hoặc xe đang còi/chạy → ô xe sắp tới sáng vàng nhấp nháy.
        const armed = c.state === 'idle' && world.heroes.some((h) => h.state !== 'down' && !h.removed && Math.hypot(h.pos.x - c.pos.x, h.pos.y - c.pos.y) <= TILE * 1.6);
        for (const [tx, ty] of cartWarnTiles(c, armed)) {
          const a = c.state === 'idle' ? (still ? 0.6 : 0.35 + 0.3 * blink) : fast;
          warn.fillStyle(AMBER, 0.22 * a).fillRect(tx * TILE + 4, ty * TILE + 4, TILE - 8, TILE - 8);
          warn.fillStyle(0x2a2210, 0.85).fillCircle(cx(tx), cx(ty), 10);
          warn.fillStyle(AMBER, a).fillCircle(cx(tx), cx(ty), 7);
        }
        // Đống đá (mất khi xe phá).
        c.rubble.forEach((r, k) => {
          const im = rubbleImgs[i]![k];
          if (im) im.setVisible(!done);
          else if (!done) fg.fillStyle(0x6b6f80, 1).fillCircle(cx(r.tx) - 10, cx(r.ty) + 6, 16).fillCircle(cx(r.tx) + 12, cx(r.ty) + 2, 14).fillCircle(cx(r.tx), cx(r.ty) - 12, 13);
        });
        // Đèn cam trên nhánh đang chọn (ô kế bộ ghi theo nhánh).
        const [jx, jy] = c.main[c.j]!;
        const next = c.straight ? c.main[c.j + 1] : c.alt[0];
        if (!done && next) {
          const ax = cx(jx) + (next[0] - jx) * 30;
          const ay = cx(jy) + (next[1] - jy) * 30;
          fg.fillStyle(ORANGE, blink).fillCircle(ax, ay, 7);
          fg.lineStyle(4, ORANGE, 0.9).lineBetween(cx(jx), cx(jy), ax, ay);
        }
        if (c.switch) {
          const sim = switchImgs[i];
          if (sim) F.set(sim.setTint(ORANGE), c.straight ? 'lever_on' : 'lever_off');
          else {
            const sx = cx(c.switch.tx);
            const sy = cx(c.switch.ty);
            fg.fillStyle(0x3a3f55, 1).fillRoundedRect(sx - 14, sy - 10, 28, 20, 5);
            fg.lineStyle(5, ORANGE, 1).lineBetween(sx, sy + 4, sx + (c.straight ? 12 : -12), sy - 14);
          }
        }
        // Nút đặt lại: lime, nhấp nháy khi xe kẹt nhánh cụt.
        if (c.reset && !done) {
          const rx = cx(c.reset.tx);
          const ry = cx(c.reset.ty);
          fg.fillStyle(0x232a45, 1).fillCircle(rx, ry, 14);
          fg.fillStyle(LIME, c.state === 'stuck' ? blink : 0.6).fillCircle(rx, ry, 9);
        }
        // Xe: lăn bánh khi chạy, nảy nhẹ; đèn đỏ khi còi.
        const im = cartImgs[i];
        const rolling = c.state === 'moving';
        const dr = drillImgs[i];
        if (dr) F.set(dr, `drill_${rolling ? Math.floor(now / 90) % 2 : 0}`);
        const vertical = c.dir.y !== 0;
        const bob = rolling ? Math.sin(now / 40) * 1.5 : 0;
        if (im) {
          F.set(im, `cart_${rolling ? Math.floor(now / 70) % 4 : 0}`);
          im.setPosition(c.pos.x, c.pos.y + bob).setRotation(vertical ? Math.PI / 2 : 0);
        } else {
          fg.fillStyle(0x8a5426, 1).fillRoundedRect(c.pos.x - 22, c.pos.y - 16 + bob, 44, 32, 6);
          fg.lineStyle(3, 0x2de2ff, 0.9).strokeRoundedRect(c.pos.x - 22, c.pos.y - 16 + bob, 44, 32, 6);
        }
        if (c.state === 'horn') fg.fillStyle(0xff4d2e, blink).fillCircle(c.pos.x, c.pos.y - 26, 6);
        if (rolling) fg.fillStyle(0xffd23f, 0.8).fillCircle(c.pos.x - c.dir.x * 20 + Math.sin(now / 30) * 4, c.pos.y - c.dir.y * 20 + 12, 3);
      });
    },
  };
});
