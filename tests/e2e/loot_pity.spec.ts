import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-251 (Charlie): dải N chấm cam bảo đảm Huyền thoại ở màn thắng boss và chip phòng boss (LOOT-BOSS-ELITE §3).
// Chạy: PW_PORT=5327 npx playwright test tests/e2e/loot_pity.spec.ts --project=chromium --workers=1
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000, hasTouch: true, isMobile: true });

const SIZES = [
  { w: 932, h: 430 },
  { w: 667, h: 375 },
  { w: 1180, h: 820 },
] as const;

const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

async function noScroll(page: Page) {
  const bad = await page.evaluate(() => [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay')].filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => `${e.className || e.tagName} ${e.scrollHeight}>${e.clientHeight}`));
  expect(bad).toEqual([]);
}

async function boot(page: Page) {
  await newGameByKeyboard(page, 'Pi');
  await app(page, "await app.play(app.store.get().charId, 'gen:forest:k251-1');");
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:k251-1');
}

/** Hạ boss lần k (khóa riêng) → kết quả claim. */
const defeat = (page: Page, k: number) =>
  app<{ pity?: { count: number; need: number; guaranteed: boolean }; items: { rarity?: string }[] }>(
    page,
    `const c = app.store.get().charId; app.closeBossPick(); return await app.bossDefeated({ bossId: 'moss_bear', key: 'k251-' + ${k}, regionId: 'forest', level: 8 });`,
  );

for (const { w, h } of SIZES) {
  test(`bảo đảm Huyền thoại: dải chấm tăng 1, lần N ra món cam + về 0 · ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await boot(page);
    const need = await app<number>(page, 'return app.content.loot.live.pity.medium;');
    expect(need).toBe(5);

    // Hạ boss nhiều lần. Rơi Huyền thoại tự nhiên cũng đặt lại bộ đếm (luật có sẵn) nên đi tới khi gặp lần bảo đảm.
    let prev = 0;
    let up = 0;
    let rN: Awaited<ReturnType<typeof defeat>> | undefined;
    for (let k = 1; k <= 80 && !rN; k++) {
      const r = await defeat(page, k);
      expect(r.pity).toBeTruthy();
      const { count, guaranteed } = r.pity!;
      await expect(page.getByTestId('boss-pick')).toBeVisible({ timeout: 10_000 });
      const dots = page.getByTestId('boss-pick').getByTestId('pity-dots');
      await expect(dots).toHaveAttribute('data-count', String(count));
      await expect(dots.locator('.pity-dot')).toHaveCount(need);
      await expect(dots.locator('.pity-dot.on')).toHaveCount(count);
      if (count === prev + 1) up++; // dải tăng đúng 1
      else expect(count).toBe(0); // hoặc về 0 (Huyền thoại tự nhiên / bảo đảm)
      if (k === 1) await noScroll(page);
      if (guaranteed) {
        expect(prev).toBe(need - 1); // lần thứ N
        expect(r.items.some((i) => i.rarity === 'legendary' || i.rarity === 'mythic')).toBe(true);
        await expect(dots).toHaveAttribute('data-guaranteed', '1');
        expect(await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid=pity-dots]')!).animationName)).toBe('pity-pulse');
        await noScroll(page);
        rN = r;
      } else await expect(dots).toHaveAttribute('data-guaranteed', '0');
      prev = count;
      if (!rN) await app(page, 'app.closeBossPick();');
    }
    expect(rN, 'phải gặp lần bảo đảm trong 80 lần hạ').toBeTruthy();
    expect(up).toBeGreaterThan(0);
    expect(await app<number>(page, 'return app.service.view(app.store.get().charId).character.bossPity;')).toBe(0);

    // Giảm chuyển động: không nhấp.
    await app(page, 'app.store.set({ settings: { ...app.store.get().settings, reduceMotion: true } });');
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid=pity-dots]')!).animationName)).toBe('none');
    await app(page, 'app.closeBossPick();');

    // Chip phòng boss (bảng độ khó ở Hành trình): dải cùng bộ đếm (0 sau lần bảo đảm).
    await app(page, "const c = app.store.get().charId; await app.service.dispatch({ type: 'dev.grant', charId: c, requestId: crypto.randomUUID(), exp: 0, flags: app.content.story.quests.filter((q) => q.region === 'forest' && q.kind === 'main').map((q) => 'story:' + q.id) }); app.openJourneys('forest');");
    await page.getByTestId('journey-boss').click();
    const chip = page.getByTestId('journey-diff-panel').getByTestId('pity-dots');
    await expect(chip).toHaveAttribute('data-count', '0');
    await expect(chip.locator('.pity-dot')).toHaveCount(need);
    await noScroll(page);
  });
}
