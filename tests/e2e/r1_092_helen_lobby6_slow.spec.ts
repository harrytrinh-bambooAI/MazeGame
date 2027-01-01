// Helen · TC-092 R1: BẢN SAO party_lobby6.spec.ts, chỉ nới timeout chờ sảnh 30 s → 150 s (máy tải 45–60; ca gốc đỏ vì "Đang tải…" > 30 s). Không đổi bước, không đổi kỳ vọng.
// K-251229-358 (0.9.2b · US-092-11/13, FE Brian): sảnh tổ 6 bé + mời, cờ app `party6` (`?party6`, mặc định TẮT).
// K-251229-368: + V1 (AC-092-11-5 làng chung 6 bé, 🏡), bé chờ ⏳ về LÀNG RIÊNG (AC-092-11-6, L1/L2), C1 (B-369: sảnh Internet 3 bé + nút đổi đồ không tràn ngang).
// Relay cục bộ trong tiến trình (KHÔNG relay Fly): VITE_RELAY_URL=ws://127.0.0.1:5498/lan RELAY_PORT=5498 PW_PORT=5499 npx playwright test --project=chromium --workers=1 tests/e2e/party_lobby6
// Ảnh: test-results-partylobby6/ (copy sang tmp/br358shots). Kiểm: nút ≥ 44 px, không cuộn dọc ở 667×375, 932×430, 812×375 (sa 21).
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5498);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5498/lan');
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const SHOTS = 'test-results-partylobby6';
mkdirSync(SHOTS, { recursive: true });
const SIZES = [
  { w: 667, h: 375, sa: '' },
  { w: 932, h: 430, sa: '' },
  { w: 812, h: 375, sa: '&sa=0,59,21,59' },
] as const;
type P = { ctx: BrowserContext; page: Page };
const startRelay = () => startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
const levelOf = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined);
const heroCount = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.heroes.length ?? 0);

