// (bản sao hạ tầng lan_party.spec cho TC-091-10-6) Chơi chung 3 người qua LAN (Giai đoạn 2): relay thật (tools/lan-server.mjs, cổng ngẫu nhiên) + 3 trình duyệt (2 điện thoại 667×375 · 932×430, 1 máy tính)
// tạo/vào phòng, bắt đầu một màn rừng, đi, đánh, bé ngã → đỡ dậy, nút Giúp, rớt mạng/nối lại, tới cổng ra. Ảnh ở test-results-stage2/shots/.
// Chạy: npx playwright test -c playwright.stage2.config.ts --workers=1 tests/e2e/lan_party.spec.ts
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze } from '../../../../tests/e2e/helpers';


let relay: LanServer;
test.beforeAll(async () => {
  relay = await startLanServer({ port: 0, host: '127.0.0.1' });
});
test.afterAll(async () => {
  await relay.close();
});

interface Player {
  ctx: BrowserContext;
  page: Page;
  name: string;
  size: { width: number; height: number };
  touch: boolean;
}

type PartyView = NonNullable<ReturnType<NonNullable<Window['__mca']>['party']>>;
const view = (p: Player) => p.page.evaluate(() => window.__mca!.party()) as Promise<PartyView | null>;
const shot = (p: Player, name: string) => p.page.screenshot({ path: `test-results-stage2/shots/${p.name}-${p.size.width}x${p.size.height}-${name}.png` });

const lobbyUrl = () => `/?res=1&lobby&lan=127.0.0.1:${relay.port}`;
const PARTY_CARDS = ['partyHelp', 'partyRevive'];

/** US-091-15: bật TALENT_LIVE chỉ ở máy này (dữ liệu bundle không có hook) bằng cách đổi module JSON mà Vite phục vụ (dạng `export const live = false`); máy không bật = "máy cũ" không có cờ `eng`. */
async function liveTalents(ctx: BrowserContext) {
  await ctx.route(/\/content\/data\/talents\.json/, async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: (await res.text()).replace(/export const live = false/, 'export const live = true') });
  });
}

async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }, touch: boolean, showCards = false, live = false): Promise<Player> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
  if (live) await liveTalents(ctx);
  const page = await ctx.newPage();
  // ALL_TUTORIALS đã gồm 2 thẻ chơi chung (K-161) → máy cần xem thẻ phải LOẠI chúng ra, không thì thẻ không bao giờ hiện.
  const seen = showCards ? ALL_TUTORIALS.filter((id) => !PARTY_CARDS.includes(id)) : ALL_TUTORIALS;
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1'); // hướng dẫn chơi cùng có e2e riêng (party_guide.spec.ts)
  }, seen);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.goto(lobbyUrl());
  await expect(page.getByTestId('lobby')).toBeVisible();
  await page.getByTestId('net-pick-lan').click(); // DES-NET-01: màn chọn cách chơi (A) luôn hiện trước sảnh
  return { ctx, page, name, size, touch };
}

const tap = (p: Player, id: string) => (p.touch ? p.page.getByTestId(id).tap() : p.page.getByTestId(id).click());
async function twoInMaze(browser: Browser, liveA: boolean, liveB: boolean) {
  const A = await newPlayer(browser, 'Bơ', { width: 667, height: 375 }, true, false, liveA);
  const B = await newPlayer(browser, 'Sữa', { width: 932, height: 430 }, true, false, liveB);
  await tap(A, 'lobby-create');
  await tap(A, 'create-ok');
  const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  await B.page.getByTestId(`room-card-${code}`).click();
  await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 15_000 });
  await tap(A, 'lobby-start');
  for (const p of [A, B]) await waitForMaze(p.page);
  for (const p of [A, B]) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 30_000 });
  await A.page.evaluate(() => window.__mca!.partyCalm());
  return { A, B };
}


test('TC-091-10-6 · Thử Đội trong phòng chung 2 người: nhận một mình, đồng đội đứng yên, không treo', async ({ browser }) => {
  test.setTimeout(240_000);
  const { A, B } = await twoInMaze(browser, true, true);
  const app = (p: Player, code: string) => p.page.evaluate(`(async () => { const app = window.__mca.app; ${code} })()`);
  const lvl = async (p: Player) => p.page.evaluate(() => { const m = window.__mca!.maze() as unknown as { world?: { level?: { id?: string } } } | null; return m?.world?.level?.id ?? null; });
  await app(A, `app.updateSettings({ cheats: true }); await app.runCheat('level 30');`);
  console.log('PARTY trước', JSON.stringify(await view(A)).slice(0, 200), 'level', await lvl(A));
  const id = await app(A, `return app.store.get().charId;`);
  await app(A, `app.startStory('${id}', 'TL-guardian-30');`);
  await A.page.waitForTimeout(1500);
  const txt = await A.page.evaluate(() => document.body.innerText.slice(-200));
  console.log('SAU startStory trong phòng:', JSON.stringify(txt));
  for (let k = 0; k < 6; k++) {
    const go = A.page.getByRole('button', { name: /Lên đường/ });
    if (await go.count()) { await go.first().click(); break; }
    const next = A.page.getByRole('button', { name: /Tiếp/ });
    if (await next.count()) await next.first().click(); else await A.page.waitForTimeout(500);
  }
  await A.page.waitForTimeout(6000);
  console.log('A level sau', await lvl(A), 'party A', JSON.stringify(await view(A)).slice(0, 160));
  console.log('B level', await lvl(B), 'party B', JSON.stringify(await view(B)).slice(0, 160));
  const q = await A.page.evaluate(() => JSON.stringify((window.__mca!.maze() as any)?.world?.quests?.map((x: any) => ({ tpl: x.templateId, goal: x.goal, target: x.target }))));
  console.log('A quests', q);
  await A.page.screenshot({ path: `${process.cwd()}/Docs/qa/tc091-r2/tiara/shots/10-6-A-${Date.now()}.png` });
  await B.page.screenshot({ path: `${process.cwd()}/Docs/qa/tc091-r2/tiara/shots/10-6-B-${Date.now()}.png` });
  await A.ctx.close();
  await B.ctx.close();
});
