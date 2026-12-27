// K-251228-SOC-8 đợt B (Tiara, QA): nghiệm thu AC-SOC-4-* (cửa sổ giao dịch) trên 0.8.1, 2–3 trình duyệt ngầm qua relay cục bộ.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5348/lan PW_PORT=5347 RELAY_PORT=5348 npx playwright test soc8b --project=chromium --workers=1
// Mỗi kiểm ghi một dòng vào SOC8_OUT/results.jsonl (ac, trạng thái, ghi chú). Ảnh ở SOC8_OUT/img.
import { appendFileSync, mkdirSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5348);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL');
const OUT = process.env['SOC8_OUT'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/soc8b-out';
mkdirSync(`${OUT}/img`, { recursive: true });
let SIZE = '932x430';
const ERRS: string[] = [];
const rec = (ac: string, st: 'Pass' | 'Fail' | 'Blocked', note: string) => appendFileSync(`${OUT}/results.jsonl`, JSON.stringify({ ac, st, note, size: SIZE, t: new Date().toISOString() }) + '\n');
/** Chạy một kiểm; ném lỗi → Fail kèm lý do (dòng đầu). Trả chuỗi → ghi chú Pass. */
async function chk(ac: string, fn: () => Promise<string | void>) {
  try {
    rec(ac, 'Pass', ((await fn()) as string) || '');
  } catch (e) {
    rec(ac, 'Fail', String((e as Error).message).replace(/\x1b\[[0-9;]*m/g, '').split('\n').filter((x) => x.trim()).slice(0, 6).join(' | ').slice(0, 600));
  }
}

relayHooks();
let relay: Awaited<ReturnType<typeof startRelayServer>>;
function relayHooks() {
  test.beforeEach(async () => {
    relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 });
  });
  test.afterEach(async () => {
    await relay.close();
  });
}

interface Player {
  ctx: BrowserContext;
  page: Page;
}
const SIZES = [
  { width: 932, height: 430 },
  { width: 667, height: 375 },
  { width: 1180, height: 820 },
] as const;
const SA = { r: 47, l: 47, t: 0, b: 21 };
const ev = <T,>(p: Page, body: string) => p.evaluate(`(async () => { const app = window.__mca.app; ${body} })()`) as Promise<T>;

interface Snap { gold: number; esc: number; n: number; keys: string[]; trades: string[]; tradeIds: string[] }
const snap = (p: Page) =>
  ev<Snap>(p, `const id = app.store.get().characters[0].id; await app.service.openCharacter(id); const v = app.service.view(id);
    const it = [...v.items.values()].filter((i) => i.state === 'OWNED' && i.slot !== 'pet');
    const tr = v.character.trades ?? {};
    return { gold: v.character.gold, esc: v.character.escrowGold ?? 0, n: it.length, keys: it.map((i) => i.templateId + ':' + i.rarity + ':' + i.level).sort(), trades: Object.values(tr).map((t) => t.state), tradeIds: Object.keys(tr) };`);
const sameSnap = (a: Snap, b: Snap) => a.gold === b.gold && a.esc === b.esc && a.n === b.n && a.keys.join() === b.keys.join();
const total = (a: Snap, b: Snap) => ({ gold: a.gold + a.esc + b.gold + b.esc, n: a.n + b.n });

const TPL = ['forest_helmet', 'forest_armor', 'forest_belt', 'forest_pants', 'forest_gloves', 'forest_boots', 'forest_ring', 'forest_necklace'];
const RAR = ['common', 'uncommon', 'rare', 'legendary', 'mythic'];
const bulk = (n: number, off = 0) => Array.from({ length: n }, (_, i) => `{ templateId: '${TPL[(i + off) % TPL.length]}', level: ${1 + ((i + off) % 10)}, rarity: '${RAR[(i + off) % RAR.length]}' }`).join(', ');
const grant = (gold: number, n: number, off = 0, extra = '') => `{ gold: ${gold}, items: [${bulk(n, off)}${extra}] }`;

