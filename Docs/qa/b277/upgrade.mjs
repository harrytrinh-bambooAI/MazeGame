// B-277 · hồ sơ (b): SW giữ đệm bản cũ rồi nâng lên. node Docs/qa/b277/upgrade.mjs <engine> <sizeId>
// Cần: dist cũ (v0.7.7 hoặc v0.8.0) ở OLD, dist mới (v0.8.1) ở NEW; script tự bật/tắt vite preview cổng 5392.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium, webkit } from 'playwright';

const [engine, sizeId, oldName = 'v0.7.7'] = process.argv.slice(2);
const OLD = process.env.OLD_DIST ?? '/Users/harry/.claude/jobs/51cfd598/tmp/b277old-dist';
const NEW = '/Users/harry/.claude/jobs/51cfd598/tmp/b277/dist';
const PORT = 5392;
const BASE = `http://localhost:${PORT}`;
const SIZES = { web: [1440, 900, 1, false], ph932: [932, 430, 3, true], ph667: [667, 375, 2, true] };
const [w, h, dpr, touch] = SIZES[sizeId];
const OUT = 'Docs/qa/b277';
mkdirSync(`${OUT}/img`, { recursive: true });
mkdirSync(`${OUT}/results`, { recursive: true });
const tag = `upgrade-${oldName}-${engine}-${sizeId}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let srv = null;
async function serve(dist) {
  if (srv) { srv.kill(); await sleep(1200); }
  srv = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--outDir', dist], { stdio: 'ignore' });
  for (let i = 0; i < 40; i++) { try { if ((await fetch(BASE)).ok) return; } catch { /* chưa lên */ } await sleep(500); }
  throw new Error('preview không lên');
}

const browser = await (engine === 'webkit' ? webkit : chromium).launch(engine === 'webkit' ? { executablePath: '/Users/harry/Library/Caches/ms-playwright/webkit-2388/pw_run.sh' } : {});
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch });
await ctx.addInitScript(() => {
  const ids = ['move','telegraph','loot','skillK','night','shop','autosell','workshop','pet','hazard','bridge','lightchain','conveyor','fogLamp','rotor','sequence','spawner','anchor','pistonLever','rotroom','minecart','skillPages','variantBook','runeSlot','layers','station','collection','partyHelp','partyRevive'];
  localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
  localStorage.setItem('mca.partyGuide.seen', '1');
});
const page = await ctx.newPage();
const cons = [];
const bad = [];
page.on('console', (m) => { if (['warning', 'error'].includes(m.type())) cons.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url().replace(BASE, '')}`); });
const phases = [];

async function measure(name, openBag = true) {
  if (openBag) {
    await page.evaluate(() => window.__mca.app.openBag());
    await page.getByTestId('bag-list').waitFor({ timeout: 10000 });
  }
  await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => {
    const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const o = { icons: 0, ph: 0, bagCells: 0, bagBlank: 0, tabsNoIcon: 0, tbLetter: [], blankFrames: [] };
    document.querySelectorAll('.icon').forEach((e) => { if (!vis(e)) return; o.icons++; if (e.classList.contains('ph')) o.ph++; });
    document.querySelectorAll('[data-testid=bag-list] .bag-item, [data-testid=bag-list] .item-line').forEach((c) => { if (!vis(c)) return; o.bagCells++; if (!c.querySelector('.icon:not(.ph)')) o.bagBlank++; });
    document.querySelectorAll('[data-testid=bag-groups] button').forEach((b) => { if (vis(b) && !b.querySelector('.icon:not(.ph)')) o.tabsNoIcon++; });
    document.querySelectorAll('.tb-skill').forEach((b) => { const cv = b.querySelector('canvas'); if (vis(b) && !b.classList.contains('locked') && cv && cv.hidden) o.tbLetter.push(`${b.getAttribute('data-testid')}:${b.querySelector('.tb-label')?.textContent}`); });
    // khung icon trang đang dùng (qua SW) so với khung bản mới trên máy chủ
    const m = await (await fetch('assets/manifest.json')).json();
    o.served = {};
    for (const a of m.atlases.filter((x) => (x.group ?? x.key).startsWith('icons_'))) {
      const res = innerWidth * devicePixelRatio >= 1 ? await fetch(`assets/${a.json[window.devicePixelRatio >= 1.5 ? '2' : '1']}`) : null;
      const j = await res.json();
      o.served[a.key] = Object.keys(j.frames).length;
    }
    o.sw = navigator.serviceWorker?.controller?.scriptURL ?? null;
    return o;
  });
  phases.push({ name, ...r });
  await page.screenshot({ path: `${OUT}/img/${tag}-${name}.png` }).catch(() => {});
  return r;
}

try {
  await serve(OLD);
  await page.goto(`${BASE}/?dev`, { waitUntil: 'load' });
  await page.getByTestId('register-name').waitFor({ timeout: 30000 });
  await page.getByTestId('register-name').click();
  await page.keyboard.type('Kem');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 40000 });
  await page.evaluate(async () => {
    const a = window.__mca.app;
    await a.cmd('dev.grant', { exp: 3000 });
    for (let i = 0; i < 60; i++) await a.service.dispatch({ type: 'reward.claim', charId: a.store.get().charId, requestId: `b277-${i}`, source: { kind: 'boss', key: `run:b277-${i}`, bossId: 'moss_bear', regionId: 'forest', level: 1 } });
    await a.equipBest(); a.store.set({ toasts: [] });
  }).catch((e) => cons.push('grant lỗi ' + String(e).slice(0, 80)));
  await sleep(3000);
  await measure(`A-ban-cu-${oldName}`);
  const cacheKeys = await page.evaluate(async () => { const ks = await caches.keys(); const o = {}; for (const k of ks) o[k] = (await (await caches.open(k)).keys()).length; return o; });
  phases.push({ name: 'cache-ban-cu', cacheKeys });
  await sleep(6000); // cho SW "warm" tải dần atlas
  await serve(NEW);
  await page.goto(`${BASE}/?dev`, { waitUntil: 'load' });
  await sleep(3000);
  await page.getByTestId('continue').first().click({ timeout: 15000 });
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 40000 });
  await measure('B-sau-nang-v0.8.1-SW-cu-con-giu');
  // nhận SW mới (nút 🔄 / SKIP_WAITING) rồi tải lại
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); r?.waiting?.postMessage({ type: 'SKIP_WAITING' }); });
  await sleep(2500);
  await page.goto(`${BASE}/?dev`, { waitUntil: 'load' });
  await sleep(2500);
  await page.getByTestId('continue').first().click({ timeout: 15000 });
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 40000 });
  await measure('C-sau-SW-moi-kich-hoat');
  const cacheKeys2 = await page.evaluate(async () => { const ks = await caches.keys(); const o = {}; for (const k of ks) o[k] = (await (await caches.open(k)).keys()).length; return o; });
  phases.push({ name: 'cache-sau', cacheKeys: cacheKeys2 });
} catch (e) { phases.push({ name: 'FATAL', error: String(e).slice(0, 200) }); }
if (srv) srv.kill();
writeFileSync(`${OUT}/results/${tag}.json`, JSON.stringify({ tag, phases, bad: [...new Set(bad)].slice(0, 20), cons: [...new Set(cons)].slice(0, 30) }, null, 1));
console.log(tag, JSON.stringify(phases.map((p) => [p.name, p.ph, p.bagBlank + '/' + p.bagCells, p.tbLetter?.length, p.error])));
await browser.close();
process.exit(0);
