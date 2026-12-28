import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(180_000);

// B-K-251229-300 · US-090-1..4, 7 (bộ map, cờ MAP_SKIN_LIVE). TC-090-1-4, 2-3, 2-4, 2-6, 2-7, 3-1..3-12 (phần có hình), 7-2.
// Ảnh: Docs/qa/b300/. Chưa có hình cho Robot / Pha Lê / Nhà Cây (`soon`) nên thẻ bị ẩn: AC-090-3-4 (3 thẻ) và 3-7 (thẻ 🔒) chờ art.
const OUT = 'Docs/qa/b300';
mkdirSync(OUT, { recursive: true });
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];
const REGIONS = ['village', 'forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];


async function boot(page: Page, o: { off?: boolean; skins?: string[] } = {}) {
  if (o.off) await page.addInitScript(() => ((window as unknown as { __mapSkinOff: boolean }).__mapSkinOff = true));
  await newGameByKeyboard(page, 'Kem');
  return page.evaluate(async (skins) => {
    const { app } = window.__mca!;
    const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 5_000_000, flags: skins });
    return charId;
  }, o.skins ?? []);
}
const choose = (page: Page, charId: string, regionId: string, skinId: string | null) =>
  page.evaluate(([c, r, s]) => window.__mca!.app.service.dispatch({ type: 'mapskin.choose', charId: c, requestId: crypto.randomUUID(), regionId: r, skinId: s }), [charId, regionId, skinId] as const);
const enter = async (page: Page, charId: string, level: string) => {
  const region = level.split(':')[1]!;
  await page.evaluate(() => ((window as unknown as { __old: unknown }).__old = window.__mca!.maze()?.world ?? null));
  await page.evaluate(([c, l]) => window.__mca!.app.play(c!, l!), [charId, level]);
  await page.waitForFunction((r) => { const m = window.__mca!.maze(); return !!m && m.world !== (window as unknown as { __old: unknown }).__old && m.world.level.regionId === r && !!m.levelView; }, region, { timeout: 90_000 });
  await waitForMaze(page);
};
const tileset = (page: Page) => page.evaluate(() => window.__mca!.maze()!.levelView.decor.tileset);
const openSkins = async (page: Page, charId: string) => {
  await page.evaluate(async (c) => { await window.__mca!.app.endMaze(); await window.__mca!.app.openBase(c, 'mapskin'); }, charId);
  await expect(page.getByTestId('mapskin')).toBeVisible();
};

