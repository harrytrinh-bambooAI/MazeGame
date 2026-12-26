// Helen (QT-1) · TC-041 đợt 2 · L4: kho đội 3 máy (PARTY-21-x) + chuyển host (21-5-3) + FIRE-05-4-1 (gợi ý quà boss 3 máy)
import { test } from '@playwright/test';
import { startRelayServer } from '../../../../tools/relay/relay-server.mjs';
import { chk, ev, expect, makeRoom, newPlayer, partyNet, rec, shot, sleep, tap, waitForMaze, PHONE, PHONE_L, type Player } from './common';

const RELAY_PORT = Number(process.env['RELAY_PORT'] ?? 5280);
let relay: Awaited<ReturnType<typeof startRelayServer>>;
test.beforeAll(async () => { relay = await startRelayServer({ port: RELAY_PORT, host: '127.0.0.1', allowedOrigins: ['*'], lockMs: 20_000, hostGraceMs: 3000 }); });
test.afterAll(async () => { await relay.close(); });

const hudKeys = (p: Player) => p.page.evaluate(() => String((window as any).__mca.hud()?.keyText?.text ?? '?'));
const teamKeys = (p: Player) => p.page.evaluate(() => (window as any).__mca.party().heroes.reduce((s: number, h: any) => s + h.keys, 0));
const keysBy = (p: Player) => p.page.evaluate(() => (window as any).__mca.party().heroes.map((h: any) => h.keys));
/** Host: đặt một chìa dưới chân bé seat s (nhặt ngay). */
const giveKey = (host: Player, s: number) => host.page.evaluate((s) => { const w = (window as any).__mca.maze().world; const h = w.heroes[s]; const tx = Math.floor(h.pos.x / 64), ty = Math.floor(h.pos.y / 64); h.pos = { x: tx * 64 + 32, y: ty * 64 + 32 }; h.prev = { ...h.pos }; w.keysOnGround.push({ id: 'hk' + Math.random().toString(36).slice(2, 7), kind: 'key', tx, ty }); }, s);
async function until(fn: () => Promise<boolean>, ms = 3000, step = 60) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return Date.now() - t0; await sleep(step); } return -1; }
/** K-61 (BUG-041-18): máy đang tạm dừng (`maze().paused`) thì partyInput trả NO_INPUT → cạnh `interact` của hook bị nuốt. Chờ hết dừng (≤ 5 s), còn dừng thì `app.resume()`. */
const unpaused = async (p: Player) => { const ok = await until(async () => !(await p.page.evaluate(() => (window as any).__mca.maze().paused)), 5000, 50); if (ok < 0) await p.page.evaluate(() => (window as any).__mca.app.resume()); };
const setIn = async (p: Player, interact: boolean) => { if (interact) await unpaused(p); await p.page.evaluate((i) => (window as any).__mca.setInput(i ? { mx: 0, my: 0, attack: false, interact: true } : null), interact); };
/** Host dựng cửa khoá: tìm ô sàn X có ô sàn kề Y gần seat 0; X thành Door; đưa bé `s` đứng ở Y. Trả toạ độ cửa. */
const makeDoor = (host: Player, s: number, nth = 0) => host.page.evaluate(([s, nth]) => {
  const w = (window as any).__mca.maze().world; const h0 = w.heroes[0];
  const cx = Math.floor(h0.pos.x / 64), cy = Math.floor(h0.pos.y / 64); let found = 0;
  for (let r = 2; r < 14; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
    const x = cx + dx, y = cy + dy; if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    if (w.grid.isSolid(x, y) || w.doors.some((d: any) => d.tx === x && d.ty === y)) continue;
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).find(([a, b]) => !w.grid.isSolid(a, b!) && !w.doors.some((d: any) => d.tx === a && d.ty === b));
    if (!nb) continue; if (found++ < (nth as number)) continue;
    w.grid.set(x, y, 2); const d = { id: 'hd' + Math.random().toString(36).slice(2, 6), kind: 'door', tx: x, ty: y }; w.doors.push(d);
    const hh = w.heroes[s as number]; hh.pos = { x: nb[0]! * 64 + 32, y: nb[1]! * 64 + 32 }; hh.prev = { ...hh.pos };
    return { id: d.id, x, y };
  }
  return null;
}, [s, nth] as const);
const doorOpen = (host: Player, id: string) => host.page.evaluate((id) => { const w = (window as any).__mca.maze().world; const d = w.doors.find((q: any) => q.id === id); return d ? w.grid.get(d.tx, d.ty) !== 2 : null; }, id);

