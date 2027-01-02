// K-260101-308 · #55c «Pet đi nhặt» (US-103-PET-DI-NHAT, PD-1120..1123; TC-103P-*). Pet chỉ nhặt vật bổ trợ K-393, cờ `petPickup`.
import { getContent } from '@/content';
import { characterStats } from '@/domain/items/equipment';
import { BUFF_IDS, BUFFS } from './buffs';
import { TILE } from './grid';
import { parseAsciiLevel } from './level';
import { NetEncoder, NetMirror, emptyFrame, mergeSnap } from './netSnapshot';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World, type PartySeat, type WorldOptions } from './world';

const content = getContent();
const W = 23;
const room = (extra: Record<string, string> = {}) =>
  Array.from({ length: 15 }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === 14 ? '#' : x === 11 && y === 7 ? 'P' : (extra[`${x},${y}`] ?? '.'))).join(''));
const stats = characterStats(content, { classId: 'guardian', level: 10, equipment: {}, flags: {}, classKit: false }, new Map());
const PETS = content.pets.pets.map((p) => p.id);
/** `World.step` luôn đi đúng một nhịp cố định. */
const DT = STEP_MS;

const mk = (opts: Partial<WorldOptions> = {}, rows = room()) => new World(parseAsciiLevel('t', 'forest', 1, rows), content, { seed: 'pp', heroStats: stats, petId: 'drone', petPickup: true, ...opts });
const party = (n: number, opts: Partial<WorldOptions> = {}) =>
  mk({ party: Array.from({ length: n }, (_, i): PartySeat => ({ stats, petId: PETS[i % PETS.length]! })), ...opts });
const put = (w: World, seat: number, x: number, y: number) => {
  const h = w.heroes[seat]!;
  h.pos = { x, y };
  h.prev = { x, y };
};
const idle = (w: World) => (w.heroes.length > 1 ? w.heroes.map(() => ({ ...NO_INPUT })) : NO_INPUT);
/** Chạy `ms`, trả sự kiện theo loại. */
const run = (w: World, ms: number) => {
  const out: SimEvent[] = [];
  for (let t = 0; t < ms; t += DT) {
    w.step(idle(w));
    out.push(...w.drainEvents());
  }
  return out;
};
const taken = (ev: SimEvent[]) => ev.filter((e) => e.type === 'buffTaken') as Extract<SimEvent, { type: 'buffTaken' }>[];
const drop = (w: World, x: number, y: number, kind: (typeof BUFF_IDS)[number] = 'speed', id = w.buffDrops.length + 1) => void w.buffDrops.push({ id, kind, x, y });
/** Đặt vật cách chủ `tiles` ô theo hướng (dx, dy). */
const near = (w: World, tiles: number, dx = 1, dy = 0, seat = 0) => drop(w, w.heroes[seat]!.pos.x + dx * tiles * TILE, w.heroes[seat]!.pos.y + dy * tiles * TILE);
const pet = (w: World, i = 0) => w.pets[i]!;
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const settled = (w: World) => (run(w, 2000), w);

