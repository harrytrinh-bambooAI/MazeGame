// Helen (QT-1) · TC-041 đợt 2 · T5: chẩn đoán lại 23-5-2 (A huỷ khi đếm), 23-10-3 / 23-8-3 (mời lại sau rớt mạng), 23-5-1 (đo 5 s), 23-6-3 rm
import { test, type Page } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, expect, makeRoom, markShot, newPlayer, rec, shot, sleep, state, PHONE, PHONE_L, type Player } from './common';
const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000 }); });
test.afterAll(async () => { await relay.close(); });
const mk = (r: string) => `{ templateId: 'forest_helmet', level: 1, rarity: '${r}' }`;
const GRANT_A = `{ gold: 100, items: [${['common', 'common', 'common', 'uncommon', 'rare'].map(mk).join(',')}] }`;
const step = (p: Page, s: string, t = 15_000) => expect(p.getByTestId('trade')).toHaveAttribute('data-step', s, { timeout: t });
const priceOf = async (loc: any) => Number(((await loc.getAttribute('aria-label')) ?? '').replace(/\D/g, ''));
const dump = (p: Page) => p.evaluate(() => ({ step: document.querySelector('[data-testid=trade]')?.getAttribute('data-step') ?? null, res: document.querySelector('[data-testid=trade-result]')?.getAttribute('data-res') ?? null, lobby: !!document.querySelector('[data-testid=lobby]'), away: [...document.querySelectorAll('[data-testid^=member-][data-away]')].map((e) => e.getAttribute('data-away')), body: (document.body.innerText || '').slice(0, 120) }));
async function pair(browser: any) {
  const A = await newPlayer(browser, 'Bơ', PHONE, { grant: GRANT_A, ws: true });
  const B = await newPlayer(browser, 'Sữa', PHONE_L, { grant: '{ gold: 500 }', ws: true });
  await makeRoom(A, [B]);
  await expect(A.page.locator('[data-testid^="trade-open-"]')).toHaveCount(1, { timeout: 15_000 });
  return { A, B };
}
async function offerTo(A: Player, rarity: string) {
  await A.page.locator('[data-testid^="trade-open-"]').first().tap(); await step(A.page, 'pick');
  await A.page.locator(`[data-testid="trade-item"][aria-label$=", ${rarity}"]`).first().tap();
  await A.page.getByTestId('trade-next').tap(); await step(A.page, 'price');
  const btn = A.page.locator('[data-testid^="trade-price-"]').last(); const g = await priceOf(btn); await btn.tap(); await A.page.getByTestId('trade-send').tap(); return g;
}
async function toCount(A: Player, B: Player, rarity = 'Thường') {
  const g = await offerTo(A, rarity);
  await step(B.page, 'invite'); await B.page.getByTestId('trade-accept').tap();
  await step(A.page, 'confirm'); await A.page.getByTestId('trade-accept').tap(); return g;
}
test('T5 chẩn đoán', async ({ browser }) => {
  test.setTimeout(900_000);
  const { A, B } = await pair(browser);
  const base = [await state(A), await state(B)];
  // 5-2: A ✖ khi đếm
  await chk('TC-PARTY-23-5-2', async () => {
    await toCount(A, B); await step(A.page, 'count'); await sleep(1800);
    const dBefore = await dump(A.page);
    await markShot(A, '[data-testid=trade-cancel]', 'TC-PARTY-23-5-2_A-667x375');
    await A.page.getByTestId('trade-cancel').tap();
    let da: any = null, db: any = null;
    for (let i = 0; i < 40; i++) { da = await dump(A.page); db = await dump(B.page); if (da.res) break; await sleep(250); }
    await sleep(5500);
    const s = [await state(A), await state(B)];
    rec('INFO-5-2', 'Pass', `trước ✖: ${JSON.stringify(dBefore)}; sau: A ${JSON.stringify(da)} B ${JSON.stringify(db)}; vàng A/B ${s[0]!.gold}/${s[1]!.gold} (đầu ${base[0]!.gold}/${base[1]!.gold})`);
    expect(da.res, `A kết quả ${da.res}; ${JSON.stringify(da)}`).toBe('no');
    expect(s[0]!.gold).toBe(base[0]!.gold); expect(s[1]!.gold).toBe(base[1]!.gold); expect(s[0]!.prep + s[1]!.prep).toBe(0);
    await A.page.getByTestId('trade-result').tap().catch(() => {}); await B.page.getByTestId('trade-result').tap().catch(() => {});
    return `A ✖ ở ~2 s sau khi vòng đếm hiện → A "${da.res}", B "${db.res}"; sau 5,5 s vàng A=${s[0]!.gold} B=${s[1]!.gold} nguyên, 0 prep`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-23-5-2_A-667x375.png');
  // 8-1 lại rồi 10-3 chẩn đoán
  await toCount(A, B); await step(A.page, 'count'); await sleep(2000);
  await B.page.evaluate(() => (window as any).__drop());
  await expect(A.page.getByTestId('trade-result')).toBeVisible({ timeout: 25_000 });
  await sleep(14_000);
  await B.page.evaluate(() => (window as any).__restore());
  let back = 'không';
  for (let i = 0; i < 30; i++) { const d = await dump(B.page); if (d.lobby && !d.away.includes('1')) { back = `${i * 1.5}s`; break; } const rj = B.page.getByTestId('lobby-rejoin'); if (await rj.count()) await rj.tap().catch(() => {}); await sleep(1500); }
  await sleep(2000);
  const dA = await dump(A.page), dB = await dump(B.page);
  rec('INFO-10-3', 'Pass', `sau rớt+nối lại (${back}): A ${JSON.stringify(dA)} B ${JSON.stringify(dB)}`);
  await chk('TC-PARTY-23-10-3', async () => {
    await B.page.getByTestId('trade-result').tap({ timeout: 2000 }).catch(() => {});
    await A.page.getByTestId('trade-result').tap({ timeout: 2000 }).catch(() => {});
    await sleep(500);
    await offerTo(A, 'Tốt');
    let db2: any = null;
    for (let i = 0; i < 40; i++) { db2 = await dump(B.page); if (db2.step === 'invite') break; await sleep(250); }
    rec('INFO-10-3b', 'Pass', `B sau khi A mời lại: ${JSON.stringify(db2)}; A ${JSON.stringify(await dump(A.page))}`);
    await shot(B, 'TC-PARTY-23-10-3_B-932x430');
    expect(db2.step, `B không nhận được lời mời mới: ${JSON.stringify(db2)}`).toBe('invite');
    await B.page.getByTestId('trade-cancel').tap();
    await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'no');
    return `sau rớt mạng ở đếm + nối lại (${back}): A mời lại ngay, B nhận lời mời mới (step=invite); huỷ ✖ → A "no"`;
  }, 'Docs/qa/tc041-run3/TC-PARTY-23-10-3_B-932x430.png');
  await A.ctx.close(); await B.ctx.close();
});

test('T5b rớt mạng sau khi chủ phòng ghi (tDo bị mất): B tự phục hồi?', async ({ browser }) => {
  test.setTimeout(900_000);
  const { A, B } = await pair(browser);
  const pre = [await state(A), await state(B)];
  await B.page.evaluate(() => { (window as any).__eat = '"k":"tDo"'; });
  await toCount(A, B);
  await expect(A.page.getByTestId('trade-result')).toHaveAttribute('data-res', 'ok', { timeout: 25_000 });
  const eaten = await B.page.evaluate(() => (window as any).__eaten);
  await B.page.evaluate(() => (window as any).__drop());
  await sleep(4000);
  const mid = [await state(A), await state(B)];
  await B.page.evaluate(() => { (window as any).__eat = ''; (window as any).__restore(); });
  let back = 'không về';
  for (let i = 0; i < 40; i++) { const d = await dump(B.page); const rj = B.page.getByTestId('lobby-rejoin'); if (await rj.count()) { await rj.tap().catch(() => {}); back = 'bấm Về đội'; } if (d.lobby && !d.away.includes('1')) { back = back === 'không về' ? `tự nối ${i * 1.5}s` : back; break; } await sleep(1500); }
  const t0 = Date.now(); let healed = -1; let sB: any = null;
  for (let i = 0; i < 40; i++) { sB = await state(B); if (sB.prep === 0) { healed = Date.now() - t0; break; } await sleep(1000); }
  const dB = await dump(B.page);
  await B.page.getByTestId('trade-result').tap({ timeout: 1500 }).catch(() => {}); await A.page.getByTestId('trade-result').tap({ timeout: 1500 }).catch(() => {});
  // B còn nhận được lời mời mới không?
  let invited = 'chưa thử';
  try { await offerTo(A, 'Tốt'); for (let i = 0; i < 24; i++) { const d = await dump(B.page); if (d.step === 'invite') { invited = 'có'; break; } await sleep(250); } if (invited !== 'có') invited = `không (B: ${JSON.stringify(await dump(B.page))})`; await B.page.getByTestId('trade-cancel').tap({ timeout: 1500 }).catch(() => {}); } catch (e) { invited = 'lỗi: ' + String((e as Error).message).slice(0, 80); }
  const sA1 = await state(A);
  await B.page.reload(); await B.page.waitForFunction(() => !!(window as any).__mca?.app, null, { timeout: 30_000 });
  const t1 = Date.now(); let healed2 = -1; let sB2: any = null;
  for (let i = 0; i < 45; i++) { sB2 = await state(B); if (sB2.prep === 0) { healed2 = Date.now() - t1; break; } await sleep(1000); }
  await shot(B, 'TC-PARTY-23-8-4_B-932x430');
  const sA2 = await state(A);
  const info = `tDo nuốt ${eaten}; A trước ${pre[0]!.gold}/${pre[0]!.owned.length} → sau chốt ${mid[0]!.gold}/${mid[0]!.owned.length}; B trước ${pre[1]!.gold}/${pre[1]!.owned.length} → ngắt: vàng ${mid[1]!.gold}+escrow ${mid[1]!.escrow}, prep ${mid[1]!.prep}; nối lại: ${back}; ${healed >= 0 ? 'prep về 0 sau ' + healed + ' ms' : 'prep VẪN ' + sB.prep + ' (escrow ' + sB.escrow + ') sau 40 s'}; B nhận lời mời mới: ${invited}; sau tải lại B: ${healed2 >= 0 ? 'prep về 0 sau ' + healed2 + ' ms' : 'prep VẪN ' + sB2.prep + ' (escrow ' + sB2.escrow + ') sau 45 s'}, vàng ${sB2.gold}, ${sB2.owned.length} món; A ${sA2.gold}/${sA2.owned.length}`;
  rec('INFO-T5b', 'Pass', info);
  rec('TC-PARTY-23-8-4·chẩn đoán', healed >= 0 && healed2 >= 0 ? 'Pass' : 'Fail', info, 'Docs/qa/tc041-run3/TC-PARTY-23-8-4_B-932x430.png');
  await A.ctx.close(); await B.ctx.close();
});
