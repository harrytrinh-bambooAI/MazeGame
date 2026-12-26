// Helen (QT-1) · TC-041 đợt 2 · T4: huỷ sát giây 5 (23-5-3), rớt mạng sau khi chủ phòng ghi 30 s / 200 s (23-8-4, 23-8-5), vật phẩm nhiệm vụ (23-2-3)
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, ev, expect, makeRoom, markShot, newPlayer, rec, shot, sleep, state, PHONE, PHONE_L, type Player } from './common';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 }); });
test.afterAll(async () => { await relay.close(); });
const mk = (r: string) => `{ templateId: 'forest_helmet', level: 1, rarity: '${r}' }`;
const GRANT_A = `{ gold: 100, items: [${['common', 'common', 'common', 'uncommon'].map(mk).join(',')}] }`;
const GRANT_B = '{ gold: 5000 }';
const step = (p: Page, s: string, t = 15_000) => expect(p.getByTestId('trade')).toHaveAttribute('data-step', s, { timeout: t });
const priceOf = async (loc: any) => Number(((await loc.getAttribute('aria-label')) ?? '').replace(/\D/g, ''));
async function pair(browser: any) {
  const A = await newPlayer(browser, 'Bơ', PHONE, { grant: GRANT_A, ws: true });
  const B = await newPlayer(browser, 'Sữa', PHONE_L, { grant: GRANT_B, ws: true });
  await makeRoom(A, [B]);
  await expect(A.page.locator('[data-testid^="trade-open-"]')).toHaveCount(1, { timeout: 15_000 });
  return { A, B };
}
async function toCount(A: Player, B: Player, rarity = 'Thường') {
  await A.page.locator('[data-testid^="trade-open-"]').first().tap(); await step(A.page, 'pick');
  await A.page.locator(`[data-testid="trade-item"][aria-label$=", ${rarity}"]`).first().tap();
  await A.page.getByTestId('trade-next').tap(); await step(A.page, 'price');
  const btn = A.page.locator('[data-testid^="trade-price-"]').last(); const g = await priceOf(btn); await btn.tap();
  await A.page.getByTestId('trade-send').tap();
  await step(B.page, 'invite'); await B.page.getByTestId('trade-accept').tap();
  await step(A.page, 'confirm'); await A.page.getByTestId('trade-accept').tap();
  return g;
}
async function backInRoom(P: Player, other: Player, maxMs = 60_000) {
  await P.page.evaluate(() => { (window as any).__eat = ''; (window as any).__restore(); });
  const end = Date.now() + maxMs; let how = 'không về';
  while (Date.now() < end) {
    const away = await other.page.locator('[data-testid^="member-"][data-away="1"]').count().catch(() => 9);
    if (away === 0 && (await P.page.getByTestId('lobby').count())) return 'tự nối lại';
    const rj = P.page.getByTestId('lobby-rejoin');
    if (await rj.count()) { await rj.tap().catch(() => {}); how = 'bấm Về đội'; }
    await sleep(1500);
  }
  return how;
}
const sums = (s: any[]) => [s[0].gold + s[0].escrow + s[1].gold + s[1].escrow, s[0].owned.length + s[1].owned.length];