test('L4d chìa-diag', async ({ browser }) => {
  test.setTimeout(900_000);
  const A = await newPlayer(browser, 'Bơ', PHONE, { unlockAll: true, ws: true });
  const B = await newPlayer(browser, 'Sữa', PHONE_L, { unlockAll: true, rm: true, ws: true });
  const C = await newPlayer(browser, 'Kem', PHONE, { unlockAll: true, ws: true });
  await makeRoom(A, [B, C]);
  await tap(B, 'lobby-ready'); await tap(C, 'lobby-ready');
  for (const p of [A, B, C]) await waitForMaze(p.page);
  for (const p of [A, B, C]) await partyNet(p);
  await sleep(1500);
  const ps = [A, B, C];
  for (const p of ps) await p.page.evaluate(() => { (window as any).__pk = []; (window as any).__mca.maze().events.on('teamPickupEv', (e: any) => (window as any).__pk.push([Date.now(), e.type, e.seat])); });
  rec('INFO-L4', 'Pass', `ván 3 bé: team keys ban đầu ${await teamKeys(A)}; HUD A: ${await hudKeys(A)}`);

  await chk('TC-PARTY-21-1-1', async () => {
    expect(await teamKeys(A)).toBe(0);
    const t0 = Date.now();
    await giveKey(A, 1);
    const ms = await until(async () => (await Promise.all(ps.map(teamKeys))).every((k) => k === 1), 12000);
    expect(ms, 'cả 3 máy thấy chìa=1 trong ≤ 1 s').toBeGreaterThanOrEqual(0); expect(ms).toBeLessThanOrEqual(1000);
    const hud = await Promise.all(ps.map(hudKeys));
    await shot(A, 'TC-PARTY-21-1-1_A-667x375'); await shot(B, 'TC-PARTY-21-1-1_B-932x430');
    expect(hud.every((t) => /1/.test(t) && !/3/.test(t)), `HUD ${hud}`).toBe(true);
    return `B (seat 1) nhặt chìa: tổng chìa đội=1 trên cả 3 máy sau ${ms} ms (≤1000); HUD A/B/C="${hud.join(' | ')}" (không có 3); chìa nằm ở hero B: ${JSON.stringify(await keysBy(A))}`;
  }, 'Docs/qa/tc041-run5/TC-PARTY-21-1-1_A-667x375.png');
  await chk('TC-PARTY-21-3-1', async () => {
    const pk = await Promise.all(ps.map((p) => p.page.evaluate(() => (window as any).__pk)));
    for (const [i, x] of pk.entries()) expect(x.some((e: any) => e[1] === 'keyTaken' && e[2] === 1), `máy ${i} nhận sự kiện nhặt của seat 1`).toBe(true);
    return `sự kiện nhặt (keyTaken, seat 1 = icon Sữa) tới cả 3 máy: ${pk.map((x: any[]) => x.length).join('/')}; icon chìa key_leaf (teamBag.pickupChip); độ dài hiệu ứng/tiếng: HUD canvas — chỉ kiểm sự kiện (Pass*)`;
  });
  rec('TC-PARTY-21-3-1·ghi chú', 'Pass*', 'chỉ kiểm sự kiện nhặt tới đủ 3 máy; thời lượng ≤ 2 s, tiếng nhẹ: HUD vẽ trong canvas Phaser, không đọc được → cần người nhìn/nghe (Thủ công)');
  // 21-4-1: A giữ? chìa đang ở B; để đúng TC: chìa ở người khác (B) và C dùng ở cửa
  await chk('TC-PARTY-21-4-1', async () => {
    const door = await makeDoor(A, 2, 0); expect(door, 'dựng được cửa').not.toBeNull();
    const k0 = await keysBy(A);
    await setIn(C, true); await sleep(600); await setIn(C, false);
    const dump = async (tag: string) => console.log('[DIAG]', tag, JSON.stringify(await A.page.evaluate((d) => { const w = (window as any).__mca.maze().world; const h = w.heroes.map((q: any) => ({ x: Math.floor(q.pos.x / 64), y: Math.floor(q.pos.y / 64), keys: q.keys, inp: q.input ?? null, hp: q.hp })); const dd = w.doors.find((q: any) => q.id === d.id); return { door: d, doorTile: dd && w.grid.get(dd.tx, dd.ty), heroes: h, near: (() => { const n = w.nearbyInteractable(w.heroes[2]); return n ? { kind: n.kind, id: n.spawn.id } : null; })(), dist: Math.hypot(w.heroes[2].pos.x - (dd.tx*64+32), w.heroes[2].pos.y - (dd.ty*64+32)), teamKeys: h.reduce((s: number, q: any) => s + q.keys, 0) }; }, door)));
    await dump('after-hold');
    const ms = await until(async () => (await doorOpen(A, door!.id)) === true, 8000);
    const kt = await until(async () => (await Promise.all(ps.map(teamKeys))).every((k) => k === 0), 3000);
    await dump('after-wait');
    const k1 = await keysBy(A);
    expect(ms, `cửa mở (${ms})`).toBeGreaterThanOrEqual(0); expect(kt).toBeGreaterThanOrEqual(0);
    expect(k1[1], 'chìa của bé B (người nhặt) đã mất').toBe(0);
    await shot(C, 'TC-PARTY-21-4-1_C-667x375');
    return `chìa do B (seat 1) nhặt; C (seat 2) đứng ở cửa nhấn tương tác: cửa mở sau ${ms} ms; chìa đội 1→0 trên cả 3 máy (${kt} ms); keys theo bé trước ${JSON.stringify(k0)} → sau ${JSON.stringify(k1)} (B không còn chìa, B không thao tác gì)`;
  }, 'Docs/qa/tc041-run5/TC-PARTY-21-4-1_C-667x375.png');
  await chk('TC-PARTY-21-4-2', async () => {
    const d1 = await makeDoor(A, 1, 1); expect(d1).not.toBeNull();
    await setIn(B, true); await sleep(600); await setIn(B, false); await sleep(800);
    const closed = await doorOpen(A, d1!.id); const k0 = await teamKeys(A);
    expect(closed, 'cửa không mở khi đội 0 chìa').toBe(false); expect(k0, 'chìa không âm').toBe(0);
    // đội có 1 chìa, B và C cùng dùng 2 cửa
    const d2 = await makeDoor(A, 2, 2); expect(d2).not.toBeNull();
    await giveKey(A, 0); await until(async () => (await teamKeys(B)) === 1, 3000);
    await Promise.all([setIn(B, true), setIn(C, true)]); await sleep(600); await Promise.all([setIn(B, false), setIn(C, false)]);
    await sleep(1200);
    const o1 = await doorOpen(A, d1!.id), o2 = await doorOpen(A, d2!.id);
    const k1 = await Promise.all(ps.map(teamKeys));
    expect([o1, o2].filter(Boolean).length, `cửa mở: ${o1},${o2}`).toBe(1);
    expect(k1.every((k) => k === 0), `chìa ${k1}`).toBe(true);
    return `0 chìa: B dùng → cửa đóng, chìa 0 (không âm); 1 chìa, 2 cửa, B và C dùng cùng lúc: đúng 1 cửa mở (cửa1=${o1}, cửa2=${o2}), chìa đội về ${k1.join('/')}`;
  });
  await chk('TC-PARTY-21-1-3', async () => {
    // đội 0 chìa; A và B nhặt cùng lúc
    expect(await teamKeys(A)).toBe(0);
    await A.page.evaluate(() => { const w = (window as any).__mca.maze().world; for (const s of [0, 1]) { const h = w.heroes[s]; w.keysOnGround.push({ id: 'hk2' + s, kind: 'key', tx: Math.floor(h.pos.x / 64), ty: Math.floor(h.pos.y / 64) }); } });
    const ms = await until(async () => (await Promise.all(ps.map(teamKeys))).every((k) => k === 2), 12000);
    const hud = await Promise.all(ps.map(hudKeys));
    expect(ms).toBeGreaterThanOrEqual(0);
    return `A và B nhặt cùng khung: đội +2 chính xác (${ms} ms), cả 3 máy = 2; HUD ${hud.join(' | ')}`;
  });
});
