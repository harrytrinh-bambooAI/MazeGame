import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { newGameByKeyboard, skipTutorials } from './helpers';

// K-260101-250 · 1.0.3: bong bóng «Đã tải xong» không che nút ▶ Chơi (PD-1046); dấu trên HUD nằm dưới mọi cửa sổ.
const SHOTS = process.env['SHOTS'] ?? 'test-results/k250';
mkdirSync(SHOTS, { recursive: true });
test.setTimeout(180_000);

const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const app = window.__mca.app; const m = window.__mca.maze(); ${body} })()`) as Promise<T>;
const READY = 'Đã tải xong — từ giờ chơi được cả khi không có mạng.';

for (const vp of [
  { name: '667x375', width: 667, height: 375 },
  { name: '932x430', width: 932, height: 430 },
]) {
  test.describe(`K-250 · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: true, isMobile: true });

    test('PD-1046: bong bóng không đè nút «Chọn nghề» và «▶ Chơi» ở màn tạo bé', async ({ page }) => {
      await skipTutorials(page);
      await page.goto('/?res=1');
      await expect(page.getByTestId('register-name')).toBeVisible({ timeout: 60_000 });
      await page.getByTestId('register-name').fill('Bo');
      const hits: string[] = [];
      for (const id of ['next-step', 'start']) {
        await run(page, `app.toast('${READY}', 'info');`);
        const toast = page.locator('.toast', { hasText: 'Đã tải xong' }).last();
        await expect(toast).toBeVisible();
        await toast.evaluate((e) => e.getAnimations().forEach((a) => a.finish()));
        const a = (await toast.boundingBox())!;
        const b = (await page.getByTestId(id).boundingBox())!;
        await page.screenshot({ path: `${SHOTS}/toast-${id}-${vp.name}.png` });
        if (a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height) hits.push(id);
        if (id === 'next-step') await page.getByTestId(id).tap();
      }
      expect(hits).toEqual([]);
    });

    test('dấu bùa, dấu vai, dấu ẩn nằm dưới Balo và bảng Tạm dừng', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await run(page, "await app.play(app.store.get().charId, 'gen:forest:k250-1');");
      await page.waitForFunction(() => window.__mca?.maze()?.world.level.id === 'gen:forest:k250-1' && !!window.__mca?.hud());
      await run(
        page,
        `m.god = true;
        const Q = await import('/src/sim/quests.ts');
        const w = m.world; const h = w.hero;
        if (w.heroes.length < 2) w.addSeat({ stats: (await import('/src/domain/character/stats.ts')).baseStats(app.content.classes.get('ranger'), app.content.progression, 5) });
        w.coopQuests = true;
        w.level.spawns.push({ id: 'k-b1', kind: 'beacon', tx: Math.floor(h.pos.x / 64), ty: Math.floor(h.pos.y / 64), questId: 'k-q1', data: { label: 'Giữ cửa', mark: 'role', role: 'hold_door' } });
        w.quests.push(Q.newQuestState({ id: 'k-q1', difficulty: 'medium', name: 'Đội', goal: 'Việc của bạn', hint: '', target: 1, templateId: 'st_role', mark: 'hold_door' }));
        const { BUFFS } = await import('/src/sim/buffs.ts');
        for (const id of Object.keys(BUFFS)) h.buffUntil[id] = w.time + 600000;
        h.stealthUntil = w.time + 600000;`,
      );
      const marks = '[data-testid="role-mark"], [data-testid="stealth-mark"], [data-testid="buff-icon"]';
      await expect(page.getByTestId('role-mark')).toHaveCount(1);
      await expect(page.getByTestId('stealth-mark')).toHaveCount(1);
      await expect(page.getByTestId('buff-icon').first()).toBeAttached();
      await page.screenshot({ path: `${SHOTS}/marks-play-${vp.name}.png` });
      /** Dấu nào đang được vẽ đè lên một cửa sổ: dấu không nhận chạm nên bật tạm để `elementFromPoint` thấy được. */
      const above = () =>
        page.evaluate((sel) => {
          const out: string[] = [];
          for (const el of document.querySelectorAll<HTMLElement>(sel)) {
            if (getComputedStyle(el).visibility === 'hidden') continue;
            const r = el.getBoundingClientRect();
            el.style.pointerEvents = 'auto';
            const stack = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            el.style.pointerEvents = 'none';
            const win = stack.findIndex((n) => n.closest('#ui'));
            if (win >= 0 && stack.indexOf(el) < win) out.push(el.dataset['testid']!);
          }
          return out;
        }, marks);
      const covered: Record<string, string[]> = {};
      const win = () => page.locator('#ui .bag-doll-body, #ui .overlay, #ui [role="dialog"]').first();
      const screen = () => run<string>(page, 'return app.store.get().screen;');
      await run(page, 'app.openBag();');
      await expect(win()).toBeVisible();
      await page.screenshot({ path: `${SHOTS}/marks-bag-${vp.name}.png` });
      covered['bag'] = await above();
      await page.keyboard.press('Escape');
      await expect.poll(screen).toBe('playing');
      await run(page, 'app.pause();');
      await expect(win()).toBeVisible();
      await page.screenshot({ path: `${SHOTS}/marks-pause-${vp.name}.png` });
      covered['pause'] = await above();
      expect(covered).toEqual({ bag: [], pause: [] });
    });
  });
}

test('BUG-B6: bé được đưa vào phòng lúc màn Gợi ý đang mở thì «Thử» đổi sang 🔒', async ({ page }) => {
  await newGameByKeyboard(page, 'Bo');
  await run(page, `await app.service.dispatch({ type: 'dev.grant', charId: app.store.get().charId, requestId: 'lv', level: 30 }); await app.openBase(app.store.get().charId, 'bag');`);
  await page.getByRole('button', { name: /Sách/ }).first().click();
  await page.getByTestId('book-sub-talent').click();
  await page.getByTestId('lane-hint-open').click();
  await page.getByTestId('lane-hint-answer').first().click();
  await page.getByTestId('lane-hint-answer').first().click();
  const btn = page.getByTestId('lane-hint-try').first();
  await expect(btn).toHaveAttribute('aria-disabled', 'false');
  await run(page, 'app.tryLock = () => true;'); // như khi bé vừa vào phòng: không có gì trong store đổi
  await expect(btn).toHaveAttribute('aria-disabled', 'true', { timeout: 5_000 });
  await expect(btn).toContainText('🔒');
});
