// Hotfix 0.7.5 (K-251227-171): icon NPC trên bản đồ nhỏ ở làng nằm TRONG khung và đúng vị trí tương đối so với chấm mình (cùng phép chiếu).
// Ảnh: Docs/qa/minimap-npc/. Chạy: PW_PORT=5231 ./node_modules/.bin/playwright test -c playwright.hf.config.ts tests/e2e/minimap_npc.spec.ts
import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

const OUT = 'Docs/qa/minimap-npc';
mkdirSync(OUT, { recursive: true });
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }, { w: 1920, h: 1080 }] as const;
const TAG = process.env.MM_TAG ?? 'after';

for (const { w, h } of SIZES) {
  test(`minimap NPC làng ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await newGameByKeyboard(page, 'Bo');
    await page.evaluate(async () => {
      const app = window.__mca!.app;
      await app.enterVillage(app.store.get().charId!);
    });
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      const hud = window.__mca!.hud() as any;
      const m = hud.mini;
      const world = hud.maze.world;
      const frame = hud.toCss(m.bg.x, m.bg.y, m.bg.width, m.bg.height);
      const dot = { x: m.dot.x, y: m.dot.y };
      // Icon NPC của bản đồ nhỏ = Text emoji có cỡ chữ minimap (quét theo cảnh, không phụ thuộc cách lưu).
      const emoji = new Set(['🛒', '🔨', '❗', '❓', '🎒', '🐾']);
      const size = `${Math.max(10, m.scale * 2.4)}px`;
      const texts = hud.children.list.filter((o: any) => o.type === 'Text' && emoji.has(o.text) && o.style.fontSize === size);
      const npcs = texts.map((o: any) => {
        const css = hud.toCss(o.x, o.y);
        return { x: o.x, y: o.y, cx: css.x, cy: css.y };
      });
      const real = world.npcs.filter((n: any) => n.kind !== 'tower' && n.kind !== 'gate' && n.npcId).map((n: any) => ({ tx: n.tx, ty: n.ty, npcId: n.npcId }));
      const hero = world.hero.pos;
      return { frame, dot, npcs, real, hero, scale: m.scale, n: npcs.length };
    });
    expect(r.n).toBeGreaterThan(0);
    const inFrame = (x: number, y: number) => x >= r.frame.x && x <= r.frame.x + r.frame.w && y >= r.frame.y && y <= r.frame.y + r.frame.h;
    for (const n of r.npcs) expect(inFrame(n.cx, n.cy), `icon (${n.cx},${n.cy}) ngoài khung ${JSON.stringify(r.frame)}`).toBe(true);
    // Vị trí tương đối so với chấm mình (HUD px): chấm + (NPC thật − hero)/64·scale, sai số ≤ 1 ô minimap.
    for (const n of r.npcs) {
      const hit = r.real.some((p: any) => {
        const ex = r.dot.x + (((p.tx + 0.5) * 64 - r.hero.x) / 64) * r.scale;
        const ey = r.dot.y + (((p.ty + 0.5) * 64 - r.hero.y) / 64) * r.scale;
        return Math.abs(n.x - ex) <= r.scale && Math.abs(n.y - ey) <= r.scale;
      });
      expect(hit, `icon (${n.x},${n.y}) không khớp NPC thật`).toBe(true);
    }
    await page.screenshot({ path: `${OUT}/${TAG}-${w}x${h}.png` });
  });
}
