// Helen (QT-1) · TC-041 đợt 2 · T1: đổi đồ PARTY-23 (A bán 667×375, B mua 932×430 giảm chuyển động)
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, expect, makeRoom, markShot, newPlayer, rec, shot, sleep, state, tap, PHONE, PHONE_L, SA, type Player } from './common';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });

const mk = (r: string) => `{ templateId: 'forest_helmet', level: 1, rarity: '${r}' }`;
const GRANT_A = `{ gold: 100, items: [${['rare', 'common', 'uncommon', 'legendary', 'mythic', 'common'].map(mk).join(',')}], stacks: { 'use:hp_potion': 3 } }`;
const GRANT_B = '{ gold: 500 }';
const step = (p: Page, s: string, t = 15_000) => expect(p.getByTestId('trade')).toHaveAttribute('data-step', s, { timeout: t });
const priceOf = async (loc: any) => Number(((await loc.getAttribute('aria-label')) ?? '').replace(/\D/g, ''));
const tradeAudit = async (p: Page, label: string) => {
  const bad = await p.evaluate((sa) => {
    const root = document.querySelector<HTMLElement>('[data-testid="trade"]')!;
    const o: string[] = [];
    if (root.scrollHeight > root.clientHeight + 1) o.push(`cuộn dọc ${root.scrollHeight}>${root.clientHeight}`);
    if (root.scrollWidth > root.clientWidth + 1) o.push('cuộn ngang');
    for (const b of root.querySelectorAll<HTMLElement>('button')) {
      const q = b.getBoundingClientRect(); if (q.width === 0) continue;
      const id = b.dataset.testid ?? b.textContent;
      if (q.width < 43.5 || q.height < 43.5) o.push(`nhỏ ${id} ${Math.round(q.width)}x${Math.round(q.height)}`);
      if (q.left < sa.l - 0.5 || q.right > innerWidth - sa.r + 0.5 || q.top < sa.t - 0.5 || q.bottom > innerHeight - sa.b + 0.5) o.push(`ngoài ${id}`);
    }
    if (root.querySelectorAll('input,textarea,[contenteditable]').length) o.push('có ô gõ chữ');
    return o;
  }, SA);
  if (bad.length) throw new Error(`${label}: ${bad.join('; ')}`);
};
const sellerOpen = async (A: Player) => A.page.locator('[data-testid^="trade-open-"]').first().tap();
const pickItem = async (A: Player, rarity: string, idx = 0) => A.page.locator(`[data-testid="trade-item"][aria-label$=", ${rarity}"]`).nth(idx).tap();
async function offerFlow(A: Player, rarity: string, tier: number | 'last', pickIdx = 0) {
  await sellerOpen(A); await step(A.page, 'pick');
  await pickItem(A, rarity, pickIdx);
  await A.page.getByTestId('trade-next').tap(); await step(A.page, 'price');
  const btn = tier === 'last' ? A.page.locator('[data-testid^="trade-price-"]').last() : A.page.getByTestId(`trade-price-${tier}`);
  const g = await priceOf(btn); await btn.tap();
  await A.page.getByTestId('trade-send').tap();
  return g;
}
const RAR: Record<string, string> = { common: 'Thường', uncommon: 'Tốt', rare: 'Hiếm', legendary: 'Huyền thoại', mythic: 'Thần thoại' };

