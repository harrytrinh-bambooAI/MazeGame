// Helen (QT-1) · TC-041 đợt 2 · T2: đổi đồ khi rớt mạng / lỗi (PARTY-23-8-x, 9-x, 10-3), hai bé qua relay Internet cục bộ
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, expect, makeRoom, markShot, newPlayer, rec, shot, sleep, state, PHONE, PHONE_L, type Player } from './common';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });

const mk = (r: string) => `{ templateId: 'forest_helmet', level: 1, rarity: '${r}' }`;
const GRANT_A = `{ gold: 100, items: [${['common', 'uncommon', 'rare'].map(mk).join(',')}] }`;
const GRANT_B = '{ gold: 500 }';
const RAR: Record<string, string> = { common: 'Thường', uncommon: 'Tốt', rare: 'Hiếm', legendary: 'Huyền thoại', mythic: 'Thần thoại' };
const step = (p: Page, s: string, t = 15_000) => expect(p.getByTestId('trade')).toHaveAttribute('data-step', s, { timeout: t });
const priceOf = async (loc: any) => Number(((await loc.getAttribute('aria-label')) ?? '').replace(/\D/g, ''));

async function pair(browser: any, grantA = GRANT_A, grantB = GRANT_B) {
  const A = await newPlayer(browser, 'Bơ', PHONE, { grant: grantA, ws: true });
  const B = await newPlayer(browser, 'Sữa', PHONE_L, { grant: grantB, rm: true, ws: true });
  await makeRoom(A, [B]);
  await expect(A.page.locator('[data-testid^="trade-open-"]')).toHaveCount(1, { timeout: 15_000 });
  return { A, B };
}
async function offerTo(A: Player, rarity: string, tier: number | 'last') {
  await A.page.locator('[data-testid^="trade-open-"]').first().tap(); await step(A.page, 'pick');
  await A.page.locator(`[data-testid="trade-item"][aria-label$=", ${rarity}"]`).first().tap();
  await A.page.getByTestId('trade-next').tap(); await step(A.page, 'price');
  const btn = tier === 'last' ? A.page.locator('[data-testid^="trade-price-"]').last() : A.page.getByTestId(`trade-price-${tier}`);
  const g = await priceOf(btn); await btn.tap(); await A.page.getByTestId('trade-send').tap();
  return g;
}
/** Tới đếm 5 s (B ✔, A ✔). */
async function toCount(A: Player, B: Player, rarity: string, tier: number | 'last' = 'last') {
  const g = await offerTo(A, rarity, tier);
  await step(B.page, 'invite'); await B.page.getByTestId('trade-accept').tap();
  await step(A.page, 'confirm'); await A.page.getByTestId('trade-accept').tap();
  return g;
}
async function backInRoom(P: Player, other: Player, maxMs = 60_000) {
  await P.page.evaluate(() => (window as any).__restore());
  const end = Date.now() + maxMs;
  while (Date.now() < end) {
    const away = await other.page.locator('[data-testid^="member-"][data-away="1"]').count().catch(() => 9);
    const inLobby = await P.page.getByTestId('lobby').count();
    if (away === 0 && inLobby) { await sleep(1200); if (await P.page.getByTestId('trade').count()) { console.log('[BUG-041-16] màn đổi đồ cũ còn treo ở bên rớt mạng sau khi nối lại → bé phải bấm ✕ đóng'); await P.page.getByTestId('trade-close').tap({ timeout: 3000 }).catch(() => {}); } return true; }
    const rj = P.page.getByTestId('lobby-rejoin');
    if (await rj.count()) await rj.tap().catch(() => {});
    await sleep(1500);
  }
  return false;
}
const sum = (s: any[]) => s.map((x) => [x.gold + x.escrow, x.owned.length]);

