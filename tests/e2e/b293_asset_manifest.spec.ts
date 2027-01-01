import { spawn, execFileSync, type ChildProcess } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, submitCreate } from './helpers';

// B-K-251228-293: bản build sinh assets/asset-manifest.json (bộ atlas + số frame + mã băm). App tải theo sổ, đếm frame; cache cũ/lệch số → xoá và tải lại đúng bộ.
// Cổng preview: PW_AM_PORT (mặc định PW_PORT + 3).
const PORT = Number(process.env['PW_AM_PORT'] ?? Number(process.env['PW_PORT'] ?? 5199) + 3);
const ORIGIN = `http://localhost:${PORT}`;
const ROOT = process.cwd();
const SET = 'icons_core';
let tmp = '';
let server: ChildProcess | null = null;
type Reg = { version: string; sets: { key: string; png: Record<string, { path: string; hash: string }>; json: Record<string, { path: string; hash: string }>; frames: Record<string, number> }[]; files: Record<string, string> };

test.describe.configure({ mode: 'serial' });
test.beforeAll(async () => {
  test.setTimeout(240_000);
  tmp = mkdtempSync(join(tmpdir(), 'mca-am-'));
  execFileSync('npx', ['vite', 'build', '--outDir', tmp, '--emptyOutDir'], { cwd: ROOT, stdio: 'ignore' });
  server = spawn('npx', ['vite', 'preview', '--outDir', tmp, '--port', String(PORT), '--strictPort', '--host', 'localhost'], { cwd: ROOT, stdio: 'ignore', detached: true });
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`${ORIGIN}/assets/asset-manifest.json`)).ok) return;
    } catch {
      /* chưa lên */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('vite preview không lên');
});
test.afterAll(() => {
  if (server?.pid) {
    try {
      process.kill(-server.pid);
    } catch {
      server.kill();
    }
  }
  if (tmp) rmSync(tmp, { recursive: true, force: true });
});

async function enter(page: Page) {
  await page.goto('/?res=1&dev');
  await page.getByTestId('register-name').fill('Bao');
  await submitCreate(page, 'tap');
  await page.waitForFunction(() => !!(window as unknown as { __mca?: { maze(): unknown } }).__mca?.maze(), null, { timeout: 40_000 });
}
const framesOf = (page: Page, key: string) => page.evaluate((k) => (window as unknown as { __mca: { maze(): { textures: { exists(k: string): boolean; get(k: string): { getFrameNames(): string[] } } } } }).__mca.maze().textures.get(k).getFrameNames().length, key);

test('sổ asset-manifest: số frame tải được = số trong sổ cho mọi bộ; đường dẫn có mã băm', async ({ browser }) => {
  test.setTimeout(180_000);
  const ctx = await browser.newContext({ baseURL: ORIGIN, viewport: { width: 667, height: 375 }, hasTouch: true });
  await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  const page = await ctx.newPage();
  const warns: string[] = [];
  page.on('console', (m) => m.type() === 'warning' && warns.push(m.text()));
  const urls: string[] = [];
  page.on('request', (r) => /atlases\/.*\.(png|json)/.test(r.url()) && urls.push(r.url()));
  await enter(page);
  const appUrls = [...urls]; // chỉ các yêu cầu của app (trước khi test tự tải tệp)
  const reg = (await (await page.request.get('/assets/asset-manifest.json')).json()) as Reg;
  expect(reg.sets.length).toBeGreaterThan(50);
  // mọi bộ: file JSON phát hành có đúng số frame như sổ
  const fileCounts = await page.evaluate(async (sets) => {
    const out: Record<string, number> = {};
    for (const s of sets) {
      const j = (await (await fetch(s.json['1']!.path)).json()) as { frames?: unknown };
      out[s.key] = Array.isArray(j.frames) ? j.frames.length : Object.keys((j.frames ?? {}) as object).length;
    }
    return out;
  }, reg.sets);
  for (const s of reg.sets) expect(fileCounts[s.key], `${s.key} frame trong tệp`).toBe(s.frames['1']);
  // bộ đã nạp vào game: số frame trong texture = sổ
  const loaded = await page.evaluate((keys) => keys.filter((k) => (window as unknown as { __mca: { maze(): { textures: { exists(k: string): boolean } } } }).__mca.maze().textures.exists(k)), reg.sets.map((s) => s.key));
  expect(loaded.length).toBeGreaterThan(10);
  for (const k of loaded) expect(await framesOf(page, k), `${k} frame trong game`).toBe(reg.sets.find((s) => s.key === k)!.frames['1']);
  // mọi bộ game đã nạp được xin đúng đường dẫn kèm mã băm của sổ (png + json)
  const asked = new Set(appUrls.map((u) => new URL(u).pathname.slice(1) + new URL(u).search));
  for (const k of loaded) {
    const set = reg.sets.find((s) => s.key === k)!;
    for (const f of [set.png['1']!, set.json['1']!]) expect(asked.has(`${f.path}?h=${f.hash}`), `${f.path} xin kèm ?h=${f.hash}`).toBe(true);
  }
  expect(warns.filter((w) => w.includes('[asset-manifest]'))).toEqual([]);
  await ctx.close();
});

