// Helen · TC-092 R1 · X-15 (phiên 6 máy: vào phòng → thấy nhau → đổi đồ song song → một đôi rớt → vào map 3 vào ván + chờ ⏳), 11-5 (6 bé ở làng chung thấy nhau, chạm ra thẻ bạn, 0 ô nhập chữ),
// 11-8 (đo byte khung WebSocket `snap` nhận ở 6 context, 30 s). 6 context trình duyệt + relay local thật (KHÔNG Fly). Cờ app `?party6`.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5272/lan RELAY_PORT=5272 PW_PORT=5271 npx playwright test --project=chromium --workers=1 tests/e2e/r1_092_helen_x15.spec.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5272);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5272/lan');
const SHOTS = '/Users/harry/.claude/jobs/51cfd598/tmp/h369shots';
mkdirSync(SHOTS, { recursive: true });
const W = 667;
const H = 375;
type P = { ctx: BrowserContext; page: Page; name: string; errs: string[]; frames: number[]; snapFrames: number[] };
const ev = <T,>(p: Page, body: string) => p.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;
const view = `(await app.service.openCharacter(app.store.get().characters[0].id), app.service.view(app.store.get().characters[0].id))`;
const goldOf = (p: Page) => ev<number>(p, `return ${view}.character.gold;`);
const owned = (p: Page, tpl: string) => ev<number>(p, `return [...${view}.items.values()].filter((i) => i.state === 'OWNED' && i.templateId === '${tpl}').length;`);
const heldTrades = (p: Page) => ev<number>(p, `return Object.values(${view}.character.trades ?? {}).filter((t) => t.state === 'prep').length;`);
const levelOf = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined);
const heroCount = (page: Page) => page.evaluate(() => window.__mca!.maze()?.world.heroes.length ?? 0);

let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeEach(async () => {
  relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000, hostGraceMs: 3000 });
});
test.afterEach(async () => {
  await relay.close();
});

async function player(browser: Browser, name: string, tpl: string): Promise<P> {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const p: P = { ctx, page, name, errs: [], frames: [], snapFrames: [] };
  page.on('pageerror', (e) => p.errs.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') p.errs.push(`console.error: ${m.text().slice(0, 160)}`);
  });
  page.on('websocket', (ws) =>
    ws.on('framereceived', (f) => {
      const s = typeof f.payload === 'string' ? f.payload : f.payload.toString('utf8');
      const n = Buffer.byteLength(s);
      p.frames.push(n);
      if (s.includes('"k":"snap"')) p.snapFrames.push(n);
    }),
  );
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await ev(page, `await app.cmd('dev.grant', { gold: 1000, items: [{ templateId: '${tpl}', level: 1, rarity: 'rare' }, { templateId: '${tpl}', level: 1, rarity: 'common' }] });`);
  await page.goto('/?res=1&lobby&party6');
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 150_000 });
  await expect(async () => {
    if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
    await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 150_000 });
  return p;
}
async function joinAll(ps: P[]): Promise<string> {
  const [A, ...rest] = ps;
  await A!.page.getByTestId('lobby-create').tap();
  await A!.page.getByTestId('create-ok').tap();
  await expect(A!.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await A!.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  for (const p of rest) {
    await p.page.getByTestId('lobby-enter-code').tap();
    for (const d of code) await p.page.getByTestId(`key-${d}`).tap();
    await p.page.getByTestId('key-ok').tap();
    await expect(p.page.getByTestId('lobby-code')).toBeVisible({ timeout: 20_000 });
  }
  for (const p of ps) await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(6, { timeout: 30_000 });
  return code;
}
async function openWin(from: P, to: P, toSeat: number) {
  await from.page.getByTestId(`trade-open-${toSeat}`).tap();
  await expect(to.page.getByTestId('req-accept')).toBeVisible({ timeout: 20_000 });
  await to.page.getByTestId('req-accept').tap();
  await expect(from.page.getByTestId('trade-window')).toBeVisible({ timeout: 20_000 });
  await expect(to.page.getByTestId('trade-window')).toBeVisible({ timeout: 20_000 });
}
async function putItem(p: Page, filter: number) {
  await p.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]').first().tap();
  await expect(p.getByTestId('trade-picker')).toBeVisible();
  await p.getByTestId(`pick-filter-${filter}`).tap();
  await p.locator('[data-testid^="pick-item-"]:not([aria-disabled="true"])').first().tap();
  await expect(p.getByTestId('trade-picker')).toHaveCount(0);
}
async function putGold(p: Page, digits: number[]) {
  await p.getByTestId('trade-my-gold').tap();
  await expect(p.getByTestId('trade-keypad')).toBeVisible();
  for (const d of digits) await p.getByTestId(`key-${d}`).tap();
  await p.getByTestId('key-ok').tap();
  await expect(p.getByTestId('trade-keypad')).toHaveCount(0);
}
const stats = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y);
  return { n: s.length, max: s.at(-1) ?? 0, p95: s[Math.floor(s.length * 0.95)] ?? 0, avg: s.length ? s.reduce((x, y) => x + y, 0) / s.length : 0 };
};

