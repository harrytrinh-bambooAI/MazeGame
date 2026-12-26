// Helen (QT-1) · TC-041 đợt 3 · 22-7-1/22-7-2: chip 👥 ở Hành trình xám khi chưa nối phòng, chấm xanh khi có bạn chờ, tắt khi bạn rời (BUG-041-10)
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, codeOf, ev, expect, markShot, newPlayer, rec, sleep, tap, typeCode, PHONE, PHONE_L } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });
const chip = (p: any) => p.page.evaluate(() => { const e = document.querySelector('[data-testid=journey-party]') as HTMLElement | null; if (!e) return null; const ic = e.querySelector('.coop-icon') as HTMLElement | null; return { cls: e.className, live: e.dataset.live, dot: !!e.querySelector('.party-dot'), iconFilter: ic ? getComputedStyle(ic).filter : null, iconOp: ic ? getComputedStyle(ic).opacity : null, aria: e.getAttribute('aria-label') }; });
test('Z11 chip xám Chơi cùng', async ({ browser }) => {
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
  }
});