test.describe('Vẽ map theo bộ (US-090-2)', () => {
  test('TC-090-2-3/7-2: cờ Neon ở Rừng → tileGroup Neon, khung nền từ atlas Neon; chỉ tải atlas bộ đang dùng (2-7)', async ({ page }) => {
    const reqs: string[] = [];
    page.on('request', (r) => /tiles_neon_/.test(r.url()) && reqs.push(r.url()));
    const id = await boot(page);
    await choose(page, id, 'forest', 'neon');
    await enter(page, id, 'gen:forest:b300a');
    expect(await tileset(page)).toBe('tiles_neon_forest');
    expect(await page.evaluate(() => window.__mca!.maze()!.textures.exists('tileset:tiles_neon_forest:1'))).toBe(true);
    const names = new Set(reqs.map((u) => /tiles_neon_[a-z_]+/.exec(u)![0]));
    expect([...names]).toEqual(['tiles_neon_forest']); // không tải 5 bộ còn lại
    await page.screenshot({ path: `${OUT}/neon-forest-game-day.png` });
  });

  test('chưa chọn → Gốc, không tải atlas Neon', async ({ page }) => {
    const reqs: string[] = [];
    page.on('request', (r) => /tiles_neon_/.test(r.url()) && reqs.push(r.url()));
    const id = await boot(page);
    await enter(page, id, 'gen:forest:b300b');
    expect(await tileset(page)).toBe('tiles_forest');
    expect(reqs).toEqual([]);
  });

  test('TC-090-1-4: cờ TẮT, save có cờ Neon → vẽ Gốc, không có tab chọn bộ', async ({ page }) => {
    const id = await boot(page, { off: true, skins: ['mapskin:forest:neon'] });
    await enter(page, id, 'gen:forest:b300c');
    expect(await tileset(page)).toBe('tiles_forest');
    await page.evaluate(async (c) => { await window.__mca!.app.endMaze(); await window.__mca!.app.openBase(c, 'bag'); }, id);
    await expect(page.getByTestId('base-tab-pet')).toBeVisible();
    await expect(page.getByTestId('base-tab-mapskin')).toHaveCount(0);
  });

  test('TC-090-2-4: cùng seed, có / không bộ Neon: lưới mê cung giống hệt', async ({ page }) => {
    const id = await boot(page);
    const grid = () => page.evaluate(() => JSON.stringify(window.__mca!.maze()!.world.grid));
    await enter(page, id, 'gen:forest:b300d');
    const a = await grid();
    await choose(page, id, 'forest', 'neon');
    await enter(page, id, 'gen:forest:b300d');
    expect(await tileset(page)).toBe('tiles_neon_forest');
    expect(await grid()).toBe(a);
  });

  test('TC-090-2-6: atlas Neon lỗi tải → map vào được, vẽ Gốc, thẻ Neon có ⚠', async ({ page }) => {
    await page.route(/tiles_neon_forest/, (r) => r.abort());
    const id = await boot(page);
    await choose(page, id, 'forest', 'neon');
    await enter(page, id, 'gen:forest:b300e');
    expect(await tileset(page)).toBe('tiles_forest');
    await openSkins(page, id);
    await page.getByTestId('mapskin-region-forest').click();
    await expect(page.getByTestId('mapskin-warn-neon')).toBeVisible();
  });
});

