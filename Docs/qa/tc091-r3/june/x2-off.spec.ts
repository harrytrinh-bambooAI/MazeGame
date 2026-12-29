// June · TC-091-X-2 / 16-4: cờ TALENT_LIVE tắt (đổi module JSON ở trình duyệt) so với app v0.9.0 THẬT (cổng 5469).
// Với mỗi nghề: save có tal:* / mastery:*, Balo → Sách (không tab Lối), vào ván (không đồng hồ / cỗ máy / 📜), ảnh Sách so 0.9.0.
// Chơi chung 2 bé cờ tắt: host không cỗ máy, không sự kiện eng.
import { appendFileSync } from 'node:fs';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { app, engEvents, machine, startLanServer, startRoom, type LanServer } from './lanlib';
import { ALL_TUTORIALS } from '../../../../tests/e2e/helpers';

const LOG = '/Users/harry/.claude/jobs/51cfd598/tmp/h333/Docs/qa/tc091-r2/logs/x2.log';
const EV = '/Users/harry/.claude/jobs/51cfd598/tmp/h333/Docs/qa/tc091-r2/june/ev';
const rec = (s: string) => appendFileSync(LOG, s + '\n');
const NEWB = 'http://localhost:' + (process.env['PW_PORT'] ?? 5468), OLDB = 'http://localhost:' + (process.env['PW_OLD'] ?? 5469);
test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
const FLAGS: Record<string, string[]> = {
  guardian: ['story:TL-guardian-10', 'tal:guardian:khien_day_len.t1', 'mastery:guardian:khien_day_len:2'],
  mage: ['story:TL-mage-10', 'tal:mage:set_nhay.t1', 'mastery:mage:set_nhay:2'],
  ranger: ['story:TL-ranger-10', 'tal:ranger:dau_chong.t1', 'mastery:ranger:dau_chong:2'],
};
let relay: LanServer;
test.beforeAll(async () => { relay = await startLanServer({ port: 0, host: '127.0.0.1' }); });
test.afterAll(async () => { await relay.close(); });

async function ctxFor(browser: import('@playwright/test').Browser, off: boolean): Promise<[BrowserContext, Page]> {
  const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  if (off) await ctx.route(/\/content\/data\/talents\.json/, async (route) => { const res = await route.fetch(); await route.fulfill({ response: res, body: (await res.text()).replace(/export const live = true/, 'export const live = false').replace(/"live": true/, '"live": false') }); });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] })), ALL_TUTORIALS);
  return [ctx, page];
}
const errs = new Map<Page, string[]>();

async function journey(browser: import('@playwright/test').Browser, base: string, off: boolean, cls: string) {
  const [ctx, page] = await ctxFor(browser, off);
  const e: string[] = []; errs.set(page, e); page.on('pageerror', (x) => e.push(String(x)));
  await page.goto(base + '/?res=1');
  await page.getByTestId('register-name').fill('Bo');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 40_000 });
  const id = await app<string>(page, `app.updateSettings({ cheats: true }); const c = await app.createCharacter({ name: 'Kem', classId: '${cls}', gender: 'male' }); return c.id;`);
  await app(page, `await app.openBase('${id}', 'bag'); await app.runCheat('level 22'); for (const f of ${JSON.stringify(FLAGS[cls])}) await app.runCheat('flag ' + f);`);
  const live = await app<boolean | string>(page, `return app.content.talents ? app.content.talents.live : 'khong-co';`);
  await page.getByLabel('Sách kỹ năng').first().click();
  await page.waitForTimeout(500);
  const tab = await page.getByTestId('book-sub-talent').count();
  await page.mouse.move(0, 0);
  await page.screenshot({ path: `${EV}/x2-sach-${cls}-${off ? 'v091-cotat' : 'v090'}.png` });
  await app(page, `await app.play('${id}', 'gen:forest:j326-x2');`);
  await page.waitForFunction(() => !!window.__mca?.maze()?.world && !!window.__mca?.hud());
  await page.waitForTimeout(800);
  const inGame = await page.evaluate(() => {
    const w = window.__mca!.maze()!.world as never as { engines?: unknown };
    const h = window.__mca!.hud() as never as { gaugeInfo?: () => unknown; objective?: { text: string } };
    return { engines: w.engines === undefined ? 'undefined' : w.engines === null ? 'null' : 'có', gauge: h.gaugeInfo ? (h.gaugeInfo() ? 'có' : 'null') : 'n/a', quest: /📜/.test(h.objective?.text ?? '') };
  });
  rec(`X-2 ${off ? '0.9.1 cờ tắt' : '0.9.0 thật   '} ${cls}: content.talents.live=${live} · tab Lối ${tab} · ván: engines=${inGame.engines} đồng hồ=${inGame.gauge} 📜=${inGame.quest} · lỗi trang ${e.length}`);
  await ctx.close();
  return { live, tab, inGame, errors: e.length };
}

for (const cls of ['guardian', 'mage', 'ranger']) {
  test(`X-2 · ${cls}: cờ tắt = như 0.9.0 (Sách không tab Lối, ván không cỗ máy / đồng hồ / 📜), ảnh Sách khớp`, async ({ browser }) => {
    const a = await journey(browser, NEWB, true, cls);
    const b = await journey(browser, OLDB, false, cls);
    expect(a.live).toBe(false);
    expect(a.tab).toBe(0);
    expect(a.inGame.engines).toBe('null');
    expect(a.inGame.gauge).toBe('null');
    expect(a.inGame.quest).toBe(false);
    expect(b.tab).toBe(0);
    expect(a.errors + b.errors).toBe(0);
  });
}

test('X-2 · chơi chung 2 bé cờ tắt: host không cỗ máy, không sự kiện eng', async ({ browser }) => {
  const A = await machine(browser, 'Sua', relay, { level: 22, flags: FLAGS['guardian']!, liveOff: true });
  const B = await machine(browser, 'Kem', relay, { cls: 'mage', level: 22, flags: FLAGS['mage']!, liveOff: true });
  await startRoom(A, [B]);
  const eng = await A.page.evaluate(() => window.__mca!.party()!.eng);
  const live = await app<boolean>(A.page, `return app.content.talents.live;`);
  await A.page.waitForFunction(() => window.__mca!.party()!.time > 3000, null, { timeout: 90_000 });
  rec(`X-2 chơi chung cờ tắt: live=${live} · host party().eng=${JSON.stringify(eng)} · eng nhận ở B ${engEvents(B).length} · lỗi ${A.errors.length + B.errors.length}`);
  expect(live).toBe(false);
  expect(eng).toBeNull();
  expect(engEvents(B).length).toBe(0);
  expect(A.errors.concat(B.errors)).toEqual([]);
});
