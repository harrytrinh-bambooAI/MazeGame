import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

// K-251227-205 · Ô ⚡ chiến lực LUÔN có số (Harry lần 3: "lúc hiển thị lúc không"). Ma trận: làng ↔ mê cung, đổi cỡ 667↔932↔1920, ván tự do → làng,
// lên cấp, mặc/tháo đồ, tải lại trang, chơi chung (relay local, host + khách). Mỗi bước: powerText khớp /^⚡ \d/ và hiện (cả chip). Ảnh: Docs/qa/hud-power/
test.setTimeout(300_000);
const SZ = [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
  { width: 1920, height: 1080 },
] as const;

const INIT = (ids: string[]) => {
  localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: [...ids, 'partyHelp', 'partyRevive'], coachDone: ['*'] }));
  localStorage.setItem('mca.partyGuide.seen', '1');
};

async function check(page: Page, label: string) {
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const h = window.__mca!.hud() as unknown as { powerText?: { text: string; visible: boolean; active: boolean; alpha: number }; powerChip?: { visible: boolean } } | null;
          const t = h?.powerText;
          return !!t && t.active && t.visible && t.alpha > 0 && !!h!.powerChip?.visible && /^⚡ \d/.test(t.text);
        }),
      { message: `⚡ có số và hiện: ${label}`, timeout: 4000 },
    )
    .toBe(true);
}
const app = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

async function newGame(page: Page, name: string) {
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
}

for (const touch of [false, true]) {
  test(`⚡ luôn có số · ma trận solo · ${touch ? 'cảm ứng' : 'chuột'}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: SZ[0], deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
    await ctx.addInitScript(INIT, ALL_TUTORIALS);
    const page = await ctx.newPage();
    await newGame(page, 'Kem');
    await check(page, 'mở game');
    // làng ↔ mê cung
    expect(await page.evaluate(() => window.__mca!.load('village', 'guardian', 'pw1'))).toBe(true);
    await check(page, 'làng');
    expect(await page.evaluate(() => window.__mca!.load('gen:forest:pw205', 'guardian', 'pw205'))).toBe(true);
    await check(page, 'mê cung');
    // đổi cỡ
    for (const s of [SZ[1], SZ[2], SZ[0], SZ[2], SZ[1]]) {
      await page.setViewportSize(s);
      await check(page, `cỡ ${s.width}x${s.height}`);
    }
    await page.setViewportSize(SZ[0]);
    // ván tự do → làng
    expect(await page.evaluate(() => window.__mca!.load('gen:forest:pw206', 'guardian', 'pw206'))).toBe(true);
    await check(page, 'ván tự do');
    expect(await page.evaluate(() => window.__mca!.load('village', 'guardian', 'pw2'))).toBe(true);
    await check(page, 'làng sau ván tự do');
    expect(await page.evaluate(() => window.__mca!.load('gen:forest:pw207', 'guardian', 'pw207'))).toBe(true);
    await check(page, 'mê cung lần 2');
    // lên cấp
    await app(page, "app.updateSettings({ cheats: true }); await app.runCheat('level 12');");
    await check(page, 'lên cấp');
    // mặc / tháo đồ
    for (const k of ['a', 'b']) await app(page, `await app.service.dispatch({ type: 'reward.claim', charId: app.store.get().charId, requestId: 'm${k}', source: { kind: 'boss', key: 'run:m${k}', bossId: 'moss_bear', regionId: 'forest', level: 1 } });`);
    await check(page, 'nhận đồ');
    await app(page, "const id = app.store.get().charId; for (const s of Object.keys(app.service.view(id).character.equipment)) await app.service.dispatch({ type: 'item.unequip', charId: id, requestId: 'mu-' + s, slot: s });");
    await check(page, 'tháo đồ');
    await app(page, "const id = app.store.get().charId; for (const i of app.service.view(id).items.values()) if (i.state === 'OWNED') await app.service.dispatch({ type: 'item.equip', charId: id, requestId: 'me-' + i.id, itemId: i.id });");
    await check(page, 'mặc đồ');
    // vừa lên cấp vừa đổi cỡ giữa lúc số đang nhảy
    await app(page, "await app.runCheat('level 20');");
    await page.setViewportSize(SZ[1]);
    await check(page, 'đổi cỡ giữa lúc số nhảy');
    await page.screenshot({ path: `Docs/qa/hud-power/matrix-${touch ? 'touch' : 'mouse'}.png`, clip: { x: 0, y: 0, width: 520, height: 230 } });
    // tải lại trang → ván mới
    await page.reload();
    await page.getByTestId('continue').first().click(); // thẻ nhân vật đã lưu → vào chơi tiếp
    if (await page.getByTestId('resume').isVisible({ timeout: 3000 }).catch(() => false)) await page.getByTestId('resume').click();
    await waitForMaze(page);
    await check(page, 'tải lại trang');
    await ctx.close();
  });
}

test('⚡ luôn có số · chơi chung (relay local): host + khách', async ({ browser }) => {
  const relay: LanServer = await startLanServer({ port: 0, host: '127.0.0.1' });
  const players: { ctx: BrowserContext; page: Page }[] = [];
  const mk = async (b: Browser, name: string, size: { width: number; height: number }, touch: boolean) => {
    const ctx = await b.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
    await ctx.addInitScript(INIT, ALL_TUTORIALS);
    const page = await ctx.newPage();
    await newGame(page, name);
    await page.goto(`/?res=1&lobby&nocount&lan=127.0.0.1:${relay.port}`);
    await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
    await page.getByTestId('net-pick-lan').click(); // cần VITE_LAN=1 (như party19)
    players.push({ ctx, page });
    return page;
  };
  try {
    const t0 = Date.now();
    const L = (m: string) => console.log('PARTY', Math.round((Date.now() - t0) / 1000), m);
    const A = await mk(browser, 'Bơ', SZ[0], true);
    L('A sảnh');
    const B = await mk(browser, 'Sữa', SZ[1], true);
    L('B sảnh');
    await A.getByTestId('lobby-create').tap();
    await A.getByTestId('create-ok').tap();
    const code = (await A.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    await B.getByTestId(`room-card-${code}`).click();
    await expect(B.getByTestId('lobby-code')).toBeVisible();
    await expect(A.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
    L('đủ người');
    await A.getByTestId('lobby-start').tap();
    for (const p of [A, B]) {
      await waitForMaze(p);
      await p.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 30_000 });
    }
    L('trong ván');
    await check(A, 'chơi chung · host');
    await check(B, 'chơi chung · khách');
    await B.setViewportSize(SZ[0]);
    await check(B, 'chơi chung · khách đổi cỡ');
    await A.setViewportSize(SZ[2]);
    await check(A, 'chơi chung · host đổi cỡ');
    await B.screenshot({ path: 'Docs/qa/hud-power/matrix-party-guest.png', clip: { x: 0, y: 0, width: 520, height: 230 } });
  } finally {
    for (const p of players) await p.ctx.close();
    await relay.close();
  }
});
