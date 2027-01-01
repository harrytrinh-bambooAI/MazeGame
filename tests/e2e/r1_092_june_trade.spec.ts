// June · TC-092 R1 · US-092-14: AC-092-14-5 (🔁 xám ⚔ trong ván chiến đấu, sáng ở làng) và AC-092-14-6 (công tắc phụ huynh `tradeOn` tắt → 🔁 xám 🔒 với cả 6 bé).
// Hai AC này chưa có ca riêng trong tests/e2e (trade6 chỉ phủ 14-1/3/4/7). Dùng relay local + phiên `party6` như trade6.spec.ts (cờ app `?party6` chưa bật lobby.tsx nên đưa LanSession party6 vào `app.takeLobbySession`).
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5578/lan RELAY_PORT=5578 PW_PORT=5274 npx playwright test --project=chromium --workers=1 tests/e2e/r1_092_june_trade.spec.ts
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5578);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5578/lan (cùng cổng relay) rồi chạy lại');
const SHOTS = process.env['J92_SHOTS'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/j371ev/shots';
mkdirSync(SHOTS, { recursive: true });

type P = { ctx: BrowserContext; page: Page; name: string };
const SIZES = [
  { name: '667x375', width: 667, height: 375 },
  { name: '932x430', width: 932, height: 430 },
] as const;
type Size = (typeof SIZES)[number];

let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeEach(async () => {
  relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 });
});
test.afterEach(async () => {
  await relay.close();
});

async function player(browser: Browser, name: string, size: Size): Promise<P> {
  const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.evaluate(`(async () => { const app = window.__mca.app; await app.cmd('dev.grant', { gold: 500, items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }] }); })()`);
  await page.goto('/?res=1&lobby');
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.evaluate(`(async () => {
    const app = window.__mca.app;
    const { LanSession } = await import('/src/net/session.ts');
    const c = app.store.get().characters[0];
    const hero = { cls: c.classId, g: c.gender === 'female' ? 'f' : 'm', n: c.name.slice(0, 12), lv: Math.max(1, Math.min(999, c.level)) };
    const s = new LanSession({ url: ${JSON.stringify(RELAY_URL)}, kind: 'internet', WebSocketCtor: WebSocket, hero, storage: localStorage, party6: true });
    window.__p6 = s;
    app.takeLobbySession = () => s;
  })()`);
  await page.getByTestId('net-pick-internet').click();
  await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 15_000 });
  return { ctx, page, name };
}

