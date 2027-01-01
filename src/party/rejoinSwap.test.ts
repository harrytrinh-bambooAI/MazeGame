// TECH-101 G2 (K-260101-119, PD-821, AC-101-6-7): bé mới vào đúng chỗ bé đã rời hẳn, mọi máy cùng thấy — ghế, màu, số (cùng theo chỗ `i`), tên, nghề.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession, SAVED_SEAT_KEY } from '@/net/session';
import { ROTROOM_ID, type RotRoomInstance } from '@/sim/mechanisms/rotroom';
import { resolveLevel } from '@/sim/resolveLevel';
import type { HeroInput } from '@/sim/types';
import { center, type World } from '@/sim/world';
import { PartyContext } from './context';
import { buildPartyWorld, partyCoop, partyInfoFromSession, partyWorldCap } from './link';
import { baseOf, seatFromBase, seatFromSummary } from './summary';

const content = getContent();
const LV = 20;
const CLASSES = ['guardian', 'ranger', 'mage'] as const;
const WEAPON = { guardian: 'sword', ranger: 'bow', mage: 'wand' } as const;
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

const sumOf = (k: number) => {
  const cls = CLASSES[k % 3]!;
  return SeatSummary.parse({ stats: referenceHeroStats(content, cls, LV), weapon: WEAPON[cls], shield: cls === 'guardian', pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });
};

const memStore = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
};