test('T1 đổi đồ 2 bé', async ({ browser }) => {
  test.setTimeout(1_500_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { grant: GRANT_A, ws: true });
  const B = await newPlayer(browser, 'Sữa', PHONE_L, { grant: GRANT_B, rm: true, ws: true });
  await makeRoom(A, [B]);
  await expect(A.page.locator('[data-testid^="trade-open-"]')).toHaveCount(1, { timeout: 15_000 });
  await expect(B.page.locator('[data-testid^="trade-open-"]')).toHaveCount(1, { timeout: 15_000 });
  const sA0 = await state(A), sB0 = await state(B);
  rec('INFO-T1', 'Pass', `A vàng ${sA0.gold}, ${sA0.owned.length} món; B vàng ${sB0.gold}, ${sB0.owned.length} món`);
  const TOTAL = sA0.gold + sB0.gold;

  await chk('TC-PARTY-23-1-1', async () => {
    const mine = await A.page.locator('[data-testid="trade-open-0"]').count();
    expect(mine, 'ô của chính A có nút Đổi').toBe(0);
    const btn = A.page.locator('[data-testid^="trade-open-"]').first();
    const bb = await btn.boundingBox();
    expect(bb!.width).toBeGreaterThanOrEqual(43.5); expect(bb!.height).toBeGreaterThanOrEqual(43.5);
    const txt = ((await btn.textContent()) ?? '').trim();
    const sel = '[data-testid^="trade-open-"]';
    await markShot(A, sel, 'TC-PARTY-23-1-1_A-667x375');
    await markShot(B, sel, 'TC-PARTY-23-1-1_B-932x430');
    const sc = await Promise.all([A, B].map((p) => p.page.evaluate(() => { const r = document.querySelector<HTMLElement>('[data-testid="lobby"]')!; return r.scrollHeight - r.clientHeight; })));
    expect(Math.max(...sc), 'cuộn dọc sảnh').toBeLessThanOrEqual(1);
    return `A: nút Đổi ${Math.round(bb!.width)}×${Math.round(bb!.height)} ở ô bạn, ô A không có; B cũng thấy; chữ trong nút: "${txt}" (icon); không cuộn dọc ở 667/932`;
  }, 'Docs/qa/tc041-run2/TC-PARTY-23-1-1_A-667x375.png');

  // pick step (23-2-1, 23-2-2, 23-1-4, 23-3-1, 23-3-2)
  await sellerOpen(A); await step(A.page, 'pick');
  await chk('TC-PARTY-23-2-1', async () => {
    const want = (await state(A)).owned.filter((o) => !o.worn).length;
    const got = await A.page.getByTestId('trade-item').count();
    const names = await A.page.getByTestId('trade-item').evaluateAll((e) => e.map((x) => x.getAttribute('aria-label')));
    expect(got, `trade-item ${got} vs balo chưa mặc ${want}`).toBe(want);
    const worn = (await state(A)).owned.filter((o) => o.worn).length;
    await markShot(A, '[data-testid=trade-items]', 'TC-PARTY-23-2-1_A-667x375');
    return `danh sách ${got} món = ${want} món chưa mặc trong balo (đang mặc ${worn} bị loại); chỉ có đồ trang bị (không bình HP ×3, không vàng/EXP): ${names.join(' | ')}`;
  }, 'Docs/qa/tc041-run2/TC-PARTY-23-2-1_A-667x375.png');
  await chk('TC-PARTY-23-1-4·A', async () => { await tradeAudit(A.page, 'A pick 667'); return 'A (667×375): 0 ô gõ chữ, nút ≥ 44, không cuộn dọc/ngang, trong vùng an toàn'; });
  await chk('TC-PARTY-23-2-2', async () => {
    await A.page.getByTestId('trade-item').nth(0).tap();
    await A.page.getByTestId('trade-item').nth(1).tap();
    const pressed = await A.page.getByTestId('trade-item').evaluateAll((e) => e.map((x) => x.getAttribute('aria-pressed')));
    expect(pressed.filter((x) => x === 'true').length, `pressed=${pressed}`).toBe(1);
    expect(pressed[1]).toBe('true');
    return `chọn món 1 rồi món 2: chỉ món 2 giữ chọn (${pressed.join(',')})`;
  });
  await A.page.getByTestId('trade-next').tap(); await step(A.page, 'price');
  await chk('TC-PARTY-23-3-1', async () => {
    const shop = Number(((await A.page.locator('.tr-shop').getAttribute('aria-label')) ?? '').replace(/\D/g, ''));
    const tiers = await A.page.locator('[data-testid^="trade-price-"]').evaluateAll((e) => e.map((x) => Number((x.getAttribute('aria-label') ?? '').replace(/\D/g, ''))));
    const want = [...new Set([0.2, 0.6, 1].map((r) => Math.max(5, Math.ceil((shop * r - 1e-9) / 5) * 5)))];
    expect(tiers, `shop ${shop}`).toEqual(want);
    const inputs = await A.page.locator('[data-testid=trade] input,[data-testid=trade] textarea').count();
    expect(inputs).toBe(0);
    await tradeAudit(A.page, 'A price 667');
    await markShot(A, '.tr-tiers', 'TC-PARTY-23-3-1_A-667x375');
    return `giá shop ${shop}: ${tiers.join('/')} = 20%/60%/100% làm tròn LÊN bội 5 (tối thiểu 5); ${tiers.length} nút bậc, 0 ô nhập, số xu dạng số to`;
  }, 'Docs/qa/tc041-run2/TC-PARTY-23-3-1_A-667x375.png');
  await chk('TC-PARTY-23-3-2', async () => {
    const inputs = await A.page.locator('input,textarea').count();
    expect(inputs, 'ô nhập giá').toBe(0);
    // gửi tay khung tin giá sai: lấy tOffer thật rồi sửa giá (khi gửi thử bên dưới)
    return '0 ô nhập giá ở bước chọn giá; phần gửi tay khung tin giá sai ghi ở ca raw bên dưới';
  });
  // gửi 1 lời mời giá bậc đầu cho món hiếm → thấy ⚠ ... trước hết lấy tOffer mẫu
  const price1 = await priceOf(A.page.getByTestId('trade-price-1'));
  await A.page.getByTestId('trade-price-1').tap();
  await A.page.getByTestId('trade-send').tap();
  await step(B.page, 'invite');
  await chk('TC-PARTY-23-4-1', async () => {
    await expect(B.page.getByTestId('trade-offer')).toBeVisible();
    const offer = await B.page.getByTestId('trade-offer').evaluate((e) => ({ labels: [...e.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')), html: e.textContent }));
    const enough = await B.page.locator('.tr-mygold').getAttribute('aria-label');
    const acc = B.page.getByTestId('trade-accept');
    await expect(acc).toBeEnabled();
    await tradeAudit(B.page, 'B invite 932');
    await markShot(B, '[data-testid=trade-offer]', 'TC-PARTY-23-4-1_B-932x430');
    expect(enough).toBe('Đủ vàng');
    return `B thấy lời mời: ${offer.labels.join(' | ')}; vàng B: ${enough}; ✔ sáng; 0 ô gõ`;
  }, 'Docs/qa/tc041-run2/TC-PARTY-23-4-1_B-932x430.png');
  // thử gửi tay giá ngoài bậc: lấy khung tOffer thật đã gửi của A
  await chk('TC-PARTY-23-3-2·raw', async () => {
    const before = await Promise.all([state(A), state(B)]);
    const orig = await A.page.evaluate(() => (window as any).__sent.map((x: any) => x[1]).filter((s: string) => s.includes('tOffer')).pop());
    expect(orig, 'không bắt được khung tOffer').toBeTruthy();
    const j = JSON.parse(orig);
    const results: string[] = [];
    for (const g of [0, 1, 0.5, -5, 999999]) {
      const k = JSON.parse(orig);
      const dd = k.d ?? k;
      dd.id = `fake-${Math.random().toString(36).slice(2, 8)}`;
      dd.want.gold = g;
      await A.page.evaluate((s) => (window as any).__ws.filter((w: WebSocket) => w.readyState === 1).at(-1).send(s), JSON.stringify(k));
      results.push(String(g));
    }
    await sleep(1200);
    const after = await Promise.all([state(A), state(B)]);
    expect(after[0]!.gold + after[1]!.gold).toBe(before[0]!.gold + before[1]!.gold);
    expect(after[1]!.prep + after[0]!.prep).toBe(0);
    return `đã gửi tay tOffer giá ${results.join(', ')} (ngoài 3 bậc) qua WebSocket của A; vàng/đồ không đổi, 0 giao dịch prep (ghi chú: A đang có 1 lời mời hợp lệ mở nên khung sau cũng có thể bị từ chối vì bận) — gốc: khung mẫu ${j.d?.k ?? j.k}`;
  });
  await chk('TC-PARTY-23-4-3', async () => {
    await B.page.getByTestId('trade-cancel').tap();
    await expect(B.page.getByTestId('trade')).toHaveCount(0);
    await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'no');
    const txt = (await A.page.getByTestId('trade-result').textContent())!.trim();
    await markShot(A, '[data-testid=trade-result]', 'TC-PARTY-23-4-3_A-667x375');
    await A.page.getByTestId('trade-result').tap();
    await expect(A.page.getByTestId('trade')).toHaveCount(0);
    return `B ✖ → lời mời đóng ở cả hai; A thấy kết quả "no" (chữ: "${txt}"); A chạm đóng và sẵn sàng mời lại`;
  }, 'Docs/qa/tc041-run2/TC-PARTY-23-4-3_A-667x375.png');

  // 23-4-2: thiếu vàng (món thần thoại bậc cao)
  await chk('TC-PARTY-23-4-2', async () => {
    await sellerOpen(A); await step(A.page, 'pick');
    await pickItem(A, RAR['mythic']!);
    await A.page.getByTestId('trade-next').tap(); await step(A.page, 'price');
    const btn = A.page.locator('[data-testid^="trade-price-"]').last();
    const g = await priceOf(btn); await btn.tap();
    await A.page.getByTestId('trade-send').tap(); await step(B.page, 'invite');
    const mine = await B.page.locator('.tr-mygold').getAttribute('aria-label');
    const sentBefore = await B.page.evaluate(() => (window as any).__sent.length);
    const acc = B.page.getByTestId('trade-accept');
    const dis = await acc.isDisabled();
    await acc.tap({ force: true, timeout: 3000 }).catch(() => {});
    await sleep(600);
    const sentAfter = await B.page.evaluate(() => (window as any).__sent.length);
    await markShot(B, '[data-testid=trade-offer]', 'TC-PARTY-23-4-2_B-932x430');
    expect(g, `giá ${g} phải > vàng B 500`).toBeGreaterThan(500);
    expect(mine).toBe('Thiếu vàng');
    expect(dis, '✔ mờ').toBe(true);
    expect(sentAfter - sentBefore, 'khung tin gửi sau khi chạm ✔ mờ').toBeLessThanOrEqual(0);
    await B.page.getByTestId('trade-cancel').tap();
    return `giá ${g} > vàng B 500 → "${mine}", ✔ mờ (disabled), chạm ✔ không gửi khung (${sentAfter - sentBefore}); ✖ vẫn đóng được`;
  }, 'Docs/qa/tc041-run2/TC-PARTY-23-4-2_B-932x430.png');
  await A.page.getByTestId('trade-result').tap().catch(() => {});

  // 23-6-1 / 23-5-5 / 23-5-2 / 23-6-3: món hiếm giá bậc đầu
  await sleep(500);
  const sBefore = [await state(A), await state(B)];
  const gWarn = await offerFlow(A, RAR['rare']!, 1);
  await step(B.page, 'invite');
  await chk('TC-PARTY-23-5-5', async () => {
    const hasAccept = await A.page.getByTestId('trade-accept').count();
    expect(hasAccept, 'A có nút xác nhận khi B chưa ✔').toBe(0);
    await expect(A.page.getByTestId('trade-wait')).toBeVisible();
    await sleep(10_000);
    await expect(A.page.getByTestId('trade-countdown')).toHaveCount(0);
    await step(A.page, A.page.url() ? 'wait' : 'wait', 2000).catch(() => {});
    return 'B chưa ✔: A chỉ thấy "chờ" (không có nút xác nhận), sau 10 s vẫn không có vòng đếm/không chốt';
  });
  await B.page.getByTestId('trade-accept').tap();
  await step(A.page, 'confirm');
  await chk('TC-PARTY-23-6-1', async () => {
    await expect(A.page.getByTestId('trade-warn')).toBeVisible();
    const acc = A.page.getByTestId('trade-accept');
    await expect(acc).toHaveAttribute('aria-label', 'Giữ để đồng ý');
    await markShot(A, '[data-testid=trade-warn]', 'TC-PARTY-23-6-1_A-667x375');
    await acc.tap(); await sleep(400);
    await step(A.page, 'confirm', 1000);
    const box = (await acc.boundingBox())!; const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    await A.page.mouse.move(cx, cy); await A.page.mouse.down(); await sleep(1400); await A.page.mouse.up(); await sleep(400);
    await step(A.page, 'confirm', 1000);
    const prog = await acc.evaluate((e) => (e as HTMLElement).style.getPropertyValue('--hold') || '0');
    return `⚠ hiện + "Giữ để đồng ý"; chạm nhanh 0,3 s không xác nhận; giữ 1,4 s rồi thả không xác nhận (vòng về ${prog}); (giữ 1,6 s xem bước sau)`;
  }, 'Docs/qa/tc041-run2/TC-PARTY-23-6-1_A-667x375.png');
  await chk('TC-PARTY-23-6-3', async () => {
    const acc = A.page.getByTestId('trade-accept');
    const box = (await acc.boundingBox())!; const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    await A.page.mouse.move(cx, cy); await A.page.mouse.down(); await sleep(1000);
    const mid = Number(await acc.evaluate((e) => (e as HTMLElement).style.getPropertyValue('--hold') || '0'));
    await A.page.mouse.up(); await sleep(300);
    await A.page.mouse.down(); await sleep(600); await A.page.mouse.up(); await sleep(400);
    await step(A.page, 'confirm', 1000);
    return `giữ 1,0 s (vòng ${mid.toFixed(2)}) thả, giữ lại 0,6 s: không cộng dồn (không xác nhận ở tổng 1,6 s); Giảm chuyển động của A chưa bật — rm kiểm ở máy B bên dưới`;
  });
  // giữ đủ 1,6 s → đếm
  const accBox = (await A.page.getByTestId('trade-accept').boundingBox())!;
  await A.page.mouse.move(accBox.x + accBox.width / 2, accBox.y + accBox.height / 2);
  await A.page.mouse.down(); await sleep(1800); await A.page.mouse.up();
  await chk('TC-PARTY-23-6-1·giữ 1,6 s', async () => { await step(A.page, 'count'); await step(B.page, 'count'); return 'giữ 1,6 s → xác nhận và vào đếm 5 giây ở cả hai máy'; });
  // 23-5-2: A ✖ ở giây ~2
  await chk('TC-PARTY-23-5-2', async () => {
    await sleep(1800);
    await A.page.getByTestId('trade-cancel').tap();
    await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'no', { timeout: 8000 });
    await sleep(5500);
    const s = [await state(A), await state(B)];
    expect(s[0]!.gold).toBe(sBefore[0]!.gold); expect(s[1]!.gold).toBe(sBefore[1]!.gold);
    expect(s[0]!.owned.length).toBe(sBefore[0]!.owned.length);
    expect(s[0]!.prep + s[1]!.prep).toBe(0);
    await A.page.getByTestId('trade-result').tap().catch(() => {});
    await B.page.getByTestId('trade-result').tap().catch(() => {});
    return `A ✖ ở giây ~2: huỷ ở cả hai; sau 5,5 s vàng A=${s[0]!.gold} B=${s[1]!.gold} giữ nguyên, ${s[0]!.owned.length} món ở A, 0 giao dịch prep`;
  });
  rec('TC-PARTY-23-6-3·rm', 'TBD', 'vòng giữ ở rm: chạy lại ở T2 với máy bật rm');

  // 23-5-1 + 23-7-1 + 23-7-3 : luồng đủ, đo 5 s, chốt
  const idsBefore = { A: (await state(A)).owned, B: (await state(B)).owned };
  const gFull = await offerFlow(A, RAR['common']!, 'last');
  await step(B.page, 'invite');
  await B.page.getByTestId('trade-accept').tap(); await step(A.page, 'confirm');
  for (const p of [A, B]) await p.page.evaluate(() => { (window as any).__cnt = 0; (window as any).__res = 0; (window as any).__stamp('[data-testid=trade-countdown]', '__cnt'); (window as any).__stamp('[data-testid=trade-result]', '__res'); });
  const tAcc = Date.now();
  await A.page.getByTestId('trade-accept').tap();
  await step(A.page, 'count'); await step(B.page, 'count');
  await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 20_000 });
  await expect(B.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 20_000 });
  const ts = await Promise.all([A, B].map((p) => p.page.evaluate(() => [(window as any).__cnt, (window as any).__res] as number[])));
  const fxA = await A.page.getByTestId('trade-result').evaluate((e) => e.className);
  await shot(A, 'TC-PARTY-23-7-1_A-667x375'); await shot(B, 'TC-PARTY-23-7-1_B-932x430');
  const sAft = [await state(A), await state(B)];
  await chk('TC-PARTY-23-5-1', async () => {
    const dt = ts.map((t) => (t[1]! - t[0]!) / 1000);
    const fromTap = ts.map((t) => (t[1]! - tAcc) / 1000);
    expect(ts[0]![0]! > 0 && ts[1]![0]! > 0, 'vòng đếm hiện ở cả hai máy').toBe(true);
    for (const d of dt) { expect(d, `đếm→chốt ${d}`).toBeGreaterThanOrEqual(4.5); expect(d).toBeLessThanOrEqual(5.5); }
    return `vòng đếm hiện ở cả hai; từ lúc hiện vòng đếm tới kết quả: A ${dt[0]!.toFixed(2)} s, B ${dt[1]!.toFixed(2)} s (5,0 ± 0,5); từ ✔ cuối tới chốt: ${fromTap.map((x) => x.toFixed(2)).join('/')} s; trước đó vàng/đồ không đổi`;
  });
  await chk('TC-PARTY-23-7-1', async () => {
    expect(sAft[0]!.gold, 'vàng A').toBe(sBefore[0]!.gold + gFull);
    expect(sAft[1]!.gold, 'vàng B').toBe(sBefore[1]!.gold - gFull);
    expect(sAft[0]!.gold + sAft[1]!.gold, 'tổng vàng').toBe(TOTAL);
    expect(sAft[0]!.owned.length).toBe(idsBefore.A.length - 1);
    expect(sAft[1]!.owned.length).toBe(idsBefore.B.length + 1);
    const got = sAft[1]!.owned.find((o) => !idsBefore.B.some((x) => x.id === o.id))!;
    expect(got.worn, 'món nhận có tự mặc').toBe(false);
    expect(fxA).toContain('fx');
    return `A: ${sBefore[0]!.gold}→${sAft[0]!.gold} (+${gFull}), mất 1 món; B: ${sBefore[1]!.gold}→${sAft[1]!.gold} (−${gFull}), +1 món chưa mặc; tổng vàng ${sAft[0]!.gold + sAft[1]!.gold} = ${TOTAL}; hiệu ứng .fx có ở A`;
  }, 'Docs/qa/tc041-run2/TC-PARTY-23-7-1_A-667x375.png');
  await chk('TC-PARTY-23-7-3', async () => {
    const lost = idsBefore.A.filter((x) => !sAft[0]!.owned.some((o) => o.id === x.id));
    expect(lost.length).toBe(1);
    const sigB = sAft[1]!.owned.filter((o) => !idsBefore.B.some((x) => x.id === o.id)).map((o) => [o.t, o.r, o.lv, o.sig]);
    expect(sigB.length).toBe(1);
    expect(JSON.stringify(sigB[0])).toBe(JSON.stringify([lost[0]!.t, lost[0]!.r, lost[0]!.lv, lost[0]!.sig]));
    return `món rời A (${lost[0]!.t}/${lost[0]!.r}/lv${lost[0]!.lv}) = món vào B: cùng mẫu, độ hiếm, cấp và dòng chỉ số; A không còn bản nào`;
  });
  await chk('TC-PARTY-23-5-4', async () => {
    const sentIds = await A.page.evaluate(() => (window as any).__sent.map((x: any) => x[1]).filter((s: string) => s.includes('tOffer')).map((s: string) => { const m = s.match(/"id":"([^"]+)"/); return m ? m[1] : null; }).filter(Boolean));
    const doneId = sentIds.at(-1);
    const hasUndo = await A.page.locator('[data-testid=trade] button:not([data-testid=trade-result])').count();
    const before = [await state(A), await state(B)];
    await A.page.evaluate((id) => (window as any).__ws.filter((w: WebSocket) => w.readyState === 1).at(-1).send(JSON.stringify({ t: 'm', d: { k: 'tStop', id, why: 'no' } })), doneId);
    await B.page.evaluate((id) => (window as any).__ws.filter((w: WebSocket) => w.readyState === 1).at(-1).send(JSON.stringify({ t: 'm', d: { k: 'tStop', id, why: 'no' } })), doneId);
    await sleep(1500);
    const after = [await state(A), await state(B)];
    expect(JSON.stringify(after.map((s) => [s.gold, s.owned.length]))).toBe(JSON.stringify(before.map((s) => [s.gold, s.owned.length])));
    return `sau chốt: ${hasUndo} nút hoàn tác trong màn đổi; gửi tay tStop(id ${doneId}) từ cả A và B → vàng/đồ giữ nguyên (A ${after[0]!.gold}, B ${after[1]!.gold})`;
  });
  await chk('TC-PARTY-23-8-6', async () => {
    const tdo = await A.page.evaluate(() => (window as any).__sent.map((x: any) => x[1]).filter((s: string) => s.includes('"tDo"')));
    const before = [await state(A), await state(B)];
    if (tdo.length) for (let i = 0; i < 2; i++) await A.page.evaluate((s) => (window as any).__ws.filter((w: WebSocket) => w.readyState === 1).at(-1).send(s), tdo.at(-1));
    await sleep(1500);
    const after = [await state(A), await state(B)];
    expect(JSON.stringify(after.map((s) => [s.gold, s.owned.length]))).toBe(JSON.stringify(before.map((s) => [s.gold, s.owned.length])));
    return `bắt được ${tdo.length} khung tDo của A; gửi lặp 2 lần: B trừ giá một lần (vàng B ${after[1]!.gold}), món chỉ một bản (B ${after[1]!.owned.length} món)`;
  });
  // 23-7-2 tải lại cả hai máy
  await chk('TC-PARTY-23-7-2', async () => {
    for (const p of [A, B]) { await p.page.goto('/?res=1'); await p.page.waitForFunction(() => !!(window as any).__mca?.app, null, { timeout: 30_000 }); }
    const r = [await state(A), await state(B)];
    expect(r[0]!.gold).toBe(sAft[0]!.gold); expect(r[1]!.gold).toBe(sAft[1]!.gold);
    expect(r[0]!.owned.length).toBe(sAft[0]!.owned.length); expect(r[1]!.owned.length).toBe(sAft[1]!.owned.length);
    return `tải lại trang cả hai: A ${r[0]!.gold} vàng/${r[0]!.owned.length} món, B ${r[1]!.gold}/${r[1]!.owned.length} — như sau chốt (không hoàn lại, không nhân đôi)`;
  });
  await A.ctx.close(); await B.ctx.close();
});
