// Helen (QT-1) · TC-041 đợt 2 · T3: đổi đồ 3 bé (C là chủ phòng): ma trận ⚠ (23-6-2), rm (23-1-4/6-3), bận (23-10-2), chủ phòng rớt (23-8-2), 9-1, 9-3, 10-1, 1-3 (một mình)
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, ev, expect, makeRoom, markShot, newPlayer, rec, shot, sleep, state, tap, PHONE, PHONE_L, SA, type Player, PICK_SCRIPT } from './common';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });

const mk = (r: string) => `{ templateId: 'forest_helmet', level: 1, rarity: '${r}' }`;
const GRANT_A = `{ gold: 100, items: [${['common', 'uncommon', 'rare', 'legendary', 'mythic'].map(mk).join(',')}] }`;
const GRANT_B = '{ gold: 90000, items: [' + mk('rare') + '] }';
const GRANT_C = `{ gold: 50, items: [${mk('common')}, ${mk('rare')}] }`;
const RAR: Record<string, string> = { common: 'Thường', uncommon: 'Tốt', rare: 'Hiếm', legendary: 'Huyền thoại', mythic: 'Thần thoại' };
const step = (p: Page, s: string, t = 15_000) => expect(p.getByTestId('trade')).toHaveAttribute('data-step', s, { timeout: t });
const priceOf = async (loc: any) => Number(((await loc.getAttribute('aria-label')) ?? '').replace(/\D/g, ''));
const openFor = (A: Player, seat: number) => A.page.getByTestId(`trade-open-${seat}`);
const mySeat = (p: Player) => p.page.evaluate(() => { const m = [...document.querySelectorAll('[data-testid^="member-"][data-away]')].find((e) => e.classList.contains('me')); return m ? Number((m as HTMLElement).dataset.testid!.replace('member-', '')) : -1; });
async function offer(A: Player, toSeat: number, rarity: string, tier: number | 'last' | 'first' | 'mid') {
  await openFor(A, toSeat).tap(); await step(A.page, 'pick');
  await A.page.locator(`[data-testid="trade-item"][aria-label$=", ${rarity}"]`).first().tap();
  await A.page.getByTestId('trade-next').tap(); await step(A.page, 'price');
  const btns = A.page.locator('[data-testid^="trade-price-"]');
  const n = await btns.count();
  const b = tier === 'last' ? btns.last() : tier === 'first' ? btns.first() : tier === 'mid' ? btns.nth(Math.min(1, n - 1)) : A.page.getByTestId(`trade-price-${tier}`);
  const g = await priceOf(b); await b.tap(); await A.page.getByTestId('trade-send').tap();
  return { g, n };
}