/** `n` bé vào ván trong phòng trần `cap`; bé `k` tên `B<k>`, nghề theo k % 3. `old` = các bé dùng bản trước G2 (hello không có `rseat`). */
async function rig(n: number, { cap = 3, level = 'gen:forest:swap1', old = [] as number[] } = {}) {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sizes: number[] = [];
  interface M {
    k: number;
    s: LanSession;
    store: ReturnType<typeof memStore>;
    ctx?: PartyContext;
    world?: World;
    gone?: boolean;
  }
  const all: M[] = [];
  const machine = (k: number, store = memStore()) => {
    const cls = CLASSES[k % 3]!;
    const s = new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, storage: store, hero: { cls, g: 'm', n: `B${k}`, lv: LV }, summary: sumOf(k), pingMs: 1000, graceMs: 20_000, ...(cap > 3 ? { cap } : {}) });
    if (old.includes(k)) {
      const hello = (s as unknown as { helloMsg: () => { x?: string[] } }).helloMsg.bind(s);
      (s as unknown as { helloMsg: () => unknown }).helloMsg = () => {
        const { x, ...d } = hello();
        const rest = (x ?? []).filter((f) => f !== 'rseat');
        return rest.length ? { ...d, x: rest } : d;
      };
    }
    const send = s.sendApp.bind(s);
    s.sendApp = (d, to) => (sizes.push(new TextEncoder().encode(JSON.stringify({ t: 'm', d, to })).length), send(d, to));
    const m: M = { k, s, store };
    all.push(m);
    return m;
  };
  const m0 = machine(0);
  m0.s.create();
  await flush();
  for (let k = 1; k < n; k++) {
    const m = machine(k);
    m.s.join(m0.s.room.code!);
    await flush();
    m.s.setReady(true);
    await flush();
  }
  const seats = Array.from({ length: n }, (_, k) => baseOf(sumOf(k)));
  expect(m0.s.start({ level, lv: LV, seed: 'swap-seed', seats })).toBe(true);
  await flush();

  /** Như `createPartyContext` + `MazeScene.makeWorld`. */
  const enter = (m: M) => {
    const info = partyInfoFromSession(m.s)!;
    const ctx = new PartyContext(m.s, info, info.party.map((ls) => m.s.room.members.find((x) => x.seat === ls)?.sum), clock);
    const party = info.start.seats.map((b, i) => (ctx.isHost ? seatFromSummary(ctx.sums[i]!) : seatFromBase(b)));
    const lv = resolveLevel(content, info.start.level, info.start.lv, undefined, info.baseN).level;
    m.ctx = ctx;
    m.world = buildPartyWorld(lv, content, { seed: info.start.seed, party, foeRespawn: true, partyCap: partyWorldCap(m.s.room), ...(partyCoop(info, m.s.room, false) ? { coopQuests: true } : {}) }, info.baseN, (w) => (ctx.host ? ctx.host.attach(w) : ctx.client!.attach(w)));
    return m;
  };
  const code = m0.s.room.code!;
  for (const m of all) enter(m);
  await flush();

  const live = () => all.filter((m) => !m.gone);
  const host = () => live().find((m) => m.ctx?.isHost)!;
  const hostWorld = () => host().ctx!.host!.attached!;
  const tick = async (times = 1) => {
    for (let i = 0; i < times; i++) {
      now.t += 1000 / 60;
      for (const m of live()) {
        const h = m.ctx?.host;
        if (h?.attached && !h.paused) {
          h.attached.step(h.inputs(idle));
          h.attached.drainEvents();
          h.afterStep();
        }
      }
      await flush();
      for (const m of live()) {
        m.ctx?.client?.frame(1000 / 60);
        m.ctx?.client?.push(idle, false);
        m.ctx?.client && m.world!.drainEvents();
      }
    }
  };
  /** Bé bấm 🏠 (rời hẳn). */
  const leave = async (m: M) => {
    m.gone = true;
    m.ctx!.close();
    await flush();
    await tick(3);
  };
  /** Bé mới vào bằng mã → chờ ⏳. */
  const join = async (k: number) => {
    const m = machine(k);
    m.s.join(code);
    await flush();
    await tick(2);
    return m;
  };
  /** Đội trưởng mời (✔ → `addMember`), máy được mời dựng màn. */
  const invite = async (m: M, early = true) => {
    const h = host();
    const sum = h.s.room.members.find((x) => x.seat === m.s.room.me)!.sum!;
    const ok = h.ctx!.host!.addMember(m.s.room.me, seatFromSummary(sum), baseOf(sum), sum);
    await flush();
    if (ok && early) {
      enter(m);
      await flush();
      await tick(12);
    }
    return ok;
  };
  /** Điều mỗi máy nhìn thấy theo chỗ: tên · nghề · còn trong ván · vũ khí. */
  const view = (m: M) =>
    m.world!.heroes.map((h, i) => {
      const p = m.ctx!.info.profiles[i];
      return h.removed ? 'rời' : `${p?.n}/${p?.cls}/${h.weapon}`;
    });
  /** Mọi máy đang ở ván thấy giống chủ phòng, đứng đúng chỗ. */
  const agree = (expected: string[]) => {
    for (const m of live().filter((x) => x.world)) {
      expect(view(m), `máy B${m.k}`).toEqual(expected);
      const hw = hostWorld();
      m.world!.heroes.forEach((h, i) => {
        if (!h.removed) expect(Math.hypot(h.pos.x - hw.heroes[i]!.pos.x, h.pos.y - hw.heroes[i]!.pos.y), `máy B${m.k} chỗ ${i}`).toBeLessThan(12);
      });
      expect(m.ctx!.client?.stats.applyErrors ?? 0, `máy B${m.k}`).toBe(0);
    }
  };
  const label = (k: number) => `B${k}/${CLASSES[k % 3]}/${WEAPON[CLASSES[k % 3]!]}`;
  return { net, all, live, host, hostWorld, enter, tick, leave, join, invite, view, agree, label, machine, sizes, code, clock };
}

beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] }));
afterEach(() => vi.useRealTimers());

