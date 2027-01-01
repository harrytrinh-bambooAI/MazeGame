// B1-UI (K-49, DES-PARTY-MAP-01 F1/F4, AC-PARTY-26): sảnh thấy ai ở bản đồ nào + phòng đang chơi trong danh sách LAN.
// Relay thật (tools/lan-server.mjs) + 3 trình duyệt: A (667×375), B (932×430), C ngoài phòng (667×375 rồi 932×430).
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze, submitCreate } from './helpers';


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
}
const lobbyUrl = () => `/?res=1&lobby&nocount&lan=127.0.0.1:${relay.port}`;

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); })()`);
  await page.waitForTimeout(800); // chờ lưu trước khi tải lại trang
  await page.goto(lobbyUrl());
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('net-pick-lan').click();
  await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 10_000 });
  return { ctx, page, name };
}

/** Không cuộn, nút ≥ 44 px, mọi nút trong khung nhìn. */
async function audit(p: Player, label: string) {
  const r = await p.page.evaluate(() => {
    const lobby = document.querySelector<HTMLElement>('[data-testid="lobby"]')!;
    const bad: string[] = [];
    for (const b of lobby.querySelectorAll<HTMLElement>('button')) {
      const rc = b.getBoundingClientRect();
      if (rc.width === 0) continue;
      const id = b.dataset.testid ?? b.textContent ?? '?';
      if (rc.height < 43.5 || rc.width < 43.5) bad.push(`small ${id} ${Math.round(rc.width)}x${Math.round(rc.height)}`);
      if (rc.bottom > innerHeight + 0.5 || rc.right > innerWidth + 0.5 || rc.left < -0.5 || rc.top < -0.5) bad.push(`outside ${id}`);
    }
    return { sh: lobby.scrollHeight, ch: lobby.clientHeight, sw: lobby.scrollWidth, cw: lobby.clientWidth, bad };
  });
  expect(r.sh, `${label} scrollHeight`).toBeLessThanOrEqual(r.ch + 1);
  expect(r.sw, `${label} scrollWidth`).toBeLessThanOrEqual(r.cw + 1);
  expect(r.bad, label).toEqual([]);
}

const tap = (p: Player, id: string) => p.page.getByTestId(id).tap();
const shot = (p: Player, name: string) => p.page.screenshot({ path: `test-results-touch/party-presence-${name}.png` });

for (const cSize of [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
]) {
  test(`B1-UI: thẻ bạn có bản đồ + trạng thái, phòng đang chơi 🎮 trong danh sách LAN (C ${cSize.width}×${cSize.height})`, async ({ browser }) => {
    test.setTimeout(240_000);
    const A = await newPlayer(browser, 'Bơ', { width: 667, height: 375 });
    const B = await newPlayer(browser, 'Sữa', { width: 932, height: 430 });
    const C = await newPlayer(browser, 'Kem', cSize);
    let code = '';
    await tap(A, 'lobby-create');
    await tap(A, 'create-ok'); // ROOM-LOCK-01: màn tạo phòng (mặc định 🔓 Mở)
    await expect(A.page.getByTestId('lobby-code')).toBeVisible();
    code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    await C.page.getByTestId(`room-card-${code}`).waitFor();
    await B.page.getByTestId(`room-card-${code}`).tap();
    await expect(B.page.getByTestId('lobby-code')).toBeVisible();
    const ids = await A.page.locator('[data-testid^="lobby-region-"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.testid!.replace('lobby-region-', '')));
    expect(ids.length).toBeGreaterThan(1);
    const [mapA, mapB] = [ids[0]!, ids[1]!];
    const gate = async (id: string) => (await A.page.evaluate(`window.__mca.app.content.regions.find(r => r.id === '${id}').gateColor`)) as string;

    await test.step('mỗi máy thấy đúng bản đồ + trạng thái từng bạn; 👑 ở đội trưởng', async () => {
      // PARTY-MAP-01: chỉ đội trưởng chọn bản đồ, cả đội theo → mọi máy thấy mọi bạn ở bản đồ của đội trưởng, và đổi theo.
      await tap(A, `lobby-region-${mapA}`);
      for (const p of [A, B]) {
        await expect(p.page.getByTestId('member-map-0')).toHaveAttribute('data-region', mapA);
        await expect(p.page.getByTestId('member-map-1')).toHaveAttribute('data-region', mapA);
      }
      await tap(A, `lobby-region-${mapB}`);
      for (const p of [A, B]) {
        await expect(p.page.getByTestId('member-map-0')).toHaveAttribute('data-region', mapB);
        await expect(p.page.getByTestId('member-map-1')).toHaveAttribute('data-region', mapB, { timeout: 10_000 });
        await expect(p.page.getByTestId('member-0')).toHaveAttribute('data-host', '1');
        await expect(p.page.getByTestId('member-1')).toHaveAttribute('data-host', '0');
        await expect(p.page.getByTestId('member-crown-0')).toBeVisible();
        await expect(p.page.getByTestId('member-crown-1')).toHaveCount(0);
        for (const s of [0, 1]) {
          await expect(p.page.getByTestId(`member-${s}`)).toHaveAttribute('data-state', 'wait');
          await expect(p.page.getByTestId(`member-status-${s}`)).toHaveText('⏳');
        }
        // viền gateColor là kênh chính; ảnh vùng làm nền
        const css = await p.page.getByTestId('member-map-1').evaluate((e) => ({ bd: getComputedStyle(e).borderTopColor, bg: getComputedStyle(e).backgroundImage }));
        expect(css.bg).toContain(`ui/regions/${mapB}.webp`);
        const hex = await gate(mapB);
        const rgb = `rgb(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)})`;
        expect(css.bd).toBe(rgb);
      }
      await expect(A.page.getByTestId('member-0')).toHaveAttribute('aria-label', /Bơ, .+, Đang chờ ở sảnh/);
      await audit(A, 'A lobby');
      await audit(B, 'B lobby');
      await shot(A, 'lobby-A');
    });

    await test.step('C (ngoài phòng) thấy phòng ở sảnh: chưa 🎮', async () => {
      const card = C.page.getByTestId(`room-card-${code}`);
      await expect(card).toHaveAttribute('data-playing', '0');
      await expect(C.page.getByTestId(`room-playing-${code}`)).toHaveCount(0);
      await audit(C, 'C browse (sảnh)');
    });

    await test.step('B theo bản đồ của A, A bắt đầu → C thấy phòng đang chơi 🎮 + bản đồ', async () => {
      await tap(A, `lobby-region-${mapA}`);
      await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
      await tap(A, 'lobby-start');
      for (const p of [A, B]) await waitForMaze(p.page);
      const card = C.page.getByTestId(`room-card-${code}`);
      await expect(card).toHaveAttribute('data-playing', '1', { timeout: 15_000 });
      await expect(card).toHaveAttribute('data-region', mapA);
      await expect(C.page.getByTestId(`room-playing-${code}`)).toBeVisible();
      await expect(C.page.getByTestId(`room-map-${code}`)).toHaveAttribute('data-region', mapA);
      await expect(card).toHaveAttribute('aria-label', /đang chơi ở/);
      await audit(C, 'C browse (đang chơi)');
      await shot(C, `browse-playing-${cSize.width}`);
    });

    await test.step('C vào phòng đang chơi: thấy 🟢 ở A/B, mình ⏳, bản đồ từng bạn', async () => {
      await C.page.getByTestId(`room-card-${code}`).tap();
      await expect(C.page.getByTestId('lobby-waiting')).toBeVisible({ timeout: 15_000 });
      for (const s of [0, 1]) {
        await expect(C.page.getByTestId(`member-status-${s}`)).toHaveText('🟢');
        await expect(C.page.getByTestId(`member-${s}`)).toHaveAttribute('data-state', 'play');
      }
      await expect(C.page.getByTestId('member-status-2')).toHaveText('⏳');
      await expect(C.page.getByTestId('member-crown-0')).toBeVisible();
      await audit(C, 'C waiting');
      await shot(C, `waiting-${cSize.width}`);
    });
    for (const p of [A, B, C]) await p.ctx.close();
  });
}
