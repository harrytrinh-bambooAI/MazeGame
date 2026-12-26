// Helen (QT-1) · TC-041 đợt 2 · T6: chạy riêng (cô lập) 23-6-3·rm, 23-9-1, 23-8-2, 23-1-2 — các ca bị dây chuyền lỗi trong T3
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, ev, expect, makeRoom, markShot, newPlayer, rec, shot, sleep, state, PHONE, PHONE_L, type Player } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 }); });
test.afterAll(async () => { await relay.close(); });
const mk = (r: string) => `{ templateId: 'forest_helmet', level: 1, rarity: '${r}' }`;
const step = (p: Page, s: string, t = 15_000) => expect(p.getByTestId('trade')).toHaveAttribute('data-step', s, { timeout: t });
const priceOf = async (loc: any) => Number(((await loc.getAttribute('aria-label')) ?? '').replace(/\D/g, ''));
const dump = (p: Page) => p.evaluate(() => ({ step: document.querySelector('[data-testid=trade]')?.getAttribute('data-step') ?? null, res: document.querySelector('[data-testid=trade-result]')?.getAttribute('data-res') ?? null, warn: !!document.querySelector('[data-testid=trade-warn]'), lobby: !!document.querySelector('[data-testid=lobby]') }));
async function pair(browser: any, bGold = 90000) {
  const A = await newPlayer(browser, 'Bơ', PHONE, { grant: `{ gold: 100, items: [${['common', 'rare', 'rare'].map(mk).join(',')}] }`, ws: true });
  const B = await newPlayer(browser, 'Sữa', PHONE_L, { grant: `{ gold: ${bGold} }`, rm: true, ws: true });
  await makeRoom(A, [B]);
  await expect(A.page.locator('[data-testid^="trade-open-"]')).toHaveCount(1, { timeout: 15_000 });
  return { A, B };
}
async function offerTo(A: Player, rarity: string, tier: 'first' | 'last') {
  await A.page.locator('[data-testid^="trade-open-"]').first().tap(); await step(A.page, 'pick');
  await A.page.locator(`[data-testid="trade-item"][aria-label$=", ${rarity}"]`).first().tap();
  await A.page.getByTestId('trade-next').tap(); await step(A.page, 'price');
  const btns = A.page.locator('[data-testid^="trade-price-"]'); const btn = tier === 'last' ? btns.last() : btns.first();
  const g = await priceOf(btn); await btn.tap(); await A.page.getByTestId('trade-send').tap(); return g;
}
test('T6a 23-6-3 rm', async ({ browser }) => {
  test.setTimeout(400_000);
  const { A, B } = await pair(browser);
  await chk('TC-PARTY-23-6-3·rm', async () => {
    await ev(A.page, `app.updateSettings({ reduceMotion: true });`);
    await offerTo(A, 'Hiếm', 'first'); await step(B.page, 'invite');
    await B.page.getByTestId('trade-accept').tap();
    let d: any; for (let i = 0; i < 40; i++) { d = await dump(A.page); if (d.step === 'confirm') break; await sleep(250); }
    rec('INFO-6-3rm', 'Pass', `A sau khi B ✔ (A rm bật): ${JSON.stringify(d)}; B ${JSON.stringify(await dump(B.page))}`);
    expect(d.step, JSON.stringify(d)).toBe('confirm');
    const acc = A.page.getByTestId('trade-accept'); const box = (await acc.boundingBox())!;
    await A.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await A.page.mouse.down(); await sleep(900);
    const prog = await acc.evaluate((e) => [(e as HTMLElement).style.getPropertyValue('--hold'), getComputedStyle(e).animationName, getComputedStyle(e).transitionDuration]);
    await A.page.mouse.up(); await sleep(300);
    await A.page.mouse.down(); await sleep(600); await A.page.mouse.up(); await sleep(400);
    const after = await dump(A.page);
    await shot(A, 'TC-PARTY-23-6-3_A-rm-667x375');
    await A.page.getByTestId('trade-cancel').tap();
    await B.page.getByTestId('trade-result').tap().catch(() => {}); await A.page.getByTestId('trade-result').tap().catch(() => {});
    expect(after.step, `không cộng dồn: ${JSON.stringify(after)}`).toBe('confirm');
    expect(Number(prog[0])).toBeGreaterThan(0.1);
    return `A bật Giảm chuyển động: giữ 0,9 s vòng --hold=${prog[0]} (vẫn thấy tiến độ), animation=${prog[1]}; thả rồi giữ 0,6 s: không cộng dồn (vẫn ở bước xác nhận)`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-23-6-3_A-rm-667x375.png');
  await A.ctx.close(); await B.ctx.close();
});
test('T6b 23-9-1', async ({ browser }) => {
  test.setTimeout(400_000);
  const { A, B } = await pair(browser, 260);
  await chk('TC-PARTY-23-9-1', async () => {
    const pre = [await state(A), await state(B)];
    const g = await offerTo(A, 'Hiếm', 'last'); await step(B.page, 'invite');
    await B.page.getByTestId('trade-accept').tap(); await step(A.page, 'confirm');
    await A.page.getByTestId('trade-accept').tap(); await step(A.page, 'count');
    const buys: string[] = []; for (let i = 0; i < 30; i++) { const sB = await state(B); if (sB.gold < g) break; const r = await ev<string>(B.page, `try { return JSON.stringify(await app.service.dispatch({ type: 'shop.buyConsumable', charId: app.store.get().characters[0].id, requestId: 'b9-' + Date.now() + Math.random(), consumableId: 'hp_potion', qty: 1 })).slice(0, 140); } catch (e) { return 'ERR ' + e.message; }`); buys.push(`gold ${sB.gold}/esc ${sB.escrow}/prep ${sB.prep} → ${r}`); if (buys.length > 3) break; await sleep(200); }
    rec('INFO-9-1', 'Pass', buys.join(' | '));
    const gSpend = (await state(B)).gold;
    await expect(A.page.getByTestId('trade-result')).toBeVisible({ timeout: 20_000 });
    const rA = await A.page.getByTestId('trade-result').getAttribute('data-res'); const rB = await B.page.getByTestId('trade-result').getAttribute('data-res').catch(() => null);
    const txt = (await A.page.getByTestId('trade-result').textContent())!.trim();
    await shot(A, 'TC-PARTY-23-9-1_A-667x375');
    const post = [await state(A), await state(B)];
    expect(gSpend, `B còn ${gSpend} < giá ${g}`).toBeLessThan(g);
    expect(post[1]!.gold).toBeGreaterThanOrEqual(0); expect(post[0]!.gold).toBe(pre[0]!.gold); expect(post[0]!.owned.length).toBe(pre[0]!.owned.length);
    return `giá ${g}; B tiêu vàng còn ${gSpend} trước giây 5 → kết quả A="${rA}" B="${rB}" (${txt}); vàng A ${pre[0]!.gold}→${post[0]!.gold}, B ${post[1]!.gold} (không âm); món ở A ${post[0]!.owned.length} (trước ${pre[0]!.owned.length})`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-23-9-1_A-667x375.png');
  await A.ctx.close(); await B.ctx.close();
});
test('T6c 23-8-2 chủ phòng rớt', async ({ browser }) => {
  test.setTimeout(600_000);
  const C = await newPlayer(browser, 'Kem', PHONE, { grant: '{ gold: 50 }', ws: true });
  const A = await newPlayer(browser, 'Bơ', PHONE, { grant: `{ gold: 100, items: [${['common', 'common'].map(mk).join(',')}] }`, ws: true });
  const B = await newPlayer(browser, 'Sữa', PHONE_L, { grant: '{ gold: 90000 }', ws: true });
  await C.page.getByTestId('lobby-create').tap(); await expect(C.page.getByTestId('lobby-code')).toBeVisible();
  const code = (await C.page.getByTestId('lobby-code').textContent())!.replace(/\D/g, '');
  for (const p of [A, B]) { await p.page.getByTestId('lobby-enter-code').tap(); for (const d of code) await p.page.getByTestId(`key-${d}`).tap(); await p.page.getByTestId('key-ok').tap(); await expect(p.page.getByTestId('lobby-code')).toBeVisible({ timeout: 20_000 }); }
  await expect(A.page.locator('[data-testid^="trade-open-"]')).toHaveCount(2, { timeout: 15_000 });
  const sb = await B.page.evaluate(() => { const m = [...document.querySelectorAll('[data-testid^="member-"][data-away]')].find((e) => e.classList.contains('me')); return Number((m as HTMLElement).dataset.testid!.replace('member-', '')); });
  const off = async () => { await A.page.getByTestId(`trade-open-${sb}`).tap(); await step(A.page, 'pick'); await A.page.locator('[data-testid="trade-item"][aria-label$=", Thường"]').first().tap(); await A.page.getByTestId('trade-next').tap(); await step(A.page, 'price'); await A.page.locator('[data-testid^="trade-price-"]').last().tap(); await A.page.getByTestId('trade-send').tap(); };
  await chk('TC-PARTY-23-8-2', async () => {
    const pre = [await state(A), await state(B)];
    await off(); await step(B.page, 'invite');
    await B.page.getByTestId('trade-accept').tap(); await step(A.page, 'confirm');
    await A.page.getByTestId('trade-accept').tap(); await step(A.page, 'count');
    await sleep(2800);
    await C.page.evaluate(() => (window as any).__drop());
    const tDrop = Date.now(); let endedAt = -1; let res: any[] = [];
    for (let i = 0; i < 70; i++) { await sleep(3000); res = [await dump(A.page), await dump(B.page)]; if (res[0].step !== 'count' && res[1].step !== 'count') { endedAt = Date.now() - tDrop; break; } }
    const timeline = `A/B hết bước đếm sau ${endedAt >= 0 ? Math.round(endedAt / 1000) + ' s' : '> 210 s (vẫn treo)'}`;
    await shot(A, 'TC-PARTY-23-8-2_A-667x375');
    await A.page.getByTestId('trade-result').tap({ timeout: 3000 }).catch(() => {}); await B.page.getByTestId('trade-result').tap({ timeout: 3000 }).catch(() => {});
    const post = [await state(A), await state(B)];
    let invited = 'chưa thử';
    try { await off(); for (let i = 0; i < 40; i++) { const d = await dump(B.page); if (d.step === 'invite') { invited = 'có'; break; } await sleep(250); } } catch (e) { invited = 'lỗi ' + String((e as Error).message).slice(0, 80); }
    rec('INFO-8-2', 'Pass', `${timeline}; sau rớt: A ${JSON.stringify(res[0])} B ${JSON.stringify(res[1])}; mời lại: ${invited}`);
    expect(post[0]!.prep + post[1]!.prep).toBe(0);
    const sumB = post[0]!.gold + post[1]!.gold, sumA = pre[0]!.gold + pre[1]!.gold;
    expect(sumB).toBe(sumA);
    expect(endedAt, `giao dịch treo: ${timeline}`).toBeGreaterThanOrEqual(0); expect(endedAt, `huỷ muộn: ${timeline}`).toBeLessThanOrEqual(30_000);
    const done = post[0]!.owned.length === pre[0]!.owned.length - 1;
    return `C (chủ phòng) rớt ở giây ~3 của đếm: ${timeline}, kết quả A/B "${res[0].res}/${res[1].res}"; ${done ? 'đã chốt trước khi rớt' : 'huỷ, vàng/đồ nguyên'} (A ${post[0]!.gold}, B ${post[1]!.gold}); tổng vàng ${sumB}=${sumA}; 0 giao dịch ma; sau chuyển chủ phòng A mời lại, B nhận lời mời: ${invited}`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-23-8-2_A-667x375.png');
  for (const p of [A, B, C]) await p.ctx.close();
});
