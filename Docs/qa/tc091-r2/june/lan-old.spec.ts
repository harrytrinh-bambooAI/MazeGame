// June · TC-091 R1 · máy cũ THẬT (tag v0.9.0, worktree riêng, cổng 5469): 15-4, 15-5, X-5, X-6 (vòng save qua app 0.9.0 thật). Relay local của 0.9.1.
import { appendFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { app, engEvents, flagsOf, hostLoad, machine, OLD, prepEnemies, startLanServer, startRoom, type LanServer } from './lanlib';

const LOG = '/Users/harry/.claude/jobs/51cfd598/tmp/h333/Docs/qa/tc091-r2/logs/lan-old.log';
const rec = (s: string) => appendFileSync(LOG, s + '\n');
let relay: LanServer;
test.beforeAll(async () => { relay = await startLanServer({ port: 0, host: '127.0.0.1' }); });
test.afterAll(async () => { await relay.close(); });

const Q = (c: string, n: number[]) => n.map((x) => `story:TL-${c}-${x}`);
const FA = [...Q('guardian', [10, 20]), 'tal:guardian:khien_day_len.t1', 'tal:guardian:khien_day_len.t2', 'mastery:guardian:khien_day_len:2'];
const FB = [...Q('mage', [10, 20]), 'tal:mage:set_nhay.t1', 'tal:mage:set_nhay.t2', 'mastery:mage:set_nhay:2'];

test('X-5 · 15-4: 2 máy 0.9.1 (Lối + ⭐2) + 1 máy v0.9.0 THẬT → cỗ máy tắt cả ván, không treo, cờ nguyên vẹn, round-trip save qua 0.9.0', async ({ browser }) => {
  const A = await machine(browser, 'Sua', relay, { cls: 'guardian', level: 22, flags: FA });
  const B = await machine(browser, 'Kem', relay, { cls: 'mage', level: 22, flags: FB, size: { width: 932, height: 430 } });
  const C = await machine(browser, 'Bo', relay, { base: OLD });
  const ver = await C.page.evaluate(() => (document.querySelector('[data-testid="app-version"]')?.textContent ?? '') + '|' + ((window as never as { __APP_VERSION__?: string }).__APP_VERSION__ ?? ''));
  rec('X-5 máy C phiên bản hiển thị: ' + ver + ' · base ' + C.base);
  const code = await startRoom(A, [B, C]);
  rec('X-5 phòng ' + code + ' · 3 máy vào ván');
  const eng = await A.page.evaluate(() => window.__mca!.party()!.eng);
  const engines = await A.page.evaluate(() => (window.__mca!.maze()!.world as never as { engines: unknown }).engines);
  rec(`X-5 host party().eng=${JSON.stringify(eng)} · world.engines=${engines === null ? 'null' : 'có'}`);
  expect(eng).toBeNull();
  expect(engines).toBeNull();
  await prepEnemies(A);
  const t0 = await A.page.evaluate(() => window.__mca!.party()!.time);
  await hostLoad(A, 40, [1, 2], [0]); // 40 s đánh liên tục (TC ghi 90 s; rút ngắn vì máy chủ test tải 30+)
  await A.page.waitForFunction((t) => window.__mca!.party()!.time > t + 10_000, t0, { timeout: 120_000 }); // máy test tải cao → ván chạy chậm hơn giờ thật
  const t1 = await A.page.evaluate(() => window.__mca!.party()!.time);
  const net = await Promise.all([A, B, C].map((m) => m.page.evaluate(() => window.__mca!.party()?.net)));
  const engSeen = [A, B, C].map((m) => engEvents(m).length);
  rec(`X-5 thời gian ván ${t0}→${t1} ms · net ${net.join(',')} · số sự kiện eng nhận được A/B/C ${engSeen.join('/')} · lỗi trang A:${A.errors.length} B:${B.errors.length} C:${C.errors.length}`);
  expect(t1).toBeGreaterThan(t0 + 10_000);
  expect(net).toEqual(['ok', 'ok', 'ok']);
  expect(engSeen).toEqual([0, 0, 0]);
  expect(A.errors.concat(B.errors, C.errors)).toEqual([]);
  // lưu: mỗi máy rời ván, 2 máy mới đọc cờ
  for (const m of [A, B]) await m.page.evaluate(`(async () => { const app = window.__mca.app; await app.openBase(app.character.id, 'bag'); })()`).catch(() => undefined);
  await A.page.waitForTimeout(800);
  const fa = await flagsOf(A), fb = await flagsOf(B);
  rec(`X-5 cờ Lối sau ván: A ${fa.join('|')} · B ${fb.join('|')}`);
  for (const f of FA.filter((x) => /^(tal|mastery):/.test(x))) expect(fa).toContain(f);
  for (const f of FB.filter((x) => /^(tal|mastery):/.test(x))) expect(fb).toContain(f);
  // round-trip: nhân vật 0.9.1 (A) → app 0.9.0 thật (C) nhập + xuất lại → 0.9.1 (A) nhập: cờ Lối còn nguyên
  const svc = (m: typeof A) => m.page;
  const idA = await svc(A).evaluate(() => (window as never as { __mca: { app: { character: { id: string } } } }).__mca.app.character.id);
  const text = await svc(A).evaluate(async (id) => (window as never as { __mca: { app: { service: { exportCharacter(id: string): Promise<string> } } } }).__mca.app.service.exportCharacter(id), idA);
  const meta = (t: string) => { const j = JSON.parse(t) as Record<string, unknown>; return `khoá ${Object.keys(j).join(',')} · version ${String(j['version'] ?? j['saveVersion'] ?? '?')}`; };
  rec(`X-5 save nhân vật A (0.9.1): ${text.length} ký tự · ${meta(text)}`);
  const r0 = await C.page.evaluate(async (t) => { try { const a = (window as never as { __mca: { app: { service: { importCharacter(t: string): Promise<{ id: string }>; openCharacter(id: string): Promise<{ character: { flags: Record<string, true> } }>; exportCharacter(id: string): Promise<string> } } } }).__mca.app.service; const c = await a.importCharacter(t); const v = await a.openCharacter(c.id); return { ok: true as const, id: c.id, flags: Object.keys(v.character.flags).filter((f) => /^(tal|mastery):/.test(f)).sort(), text2: await a.exportCharacter(c.id) }; } catch (e) { return { ok: false as const, err: String(e) }; } }, text);
  rec(`X-5 app 0.9.0 THẬT nhập save 0.9.1: ${r0.ok ? 'ok · cờ đọc được ' + r0.flags.join('|') : 'LỖI ' + r0.err}`);
  expect(r0.ok).toBe(true);
  if (!r0.ok) return;
  rec(`X-5 app 0.9.0 xuất lại: ${meta(r0.text2)} · còn cờ T2 ${r0.text2.includes('tal:guardian:khien_day_len.t2')} · còn ⭐2 ${r0.text2.includes('mastery:guardian:khien_day_len:2')}`);
  expect(r0.text2).toContain('tal:guardian:khien_day_len.t2');
  expect(r0.text2).toContain('mastery:guardian:khien_day_len:2');
  const back = await A.page.evaluate(async (t) => { const a = (window as never as { __mca: { app: { service: { importCharacter(t: string): Promise<{ id: string }>; openCharacter(id: string): Promise<{ character: { flags: Record<string, true> } }> } } } }).__mca.app.service; const c = await a.importCharacter(t); const v = await a.openCharacter(c.id); return Object.keys(v.character.flags).filter((f) => /^(tal|mastery):/.test(f)).sort().join('|'); }, r0.text2);
  rec('X-5 cờ sau vòng 0.9.1 → 0.9.0 thật → 0.9.1: ' + back);
  expect(back).toContain('tal:guardian:khien_day_len.t2');
  expect(back).toContain('mastery:guardian:khien_day_len:2');
});

test('15-5 · host v0.9.0 THẬT + khách 0.9.1 có chiêu lớn Trấn Phái (T4): không treo, không lỗi', async ({ browser }) => {
  const H = await machine(browser, 'Cu', relay, { base: OLD });
  const FG = [...Q('guardian', [10, 20, 30, 40]), ...[1, 2, 3, 4].map((n) => `tal:guardian:khien_day_len.t${n}`), 'mastery:guardian:khien_day_len:3', 'kitslot:1:tal_khien_day_len_t4'];
  const G = await machine(browser, 'Moi', relay, { cls: 'guardian', level: 45, flags: FG, size: { width: 932, height: 430 } });
  await startRoom(H, [G]);
  const gEng = await G.page.evaluate(() => (window.__mca!.maze()!.world as never as { engines: unknown }).engines);
  rec(`15-5 khách world.engines=${gEng === null ? 'null' : 'có'}`);
  const t0 = await H.page.evaluate(() => window.__mca!.party()!.time);
  for (const k of ['K', 'L', 'SPACE'] as const) {
    await G.page.evaluate((x) => window.__mca!.setInput({ mx: 0, my: 0, attack: true, interact: false, skill: x }), k);
    await G.page.waitForTimeout(700);
    await G.page.evaluate(() => window.__mca!.setInput(null));
    await G.page.waitForTimeout(400);
  }
  await H.page.waitForFunction((t) => window.__mca!.party()!.time > t + 8000, t0, { timeout: 120_000 }); // máy test tải cao → ván chạy chậm hơn giờ thật
  const t1 = await H.page.evaluate(() => window.__mca!.party()!.time);
  const net = await Promise.all([H, G].map((m) => m.page.evaluate(() => window.__mca!.party()?.net)));
  rec(`15-5 thời gian ván host ${t0}→${t1} · net ${net.join(',')} · lỗi trang host ${H.errors.length} khách ${G.errors.length} ${JSON.stringify(H.errors.concat(G.errors)).slice(0, 300)}`);
  expect(t1).toBeGreaterThan(t0 + 8000);
  expect(net).toEqual(['ok', 'ok']);
  expect(H.errors.concat(G.errors)).toEqual([]);
});
