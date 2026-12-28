// QA 0.9.0 R1 (Helen, QT-1) · bằng chứng bổ sung cho TC-090 · không phải mã sản phẩm.
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, waitForMaze } from './helpers';

test.setTimeout(300_000);
const OUT = 'Docs/qa/tc090-r2';
mkdirSync(`${OUT}/img/matrix3`, { recursive: true });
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


const COMBOS = [['robot', 'forest'], ['crystal', 'crystal_mine'], ['treebase', 'village']] as const;
test('R2 X-1/6-3/6-5: ma trận 3 bộ mới × 2 khổ × ngày/đêm (Làng chỉ ngày) = 10 ảnh', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const id = await boot(page);
  const rows: unknown[] = [];
  for (const { w, h } of SIZES) {
    await page.setViewportSize({ width: w, height: h });
    for (const [skin, r] of COMBOS) {
      await choose(page, id, r, skin);
      await enter(page, id, r, `m3${skin}${w}`);
      await page.evaluate(() => window.__mca!.god(true));
      await page.evaluate(() => { window.__mca!.maze()!.world.time = 1_000; });
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/img/matrix3/${skin}-${r}-${w}x${h}-day.png` });
      let night = 'n/a';
      if (r !== 'village') {
        await page.evaluate(() => { window.__mca!.maze()!.world.time = 5 * 60_000 + 120_000; });
        await page.waitForTimeout(600);
        night = await page.evaluate(() => window.__mca!.maze()!.world.clock?.phase ?? 'n/a');
        await page.screenshot({ path: `${OUT}/img/matrix3/${skin}-${r}-${w}x${h}-night.png` });
      }
      rows.push({ skin, r, w, h, tileset: await tileset(page), night, noScroll: await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight) });
    }
  }
  log('matrix3', { rows, errors });
  const own: Record<string, string> = { robot: 'tiles_robot_forest', crystal: 'tiles_crystal_crystal_mine', treebase: 'tiles_treebase_village' };
  for (const x of rows as { skin: string; tileset: string; noScroll: boolean }[]) { expect(x.tileset).toBe(own[x.skin]); expect(x.noScroll).toBe(true); }
  expect(errors.filter((e) => !/GL Driver|GPU stall|favicon/.test(e))).toEqual([]);
});
