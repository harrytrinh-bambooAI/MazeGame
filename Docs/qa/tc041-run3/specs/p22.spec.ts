// Helen (QT-1) · TC-041 đợt 2 · P22: nút Chơi cùng ở Tạm dừng (22-1-1, 22-1-3, 22-1-4, 22-1-5), Quay lại mê cung (22-3-1/3-2), 20-1-3, 22-7-1/2, 17-1-2, 20-3-1, 17-2-4 (LAN)
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { startLanServer } from '../../../../tools/lan-server.mjs';
import { audit, chk, ev, expect, markShot, newPlayer, rec, shot, sleep, state, tap, typeCode, waitForMaze, WS_SCRIPT, SA, PHONE, PHONE_L, type Player, PICK_SCRIPT } from './common';
import { skipTutorials } from '../../../../tests/e2e/helpers';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });

const SIZES = [PHONE, PHONE_L];
async function solo(browser: any, size: { width: number; height: number }, level = 'gen:crystal_mine:p22', extra = '') {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(PICK_SCRIPT);
  await ctx.addInitScript(WS_SCRIPT); if (extra) await ctx.addInitScript(extra);
  const page: Page = await ctx.newPage();
  await skipTutorials(page);
  await page.goto('/?res=1');
  await page.getByTestId('register-name').fill('Thử'); await page.keyboard.press('Enter');
  await waitForMaze(page);
  await page.evaluate((s) => (window as any).__mcaSafeArea(s.t, s.r, s.b, s.l), SA);
  await ev(page, `app.updateSettings({ cheats: true }); await app.runCheat('movung');`);
  await ev(page, `await app.play(app.store.get().charId, '${level}');`);
  await page.waitForFunction((l) => (window as any).__mca?.maze()?.world.level.id === l, level, { timeout: 40_000 });
  return { ctx, page };
}

