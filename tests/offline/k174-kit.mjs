// K-260101-174 (cổng deploy 1.0.3): đồ dùng chung cho bài nâng bản 0.9.6 → bản mới trên CÙNG một cổng localhost, service worker bật.
// Một máy chủ vừa phát bản build vừa chạy hàm API tài khoản của đúng bản đó (kho tệp tạm, dùng chung khi đổi bản). Không đụng máy chủ thật.
// Dựng: ở mỗi cây mã `VITE_ACCOUNT_BASE=http://localhost:5389 npx vite build --outDir <D>/d-O|d-N --emptyOutDir` (O = v0.9.6, N = bản mới).
// Chạy: K174_DIR=<D> K174_OLD=<cây 0.9.6> K174_NEW=<cây mới> [K174_SHOTS=<ảnh>] node tests/offline/k174-upgrade.mjs [mục…]
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

export const DIR = process.env.K174_DIR;
export const PORT = Number(process.env.K174_PORT ?? 5389);
export const ORIGIN = `http://localhost:${PORT}`;
export const SHOTS = process.env.K174_SHOTS ?? join(DIR, 'shots');
mkdirSync(SHOTS, { recursive: true });
const NEW = process.env.K174_NEW;
const OLD = process.env.K174_OLD;
const { chromium } = createRequire(join(NEW, 'package.json'))('@playwright/test');

const load = (tree) => import(pathToFileURL(join(tree, 'tools/relay/vercel-accounts.mjs')).href);
const stores = (tree) => import(pathToFileURL(join(tree, 'tools/relay/accounts-store.mjs')).href);
const store = (await stores(NEW)).fileStore(join(DIR, 'kho-tai-khoan')); // giữ giữa các lượt chạy; bước seed xoá làm lại
const env = { ALLOWED_ORIGINS: '*', ACCOUNTS_REG_PER_MIN: '1000', ACCOUNTS_REG_PER_HOUR: '10000' };
const api = { O: (await load(OLD)), N: (await load(NEW)) };
const handlers = Object.fromEntries(Object.entries(api).map(([k, m]) => [k, [m.makeHandler(false, { env, store }), m.makeHandler(true, { env, store })]]));

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
// `api`: máy chủ tài khoản đang chạy, mặc định đi cùng bản web (`live`); `loginDelay`: ms chờ thêm cho GET ?login=1.
export const server = { live: 'O', api: null, down: false, loginDelay: 0, delay: 0, apiDown: false, log: [] };
const http = createServer((req, res) => {
  if (server.down) return void req.socket.destroy(); // mất mạng: cắt ngang
  const url = new URL(req.url, ORIGIN);
  if (url.pathname.startsWith('/api/accounts')) {
    res.on('finish', () => server.log.push(`${req.method} ${url.pathname.replace(/[A-Z]\d{4}$/, ':id')} → ${res.statusCode}`));
    const run = () => handlers[server.api ?? server.live][url.pathname === '/api/accounts' ? 0 : 1](req, res);
    if (server.apiDown) return void req.socket.destroy(); // chỉ mất máy chủ tài khoản
    const wait = server.delay + (url.searchParams.get('login') ? server.loginDelay : 0); // `delay`: mọi lượt hỏi
    return void (wait ? setTimeout(run, wait) : run());
  }
  let p = normalize(decodeURIComponent(url.pathname)).replace(/^\/+/, '');
  if (!p || p.endsWith('/')) p += 'index.html';
  const file = join(DIR, `d-${server.live}`, p);
  if (!existsSync(file) || !statSync(file).isFile()) return void res.writeHead(404).end('404');
  const st = statSync(file);
  const cache = p.startsWith('build/') ? 'public, max-age=31536000, immutable' : p === 'sw.js' || p === 'index.html' ? 'no-cache' : 'public, max-age=0, must-revalidate';
  const etag = `"${server.live}-${st.size}-${Math.round(st.mtimeMs)}"`;
  if (req.headers['if-none-match'] === etag) return void res.writeHead(304, { 'Cache-Control': cache, ETag: etag }).end();
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': cache, ETag: etag, 'Content-Length': st.size });
  createReadStream(file).pipe(res);
});
await new Promise((ok, fail) => http.once('error', fail).listen(PORT, ok));
export const stop = () => (http.closeAllConnections(), http.close());

