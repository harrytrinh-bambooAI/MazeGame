import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-393 + K-397: vật bổ trợ trên map — nhặt → hàng icon HUD (≤ 3, ≥ 44 px, aria-label, vòng thời gian, không số đếm ngược), hết giờ thì tắt.
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; const m = window.__mca.maze(); ${body} })()`) as Promise<T>;

const SIZES = [
  { w: 667, h: 375, sa: '' },
  { w: 932, h: 430, sa: '' },
  { w: 812, h: 375, sa: '0,50,21,50' },
];

for (const { w, h, sa } of SIZES) {
  test(`vật bổ trợ ${w}×${h}${sa ? ' sa ' + sa : ''}: nhặt 4 → HUD 3 icon ≥ 44 px có aria-label, hết giờ → tắt`, async ({ page }, info) => {
    await page.setViewportSize({ width: w, height: h });
    await newGameByKeyboard(page, 'Bo', sa ? { query: `&sa=${sa}` } : {});
    await run(page, "await app.play(app.store.get().charId, 'gen:forest:b393-1');");
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:b393-1' && !!window.__mca?.maze()?.feel);
    await run(page, 'm.god = true;');
    expect(await run<boolean>(page, 'return m.feel.trialPos === null;')).toBe(true);
    // Nhặt 4 loại có thời gian (+ 1 tức thì) → chỉ hiện 3 cái hết hạn muộn nhất.
    for (const k of ['speed', 'damage', 'regen', 'lantern']) expect(await run<boolean>(page, `return m.feel.debugBuffHere("${k}");`)).toBe(true);
    await expect.poll(() => run<number>(page, 'return m.world.buffDrops.length;')).toBe(0);
    await run(page, 'const t = m.world.time; m.world.hero.buffUntil.speed = t + 5000; m.world.hero.buffUntil.damage = t + 9000; m.world.hero.buffUntil.regen = t + 14000; m.world.hero.buffUntil.lantern = t + 50000;');
    const icons = page.getByTestId('buff-icon');
    await expect(icons).toHaveCount(3);
    expect(await icons.evaluateAll((els) => els.map((e) => e.getAttribute('data-kind')))).toEqual(['regen', 'damage', 'lantern']);
    const boxes = await icons.evaluateAll((els) => els.map((e) => ({ label: e.getAttribute('aria-label'), r: e.getBoundingClientRect().toJSON() })));
    for (const b of boxes) {
      expect(b.label).toBeTruthy();
      expect(b.r.width).toBeGreaterThanOrEqual(44);
      expect(b.r.height).toBeGreaterThanOrEqual(44);
      expect(b.r.right).toBeLessThanOrEqual(w - (sa ? 50 : 0) + 1);
      expect(b.r.bottom).toBeLessThanOrEqual(h - (sa ? 21 : 0) + 1);
    }
    // Không đè khung nhân vật trái, nút cảm ứng, khung mục tiêu.
    const others = await page.evaluate(() =>
      ['touch-status', 'touch-objective'].map((t) => document.querySelector(`[data-testid="${t}"]`)?.getBoundingClientRect().toJSON()).concat([...document.querySelectorAll('.tb')].filter((e) => !(e as HTMLElement).hidden && (e as HTMLElement).offsetWidth).map((e) => e.getBoundingClientRect().toJSON())),
    );
    for (const o of others) {
      if (!o) continue;
      for (const b of boxes) expect(b.r.left >= o.right || b.r.right <= o.left || b.r.top >= o.bottom || b.r.bottom <= o.top, `đè ${JSON.stringify(o)} vs ${JSON.stringify(b.r)}`).toBe(true);
    }
    await page.screenshot({ path: info.outputPath(`buff-hud-${w}x${h}.png`) });
    expect(await page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight)).toBeLessThanOrEqual(1);
    // Tua tới hết giờ → mất hết.
    await run(page, 'for (const k of ["speed","damage","regen","lantern"]) m.world.hero.buffUntil[k] = m.world.time + 100;');
    await expect(icons).toHaveCount(0);
    expect(await run<boolean>(page, 'return m.world.hero.buffOn("damage", m.world.time);')).toBe(false);
  });
}
