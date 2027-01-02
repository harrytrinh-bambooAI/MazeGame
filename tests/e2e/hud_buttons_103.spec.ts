import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ALL_TUTORIALS, newGameByKeyboard, submitCreate } from './helpers';

// K-260101-284 (thẻ 266, 217): ◀ bảng đua không bị ✖ che; viên đo cỗ máy không bị hàng đồng đội che (hình và vùng chạm, đo bằng getBoundingClientRect).
// Chạy: PW_PORT=5377 npx playwright test --workers=1 tests/e2e/hud_buttons_103.spec.ts
// Ca đội cần relay tại chỗ: VITE_RELAY_URL=ws://127.0.0.1:5487/lan RELAY_PORT=5487 đặt trước lệnh trên.
const SHOTS = process.env['SHOTS'] ?? '/Users/harry/IdeaProjects/MazeGame/.claude/boards/K-284';
mkdirSync(SHOTS, { recursive: true });

type Box = { left: number; top: number; right: number; bottom: number; width: number; height: number };
const rect = (page: Page, testid: string) => page.getByTestId(testid).first().evaluate((e) => e.getBoundingClientRect().toJSON() as Box);
const overlap = (a: Box, b: Box) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
/** Chạm đúng tâm nút thì tới chính nút đó. */
const onTop = (page: Page, testid: string) =>
  page.getByTestId(testid).first().evaluate((e) => {
    const r = e.getBoundingClientRect();
    return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
  });

for (const vp of [
  { width: 667, height: 375 },
  { width: 932, height: 430 },
]) {
  test.describe(`bảng đua ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, hasTouch: true, isMobile: true });
    test('◀ không bị ✖ che, chạm tâm đóng được bảng', async ({ page }) => {
      await newGameByKeyboard(page, 'Bo');
      await page.evaluate(async () => {
        await window.__mca!.app.endMaze();
        window.__mca!.app.openJourneys('forest');
      });
      await page.getByTestId('journey-race').tap();
      await expect(page.getByTestId('race-hub')).toBeVisible();
      await page.screenshot({ path: `${SHOTS}/dua-${vp.width}x${vp.height}.png` });
      const [back, close] = [await rect(page, 'race-back'), await rect(page, 'race-hub-close')];
      expect(overlap(back, close)).toBe(false);
      expect(Math.min(back.width, back.height)).toBeGreaterThanOrEqual(44);
      expect(await onTop(page, 'race-back')).toBe(true);
      await page.getByTestId('race-back').tap();
      await expect(page.getByTestId('race-hub')).toHaveCount(0);
    });
  });
}

const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
test.describe('viên đo cỗ máy trong đội 3 bé', () => {
  test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5487/lan RELAY_PORT=5487');
  for (const vp of [
    { width: 667, height: 375 },
    { width: 932, height: 430 },
  ]) {
    test(`${vp.width}x${vp.height}: không đè hàng đồng đội, cả hai chạm được`, async ({ browser }) => {
      test.setTimeout(360_000);
      const { startRelayServer } = await import('../../tools/relay/relay-server.mjs');
      const relay = await startRelayServer({ port: Number(process.env['RELAY_PORT'] ?? 5487), host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 60_000 });
      const mk = async (name: string) => {
        const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        await page.addInitScript((ids) => {
          localStorage.setItem('mca.settings.v1', JSON.stringify({ tutorialSeen: ids, coachDone: ['*'] }));
          localStorage.setItem('mca.partyGuide.seen', '1');
        }, ALL_TUTORIALS);
        await page.goto('/?res=1');
        await page.getByTestId('register-name').fill(name);
        await submitCreate(page);
        await page.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 30_000 });
        return { ctx, page, name };
      };
      const enter = (p: { page: Page; name: string }, code?: string) =>
        p.page.evaluate(
          async ({ url, name, code }) => {
            const mod = '/src/net/session.ts';
            const { LanSession } = await import(/* @vite-ignore */ mod);
            const a = (window as unknown as { __mca: { app: Record<string, unknown> & { store: { set(p: object): void } } } }).__mca.app;
            const s = new LanSession({ url, kind: 'internet', WebSocketCtor: WebSocket as never, hero: { cls: 'guardian', g: 'm', lv: 1, n: name }, storage: localStorage });
            if (code) s.join(code);
            else s.create();
            for (let i = 0; i < 200 && !(s.room.phase === 'lobby' && s.room.code); i++) await new Promise((r) => setTimeout(r, 100));
            a['lobbySess'] = s;
            a.store.set({ partyAutoOpen: true, screen: 'journeys' });
            return s.room.code ?? '';
          },
          { url: RELAY_URL, name: p.name, code },
        );
      const kids = [await mk('Bo'), await mk('Sua'), await mk('Kem')];
      const a = kids[0]!;
      const code = await enter(a);
      for (const p of kids.slice(1)) await enter(p, code);
      await expect(a.page.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 30_000 });
      await a.page.getByTestId('lobby-start').tap();
      for (const p of kids) await p.page.waitForFunction(() => !!window.__mca?.maze() && !!window.__mca.party(), null, { timeout: 90_000 });
      // Cỗ máy giả cho máy đo: chỉ cần viên đo hiện.
      await a.page.evaluate(() => {
        const m = window.__mca!.maze() as unknown as { gauge(): unknown };
        const lane = window.__mca!.app.content.engines.lanes.find((l) => l.engine === 'spread')!;
        m.gauge = () => ({ laneId: lane.id, name: lane.name, el: 'set', kind: 'chain', max: 3, layers: 0, jumps: 3, stars: 3, label: `Cỗ máy ${lane.name}` });
      });
      await expect(a.page.getByTestId('machine-gauge')).toBeVisible();
      await expect(a.page.getByTestId('team-card')).toHaveCount(2);
      await a.page.screenshot({ path: `${SHOTS}/may-doi3-${vp.width}x${vp.height}.png` });
      const gauge = await rect(a.page, 'machine-gauge');
      for (const card of await a.page.getByTestId('team-card').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as Box))) {
        expect(overlap(gauge, card), 'vùng chạm').toBe(false);
        expect(card.height).toBeGreaterThanOrEqual(43.5);
      }
      expect(gauge.height).toBeGreaterThanOrEqual(43.5);
      const rs = await a.page.evaluate(() => (window.__mca!.hud() as unknown as { panelRects(): { id: string; r: { x: number; y: number; w: number; h: number } }[] }).panelRects());
      const of = (id: string) => rs.find((r) => r.id === id)!.r;
      const box = (r: { x: number; y: number; w: number; h: number }): Box => ({ left: r.x, top: r.y, right: r.x + r.w, bottom: r.y + r.h, width: r.w, height: r.h });
      for (const other of ['team-strip', 'minimap']) expect(overlap(box(of('engine-gauge')), box(of(other))), `viên đo đè ${other}`).toBe(false);
      expect(await onTop(a.page, 'machine-gauge')).toBe(true);
      await a.page.getByTestId('machine-gauge').tap();
      await expect(a.page.getByTestId('machine-gauge-tip')).toContainText(' · ');
      for (const p of kids) await p.ctx.close();
      await relay.close?.();
    });
  }
});
