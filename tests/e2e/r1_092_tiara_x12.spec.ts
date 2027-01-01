// K-251229-370 · Tiara R1 · TC-092-X-12 (AC-092-5-4, 5-5): chơi chung 1 / 2 / 3 bé đổi Lối ở Làng rồi vào ván: loadout ghế (host.eng), HUD đồng hồ cỗ máy (gaugeInfo) khớp Lối đã đổi.
// Relay LOCAL thật (tools/lan-server.mjs, cổng ngẫu nhiên). Chạy: PW_PORT=5272 npx playwright test --project=chromium --workers=1 --output=<dir> tests/e2e/r1_092_tiara_x12.spec.ts
import { mkdirSync, appendFileSync } from 'node:fs';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { startLanServer, type LanServer } from '../../tools/lan-server.mjs';
import { ALL_TUTORIALS, waitForMaze } from './helpers';

const OUT = '/Users/harry/.claude/jobs/51cfd598/tmp/t370shots/x12';
mkdirSync(OUT, { recursive: true });
let relay: LanServer;
test.beforeAll(async () => { relay = await startLanServer({ port: 0, host: '127.0.0.1' }); });
test.afterAll(async () => { await relay.close(); });

type Pl = { ctx: BrowserContext; page: Page; name: string; lane: { kinds: string[]; next: string; after: string[] } };
const SIZES = [{ width: 667, height: 375 }, { width: 932, height: 430 }, { width: 812, height: 375 }];

/** Đổi sang Lối thứ 2 ở Làng (lệnh `talent.pick`) nếu `swap`; trả kind cỗ máy [Lối cũ, Lối mới]. */
async function pick(page: Page, swap: boolean) {
  return page.evaluate(async (swap) => {
    const app = window.__mca!.app as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    const ch = () => app.service.view(app.store.get().charId).character;
    const branches: { laneId: string }[] = app.content.talents.trees.find((t: { classId: string }) => t.classId === ch().classId).branches;
    const kind = (id: string) => app.content.engines.lanes.find((l: { id: string }) => l.id === id).engine as string;
    const next = branches[swap ? 1 : 0]!.laneId;
    if (swap) await app.cmd('talent.pick', { laneId: next, levelId: 'village' });
    return { kinds: [kind(branches[0]!.laneId), kind(next)], next, after: Object.keys(ch().flags).filter((f) => f.startsWith(`tal:${ch().classId}:`) && f.endsWith('.t0')) };
  }, swap);
}
async function newPlayer(browser: Browser, name: string, size: { width: number; height: number }, swap: boolean): Promise<Pl> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript((ids) => {
    localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
    localStorage.setItem('mca.partyGuide.seen', '1');
  }, ALL_TUTORIALS);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill(name);
  await page.keyboard.press('Enter');
  await waitForMaze(page);
  const lane = await pick(page, swap);
  await page.goto(`/?res=1&lobby&lan=127.0.0.1:${relay.port}`);
  await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 60_000 });
  await page.getByTestId('net-pick-lan').click();
  return { ctx, page, name, lane };
}

for (const n of [2, 3]) {
  test(`X-12 · ${n} máy đổi Lối khác nhau ở Làng rồi vào ván chung`, async ({ browser }) => {
    test.setTimeout(600_000);
    const swaps = [true, false, true].slice(0, n); // máy 0 + máy 2 đổi sang Lối 2; máy 1 giữ Lối đầu
    const ps: Pl[] = [];
    for (let i = 0; i < n; i++) ps.push(await newPlayer(browser, ['Bơ', 'Sữa', 'Kem'][i]!, SIZES[i]!, swaps[i]!));
    const [A, ...rest] = ps as [Pl, ...Pl[]];
    await A.page.getByTestId('lobby-create').tap();
    await A.page.getByTestId('create-ok').tap();
    const code = (await A.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    for (const p of rest) await p.page.getByTestId(`room-card-${code}`).click();
    await expect(A.page.getByTestId('lobby-start')).toBeEnabled({ timeout: 30_000 });
    await A.page.getByTestId('lobby-start').tap();
    for (const p of ps) await waitForMaze(p.page);
    for (const p of ps) await p.page.waitForFunction(() => window.__mca!.party()?.net === 'ok' && window.__mca!.party()!.time > 300, null, { timeout: 60_000 });
    await A.page.waitForTimeout(2500);
    const hv = await A.page.evaluate(() => { const v = window.__mca!.party()!; return { role: v.role, eng: v.eng }; });
    const expected = ps.map((p) => p.lane.kinds[1]!);
    const readG = (p: Pl) => p.page.evaluate(() => { const g = (window.__mca!.hud() as unknown as { gaugeInfo(): { label: string } | null }).gaugeInfo(); return g ? g.label : null; });
    // Khách chỉ hiện đồng hồ sau khi thấy một đòn cỗ máy của mình (gaugeHit.engSeen): cho từng máy đánh thử tới 25 s.
    const gauges: (string | null)[] = [];
    for (const p of ps) {
      let g = await readG(p);
      for (let i = 0; i < 6 && !g; i++) { await p.page.keyboard.press('KeyK'); await p.page.keyboard.press('Space'); await p.page.keyboard.press('KeyJ'); await p.page.waitForTimeout(1000); g = await readG(p); }
      gauges.push(g);
    }
    const t0s = ps.map((p) => p.lane.after);
    appendFileSync(`${OUT}/results.jsonl`, JSON.stringify({ tc: 'X-12', n, hv, expected, gauges, t0s }) + '\n');
    for (const [i, p] of ps.entries()) await p.page.screenshot({ path: `${OUT}/x12-n${n}-p${i}.png`, timeout: 30_000 });
    expect(hv.role).toBe('host');
    expect(hv.eng, 'host có cỗ máy').not.toBeNull();
    expect(hv.eng!.length, 'đủ ghế').toBe(n);
    expect(hv.eng, 'loadout ghế đúng Lối mới của từng bé').toEqual(expected);
    for (const [i, t] of t0s.entries()) expect(t.length, `bé ${i}: ${swaps[i] ? 'đổi → 1 cờ T0 của Lối mới' : 'không đổi → chưa có cờ T0'}`).toBe(swaps[i] ? 1 : 0);
    expect(gauges[0], 'HUD host: đồng hồ đúng Lối mới').toMatch(/Giáo Xuyên Nảy/);
    for (const [i, g] of gauges.entries()) expect(g, `HUD máy ${i}: có đồng hồ cỗ máy sau khi đánh`).not.toBeNull();
    for (const [i, g] of gauges.entries()) expect(g, `HUD máy ${i} khớp Lối đã đổi`).toMatch(swaps[i] ? /Giáo Xuyên Nảy/ : /Khiên Dày Lên/);
    for (const p of ps) await p.ctx.close();
  });
}