test('T4a huỷ sát giây 5 + vật phẩm nhiệm vụ', async ({ browser }) => {
  test.setTimeout(900_000);
  const { A, B } = await pair(browser);
  const pre = [await state(A), await state(B)];
  await chk('TC-PARTY-23-5-3', async () => {
    await B.page.evaluate(() => { const mo = new MutationObserver(() => { if (document.querySelector('[data-testid=trade-countdown]')) { mo.disconnect(); (window as any).__t0 = Date.now(); setTimeout(() => { (window as any).__tc = Date.now(); (document.querySelector('[data-testid=trade-cancel]') as HTMLElement | null)?.click(); }, 4500); } }); mo.observe(document.body, { subtree: true, childList: true }); });
    const g = await toCount(A, B);
    await expect(A.page.getByTestId('trade-result')).toBeVisible({ timeout: 20_000 });
    const rA = await A.page.getByTestId('trade-result').getAttribute('data-res'); const rB = await B.page.getByTestId('trade-result').getAttribute('data-res', { timeout: 300 }).catch(() => null);
    const tt = await B.page.evaluate(() => [(window as any).__t0, (window as any).__tc]);
    await sleep(1500);
    const post = [await state(A), await state(B)];
    await shot(A, 'TC-PARTY-23-5-3_A-667x375');
    await A.page.getByTestId('trade-result').tap().catch(() => {}); await B.page.getByTestId('trade-result').tap().catch(() => {});
    const moved = post[1]!.owned.length !== pre[1]!.owned.length;
    expect(sums(post)).toEqual(sums(pre));
    return `B bấm ✖ ở ${((tt[1] - tt[0]) / 1000).toFixed(2)} s sau khi hiện vòng đếm: kết quả A="${rA}" B="${rB}"; ${moved ? 'giao dịch ĐÃ chốt trước ✖ (✖ vô tác dụng): vàng A ' + pre[0]!.gold + '→' + post[0]!.gold + ', món sang B' : 'huỷ thành công: 0 món/xu chuyển (A ' + post[0]!.gold + ', B ' + post[1]!.gold + ')'}; tổng vàng/món bảo toàn ${JSON.stringify(sums(post))}`;
  }, 'Docs/qa/tc041-run4/TC-PARTY-23-5-3_A-667x375.png');
  await chk('TC-PARTY-23-2-3', async () => {
    const quest = await ev<any>(A.page, `const t = [...app.content.itemTemplates.values()].find((x) => x.quest || x.questOnly); return t ? { id: t.id, quest: !!t.quest, qo: !!t.questOnly } : null;`);
    const before = [await state(A), await state(B)];
    const orig = await A.page.evaluate(() => (window as any).__sent.map((x: any) => x[1]).filter((s: string) => s.includes('tOffer')).pop());
    expect(orig, 'cần khung tOffer mẫu').toBeTruthy();
    const k = JSON.parse(orig); const dd = k.d ?? k; dd.id = 'fakeq-1';
    if (quest && dd.give?.items?.[0]) { dd.give.items[0].id = quest.id; }
    await A.page.evaluate((s) => (window as any).__ws.filter((w: WebSocket) => w.readyState === 1).at(-1).send(s), JSON.stringify(k));
    await sleep(1500);
    const invites = await B.page.getByTestId('trade-offer').count();
    const after = [await state(A), await state(B)];
    expect(invites).toBe(0); expect(sums(after)).toEqual(sums(before)); expect(after[0]!.prep + after[1]!.prep).toBe(0);
    const bagHasQuest = await A.page.getByTestId('trade-item').count().catch(() => 0);
    return `mẫu vật phẩm nhiệm vụ trong content: ${JSON.stringify(quest)}; gửi tay tOffer với món đó: B thấy ${invites} lời mời, 0 giao dịch prep, vàng/đồ giữ nguyên. Bảng chọn món chỉ liệt kê trang bị (ca 23-2-1). Kho đội 🔑/mảnh ở ván: teamBag là khung nhìn tính từ World, không phải ItemRecord → không có trong balo để chọn`;
  });
  await A.ctx.close(); await B.ctx.close();
});

