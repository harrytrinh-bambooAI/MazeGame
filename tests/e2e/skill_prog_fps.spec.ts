import { expect, test } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// K-251230-513 · Jarvis chốt 3: lớp sáng thêm không làm tụt quá 5 fps so với trước ở chế độ máy yếu sẵn có (điện thoại 667×375, trần hạt 120).
// So A/B trong CÙNG một trang (xen kẽ tắt / bật bảng mạnh dần, mỗi đoạn FPS_SECS giây) để tải máy ảnh hưởng đều hai bên. Bắn liên tục chiêu mốc 40–50 (nhiều hạt nhất).
const SECS = Number(process.env['FPS_SECS'] ?? 8);
type Prog = { cfg: unknown };

test('lớp mạnh dần không làm tụt quá 5 fps (667×375, bắn liên tục mốc 40–50)', async ({ page }) => {
  test.setTimeout(SECS * 6 * 1000 + 120_000);
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: 667, height: 375 });
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.locator('.class-card', { hasText: 'Pháp sư' }).click();
  await page.getByTestId('register-name').fill('Bo');
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.waitForFunction('window.__mca.maze().world.time >= 1500', null, { timeout: 30_000 });
  await page.evaluate(() => {
    window.__mca!.app.updateSettings({ cheats: true });
    window.__mca!.god(true);
    window.__mca!.stress(24);
    (window as unknown as { __cfg: unknown }).__cfg = (window.__mca!.maze() as unknown as { fx: { prog: Prog } }).fx.prog.cfg;
  });
  const ids = ['kit_mage_bang_50', 'kit_mage_set_40', 'kit_mage_lua_50', 'kit_mage_set_50'];
  const run = async (on: boolean) => {
    await page.evaluate((o) => {
      (window.__mca!.maze() as unknown as { fx: { prog: Prog } }).fx.prog.cfg = o ? (window as unknown as { __cfg: unknown }).__cfg : null;
    }, on);
    const f0 = await page.evaluate(() => window.__mca!.game.loop.frame);
    const t0 = Date.now();
    let i = 0;
    while (Date.now() - t0 < SECS * 1000) {
      await page.evaluate((id) => {
        const m = window.__mca!.maze()!;
        const w = m.world;
        const s = window.__mca!.app.content.classKit.skills.find((x) => x.id === id)!;
        w.hero.skills.K = s as never;
        w.hero.mana = 9999;
        w.hero.iframesUntil = w.time + 5000;
        w.hero.cooldownUntil.K = 0;
        if (w.enemies.filter((e) => e.alive).length < 12) window.__mca!.stress(24);
      }, ids[i++ % ids.length]!);
      await page.keyboard.press('k');
      await page.waitForTimeout(120);
    }
    const f1 = await page.evaluate(() => window.__mca!.game.loop.frame);
    return ((f1 - f0) * 1000) / (Date.now() - t0);
  };
  const off: number[] = [];
  const on: number[] = [];
  for (let r = 0; r < 2; r++) {
    off.push(await run(false));
    on.push(await run(true));
  }
  const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  console.log('FPS ' + JSON.stringify({ off: off.map((x) => +x.toFixed(1)), on: on.map((x) => +x.toFixed(1)), avgOff: +avg(off).toFixed(1), avgOn: +avg(on).toFixed(1) }));
  expect(avg(on), `fps bật (${avg(on).toFixed(1)}) so với tắt (${avg(off).toFixed(1)})`).toBeGreaterThanOrEqual(avg(off) - 5);
  expect(errs, errs.join('\n')).toEqual([]);
});
