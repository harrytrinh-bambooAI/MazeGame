// K-260101-137 (TECH-101 T8, AC-101-1-1, 3-1, 4-5, 4-6): sảnh, màn kết quả, Thẻ Đội đội 4–6 bé. Một trang thật + bé giả qua relay cục bộ.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5534/lan PW_PORT=5377 npx playwright test --project=chromium --workers=1 tests/e2e/party_screens_101
// Ảnh: SHOTS=… ; PIXEL=1 chỉ chạy bộ ảnh đội 1–3 để so trước / sau.
import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const URL_ = process.env['VITE_RELAY_URL'] ?? '';
const PIXEL = !!process.env['PIXEL'];
const SHOTS = process.env['SHOTS'] ?? 'test-results/screens101';
mkdirSync(SHOTS, { recursive: true });
test.skip(!URL_, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5534/lan');
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true, trace: 'off', video: 'off' });
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: 5534, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 }); });
test.afterAll(async () => { await relay.close(); });

/* eslint-disable @typescript-eslint/no-explicit-any */
const NAMES = ['Bo', 'Sữa', 'Kem', 'Mít Ướt', 'Dâu Tây', 'Chuối Tiêu Ơ'];
const VIEWS = [{ w: 667, h: 375 }, { w: 932, h: 430 }];

