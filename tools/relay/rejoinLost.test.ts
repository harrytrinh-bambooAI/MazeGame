// K-260101-143 (Ben N-1, N-3, N-4): tin gửi một lần mà máy nối lại lỡ — chạy trên lõi relay thật (coreBridge).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { newRequestId } from '@/core/ids';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { SeatSummary } from '@/net/protocol';
import { resolveLevel } from '@/sim/resolveLevel';
import type { World } from '@/sim/world';
import { LocalGameService } from '@/services/local/LocalGameService';
import { MemoryStorage } from '@/storage/memoryStorage';
import { coreNet, memory } from './coreBridge';
import { PartyContext } from '@/party/context';
import { buildPartyWorld, partyInfoFromSession, partyWorldCap } from '@/party/link';
import { baseOf, seatFromBase, seatFromSummary } from '@/party/summary';
const content = getContent();
const CLS = ['guardian', 'ranger', 'mage'] as const, WEP = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const idle = { mx: 0, my: 0, attack: false, interact: false } as never;
const sumOf = (k: number) => { const cls = CLS[k % 3]!; return SeatSummary.parse({ stats: referenceHeroStats(content, cls, 20), weapon: WEP[cls], shield: cls === 'guardian', pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 }); };
type M = { k: number; s: any; store: any; ctx?: PartyContext; world?: World; dead?: boolean };
async function rig(n: number, cap: number, ease = true) {
  const net = coreNet(); const all: M[] = []; const errs: string[] = [];
  const flush = async () => { for (let i = 0; i < 30; i++) await Promise.resolve(); };
  const machine = (k: number, store = memory()) => { const cls = CLS[k % 3]!; const s = net.make(k, { storage: store, hero: { cls, g: 'm', n: `B${k}`, lv: 20 }, summary: sumOf(k), pingMs: 2000, graceMs: 20_000, ...(cap > 3 ? { cap } : {}) } as never); const m: M = { k, s, store }; all.push(m); return m; };
  const enter = (m: M) => {
    const info = partyInfoFromSession(m.s); if (!info) return false;
    const ctx = new PartyContext(m.s, info, info.party.map((ls) => m.s.room.members.find((x: any) => x.seat === ls)?.sum), { now: () => Date.now() });
    const party = info.start.seats.map((b, i) => (ctx.isHost && ctx.sums[i] ? seatFromSummary(ctx.sums[i]!) : seatFromBase(b)));
    const lv = resolveLevel(content, info.start.level, info.start.lv, undefined, info.baseN).level;
    m.ctx = ctx;
    ctx.onRole((_r, ok) => { if (!ok) errs.push(`B${m.k} không lên chủ được`); });
    m.world = buildPartyWorld(lv, content, { seed: info.start.seed, party, foeRespawn: true, creepLive: true, partyCap: partyWorldCap(m.s.room), ...(ease ? { partyEase: true } : {}) }, info.baseN, (w) => (ctx.host ? ctx.host.attach(w) : ctx.client!.attach(w)));
    return true;
  };
  const live = () => all.filter((m) => !m.dead);
  const inGame = () => live().filter((m) => m.ctx && !(m.ctx as any).closed);
  const host = () => inGame().find((m) => m.ctx!.isHost && m.s.room.host === m.s.room.me && m.s.connState === 'open');
  const ms = async (t: number) => { await vi.advanceTimersByTimeAsync(t); await flush(); };
  const tick = async (times: number) => { for (let i = 0; i < times; i++) { await vi.advanceTimersByTimeAsync(17); for (const m of inGame()) { const h = m.ctx!.host; if (h?.attached && !h.paused) { h.attached.godMode = true; h.attached.step(h.inputs(idle)); h.attached.drainEvents(); h.afterStep(); } } await flush(); for (const m of inGame()) { m.ctx!.client?.frame(17); if (i % 2 === 0) m.ctx!.client?.push(idle, false); if (m.ctx!.client) m.world!.drainEvents(); } } };
  // bé chờ được App đưa vào ván khi phiên `started`
  const pump = async () => { for (const m of live()) if (!m.ctx && m.s.room.phase === 'started' && m.s.room.startInfo) enter(m); await flush(); };
  const leave = async (m: M) => { m.dead = true; if (m.ctx) m.ctx.close(); else m.s.leave(); await flush(); await tick(2); };
  const join = async (k: number, code: string) => { const m = machine(k); m.s.join(code); await flush(); await tick(2); return m; };
  const invite = async (m: M) => { const h = host(); if (!h) return false; const mem = h.s.room.members.find((x: any) => x.seat === m.s.room.me); if (!mem?.sum) return false; const ok = h.ctx!.host!.addMember(m.s.room.me, seatFromSummary(mem.sum), baseOf(mem.sum), mem.sum); await flush(); await pump(); await tick(8); return ok; };
  const reload = async (m: M) => { m.dead = true; (m.ctx as any)?.offRoom?.(); (m.ctx as any)?.link?.close?.(); m.s.conn.rest(1e9); net.drop(m.s); m.s.conn.stop?.call; await flush(); const a = machine(m.k, m.store); const ok = a.s.rejoinSaved(); await flush(); await tick(3); await pump(); return ok ? a : null; };
  const m0 = machine(0); m0.s.create(); await flush();
  for (let k = 1; k < n; k++) { const m = machine(k); m.s.join(m0.s.room.code!); await flush(); m.s.setReady(true); await flush(); }
  const started = m0.s.start({ level: 'gen:forest:swap1', lv: 20, seed: 'z', seats: Array.from({ length: n }, (_, k) => baseOf(sumOf(k))) }); await flush();
  if (!started) throw new Error('không bắt đầu được');
  for (const m of all) enter(m); await flush(); await tick(6);
  /** So mọi máy đang nối với chủ phòng. Trả danh sách lệch. */
  const check = () => { const bad: string[] = []; const h = host(); if (!h) return ['không có chủ'];
    const hw = h.ctx!.host!.attached!; const sig = (m: M) => m.world!.heroes.map((x, i) => (x.removed ? '-' : `${m.ctx!.info.profiles[i]?.n}:${x.weapon}:${m.ctx!.info.party[i]}`));
    const a = sig(h);
    for (const m of inGame()) { if (m === h || m.s.connState !== 'open') continue; const b = sig(m); if (b.join() !== a.join()) bad.push(`B${m.k} thấy ${b} chủ B${h.k} thấy ${a}`); const me = m.world!.heroes[m.ctx!.mySeat]; if (!me || hw.heroes[m.ctx!.mySeat]?.removed) bad.push(`B${m.k} chỗ ${m.ctx!.mySeat} bị gỡ`); if (m.ctx!.info.party[m.ctx!.mySeat] !== m.s.room.me) bad.push(`B${m.k} ghế ${m.ctx!.mySeat} số ${m.ctx!.info.party[m.ctx!.mySeat]}≠${m.s.room.me}`); if ((m.ctx!.client?.stats as any)?.applyErrors) bad.push(`B${m.k} lỗi áp ảnh`); }
    const seats = inGame().filter((m) => m.s.connState === 'open').map((m) => m.ctx!.mySeat); if (new Set(seats).size !== seats.length) bad.push(`hai bé chung ghế ${seats}`);
    return bad; };
  return { net, all, live, inGame, host, enter, tick, ms, flush, pump, leave, join, invite, reload, check, errs, code: m0.s.room.code! as string };
}
beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance'] }));
afterEach(() => vi.useRealTimers());
const T = 900_000;