async function roomOf(players: P[]) {
  const [host, ...rest] = players;
  await host!.page.getByTestId('lobby-create').tap();
  await host!.page.getByTestId('create-ok').tap();
  await expect(host!.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await host!.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  for (const p of rest) {
    await p.page.getByTestId('lobby-enter-code').tap();
    for (const d of code) await p.page.getByTestId(`key-${d}`).tap();
    await p.page.getByTestId('key-ok').tap();
    await expect(p.page.getByTestId('lobby-code')).toBeVisible({ timeout: 15_000 });
  }
  for (const p of players) await expect.poll(() => p.page.evaluate('window.__p6.room.members.length'), { timeout: 30_000 }).toBe(players.length);
}

/** Hình của bé ở chỗ sim `s` → toạ độ trang (như trade6 / info_card). */
const heroPoint = (A: Page, s: number) =>
  A.evaluate((i) => {
    const m = window.__mca!.maze() as any;
    const b = m.heroViews[i].sprite.getBounds();
    const cam = m.cameras.main;
    const r = (m.game.canvas as HTMLCanvasElement).getBoundingClientRect();
    return { x: r.left + ((b.centerX - cam.worldView.x) * cam.zoom * r.width) / cam.width, y: r.top + ((b.centerY - cam.worldView.y) * cam.zoom * r.height) / cam.height };
  }, s);

test.describe('AC-092-14-5 · 🔁 trong ván chiến đấu xám ⚔, ở làng sáng (3 máy, phiên party6)', () => {
  for (const size of SIZES) {
    test(`${size.name}`, async ({ browser }) => {
      test.setTimeout(420_000);
      const ps: P[] = [];
      for (let i = 0; i < 3; i++) ps.push(await player(browser, `T${i}`, size));
      await roomOf(ps);
      await ps[0]!.page.getByTestId('lobby-start').tap();
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
      const A = ps[0]!.page;
      expect(await A.evaluate('window.__mca.app.party.session.party6'), 'phiên party6').toBe(true);
      expect(await A.evaluate('window.__mca.app.store.get().inVillage'), 'đang trong ván chiến đấu, không phải làng').toBeFalsy();
      await A.waitForTimeout(1500);
      // chạm bạn (chỗ 1) trong ván → thẻ → 🔁 xám + chấm ⚔
      await expect(async () => {
        if (!(await A.getByTestId('pcard').count())) {
          const p = await heroPoint(A, 1);
          await A.touchscreen.tap(p.x, p.y);
          // hai bạn đứng chồng (cờ party6, AC-092-14-3) → hiện "danh sách bạn": chọn một bạn để mở thẻ
          if (await A.getByTestId('friend-list').isVisible().catch(() => false)) await A.locator('[data-testid^="friend-pick-"]').first().tap();
        }
        await expect(A.getByTestId('pcard')).toBeVisible({ timeout: 1500 });
      }).toPass({ timeout: 25_000 });
      await expect(A.getByTestId('pcard-trade')).toBeDisabled();
      await expect(A.getByTestId('pcard-trade').locator('.ic-why')).toHaveText('⚔');
      await A.screenshot({ path: `${SHOTS}/14-5-van-${size.name}.png` });
      await A.getByTestId('pcard-close').tap();
      // thắng ván → về làng chung → 🔁 sáng (đổi đồ chỉ làng + sảnh + kết quả)
      await A.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
      for (const p of ps) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
      await A.getByTestId('victory-village').tap();
      for (const p of ps) await expect.poll(() => p.page.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined), { timeout: 40_000 }).toBe('village');
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
      expect(await A.evaluate('window.__mca.app.store.get().inVillage')).toBeTruthy();
      await A.evaluate('window.__mca.partyGather()');
      await A.waitForTimeout(800);
      await expect(async () => {
        if (!(await A.getByTestId('pcard').count())) {
          const p = await heroPoint(A, 1);
          await A.touchscreen.tap(p.x, p.y);
          // hai bạn đứng chồng (cờ party6, AC-092-14-3) → hiện "danh sách bạn": chọn một bạn để mở thẻ
          if (await A.getByTestId('friend-list').isVisible().catch(() => false)) await A.locator('[data-testid^="friend-pick-"]').first().tap();
        }
        await expect(A.getByTestId('pcard')).toBeVisible({ timeout: 1500 });
      }).toPass({ timeout: 25_000 });
      await expect(A.getByTestId('pcard-trade')).toBeEnabled({ timeout: 8000 });
      await expect(A.getByTestId('pcard-trade').locator('.ic-why')).toHaveCount(0);
      await A.screenshot({ path: `${SHOTS}/14-5-lang-${size.name}.png` });
      for (const p of ps) await p.ctx.close();
    });
  }
});

