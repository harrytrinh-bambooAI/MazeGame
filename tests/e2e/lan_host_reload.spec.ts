// K-260101-14: chủ phòng TẢI LẠI TRANG giữa ván chung (relay thật cục bộ, ân hạn như sản phẩm) — bạn chơi tiếp, chủ cũ «Về đội» vào đúng ván.
// Chạy: PW_PORT=5380 npx playwright test -c playwright.config.ts --workers=1 tests/e2e/lan_host_reload.spec.ts
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

interface Player {
  ctx: BrowserContext;
  page: Page;
  name: string;
  size: { width: number; height: number };
  touch: boolean;
}

type PartyView = NonNullable<ReturnType<NonNullable<Window['__mca']>['party']>>;
const view = (p: Player) => p.page.evaluate(() => window.__mca!.party()) as Promise<PartyView | null>;
const shot = (p: Player, name: string) => p.page.screenshot({ path: `${test.info().project.outputDir}/shots/host-transfer-${p.name}-${p.size.width}x${p.size.height}-${name}.png` });
// `nocount`: tắt đếm 3-2-1 tự động (v4) để test bấm 🚀 thủ công, không chạy đua với đếm.
const lobbyUrl = () => `/?res=1&lobby&nocount&lan=127.0.0.1:${relay.port}`;

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }, touch: boolean): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, [...ALL_TUTORIALS, 'partyHelp', 'partyRevive']);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  await page.goto(lobbyUrl());
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('net-pick-lan').click(); // DES-NET-01: màn chọn cách chơi (A) luôn hiện trước sảnh
  return { ctx, page, name, size, touch };
}

const tap = (p: Player, id: string) => (p.touch ? p.page.getByTestId(id).tap() : p.page.getByTestId(id).click());
const setInput = (p: Player, i: { mx?: number; my?: number } | null) =>
  p.page.evaluate((x) => window.__mca!.setInput(x ? { mx: 0, my: 0, attack: false, interact: false, ...x } : null), i);
/** Không cuộn dọc (giao diện điện thoại ngang). */
const noVScroll = (p: Player) => p.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && document.body.scrollHeight <= innerHeight + 1);

/** Chơi được: khách đi, chủ thấy; giờ trong ván chạy. */
async function playsOn(host: Player, guest: Player, seat: number) {
  await guest.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 60_000 });
  const v = (await view(host))!;
  await setInput(guest, { mx: seat === 0 ? 1 : -1 });
  await host.page.waitForFunction(([s, x, t]) => Math.abs(window.__mca!.party()!.heroes[s!]!.x - x!) > 12 && window.__mca!.party()!.time > t! + 200, [seat, v.heroes[seat]!.x, v.time], { timeout: 60_000 });
  await setInput(guest, null);
}

/** Tải lại trang rồi mở sảnh, bấm «↩ Về đội». */
async function reloadAndReturn(p: Player) {
  await p.page.goto(lobbyUrl());
  await p.page.getByTestId('net-pick-lan').click();
  await p.page.getByTestId('lobby-rejoin').click();
}

