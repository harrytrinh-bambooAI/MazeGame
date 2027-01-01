// K-260101-13 · TC-099-9-13..16 (PD-869): phòng còn nghề khoá → «Bắt đầu» mờ 🔒, không đếm; đổi nhân vật được; đủ cờ thì như cũ.
// Relay cục bộ (tools/lan-server.mjs, cổng ngẫu nhiên). Chạy: PW_PORT=5377 npx playwright test --project=chromium --workers=1 tests/e2e/lobby_cls_start_100.spec.ts
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze, flagsBefore100 } from './helpers';

const SHOTS = process.env['SHOTS'];
const SIZES = [
  { name: '667', width: 667, height: 375 },
  { name: '932', width: 932, height: 430 },
] as const;

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

/** Một máy: `cls4` = chơi được Người Gọi Thú; `beast` = bé mang nghề đó; `second` = thêm một nhân vật Pháp sư. */
async function player(browser: Browser, name: string, size: (typeof SIZES)[number], o: { cls4: boolean; beast?: boolean; second?: boolean; calm?: boolean }): Promise<Page> {
  const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: o.calm ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
    const w = window as unknown as { __said: string[] };
    w.__said = [];
  }, ALL_TUTORIALS);
  const q = o.cls4 ? '&cls4' : '';
  await flagsBefore100(page); // màn tạo một bước, nghề mới chỉ có khi `?clsN` (giả máy bản cũ)
  await page.goto(`/?res=1${q}`, { timeout: 180_000 });
  if (o.beast) await page.locator('.class-card', { hasText: 'Gọi Thú' }).click({ timeout: 120_000 });
  await page.getByTestId('register-name').fill(name, { timeout: 120_000 });
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  if (o.second) await page.evaluate("window.__mca.app.createCharacter({ name: 'Phu', classId: 'mage', gender: 'male' })");
  await page.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}${q}`, { timeout: 180_000 });
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 120_000 });
  // Ghi lại câu app đọc (không nghe được trong máy thử).
  await page.evaluate(`(async () => { const { speech } = await import('/src/app/speech.ts'); speech.speak = (t) => (window.__said.push(t), true); })()`);
  await page.getByTestId('net-pick-lan').click();
  if (o.second) await page.getByLabel(name, { exact: true }).click({ timeout: 60_000 }); // chọn bé Gọi Thú trước khi vào phòng
  return page;
}
async function pair(browser: Browser, size: (typeof SIZES)[number], h: Parameters<typeof player>[3], g: Parameters<typeof player>[3]) {
  const host = await player(browser, 'Chu', size, h);
  await host.getByTestId('lobby-create').click();
  await host.getByTestId('create-ok').click();
  await expect(host.getByTestId('lobby-code')).toBeVisible();
  const code = (await host.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  const guest = await player(browser, 'Bong', size, g);
  await guest.getByTestId(`room-card-${code}`).click();
  await expect(guest.getByTestId('lobby-code')).toBeVisible();
  await expect(host.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 60_000 });
  return { host, guest };
}
const shot = async (p: Page, n: string) => {
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/${n}.png` });
};
const noScroll = async (p: Page) =>
  expect(await p.evaluate(() => { const e = document.querySelector('[data-testid="lobby"]')!; return Math.max(e.scrollHeight - e.clientHeight, document.documentElement.scrollHeight - innerHeight); })).toBeLessThanOrEqual(1);

for (const size of SIZES) {
  test.describe(`PD-869 · ${size.name}`, () => {
    test.setTimeout(600_000);
    for (const calm of [false, true]) {
      test(`bé bị khoá là khách${calm ? ' · giảm chuyển động' : ''}: nút mờ 🔒, chạm không đếm, đọc nhắc, dòng 🔒🔄`, async ({ browser }) => {
        const { host, guest } = await pair(browser, size, { cls4: false, calm }, { cls4: true, beast: true, calm });
        await shot(host, `lock-guest-${size.name}${calm ? '-calm' : ''}`);
        const go = host.getByTestId('lobby-start');
        await expect(go).toHaveAttribute('aria-disabled', 'true');
        await expect(go.locator('.lb-need')).toHaveText('🔒');
        expect((await go.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await noScroll(host);
        await go.click({ force: true });
        const row = host.locator('.lb-member.nope');
        await expect(row).toHaveCount(1);
        await expect(row.locator('[data-testid^="member-cls4-lock-"]')).toHaveText('🔒🔄');
        const anim = await host.evaluate(() => [getComputedStyle(document.querySelector('.lb-go')!).animationName, getComputedStyle(document.querySelector('.lb-member.nope .lb-split')!).animationName]);
        expect(anim).toEqual(calm ? ['none', 'none'] : ['lb-nope', 'lb-blink']);
        expect(await host.evaluate('window.__said')).toContain('Có bạn chưa vào được. Đổi nhân vật nhé');
        await shot(host, `lock-guest-tap-${size.name}${calm ? '-calm' : ''}`);
        await host.waitForTimeout(5000);
        await expect(host.getByTestId('lobby-count')).toHaveCount(0);
        await expect(host.getByTestId('lobby-started')).toHaveCount(0);
        await host.context().close();
        await guest.context().close();
      });
    }
    test('bé bị khoá là chủ phòng, có 2 nhân vật: đổi ngay trong phòng thì nút sáng và vào ván', async ({ browser }) => {
      const { host, guest } = await pair(browser, size, { cls4: true, beast: true, second: true }, { cls4: false });
      await shot(host, `lock-host-${size.name}`);
      const go = host.getByTestId('lobby-start');
      await expect(go).toHaveAttribute('aria-disabled', 'true');
      const beast = host.locator('[data-testid^="char-cls4-lock-"]');
      await expect(beast).toBeDisabled();
      expect((await beast.boundingBox())!.width).toBeGreaterThanOrEqual(44);
      await noScroll(host);
      await host.getByLabel('Phu', { exact: true }).click();
      await expect(go).toHaveAttribute('aria-disabled', 'false');
      await expect(beast).toBeDisabled();
      await shot(host, `lock-host-swapped-${size.name}`);
      await go.click();
      await expect(host.getByTestId('lobby-count')).toBeVisible();
      await host.context().close();
      await guest.context().close();
    });
    test('mọi máy đủ cờ: 0 🔒, đếm 3-2-1 như cũ', async ({ browser }) => {
      const { host, guest } = await pair(browser, size, { cls4: true }, { cls4: true, beast: true });
      const go = host.getByTestId('lobby-start');
      await expect(go).toHaveAttribute('aria-disabled', 'false');
      await expect(host.getByTestId('lobby')).not.toContainText('🔒🔄');
      await expect(go.locator('.lb-need')).toHaveCount(0);
      await shot(host, `open-${size.name}`);
      await go.click();
      await expect(host.getByTestId('lobby-count')).toBeVisible();
      await host.context().close();
      await guest.context().close();
    });
  });
}
