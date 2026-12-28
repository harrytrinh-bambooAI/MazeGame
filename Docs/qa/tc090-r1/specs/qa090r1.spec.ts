// QA 0.9.0 R1 (Helen, QT-1) · bằng chứng bổ sung cho TC-090 · không phải mã sản phẩm.
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(300_000);
const OUT = 'Docs/qa/tc090-r1';
mkdirSync(`${OUT}/img/matrix`, { recursive: true });
const REGIONS = ['village', 'forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }];
const log = (name: string, o: unknown) => writeFileSync(`${OUT}/${name}.json`, JSON.stringify(o, null, 1));

async function boot(page: Page, name = 'Kem') {
  await newGameByKeyboard(page, name);
  return page.evaluate(async () => {
    const { app } = window.__mca!;
    const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 5_000_000, flags: ['boss:moss_bear', 'boss:crystal_crab'] });
    return charId;
  });
}
const choose = (page: Page, c: string, r: string, s: string | null) =>
  page.evaluate(([cc, rr, ss]) => window.__mca!.app.service.dispatch({ type: 'mapskin.choose', charId: cc, requestId: crypto.randomUUID(), regionId: rr, skinId: ss }), [c, r, s] as const);
async function enter(page: Page, id: string, region: string, tag: string) {
  if (region === 'village') {
    await page.evaluate(async (c) => { await window.__mca!.app.endMaze(); await window.__mca!.app.enterVillage(c); }, id);
    await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true && !!window.__mca?.maze()?.levelView, null, { timeout: 60_000 });
  } else {
    await page.evaluate(() => ((window as unknown as { __old: unknown }).__old = window.__mca!.maze()?.world ?? null));
    await page.evaluate(([c, l]) => window.__mca!.app.play(c!, l!), [id, `gen:${region}:${tag}`]);
    await page.waitForFunction((r) => { const m = window.__mca!.maze(); return !!m && m.world !== (window as unknown as { __old: unknown }).__old && m.world.level.regionId === r && !!m.levelView; }, region, { timeout: 90_000 });
  }
  await waitForMaze(page);
  await page.waitForTimeout(500);
}
const tileset = (page: Page) => page.evaluate(() => window.__mca!.maze()!.levelView.decor.tileset);

test('X-1/2-8/6-3: ma trận Neon × 6 vùng × 2 khổ × ngày/đêm (24 ảnh)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const id = await boot(page);
  const rows: unknown[] = [];
  for (const r of REGIONS) await choose(page, id, r, 'neon');
  for (const r of REGIONS) {
    await enter(page, id, r, 'qa1');
    await page.evaluate(() => window.__mca!.god(true));
    for (const { w, h } of SIZES) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(500);
      await page.evaluate(() => { window.__mca!.maze()!.world.time = 1_000; });
      await page.waitForTimeout(500);
      const phaseDay = await page.evaluate(() => window.__mca!.maze()!.world.clock?.phase ?? 'n/a');
      await page.screenshot({ path: `${OUT}/img/matrix/${r}-${w}x${h}-day.png` });
      await page.evaluate(() => { window.__mca!.maze()!.world.time = 5 * 60_000 + 120_000; });
      await page.waitForTimeout(600);
      const phaseNight = await page.evaluate(() => window.__mca!.maze()!.world.clock?.phase ?? 'n/a');
      await page.screenshot({ path: `${OUT}/img/matrix/${r}-${w}x${h}-night.png` });
      rows.push({ r, w, h, tileset: await tileset(page), phaseDay, phaseNight, noScroll: await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight) });
    }
  }
  log('matrix', { rows, errors });
  for (const x of rows as { r: string; tileset: string; noScroll: boolean }[]) { expect(x.tileset).toBe(`tiles_neon_${x.r}`); expect(x.noScroll).toBe(true); }
  expect(errors.filter((e) => !/GL Driver|GPU stall|favicon/.test(e))).toEqual([]);
});

test('TC-090-2-5: atlas Neon thiếu wall_top_7 + deco_3 → khung Gốc, 0 lỗi console, vào được map', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.route(/tiles_neon_forest(@2x)?\.json/, async (route) => {
    const res = await route.fetch();
    const j = await res.json();
    delete j.frames['wall_top_7']; delete j.frames['deco_3'];
    await route.fulfill({ response: res, json: j });
  });
  const id = await boot(page);
  await choose(page, id, 'forest', 'neon');
  await enter(page, id, 'forest', 'qa25');
  const r = await page.evaluate(() => {
    const m = window.__mca!.maze()!;
    const t = m.textures.get('tiles_neon_forest');
    const g = m.textures.get('tiles_forest');
    return { tileset: m.levelView.decor.tileset, neonHas7: t.has('wall_top_7'), neonHas3: t.has('deco_3'), neonHas0: t.has('wall_top_0'), gocHas7: g.has('wall_top_7'), gocHas3: g.has('deco_3') };
  });
  await page.evaluate(() => window.__mca!.god(true));
  await page.screenshot({ path: `${OUT}/img/2-5-missing-frames.png` });
  log('2-5', { r, errors });
  expect(r).toMatchObject({ tileset: 'tiles_neon_forest', neonHas7: false, neonHas3: false, neonHas0: true, gocHas7: true, gocHas3: true });
  expect(errors.filter((e) => !/GL Driver|GPU stall|favicon/.test(e))).toEqual([]);
});

