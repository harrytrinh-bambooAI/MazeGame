// K-831 (S98-30 / DN-0): hình nghề ẩn chỉ nạp khi trong màn có bé cần. Đo số tệp atlas, MB tải, bộ nhớ texture.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5577/lan RELAY_PORT=5577 PW_PORT=5377 npx playwright test --project=chromium --workers=1 tests/e2e/hero_lazy_k831
import { mkdirSync } from 'node:fs';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials } from './helpers';

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5577);
const SHOTS = process.env['SHOTS'] ?? 'test-results/k831';
mkdirSync(SHOTS, { recursive: true });

const HIDDEN = /^(assassin|alchemist)_/;
const textures = (page: Page) => page.evaluate(() => window.__mca!.maze()!.textures.getTextureKeys());
const heroTextures = (page: Page) => page.evaluate(() => (window.__mca!.maze() as unknown as { heroViews: { sprite: { texture: { key: string } } }[] }).heroViews.map((v) => v.sprite.texture.key));

async function player(browser: Browser, name: string, cls?: 'assassin', cls2 = !!cls) {
  const ctx = await browser.newContext({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errs: string[] = [];
  const files = new Map<string, number>();
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('response', (r) => {
    const m = /\/assets\/atlases\/([^?]+\.png)/.exec(r.url());
    if (m) void r.body().then((b) => files.set(m[1]!, b.length)).catch(() => {});
  });
  await skipTutorials(page);
  await page.goto(cls2 ? '/?res=2&cls2' : '/?res=2');
  await expect(page.getByTestId('register-name')).toBeFocused({ timeout: 60_000 });
  await page.keyboard.type(name);
  if (cls) await page.locator('.class-card', { hasText: 'Sát Thủ' }).click();
  await page.getByTestId('start').click();
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 180_000 });
  await page.waitForTimeout(2500);
  return { ctx, page, errs, files, name };
}
type P = Awaited<ReturnType<typeof player>>;

async function report(label: string, p: P) {
  const mb = await p.page.evaluate(() => {
    const tm = window.__mca!.game.textures;
    let b = 0;
    for (const k of tm.getTextureKeys()) if (!k.startsWith('__') && !k.startsWith('ph_')) b += (tm.get(k).source[0]?.width ?? 0) * (tm.get(k).source[0]?.height ?? 0) * 4;
    return b / 1048576;
  });
  const dl = [...p.files.values()].reduce((a, b) => a + b, 0) / 1048576;
  console.log(`K831 ${label}: ${p.files.size} tệp atlas png, tải ${dl.toFixed(1)} MB, texture ${mb.toFixed(0)} MB, tệp hình nghề ẩn ${[...p.files.keys()].filter((k) => HIDDEN.test(k)).length}`);
}

test('bé Hộ Vệ: không nạp hình Sát Thủ, Dược Sĩ', async ({ browser }) => {
  test.setTimeout(600_000);
  const p = await player(browser, 'Bo');
  await report('Hộ Vệ', p);
  await p.page.screenshot({ path: `${SHOTS}/1-ho-ve.png` });
  expect((await textures(p.page)).filter((k) => HIDDEN.test(k))).toEqual([]);
  expect((await heroTextures(p.page))[0]).toContain('guardian_');
  expect(p.errs).toEqual([]);
  await p.ctx.close();
});

test('bé Sát Thủ: đủ hình của mình, không kèm Dược Sĩ', async ({ browser }) => {
  test.setTimeout(600_000);
  const p = await player(browser, 'Kem', 'assassin');
  await report('Sát Thủ', p);
  await p.page.screenshot({ path: `${SHOTS}/2-sat-thu.png` });
  const keys = (await textures(p.page)).filter((k) => HIDDEN.test(k));
  expect(keys.length).toBe(2);
  expect(keys.every((k) => k.startsWith('assassin_'))).toBe(true);
  expect((await heroTextures(p.page))[0]).toContain('assassin_');
  expect(p.errs).toEqual([]);
  await p.ctx.close();
});

