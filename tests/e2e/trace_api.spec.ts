// Test API log (Docs/qa/TRACE.md): vào thẳng màn bằng `load`, bật `trace`, cho bot chơi, lấy `traceDump` (JSONL) + `mapDump`,
// đặt máu boss bằng `bossHp`, `god` không để bé ngã — rồi kiểm trace bằng tools/trace-check.mjs. Không cần nhìn màn hình.
import { expect, test } from '@playwright/test';
import { checkTrace } from '../../tools/trace-check.mjs';
import { ALL_TUTORIALS, submitCreate } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Bơ');
  await submitCreate(page);
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
});

test('load + trace + traceDump: Rừng × Xạ thủ, cùng hạt giống → cùng bản đồ; trace đạt trace-check', async ({ page }) => {
  test.setTimeout(120_000);
  expect(await page.evaluate(() => window.__mca!.load('gen:forest:e2e', 'ranger', 'seed-1'))).toBe(true);
  const map1 = await page.evaluate(() => window.__mca!.mapDump());
  expect(map1!.level).toBe('gen:forest:e2e');
  expect(map1!.spawns.some((s) => s.kind === 'exit')).toBe(true);
  // Lớp nhìn thấy (F2, đo A-04/A-06 bằng log): mục tiêu như HUD, hình chìa, lớp trang trí theo ô.
  expect(map1!.objective.length).toBeGreaterThan(0);
  expect(map1!.keyKind).toMatchObject({ frame: 'key', region: 'forest' });
  expect(map1!.decor!.floor).toHaveLength(map1!.h);
  expect(map1!.decor!.floor.every((r) => r.length === map1!.w)).toBe(true);
  await page.evaluate(() => {
    window.__mca!.speed(4);
    window.__mca!.trace(true, { everyTicks: 2 });
    window.__mca!.autoplay(true);
  });
  await page.waitForFunction(() => window.__mca!.traceDump().split('\n').length > 3000, null, { timeout: 60_000 });
  await page.evaluate(() => window.__mca!.trace(false));
  const text = await page.evaluate(() => window.__mca!.traceDump());
  const rows = text.trim().split('\n').map((l) => JSON.parse(l) as Record<string, unknown>);
  expect(rows[0]).toMatchObject({ k: 'header', fmt: 'mca-trace/1', unit: 'px', everyTicks: 2, seed: 'seed-1' });
  expect((rows[0]!['seats'] as { cls: string }[])[0]!.cls).toBe('ranger');
  expect(rows.some((r) => r['k'] === 'hero' && typeof r['r'] === 'number')).toBe(true);
  const res = checkTrace(text, { file: 'browser' });
  console.log(`trace-check: ${JSON.stringify(res.counts)} · ${res.rows} dòng`);
  expect(res.ok, JSON.stringify(res.issues)).toBe(true);
  // Cùng hạt giống → cùng màn.
  await page.evaluate(() => window.__mca!.load('gen:forest:e2e', 'ranger', 'seed-1'));
  expect(await page.evaluate(() => window.__mca!.mapDump())).toEqual(map1);
});

test('boss: bossHp đổi pha ở đòn kế tiếp; god không để bé ngã (boss không về đầu)', async ({ page }) => {
  test.setTimeout(120_000);
  expect(await page.evaluate(() => window.__mca!.load('boss:forest', 'guardian', 'boss-1'))).toBe(true);
  await page.evaluate(() => {
    window.__mca!.god(true);
    window.__mca!.trace(true, { everyTicks: 6 });
    const w = window.__mca!.maze()!.world;
    w.hero.hp = 1;
    w.damageHero(1e9, { x: w.hero.pos.x + 10, y: w.hero.pos.y }, 0);
  });
  expect(await page.evaluate(() => window.__mca!.maze()!.world.hero.state)).not.toBe('down');
  expect(await page.evaluate(() => window.__mca!.bossHp(0.4))).toBe(true);
  await page.evaluate(() => {
    window.__mca!.speed(4);
    window.__mca!.autoplay(true);
  });
  await page.waitForFunction(() => window.__mca!.traceDump().includes('"ev":"bossPhase"'), null, { timeout: 60_000 });
  const text = await page.evaluate(() => window.__mca!.traceDump());
  expect(text.includes('"ev":"down"')).toBe(false);
  expect(text.includes('"k":"boss"')).toBe(true);
});
