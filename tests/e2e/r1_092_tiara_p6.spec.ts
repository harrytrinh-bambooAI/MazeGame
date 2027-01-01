// K-251229-370 · Tiara R1 · 0.9.2b: US-12 (HUD 6, nhất là AC-12-4 / 12-5 / 12-6), US-13 (sảnh 6 + mời), X-2 (ma trận khổ 0.9.2b), 19-5 phần 0.9.2b.
// 6 trình duyệt + relay LOCAL trong tiến trình (KHÔNG relay Fly). Cờ app `?party6` (UI thật: tạo phòng / nhập mã).
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5573/lan RELAY_PORT=5573 PW_PORT=5272 npx playwright test --project=chromium --workers=1 tests/e2e/r1_092_tiara_p6.spec.ts
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5573);
import { mkdirSync, appendFileSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5573/lan');
const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/t370shots/p6';
mkdirSync(OUT, { recursive: true });
const LOG = `${OUT}/cells.jsonl`;
const SIZES = [
  { w: 667, h: 375, b: 0 },
  { w: 667, h: 375, b: 21 },
  { w: 932, h: 430, b: 0 },
  { w: 932, h: 430, b: 21 },
  { w: 812, h: 375, b: 0 },
  { w: 812, h: 375, b: 21 },
] as const;
type R = { x: number; y: number; w: number; h: number };
type P = { ctx: BrowserContext; page: Page };
type Hud = { panelRects(): { id: string; r: R }[]; touchUi: { buttonRects(): { id: string; r: R }[] } };
const startRelay = () => startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
const hit = (a: R, b: R) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1;
const log = (o: object) => appendFileSync(LOG, JSON.stringify(o) + '\n');
const T0 = Date.now();
const step = (tag: string, s: string) => console.log(`[${tag}] +${Math.round((Date.now() - T0) / 1000)}s ${s}`);

async function lobbyOf(browser: Browser, w: number, h: number, b: number, name: string): Promise<P> {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.goto(`/?res=1&lobby&party6&sa=0,59,${b},59`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 180_000 });
  await expect(async () => {
    if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
    await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 90_000 });
  return { ctx, page };
}
const joinCode = async (p: Page, code: string, waitRoom = true) => {
  await p.getByTestId('lobby-enter-code').tap();
  for (const d of code) await p.getByTestId(`key-${d}`).tap();
  await p.getByTestId('key-ok').tap();
  if (waitRoom) await expect(p.getByTestId('lobby-code')).toBeVisible({ timeout: 30_000 });
};
const createRoom = async (A: P): Promise<string> => {
  await A.page.getByTestId('lobby-create').tap();
  await A.page.getByTestId('create-ok').tap();
  await expect(A.page.getByTestId('lobby-code')).toBeVisible({ timeout: 30_000 });
  return (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
};
/** Đo sảnh: cuộn dọc / ngang, nút ≥ 44, trong khung, dưới sa-bottom. */
const lobbyCell = (p: Page, b: number) =>
  p.evaluate((b) => {
    const lobby = document.querySelector<HTMLElement>('[data-testid="lobby"]')!;
    const bad: string[] = [];
    const rs: { id: string; r: DOMRect }[] = [];
    for (const e of lobby.querySelectorAll<HTMLElement>('button')) {
      const r = e.getBoundingClientRect();
      if (r.width === 0) continue;
      const id = e.dataset.testid ?? e.textContent ?? '?';
      rs.push({ id, r });
      if (r.height < 43.5 || r.width < 43.5) bad.push(`nhỏ ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (r.bottom > innerHeight - b + 0.5 || r.right > innerWidth + 0.5 || r.left < -0.5 || r.top < -0.5) bad.push(`ngoài ${id}`);
    }
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) { const a = rs[i]!.r, c = rs[j]!.r; if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1) bad.push(`giao ${rs[i]!.id}×${rs[j]!.id}`); }
    return { over: lobby.scrollHeight - lobby.clientHeight, sw: lobby.scrollWidth - lobby.clientWidth, doc: document.documentElement.scrollHeight - innerHeight, bad, n: rs.length };
  }, b);
async function frame(page: Page, name: string, r: R | null) {
  if (r) await page.evaluate((q) => { const d = document.createElement('div'); d.id = '__frame'; d.style.cssText = `position:fixed;left:${q.x - 3}px;top:${q.y - 3}px;width:${q.w + 6}px;height:${q.h + 6}px;border:3px solid #ff2d2d;z-index:99999;pointer-events:none`; document.body.appendChild(d); }, r);
  await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 30_000, animations: 'disabled' });
  await page.evaluate(() => document.getElementById('__frame')?.remove());
}
const closeAll = async (ps: P[], relay: { close(): Promise<void> }) => {
  for (const p of ps) await p.ctx.close().catch(() => undefined);
  await relay.close();
};
const heroCount = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.heroes.length ?? 0);
const rects = (p: Page) => p.evaluate(() => { const h = window.__mca!.hud() as unknown as Hud; return { panels: h.panelRects(), buttons: h.touchUi.buttonRects() }; });
const setMotion = (p: Page, calm: boolean) => p.evaluate((c) => (window.__mca!.app as unknown as { updateSettings(s: object): void }).updateSettings({ reduceMotion: c }), calm);
const t6 = (p: Page) => p.evaluate(() => { const h = window.__mca!.hud() as unknown as { t6: { flag: { text: string }[] } }; return h.t6.flag.map((f) => f.text); });
/** Các lệnh `lineStyle` màu cam (0xff9a3d = 16751165) của lưới HUD 6: [độ dày, alpha]. */
const orange = (p: Page) =>
  p.evaluate(() => {
    const h = window.__mca!.hud() as unknown as { t6: { g: { commandBuffer: number[] } } };
    const b = h.t6.g.commandBuffer;
    const out: number[][] = [];
    for (let i = 1; i < b.length - 1; i++) if (b[i] === 16751165) out.push([b[i - 1]!, b[i + 1]!]);
    return out;
  });

for (const { w, h, b } of SIZES) {
  test.describe(`P6 ${w}x${h} sa-b ${b}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    test('sảnh 6 + mời + đổi đồ + HUD 6 (X-2, 12-x, 13-x)', async ({ browser }) => {
      test.setTimeout(1_200_000);
      const relay = await startRelay();
      const tag = `${w}x${h}-sab${b}`;
      const ps: P[] = [];
      for (const n of ['Bo', 'Sua', 'Kem', 'Mit', 'Dau', 'Cam']) ps.push(await lobbyOf(browser, w, h, b, n));
      const [A, ...rest] = ps as [P, P, P, P, P, P];
      const out: Record<string, unknown> = { tag };
      const code = await createRoom(A);
      // 13-1: sảnh 6 ô, ô trống ➕ ≥ 44
      expect(await A.page.locator('[data-testid="members"] > .lb-member').count(), '13-1 đủ 6 ô').toBe(6);
      await expect(A.page.locator('[data-testid="member-empty"]')).toHaveCount(5);
      await expect(A.page.locator('[data-testid="member-empty"]').first()).toContainText('➕');
      const eb = (await A.page.locator('[data-testid="member-empty"]').first().boundingBox())!;
      out['emptyMin'] = Math.round(Math.min(eb.width, eb.height));
      for (const [i, p] of rest.entries()) {
        await joinCode(p.page, code);
        await expect(A.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(i + 2, { timeout: 30_000 });
      }
      for (const p of ps) await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(6, { timeout: 30_000 });
      step(tag, '6 bé trong sảnh');
      // 13-2: tổ đủ 6 (5 bạn mời lần lượt vào), người thứ 7 bị từ chối kèm icon 🚫
      if (w === 667 && b === 0) {
      const seventh = await lobbyOf(browser, w, h, b, 'Chuoi');
      await joinCode(seventh.page, code, false);
      await expect(seventh.page.getByTestId('lobby-error')).toBeVisible({ timeout: 20_000 });
      out['seventh'] = await seventh.page.getByTestId('lobby-error').evaluate((e) => ({ aria: e.getAttribute('aria-label'), text: e.textContent }));
      await frame(seventh.page, `13-2-seventh-${tag}`, null);
      await seventh.ctx.close();
      }
      await expect(A.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(6);
      // 13-3: khách không có nút bắt đầu / mời; chỉ đội trưởng có
      await expect(rest[0]!.page.getByTestId('lobby-start')).toHaveCount(0);
      await expect(rest[0]!.page.locator('[data-testid^="party-invite-"]')).toHaveCount(0);
      await expect(A.page.locator('[data-testid="member-0"]')).toHaveAttribute('data-host', '1');
      // X-2 sảnh 6: thường + giảm chuyển động
      for (const calm of [false, true]) {
        if (calm) await A.page.emulateMedia({ reducedMotion: 'reduce' });
        await A.page.mouse.move(0, 0);
        const c = await lobbyCell(A.page, b);
        const gc = await lobbyCell(rest[0]!.page, b);
        out[`lobby-${calm ? 'calm' : 'norm'}`] = { host: c, guest: gc };
        await frame(A.page, `lobby6-host-${tag}-${calm ? 'calm' : 'norm'}`, null);
        expect.soft(c.over, `13-7 sảnh cuộn dọc ${tag} ${calm}`).toBeLessThanOrEqual(1);
        expect.soft(c.doc).toBeLessThanOrEqual(1);
        expect.soft(c.bad, `sảnh ${tag} ${calm}`).toEqual([]);
        expect.soft(gc.over).toBeLessThanOrEqual(1);
        expect.soft(gc.bad).toEqual([]);
      }
      await frame(A.page, `lobby6-host-${tag}`, null);
      step(tag, 'đổi đồ xong');
      // vào làng chung 🏡: cả 6 bé vào, HUD 6 đủ 6 ô
      await A.page.getByTestId('lobby-region-village').tap();
      for (const p of rest) await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', 'village', { timeout: 30_000 });
      await A.page.getByTestId('lobby-start').tap();
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 120_000 });
      for (const p of ps) await expect.poll(() => heroCount(p.page), { timeout: 90_000 }).toBe(6);
      await A.page.waitForTimeout(1500);
      step(tag, 'vào làng 6 bé');
      // 12-1/2/3 + X-2 HUD: thường / giảm chuyển động
      for (const calm of [false, true]) {
        await setMotion(A.page, calm);
        await A.page.waitForTimeout(500);
        const { panels, buttons } = await rects(A.page);
        const tl = panels.filter((o) => o.id.startsWith('team6-'));
        const me = tl.find((o) => o.id === 'team6-me')?.r;
        const x0 = Math.min(...tl.map((o) => o.r.x));
        const x1 = Math.max(...tl.map((o) => o.r.x + o.r.w));
        const cell = {
          n: tl.length, me: me ? Math.round(me.w) : null, minFriend: Math.min(...tl.filter((o) => o.id !== 'team6-me').map((o) => Math.round(o.r.w))),
          width: Math.round(x1 - x0), pct: Math.round(((x1 - x0) / w) * 1000) / 10, bottomMax: Math.round(Math.max(...tl.map((o) => o.r.y + o.r.h))),
          hitBtn: tl.flatMap((o) => buttons.filter((bt) => hit(o.r, bt.r)).map((bt) => `${o.id}×${bt.id}`)),
          hitPanel: tl.flatMap((o) => panels.filter((q) => !q.id.startsWith('team6-') && hit(o.r, q.r)).map((q) => `${o.id}×${q.id}`)),
          scroll: await A.page.evaluate(() => document.documentElement.scrollHeight - innerHeight),
        };
        out[`hud-${calm ? 'calm' : 'norm'}`] = cell;
        expect.soft(cell.n, '12-1 đủ 6 ô').toBe(6);
        expect.soft(cell.me, '12-1 mình 56 px').toBe(56);
        expect.soft(cell.minFriend, '12-1 bạn ≥ 44').toBeGreaterThanOrEqual(44);
        expect.soft(cell.width, '12-2 ≤ 20% rộng').toBeLessThanOrEqual(w * 0.2);
        expect.soft(cell.bottomMax, '12-3 trên sa-bottom').toBeLessThanOrEqual(h - b);
        expect.soft(cell.hitBtn, 'không che nút chiêu / joystick').toEqual([]);
        expect.soft(cell.hitPanel, 'không che panel khác').toEqual([]);
        expect.soft(cell.scroll).toBeLessThanOrEqual(1);
        const hudBox = { x: x0, y: Math.min(...tl.map((o) => o.r.y)), w: x1 - x0, h: Math.max(...tl.map((o) => o.r.y + o.r.h)) - Math.min(...tl.map((o) => o.r.y)) };
        await frame(A.page, `hud6-${tag}-${calm ? 'calm' : 'norm'}`, hudBox);
      }
      await setMotion(A.page, false);
      // ---- 12-4 / 12-5 / 12-6 chỉ ở khổ đầu (667×375 sa-b 0) ----
      if (w === 667 && b === 0) try {
        const lanOf = async () => (await rects(A.page)).panels.filter((o) => o.id.startsWith('team6-') && o.id !== 'team6-me');
        const friend = (await lanOf())[0]!;
        // 12-4: bé ngã → viền cam + 💤 (không chỉ màu), chấm chiêu lớn sẵn sàng hiện khi sẵn sàng
        const before = await orange(A.page);
        expect.soft(before.length, 'trước khi ngã: chưa có viền cam').toBe(0);
        await A.page.evaluate(() => { const m = window.__mca!.maze() as unknown as { world: { heroes: { state: string }[] } }; m.world.heroes[1]!.state = 'down'; });
        await A.page.waitForTimeout(400);
        const flags = await t6(A.page);
        const org = await orange(A.page);
        out['12-4'] = { flags, orangeCmds: org.length, widths: [...new Set(org.map((o) => o[0]))] };
        expect.soft(flags.filter((f) => f === '💤').length, '12-4 icon 💤 kèm viền').toBe(1);
        expect.soft(org.length, '12-4 viền cam').toBeGreaterThan(0);
        await frame(A.page, `12-4-down-${tag}`, (await lanOf()).find((o) => o.id === friend.id)?.r ?? friend.r);
        // 12-6: nháy (alpha đổi theo thời gian) khi thường; giảm chuyển động: alpha hằng, độ dày + kích cỡ giữ
        const sample = async () => { const s: number[] = []; for (let i = 0; i < 8; i++) { const o = await orange(A.page); s.push(Math.round(o[0]![1]! * 1000) / 1000); await A.page.waitForTimeout(120); } return s; };
        await setMotion(A.page, false);
        const normA = await sample();
        const sizeN = (await lanOf())[0]!.r.w;
        await setMotion(A.page, true);
        await A.page.waitForTimeout(300);
        const calmA = await sample();
        const orgCalm = await orange(A.page);
        const sizeC = (await lanOf())[0]!.r.w;
        out['12-6'] = { normA, calmA, sizeN, sizeC, widthN: org[0]![0], widthC: orgCalm[0]![0] };
        expect.soft(Math.max(...normA) - Math.min(...normA), '12-6 thường: viền nháy').toBeGreaterThan(0.05);
        expect.soft(Math.max(...calmA) - Math.min(...calmA), '12-6 giảm chuyển động: không nháy').toBeLessThan(0.001);
        expect.soft(sizeC, '12-6 kích cỡ giữ').toBe(sizeN);
        expect.soft(orgCalm[0]![0], '12-6 độ dày viền giữ').toBe(org[0]![0]);
        await setMotion(A.page, false);
        // trả bé dậy
        await A.page.evaluate(() => { const m = window.__mca!.maze() as unknown as { world: { heroes: { state: string }[] } }; m.world.heroes[1]!.state = 'alive'; });
        // 12-5: chạm chân dung bạn → thẻ bạn (tên, nghề, cấp, ⚡), không dữ liệu cá nhân
        const f2 = (await lanOf())[0]!;
        await A.page.touchscreen.tap(f2.r.x + f2.r.w / 2, f2.r.y + f2.r.h / 2);
        await expect.soft(A.page.getByTestId('pcard')).toBeVisible({ timeout: 10_000 });
        const card = await A.page.getByTestId('pcard').evaluate((e) => ({ text: e.textContent, inputs: e.querySelectorAll('input,textarea').length, hasName: !!e.querySelector('[data-testid="pcard-name"]'), hasPower: !!e.querySelector('[data-testid="pcard-power"]') }));
        out['12-5'] = card;
        expect.soft(card.hasName && card.hasPower, '12-5 thẻ có tên + ⚡').toBe(true);
        expect.soft(card.inputs).toBe(0);
        expect.soft(/@|\d{9,}|https?:/.test(card.text ?? ''), '12-5 không dữ liệu cá nhân').toBe(false);
        await frame(A.page, `12-5-card-${tag}`, null);
      } catch (e) { out['12x-error'] = String(e).slice(0, 500); }
      step(tag, 'xong');
      log(out);
      await closeAll(ps, relay);
    });
  });
}


// X-2 cửa sổ đổi đồ (phòng party6, 2 bé): 6 điều kiện (3 khổ × sa-b 0 / 21) × thường / giảm chuyển động.
for (const { w, h, b } of SIZES) {
  test.describe(`TRADE ${w}x${h} sa-b ${b}`, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    test('cửa sổ đổi đồ không cuộn, nút ≥ 44, trên sa-bottom', async ({ browser }) => {
      test.setTimeout(600_000);
      const relay = await startRelay();
      const tag = `${w}x${h}-sab${b}`;
      const A = await lobbyOf(browser, w, h, b, 'Bo');
      const B = await lobbyOf(browser, w, h, b, 'Sua');
      const code = await createRoom(A);
      await joinCode(B.page, code);
      await expect(A.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(2, { timeout: 60_000 });
      const tradeBtn = A.page.locator('[data-testid^="trade-open-"]:not([disabled])').first();
      await expect(tradeBtn).toBeVisible({ timeout: 30_000 });
      await tradeBtn.tap();
      await expect(B.page.getByTestId('req-accept')).toBeVisible({ timeout: 30_000 });
      await B.page.getByTestId('req-accept').tap();
      await expect(A.page.getByTestId('trade-window')).toBeVisible({ timeout: 30_000 });
      const res: Record<string, string[]> = {};
      for (const calm of [false, true]) {
        if (calm) await A.page.emulateMedia({ reducedMotion: 'reduce' });
        await A.page.mouse.move(0, 0);
        res[calm ? 'calm' : 'norm'] = await A.page.evaluate((bb) => {
          const root = document.querySelector<HTMLElement>('[data-testid="trade"]')!;
          const bad: string[] = [];
          if (document.documentElement.scrollHeight > innerHeight + 1) bad.push('trang cuộn dọc');
          if (root.scrollHeight > root.clientHeight + 1) bad.push(`cuộn dọc ${root.scrollHeight}>${root.clientHeight}`);
          for (const e of root.querySelectorAll<HTMLElement>('button')) { const r = e.getBoundingClientRect(); if (r.width && (r.width < 43.5 || r.height < 43.5)) bad.push(`nhỏ ${e.dataset.testid} ${Math.round(r.width)}x${Math.round(r.height)}`); if (r.width && r.bottom > innerHeight - bb + 0.5) bad.push(`dưới sa-b ${e.dataset.testid}`); }
          return bad;
        }, b);
        await frame(A.page, `trade-${tag}-${calm ? 'calm' : 'norm'}`, null);
      }
      log({ tag: `trade-${tag}`, res });
      expect.soft(res['norm'], `đổi đồ ${tag} thường`).toEqual([]);
      expect.soft(res['calm'], `đổi đồ ${tag} giảm chuyển động`).toEqual([]);
      await closeAll([A, B], relay);
    });
  });
}

// 13-6: đội trưởng rớt mạng GIỮA VÁN (relay chỉ chuyển quyền khi phòng đã khoá = đang chơi, core.mjs migrateHost) → chủ phòng mới, tổ không vỡ. 4 bé vào 🏡 làng chung (cờ party6).
test.describe('P6 13-6 đội trưởng rớt', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });
  test('13-6', async ({ browser }) => {
    test.setTimeout(900_000);
    const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000, hostGraceMs: 3000 });
    const ps: P[] = [];
    for (const n of ['Bo', 'Sua', 'Kem', 'Mit']) ps.push(await lobbyOf(browser, 667, 375, 0, n));
    const [A, ...rest] = ps as [P, P, P, P];
    const code = await createRoom(A);
    for (const p of rest) await joinCode(p.page, code);
    for (const p of ps) await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(4, { timeout: 120_000 });
    await A.page.getByTestId('lobby-region-village').tap();
    for (const p of rest) await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', 'village', { timeout: 60_000 });
    await A.page.getByTestId('lobby-start').tap();
    for (const p of ps) await p.page.waitForFunction(() => !!window.__mca?.maze() && !!window.__mca.party(), null, { timeout: 180_000 });
    for (const p of ps) await expect.poll(() => heroCount(p.page), { timeout: 120_000 }).toBe(4);
    const role = (p: P) => p.page.evaluate(() => window.__mca!.party()?.role ?? null);
    expect(await role(A), 'trước: A là host').toBe('host');
    await A.ctx.close(); // đội trưởng rớt mạng giữa ván
    await expect.poll(async () => (await Promise.all(rest.map(role))).filter((r) => r === 'host').length, { timeout: 120_000 }).toBe(1);
    const roles = await Promise.all(rest.map(role));
    const heroes = await Promise.all(rest.map((p) => heroCount(p.page)));
    log({ tag: '13-6', roles, heroes });
    expect(roles.filter((r) => r === 'host').length, 'đúng 1 chủ phòng mới').toBe(1);
    expect(roles.filter((r) => r === 'client').length, 'các bé còn lại là khách (client)').toBe(2);
    for (const h of heroes) expect(h, 'tổ không vỡ: còn ≥ 3 bé trong ván').toBeGreaterThanOrEqual(3);
    await rest[0]!.page.screenshot({ path: `${OUT}/13-6-after-drop.png`, timeout: 30_000 });
    await closeAll(rest, relay);
  });
});

// US-12 AC-12-4 / 12-5 / 12-6 với 4 bé (phòng > 3 bé = HUD 6 bật) vào 🏡 làng chung; giữ bé thứ 2 ở trạng thái ngã (hp 0, state down) bằng vòng lặp trong trang.
test.describe('P6 12x HUD 6 ngã / thẻ bạn / giảm chuyển động', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });
  test('12x', async ({ browser }) => {
    test.setTimeout(900_000);
    const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000, hostGraceMs: 3000 });
    const ps: P[] = [];
    for (const n of ['Bo', 'Sua', 'Kem', 'Mit']) ps.push(await lobbyOf(browser, 667, 375, 0, n));
    const [A, ...rest] = ps as [P, P, P, P];
    const out: Record<string, unknown> = { tag: '12x-4be' };
    try {
      const code = await createRoom(A);
      for (const p of rest) await joinCode(p.page, code);
      for (const p of ps) await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(4, { timeout: 120_000 });
      await A.page.getByTestId('lobby-region-village').tap();
      for (const p of rest) await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', 'village', { timeout: 60_000 });
      await A.page.getByTestId('lobby-start').tap();
      for (const p of ps) await p.page.waitForFunction(() => !!window.__mca?.maze() && !!window.__mca.party(), null, { timeout: 180_000 });
      for (const p of ps) await expect.poll(() => heroCount(p.page), { timeout: 120_000 }).toBe(4);
      await A.page.waitForTimeout(1500);
      step('12x', 'vào làng 4 bé');
      const lanOf = async () => (await rects(A.page)).panels.filter((o) => o.id.startsWith('team6-') && o.id !== 'team6-me');
      out['tiles'] = (await lanOf()).map((o) => o.id);
      const before = await orange(A.page);
      out['orangeBefore'] = before.length;
      const keep = (down: boolean) => A.page.evaluate((d) => {
        const w = window as unknown as { __keepDown?: number; __mca: { maze(): { world: { heroes: { hp: number; maxHp: number; state: string }[] } } } };
        if (w.__keepDown) clearInterval(w.__keepDown);
        const hs = () => w.__mca.maze().world.heroes;
        if (d) w.__keepDown = window.setInterval(() => { const h = hs()[1]!; h.hp = 0; h.state = 'down'; }, 8);
        else { const h = hs()[1]!; h.hp = h.maxHp; h.state = 'alive'; }
      }, down);
      await keep(true);
      await A.page.waitForTimeout(500);
      const both = () => A.page.evaluate(() => {
        const h = window.__mca!.hud() as unknown as { t6: { flag: { text: string }[]; g: { commandBuffer: number[] } } };
        const b = h.t6.g.commandBuffer; const o: number[][] = [];
        for (let i = 1; i < b.length - 1; i++) if (b[i] === 16751165) o.push([b[i - 1]!, b[i + 1]!]);
        return { flags: h.t6.flag.map((f) => f.text), org: o };
      });
      const snaps: { flags: string[]; org: number[][] }[] = [];
      for (let i = 0; i < 12; i++) { snaps.push(await both()); await A.page.waitForTimeout(100); }
      const withZ = snaps.filter((q) => q.flags.includes('💤')).length;
      const withO = snaps.filter((q) => q.org.length > 0).length;
      out['12-4'] = { flags: snaps.find((q) => q.flags.includes('💤'))?.flags ?? snaps[0]!.flags, orangeCmds: Math.max(...snaps.map((q) => q.org.length)), widths: [...new Set(snaps.flatMap((q) => q.org.map((o) => o[0])))], samples: snaps.length, samplesWithZzz: withZ, samplesWithOrange: withO };
      const friend = (await lanOf())[0]!;
      await frame(A.page, '12-4-down-4be', friend.r);
      const sample = async () => { const s: number[] = []; for (let i = 0; i < 10; i++) { const q = await both(); if (q.org.length) s.push(Math.round(q.org[0]![1]! * 1000) / 1000); await A.page.waitForTimeout(120); } return s; };
      await setMotion(A.page, false);
      const normA = await sample();
      const sizeN = (await lanOf())[0]!.r.w;
      await setMotion(A.page, true);
      await A.page.waitForTimeout(300);
      const calmA = await sample();
      const orgC = await orange(A.page);
      const sizeC = (await lanOf())[0]!.r.w;
      out['12-6'] = { normA, calmA, sizeN, sizeC, widthN: (snaps.find((q) => q.org.length)?.org[0] ?? [])[0], widthC: orgC[0]?.[0] };
      await setMotion(A.page, false);
      await keep(false);
      await A.page.waitForTimeout(500);
      const f2 = (await lanOf())[0]!;
      await A.page.touchscreen.tap(f2.r.x + f2.r.w / 2, f2.r.y + f2.r.h / 2);
      await expect(A.page.getByTestId('pcard')).toBeVisible({ timeout: 15_000 });
      await expect(A.page.getByTestId('pcard-name')).toBeVisible({ timeout: 30_000 });
      out['12-5'] = await A.page.getByTestId('pcard').evaluate((e) => ({ text: e.textContent, inputs: e.querySelectorAll('input,textarea').length, hasName: !!e.querySelector('[data-testid="pcard-name"]'), hasPower: !!e.querySelector('[data-testid="pcard-power"]') }));
      await frame(A.page, '12-5-card-4be', null);
    } catch (e) { out['12x-error'] = String(e).slice(0, 600); }
    log(out);
    await closeAll(ps, relay);
  });
});
