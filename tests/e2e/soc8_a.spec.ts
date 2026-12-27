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

const EV = 'Docs/qa/soc8/ev';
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
async function seeEachOther(A: P, B: P, tag: string, levelRe: RegExp) {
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

    const closeAll = async (ps: P[]) => { for (const x of ps) await x.ctx.close(); };

    test('AC-1-3 tự do', async ({ browser }) => {
      test.setTimeout(240_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', { strong: true });
      const B = await lobbyOf(browser, 'Sua', { cls: 'Xạ thủ' });
      await startTeam(A, [B], 'free');
      await seeEachOther(A, B, 'ac13-free', /^gen:/);
      await closeAll([A, B]);
      await relay.close();
    });

    test('AC-1-1 nhiệm vụ cốt truyện', async ({ browser }) => {
      test.setTimeout(240_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', { strong: true });
      const B = await lobbyOf(browser, 'Sua', { strong: true, cls: 'Pháp sư' });
      await startTeam(A, [B], 'story');
      await seeEachOther(A, B, 'ac11-story', /\|s=MQ01-01$/);
      await closeAll([A, B]);
      await relay.close();
    });

    test('AC-1-2 boss', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', { done: 7 });
      const B = await lobbyOf(browser, 'Sua', { done: 7, cls: 'Xạ thủ' });
      await startTeam(A, [B], 'story');
      await seeEachOther(A, B, 'ac12-boss', /^boss:forest\|s=MQ02-04/);
      // mẫu đòn boss theo số người đang có: ghi số người + boss id để so với hôm nay
      const info = await A.page.evaluate(() => { const w = window.__mca!.maze()!.world as any; return { heroes: w.heroes.length, boss: w.boss?.constructor?.name ?? null, hp: w.boss?.maxHp ?? null }; });
      log(`ac12-boss boss=${JSON.stringify(info)}`);
      await closeAll([A, B]);
      await relay.close();
    });

    // ---------- thẻ thông tin (AC-SOC-2-*) ----------
    const heroPoint = (page: Page, seat: number, dx = 0) =>
      page.evaluate(([sd, d]) => {
        const m = window.__mca!.maze() as any;
        const b = m.heroViews[sd].sprite.getBounds();
        const cam = m.cameras.main;
        const r = (m.game.canvas as HTMLCanvasElement).getBoundingClientRect();
        return { x: r.left + ((b.centerX - cam.worldView.x) * cam.zoom * r.width) / cam.width + (d as number), y: r.top + ((b.centerY - cam.worldView.y) * cam.zoom * r.height) / cam.height, w: (b.width * cam.zoom * r.width) / cam.width };
      }, [seat, dx] as const);
    const tapAt = async (page: Page, x: number, y: number) => (W < 1000 ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
    const cardOpen = (p: Page) => p.getByTestId('pcard').count();
    /** Quan sát: dãy data-state của thẻ kèm giờ (Date.now) — cho đo ≤ 500 ms sau iCard và vòng xoay ⏳. */
    const watchCard = (p: Page) => p.evaluate(() => {
      const w = window as any;
      w.__cs = [];
      const f = () => { const c = document.querySelector('[data-testid=pcard]'); const st = c ? c.getAttribute('data-state') : null; const pw = c && c.querySelector('[data-testid=pcard-power]') ? 'full' : st; if (w.__cs.length === 0 || w.__cs[w.__cs.length - 1].s !== pw) w.__cs.push({ s: pw, t: Date.now() }); requestAnimationFrame(f); };
      f();
    });
    const csOf = (p: Page) => p.evaluate(() => (window as any).__cs as { s: string | null; t: number }[]);

    async function trio(browser: Browser, o: { hideB?: boolean } = {}) {
      const A = await lobbyOf(browser, 'Bo', { strong: true });
      const B = await lobbyOf(browser, 'Sua', { equip: true, cls: 'Xạ thủ', hide: o.hideB });
      const C = await lobbyOf(browser, 'Kem', { cls: 'Pháp sư' });
      await startTeam(A, [B, C], 'free');
      await A.page.waitForTimeout(1500);
      return [A, B, C] as const;
    }

    test('AC-2-1/2-2/2-4/2-6/2-7/FC-2-9: thẻ ở mê cung tự do', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay();
      const [A, B, C] = await trio(browser);
      await watchCard(A.page);
      // --- 2-1: chạm B → thẻ ---
      const pt = await heroPoint(A.page, 1);
      log(`ac21 vùng sprite B rộng ${pt.w.toFixed(0)} px trang`);
      await expect(async () => {
        if (!(await cardOpen(A.page))) { const q = await heroPoint(A.page, 1); await tapAt(A.page, q.x, q.y); }
        await expect(A.page.getByTestId('pcard-power')).toBeVisible({ timeout: 2500 });
      }).toPass({ timeout: 25_000 });
      const cs = await csOf(A.page);
      const asks = await frames(A.page, 'out', 'iAsk');
      const cards = await frames(A.page, 'in', 'iCard');
      const tCardIn = cards[0]?.t ?? NaN;
      const tFull = cs.find((x) => x.s === 'full')?.t ?? NaN;
      log(`ac21 dãy trạng thái thẻ: ${cs.map((x) => `${x.s}`).join('>')} · iAsk gửi ${asks.length} · iCard nhận t=${tCardIn} · thẻ đủ t=${tFull} → ${tFull - tCardIn} ms sau iCard`);
      expect(tFull - tCardIn, 'thẻ hiện ≤ 500 ms sau iCard').toBeLessThanOrEqual(500);
      expect(cs.some((x) => x.s === 'loading')).toBe(true);
      await shot(A.page, 'ac21-card-free');
      // --- 2-2: đủ nội dung + khớp bản lưu ---
      const truth = await B.page.evaluate(async () => {
        const mod = '/src/party/infoCard.ts';
        const { buildInfoCard } = await import(/* @vite-ignore */ mod);
        const app = window.__mca!.app as any;
        const v = app.service.view(app.store.get().charId);
        const c = buildInfoCard(app.content, v.character, v.items, false);
        return { n: c.n, lv: c.lv, pw: c.pw, eq: c.eq.length, st: c.st, cls: c.cls, eqFull: c.eq };
      });
      const num = (x: string | null) => Number((x ?? '').replace(/\D/g, ''));
      await expect(A.page.getByTestId('pcard-item')).toHaveCount(truth.eq);
      await expect(A.page.getByTestId('pcard-empty')).toHaveCount(10 - truth.eq);
      await expect(A.page.getByTestId('pcard-name')).toHaveText(truth.n);
      expect(num(await A.page.getByTestId('pcard-power').textContent())).toBe(truth.pw);
      const sts = (await A.page.getByTestId('pcard-stats').locator('li b').allTextContents()).map(num);
      log(`ac22 truth lv=${truth.lv} pw=${truth.pw} eq=${truth.eq} cls=${truth.cls} st(hp,mana,atk,def,spd)=${[truth.st.hp, truth.st.mana, truth.st.atk, truth.st.def, truth.st.speed].map((v: number) => Math.round(v))} · thẻ: ${sts}`);
      expect(sts[0]).toBe(Math.round(truth.st.hp));
      expect(sts[1]).toBe(Math.round(truth.st.mana));
      expect(sts[2]).toBe(Math.round(truth.st.atk));
      expect(sts[3]).toBe(Math.round(truth.st.def));
      expect(sts[4]).toBe(Math.round(truth.st.speed));
      expect(await A.page.getByTestId('pcard').innerText()).toContain(String(truth.lv));
      // So từng món: số cấp nhỏ + độ hiếm trên thẻ ↔ bản lưu của B
      const cellsCard = await A.page.getByTestId('pcard-item').evaluateAll((els) => els.map((e) => ((e as HTMLElement).innerText + '|' + (e as HTMLElement).className).replace(/\s+/g, ' ')));
      log(`ac22 ô đồ trên thẻ: ${JSON.stringify(cellsCard)}`);
      // --- 2-4: tập khóa gói iCard ---
      const c = JSON.parse(cards[0]!.raw).d.c;
      const same = JSON.stringify(c.eq) === JSON.stringify(truth.eqFull);
      log(`ac22 iCard.eq (nhận) == buildInfoCard.eq của B (bản lưu của B), từng món id/độ hiếm/cấp/dòng: ${same} (${c.eq.length} món: ${c.eq.map((e: any) => `${e.id}/${e.rarity}/L${e.lv}`).join(', ')})`);
      expect(same).toBe(true);
      const topKeys = Object.keys(c).sort();
      const eqKeys = [...new Set(c.eq.flatMap((e: any) => Object.keys(e)))].sort();
      log(`ac24 khóa gói iCard: ${topKeys.join(',')} · khóa ItemWire: ${eqKeys.join(',')}`);
      expect(topKeys.every((k) => ['n', 'cls', 'g', 'lv', 'pw', 'st', 'eq'].includes(k))).toBe(true);
      expect(JSON.stringify(c)).not.toMatch(/gold|bag|balo|flag|pet|real|vang/i);
      // --- game chạy phía sau (không dừng sim) và không che nút hành động chính ---
      const t0 = await A.page.evaluate(() => window.__mca!.maze()!.world.time);
      await A.page.waitForTimeout(700);
      const t1 = await A.page.evaluate(() => window.__mca!.maze()!.world.time);
      log(`ac21 sim chạy khi thẻ mở: world.time ${t0}→${t1}`);
      expect(t1).toBeGreaterThan(t0 + 300);
      const rects = await A.page.evaluate(() => {
        const c = document.querySelector('[data-testid=pcard]')!.getBoundingClientRect();
        const btns = [...document.querySelectorAll('button, .tj-zone, [data-hud]')].filter((b) => !document.querySelector('[data-testid=pcard]')!.contains(b)).map((b) => { const r = b.getBoundingClientRect(); return { id: (b as HTMLElement).dataset['testid'] ?? (b as HTMLElement).className, hit: r.width > 0 && r.height > 0 && !(r.right < c.left || r.left > c.right || r.bottom < c.top || r.top > c.bottom) }; });
        return btns.filter((b) => b.hit).map((b) => b.id);
      });
      log(`ac21 DOM nút/vùng chạm bị thẻ phủ: ${JSON.stringify(rects)}`);
      await noScroll(A.page);
      // --- FC-2-9: hỏi dồn ---
      await A.page.getByTestId('pcard-close').click();
      await A.page.waitForTimeout(2200);
      const before = (await frames(A.page, 'in', 'iCard')).length;
      await A.page.evaluate(() => { const s = (window.__mca!.app as any).party.session; s.sendApp({ k: 'iAsk' }, s.room.party[1]); s.sendApp({ k: 'iAsk' }, s.room.party[1]); s.sendApp({ k: 'iAsk' }, s.room.party[1]); });
      await A.page.waitForTimeout(1500);
      const after = (await frames(A.page, 'in', 'iCard')).length;
      log(`fc29 3 iAsk liên tiếp → iCard nhận thêm ${after - before}`);
      expect(after - before).toBe(1);
      // --- 2-6: B đổi trang bị lúc thẻ đang mở ---
      await A.page.waitForTimeout(2200);
      await expect(async () => {
        if (!(await cardOpen(A.page))) { const q = await heroPoint(A.page, 1); await tapAt(A.page, q.x, q.y); }
        await expect(A.page.getByTestId('pcard-power')).toBeVisible({ timeout: 2500 });
      }).toPass({ timeout: 25_000 });
      const n0 = await A.page.getByTestId('pcard-item').count();
      const errs0 = (await A.page.evaluate(() => (window as any).__errs)).length;
      await B.page.evaluate(`(async () => { const app = window.__mca.app; await app.cmd('item.unequip', { slot: 'weapon' }); await app.cmd('item.unequip', { slot: 'armor' }); })()`);
      const nB = await B.page.evaluate(() => { const app = window.__mca!.app as any; const v = app.service.view(app.store.get().charId); return Object.values(v.character.equipment).filter(Boolean).length; });
      await A.page.waitForTimeout(2500);
      const n1 = await A.page.getByTestId('pcard-item').count();
      log(`ac26 thẻ mở: ô đồ trước ${n0}, sau khi B đổi (B mặc ${nB}) và chờ 2,5 s: ${n1}`);
      expect(nB, 'B thật sự đã đổi đồ').toBeLessThan(n0);
      expect(n1, 'thẻ không tự cập nhật').toBe(n0);
      await A.page.getByTestId('pcard-close').click();
      await A.page.waitForTimeout(2200);
      await expect(async () => {
        if (!(await cardOpen(A.page))) { const q = await heroPoint(A.page, 1); await tapAt(A.page, q.x, q.y); }
        await expect(A.page.getByTestId('pcard-power')).toBeVisible({ timeout: 2500 });
      }).toPass({ timeout: 25_000 });
      const n2 = await A.page.getByTestId('pcard-item').count();
      log(`ac26 chạm lại → ô đồ ${n2} (B mặc ${nB})`);
      expect(n2).toBe(nB);
      expect((await A.page.evaluate(() => (window as any).__errs)).length - errs0).toBe(0);
      await A.page.getByTestId('pcard-close').click();
      await closeAll([A, B, C]);
      await relay.close();
    });

    test('AC-2-3: bạn bật 🙈 ẩn tên → thẻ chỉ icon nghề, gói iCard không có tên', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', { strong: true });
      const B = await lobbyOf(browser, 'Sua', { cls: 'Xạ thủ', hide: true });
      await startTeam(A, [B], 'free');
      await A.page.waitForTimeout(1500);
      await expect(async () => {
        if (!(await cardOpen(A.page))) { const q = await heroPoint(A.page, 1); await tapAt(A.page, q.x, q.y); }
        await expect(A.page.getByTestId('pcard-power')).toBeVisible({ timeout: 2500 });
      }).toPass({ timeout: 25_000 });
      const cards = await frames(A.page, 'in', 'iCard');
      const c = JSON.parse(cards[0]!.raw).d.c;
      const nameTxt = (await A.page.getByTestId('pcard-name').textContent())?.trim();
      const text = await A.page.getByTestId('pcard').innerText();
      log(`ac23 khóa iCard: ${Object.keys(c).sort().join(',')} · pcard-name="${nameTxt}" · văn bản thẻ chứa 'Sua'? ${text.includes('Sua')} · data-state=${await A.page.getByTestId('pcard').getAttribute('data-state')}`);
      expect('n' in c, 'gói iCard có trường n').toBe(false);
      expect(text.includes('Sua')).toBe(false);
      await shot(A.page, 'ac23-hide');
      await closeAll([A, B]);
      await relay.close();
    });

    test('AC-2-5/2-7: hai hình chồng → người gần nhất, một thẻ; chạm kéo / giữ lâu không mở', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay();
      const [A, B, C] = await trio(browser);
      // đặt B và C chồng nhau cạnh A: B tại (tx,ty), C lệch 20 px sang phải
      await A.page.evaluate(() => { const w = window.__mca!.maze()!.world; const a = w.heroes[0]!; const put = (s: number, dx: number) => { const h = w.heroes[s]!; h.pos = { x: a.pos.x + 90 + dx, y: a.pos.y }; h.prev = { ...h.pos }; }; put(1, 0); put(2, 22); });
      await A.page.waitForTimeout(1500);
      const pB = await heroPoint(A.page, 1);
      const pC = await heroPoint(A.page, 2);
      log(`ac25 tâm B=(${pB.x.toFixed(0)},${pB.y.toFixed(0)}) C=(${pC.x.toFixed(0)},${pC.y.toFixed(0)}) cách ${Math.hypot(pB.x - pC.x, pB.y - pC.y).toFixed(0)} px trang`);
      const names: string[] = [];
      for (const [who, pt] of [['C', pC], ['B', pB]] as const) {
        await tapAt(A.page, pt.x, pt.y);
        await A.page.waitForTimeout(900);
        const cnt = await cardOpen(A.page);
        const nm = cnt ? (await A.page.getByTestId('pcard-name').textContent())?.trim() : '(không thẻ)';
        names.push(`${who}→${nm} (số thẻ ${cnt})`);
        if (cnt) { await shot(A.page, `ac25-tap${who}`); await A.page.getByTestId('pcard-close').click(); }
        await A.page.waitForTimeout(2300);
      }
      log(`ac25 chạm tâm C mở thẻ nào; chạm tâm B mở thẻ nào: ${names.join(' | ')}`);
      // 2-7: kéo / giữ
      const q = await heroPoint(A.page, 1);
      const sendPtr = (dx: number, hold: number) => A.page.evaluate(async ([x, y, d, h]) => {
        const cv = document.querySelector('canvas')!;
        const mk = (type: string, xx: number) => new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'touch', clientX: xx, clientY: y, isPrimary: true });
        cv.dispatchEvent(mk('pointerdown', x as number));
        await new Promise((r) => setTimeout(r, h as number));
        cv.dispatchEvent(mk('pointerup', (x as number) + (d as number)));
      }, [q.x, q.y, dx, hold] as const);
      const res: string[] = [];
      for (const [lbl, dx, hold] of [['kéo 25 px', 25, 60], ['kéo 11 px', 11, 60], ['giữ 350 ms', 0, 350], ['giữ 600 ms', 0, 600], ['chạm thường', 0, 60]] as const) {
        await sendPtr(dx, hold);
        await A.page.waitForTimeout(700);
        const cnt = await cardOpen(A.page);
        res.push(`${lbl}: ${cnt ? 'MỞ thẻ' : 'không mở'}`);
        if (cnt) await A.page.getByTestId('pcard-close').click();
        await A.page.waitForTimeout(2300);
      }
      log(`ac27 ${res.join(' · ')}`);
      await closeAll([A, B, C]);
      await relay.close();
    });

    // ---------- mời vào tổ (AC-SOC-3-*) + vào giữa ván (AC-1-5) + đầy (FC-1-8) ----------
    const inv = (p: Page) => p.locator('[data-testid^="party-invite-"]');
    const blockOf = (p: Page, seat: number) => p.evaluate(async (sd) => { const mod = '/src/ui/partyInvite.tsx'; const m = await import(/* @vite-ignore */ mod); return m.inviteBlock(window.__mca!.app, sd) as string | null; }, seat);
    const tapEl = (l: ReturnType<Page['locator']>) => (W < 1000 ? l.tap() : l.click());
    const watchEl = (p: Page, tid: string, key: string) => p.evaluate(([t, k]) => { const w = window as any; w[k as string] = null; const f = () => { if (w[k as string] === null && document.querySelector(`[data-testid=${t}]`)) w[k as string] = Date.now(); requestAnimationFrame(f); }; f(); }, [tid, key] as const);
    const getT = (p: Page, key: string) => p.evaluate((k) => (window as any)[k] as number | null, key);

    test('AC-3-1..3-5 + 1-5 + FC-1-8: mời ➕ → ✖ → hết 30 s → ✔ vào ván; không phải đội trưởng / đủ 3', async ({ browser }) => {
      test.setTimeout(420_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', { strong: true });
      const B = await lobbyOf(browser, 'Sua', { cls: 'Xạ thủ' });
      const C = await lobbyOf(browser, 'Kem', { cls: 'Pháp sư' });
      const D = await lobbyOf(browser, 'Mit');
      const { code } = await startTeam(A, [B], 'free');
      await joinCode(C.page, code); // phòng đã khoá → ⏳
      await expect(inv(A.page)).toHaveCount(1, { timeout: 30_000 });
      const seatC = await A.page.evaluate(() => (window.__mca!.app as any).party.session.room.members.find((m: any) => !(window.__mca!.app as any).party.info.party.includes(m.seat) && m.seat !== undefined && m.hero).seat as number);
      log(`ac3 seat C = ${seatC}; inviteBlock từ A = ${await blockOf(A.page, seatC)}; từ B (không phải đội trưởng) = ${await blockOf(B.page, seatC)}`);
      // 3-4: không phải đội trưởng
      expect(await blockOf(B.page, seatC)).toBe('👑');
      expect(await inv(B.page).count(), 'B không có nút ➕ HUD').toBe(0);
      await shot(A.page, 'ac3-A-hud-plus');
      // thẻ của B (đội viên) ở máy B: chạm A
      await B.page.waitForTimeout(1000);
      await expect(async () => {
        if (!(await cardOpen(B.page))) { const q = await heroPoint(B.page, 0); await tapAt(B.page, q.x, q.y); }
        await expect(B.page.getByTestId('pcard-power')).toBeVisible({ timeout: 2500 });
      }).toPass({ timeout: 25_000 });
      const dis = await B.page.getByTestId('pcard-invite').isDisabled();
      const whyB = (await B.page.getByTestId('pcard-invite').innerText()).replace(/\s+/g, ' ');
      log(`ac34 B (không đội trưởng) chạm A: ➕ disabled=${dis}, nhãn="${whyB}"; iAsk/inv gửi bởi B: ${(await frames(B.page, 'out', 'inv')).length} tin inv`);
      expect(dis).toBe(true);
      await shot(B.page, 'ac34-B-card');
      await B.page.getByTestId('pcard-close').click();
      // 3-1 + ✖
      await watchEl(C.page, 'req-invite', '__invAt');
      await A.page.evaluate(() => { (window as any).__tapAt = null; addEventListener('pointerdown', () => ((window as any).__tapAt ??= Date.now()), true); });
      const b0 = (await inv(A.page).boundingBox())!;
      await tapEl(inv(A.page));
      await expect(inv(A.page)).toHaveAttribute('data-inv', 'wait');
      await expect(C.page.getByTestId('req-invite')).toBeVisible({ timeout: 5_000 });
      const dt = ((await getT(C.page, '__invAt')) ?? NaN) - ((await getT(A.page, '__tapAt')) ?? NaN);
      log(`ac31 khung mời hiện ở C sau ${dt} ms từ lúc A chạm ➕; ➕ của A data-inv=wait; kích thước ➕ ${b0.width.toFixed(0)}x${b0.height.toFixed(0)}`);
      expect(dt).toBeLessThanOrEqual(1000);
      const ok = (await C.page.getByTestId('req-accept').boundingBox())!;
      const no = (await C.page.getByTestId('req-decline').boundingBox())!;
      log(`ac33 ✔ ${ok.width.toFixed(0)}x${ok.height.toFixed(0)} ✖ ${no.width.toFixed(0)}x${no.height.toFixed(0)}`);
      await shot(C.page, 'ac31-C-invite');
      await shot(A.page, 'ac31-A-wait');
      await noScroll(C.page);
      await tapEl(C.page.getByTestId('req-decline'));
      await expect(C.page.getByTestId('req-invite')).toHaveCount(0);
      await expect(inv(A.page)).toHaveAttribute('data-inv', 'declined', { timeout: 5_000 });
      expect(await heroCount(A.page)).toBe(2);
      log('ac33 ✖: khung đóng ở C, A data-inv=declined, heroes A=2 (không addSeat)');
      // hết 30 s
      await tapEl(inv(A.page));
      await expect(C.page.getByTestId('req-invite')).toBeVisible({ timeout: 5_000 });
      await expect(inv(A.page)).toHaveAttribute('data-inv', 'expired', { timeout: 40_000 });
      await expect(C.page.getByTestId('req-invite')).toHaveCount(0, { timeout: 5_000 });
      expect(await heroCount(A.page)).toBe(2);
      log('ac33 30 s hết: A data-inv=expired, khung C đóng, heroes A=2; mời lại được (nút ➕ còn)');
      // 3-2 / 1-5: ✔
      await watchEl(C.page, 'req-invite', '__invAt2');
      await tapEl(inv(A.page));
      await expect(C.page.getByTestId('req-invite')).toBeVisible({ timeout: 5_000 });
      await A.page.evaluate(() => { (window as any).__okAt = null; });
      for (const x of [A, B, C]) await x.page.evaluate(() => { const w = window as any; w.__h3 = null; const f = () => { const m = w.__mca.maze(); if (w.__h3 === null && m && m.world.heroes.length === 3 && m.heroViews.every((v: any) => v.sprite.visible)) w.__h3 = Date.now(); requestAnimationFrame(f); }; f(); });
      const tOk = Date.now();
      await C.page.evaluate(() => { (window as any).__okAt = Date.now(); });
      await tapEl(C.page.getByTestId('req-accept'));
      for (const x of [A, B, C]) await expect.poll(() => heroCount(x.page), { timeout: 40_000 }).toBe(3);
      await A.page.waitForTimeout(500);
      const okAt = (await C.page.evaluate(() => (window as any).__okAt)) as number;
      const h3 = await Promise.all([A, B, C].map((x) => x.page.evaluate(() => (window as any).__h3 as number | null)));
      log(`ac32/15 từ lúc C chạm ✔ tới khi mọi máy thấy 3 hình (sprite hiện): A ${h3[0]! - okAt} ms, B ${h3[1]! - okAt} ms, C ${h3[2]! - okAt} ms; partyN A=${await A.page.evaluate(() => (window.__mca!.app as any).party.info.party.length)}`);
      for (const v of h3) expect.soft(v! - okAt, 'mọi máy thấy 3 hình ≤ 1000 ms sau ✔').toBeLessThanOrEqual(1000);
      expect(await A.page.evaluate(() => (window.__mca!.app as any).party.info.party.length)).toBe(3);
      expect(await levelId(C.page)).toBe(await levelId(A.page));
      for (const x of [A, B, C]) await shot(x.page, `ac32-after-${x.name}`);
      // FC-1-8: bạn thứ 4 → full
      await tapAny(D.page, 'lobby-enter-code');
      for (const d of code) await tapAny(D.page, `key-${d}`);
      await tapAny(D.page, 'key-ok');
      await D.page.waitForTimeout(2500);
      const dtxt = await D.page.locator('[data-testid=lobby-error]').first().evaluate((e) => ((e as HTMLElement).innerText + '|' + e.getAttribute('aria-label'))).catch(() => '(không có lobby-error)');
      const dIn = await D.page.getByTestId('lobby-code').count();
      log(`fc18 bạn thứ 4 vào phòng đủ 3: lobby-error="${dtxt}", đã vào phòng (lobby-code)=${dIn}; room A members=${await A.page.evaluate(() => (window.__mca!.app as any).party.session.room.members.length)}`);
      await shot(D.page, 'fc18-D-full');
      expect(dIn).toBe(0);
      // 3-5: đủ 3 → ➕ xám 🚫 (thẻ), HUD ➕ ẩn
      await A.page.waitForTimeout(2200);
      await expect(async () => {
        if (!(await cardOpen(A.page))) { const q = await heroPoint(A.page, 1); await tapAt(A.page, q.x, q.y); }
        await expect(A.page.getByTestId('pcard-power')).toBeVisible({ timeout: 2500 });
      }).toPass({ timeout: 25_000 });
      const d2 = await A.page.getByTestId('pcard-invite').isDisabled();
      const w2 = (await A.page.getByTestId('pcard-invite').innerText()).replace(/\s+/g, ' ');
      log(`ac35 đủ 3: thẻ ➕ disabled=${d2} nhãn="${w2}"; HUD ➕ số nút=${await inv(A.page).count()}; inviteBlock(seat lạ)=${await blockOf(A.page, 99)}`);
      expect(d2).toBe(true);
      expect(w2).toContain('🚫');
      await shot(A.page, 'ac35-A-card-full');
      await closeAll([A, B, C, D]);
      await relay.close();
    });

    test('AC-3-6: máy cũ không cờ mid/soc ở trong phòng → ➕ xám 🔄, không gửi lời mời', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', { strong: true });
      const B = await lobbyOf(browser, 'Sua', { cls: 'Xạ thủ' });
      const C = await lobbyOf(browser, 'Kem', { cls: 'Pháp sư', old: true });
      const { code } = await startTeam(A, [B], 'free');
      await joinCode(C.page, code);
      await A.page.waitForTimeout(6000);
      const seatC = await A.page.evaluate(() => { const p = (window.__mca!.app as any).party; return p.session.room.members.find((m: any) => !p.info.party.includes(m.seat)).seat as number; });
      const bl = await blockOf(A.page, seatC);
      const mem = await A.page.evaluate((s) => JSON.stringify((window.__mca!.app as any).party.session.room.members.find((m: any) => m.seat === s)), seatC);
      log(`ac36 máy cũ ⏳: inviteBlock=${bl}; HUD ➕ số nút=${await inv(A.page).count()}; member=${mem}; frame inv đã gửi=${(await frames(A.page, 'out', 'inv')).length}`);
      expect(bl).toBe('🔄');
      expect(await frames(A.page, 'out', 'inv')).toHaveLength(0);
      await shot(A.page, 'ac36-A');
      await closeAll([A, B, C]);
      await relay.close();
    });

    test('AC-3-7: đội trưởng rớt mạng khi lời mời đang chờ → lời mời đóng, không addSeat dở dang', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', { strong: true });
      const B = await lobbyOf(browser, 'Sua', { cls: 'Xạ thủ' });
      const C = await lobbyOf(browser, 'Kem', { cls: 'Pháp sư' });
      const { code } = await startTeam(A, [B], 'free');
      await joinCode(C.page, code);
      await expect(inv(A.page)).toHaveCount(1, { timeout: 30_000 });
      await tapEl(inv(A.page));
      await expect(C.page.getByTestId('req-invite')).toBeVisible({ timeout: 5_000 });
      const hb0 = await heroCount(B.page);
      await A.page.evaluate(() => (window as any).__wss.forEach((w: WebSocket) => w.close()));
      const t0 = Date.now();
      let closedAt: number | null = null;
      for (let i = 0; i < 300 && closedAt === null; i++) { if ((await C.page.getByTestId('req-invite').count()) === 0) closedAt = Date.now(); else await C.page.waitForTimeout(100); }
      log(`ac37 A rớt mạng → khung mời ở C ${closedAt === null ? 'VẪN MỞ sau 30 s' : `đóng sau ${closedAt - t0} ms`}; heroes B ${hb0}→${await heroCount(B.page)}; C có maze=${await C.page.evaluate(() => !!window.__mca?.maze())}`);
      await C.page.waitForTimeout(3000);
      log(`ac37 sau 3 s: heroes B=${await heroCount(B.page)}; C có maze=${await C.page.evaluate(() => !!window.__mca?.maze())}; C thấy req-invite=${await C.page.getByTestId('req-invite').count()}`);
      await shot(C.page, 'ac37-C');
      expect(closedAt).not.toBeNull();
      expect(await heroCount(B.page)).toBe(hb0);
      await closeAll([A, B, C]);
      await relay.close();
    });

    // ---------- làng chung (1-4), rớt mạng (1-6), máy cũ (1-7) ----------
    const goVillage = async (A: P, rest: P[]) => {
      await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
      for (const p of [A, ...rest]) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
      await tapEl(A.page.getByTestId('victory-village'));
    };
    const villageHash = (p: Page) => p.evaluate(() => {
      const w = (window.__mca!.maze() as any).world;
      let h = 2166136261 >>> 0;
      const mix = (n: number) => { h = Math.imul(h ^ (n | 0), 16777619) >>> 0; };
      for (let y = 0; y < w.grid.h; y++) for (let x = 0; x < w.grid.w; x++) mix((w.grid.isSolid(x, y) ? 1 : 0) + (y * 3 + x));
      const npcs = (w.npcs ?? []).map((n: any) => `${n.id ?? n.npcId}@${Math.round(n.pos?.x ?? n.x)},${Math.round(n.pos?.y ?? n.y)}`).sort();
      for (const c of npcs.join(';')) mix(c.charCodeAt(0));
      return { w: w.grid.w, h: w.grid.h, hash: h, npcs: npcs.length, level: w.level.id, heroes: w.heroes.length, spawn: w.heroes.map((x: any) => `${Math.floor(x.pos.x / 64)},${Math.floor(x.pos.y / 64)}`) };
    });

    test('AC-1-4: cả đội về làng → hai máy dựng cùng bản làng, thấy nhau ≤ 1000 ms', async ({ browser }) => {
      test.setTimeout(360_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', { strong: true });
      const B = await lobbyOf(browser, 'Sua', { cls: 'Xạ thủ' });
      await startTeam(A, [B], 'free');
      await goVillage(A, [B]);
      for (const x of [A, B]) await expect.poll(() => levelId(x.page), { timeout: 40_000 }).toBe('village');
      for (const x of [A, B]) await x.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
      await A.page.waitForTimeout(1500);
      const ha = await villageHash(A.page);
      const hb = await villageHash(B.page);
      const outS = (await frames(A.page, 'out', 'start')).map((x: any) => x.t).sort().pop() as number;
      const inS = (await frames(B.page, 'in', 'start')).map((x: any) => x.t).sort().pop() as number;
      const seenA = await A.page.evaluate(() => (window as any).__seen);
      const seenB = await B.page.evaluate(() => (window as any).__seen);
      log(`ac14 làng A=${JSON.stringify(ha)} · B=${JSON.stringify(hb)}`);
      log(`ac14 A thấy B ${seenA['1'] - outS} ms sau start; B thấy A ${seenB['0'] - inS} ms sau start`);
      expect(ha.hash).toBe(hb.hash);
      expect(ha.npcs).toBe(hb.npcs);
      expect(ha.heroes).toBe(2);
      expect(hb.heroes).toBe(2);
      expect(seenA['1'] - outS).toBeLessThanOrEqual(1000);
      expect(seenB['0'] - inS).toBeLessThanOrEqual(1000);
      await noScroll(A.page);
      await shot(A.page, 'ac14-village-A');
      await shot(B.page, 'ac14-village-B');
      // dựng lần 2: về màn rồi về làng lại (băm phải giữ nguyên)
      await closeAll([A, B]);
      await relay.close();
    });

    test('AC-1-6: B rớt mạng rồi nối lại → đúng chỗ cũ, A thấy 📡 rồi hết, không nhân đôi hình', async ({ browser }) => {
      test.setTimeout(360_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', { strong: true });
      const B = await lobbyOf(browser, 'Sua', { cls: 'Xạ thủ' });
      await startTeam(A, [B], 'free');
      await A.page.waitForTimeout(1200);
      const scan = (p: Page) => p.evaluate(() => { const h = window.__mca!.hud() as any; const out: string[] = []; const walk = (l: any[]) => l.forEach((o) => { if (o.text === '📡') out.push('📡'); if (o.list) walk(o.list); }); if (h) walk(h.children.list); return out.length; });
      const seatB = await A.page.evaluate(() => (window.__mca!.app as any).party.info.party[1]);
      const before = await A.page.evaluate(() => window.__mca!.maze()!.world.heroes.map((h: any) => ({ seat: h.seat, removed: h.removed })));
      await A.page.evaluate(() => { const w = window as any; w.__rm = []; const f = () => { const m = w.__mca.maze(); if (m) { const h = m.world.heroes[1]; const last = w.__rm[w.__rm.length - 1]; if (!last || last.v !== h.removed) w.__rm.push({ v: h.removed, t: Date.now(), flag: 0 }); } requestAnimationFrame(f); }; f(); });
      const t0 = Date.now();
      await B.page.evaluate(() => (window as any).__wss.forEach((w: WebSocket) => w.close()));
      // chờ A thấy B mất sóng
      let removedAt: number | null = null;
      for (let i = 0; i < 200 && removedAt === null; i++) { if (await A.page.evaluate(() => window.__mca!.maze()!.world.heroes[1]!.removed)) removedAt = Date.now(); else await A.page.waitForTimeout(100); }
      const flag1 = removedAt ? await scan(A.page) : -1;
      if (removedAt) await shot(A.page, 'ac16-A-away');
      log(`ac16 B đóng ws; A thấy B removed sau ${removedAt === null ? 'KHÔNG THẤY (20 s)' : `${removedAt - t0} ms`}; số chữ 📡 trên HUD A=${flag1}`);
      // B rớt kết nối → app của B về màn chọn đường mạng; nối lại bằng nút rejoin đã lưu (rejoinSeat hiện có).
      const bScreen = await B.page.evaluate(() => (window.__mca?.app.store.get().screen as string) ?? 'no-app').catch(() => 'n/a');
      await shot(B.page, 'ac16-B-dropped');
      await expect(async () => {
        if (await B.page.getByTestId('net-pick-internet').isVisible()) await B.page.getByTestId('net-pick-internet').click();
        await expect(B.page.getByTestId('lobby-rejoin')).toBeVisible({ timeout: 3_000 });
      }).toPass({ timeout: 30_000 });
      const tRej = Date.now();
      await tapEl(B.page.getByTestId('lobby-rejoin'));
      let backAt: number | null = null;
      for (let i = 0; i < 300 && backAt === null; i++) { if (!(await A.page.evaluate(() => window.__mca!.maze()!.world.heroes[1]!.removed))) backAt = Date.now(); else await A.page.waitForTimeout(100); }
      await B.page.waitForFunction(() => !!window.__mca?.maze() && window.__mca!.party()?.net === 'ok', null, { timeout: 40_000 });
      log(`ac16 màn B sau rớt=${bScreen}; B bấm rejoin lúc +${tRej - t0} ms`);
      const net = await B.page.evaluate(() => window.__mca?.party()?.net ?? null).catch(() => 'n/a');
      log(`ac16 A thấy B nối lại sau ${backAt === null ? 'KHÔNG (30 s)' : `${backAt - t0} ms`}; B net=${net}; số 📡 A=${await scan(A.page)}; heroes A=${await heroCount(A.page)}, B=${await heroCount(B.page)}; seat B trước ${seatB}, sau ${await B.page.evaluate(() => window.__mca?.party()?.seat)}`);
      await A.page.waitForTimeout(1500);
      const after = await A.page.evaluate(() => window.__mca!.maze()!.world.heroes.map((h: any) => ({ seat: h.seat, removed: h.removed })));
      log(`ac16 hero trước=${JSON.stringify(before)} sau=${JSON.stringify(after)}`);
      await shot(A.page, 'ac16-A-back');
      await shot(B.page, 'ac16-B-back');
      expect(removedAt).not.toBeNull();
      expect(backAt).not.toBeNull();
      expect(after).toHaveLength(2);
      expect(after[1].removed).toBe(false);
      expect(await scan(A.page)).toBe(0);
      await closeAll([A, B]);
      await relay.close();
    });

    test('AC-1-7: máy cũ (không cờ tính năng) trong đội → luật cũ, không treo, không lỗi console', async ({ browser }) => {
      test.setTimeout(360_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', { strong: true });
      const B = await lobbyOf(browser, 'Sua', { cls: 'Xạ thủ' });
      const C = await lobbyOf(browser, 'Kem', { cls: 'Pháp sư', old: true });
      await startTeam(A, [B, C], 'free');
      await A.page.waitForTimeout(2500);
      const flags = await A.page.evaluate(() => JSON.stringify((window.__mca!.app as any).party.session.room.members.map((m: any) => ({ s: m.seat, f: m.f }))));
      log(`ac17 cờ trong phòng (A thấy): ${flags}`);
      for (const x of [A, B, C]) expect(await heroCount(x.page)).toBe(3);
      // C vẫn chơi được: di chuyển
      const p0 = await posOf(C.page, 2);
      await C.page.keyboard.down('d'); await C.page.waitForTimeout(800); await C.page.keyboard.up('d');
      const p1 = await posOf(C.page, 2);
      const pA = await posOf(A.page, 2);
      log(`ac17 C đi: ${Math.round(p0.x)}→${Math.round(p1.x)} (A thấy C x=${Math.round(pA.x)})`);
      expect(Math.abs(p1.x - p0.x)).toBeGreaterThan(20);
      // chạm máy cũ → thẻ 📵 (không hỏi)
      await A.page.waitForTimeout(1200);
      await expect(async () => {
        if (!(await cardOpen(A.page))) { const q = await heroPoint(A.page, 2); await tapAt(A.page, q.x, q.y); }
        await expect(A.page.getByTestId('pcard')).toBeVisible({ timeout: 2500 });
      }).toPass({ timeout: 25_000 });
      log(`ac17 thẻ máy cũ: data-state=${await A.page.getByTestId('pcard').getAttribute('data-state')}; nút ➕ ${await A.page.getByTestId('pcard-invite').count()} cái; iAsk gửi=${(await frames(A.page, 'out', 'iAsk')).length}`);
      await shot(A.page, 'ac17-card-old');
      await A.page.getByTestId('pcard-close').click();
      // về làng: luật cũ = mỗi bé về làng riêng
      await goVillage(A, [B, C]);
      await A.page.waitForTimeout(8000);
      const st = async (x: P) => ({ lvl: await levelId(x.page), heroes: await heroCount(x.page), party: await x.page.evaluate(() => !!window.__mca?.party()), screen: await x.page.evaluate(() => window.__mca!.app.store.get().screen) });
      const sa = await st(A); const sb = await st(B); const sc = await st(C);
      log(`ac17 sau Về làng: A=${JSON.stringify(sa)} B=${JSON.stringify(sb)} C=${JSON.stringify(sc)}`);
      const errs = (await Promise.all([A, B, C].map((x) => x.page.evaluate(() => (window as any).__errs as string[])))).flat();
      log(`ac17 lỗi console: ${JSON.stringify(errs)}`);
      await shot(A.page, 'ac17-A-after');
      await shot(C.page, 'ac17-C-after');
      expect(errs).toHaveLength(0);
      await closeAll([A, B, C]);
      await relay.close();
    });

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
        log(`ac15 lần ${run} lỗi console: A=${JSON.stringify(await A.page.evaluate(() => (window as any).__errs))} B=${JSON.stringify(await B.page.evaluate(() => (window as any).__errs))} C=${JSON.stringify(await C.page.evaluate(() => (window as any).__errs))}`);
        await closeAll([A, B, C]);
        await relay.close();
      }
    });

    test('FC-2-10: thẻ không đè nút điều khiển (đo chồng lấn từng nút touch-*)', async ({ browser }) => {
      test.setTimeout(300_000);
      const relay = await startRelay();
      const A = await lobbyOf(browser, 'Bo', { strong: true });
      const B = await lobbyOf(browser, 'Sua', { cls: 'Xạ thủ', equip: true });
      await startTeam(A, [B], 'free');
      await A.page.waitForTimeout(1500);
      await expect(async () => {
        if (!(await cardOpen(A.page))) { const q = await heroPoint(A.page, 1); await tapAt(A.page, q.x, q.y); }
        await expect(A.page.getByTestId('pcard-power')).toBeVisible({ timeout: 2500 });
      }).toPass({ timeout: 25_000 });
      const ov = await A.page.evaluate(() => {
        const c = document.querySelector('[data-testid=pcard]')!.getBoundingClientRect();
        return [...document.querySelectorAll('[data-testid^=touch-]')].map((e) => {
          const r = e.getBoundingClientRect();
          const w = Math.max(0, Math.min(r.right, c.right) - Math.max(r.left, c.left));
          const h = Math.max(0, Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top));
          return { id: (e as HTMLElement).dataset['testid'], size: `${r.width.toFixed(0)}x${r.height.toFixed(0)}`, overlap: `${w.toFixed(0)}x${h.toFixed(0)}` };
        }).filter((x) => x.overlap !== '0x0' && !x.overlap.startsWith('0x') && !x.overlap.endsWith('x0'));
      });
      const rects = await A.page.evaluate(() => { const c = document.querySelector('[data-testid=pcard]')!.getBoundingClientRect(); return `card ${c.left.toFixed(0)},${c.top.toFixed(0)} → ${c.right.toFixed(0)},${c.bottom.toFixed(0)}; viewport ${innerWidth}x${innerHeight}`; });
      const btn = await A.page.evaluate(() => [...document.querySelectorAll('[data-testid=pcard] button')].map((b) => { const r = b.getBoundingClientRect(); return `${(b as HTMLElement).dataset['testid']}:${r.width.toFixed(0)}x${r.height.toFixed(0)}`; }));
      log(`fc210 ${rects}; nút thẻ ${btn.join(' ')}; chồng lấn với touch-*: ${JSON.stringify(ov)}`);
      await shot(A.page, 'fc210-card');
      await noScroll(A.page);
      await closeAll([A, B]);
      await relay.close();
    });

    for (const where of ['story', 'boss', 'village'] as const) {
      test(`AC-2-1 nơi khác: ${where}`, async ({ browser }) => {
        test.setTimeout(240_000);
        const relay = await startRelay();
        const A = await lobbyOf(browser, 'Bo', { strong: where !== 'boss', done: where === 'boss' ? 7 : 0 });
        const B = await lobbyOf(browser, 'Sua', { cls: 'Xạ thủ', equip: true, done: where === 'boss' ? 7 : 0 });
        await startTeam(A, [B], where === 'village' ? 'free' : 'story');
        if (where === 'village') {
          await goVillage(A, [B]);
          for (const x of [A, B]) await expect.poll(() => levelId(x.page), { timeout: 40_000 }).toBe('village');
          for (const x of [A, B]) await x.page.waitForFunction(() => !!window.__mca!.party() && window.__mca!.party()!.net !== 'closed', null, { timeout: 30_000 });
        }
        await A.page.waitForTimeout(1500);
        await watchCard(A.page);
        await expect(async () => {
          if (!(await cardOpen(A.page))) { const q = await heroPoint(A.page, 1); await tapAt(A.page, q.x, q.y); }
          await expect(A.page.getByTestId('pcard-power')).toBeVisible({ timeout: 2500 });
        }).toPass({ timeout: 25_000 });
        const cs = await csOf(A.page);
        const cards = await frames(A.page, 'in', 'iCard');
        log(`ac21-${where} level=${await levelId(A.page)} dãy trạng thái ${cs.map((x) => x.s).join('>')}; thẻ đủ sau iCard ${(cs.find((x) => x.s === 'full')?.t ?? NaN) - (cards[0]?.t ?? NaN)} ms; ⚡=${await A.page.getByTestId('pcard-power').textContent()}; ô đồ=${await A.page.getByTestId('pcard-item').count()}`);
        expect((cs.find((x) => x.s === 'full')?.t ?? NaN) - (cards[0]?.t ?? NaN)).toBeLessThanOrEqual(500);
        await shot(A.page, `ac21-card-${where}`);
        await closeAll([A, B]);
        await relay.close();
      });
    }
    // TESTS_HERE
  });
}
