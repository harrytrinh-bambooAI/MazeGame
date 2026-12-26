// Helen (QT-1) · TC-041 đợt 2 · E73: bánh biểu cảm trong ván chung (PARTY-17-7-3) — chạm bằng click ép vì nút nhấp nháy không "ổn định"
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, expect, makeRoom, newPlayer, partyNet, shot, sleep, tap, waitForMaze, PHONE, PHONE_L } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });
test('E73 emote', async ({ browser }) => {
  test.setTimeout(400_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true }); const B = await newPlayer(browser, 'Sữa', PHONE_L, { unlockAll: true });
  await makeRoom(A, [B]); await tap(B, 'lobby-ready');
  for (const p of [A, B]) await waitForMaze(p.page);
  for (const p of [A, B]) await partyNet(p);
  await sleep(1500);
  await chk('TC-PARTY-17-7-3', async () => {
    const btn = await B.page.getByTestId('emote-btn').evaluate((e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), anim: s.animationName }; });
    await B.page.getByTestId('emote-btn').click({ force: true });
    await expect(B.page.getByTestId('emote-wheel')).toBeVisible({ timeout: 8000 });
    const items = await B.page.locator('[data-testid^="emote-"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.testid).filter((x) => /^emote-\d+$/.test(x!)));
    const inputs = await B.page.locator('input,textarea').count();
    await shot(B, 'TC-PARTY-17-7-3_banh-emote-932x430');
    await B.page.getByTestId('emote-close').click({ force: true });
    expect(items.length, `số emote ${items.length}`).toBe(8); expect(inputs).toBe(0);
    const sent = await B.page.evaluate(() => (window as any).__mca.partyEmote(3));
    await sleep(900);
    const seenA = await A.page.evaluate(() => JSON.stringify((window as any).__mca.party().emoteSeen));
    return `bánh emote ${items.length} mục (icon), 0 ô gõ chữ; nút ${btn.w}×${btn.h} (animation ${btn.anim}: Playwright không chạm thường được khi nút đang nhấp nháy → dùng click ép); gửi emote 3 = ${sent}; máy A nhận: ${seenA.slice(0, 80)}`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-17-7-3_banh-emote-932x430.png');
  for (const p of [A, B]) await p.ctx.close();
});
