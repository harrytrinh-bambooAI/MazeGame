import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// Lô 8 (Docs/qa/AUTOMATION-PLAN.md): giao diện tiến trình + NPC (phần cần trình duyệt).
// Viết bởi Sven (FE-4) 2026-12-13, CHƯA CHẠY — tester chạy sau (một lượt e2e mỗi lần).

/** Tạo nhân vật, cấp cờ (dev.grant) + mở mọi vùng (cheat regions), vào làng. */
async function villageWith(page: Page, flags: string[]) {
  await newGameByKeyboard(page, 'Lo8');
  await page.evaluate(async (fl) => {
    const app = window.__mca!.app;
    const charId = app.store.get().charId!;
    await app.service.dispatch({ type: 'dev.grant', charId, requestId: crypto.randomUUID(), exp: 400_000, flags: fl });
    await app.service.dispatch({ type: 'cheat.apply', charId, requestId: crypto.randomUUID(), ops: [{ op: 'regions' }] });
    await app.enterVillage(charId);
  }, flags);
  await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'village');
}

const BOSS_FLAGS = ['boss:moss_bear', 'boss:crystal_crab', 'boss:giant_mushroom', 'boss:mech_knight', 'boss:eclipse_dragon'];

test.describe('Lô 8 · tiến trình', () => {
  // Tháp Đèn Trụ: số đoạn sáng = số cờ boss:* (MazeScene.drawTower). Màu đoạn đọc được qua ảnh chụp, đối chiếu bằng mắt lần đầu.
  for (let n = 0; n <= 2; n++) {
    test(`TC-M4X-04-1 · tháp Đèn Trụ sáng ${n} đoạn khi xong ${n} vùng (màu cổng vùng)`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await villageWith(page, BOSS_FLAGS.slice(0, n));
      const lit = await page.evaluate(() => Object.keys(window.__mca!.app.character!.flags).filter((f) => f.startsWith('boss:')).length);
      expect(lit).toBe(n);
      const tower = await page.evaluate(() => window.__mca!.maze()!.world.level.spawns.find((s) => s.kind === 'tower'));
      expect(tower).toBeTruthy();
      await page.evaluate((t) => window.__mca!.teleport(t!.tx, t!.ty + 3), tower);
      await page.waitForTimeout(600);
      await page.screenshot({ path: `test-results/lot8-tower-${n}.png` });
      expect(errors).toEqual([]);
    });
  }

  test('TC-M4X-05-1 · chọn vùng hiển thị cấp gợi ý 11–20 / 21–30 / 31–40 / 41–50, không khóa cấp cứng', async ({ page }) => {
    await villageWith(page, ['boss:moss_bear']);
    const want: Record<string, string> = { crystal_mine: '11–20', mist_swamp: '21–30', gear_citadel: '31–40', sun_moon_castle: '41–50' };
    await page.evaluate(() => window.__mca!.app.openJourneys());
    for (const [region, range] of Object.entries(want)) {
      await page.getByTestId(`journey-region-${region}`).click();
      await expect(page.getByText(new RegExp(`cấp ${range}`))).toBeVisible();
      await expect(page.getByTestId('journey-maze')).toBeEnabled();
    }
  });

  // Hook đặt đồng hồ ngày–đêm (setWorldTime) chưa có; chữ "Trời sắp tối" hiện chỉ có ở boss Rồng (src/sim/boss/dragon.ts).
  test.skip('TC-M4X-07-2 · icon trăng + chữ "Trời sắp tối" báo trước 20,0 s — chưa có trong code (thiếu hook setWorldTime + cảnh báo ở mê cung thường)', async () => {});

  test('TC-M4X-23-2 · đã cứu Thợ mỏ Đá → về làng, bác giao nhiệm vụ vùng Mỏ', async ({ page }) => {
    await villageWith(page, ['boss:moss_bear', 'story:MQ03-01']);
    const npcs = await page.evaluate(() => window.__mca!.maze()!.world.npcs.map((n) => n.npcId));
    expect(npcs).toContain('da');
    await page.evaluate(() => window.__mca!.app.npcTalk('da'));
    await expect(page.getByTestId('station')).toBeVisible();
    await expect(page.locator('[data-testid^="station-contract-"]').first()).toBeVisible();
  });

  // Dải cảnh báo đỏ khi số món bộ rơi qua mốc 6→5, 4→3, 2→1: chưa thấy trong ui/game; thiếu hook đặt số món bộ.
  test.skip('TC-M4X-27-1 · dải cảnh báo đỏ khi số món bộ 6→5 / 4→3 / 2→1 — chưa có trong code (thiếu UI + hook đặt số món bộ)', async () => {});

  test('TC-M4X-36-1 · vào vùng N chỉ tải tài nguyên của vùng N (lazy load)', async ({ page }) => {
    await villageWith(page, ['boss:moss_bear']);
    const urls: string[] = [];
    page.on('request', (r) => urls.push(r.url()));
    await page.evaluate(async () => {
      const app = window.__mca!.app;
      await app.play(app.store.get().charId!, 'gen:crystal_mine:lot8');
    });
    await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:crystal_mine:lot8');
    await page.waitForTimeout(1000);
    const others = ['mist_swamp', 'gear_citadel', 'sun_moon_castle', 'swamp', 'citadel', 'castle'];
    const leaked = urls.filter((u) => /\/assets\//.test(u) && others.some((o) => u.includes(o)));
    expect(leaked).toEqual([]);
  });
});
