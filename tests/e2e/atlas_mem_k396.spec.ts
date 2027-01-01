import { expect, test } from '@playwright/test';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';

// K-251229-396: bộ nhớ texture khi vào map / đổi vùng (dpr 2 → atlas @2x). Giải mã ≈ rộng × cao × 4 byte mỗi texture đang sống.
if (process.env['K396_BROWSER'] === 'webkit') test.use({ browserName: 'webkit' });
test.use({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, hasTouch: true });

const mem = (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    const tm = window.__mca!.game.textures;
    let bytes = 0;
    let n = 0;
    const big: string[] = [];
    for (const k of tm.getTextureKeys()) {
      if (k.startsWith('__') || k.startsWith('ph_')) continue;
      const src = tm.get(k).source[0];
      if (!src || !src.width) continue;
      bytes += src.width * src.height * 4;
      n++;
      if (src.width * src.height >= 1_000_000) big.push(`${k}:${Math.round((src.width * src.height * 4) / 1048576)}`);
    }
    return { n, mb: Math.round(bytes / 1048576), big } as { n: number; mb: number; big: string[] };
  });

test('đổi vùng Rừng → Mỏ → Làng → Lâu Đài → Rừng: đo texture, không thiếu hình, không pageerror', async ({ page }) => {
  const errs: string[] = [];
  const warns: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errs.push(m.text());
    if (m.type() === 'warning' && /texture|frame|missing/i.test(m.text())) warns.push(m.text());
  });
  await skipTutorials(page);
  await page.goto('/?res=2');
  await expect(page.getByTestId('register-name')).toBeFocused();
  await page.keyboard.type('Bo');
  await submitCreate(page);
  await waitForMaze(page);
  const out: string[] = [];
  for (const [label, id] of [['Rừng', 'gen:forest:k396a'], ['Mỏ', 'gen:crystal_mine:k396b'], ['Làng', 'village'], ['Lâu Đài', 'gen:sun_moon_castle:k396c'], ['Rừng lại', 'gen:forest:k396d']] as const) {
    expect(await page.evaluate((l) => window.__mca!.load(l, 'ranger', 'k396'), id), label).toBe(true);
    await page.waitForTimeout(2500);
    const m = await mem(page);
    out.push(`${label}: ${m.n} texture ≈ ${m.mb} MB`);
    if (process.env['K396_LIST']) console.log('K396L ' + label + ' ' + m.big.join(' '));
    // tile của vùng phải có (khung nền vẽ được): mọi tile atlas của vùng đang vào đã nạp
    const need = await page.evaluate(() => {
      const sc = window.__mca!.maze()!;
      return { tiles: sc.textures.getTextureKeys().filter((k) => k.startsWith('tiles_')) };
    });
    expect(need.tiles.length, label + ' có tile').toBeGreaterThan(0);
    expect(m.mb, label + ' texture MB (trước K-396: 256–356)').toBeLessThan(270);
  }
  console.log('K396 ' + out.join(' | '));
  expect(warns, warns.join('\n')).toEqual([]);
  expect(errs, errs.join('\n')).toEqual([]);
});
