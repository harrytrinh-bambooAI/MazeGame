import { spawn, execFileSync, type ChildProcess } from 'node:child_process';
import { cpSync, copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, submitCreate } from './helpers';

// B-K-251228-281: atlas không mã băm trong tên từng bị service worker giữ mãi bản cũ (Balo mất icon, chiêu sai hiệu ứng).
// Bản A (hoặc SW cũ 0.8.1) lưu atlas X → bản B đổi nội dung X → bấm 🔄: trang phải dùng atlas mới (có hình), save còn nguyên.
// Cổng preview: PW_UPD_PORT (mặc định PW_PORT + 2 để không đụng app_update.spec).
const PORT = Number(process.env['PW_UPD_PORT'] ?? Number(process.env['PW_PORT'] ?? 5199) + 2);
const ORIGIN = `http://localhost:${PORT}`;
const ROOT = process.cwd();
const ATLAS = 'assets/atlases/icons_core.png'; // bản B thay bằng nội dung của icons_ui.png
const ATLAS_B_SRC = 'assets/atlases/icons_ui.png';
// B-293: mọi tệp tĩnh không băm trong tên (ui/, icons/, config/…) cũng phải đi theo mã băm, không chỉ atlas.
const FILE2 = 'ui/regions/' + readdirSync(join(ROOT, 'public/ui/regions')).sort()[0]!;
const FILE2_B_SRC = 'ui/regions/' + readdirSync(join(ROOT, 'public/ui/regions')).sort()[1]!;
let tmp = '';
let server: ChildProcess | null = null;
const dirOf = (v: 'a' | 'legacy' | 'b') => join(tmp, v);
const sha = (p: string) => createHash('sha256').update(readFileSync(p)).digest('hex');

