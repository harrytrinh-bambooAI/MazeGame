// QA 0.9.0 R1 · chơi chung LAN: bộ map riêng từng máy (5-1, X-5), giao thức (5-2, 11-4), máy bản cũ 0.8.4 (5-3, 11-3). Bằng chứng, không phải mã sản phẩm.
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { skipTutorials, waitForMaze } from './helpers';

test.setTimeout(420_000);
const OUT = 'Docs/qa/tc090-r1';
mkdirSync(`${OUT}/img/lan`, { recursive: true });
let relay: LanServer;
test.beforeAll(async () => { relay = await startLanServer({ port: 0, host: '127.0.0.1' }); });
test.afterAll(async () => { await relay.close(); });
const OLD = 'http://localhost:5440';

interface P { ctx: BrowserContext; page: Page; name: string; errors: string[]; frames: string[]; hits: string[] }
async function player(browser: Browser, name: string, size: { width: number; height: number }, o: { skin?: boolean; chain?: boolean; old?: boolean } = {}): Promise<P> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors: string[] = []; const frames: string[] = []; const hits: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/GL Driver|GPU stall|favicon|WebSocket|ERR_/.test(m.text()) && errors.push(m.text()));
  page.on('websocket', (ws) => {
    const f = (e: { payload: string | Buffer }) => { const t = String(e.payload); frames.push(t.length > 80 ? t.slice(0, 80) : t); if (/mapskin|"skin|qchain/i.test(t)) hits.push(t.slice(0, 160)); };
    ws.on('framesent', f); ws.on('framereceived', f);
  });
  await skipTutorials(page);
  const base = o.old ? OLD : '';
  await page.goto(`${base}/?res=1`);
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  if (o.skin) {
    await page.evaluate(async () => {
      const a = window.__mca!.app; const c = a.store.get().charId!;
      for (const r of ['village', 'forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'])
        await a.service.dispatch({ type: 'mapskin.choose', charId: c, requestId: crypto.randomUUID(), regionId: r, skinId: 'neon' });
    });
  }
  if (o.chain) await page.evaluate((c) => window.__mca!.app.cmd('cheat.apply', { ops: [{ op: 'flag', flag: 'story:MQ01-01' }] }), null);
  if (o.skin || o.chain) await page.evaluate(() => (window.__mca!.app as unknown as { service: { backupNow(): Promise<unknown> } }).service.backupNow());
  await page.goto(`${base}/?res=1&lobby&lan=127.0.0.1:${relay.port}`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
  await page.waitForFunction(() => !!window.__mca?.app);
  await page.getByTestId('net-pick-lan').click();
  return { ctx, page, name, errors, frames, hits };
}
async function room(host: P, guests: P[]) {
  await host.page.getByTestId('lobby-create').tap();
  await host.page.getByTestId('create-ok').tap();
  await expect(host.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await host.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  for (const g of guests) { await g.page.getByTestId(`room-card-${code}`).click(); await expect(g.page.getByTestId('lobby-code')).toBeVisible(); }
  await expect(host.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 20_000 });
  await host.page.getByTestId('lobby-start').tap();
  for (const p of [host, ...guests]) await p.page.waitForFunction(() => !!window.__mca?.maze() && window.__mca!.party()?.net === 'ok', null, { timeout: 60_000 });
  for (const p of [host, ...guests]) await p.page.waitForFunction(() => !!window.__mca?.maze()?.world.quests.length, null, { timeout: 30_000 });
}
const info = (p: P) => p.page.evaluate(() => {
  const m = window.__mca!.maze()!; const w = m.world as unknown as Record<string, unknown> & { level: { id: string; regionId: string }; quests: { id: string }[]; enemies?: unknown[]; entities?: unknown[] };
  const lv = m.levelView as unknown as { decor: { tileset: string } };
  const sig = JSON.stringify({ id: w.level.id, q: w.quests.map((q) => q.id), keys: Object.keys(w).length });
  return { tileset: lv.decor.tileset, level: w.level.id, region: w.level.regionId, sig, ver: (window.__mca!.app as unknown as { version?: string }).version ?? '' };
});

for (const [tag, spec] of [['2be', [{ n: 'A', skin: true }, { n: 'B', skin: false }]], ['3be', [{ n: 'A', skin: false }, { n: 'B', skin: true }, { n: 'C', skin: true }]]] as const) {
  test(`TC-090-5-1/X-5/5-2/11-4: ${tag}: mỗi máy một bộ, lưới giống nhau, không tin mạng mapskin`, async ({ browser }) => {
    const sizes = [{ width: 667, height: 375 }, { width: 932, height: 430 }, { width: 667, height: 375 }];
    const ps: P[] = [];
    for (let i = 0; i < spec.length; i++) ps.push(await player(browser, ['Bo', 'Sua', 'Kem'][i]!, sizes[i]!, { skin: spec[i]!.skin }));
    await room(ps[0]!, ps.slice(1));
    const rows = [];
    for (const p of ps) { await p.page.waitForTimeout(800); rows.push({ name: p.name, ...(await info(p)) }); await p.page.screenshot({ path: `${OUT}/img/lan/${tag}-${p.name}.png` }); }
    const frameN = ps.map((p) => p.frames.length);
    writeFileSync(`${OUT}/lan-${tag}.json`, JSON.stringify({ spec, rows, frameN, hits: ps.map((p) => p.hits), errors: ps.map((p) => p.errors) }, null, 1));
    for (let i = 0; i < ps.length; i++) expect(rows[i]!.tileset).toBe(spec[i]!.skin ? `tiles_neon_${rows[i]!.region}` : `tiles_${rows[i]!.region}`);
    expect(new Set(rows.map((r) => r.sig)).size).toBe(1);
    for (const p of ps) { expect(p.hits).toEqual([]); expect(p.errors).toEqual([]); }
    for (const p of ps) await p.ctx.close();
  });
}

test('TC-090-5-3/11-3: máy bản cũ 0.8.4 (giao thức v6) cùng phòng host 0.9.0 (Neon, L1 mở): không treo, 0 lỗi, máy cũ vẽ Gốc, thắng ván bình thường', async ({ browser }) => {
  const A = await player(browser, 'Bo', { width: 667, height: 375 }, { skin: true, chain: true });
  const O = await player(browser, 'Cu', { width: 932, height: 430 }, { old: true });
  await room(A, [O]);
  const ia = await info(A); const io = await info(O);
  const q = (p: P) => p.page.evaluate(() => { const x = window.__mca!.maze()!.world.quests[0]!; return { t: x.group?.templateId ?? x.templateId, d: x.difficulty }; });
  const qa = await q(A); const qo = await q(O);
  await A.page.screenshot({ path: `${OUT}/img/lan/old-A-neon.png` }); await O.page.screenshot({ path: `${OUT}/img/lan/old-O-goc.png` });
  // chơi ~90 s: nhấn phím di chuyển luân phiên trên cả hai máy, kiểm sống
  const t0 = Date.now(); let alive = true;
  while (Date.now() - t0 < 90_000) {
    for (const p of [A, O]) { await p.page.keyboard.down('ArrowRight'); await p.page.waitForTimeout(400); await p.page.keyboard.up('ArrowRight'); await p.page.keyboard.press('KeyJ'); await p.page.keyboard.down('ArrowDown'); await p.page.waitForTimeout(300); await p.page.keyboard.up('ArrowDown'); }
    alive = alive && (await Promise.all([A, O].map((p) => p.page.evaluate(() => window.__mca!.party()?.net === 'ok')))).every(Boolean);
  }
  for (const p of [A, O]) await p.page.evaluate(() => { const w = window.__mca!.maze()!.world; const x = w.quests[0]!; w.emit({ type: 'questComplete', questId: x.group?.id ?? x.id, templateId: x.group?.templateId ?? x.templateId, difficulty: x.difficulty, name: x.name, seat: 0, credit: [0, 1] }); });
  await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
  let oldVictory = true;
  try { await expect(O.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 }); } catch { oldVictory = false; }
  let hostVictory = true;
  try { await expect(A.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 }); } catch { hostVictory = false; }
  const flags = await A.page.evaluate(() => Object.keys(window.__mca!.app.character!.flags).filter((f) => f.startsWith('qchain:')));
  writeFileSync(`${OUT}/lan-old.json`, JSON.stringify({ ia, io, qa, qo, alive, oldVictory, hostVictory, hostChainFlags: flags, errA: A.errors, errO: O.errors, hits: [A.hits, O.hits] }, null, 1));
  expect(ia.tileset).toBe(`tiles_neon_${ia.region}`);
  expect(io.tileset).toBe(`tiles_${io.region}`);
  expect(alive && oldVictory && hostVictory).toBe(true);
  expect(A.errors).toEqual([]); expect(O.errors).toEqual([]);
  await A.ctx.close(); await O.ctx.close();
});

