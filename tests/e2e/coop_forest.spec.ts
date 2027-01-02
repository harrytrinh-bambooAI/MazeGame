// E2-10 (AC-E2-10-2, PD-610/611/614): nhiệm vụ đội «Hai Đèn» 2 ghế qua relay LAN cục bộ của repo: chủ phòng bấm chọn thẻ 🔦,
// ghế 0 giữ công tắc cổng, ghế 1 thắp 3 đèn → hoàn thành; ghế sai không gạt được.
// K-260101-265 (US-103H): xong nhiệm vụ đội rồi ra cổng → hai máy cùng thấy hàng huy hiệu; không ghi gì vào bản lưu.
// Chạy: VITE_RELAY_URL=ws://127.0.0.1:5315/lan RELAY_PORT=5315 PW_PORT=5314 npx playwright test --workers=1 tests/e2e/coop_forest.spec.ts
const RELAY_URL = process.env['VITE_RELAY_URL'] ?? '';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5315);
test.skip(!RELAY_URL, 'đặt VITE_RELAY_URL=ws://127.0.0.1:5315/lan');
import { expect, test, type Page } from '@playwright/test';
import { startRelayServer } from '../../tools/relay/relay-server.mjs';
import { skipTutorials, waitForMaze, submitCreate, pickMode } from './helpers';

test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true });

type Q = { id: string; progress: number; target: number; mark?: string };
const quests = (A: Page) => A.evaluate(() => (window.__mca!.maze()!.world.quests as unknown as Q[]).map((q) => ({ id: q.id, progress: q.progress, target: q.target, mark: q.mark })));
/** Chủ phòng đưa ghế `seat` tới vật `id` rồi giữ E ở máy của ghế đó. */
async function pressAt(A: Page, P: Page, seat: number, id: string) {
  await A.evaluate(([s, i]) => {
    const w = window.__mca!.maze()!.world;
    const sp = w.level.spawns.find((x) => x.id === i)!;
    window.__mca!.partyMove(s as number, sp.tx, sp.ty);
  }, [seat, id] as const);
  // Chờ ghế đã tới ô vật rồi mới giữ E (thay sleep 200 ms).
  await A.waitForFunction(([s, i]) => {
    const m = window.__mca!.maze()!;
    const sp = m.world.level.spawns.find((x) => x.id === i)!;
    const h = m.world.heroes[s as number];
    return !!h && Math.floor(h.pos.x / 64) === sp.tx && Math.floor(h.pos.y / 64) === sp.ty;
  }, [seat, id] as const, { timeout: 10_000 });
  await P.keyboard.down('e');
  await P.waitForTimeout(400); // giữ E đủ lâu: thời gian giữ là một phần của hành vi, không phải chờ trạng thái
  await P.keyboard.up('e');
}

