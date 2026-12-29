// June · TC-091 R1 · chơi chung: 15-1, 15-2, 15-3, 15-6, 15-7 (phần mạng), X-4 trên 3 máy 0.9.1 thật qua relay local (tools/lan-server.mjs).
import { appendFileSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { engEvents, engHits, flagsOf, hostLoad, machine, prepEnemies, remoteCalls, spyRemote, startLanServer, startRoom, type LanServer } from './lanlib';

const LOG = '/Users/harry/.claude/jobs/51cfd598/tmp/h333/Docs/qa/tc091-r2/logs/lan.log';
const rec = (s: string) => appendFileSync(LOG, s + '\n');
const ENG = JSON.parse(readFileSync('/Users/harry/.claude/jobs/51cfd598/tmp/h333/src/content/data/engines.json', 'utf8')) as { lanes: { id: string; engine: string; tiers: { params: Record<string, number> }[]; mastery: { perStar: Record<string, number> } }[] };
const expected = (laneId: string, tier: number, stars: number) => {
  const l = ENG.lanes.find((x) => x.id === laneId)!;
  const out = { ...l.tiers[tier]!.params };
  for (const [k, per] of Object.entries(l.mastery.perStar)) if (k in out) out[k] = +(out[k]! + per * stars).toFixed(6);
  return { kind: l.engine, params: out };
};
const round = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(6)]));

let relay: LanServer;
test.beforeAll(async () => { relay = await startLanServer({ port: 0, host: '127.0.0.1' }); });
test.afterAll(async () => { await relay.close(); });

const quest = (c: string) => [`story:TL-${c}-10`, `story:TL-${c}-20`];
const FLAGS = {
  guardian: [...quest('guardian'), 'story:TL-guardian-30', 'story:TL-guardian-40', 'tal:guardian:khien_day_len.t3', 'tal:guardian:khien_day_len.t4', 'tal:guardian:khien_day_len.t1', 'tal:guardian:khien_day_len.t2', 'mastery:guardian:khien_day_len:2'], // R2: save có cờ T4 (t4Live=false → host kẹp T3)
  mage: [...quest('mage'), 'tal:mage:set_nhay.t1', 'tal:mage:set_nhay.t2', 'mastery:mage:set_nhay:3'],
  ranger: [...quest('ranger'), 'tal:ranger:dau_chong.t1', 'tal:ranger:dau_chong.t2'],
};

