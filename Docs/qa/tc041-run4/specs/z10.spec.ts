// Helen (QT-1) · TC-041 đợt 3 · 22-7-1/22-7-2: chip 👥 ở Hành trình xám khi chưa nối phòng, chấm xanh khi có bạn chờ, tắt khi bạn rời (BUG-041-10)
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, codeOf, ev, expect, markShot, newPlayer, rec, sleep, tap, typeCode, PHONE, PHONE_L } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });
const chip = (p: any) => p.page.evaluate(() => { const e = document.querySelector('[data-testid=journey-party]') as HTMLElement | null; if (!e) return null; const ic = e.querySelector('.coop-icon') as HTMLElement | null; return { cls: e.className, live: e.dataset.live, dot: !!e.querySelector('.party-dot'), iconFilter: ic ? getComputedStyle(ic).filter : null, iconOp: ic ? getComputedStyle(ic).opacity : null, aria: e.getAttribute('aria-label') }; });
test('Z10 chip Chơi cùng', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const S of [PHONE, PHONE_L]) {
    const tag = `${S.width}x${S.height}`;
    const A = await newPlayer(browser, 'Bơ', S, { goLobby: false });
    await ev(A.page, 'app.openJourneys();');
    await expect(A.page.getByTestId('journey-party')).toBeVisible({ timeout: 15_000 });
    await chk(`TC-PARTY-22-7-1·xám·${tag}`, async () => {
      const c = await chip(A); expect(c!.live).toBe('0'); expect(c!.cls).toContain('idle'); expect(c!.iconFilter, 'icon xám').toContain('grayscale'); expect(c!.dot).toBe(false);
      await markShot(A, '[data-testid=journey-party]', `TC-PARTY-22-7-1_xam-${tag}`);
      return `chưa nối phòng: lớp idle, icon ${c!.iconFilter} opacity ${c!.iconOp}, không chấm xanh`;
    });
    await A.ctx.close();
    const A2 = await newPlayer(browser, 'Bơ', S, { goLobby: false }); const B = await newPlayer(browser, 'Sữa', S);
    await ev(A2.page, 'app.openJourneys();');
    await expect(A2.page.getByTestId('journey-party')).toBeVisible({ timeout: 15_000 });
    await A2.page.getByTestId('journey-party').evaluate((e) => (e as HTMLElement).click());
    await expect(A2.page.getByTestId('lobby')).toBeVisible({ timeout: 20_000 });
    await expect(A2.page.getByTestId('lobby-create')).toBeVisible({ timeout: 20_000 });
    await tap(A2, 'lobby-create'); await expect(A2.page.getByTestId('lobby-code')).toBeVisible();
    const code = await codeOf(A2); await typeCode(B, code); await expect(B.page.getByTestId('lobby-code')).toBeVisible({ timeout: 20_000 });
    await sleep(800);
    await A2.page.getByTestId('lobby-leave').evaluate((e) => (e as HTMLElement).click()); await sleep(1500);
    rec('INFO-22-7 sau ⬅ của A', 'Pass', await A2.page.evaluate(() => JSON.stringify({ lobby: !!document.querySelector('[data-testid=lobby]'), chip: !!document.querySelector('[data-testid=journey-party]'), room: (window as any).__mca.app.lobbySess?.room?.members?.length ?? null, phase: (window as any).__mca.app.lobbySess?.room?.phase ?? null })));
    await expect(A2.page.getByTestId('journey-party')).toBeVisible({ timeout: 15_000 });
    await sleep(800);
    await chk(`TC-PARTY-22-7-1·chấm xanh·${tag}`, async () => {
      const c = await chip(A2); expect(c!.live, JSON.stringify(c)).toBe('1'); expect(c!.dot, 'chấm xanh').toBe(true); expect(c!.cls).toContain('live');
      await markShot(A2, '[data-testid=journey-party] .party-dot', `TC-PARTY-22-7-1_chamxanh-${tag}`);
      return `có bạn Sữa chờ trong phòng: lớp live, chấm xanh hiện, icon ${c!.iconFilter}`;
    });
    // bạn rời phòng
    await B.page.getByTestId('lobby-leave').evaluate((e) => (e as HTMLElement).click());
    await sleep(500); await B.page.getByTestId('lobby-leave').evaluate((e) => (e as HTMLElement).click()).catch(() => {});
    await chk(`TC-PARTY-22-7-2·tắt·${tag}`, async () => {
      await expect.poll(async () => (await chip(A2))!.live, { timeout: 20_000 }).toBe('0');
      const c = await chip(A2); expect(c!.dot).toBe(false);
      await markShot(A2, '[data-testid=journey-party]', `TC-PARTY-22-7-2_tat-${tag}`);
      return `bạn rời phòng: chấm xanh tắt, chip về idle (${c!.iconFilter})`;
    });
    await A2.ctx.close(); await B.ctx.close();
  }
});