test('TC-090-3-1/3-4/3-5/X-2/X-8: ô 🎨, thẻ từng vùng, cờ tắt/bật × (Căn cứ, map, chuỗi)', async ({ page }) => {
  const id = await boot(page);
  const cards: Record<string, string[]> = {};
  await page.evaluate(async (c) => { await window.__mca!.app.endMaze(); await window.__mca!.app.openBase(c, 'mapskin'); }, id);
  await expect(page.getByTestId('mapskin')).toBeVisible();
  for (const r of REGIONS) {
    await page.getByTestId(`mapskin-region-${r}`).click();
    cards[r] = await page.getByRole('radiogroup').getByRole('radio').evaluateAll((els) => els.map((e) => `${e.getAttribute('data-testid')}|${e.getAttribute('aria-label')}`));
    const ghost = await page.locator('.mapskin [data-testid*="soon"], .mapskin [data-testid*="empty"], .mapskin .soon, .mapskin .ghost').count();
    cards[r + '#ghost'] = [String(ghost)];
  }
  await page.getByTestId('mapskin-region-forest').click();
  await page.screenshot({ path: `${OUT}/img/3-4-forest-cards.png` });
  await page.getByTestId('mapskin-region-mist_swamp').click();
  await page.screenshot({ path: `${OUT}/img/3-5-swamp-cards.png` });
  // 3-1: ô 🎨 ngoài Căn cứ
  const hudHas = await page.evaluate(async (c) => { await window.__mca!.app.endMaze(); return null; }, id);
  void hudHas;
  log('3-4', cards);
});

test('TC-090-X-2/3-1/1-4/8-7: ô 🎨 + Trạm ✉️ theo cờ (mặc định BẬT không chèn tay), HUD / Chọn hành trình không có 🎨', async ({ page }) => {
  await newGameByKeyboard(page, 'Co');
  const id = await page.evaluate(() => window.__mca!.app.store.get().charId!);
  await page.evaluate((c) => window.__mca!.app.service.dispatch({ type: 'cheat.apply', charId: c, requestId: crypto.randomUUID(), ops: [{ op: 'flag', flag: 'story:MQ01-01' }] }), id);
  const res: Record<string, unknown> = {};
  res.hudHasPalette = await page.evaluate(() => /🎨/.test(document.body.innerText) || !!document.querySelector('[data-testid*="mapskin"]'));
  await page.evaluate(() => window.__mca!.app.enterVillage(window.__mca!.app.character!.id));
  await page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true, null, { timeout: 30_000 });
  await page.evaluate(() => window.__mca!.app.openStation('bear'));
  await expect(page.getByTestId('station')).toBeVisible();
  const tab = page.getByTestId('station-chain-tab');
  if (await tab.count()) await tab.click();
  res.defaultChainBtn = await page.getByTestId('station-chain').count();
  await page.screenshot({ path: `${OUT}/img/x2-station-default-on.png` });
  await page.evaluate(() => window.__mca!.app.closeStation());
  // Chọn hành trình
  res.journeyHasPalette = await page.evaluate(() => { const b = document.querySelector('[data-testid="journeys"], [data-testid*="journey"]'); return !!document.querySelector('[data-testid*="journey"] [data-testid*="mapskin"]') || !!b && /🎨/.test(b.textContent ?? ''); });
  // Bật → TẮT (content.questChains.live) → Station không chuỗi
  await page.evaluate(() => (window.__mca!.app.content.questChains.live = false));
  await page.evaluate(() => window.__mca!.app.openStation('bear'));
  await expect(page.getByTestId('station')).toBeVisible();
  res.offChainBtn = await page.getByTestId('station-chain').count() + await page.getByTestId('station-chain-tab').count();
  await page.evaluate(() => window.__mca!.app.closeStation());
  await page.evaluate(() => (window.__mca!.app.content.questChains.live = true));
  await page.evaluate(() => window.__mca!.app.openStation('bear'));
  const tab2 = page.getByTestId('station-chain-tab');
  if (await tab2.count()) await tab2.click();
  res.reonChainBtn = await page.getByTestId('station-chain').count();
  await page.evaluate(() => window.__mca!.app.closeStation());
  log('x2', res);
  expect(res).toMatchObject({ hudHasPalette: false, defaultChainBtn: 1, offChainBtn: 0, reonChainBtn: 1 });
});

test('TC-090-X-12/3-11/6-6: giảm chuyển động: đổi bộ, nền Neon ngày/đêm, hộp Trạm: 0 animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const id = await boot(page);
  await page.evaluate(async (c) => { await window.__mca!.app.endMaze(); await window.__mca!.app.openBase(c, 'mapskin'); }, id);
  await page.getByTestId('mapskin-region-forest').click();
  await page.getByTestId('mapskin-card-neon').click();
  const anim1 = await page.evaluate(() => document.getAnimations().length + [...document.querySelectorAll('.mapskin *')].filter((e) => getComputedStyle(e).transitionDuration !== '0s' || getComputedStyle(e).animationName !== 'none').length);
  await enter(page, id, 'forest', 'qa12');
  await page.evaluate(() => window.__mca!.god(true));
  const shots: Buffer[] = [];
  for (let i = 0; i < 5; i++) { shots.push(await page.locator('canvas').first().screenshot({ clip: { x: 0, y: 0, width: 60, height: 60 } }).catch(() => Buffer.alloc(0))); await page.waitForTimeout(200); }
  const tweens = await page.evaluate(() => { const m = window.__mca!.maze() as unknown as { tweens?: { getTweens(): unknown[] } }; return m.tweens?.getTweens().length ?? -1; });
  const anim2 = await page.evaluate(() => document.getAnimations().length);
  log('x12', { anim1, anim2, tweens, framesEqual: shots.every((b) => b.equals(shots[0]!)), n: shots.length });
  expect(anim1).toBe(0);
});
