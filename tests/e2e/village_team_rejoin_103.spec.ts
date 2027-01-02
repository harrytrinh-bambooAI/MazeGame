// K-260101-462: cả đội ở Làng chung, đội trưởng mở sảnh rồi bấm «↩ Về đội» → vẫn ở trong đội, không ai bị tách.
// Chạy: PW_PORT=5383 RELAY_PORT=5493 npx playwright test --project=chromium --workers=1 tests/e2e/village_team_rejoin_103.spec.ts
import { expect, test, type Page } from '@playwright/test';
import { closeAll, create, join, player, startRelay, stopRelay, win } from './lobby102';

test.beforeAll(startRelay);
test.afterAll(stopRelay);
test.afterEach(closeAll);

const role = (p: Page) => p.evaluate(() => { const t = (window.__mca!.app as unknown as { party: { isHost: boolean } | null }).party; return t ? (t.isHost ? 'chủ' : 'khách') : '-'; });

test('đội trưởng mở sảnh từ Làng chung rồi «Về đội»: vẫn là đội trưởng, bạn vẫn là khách', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await player(browser, 'Bơ');
  const B = await player(browser, 'Sữa');
  await join(B.page, await create(A.page));
  await A.page.getByTestId('lobby-start').tap();
  await win(A.page);
  await expect(B.page.getByTestId('victory')).toBeVisible({ timeout: 90_000 });
  await A.page.getByTestId('victory-village').tap();
  for (const p of [A.page, B.page]) await p.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village' && window.__mca.app.store.get().screen === 'playing', undefined, { timeout: 90_000 });
  await expect.poll(() => role(A.page)).toBe('chủ');
  // Đứng cạnh quảng trường (dịch chuyển chỉ để khỏi đi bộ), còn lại là phím / chạm thật.
  await A.page.evaluate(() => window.__mca!.teleport(13, 10));
  await A.page.waitForTimeout(1500);
  await A.page.keyboard.press('e');
  await A.page.getByTestId('journey-party').tap();
  await A.page.getByTestId('net-pick-lan').tap();
  await A.page.getByTestId('lobby-rejoin').tap();
  await expect(A.page.getByTestId('lobby')).toHaveCount(0, { timeout: 30_000 });
  await A.page.waitForTimeout(25_000); // quá thời gian máy chủ nhường quyền: chỗ bị rớt thì lúc này đã đổi đội trưởng
  expect([await role(A.page), await role(B.page)]).toEqual(['chủ', 'khách']);
  expect([...A.errors, ...B.errors]).toEqual([]);
});