test('3 máy 0.9.1: loadout từng ghế, ≤1 eng/bé/snap, ≤8 toạ độ, ≲100 B, khách không tự tính, vẽ từ sự kiện, ⭐ chỉ Lối của bé (15-1, 15-2, 15-3, X-4)', async ({ browser }) => {
  const A = await machine(browser, 'Sua', relay, { cls: 'guardian', level: 22, flags: FLAGS.guardian });
  const B = await machine(browser, 'Kem', relay, { cls: 'mage', level: 22, flags: FLAGS.mage, size: { width: 932, height: 430 } });
  const C = await machine(browser, 'Bo', relay, { cls: 'ranger', level: 22, flags: FLAGS.ranger });
  await startRoom(A, [B, C]);
  await spyRemote(B); await spyRemote(C);
  // 15-1: loadout từng ghế ở host
  const lanes = await A.page.evaluate(() => (window.__mca!.maze()!.world as never as { engines: { lanes: ({ kind: string; params: Record<string, number> } | null)[] } | null }).engines?.lanes ?? null);
  rec('3M lanes host: ' + JSON.stringify(lanes));
  const seatsOf = await A.page.evaluate(() => window.__mca!.party()!.heroes.map((h) => h.seat));
  rec('3M ghế: ' + seatsOf.join(','));
  expect(lanes).not.toBeNull();
  expect(lanes!.length).toBe(3);
  // ghế → nghề: ghế theo thứ tự vào phòng (A=0, B=1, C=2)
  const want = [expected('khien_day_len', 3, 2), expected('set_nhay', 2, 3), expected('dau_chong', 2, 0)];
  for (let i = 0; i < 3; i++) {
    expect(lanes![i]!.kind, `ghế ${i} kind`).toBe(want[i]!.kind);
    expect(round(lanes![i]!.params), `ghế ${i} params`).toEqual(round(want[i]!.params));
  }
  // khách không có cỗ máy
  for (const g of [B, C]) expect(await g.page.evaluate(() => (window.__mca!.maze()!.world as never as { engines: unknown }).engines), `${g.name} engines`).toBeNull();
  const cBefore = await flagsOf(C);
  await prepEnemies(A);
  const t0 = Date.now();
  const hits = await hostLoad(A, 14, [1, 2], [0]);
  await A.page.waitForTimeout(1200);
  rec(`3M host gửi ${hits} đòn trong ${(Date.now() - t0) / 1000}s`);
  // 15-2: soi từng khung snap ở cả hai máy khách
  for (const g of [B, C]) {
    const ev = engEvents(g);
    const perFrame = new Map<string, number>();
    for (const e of ev) { const k = `${e.frame}:${e.s}`; perFrame.set(k, (perFrame.get(k) ?? 0) + 1); }
    const maxPer = Math.max(0, ...perFrame.values());
    const maxCoords = Math.max(0, ...ev.map((e) => e.coords));
    const maxBytes = Math.max(0, ...ev.map((e) => e.bytes));
    const seatsSeen = [...new Set(ev.map((e) => e.s))].sort();
    const kinds = Object.fromEntries(seatsSeen.map((s) => [s, [...new Set(ev.filter((e) => e.s === s).map((e) => e.k))].join('/')]));
    const snapKinds = [...new Set(g.frames.map((f) => String(f.m['k'])))].sort();
    rec(`3M ${g.name}: eng ${ev.length} sự kiện · tối đa ${maxPer}/bé/snap · tối đa ${maxCoords} toạ độ · tối đa ${maxBytes} B · ghế ${seatsSeen.join(',')} kind ${JSON.stringify(kinds)} · loại tin ${snapKinds.join(',')}`);
    expect(ev.length).toBeGreaterThan(5);
    expect(maxPer).toBe(1);
    expect(maxCoords).toBeLessThanOrEqual(8);
    expect(maxBytes).toBeLessThanOrEqual(110);
    expect(seatsSeen).toEqual([0, 1, 2]);
    expect(kinds).toEqual({ 0: 'stack', 1: 'spread', 2: 'stack' });
    // 15-3: vẽ từ sự kiện
    const rc = await remoteCalls(g);
    const tiers = [...new Set(rc.map((r) => r.tier))].sort();
    rec(`3M ${g.name}: engineFx.remote gọi ${rc.length} lần · tầng vẽ ${tiers.join(',')} · tổng n ${rc.reduce((a, r) => a + r.n, 0)}`);
    expect(rc.length).toBeGreaterThan(5);
  }
  // ⭐: mỗi máy chỉ đếm đòn của MÌNH
  const hA = await engHits(A), hB = await engHits(B), hC = await engHits(C);
  rec(`3M engHits (⭐): Sữa(A) ${hA} · Kem(B) ${hB} · Bơ(C) ${hC}`);
  expect(hA).toBeGreaterThan(0); expect(hB).toBeGreaterThan(0); expect(hC).toBeGreaterThan(0);
  // ảnh 3 máy (15-1)
  for (const m of [A, B, C]) await m.page.screenshot({ path: `/Users/harry/.claude/jobs/51cfd598/tmp/h333/Docs/qa/tc091-r2/june/ev/lan3-${m.name}.png` });
  // rời ván → ⭐
  for (const m of [A, B, C]) await m.page.evaluate(`(async () => { const app = window.__mca.app; await app.openBase(app.character.id, 'bag'); })()`).catch(() => undefined);
  await C.page.waitForTimeout(1500);
  const cAfter = await flagsOf(C);
  const aAfter = await flagsOf(A), bAfter = await flagsOf(B);
  rec(`3M cờ Lối C trước ${cBefore.join('|')} → sau ${cAfter.join('|')}`);
  rec(`3M cờ Lối A sau ${aAfter.join('|')} · B sau ${bAfter.join('|')}`);
  expect(cAfter.every((f) => f.split(':')[1] === 'ranger')).toBe(true);
  expect(aAfter.every((f) => f.split(':')[1] === 'guardian')).toBe(true);
  expect(bAfter.every((f) => f.split(':')[1] === 'mage')).toBe(true);
  expect(A.errors.concat(B.errors, C.errors)).toEqual([]);
});