const down = async (r: Awaited<ReturnType<typeof rig>>, m: M) => { (m.s as any).line.down = true; r.net.drop(m.s); await r.flush(); };
const up = (m: M) => { (m.s as any).line.down = false; };
const settle = async (r: Awaited<ReturnType<typeof rig>>) => { await r.tick(60); await r.ms(9000); await r.tick(60); };

describe('N-1: chủ phòng chớp mạng đúng lúc bạn nối lại', () => {
  it.each([['C chưa thấy bé cũ rời', false], ['C đã thấy bé cũ rời', true]] as const)('%s → C vẫn nhận bé mới; C lên chủ thì bé mới không bị gỡ', async (_name, sawLeave) => {
    const r = await rig(3, 3); const [A, C, X] = r.all as [M, M, M];
    if (sawLeave) { await r.leave(X); await r.tick(6); await down(r, C); } else { await down(r, C); await r.leave(X); }
    const D = await r.join(4, r.code); await r.tick(4); expect(await r.invite(D)).toBe(true); await r.tick(10);
    await down(r, A); up(C); await r.ms(6000); up(A); await r.ms(6000); await settle(r);
    expect(r.check()).toEqual([]);
    await r.leave(A); await settle(r);
    expect(r.host()?.k).toBe(C.k);
    expect(D.world!.heroes[2]!.removed).toBeFalsy();
    expect(C.world!.heroes[2]!.removed).toBeFalsy();
    expect(r.check()).toEqual([]);
  }, T);

  it('chủ cũ không trở lại: chủ mới (biết chỗ đã thay) gửi cho bạn lỡ tin', async () => {
    const r = await rig(3, 3); const [A, X, C] = r.all as [M, M, M]; // X ghế 1, C ghế 2
    await down(r, C); await r.leave(X); const D = await r.join(4, r.code); await r.tick(4); expect(await r.invite(D)).toBe(true); await r.tick(10);
    await down(r, A); up(C); await r.ms(20_000); await settle(r);
    expect(r.host()?.k).toBe(D.k);
    expect([C.ctx!.info.profiles[1]?.n, C.ctx!.info.party[1]]).toEqual(['B4', D.s.room.me]);
    expect(r.check()).toEqual([]);
  }, T);
});