test('X-15: 6 máy ở sảnh → đổi đồ song song 3 đôi (một đôi rớt giữa đếm) → vào map: 3 vào ván, 3 chờ ⏳, 0 lỗi console', async ({ browser }) => {
  test.setTimeout(900_000);
  const ps: P[] = [];
  for (let i = 0; i < 6; i++) ps.push(await player(browser, `X${i}`, i < 3 ? 'forest_helmet' : 'forest_armor'));
  await joinAll(ps);
  await ps[0]!.page.screenshot({ path: `${SHOTS}/x15-lobby6.png` });
  const before = await Promise.all(ps.map(async (p) => ({ g: await goldOf(p.page), h: await owned(p.page, 'forest_helmet'), a: await owned(p.page, 'forest_armor') })));
  const pairs = [[3, 0, [3, 0]], [4, 1, [2, 0]], [5, 2, [1, 0]]] as const;
  for (const [f, t] of pairs) await openWin(ps[f]!, ps[t]!, t);
  for (const [f, t, g] of pairs) {
    await putItem(ps[f]!.page, 2);
    await putGold(ps[f]!.page, [...g]);
    await putItem(ps[t]!.page, 1);
  }
  for (const [f, t] of pairs) for (const p of [f, t]) await ps[p]!.page.getByTestId('trade-confirm').tap();
  for (const [f] of pairs) await expect(ps[f]!.page.getByTestId('trade-count')).toBeVisible({ timeout: 20_000 });
  await ps[3]!.page.screenshot({ path: `${SHOTS}/x15-trade-count.png` });
  // đôi 5→2 rớt giữa đếm 10 s: bé 5 mất mạng (offline), nối lại sau khi đôi kia xong
  await ps[5]!.page.waitForTimeout(2500);
  await ps[5]!.ctx.setOffline(true);
  await ps[5]!.page.evaluate(() => (window as unknown as { __p6?: { ws?: WebSocket } }).__p6?.ws?.close?.()).catch(() => {});
  for (const [, t, g] of pairs.slice(0, 2)) await expect.poll(() => goldOf(ps[t]!.page), { timeout: 60_000 }).toBe(before[t]!.g + g[0] * 10 + g[1]);
  await expect(ps[2]!.page.getByTestId('trade-window')).toHaveCount(0, { timeout: 30_000 });
  await ps[5]!.ctx.setOffline(false);
  await ps[2]!.page.waitForTimeout(11_000);
  for (const [f, t, g] of pairs.slice(0, 2)) {
    const gv = g[0] * 10 + g[1];
    expect(await goldOf(ps[f]!.page), `vàng bé ${f}`).toBe(before[f]!.g - gv);
    expect(await goldOf(ps[t]!.page), `vàng bé ${t}`).toBe(before[t]!.g + gv);
    expect([await owned(ps[f]!.page, 'forest_armor'), await owned(ps[f]!.page, 'forest_helmet')]).toEqual([before[f]!.a - 1, before[f]!.h + 1]);
    expect([await owned(ps[t]!.page, 'forest_armor'), await owned(ps[t]!.page, 'forest_helmet')]).toEqual([before[t]!.a + 1, before[t]!.h - 1]);
  }
  // đôi rớt: bé 2 (bên kia) vàng + đồ y nguyên, không còn giữ chỗ
  expect(await goldOf(ps[2]!.page), 'đôi rớt: bé 2 nguyên vàng').toBe(before[2]!.g);
  expect([await owned(ps[2]!.page, 'forest_helmet'), await owned(ps[2]!.page, 'forest_armor')]).toEqual([before[2]!.h, before[2]!.a]);
  for (const i of [0, 1, 2]) expect(await heldTrades(ps[i]!.page), `bé ${i} còn giữ chỗ`).toBe(0);
  const dropState = { g5: await goldOf(ps[5]!.page).catch(() => -1), held5: await heldTrades(ps[5]!.page).catch(() => -1) };
  console.log('X15 bé rớt sau nối lại', JSON.stringify(dropState), 'trước', before[5]!.g);
  // Phòng còn đủ 6? (bé rớt nối lại trong thời gian ân hạn)
  const members = await ps[0]!.page.locator('[data-testid^="member-"][data-away]').count();
  console.log('X15 số ô bé ở sảnh host sau rớt/nối', members);
  await ps[0]!.page.screenshot({ path: `${SHOTS}/x15-after-trade.png` });
  // vào map: host bắt đầu → 3 bé vào ván, còn lại chờ ⏳
  await expect(ps[0]!.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 20_000 });
  await ps[0]!.page.getByTestId('lobby-start').tap();
  const inGame: number[] = [];
  const waiting: number[] = [];
  await expect.poll(() => heroCount(ps[0]!.page), { timeout: 90_000 }).toBeGreaterThan(1);
  for (let i = 0; i < 6; i++) {
    await ps[i]!.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 90_000 });
    const isWait = await ps[i]!.page.getByTestId('wait-village').waitFor({ state: 'visible', timeout: 20_000 }).then(() => true).catch(() => false);
    (isWait ? waiting : inGame).push(i);
  }
  console.log('X15 vào ván', JSON.stringify(inGame), 'chờ', JSON.stringify(waiting), 'heroes host', await heroCount(ps[0]!.page));
  await ps[0]!.page.screenshot({ path: `${SHOTS}/x15-game-host.png` });
  for (const i of waiting) await ps[i]!.page.screenshot({ path: `${SHOTS}/x15-wait-${i}.png` });
  const waitIcon = await Promise.all(waiting.map(async (i) => ps[i]!.page.getByTestId('wait-village').isVisible().catch(() => false)));
  // lỗi mạng do CHÍNH spec cắt mạng bé 5 (setOffline) không tính
  const errs = ps.flatMap((p) => p.errs.filter((e) => !(p.name === 'X5' && /ERR_INTERNET_DISCONNECTED/.test(e))).map((e) => `${p.name}: ${e}`));
  writeFileSync(`${SHOTS}/x15-errs.txt`, errs.join('\n'));
  console.log('X15 lỗi console', errs.length, errs.slice(0, 5).join(' | '));
  expect(inGame.length, 'bé vào ván').toBe(3);
  expect(await heroCount(ps[0]!.page)).toBe(3);
  expect(waitIcon.every(Boolean), `bé chờ có ⏳ (${waiting.length})`).toBe(true);
  expect(errs, '0 lỗi console').toEqual([]);
  for (const p of ps) await p.ctx.close();
});