/** Trang thật là đội trưởng (`guest` = trang là khách, bé giả số 0 làm chủ). Dừng ở sảnh. */
async function lobby(page: Page, n: number, cap: number, guest = false) {
  await skipTutorials(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/?res=1${cap > 3 ? `&party=${cap}` : ''}`);
  await page.getByTestId('register-name').fill(NAMES[0]!);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.evaluate(
    async ({ url, n, cap, names, guest }) => {
      const mod = '/src/net/session.ts';
      const { LanSession } = await import(/* @vite-ignore */ mod);
      const w = window as any;
      const app = w.__mca.app;
      const until = async (f: () => unknown) => { for (let i = 0; i < 900 && !f(); i++) await new Promise((r) => setTimeout(r, 100)); if (!f()) throw new Error(`hết giờ: ${f}`); };
      const make = (k: number, storage: unknown) => new LanSession({ url, kind: 'internet', WebSocketCtor: WebSocket, hero: { cls: ['guardian', 'ranger', 'mage'][k % 3], g: k % 2 ? 'f' : 'm', lv: 1, n: names[k] }, storage, cap, party6: cap > 3 });
      const bot = () => { const mem = new Map<string, string>(); return { getItem: (key: string) => mem.get(key) ?? null, setItem: (key: string, v: string) => void mem.set(key, v), removeItem: (key: string) => void mem.delete(key) }; };
      app.newMazeId = () => 'gen:forest:scr101';
      app.storyLevelId = () => 'gen:forest:scr101';
      // Tóm tắt nhân vật của máy này chỉ có khi đã ở trong phòng và sảnh đã mở: tạo phòng trước rồi mở sảnh.
      const me = make(0, localStorage);
      me.create();
      await until(() => me.room.phase === 'lobby' && me.room.code);
      app.lobbySess = me;
      app.store.set({ partyAutoOpen: true, screen: 'journeys' });
      await until(() => me.summary);
      const join = async (k: number, code: string) => {
        const b = make(k, bot());
        b.join(code);
        await until(() => b.room.phase !== 'idle' && b.room.me >= 0);
        b.setHero(b.hero, me.summary);
        return b;
      };
      w.__bots = [];
      if (guest) {
        me.leave(true);
        const h = make(1, bot());
        h.create();
        await until(() => h.room.phase === 'lobby' && h.room.code);
        h.setHero(h.hero, me.summary);
        w.__bots.push(h);
        me.join(h.room.code);
        await until(() => me.room.me >= 0);
        for (let k = 2; k < n; k++) w.__bots.push(await join(k, h.room.code));
      } else {
        w.__bots.push(null);
        for (let k = 1; k < n; k++) w.__bots.push(await join(k, me.room.code));
      }
      w.__me = me;
      w.__join = (k: number) => join(k, me.room.code);
      await until(() => me.room.members.filter((m: any) => m.hero && !m.away).length === n);
    },
    { url: URL_, n, cap, names: NAMES, guest },
  );
  await expect(page.getByTestId('members')).toBeVisible({ timeout: 60_000 });
}

/** Bỏ phần đổi theo mỗi lần chạy (mã phòng, ping, giờ, thưởng, nền game) để so điểm ảnh được. */
const still = (page: Page) =>
  page.evaluate(() => {
    if (!document.getElementById('still')) {
      const css = document.createElement('style');
      css.id = 'still';
      css.textContent = '*{animation:none!important;transition:none!important;caret-color:transparent!important}';
      document.head.append(css);
    }
    for (const c of document.querySelectorAll('canvas')) if (c.width > 500) c.style.visibility = 'hidden';
    document.querySelectorAll('[data-testid="lobby-code"] i').forEach((e) => (e.textContent = '0'));
    document.querySelectorAll('.lb-ping-n, [data-testid="lobby-ping"], [data-testid="conn-ping"]').forEach((e) => (e.textContent = '9'));
    // Cột sóng đổi màu theo độ trễ thật → vẽ cùng một mức.
    document.querySelectorAll('.lb-ping').forEach((e) => { e.className = 'lb-ping good'; e.querySelectorAll('rect').forEach((r) => r.setAttribute('opacity', '1')); });
    document.querySelectorAll('.vic-stats b').forEach((e) => (e.textContent = '9999'));
  });

/** Khung `root`: nút ≥ 44 px, trong khung nhìn, không cuộn, không cặp nút đè, chữ số liệu không bị cắt. */
const audit = (page: Page, root: string) =>
  page.evaluate((root) => {
    const el = document.querySelector<HTMLElement>(root)!;
    const bad: string[] = [];
    const seen = [...el.querySelectorAll<HTMLElement>('button')].map((b) => ({ id: b.dataset.testid ?? b.textContent, r: b.getBoundingClientRect(), nav: b.hasAttribute('data-nav') })).filter((b) => b.r.width);
    for (const b of seen) {
      if (b.r.width < 43.5 || b.r.height < 43.5) bad.push(`nhỏ ${b.id} ${Math.round(b.r.width)}x${Math.round(b.r.height)}`);
      if (b.r.left < -0.5 || b.r.top < -0.5 || b.r.right > innerWidth + 0.5 || b.r.bottom > innerHeight + 0.5) bad.push(`ngoài màn ${b.id}`);
      if (!b.nav) bad.push(`không điều hướng được ${b.id}`);
    }
    seen.forEach((a, i) => seen.slice(i + 1).forEach((b) => { if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1) bad.push(`đè ${a.id} / ${b.id}`); }));
    for (const e of [el, ...el.querySelectorAll<HTMLElement>('.panel, .tc-card, .lb-members')]) if (e.scrollHeight > e.clientHeight + 1 && e.clientHeight) bad.push(`cuộn ${e.className} ${e.scrollHeight}>${e.clientHeight}`);
    for (const e of el.querySelectorAll<HTMLElement>('.tc-stat b, .tc-cls, .vic-stats b')) {
      const r = e.getBoundingClientRect();
      const box = e.closest<HTMLElement>('.tc-hero, .stats > div')!.getBoundingClientRect();
      if (r.width && (r.right > box.right - 1 || r.left < box.left + 1 || r.bottom > box.bottom - 1)) bad.push(`cắt chữ ${e.textContent}`);
    }
    return bad;
  }, root);

async function views(page: Page, name: string, root: string, check: boolean, each?: () => Promise<void>) {
  for (const v of VIEWS) {
    await page.setViewportSize({ width: v.w, height: v.h });
    await page.waitForTimeout(700);
    await still(page);
    if (check) expect.soft(await audit(page, root), `${name} ${v.w}`).toEqual([]);
    await each?.();
    await page.screenshot({ path: `${SHOTS}/${name}-${v.w}x${v.h}.png` });
  }
  await page.setViewportSize({ width: 667, height: 375 });
}

const bigStats = (page: Page) =>
  page.evaluate(() => {
    const s = (window as any).__mca.app.store.get().summary;
    s.team.heroes.forEach((h: any) => { if (h.seat % 2 === 0) Object.assign(h, { revives: 9999, helps: 9999, keys: 9999, chests: 9999, defeated: 9999, lv: 999 }); });
  });

async function win(page: Page) {
  await page.waitForFunction(() => !!window.__mca?.maze() && !!window.__mca?.party(), null, { timeout: 120_000 });
  await page.waitForTimeout(1500);
  await page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
  await expect(page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
}

/** Cả ba màn của một đội N (đội trưởng). */
async function captain(page: Page, n: number, cap: number) {
  const big = n > 3;
  const tag = `${n}b${cap}`;
  const lobbyOnly = !!process.env['LOBBY'];
  await lobby(page, n, cap);
  await views(page, `sanh-${tag}`, '[data-testid="lobby"]', cap > 3);
  await page.getByTestId('lobby-team').tap();
  if (big) expect.soft(await page.locator('.tc-hero .seat-no').count(), 'thẻ sảnh: số').toBe(n);
  await views(page, `the-sanh-${tag}`, '[data-testid="team-card"]', big);
  await page.getByTestId('team-card-close').tap();
  if (lobbyOnly) return;
  await page.getByTestId('lobby-start').tap();
  await win(page);
  await expect(page.getByTestId('new-maze')).toHaveAttribute('data-next', 'ready', { timeout: 30_000 });
  if (big) {
    await expect.soft(page.locator('[data-testid="victory"].p6')).toHaveCount(1);
    const g = await page.evaluate(() => {
      const p = document.querySelector('[data-testid="victory"]')!.getBoundingClientRect();
      const m = document.querySelector('[data-testid="vic-mates"]')!.getBoundingClientRect();
      const tops = [...document.querySelectorAll('.vic-mate')].map((e) => Math.round(e.getBoundingClientRect().top));
      return { wide: m.width / p.width, first: m.top < document.querySelector('.vic-left')!.getBoundingClientRect().top, rows: new Set(tops).size, no: [...document.querySelectorAll('.vic-mate .seat-no')].map((e) => e.textContent).join(''), label: document.querySelector('.vic-mate')!.getAttribute('aria-label') };
    });
    expect.soft(g.wide, 'hàng đội hết bề ngang').toBeGreaterThan(0.9);
    expect.soft(g.first, 'hàng đội ở đầu bảng').toBe(true);
    expect.soft(g.rows).toBe(1);
    expect.soft(g.no, 'số ghế').toBe('123456'.slice(0, n));
    expect.soft(g.label).toMatch(/^Bạn số 1/);
  }
  await views(page, `ketqua-${tag}`, '[data-testid="victory"]', big);
  await bigStats(page);
  await page.getByTestId('victory-team').tap();
  if (big) {
    const rows = await page.evaluate(() => new Set([...document.querySelectorAll('.tc-hero')].map((e) => Math.round(e.getBoundingClientRect().top))).size);
    expect.soft(rows, 'Thẻ Đội hai hàng').toBe(2);
    expect.soft(await page.locator('.tc-hero .seat-no').count(), 'Thẻ Đội: số').toBe(n);
  }
  await views(page, `the-${tag}`, '[data-testid="team-card"]', big);
  await page.getByTestId('team-card-close').tap();
}

test.describe('đội 4–6', () => {
  test.skip(PIXEL);

  for (const n of [4, 5, 6])
    test(`${n} bé: sảnh, màn kết quả, Thẻ Đội`, async ({ page }) => {
      test.setTimeout(600_000);
      await captain(page, n, n);
    });

  test('sảnh trần 6: ô trống, mất mạng, hỏi lại khi mời ra; bàn phím', async ({ page }) => {
    test.setTimeout(600_000);
    await lobby(page, 5, 6);
    await page.evaluate(() => (window as any).__bots[2].conn.rest(600_000));
    await expect(page.locator('[data-testid="member-2"]')).toHaveAttribute('data-away', '1', { timeout: 30_000 });
    await expect(page.getByTestId('member-empty')).toHaveCount(1);
    await expect.soft(page.locator('.lb-members[data-n="6"] .seat-no')).toHaveCount(5);
    await expect.soft(page.getByTestId('member-0')).toHaveAttribute('aria-label', /^Bạn số 1/);
    await expect.soft(page.getByTestId('member-1').locator('.lb-name')).toBeVisible();
    await expect.soft(page.getByTestId('trade-open-2')).toHaveCount(0);
    const other = await page.getByTestId('member-3').boundingBox();
    await page.getByTestId('kick-1').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('kick-1-yes')).toBeVisible();
    expect.soft(await page.getByTestId('member-3').boundingBox(), 'hỏi lại không đẩy ô khác').toEqual(other);
    // Khung tự tắt sau 4 s: mở lại rồi đo ngay ở từng khổ.
    await page.getByTestId('kick-1-no').click();
    for (const v of VIEWS) {
      await page.setViewportSize({ width: v.w, height: v.h });
      await page.waitForTimeout(700);
      await still(page);
      await page.getByTestId('kick-1').focus();
      await page.keyboard.press('Enter');
      await expect(page.getByTestId('kick-1-yes')).toBeVisible();
      expect.soft(await audit(page, '[data-testid="lobby"]'), `hỏi lại ${v.w}`).toEqual([]);
      await expect.soft(page.getByTestId('trade-open-1'), 'nút bị che không chọn được').toBeHidden();
      await page.screenshot({ path: `${SHOTS}/sanh-hoi-lai-6-${v.w}x${v.h}.png` });
      await expect(page.getByTestId('kick-1-yes'), 'còn mở lúc đo').toBeVisible({ timeout: 1 });
      await page.getByTestId('kick-1-no').click();
    }
  });

  test('khách 6 bé: sảnh và màn kết quả', async ({ page }) => {
    test.setTimeout(600_000);
    await lobby(page, 6, 6, true);
    await views(page, 'sanh-khach-6', '[data-testid="lobby"]', true);
    await page.evaluate(async () => {
      const w = window as any;
      const h = w.__bots[0];
      const mod = '/src/party/nextRound.ts';
      const { buildNextStart } = await import(/* @vite-ignore */ mod);
      // Cả phòng cùng bản đồ thì cả 6 bé vào một nhóm ván.
      for (const x of [h, ...w.__bots.slice(1), w.__me]) x.setPick?.('forest');
      await new Promise((r) => setTimeout(r, 1500));
      const info = buildNextStart(h.room, 'gen:forest:scr101', 1, 'abcdefabcdef', h);
      if (!info || !h.start(info)) throw new Error('chủ giả không bắt đầu được');
    });
    await page.waitForFunction(() => !!window.__mca?.maze() && !!window.__mca?.party(), null, { timeout: 60_000 });
    await page.waitForTimeout(1500);
    // Chủ giả báo thắng như HostLink.end: khách tự sang màn kết quả.
    await page.evaluate(() => { const h = (window as any).__bots[0]; h.sendApp({ k: 'end', why: 'win' }, 'all'); h.unlock(); });
    await expect(page.getByTestId('victory-wait-lead')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('vic-mates')).toBeVisible();
    await expect.soft(page.locator('.vic-mate .vic-name').first()).toBeVisible();
    await expect.soft(page.locator('.vic-mate .seat-no')).toHaveCount(6);
    await views(page, 'ketqua-khach-6', '[data-testid="victory"]', true);
  });
});

// Đội 1–3: chụp lúc đứng hình → so trước / sau từng điểm ảnh.
test.describe('so điểm ảnh đội 1–3', () => {
  test.skip(!PIXEL);
  test('1 bé: sảnh', async ({ page }) => {
    test.setTimeout(600_000);
    await lobby(page, 1, 3);
    await views(page, 'sanh-1b3', '[data-testid="lobby"]', false);
  });
  for (const n of [2, 3])
    test(`${n} bé: sảnh, màn kết quả, Thẻ Đội`, async ({ page }) => {
      test.setTimeout(600_000);
      await captain(page, n, 3);
    });
});