describe('US-103P-1 · nhặt', () => {
  it.each(PETS)('AC-103P-1-1 · %s: vật cách chủ 1, 2, 3 ô (bốn hướng) được nhặt trong 3 s (rùa 5 s)', (id) => {
    for (const tiles of [1, 2, 3])
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const w = settled(mk({ petId: id }));
        near(w, tiles, dx, dy);
        const ev = run(w, id === 'turtle' ? 5000 : 3000);
        expect([tiles, dx, dy, w.buffDrops.length]).toEqual([tiles, dx, dy, 0]);
        expect(taken(ev)).toMatchObject([{ seat: 0, kind: 'speed' }]);
      }
  });

  it('AC-103P-1-2 · vật cách chủ 3,1 hoặc 5 ô: pet không đi tới', () => {
    for (const tiles of [3.1, 5])
      for (const id of PETS) {
        const w = settled(mk({ petId: id }));
        const before = { ...pet(w).pos };
        near(w, tiles);
        run(w, 4000);
        expect(w.buffDrops).toHaveLength(1);
        expect(dist(pet(w).pos, before)).toBeLessThan(8);
      }
  });

  it.each(BUFF_IDS)('AC-103P-1-3 · %s: chủ pet nhận đúng hiệu lực như tự chạm, làm mới hạn, không chồng', (kind) => {
    const w = settled(mk());
    const h = w.hero;
    if (BUFFS[kind].durationMs > 0) h.buffUntil[kind] = w.time + 100;
    h.cooldownUntil = { K: w.time + 60_000 };
    drop(w, h.pos.x + 2 * TILE, h.pos.y, kind);
    let at = 0;
    for (let t = 0; t < 3000 && w.buffDrops.length; t += DT) {
      w.step(NO_INPUT);
      at = w.time;
    }
    expect(w.buffDrops).toHaveLength(0);
    if (BUFFS[kind].durationMs > 0) expect(h.buffUntil[kind]).toBe(at + BUFFS[kind].durationMs);
    if (kind === 'cdReset') expect(h.cooldownUntil).toEqual({});
    if (kind === 'shield') expect(h.gearShield).toBe(Math.max(1, Math.round(h.maxHp * BUFFS.shield.amount)));
    expect(taken(w.drainEvents())).toMatchObject([{ seat: 0, kind }]);
  });

  it('AC-103P-1-4 · chìa, thùng vật tư, rương, manh mối, đèn, gương ở cạnh pet: không nhặt, không mở, không đụng', () => {
    const w = settled(mk());
    const tx = Math.floor(pet(w).pos.x / TILE) + 2;
    const ty = Math.floor(pet(w).pos.y / TILE);
    const at = (id: string, kind: string) => ({ id, kind, tx, ty, data: {} }) as never;
    w.keysOnGround.push(at('k1', 'key'));
    w.chests.push({ spawn: at('c1', 'chest'), opened: false, hidden: false });
    w.supplies.push(at('s1', 'supply'));
    w.questObjects.push(at('q1', 'clue'), at('l1', 'lamp'), at('m1', 'mirror'));
    const before = { keys: w.hero.keys, onGround: w.keysOnGround.length, opened: w.chests.map((c) => c.opened), done: [...w.questDone], supplies: w.supplies.length, objects: w.questObjects.length, pos: { ...pet(w).pos } };
    const ev = run(w, 4000);
    expect({ keys: w.hero.keys, onGround: w.keysOnGround.length, opened: w.chests.map((c) => c.opened), done: [...w.questDone], supplies: w.supplies.length, objects: w.questObjects.length }).toMatchObject({ keys: before.keys, onGround: before.onGround, opened: before.opened, done: before.done, supplies: before.supplies, objects: before.objects });
    expect(dist(pet(w).pos, before.pos)).toBeLessThan(8);
    expect(taken(ev)).toHaveLength(0);
  });

  it('AC-103P-1-5 · nhiều vật: gần pet nhất trước, mỗi lần một; bé nhặt mất vật pet đang nhắm thì sang vật kế', () => {
    const w = settled(mk({ petId: 'fox' }));
    const p = pet(w).pos;
    drop(w, p.x + 2.4 * TILE, p.y, 'speed', 1);
    drop(w, p.x - 1.2 * TILE, p.y, 'damage', 2);
    drop(w, p.x + 1.8 * TILE, p.y, 'lantern', 3);
    expect(taken(run(w, 6000)).map((e) => e.id)).toEqual([2, 3, 1]);
    const w2 = settled(mk({ petId: 'fox' }));
    const q = pet(w2).pos;
    drop(w2, q.x + 1.5 * TILE, q.y, 'speed', 1);
    drop(w2, q.x - 2 * TILE, q.y, 'damage', 2);
    w2.step(NO_INPUT);
    w2.buffDrops.splice(0, 1); // bé vừa chạm mất
    expect(taken(run(w2, 4000)).map((e) => e.id)).toEqual([2]);
  });

  it('AC-103P-1-6 · chủ chạy ra xa quá 6 ô: pet bỏ vật, bắt kịp chủ', () => {
    for (const id of PETS) {
      const w = settled(mk({ petId: id }));
      near(w, 3, -1);
      w.step(NO_INPUT);
      put(w, 0, w.hero.pos.x + 8 * TILE, w.hero.pos.y);
      run(w, 5000);
      expect(w.buffDrops).toHaveLength(1);
      expect(dist(pet(w).pos, w.hero.pos)).toBeLessThan(3 * TILE);
    }
  });

  it('AC-103P-1-6 · vật sau tường: cáo, rùa không lao vào tường (bay thì nhặt được)', () => {
    const wall = room(Object.fromEntries([5, 6, 7, 8, 9].map((y) => [`13,${y}`, '#'])));
    for (const id of ['fox', 'turtle', 'drone']) {
      const w = settled(mk({ petId: id }, wall));
      near(w, 3); // ô x = 14, sau bức tường x = 13
      run(w, 4000);
      expect([id, w.buffDrops.length]).toEqual([id, id === 'drone' ? 0 : 1]);
      expect(w.grid.isSolid(Math.floor(pet(w).pos.x / TILE), Math.floor(pet(w).pos.y / TILE))).toBe(false);
      if (id !== 'drone') expect(dist(pet(w).pos, w.hero.pos)).toBeLessThan(2 * TILE);
    }
  });

  it('AC-103P-1-7 · chủ đang ngã: không nhặt; đứng dậy thì nhặt', () => {
    const w = settled(party(2));
    put(w, 1, 2 * TILE, 2 * TILE);
    run(w, 2000);
    near(w, 1.5);
    (w as unknown as { downHero(h: unknown, now: number): void }).downHero(w.heroes[0], w.time);
    run(w, 3000);
    expect(w.buffDrops).toHaveLength(1);
    w.heroes[0]!.hp = w.heroes[0]!.maxHp;
    w.heroes[0]!.setState('idle', w.time);
    expect(taken(run(w, 3000))).toMatchObject([{ seat: 0 }]);
  });

  it('AC-103P-1-8 · báo bí mật và tia hỗ trợ giữ nguyên nhịp, sát thương; nhặt xảy ra song song', () => {
    const rows = room({ '11,5': 'W', '8,7': 'C' });
    const go = (petPickup: boolean) => {
      const w = mk({ petPickup }, rows);
      (w as unknown as { enemyDrive: () => boolean }).enemyDrive = () => true; // quái đứng yên, không đánh
      const e = w.enemies[0]!;
      e.aggro = true;
      e.hp = e.maxHp = 1e6;
      drop(w, w.hero.pos.x + 2 * TILE, w.hero.pos.y);
      const beams: number[] = [];
      const alerts: number[] = [];
      for (let t = 0; t < 8000; t += DT) {
        w.step(NO_INPUT);
        for (const ev of w.drainEvents()) (ev.type === 'petBeam' ? beams : ev.type === 'petAlert' ? alerts : []).push(w.time);
      }
      return { beams, alerts, lost: e.maxHp - e.hp, left: w.buffDrops.length };
    };
    const off = go(false);
    const on = go(true);
    expect(off.beams.length).toBeGreaterThan(2);
    expect([on.beams, on.alerts, on.lost]).toEqual([off.beams, off.alerts, off.lost]);
    expect([off.left, on.left]).toEqual([1, 0]);
  });
});