test('cache lệch số frame → xoá và tải lại đúng bộ, ghi 1 dòng cảnh báo', async ({ browser }) => {
  test.setTimeout(180_000);
  const ctx = await browser.newContext({ baseURL: ORIGIN, viewport: { width: 667, height: 375 }, hasTouch: true });
  await ctx.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  const page = await ctx.newPage();
  const warns: string[] = [];
  page.on('console', (m) => m.type() === 'warning' && m.text().includes('[asset-manifest]') && warns.push(m.text()));
  page.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await enter(page);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 30_000 }).toBe(true);
  const reg = (await (await page.request.get('/assets/asset-manifest.json')).json()) as Reg;
  const want = reg.sets.find((s) => s.key === SET)!;
  const jsonPath = want.json['1']!.path;
  // đợi SW lưu bộ này, rồi đầu độc: bản cũ thiếu một nửa frame
  await expect.poll(() => page.evaluate((p) => caches.keys().then(async (ks) => { for (const k of ks) for (const r of await (await caches.open(k)).keys()) if (r.url.includes(p)) return true; return false; }), jsonPath), { timeout: 60_000 }).toBe(true);
  await page.evaluate(async (p) => {
    for (const k of await caches.keys()) {
      const c = await caches.open(k);
      for (const r of await c.keys()) {
        if (!r.url.includes(p)) continue;
        const j = (await (await c.match(r))!.json()) as { frames: unknown[] | Record<string, unknown> };
        const half = Array.isArray(j.frames) ? j.frames.slice(0, Math.floor(j.frames.length / 2)) : Object.fromEntries(Object.entries(j.frames).slice(0, Math.floor(Object.keys(j.frames).length / 2)));
        await c.put(r, new Response(JSON.stringify({ ...j, frames: half }), { headers: { 'content-type': 'application/json' } }));
      }
    }
  }, jsonPath);
  warns.length = 0;
  await page.goto('/?res=1&dev'); // máy đã có nhân vật: chọn thẻ nhân vật rồi vào ván
  await page.getByRole('button', { name: /Bao/ }).first().tap();
  await page.waitForFunction(() => !!(window as unknown as { __mca?: { maze(): unknown } }).__mca?.maze(), null, { timeout: 40_000 });
  await expect.poll(() => warns.length, { timeout: 30_000 }).toBe(1);
  expect(warns[0]).toContain(SET);
  await expect.poll(() => framesOf(page, SET), { timeout: 30_000 }).toBe(want.frames['1']);
  // cache đã được thay bằng bản đúng số frame
  const cached = await page.evaluate(async (p) => {
    for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (r.url.includes(p)) { const j = (await (await (await caches.open(k)).match(r))!.json()) as { frames: unknown }; return Array.isArray(j.frames) ? j.frames.length : Object.keys(j.frames as object).length; }
    return -1;
  }, jsonPath);
  expect(cached).toBe(want.frames['1']);
  expect(warns).toHaveLength(1);
  await ctx.close();
});