test('11-5 + 11-8: 6 bé ở làng chung thấy nhau, chạm chân dung ra thẻ bạn, 0 ô nhập chữ; byte snap ≤ 2048 (30 s)', async ({ browser }) => {
  test.setTimeout(900_000);
  const ps: P[] = [];
  for (let i = 0; i < 6; i++) ps.push(await player(browser, `V${i}`, 'forest_helmet'));
  const [A, ...rest] = ps as [P, P, P, P, P, P];
  await joinAll(ps);
  await A.page.getByTestId('lobby-region-village').tap();
  await expect(A.page.getByTestId('lobby-region-village')).toHaveAttribute('aria-checked', 'true');
  for (const p of rest) await expect(p.page.getByTestId('lobby-follow')).toHaveAttribute('data-region', 'village', { timeout: 20_000 });
  await A.page.getByTestId('lobby-start').tap();
  for (const p of ps) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 90_000 });
  for (const p of ps) {
    await expect.poll(() => levelOf(p.page), { timeout: 60_000 }).toBe('village');
    await expect.poll(() => heroCount(p.page), { timeout: 60_000 }).toBe(6);
  }
  const startIdx = ps.map((p) => p.snapFrames.length);
  // 30 s: mỗi bé di chuyển liên tục (hướng riêng) trong làng
  const t0 = Date.now();
  while (Date.now() - t0 < 30_000) {
    for (const [i, p] of ps.entries()) {
      const a = (i / 6) * Math.PI * 2 + (Date.now() - t0) / 1500;
      await p.page.evaluate(([x, y]) => window.__mca!.setInput({ mx: x!, my: y!, attack: false, interact: false }), [Math.cos(a), Math.sin(a)]).catch(() => {});
    }
    await A.page.waitForTimeout(500);
  }
  const per = ps.map((p, i) => ({ who: p.name, ...stats(p.snapFrames.slice(startIdx[i]!)) }));
  console.log('B118 snap byte mỗi máy', JSON.stringify(per));
  const everyone = stats(ps.flatMap((p, i) => p.snapFrames.slice(startIdx[i]!)));
  console.log('B118 tổng', JSON.stringify(everyone));
  const posSet = await A.page.evaluate(() => window.__mca!.party()!.heroes.map((h) => `${Math.round(h.x)},${Math.round(h.y)}`));
  console.log('B115 vị trí 6 bé', JSON.stringify(posSet));
  for (const p of ps) expect(await p.page.locator('textarea, input[type="text"], [data-testid*="chat"]').count(), `${p.name} ô nhập chữ`).toBe(0);
  await A.page.screenshot({ path: `${SHOTS}/v6-village.png` });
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
  }).toPass({ timeout: 30_000 });
  await A.page.screenshot({ path: `${SHOTS}/v6-card.png` });
  expect(new Set(posSet).size, '6 bé 6 vị trí khác nhau').toBe(6);
  expect(everyone.n, 'đã bắt được snap').toBeGreaterThan(100);
  expect(everyone.max, 'snap lớn nhất ≤ 2048').toBeLessThanOrEqual(2048);
  for (const p of ps) await p.ctx.close();
});
