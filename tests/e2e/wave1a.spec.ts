import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Đợt 1A: cảm giác chiến đấu (zoom điện thoại, số nảy ≤ 12, vòng chuỗi, rung/giảm chuyển động, né hoàn hảo, Pin kỹ năng).
// Chạy: npx playwright test -c playwright.agentA.config.ts --workers=1 tests/e2e/wave1a.spec.ts (cổng 5211). Ảnh: test-results-agentA-shots/.
mkdirSync('test-results-agentA-shots', { recursive: true });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const SIZES = [
  { w: 667, h: 375 },
  { w: 932, h: 430 },
] as const;

const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; const m = window.__mca.maze(); ${body} })()`) as Promise<T>;

async function boot(page: Page, reduceMotion = false) {
  await newGameByKeyboard(page, 'Bo');
  if (reduceMotion) await run(page, 'app.updateSettings({ reduceMotion: true });');
  await run(page, "await app.play(app.store.get().charId, 'gen:forest:w1a-1');");
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:w1a-1' && !!window.__mca?.maze()?.feel);
  // Đếm số lần rung camera (hiệu ứng rung ngắn 70 ms — kiểm cờ isRunning giữa hai lệnh evaluate dễ trượt).
  await run(page, 'm.god = true; const c = m.cameras.main; c.__shakes = 0; const o = c.shake.bind(c); c.shake = (...a) => { c.__shakes++; return o(...a); };');
}

/** Gửi `n` đòn trúng giả (sự kiện sim giả) vào lớp hình — sim không đổi. */
const fakeHits = (page: Page, n: number) =>
  run(
    page,
    `const e = m.world.enemies.find((x) => x.alive) ?? { uid: -9, pos: m.world.hero.pos };
     for (let i = 0; i < ${n}; i++) m.onSimEvent({ type: 'enemyHit', uid: e.uid, damage: 7, x: m.world.hero.pos.x + 40, y: m.world.hero.pos.y, killed: false });`,
  );

async function noScrollBigButtons(page: Page) {
  const bad = await page.evaluate(() => {
    const out: string[] = [];
    const d = document.documentElement;
    if (d.scrollHeight > d.clientHeight + 1) out.push(`scroll ${d.scrollHeight}>${d.clientHeight}`);
    for (const b of document.querySelectorAll<HTMLElement>('[data-testid=touch-controls] .tb')) {
      const r = b.getBoundingClientRect();
      if (r.width && (r.width < 44 || r.height < 44)) out.push(`small ${b.dataset.testid} ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    return out;
  });
  expect(bad).toEqual([]);
}

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('zoom điện thoại 1,3×, số nảy ≤ 12, vòng chuỗi, rung + khựng; không cuộn, nút ≥ 44 px', async ({ page }) => {
      await boot(page);
      await expect.poll(() => run<number>(page, 'return m.cameras.main.zoom;'), { timeout: 5000 }).toBeCloseTo(1.3, 2);
      await fakeHits(page, 3);
      expect(await run<boolean>(page, 'return m.feel.combo.shown(m.world.time);')).toBe(true);
      expect(await run<number>(page, 'return m.cameras.main.__shakes;')).toBeGreaterThan(0);
      await fakeHits(page, 25);
      expect(await run<number>(page, 'return m.fx.activeNumbers;')).toBeLessThanOrEqual(12);
      await page.screenshot({ path: `test-results-agentA-shots/combo-${w}x${h}.png` });
      await noScrollBigButtons(page);
    });

    test('giảm chuyển động: không rung, không khựng/chậm', async ({ page }) => {
      await boot(page, true);
      await fakeHits(page, 4);
      expect(await run<number>(page, 'return m.cameras.main.__shakes;')).toBe(0);
      expect(await run<number>(page, 'return m.anims.globalTimeScale;')).toBe(1);
      // Vẫn có vòng chuỗi (chỉ hình tĩnh).
      expect(await run<boolean>(page, 'return m.feel.combo.shown(m.world.time);')).toBe(true);
      await noScrollBigButtons(page);
    });

    test('né hoàn hảo: ở trong vùng cam rồi ra trước khi đòn rơi → lấp lánh', async ({ page }) => {
      await boot(page);
      await run(
        page,
        `const p = m.world.hero.pos; const s = { type: 'circle', from: { x: p.x, y: p.y }, radius: 60 };
         const t0 = m.world.time; m.feel.dodge.telegraph(s, t0, 500);
         // Theo thời gian sim (không phụ thuộc tốc độ máy): "bước ra" ở 300 ms, trước khi đòn rơi ở 500 ms.
         const f = () => { if (m.world.time >= t0 + 300) { s.from = { x: -99999, y: -99999 }; m.events.off('prestep', f); } };
         m.events.on('prestep', f);`,
      );
      await expect.poll(() => run<number>(page, 'return m.feel.perfectDodges;'), { timeout: 20_000 }).toBeGreaterThanOrEqual(1);
      await page.screenshot({ path: `test-results-agentA-shots/dodge-${w}x${h}.png` });
    });

    test('Pin kỹ năng: nhặt → dùng thử phím L, hết giờ → khóa lại', async ({ page }) => {
      await boot(page);
      expect(await run<boolean>(page, 'return !!m.world.hero.skills.L;')).toBe(false);
      await expect(page.getByTestId('touch-l')).toHaveClass(/locked/);
      expect(await run<boolean>(page, 'return m.feel.debugTrialHere();')).toBe(true);
      await expect.poll(() => run<boolean>(page, 'return !!m.world.hero.skills.L;')).toBe(true);
      await expect(page.getByTestId('touch-l')).not.toHaveClass(/locked/);
      await page.screenshot({ path: `test-results-agentA-shots/trial-${w}x${h}.png` });
      await noScrollBigButtons(page);
      // Cấp thật không đổi; tua nhanh qua thời gian dùng thử → khóa lại.
      expect(await run<number>(page, 'return app.character.level;')).toBe(1);
      await run(page, 'm.feel.trial.start(m.world.time - 1, 0, m.feel.trial.pick);');
      await expect.poll(() => run<boolean>(page, 'return !!m.world.hero.skills.L;')).toBe(false);
    });
  });
}
