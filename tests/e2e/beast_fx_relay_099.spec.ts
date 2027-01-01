// K-251231-987: máy KHÁCH chơi chung thấy đúng bốn clip mới và thú (relay cục bộ, cổng ngẫu nhiên, không gọi máy chủ thật).
// Chạy: PW_PORT=5376 npx playwright test --project=chromium --workers=1 tests/e2e/beast_fx_relay_099.spec.ts
import { mkdirSync, readFileSync } from 'node:fs';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze } from './helpers';

const SHOTS = process.env['SHOTS'] ?? 'test-results/beastfx099';
mkdirSync(SHOTS, { recursive: true });

const aux: Record<string, unknown> = {};
const find = (o: any) => {
  if (!o || typeof o !== 'object') return;
  if (o.skill?.id?.startsWith('tal_beastmaster_')) aux[o.skill.id] = o.skill;
  Object.values(o).forEach(find);
};
find(JSON.parse(readFileSync('src/content/data/talents.json', 'utf8')));

let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

const run = <T,>(page: Page, body: string) => page.evaluate(`(async () => { const m = window.__mca.maze(); const w = m.world; const h = w.heroes[0]; ${body} })()`) as Promise<T>;

async function player(browser: Browser, name: string, vp: { width: number; height: number }): Promise<Page> {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  await page.goto('/?res=1&cls4');
  await page.locator('.class-card', { has: page.getByTestId('head-beastmaster') }).click();
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}&cls4`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('net-pick-lan').click();
  return page;
}

test('khách thấy đạn Trượng, Gấu Chắn, Dây Siết, Roi Hoa, sói và chim của chủ phòng', async ({ browser }) => {
  test.setTimeout(900_000);
  const errs: string[] = [];
  const host = await player(browser, 'Chu', { width: 667, height: 375 });
  await host.getByTestId('lobby-create').click();
  await host.getByTestId('create-ok').click();
  const code = (await host.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  const guest = await player(browser, 'Bong', { width: 932, height: 430 });
  guest.on('pageerror', (e) => errs.push(e.message));
  await guest.getByTestId(`room-card-${code}`).click();
  await expect(host.getByTestId('lobby-start')).toBeEnabled({ timeout: 30_000 });
  await host.getByTestId('lobby-start').click();
  for (const p of [host, guest]) await waitForMaze(p);
  for (const p of [host, guest]) await p.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 60_000 });
  await host.evaluate(() => window.__mca!.partyCalm());

  await guest.waitForFunction("['beasts.wolf_run.side','fx_beastmaster.beaststaff_bolt.side','fx_beastmaster.vinewhip_bloom.side'].every((k) => window.__mca.maze().anims.exists(k))", null, { timeout: 120_000 });
  // Khách ghi lại mọi clip đã hiện. Nội tại Roi Hoa của chủ phòng được đặt tay ở cả hai máy (bé mới tạo chưa có nút cây).
  await run(guest, "window.__seen = new Set(); m.game.events.on('postrender', () => { for (const o of m.children.list) { const k = o.anims?.currentAnim?.key; if (k && o.visible) window.__seen.add(k); } }); h.bloomPct = 0.02;");
  const foes = (dx: number) => run(host, `const live = w.enemies.filter((x) => x.alive); live.forEach((e, i) => { e.hp = e.maxHp = 1e9; e.stunUntil = e.freezeUntil = w.time + 600000; e.pos.x = e.prev.x = i < 3 ? h.pos.x + ${dx} + i * 6 : -4000; e.pos.y = e.prev.y = h.pos.y + (i < 3 ? (i - 1) * 24 : 0); }); h.setFacing(1, 0); h.mana = h.maxMana = 999; h.cooldownUntil = {}; w.beasts.length = 0;`);
  const seen = (re: string) => guest.waitForFunction(`[...window.__seen].some((k) => /${re}/.test(k))`, null, { timeout: 60_000 });
  const cast = async (skill: string) => {
    await run(host, `h.skills = { ...h.skills, K: ${skill} }; h.cooldownUntil = {}; h.mana = 999;`);
    await expect(async () => {
      await host.keyboard.up('k');
      await host.keyboard.down('k');
      await host.waitForFunction('(window.__mca.maze().world.heroes[0].cooldownUntil.K ?? 0) > 0', null, { timeout: 5_000 });
    }).toPass({ timeout: 60_000 });
    await host.keyboard.up('k');
  };
  const shot = (n: string) => guest.screenshot({ path: `${SHOTS}/khach-${n}.png` });

  await foes(110);
  await run(host, "h.weapon = 'beaststaff';");
  await host.keyboard.down('j');
  await seen('beaststaff_bolt');
  await shot('dan-truong');
  await host.keyboard.up('j');

  await foes(90);
  await cast(JSON.stringify(aux['tal_beastmaster_he1_f0']));
  await seen('tal_beastmaster_he1_f0');
  await seen('beasts\\.bear');
  await shot('gau-chan');

  await foes(90);
  await cast(JSON.stringify(aux['tal_beastmaster_he1_f1']));
  await seen('tal_beastmaster_he1_f1');
  await shot('day-siet');

  await foes(60);
  await run(host, "h.weapon = 'vinewhip'; h.bloomPct = 0.02; h.bloomReadyAt = 0; h.hp = Math.round(h.maxHp / 2);");
  await host.keyboard.down('j');
  await seen('vinewhip_bloom');
  await shot('roi-hoa');
  await host.keyboard.up('j');

  await foes(110);
  await run(host, "h.weapon = 'whistle';");
  const kit = (id: string) => `[...window.__mca.app.content.classKit.skills].find((s) => s.id === 'kit_beastmaster_${id}')`;
  await cast(kit('sinhvat_10'));
  await seen('beasts\\.wolf_(run|bite)');
  await cast(kit('sinhvat_20'));
  await seen('beasts\\.bird');
  await shot('chim');

  const keys = await guest.evaluate(() => [...(window as unknown as { __seen: Set<string> }).__seen].filter((k) => /beast/.test(k)));
  console.log('khách thấy', JSON.stringify(keys));
  expect(keys).not.toContain('fx_beastmaster.kit_beastmaster_sinhvat_30.side'); // Gấu Chắn không mượn nền Gọi Gấu
  expect(errs).toEqual([]);
  await host.context().close();
  await guest.context().close();
});
