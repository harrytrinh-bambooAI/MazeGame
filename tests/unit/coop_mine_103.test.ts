// K-260101-354 · TC-103-NHIEM-VU-DOI v1.03: 12 ca «Phải viết (vitest)» của Xe Mỏ Hộ Tống (M4-103 v1.05 mục 4.2).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { App } from '@/app/App';
import { expToNext } from '@/domain/character/progression';
import { storyFlag } from '@/domain/story/story';
import { baseOf } from '@/party/summary';
import { AppMsg, SeatSummary } from '@/net/protocol';
import { FakeNetwork } from '@/net/fake';
import { LanSession } from '@/net/session';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { now } from '@/services/local/testkit';
import { LocalGameService } from '@/services/local/LocalGameService';
import { objs, present, use } from '@/sim/quests/coopZoneKit';
import { resolveLevel } from '@/sim/resolveLevel';
import { NO_INPUT } from '@/sim/types';
import { World } from '@/sim/world';
import { MemoryStorage } from '@/storage/memoryStorage';
import { content, done, escort, finish, flush, levelOf, LV, progress, team } from './coop354Kit';

const Q = 'coop_mine';
const solo = (w: World) => w.quests.map((q) => q.vals?.['solo'] ?? 0);
const prog = (w: World) => w.quests.map((q) => q.progress);
const stubBrowser = () => {
  const m = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: () => {} });
  vi.stubGlobal('location', { protocol: 'http:', host: 'x', hostname: 'localhost', origin: 'http://x', search: '' });
};
/** Bé có bản lưu thật, đặt đúng cấp. */
async function kid(level: number) {
  const service = new LocalGameService(new MemoryStorage(), content, { allowDev: true, now });
  await service.init();
  const char = await service.createCharacter({ name: 'Sữa', classId: 'mage', gender: 'female' }, { starterKit: true });
  const app = new App(service, content, 'memory' as never, true);
  await app.refreshCharacters();
  await app.enterVillage(char.id);
  if (level > 1) await service.dispatch({ type: 'cheat.apply', charId: char.id, requestId: `lv${level}`, ops: [{ op: 'level', value: level }] });
  await app.refreshCharacters();
  const me = () => service.view(char.id)!.character;
  expect(me().level).toBe(level);
  return { app, service, id: char.id, me };
}
/** Thưởng «hợp đồng Trung bình» của vùng, tính độc lập với mã trao thưởng. */
function contract(regionId: string, heroLevel: number) {
  const region = content.regionById.get(regionId)!;
  const [lo, hi] = region.levelRange!;
  const L = Math.max(lo, Math.min(hi, heroLevel));
  const r = content.quests.reward;
  const f = (v: number) => Math.floor(v / 10) * 10;
  const full = Math.round(r.expShare * f(r.expRate * expToNext(content.progression, L)));
  return { gold: Math.round(r.goldShare * f(r.gold.a + r.gold.b * L + r.gold.c * L * L)), exp: heroLevel > hi ? Math.min(1, full) : full };
}