test.describe('AC-092-14-6 · công tắc phụ huynh tradeOn tắt → 🔁 xám 🔒 với cả 6 bé (6 máy, sảnh party6)', () => {
  const size = SIZES[0];
  test(`${size.name}`, async ({ browser }) => {
    test.setTimeout(1_500_000);
    const ps: P[] = [];
    for (let i = 0; i < 6; i++) ps.push(await player(browser, `S${i}`, size));
    await roomOf(ps);
    const btns = (p: Page) => p.evaluate(() => [...document.querySelectorAll<HTMLButtonElement>('[data-testid^="trade-open-"]')].map((b) => ({ id: b.dataset.testid, dis: b.disabled, why: b.querySelector('.lb-trade-why')?.textContent ?? '', vis: b.getBoundingClientRect().width > 0 })));
    // nền: tradeOn bật (mặc định) → host thấy đủ 5 nút 🔁 và không nút nào xám vì 🔒
    await expect.poll(async () => (await btns(ps[0]!.page)).length, { timeout: 30_000 }).toBe(5);
    const base = await btns(ps[0]!.page);
    expect(base.filter((b) => b.why === '🔒'), 'nền: không 🔒').toEqual([]);
    expect(await ps[0]!.page.evaluate('window.__mca.app.store.get().settings?.tradeOn ?? window.__mca.app.settings?.tradeOn')).not.toBe(false);
    // A) công tắc của HOST tắt → cả 6 máy thấy mọi nút 🔁 xám 🔒 (host báo tBusy off)
    await ps[0]!.page.evaluate(`window.__mca.app.updateSettings({ tradeOn: false })`);
    for (let i = 0; i < 6; i++) {
      await expect.poll(async () => (await btns(ps[i]!.page)).filter((b) => b.dis && b.why === '🔒').length, { timeout: 20_000, message: `máy ${i}: nút 🔁 xám 🔒 khi host tắt` }).toBeGreaterThanOrEqual(i === 0 ? 5 : 1);
      const now = await btns(ps[i]!.page);
      console.log(`J14-6 A máy ${i}: ${JSON.stringify(now.map((b) => `${b.id}:${b.dis ? 'xám' : 'sáng'}${b.why}`))}`);
      expect(now.filter((b) => b.vis && !b.dis), `máy ${i}: không nút 🔁 nào còn sáng`).toEqual([]);
    }
    await ps[3]!.page.screenshot({ path: `${SHOTS}/14-6-host-tat-may3.png` });
    // B) host bật lại; 5 bé còn lại tự tắt công tắc của mình → mỗi máy tắt thấy mọi nút 🔁 của mình xám 🔒
    await ps[0]!.page.evaluate(`window.__mca.app.updateSettings({ tradeOn: true })`);
    for (let i = 1; i < 6; i++) await ps[i]!.page.evaluate(`window.__mca.app.updateSettings({ tradeOn: false })`);
    for (let i = 1; i < 6; i++) {
      await expect.poll(async () => (await btns(ps[i]!.page)).filter((b) => b.vis && !b.dis).length, { timeout: 20_000, message: `máy ${i} tự tắt` }).toBe(0);
      const now = await btns(ps[i]!.page);
      console.log(`J14-6 B máy ${i}: ${JSON.stringify(now.map((b) => `${b.id}:${b.dis ? 'xám' : 'sáng'}${b.why}`))}`);
      expect(now.every((b) => b.dis && b.why === '🔒'), `máy ${i}`).toBe(true);
    }
    await ps[4]!.page.screenshot({ path: `${SHOTS}/14-6-tu-tat-may4.png` });
    for (const p of ps) await p.ctx.close();
  });
});

