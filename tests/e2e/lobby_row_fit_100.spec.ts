// K-260101-57a: dòng thành viên / thanh trên / thanh dưới của sảnh không lòi ra ngoài khung khi đủ biểu tượng, tên dài nhất (12 ký tự gửi đi), 1–3 bé, máy chủ và máy khách.
// Relay cục bộ (tools/lan-server.mjs, cổng ngẫu nhiên). Chạy: PW_PORT=5377 npx playwright test --project=chromium --workers=1 tests/e2e/lobby_row_fit_100.spec.ts
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze, flagsBefore100 } from './helpers';

const SHOTS = process.env['SHOTS'];
const SIZES = [
  { name: '667', width: 667, height: 375 },
  { name: '812', width: 812, height: 375 },
  { name: '932', width: 932, height: 430 },
] as const;
type Size = (typeof SIZES)[number];

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

async function player(browser: Browser, name: string, size: Size, o: { cls4?: boolean; beast?: boolean; flags?: string; more?: number }): Promise<Page> {
  const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(60_000);
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  const q = `${o.cls4 ? '&cls4' : ''}${o.flags ?? ''}`;
  await flagsBefore100(page); // màn tạo một bước, nghề mới chỉ có khi `?clsN` (giả máy bản cũ)
  await page.goto(`/?res=1${q}`, { timeout: 180_000 });
  if (o.beast) await page.locator('.class-card', { hasText: 'Gọi Thú' }).click({ timeout: 120_000 });
  await page.getByTestId('register-name').fill(name, { timeout: 120_000 });
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  // Thêm nhân vật: hàng đổi nhân vật trên thanh trên dài thêm (tối đa 4 ô).
  for (let i = 0; i < (o.more ?? 0); i++) await page.evaluate(`window.__mca.app.createCharacter({ name: 'Phu${i}', classId: 'mage', gender: 'male' })`);
  await page.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}${q}`, { timeout: 180_000 });
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 120_000 });
  await page.getByTestId('net-pick-lan').click();
  if (o.more) await page.getByLabel(name, { exact: true }).click(); // về lại bé đầu trước khi vào phòng
  return page;
}
async function create(host: Page) {
  await host.getByTestId('lobby-create').click();
  await host.getByTestId('create-ok').click();
  await expect(host.getByTestId('lobby-code')).toBeVisible();
  return (await host.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
}
async function join(p: Page, code: string) {
  await p.getByTestId(`room-card-${code}`).click();
  await expect(p.getByTestId('lobby-code')).toBeVisible();
}

/** Lỗi bố cục: phần tử trong dòng thành viên / thanh lòi ra ngoài khung chứa hoặc màn hình, nút < 44 px, cuộn dọc. */
const misfits = (p: Page) =>
  p.evaluate(() => {
    const bad: string[] = [];
    const tag = (e: Element) => e.getAttribute('data-testid') ?? e.className.toString();
    const W = innerWidth;
    for (const row of document.querySelectorAll('.lb-member, .lb-top, .lb-bottom')) {
      const r = row.getBoundingClientRect();
      if (r.left < -0.5 || r.right > W + 0.5 || r.bottom > innerHeight + 0.5) bad.push(`${tag(row)} ra ngoài màn: ${Math.round(r.right)}`);
      for (const c of row.querySelectorAll('.lb-pwrap, .lb-name, .lb-you, .lb-map, .lb-split, .lb-status, .lb-ping, .party-ctl, .lb-trade, :scope > *, .lb-btn')) {
        const b = c.getBoundingClientRect();
        if (!b.width) continue;
        if (b.left < r.left - 0.5 || b.right > r.right + 0.5) bad.push(`${tag(row)} > ${tag(c)} lòi ${Math.round(Math.max(b.right - r.right, r.left - b.left))}px`);
        if (c.matches('button') && (b.width < 43.5 || b.height < 43.5)) bad.push(`${tag(c)} nhỏ ${Math.round(b.width)}x${Math.round(b.height)}`);
      }
      const name = row.querySelector('.lb-name');
      const nw = name?.getBoundingClientRect().width;
      if (nw !== undefined && nw > 0 && nw < 40) bad.push(`${tag(row)} tên bị ép còn ${Math.round(nw)}px`);
    }
    // Chip «🏠 Ở nhà» bị ép hẹp thì chữ tràn đè nút bên cạnh.
    for (const c of document.querySelectorAll('.lb-top > .lb-kind')) if (c.scrollWidth > c.clientWidth + 1) bad.push(`${tag(c)} bị ép, chữ tràn ${c.scrollWidth - c.clientWidth}px`);
    const lob = document.querySelector('[data-testid="lobby"]')!;
    if (lob.scrollHeight - lob.clientHeight > 1 || lob.scrollWidth - lob.clientWidth > 1) bad.push('sảnh bị cuộn');
    return bad;
  });
/** Trường hợp xấu nhất: thêm 🔀 (khách đang ở bản đồ khác) và độ trễ 3 chữ số vào mọi dòng. */
const worst = (p: Page) =>
  p.evaluate(() => {
    for (const row of document.querySelectorAll('.lb-member:not(.empty)')) {
      const status = row.querySelector('.lb-status');
      if (status && !row.querySelector('[data-testid^="member-split-"]')) {
        const s = document.createElement('span');
        s.className = 'lb-split fake';
        s.textContent = '🔀';
        const wrap = row.querySelector('.lb-mwrap');
        if (wrap) wrap.appendChild(s);
        else row.insertBefore(s, status);
      }
      const n = row.querySelector('.lb-ping-n');
      if (n) n.textContent = '999';
    }
  });
async function check(p: Page, label: string, errors: string[]) {
  await p.waitForTimeout(400);
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/${label}.png` });
  errors.push(...(await misfits(p)).map((m) => `${label}: ${m}`));
  await worst(p);
  errors.push(...(await misfits(p)).map((m) => `${label} (xấu nhất): ${m}`));
  await p.evaluate(() => document.querySelectorAll('.fake').forEach((e) => e.remove()));
}

