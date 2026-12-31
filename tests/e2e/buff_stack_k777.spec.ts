import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-777 (PD-714): ảnh 667×375, 3 buff × 2 / 3 bé đứng sát, khung đỏ quanh từng icon; không icon nào đè nhau.
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/hk886-tmp';
mkdirSync(SHOTS, { recursive: true });
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });

test('K-777 · 2 và 3 bé đứng sát, đủ 3 buff: icon trên đầu không đè nhau', async ({ page }) => {
  test.setTimeout(300_000);
  await newGameByKeyboard(page, 'Bo');
  for (const n of [2, 3]) {
    await page.evaluate(`(() => {
      const m = (window.__m ??= window.__mca.maze()); const w = m.world; m.scene.resume(); m.god = true;
      w.maxSeats = 3;
      while (w.heroes.length < ${n}) w.addSeat({ stats: w.heroes[0].stats ?? { ...w.heroes[0], mana: 100 } });
      const p = w.heroes[0].pos;
      w.enemies.length = 0;
      w.heroes.forEach((h, i) => { h.pos = { x: p.x + (i ? 24 * i : 0), y: p.y }; h.prev = { ...h.pos }; h.alchBuff = ['damage', 'speed', 'def'].map((kind) => ({ src: 0, kind, amt: 0.1, until: w.time + 600000 })); });
    })()`);
    await page.waitForTimeout(1500);
    const rects = (await page.evaluate(`(() => {
      const m = window.__m; m.scene.pause();
      const cam = m.cameras.main; const c = m.game.canvas.getBoundingClientRect(); const k = c.width / cam.width;
      return m.heroViews.flatMap((v) => (v.buffRow?.shown() ?? []).map((i) => ({ x: c.left + ((i.x - cam.worldView.x) * cam.zoom - 12 * cam.zoom) * k, y: c.top + ((i.y - cam.worldView.y) * cam.zoom - 12 * cam.zoom) * k, w: 24 * cam.zoom * k })));
    })()`)) as { x: number; y: number; w: number }[];
    await page.evaluate((rs) => { for (const q of rs) { const d = document.createElement('div'); d.className = '__f'; d.style.cssText = `position:fixed;left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.w}px;box-sizing:border-box;border:1px solid #ff2d2d;z-index:99999;pointer-events:none`; document.body.appendChild(d); } }, rects);
    await page.screenshot({ path: `${SHOTS}/k777-${n}be.png`, timeout: 60_000 });
    await page.evaluate(() => document.querySelectorAll('.__f').forEach((e) => e.remove()));
    expect(rects).toHaveLength(n * 3);
    expect(rects.flatMap((a, i) => rects.slice(i + 1).filter((b) => Math.abs(a.x - b.x) < a.w - 0.5 && Math.abs(a.y - b.y) < a.w - 0.5))).toEqual([]);
  }
});