for (const { w, h, sa } of SIZES) {
  test.describe(`${w}x${h}${sa ? ' sa21' : ''}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });

    async function lobbyOf(browser: Browser, name: string, p6: boolean): Promise<P> {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await skipTutorials(page);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').fill(name);
      await page.keyboard.press('Enter');
      await waitForMaze(page);
      await page.goto(`/?res=1&lobby${p6 ? '&party6' : ''}${sa}`);
      await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 150_000 });
      await expect(async () => {
        if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
        await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
      }).toPass({ timeout: 150_000 });
      return { ctx, page };
    }
    /** `waitRoom` = false cho bé vào phòng đang chơi (⏳): sảnh đóng ngay để về làng riêng nên không chờ `lobby-code`. */
    const joinCode = async (p: Page, code: string, waitRoom = true) => {
      await p.getByTestId('lobby-enter-code').tap();
      for (const d of code) await p.getByTestId(`key-${d}`).tap();
      await p.getByTestId('key-ok').tap();
      if (waitRoom) await expect(p.getByTestId('lobby-code')).toBeVisible();
    };
    const createRoom = async (A: P): Promise<string> => {
      await A.page.getByTestId('lobby-create').tap();
      await A.page.getByTestId('create-ok').tap();
      await expect(A.page.getByTestId('lobby-code')).toBeVisible();
      return (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    };
    /** Không cuộn dọc/ngang, mọi nút ≥ 44 px và nằm trong khung nhìn (trong `--sa-*` thì phần lề do CSS lo). */
    async function audit(p: Page, label: string, horiz = true) {
      const r = await p.evaluate(() => {
        const lobby = document.querySelector<HTMLElement>('[data-testid="lobby"]')!;
        const bad: string[] = [];
        for (const b of lobby.querySelectorAll<HTMLElement>('button')) {
          const rc = b.getBoundingClientRect();
          if (rc.width === 0) continue;
          const id = b.dataset.testid ?? b.textContent ?? '?';
          if (rc.height < 43.5 || rc.width < 43.5) bad.push(`small ${id} ${Math.round(rc.width)}x${Math.round(rc.height)}`);
          if (rc.bottom > innerHeight + 0.5 || rc.right > innerWidth + 0.5 || rc.left < -0.5 || rc.top < -0.5) bad.push(`outside ${id}`);
        }
        for (const e of lobby.querySelectorAll<HTMLElement>('*')) { const rc = e.getBoundingClientRect(); if (rc.width && rc.right > lobby.clientWidth + 1) bad.push(`wide ${e.className || e.tagName}#${e.dataset.testid ?? ''} r=${Math.round(rc.right)}`); }
        return { sh: lobby.scrollHeight, ch: lobby.clientHeight, sw: lobby.scrollWidth, cw: lobby.clientWidth, docH: document.documentElement.scrollHeight, bad };
      });
      if (horiz) expect(r.bad, label).toEqual([]);
      expect(r.sh, `${label} scrollHeight`).toBeLessThanOrEqual(r.ch + 1);
      if (horiz) expect(r.sw, `${label} scrollWidth`).toBeLessThanOrEqual(r.cw + 1);
      expect(r.docH, `${label} doc`).toBeLessThanOrEqual(h + 1);
    }
    const slotCount = (p: Page) => p.locator('[data-testid="members"] > .lb-member').count();
    const inv = (p: Page) => p.locator('[data-testid^="party-invite-"]');
    const closeAll = async (ps: P[], relay: { close(): Promise<void> }) => {
      for (const p of ps) await p.ctx.close();
      await relay.close();
    };

    test('L1: cờ bật, 6 bé vào sảnh 6 ô (➕ ô trống), bắt đầu → ván 3 bé, 3 bé còn lại chờ ⏳', async ({ browser }) => {
      test.setTimeout(420_000);
      const relay = await startRelay();
      const names = ['Bo', 'Sua', 'Kem', 'Mit', 'Dau', 'Cam'];
      const ps: P[] = [];
      for (const n of names) ps.push(await lobbyOf(browser, n, true));
      const [A, ...rest] = ps;
      const code = await createRoom(A);
      await expect(await slotCount(A.page)).toBe(6);
      await expect(A.page.locator('[data-testid="member-empty"]')).toHaveCount(5);
      await expect(A.page.locator('[data-testid="member-empty"]').first()).toContainText('➕');
      await audit(A.page, 'host 1/6');
      for (const [i, p] of rest.entries()) {
        await joinCode(p.page, code);
        await expect(A.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(i + 2, { timeout: 15_000 });
      }
      await A.page.screenshot({ path: `${SHOTS}/lobby6-host-${w}x${h}${sa ? '-sa21' : ''}.png` });
      for (const p of ps) {
        await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(6, { timeout: 15_000 });
        expect(await slotCount(p.page)).toBe(6);
        await expect(p.page.locator('[data-testid="member-empty"]')).toHaveCount(0);
        await audit(p.page, `lobby 6/6 ${p === A ? 'host' : 'khách'}`);
      }
      // khách không có nút bắt đầu / mời (AC-092-13-3)
      await expect(rest[0]!.page.getByTestId('lobby-start')).toHaveCount(0);
      await A.page.screenshot({ path: `${SHOTS}/lobby6-host-${w}x${h}${sa ? '-sa21' : ''}.png` });
      await rest[2]!.page.screenshot({ path: `${SHOTS}/lobby6-guest-${w}x${h}${sa ? '-sa21' : ''}.png` });
      // thẻ Đội 6 bé không vỡ khung
      await A.page.getByTestId('lobby-team').tap();
      await A.page.screenshot({ path: `${SHOTS}/team6-${w}x${h}${sa ? '-sa21' : ''}.png` });
      await A.page.getByTestId('team-card-close').tap();
      // 🚀: ván ≤ 3 (đường A, PD-538): đội trưởng + 2 chỗ nhỏ vào ván, 3 bé còn lại ⏳ ở sảnh
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      await A.page.getByTestId('lobby-start').tap();
      for (const p of [A, rest[0]!, rest[1]!]) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      await expect.poll(() => heroCount(A.page), { timeout: 40_000 }).toBe(3);
      // AC-092-11-6: bé chờ ⏳ không vào ván mà về LÀNG RIÊNG trên máy mình (World cục bộ 1 bé), còn thấy icon ⏳, vẫn giữ phòng
      for (const p of [rest[2]!, rest[3]!, rest[4]!]) {
        await expect(p.page.getByTestId('wait-village')).toBeVisible({ timeout: 40_000 });
        await expect.poll(() => levelOf(p.page), { timeout: 20_000 }).toBe('village');
        expect(await heroCount(p.page), 'làng riêng: chỉ mình bé').toBe(1);
        expect(await p.page.evaluate(() => window.__mca!.app.party)).toBeNull();
        expect(await p.page.evaluate(() => (window.__mca!.app as unknown as { waitSession: { room: { phase: string; waiting: boolean } } | null }).waitSession?.room.phase)).toBe('lobby');
        const b = (await p.page.getByTestId('wait-village').boundingBox())!;
        expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(43.5);
        expect(b.x + b.width).toBeLessThanOrEqual(w + 0.5);
        expect(b.y + b.height).toBeLessThanOrEqual(h + 0.5);
      }
      await rest[2]!.page.screenshot({ path: `${SHOTS}/wait3-${w}x${h}${sa ? '-sa21' : ''}.png` });
      expect(await heroCount(A.page)).toBe(3);
      await closeAll(ps, relay);
    });

    test('L2: ván 2 bé, 4 bé vào sau chờ ⏳ → mời 1 bé ✔ vào ván (3), 3 bé còn lại vẫn ⏳, hết nút mời (tổ đầy)', async ({ browser }) => {
      test.setTimeout(480_000);
      const relay = await startRelay();
      const ps: P[] = [];
      for (const n of ['Bo', 'Sua', 'Kem', 'Mit', 'Dau', 'Cam']) ps.push(await lobbyOf(browser, n, true));
      const [A, B, C, D, E, F] = ps as [P, P, P, P, P, P];
      const code = await createRoom(A);
      await joinCode(B.page, code);
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      await A.page.getByTestId('lobby-start').tap();
      for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 150_000 });
      for (const p of [C, D, E, F]) await joinCode(p.page, code, false); // phòng đã khoá → ⏳ → về làng riêng
      for (const p of [C, D, E, F]) await expect(p.page.getByTestId('wait-village')).toBeVisible({ timeout: 40_000 }); // về làng riêng, vẫn ⏳
      await expect(inv(A.page)).toHaveCount(4, { timeout: 150_000 });
      await C.page.screenshot({ path: `${SHOTS}/waiting-${w}x${h}${sa ? '-sa21' : ''}.png` });
      const b0 = (await inv(A.page).first().boundingBox())!;
      expect(Math.min(b0.width, b0.height)).toBeGreaterThanOrEqual(44);
      // hàng nút mời (tới 4 bạn) không đè nút cảm ứng của HUD
      const hit = await A.page.evaluate(() => {
        const r = (e: Element) => e.getBoundingClientRect();
        const bs = [...document.querySelectorAll('[data-testid^="party-invite-"]')].map(r);
        const ts = [...document.querySelectorAll('[data-testid^="touch-"]')].filter((e) => r(e).width > 0 && r(e).width < innerWidth / 2).map((e) => ({ id: (e as HTMLElement).dataset.testid, b: r(e) }));
        return ts.filter((t) => bs.some((b) => b.left < t.b.right && b.right > t.b.left && b.top < t.b.bottom && b.bottom > t.b.top)).map((t) => `${t.id} ${Math.round(t.b.left)},${Math.round(t.b.top)},${Math.round(t.b.right)},${Math.round(t.b.bottom)} | inv ${JSON.stringify(bs.map((b) => [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]))}`);
      });
      expect(hit, 'nút mời đè nút cảm ứng').toEqual([]);
      await A.page.screenshot({ path: `${SHOTS}/invite6-${w}x${h}${sa ? '-sa21' : ''}.png` });
      // mời bé ở chỗ 2 (C): C thấy khung, ✔ → vào ván (3); D, E, F vẫn ⏳; tổ đầy → hết nút mời (🚫)
      await inv(A.page).and(A.page.locator('[data-testid="party-invite-2"]')).tap();
      await expect(A.page.getByTestId('party-invite-2')).toHaveAttribute('data-inv', 'wait');
      await expect(C.page.getByTestId('req-invite')).toBeVisible({ timeout: 5_000 });
      await C.page.getByTestId('req-accept').tap({ timeout: 10_000 });
      for (const p of [A, B, C]) await expect.poll(() => heroCount(p.page), { timeout: 40_000 }).toBe(3);
      await expect(inv(A.page)).toHaveCount(0, { timeout: 10_000 });
      for (const p of [D, E, F]) {
        await expect(p.page.getByTestId('wait-village')).toBeVisible();
        expect(await levelOf(p.page)).toBe('village');
      }
      await closeAll(ps, relay);
    });

    test('V1: tổ 6 chọn 🏡 làng (chỉ icon) → cả 6 bé vào làng chung, thấy nhau, chạm bạn mở thẻ, không chat', async ({ browser }) => {
      test.setTimeout(480_000);
      const relay = await startRelay();
      const ps: P[] = [];
      for (const n of ['Bo', 'Sua', 'Kem', 'Mit', 'Dau', 'Cam']) ps.push(await lobbyOf(browser, n, true));
      const [A, ...rest] = ps as [P, P, P, P, P, P];
      const code = await createRoom(A);
      for (const p of rest) await joinCode(p.page, code);
      for (const p of ps) await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(6, { timeout: 20_000 });
      await A.page.getByTestId('lobby-place').tap();
      const v = A.page.getByTestId('lobby-region-village');
      await expect(v).toBeVisible();
      expect((await v.textContent())!.replace(/[\s✓🔒]/g, '')).toBe('🏡Làng'); // icon + chữ ngắn (US-102 màn B)
      const vb = (await v.boundingBox())!;
      expect(Math.min(vb.width, vb.height)).toBeGreaterThanOrEqual(43.5);
      await v.tap();
      await expect(v).toHaveAttribute('aria-checked', 'true');
      await A.page.getByTestId('region-ok').tap();
      for (const p of rest) await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', 'village', { timeout: 15_000 });
      await audit(A.page, 'host đã chọn 🏡');
      await A.page.screenshot({ path: `${SHOTS}/village-pick-${w}x${h}${sa ? '-sa21' : ''}.png` });
      await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
      await A.page.getByTestId('lobby-start').tap();
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of ps) {
        await expect.poll(() => levelOf(p.page), { timeout: 40_000 }).toBe('village');
        await expect.poll(() => heroCount(p.page), { timeout: 40_000 }).toBe(6);
        await expect(p.page.getByTestId('wait-village')).toHaveCount(0);
      }
      // 6 bé thấy nhau: đủ 6 hình trong làng, không ai chồng đúng một chỗ
      await A.page.waitForTimeout(1500);
      const spots = await A.page.evaluate(() => window.__mca!.party()!.heroes.map((h) => `${h.x},${h.y}`));
      expect(new Set(spots).size).toBe(6);
      expect(await A.page.evaluate(() => window.__mca!.party()!.level)).toBe('village');
      // không chat chữ
      expect(await A.page.locator('textarea, input[type="text"], [data-testid*="chat"]').count()).toBe(0);
      await A.page.screenshot({ path: `${SHOTS}/village6-${w}x${h}${sa ? '-sa21' : ''}.png` });
      // chạm một bạn → thẻ bạn (tổ 6: nhiều bạn đứng gần thì hiện danh sách icon, chọn một bạn)
      // bạn gần giữa khung nhất (ở cỡ có vùng an toàn, bạn xa mép có thể nằm ngoài tầm chạm)
      const tapMate = async () => {
        const pt = await A.page.evaluate(() => {
          const m = window.__mca!.maze() as any;
          const cam = m.cameras.main;
          const r = (m.game.canvas as HTMLCanvasElement).getBoundingClientRect();
          const pts = [1, 2, 3, 4, 5].map((s) => {
            const b = m.heroViews[s].sprite.getBounds();
            return { x: r.left + ((b.centerX - cam.worldView.x) * cam.zoom * r.width) / cam.width, y: r.top + ((b.centerY - cam.worldView.y) * cam.zoom * r.height) / cam.height };
          });
          const cx = innerWidth / 2, cy = innerHeight / 2;
          return pts.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))[0]!;
        });
        await A.page.touchscreen.tap(pt.x, pt.y);
      };
      await expect(async () => {
        if (!(await A.page.getByTestId('pcard').count())) {
          if (await A.page.getByTestId('friend-list').count()) await A.page.locator('[data-testid^="friend-pick-"]').first().tap();
          else await tapMate();
        }
        await expect(A.page.getByTestId('pcard')).toBeVisible({ timeout: 1500 });
      }).toPass({ timeout: 150_000 });
      await A.page.screenshot({ path: `${SHOTS}/village6-card-${w}x${h}${sa ? '-sa21' : ''}.png` });
      await closeAll(ps, relay);
    });

    test('C1: sảnh Internet 3 bé (cờ tắt và bật), nút đổi đồ — không tràn ngang, nút ≥ 44 px', async ({ browser }) => {
      test.setTimeout(420_000);
      for (const p6 of [false, true]) {
        const relay = await startRelay();
        const ps: P[] = [];
        for (const n of ['Bo', 'Sua', 'Kem']) ps.push(await lobbyOf(browser, n, p6));
        const [A, B, C] = ps as [P, P, P];
        const code = await createRoom(A);
        await joinCode(B.page, code);
        await joinCode(C.page, code);
        for (const p of ps) {
          await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(3, { timeout: 15_000 });
          await expect(p.page.locator('[data-testid^="trade-open-"]').first()).toBeVisible({ timeout: 15_000 });
          await audit(p.page, `3 bé ${p6 ? 'cờ bật' : 'cờ tắt'}`);
        }
        await B.page.screenshot({ path: `${SHOTS}/trade3-${p6 ? 'on' : 'off'}-${w}x${h}${sa ? '-sa21' : ''}.png` });
        await closeAll(ps, relay);
      }
    });

    test('L3: cờ tắt (mặc định): sảnh 3 ô y như 0.9.1, không có ➕, không lớp p6', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay();
      const ps: P[] = [];
      for (const n of ['Bo', 'Sua', 'Kem']) ps.push(await lobbyOf(browser, n, false));
      const [A, B, C] = ps as [P, P, P];
      const code = await createRoom(A);
      expect(await slotCount(A.page)).toBe(3);
      await expect(A.page.locator('[data-testid="member-empty"]')).toHaveCount(2);
      await expect(A.page.locator('[data-testid="member-empty"]').first()).toContainText('⬜');
      await joinCode(B.page, code);
      await joinCode(C.page, code);
      for (const p of ps) {
        await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(3, { timeout: 15_000 });
        expect(await slotCount(p.page)).toBe(3);
        await expect(p.page.locator('.lb-members.p6')).toHaveCount(0);
        expect(await p.page.evaluate(() => (window.__mca!.app as unknown as { party6: boolean }).party6)).toBe(false);
        await audit(p.page, 'cờ tắt 3/3'); // B-369: trước đây tràn ngang ~49 px ở 667 (nút đổi đồ)
        expect(await p.page.getByTestId('lobby-region-village').count()).toBe(0); // cờ tắt: không có 🏡
        expect(await p.page.getByTestId('wait-village').count()).toBe(0);
      }
      await A.page.screenshot({ path: `${SHOTS}/off-${w}x${h}${sa ? '-sa21' : ''}.png` });
      await closeAll(ps, relay);
    });
  });
}