test('15-6 · bé B tải lại TRANG giữa ván rồi vào lại: loadout ghế + cờ khớp, ⭐ / điểm nguyên vẹn', async ({ browser }) => {
  const A = await machine(browser, 'Sua', relay, { cls: 'guardian', level: 22, flags: FLAGS.guardian });
  const B = await machine(browser, 'Kem', relay, { cls: 'mage', level: 22, flags: FLAGS.mage, size: { width: 932, height: 430 } });
  const code = await startRoom(A, [B]);
  const lanesOf = () => A.page.evaluate(() => JSON.stringify((window.__mca!.maze()!.world as never as { engines: { lanes: unknown[] } | null }).engines?.lanes ?? null));
  const before = await lanesOf();
  const fBefore = await flagsOf(B);
  const gold0 = await B.page.evaluate(() => (window as never as { __mca: { app: { character: { gold: number; exp: number } } } }).__mca.app.character.gold);
  await B.page.reload();
  await expect(B.page.getByTestId('lobby')).toBeVisible({ timeout: 45_000 });
  await B.page.getByTestId('net-pick-lan').click({ timeout: 30_000 });
  const rj = B.page.getByTestId('lobby-rejoin');
  const hasRejoin = await rj.waitFor({ timeout: 15_000 }).then(() => true, () => false);
  rec(`15-6 nút ↩ Về đội sau tải lại: ${hasRejoin ? 'có' : 'KHÔNG có'}`);
  if (hasRejoin) await rj.click(); else await B.page.getByTestId(`room-card-${code}`).click({ timeout: 30_000 });
  const joined = await B.page.waitForFunction(() => window.__mca?.party()?.net === 'ok' && !!window.__mca?.maze()?.world, null, { timeout: 40_000 }).then(() => true, () => false);
  if (!joined) {
    const st = await B.page.evaluate(() => ({ screen: (window.__mca!.app as never as { store: { get(): { screen: string } } }).store.get().screen, party: window.__mca!.party() ? 'có' : 'null', ids: [...document.querySelectorAll('[data-testid]')].map((e) => e.getAttribute('data-testid')).slice(0, 40) }));
    rec('15-6 KHÔNG vào lại được sau tải lại trang: ' + JSON.stringify(st));
    await B.page.screenshot({ path: '/Users/harry/.claude/jobs/51cfd598/tmp/h333/Docs/qa/tc091-r2/june/ev/156-reload-stuck.png' });
    const ah = await A.page.evaluate(() => ({ heroes: window.__mca!.party()!.heroes.map((h) => `${h.seat}:${h.state}`), net: window.__mca!.party()!.net }));
    rec('15-6 host thấy: ' + JSON.stringify(ah));
  }
  expect(joined, 'B vào lại ván sau khi tải lại trang').toBe(true);
  await A.page.waitForTimeout(1500);
  const after = await lanesOf();
  const fAfter = await flagsOf(B);
  const gold1 = await B.page.evaluate(() => (window as never as { __mca: { app: { character: { gold: number; exp: number } } } }).__mca.app.character.gold);
  const seat = await B.page.evaluate(() => window.__mca!.party()!.seat);
  const heroes = await A.page.evaluate(() => window.__mca!.party()!.heroes.length);
  rec(`15-6 ghế B sau tải lại ${seat} · ghế ở host ${heroes} · lanes trước=sau ${before === after} · cờ B trước=sau ${JSON.stringify(fBefore) === JSON.stringify(fAfter)} (${fAfter.join('|')}) · vàng ${gold0}→${gold1}`);
  expect(seat).toBe(1);
  expect(heroes).toBe(2);
  expect(after).toBe(before);
  expect(fAfter).toEqual(fBefore);
  expect(gold1).toBe(gold0);
  expect(A.errors.concat(B.errors)).toEqual([]);
});
