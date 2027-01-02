// K-260101-258: phòng chờ của Giữ Cổng / Giữ Đèn. AC-102A-3-5 (không ảnh vùng, không nút vùng; không xô lệch) + «↩ Về đội» ở máy thiếu trò.
import { expect, test, type Page } from '@playwright/test';
import { BIG, closeAll, create, join, pick, player, shot, SMALL, startRelay, stopRelay, win, type P, type Size } from './lobby102';

test.beforeAll(startRelay);
test.afterAll(stopRelay);
test.afterEach(closeAll);

/** Chỗ đứng của những thứ có mặt ở mọi trò: đổi trò thì không được xê dịch. */
const spots = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-testid="lobby-pick"], [data-testid="lobby-start"], [data-testid="lobby-follow"], [data-testid="follow-lock"], .lb-member, .lb-member .lb-name, .lb-member .lb-status')].map((e) => {
      const r = e.getBoundingClientRect();
      return [e.dataset['testid'] ?? e.className, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(' ');
    }),
  );
const thumbs = (page: Page) => page.locator('[data-testid="members"] .lb-map:visible');

for (const size of [SMALL, BIG] as Size[]) {
  test(`AC-102A-3-5 · ${size.width}: 🏰 / 💡 không còn ảnh vùng ở cả hai máy; về 🌀 hiện lại, không xô lệch`, async ({ browser }) => {
    test.setTimeout(600_000);
    const q = { size, query: '&gate&lamp' };
    const A: P = await player(browser, 'Bơ', q);
    const B: P = await player(browser, 'Sữa', q);
    await join(B.page, await create(A.page));
    await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 30_000 });
    await expect(B.page.getByTestId('follow-region')).toBeVisible();
    await A.page.waitForTimeout(5000); // vạch sóng hiện muộn làm tên và ⏳ trên hàng xê vài px
    const before = [await spots(A.page), await spots(B.page)];
    await expect(thumbs(A.page)).toHaveCount(2);
    await shot(A.page, 'free_doi-truong');
    await shot(B.page, 'free_khach');
    for (const id of ['gate', 'lamp']) {
      await pick(A.page, id);
      await expect(B.page.getByTestId('lobby-follow')).toHaveAttribute('data-pick', id);
      await shot(A.page, `${id}_doi-truong`);
      await shot(B.page, `${id}_khach`);
      await expect.soft(A.page.getByTestId('lobby-place'), id).toHaveCount(0);
      await expect.soft(B.page.getByTestId('follow-region'), id).toHaveCount(0);
      await expect.soft(thumbs(A.page), id).toHaveCount(0);
      await expect.soft(thumbs(B.page), id).toHaveCount(0);
      await expect.soft(B.page.getByTestId('lobby-follow'), id).not.toHaveAttribute('aria-label', /Rừng/);
      expect.soft([await spots(A.page), await spots(B.page)], `xô lệch ở ${id}`).toEqual(before);
    }
    await pick(A.page, 'free');
    await expect(B.page.getByTestId('follow-region')).toBeVisible();
    await expect(thumbs(A.page)).toHaveCount(2);
    await expect(thumbs(B.page)).toHaveCount(2);
    expect([...A.errors, ...B.errors]).toEqual([]);
  });
}

/** Từ Làng mở lại sảnh LAN: phiên phòng còn giữ được dùng lại. */
async function reopen(page: Page) {
  await page.evaluate(() => window.__mca!.app.store.set({ screen: 'journeys', partyAutoOpen: true }));
  const lan = page.getByTestId('net-pick-lan');
  await expect(lan.or(page.getByTestId('lobby-code'))).toBeVisible({ timeout: 60_000 });
  if (await lan.isVisible()) await lan.click();
  await expect(page.getByTestId('lobby-code')).toBeVisible({ timeout: 60_000 });
}

test('máy thiếu trò lỡ ván rồi nối lại lúc 🏰 đang chạy: chỉ ⏳, không có «↩ Về đội»', async ({ browser }) => {
  test.setTimeout(600_000);
  const A = await player(browser, 'Bơ', { query: '&gate' });
  const B = await player(browser, 'Sữa');
  await join(B.page, await create(A.page));
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 30_000 });
  await A.page.getByTestId('lobby-start').tap();
  await win(A.page);
  await expect(B.page.getByTestId('victory')).toBeVisible({ timeout: 90_000 });
  // Nút 🏡 của màn thắng đưa cả đội sang Làng chung (một ván mới): ở đây mỗi bé về Làng riêng, phiên phòng còn giữ.
  for (const p of [A.page, B.page]) {
    await p.evaluate(() => {
      const app = window.__mca!.app;
      return app.enterVillage(app.store.get().charId!);
    });
    await p.waitForFunction(() => !!window.__mca!.app.keptLobby && window.__mca!.app.store.get().screen === 'playing', undefined, { timeout: 90_000 });
  }
  await reopen(A.page);
  await B.page.evaluate(() => (window as unknown as { __mca: { app: { keptLobby: { conn: { rest(ms: number): void } } } } }).__mca.app.keptLobby.conn.rest(30_000));
  await pick(A.page, 'gate');
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('aria-disabled', 'false', { timeout: 20_000 });
  await A.page.getByTestId('lobby-start').tap();
  await B.page.waitForFunction(() => !!window.__mca!.app.keptLobby?.room.waiting, undefined, { timeout: 90_000 });
  await reopen(B.page);
  await expect(B.page.getByTestId('lobby-waiting')).toBeVisible({ timeout: 60_000 });
  for (const size of [SMALL, BIG]) {
    await B.page.setViewportSize(size);
    await shot(B.page, 'thieu-tro_cho');
  }
  await expect(B.page.getByTestId('return-team')).toHaveCount(0);
  expect(B.errors).toEqual([]);
});