test('T2 rớt mạng giữa đổi đồ', async ({ browser }) => {
  test.setTimeout(1_800_000);
  let { A, B } = await pair(browser);
  const base = [await state(A), await state(B)];
  const TOTAL = base[0]!.gold + base[1]!.gold;
  const itemsTotal = base[0]!.owned.length + base[1]!.owned.length;

  // 8-1: B rớt ở giây 2 (tới đếm), nối lại ở ~20 s
  await chk('TC-PARTY-23-8-1', async () => {
    await toCount(A, B, RAR['common']!);
    await step(A.page, 'count'); await sleep(2000);
    await B.page.evaluate(() => (window as any).__drop());
    await expect(A.page.getByTestId('trade-result')).toBeVisible({ timeout: 20_000 });
    const res = await A.page.getByTestId('trade-result').getAttribute('data-res');
    await markShot(A, '[data-testid=trade-result]', 'TC-PARTY-23-8-1_A-667x375');
    const mid = [await state(A), await state(B)];
    await sleep(14_000);
    const ok = await backInRoom(B, A, 40_000);
    await A.page.getByTestId('trade-result').tap().catch(() => {});
    const aft = [await state(A), await state(B)];
    expect(res, `A thấy kết quả ${res}`).toMatch(/no|fail/);
    expect(JSON.stringify(sum(aft))).toBe(JSON.stringify(sum(base)));
    expect(mid[0]!.prep + aft[0]!.prep + aft[1]!.prep).toBe(0);
    return `B ngắt ở giây 2 (nối lại ~${ok ? '20' : '>40'} s): A thấy kết quả "${res}"; vàng/đồ sau nối lại: A ${aft[0]!.gold}/${aft[0]!.owned.length}, B ${aft[1]!.gold}/${aft[1]!.owned.length} = như đầu (${base[0]!.gold}/${base[0]!.owned.length}, ${base[1]!.gold}/${base[1]!.owned.length}); 0 giao dịch prep, không bản sao`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-23-8-1_A-667x375.png');
  // 23-10-3: mời lại ngay được
  await chk('TC-PARTY-23-10-3', async () => {
    await B.page.getByTestId('trade-result').tap().catch(() => {});
    await offerTo(A, RAR['uncommon']!, 'last');
    await step(B.page, 'invite', 20_000);
    await B.page.getByTestId('trade-cancel').tap();
    await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'no');
    await A.page.getByTestId('trade-result').tap();
    return 'sau ca rớt mạng (8-1) và sau huỷ ✖ (4-3 ở T1), bé mời lại ngay và B nhận được lời mời mới (không bị ⏳ kẹt giao dịch cũ)';
  });

  // 8-3: ngắt B ở mốc ~4,8 s trước khi chủ phòng ghi, nối lại sau ~30 s
  await chk('TC-PARTY-23-8-3', async () => {
    const pre = [await state(A), await state(B)];
    await B.page.evaluate(() => (window as any).__armDrop(4700, '[data-testid=trade-countdown]'));
    await toCount(A, B, RAR['common']!);
    await sleep(12_000);
    const ok = await backInRoom(B, A, 60_000);
    await sleep(3000);
    await A.page.getByTestId('trade-result').tap().catch(() => {});
    const aft = [await state(A), await state(B)];
    // tải lại để đọc bản lưu
    for (const p of [A, B]) { await p.page.reload(); await p.page.waitForFunction(() => !!(window as any).__mca?.app, null, { timeout: 30_000 }); }
    const sv = [await state(A), await state(B)];
    const tot = sv[0]!.gold + sv[1]!.gold, it = sv[0]!.owned.length + sv[1]!.owned.length;
    expect(tot, 'tổng vàng').toBe(TOTAL); expect(it, 'tổng món').toBe(itemsTotal);
    const consistent = JSON.stringify(sum(sv)) === JSON.stringify(sum(pre));
    const swapped = sv[0]!.owned.length === pre[0]!.owned.length - 1 && sv[1]!.owned.length === pre[1]!.owned.length + 1;
    expect(consistent || swapped, 'hai bản lưu khớp một kết quả').toBe(true);
    if (!consistent) rec('TC-PARTY-23-8-3·ghi chú', 'Pass*', 'ngắt rơi SAU khi chủ phòng ghi (độ trễ mạng) → cả hai máy cùng "đã đổi", nhất quán; ca chèn lỗi chính xác trước-khi-ghi cần đồng hồ giả ở vitest (src/party/trade.test.ts)');
    return `ngắt B ở ~4,7 s sau khi hiện vòng đếm, nối lại ${ok ? '' : '(không tự nối) '}→ bản lưu: A ${sv[0]!.gold}/${sv[0]!.owned.length}, B ${sv[1]!.gold}/${sv[1]!.owned.length}; tổng vàng ${tot}=${TOTAL}, tổng món ${it}; ${consistent ? 'cả hai "chưa đổi"' : 'cả hai "đã đổi" (nhất quán)'}`;
  });
  rec('INFO-T2', 'Pass', `sau 8-3: A ${(await state(A)).gold}, B ${(await state(B)).gold}`);
  await A.ctx.close(); await B.ctx.close();
});