for (const { w, h } of SIZES) {
  test.describe(`Màn chọn bộ map ${w}x${h} (US-090-3)`, () => {
    test.use({ viewport: { width: w, height: h } });

    test('TC-090-3-1..3-6, 3-8, 3-10..3-12, 7-2: tab, 6 vùng, thẻ, chọn đổi ngay, cờ, không cuộn, nút ≥ 44, DOM sạch', async ({ page }) => {
      const id = await boot(page);
      await openSkins(page, id);
      // 3-1: tab nằm cạnh tab Đồng hành; 3-2: 6 nút vùng ≥ 52, role=tab, tên "Vùng <tên>".
      const tabs = await page.getByTestId('base-tab-pet').evaluate((e) => e.nextElementSibling?.getAttribute('data-testid'));
      expect(tabs).toBe('base-tab-mapskin');
      const rt = page.getByRole('tab', { name: /^Vùng / });
      await expect(rt).toHaveCount(6);
      for (const b of await rt.all()) {
        const r = (await b.boundingBox())!;
        expect(r.width, 'vùng ≥ 52').toBeGreaterThanOrEqual(52);
        expect(r.height).toBeGreaterThanOrEqual(52);
      }
      for (const r of REGIONS) {
        await page.getByTestId(`mapskin-region-${r}`).click();
        const regionName = await page.getByTestId(`mapskin-region-${r}`).getAttribute('aria-label');
        const group = page.getByRole('radiogroup', { name: new RegExp(`^Bộ map vùng `) });
        await expect(group).toHaveCount(1);
        const cards = group.getByRole('radio');
        const n = await cards.count();
        expect(n, `${r} ≤ 3 thẻ`).toBeLessThanOrEqual(3);
        expect(n).toBeGreaterThanOrEqual(2); // Gốc + Neon (bộ riêng chưa có hình thì ẩn)
        expect(await cards.first().getAttribute('data-testid'), 'thẻ đầu là Gốc').toBe('mapskin-card-orig');
        for (const c of await cards.all()) {
          const b = (await c.boundingBox())!;
          expect(b.width).toBeGreaterThanOrEqual(140 - 1);
          expect(b.height).toBeGreaterThanOrEqual(120 - 1);
          expect((await c.innerText()).trim().split(/\s+/).length, 'tên ≤ 2 từ (+ icon)').toBeLessThanOrEqual(3);
        }
        expect(regionName).toMatch(/^Vùng /);
      }
      // 3-6: bấm Neon ở Rừng → đổi ngay, không hộp xác nhận, thẻ chọn có ✓ + aria-label, cờ được ghi.
      await page.getByTestId('mapskin-region-forest').click();
      await page.getByTestId('mapskin-card-neon').click();
      await expect(page.getByTestId('mapskin-card-neon')).toHaveAttribute('aria-checked', 'true');
      await expect(page.getByTestId('mapskin-card-neon')).toHaveAttribute('aria-label', 'Bộ map Neon, vùng Rừng Đom Đóm, đang chọn');
      await expect(page.getByTestId('mapskin-card-orig')).toHaveAttribute('aria-checked', 'false');
      expect(await page.locator('.overlay.modal, [role=dialog]').count()).toBe(0);
      const flags = await page.evaluate(() => { const a = window.__mca!.app; return Object.keys(a.service.view(a.store.get().charId!)!.character.flags).filter((f) => f.startsWith('mapskin:')); });
      expect(flags).toEqual(['mapskin:forest:neon']);
      // chọn lại Gốc xoá cờ
      await page.getByTestId('mapskin-card-orig').click();
      await expect(page.getByTestId('mapskin-card-orig')).toHaveAttribute('aria-checked', 'true');
      // 3-10: không cuộn dọc ở mọi vùng; nút trong màn; 3-12: không ô nhập / liên kết / tiền.
      for (const r of REGIONS) {
        await page.getByTestId(`mapskin-region-${r}`).click();
        const a = await page.evaluate(() => ({
          scroll: [document.documentElement, ...document.querySelectorAll<HTMLElement>('.overlay')].filter((e) => e.scrollHeight > e.clientHeight + 1).length,
          small: [...document.querySelectorAll<HTMLElement>('.mapskin button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 44 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).length,
          bad: document.querySelectorAll('.mapskin input, .mapskin textarea, .mapskin a[href]').length,
          money: /vàng|\$|₫|nạp/i.test(document.querySelector('.mapskin')?.textContent ?? ''),
          tr: [...document.querySelectorAll<HTMLElement>('.mapskin *')].filter((e) => getComputedStyle(e).transitionDuration !== '0s' || getComputedStyle(e).animationName !== 'none').length,
        }));
        expect(a, `${w}x${h} ${r}`).toEqual({ scroll: 0, small: 0, bad: 0, money: false, tr: 0 });
      }
      await page.getByTestId('mapskin-region-forest').click();
      await page.screenshot({ path: `${OUT}/base-mapskin-forest-${w}x${h}.png` });
    });
  });
}

for (const { w, h } of SIZES) {
  test.describe(`Ảnh Neon trong game ${w}x${h} (TC-090-2-8)`, () => {
    test.use({ viewport: { width: w, height: h } });
    test('Rừng + Mỏ Pha Lê: vẽ được ngày và đêm, không lỗi console, không cuộn dọc', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      const id = await boot(page);
      for (const [region, tag] of [['forest', 'forest'], ['crystal_mine', 'mine']] as const) {
        await choose(page, id, region, 'neon');
        await enter(page, id, `gen:${region}:b300shot`);
        expect(await tileset(page)).toBe(`tiles_neon_${region}`);
        await page.evaluate(() => window.__mca!.god(true));
        await page.waitForTimeout(600);
        await page.screenshot({ path: `${OUT}/neon-${tag}-game-day-${w}x${h}.png` });
        await page.evaluate(() => { window.__mca!.maze()!.world.time = 5 * 60_000 + 120_000; });
        await page.waitForTimeout(600);
        expect(await page.evaluate(() => window.__mca!.maze()!.world.clock.phase)).toBe('night');
        await page.screenshot({ path: `${OUT}/neon-${tag}-game-night-${w}x${h}.png` });
        expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
      }
      expect(errors.filter((e) => !/GL Driver|GPU stall|favicon/.test(e))).toEqual([]);
    });
  });
}