const LONG = ['WWWWWWWWWWWW', 'MMMMMMMMMMMM', 'Nguyễn Khánh'] as const;

for (const size of SIZES) {
  for (const p6 of [false, true]) {
    test(`khách mang nghề khoá · ${size.name}${p6 ? ' · tổ 6' : ''}`, async ({ browser }) => {
      test.setTimeout(900_000);
      const flags = p6 ? '&party6' : '';
      const errors: string[] = [];
      const host = await player(browser, LONG[0], size, { flags });
      const code = await create(host);
      await check(host, `${size.name}${p6 ? '-p6' : ''}-1-host`, errors);
      const g1 = await player(browser, LONG[1], size, { cls4: true, beast: true, flags });
      await join(g1, code);
      const g2 = await player(browser, LONG[2], size, { flags });
      await join(g2, code);
      await expect(host.locator('[data-testid^="member-cls4-lock-"]')).toHaveCount(1);
      await expect(host.locator('[data-testid^="kick-"]')).toHaveCount(2);
      await check(host, `${size.name}${p6 ? '-p6' : ''}-3-host`, errors);
      await check(g1, `${size.name}${p6 ? '-p6' : ''}-3-guest-khoa`, errors);
      await check(g2, `${size.name}${p6 ? '-p6' : ''}-3-guest`, errors);
      // 👢 đang hỏi lại ✔✖ trên đúng dòng bé bị khoá (dòng dài nhất của máy chủ).
      await host.locator('.lb-member', { has: host.locator('[data-testid^="member-cls4-lock-"]') }).locator('[data-testid^="kick-"]').click();
      await check(host, `${size.name}${p6 ? '-p6' : ''}-3-host-hoi`, errors);
      expect(errors).toEqual([]);
      for (const p of [host, g1, g2]) await p.context().close();
    });
  }
  test(`chủ phòng mang nghề khoá · ${size.name}`, async ({ browser }) => {
    test.setTimeout(900_000);
    const errors: string[] = [];
    const host = await player(browser, LONG[0], size, { cls4: true, beast: true, more: 3 });
    const frames: string[] = [];
    host.on('websocket', (ws) => {
      ws.on('framereceived', (f) => frames.push(String(f.payload).slice(0, 120)));
    });
    await host.reload();
    await expect(host.getByTestId('lobby')).toBeVisible({ timeout: 120_000 });
    await host.getByTestId('net-pick-lan').click();
    await host.getByLabel(LONG[0], { exact: true }).click();
    const code = await create(host);
    const g = await player(browser, LONG[1], size, {});
    await join(g, code);
    await expect(host.locator('[data-testid^="member-cls4-lock-"]')).toHaveCount(1);
    await check(host, `${size.name}-2-host-khoa`, errors);
    await check(g, `${size.name}-2-guest-thay-chu-khoa`, errors);
    const toast = await host.getByTestId('lobby-error').allTextContents();
    console.log('TOAST', JSON.stringify(toast), '\n' + frames.filter((f) => /"err"|created/.test(f)).join('\n'));
    expect(errors).toEqual([]);
    for (const p of [host, g]) await p.context().close();
  });
}