beforeEach(() => {
  stubBrowser();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('TC-103M-3-1-1 · bạn vắng ≥ 5 s ở ba thời điểm, lần lượt ghế 1 rồi ghế 2', () => {
  const stages = {
    'a · s1, s2 dở': (w: World) => {
      use(w, 0, objs(w, 's1')[0]!);
      use(w, 1, objs(w, 's2')[0]!);
      expect(prog(w)).toEqual([1, 1, 0]);
    },
    'b · đang hộ tống': (w: World) => {
      for (const s of objs(w, 's1')) use(w, 0, s);
      for (const s of objs(w, 's2')) use(w, 1, s);
      expect(escort(w, 1)).toBe(1);
    },
    'c · xe vừa tới ga cuối': (w: World) => {
      for (const s of objs(w, 's1')) use(w, 0, s);
      for (const s of objs(w, 's2')) use(w, 1, s);
      expect(escort(w, 2)).toBe(2);
      // dắt tiếp tới sát ga cuối, chưa chạm
      const last = objs(w, 's3').find((s) => s.kind === 'stop' && !w.questDone.has(s.id))!;
      const gap = () => Math.hypot(w.cart!.pos.x / 64 - last.tx - 0.5, w.cart!.pos.y / 64 - last.ty - 0.5);
      for (let i = 0; i < 20_000 && gap() > 3 && w.quests[2]!.progress < 3; i++) escort(w, 3, 1);
      expect(w.quests[2]!.progress, 'xe chưa tới ga cuối').toBe(2);
    },
  };
  for (const [name, setup] of Object.entries(stages))
    for (const gone of [0, 1])
      it(`${name} · vắng ghế ${gone + 1}`, async () => {
        const r = await team(2, Q);
        setup(r.world());
        await r.secs(1);
        const before = prog(r.world());
        await r.drop(gone);
        await r.secs(9); // chủ rớt: 2 s chuyển quyền + ≥ 5 s vắng
        const w = r.world();
        expect(r.hostIdx()).toBe(1 - gone);
        expect(prog(w), 'không mất tiến độ').toEqual(before);
        expect(finish(w), `kẹt: ${JSON.stringify(w.quests.map((q) => [q.id, q.progress, q.vals]))}`).toBe(true);
        await r.secs(1);
        expect(r.got[1 - gone]).toEqual([Q]);
        expect(r.sessions[1 - gone]!.room.count).toBeNull();
        expect(content.coopQuests.find((q) => q.id === Q)!.stages.some((s) => s.windowMs !== undefined)).toBe(false);
      });
});

describe('TC-103M-3-2-1 · bạn vắng 3 s rồi nối lại', () => {
  for (const gone of [0, 1])
    it(`vắng ghế ${gone + 1}: giây thứ 3 bé còn lại không làm thay được; nối lại vai không đổi`, async () => {
      const r = await team(2, Q);
      const mine = gone === 0 ? 's1' : 's2'; // bước vai của bé vắng
      const other = 1 - gone;
      await r.drop(gone);
      await r.secs(3);
      let w = r.world();
      for (const s of objs(w, mine)) use(w, other, s);
      expect(w.quests.find((q) => q.id === mine)!.progress).toBe(0);
      expect(solo(w)).toEqual([0, 0, 0]);
      await r.back(gone, 1);
      await r.secs(6);
      w = r.world();
      expect(w.heroes.map((h) => h.removed)).toEqual([false, false]);
      expect(solo(w)).toEqual([0, 0, 0]);
      for (const s of objs(w, mine)) use(w, other, s);
      expect(w.quests.find((q) => q.id === mine)!.progress, 'nối lại rồi vẫn không làm thay').toBe(0);
      for (const s of objs(w, mine)) use(w, gone, s);
      expect(w.quests.find((q) => q.id === mine)!.progress).toBe(2);
    });
});

/** Cấp thấp (kẹp lên 11), giữa dải, cấp cao (kẹp xuống 20, EXP chạm trần vùng). */
async function paid(levels: number[]) {
  for (const L of levels) {
    const k = await kid(L);
    const want = contract('crystal_mine', L);
    const first = await k.app.storyComplete(Q, undefined, true, k.id);
    expect({ L, gold: first!.baseGold, exp: first!.exp }).toEqual({ L, ...want });
    const after = [k.me().level, k.me().exp];
    const again = await k.app.storyComplete(Q, undefined, true, k.id);
    expect(again!.duplicate).toBe(true);
    expect([k.me().level, k.me().exp]).toEqual(after);
    expect(k.me().flags[storyFlag(Q)]).toBe(true);
  }
}

describe('TC-103M-4-1-1 · thưởng đúng hợp đồng Trung bình Mỏ theo cấp từng bé', () => {
  it('1 bé (chơi một mình, không phòng): một tín hiệu; đúng EXP + vàng, đúng một lần', async () => {
    const w = new World(resolveLevel(content, levelOf(Q), LV[Q]!, undefined, 1).level, content, { seed: 's', party: [{ stats: referenceHeroStats(content, 'guardian', LV[Q]!) }], coopQuests: true });
    expect(finish(w)).toBe(true);
    w.step([NO_INPUT]);
    expect(w.drainEvents().filter((e) => e.type === 'storyComplete')).toHaveLength(1);
    await paid([1, 15, 40]);
  });

  for (const n of [2, 3, 6])
    it(`${n} bé: mỗi máy một tín hiệu, mỗi bé đúng EXP + vàng, đúng một lần`, async () => {
      const r = await team(n, Q);
      const w = r.world();
      // bé ghế cuối đứng xa xe (ở chỗ xuất phát) vẫn được
      expect(finish(w)).toBe(true);
      await r.secs(1);
      r.ctx[r.hostIdx()]!.host!.end('win');
      await flush();
      await r.secs(1);
      expect(r.got.slice(0, n)).toEqual(Array.from({ length: n }, () => [Q]));
      await paid(n === 6 ? [1, 12, 15, 20, 21, 40] : [1, 15, 40]);
    });
});

describe('TC-103M-4-4-1 · rời hẳn trước khi xong / vào sau khi xong', () => {
  it('(a) bé rời hẳn trước khi xong: không nhận; (lượt sau) cùng bé đó nhận đủ', async () => {
    const r = await team(3, Q);
    await r.leave(2);
    await r.secs(6);
    expect(finish(r.world())).toBe(true);
    await r.secs(1);
    r.ctx[0]!.host!.end('win');
    await flush();
    await r.secs(1);
    expect(r.got).toEqual([[Q], [Q], []]);
    expect(r.sessions[2]!.takeMissed()).toEqual([]);
    const next = await team(3, Q);
    expect(finish(next.world())).toBe(true);
    await next.secs(1);
    expect(next.got).toEqual([[Q], [Q], [Q]]);
  });

  it('(b) bé vào sau khi đã xong: không nhận, cả khi ván đóng', async () => {
    const r = await team(2, Q);
    expect(finish(r.world())).toBe(true);
    await r.secs(2);
    const late = await r.joinMid();
    await r.secs(2);
    r.ctx[0]!.host!.end('win');
    await flush();
    await r.secs(1);
    expect(r.got).toEqual([[Q], [Q], []]);
    expect(r.got[late]).toEqual([]);
    expect(r.sessions[late]!.takeMissed()).toEqual([]);
  });
});

describe('TC-103B-2-1 · lỗi N2: bạn vắng 3 s rồi đội trưởng rớt', () => {
  for (const quest of ['coop_forest', Q]) {
    it(`${quest} · 3 bé: chủ mới làm xong sau ≤ 5 s`, async () => {
      const r = await team(3, quest);
      await r.drop(1);
      await r.secs(3);
      await r.drop(0);
      await r.secs(2.5);
      expect(r.hostIdx()).toBe(2);
      await r.secs(5);
      const w = r.world();
      expect(present(w)).toEqual([2]);
      expect(finish(w), JSON.stringify(w.quests.map((q) => [q.id, q.progress, q.vals]))).toBe(true);
    });

    // 2 bé: bạn còn đang vắng lúc đội trưởng rớt thì ảnh của bạn đã cũ → bạn `decline`, phòng đóng theo thiết kế (context.ts `promote`),
    // nên bạn vắng 3 s rồi về, sau đó đội trưởng rớt: bạn thành chủ mới và làm thay vật của vai bé vắng.
    it(`${quest} · 2 bé: bạn vắng 3 s rồi về, đội trưởng rớt: chủ mới làm được vật của vai bé vắng sau 5 s`, async () => {
      const r = await team(2, quest);
      await r.drop(1);
      await r.secs(3);
      await r.back(1, 2);
      await r.drop(0);
      await r.secs(2.5);
      expect(r.hostIdx()).toBe(1);
      await r.secs(5.5);
      const w = r.world();
      expect(present(w)).toEqual([1]);
      expect(finish(w), JSON.stringify(w.quests.map((q) => [q.id, q.progress, q.vals]))).toBe(true);
    });
  }
});

describe('TC-103B-2-2 · lỗi N2, đối chứng (Xe Mỏ, 3 bé)', () => {
  it('bạn vắng 7 s trước khi đội trưởng rớt: không kẹt, đổi chủ không trả vai lại', async () => {
    const r = await team(3, Q);
    await r.drop(1);
    await r.drop(2); // bé ghế 3 cũng vắng: bước «canh» thiếu vai
    await r.back(2, 1);
    await r.secs(7);
    const was = solo(r.world());
    await r.drop(0);
    await r.secs(2.5);
    expect(r.hostIdx()).toBe(2);
    expect(solo(r.world())).toEqual(was);
    await r.secs(5);
    expect(finish(r.world())).toBe(true);
  });

  it('bạn vắng < 5 s rồi nối lại: vai trả đúng, chủ mới không làm thay', async () => {
    const r = await team(3, Q);
    await r.drop(1);
    await r.secs(2);
    await r.back(1, 1);
    await r.drop(0);
    await r.secs(2.5);
    const h = r.hostIdx();
    expect(h).toBe(1);
    await r.back(0, 1);
    const w = r.world();
    expect(solo(w)).toEqual([0, 0, 0]);
    // ghế 2 (canh) không làm được ghi ray của ghế 1, 3
    for (const s of objs(w, 's1')) use(w, 1, s);
    expect(w.quests[0]!.progress).toBe(0);
    for (const s of objs(w, 's2')) use(w, 1, s);
    expect(w.quests[1]!.progress).toBe(2);
  });
});

describe('TC-103B-2-4 · lỗi N2: chuỗi rớt / nối lại / đổi chủ chồng nhau', () => {
  it('50 hạt, 2–4 bé: 0 hạt kẹt, 0 hạt mất tiến độ', async () => {
    const bad: string[] = [];
    for (let seed = 1; seed <= 50; seed++) {
      let x = seed * 7919;
      const rnd = (n: number) => (x = (x * 48271) % 2147483647) % n;
      const n = 2 + (seed % 3);
      const r = await team(n, Q);
      const log: string[] = [];
      // làm dở một phần trước sự cố
      const w0 = r.world();
      const things = [...objs(w0, 's1'), ...objs(w0, 's2')];
      for (let k = rnd(4); k > 0; k--) {
        const s = things[rnd(things.length)]!;
        for (const seat of present(w0)) if (!w0.questDone.has(s.id)) use(w0, seat, s);
      }
      await r.secs(1);
      let floor = progress(r.world());
      // 10 s sự cố
      for (let t = 0; t < 10; ) {
        const i = rnd(n);
        const wait = 0.5 + rnd(20) / 10;
        if (r.absent.has(i)) {
          log.push(`nối ${i}`);
          await r.back(i, 0);
        } else if (r.absent.size < n - 1) {
          log.push(`rớt ${i}`);
          await r.drop(i);
        }
        await r.secs(wait);
        t += wait;
      }
      // một nửa số hạt: bé vắng về lại; nửa kia: vắng tiếp
      if (seed % 2) for (const i of [...r.absent]) await r.back(i, 0);
      await r.secs(9);
      const h = r.hostIdx();
      if (h < 0) {
        bad.push(`hạt ${seed} (${n} bé): không còn chủ · ${log.join(', ')}`);
        continue;
      }
      const w = r.world();
      if (progress(w) < floor) bad.push(`hạt ${seed}: mất tiến độ ${floor} → ${progress(w)} · ${log.join(', ')}`);
      floor = progress(w);
      if (!finish(w) || !done(w)) bad.push(`hạt ${seed} (${n} bé, chủ ${h}): kẹt ${JSON.stringify(w.quests.map((q) => [q.id, q.progress, q.vals]))} mặt ${present(w)} · ${log.join(', ')}`);
    }
    expect(bad).toEqual([]);
  });
});

describe('TC-103B-3-1 · lỗi N3: đứt đúng lúc xong, trang còn mở, ván còn chạy', () => {
  for (const n of [2, 3])
    it(`${n} bé: nối lại thấy đủ bước và nhận một lần`, async () => {
      const r = await team(n, Q);
      r.cut(1); // mọi tin về khách bị mất
      expect(finish(r.world())).toBe(true);
      await r.secs(1);
      await r.drop(1);
      await r.secs(1);
      expect(r.got[1]).toEqual([]);
      await r.back(1, 3);
      expect(done(r.worldOf(1))).toBe(true);
      expect(r.got[1]).toEqual([Q]);
      r.ctx[0]!.host!.end('win');
      await flush();
      await r.secs(1);
      expect(r.got[1]).toEqual([Q]);
    });
});

describe('TC-103B-3-4 · lỗi N3: cả ảnh ván và `end` gửi bù đều tới', () => {
  it('máy nhận một tín hiệu, khoá story:<id> chặn lần hai', async () => {
    const r = await team(2, Q);
    r.cut(1);
    expect(finish(r.world())).toBe(true);
    await r.secs(1);
    await r.drop(1);
    await r.secs(1);
    await r.back(1, 3); // ảnh ván tới trước
    r.ctx[0]!.host!.end('win'); // rồi tin end mang dấu
    await flush();
    await r.secs(2);
    const ids = [...r.got[1]!, ...r.sessions[1]!.takeMissed()];
    expect(r.got[1]).toEqual([Q]);
    const k = await kid(15);
    const res = [];
    for (const id of [...ids, Q]) res.push(await k.app.storyComplete(id, undefined, true, k.id));
    expect(res.filter((x) => x && !x.duplicate)).toHaveLength(1);
    expect(res.at(-1)!.duplicate).toBe(true);
  });
});

describe('TC-103B-3-6 · lỗi N3: bản cũ nhận `end` có thêm dấu', () => {
  it('tin end thật của ván Xe Mỏ: lược đồ 0.9.6, 1.0.2 và bản này đều nhận, trường lạ bị bỏ', async () => {
    const r = await team(2, Q);
    const sent: Record<string, unknown>[] = [];
    const host = r.sessions[0]!;
    const conn = host.conn as unknown as { send(m: { d?: { k?: string } }): unknown };
    const send = conn.send.bind(conn);
    conn.send = (m) => {
      if (m.d?.k === 'end') sent.push(m.d as never);
      return send(m);
    };
    expect(finish(r.world())).toBe(true);
    await r.secs(1);
    r.ctx[0]!.host!.end('win');
    await flush();
    expect(sent.length).toBeGreaterThan(0);
    console.log('[end]', JSON.stringify(sent.map((d) => ({ ...d, rw: d['rw'] ? '…' : undefined }))));
    const msg = { ...sent[0]!, dauLa: ['x'] };
    expect(sent[0]!['q']).toEqual([Q]);
    const v096 = z.object({ k: z.literal('end'), why: z.enum(['win', 'quit']) });
    expect(v096.parse(msg)).toEqual({ k: 'end', why: 'win' });
    // lược đồ nhánh `end` của 1.0.2 (258d9bb7, src/net/protocol.ts:243)
    const v102 = z.object({ k: z.literal('end'), why: z.enum(['win', 'quit']), g: z.string().min(1).max(200).optional(), q: z.array(z.string().min(1).max(64)).max(8).optional(), rw: z.unknown().optional() });
    expect(v102.parse(msg)).not.toHaveProperty('dauLa');
    const cur = AppMsg.parse(msg);
    expect(cur).not.toHaveProperty('dauLa');
    expect(r.sessions[1]!.room.phase).toBe('lobby');
  });
});

/** Sảnh 🚀 đã chọn Xe Mỏ, `n` bé đủ cờ. */
async function mineLobby(n: number) {
  const net = new FakeNetwork();
  const absent = new Set<number>();
  const sums = Array.from({ length: n }, (_, i) => SeatSummary.parse({ stats: referenceHeroStats(content, (['guardian', 'mage', 'ranger'] as const)[i % 3]!, 15), weapon: (['sword', 'wand', 'bow'] as const)[i % 3]!, shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 }));
  const sessions = sums.map((sum, i) => {
    const Ctor = function (url: string) {
      const s = new net.WebSocketCtor(url) as unknown as { readyState: number; onerror?: (e: unknown) => void; onclose?: (e: unknown) => void };
      if (absent.has(i)) {
        s.readyState = 3;
        queueMicrotask(() => (s.onerror?.({}), s.onclose?.({})));
      }
      return s;
    } as unknown as typeof net.WebSocketCtor;
    return new LanSession({ url: 'ws://x/lan', WebSocketCtor: Ctor, hero: { cls: (['guardian', 'mage', 'ranger'] as const)[i % 3]!, g: 'm', n: `B${i}`, lv: 15 }, summary: sum, pingMs: 1000, graceMs: 150_000, coop: true, modes: content.coopQuests.map((q) => q.peer).filter((p) => p !== 'coop'), quests: content.coopQuests, rules: Object.fromEntries(content.modes.map((m) => [m.id, { min: m.min, max: m.max }])), ...(n > 3 ? { cap: 6 } : {}) });
  });
  const wait = async (ms: number) => {
    await vi.advanceTimersByTimeAsync(ms);
    await flush();
  };
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
  }
  sessions[0]!.setStarter((party) => ({ level: levelOf(Q), lv: LV[Q]!, seed: 'dem', seats: party.map((p) => baseOf(sums[p]!)) }));
  sessions[0]!.setPick('crystal_mine', undefined, 'f', undefined, 'coop');
  await flush();
  await wait(1500);
  return { net, sessions, absent, wait };
}

describe('TC-103X-C-2 · bạn nối lại đúng lúc đếm 3-2-1', () => {
  for (const n of [2, 3, 6])
    it(n === 2 ? '2 bé còn 1: đếm bị huỷ; bạn về thì đội trưởng bấm 🚀 lại và vào được đúng ghế' : `${n} bé: đếm không huỷ, bạn vào cùng nhóm đúng ghế và vai`, async () => {
      const { sessions, absent, wait } = await mineLobby(n);
      const [host] = sessions;
      expect(host!.go()).toBe(true);
      await flush();
      const at = host!.room.count?.at;
      expect(host!.room.count?.party).toEqual(Array.from({ length: n }, (_, i) => i));
      const b = sessions[n - 1]!;
      const seat = b.room.me;
      absent.add(n - 1);
      (b.conn as unknown as { ws: { drop(): void } }).ws.drop();
      await flush();
      if (n === 2) expect(host!.room.count, 'nhóm còn 1 bé: huỷ').toBeNull();
      const during = host!.room.count;
      await wait(300);
      absent.delete(n - 1);
      b.conn.kick();
      await flush();
      await wait(200);
      if (n === 2) {
        // Không tự đếm lại, không tự vào ván: đội trưởng bấm 🚀 lần nữa.
        await wait(4000);
        expect([host!.room.count, host!.room.phase]).toEqual([null, 'lobby']);
        expect(host!.go()).toBe(true);
        await flush();
        expect(host!.room.count?.party).toEqual([0, 1]);
      } else expect({ count: host!.room.count?.party, at: host!.room.count?.at, luc_vang: during?.party ?? 'huỷ' }).toMatchObject({ count: Array.from({ length: n }, (_, i) => i), at });
      await wait(4000);
      expect(b.room.phase).toBe('started');
      expect(b.room.me).toBe(seat);
      expect(b.room.party.indexOf(seat)).toBe(n - 1); // ghế ván = chỗ trong đội → vai theo ghế không đổi
    });
});

describe('TC-103X-V-2 · bé vào giữa ván đội nhận vai theo ghế', () => {
  it('ván đang 1 bé nối (bạn đã rời): bạn mới vào nhận vai theo ghế; bước thiếu vai hạ một người sau 5 s', async () => {
    const r = await team(2, Q);
    await r.leave(1);
    const i = await r.joinMid();
    let w = r.world();
    const seat = r.seatOf(i);
    expect(seat, 'phòng trần 3 còn chỗ: bé mới thêm cuối').toBe(2);
    const mine = seat % 2 === 0 ? 's1' : 's2';
    const theirs = seat % 2 === 0 ? 's2' : 's1';
    if (!w.quests.find((q) => q.id === theirs)!.vals?.['solo']) {
      for (const s of objs(w, theirs)) use(w, seat, s);
      expect(w.quests.find((q) => q.id === theirs)!.progress, 'chưa hạ: không làm vai kia').toBe(0);
    }
    for (const s of objs(w, mine)) use(w, seat, s);
    expect(w.quests.find((q) => q.id === mine)!.progress).toBe(2);
    await r.secs(5);
    w = r.world();
    for (const s of objs(w, theirs)) use(w, seat, s);
    expect(w.quests.find((q) => q.id === theirs)!.progress).toBe(2);
    expect(finish(w)).toBe(true);
  });

  it('ván 3 bé thêm bé thứ 4, 5, 6: mỗi bé mới có vai xen kẽ theo ghế', async () => {
    const r = await team(3, Q, { cap: 6 });
    const seats = [] as number[];
    for (let k = 0; k < 3; k++) seats.push(r.seatOf(await r.joinMid()));
    expect(seats).toEqual([3, 4, 5]);
    const w = r.world();
    expect(w.heroes).toHaveLength(6);
    const [a, b] = objs(w, 's1');
    const [c, d] = objs(w, 's2');
    use(w, 3, a!);
    use(w, 5, b!);
    use(w, 4, c!);
    expect(prog(w), 'sai vai').toEqual([0, 0, 0]);
    use(w, 4, a!);
    use(w, 3, c!);
    use(w, 5, d!);
    expect(prog(w)).toEqual([1, 2, 0]);
    expect(finish(w)).toBe(true);
  });
});