test('LAN: chủ phòng tải lại giữa ván → bạn làm chủ, chủ cũ «Về đội» vào đúng ván', async ({ browser }) => {
  test.setTimeout(420_000);
  const A = await newPlayer(browser, 'Bơ', { width: 667, height: 375 }, true);
  const B = await newPlayer(browser, 'Sữa', { width: 932, height: 430 }, true);
  await tap(A, 'lobby-create');
  await tap(A, 'create-ok');
  await expect(A.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await B.page.getByTestId(`room-card-${code}`).click();
  await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 30_000 });
  await tap(A, 'lobby-start');
  for (const p of [A, B]) await waitForMaze(p.page);
  for (const p of [A, B]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 60_000 });
  const level = (await view(A))!.level;

  await test.step('chủ tải lại, bấm «Về đội» ngay', async () => {
    await reloadAndReturn(A);
    await B.page.waitForFunction(() => window.__mca!.party()?.role === 'host', null, { timeout: 60_000 });
    await A.page.waitForFunction(() => window.__mca!.party()?.role === 'client', null, { timeout: 60_000 });
    expect((await view(A))!.level).toBe(level);
    await playsOn(B, A, 0);
    expect(await noVScroll(A)).toBe(true);
    await shot(A, 'reload-1-old-host-back');
  });

  await test.step('chủ mới tải lại, CHƯA bấm gì: bạn còn lại làm chủ; sau đó mới «Về đội»', async () => {
    await B.page.goto('/?res=1');
    await A.page.waitForFunction(() => window.__mca!.party()?.role === 'host', null, { timeout: 60_000 });
    const t0 = (await view(A))!.time;
    await A.page.waitForFunction((t) => window.__mca!.party()!.time > t + 500, t0, { timeout: 60_000 });
    await reloadAndReturn(B);
    await B.page.waitForFunction(() => window.__mca!.party()?.role === 'client', null, { timeout: 60_000 });
    expect((await view(B))!.level).toBe(level);
    await playsOn(A, B, 1);
    await shot(B, 'reload-2-back');
  });

  for (const p of [A, B]) await p.ctx.close();
});

// K-260101-39 B-1: ba máy, chủ phòng và một bạn cùng tải lại → quyền chủ dừng ở bé còn ván; cả ba cùng tải lại → đội nghỉ, không treo.
test('LAN 3 máy: hai bé cùng tải lại → chủ dừng ở bé còn ván; cả ba tải lại → đội nghỉ', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await newPlayer(browser, 'Bơ', { width: 667, height: 375 }, true);
  const B = await newPlayer(browser, 'Sữa', { width: 667, height: 375 }, true);
  const C = await newPlayer(browser, 'Kem', { width: 667, height: 375 }, true);
  await tap(A, 'lobby-create');
  await tap(A, 'create-ok');
  await expect(A.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await B.page.getByTestId(`room-card-${code}`).click();
  await C.page.getByTestId(`room-card-${code}`).click();
  await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 60_000 });
  await tap(A, 'lobby-start');
  for (const p of [A, B, C]) await waitForMaze(p.page);
  for (const p of [A, B, C]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 60_000 });
  const level = (await view(A))!.level;

  await test.step('chủ + một bạn cùng tải lại', async () => {
    await Promise.all([reloadAndReturn(A), reloadAndReturn(B)]);
    await C.page.waitForFunction(() => window.__mca!.party()?.role === 'host', null, { timeout: 90_000 });
    for (const p of [A, B]) await p.page.waitForFunction(() => window.__mca!.party()?.role === 'client', null, { timeout: 90_000 });
    // Quyền chủ đứng yên: nhìn thêm hơn hai lượt chờ chuyển chủ.
    for (let i = 0; i < 8; i++) {
      await C.page.waitForTimeout(5000);
      expect((await view(C))!.role).toBe('host');
    }
    for (const p of [A, B]) expect((await view(p))!.level).toBe(level);
    await playsOn(C, A, 0);
    await playsOn(C, B, 1);
    await shot(A, 'pingpong-1-back');
    await shot(C, 'pingpong-1-host');
  });

  await test.step('cả ba cùng tải lại', async () => {
    await Promise.all([A, B, C].map(reloadAndReturn));
    await A.page.waitForTimeout(45_000);
    for (const p of [A, B, C]) {
      expect(await view(p)).toBeNull();
      await expect(p.page.getByTestId('lobby')).toBeVisible();
      await expect(p.page.getByTestId('lobby-rejoin')).toHaveCount(0);
      expect(await noVScroll(p)).toBe(true);
    }
    await shot(A, 'pingpong-2-all-reload');
  });

  for (const p of [A, B, C]) await p.ctx.close();
});
