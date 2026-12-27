// SOC-5 (US-SOC-2): chạm bạn trong ván chung → thẻ thông tin (10 ô đồ + ⚡ + chỉ số, không vàng/balo/pet); máy v5 → 📵; vừa khung, nút ≥ 44 px, không cuộn dọc.
// 2 trình duyệt ngầm + relay trong tiến trình. Ảnh: Docs/qa/info-card/. Chạy: PW_PORT=5335 npx playwright test --project=chromium --workers=1 tests/e2e/info_card.spec.ts
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const OUT = 'Docs/qa/info-card';
mkdirSync(OUT, { recursive: true });
const SIZES = [{ w: 667, h: 375 }, { w: 932, h: 430 }, { w: 1180, h: 820 }] as const;

/** Chỗ (toạ độ trang) giữa hình bạn ở chỗ sim `seat` — đọc từ camera + sprite của MazeScene. */
const heroPoint = (page: Page, seat: number) =>
  page.evaluate((s) => {
    const m = window.__mca!.maze() as any;
    const b = m.heroViews[s].sprite.getBounds();
    const cam = m.cameras.main;
    const cv = m.game.canvas as HTMLCanvasElement;
    const r = cv.getBoundingClientRect();
    return { x: r.left + ((b.centerX - cam.worldView.x) * cam.zoom * r.width) / cam.width, y: r.top + ((b.centerY - cam.worldView.y) * cam.zoom * r.height) / cam.height };
  }, seat);

/** Thẻ thật của máy này (cùng hàm máy trả lời dùng). */
const truthOf = (page: Page) =>
  page.evaluate(async () => {
    const mod = '/src/party/infoCard.ts';
    const { buildInfoCard } = await import(/* @vite-ignore */ mod);
    const app = window.__mca!.app as any;
    const v = app.service.view(app.store.get().charId);
    const c = buildInfoCard(app.content, v.character, v.items, false);
    return { n: c.n, lv: c.lv, pw: c.pw, eq: c.eq.length, hp: c.st['hp'], atk: c.st['atk'], def: c.st['def'] };
  });

async function fits(page: Page) {
  const r = await page.evaluate(() => {
    const card = document.querySelector('[data-testid=pcard]') as HTMLElement;
    const bad = [...card.querySelectorAll('button')].map((b) => b.getBoundingClientRect()).filter((b) => b.width < 43.5 || b.height < 43.5).length;
    const rc = card.getBoundingClientRect();
    return { scroll: document.documentElement.scrollHeight > innerHeight + 1 || card.scrollHeight > card.clientHeight + 1, bad, inside: rc.left >= 0 && rc.top >= 0 && rc.right <= innerWidth && rc.bottom <= innerHeight };
  });
  expect(r.scroll, 'cuộn dọc').toBe(false);
  expect(r.bad, 'nút < 44 px').toBe(0);
  expect(r.inside, 'thẻ ra ngoài màn').toBe(true);
}