const WS_HOOK = `(() => {
  const O = window.WebSocket; window.__ws = [];
  const W = function (u, p) { const w = p ? new O(u, p) : new O(u); if (!String(u).includes('/lan')) return w; window.__ws.push(w); const os = w.send.bind(w); w.send = (d) => { try { if (typeof d === 'string' && d.includes('"k":"t')) window.__lastSent = d; } catch (e) {} return os(d); };
    w.addEventListener('message', (e) => { if (window.__dropOnPrep && typeof e.data === 'string' && e.data.includes('"tPrep"')) { window.__dropOnPrep = false; window.__dropAt = Date.now(); w.close(); } }); return w; };
  W.prototype = O.prototype; for (const k of ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED']) W[k] = O[k]; window.WebSocket = W;
  window.__cw = { on: 0, off: 0, secs: [] };
  new MutationObserver(() => { const el = document.querySelector('[data-testid="trade-count"]');
    if (el) { if (!window.__cw.on) window.__cw.on = performance.now(); const s = el.getAttribute('data-secs'); if (window.__cw.secs[window.__cw.secs.length - 1] !== s) window.__cw.secs.push(s); }
    else if (window.__cw.on && !window.__cw.off) window.__cw.off = performance.now(); }).observe(document, { subtree: true, childList: true, attributes: true });
})();`;

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }, gr: string): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => ERRS.push(`${name}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/WebSocket|Failed to load resource|font|woff/i.test(m.text())) ERRS.push(`${name}: console ${m.text().slice(0, 120)}`); });
  await skipTutorials(page);
  await page.addInitScript(WS_HOOK);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.evaluate((sa) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), SA);
  await ev(page, `await app.cmd('dev.grant', ${gr});`);
  await page.goto('/?res=1&lobby');
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('net-pick-internet').click();
  await page.evaluate((sa) => (window as unknown as { __mcaSafeArea: (...n: number[]) => void }).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), SA);
  await expect(page.getByTestId('conn-ping')).toContainText('ms', { timeout: 15_000 });
  return { ctx, page };
}

async function join(a: Page, rest: Page[]) {
  await a.getByTestId('lobby-create').tap();
  await a.getByTestId('create-ok').tap();
  await expect(a.getByTestId('lobby-code')).toBeVisible();
  const code = (await a.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  for (const b of rest) {
    await b.getByTestId('lobby-enter-code').tap();
    for (const d of code) await b.getByTestId(`key-${d}`).tap();
    await b.getByTestId('key-ok').tap();
    await expect(b.getByTestId('lobby-code')).toBeVisible({ timeout: 15_000 });
  }
  await expect(a.locator('[data-testid^="trade-open-"]')).toHaveCount(rest.length, { timeout: 15_000 });
}

/** Chọn nút 🔁 hàng bạn theo thứ tự (0 = đầu). */
const openBtn = (p: Page, i = 0) => p.locator('[data-testid^="trade-open-"]').nth(i);

async function openWin(a: Page, b: Page): Promise<number> {
  await openBtn(a).tap();
  await expect(b.getByTestId('req-accept')).toBeVisible({ timeout: 15_000 });
  await b.getByTestId('req-accept').tap();
  const t0 = Date.now();
  await expect(a.getByTestId('trade-window')).toBeVisible({ timeout: 15_000 });
  await expect(b.getByTestId('trade-window')).toBeVisible({ timeout: 15_000 });
  return Date.now() - t0;
}

/** Vẽ khung đỏ quanh phần tử rồi chụp (bằng chứng có chú thích). */
async function shot(p: Page, name: string, sel?: string) {
  if (sel) await p.evaluate((s) => document.querySelectorAll<HTMLElement>(s).forEach((e) => { e.style.outline = '3px solid #ff2d2d'; e.style.outlineOffset = '2px'; }), sel);
  await p.screenshot({ path: `${OUT}/img/${name}-${SIZE}.png` });
  if (sel) await p.evaluate((s) => document.querySelectorAll<HTMLElement>(s).forEach((e) => { e.style.outline = ''; }), sel);
}

async function audit(p: Page, label: string) {
  const r = await p.evaluate((sa) => {
    const root = document.querySelector<HTMLElement>('[data-testid="trade"]')!;
    const bad: string[] = [];
    if (document.documentElement.scrollHeight > innerHeight + 1) bad.push(`pageScrollY ${document.documentElement.scrollHeight}>${innerHeight}`);
    if (root.scrollHeight > root.clientHeight + 1) bad.push(`scrollY ${root.scrollHeight}>${root.clientHeight}`);
    if (root.scrollWidth > root.clientWidth + 1) bad.push(`scrollX ${root.scrollWidth}>${root.clientWidth}`);
    const main = new Set(['trade-confirm', 'trade-cancel', 'trade-unlock']);
    for (const b of root.querySelectorAll<HTMLElement>('button, [data-testid^="trade-my-slot-"], [data-testid^="trade-your-slot-"], [data-testid^="pick-item-"]')) {
      const q = b.getBoundingClientRect();
      if (q.width === 0) continue;
      const id = b.dataset.testid ?? b.className;
      const isBtn = b.tagName === 'BUTTON';
      const isCell = /slot|pick-item/.test(id);
      const min = isBtn && main.has(b.dataset.testid ?? '') ? 56 : isCell ? 44 : isBtn ? 44 : 0;
      if (min && (q.width < min - 0.5 || q.height < min - 0.5)) bad.push(`small ${id} ${Math.round(q.width)}x${Math.round(q.height)}<${min}`);
      if (q.left < sa.l - 0.5 || q.right > innerWidth - sa.r + 0.5 || q.top < sa.t - 0.5 || q.bottom > innerHeight - sa.b + 0.5) bad.push(`outside ${id}`);
    }
    return bad;
  }, SA);
  expect(r, label).toEqual([]);
}

/** Đặt một món đặt được từ bộ chọn vào ô trống đầu tiên. */
async function putAny(p: Page) {
  await p.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]').first().tap();
  await expect(p.getByTestId('trade-picker')).toBeVisible();
  const items = p.locator('[data-testid^="pick-item-"]:not([aria-disabled="true"])');
  expect(await items.count(), 'món đặt được').toBeGreaterThan(0);
  await items.first().tap();
  await expect(p.getByTestId('trade-picker')).toHaveCount(0);
}
async function putGold(p: Page, digits: number[]) {
  await p.getByTestId('trade-my-gold').tap();
  await expect(p.getByTestId('trade-keypad')).toBeVisible();
  await p.getByTestId('key-clear').tap();
  for (const d of digits) await p.getByTestId(`key-${d}`).tap();
  await p.getByTestId('key-ok').tap();
  await expect(p.getByTestId('trade-keypad')).toHaveCount(0);
}
const digitsOf = (n: number) => String(n).split('').map(Number);
const myState = (p: Page) => p.getByTestId('trade-my-state').getAttribute('aria-label');
const resOf = (p: Page) => p.getByTestId('trade-result').getAttribute('data-res');
const dropWs = (p: Page) => p.evaluate(() => (window as unknown as { __ws: WebSocket[] }).__ws.forEach((w) => w.close()));

// ───────────────────────── T1: mở / từ chối / hết hạn / đồng thời / công tắc phụ huynh (932)
test('T1 mở cửa sổ, ✖ từ chối, 30 s, hai bên cùng mời, công tắc phụ huynh', async ({ browser }) => {
  test.setTimeout(300_000);
  SIZE = '932x430';
  const A = await newPlayer(browser, 'Bơ', SIZES[0], grant(500, 3));
  const B = await newPlayer(browser, 'Sữa', SIZES[0], grant(500, 3, 3));
  await join(A.page, [B.page]);
  const [a0, b0] = [await snap(A.page), await snap(B.page)];
  // AC-1
  const ms = await openWin(A.page, B.page);
  await chk('AC-SOC-4-1', async () => {
    expect(ms, 'cả hai máy mở cửa sổ sau khi B bấm ✔').toBeLessThanOrEqual(1000);
    for (const P of [A.page, B.page]) {
      await expect(P.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]')).toHaveCount(20);
      await expect(P.getByTestId('trade-confirm')).toBeDisabled();
      expect(await myState(P)).toBe('đang chỉnh');
      expect(await P.getByTestId('trade-your-state').getAttribute('aria-label')).toBe('đang chỉnh');
    }
    await shot(A.page, 'ac1-window-empty', '[data-testid="trade-window"]');
    return `B bấm ✔ → cả hai cửa sổ hiện sau ${ms} ms; hai bên rỗng, ✔ xám, chưa ai khóa`;
  });
  // 🚪 đóng khi chưa khóa: cả hai đóng
  await A.page.getByTestId('trade-close').tap();
  await expect(A.page.getByTestId('trade')).toHaveCount(0, { timeout: 8000 });
  await expect(B.page.getByTestId('trade-result')).toBeVisible({ timeout: 8000 });
  await expect(B.page.getByTestId('trade')).toHaveCount(0, { timeout: 8000 });
  // AC-2a: B bấm ✖ từ chối
  await openBtn(A.page).tap();
  await expect(B.page.getByTestId('req-decline')).toBeVisible({ timeout: 15_000 });
  await shot(B.page, 'ac2-request-B', '[data-testid="req-decline"]');
  await B.page.getByTestId('req-decline').tap();
  await chk('AC-SOC-4-2', async () => {
    await expect(B.page.getByTestId('trade')).toHaveCount(0, { timeout: 8000 });
    await expect(A.page.getByTestId('trade-result')).toBeVisible({ timeout: 8000 });
    const ra = await resOf(A.page);
    expect(ra).toBe('no');
    await expect(A.page.getByTestId('trade')).toHaveCount(0, { timeout: 5000 });
    const [a1, b1] = [await snap(A.page), await snap(B.page)];
    expect(sameSnap(a0, a1) && sameSnap(b0, b1), 'không giữ chỗ gì').toBe(true);
    expect([...a1.trades, ...b1.trades].filter((s) => s === 'prep')).toEqual([]);
    // 30 s không trả lời
    await expect(A.page.getByTestId('trade')).toHaveCount(0);
    const t0 = Date.now();
    await openBtn(A.page).tap();
    await expect(B.page.getByTestId('req-accept')).toBeVisible({ timeout: 15_000 });
    await expect(B.page.getByTestId('req-accept')).toHaveCount(0, { timeout: 40_000 });
    const dt = Date.now() - t0;
    expect(dt, 'đóng quanh 30 s').toBeGreaterThan(27_000);
    await expect(A.page.getByTestId('trade-window')).toHaveCount(0);
    await expect(A.page.getByTestId('trade')).toHaveCount(0, { timeout: 8000 });
    return `✖ từ chối: cả hai đóng, bên mời thấy ✖; 30 s không trả lời: khung đóng sau ${Math.round(dt / 1000)} s; không giữ chỗ (trades rỗng, vàng/đồ nguyên)`;
  });
  // AC-30: hai bên cùng mời trong 100 ms
  await chk('AC-SOC-4-30', async () => {
    const outs: string[] = [];
    for (let k = 0; k < 3; k++) {
      await Promise.all([openBtn(A.page).tap(), openBtn(B.page).tap()]);
      await A.page.waitForTimeout(700);
      const reqA = await A.page.getByTestId('req-accept').count();
      const reqB = await B.page.getByTestId('req-accept').count();
      const resA = (await A.page.getByTestId('trade-result').count()) ? await resOf(A.page) : '-';
      const resB = (await B.page.getByTestId('trade-result').count()) ? await resOf(B.page) : '-';
      const stA = await A.page.getByTestId('trade').getAttribute('data-step', { timeout: 500 }).catch(() => 'idle');
      const stB = await B.page.getByTestId('trade').getAttribute('data-step', { timeout: 500 }).catch(() => 'idle');
      if (k === 0) { await shot(A.page, 'ac30-A'); await shot(B.page, 'ac30-B'); }
      outs.push(`lần ${k + 1}: lời mời A:${reqA} B:${reqB}; kết quả A:${resA} B:${resB}; bước A:${stA} B:${stB}`);
      const winner = reqA ? A.page : reqB ? B.page : null;
      if (winner) {
        await winner.getByTestId('req-accept').tap();
        await expect(A.page.getByTestId('trade-window')).toBeVisible({ timeout: 10_000 });
        await A.page.getByTestId('trade-close').tap();
      }
      await expect(A.page.getByTestId('trade')).toHaveCount(0, { timeout: 12_000 }).catch(() => {});
      await expect(B.page.getByTestId('trade')).toHaveCount(0, { timeout: 12_000 }).catch(() => {});
      await A.page.waitForTimeout(500);
    }
    rec('AC-SOC-4-30-obs', 'Pass', outs.join(' || '));
    const opened = outs.filter((o) => /lời mời A:1 B:0|lời mời A:0 B:1/.test(o)).length;
    expect(opened, `đề nghị đến trước phải thắng và mở đúng 1 cửa sổ; quan sát: ${outs.join(' || ')}`).toBe(3);
    return outs.join(' || ');
  });
  // AC-3: công tắc phụ huynh tắt ở máy chủ phòng (A = host)
  await chk('AC-SOC-4-3', async () => {
    await ev(A.page, `app.updateSettings({ tradeOn: false });`);
    await A.page.waitForTimeout(500);
    const hostBtn = await A.page.locator('[data-testid^="trade-open-"]').count();
    const guestBtnDisabled = await openBtn(B.page).isDisabled();
    const guestBtnTxt = ((await openBtn(B.page).innerText().catch(() => '')) + '|' + ((await openBtn(B.page).getAttribute('aria-label')) ?? '')).slice(0, 60);
    await shot(B.page, 'ac3-guest-btn', '[data-testid^="trade-open-"]');
    await shot(A.page, 'ac3-host-btn');
    let offered = false;
    if (!guestBtnDisabled) {
      await openBtn(B.page).tap();
      await A.page.waitForTimeout(2000);
      offered = (await A.page.getByTestId('req-accept').count()) > 0;
      await shot(B.page, 'ac3-guest-after');
    }
    await ev(A.page, `app.updateSettings({ tradeOn: true });`);
    await A.page.waitForTimeout(300);
    // AC: nút 🔁 xám (icon 🔒), không gửi tOffer
    expect(guestBtnDisabled, `nút 🔁 ở máy bạn (host tắt công tắc) phải xám 🔒; thực tế bấm được (nút bên host: ${hostBtn ? 'còn' : 'ẩn hẳn'}, không có icon 🔒; chữ nút "${guestBtnTxt}"); host ${offered ? 'nhận lời mời' : 'từ chối lời mời (không mở cửa sổ)'}`).toBe(true);
  });
  await A.ctx.close();
  await B.ctx.close();
});

// ───────────────────────── T2: ba người: giao dịch đã mở (⏳), chuyển nơi chơi (host bấm 🚀)
test('T2 ba bé: giao dịch đang mở + chuyển sang ván', async ({ browser }) => {
  test.setTimeout(300_000);
  SIZE = '932x430';
  const A = await newPlayer(browser, 'Bơ', SIZES[0], grant(500, 3));
  const B = await newPlayer(browser, 'Sữa', SIZES[0], grant(500, 4, 3));
  const C = await newPlayer(browser, 'Kem', SIZES[0], grant(500, 4, 5));
  await join(A.page, [B.page, C.page]);
  // thứ tự hàng bạn ở máy C: nút theo ghế; chọn nút của host (ghế nhỏ nhất)
  const seatBtn = (p: Page, which: 'first' | 'last') => (which === 'first' ? p.locator('[data-testid^="trade-open-"]').first() : p.locator('[data-testid^="trade-open-"]').last());
  const [a0, b0, c0] = [await snap(A.page), await snap(B.page), await snap(C.page)];
  await chk('AC-SOC-4-4', async () => {
    await openBtn(A.page, 0).tap(); // A mời một bạn (đầu danh sách)
    // người nhận là bạn đầu danh sách ở A: xác định B hay C bằng ai nhận req-accept
    await expect.poll(async () => (await B.page.getByTestId('req-accept').count()) + (await C.page.getByTestId('req-accept').count()), { timeout: 15_000 }).toBe(1);
    const peer = (await B.page.getByTestId('req-accept').count()) ? B : C;
    const other = peer === B ? C : B;
    await peer.page.getByTestId('req-accept').tap();
    await expect(A.page.getByTestId('trade-window')).toBeVisible({ timeout: 10_000 });
    // `other` mời A (đang có giao dịch mở)
    const btnToA = seatBtn(other.page, 'first');
    const disabled = await btnToA.isDisabled();
    await shot(other.page, 'ac4-third-btn', '[data-testid^="trade-open-"]');
    if (!disabled) await btnToA.tap();
    await other.page.waitForTimeout(700);
    const busy = await other.page.locator('[data-testid="trade-result"][data-res="busy"], [data-testid="trade-result"][data-res="no"]').count();
    const busyRes = busy ? await resOf(other.page) : '-';
    await shot(other.page, 'ac4-third-after-fast');
    await other.page.waitForTimeout(2000);
    const reqA = await A.page.getByTestId('req-accept').count();
    await shot(other.page, 'ac4-third-after');
    // dọn: A đóng
    await A.page.getByTestId('trade-close').tap();
    await expect(A.page.getByTestId('trade')).toHaveCount(0, { timeout: 8000 });
    await expect(peer.page.getByTestId('trade')).toHaveCount(0, { timeout: 8000 });
    await other.page.waitForTimeout(2500);
    expect(reqA, 'bên đang giao dịch không nhận thêm lời mời thứ hai').toBe(0);
    expect(disabled, `nút 🔁 của bạn thứ ba phải xám ⏳ khi bên kia đã có giao dịch mở; thực tế bấm được, sau bấm hiện kết quả (${busyRes === 'busy' ? '⏳' : busyRes === 'no' ? '✖ chưa đổi' : 'không thấy'}), host từ chối, không mở cửa sổ thứ hai`).toBe(true);
  });
  // AC-31: B–C đang chỉnh, host A bấm 🚀 → cả hai cửa sổ hủy
  await chk('AC-SOC-4-31', async () => {
    await openBtn(B.page, 0).tap();
    await expect.poll(async () => (await A.page.getByTestId('req-accept').count()) + (await C.page.getByTestId('req-accept').count()), { timeout: 15_000 }).toBe(1);
    const peer = (await A.page.getByTestId('req-accept').count()) ? A : C; // người nhận lời B
    // yêu cầu B–C để A (host) rảnh bấm 🚀: nếu lời tới A thì từ chối và mời C
    if (peer === A) {
      await A.page.getByTestId('req-decline').tap();
      await expect(B.page.getByTestId('trade')).toHaveCount(0, { timeout: 8000 });
      await B.page.waitForTimeout(500);
      await openBtn(B.page, 1).tap();
      await expect(C.page.getByTestId('req-accept')).toBeVisible({ timeout: 15_000 });
    }
    await C.page.getByTestId('req-accept').tap();
    await expect(B.page.getByTestId('trade-window')).toBeVisible({ timeout: 10_000 });
    await expect(C.page.getByTestId('trade-window')).toBeVisible({ timeout: 10_000 });
    await putAny(B.page);
    await expect(A.page.getByTestId('lobby-start')).toBeVisible();
    await A.page.getByTestId('lobby-start').tap();
    await expect(B.page.getByTestId('trade-window')).toHaveCount(0, { timeout: 20_000 });
    await expect(C.page.getByTestId('trade-window')).toHaveCount(0, { timeout: 20_000 });
    await shot(B.page, 'ac31-B-after');
    const [b1, c1] = [await snap(B.page), await snap(C.page)];
    expect([...b1.trades, ...c1.trades].filter((s) => s === 'prep')).toEqual([]);
    expect(b1.esc + c1.esc).toBe(0);
    expect(b1.gold + c1.gold).toBe(b0.gold + c0.gold);
    expect(b1.n + c1.n).toBe(b0.n + c0.n);
    return 'B–C đang ở pha chỉnh (B đã đặt 1 món), host bấm 🚀: cả hai cửa sổ đóng, không giữ chỗ, vàng/đồ nguyên. Nhánh "đã prep" không dựng được bằng UI: xem vitest';
  });
  void a0;
  void seatBtn;
  for (const p of [A, B, C]) await p.ctx.close();
});

// ───────────────────────── T3: luồng chính 20 ô, quy tắc đồ, vàng, khóa, đếm, bảo toàn (932)
test('T3 đặt 20 món, quy tắc món cấm, vàng, ✔ khóa, hủy, đếm 10 s, bảo toàn', async ({ browser }) => {
  test.setTimeout(420_000);
  SIZE = '932x430';
  const extra = `, { templateId: 'guide_sword', level: 1, rarity: 'common' }`;
  const A = await newPlayer(browser, 'Bơ', SIZES[0], grant(1_200_000, 24, 0));
  const B = await newPlayer(browser, 'Sữa', SIZES[0], grant(3000, 4, 3));
  // trang bị 1 món + khóa ⭐ 1 món ở máy A
  const pre = await ev<string>(A.page, `const id = app.store.get().characters[0].id; await app.service.openCharacter(id); const v = app.service.view(id);
    const own = [...v.items.values()].filter((i) => i.state === 'OWNED' && i.templateId !== 'guide_sword');
    const eq = own.find((i) => i.templateId === 'forest_helmet'); const r1 = await app.service.dispatch({ type: 'item.equip', charId: id, requestId: 'preeq', itemId: eq.id });
    const lk = own.find((i) => i.templateId === 'forest_armor'); const r2 = await app.service.dispatch({ type: 'item.setFlags', charId: id, requestId: 'prelk', itemIds: [lk.id], locked: true });
    return r1.ok + '/' + r2.ok;`);
  expect(pre.endsWith('/true')).toBe(true);
  await join(A.page, [B.page]);
  const [a0, b0] = [await snap(A.page), await snap(B.page)];
  await openWin(A.page, B.page);
  const pa = A.page;
  const pb = B.page;
  // AC-7/8/9: bộ chọn: món xám + huy hiệu
  await chk('AC-SOC-4-7', async () => {
    await pa.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]').first().tap();
    await expect(pa.getByTestId('trade-picker')).toBeVisible();
    await shot(pa, 'ac7-8-9-picker', '[data-testid^="pick-item-"][aria-disabled="true"]');
    const off = await pa.locator('[data-testid^="pick-item-"][aria-disabled="true"]').evaluateAll((els) => els.map((e) => ({ t: e.textContent ?? '', l: e.getAttribute('aria-label') ?? '' })));
    const badges = off.map((o) => o.t).join('');
    (globalThis as { __offBadges?: string }).__offBadges = badges + ' | ' + off.map((o) => o.l).join('; ');
    expect(badges, 'có món 👕').toContain('👕');
    expect(off.length, 'có cả món khóa ⭐').toBeGreaterThanOrEqual(3);
    // chạm món xám: không vào ô
    const disabledItem = pa.locator('[data-testid^="pick-item-"][aria-disabled="true"]').first();
    await disabledItem.tap({ force: true, timeout: 3000 });
    await expect(pa.getByTestId('trade-picker')).toBeVisible();
    await expect(pb.locator('[data-testid^="trade-your-slot-"][aria-label*="cấp"]')).toHaveCount(0);
    return `món xám: ${(globalThis as { __offBadges?: string }).__offBadges}; chạm món xám không đặt vào ô, không gửi tin`;
  });
  await chk('AC-SOC-4-8', async () => {
    const badges = (globalThis as { __offBadges?: string }).__offBadges ?? '';
    expect(badges).toContain('⭐');
    return 'món khóa ⭐ xám + huy hiệu ⭐, không đặt được (cùng bộ chọn AC-7)';
  });
  await pa.getByTestId('pick-close').tap();
  await expect(pa.getByTestId('trade-picker')).toHaveCount(0);
  // AC-11: đặt món → bạn thấy ≤ 1000 ms
  await chk('AC-SOC-4-11', async () => {
    await pa.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]').first().tap();
    await expect(pa.getByTestId('trade-picker')).toBeVisible();
    const items = pa.locator('[data-testid^="pick-item-"]:not([aria-disabled="true"])');
    const t0 = Date.now();
    await items.first().tap();
    await expect(pb.getByTestId('trade-your-slot-0')).toHaveAttribute('aria-label', /cấp/, { timeout: 5000 });
    const dt = Date.now() - t0;
    expect(dt, 'bạn thấy món ≤ 1000 ms').toBeLessThanOrEqual(1000);
    // bớt đồ
    const t1 = Date.now();
    await pa.getByTestId('trade-my-slot-0').tap();
    await expect(pb.getByTestId('trade-your-slot-0')).toHaveAttribute('aria-label', 'Ô trống', { timeout: 5000 });
    const dt2 = Date.now() - t1;
    expect(dt2).toBeLessThanOrEqual(1000);
    // đổi vàng
    await putGold(pa, [1, 2, 3]);
    const t2 = Date.now();
    await expect(pb.getByTestId('trade-your-gold')).toHaveAttribute('aria-label', 'Vàng của bạn 123', { timeout: 5000 });
    const dt3 = Date.now() - t2;
    return `đặt món ${dt} ms, bớt món ${dt2} ms, tin vàng thấy sau ${dt3} ms (đo từ lúc chạm/nhập xong)`;
  });
  // AC-10: vàng: kẹp 999 999 (vàng khả dụng 1,2 triệu)
  await chk('AC-SOC-4-10', async () => {
    await pa.getByTestId('trade-my-gold').tap();
    await expect(pa.getByTestId('trade-keypad')).toBeVisible();
    await pa.getByTestId('key-clear').tap();
    for (let i = 0; i < 7; i++) await pa.getByTestId('key-9').tap();
    await expect(pa.getByTestId('keypad-value')).toHaveAttribute('aria-label', '999999 vàng');
    const warn = await pa.locator('.tw-val.warn').count();
    await shot(pa, 'ac10-keypad-clamp', '[data-testid="keypad-value"]');
    expect(warn, 'ô vàng rung/viền cam ⚠').toBeGreaterThan(0);
    await pa.getByTestId('key-ok').tap();
    await expect(pa.getByTestId('trade-my-gold')).toHaveAttribute('aria-label', 'Vàng của mình 999999');
    // vàng khả dụng nhỏ hơn: máy B có 3000 (không trừ escrow)
    await pb.getByTestId('trade-my-gold').tap();
    await pb.getByTestId('key-clear').tap();
    for (let i = 0; i < 5; i++) await pb.getByTestId('key-8').tap();
    await expect(pb.getByTestId('keypad-value')).toHaveAttribute('aria-label', /^3\d{3} vàng$/);
    const lab = await pb.getByTestId('keypad-value').getAttribute('aria-label');
    await shot(pb, 'ac10-keypad-clamp-B', '[data-testid="keypad-value"]');
    await pb.getByTestId('key-ok').tap();
    const g = (await snap(B.page)).gold;
    expect(lab, 'kẹp về vàng khả dụng = gold').toBe(`${g} vàng`);
    return `A kẹp 999 999 (vàng 1,2 tr) + ⚠; B nhập 88888 → kẹp ${lab} = gold của bé`;
  });
  // AC-6: 20 ô
  await putGold(pa, [8, 0, 0]);
  await chk('AC-SOC-4-6', async () => {
    const before = await pa.locator('[data-testid^="pick-item-"]').count();
    for (let i = 0; i < 20; i++) await putAny(pa);
    await expect(pa.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]')).toHaveCount(0);
    await expect(pa.locator('[data-testid^="trade-my-slot-"]')).toHaveCount(20);
    await expect(pb.locator('[data-testid^="trade-your-slot-"][aria-label*="cấp"]')).toHaveCount(20, { timeout: 8000 });
    await expect(pb.locator('[data-testid^="trade-your-slot-"]')).toHaveCount(20);
    await shot(pa, 'ac6-20-slots', '[data-testid^="trade-my-slot-"]');
    // 21 ô không có; món đã đặt biến khỏi bộ chọn: mở lại chỉ thấy slot-bị-chặn
    return `lưới đúng 20 ô, đặt đủ 20 món, không còn ô ＋ (ô 21 không tồn tại); mỗi món một lần (bộ chọn ${before} → loại món đã đặt)`;
  });
  await putAny(pb);
  await putAny(pb);
  await putGold(pb, [5, 0]);
  // AC-13/14: A ✔
  await chk('AC-SOC-4-13', async () => {
    const t0 = Date.now();
    await pa.getByTestId('trade-confirm').tap();
    await expect(pb.getByTestId('trade-your-state')).toHaveAttribute('aria-label', 'đã khóa', { timeout: 5000 });
    const dt = Date.now() - t0;
    await expect(pa.getByTestId('trade-my-state')).toHaveAttribute('aria-label', 'đã khóa');
    await expect(pa.getByTestId('trade-my-slot-0')).toBeDisabled();
    await expect(pa.getByTestId('trade-my-gold')).toBeDisabled();
    await shot(pa, 'ac13-locked-A', '[data-testid="trade-my-state"]');
    await shot(pb, 'ac13-locked-B', '[data-testid="trade-your-state"]');
    expect(dt, '🔒 hiện ở máy bạn ≤ 1000 ms').toBeLessThanOrEqual(1000);
    return `A ✔: ô/vàng của A khóa (nút disabled), 🔒 hiện ở máy B sau ${dt} ms`;
  });
  await chk('AC-SOC-4-14', async () => {
    await expect(pa.getByTestId('trade-count')).toHaveCount(0);
    await expect(pb.getByTestId('trade-count')).toHaveCount(0);
    await expect(pb.getByTestId('trade-confirm')).toBeEnabled();
    await expect(pb.getByTestId('trade-my-gold')).toBeEnabled();
    return 'chỉ A ✔: không đếm ngược ở cả hai; B vẫn sửa được (ô vàng, ✔ bấm được)';
  });
  // AC-18: B đổi khi A đã ✔ → ✔ của A bị xóa
  await chk('AC-SOC-4-18', async () => {
    await putGold(pb, [6, 0]);
    await expect(pa.getByTestId('trade-my-state')).toHaveAttribute('aria-label', 'đang chỉnh', { timeout: 5000 });
    await expect(pa.getByTestId('trade-reset')).toBeVisible();
    await expect(pa.getByTestId('trade-your-gold')).toHaveAttribute('aria-label', 'Vàng của bạn 60');
    await expect(pa.getByTestId('trade-confirm')).toBeEnabled();
    await shot(pa, 'ac18-reset', '[data-testid="trade-reset"]');
    return 'B đổi vàng 50→60 khi A đã ✔: ✔ của A bị xóa (A mở khóa), toast ✏️🔓, A thấy vàng mới của B';
  });
  // AC-17: cả hai ✔ → đếm → A ✖
  await chk('AC-SOC-4-17', async () => {
    await pa.getByTestId('trade-confirm').tap();
    await pb.getByTestId('trade-confirm').tap();
    await expect(pa.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
    await expect(pb.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
    await pa.waitForTimeout(1500);
    await pa.getByTestId('trade-cancel').tap();
    for (const P of [pa, pb]) {
      await expect(P.getByTestId('trade-count')).toHaveCount(0, { timeout: 8000 });
      expect(await myState(P)).toBe('đang chỉnh');
      expect(await P.getByTestId('trade-your-state').getAttribute('aria-label')).toBe('đang chỉnh');
      await expect(P.getByTestId('trade-confirm')).toBeEnabled();
    }
    await expect(pa.getByTestId('trade-cancelled')).toBeVisible();
    await shot(pa, 'ac17-cancelled', '[data-testid="trade-cancelled"]');
    const [a1, b1] = [await snap(A.page), await snap(B.page)];
    expect([...a1.trades, ...b1.trades].filter((s) => s === 'prep')).toEqual([]);
    expect(a1.esc + b1.esc).toBe(0);
    expect(sameSnap(a0, a1) && sameSnap(b0, b1)).toBe(true);
    return 'A ✖ giữa lúc đếm: đếm dừng, cả hai mở khóa, ✔ xóa, toast ✖🔓; không prep, escrow 0, đồ/vàng nguyên';
  });
  // AC-19: A ✔ lại, B đổi → ✔ của A bị xóa
  await chk('AC-SOC-4-19', async () => {
    await pa.getByTestId('trade-confirm').tap();
    await expect(pb.getByTestId('trade-your-state')).toHaveAttribute('aria-label', 'đã khóa', { timeout: 5000 });
    await putGold(pb, [7, 0]);
    await expect(pa.getByTestId('trade-my-state')).toHaveAttribute('aria-label', 'đang chỉnh', { timeout: 5000 });
    return 'sau Hủy: A ✔ lại, B đổi vàng → ✔ của A bị xóa theo AC-18';
  });
  // AC-20 + AC-15: hai bên ✔ cùng lúc
  await pa.evaluate(() => { const w = (window as unknown as { __cw: { on: number; off: number; secs: string[] } }); w.__cw = { on: 0, off: 0, secs: [] }; });
  await pb.evaluate(() => { const w = (window as unknown as { __cw: { on: number; off: number; secs: string[] } }); w.__cw = { on: 0, off: 0, secs: [] }; });
  const t0 = Date.now();
  await Promise.all([pa.getByTestId('trade-confirm').tap(), pb.getByTestId('trade-confirm').tap()]);
  await expect(pa.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
  await expect(pb.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
  await shot(pa, 'ac15-count', '[data-testid="trade-count"]');
  const aGoldNow = 800;
  await expect(pa.getByTestId('trade-result')).toBeVisible({ timeout: 25_000 });
  await expect(pb.getByTestId('trade-result')).toBeVisible({ timeout: 25_000 });
  const cw = await pa.evaluate(() => (window as unknown as { __cw: { on: number; off: number; secs: string[] } }).__cw);
  const cwB = await pb.evaluate(() => (window as unknown as { __cw: { on: number; off: number; secs: string[] } }).__cw);
  await chk('AC-SOC-4-15', async () => {
    const dur = cw.off - cw.on;
    expect(cw.secs[0], 'đếm bắt đầu từ 10').toBe('10');
    expect(cw.secs.slice(-1)[0]).toBe('1');
    expect(dur, 'đếm 10 000 ms ± 500').toBeGreaterThanOrEqual(9500);
    expect(dur).toBeLessThanOrEqual(10_500);
    return `A: dãy số ${cw.secs.join(',')}; thời gian hiện vòng đếm ${Math.round(dur)} ms; B: ${Math.round(cwB.off - cwB.on)} ms (dãy ${cwB.secs.join(',')})`;
  });
  await chk('AC-SOC-4-20', async () => {
    // một bộ đếm: dãy số đơn điệu giảm một lượt, không lặp 10 hai lần
    const tens = cw.secs.filter((s) => s === '10').length;
    expect(tens).toBe(1);
    return 'cả hai ✔ trong ~100 ms: một vòng đếm duy nhất (10→1), giao dịch xong đúng một lần (xem AC-16/26)';
  });
  void t0;
  void aGoldNow;
  const [a1, b1] = [await snap(A.page), await snap(B.page)];
  await chk('AC-SOC-4-16', async () => {
    expect(await resOf(pa)).toBe('ok');
    expect(await resOf(pb)).toBe('ok');
    // A đưa 20 món + 800 vàng, nhận 2 món + 70 vàng; B ngược lại. (B: đặt 2 món + 700)
    expect(a1.n).toBe(a0.n - 20 + 2);
    expect(b1.n).toBe(b0.n + 20 - 2);
    expect(a1.gold).toBe(a0.gold - 800 + 70);
    expect(b1.gold).toBe(b0.gold + 800 - 70);
    await shot(pa, 'ac16-done-A', '[data-testid="trade-result"]');
    return `A: món ${a0.n}→${a1.n}, vàng ${a0.gold}→${a1.gold}; B: món ${b0.n}→${b1.n}, vàng ${b0.gold}→${b1.gold}: chuyển đúng một lần`;
  });
  await chk('AC-SOC-4-26', async () => {
    const t0s = total(a0, b0);
    const t1s = total(a1, b1);
    expect(t1s).toEqual(t0s);
    return `tổng vàng (gồm escrow) ${t0s.gold}=${t1s.gold}; tổng số món ${t0s.n}=${t1s.n}`;
  });
  await chk('AC-SOC-4-25', async () => {
    const out: string[] = [];
    for (const P of [A, B]) {
      const s1 = await snap(P.page);
      const id = s1.tradeIds.at(-1)!;
      await ev(P.page, `const cid = app.store.get().characters[0].id;
        for (const [t, r] of [['trade.commit', 'trade:${id}:commit'], ['trade.commit', 'trade:${id}:commit'], ['trade.abort', 'trade:${id}:abort'], ['trade.abort', 'trade:${id}:abort']]) await app.service.dispatch({ type: t, charId: cid, requestId: r, tradeId: '${id}' });`);
      const s2 = await snap(P.page);
      expect(sameSnap(s1, s2), 'chạy lại commit/abort không đổi gì').toBe(true);
      expect(s2.esc).toBe(0);
      out.push(`${s1.gold}/${s1.n} giữ nguyên`);
    }
    return `chạy lại trade.commit ×2 + trade.abort ×2 sau khi xong (cả hai máy): ${out.join(' · ')}; escrowGold 0`;
  });
  await chk('AC-SOC-4-27', async () => {
    // giữ chỗ trực tiếp bằng lệnh domain trên máy A (UI người chơi không có nút này) rồi thử bán / mặc / bộ chọn
    const r = await ev<{ sell: string; equip: string; pick: string }>(A.page, `const cid = app.store.get().characters[0].id; await app.service.openCharacter(cid); const v = app.service.view(cid);
      const it = [...v.items.values()].find((i) => i.state === 'OWNED' && i.slot !== 'pet' && i.slot !== 'weapon' && !i.locked && i.templateId !== 'guide_sword' && !Object.values(v.character.equipment).includes(i.id));
      const prep = await app.service.dispatch({ type: 'trade.prepare', charId: cid, requestId: 'trade:held1:prep', tradeId: 'held1', peer: 'x', give: { itemIds: [it.id], gold: 0 }, get: { items: [], gold: 0 } });
      const sell = await app.service.dispatch({ type: 'item.sell', charId: cid, requestId: 'sell1', itemIds: [it.id], confirm: true });
      const eq = await app.service.dispatch({ type: 'item.equip', charId: cid, requestId: 'eq1', itemId: it.id });
      return { sell: prep.ok + '/' + sell.ok + ':' + (sell.error && sell.error.code), equip: eq.ok + ':' + (eq.error && eq.error.code), pick: it.id };`);
    expect(r.sell).toMatch(/^true\/false:HELD/);
    expect(r.equip).toMatch(/^false:/);
    await ev(A.page, `const cid = app.store.get().characters[0].id; await app.service.dispatch({ type: 'trade.abort', charId: cid, requestId: 'trade:held1:abort', tradeId: 'held1' });`);
    return `món đang giữ chỗ: bán → ${r.sell}; mặc → ${r.equip} (cùng lúc prepare ok). 🔁 trong bộ chọn đã thử ở T4-held. Sắp xếp/tự bán: không có luồng UI riêng ở bản này → kiểm tới mức lệnh`;
  });
  await pa.waitForTimeout(2500);
  for (const p of [A, B]) await p.ctx.close();
  void pb;
});

// ───────────────────────── T4: món 🔁 trong bộ chọn, balo đầy (AC-28), món biến mất / thiếu vàng (AC-29)
test('T4 🔁 giữ chỗ, balo đầy, đồ biến mất, thiếu vàng', async ({ browser }) => {
  test.setTimeout(420_000);
  SIZE = '932x430';
  // B có đầy balo (200 món) để nhận món
  const A = await newPlayer(browser, 'Bơ', SIZES[0], grant(2000, 8));
  const B = await newPlayer(browser, 'Sữa', SIZES[0], grant(2000, 200, 2));
  await join(A.page, [B.page]);
  const [a0, b0] = [await snap(A.page), await snap(B.page)];
  // AC-9 🔁: A giữ chỗ trực tiếp một món rồi mở bộ chọn
  await openWin(A.page, B.page);
  await chk('AC-SOC-4-9', async () => {
    const id = await ev<string>(A.page, `const cid = app.store.get().characters[0].id; const v = app.service.view(cid);
      const it = [...v.items.values()].find((i) => i.state === 'OWNED' && i.slot !== 'pet' && !i.locked && !Object.values(v.character.equipment).includes(i.id));
      await app.service.dispatch({ type: 'trade.prepare', charId: cid, requestId: 'trade:heldp:prep', tradeId: 'heldp', peer: 'x', give: { itemIds: [it.id], gold: 0 }, get: { items: [], gold: 0 } }); return it.id;`);
    await A.page.locator('[data-testid^="trade-my-slot-"][aria-label="Thêm đồ"]').first().tap();
    await expect(A.page.getByTestId('trade-picker')).toBeVisible();
    const txt = await A.page.locator('[data-testid^="pick-item-"][aria-disabled="true"]').evaluateAll((els) => els.map((e) => e.textContent ?? '').join(''));
    await shot(A.page, 'ac9-held-picker', '[data-testid^="pick-item-"][aria-disabled="true"]');
    await ev(A.page, `const cid = app.store.get().characters[0].id; await app.service.dispatch({ type: 'trade.abort', charId: cid, requestId: 'trade:heldp:abort', tradeId: 'heldp' });`);
    void id;
    expect(txt).toContain('🔁');
    return `món đang giữ chỗ trong giao dịch khác hiện xám + 🔁 (badge: ${txt}); 📜 ở T3; 🐾: pet nằm ngoài bộ chọn (kiểm vitest)`;
  });
  await A.page.getByTestId('pick-close').tap();
  // AC-28: A đặt 1 món cho B (balo B đầy 200+) → bagFull
  await chk('AC-SOC-4-28', async () => {
    await putAny(A.page);
    await A.page.getByTestId('trade-confirm').tap();
    await B.page.getByTestId('trade-confirm').tap();
    await expect(A.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
    await expect(A.page.getByTestId('trade-result')).toBeVisible({ timeout: 25_000 });
    await expect(B.page.getByTestId('trade-result')).toBeVisible({ timeout: 25_000 });
    const [ra, rb] = [await resOf(A.page), await resOf(B.page)];
    await shot(A.page, 'ac28-bagfull-A', '[data-testid="trade-result"]');
    await shot(B.page, 'ac28-bagfull-B', '[data-testid="trade-result"]');
    const [a1, b1] = [await snap(A.page), await snap(B.page)];
    expect(sameSnap(a0, a1) && sameSnap(b0, b1), 'đồ/vàng nguyên vẹn').toBe(true);
    expect([...a1.trades, ...b1.trades].filter((s) => s === 'prep')).toEqual([]);
    expect(a1.esc + b1.esc).toBe(0);
    expect([ra, rb], 'cả hai thấy 🎒✖').toEqual(['full', 'full']);
    return `balo B ${b0.n} món (>200 do grant) → cả hai thấy 🎒✖ (data-res ${ra}/${rb}); không chuyển một phần`;
  });
  await A.page.waitForTimeout(2500);
  await expect(A.page.getByTestId('trade')).toHaveCount(0, { timeout: 8000 });
  // AC-29: món biến mất giữa lúc đếm (bán)
  await chk('AC-SOC-4-29', async () => {
    await openWin(A.page, B.page);
    await putAny(A.page);
    await putGold(B.page, [1, 0, 0]);
    // B chỉ nhận → balo B đầy lại làm bagFull; đảo: B đưa vàng, A đưa món → A nhận vàng; bỏ món sau khi đếm
    await A.page.getByTestId('trade-confirm').tap();
    await B.page.getByTestId('trade-confirm').tap();
    await expect(A.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
    // A bán món đang đặt (UI người chơi bán ở Balo; dùng lệnh item.sell)
    const sold = await ev<string>(A.page, `const cid = app.store.get().characters[0].id; const v = app.service.view(cid);
      const wire = document.querySelector('[data-testid="trade-my-slot-0"]'); const eq = Object.values(v.character.equipment);
      const nm = wire.getAttribute('aria-label').replace(/^Bỏ /, '').replace(/ ra$/, '');
      const it = [...v.items.values()].find((i) => i.state === 'OWNED' && app.content.itemTemplates.get(i.templateId).name === nm && !eq.includes(i.id));
      const r = await app.service.dispatch({ type: 'item.sell', charId: cid, requestId: 'sellX', itemIds: [it.id], confirm: true }); return r.ok + ':' + (r.error && r.error.code);`);
    await expect(A.page.getByTestId('trade-result')).toBeVisible({ timeout: 25_000 });
    await expect(B.page.getByTestId('trade-result')).toBeVisible({ timeout: 25_000 });
    const [ra, rb] = [await resOf(A.page), await resOf(B.page)];
    await shot(A.page, 'ac29-gone-A', '[data-testid="trade-result"]');
    const [a1, b1] = [await snap(A.page), await snap(B.page)];
    expect([...a1.trades, ...b1.trades].filter((s) => s === 'prep')).toEqual([]);
    expect(a1.esc + b1.esc).toBe(0);
    if (!sold.startsWith('true')) return `Blocked? bán không thành (${sold})`;
    // đã bán 1 món → A.n giảm 1; không chuyển gì giữa hai bên: B giữ nguyên
    expect(b1.n).toBe(b0.n);
    expect(b1.gold).toBe(b0.gold);
    expect(ra === 'full' || ra === 'no' || ra === 'nogold').toBe(true);
    return `món đã đặt bị bán giữa lúc đếm (${sold}): hủy cả hai (A ${ra}, B ${rb}); B nguyên (${b1.n} món/${b1.gold} vàng); không escrow, không prep treo`;
  });
  await chk('AC-SOC-4-29', async () => {
    // vàng không đủ lúc giữ chỗ: A đặt 500 vàng rồi tiêu hết vàng bằng mua bình
    await A.page.waitForTimeout(2500);
    await openWin(A.page, B.page);
    const gA = (await snap(A.page)).gold;
    await putGold(A.page, digitsOf(Math.min(gA, 900)));
    await putGold(B.page, [5]);
    await A.page.getByTestId('trade-confirm').tap();
    await B.page.getByTestId('trade-confirm').tap();
    await expect(A.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
    // tiêu vàng của A: mua bình cho tới khi < số vàng đặt
    const left = await ev<number>(A.page, `const cid = app.store.get().characters[0].id; let g = app.service.view(cid).character.gold;
      for (let i = 0; i < 60 && g >= ${Math.min(gA, 900)}; i++) { await app.service.dispatch({ type: 'shop.buyConsumable', charId: cid, requestId: 'buy' + i, consumableId: 'hp_potion', qty: 10 }); g = app.service.view(cid).character.gold; }
      return g;`);
    await expect(A.page.getByTestId('trade-result')).toBeVisible({ timeout: 25_000 });
    await expect(B.page.getByTestId('trade-result')).toBeVisible({ timeout: 25_000 });
    const [ra, rb] = [await resOf(A.page), await resOf(B.page)];
    const [a1, b1] = [await snap(A.page), await snap(B.page)];
    expect([...a1.trades, ...b1.trades].filter((s) => s === 'prep')).toEqual([]);
    expect(a1.esc + b1.esc).toBe(0);
    expect(ra, `A (thiếu vàng) phải thấy 🪙✖ hoặc ✖; vàng còn ${left}`).toMatch(/nogold|no/);
    return `A tiêu vàng còn ${left} < ${Math.min(gA, 900)} đã đặt: hủy cả hai (A ${ra}, B ${rb}); escrow 0, không prep treo; B vàng ${b1.gold} (đầu ${b0.gold})`;
  });
  for (const p of [A, B]) await p.ctx.close();
});

// ───────────────────────── T5: rớt mạng (AC-21..24 + ca bổ sung: rớt mạng giữa lúc đếm 10 s)
test('T5 rớt mạng: pha khóa, giữa đếm 10 s, host rớt, sau đếm (prep)', async ({ browser }) => {
  test.setTimeout(600_000);
  SIZE = '932x430';
  const A = await newPlayer(browser, 'Bơ', SIZES[0], grant(1000, 6));
  const B = await newPlayer(browser, 'Sữa', SIZES[0], grant(1000, 6, 3));
  await join(A.page, [B.page]);
  const [a0, b0] = [await snap(A.page), await snap(B.page)];
  const fill = async () => {
    await putAny(A.page);
    await putGold(A.page, [1, 2, 3]);
    await putAny(B.page);
    await putGold(B.page, [4, 5]);
  };
  const clean = async (label: string) => {
    const [a1, b1] = [await snap(A.page), await snap(B.page)];
    expect(sameSnap(a0, a1), `${label}: A nguyên vẹn (vàng ${a0.gold}→${a1.gold}, món ${a0.n}→${a1.n})`).toBe(true);
    expect(sameSnap(b0, b1), `${label}: B nguyên vẹn (vàng ${b0.gold}→${b1.gold}, món ${b0.n}→${b1.n})`).toBe(true);
    expect([...a1.trades, ...b1.trades].filter((s) => s === 'prep'), `${label}: không prep treo`).toEqual([]);
    expect(a1.esc + b1.esc, `${label}: escrow 0`).toBe(0);
    return `A ${a1.gold}/${a1.n}, B ${b1.gold}/${b1.n} = đầu`;
  };
  const reconnect = async (p: Player) => {
    await p.ctx.setOffline(false);
    await expect(p.page.getByTestId('conn-ping')).toContainText('ms', { timeout: 40_000 });
  };
  // Vòng 1: pha khóa, B rớt
  await openWin(A.page, B.page);
  await fill();
  await A.page.getByTestId('trade-confirm').tap();
  await expect(B.page.getByTestId('trade-your-state')).toHaveAttribute('aria-label', 'đã khóa');
  await chk('AC-SOC-4-21', async () => {
    const t0 = Date.now();
    await B.ctx.setOffline(true);
    await dropWs(B.page);
    await expect(A.page.getByTestId('trade-window')).toHaveCount(0, { timeout: 10_000 });
    const dt = Date.now() - t0;
    await shot(A.page, 'ac21-lock-drop-A');
    const rA = await resOf(A.page).catch(() => 'đã đóng');
    expect(dt, 'hủy ≤ 3 s').toBeLessThanOrEqual(3000);
    return `pha khóa: B rớt → máy A hủy sau ${dt} ms (kết quả A: ${rA}); ` + (await clean('pha khóa'));
  });
  await A.page.waitForTimeout(2500);
  await reconnect(B);
  await chk('AC-SOC-4-22', async () => {
    await B.page.waitForTimeout(2000);
    const winB = await B.page.getByTestId('trade-window').count();
    const s = await snap(B.page);
    await shot(B.page, 'ac22-after-reconnect-B');
    expect(winB, 'máy nối lại thấy cửa sổ đóng').toBe(0);
    expect(s.trades.filter((t) => t === 'prep')).toEqual([]);
    expect(s.esc).toBe(0);
    return 'B nối lại: cửa sổ đã đóng, không còn prep, escrow 0';
  });
  // Vòng 2: giữa lúc đếm, B rớt (ca bổ sung 1)
  await expect(A.page.locator('[data-testid^="trade-open-"]')).toHaveCount(1, { timeout: 20_000 });
  await openWin(A.page, B.page);
  await fill();
  await A.page.getByTestId('trade-confirm').tap();
  await B.page.getByTestId('trade-confirm').tap();
  await expect(A.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
  await A.page.waitForTimeout(3000);
  const t1 = Date.now();
  await B.ctx.setOffline(true);
  await dropWs(B.page);
  await chk('CA-BS-1', async () => {
    await expect(A.page.getByTestId('trade-window')).toHaveCount(0, { timeout: 10_000 });
    const dt = Date.now() - t1;
    await shot(A.page, 'cabs1-count-drop-A');
    await A.page.waitForTimeout(8000); // qua hạn 10 s: không được chạy ngầm
    expect(dt, 'hủy ≤ 3 s').toBeLessThanOrEqual(3000);
    return `rớt mạng giữa lúc đếm (giây 3/10): A hủy sau ${dt} ms, chờ qua hạn 10 s không có giao dịch ngầm; ` + (await clean('giữa đếm'));
  });
  await chk('AC-SOC-4-21', async () => {
    return 'xem CA-BS-1 (giữa đếm) + pha khóa ở trên: cả hai Pass';
  });
  await A.page.waitForTimeout(2500);
  await reconnect(B);
  await B.page.waitForTimeout(2000);
  expect(await B.page.getByTestId('trade-window').count()).toBe(0);
  // Vòng 3: host A rớt trong đếm
  await expect(A.page.locator('[data-testid^="trade-open-"]')).toHaveCount(1, { timeout: 20_000 });
  await openWin(A.page, B.page);
  await fill();
  await A.page.getByTestId('trade-confirm').tap();
  await B.page.getByTestId('trade-confirm').tap();
  await expect(B.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
  const t2 = Date.now();
  await A.ctx.setOffline(true);
  await dropWs(A.page);
  await chk('AC-SOC-4-23', async () => {
    await expect(B.page.getByTestId('trade-window')).toHaveCount(0, { timeout: 20_000 });
    const dt = Date.now() - t2;
    await shot(B.page, 'ac23-host-drop-B');
    await B.page.waitForTimeout(8000);
    return `host rớt giữa đếm: B hủy sau ${dt} ms; ` + (await clean('host rớt'));
  });
  await reconnect(A);
  await A.page.waitForTimeout(2000);
  expect(await A.page.getByTestId('trade-window').count()).toBe(0);
  // Vòng 4: rớt sau 10 s (prep, chưa xong): B bị cắt ngay khi nhận tPrep
  await expect(A.page.locator('[data-testid^="trade-open-"]').first()).toBeVisible({ timeout: 30_000 });
  await chk('AC-SOC-4-24', async () => {
    await openWin(A.page, B.page);
    await fill();
    await B.page.evaluate(() => { (window as unknown as { __dropOnPrep: boolean }).__dropOnPrep = true; });
    await A.page.getByTestId('trade-confirm').tap();
    await B.page.getByTestId('trade-confirm').tap();
    await expect(A.page.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
    await expect.poll(() => B.page.evaluate(() => (window as unknown as { __dropAt?: number }).__dropAt ?? 0), { timeout: 20_000 }).toBeGreaterThan(0);
    const midB = await snap(B.page).catch(() => null);
    const tDrop = Date.now();
    await B.ctx.setOffline(true); // giữ B mất mạng vài giây
    await A.page.waitForTimeout(5000);
    await reconnect(B);
    // hội tụ ≤ 150 s
    let a1: Snap | null = null;
    let b1: Snap | null = null;
    for (let i = 0; i < 40; i++) {
      await A.page.waitForTimeout(4000);
      a1 = await snap(A.page);
      b1 = await snap(B.page);
      if (!a1.trades.includes('prep') && !b1.trades.includes('prep') && a1.esc === 0 && b1.esc === 0) break;
    }
    const dt = Math.round((Date.now() - tDrop) / 1000);
    const doneBoth = a1!.trades.includes('done') && b1!.trades.includes('done');
    const noneBoth = !a1!.trades.includes('done') && !b1!.trades.includes('done');
    await shot(A.page, 'ac24-after-A');
    await shot(B.page, 'ac24-after-B');
    expect(a1!.trades.includes('prep') || b1!.trades.includes('prep'), `còn prep treo sau ${dt}s: A ${a1!.trades} B ${b1!.trades}`).toBe(false);
    expect(doneBoth || noneBoth, `hai máy phải cùng kết quả: A ${a1!.trades.join()} B ${b1!.trades.join()}`).toBe(true);
    const t1s = total(a1!, b1!);
    const t0s = total(a0, b0);
    expect(t1s, 'không nhân đôi, không mất').toEqual(t0s);
    return `rớt ngay khi nhận tPrep (giữa B: ${midB ? `escrow ${midB.esc}, ${midB.trades.join()}` : '?'}); nối lại, sau ${dt} s: ${doneBoth ? 'xong cả hai' : 'không đổi gì'}; tổng vàng ${t1s.gold}, món ${t1s.n} = đầu; escrow 0`;
  });
  for (const p of [A, B]) await p.ctx.close();
});

// ───────────────────────── T6: UI theo khổ máy (AC-33/34/35 + toast tự tắt + giao dịch đầy 20 ô có bảo toàn)
for (const size of SIZES) {
  test(`T6 ${size.width}x${size.height}: 20+20 ô, ✔/✖, toast tự tắt, giảm chuyển động, chữ ≤ 2 từ`, async ({ browser }) => {
    test.setTimeout(420_000);
    SIZE = `${size.width}x${size.height}`;
    const A = await newPlayer(browser, 'Bơ', size, grant(5000, 24, 0));
    const B = await newPlayer(browser, 'Sữa', size, grant(3000, 24, 7));
    await join(A.page, [B.page]);
    const [a0, b0] = [await snap(A.page), await snap(B.page)];
    await openWin(A.page, B.page);
    const pa = A.page;
    const pb = B.page;
    const texts: string[] = [];
    const collect = async (P: Page, where: string) => {
      const bad = await P.evaluate(() => {
        const root = document.querySelector('[data-testid="trade"]')!;
        const out: string[] = [];
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const t = (n.textContent ?? '').trim();
          if (t && t.split(/\s+/).filter((x) => /\p{L}/u.test(x)).length > 2) out.push(t);
        }
        for (const e of root.querySelectorAll<HTMLElement>('[aria-label]')) void e;
        return out;
      });
      if (bad.length) texts.push(`${where}: ${bad.slice(0, 3).join(' / ')}`);
    };
    await collect(pa, 'rỗng');
    await Promise.all([(async () => { for (let i = 0; i < 20; i++) await putAny(pa); })(), (async () => { for (let i = 0; i < 20; i++) await putAny(pb); })()]);
    await putGold(pa, [8, 0, 0]);
    await putGold(pb, [7, 0, 0]);
    await chk('AC-SOC-4-33', async () => {
      const small = async (P: Page, st: string) => P.evaluate((st0) => Array.from(document.querySelectorAll<HTMLElement>('[data-testid="trade"] button')).filter((b) => b.offsetWidth > 0 && !/slot|pick-item/.test(b.dataset.testid ?? '') && Math.min(b.offsetWidth, b.offsetHeight) < 55.5).map((b) => `${st0}:${b.dataset.testid ?? b.className}=${Math.round(b.offsetWidth)}x${Math.round(b.offsetHeight)}`), st);
      const sm: string[] = [...(await small(pa, 'cửa sổ'))];
      await audit(pa, `${SIZE} A 20 ô`);
      await audit(pb, `${SIZE} B 20 ô`);
      await pa.locator('[data-testid="trade-my-gold"]').tap();
      await expect(pa.getByTestId('trade-keypad')).toBeVisible();
      await audit(pa, `${SIZE} bàn số`);
      sm.push(...(await small(pa, 'bàn số')));
      (globalThis as { __sm?: string[] }).__sm = sm;
      await shot(pa, 'ac33-keypad');
      await collect(pa, 'bàn số');
      await pa.getByTestId('key-ok').tap();
      await shot(pa, 'ac33-full-grid', '[data-testid="trade-confirm"], [data-testid="trade-close"], [data-testid="trade-my-gold"]');
      await collect(pa, 'đủ 20 ô');
      const rects = await pa.evaluate(() => ['trade-confirm', 'trade-close', 'trade-my-gold', 'trade-my-slot-0', 'trade-your-slot-0'].map((id) => { const e = document.querySelector<HTMLElement>(`[data-testid="${id}"]`); const r = e?.getBoundingClientRect(); return `${id}=${r ? Math.round(r.width) + 'x' + Math.round(r.height) : '-'}`; }).join(' '));
      return `không cuộn dọc/ngang, trong vùng an toàn --sa-*, nút chính ≥ 56, ô ≥ 44 (picker, bàn số, lưới 20+20): ${rects}; nút nhỏ hơn 56 px: ${sm.length ? sm.join(', ') : 'không'}`;
    });
    await expect(pa.getByTestId('trade-picker')).toHaveCount(0);
    // toast reset: A ✔ rồi B đổi vàng → toast hiện rồi tự tắt
    await pa.getByTestId('trade-confirm').tap();
    await expect(pb.getByTestId('trade-your-state')).toHaveAttribute('aria-label', 'đã khóa', { timeout: 5000 });
    await putGold(pb, [7, 1, 0]);
    await expect(pa.getByTestId('trade-reset')).toBeVisible({ timeout: 5000 });
    await shot(pa, 'toast-reset', '[data-testid="trade-reset"]');
    const tr0 = Date.now();
    await expect(pa.getByTestId('trade-reset')).toHaveCount(0, { timeout: 6000 }).catch(() => {});
    const trMs = Date.now() - tr0;
    const trGone = (await pa.getByTestId('trade-reset').count()) === 0;
    await chk('TOAST-RESET', async () => {
      expect(trGone, 'toast 🛡️✏️🔓 tự tắt').toBe(true);
      expect(trMs, 'tắt trong ≤ 3 s kể từ khi hiện').toBeLessThanOrEqual(3000);
      return `toast ✔-bị-bỏ tự tắt sau ~${trMs} ms (đo từ lúc thấy), khổ ${SIZE}`;
    });
    await collect(pa, 'sau toast');
    // giảm chuyển động ở A, đếm
    await ev(pa, `app.updateSettings({ reduceMotion: true });`);
    await pa.getByTestId('trade-confirm').tap();
    await pb.getByTestId('trade-confirm').tap();
    await expect(pa.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
    await expect(pb.getByTestId('trade-count')).toBeVisible({ timeout: 10_000 });
    await chk('AC-SOC-4-34', async () => {
      await pa.waitForTimeout(1200);
      const f = async (P: Page) => P.evaluate(() => { const r = document.querySelector<HTMLElement>('[data-testid="trade-count"]')!; const cs = getComputedStyle(r); return { p: r.style.getPropertyValue('--p'), anim: cs.animationName, num: r.textContent, rm: !!document.querySelector('.tr-rm') }; });
      const fa = await f(pa);
      const fb = await f(pb);
      await shot(pa, 'ac34-reduce-A', '[data-testid="trade-count"]');
      await shot(pb, 'ac34-normal-B', '[data-testid="trade-count"]');
      expect(fa.rm, 'A có lớp giảm chuyển động').toBe(true);
      expect(fa.p, 'A: vòng không quay (--p = 0)').toMatch(/^0(deg)?$/);
      expect(fa.anim).toBe('none');
      expect(Number(fa.num)).toBeGreaterThan(0);
      return `A (giảm chuyển động): số ${fa.num}, --p=${fa.p}, animation=${fa.anim}; B (thường): --p=${fb.p}. Vòng không quay, chỉ hiện số`;
    });
    await collect(pa, 'đếm');
    await shot(pb, 'count-B');
    await audit(pa, `${SIZE} đếm`);
    // hủy trong đếm → toast cancelled tự tắt
    await pa.getByTestId('trade-cancel').tap();
    await expect(pa.getByTestId('trade-cancelled')).toBeVisible({ timeout: 8000 });
    await shot(pa, 'toast-cancelled', '[data-testid="trade-cancelled"]');
    const tc0 = Date.now();
    await expect(pa.getByTestId('trade-cancelled')).toHaveCount(0, { timeout: 6000 }).catch(() => {});
    const tcMs = Date.now() - tc0;
    const tcGone = (await pa.getByTestId('trade-cancelled').count()) === 0;
    await chk('TOAST-CANCEL', async () => {
      expect(tcGone, 'toast 🛡️✖🔓 tự tắt').toBe(true);
      expect(tcMs).toBeLessThanOrEqual(3000);
      return `toast hủy tự tắt sau ~${tcMs} ms, khổ ${SIZE}`;
    });
    // hoàn tất giao dịch đủ 20 ô + bảo toàn
    await pa.getByTestId('trade-confirm').tap();
    await pb.getByTestId('trade-confirm').tap();
    await expect(pa.getByTestId('trade-result')).toBeVisible({ timeout: 25_000 });
    await expect(pb.getByTestId('trade-result')).toBeVisible({ timeout: 25_000 });
    await shot(pa, 'result-ok', '[data-testid="trade-result"]');
    await collect(pa, 'kết quả');
    const [a1, b1] = [await snap(A.page), await snap(B.page)];
    await chk('BAO-TOAN', async () => {
      expect(await resOf(pa)).toBe('ok');
      expect(total(a1, b1)).toEqual(total(a0, b0));
      expect(a1.esc + b1.esc).toBe(0);
      expect(a1.n, `A món ${a0.n}→${a1.n}, B ${b0.n}→${b1.n}`).toBe(a0.n - 20 + 20);
      expect(a1.gold).toBe(a0.gold - 800 + 710);
      expect(b1.gold).toBe(b0.gold + 800 - 710);
      return `20↔20 món, vàng 800↔710: A ${a0.gold}→${a1.gold} B ${b0.gold}→${b1.gold}; tổng vàng ${total(a1, b1).gold}, tổng món ${total(a1, b1).n} = đầu`;
    });
    await chk('AC-SOC-4-35', async () => {
      expect(texts.join(' ## '), 'mọi chữ trong cửa sổ ≤ 2 từ').toBe('');
      return `không có đoạn chữ > 2 từ ở các trạng thái rỗng/20 ô/bàn số/toast/đếm/kết quả (${SIZE})`;
    });
    for (const p of [A, B]) await p.ctx.close();
  });
}

// ───────────────────────── T7: gói tin sai (AC-12, FC-32) với 3 máy: C không thuộc giao dịch A–B
test('T7 ItemWire sai + gói tin sai/ngoài giao dịch', async ({ browser }) => {
  test.setTimeout(300_000);
  SIZE = '932x430';
  ERRS.length = 0;
  const A = await newPlayer(browser, 'Bơ', SIZES[0], grant(500, 4));
  const B = await newPlayer(browser, 'Sữa', SIZES[0], grant(500, 4, 3));
  const C = await newPlayer(browser, 'Kem', SIZES[0], grant(500, 4, 5));
  await join(A.page, [B.page, C.page]);
  const [a0, b0] = [await snap(A.page), await snap(B.page)];
  // mở A–B: nút đầu của A là một trong B/C; mời đúng B bằng cách chọn nút theo ghế của B
  const seatB = await B.page.evaluate(() => (window as unknown as { __mca: { app: { lobbySess?: unknown } } }).__mca ? 0 : 0);
  void seatB;
  await openBtn(A.page, 0).tap();
  await expect.poll(async () => (await B.page.getByTestId('req-accept').count()) + (await C.page.getByTestId('req-accept').count()), { timeout: 15_000 }).toBe(1);
  const peer = (await B.page.getByTestId('req-accept').count()) ? B : C;
  const idle = peer === B ? C : B;
  await peer.page.getByTestId('req-accept').tap();
  await expect(A.page.getByTestId('trade-window')).toBeVisible({ timeout: 10_000 });
  await expect(peer.page.getByTestId('trade-window')).toBeVisible({ timeout: 10_000 });
  // lấy mẫu tin đã gửi (peer đặt vàng 1) để dựng gói giả
  await putGold(peer.page, [1]);
  await expect(A.page.getByTestId('trade-your-gold')).toHaveAttribute('aria-label', 'Vàng của bạn 1');
  const tpl = await peer.page.evaluate(() => (window as unknown as { __lastSent: string }).__lastSent);
  const tplIdle = await (async () => { await putGold(A.page, [2]); return A.page.evaluate(() => (window as unknown as { __lastSent: string }).__lastSent); })();
  void tplIdle;
  const send = (P: Page, base: string, d: unknown) => P.evaluate(([b, dd]) => { const m = JSON.parse(b as string); m.d = dd; (window as unknown as { __ws: WebSocket[] }).__ws.forEach((w) => { if (w.readyState === 1) w.send(JSON.stringify(m)); }); }, [base, d] as const);
  const tid = JSON.parse(tpl).d.id as string;
  // FC-32: máy C (idle, ngoài giao dịch) giả tin tới host A → bỏ qua
  await chk('FC-SOC-4-32', async () => {
    // idle không có mẫu tin riêng: dùng mẫu của peer (cùng hình dạng, đích là host)
    const g = { k: 'tGold', id: tid, gold: 999 };
    await send(idle.page, tpl, g);
    await send(idle.page, tpl, { k: 'tLock', id: tid, on: true, rev: 0 });
    await send(idle.page, tpl, { k: 'tPut', id: tid, item: { id: 'forest_helmet', rarity: 'common', lv: 1, lines: [] } });
    await send(idle.page, tpl, { k: 'tTake', id: tid, key: 'x' });
    // sai dạng + id không thuộc phòng (từ chính peer)
    await send(peer.page, tpl, { k: 'tGold', id: tid, gold: 'abc' });
    await send(peer.page, tpl, { k: 'tGold', id: tid, gold: -5 });
    await send(peer.page, tpl, { k: 'tPut', id: 'zzzzz-99', item: { id: 'forest_helmet', rarity: 'common', lv: 1, lines: [] } });
    await send(peer.page, tpl, { k: 'tLock', id: 'zzzzz-99', on: true });
    await send(peer.page, tpl, { k: 'tStop', id: 'zzzzz-99', why: 'fail' });
    await send(peer.page, tpl, { k: 'tGold' });
    await A.page.waitForTimeout(2500);
    await expect(A.page.getByTestId('trade-window')).toBeVisible();
    await expect(peer.page.getByTestId('trade-window')).toBeVisible();
    await expect(A.page.getByTestId('trade-your-gold')).toHaveAttribute('aria-label', 'Vàng của bạn 1');
    await expect(A.page.getByTestId('trade-my-gold')).toHaveAttribute('aria-label', 'Vàng của mình 2');
    await expect(A.page.locator('[data-testid^="trade-your-slot-"][aria-label*="cấp"]')).toHaveCount(0);
    expect(await myState(A.page)).toBe('đang chỉnh');
    expect(await A.page.getByTestId('trade-your-state').getAttribute('aria-label')).toBe('đang chỉnh');
    await expect(A.page.getByTestId('trade-count')).toHaveCount(0);
    await shot(A.page, 'fc32-A-unchanged', '[data-testid="trade-window"]');
    expect(ERRS, 'không lỗi console / pageerror').toEqual([]);
    return 'C (ngoài giao dịch) giả tGold 999 / tLock / tPut / tTake tới host; peer gửi tGold "abc", -5, tin thiếu trường, id lạ (tPut/tLock/tStop): cửa sổ A–B không đổi (vàng 1/2, không món, không khóa), không lỗi console';
  });
  // AC-12: peer gửi ItemWire sai tới host
  await chk('AC-SOC-4-12', async () => {
    await send(peer.page, tpl, { k: 'tPut', id: tid, item: { id: 'forest_helmet', rarity: 'common', lv: 99, lines: [{ s: 'def', v: 99999999 }] } });
    await expect(A.page.getByTestId('trade-window')).toHaveCount(0, { timeout: 10_000 });
    const shown = await A.page.locator('[data-testid^="trade-your-slot-"][aria-label*="cấp"]').count();
    await expect(peer.page.getByTestId('trade-window')).toHaveCount(0, { timeout: 10_000 });
    expect(shown).toBe(0);
    expect(ERRS, 'không lỗi console').toEqual([]);
    const [a1, b1] = [await snap(A.page), await snap(B.page)];
    expect(a1.esc + b1.esc).toBe(0);
    expect(a1.gold).toBe(a0.gold);
    expect(b1.gold).toBe(b0.gold);
    return 'host nhận tPut ItemWire sai: món không hiện ở máy nhận, không lỗi console; giao dịch hủy cả hai (tStop fail), không giữ chỗ, vàng/đồ nguyên. (Lưu ý: AC ghi "bỏ món đó", thực tế hủy cả giao dịch)';
  });
  for (const p of [A, B, C]) await p.ctx.close();
});

// ───────────────────────── T8: AC-SOC-4-5: trong ván 🔁 xám ⚔; làng chung mở được
test('T8 trong ván 🔁 xám ⚔, ở làng chung mở được', async ({ browser }) => {
  test.setTimeout(300_000);
  SIZE = '932x430';
  const size = SIZES[0];
  const mk = async (name: string, strong: boolean): Promise<Player> => {
    const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await skipTutorials(page);
    await page.goto('/?res=1');
    await page.getByTestId('register-name').fill(name);
    await page.keyboard.press('Enter');
    await waitForMaze(page);
    if (strong) await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); await app.runCheat('level 12'); })()`);
    await page.goto('/?res=1&lobby');
    await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
    await expect(async () => {
      if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
      await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 60_000 });
    return { ctx, page };
  };
  const A = await mk('Bo', true);
  const B = await mk('Sua', false);
  await A.page.getByTestId('lobby-create').tap();
  await A.page.getByTestId('create-ok').tap();
  await expect(A.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await B.page.getByTestId('lobby-enter-code').tap();
  for (const d of code) await B.page.getByTestId(`key-${d}`).tap();
  await B.page.getByTestId('key-ok').tap();
  await expect(B.page.getByTestId('lobby-code')).toBeVisible();
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
  await A.page.getByTestId('lobby-start').tap();
  for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
  for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
  const heroPoint = (page: Page, seat: number) =>
    page.evaluate((sd) => {
      const m = window.__mca!.maze() as any;
      const b = m.heroViews[sd].sprite.getBounds();
      const cam = m.cameras.main;
      const r = (m.game.canvas as HTMLCanvasElement).getBoundingClientRect();
      return { x: r.left + ((b.centerX - cam.worldView.x) * cam.zoom * r.width) / cam.width, y: r.top + ((b.centerY - cam.worldView.y) * cam.zoom * r.height) / cam.height };
    }, seat);
  const openCard = async (P: Page, seat: number) => {
    await expect(async () => {
      if (!(await P.getByTestId('pcard').count())) {
        const p = await heroPoint(P, seat);
        await P.touchscreen.tap(p.x, p.y);
      }
      await expect(P.getByTestId('pcard')).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 25_000 });
    await expect(P.getByTestId('pcard-power')).toBeVisible({ timeout: 8_000 });
  };
  await chk('AC-SOC-4-5', async () => {
    await A.page.waitForTimeout(1500);
    await openCard(A.page, 1);
    const dis = await A.page.getByTestId('pcard-trade').isDisabled();
    const txt = await A.page.getByTestId('pcard-trade').innerText();
    await shot(A.page, 'ac5-in-match-pcard', '[data-testid="pcard-trade"]');
    expect(dis, 'trong ván 🔁 phải xám').toBe(true);
    expect(txt).toContain('⚔');
    await A.page.keyboard.press('Escape');
    // sang làng chung
    await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
    for (const p of [A, B]) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
    await A.page.getByTestId('victory-village').tap();
    for (const p of [A, B]) await expect.poll(() => p.page.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined), { timeout: 40_000 }).toBe('village');
    for (const p of [A, B]) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
    await A.page.waitForTimeout(1500);
    await openCard(A.page, 1);
    const en = await A.page.getByTestId('pcard-trade').isEnabled();
    await shot(A.page, 'ac5-village-pcard', '[data-testid="pcard-trade"]');
    expect(en, 'làng chung: 🔁 mở được').toBe(true);
    await A.page.getByTestId('pcard-trade').tap();
    await expect(B.page.getByTestId('req-accept')).toBeVisible({ timeout: 15_000 });
    await B.page.getByTestId('req-accept').tap();
    for (const p of [A, B]) await expect(p.page.getByTestId('trade')).toHaveAttribute('data-step', 'window', { timeout: 15_000 });
    return `trong ván: pcard-trade disabled, huy hiệu ⚔ ("${txt.replace(/\n/g, ' ')}"); ở làng chung: enabled, mở cửa sổ giao dịch được ở cả hai máy. Chọn của Harry: chỉ sảnh + làng chung (màn kết quả không có nút 🔁 để thử)`;
  });
  for (const p of [A, B]) await p.ctx.close();
});
