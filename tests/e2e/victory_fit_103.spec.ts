import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard } from './helpers';

// K-260101-284 (thẻ 266): màn thắng cả đội không cuộn, không cắt mép trên, nút ≥ 44 px, đủ thông tin — 1, 2, 3, 6 bé, đội trưởng và khách, có và không có huy hiệu vai.
// Dựng bảng thắng + phiên phòng giả cục bộ (khuôn role_badge_103), không cần relay. Chạy: PW_PORT=5377 npx playwright test --workers=1 tests/e2e/victory_fit_103.spec.ts
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/IdeaProjects/MazeGame/.claude/boards/K-284';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(180_000);

const win = (page: Page, n: number, withRoles: boolean, guest: boolean) =>
  page.evaluate(
    async ([n, withRoles, guest]) => {
      const app = window.__mca!.app as unknown as { store: { set(p: unknown): void }; character: { unlockedRegions: string[] }; lobbySess: unknown };
      await import('/src/ui/lobby.tsx' as string); // như ván thật: phiên phòng do sảnh tạo nên lobby.css (👢 ✔✖) đã nạp
      const { roleBadges } = await import('/src/party/roleBadge.ts' as string);
      const { teamCard } = await import('/src/party/teamCard.ts' as string);
      // Trường hợp rộng nhất: đội trưởng đã mở đủ 5 vùng.
      app.character.unlockedRegions = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
      const cls = ['guardian', 'ranger', 'mage'];
      const heroes = Array.from({ length: n as number }, (_, i) => ({ cls: cls[i % 3]!, g: i % 2 ? 'f' : 'm', n: `Bạn ${'ABCDEF'[i]}`, lv: 5 }));
      const card = { ...teamCard(heroes), party: heroes.map((_, i) => i) };
      const badges = withRoles ? roleBadges(['hold_door', 'light', 'guide', 'guard'], card, 0) : [];
      const me = guest ? 1 : 0;
      const room = { me, host: 0, phase: 'lobby', code: '1234', homeCall: 0, picks: {}, story: {}, elig: {}, party: card.party, waiting: false, members: heroes.map((h, seat) => ({ seat, hero: h, away: false, f: ['g6', 'rseat'] })) };
      app.lobbySess = (n as number) > 1 ? new Proxy({ room, leftSeats: new Set(), subscribe: () => () => {} } as Record<string, unknown>, { get: (t, k) => (k in t ? t[k as string] : () => undefined) }) : null;
      app.store.set({ screen: 'victory', summary: null, levelId: 'gen:forest:k284' });
      app.store.set({ screen: 'victory', summary: { levelName: 'Rừng Đom Đóm · Mê cung #C5F3', regionId: 'forest', timeMs: 95_000, exp: 40, gold: 39, defeated: 12, chests: 2, rescues: 0, team: card, ...(badges.length ? { roles: badges } : {}), fireflies: { goals: [{ id: 'exit', ok: true }, { id: 'nodown', ok: true }, { id: 'all', ok: false }], earned: 2, total: 9 } } });
    },
    [n, withRoles, guest] as const,
  );

for (const vp of [
  { name: '667x375', width: 667, height: 375, sa: 21 },
  { name: '932x430', width: 932, height: 430, sa: 0 },
]) {
  test.describe(`màn thắng ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });
    for (const n of [1, 2, 3, 6])
      for (const withRoles of n > 1 ? [false, true] : [false])
        for (const guest of n > 1 ? [false, true] : [false]) {
          const tag = `${n}be${withRoles ? '-vai' : ''}${guest ? '-khach' : ''}`;
          test(tag, async ({ page }) => {
            await newGameByKeyboard(page, 'Bo', { query: vp.sa ? `&sa=0,0,${vp.sa},0` : '' });
            await win(page, n, withRoles, guest);
            const panel = page.getByTestId('victory');
            await expect(panel).toBeVisible();
            if (n > 1) await expect(page.locator('.vic-mate')).toHaveCount(n);
            if (n > 1 && !guest) await expect(page.locator('[data-testid^=vic-map-]')).toHaveCount(5);
            await expect(page.locator('.vic-role')).toHaveCount(withRoles ? n : 0);
            // Đom Đóm chạy xong rồi mới đo.
            await expect(page.getByTestId('firefly-card')).toHaveAttribute('data-step', '5', { timeout: 15_000 });
            await page.screenshot({ path: `${SHOTS}/thang-${tag}-${vp.name}.png` });
            const m = await panel.evaluate((p) => {
              const box = (e: Element) => e.getBoundingClientRect();
              const over = document.querySelector('.overlay')!;
              const all = [...p.querySelectorAll<HTMLElement>('button, .vic-mate, .vic-stats > div, .vic-stage, .vic-eyebrow, .ff-card, .vic-map')];
              const pr = box(p);
              const btns = [...p.querySelectorAll<HTMLElement>('button')];
              const hit = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
              return {
                top: pr.top,
                bottom: pr.bottom,
                scroll: Math.max(over.scrollHeight - over.clientHeight, p.scrollHeight - p.clientHeight),
                outside: all.filter((e) => box(e).top < pr.top - 1 || box(e).bottom > pr.bottom + 1 || box(e).left < pr.left - 1 || box(e).right > pr.right + 1).map((e) => e.className),
                small: btns.filter((b) => box(b).height < 43.5 || box(b).width < 43.5).map((b) => b.dataset['testid'] ?? b.className),
                overlaps: btns.flatMap((a, i) => btns.slice(i + 1).filter((b) => hit(box(a), box(b))).map((b) => `${a.dataset['testid'] ?? a.className} × ${b.dataset['testid'] ?? b.className}`)),
                clipped: [...p.querySelectorAll<HTMLElement>('button')].filter((b) => b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1).map((b) => b.dataset['testid'] ?? b.className),
              };
            });
            expect(m.top, 'mép trên').toBeGreaterThanOrEqual(-0.5);
            expect(m.bottom, 'mép dưới').toBeLessThanOrEqual(vp.height - vp.sa + 0.5);
            expect(m.scroll, 'cuộn dọc').toBeLessThanOrEqual(1);
            expect(m.outside, 'tràn khỏi bảng').toEqual([]);
            expect(m.small, 'nút < 44').toEqual([]);
            expect(m.overlaps, 'nút đè nhau').toEqual([]);
            expect(m.clipped, 'chữ bị cắt trong nút').toEqual([]);
            if (withRoles) {
              const gap = await panel.evaluate((p) => p.querySelector('.vic-eyebrow')!.getBoundingClientRect().top - p.querySelector('.vic-roles')!.getBoundingClientRect().bottom);
              expect(gap, 'huy hiệu đè chữ «HOÀN THÀNH»').toBeGreaterThanOrEqual(-0.5);
            }
          });
        }
  });
}