describe('US-103P-2 · an toàn, cùng bạn, rớt mạng', () => {
  it('AC-103P-2-1 · cờ tắt (mặc định): pet không nhặt, đi y như không có vật', () => {
    const go = (withDrop: boolean) => {
      const w = settled(mk({ petPickup: false }));
      if (withDrop) near(w, 1.5);
      const path: number[] = [];
      for (let t = 0; t < 3000; t += DT) {
        w.step(NO_INPUT);
        path.push(pet(w).pos.x, pet(w).pos.y);
      }
      return { path, left: w.buffDrops.length };
    };
    expect(go(true).path).toEqual(go(false).path);
    expect(go(true).left).toBe(1);
    const w = new World(parseAsciiLevel('t', 'forest', 1, room()), content, { seed: 'pp', heroStats: stats, petId: 'drone' });
    expect(w.petPickup).toBe(false);
  });

  it('AC-103P-2-2 · cùng hạt giống, cùng thao tác: kết quả giống nhau; nhặt không rút thêm số ngẫu nhiên', () => {
    const go = (petPickup: boolean) => {
      const w = settled(mk({ petPickup, buffDrops: true }));
      near(w, 2);
      near(w, 2.5, -1);
      run(w, 5000);
      const r = w as unknown as { rng: { next(): number }; buffRng: { next(): number } };
      return { pet: pet(w).pos, until: w.hero.buffUntil, rng: [r.rng.next(), r.buffRng.next()] };
    };
    expect(go(true)).toEqual(go(true));
    expect(go(true).rng).toEqual(go(false).rng);
  });

  it('AC-103P-2-3 · vật gần bé B hơn chủ pet A: pet A không lấy; B chạm vẫn nhặt; B đang ngã thì không tính', () => {
    const setup = () => {
      const w = party(2);
      put(w, 0, 8 * TILE, 7 * TILE);
      put(w, 1, 13 * TILE, 7 * TILE);
      w.pets.splice(1, 1); // chỉ bé A có pet
      settled(w);
      drop(w, 10.8 * TILE, 7 * TILE); // cách A 2,8 ô, cách B 2,2 ô
      return w;
    };
    const w = setup();
    run(w, 4000);
    expect(w.buffDrops).toHaveLength(1);
    put(w, 1, w.buffDrops[0]!.x, w.buffDrops[0]!.y);
    expect(taken(run(w, DT))).toMatchObject([{ seat: 1 }]);
    const w2 = setup();
    (w2 as unknown as { downHero(h: unknown, now: number): void }).downHero(w2.heroes[1], w2.time);
    expect(taken(run(w2, 4000))).toMatchObject([{ seat: 0 }]);
  });

  it('AC-103P-2-3 · 6 bé, nhiều vật: mỗi vật một lần nhận, người nhận là bé gần vật nhất', () => {
    const w = party(6, { party6: true, partyCap: 6 });
    for (let i = 0; i < 6; i++) put(w, i, (3 + (i % 3) * 7) * TILE, (4 + Math.floor(i / 3) * 6) * TILE);
    settled(w);
    const where = new Map<number, number>();
    for (let k = 0; k < 24; k++) {
      const x = (2 + ((k * 7) % 19)) * TILE;
      const y = (2 + ((k * 5) % 11)) * TILE;
      drop(w, x, y, 'speed', k + 1);
      const d = w.heroes.map((h) => dist(h.pos, { x, y }));
      where.set(k + 1, d.indexOf(Math.min(...d)));
    }
    const ev = taken(run(w, 60_000));
    expect(ev.length + w.buffDrops.length).toBe(24);
    expect(new Set(ev.map((e) => e.id)).size).toBe(ev.length);
    expect(ev.length).toBeGreaterThan(5);
    for (const e of ev) expect([e.id, e.seat]).toEqual([e.id, where.get(e.id)]);
  });

  it('AC-103P-2-4 · hai pet cùng nhắm một vật cách đều hai chủ: đúng một pet nhặt, theo thứ tự ghế', () => {
    for (const swap of [false, true]) {
      const w = party(2, { party: [{ stats, petId: 'drone' }, { stats, petId: 'drone' }] });
      put(w, 0, (swap ? 13 : 9) * TILE, 7 * TILE);
      put(w, 1, (swap ? 9 : 13) * TILE, 7 * TILE);
      for (const p of w.pets) p.pos = { ...w.heroes[p.ownerSeat]!.pos };
      drop(w, 11 * TILE, 7 * TILE);
      const ev = taken(run(w, 3000));
      expect(ev).toMatchObject([{ seat: 0 }]);
      expect(w.heroes[1]!.buffOn('speed', w.time)).toBe(false);
    }
  });

  it('AC-103P-2-6 · bé mất mạng hoặc rời hẳn: pet không nhặt; nối lại thì nhặt tiếp', () => {
    const w = party(2);
    put(w, 1, 2 * TILE, 2 * TILE);
    settled(w);
    near(w, 2);
    w.removeSeat(0);
    run(w, 3000);
    expect(w.buffDrops).toHaveLength(1);
    w.rejoinSeat(0);
    put(w, 0, w.buffDrops[0]!.x - 2 * TILE, w.buffDrops[0]!.y);
    expect(taken(run(w, 3000))).toMatchObject([{ seat: 0 }]);
    near(w, 2);
    w.retireSeat(0);
    expect(taken(run(w, 3000))).toHaveLength(0);
  });

  it('AC-103P-2-5, 2-7 · ảnh mạng: chủ phòng quyết, khách thấy vật mất và hạn buff đúng bé; không thêm trường, mỗi tin dưới 16 KB', () => {
    const host = party(3, { buffDrops: true });
    const guest = party(3, { buffDrops: true, petPickup: false }); // máy khách không bật cờ vẫn phản chiếu đúng
    const plain = party(3, { buffDrops: true, petPickup: false });
    const enc = new NetEncoder(host);
    const mirror = new NetMirror(guest);
    const apply = (snap: unknown) => {
      const f = mergeSnap(emptyFrame(), snap as Record<string, unknown>);
      mirror.apply(f, null, 0, f.t);
    };
    for (const w of [host, plain]) put(w, 1, 4 * TILE, 3 * TILE), put(w, 2, 18 * TILE, 11 * TILE), settled(w), near(w, 2);
    apply(enc.full());
    expect(guest.buffDrops).toHaveLength(1);
    let ev: SimEvent[] = [];
    for (let t = 0; t < 3000 && !taken(ev).length; t += DT) ev = run(host, DT);
    const full = enc.full();
    expect(new TextEncoder().encode(JSON.stringify(full)).length).toBeLessThan(16 * 1024);
    const keys = Object.keys(new NetEncoder(plain).full());
    expect(Object.keys(full).filter((k) => !keys.includes(k))).toEqual([]);
    apply(full);
    expect(guest.buffDrops).toHaveLength(0);
    expect(guest.heroes.map((h) => h.buffOn('speed', guest.time))).toEqual([true, false, false]);
    expect(guest.pets[0]!.pos.x).toBeCloseTo(host.pets[0]!.pos.x, -1);
  });

  it('AC-103P-2-7 · đổi chủ phòng: chủ mới theo cờ của máy mình (bật thì nhặt tiếp, tắt thì pet ngừng nhặt, không mất đồ)', () => {
    for (const on of [true, false]) {
      const host = mk({ buffDrops: true });
      const next = mk({ buffDrops: true, petPickup: on });
      settled(host);
      near(host, 2);
      const f = mergeSnap(emptyFrame(), new NetEncoder(host).full() as unknown as Record<string, unknown>);
      new NetMirror(next).apply(f, null, 0, f.t);
      const got = taken(run(next, 3000)).length;
      expect([got, next.buffDrops.length]).toEqual(on ? [1, 0] : [0, 1]);
    }
  });
});
