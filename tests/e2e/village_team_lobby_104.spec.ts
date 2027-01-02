// K-260101-470 (PD-1217, AC-102A-4-10): đội trưởng ở Làng chung bấm «Cùng bạn» → cả đội về sảnh của phòng; chọn 🏡 thì cùng quay lại Làng chung.
// Chạy: PW_PORT=5383 RELAY_PORT=5493 npx playwright test --project=chromium --workers=1 tests/e2e/village_team_lobby_104.spec.ts
import { expect, test, type Page } from '@playwright/test';
import { closeAll, codeOf, create, join, player, startRelay, stopRelay, win } from './lobby102';

test.beforeAll(startRelay);
test.afterAll(stopRelay);
test.afterEach(closeAll);

const inVillage = (p: Page) => p.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village' && window.__mca.app.store.get().screen === 'playing' && !!window.__mca.party(), undefined, { timeout: 120_000 });
const role = (p: Page) => p.evaluate(() => { const t = (window.__mca!.app as unknown as { party: { isHost: boolean } | null }).party; return t ? (t.isHost ? 'chủ' : 'khách') : '-'; });
/** Đứng cạnh quảng trường (dịch chuyển chỉ để khỏi đi bộ) rồi mở Hành trình và bấm «Cùng bạn». */
async function teamUp(p: Page) {
  await p.evaluate(() => window.__mca!.teleport(13, 10));
  await p.waitForTimeout(1500);
  await p.keyboard.press('e');
  await p.getByTestId('journey-party').tap();
}

for (const n of [2, 3])
  test(`${n} máy: Làng chung → «Cùng bạn» → sảnh cùng mã phòng → 🏡 → Làng chung`, async ({ browser }) => {
    test.setTimeout(600_000);
    const names = ['Bơ', 'Sữa', 'Kem'].slice(0, n);
    const ps = [];
    for (const name of names) ps.push(await player(browser, name));
    const [A, ...guests] = ps as [Awaited<ReturnType<typeof player>>, ...Awaited<ReturnType<typeof player>>[]];
    const code = await create(A.page);
    for (const g of guests) await join(g.page, code);
    await A.page.getByTestId('lobby-start').tap();
    await win(A.page);
    for (const g of guests) await expect(g.page.getByTestId('victory')).toBeVisible({ timeout: 90_000 });
    await A.page.getByTestId('victory-village').tap();
    for (const p of ps) await inVillage(p.page);

    // Khách đang mở bảng nhiệm vụ lúc đội trưởng kéo cả đội đi: bảng phải đóng, vàng giữ nguyên.
    const gold = (p: Page) => p.evaluate(() => (window.__mca!.state() as { gold: number }).gold);
    const before = await Promise.all(guests.map((g) => gold(g.page)));
    await guests[0]!.page.evaluate(() => (window.__mca!.hud() as unknown as { openQuestBoard(): void }).openQuestBoard());

    await teamUp(A.page);
    for (const p of ps) {
      await expect(p.page.getByTestId('lobby-code')).toBeVisible({ timeout: 90_000 });
      expect(await codeOf(p.page)).toBe(code);
      await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(n);
    }
    await expect(guests[0]!.page.locator('.qb-panel')).toHaveCount(0);
    expect(await Promise.all(guests.map((g) => gold(g.page)))).toEqual(before);

    await A.page.getByTestId('lobby-place').tap();
    await A.page.getByTestId('lobby-region-village').tap();
    await A.page.getByTestId('region-ok').tap();
    await A.page.getByTestId('lobby-start').tap();
    for (const p of ps) await inVillage(p.page);
    expect(await role(A.page)).toBe('chủ');
    for (const g of guests) expect(await role(g.page)).toBe('khách');

    // Khách bấm «Cùng bạn»: như cũ, đội không bị kéo đi.
    await teamUp(guests[0]!.page);
    await A.page.waitForTimeout(3000);
    await inVillage(A.page);
    expect(ps.flatMap((p) => p.errors)).toEqual([]);
  });