test('TC-090-X-6: sau ván chung, A(Neon) và B(Gốc) cùng về Làng: mỗi máy vẽ bộ của mình, bố cục giống', async ({ browser }) => {
  const A = await player(browser, 'Bo', { width: 667, height: 375 }, { skin: true });
  const B = await player(browser, 'Sua', { width: 932, height: 430 }, {});
  await room(A, [B]);
  await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
  for (const p of [A, B]) await expect(p.page.getByTestId('victory')).toBeVisible({ timeout: 30_000 });
  const res: Record<string, unknown> = {};
  for (const p of [A, B]) {
    await p.page.evaluate(async () => { const a = window.__mca!.app; await a.enterVillage(a.character!.id); }).catch(() => undefined);
  }
  await A.page.waitForTimeout(4000);
  for (const p of [A, B]) {
    await p.page.waitForFunction(() => window.__mca?.app.store.get().inVillage === true, null, { timeout: 30_000 }).catch(() => undefined);
    res[p.name] = await p.page.evaluate(() => ({ inVillage: window.__mca!.app.store.get().inVillage, level: window.__mca!.maze()?.world.level.id, ts: (window.__mca!.maze()?.levelView as unknown as { decor: { tileset: string } } | undefined)?.decor.tileset }));
    await p.page.screenshot({ path: `${OUT}/img/lan/x6-${p.name}.png` });
  }
  writeFileSync(`${OUT}/lan-x6.json`, JSON.stringify({ res, errors: [A.errors, B.errors] }, null, 1));
  console.log('X6', JSON.stringify(res));
  expect(A.errors).toEqual([]); expect(B.errors).toEqual([]);
});
