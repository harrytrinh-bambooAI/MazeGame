// K-260101-400 (cổng G16): máy bé có tự nhận bản lùi không khi 1.0.3 đã nằm trong bộ đệm PWA?
// Một cổng localhost phục vụ lần lượt nhiều bản build (header như vercel.json). Mỗi «lần mở» = bật trình duyệt bằng hồ sơ tạm,
// mở trang gốc, chờ, chụp, đóng hẳn (như bé đóng app). Không đụng máy chủ thật, không đụng hồ sơ trình duyệt của ai.
//
// Dựng bản (mỗi bản: `npx vite build --outDir D/d-<TÊN> --emptyOutDir` trong mã tương ứng):
//   G = 1.0.3 lành · B = 1.0.3 + một dòng `throw` trong src/main.ts ngay trước `const devMode` · R = rollback/1.0.0-safe · O = v0.9.6
// Chạy: PLAYWRIGHT_BROWSERS_PATH=… K400_DIR=D K400_PORT=5380 node tests/offline/k400-pwa-rollback.mjs [a b1 b2 b3 b4 c]
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { chromium, webkit } from '@playwright/test';

const DIR = process.env.K400_DIR;
if (!DIR) throw new Error('Thiếu K400_DIR (thư mục chứa d-G, d-B, d-R, d-O)');
const PORT = Number(process.env.K400_PORT ?? 5380);
const ENGINE = process.env.K400_ENGINE === 'webkit' ? webkit : chromium;
const ORIGIN = `http://localhost:${PORT}`;
const SHOTS = join(DIR, 'shots');
mkdirSync(SHOTS, { recursive: true });

const entryOf = (v) => /src="\.\/build\/(index-[^"]+\.js)"/.exec(readFileSync(join(DIR, `d-${v}`, 'index.html'), 'utf8'))[1];
const ENTRY = Object.fromEntries(['G', 'B', 'R', 'O'].map((v) => [entryOf(v), v]));

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
let live = 'G';
const server = createServer((req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, ORIGIN).pathname)).replace(/^\/+/, '');
  if (!p || p.endsWith('/')) p += 'index.html';
  const file = join(DIR, `d-${live}`, p);
  if (!existsSync(file) || !statSync(file).isFile()) return void res.writeHead(404).end('404');
  const st = statSync(file);
  // Như vercel.json: build/ bất biến, còn lại hỏi lại máy chủ mỗi lần.
  const cache = p.startsWith('build/') ? 'public, max-age=31536000, immutable' : p === 'sw.js' || p === 'index.html' ? 'no-cache' : 'public, max-age=0, must-revalidate';
  const etag = `"${live}-${st.size}-${Math.round(st.mtimeMs)}"`;
  if (req.headers['if-none-match'] === etag) return void res.writeHead(304, { 'Cache-Control': cache, ETag: etag }).end();
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': cache, ETag: etag, 'Content-Length': st.size });
  createReadStream(file).pipe(res);
});
await new Promise((ok, fail) => server.once('error', fail).listen(PORT, ok));

const KIDS = ['An', 'Bi'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Đọc thẳng kho của máy: tên các bé đang được lưu (không phụ thuộc màn hình). */
const savedKids = (page) =>
  page.evaluate(async () => {
    const names = [];
    for (const info of await indexedDB.databases()) {
      if (!info.name || info.name === 'mca-sessionlog') continue;
      const db = await new Promise((ok, fail) => {
        const r = indexedDB.open(info.name);
        r.onsuccess = () => ok(r.result);
        r.onerror = () => fail(r.error);
      });
      for (const store of db.objectStoreNames) {
        if (!/^characters$/i.test(store)) continue;
        const all = await new Promise((ok) => {
          const r = db.transaction(store).objectStore(store).getAll();
          r.onsuccess = () => ok(r.result);
        });
        names.push(...all.map((c) => c.name));
      }
      db.close();
    }
    return names.sort();
  });

async function openApp(profile, label, { seed = false, offline = false, stayMs = 9000, thenLive = null } = {}) {
  const ctx = await ENGINE.launchPersistentContext(profile, { viewport: { width: 932, height: 430 }, hasTouch: true, baseURL: ORIGIN });
  try {
    if (offline) await ctx.setOffline(true);
    const page = ctx.pages()[0] ?? (await ctx.newPage());
    const errors = [];
    const loads = [];
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 80)));
    page.on('load', () => loads.push(1));
    const entry = () => page.evaluate(() => document.querySelector('script[type=module][src*="build/index-"]')?.src.split('/').pop()).catch(() => null);
    let failed = null;
    await page.goto(seed ? '/?dev&res=1' : '/?res=1', { timeout: 30_000 }).catch((e) => (failed = e.message.split('\n')[0]));
    const first = ENTRY[await entry()] ?? '?';
    if (seed) {
      await page.waitForFunction(() => !!window.__mca?.app, undefined, { timeout: 60_000 });
      for (const name of KIDS) await page.evaluate((n) => window.__mca.app.service.createCharacter({ name: n, classId: 'guardian', gender: 'female' }, { starterKit: true }), name);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 60_000 });
    }
    await sleep(stayMs);
    // Để app mở (như bé chuyển sang app khác rồi quay lại, không tải lại trang) trong lúc máy chủ đổi bản.
    if (thenLive) {
      live = thenLive;
      await page.evaluate(() => {
        for (const v of ['hidden', 'visible']) {
          Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
          document.dispatchEvent(new Event('visibilitychange'));
        }
      });
      await sleep(20_000);
    }
    const seen = await page
      .evaluate(() => ({ text: (document.getElementById('ui')?.innerText ?? '').replace(/\s+/g, ' ').trim(), chip: !!document.querySelector('[data-testid=update-chip]'), canvas: !!document.querySelector('#game canvas') }))
      .catch(() => ({ text: '', chip: false, canvas: false }));
    const sw = await page
      .evaluate(async () => {
        const r = await navigator.serviceWorker.getRegistration();
        return { ctl: !!navigator.serviceWorker.controller, waiting: !!r?.waiting, installing: !!r?.installing };
      })
      .catch(() => null);
    const last = ENTRY[await entry()] ?? '?';
    const kids = await savedKids(page).catch(() => []);
    await page.screenshot({ path: join(SHOTS, `${label}.png`) }).catch(() => {});
    const row = {
      mo: label,
      mayChu: live,
      chay: first === last ? last : `${first}→${last}`,
      manHinh: failed ? 'trình duyệt báo không mở được' : !seen.text && !seen.canvas ? 'TRẮNG' : 'vào game',
      nutCapNhat: seen.chip,
      loi: errors.length ? errors[0] : '',
      tuTaiLai: Math.max(0, loads.length - 1),
      beTrongKho: kids.join('+'),
      beTrenManHinh: KIDS.filter((k) => new RegExp(`(^|\\s)${k}($|\\s)`).test(seen.text)).join('+'),
      sw: sw && `${sw.ctl ? 'có SW' : 'chưa SW'}${sw.waiting ? ', bản chờ' : ''}`,
    };
    console.log(JSON.stringify(row));
    return row;
  } finally {
    await ctx.close();
  }
}

