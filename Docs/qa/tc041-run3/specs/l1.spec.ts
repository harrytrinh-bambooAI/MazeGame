// Helen (QT-1) · TC-041 đợt 2 · L1: phòng Internet 3 bé (PARTY-17-2-x, 17-4-1, 17-7-1/3, 22-4-1, 17-2-2)
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { audit, chk, codeOf, expect, makeRoom, markShot, newPlayer, partyNet, rec, shot, sleep, tap, typeCode, waitForMaze, PHONE, PHONE_L, ev } from './common';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });

const digitsText = (p: any) => p.page.locator('.lb-digits.big').first().evaluate((e: HTMLElement) => ({ n: e.querySelectorAll('i').length, filled: [...e.querySelectorAll('i')].filter((i) => (i.textContent ?? '').trim() !== '·').length, txt: e.textContent }));

test('L1 phòng Internet 3 bé', async ({ browser }) => {
  test.setTimeout(900_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true });
  const B = await newPlayer(browser, 'Sữa', PHONE_L, { unlockAll: true });
  const C = await newPlayer(browser, 'Kem', PHONE, { unlockAll: true });
  const D = await newPlayer(browser, 'Dũng', PHONE, { unlockAll: true });

  // 17-2-3 bàn phím số (cỡ B)
  await chk('TC-PARTY-17-2-3', async () => {
    await tap(B, 'lobby-enter-code');
    for (const d of '12345') await tap(B, `key-${d}`);
    await expect(B.page.getByTestId('key-ok')).toBeDisabled();
    let t = await digitsText(B);
    expect(t.n).toBe(6);
    expect(t.filled).toBe(5);
    await markShot(B, '[data-testid=keypad]', 'TC-PARTY-17-2-3_5so-932x430');
    await audit(B.page, '[data-testid="lobby"]');
    await tap(B, 'key-6'); await tap(B, 'key-7'); await tap(B, 'key-8');
    t = await digitsText(B);
    expect(t.filled, 'không nhập quá 6').toBe(6);
    await expect(B.page.getByTestId('key-ok')).toBeEnabled();
    await tap(B, 'key-back'); await tap(B, 'key-back');
    t = await digitsText(B);
    expect(t.filled, 'xoá lùi').toBe(4);
    await expect(B.page.getByTestId('key-ok')).toBeDisabled();
    // chữ cái không nhập được: chỉ có nút số, không ô gõ
    const inputs = await B.page.locator('input,textarea').count();
    expect(inputs, 'ô gõ chữ').toBe(0);
    await tap(B, 'key-cancel');
    return `5 số: ✅ mờ; thêm 3 số chỉ nhận đủ 6; ⌫×2 còn 4; 0 ô gõ; 6 ô ≥ 44, không cuộn (cỡ 932×430)`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-17-2-3_5so-932x430.png');
  await chk('TC-PARTY-17-2-3·cỡ A', async () => {
    await tap(A, 'lobby-enter-code');
    for (const d of '123456') await tap(A, `key-${d}`);
    await audit(A.page, '[data-testid="lobby"]');
    await shot(A, 'TC-PARTY-17-2-3_6so-667x375');
    await tap(A, 'key-cancel');
    return '667×375: 6 số, nút ≥ 44, không cuộn';
  });

  // 17-2-1 tạo phòng 6 số, B vào
  let code = '';
  await chk('TC-PARTY-17-2-1', async () => {
    await tap(A, 'lobby-create');
    await expect(A.page.getByTestId('lobby-code')).toBeVisible();
    code = await codeOf(A);
    expect(code).toMatch(/^\d{6}$/);
    const w = await A.page.locator('.lb-digits.big i').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
    expect(Math.min(...w), 'ô số to ≥ 44').toBeGreaterThanOrEqual(44);
    await markShot(A, '[data-testid=lobby-code]', 'TC-PARTY-17-2-1_A-667x375');
    await typeCode(B, code);
    await expect(B.page.getByTestId('lobby-code')).toBeVisible({ timeout: 20_000 });
    const wb = await B.page.locator('.lb-digits.big i').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
    expect(Math.min(...wb)).toBeGreaterThanOrEqual(44);
    await expect(B.page.getByTestId('lobby-code')).toHaveText(code);
    await expect(A.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(2, { timeout: 15_000 });
    await markShot(B, '[data-testid=lobby-code]', 'TC-PARTY-17-2-1_B-932x430');
    await audit(A.page); await audit(B.page);
    return `mã ${code} (6 số), ô số ${Math.min(...w)}/${Math.min(...wb)} px ≥ 44 ở 667/932; B vào đúng phòng, A thấy 2 bé`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-17-2-1_A-667x375.png');

  // C vào → 3 bé; D = bé thứ 4
  await typeCode(C, code); await expect(C.page.getByTestId('lobby-code')).toBeVisible({ timeout: 20_000 });
  await chk('TC-PARTY-17-4-1', async () => {
    await typeCode(D, code);
    await expect(D.page.getByTestId('lobby-error')).toBeVisible({ timeout: 15_000 });
    const txt = (await D.page.getByTestId('lobby-error').textContent())!.trim();
    await expect(D.page.getByTestId('lobby-code')).toHaveCount(0);
    await markShot(D, '[data-testid=lobby-error]', 'TC-PARTY-17-4-1_D-667x375');
    for (const p of [A, B, C]) await expect(p.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(3);
    for (const p of [A, B, C]) await expect(p.page.locator('[data-testid^="member-"][data-away="1"]')).toHaveCount(0);
    expect(txt, `hiện "${txt}" — TC kỳ vọng icon 🚫👥 không chữ`).toBe('🚫👥');
    return `D thấy ${txt}`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-17-4-1_D-667x375.png');
  // chỗ trống: C rời, D vào được
  await chk('TC-PARTY-17-4-1·có chỗ', async () => {
    await tap(C, 'lobby-leave');
    await expect(A.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(2, { timeout: 15_000 });
    await typeCode(D, code);
    await expect(D.page.getByTestId('lobby-code')).toBeVisible({ timeout: 20_000 });
    await expect(A.page.locator('[data-testid^="member-"][data-away]')).toHaveCount(3, { timeout: 15_000 });
    return 'C rời → D gõ lại mã → vào được; 3 bé trong phòng';
  });

  // 17-7-1 phần sảnh: không ô gõ chữ, không IP
  const scan = (p: any) => p.page.evaluate(() => {
    const ipRe = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/;
    const texts = [document.body.innerText, ...[...document.querySelectorAll('[aria-label],[title]')].map((e) => (e.getAttribute('aria-label') ?? '') + ' ' + (e.getAttribute('title') ?? ''))].join('\n');
    return { textInputs: document.querySelectorAll('input[type=text],input:not([type]),textarea,[contenteditable]').length, ip: ipRe.test(texts), snippet: document.body.innerText.replace(/\s+/g, ' ').slice(0, 160) };
  });
  const scanSảnh = await Promise.all([A, B, D].map(scan));
  // đếm 3-2-1 đồng bộ (22-4-1)
  for (const p of [A, B, D]) await p.page.evaluate(() => { (window as any).__cnt = 0; new MutationObserver(() => { if (!(window as any).__cnt && document.querySelector('[data-testid=lobby-count]')) (window as any).__cnt = Date.now(); }).observe(document.body, { subtree: true, childList: true }); });
  await chk('TC-PARTY-22-4-1', async () => {
    await tap(B, 'lobby-ready'); await tap(D, 'lobby-ready');
    for (const p of [A, B, D]) await expect(p.page.getByTestId('lobby-count')).toBeVisible({ timeout: 15_000 });
    await markShot(A, '[data-testid=lobby-count]', 'TC-PARTY-22-4-1_dem-A-667x375');
    for (const p of [A, B, D]) await waitForMaze(p.page);
    const ts = await Promise.all([A, B, D].map((p) => p.page.evaluate(() => (window as any).__cnt as number)));
    const spread = Math.max(...ts) - Math.min(...ts);
    const levels = await Promise.all([A, B, D].map((p) => p.page.evaluate(() => (window as any).__mca.maze().world.level.id)));
    expect(new Set(levels).size, `level ${levels}`).toBe(1);
    expect(spread, `lệch ${spread} ms`).toBeLessThanOrEqual(1000);
    return `đếm 3-2-1 hiện lệch ${spread} ms (≤1000) giữa 3 máy; không ai bấm Bắt đầu (chỉ 2 bé bấm sẵn sàng, chủ phòng tự tính); cùng vào ${levels[0]}`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-22-4-1_dem-A-667x375.png');
  for (const p of [A, B, D]) await partyNet(p);

  // 17-2-2: 3 nhân vật, di chuyển ≤ 1 s, không rớt 3 phút
  const lat = await (async () => {
    const ps = [A, B, D];
    for (const p of ps) { const n = await p.page.evaluate(() => (window as any).__mca.party().heroes.length); expect(n, 'số bé').toBe(3); }
    const tile = await A.page.evaluate(() => (window as any).__mca.heroTile());
    let worst = 0;
    for (let s = 0; s < 3; s++) {
      const tx = tile.tx + 2 + s, ty = tile.ty + 1;
      await A.page.evaluate(([s, tx, ty]) => (window as any).__mca.partyMove(s, tx, ty), [s, tx, ty]);
      const t0 = Date.now();
      for (const p of ps) {
        if (p === A) continue;
        await p.page.waitForFunction(([s, tx, ty]) => { const h = (window as any).__mca.party().heroes[s]; return Math.hypot(h.x - ((tx as number) * 64 + 32), h.y - ((ty as number) * 64 + 32)) < 40; }, [s, tx, ty] as any, { timeout: 4000 }).catch(() => { throw new Error(`bé ${s} không tới nơi trên máy ${p.name} sau 4 s`); });
      }
      worst = Math.max(worst, Date.now() - t0);
    }
    return worst;
  })();
  // 17-7-3 emote
  await chk('TC-PARTY-17-7-3', async () => {
      await tap(B, 'emote-btn');
      await expect(B.page.getByTestId('emote-wheel')).toBeVisible();
      const items = await B.page.locator('[data-testid^="emote-"]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.testid).filter((x) => /^emote-\d+$/.test(x!)));
      const inputs = await B.page.locator('input,textarea').count();
      await shot(B, 'TC-PARTY-17-7-3_banh-emote-932x430');
      await tap(B, 'emote-close');
      expect(items.length, `số emote ${items.length}`).toBe(8);
      expect(inputs).toBe(0);
      const sent = await B.page.evaluate(() => (window as any).__mca.partyEmote(3));
      await sleep(900);
      const seenA = await A.page.evaluate(() => JSON.stringify((window as any).__mca.party().emoteSeen));
      return `bánh emote có ${items.length} mục, 0 ô gõ; gửi emote 3 = ${sent}; máy A nhận: ${seenA.slice(0, 80)}`;
    });
  const ps2 = [A, B, D];
  // giữ 3 phút, lấy mẫu mỗi 15 s
    const start = Date.now();
    let drops = 0;
    while (Date.now() - start < 180_000) {
      await sleep(15_000);
      for (const p of ps2) { const nt = await p.page.evaluate(() => (window as any).__mca.party()?.net); if (nt !== 'ok') drops++; }
    }
  await chk('TC-PARTY-17-2-2', async () => {
    expect(lat, `trễ tối đa ${lat} ms`).toBeLessThanOrEqual(1000);
    expect(drops, 'số lần mẫu net≠ok trong 3 phút').toBe(0);
    await shot(A, 'TC-PARTY-17-2-2_A-3be');
    return `3 bé thấy nhau; di chuyển lan sang máy khác ≤ ${lat} ms (≤1000); 3 phút giữ nối: 12 mẫu × 3 máy, 0 lần rớt (net=ok)`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-17-2-2_A-3be.png');

  // 17-7-1 phần chơi và kết thúc
  const scanPlay = await Promise.all([A, B, D].map(scan));
  await A.page.evaluate(`(() => { const m = window.__mca.maze(); m.hostLink.end('win'); void window.__mca.app.completeLevel(m.runFacts()); })()`);
  await sleep(5000);
  const scanEnd = await Promise.all([A, B, D].map(scan));
  await shot(A, 'TC-PARTY-17-7-1_ketthuc-667x375');
  const all = [...scanSảnh, ...scanPlay, ...scanEnd];
  await chk('TC-PARTY-17-7-1', async () => {
    expect(all.filter((x) => x.textInputs > 0).length, 'ô gõ chữ').toBe(0);
    expect(all.filter((x) => x.ip).length, 'IP trong DOM').toBe(0);
    return `quét ${all.length} lần (sảnh/chơi/kết thúc × 3 máy): 0 ô gõ chữ, 0 chuỗi IP; mẫu chữ sảnh: ${scanSảnh[0]!.snippet}`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-17-7-1_ketthuc-667x375.png');
  for (const p of [A, B, C, D]) await p.ctx.close();
});