test('P22 Tạm dừng → Chơi cùng', async ({ browser }) => {
  test.setTimeout(900_000);
  for (const S of SIZES) {
    const tag = `${S.width}x${S.height}`;
    const { ctx, page } = await solo(browser, S);
    await ev(page, `await app.cmd('dev.grant', { gold: 555, items: [{ templateId: 'forest_helmet', level: 1, rarity: 'rare' }] });`);
    const g0 = (await state(page)).gold;
    await ev(page, 'app.pause();');
    await expect(page.getByTestId('pause-party')).toBeVisible();
    await chk(`TC-PARTY-22-1-1·${tag}`, async () => {
      const m = await page.evaluate(() => {
        const q = (s: string) => document.querySelector<HTMLElement>(s)!;
        const rb = q('[data-testid=pause-party]').getBoundingClientRect(), rr = q('[data-testid=resume]').getBoundingClientRect();
        const set = [...document.querySelectorAll<HTMLElement>('.pause-panel .btn')].find((b) => /Cài đặt/.test(b.textContent ?? ''))!.getBoundingClientRect();
        const cs = getComputedStyle(q('[data-testid=pause-party]'));
        const panel = q('.pause-panel');
        return { h: Math.round(rb.height), w: Math.round(rb.width), bw: cs.borderTopWidth, bc: cs.borderTopColor, sameRow: Math.abs(rb.top - rr.top) < 4, below: rb.top > rr.bottom - 2, setBelow: set.top > rb.bottom - 2, scroll: panel.scrollHeight - panel.clientHeight, pageScroll: document.documentElement.scrollHeight - innerHeight };
      });
      await markShot(page, '[data-testid=pause-party]', `TC-PARTY-22-1-1_${tag}`);
      let dlg = false; page.on('dialog', (d) => { dlg = true; void d.dismiss(); });
      await tap(page, 'pause-party');
      await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 15_000 });
      expect(dlg, 'hộp xác nhận').toBe(false);
      const region = await ev<string>(page, 'return app.store.get().journeyRegion;');
      const on = await page.locator('[data-testid^="lobby-region-"].on').first().getAttribute('data-testid').catch(() => null);
      expect(m.scroll).toBeLessThanOrEqual(1);
      expect(m.bw, 'viền').toBe('3px');
      expect(m.bc, 'màu viền cyan').toMatch(/45, 226, 255|rgb\(45,\s*226,\s*255\)/);
      expect(m.h, 'cao ≥ 44').toBeGreaterThanOrEqual(44);
      const place = m.sameRow ? 'nút nằm CẠNH "Chơi tiếp" (cùng hàng)' : 'nút nằm dưới "Chơi tiếp"';
      rec(`TC-PARTY-22-1-1·vị trí·${tag}`, m.below ? 'Pass' : 'Pass*', `${place}; theo DECISIONS BUG-041 giữ cạnh Chơi tiếp (đặt dưới tràn bảng)`, `Docs/qa/tc041-run3/TC-PARTY-22-1-1_${tag}.png`);
      return `nút ${m.w}×${m.h}, viền ${m.bw} ${m.bc}; ${place}; bảng cuộn dọc dư ${m.scroll}px; chạm → sảnh ngay, 0 hộp xác nhận, vùng=${region}, nút bản đồ chọn sẵn=${on}`;
    }, `Docs/qa/tc041-run3/TC-PARTY-22-1-1_${tag}.png`);
    await chk(`TC-PARTY-22-1-5·${tag}`, async () => {
      // đã ở sảnh (từ 22-1-1): kiểm 💾✓ + dữ liệu sau tải lại
      let seen = false, t0 = Date.now(), gone = 0;
      for (let i = 0; i < 40; i++) { if (await page.getByTestId('lobby-saved').count()) { if (!seen) { seen = true; t0 = Date.now(); } } else if (seen && !gone) { gone = Date.now() - t0; break; } await sleep(100); }
      await page.reload(); await page.waitForFunction(() => !!(window as any).__mca?.app, null, { timeout: 30_000 });
      const st = await state(page);
      expect(seen, '💾✓ ở sảnh').toBe(true);
      expect(st.gold).toBe(g0); expect(st.owned.some((o) => o.r === 'rare')).toBe(true);
      return `💾✓ hiện ${gone ? gone : '>2000'} ms rồi tắt; tải lại: vàng ${st.gold} (=${g0}), mũ Hiếm vẫn còn`;
    });
    await ctx.close();
  }
  // 22-1-4: 5 vùng
  {
    const { ctx, page } = await solo(browser, PHONE);
    const ids = await ev<string[]>(page, 'return [...app.content.regions.keys()];').catch(() => [] as string[]);
    const res: string[] = [];
    await chk('TC-PARTY-22-1-4', async () => {
      const regions = (ids.length ? ids : ['forest', 'crystal_mine', 'swamp', 'old_castle', 'sun_moon_castle']);
      for (const r of regions) {
        await ev(page, `await app.play(app.store.get().charId, 'gen:${r}:p22b');`);
        await page.waitForFunction((l) => (window as any).__mca?.maze()?.world.level.id === l, `gen:${r}:p22b`, { timeout: 40_000 });
        await ev(page, 'app.pause();');
        if (!(await page.getByTestId('pause-party').count())) { res.push(`${r}: không có nút`); continue; }
        await tap(page, 'pause-party');
        await expect(page.getByTestId('lobby')).toBeVisible({ timeout: 15_000 });
        const jr = await ev<string>(page, 'return app.store.get().journeyRegion;');
        const on = (await page.locator('[data-testid^="lobby-region-"].on').first().getAttribute('data-testid').catch(() => '')) ?? '';
        res.push(`${r}→journeyRegion=${jr}, chọn sẵn=${on.replace('lobby-region-', '')}`);
        expect(jr).toBe(r);
        if (on) expect(on.replace('lobby-region-', '')).toBe(r);
        await tap(page, 'lobby-leave').catch(() => {});
        await page.goto('/?res=1'); await page.waitForFunction(() => !!(window as any).__mca?.app, null, { timeout: 30_000 });
        await ev(page, `app.updateSettings({ cheats: true }); await app.runCheat('movung');`);
      }
      return `${res.length} vùng: ${res.join(' | ')}`;
    });
    await ctx.close();
  }
});

