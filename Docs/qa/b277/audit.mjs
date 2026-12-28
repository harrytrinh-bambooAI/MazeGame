// B-277 · soát mất icon: node Docs/qa/b277/audit.mjs <nhãn> <baseUrl> <engine:chromium|webkit> <sizeId> [shots:all|none]
// Ví dụ: node Docs/qa/b277/audit.mjs live https://me-cung-anh-sang.vercel.app chromium ph932
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium, webkit } from 'playwright';

const [label, base, engine, sizeId, shotsMode = 'none'] = process.argv.slice(2);
const SIZES = {
  web: { w: 1440, h: 900, dpr: 1, touch: false },
  web2: { w: 1440, h: 900, dpr: 2, touch: false },
  ipad: { w: 1180, h: 820, dpr: 2, touch: true },
  ph932: { w: 932, h: 430, dpr: 3, touch: true },
  ph844: { w: 844, h: 390, dpr: 3, touch: true },
  ph667: { w: 667, h: 375, dpr: 2, touch: true },
};
const S = SIZES[sizeId];
const OUT = 'Docs/qa/b277';
mkdirSync(`${OUT}/img`, { recursive: true });
mkdirSync(`${OUT}/results`, { recursive: true });
const tag = `${label}-${engine}-${sizeId}`;
const browser = await (engine === 'webkit' ? webkit : chromium).launch(engine === 'webkit' ? { executablePath: '/Users/harry/Library/Caches/ms-playwright/webkit-2388/pw_run.sh' } : {});
const ctx = await browser.newContext({ viewport: { width: S.w, height: S.h }, deviceScaleFactor: S.dpr, hasTouch: S.touch, isMobile: S.touch && sizeId !== 'ipad' ? true : S.touch });
await ctx.addInitScript(() => {
  const ids = ['move','telegraph','loot','skillK','night','shop','autosell','workshop','pet','hazard','bridge','lightchain','conveyor','fogLamp','rotor','sequence','spawner','anchor','pistonLever','rotroom','minecart','skillPages','variantBook','runeSlot','layers','station','collection','partyHelp','partyRevive'];
  localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
  localStorage.setItem('mca.partyGuide.seen', '1');
});
const page = await ctx.newPage();
const net = { bad: [], failed: [] };
const cons = [];
page.on('console', (m) => { if (['warning', 'error'].includes(m.type())) cons.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
page.on('pageerror', (e) => cons.push(`pageerror: ${String(e).slice(0, 200)}`));
page.on('response', (r) => { if (r.status() >= 400) net.bad.push(`${r.status()} ${r.url().replace(base, '')}`); });
page.on('requestfailed', (r) => net.failed.push(`${r.failure()?.errorText} ${r.url().replace(base, '')}`));

const results = [];
const sleep = (ms) => page.waitForTimeout(ms);

async function audit(screen, state = 'fresh') {
  await sleep(900);
  const r = await page.evaluate(async () => {
    const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const out = { icons: 0, ph: [], nobg: 0, zero: 0, decodeFail: [], imgBroken: 0, emojiFallback: [], tbLetter: [], bagCells: 0, bagBlank: 0, tabsNoIcon: [] };
    const urls = new Set();
    document.querySelectorAll('.icon').forEach((e) => {
      if (!vis(e)) return;
      out.icons++;
      if (e.classList.contains('ph')) { out.ph.push((e.parentElement?.getAttribute('data-testid') || e.parentElement?.className || '?').toString().slice(0, 40)); return; }
      const bg = getComputedStyle(e).backgroundImage;
      if (bg === 'none') { out.nobg++; return; }
      const m = /url\("?([^")]+)"?\)/.exec(bg); if (m) urls.add(m[1]);
    });
    for (const u of urls) {
      const ok = await new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth > 0); i.onerror = () => res(false); i.src = u; setTimeout(() => res('timeout'), 8000); });
      if (ok !== true) out.decodeFail.push(`${ok}:${u.split('/').pop()}`);
    }
    document.querySelectorAll('img').forEach((i) => { if (vis(i) && i.complete && i.naturalWidth === 0) out.imgBroken++; });
    const EM = /[\p{Extended_Pictographic}\uFFFD\u25A1]/u;
    document.querySelectorAll('button, .chip, .tb-key, h1, h2, h3, .bag-item, [data-testid]').forEach((e) => { if (!vis(e) || e.children.length > 3) return; const t = (e.textContent || '').trim(); if (t && t.length < 12 && EM.test(t)) out.emojiFallback.push(t); });
    document.querySelectorAll('.tb-skill').forEach((b) => {
      const key = b.querySelector('.tb-key'); const cv = b.querySelector('canvas'); const lab = b.querySelector('.tb-label')?.textContent || '';
      if (!vis(b) || b.classList.contains('locked')) return;
      if (cv && cv.hidden) out.tbLetter.push(`${b.getAttribute('data-testid')}:"${key?.textContent}" ${lab}`);
    });
    const cells = [...document.querySelectorAll('[data-testid=bag-list] > *, [data-testid=bag-list] .bag-item, [data-testid=bag-list] .item-line')].filter(vis);
    const seen = new Set(); cells.forEach((c) => { if (!seen.has(c) && !cells.some((o) => o !== c && o.contains(c))) { seen.add(c); } });
    seen.forEach((c) => { out.bagCells++; const ic = c.querySelector('.icon:not(.ph)'); if (!ic) out.bagBlank++; });
    document.querySelectorAll('[data-testid=bag-groups] button').forEach((b) => { if (vis(b) && !b.querySelector('.icon:not(.ph)')) out.tabsNoIcon.push(b.textContent?.trim().slice(0, 12) || '?'); });
    out.dpr = window.devicePixelRatio; out.inner = `${innerWidth}x${innerHeight}`;
    const cv = document.querySelector('canvas'); if (cv) { const b = cv.getBoundingClientRect(); out.canvas = `${Math.round(b.width)}x${Math.round(b.height)}@${Math.round(b.x)},${Math.round(b.y)}`; }
    return out;
  }).catch((e) => ({ error: String(e).slice(0, 150) }));
  const miss = (r.ph?.length ?? 0) + (r.nobg ?? 0) + (r.decodeFail?.length ?? 0) + (r.imgBroken ?? 0) + (r.tbLetter?.length ?? 0) + (r.bagBlank ?? 0) + (r.tabsNoIcon?.length ?? 0);
  results.push({ screen, state, miss, ...r, nCons: cons.length });
  if (shotsMode === 'all') await page.screenshot({ path: `${OUT}/img/${tag}-${state}-${screen}.png` }).catch(() => {});
  return r;
}
const app = (fn, arg) => page.evaluate(fn, arg);
async function step(name, fn, state = 'fresh') {
  try { await fn(); } catch (e) { results.push({ screen: name, state, error: String(e).slice(0, 160), miss: -1 }); return; }
  await audit(name, state);
}