async function enter(p: P, cls: string, code?: string): Promise<string> {
  return p.page.evaluate(
    async ({ url, name, cls, code }) => {
      const mod = '/src/net/session.ts';
      const { LanSession } = await import(/* @vite-ignore */ mod);
      const app = (window as unknown as { __mca: { app: Record<string, unknown> & { character: { gender: string }; store: { set(p: object): void } } } }).__mca.app;
      const s = new LanSession({ url, kind: 'internet', WebSocketCtor: WebSocket as never, hero: { cls, g: app.character.gender === 'male' ? 'm' : 'f', lv: 1, n: name }, storage: localStorage, cls2: true });
      if (code) s.join(code);
      else s.create();
      for (let i = 0; i < 300 && !s.room.code; i++) await new Promise((r) => setTimeout(r, 100));
      (window as unknown as { __s: unknown }).__s = s;
      app['lobbySess'] = s;
      app.store.set({ partyAutoOpen: true, screen: 'journeys' });
      return s.room.code ?? '';
    },
    { url: RELAY_URL, name: p.name, cls, code },
  );
}

test('phòng hai máy: máy Hộ Vệ thấy đúng bạn Sát Thủ; đường nạp bù dựng lại đúng bạn', async ({ browser }) => {
  test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5577/lan');
  test.setTimeout(1_200_000);
  const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
  const host = await player(browser, 'Bo', undefined, true); // chủ phòng phải bật ?cls2 thì phòng mới nhận Sát Thủ
  const mate = await player(browser, 'Kem', 'assassin');
  const code = await enter(host, 'guardian');
  await enter(mate, 'assassin', code);
  await expect.poll(() => host.page.evaluate(() => (window as unknown as { __s: { room: { members: { away?: boolean; hero: unknown; sum?: unknown }[] } } }).__s.room.members.filter((m) => !m.away && m.hero && m.sum).length), { timeout: 60_000 }).toBe(2);
  await host.page.getByTestId('lobby-start').tap();
  for (const p of [host, mate]) await p.page.waitForFunction(() => !!window.__mca?.maze() && !!window.__mca.party(), null, { timeout: 180_000 });
  await expect.poll(async () => (await heroTextures(host.page)).filter((k) => k.startsWith('assassin_')).length, { timeout: 60_000 }).toBe(1);
  await expect.poll(async () => (await heroTextures(mate.page)).map((k) => k.split('_')[0]).sort(), { timeout: 60_000 }).toEqual(['assassin', 'guardian']);
  await host.page.waitForTimeout(1500);
  expect((await textures(host.page)).filter((k) => k.startsWith('alchemist_'))).toEqual([]);
  await host.page.screenshot({ path: `${SHOTS}/3-phong-may-ho-ve.png` });
  await mate.page.screenshot({ path: `${SHOTS}/4-phong-may-sat-thu.png` });

  expect([...host.errs, ...mate.errs], 'chưa gỡ gì: không lỗi').toEqual([]);

  // Đường nạp bù (bạn vào muộn / đang chờ): gỡ hình Sát Thủ khỏi máy Hộ Vệ và quên đã hỏi → phải tự nạp lại, dựng lại đúng bạn.
  await host.page.evaluate(() => {
    const sc = window.__mca!.maze() as unknown as { heroViews: { destroy(): void }[]; askedArt: Set<string>; textures: { getTextureKeys(): string[]; remove(k: string): void }; anims: { anims: { keys(): string[] }; remove(k: string): void } };
    sc.heroViews[1]!.destroy();
    sc.heroViews.length = 1;
    // Chân dung Sát Thủ trên HUD đang giữ khung của atlas sắp gỡ giả → gỡ cùng (trong game, hình chỉ bị trả sau khi HUD đã dừng).
    const hud = window.__mca!.hud() as unknown as { teamPics: ({ destroy(): void } | null)[] };
    hud.teamPics.forEach((p, i) => (p?.destroy(), (hud.teamPics[i] = null)));
    for (const k of [...sc.anims.anims.keys()]) if (k.startsWith('assassin_')) sc.anims.remove(k);
    for (const k of sc.textures.getTextureKeys()) if (k.startsWith('assassin_')) sc.textures.remove(k);
    sc.askedArt.clear();
  });
  await expect.poll(async () => (await heroTextures(host.page))[1], { timeout: 60_000 }).toContain('assassin_');
  await host.page.waitForTimeout(1000);
  await host.page.screenshot({ path: `${SHOTS}/5-nap-bu.png` });
  expect([...host.errs, ...mate.errs]).toEqual([]);
  await host.ctx.close();
  await mate.ctx.close();
  await relay.close();
});