describe('G2 · thay chỗ bé đã rời hẳn', () => {
  it('ván 3: một bé rời hẳn, bé mới vào bằng mã, được mời → ngồi đúng chỗ, mọi máy thấy giống nhau, Thẻ Đội chỗ đó về 0', async () => {
    const r = await rig(3);
    await r.tick(10);
    r.host().ctx!.tally.note({ type: 'keyTaken', seat: 1 } as never);
    await r.leave(r.all[1]!);
    const kid = await r.join(4); // B4: Xạ Thủ, khác tên bé cũ
    expect(kid.s.room).toMatchObject({ waiting: true, phase: 'lobby' }); // ⏳
    expect(await r.invite(kid)).toBe(true);
    expect(partyInfoFromSession(kid.s)!.mySeat).toBe(1);
    expect(r.hostWorld().heroes).toHaveLength(3);
    r.agree([r.label(0), r.label(4), r.label(2)]);
    for (const m of r.live()) expect(m.ctx!.tally.stats(1).keys, `máy B${m.k}`).toBe(0);
    for (const m of r.live()) expect(m.ctx!.info.party[1], `máy B${m.k}`).toBe(kid.s.room.me);
  });

  it('ván 6: hai bé rời, hai bé vào — mỗi bé đúng một chỗ trống, không thêm chỗ', async () => {
    const r = await rig(6, { cap: 6 });
    await r.tick(10);
    await r.leave(r.all[2]!);
    await r.leave(r.all[4]!);
    const a = await r.join(7);
    const b = await r.join(8);
    expect(await r.invite(b)).toBe(true);
    expect(await r.invite(a)).toBe(true);
    expect(r.hostWorld().heroes).toHaveLength(6);
    r.agree([r.label(0), r.label(1), r.label(7), r.label(3), r.label(8), r.label(5)]); // bé nào được cấp lại số của ai thì vào chỗ người đó
    expect(Math.max(...r.sizes)).toBeLessThanOrEqual(16_384);
  });

  it('bé cũ quay lại sau khi chỗ đã bị thay: chỗ cũ không đòi lại được, không nhân đôi', async () => {
    const r = await rig(3);
    const old = r.all[1]!;
    const saved = old.store.getItem(SAVED_SEAT_KEY)!;
    await r.leave(old);
    const kid = await r.join(4);
    expect(await r.invite(kid)).toBe(true);
    // Trang cũ còn nút «↩ Về đội». Relay giả cấp mã bí mật theo số ghế, relay thật cấp ngẫu nhiên → đổi mã để giống relay thật.
    old.store.setItem(SAVED_SEAT_KEY, JSON.stringify({ ...JSON.parse(saved), token: 'cu' }));
    const back = r.machine(1, old.store);
    back.s.rejoinSaved();
    await flush();
    expect(back.s.room.phase).not.toBe('started');
    back.s.join(r.code);
    await flush();
    await r.tick(3);
    expect(r.host().ctx!.host!.addMember(back.s.room.me, seatFromSummary(sumOf(1)), baseOf(sumOf(1)), sumOf(1))).toBe(false); // phòng đủ / tổ đủ
    r.agree([r.label(0), r.label(4), r.label(2)]);
  });

  it('phòng có một máy bản cũ: không thay chỗ, không ai lệch ghế (như trước)', async () => {
    const r = await rig(3, { old: [2] });
    await r.leave(r.all[1]!);
    const kid = await r.join(4);
    expect(await r.invite(kid)).toBe(false);
    await r.tick(5);
    expect(kid.s.room).toMatchObject({ waiting: true, phase: 'lobby' });
    r.agree([r.label(0), 'rời', r.label(2)]);
  });

  it('bé mới tải lại trang: «↩ Về đội» về đúng chỗ vừa thay, đúng màn', async () => {
    const r = await rig(3);
    await r.leave(r.all[1]!);
    const kid = await r.join(4);
    expect(await r.invite(kid)).toBe(true);
    const store = kid.store;
    kid.gone = true;
    r.net.all.at(-1)!.drop();
    kid.s.conn.stop();
    await flush();
    await r.tick(3);
    const again = r.machine(4, store);
    expect(again.s.rejoinSaved()).toBe(true);
    await flush();
    await r.tick(3);
    expect(partyInfoFromSession(again.s)!.mySeat).toBe(1);
    r.enter(again);
    await flush();
    await r.tick(20);
    r.agree([r.label(0), r.label(4), r.label(2)]);
  });

  it('thay chỗ rồi đổi chủ phòng: chủ mới giữ đúng bé mới; bé mới cũng làm chủ được', async () => {
    const r = await rig(3);
    await r.leave(r.all[1]!);
    const kid = await r.join(4);
    expect(await r.invite(kid)).toBe(true);
    await r.leave(r.all[0]!); // chủ rời → chỗ 2 (chỗ phòng nhỏ nhất còn lại) hoặc bé mới lên chủ
    await r.tick(20);
    r.agree(['rời', r.label(4), r.label(2)]);
    await r.leave(r.host());
    await r.tick(20);
    expect(r.live()).toHaveLength(1);
    expect(r.live()[0]!.ctx!.isHost).toBe(true);
    expect(r.view(r.live()[0]!).filter((v) => v !== 'rời')).toHaveLength(1);
  });

  it('đổi chủ đúng lúc: chủ rời rồi chủ mới mời — bé mới thay được chỗ của chính chủ cũ (chỗ 0)', async () => {
    const r = await rig(3);
    await r.leave(r.all[0]!);
    await r.tick(20);
    const kid = await r.join(4);
    expect(await r.invite(kid)).toBe(true);
    expect(partyInfoFromSession(kid.s)!.mySeat).toBe(0);
    await r.tick(20);
    r.agree([r.label(4), r.label(1), r.label(2)]);
  });

  it('bé đang rớt mạng lúc thay chỗ: nối lại thì thấy đúng bé mới, không giữ bé cũ', async () => {
    const r = await rig(3);
    const away = r.all[2]!;
    const sock = r.net.all[2]!;
    r.net.down = true;
    sock.drop();
    await flush();
    r.net.down = false; // máy khác vào bình thường; máy này còn chờ hẹn nối lại
    await r.leave(r.all[1]!);
    const kid = await r.join(4);
    expect(await r.invite(kid)).toBe(true);
    await vi.advanceTimersByTimeAsync(5000);
    await flush();
    await r.tick(30);
    expect(away.s.connState).toBe('open');
    r.agree([r.label(0), r.label(4), r.label(2)]);
  });

  it('bé mới vào lúc đang đánh trùm: ván chạy tiếp, mọi máy khớp, máu trùm giống nhau', async () => {
    const r = await rig(3, { level: 'boss:forest' });
    const w = r.hostWorld();
    for (const h of w.heroes) Object.assign(h.pos, { x: w.boss!.pos.x + 60, y: w.boss!.pos.y + 60 });
    await r.tick(200);
    expect(w.boss!.state).not.toBe('dormant');
    await r.leave(r.all[1]!);
    const kid = await r.join(4);
    expect(await r.invite(kid)).toBe(true);
    await r.tick(60);
    r.agree([r.label(0), r.label(4), r.label(2)]);
    expect(kid.world!.boss!.maxHp).toBe(w.boss!.maxHp);
    expect(Math.abs(kid.world!.boss!.hp - w.boss!.hp)).toBeLessThan(w.boss!.maxHp * 0.02);
  });

  it('bé mới vào đúng lúc phòng xoay đang quay (Thành Cổ), bé cũ vốn đứng trên đĩa: ván chạy tiếp, mọi máy khớp', async () => {
    const r = await rig(3, { level: 'gen:gear_citadel:swap2' });
    const w = r.hostWorld();
    for (const e of w.enemies) e.setState('dead', 0);
    const room = (w.mechs.find((m) => m.id === ROTROOM_ID)!.inst as RotRoomInstance).rooms[0]!;
    await r.leave(r.all[1]!);
    const kid = await r.join(4);
    const at = center(room.levers[0]!);
    w.heroes[0]!.pos = { ...at };
    w.heroes[0]!.prev = { ...at };
    w.step(w.heroes.map((_, i) => ({ ...idle, interact: i === 0 })));
    expect(room.turn).not.toBeNull();
    expect(await r.invite(kid)).toBe(true);
    await r.tick(120);
    expect(room.turn).toBeNull();
    r.agree([r.label(0), r.label(4), r.label(2)]);
    for (const m of r.live()) expect((m.world!.mechs.find((x) => x.id === ROTROOM_ID)!.inst as RotRoomInstance).rooms[0]!.rot, `máy B${m.k}`).toBe(room.rot);
  });
});
