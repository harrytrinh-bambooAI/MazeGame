import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';

// S96-11 (K-251231-576): Sát Thủ (?cls2) ẩn → bé mờ 50 % + vòng đếm 3 s + 🌙 trên HUD; quái mất dấu hiện "?"; không cuộn dọc.
// Chạy: PW_PORT=5400 npx playwright test --project=chromium --workers=1 tests/e2e/stealth_hud_096.spec.ts
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/c576shots';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(120_000);

const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const m = window.__mca.maze(); ${body} })()`) as Promise<T>;
const VPS = [
  { name: '667x375', width: 667, height: 375, sa: [0, 0, 0, 0] },
  { name: '932x430', width: 932, height: 430, sa: [0, 0, 0, 0] },
  { name: '812x375-sa21', width: 812, height: 375, sa: [0, 47, 21, 47] },
];

const errs: string[] = []; // tạo bé Sát Thủ + vào ván không lỗi (applyWeapon có fallback assassin)
for (const vp of VPS) {
  test.describe(`S96-11 ẩn · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });

    test.beforeEach(async ({ page }) => {
      page.on('pageerror', (e) => errs.push(e.message));
      await skipTutorials(page);
      await page.goto(`/?res=1&cls2${vp.sa.some((v) => v) ? `&sa=${vp.sa.join(',')}` : ''}`);
      await expect(page.getByRole('heading', { name: 'Bạn là ai trong Đội Thám Hiểm?' })).toBeVisible({ timeout: 30_000 });
      await page.locator('.class-card').nth(3).click();
      await page.getByTestId('register-name').fill('Bo');
      await page.keyboard.press('Enter');
      await waitForMaze(page);
      await page.evaluate("window.__mca.app.play(window.__mca.app.store.get().charId, 'gen:forest:c576-1')");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:c576-1' && !!window.__mca?.hud());
      await run(page, 'm.god = true;');
    });

    test('ẩn: mờ 50 %, vòng, 🌙, quái "?" ; hết ẩn tắt hết; không cuộn dọc', async ({ page }) => {
      expect(await run(page, 'return m.world.hero.cls ?? m.app?.character?.classId ?? "?";')).toBeTruthy();
      // Ngoài ẩn: không dấu.
      await expect(page.getByTestId('stealth-mark')).toHaveCount(0);
      // Ẩn: đặt stealthUntil + 1 quái mất dấu (quái gần nhất, kéo sát bé để vào tầm nhìn).
      await run(page, `
        const w = m.world, h = w.hero;
        h.stealthUntil = w.time + 3000;
        const e = w.enemies.find((x) => x.alive); if (e) { e.pos.x = h.pos.x + 90; e.pos.y = h.pos.y; e.prev.x = e.pos.x; e.prev.y = e.pos.y; e.lostSight = true; }
        window.__e = e?.uid;`);
      await expect(page.getByTestId('stealth-mark')).toHaveCount(1);
      const mark = page.getByTestId('stealth-mark');
      const b = (await mark.boundingBox())!;
      expect(b.width).toBeGreaterThanOrEqual(44);
      expect(b.height).toBeGreaterThanOrEqual(44);
      expect((await mark.textContent())!.trim()).toBe(''); // chỉ icon (khung `mark_stealth` của atlas), không emoji, 0 số
      await expect(mark.locator('span.icon:not(.ph)')).toHaveCount(1);
      const st = await run<{ a: number; ring: boolean; lost: boolean; hasEnemy: boolean }>(page, `
        const v = m.heroViews[m.world.mySeat ?? 0] ?? m.heroViews[0];
        const ev = m.enemyViews.get(window.__e);
        return { a: v.sprite.alpha, ring: !!v.stealthRing?.visible, lost: !!ev?.lostMark?.visible, hasEnemy: !!ev };`);
      expect(st.a).toBeCloseTo(0.5, 1);
      expect(st.ring).toBe(true);
      if (st.hasEnemy) expect(st.lost).toBe(true);
      expect(await page.evaluate(() => ({ dy: document.documentElement.scrollHeight - document.documentElement.clientHeight, dx: document.documentElement.scrollWidth - document.documentElement.clientWidth }))).toEqual({ dy: 0, dx: 0 });
      await page.screenshot({ path: `${SHOTS}/${vp.name}-an.png` });
      // Hết ẩn: bỏ cờ → mờ/vòng/🌙 tắt.
      await run(page, 'm.world.hero.stealthUntil = 0; const e = m.world.enemies.find((x) => x.uid === window.__e); if (e) e.lostSight = false;');
      await expect(page.getByTestId('stealth-mark')).toHaveCount(0);
      const off = await run<{ a: number; ring: boolean; lost: boolean }>(page, `
        const v = m.heroViews[m.world.mySeat ?? 0] ?? m.heroViews[0]; const ev = m.enemyViews.get(window.__e);
        return { a: v.sprite.alpha, ring: !!v.stealthRing?.visible, lost: !!ev?.lostMark?.visible };`);
      expect(off.a).toBe(1);
      expect(off.ring).toBe(false);
      expect(off.lost).toBe(false);
      await page.screenshot({ path: `${SHOTS}/${vp.name}-het.png` });
      expect(errs).toEqual([]);
    });

    // K-251231-585: khách co-op nhận `ls` qua ảnh (NetMirror.apply, Hank) → ActorView của khách hiện "?" (khung `mark_lost`).
    test('khách: ls qua snapshot → quái hiện "?"', async ({ page }) => {
      await run(page, `
        const { NetMirror, mergeSnap, emptyFrame } = await import('/src/sim/netSnapshot.ts');
        const w = m.world; w.hero.stealthUntil = w.time + 5000; const e = w.enemies.find((x) => x.alive); window.__g = e.uid; // ẩn: sim không tự xoá lostSight
        e.pos.x = w.hero.pos.x + 90; e.pos.y = w.hero.pos.y; e.prev.x = e.pos.x; e.prev.y = e.pos.y;
        e.lostSight = true;
        const full = JSON.parse(JSON.stringify(w.netFull()));
        e.lostSight = false; // khách chưa biết
        const frame = mergeSnap(emptyFrame(), full);
        new NetMirror(w).apply(frame, null, 0, frame.t);`);
      await page.waitForTimeout(300);
      const r = await run<{ ls: boolean; lost: boolean; hasEnemy: boolean }>(page, `
        const e = m.world.enemies.find((x) => x.uid === window.__g); const ev = m.enemyViews.get(window.__g);
        return { ls: e.lostSight, lost: !!ev?.lostMark?.visible, hasEnemy: !!ev };`);
      expect(r.ls).toBe(true);
      expect(r.hasEnemy).toBe(true);
      expect(r.lost).toBe(true);
    });
  });
}