for (const [id, holdMs, tag] of [['TC-PARTY-23-8-4', 30_000, '30 s'], ['TC-PARTY-23-8-5', 200_000, '200 s']] as const) {
  test(`T4 ${id} B rớt sau khi chủ phòng ghi, nối lại sau ${tag}`, async ({ browser }) => {
    test.setTimeout(900_000);
    const { A, B } = await pair(browser);
    const pre = [await state(A), await state(B)];
    // B không nhận tDo (rớt tin) rồi ngắt hẳn ngay khi A (chủ phòng/bán) đã chuyển món
    await B.page.evaluate(() => { (window as any).__eat = '"k":"tDo"'; });
    await chk(id, async () => {
      console.log('[P] toCount…', new Date().toISOString().slice(11,19)); const g = await toCount(A, B); console.log('[P] toCount xong');
      let resA = 'chưa có kết quả'; for (let i = 0; i < 100; i++) { const r = await A.page.getByTestId('trade-result').getAttribute('data-res', { timeout: 300 }).catch(() => null); if (r) { resA = r; break; } await sleep(250); }
      const eaten = await B.page.evaluate(() => (window as any).__eaten);
      console.log('[P] resA', resA); await B.page.evaluate(() => (window as any).__drop());
      const mid = [await state(A), await state(B)];
      console.log('[P] drop; chờ', holdMs); await sleep(holdMs - 3000);
      const back = await backInRoom(B, A, holdMs > 60_000 ? 90_000 : 12_000);
      console.log('[P] backInRoom:', back); await sleep(8000);
      await A.page.getByTestId('trade-result').tap().catch(() => {}); await B.page.getByTestId('trade-result').tap({ timeout: 2000 }).catch(() => {});
      for (const p of [B]) { await p.page.reload().catch(() => {}); await p.page.waitForFunction(() => !!(window as any).__mca?.app, null, { timeout: 30_000 }); }
      let rejoin = 'không có nút Về đội'; for (let i = 0; i < 12; i++) { const rj = B.page.getByTestId('lobby-rejoin'); if (await rj.count()) { await rj.evaluate((e) => (e as HTMLElement).click()); rejoin = 'bấm Về đội sau tải lại'; break; } await sleep(1000); }
      console.log('[P] rejoin:', rejoin); let healMs = -1; const th = Date.now(); let sBp: any = null; for (let i = 0; i < 45; i++) { sBp = await state(B); if (sBp.prep === 0) { healMs = Date.now() - th; break; } await sleep(1000); }
      const post = [await state(A), sBp];
      await shot(B, `${id}_B-932x430`);
      const swapped = (x: any[]) => x[0]!.owned.length === pre[0]!.owned.length - 1 && x[1]!.owned.length === pre[1]!.owned.length + 1;
      const brief = (x: any[]) => `A ${x[0]!.gold}/${x[0]!.owned.length} món prep ${x[0]!.prep}; B ${x[1]!.gold}(+escrow ${x[1]!.escrow})/${x[1]!.owned.length} món prep ${x[1]!.prep}`;
      rec(`INFO-${id}-1`, 'Pass', `tDo bị nuốt ${eaten}; A kết quả "${resA}" (vàng A ${pre[0]!.gold}→${mid[0]!.gold}); B ngắt ${tag}, ${back}; ${rejoin}; sau tải lại: ${brief(post)}; sums đầu ${JSON.stringify(sums(pre))} nay ${JSON.stringify(sums(post))}`);
      console.log('[P] post', JSON.stringify(post.map((x:any)=>[x.gold,x.escrow,x.prep,x.owned.length]))); let post2 = post; let meet = 'không cần gặp lại';
      if (post[0]!.prep !== 0 || post[1]!.prep !== 0) {
        for (const P of [A, B]) { await P.page.goto('/?res=1&lobby'); await expect(P.page.getByTestId('lobby')).toBeVisible({ timeout: 30_000 }); }
        console.log('[P] makeRoom'); await makeRoom(A, [B]); console.log('[P] room ok'); meet = 'A,B vào phòng mới';
        let t0 = Date.now(); for (let i = 0; i < 60; i++) { post2 = [await state(A), await state(B)]; if (post2[0]!.prep === 0 && post2[1]!.prep === 0) break; await sleep(1000); }
        meet += ` → ${Math.round((Date.now() - t0) / 1000)} s`;
      }
      await markShot(B, '[data-testid=lobby]', `${id}_B-sau-gap-lai-932x430`);
      const note = `gặp lại: ${meet}; kết quả cuối ${brief(post2)}; đã đổi=${swapped(post2)}`;
      expect(post2[0]!.prep + post2[1]!.prep, 'còn giao dịch treo ' + note).toBe(0);
      expect(post2[1]!.escrow, 'escrow B còn ' + note).toBe(0);
      expect(sums(post2), 'tổng vàng/món lệch ' + note).toEqual(sums(pre));
      expect(swapped(post2) || (post2[0]!.owned.length === pre[0]!.owned.length && post2[1]!.owned.length === pre[1]!.owned.length), 'không nhất quán ' + note).toBe(true);
      return note + '; tổng vàng/món bảo toàn';
    }, `Docs/qa/tc041-run4/${id}_B-932x430.png`);
    await A.ctx.close(); await B.ctx.close();
  });
}
