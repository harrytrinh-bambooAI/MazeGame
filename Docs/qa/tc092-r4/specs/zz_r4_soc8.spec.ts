// K-251228-SOC-8 đợt A (QA Anna): nghiệm thu LAN xã hội AC-SOC-1/2/3/8 trên relay cục bộ trong tiến trình (KHÔNG relay Fly).
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5346/lan RELAY_PORT=5346 PW_PORT=5345 SOC8_SIZE=932x430 npx playwright test --project=chromium --workers=1 tests/e2e/soc8_a.spec.ts -g "<tên>"
// Ảnh + log: Docs/qa/soc8/ev/. Không sửa code sản phẩm.
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5346);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5346/lan');
import { appendFileSync, mkdirSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

const EV = process.env['R4_OUT'] ?? 'Docs/qa/tc092-r4/ev';
mkdirSync(EV, { recursive: true });
const [W, H] = (process.env['SOC8_SIZE'] ?? '932x430').split('x').map(Number) as [number, number];
const LOG = `${EV}/log-${W}x${H}.txt`;
const log = (s: string) => appendFileSync(LOG, `${new Date().toISOString().slice(11, 19)} ${s}\n`);
type P = { ctx: BrowserContext; page: Page; name: string };
const MAIN7 = ['MQ01-01', 'MQ01-02', 'MQ01-03', 'MQ01-04', 'MQ02-01', 'MQ02-02', 'MQ02-03'];
const startRelay = () => startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
const levelId = (p: Page) => p.evaluate(() => window.__mca!.maze()?.world.level.id as string | undefined);
const heroCount = (p: Page) => p.evaluate(() => window.__mca!.maze()?.world.heroes.length ?? 0);
const noScroll = async (p: Page) => expect(await p.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
const shot = (p: Page, n: string) => p.screenshot({ path: `${EV}/${n}-${W}x${H}.png` });

const WS_HOOK = (stripAll: boolean) => `(() => {
  const W = window; W.__ws = []; W.__wss = []; W.__errs = [];
  addEventListener('error', (e) => W.__errs.push(String(e.message) + ' @ ' + String((e.error && e.error.stack) || '').split('\\n').slice(0, 4).join(' | ')));
  const rec = (dir, raw) => { try { const j = JSON.parse(raw); W.__ws.push({ dir, t: Date.now(), tt: j.t, k: j.d && j.d.k, raw }); } catch (e) {} };
  W.__seen = {}; W.__lvl = null; W.__mazeAt = null;
  const poll = () => { const m = W.__mca && W.__mca.maze && W.__mca.maze(); if (m && m.heroViews && m.world) { if (W.__lvl !== m.world.level.id) { W.__lvl = m.world.level.id; W.__seen = {}; W.__mazeAt = Date.now(); } m.heroViews.forEach((v, i) => { if (!(i in W.__seen) && v && v.sprite && v.sprite.visible) W.__seen[i] = Date.now(); }); } requestAnimationFrame(poll); };
  poll();
  const O = W.WebSocket;
  W.WebSocket = new Proxy(O, { construct(t, a) { const ws = new t(...a); W.__wss.push(ws); ws.addEventListener('message', (e) => typeof e.data === 'string' && rec('in', e.data)); return ws; } });
  const send = O.prototype.send;
  O.prototype.send = function (data) {
    if (typeof data === 'string') {
      ${stripAll ? `try { const j = JSON.parse(data); if (j && j.d && j.d.k === 'hello' && Array.isArray(j.d.f)) { j.d.f = []; data = JSON.stringify(j); } } catch (e) {}` : ''}
      rec('out', data);
    }
    return send.call(this, data);
  };
})()`;

async function lobbyOf(browser: Browser, name: string, o: { strong?: boolean; done?: number; old?: boolean; hide?: boolean; equip?: boolean; cls?: string } = {}): Promise<P> {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: W < 1000, hasTouch: W < 1000 });
  const page = await ctx.newPage();
  await page.addInitScript(WS_HOOK(!!o.old));
  await skipTutorials(page);
  await page.goto('/?res=1');
  if (o.cls) await page.locator('.class-card', { hasText: o.cls }).click();
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  const xong = MAIN7.slice(0, o.done ?? 0).map((id) => `await app.runCheat('xong ${id}');`).join(' ');
  if (o.strong || o.done || o.equip) await page.evaluate(`(async () => { const app = window.__mca.app; app.updateSettings({ cheats: true }); await app.runCheat('movung'); ${o.strong || o.done ? "await app.runCheat('level 12');" : ''} ${o.equip ? "await app.runCheat('doxin'); await app.equipBest();" : ''} ${xong} })()`);
  if (o.equip) await page.waitForTimeout(800);
  await page.goto('/?res=1&lobby');
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await expect(async () => {
    if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
    await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 60_000 });
  if (o.hide) await page.getByTestId('lobby-hidename').click(); // 🙈 — chỉ có trong phòng
  return { ctx, page, name };
}
const tapAny = (p: Page, id: string) => (W < 1000 ? p.getByTestId(id).tap() : p.getByTestId(id).click());
async function joinCode(p: Page, code: string) {
  await tapAny(p, 'lobby-enter-code');
  for (const d of code) await tapAny(p, `key-${d}`);
  await tapAny(p, 'key-ok');
  await expect(p.getByTestId('lobby-code')).toBeVisible();
}
/** A tạo phòng, rest vào, (tuỳ) chọn chế độ rồi start. Trả mã phòng; `t0` = giờ test lúc bấm start. */
async function startTeam(A: P, rest: P[], mode?: 'story' | 'free', pre?: () => Promise<void>): Promise<{ code: string; t0: number }> {
  await tapAny(A.page, 'lobby-create');
  await tapAny(A.page, 'create-ok');
  await expect(A.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  for (const p of rest) await joinCode(p.page, code);
  await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
  if (mode === 'story') {
    await tapAny(A.page, 'lobby-mode-story');
    await expect(A.page.getByTestId('lobby-story-target')).toBeVisible({ timeout: 15_000 });
  }
  if (pre) await pre();
  const t0 = Date.now();
  await tapAny(A.page, 'lobby-start');
  for (const p of [A, ...rest]) await p.page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
  for (const p of [A, ...rest]) await p.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
  return { code, t0 };
}
const posOf = (p: Page, seat: number) => p.evaluate((s) => { const h = window.__mca!.maze()!.world.heroes[s]!; return { x: h.pos.x, y: h.pos.y }; }, seat);
const clsOf = (p: Page) => p.evaluate(() => window.__mca!.app.character!.classId as string);
const frames = (p: Page, dir: string, k: string) => p.evaluate(([d, kk]) => (window as any).__ws.filter((x: any) => x.dir === d && x.k === kk).map((x: any) => ({ t: x.t, raw: x.raw })), [dir, k]);

/** 1-1/1-2/1-3: hai máy cùng vào một màn; hình bạn hiện ≤ 1000 ms sau `start`; đúng nghề; vị trí bạn lệch host ≤ 1 ô (64 px) sau khi đứng yên 1 s. */
export async function seeEachOther(A: P, B: P, tag: string, levelRe: RegExp) {
  const la = await levelId(A.page);
  const lb = await levelId(B.page);
  expect(la).toBe(lb);
  expect(la, 'màn').toMatch(levelRe);
  const out = await frames(A.page, 'out', 'start');
  const inn = await frames(B.page, 'in', 'start');
  const tA0 = out.length ? Math.min(...out.map((x: any) => x.t)) : NaN; // host gửi tin start
  const tB0 = inn.length ? Math.min(...inn.map((x: any) => x.t)) : NaN;
  const seenA = await A.page.evaluate(() => (window as any).__seen);
  const seenB = await B.page.evaluate(() => (window as any).__seen);
  const mazeA = await A.page.evaluate(() => (window as any).__mazeAt as number);
  const mazeB = await B.page.evaluate(() => (window as any).__mazeAt as number);
  const dA = seenA['1'] - tA0; // A (host) thấy B
  const dB = seenB['0'] - tB0; // B thấy A
  log(`${tag} level=${la} · A thấy B ${dA} ms sau start (maze dựng sau ${mazeA - tA0} ms) · B thấy A ${dB} ms sau start (maze dựng sau ${mazeB - tB0} ms)`);
  await A.page.waitForTimeout(1500); // đứng yên 1 s (không bấm phím)
  const pA = await posOf(A.page, 1); // B theo A (host)
  const pB = await posOf(B.page, 1); // B tự thấy mình (client)
  const qA = await posOf(A.page, 0);
  const qB = await posOf(B.page, 0); // A theo B
  const dB1 = Math.hypot(pA.x - pB.x, pA.y - pB.y);
  const dA0 = Math.hypot(qA.x - qB.x, qA.y - qB.y);
  const clsB = await clsOf(B.page);
  const profB = await A.page.evaluate(() => (window.__mca!.app as any).party.info.profiles[1]?.cls);
  const clsA = await clsOf(A.page);
  const profA = await B.page.evaluate(() => (window.__mca!.app as any).party.info.profiles[0]?.cls);
  log(`${tag} lệch vị trí B host↔B máy B = ${dB1.toFixed(1)} px; A host↔A máy B = ${dA0.toFixed(1)} px (1 ô = 64); nghề B ${clsB}/${profB}, A ${clsA}/${profA}`);
  expect(dA, 'A thấy B ≤ 1000 ms').toBeLessThanOrEqual(1000);
  expect(dB, 'B thấy A ≤ 1000 ms').toBeLessThanOrEqual(1000);
  expect(dB1).toBeLessThanOrEqual(64);
  expect(dA0).toBeLessThanOrEqual(64);
  expect(profB).toBe(clsB);
  expect(profA).toBe(clsA);
  expect((await A.page.evaluate(() => (window as any).__errs)).length + (await B.page.evaluate(() => (window as any).__errs)).length, 'lỗi console').toBe(0);
  await noScroll(A.page);
  await noScroll(B.page);
  await shot(A.page, `${tag}-A`);
  await shot(B.page, `${tag}-B`);
}

for (const _ of [0]) {
  test.describe(`${W}x${H}`, () => {
    test.use({ viewport: { width: W, height: H }, hasTouch: W < 1000, isMobile: W < 1000 });

    const inv = (p: Page) => p.locator('[data-testid^="party-invite-"]');
    const tapEl = (l: ReturnType<Page['locator']>) => (W < 1000 ? l.tap() : l.click());
    const closeAll = async (ps: P[]) => { for (const x of ps) await x.ctx.close(); };


    test('AC-1-5 timing: C ✔ → mọi máy thấy 3 hình (3 lần đo, ghi mốc từng bước)', async ({ browser }) => {
      test.setTimeout(480_000);
      for (let run = 1; run <= 3; run++) {
        const relay = await startRelay();
        const A = await lobbyOf(browser, 'Bo', { strong: true });
        const B = await lobbyOf(browser, 'Sua', { cls: 'Xạ thủ' });
        const C = await lobbyOf(browser, 'Kem', { cls: 'Pháp sư' });
        const { code } = await startTeam(A, [B], 'free');
        await joinCode(C.page, code);
        await expect(inv(A.page)).toHaveCount(1, { timeout: 30_000 });
        await A.page.waitForTimeout(3000);
        await tapEl(inv(A.page));
        await expect(C.page.getByTestId('req-invite')).toBeVisible({ timeout: 5_000 });
        for (const x of [A, B, C]) await x.page.evaluate(() => { const w = window as any; w.__h3 = null; w.__hl3 = null; const f = () => { const m = w.__mca.maze(); if (m && m.world.heroes.length === 3) { w.__hl3 ??= Date.now(); if (w.__h3 === null && m.heroViews.every((v: any) => v.sprite.visible)) w.__h3 = Date.now(); } requestAnimationFrame(f); }; f(); });
        for (const x of [A, B, C]) await x.page.evaluate(() => { const w = window as any; w.__tx = []; w.__t2first = null; w.__t2ok = null; let last = ''; const f = () => { const m = w.__mca.maze(); const v = m && m.heroViews && m.heroViews[2]; if (v && v.sprite) { const k = v.sprite.texture.key + '|' + (v.sprite.visible ? 'V' : 'h'); if (k !== last) { last = k; w.__tx.push([Date.now(), k]); } if (v.sprite.visible) { w.__t2first ??= Date.now(); if (/^mage_/.test(v.sprite.texture.key)) w.__t2ok ??= Date.now(); } } requestAnimationFrame(f); }; f(); });
        const load = (await import('node:os')).loadavg()[0]!.toFixed(1);
        await C.page.evaluate(() => { (window as any).__tapAt = null; addEventListener('pointerdown', () => ((window as any).__tapAt ??= Date.now()), true); });
        await tapEl(C.page.getByTestId('req-accept'));
        const tTap = (await C.page.evaluate(() => (window as any).__tapAt)) as number;
        for (const x of [A, B, C]) await expect.poll(() => heroCount(x.page), { timeout: 40_000 }).toBe(3);
        await A.page.waitForTimeout(800);
        const g = async (x: P, k: string) => (await x.page.evaluate((kk) => (window as any)[kk] as number | null, k));
        const invAns = (await frames(A.page, 'in', 'invAns')).map((f: any) => f.t).pop() as number;
        const startOut = (await frames(A.page, 'out', 'start')).map((f: any) => f.t).filter((t: number) => t >= tTap - 50).sort()[0] as number | undefined;
        const cMaze = await C.page.evaluate(() => (window as any).__mazeAt as number);
        log(`ac15 lần ${run} (load ${load}): tap✔→invAns tới A ${invAns - tTap} ms; →A gửi start ${startOut ? startOut - tTap : 'n/a'} ms; →C dựng maze ${cMaze - tTap} ms; heroes=3 trên A/B/C ${(await g(A, '__hl3'))! - tTap}/${(await g(B, '__hl3'))! - tTap}/${(await g(C, '__hl3'))! - tTap} ms; mọi sprite hiện A/B/C ${(await g(A, '__h3'))! - tTap}/${(await g(B, '__h3'))! - tTap}/${(await g(C, '__h3'))! - tTap} ms`);
        for (const x of [A, B, C]) { const r = await x.page.evaluate(() => { const w = window as any; return { first: w.__t2first, ok: w.__t2ok, tx: w.__tx }; }); log(`r4 lần ${run} máy ${x.name}: hình bé C thấy lần đầu ${r.first ? r.first - tTap : 'n/a'} ms; đúng nghề (mage_*) ${r.ok ? r.ok - tTap : 'n/a'} ms; tạm sai nghề = ${r.first && r.ok ? r.ok - r.first : 'n/a'} ms; chuỗi texture ${JSON.stringify((r.tx || []).map((a: any) => [a[0] - tTap, a[1]]))}`); if (r.first && r.ok) expect.soft(r.ok - r.first, 'hình tạm sai nghề ≤ 1000 ms').toBeLessThanOrEqual(1000); }
        log(`ac15 lần ${run} lỗi console: A=${JSON.stringify(await A.page.evaluate(() => (window as any).__errs))} B=${JSON.stringify(await B.page.evaluate(() => (window as any).__errs))} C=${JSON.stringify(await C.page.evaluate(() => (window as any).__errs))}`);
        await closeAll([A, B, C]);
        await relay.close();
      }
    });

  });
}