for (const { w, h } of SIZES) {
  test.describe(`${w}x${h}`, () => {
    const touch = w < 1000;
    test.use({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });

    async function start(browser: Browser, relay: LanServer) {
      const players: Page[] = [];
      for (const name of ['Bo', 'Sua']) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
        const page = await ctx.newPage();
        await skipTutorials(page);
        await page.goto('/?res=1');
        await page.getByTestId('register-name').fill(name);
        await page.keyboard.press('Enter');
        await waitForMaze(page);
        if (name === 'Sua') {
          // Bạn có đồ mặc: cấp đủ đồ rồi mặc (cheat), chờ lưu trước khi tải lại.
          await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('doxin'); await app.equipBest(); })()`);
          await page.waitForTimeout(1000);
        }
        await page.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}`);
        await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
        await expect(async () => {
          if (await page.getByTestId('net-pick-lan').isVisible()) await page.getByTestId('net-pick-lan').click();
          await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
        }).toPass({ timeout: 60_000 });
        players.push(page);
      }
      const [A, B] = players as [Page, Page];
      await A.getByTestId('lobby-create').click();
      await A.getByTestId('create-ok').click();
      await expect(A.getByTestId('lobby-code')).toBeVisible();
      const code = (await A.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
      await B.getByTestId(`room-card-${code}`).click();
      await expect(A.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      await A.getByTestId('lobby-start').click();
      for (const p of [A, B]) await p.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of [A, B]) await p.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
      await A.waitForTimeout(1200);
      return [A, B] as const;
    }

    const tapMate = async (page: Page, seat: number) => {
      const p = await heroPoint(page, seat);
      if (touch) await page.touchscreen.tap(p.x, p.y);
      else await page.mouse.click(p.x, p.y);
    };

    /** Chạm bạn tới khi thẻ hiện (hình bạn có thể xê dịch một nhịp giữa lúc đo và lúc chạm). */
    const openCard = (page: Page, seat: number) =>
      expect(async () => {
        if (!(await page.getByTestId('pcard').count())) await tapMate(page, seat);
        await expect(page.getByTestId('pcard')).toBeVisible({ timeout: 1500 });
      }).toPass({ timeout: 20_000 });

    test('chạm bạn → thẻ đúng đồ/⚡/chỉ số của bạn; máy v5 → không hỗ trợ', async ({ browser }) => {
      test.setTimeout(240_000);
      const relay = await startLanServer({ port: 0, host: '127.0.0.1' });
      const [A, B] = await start(browser, relay);
      // Chỗ sim của B nhìn từ A: 1 (A đội trưởng chỗ 0).
      // Số thật của B (cùng hàm máy B dùng để trả lời) — so với thẻ A thấy.
      const truth = await truthOf(B);
      expect(truth.eq, 'B phải đang mặc đồ').toBeGreaterThan(0);

      await openCard(A, 1);
      const card = A.getByTestId('pcard');
      await expect(card).toBeVisible();
      await expect(A.getByTestId('pcard-power')).toBeVisible({ timeout: 6_000 });
      await expect(A.getByTestId('pcard-item')).toHaveCount(truth.eq);
      await expect(A.getByTestId('pcard-empty')).toHaveCount(10 - truth.eq);
      await expect(A.getByTestId('pcard-name')).toHaveText(truth.n!);
      const num = (s: string | null) => Number((s ?? '').replace(/\D/g, ''));
      expect(num(await A.getByTestId('pcard-power').textContent())).toBe(truth.pw);
      const stats = (await A.getByTestId('pcard-stats').locator('li b').allTextContents()).map(num);
      expect(stats[0]).toBe(Math.round(truth.hp));
      expect(stats[2]).toBe(Math.round(truth.atk));
      expect(stats[3]).toBe(Math.round(truth.def));
      expect(await card.innerText()).not.toMatch(/🪙|🎒|🐾|vàng/i);
      await fits(A);
      for (const id of ['pcard-invite', 'pcard-trade']) await expect(A.getByTestId(id)).toBeDisabled(); // chưa có luồng mời / giao dịch trong ván (SOC-6, SOC-7)
      await A.screenshot({ path: `${OUT}/full-${w}x${h}.png` });
      await A.getByTestId('pcard-close').click();
      await expect(card).toHaveCount(0);

      // Chiều ngược lại: B chạm A (A mặc đồ khởi đầu) — máy A trả iCard.
      await openCard(B, 0);
      await expect(B.getByTestId('pcard-power')).toBeVisible({ timeout: 6_000 });
      const tA = await truthOf(A);
      await expect(B.getByTestId('pcard-item')).toHaveCount(tA.eq);
      await expect(B.getByTestId('pcard-empty')).toHaveCount(10 - tA.eq);
      expect(Number((await B.getByTestId('pcard-power').textContent())!.replace(/\D/g, ''))).toBe(tA.pw);
      await expect(B.getByTestId('pcard-name')).toHaveText('Bo');
      await fits(B);
      await B.screenshot({ path: `${OUT}/empty-${w}x${h}.png` });
      await B.getByTestId('pcard-close').click();

      // Máy v5: bạn không có cờ soc → không hỏi, hiện 📵 + chỉ nút Đóng.
      await A.evaluate(() => {
        const s = (window.__mca!.app as any).party.session;
        s.room = { ...s.room, members: s.room.members.map((m: any) => (m.seat === s.room.party[1] ? { ...m, f: ['mid'] } : m)) };
      });
      await openCard(A, 1);
      await expect(A.getByTestId('pcard-old')).toBeVisible();
      await expect(A.getByTestId('pcard-invite')).toHaveCount(0);
      await fits(A);
      await A.screenshot({ path: `${OUT}/old-${w}x${h}.png` });
      await A.getByTestId('pcard-close').click();
      await relay.close();
    });
  });
}