describe('N-3: số lần thay sau khi đổi chủ (phòng từ 4 bé)', () => {
  it('bạn lỡ một lần thay rồi lên chủ: lần thay kế vẫn được mọi máy nhận', async () => {
    const r = await rig(6, 6); const [A, B, C, X] = r.all as [M, M, M, M];
    await down(r, B); await r.leave(X); const Y = await r.join(7, r.code); expect(await r.invite(Y)).toBe(true); await r.leave(Y); await r.tick(10); up(B); await r.ms(8000); await r.tick(30);
    await r.leave(A); await r.tick(30); expect(r.host()?.k).toBe(B.k);
    const Z = await r.join(8, r.code); await r.invite(Z); const W = await r.join(9, r.code); await r.tick(5); expect(await r.invite(W)).toBe(true); await settle(r);
    expect(r.check()).toEqual([]);
    // Chủ lần lượt rời tới khi C (máy từng bị lệch) làm chủ.
    while (r.host() !== C) { await r.leave(r.host()!); await settle(r); }
    expect(W.world!.heroes[W.ctx!.mySeat]!.removed).toBeFalsy();
    expect(C.world!.heroes[W.ctx!.mySeat]!.removed).toBeFalsy();
    expect(r.check()).toEqual([]);
  }, T);
});

describe('N-4: vào phòng lúc một bạn đang mất sóng', () => {
  it('bạn nối lại thì bé đang chờ biết tên, tóm tắt và cốt truyện của bạn', async () => {
    const r = await rig(3, 3); const [A, B, C] = r.all as [M, M, M];
    C.s.announceStory(2); await r.flush();
    await r.leave(A); await r.tick(30);
    await down(r, C); await r.ms(2000); const D = await r.join(4, r.code); up(C); await r.ms(8000); await r.tick(20);
    const of = D.s.room.members.find((m: any) => m.seat === C.s.room.me);
    expect([of?.hero?.n, !!of?.sum, D.s.room.story[C.s.room.me]]).toEqual(['B2', true, 2]);
    expect(await r.invite(D)).toBe(true); await settle(r);
    await r.leave(B); await settle(r);
    expect(r.check()).toEqual([]);
  }, T);
});