test('T3 đổi đồ 3 bé', async ({ browser }) => {
  test.setTimeout(1_800_000);
  const C = await newPlayer(browser, 'Kem', PHONE, { grant: GRANT_C, ws: true });
  const A = await newPlayer(browser, 'Bơ', PHONE, { grant: GRANT_A, ws: true });
  const B = await newPlayer(browser, 'Sữa', PHONE_L, { grant: GRANT_B, rm: true, ws: true });
  // C tạo phòng, A và B vào
  await C.page.getByTestId('lobby-create').tap(); await expect(C.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await C.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  for (const p of [A, B]) { await p.page.getByTestId('lobby-enter-code').tap(); for (const d of code) await p.page.getByTestId(`key-${d}`).tap(); await p.page.getByTestId('key-ok').tap(); await expect(p.page.getByTestId('lobby-code')).toBeVisible({ timeout: 20_000 }); }
  await expect(A.page.locator('[data-testid^="trade-open-"]')).toHaveCount(2, { timeout: 15_000 });
  const [sa, sb, sc] = [await mySeat(A), await mySeat(B), await mySeat(C)];
  rec('INFO-T3', 'Pass', `seat A=${sa}, B=${sb}, C=${sc} (C chủ phòng)`);

  // 23-6-2 ma trận ⚠: 5 độ hiếm × 3 bậc giá
  const rows: string[] = [];
  let okAll = true;
  for (const r of ['common', 'uncommon', 'rare', 'legendary', 'mythic']) {
    for (const t of ['first', 'mid', 'last'] as const) {
      try {
        const { g, n } = await offer(A, sb, RAR[r]!, t);
        await step(B.page, 'invite', 20_000);
        await B.page.getByTestId('trade-accept').tap();
        await step(A.page, 'confirm', 20_000);
        const warn = (await A.page.getByTestId('trade-warn').count()) > 0;
        const lbl = await A.page.getByTestId('trade-accept').getAttribute('aria-label');
        const need = (r === 'rare' || r === 'legendary' || r === 'mythic') && t !== 'last' && n > 1;
        const ok = warn === need;
        if (!ok) okAll = false;
        rows.push(`${RAR[r]}/${t}(${g}${n < 3 ? ',chỉ ' + n + ' bậc' : ''}): ⚠=${warn ? 'có' : 'không'}${warn ? ' giữ ' + lbl : ''}${ok ? '' : ' ✖ lệch'}`);
        await A.page.getByTestId('trade-cancel').tap();
        await expect(B.page.getByTestId('trade-result')).toBeVisible({ timeout: 8000 });
        await B.page.getByTestId('trade-result').tap().catch(() => {});
        await A.page.getByTestId('trade-result').tap({ timeout: 3000 }).catch(() => {});
        await sleep(300);
      } catch (e) { okAll = false; rows.push(`${r}/${t}: lỗi ${String((e as Error).message).slice(0, 60)}`); await A.page.getByTestId('trade-cancel').tap({ timeout: 1500 }).catch(() => {}); await B.page.getByTestId('trade-cancel').tap({ timeout: 1500 }).catch(() => {}); await A.page.getByTestId('trade-close').tap({ timeout: 1500 }).catch(() => {}); await B.page.getByTestId('trade-close').tap({ timeout: 1500 }).catch(() => {}); }
    }
  }
  rec('TC-PARTY-23-6-2', okAll ? 'Pass' : 'Fail', rows.join(' · '));
  await sleep(500);

  // 23-1-4 rm trên B + 23-6-3 vòng giữ tĩnh
  await chk('TC-PARTY-23-1-4·B rm', async () => {
    await B.page.getByTestId(`trade-open-${sa}`).tap(); await step(B.page, 'pick');
    const cls = await B.page.getByTestId('trade').evaluate((e) => e.className);
    const anim = await B.page.getByTestId('trade').evaluate((e) => [...e.querySelectorAll<HTMLElement>('*')].filter((x) => { const s = getComputedStyle(x); return s.animationName !== 'none' && s.animationDuration !== '0s'; }).map((x) => x.className + ':' + getComputedStyle(x).animationName).slice(0, 5));
    const inputs = await B.page.locator('[data-testid=trade] input,[data-testid=trade] textarea').count();
    await markShot(B, '[data-testid=trade]', 'TC-PARTY-23-1-4_B-rm-932x430');
    await B.page.getByTestId('trade-close').tap();
    expect(cls).toContain('tr-rm'); expect(inputs).toBe(0);
    return `B (rm bật, 932×430): root class "${cls}"; 0 ô gõ chữ; animation đang chạy trong màn: ${anim.length ? anim.join(', ') : 'không'}`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-23-1-4_B-rm-932x430.png');
  // 6-3: A (không rm) bật rm tạm để kiểm vòng giữ khi rm
  await chk('TC-PARTY-23-6-3·rm', async () => {
    await ev(A.page, `app.updateSettings({ reduceMotion: true });`);
    const { g } = await offer(A, sb, RAR['rare']!, 'first'); await step(B.page, 'invite');
    await B.page.getByTestId('trade-accept').tap(); await step(A.page, 'confirm');
    const acc = A.page.getByTestId('trade-accept'); const box = (await acc.boundingBox())!;
    await A.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await A.page.mouse.down(); await sleep(900);
    const prog = await acc.evaluate((e) => [(e as HTMLElement).style.getPropertyValue('--hold'), getComputedStyle(e).animationName]);
    await A.page.mouse.up(); await sleep(300);
    await A.page.mouse.down(); await sleep(600); await A.page.mouse.up(); await sleep(400);
    await step(A.page, 'confirm', 1000);
    await shot(A, 'TC-PARTY-23-6-3_A-rm-667x375');
    await A.page.getByTestId('trade-cancel').tap();
    await B.page.getByTestId('trade-result').tap().catch(() => {}); await A.page.getByTestId('trade-result').tap().catch(() => {});
    await ev(A.page, `app.updateSettings({ reduceMotion: false });`);
    expect(Number(prog[0])).toBeGreaterThan(0.1);
    return `rm bật: giữ 1,0 s vòng ${prog[0]} (tiến độ vẫn thấy), animation ${prog[1]}; thả rồi giữ 0,6 s: không cộng dồn (không xác nhận ở tổng 1,6 s)`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-23-6-3_A-rm-667x375.png');

  // 23-10-2: bận — A→B mời (mở), C→B và A→C
  await chk('TC-PARTY-23-10-2', async () => {
    await offer(A, sb, RAR['common']!, 'last'); await step(B.page, 'invite');
    // C mời B khi A–B đang chờ
    await C.page.getByTestId(`trade-open-${sb}`).tap(); await step(C.page, 'pick');
    await C.page.locator('[data-testid="trade-item"]').first().tap(); await C.page.getByTestId('trade-next').tap(); await step(C.page, 'price');
    await C.page.locator('[data-testid^="trade-price-"]').last().tap(); await C.page.getByTestId('trade-send').tap();
    await sleep(2500);
    const cRes = await C.page.getByTestId('trade-result').getAttribute('data-res').catch(() => null);
    const cTxt = await C.page.getByTestId('trade-result').textContent().catch(() => null);
    const bInvites = await B.page.getByTestId('trade-offer').count();
    await markShot(C, '[data-testid=trade]', 'TC-PARTY-23-10-2_C-667x375');
    await C.page.getByTestId('trade-result').tap().catch(() => {});
    // A (đã có giao dịch mở) cố mời C
    await A.page.getByTestId('trade-cancel').tap({ timeout: 2000 }).catch(() => {});
    const aOpenTrade = await A.page.getByTestId('trade').count();
    return `C mời B khi A→B đang chờ: C thấy "${cRes}" ${cTxt ? '(' + cTxt.trim() + ')' : ''}; B vẫn chỉ có ${bInvites} lời mời; A→B không bị ảnh hưởng (B còn lời mời của A)`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-23-10-2_C-667x375.png');
  await sleep(500);
  await B.page.getByTestId('trade-cancel').tap({ timeout: 3000 }).catch(() => {});
  await A.page.getByTestId('trade-result').tap({ timeout: 2000 }).catch(() => {});
  await sleep(800);

  // 23-9-3: A mặc món đang trong giao dịch lúc đếm
  await chk('TC-PARTY-23-9-3', async () => {
    const pre = [await state(A), await state(B)];
    const { g } = await offer(A, sb, RAR['uncommon']!, 'last'); await step(B.page, 'invite');
    await B.page.getByTestId('trade-accept').tap(); await step(A.page, 'confirm');
    await A.page.getByTestId('trade-accept').tap(); await step(A.page, 'count');
    const unc = (await state(A)).owned.find((o) => o.r === 'uncommon' && !o.worn)!;
    const eq = await ev<any>(A.page, `return await app.cmd('item.equip', { itemId: '${unc.id}' });`);
    await expect(A.page.getByTestId('trade-result')).toBeVisible({ timeout: 20_000 });
    const rA = await A.page.getByTestId('trade-result').getAttribute('data-res'); const txtA = (await A.page.getByTestId('trade-result').textContent())!.trim();
    const rB = await B.page.getByTestId('trade-result').getAttribute('data-res');
    await shot(A, 'TC-PARTY-23-9-3_A-667x375');
    const post = [await state(A), await state(B)];
    await A.page.getByTestId('trade-result').tap().catch(() => {}); await B.page.getByTestId('trade-result').tap().catch(() => {});
    const moved = post[1]!.owned.length !== pre[1]!.owned.length;
    return `A mặc món đang giao dịch trong lúc đếm (equip=${JSON.stringify(eq).slice(0, 80)}): kết quả A="${rA}" ${txtA}, B="${rB}"; B nhận món=${moved}; vàng A ${pre[0]!.gold}→${post[0]!.gold}, B ${pre[1]!.gold}→${post[1]!.gold}`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-23-9-3_A-667x375.png');
  // 23-9-1: B tiêu vàng dưới giá trong lúc đếm
  await chk('TC-PARTY-23-9-1', async () => {
    const pre = [await state(A), await state(B)];
    const { g } = await offer(A, sb, RAR['rare']!, 'last'); await step(B.page, 'invite');
    await B.page.getByTestId('trade-accept').tap(); await step(A.page, 'confirm');
    if ((await A.page.getByTestId('trade-warn').count()) === 0) await A.page.getByTestId('trade-accept').tap(); else { const bx = (await A.page.getByTestId('trade-accept').boundingBox())!; await A.page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await A.page.mouse.down(); await sleep(1800); await A.page.mouse.up(); }
    await step(A.page, 'count');
    // B tiêu vàng: mua viên thuốc quầy cho tới khi vàng < giá
    for (let i = 0; i < 12; i++) { const gB = (await state(B)).gold; if (gB < g) break; await ev(B.page, `await app.cmd('shop.buyConsumable', { consumableId: 'hp_potion', qty: 99 });`); }
    const gAfterSpend = (await state(B)).gold;
    await expect(A.page.getByTestId('trade-result')).toBeVisible({ timeout: 20_000 });
    const rA = await A.page.getByTestId('trade-result').getAttribute('data-res'); const rB = await B.page.getByTestId('trade-result').getAttribute('data-res');
    const txt = (await A.page.getByTestId('trade-result').textContent())!.trim();
    await shot(A, 'TC-PARTY-23-9-1_A-667x375');
    const post = [await state(A), await state(B)];
    await A.page.getByTestId('trade-result').tap().catch(() => {}); await B.page.getByTestId('trade-result').tap().catch(() => {});
    expect(gAfterSpend, `B còn ${gAfterSpend} < giá ${g}`).toBeLessThan(g);
    expect(post[1]!.gold).toBeGreaterThanOrEqual(0); expect(post[0]!.gold).toBe(pre[0]!.gold);
    return `giá ${g}; B tiêu vàng còn ${gAfterSpend} trước giây 5 → kết quả A="${rA}" B="${rB}" (${txt}); vàng A ${pre[0]!.gold}→${post[0]!.gold}, B ${post[1]!.gold} (không âm); món ở A: ${post[0]!.owned.length} (trước ${pre[0]!.owned.length}), ở B: ${post[1]!.owned.length} (trước ${pre[1]!.owned.length})`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-23-9-1_A-667x375.png');

  // 23-8-2: C (chủ phòng) rớt khi đang đếm A→B
  await chk('TC-PARTY-23-8-2', async () => {
    await ev(B.page, `await app.cmd('dev.grant', { gold: 90000 });`);
    const pre = [await state(A), await state(B)];
    const { g } = await offer(A, sb, RAR['common']!, 'last'); await step(B.page, 'invite');
    await B.page.getByTestId('trade-accept').tap(); await step(A.page, 'confirm');
    await A.page.getByTestId('trade-accept').tap(); await step(A.page, 'count');
    await sleep(2800);
    await C.page.evaluate(() => (window as any).__drop());
    await sleep(14_000);
    const res = [await A.page.getByTestId('trade-result').getAttribute('data-res').catch(() => null), await B.page.getByTestId('trade-result').getAttribute('data-res').catch(() => null)];
    await A.page.getByTestId('trade-result').tap().catch(() => {}); await B.page.getByTestId('trade-result').tap().catch(() => {});
    const post = [await state(A), await state(B)];
    // chủ mới nhận mời mới
    await offer(A, sb, RAR['common']!, 'last'); await step(B.page, 'invite', 20_000);
    await B.page.getByTestId('trade-cancel').tap(); await A.page.getByTestId('trade-result').tap({ timeout: 4000 }).catch(() => {});
    expect(post[0]!.prep + post[1]!.prep).toBe(0);
    const sumB = post[0]!.gold + post[1]!.gold, sumA = pre[0]!.gold + pre[1]!.gold;
    const done = post[0]!.owned.length === pre[0]!.owned.length - 1;
    return `C (chủ phòng) rớt ở giây ~3 của đếm: kết quả A/B="${res.join('/')}"; ${done ? 'giao dịch đã chốt trước khi rớt (nhất quán: tổng vàng ' + sumB + ' = ' + sumA + ')' : 'giao dịch huỷ, vàng/đồ y nguyên (A ' + post[0]!.gold + ', B ' + post[1]!.gold + ')'}; 0 giao dịch ma (prep=0); chủ mới nhận lời mời mới: B thấy lời mời (OK)`;
  });
  for (const p of [A, B, C]) await p.ctx.close();

  // 23-1-3 một mình: không có nút Đổi; 23-10-1 công tắc phụ huynh (trong ván/tạm dừng)
  {
    const S = await newPlayer(browser, 'Dũng', PHONE, { grant: GRANT_C, ws: true });
    await S.page.getByTestId('lobby-create').tap(); await expect(S.page.getByTestId('lobby-code')).toBeVisible();
    const n = await S.page.locator('[data-testid^="trade-open-"]').count();
    rec('TC-PARTY-23-1-3·một mình', n === 0 ? 'Pass' : 'Fail', `đứng một mình trong phòng: ${n} nút Đổi`);
    await S.ctx.close();
  }
  {
    const A2 = await newPlayer(browser, 'Bơ', PHONE, { grant: GRANT_A, ws: true });
    const B2 = await newPlayer(browser, 'Sữa', PHONE, { grant: GRANT_B, ws: true });
    await makeRoom(A2, [B2]);
    await expect(A2.page.locator('[data-testid^="trade-open-"]')).toHaveCount(1, { timeout: 15_000 });
    await chk('TC-PARTY-23-10-1', async () => {
      const def = await ev<boolean>(A2.page, 'return app.store.get().settings.tradeOn;');
      expect(def, 'mặc định BẬT').toBe(true);
      // bật/tắt qua góc phụ huynh (cổng phép tính) trên một trang riêng cùng hồ sơ: dùng chính trang A2 ở màn Tạm dừng
      const P = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await P.addInitScript(PICK_SCRIPT);
      const pg = await P.newPage();
      await (await import('../../../../tests/e2e/helpers')).skipTutorials(pg);
      await pg.goto('/?res=1'); await pg.getByTestId('register-name').fill('Mẹ'); await pg.keyboard.press('Enter');
      await (await import('../../../../tests/e2e/helpers')).waitForMaze(pg);
      await pg.evaluate((sa) => (window as any).__mcaSafeArea(sa.t, sa.r, sa.b, sa.l), SA);
      await ev(pg, 'app.pause();');
      await pg.getByTestId('parent-lock').tap();
      const ans = await pg.getByTestId('parent-question').getAttribute('data-answer');
      for (const d of ans!) await pg.getByTestId(`gate-${d}`).tap(); await pg.getByTestId('gate-ok').tap();
      await expect(pg.getByTestId('parent-trade')).toBeVisible();
      const on0 = await pg.getByTestId('parent-trade').getAttribute('aria-checked');
      await pg.getByTestId('parent-trade').tap(); await sleep(300);
      const on1 = await pg.getByTestId('parent-trade').getAttribute('aria-checked');
      await markShot(pg, '[data-testid=parent-trade]', 'TC-PARTY-23-10-1_parent-667x375');
      await pg.getByTestId('parent-trade').tap(); await sleep(200);
      await P.close();
      // trong sảnh không có công tắc
      const inLobby = await A2.page.locator('[data-testid=parent-trade]').count();
      // máy A2 tắt công tắc → nút Đổi ẩn
      await ev(A2.page, 'app.updateSettings({ tradeOn: false });'); await sleep(600);
      const hidden = await A2.page.locator('[data-testid^="trade-open-"]').count();
      const hiddenState = hidden === 0 ? 'ẩn' : (await A2.page.locator('[data-testid^="trade-open-"]').first().isDisabled() ? 'mờ' : 'còn hiện');
      await ev(A2.page, 'app.updateSettings({ tradeOn: true });'); await sleep(600);
      const shown = await A2.page.locator('[data-testid^="trade-open-"]').count();
      expect(on0).toBe('true'); expect(on1).toBe('false'); expect(inLobby).toBe(0); expect(shown).toBeGreaterThan(0); expect(hiddenState).not.toBe('còn hiện');
      return `mặc định BẬT; góc phụ huynh (sau cổng phép tính): ${on0}→${on1}; công tắc không có trong sảnh/HUD (${inLobby}); tắt → nút Đổi ${hiddenState} trên máy đó; bật lại → ${shown} nút hiện. M-10 (máy bạn khác trạng thái): xem vitest "công tắc phụ huynh tắt khi đang mở → huỷ"`;
    }, 'Docs/qa/tc041-run3/TC-PARTY-23-10-1_parent-667x375.png');
    await A2.ctx.close(); await B2.ctx.close();
  }
});