const SCENARIOS = {
  // (a) 1.0.3 lành → bản lùi.
  a: async (p) => [
    ((live = 'G'), await openApp(p, 'a-0-caidat-103', { seed: true })),
    ((live = 'R'), await openApp(p, 'a-1-lui')),
    await openApp(p, 'a-2-lui'),
    await openApp(p, 'a-3-lui'),
  ],
  // (b1) 0.9.6 → 1.0.3 hỏng (mở hai lần, SW bản hỏng đã nắm quyền) → bản lùi.
  b1: async (p) => [
    ((live = 'O'), await openApp(p, 'b1-0-caidat-096', { seed: true })),
    ((live = 'B'), await openApp(p, 'b1-1-hong')),
    await openApp(p, 'b1-2-hong'),
    await openApp(p, 'b1-3-hong'),
    ((live = 'R'), await openApp(p, 'b1-4-lui', { stayMs: 2000 })), // bé đóng vội
    await openApp(p, 'b1-5-lui'),
    await openApp(p, 'b1-6-lui'),
  ],
  // (b2) đang 1.0.3 lành, bản kế (cùng 1.0.3) hỏng → bản lùi.
  b2: async (p) => [
    ((live = 'G'), await openApp(p, 'b2-0-caidat-103', { seed: true })),
    ((live = 'B'), await openApp(p, 'b2-1-hong')),
    await openApp(p, 'b2-2-hong'),
    ((live = 'R'), await openApp(p, 'b2-3-lui')),
    await openApp(p, 'b2-4-lui'),
  ],
  // (b3) bản hỏng đã vào máy, lúc lùi máy mất mạng rồi có mạng lại.
  b3: async (p) => [
    ((live = 'G'), await openApp(p, 'b3-0-caidat-103', { seed: true })),
    ((live = 'B'), await openApp(p, 'b3-1-hong')),
    await openApp(p, 'b3-2-hong'),
    ((live = 'R'), await openApp(p, 'b3-3-lui-matmang', { offline: true })),
    await openApp(p, 'b3-4-lui-comang'),
  ],
  // (b4) app hỏng đang để nền, máy chủ lùi, bé quay lại mà không đóng hẳn app.
  b4: async (p) => [
    ((live = 'G'), await openApp(p, 'b4-0-caidat-103', { seed: true })),
    ((live = 'B'), await openApp(p, 'b4-1-hong-de-nen', { thenLive: 'R' })),
    await openApp(p, 'b4-2-dong-han-mo-lai'),
  ],
  // (c) 0.9.6 → 1.0.3.
  c: async (p) => [
    ((live = 'O'), await openApp(p, 'c-0-caidat-096', { seed: true })),
    ((live = 'G'), await openApp(p, 'c-1-103')),
    await openApp(p, 'c-2-103'),
    await openApp(p, 'c-3-103'),
  ],
};

const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SCENARIOS);
try {
  for (const name of want) {
    const profile = mkdtempSync(join(tmpdir(), `k400-${name}-`));
    try {
      const rows = await SCENARIOS[name](profile);
      writeFileSync(join(DIR, `ket-qua-${name}.json`), JSON.stringify(rows, null, 1));
    } catch (e) {
      console.log(`KỊCH BẢN ${name} hỏng: ${e.message.split('\n')[0]}`);
    } finally {
      rmSync(profile, { recursive: true, force: true });
    }
  }
} finally {
  server.closeAllConnections();
  server.close();
}
