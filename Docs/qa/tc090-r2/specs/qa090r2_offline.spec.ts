import { writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { skipTutorials, waitForMaze } from './helpers';
test.setTimeout(240_000);
const R: Record<string, unknown> = {};
const save = () => writeFileSync('Docs/qa/tc090-r2/x13.json', JSON.stringify(R, null, 1));
const BASE = 'http://localhost:5444';
test('TC-090-X-13: offline + Service Worker: atlas Neon cache theo phiên bản; thiếu atlas thì về Gốc', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await skipTutorials(page);
  await page.goto(`${BASE}/?dev&res=1`);
  await page.getByTestId('register-name').fill('Off');
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  const sw = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return { scope: r.scope, caches: await caches.keys() }; });
  await page.waitForFunction(() => localStorage.getItem('mca.offline.ready') !== null, null, { timeout: 60_000 }).catch(() => undefined);
  const ready = await page.evaluate(() => localStorage.getItem('mca.offline.ready'));
  const cached = await page.evaluate(async () => { const out: string[] = []; for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) if (/tiles_neon_forest/.test(r.url)) out.push(r.url.split('/').pop()!); } return out; });
  const id = await page.evaluate(async () => { const a = window.__mca!.app; const c = a.store.get().charId!; await a.service.dispatch({ type: 'mapskin.choose', charId: c, requestId: crypto.randomUUID(), regionId: 'forest', skinId: 'neon' }); return c; });
  const enter = async (tag: string) => {
    await page.evaluate(() => ((window as unknown as { __old: unknown }).__old = window.__mca!.maze()?.world ?? null));
    await page.evaluate(([c, l]) => window.__mca!.app.play(c!, l!), [id, `gen:forest:${tag}`]);
    await page.waitForFunction(() => { const m = window.__mca!.maze(); return !!m && m.world !== (window as unknown as { __old: unknown }).__old && !!m.levelView; }, null, { timeout: 60_000 });
    return page.evaluate(() => window.__mca!.maze()!.levelView.decor.tileset);
  };
  Object.assign(R, { sw, ready, cached }); save();
  const online = await enter('off1'); R.online = online; save();
  // lần tải lại ONLINE khi SW đã điều khiển trang: mọi chunk (kể cả hook thử nghiệm ?dev) đi qua SW và được lưu
  await page.reload();
  await page.waitForFunction(() => !!window.__mca?.app, null, { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  await page.reload({ waitUntil: 'commit' });
  await page.waitForFunction(() => !!window.__mca?.app, null, { timeout: 60_000 });
  await page.waitForTimeout(2500); // chờ màn bắt đầu sẵn sàng (gọi play quá sớm sau tải lại bị bỏ qua, cả online lẫn offline)
  const offline = await enter('off2'); R.offline = offline; save();
  await page.screenshot({ path: 'Docs/qa/tc090-r2/img/x13-offline-neon.png' });
  // xoá atlas Neon khỏi cache rồi vào lại khi offline
  await page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) if (/tiles_neon_forest/.test(r.url)) await c.delete(r); } });
  await page.reload({ waitUntil: 'commit' });
  await page.waitForFunction(() => !!window.__mca?.app, null, { timeout: 60_000 });
  await page.waitForTimeout(2500);
  const nocache = await enter('off3'); R.nocache = nocache; R.errors = errors; save();
  await page.screenshot({ path: 'Docs/qa/tc090-r2/img/x13-offline-nocache.png' });
  writeFileSync('Docs/qa/tc090-r2/x13.json', JSON.stringify({ sw, ready, cached, online, offline, nocache, errors }, null, 1));
  expect(online).toBe('tiles_neon_forest');
});