test('Hai Đèn: 2 ghế, mỗi bé một việc, hoàn thành', async ({ browser }) => {
  test.setTimeout(240_000);
  const relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 });
  try {
    const pages: Page[] = [];
    for (const name of ['Bo', 'Sua']) {
      const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await skipTutorials(page);
      await page.goto('/?res=1');
      await page.getByTestId('register-name').fill(name);
      await submitCreate(page);
      await waitForMaze(page);
      await page.goto('/?res=1&lobby&coop');
      await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 });
      await expect(async () => {
        if (await page.getByTestId('net-pick-internet').isVisible()) await page.getByTestId('net-pick-internet').click();
        await expect(page.getByTestId('lobby-create')).toBeVisible({ timeout: 3_000 });
      }).toPass({ timeout: 60_000 });
      pages.push(page);
    }
    const [A, B] = pages as [Page, Page];
    await A.getByTestId('lobby-create').tap();
    await A.getByTestId('create-ok').tap();
    await expect(A.getByTestId('lobby-code')).toBeVisible();
    const code = (await A.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
    await B.getByTestId('lobby-enter-code').tap();
    for (const d of code) await B.getByTestId(`key-${d}`).tap();
    await B.getByTestId('key-ok').tap();
    await expect(B.getByTestId('lobby-code')).toBeVisible();
    await expect(A.getByTestId('lobby-start')).toHaveAttribute('data-alone', '0', { timeout: 10_000 });
    // PD-614: chỉ chủ phòng thấy thẻ; khách không thấy; bấm chọn rồi mới vào.
    await A.getByTestId('lobby-pick').tap();
      await expect(A.getByTestId('mode-card-coop')).toBeVisible({ timeout: 10_000 });
      await A.getByTestId('mode-cancel').tap();
    await expect(B.getByTestId('lobby-pick')).toHaveCount(0);
    await pickMode(A, 'coop');
    await A.getByTestId('lobby-start').tap();
    for (const p of pages) await p.waitForFunction(() => !!window.__mca?.maze(), null, { timeout: 60_000 });
    for (const p of pages) await p.waitForFunction(() => window.__mca!.party()?.net === 'ok', null, { timeout: 30_000 });
    await A.evaluate(() => window.__mca!.partyCalm());

    const info = await A.evaluate(() => {
      const w = window.__mca!.maze()!.world;
      return { coop: w.coopQuests, story: w.quests[0]?.storyId, n: w.quests.length, beacons: w.level.spawns.filter((s) => s.kind === 'beacon').map((s) => ({ id: s.id, role: s.data?.['role'] as string })) };
    });
    expect(info.coop).toBe(true);
    expect(info.story).toBe('coop_forest');
    expect(info.n).toBe(2);
    const door = info.beacons.find((b) => b.role === 'hold_door')!;
    const lamps = info.beacons.filter((b) => b.role === 'light');
    expect(lamps).toHaveLength(3);

    // Ghế 1 (khách) không giữ được công tắc cổng.
    await pressAt(A, B, 1, door.id);
    expect((await quests(A)).find((q) => q.mark === 'hold_door')!.progress).toBe(0);
    // Ghế 0 (chủ phòng) giữ công tắc.
    await pressAt(A, A, 0, door.id);
    await expect.poll(async () => (await quests(A)).find((q) => q.mark === 'hold_door')!.progress, { timeout: 10_000 }).toBe(1);
    // Ghế 0 không thắp được đèn; ghế 1 thắp đủ 3 đèn.
    await pressAt(A, A, 0, lamps[0]!.id);
    expect((await quests(A)).find((q) => q.mark === 'light')!.progress).toBe(0);
    for (const l of lamps) await pressAt(A, B, 1, l.id);
    await expect.poll(async () => (await quests(A)).every((q) => q.progress >= q.target), { timeout: 15_000 }).toBe(true);

    // US-103H: ra cổng → màn thắng, AC-103H-1-1 / -2-6 (hai máy giống nhau).
    await A.evaluate(() => {
      const w = window.__mca!.maze()!.world;
      const e = w.exits[0]!;
      for (const seat of [0, 1]) window.__mca!.partyMove(seat, e.tx, e.ty);
    });
    const rows: string[] = [];
    for (const [i, p] of pages.entries()) {
      await expect(p.locator('.vic-role')).toHaveCount(2, { timeout: 30_000 });
      rows.push((await p.locator('.vic-role').evaluateAll((els) => els.map((e) => `${e.getAttribute('data-no')}:${e.getAttribute('data-role')}`))).join(' '));
      await expect(p.getByTestId(`vic-role-${i}`)).toHaveClass(/me/);
      const saved = await p.evaluate(() => JSON.stringify(window.__mca!.app.character));
      expect(saved, 'AC-103H-3-1: huy hiệu không nằm trong bản lưu').not.toMatch(/hold_door|role_|huy.?hiệu vai/i);
    }
    expect(rows).toEqual(['0:hold_door 1:light', '0:hold_door 1:light']);
    await B.screenshot({ path: `${process.env['SHOTS'] ?? '.'}/huy-hieu-2be-that-may-khach-667x375.png` });
  } finally {
    await relay.close();
  }
});
