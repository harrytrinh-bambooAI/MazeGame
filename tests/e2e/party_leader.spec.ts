// K-251226-48 · PARTY-MAP-01: chế độ đội trưởng. Relay thật (tools/lan-server.mjs) + 3 trình duyệt.
// Đội trưởng (chủ phòng) chọn bản đồ → 2 khách tự đổi theo (chip 🔒, chạm không đổi), KHÔNG có ✅ Sẵn sàng;
// một mình thì 🚀 mờ; 🚀 → đếm 3-2-1 → cả 3 cùng levelId; chip bản đồ khoá khi đếm. Hai cỡ 667×375 và 932×430.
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
const lobbyUrl = () => `/?res=1&lobby&lan=127.0.0.1:${relay.port}`;

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }, unlockAll = false): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await submitCreate(page);
  await waitForMaze(page);
  if (unlockAll) await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); })()`);
  await page.goto(lobbyUrl());
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  // Màn chọn cách chơi: bấm 🏠 tới khi vào được sảnh (trang có thể tải lại do HMR / máy tải cao).
  await expect(async () => {
    if (await page.getByTestId('net-pick-lan').isVisible()) await page.getByTestId('net-pick-lan').click();
    await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 60_000 });
  return { ctx, page, name };
}

/** Không cuộn dọc/ngang, nút ≥ 44 px, mọi nút trong khung nhìn. */
async function audit(p: Player, label: string) {
  const r = await p.page.evaluate(() => {
    const lobby = document.querySelector<HTMLElement>('[data-testid="lobby"]')!;
    const bad: string[] = [];
    for (const b of lobby.querySelectorAll<HTMLElement>('button')) {
      const rc = b.getBoundingClientRect();
      if (rc.width === 0) continue;
      const id = b.dataset.testid ?? b.textContent ?? '?';
      if (rc.height < 44 - 0.5 || rc.width < 44 - 0.5) bad.push(`small ${id} ${Math.round(rc.width)}x${Math.round(rc.height)}`);
      if (rc.bottom > innerHeight + 0.5 || rc.right > innerWidth + 0.5 || rc.left < -0.5 || rc.top < -0.5) bad.push(`outside ${id}`);
    }
    return { sh: lobby.scrollHeight, ch: lobby.clientHeight, sw: lobby.scrollWidth, cw: lobby.clientWidth, bad };
  });
  expect(r.sh, `${label} scrollHeight`).toBeLessThanOrEqual(r.ch + 1);
  expect(r.sw, `${label} scrollWidth`).toBeLessThanOrEqual(r.cw + 1);
  expect(r.bad, label).toEqual([]);
}
const tap = (p: Player, id: string) => p.page.getByTestId(id).tap();
const level = (p: Player) => p.page.evaluate(() => window.__mca!.party()?.level ?? null);

for (const size of [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
]) {
  test(`đội trưởng ${size.width}×${size.height}: khách tự theo bản đồ, không ✅, 🚀 mờ khi một mình, 🚀 → cả 3 cùng levelId`, async ({ browser }) => {
    test.setTimeout(240_000);
    const A = await newPlayer(browser, 'Bơ', size, true);
    const B = await newPlayer(browser, 'Sữa', size);
    const C = await newPlayer(browser, 'Kem', size);
    const all = [A, B, C];
    await tap(A, 'lobby-create');
    await tap(A, 'create-ok'); // ROOM-LOCK-01: màn tạo phòng (mặc định 🔓 Mở)
    await expect(A.page.getByTestId('lobby-code')).toBeVisible();
    const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');

    await test.step('một mình: 🚀 mờ, chạm không đếm', async () => {
      const go = A.page.getByTestId('lobby-start');
      await expect(go).toHaveAttribute('data-alone', '1');
      await expect(go).toHaveAttribute('aria-disabled', 'true');
      await go.tap({ force: true }); // aria-disabled: Playwright chờ enabled, ép chạm như bé thật
      await A.page.waitForTimeout(600);
      await expect(A.page.getByTestId('lobby-count')).toHaveCount(0);
      await audit(A, 'A alone');
    });

    await test.step('B, C vào: 🚀 sáng ngay, KHÔNG ai có nút ✅ Sẵn sàng', async () => {
      for (const p of [B, C]) {
        await p.page.getByTestId(`room-card-${code}`).tap();
        await expect(p.page.getByTestId('lobby-code')).toBeVisible();
      }
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      for (const p of all) await expect(p.page.getByTestId('lobby-ready')).toHaveCount(0);
      for (const p of all) await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(3);
    });

    const ids = await A.page.locator('[data-testid^="lobby-region-"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.testid!.replace('lobby-region-', '')));
    expect(ids.length).toBeGreaterThan(1);
    const [m1, m2] = [ids[0]!, ids[1]!];

    await test.step('đội trưởng chọn / đổi bản đồ → 2 khách đổi theo ≤ 1 s; khách chạm chip không đổi', async () => {
      await tap(A, `lobby-region-${m2}`);
      for (const p of [B, C]) await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', m2, { timeout: 2_000 });
      await tap(A, `lobby-region-${m1}`);
      for (const p of [B, C]) await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', m1, { timeout: 2_000 });
      for (const p of [B, C]) {
        await expect(p.page.locator('[data-testid^="lobby-region-"]')).toHaveCount(0); // khách không có dãy chọn
        await p.page.getByTestId('lobby-follow').tap();
        await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', m1);
      }
      for (const p of all) await expect(p.page.getByTestId('member-map-1')).toHaveAttribute('data-region', m1);
      for (const p of all) await audit(p, `${p.name} captain mode`);
    });

    await test.step('🚀 (khách chưa bấm gì) → đếm 3-2-1; chip bản đồ khoá; cả 3 vào cùng levelId', async () => {
      await tap(A, 'lobby-start');
      for (const p of all) await expect(p.page.getByTestId('lobby-count')).toBeVisible({ timeout: 10_000 });
      await expect(A.page.getByTestId(`lobby-region-${m2}`)).toBeDisabled();
      for (const p of all) await waitForMaze(p.page);
      for (const p of all) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
      const lv = await Promise.all(all.map(level));
      expect(new Set(lv).size).toBe(1);
      expect(lv[0]).toBeTruthy();
    });
    for (const p of all) await p.ctx.close();
  });
}