/**
 * Bản lưu thật của một bé (balo, đồ chồng, vàng, EXP, dấu ⭐) như App giữ: phần chơi chung không được đụng vào.
 * Mỗi lần `open` là một lần mở lại game trên cùng kho lưu. Không chạy App / Phaser (e2e chưa có).
 */
async function wallet(name: string) {
  const storage = new MemoryStorage();
  let svc = new LocalGameService(storage, content, { allowDev: true });
  await svc.init();
  const c = await svc.createCharacter({ name, classId: 'mage', gender: 'female' });
  await svc.openCharacter(c.id);
  const claim = (key: string) => svc.dispatch<{ duplicate: boolean }>({ type: 'reward.claim', charId: c.id, requestId: newRequestId(), source: { kind: 'chest', key, regionId: 'forest', level: 10 } });
  const grant = () => svc.dispatch({ type: 'dev.grant', charId: c.id, requestId: newRequestId(), stacks: { 'page:skill': 3 } });
  const save = async () => { const { ledger: _l, ...rest } = await storage.exportData(); return JSON.stringify(rest); };
  const reopen = async () => { svc = new LocalGameService(storage, content, { allowDev: true }); await svc.init(); await svc.openCharacter(c.id); };
  await grant();
  for (const k of ['a', 'b', 'c']) await claim(`run:1:${k}`);
  return { claim, save, reopen };
}

describe('AC-101-6-11: nối lại không mất balo, ⭐, tiền (mức phiên chơi)', () => {
  type Rig = Awaited<ReturnType<typeof rig>>;
  /** Mỗi ca trả máy của bé B sau khi đã vào lại phòng (null = không còn ghế). */
  const cases: [string, (r: Rig, B: M) => Promise<M | null>][] = [
    ['(a) rớt mạng rồi nối lại trong 150 giây', async (r, B) => { await down(r, B); await r.ms(5000); up(B); await r.ms(8000); await r.tick(20); return B; }],
    ['(b) tải lại trang rồi «↩ Về đội»', async (r, B) => { const again = await r.reload(B); expect(again).not.toBeNull(); await r.ms(5000); await r.tick(20); return again!; }],
    ['(c) vắng quá 150 giây rồi vào lại', async (r, B) => { await down(r, B); await r.ms(160_000); await r.tick(5); B.dead = true; const again = await r.join(B.k, r.code); await r.tick(5); return again; }],
    ['(d) đổi chủ phòng trong lúc B vắng', async (r, B) => { const A = r.all[0]!; await down(r, B); await r.leave(A); await r.ms(5000); up(B); await r.ms(8000); await r.tick(20); expect(r.host()?.k).not.toBe(A.k); return B; }],
    ['(e) ghế của B đã có bé khác ngồi', async (r, B) => { await r.leave(B); const D = await r.join(4, r.code); await r.tick(4); expect(await r.invite(D)).toBe(true); B.dead = true; const again = await r.join(B.k, r.code); await r.tick(5); expect(again.s.room.code).not.toBe(r.code); return null; }], // phòng đầy: không còn ghế để về
  ];

  it.each(cases)('%s', async (_name, run) => {
    const r = await rig(3, 3); const B = r.all[1]!;
    const mine = await wallet('Bo');
    const other = await wallet('Sua');
    const before = await mine.save();
    const otherBefore = await other.save();
    const back = await run(r, B);
    if (back) expect([back.s.room.code, back.s.connState]).toEqual([r.code, 'open']);
    await mine.reopen();
    expect(await mine.save()).toBe(before);
    expect(await other.save()).toBe(otherBefore); // bé khác không nhận đồ của B
    const old = await mine.claim('run:1:a');
    expect(old.ok && old.value.duplicate).toBe(true); // không nhân đôi
    expect(await mine.save()).toBe(before);
    const fresh = await mine.claim('run:1:d');
    expect(fresh.ok && !fresh.value.duplicate).toBe(true); // vẫn nhận tiếp được
    expect(await mine.save()).not.toBe(before);
  }, T);
});