// ───── AC-092-14-7: cửa sổ đổi đồ không cuộn dọc, nút ≥ 44 px (nút chính ≥ 56), trong vùng an toàn; 2 máy `party6`, 3 khổ, 4 trạng thái (rỗng, đã thêm đồ + vàng, bàn số, đếm 10 s) ─────
const A3 = [
  { name: '667x375', width: 667, height: 375, sa: { t: 0, r: 0, b: 0, l: 0 } },
  { name: '932x430', width: 932, height: 430, sa: { t: 0, r: 0, b: 0, l: 0 } },
  { name: '812x375-sa21', width: 812, height: 375, sa: { t: 0, r: 47, b: 21, l: 47 } },
] as const;
async function auditWin(p: Page, label: string, sa: (typeof A3)[number]['sa']) {
  const bad = await p.evaluate((s) => {
    const root = document.querySelector<HTMLElement>('[data-testid="trade"]')!;
    const out: string[] = [];
    if (document.documentElement.scrollHeight > innerHeight + 1) out.push(`pageScrollY ${document.documentElement.scrollHeight}>${innerHeight}`);
    if (root.scrollHeight > root.clientHeight + 1) out.push(`scrollY ${root.scrollHeight}>${root.clientHeight}`);
    if (root.scrollWidth > root.clientWidth + 1) out.push(`scrollX ${root.scrollWidth}>${root.clientWidth}`);
    const main = new Set(['trade-confirm', 'trade-cancel', 'trade-unlock']);
    let n = 0, minPx = 999;
    for (const b of root.querySelectorAll<HTMLElement>('button, [data-testid$="-slot-0"], .tw-half')) {
      const q = b.getBoundingClientRect();
      if (q.width === 0) continue;
      n++;
      const id = b.dataset.testid ?? b.className;
      const min = b.tagName === 'BUTTON' && main.has(b.dataset.testid ?? '') ? 56 : b.tagName === 'BUTTON' ? 44 : 0;
      if (b.tagName === 'BUTTON') minPx = Math.min(minPx, Math.round(Math.min(q.width, q.height)));
      if (q.width < min - 0.5 || q.height < min - 0.5) out.push(`small ${id} ${Math.round(q.width)}x${Math.round(q.height)}`);
      if (q.left < s.l - 0.5 || q.right > innerWidth - s.r + 0.5 || q.top < s.t - 0.5 || q.bottom > innerHeight - s.b + 0.5) out.push(`outside ${id}`);
    }
    return { out, n, minPx };
  }, sa);
  console.log(`J14-7 ${label}: nút=${bad.n} nút-nhỏ-nhất=${bad.minPx}px lỗi=${JSON.stringify(bad.out)}`);
  expect(bad.out, label).toEqual([]);
}
for (const size of A3) {
  test(`AC-092-14-7 · ${size.name}`, async ({ browser }) => {
    test.setTimeout(900_000);
    const A = await player(browser, 'A', size as never);
    const B = await player(browser, 'B', size as never);
    for (const p of [A, B]) await p.page.evaluate((sa) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), size.sa);
    await roomOf([A, B]);
    await B.page.getByTestId('trade-open-0').tap();
    await expect(A.page.getByTestId('req-accept')).toBeVisible({ timeout: 60_000 });
    await A.page.getByTestId('req-accept').tap();
    for (const p of [A, B]) await expect(p.page.getByTestId('trade-window')).toBeVisible({ timeout: 60_000 });
    await auditWin(B.page, `${size.name} rỗng`, size.sa);
    await B.page.screenshot({ path: `${SHOTS}/14-7-rong-${size.name}.png` });
    // thêm đồ (bộ chọn) + vàng (bàn số)
    await B.page.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]').first().tap();
    await expect(B.page.getByTestId('trade-picker')).toBeVisible();
    await auditWin(B.page, `${size.name} bộ chọn đồ`, size.sa).catch((e) => { throw e; });
    await B.page.screenshot({ path: `${SHOTS}/14-7-bochon-${size.name}.png` });
    await B.page.locator('[data-testid^="pick-item-"]:not([aria-disabled="true"])').first().tap();
    await expect(B.page.getByTestId('trade-picker')).toHaveCount(0);
    await B.page.getByTestId('trade-my-gold').tap();
    await expect(B.page.getByTestId('trade-keypad')).toBeVisible();
    await auditWin(B.page, `${size.name} bàn số`, size.sa);
    await B.page.screenshot({ path: `${SHOTS}/14-7-bansol-${size.name}.png` });
    for (const d of [2, 0]) await B.page.getByTestId(`key-${d}`).tap();
    await B.page.getByTestId('key-ok').tap();
    await expect(B.page.getByTestId('trade-keypad')).toHaveCount(0);
    await A.page.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]').first().tap();
    await A.page.locator('[data-testid^="pick-item-"]:not([aria-disabled="true"])').first().tap();
    await auditWin(B.page, `${size.name} đã thêm đồ + vàng`, size.sa);
    for (const p of [A, B]) await p.page.getByTestId('trade-confirm').tap();
    await expect(B.page.getByTestId('trade-count')).toBeVisible({ timeout: 60_000 });
    await auditWin(B.page, `${size.name} đếm 10 s`, size.sa);
    await B.page.screenshot({ path: `${SHOTS}/14-7-dem-${size.name}.png` });
    await B.page.getByTestId('trade-cancel').tap();
    await A.ctx.close();
    await B.ctx.close();
  });
}
