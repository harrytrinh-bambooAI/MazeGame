// Chuyển quyền chủ phòng (P2a): relay thật (ân hạn chủ phòng 3 s) + 3 trình duyệt (667×375 · 932×430 điện thoại, 1280×720 máy tính).
// Host (Bơ) mất mạng hẳn 12 s giữa ván → relay chọn Sữa (chỗ nhỏ nhất còn nối) làm host → cả đội chơi tiếp từ chỗ đang chơi;
// Bơ có mạng lại → tự nối lại bằng token chỗ → vào làm client. Ảnh ở <outputDir>/shots/.
// Chạy: npx playwright test -c playwright.stage2.config.ts --workers=1 tests/e2e/lan_host_transfer.spec.ts
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze, submitCreate } from './helpers';


const HOST_GRACE_MS = 3000;
const OFFLINE_MS = 12_000;

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1', hostGraceMs: HOST_GRACE_MS });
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

test('LAN: host rớt quá ân hạn → client thành host, đội chơi tiếp; host cũ vào lại làm client', async ({ browser }) => {
  test.setTimeout(300_000);
  const A = await newPlayer(browser, 'Bơ', { width: 667, height: 375 }, true);
  const B = await newPlayer(browser, 'Sữa', { width: 932, height: 430 }, true);
  const C = await newPlayer(browser, 'Kem', { width: 1280, height: 720 }, false);
  const all = [A, B, C];

  await test.step('sảnh: tạo phòng, vào, sẵn sàng, host bắt đầu; cả 3 vào màn', async () => {
    await tap(A, 'lobby-create');
    await tap(A, 'create-ok'); // ROOM-LOCK-01: màn tạo phòng (mặc định 🔓 Mở)
    await expect(A.page.getByTestId('lobby-code')).toBeVisible();
    const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    for (const p of [B, C]) {
      await p.page.getByTestId(`room-card-${code}`).click();
      await expect(p.page.getByTestId('lobby-code')).toBeVisible();
    }
    await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
    await tap(A, 'lobby-start');
    for (const p of all) await waitForMaze(p.page);
    for (const p of all) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 30_000 });
    expect((await Promise.all(all.map(view))).map((v) => v!.role)).toEqual(['host', 'client', 'client']);
  });

  let before: PartyView;
  await test.step('chơi một lúc: Sữa đi sang phải (host thấy)', async () => {
    const x0 = (await view(A))!.heroes[1]!.x;
    await setInput(B, { mx: 1 });
    await A.page.waitForFunction((x) => Math.abs(window.__mca!.party()!.heroes[1]!.x - x) > 24, x0, { timeout: 10_000 });
    await setInput(B, null);
    await A.page.waitForTimeout(400);
    before = (await view(A))!;
  });

  await test.step('host mất mạng hẳn → các bạn chờ (📡) → quá ân hạn: Sữa (chỗ nhỏ nhất còn nối) thành host, World tiếp tục từ chỗ đang chơi', async () => {
    await A.page.evaluate(() => {
      const seen = ((window as unknown as { __toasts: string[] }).__toasts = [] as string[]);
      new MutationObserver(() => {
        for (const t of document.querySelectorAll('.toasts .toast')) if (t.getClientRects().length) seen.push(t.textContent ?? '');
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
    await A.page.evaluate((ms) => window.__mca!.partyDrop(ms), OFFLINE_MS);
    await C.page.waitForFunction(() => window.__mca!.party()!.net !== 'ok', null, { timeout: 5000 });
    await B.page.waitForFunction(() => window.__mca!.party()!.role === 'host', null, { timeout: HOST_GRACE_MS + 10_000 });
    const v = (await view(B))!;
    expect(v.level).toBe(before.level);
    expect(v.time).toBeGreaterThan(before.time - 300); // không về đầu màn
    for (const s of [1, 2]) expect(Math.hypot(v.heroes[s]!.x - before.heroes[s]!.x, v.heroes[s]!.y - before.heroes[s]!.y)).toBeLessThan(48);
    await expect(B.page.locator('.toasts .toast', { hasText: '👑' })).toBeVisible({ timeout: 5000 });
    await B.page.waitForFunction(() => window.__mca!.party()!.heroes[0]!.removed, null, { timeout: 5000 }); // Bơ thành bóng 📡
    await shot(B, '1-new-host');
  });

  await test.step('đội chơi tiếp: Kem (client) theo host mới; Kem đi, host mới thấy; sim chạy', async () => {
    await C.page.waitForFunction(() => window.__mca!.party()!.net === 'ok', null, { timeout: 15_000 });
    const t0 = (await view(B))!.time;
    const x0 = (await view(B))!.heroes[2]!.x;
    await setInput(C, { mx: -1 });
    await B.page.waitForFunction((x) => Math.abs(window.__mca!.party()!.heroes[2]!.x - x) > 24, x0, { timeout: 10_000 });
    await setInput(C, null);
    await B.page.waitForFunction((t) => window.__mca!.party()!.time > t + 1000, t0, { timeout: 10_000 });
    const hv = (await view(B))!.heroes;
    await C.page.waitForFunction((h) => [1, 2].every((i) => Math.hypot(window.__mca!.party()!.heroes[i]!.x - h[i]!.x, window.__mca!.party()!.heroes[i]!.y - h[i]!.y) < 60), hv, { timeout: 10_000 });
    expect((await view(C))!.role).toBe('client');
    expect(await noVScroll(B)).toBe(true);
    await shot(C, '2-follow-new-host');
  });

  await test.step('host cũ có mạng lại → tự nối lại bằng token chỗ → làm client, khớp host mới, điều khiển được', async () => {
    await A.page.waitForFunction(() => window.__mca!.party()?.role === 'client' && window.__mca!.party()!.net === 'ok', null, { timeout: OFFLINE_MS + 20_000 });
    await B.page.waitForFunction(() => !window.__mca!.party()!.heroes[0]!.removed, null, { timeout: 10_000 });
    expect((await view(B))!.role).toBe('host');
    const hv = (await view(B))!.heroes;
    await A.page.waitForFunction((h) => [1, 2].every((i) => Math.hypot(window.__mca!.party()!.heroes[i]!.x - h[i]!.x, window.__mca!.party()!.heroes[i]!.y - h[i]!.y) < 60), hv, { timeout: 10_000 });
    const x0 = (await view(B))!.heroes[0]!.x;
    await setInput(A, { mx: 1 });
    await B.page.waitForFunction((x) => Math.abs(window.__mca!.party()!.heroes[0]!.x - x) > 24, x0, { timeout: 10_000 });
    await setInput(A, null);
    await expect.poll(() => A.page.evaluate(() => (window as unknown as { __toasts: string[] }).__toasts.some((t) => t.includes('🤝'))), { timeout: 5000 }).toBe(true);
    expect(await noVScroll(A)).toBe(true);
    await shot(A, '3-old-host-back');
    expect((await Promise.all(all.map(view))).map((v) => v!.role)).toEqual(['client', 'host', 'client']);
    for (const p of all) expect((await p.page.evaluate(() => window.__mca!.state() as { screen: string })).screen).toBe('playing');
  });

  for (const p of all) await p.ctx.close();
});