const entryOf = (v) => /src="\.?\/?build\/(index-[^"]+\.js)"/.exec(readFileSync(join(DIR, `d-${v}`, 'index.html'), 'utf8'))[1];
export const ENTRY = Object.fromEntries(['O', 'N'].map((v) => [entryOf(v), v]));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Một «máy» = một hồ sơ trình duyệt tạm. `navigator.webdriver` tắt để app chạy đúng luồng của bé (User ID, đồng bộ). */
export async function device(profile = mkdtempSync(join(tmpdir(), 'k174-may-'))) {
  const ctx = await chromium.launchPersistentContext(profile, { channel: 'chromium', args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'], viewport: { width: 932, height: 430 }, hasTouch: true });
  await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { configurable: true, get: () => false }));
  return { ctx, profile, errors: [] };
}
export async function open(m, query = '?res=1', fresh = false) {
  const page = fresh || !m.ctx.pages().length ? await m.ctx.newPage() : m.ctx.pages()[0];
  page.on('pageerror', (e) => m.errors.push(e.message.slice(0, 120)));
  await page.goto(`${ORIGIN}/${query}`, { timeout: 60_000 });
  return page;
}
export const version = (page) =>
  page.evaluate(() => document.querySelector('script[type=module][src*="build/index-"]')?.src.split('/').pop()).then((f) => ENTRY[f] ?? '?').catch(() => '?');
export const screen = (page) =>
  page.evaluate(() => ({ text: (document.getElementById('ui')?.innerText ?? '').replace(/\s+/g, ' ').trim(), chip: !!document.querySelector('[data-testid=update-chip]') })).catch(() => ({ text: '', chip: false }));

/** Đọc THẲNG kho của máy: mọi dòng mọi bảng (trừ nhật ký phiên) + localStorage `mca.*`. */
export const dump = (page) =>
  page.evaluate(async () => {
    const out = {};
    for (const info of await indexedDB.databases()) {
      if (!info.name || info.name === 'mca-sessionlog') continue;
      const db = await new Promise((ok, fail) => {
        const r = indexedDB.open(info.name);
        r.onsuccess = () => ok(r.result);
        r.onerror = () => fail(r.error);
      });
      for (const s of db.objectStoreNames) {
        const os = db.transaction(s).objectStore(s);
        const [keys, vals] = await Promise.all([os.getAllKeys(), os.getAll()].map((r) => new Promise((ok) => (r.onsuccess = () => ok(r.result)))));
        out[`${info.name}.${s}`] = Object.fromEntries(keys.map((k, i) => [JSON.stringify(k), vals[i]]));
      }
      db.close();
    }
    out.local = Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('mca.')).map((k) => [k, localStorage.getItem(k)]));
    return JSON.parse(JSON.stringify(out));
  });

/** Khác nhau giữa hai lần đọc kho: dòng / trường MẤT hoặc ĐỔI (thêm mới liệt riêng). */
export function diff(a, b) {
  const lost = [], changed = [], added = [];
  const walk = (x, y, path) => {
    if (x === y) return;
    if (x && y && typeof x === 'object' && typeof y === 'object') {
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
        if (!(k in y)) lost.push(`${path}/${k} = ${JSON.stringify(x[k]).slice(0, 80)}`);
        else if (!(k in x)) added.push(`${path}/${k} = ${JSON.stringify(y[k]).slice(0, 60)}`);
        else walk(x[k], y[k], `${path}/${k}`);
      }
      return;
    }
    changed.push(`${path}: ${JSON.stringify(x)?.slice(0, 60)} → ${JSON.stringify(y)?.slice(0, 60)}`);
  };
  walk(a, b, '');
  return { lost, changed, added };
}
export const shot = (page, name) => page.screenshot({ path: join(SHOTS, `${name}.png`) }).catch(() => {});
