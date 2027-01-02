// K-260101-315 nợ trình duyệt (#63 · #58 · #60): đo trong game thật thứ bài máy không đo được (hộp thật, HUD thật). Chưa chạy lần nào.
// Chạy: PW_PORT=<cổng> npx playwright test --project=chromium --workers=1 --trace=off tests/e2e/tidy_motion_103.spec.ts  (ảnh: SHOTS=<thư mục>)
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

test.use({ hasTouch: true, isMobile: true, actionTimeout: 15_000 });

/* eslint-disable @typescript-eslint/no-explicit-any -- đọc cảnh Phaser qua hook thử */
type Box = { x: number; y: number; w: number; h: number };
const hit = (a: Box, b: Box) => a.x + 1 < b.x + b.w && b.x + 1 < a.x + a.w && a.y + 1 < b.y + b.h && b.y + 1 < a.y + a.h;
const shot = (page: Page, name: string) => (process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${name}.png` }) : Promise.resolve());
const start = async (page: Page, lefty: boolean) => {
  await newGameByKeyboard(page, 'Bo');
  await page.evaluate((l) => window.__mca!.app.updateSettings({ touchLefty: l, reduceMotion: false }), lefty);
};

for (const [w, h] of [[667, 375], [932, 430]] as const) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    for (const lefty of [false, true])
      test(`AC-103G-63-1, 63-7: vàng và 10 món bay, không đè số máu, tối đa 10 hình, không toast (${lefty ? 'tay trái' : 'tay phải'})`, async ({ page }) => {
        test.setTimeout(240_000);
        await start(page, lefty);
        const r = await page.evaluate(
          () =>
            new Promise<{ frames: number; most: number; onHp: number }>((done) => {
              const m = window.__mca as any;
              const hud = m.hud();
              const item = { icon: 'sword', color: '#4da3ff', autoSold: false };
              m.app.bus.emit('loot', { gold: 40, items: Array.from({ length: 10 }, () => item) });
              let frames = 0;
              let most = 0;
              let onHp = 0;
              const t0 = performance.now();
              const tick = () => {
                const hp = hud.hpText.getBounds();
                const o = hud.hpText.parentContainer;
                const box = { x: hp.x + (o?.x ?? 0), y: hp.y + (o?.y ?? 0), r: hp.x + (o?.x ?? 0) + hp.width, b: hp.y + (o?.y ?? 0) + hp.height };
                const on = hud.loot.slots.filter((s: any) => s.on && s.size > 0);
                most = Math.max(most, on.length);
                onHp += on.filter((s: any) => s.x > box.x && s.x < box.r && s.y > box.y && s.y < box.b).length;
                frames++;
                if (performance.now() - t0 < 2500) requestAnimationFrame(tick);
                else done({ frames, most, onHp });
              };
              requestAnimationFrame(tick);
            }),
        );
        expect(r.most).toBeGreaterThan(0);
        expect(r.most).toBeLessThanOrEqual(10);
        expect(r.onHp, `${r.frames} khung`).toBe(0);
        await expect(page.locator('.toast')).toHaveCount(0);
      });

    for (const lefty of [false, true])
      test(`AC-103G-58-1, 58-2, 58-3: thẻ boss không che nút, cần ảo; thanh máu cùng lúc (${lefty ? 'tay trái' : 'tay phải'})`, async ({ page }) => {
        test.setTimeout(300_000);
        await start(page, lefty);
        // Đóng băng ván ngay khi thẻ dựng xong, để máy chậm không lỡ mất 1,5 s.
        await page.evaluate(() => {
          const m = window.__mca as any;
          const tick = () => {
            if (m.maze()?.world.level.id === 'boss:forest' && m.hud()?.bossCardView) return void m.maze().setMapPause(true);
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          void m.load('boss:forest', 'guardian');
        });
        await page.waitForFunction(() => (window.__mca as any).maze()?.mapPaused === true, null, { timeout: 120_000 });
        const r = await page.evaluate(() => {
          const hud = (window.__mca as any).hud();
          const b = hud.bossCardView.c.getBounds();
          const g = hud.touchUi.geometry();
          return {
            card: hud.toCss(b.x, b.y, b.width, b.height),
            controls: [...hud.touchUi.buttonRects().map((x: any) => x.r), g.rest],
            bar: !!hud.bossBar?.g.visible,
            input: !!hud.bossCardView.c.input,
            screen: { w: innerWidth, h: innerHeight },
          };
        });
        await shot(page, `58_${w}_${lefty ? 'trai' : 'phai'}`);
        expect(r.bar).toBe(true);
        expect(r.input).toBe(false);
        expect(r.card.y + r.card.h).toBeLessThanOrEqual(r.screen.h);
        for (const c of r.controls as Box[]) expect(hit(r.card as Box, c), JSON.stringify([r.card, c])).toBe(false);
      });

    test('AC-103G-60-1, 60-3, 60-4: lối sáng đổi theo mục tiêu, không mục tiêu thì tắt; nhãn né HUD; giảm chuyển động đứng yên', async ({ page }) => {
      test.setTimeout(300_000);
      await start(page, false);
      const aim = async (region: string | null) => {
        await page.evaluate((g) => {
          const app = (window.__mca as any).app;
          app.storyHint = () => ({ text: '', region: g });
        }, region);
        await page.waitForFunction((g) => (window.__mca as any).maze().villageGate === g, region, { timeout: 30_000 });
        await page.waitForTimeout(700); // nhãn đo lại mỗi 0,2 s
      };
      const view = () =>
        page.evaluate(() => {
          const m = window.__mca as any;
          const maze = m.maze();
          const v = maze.levelView.village;
          const cam = maze.cameras.main;
          const c = maze.game.canvas.getBoundingClientRect();
          const k = c.width / cam.worldView.width;
          return {
            gate: maze.villageGate as string | null,
            arrows: v.arrows.filter((a: any) => a.visible).map((a: any) => [Math.round(a.x), Math.round(a.y)]),
            labels: v.labels
              .filter((l: any) => l.text.visible)
              .map((l: any) => { const b = l.text.getBounds(); return { x: c.left + (b.x - cam.worldView.x) * k, y: c.top + (b.y - cam.worldView.y) * k, w: b.width * k, h: b.height * k }; }),
            blocks: m.hud().blockRects() as Box[],
            goal: m.hud().objFullText as string,
            nudge: maze.nudgeSnap()?.kind ?? null,
          };
        });

      await aim('forest');
      const forest = await view();
      expect(forest.arrows.length).toBeGreaterThan(0);
      expect(forest.goal).toContain('đi theo lối sáng');
      expect(forest.nudge).toBe('village');
      for (const l of forest.labels) for (const b of forest.blocks) expect(hit(l, b), JSON.stringify([l, b])).toBe(false);
      await shot(page, `60_${w}_rung`);

      await page.evaluate(() => { const app = (window.__mca as any).app; app.updateSettings({ cheats: true }); return app.runCheat('movung'); });
      await aim('crystal_mine');
      const mine = await view();
      expect(mine.arrows).not.toEqual(forest.arrows);
      expect(mine.goal).not.toContain('cổng Rừng');

      await page.evaluate(() => (window.__mca as any).app.updateSettings({ reduceMotion: true }));
      await page.waitForTimeout(500);
      const still = (await view()).arrows;
      await page.waitForTimeout(700);
      expect((await view()).arrows).toEqual(still);

      await aim(null);
      const none = await view();
      expect(none.arrows).toEqual([]);
      expect(none.goal).not.toContain('lối sáng');
      expect(none.goal).not.toContain('cổng');
      expect(none.nudge).toBeNull();
    });
  });
}