async function serve(v: 'a' | 'legacy' | 'b') {
  stop();
  server = spawn('npx', ['vite', 'preview', '--outDir', dirOf(v), '--port', String(PORT), '--strictPort', '--host', 'localhost'], { cwd: ROOT, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${ORIGIN}/sw.js`);
      if (r.ok && (await r.text()).includes('mca-')) return;
    } catch {
      /* chưa lên */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('vite preview không lên');
}
function stop() {
  if (server?.pid) {
    try {
      process.kill(-server.pid);
    } catch {
      server.kill();
    }
  }
  server = null;
}
const marker = (v: string) => `<meta name="mca-build" content="${v}">`;
const buildOf = (page: Page) => page.evaluate(() => document.querySelector('meta[name=mca-build]')?.getAttribute('content')).catch(() => null);
/** sha256 + số điểm ảnh không trong suốt của atlas mà trang nhận được (đi qua service worker). */
const atlasSeen = (page: Page) =>
  page.evaluate(async (u) => {
    const buf = await (await fetch(u)).arrayBuffer();
    const d = await crypto.subtle.digest('SHA-256', buf);
    const bmp = await createImageBitmap(new Blob([buf]));
    const cv = new OffscreenCanvas(bmp.width, bmp.height);
    const cx = cv.getContext('2d')!;
    cx.drawImage(bmp, 0, 0);
    const px = cx.getImageData(0, 0, bmp.width, bmp.height).data;
    let solid = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i]! > 0) solid++;
    return { sha: Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join(''), solid };
  }, ATLAS);
/** Toàn bộ save: mọi bản ghi của mọi IndexedDB (nơi game lưu nhân vật) + khoá localStorage `mca.*` trừ cờ offline/cài đặt. */
const lsSave = (page: Page) =>
  page.evaluate(async () => {
    const out: Record<string, unknown> = {};
    for (const info of await indexedDB.databases()) {
      if (!info.name || info.name === 'mca-sessionlog') continue; // nhật ký phiên chơi: đổi theo mỗi lần mở, không phải save
      const db = await new Promise<IDBDatabase>((res, rej) => {
        const r = indexedDB.open(info.name!);
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
      for (const store of Array.from(db.objectStoreNames)) {
        if (store === 'backups') continue; // bản sao lưu tự động (tạo trễ lúc khởi động) — không phải save
        out[`idb:${info.name}/${store}`] = await new Promise((res, rej) => {
          const r = db.transaction(store).objectStore(store).getAll();
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        });
      }
      db.close();
    }
    for (const [k, v] of Object.entries(localStorage)) if (k.startsWith('mca.') && !/offline|settings|playtest/.test(k)) out[`ls:${k}`] = v;
    return out;
  });

test.describe.configure({ mode: 'serial' });
test.beforeAll(async () => {
  test.setTimeout(240_000);
  tmp = mkdtempSync(join(tmpdir(), 'mca-swatlas-'));
  execFileSync('npx', ['vite', 'build', '--outDir', dirOf('a'), '--emptyOutDir'], { cwd: ROOT, stdio: 'ignore' });
  cpSync(dirOf('a'), dirOf('legacy'), { recursive: true });
  cpSync(dirOf('a'), dirOf('b'), { recursive: true });
  for (const v of ['a', 'legacy', 'b'] as const) {
    const idx = join(dirOf(v), 'index.html');
    writeFileSync(idx, readFileSync(idx, 'utf8').replace('<head>', `<head>${marker(v === 'b' ? 'B' : 'A')}`));
  }
  // SW 0.8.1 (không mã băm, ignoreSearch, carryOver mọi atlas): điền SHELL như bản build thật.
  const shell = /const SHELL = (\[.*\]);/.exec(readFileSync(join(dirOf('a'), 'sw.js'), 'utf8'))![1]!;
  writeFileSync(join(dirOf('legacy'), 'sw.js'), readFileSync('tests/e2e/fixtures/sw-legacy-081.js', 'utf8').replace("'__VERSION__'", '"legacy0081"').replace('__SHELL__', shell));
  // Bản B: đổi nội dung atlas, như một lần phát hành mới → bước build ghi mã băm mới vào sw.js.
  copyFileSync(join(dirOf('b'), ATLAS_B_SRC), join(dirOf('b'), ATLAS));
  const newHash = createHash('sha1').update(readFileSync(join(dirOf('b'), ATLAS))).digest('hex').slice(0, 8);
  const swB = join(dirOf('b'), 'sw.js');
  let swSrc = readFileSync(swB, 'utf8');
  expect(swSrc).toContain(`"${ATLAS}":"`);
  swSrc = swSrc.replace(new RegExp(`"${ATLAS}":"[0-9a-f]{8}"`), `"${ATLAS}":"${newHash}"`).replace(/const VERSION = "[^"]*"/, 'const VERSION = "bbbbbbbbbbbb"');
  writeFileSync(swB, swSrc);
  copyFileSync(join(dirOf('b'), FILE2_B_SRC), join(dirOf('b'), FILE2));
  const h2 = createHash('sha1').update(readFileSync(join(dirOf('b'), FILE2))).digest('hex').slice(0, 8);
  expect(swSrc).toContain(`"${FILE2}":"`);
  writeFileSync(swB, swSrc.replace(new RegExp(`"${FILE2}":"[0-9a-f]{8}"`), `"${FILE2}":"${h2}"`));
  expect(sha(join(dirOf('a'), FILE2)), 'A và B khác nội dung tệp ui').not.toBe(sha(join(dirOf('b'), FILE2)));
  expect(sha(join(dirOf('a'), ATLAS)), 'A và B phải khác nội dung atlas').not.toBe(sha(join(dirOf('b'), ATLAS)));
});
test.afterAll(() => {
  stop();
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});

for (const from of ['a', 'legacy'] as const) {
  test(`B-281 · ${from === 'a' ? 'bản A' : 'SW cũ 0.8.1'} → bản B đổi atlas: tự cập nhật, trang dùng atlas + tệp mới, save còn`, async ({ browser }) => {
    test.setTimeout(180_000);
    await serve(from);
    const ctx = await browser.newContext({ baseURL: ORIGIN, viewport: { width: 667, height: 375 }, hasTouch: true });
    await ctx.addInitScript((ids) => {
      if (!localStorage.getItem('mca.settings.v1')) localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    }, ALL_TUTORIALS);
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/?res=1');
    await page.getByTestId('register-name').fill('Bao');
    await submitCreate(page, 'tap');
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 30_000 }).toBe(true);
    // đợi SW lưu atlas X (tải dần lúc "warm")
    await expect.poll(() => page.evaluate((u) => caches.match(u, { ignoreSearch: true }).then((r) => !!r), ATLAS), { timeout: 60_000 }).toBe(true);
    await page.waitForTimeout(1500);
    await page.goto('/?res=1');
    expect(await buildOf(page)).toBe('A');
    const a = await atlasSeen(page);
    expect(a.sha, 'bản A thấy atlas A').toBe(sha(join(dirOf(from), ATLAS)));
    const before = await lsSave(page);
    expect(JSON.stringify(before)).toContain('Bao');

    await serve('b');
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
    // B-293: đang ở màn tiêu đề → tự lên bản B, không bấm 🔄.
    await expect.poll(() => buildOf(page), { timeout: 40_000 }).toBe('B');

    const b = await atlasSeen(page);
    expect(b.sha, 'sau cập nhật trang nhận atlas mới').toBe(sha(join(dirOf('b'), ATLAS)));
    expect(b.sha).not.toBe(a.sha);
    const f2 = await page.evaluate(async (u) => {
      const d = await crypto.subtle.digest('SHA-256', await (await fetch(u)).arrayBuffer());
      return Array.from(new Uint8Array(d), (x) => x.toString(16).padStart(2, '0')).join('');
    }, FILE2);
    expect(f2, 'tệp ui không băm tên cũng nhận bản mới').toBe(sha(join(dirOf('b'), FILE2)));
    expect(b.solid, 'atlas mới có hình').toBeGreaterThan(1000);
    expect(await lsSave(page), 'save giữ nguyên').toEqual(before);
    await expect(page.getByText('Bao').first()).toBeVisible();
    // atlas cũ không còn trong bất kỳ cache nào
    const stale = await page.evaluate(async (u) => {
      const out: string[] = [];
      for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if ((r.url.includes(u) || r.url.includes('ui/regions/')) && !r.url.includes('?h=')) out.push(`${k} ${r.url}`);
      return out;
    }, ATLAS);
    expect(stale).toEqual([]);
    expect(errors).toEqual([]);
    await ctx.close();
    stop();
  });
}
