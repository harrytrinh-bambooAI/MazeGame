import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-260101-265 · US-103H-1: hàng huy hiệu vai ở màn thắng đội, 2/3/4/6 bé. Một trình duyệt, dựng bảng thắng + phiên phòng giả cục bộ (không relay).
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/IdeaProjects/MazeGame/.claude/boards/K-265';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(150_000);

const ROLES = ['hold_door', 'light', 'guide', 'guard'];
/** Bảng thắng đội `n` bé (ghế 0 = máy này, đội trưởng); `roles` rỗng = ván không có huy hiệu (bản cũ, một bé). */
const win = (page: Page, n: number, roles: readonly string[] = ROLES) =>
  page.evaluate(
    async ([n, roles]) => {
      const app = window.__mca!.app as unknown as { store: { set(p: unknown): void; get(): { charId: string } }; lobbySess: unknown };
      await import('/src/ui/lobby.tsx' as string); // như ván thật: lobby.css đã nạp từ sảnh
      const { roleBadges } = await import('/src/party/roleBadge.ts' as string);
      const { teamCard } = await import('/src/party/teamCard.ts' as string);
      const { speech } = await import('/src/app/speech.ts' as string);
      const said: string[] = ((window as unknown as { said: string[] }).said = []);
      speech.speak = (t: string) => (said.push(t), true);
      const cls = ['guardian', 'ranger', 'mage'];
      const heroes = Array.from({ length: n as number }, (_, i) => ({ cls: cls[i % 3]!, g: i % 2 ? 'f' : 'm', n: `Bạn ${'ABCDEF'[i]}`, lv: 5 }));
      const card = { ...teamCard(heroes), party: heroes.map((_, i) => i) };
      const badges = roleBadges(roles, card, 0);
      const room = { me: 0, host: 0, phase: 'lobby', code: '1234', homeCall: 0, picks: {}, story: {}, elig: {}, party: card.party, waiting: false, members: heroes.map((h, seat) => ({ seat, hero: h, away: false, f: ['g6', 'rseat'] })) };
      app.lobbySess = (n as number) > 1 ? new Proxy({ room, leftSeats: new Set(), subscribe: () => () => {} } as Record<string, unknown>, { get: (t, k) => (k in t ? t[k as string] : () => undefined) }) : null;
      app.store.set({ screen: 'victory', summary: null });
      app.store.set({ screen: 'victory', summary: { levelName: 'Rừng · Hai Đèn', timeMs: 95_000, exp: 40, gold: 39, defeated: 12, chests: 2, rescues: 0, team: card, ...(badges.length ? { roles: badges } : {}), fireflies: { goals: [{ id: 'exit', ok: true }, { id: 'nodown', ok: true }, { id: 'chest', ok: false }], earned: 2, total: 9 } } });
    },
    [n, roles] as const,
  );

const box = (page: Page, sel: string) => page.locator(sel).evaluate((e) => e.getBoundingClientRect().toJSON() as { x: number; y: number; width: number; height: number; top: number; bottom: number; left: number; right: number });

for (const vp of [
  { name: '667x375', width: 667, height: 375, sa: 21 },
  { name: '932x430', width: 932, height: 430, sa: 0 },
]) {
  test.describe(`US-103H · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });
    test.beforeEach(async ({ page }) => {
      await newGameByKeyboard(page, 'Bo', { query: vp.sa ? `&sa=0,0,${vp.sa},0` : '' });
    });

    test('AC-103H-1-1/-3/-4/-7/-9 · 2, 3, 4, 6 bé: đủ ô, cỡ, không cuộn, nút tiếp tục thấy, chạm đọc tên vai', async ({ page }) => {
      for (const n of [2, 3, 4, 6]) {
        await win(page, n);
        const cells = page.locator('.vic-role');
        await expect(cells).toHaveCount(n);
        // Hình đã vẽ (atlas props_quest nạp xong), không còn ô trống.
        await expect(page.locator('.vic-role .icon.ph')).toHaveCount(0);
        await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished)).catch(() => {}));
        await page.screenshot({ path: `${SHOTS}/huy-hieu-${n}be-${vp.name}.png` });
        const rects = await cells.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as { width: number; height: number; top: number; left: number; right: number; bottom: number }));
        expect(new Set(rects.map((r) => Math.round(r.top))).size, 'một hàng').toBe(1);
        expect(Math.max(...rects.map((r) => r.width)) - Math.min(...rects.map((r) => r.width)), 'ô cùng cỡ').toBeLessThanOrEqual(1);
        const pics = await page.locator('.vic-role-pic > .icon').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
        for (const w of pics) expect(w).toBeGreaterThanOrEqual(n <= 3 ? 56 : 44);
        // Chữ không bị cắt trong ô.
        expect(await cells.evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length)).toBe(0);
        const safe = vp.height - vp.sa;
        const panel = await box(page, '[data-testid="victory"]');
        expect(panel.top, `bảng ${n} bé`).toBeGreaterThanOrEqual(-0.5);
        expect(panel.bottom, `bảng ${n} bé`).toBeLessThanOrEqual(safe + 0.5);
        const scroll = await page.evaluate(() => {
          const p = document.querySelector('[data-testid="victory"]')!;
          return [p.scrollHeight - p.clientHeight, document.documentElement.scrollHeight - document.documentElement.clientHeight];
        });
        expect(Math.max(...scroll), `không cuộn dọc ${n} bé`).toBeLessThanOrEqual(1);
        for (const id of ['new-maze', 'victory-village']) {
          const b = await box(page, `[data-testid="${id}"]`);
          expect(b.bottom, `${id} ${n} bé`).toBeLessThanOrEqual(panel.bottom + 0.5);
          expect(b.height).toBeGreaterThanOrEqual(44);
        }
        expect(await page.getByTestId('vic-roles').textContent()).not.toMatch(/nhất|thua|MVP|điểm|hạng/i);
        await expect(page.getByTestId('vic-role-0')).toHaveClass(/me/);
        await expect(page.getByTestId('vic-role-1')).not.toHaveClass(/me/);
        await page.getByTestId('vic-role-1').tap();
        await expect.poll(() => page.evaluate(() => (window as unknown as { said: string[] }).said)).toEqual(['Thắp Đèn']);
      }
    });

    test('AC-103H-1-5/-8/-9/-2-8 · một bé / bản cũ không có hàng; giảm chuyển động đứng yên; tắt tiếng không đọc', async ({ page }) => {
      await win(page, 1, []); // một bé: teamRoles (cổng ≥ 2 bé) trả null nên bảng thắng không nhận huy hiệu
      await expect(page.getByTestId('victory')).toBeVisible();
      await expect(page.getByTestId('vic-roles')).toHaveCount(0);
      expect(await page.getByTestId('victory').textContent()).not.toMatch(/rủ bạn/i);
      await win(page, 2, []);
      await expect(page.getByTestId('victory')).toBeVisible();
      await expect(page.getByTestId('vic-roles')).toHaveCount(0);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await win(page, 3);
      await expect(page.locator('.vic-role')).toHaveCount(3);
      expect(await page.getByTestId('vic-roles').evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
      // Tắt tiếng bằng cài đặt: AudioDirector đặt lại speech.volume theo cài đặt mỗi khi store đổi.
      await page.evaluate(() => (window.__mca!.app as unknown as { updateSettings(p: unknown): void }).updateSettings({ muted: true }));
      await page.getByTestId('vic-role-2').tap();
      expect(await page.evaluate(() => (window as unknown as { said: string[] }).said)).toEqual([]);
      await expect(page.getByTestId('vic-role-2')).toContainText('Dẫn Đường');
    });
  });
}
