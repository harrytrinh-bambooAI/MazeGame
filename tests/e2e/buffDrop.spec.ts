import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-393: vật bổ trợ trên map — nhặt → HUD hiện icon + vòng thời gian, hết giờ thì tắt (667×375).
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true, viewport: { width: 667, height: 375 } });

const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; const m = window.__mca.maze(); ${body} })()`) as Promise<T>;

test('vật bổ trợ: nhặt → HUD có icon, hết giờ → tắt; không còn Pin kỹ năng', async ({ page }, info) => {
  await newGameByKeyboard(page, 'Bo');
  await run(page, "await app.play(app.store.get().charId, 'gen:forest:b393-1');");
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:b393-1' && !!window.__mca?.maze()?.feel);
  await run(page, 'm.god = true;');
  expect(await run<boolean>(page, 'return m.feel.trialPos === null;')).toBe(true);
  expect(await run<boolean>(page, 'return m.feel.debugBuffHere("speed");')).toBe(true);
  await expect.poll(() => run<string[]>(page, 'return m.feel.buffHudKinds;')).toEqual(['speed']);
  expect(await run<number>(page, 'return m.world.buffDrops.length;')).toBe(0);
  expect(await run<boolean>(page, 'return m.world.hero.buffOn("speed", m.world.time);')).toBe(true);
  await page.screenshot({ path: info.outputPath('buff-hud-667x375.png') });
  const scroll = await page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight);
  expect(scroll).toBeLessThanOrEqual(1);
  // Tua tới gần hết giờ → HUD tắt.
  await run(page, 'm.world.hero.buffUntil.speed = m.world.time + 200;');
  await expect.poll(() => run<string[]>(page, 'return m.feel.buffHudKinds;')).toEqual([]);
  expect(await run<boolean>(page, 'return m.world.hero.buffOn("speed", m.world.time);')).toBe(false);
});