try {
  await page.goto(`${base}/?dev`, { waitUntil: 'load' });
  await page.getByTestId('register-name').waitFor({ timeout: 30000 });
  await audit('01-dang-ky');
  await page.getByTestId('register-name').click();
  await page.keyboard.type('Kem');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 40000 });
  await audit('02-trong-tran');
  await step('03-sau-cap-do', () => app(async () => {
    const a = window.__mca.app;
    await a.cmd('dev.grant', { exp: 3000 });
    for (let i = 0; i < 60; i++) await a.service.dispatch({ type: 'reward.claim', charId: a.store.get().charId, requestId: `b277-${i}`, source: { kind: 'boss', key: `run:b277-${i}`, bossId: 'moss_bear', regionId: 'forest', level: 1 } });
    await a.equipBest(); a.store.set({ toasts: [] });
  }));
  await step('04-tam-dung', () => app(() => window.__mca.app.pause()));
  await app(() => window.__mca.app.resume());
  await step('05-balo-trong-tran', async () => { await app(() => window.__mca.app.openBag()); await page.getByTestId('bag-list').waitFor({ timeout: 8000 }); });
  const groups = await page.locator('[data-testid=bag-groups] button').count();
  for (let i = 0; i < groups; i++) await step(`05-balo-tab${i + 1}`, async () => { await page.locator('[data-testid=bag-groups] button').nth(i).click(); });
  await step('05-balo-banhanh', async () => { await page.locator('[data-testid=bag-groups] button').first().click(); await page.getByTestId('bag-quicksell').click({ force: true, timeout: 5000 }); });
  await page.keyboard.press('Escape');
  for (const tab of ['bag', 'shop', 'craft', 'pet', 'collection'])
    await step(`06-can-cu-${tab}`, () => app(async (t) => { const a = window.__mca.app; await a.openBase(a.store.get().charId, t); }, tab));
  await step('07-cai-dat', () => app(() => window.__mca.app.openSettings()));
  await step('08-hanh-trinh', () => app(() => window.__mca.app.openJourneys()));
  await step('09-lang', () => app(async () => { const a = window.__mca.app; await a.enterVillage(a.store.get().charId); }));
  await step('10-thang', () => app(() => { const a = window.__mca.app; a.store.set({ screen: 'victory', summary: { ...(a.run ?? {}) } }); }));
  await step('11-danh-sach-nv', () => app(async () => { await window.__mca.app.switchPlayer(); }));
  await step('12-sanh-choi-cung', async () => { await page.getByTestId('open-lobby').click({ force: true, timeout: 5000 }); await sleep(800); });
  // trạng thái 2: tải lại (service worker giữ đệm)
  await page.goto(`${base}/?dev`, { waitUntil: 'load' });
  await sleep(2500);
  await page.goto(`${base}/?dev`, { waitUntil: 'load' });
  const sw = await page.evaluate(async () => (await navigator.serviceWorker?.getRegistrations?.())?.length ?? -1);
  results.push({ screen: 'sw-registrations', state: 'reload', miss: 0, sw });
  await page.getByTestId('continue').first().click({ timeout: 15000 });
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 40000 });
  await audit('13-trong-tran', 'reload');
  await step('14-balo', async () => { await app(() => window.__mca.app.openBag()); await page.getByTestId('bag-list').waitFor({ timeout: 8000 }); }, 'reload');
} catch (e) { results.push({ screen: 'FATAL', error: String(e).slice(0, 200), miss: -1 }); }
writeFileSync(`${OUT}/results/${tag}.json`, JSON.stringify({ tag, size: S, results, net, cons: [...new Set(cons)].slice(0, 40) }, null, 1));
const ok = results.filter((r) => r.miss !== -1 && !r.error).length;
console.log(`${tag}: ${ok}/${results.length} màn đã soát, tổng icon mất ${results.reduce((a, r) => a + Math.max(0, r.miss ?? 0), 0)}, net ${net.bad.length}/${net.failed.length}, console ${new Set(cons).size}`);
await browser.close();