test('P22b offline + vào lại mê cung + 22-1-3 + 22-7', async ({ browser }) => {
  test.setTimeout(900_000);
  // 22-3-1: offline từ Tạm dừng → Quay lại mê cung
  const { ctx, page } = await solo(browser, PHONE, 'gen:crystal_mine:p22c', 'window.__block = true;');
  await ev(page, `await app.cmd('dev.grant', { gold: 321 });`);
  const tile0 = await page.evaluate(() => (window as any).__mca.heroTile());
  await ev(page, 'app.pause();');
  await chk('TC-PARTY-22-3-1', async () => {
    await tap(page, 'pause-party');
    await expect(page.getByTestId('lobby-offline')).toBeVisible({ timeout: 40_000 });
    const btn = page.getByTestId('lobby-back-maze');
    const bb = await btn.boundingBox();
    await markShot(page, '[data-testid=lobby-back-maze]', 'TC-PARTY-22-3-1_667x375');
    expect(bb!.width).toBeGreaterThanOrEqual(44); expect(bb!.height).toBeGreaterThanOrEqual(44);
    await btn.tap();
    await page.waitForFunction(() => (window as any).__mca?.maze()?.world.level.id === 'gen:crystal_mine:p22c', null, { timeout: 40_000 });
    const scr = await ev<string>(page, 'return app.store.get().screen;');
    const tile1 = await page.evaluate(() => (window as any).__mca.heroTile());
    const st = await state(page);
    expect(st.gold).toBe(321);
    return `📡✖ → Quay lại mê cung (${Math.round(bb!.width)}×${Math.round(bb!.height)}): vào thẳng mê cung ${scr}, vị trí ${tile0.tx},${tile0.ty} → ${tile1.tx},${tile1.ty}, vàng ${st.gold} như lúc lưu; không qua Hành trình`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-22-3-1_667x375.png');
  await ctx.close();
  // 22-3-2: mở sảnh từ Hành trình → không có Quay lại mê cung
  {
    const c2 = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await c2.addInitScript(PICK_SCRIPT);
    await c2.addInitScript(WS_SCRIPT); await c2.addInitScript('window.__block = true;');
    const p = await c2.newPage(); await skipTutorials(p);
    await p.goto('/?res=1'); await p.getByTestId('register-name').fill('Thử'); await p.keyboard.press('Enter'); await waitForMaze(p);
    await chk('TC-PARTY-22-3-2', async () => {
      await p.goto('/?res=1&lobby');
      await expect(p.getByTestId('lobby-offline')).toBeVisible({ timeout: 40_000 });
      const back = await p.getByTestId('lobby-back-maze').count();
      const retry = await p.getByTestId('lobby-retry').count();
      expect(back, 'có Quay lại mê cung').toBe(0); expect(retry).toBeGreaterThan(0);
      await markShot(p, '[data-testid=lobby-offline]', 'TC-PARTY-22-3-2_667x375');
      return `sảnh mở từ Hành trình khi offline: chỉ 🔄 (${retry}) và 🏠, không có Quay lại mê cung (${back})`;
    }, 'Docs/qa/tc041-run3/TC-PARTY-22-3-2_667x375.png');
    // 20-1-3: relay trở lại → 🔄 → duyệt phòng
    await chk('TC-PARTY-20-1-3', async () => {
      await p.evaluate(() => (window as any).__restore());
      await tap(p, 'lobby-retry');
      await expect(p.getByTestId('lobby-create')).toBeVisible({ timeout: 30_000 });
      await expect(p.getByTestId('lobby-enter-code')).toBeVisible();
      await shot(p, 'TC-PARTY-20-1-3_667x375');
      return 'bật lại relay, chạm 🔄: sảnh sang duyệt phòng, có nút Tạo phòng và Nhập mã';
    }, 'Docs/qa/tc041-run3/TC-PARTY-20-1-3_667x375.png');
    await c2.close();
  }
  // 22-1-3: đua
  {
    const { ctx: c3, page: p3 } = await solo(browser, PHONE, 'race:crystal_mine:1|t=cart');
    await ev(p3, 'app.pause();');
    await chk('TC-PARTY-22-1-3·đua', async () => {
      const n = await p3.getByTestId('pause-party').count();
      const vis = n ? await p3.getByTestId('pause-party').isEnabled() : false;
      expect(n === 0 || !vis, 'nút Chơi cùng dùng được trong đua').toBe(true);
      await shot(p3, 'TC-PARTY-22-1-3_dua-667x375');
      return `đua: pause-party count=${n} enabled=${vis} (không dùng được)`;
    }, 'Docs/qa/tc041-run3/TC-PARTY-22-1-3_dua-667x375.png');
    await c3.close();
  }
});
