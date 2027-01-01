// Đo bổ sung TC-099-7-6 (TB mở Balo) và TC-099-9-6 (TB 2 trang). Relay cục bộ, ID thử.
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze } from './helpers';

const SHOTS = process.env['SHOTS']!;
test.setTimeout(900_000);
let relay: LanServer;
test.beforeAll(async () => { relay = await startLanServer({ port: 0, host: '127.0.0.1' }); });
test.afterAll(async () => { await relay.close(); });

async function ctxPage(browser: Browser) {
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  return page;
}
async function create(page: Page, q: string, cls: string | null, name: string) {
  await page.goto(`/?res=1${q}`);
  await expect(page.locator('.class-card').first()).toBeVisible({ timeout: 180_000 });
  if (cls === 'beastmaster') await page.locator('.class-card', { has: page.getByTestId(`head-${cls}`) }).click();
  else if (cls) await page.locator('.class-card').nth(['guardian', 'ranger', 'mage', 'assassin', 'alchemist'].indexOf(cls)).click({ timeout: 60_000 });
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
}

test('7-6 cls4 tắt: Balo của 5 nghề không có chữ Bạn Thú / Gọi Thú', async ({ browser }) => {
  const errs: string[] = [];
  for (const cls of ['guardian', 'ranger', 'mage', 'assassin', 'alchemist']) {
    const page = await ctxPage(browser);
    page.on('pageerror', (e) => errs.push(e.message));
    await create(page, '&cls2&cls3', cls, 'Bo');
    const r = await page.evaluate(`(async () => { const a = window.__mca.app; const id = a.character.id; void a.openBase(id, 'bag'); await new Promise((r) => setTimeout(r, 4000));
      const v = a.service.view(id); const items = [...v.items.values()];
      return { cls: a.character.classId, items: items.length, beast: items.filter((i) => a.content.itemTemplates.get(i.templateId)?.cls4Only).length, text: /Bạn Thú|Gọi Thú|Còi /.test(document.body.innerText) }; })()`) as { cls: string; beast: number; text: boolean };
    process.stdout.write(`@@ 7-6 ${JSON.stringify(r)}\n`);
    await page.screenshot({ path: `${SHOTS}/7-6-${cls}.png` });
    expect(r.cls).toBe(cls);
    expect([r.beast, r.text]).toEqual([0, false]);
    await page.context().close();
  }
  expect(errs).toEqual([]);
});

test('9-6 chủ tắt cls4, khách bật: khoá Gọi Thú, không khoá chủ', async ({ browser }) => {
  const host = await ctxPage(browser);
  await create(host, '', null, 'Chu');
  const guest = await ctxPage(browser);
  await create(guest, '&cls4', 'beastmaster', 'Bong');
  for (const [p, q] of [[host, ''], [guest, '&cls4']] as const) {
    await p.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}${q}`);
    await expect(p.getByTestId('lobby')).toBeVisible({ timeout: 120_000 });
    await p.getByTestId('net-pick-lan').click();
  }
  await host.getByTestId('lobby-create').click();
  await host.getByTestId('create-ok').click();
  await expect(host.getByTestId('lobby-code')).toBeVisible();
  const code = (await host.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await guest.getByTestId(`room-card-${code}`).click();
  await expect(guest.getByTestId('lobby-code')).toBeVisible();
  const card = guest.locator('[data-testid^="char-cls4-lock-"]');
  await expect(card).toHaveCount(1, { timeout: 30_000 });
  await expect(card).toBeDisabled();
  const label = await card.getAttribute('aria-label');
  await expect(host.locator('[data-testid^="char-cls4-lock-"]')).toHaveCount(0);
  await guest.waitForTimeout(1500);
  const info = async (p: Page) => p.evaluate(() => ({ locks: [...document.querySelectorAll('[data-testid*="lock"]')].map((e) => `${e.getAttribute('data-testid')} ${e.getAttribute('aria-label') ?? ''}`), buttons: [...document.querySelectorAll('[data-testid^="lobby-"]')].map((e) => `${e.getAttribute('data-testid')}${(e as HTMLButtonElement).disabled ? ' disabled' : ''}`) }));
  process.stdout.write(`@@ 9-6 ${JSON.stringify({ label, guest: await info(guest), host: await info(host) })}\n`);
  await guest.screenshot({ path: `${SHOTS}/9-6-guest.png` });
  await host.screenshot({ path: `${SHOTS}/9-6-host.png` });
  await host.getByTestId('lobby-start').click();
  await host.waitForTimeout(8000);
  const after = async (p: Page) => p.evaluate(() => ({ screen: (window as any).__mca.app.store.get().screen, lobby: !!document.querySelector('[data-testid="lobby"]'), text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 160) }));
  process.stdout.write(`@@ 9-6-start ${JSON.stringify({ host: await after(host), guest: await after(guest) })}\n`);
  await host.screenshot({ path: `${SHOTS}/9-6-host-start.png` });
});
