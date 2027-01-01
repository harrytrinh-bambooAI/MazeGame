// R3 mục 8: WebKit iPad 1180x820 dpr2: map Bơ (Xạ thủ) CÓ PET, đổi vùng, rồi CHƠI TỔ ĐỘI (2 máy, relay local); đo texture MB < 270.
import { mkdirSync } from 'node:fs';
import { expect, test, type Page, type Browser } from '@playwright/test';
import { startRelayServer } from '../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze } from '../tests/e2e/helpers';

const OUT = process.env['R3_OUT'] ?? '/Users/harry/.claude/jobs/51cfd598/tmp/h406out/ipad';
mkdirSync(OUT, { recursive: true });
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? 'ws://127.0.0.1:5571/lan';
const UA = 'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const mem = (page: Page) => page.evaluate(() => {
  const tm = window.__mca!.game.textures; let bytes = 0, n = 0; const big: string[] = [];
  for (const k of tm.getTextureKeys()) { if (k.startsWith('__') || k.startsWith('ph_')) continue; const s = tm.get(k).source[0]; if (!s || !s.width) continue; bytes += s.width * s.height * 4; n++; if (s.width * s.height >= 1_000_000) big.push(`${k}:${Math.round(s.width * s.height * 4 / 1048576)}`); }
  return { n, mb: Math.round(bytes / 1048576), big };
});
const mk = async (browser: Browser, name: string) => {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
  const page = await ctx.newPage();
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await skipTutorials(page);
  await page.goto('/?res=2');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  const pr = await page.evaluate(async () => { const a = window.__mca!.app; a.updateSettings({ cheats: true } as never); await a.runCheat('level 30'); const r = await a.cmd('pet.choose', { petId: 'titach' }); return JSON.stringify(r).slice(0, 120) + ' lv=' + a.character!.level + ' pet=' + a.character!.petId; });
  console.log('R3PET', name, pr);
  return { ctx, page, errs };
};
test('solo: Bơ Xạ thủ có pet, đổi vùng, texture < 270 MB', async ({ browser }) => {
  const A = await mk(browser, 'Bo');
  const out: string[] = [];
  for (const [label, id] of [['Rừng', 'gen:forest:r3a'], ['Mỏ', 'gen:crystal_mine:r3b'], ['Làng', 'village'], ['Lâu Đài', 'gen:sun_moon_castle:r3c'], ['Rừng lại', 'gen:forest:r3d']] as const) {
    expect(await A.page.evaluate((l) => window.__mca!.load(l, 'ranger', 'r3'), id), label).toBe(true);
    await A.page.waitForTimeout(3000);
    const m = await mem(A.page);
    const pet = await A.page.evaluate(() => window.__mca!.app.character?.petId ?? 'null');
    out.push(`${label}: ${m.n} tex ${m.mb} MB pet=${pet}`);
    await A.page.screenshot({ path: `${OUT}/solo-${label}.png` });
    expect(m.mb, label).toBeLessThan(270);
  }
  console.log('R3SOLO ' + out.join(' | '));
  expect(A.errs, A.errs.join('\n')).toEqual([]);
  await A.ctx.close();
});
test('tổ đội 2 máy WebKit: vào ván + đổi vùng (Làng), texture < 270 MB, ảnh không trống', async ({ browser }) => {
  const relay = await startRelayServer({ port: 5571, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
  try {
    const A = await mk(browser, 'Bo'); const B = await mk(browser, 'Kem');
    const enter = (p: Page, name: string, code?: string) => p.evaluate(async ({ url, name, code }) => {
      const mod = '/src/net/session.ts';
      const { LanSession } = await import(/* @vite-ignore */ mod);
      const app = (window as any).__mca.app;
      const s = new LanSession({ url, kind: 'internet', WebSocketCtor: WebSocket as never, hero: { cls: 'ranger', g: 'm', lv: 12, n: name }, storage: localStorage });
      if (code) s.join(code); else s.create();
      for (let i = 0; i < 200 && !(s.room.phase === 'lobby' && s.room.code); i++) await new Promise((r) => setTimeout(r, 100));
      (window as any).__s = s; app['lobbySess'] = s; app.store.set({ partyAutoOpen: true, screen: 'journeys' });
      return s.room.code ?? '';
    }, { url: RELAY_URL, name, code });
    const code = await enter(A.page, 'Bo');
    await enter(B.page, 'Kem', code);
    await expect(A.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 60_000 });
    await A.page.getByTestId('lobby-start').tap();
    for (const p of [A.page, B.page]) await p.waitForFunction(() => !!window.__mca?.maze() && !!window.__mca.party(), null, { timeout: 120_000 });
    await A.page.waitForTimeout(4000);
    const ma = await mem(A.page); const mb = await mem(B.page);
    console.log(`R3PARTY host ${ma.n} tex ${ma.mb} MB big=${ma.big.join(',')} | guest ${mb.n} tex ${mb.mb} MB big=${mb.big.join(',')}`);
    await A.page.screenshot({ path: `${OUT}/party-host.png` }); await B.page.screenshot({ path: `${OUT}/party-guest.png` });
    expect(ma.mb, 'host').toBeLessThan(270); expect(mb.mb, 'guest').toBeLessThan(270);
    // R4 mục 1b: đổi vùng trong tổ đội (về Làng chung) → vẫn < 270 MB, hình còn.
    await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.finished = true; m.partyEnded = true; m.hostLink?.end('win'); return window.__mca.app.completeLevel(); })()`);
    for (const p of [A.page, B.page]) await expect(p.getByTestId('victory')).toBeVisible({ timeout: 60_000 });
    await A.page.getByTestId('victory-village').tap();
    for (const p of [A.page, B.page]) await p.waitForFunction(() => window.__mca!.maze()?.world.level.id === 'village' && !!window.__mca!.party(), null, { timeout: 120_000 });
    await A.page.waitForTimeout(5000);
    const va = await mem(A.page); const vb = await mem(B.page);
    const lv = await Promise.all([A.page, B.page].map((p) => p.evaluate(() => ({ lvl: window.__mca!.maze()!.world.level.id, heroes: window.__mca!.maze()!.world.heroes.length, views: window.__mca!.maze()!.heroViews.filter((v: any) => v.sprite.visible).length }))));
    console.log(`R4VILLAGE host ${va.n} tex ${va.mb} MB | guest ${vb.n} tex ${vb.mb} MB | ${JSON.stringify(lv)}`);
    await A.page.screenshot({ path: `${OUT}/village-host.png` }); await B.page.screenshot({ path: `${OUT}/village-guest.png` });
    expect(va.mb, 'host làng').toBeLessThan(270); expect(vb.mb, 'guest làng').toBeLessThan(270);
    expect(lv.map((x) => x.heroes)).toEqual([2, 2]);
    expect([...A.errs, ...B.errs], [...A.errs, ...B.errs].join('\n')).toEqual([]);
  } finally { await relay.close(); }
});
