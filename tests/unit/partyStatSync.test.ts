// K-251231-745: đổi chỉ số giữa ván chơi chung (lên cấp / đổi đồ / đổi vũ khí) — host và máy khách phải cùng chỉ số.
// Chạy đúng mã cảnh thật (MazeScene.onLevelUp / refreshStats) trên HostLink + ClientLink qua relay giả.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { CLASS_KIT_LIVE } from '@/domain/character/classKit';
import { referenceRarity } from '@/domain/testing/heroes';
import { craftItemSpec, makeItemRecord } from '@/domain/items/items';
import type { CharacterRecord, ItemRecord } from '@/domain/records';
import { FakeNetwork } from '@/net/fake';
import { LanSession } from '@/net/session';
import { App } from '@/app/App';
import { parseAsciiLevel } from '@/sim/level';
import type { HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { MazeScene } from '@/game/scenes/MazeScene';
import { PartyContext } from '@/party/context';
import { ClientLink, HostLink, partyInfoFromSession } from '@/party/link';
import { baseOf, buildSummary, seatFromBase, seatFromSummary } from '@/party/summary';

vi.hoisted(() => {
  Object.assign(globalThis, { window: { addEventListener: () => {}, removeEventListener: () => {}, matchMedia: () => ({ matches: false, addEventListener: () => {} }), devicePixelRatio: 1, innerWidth: 800, innerHeight: 400, location: { search: '' } }, location: { search: '' }, document: { addEventListener: () => {}, removeEventListener: () => {}, hidden: false, documentElement: { style: {} }, createElement: () => ({ getContext: () => null, style: {} }), querySelector: () => null } });
});

vi.mock('phaser', () => {
  // Cảnh chỉ cần Phaser lúc khai báo lớp: mọi đường dẫn đều là một lớp rỗng.
  const stub = (): unknown => new Proxy(class {}, { get: (t, p) => (p in t ? Reflect.get(t, p) : ((t as unknown as Record<PropertyKey, unknown>)[p] = stub())) });
  const P = stub() as Record<string, unknown>;
  return { default: P, ...Object.fromEntries(['Scene', 'GameObjects', 'Scenes', 'Math', 'Geom', 'Input', 'Display', 'BlendModes', 'Scale', 'Textures', 'Cameras', 'Curves', 'Utils', 'AUTO'].map((k) => [k, P[k]])) };
});

const content = getContent();
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};
const LV = 19;
const ARENA = ['#'.repeat(40), ...Array.from({ length: 14 }, (_, i) => (i === 6 ? '#.....P' + '.'.repeat(26) + '#' : '#' + '.'.repeat(38) + '#')), '#'.repeat(40)];
const level = () => parseAsciiLevel('t', 'forest', LV, ARENA);
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };

type Cls = 'guardian' | 'ranger';
function player(cls: Cls) {
  const items = new Map<string, ItemRecord>();
  const equipment: Record<string, string> = {};
  for (const slot of ['helmet', 'armor', 'pants', 'gloves', 'boots', 'weapon']) {
    const t = content.itemTemplates.get(slot === 'weapon' ? (cls === 'ranger' ? 'mine_bow' : 'mine_sword') : `mine_${slot}`)!;
    const spec = craftItemSpec(content, { template: t, level: LV, rarity: referenceRarity(LV), forClass: cls, variant: content.itemization.defaultVariant[cls] });
    const rec = makeItemRecord(spec, { id: `${cls}-${slot}`, charId: `c-${cls}`, source: 'CRAFT', now: 0 });
    items.set(rec.id, rec);
    equipment[slot] = rec.id;
  }
  const char = { id: `c-${cls}`, classId: cls, gender: 'male', level: LV, equipment, flags: {}, petId: null } as unknown as CharacterRecord;
  return { char, items };
}
type Player = ReturnType<typeof player>;

/** Đổi đồ: thêm +4% tốc vào giày đang mặc (dòng phụ thật của giày). */
function speedBoots(p: Player) {
  const id = (p.char.equipment as Record<string, string>)['boots']!;
  const it = p.items.get(id)!;
  p.items.set(id, { ...it, affixes: [...it.affixes, { stat: 'speed', value: 0.04 }] as ItemRecord['affixes'] });
}
/** Đổi vũ khí: cung → nỏ. */
function crossbow(p: Player) {
  const id = (p.char.equipment as Record<string, string>)['weapon']!;
  const tpl = [...content.itemTemplates.values()].find((t) => t.weaponType === 'crossbow')!;
  p.items.set(id, { ...p.items.get(id)!, templateId: tpl.id });
}

async function rig(rtt = 0, creepLive = false) {
  const net = new FakeNetwork();
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const players = [player('guardian'), player('ranger')];
  const sums = players.map((p) => buildSummary(content, p.char, p.items));
  const hero = (i: number) => ({ cls: players[i]!.char.classId, g: 'm' as const, n: ['Bơ', 'Sữa'][i]!, lv: LV });
  const sessions = players.map((_, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: hero(i), summary: sums[i], pingMs: 1000, graceMs: 20_000 }));
  sessions[0]!.create();
  await flush();
  sessions[1]!.join(sessions[0]!.room.code!);
  await flush();
  sessions[1]!.setReady(true);
  await flush();
  const start = { level: 'gen:forest:s745', lv: LV, seed: 's745', seats: sums.map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const infos = sessions.map((s) => partyInfoFromSession(s)!);
  const hostWorld = new World(level(), content, { seed: start.seed, party: sums.map(seatFromSummary), classKit: CLASS_KIT_LIVE, creepLive });
  const host = new HostLink(sessions[0]!, infos[0]!, [...sums], clock);
  host.attach(hostWorld);
  const mirror = new World(level(), content, { seed: start.seed, party: start.seats.map(seatFromBase), classKit: CLASS_KIT_LIVE });
  const client = new ClientLink(sessions[1]!, infos[1]!, clock);
  client.attach(mirror);
  client.predictSelf = true;
  await flush();
  const q: { at: number; fn: () => void }[] = [];
  if (rtt)
    for (const s of sessions) {
      const orig = s.sendApp.bind(s);
      s.sendApp = ((d, to) => (q.push({ at: now.t + rtt / 2, fn: () => void orig(d, to) }), true)) as typeof s.sendApp;
    }
  const tick = async (mx = 0, n = 1) => {
    for (let k = 0; k < n; k++) {
      for (let i = 0; i < q.length; ) {
        if (q[i]!.at <= now.t) q.splice(i, 1)[0]!.fn();
        else i++;
      }
      await flush();
      now.t += 1000 / 60;
      hostWorld.step(host.inputs(idle));
      hostWorld.drainEvents();
      host.afterStep();
      if (hostWorld.tick % 3 === 0) await flush();
      client.frame(1000 / 60);
      client.push({ ...idle, mx }, false);
    }
  };
  /** Cảnh của một máy: gọi đúng hàm thật của MazeScene. */
  const scene = (seat: 0 | 1) => {
    const p = players[seat]!;
    const s = Object.create(MazeScene.prototype) as Record<string, unknown>;
    s['data_'] = { levelId: 'party:forest:1' }; // K-260101-423: `probeUse` xem loại màn (ván thường)
    Object.assign(s, {
      world: seat === 0 ? hostWorld : mirror,
      app: { content, get character() { return p.char; }, service: { view: () => ({ items: p.items }) } },
      party: { session: sessions[seat], info: infos[seat], host: seat === 0 ? host : null, client: seat === 1 ? client : null },
      fx: { burst: () => {} },
      sfx: { levelUp: () => {} },
      syncAura: () => {},
    });
    return s as unknown as { onLevelUp(): void; refreshStats(): void };
  };
  await tick(0, 90);
  return { net, players, host, hostWorld, mirror, client, tick, scene, sessions };
}

const stats = (w: World, i: number) => {
  const h = w.heroes[i]!;
  return { speed: +h.speed.toFixed(2), atk: h.atk, def: h.def, maxHp: h.maxHp, hp: Math.round(h.hp), maxMana: h.maxMana, weapon: h.weapon, cdK: h.skills.K?.cooldownMs ?? null };
};

async function slide(rtt: number, change: ((p: Player) => void) | null) {
  const r = await rig(rtt);
  if (change) {
    change(r.players[1]!);
    r.scene(1).refreshStats();
    await r.tick(0, 60);
  }
  const me = r.mirror.heroes[1]!;
  await r.tick(1, 100);
  const stop = me.pos.x;
  await r.tick(0, 150);
  return Math.abs(me.pos.x - stop);
}

describe('K-745: chỉ số đổi giữa ván chơi chung', () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ['setInterval', 'setTimeout'] }));
  afterEach(() => void vi.useRealTimers());

  const changes: [string, 'onLevelUp' | 'refreshStats', (p: Player) => void][] = [
    ['khách lên cấp 19→20', 'onLevelUp', (p) => void (p.char.level = 20)],
    ['khách đổi giày +4% tốc', 'refreshStats', speedBoots],
    ['khách đổi cung → nỏ', 'refreshStats', crossbow],
  ];
  it.each(changes)('%s: host nhận đúng chỉ số', async (name, fn, change) => {
    const r = await rig();
    r.hostWorld.heroes[1]!.hp = Math.round(r.hostWorld.heroes[1]!.maxHp * 0.5);
    await r.tick(0, 12);
    const before = stats(r.hostWorld, 1);
    change(r.players[1]!);
    r.scene(1)[fn]();
    const want = stats(r.mirror, 1); // chỉ số máy khách tự tính ngay sau đổi
    await r.tick(0, 60);
    const h = stats(r.hostWorld, 1);
    const c = stats(r.mirror, 1);
    process.stdout.write(`\n[K-745 đo] ${name}\n  trước ${JSON.stringify(before)}\n  khách tính ${JSON.stringify(want)}\n  host  ${JSON.stringify(h)}\n  khách thấy ${JSON.stringify(c)}\n`);
    for (const k of ['speed', 'atk', 'def', 'maxHp', 'hp', 'maxMana', 'weapon', 'cdK'] as const) expect.soft(h[k], k).toBe(want[k]);
    expect.soft(c.weapon, 'khách thấy vũ khí').toBe(want.weapon);
  });

  it('chủ phòng lên cấp: khách thấy gì', async () => {
    const r = await rig();
    r.players[0]!.char.level = 20;
    r.scene(0).onLevelUp();
    await r.tick(0, 30);
    process.stdout.write(`\n[K-745 đo] host lên cấp\n  host ${JSON.stringify(stats(r.hostWorld, 0))}\n  khách thấy ${JSON.stringify(stats(r.mirror, 0))}\n`);
    expect(r.mirror.heroes[0]!.maxHp).toBe(r.hostWorld.heroes[0]!.maxHp);
    expect(r.mirror.heroes[0]!.hp).toBe(r.hostWorld.heroes[0]!.hp);
  });

  it.each([80, 220])('độ trượt khi thả cần, RTT %i ms', async (rtt) => {
    const plain = await slide(rtt, null);
    const boots = await slide(rtt, speedBoots);
    process.stdout.write(`\n[K-745 đo] RTT ${rtt}: không đổi trượt ${plain.toFixed(1)} px · đổi giày +4% trượt ${boots.toFixed(1)} px\n`);
    expect(boots).toBeLessThanOrEqual(6);
  });
});

// ------------------------------------------------------------------ K-756: đổi chủ phòng giữa ván
async function migRig() {
  const net = new FakeNetwork();
  net.hostGraceMs = 2000;
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const players = [player('guardian'), player('ranger'), player('ranger')];
  const sums = players.map((p) => buildSummary(content, p.char, p.items));
  const sessions = players.map((p, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: p.char.classId, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary: sums[i], pingMs: 1000, graceMs: 20_000 }));
  sessions[0]!.create();
  await flush();
  for (const s of sessions.slice(1)) {
    s.join(sessions[0]!.room.code!);
    await flush();
    s.setReady(true);
    await flush();
  }
  const start = { level: 'gen:forest:s756', lv: LV, seed: 's756', seats: sums.map(baseOf) };
  expect(sessions[0]!.start(start)).toBe(true);
  await flush();
  const ctx = sessions.map((s) => {
    const info = partyInfoFromSession(s)!;
    return new PartyContext(s, info, info.party.map((ls) => s.room.members.find((m) => m.seat === ls)?.sum), clock);
  });
  const worlds = ctx.map((c) => {
    const w = new World(level(), content, { seed: start.seed, classKit: CLASS_KIT_LIVE, party: start.seats.map((b, k) => (c.isHost && c.sums[k] ? seatFromSummary(c.sums[k]!) : seatFromBase(b))) });
    if (c.host) c.host.attach(w);
    else c.client!.attach(w);
    return w;
  });
  await flush();
  const tick = async (n = 1) => {
    for (let k = 0; k < n; k++) {
      now.t += 1000 / 60;
      ctx.forEach((c, i) => {
        const h = c.host;
        if (h) {
          if (h.paused) return;
          worlds[i]!.step(h.inputs(idle));
          worlds[i]!.drainEvents();
          h.afterStep();
        } else {
          c.client!.frame(1000 / 60);
          c.client!.push(idle, false);
        }
      });
      await flush();
    }
  };
  const scene = (i: number) => {
    const p = players[i]!;
    const s = Object.create(MazeScene.prototype) as Record<string, unknown>;
    s['data_'] = { levelId: 'party:forest:1' }; // K-260101-423: `probeUse` xem loại màn (ván thường)
    Object.assign(s, {
      world: worlds[i],
      app: { content, get character() { return p.char; }, service: { view: () => ({ items: p.items }) } },
      party: ctx[i],
      fx: { burst: () => {} },
      sfx: { levelUp: () => {} },
      syncAura: () => {},
    });
    return s as unknown as { onLevelUp(): void; refreshStats(): void };
  };
  /** Chủ phòng rớt quá ân hạn → chỗ 1 lên làm chủ. */
  const migrate = async () => {
    net.down = true;
    net.all[0]!.drop();
    await flush();
    await tick(10);
    await vi.advanceTimersByTimeAsync(2100);
    await flush();
    expect(ctx[1]!.isHost).toBe(true);
    return worlds[1]!;
  };
  const oldHostBack = async () => {
    net.down = false;
    for (let i = 0; i < 12; i++) {
      await vi.advanceTimersByTimeAsync(300);
      await tick();
    }
    await tick(40);
    expect(ctx[0]!.isHost).toBe(false);
  };
  await tick(60);
  return { net, players, sessions, ctx, worlds, tick, scene, migrate, oldHostBack };
}

const full = (w: World, i: number) => {
  const h = w.heroes[i]!;
  return { ...stats(w, i), mana: Math.round(h.mana), cd: Object.values(h.skills).map((k) => k!.cooldownMs).join('/') };
};
const KEYS = ['speed', 'atk', 'def', 'maxHp', 'hp', 'maxMana', 'weapon', 'cd'] as const;

describe('K-756: đổi chủ phòng giữa ván giữ chỉ số mới nhất', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it.each([false, true])('lên cấp / đổi đồ trước khi chuyển = %s: chủ mới + khách còn lại + chủ cũ quay lại', async (changed) => {
    const r = await migRig();
    if (changed) {
      for (const i of [0, 1, 2]) {
        r.players[i]!.char.level = 20;
        r.scene(i).onLevelUp();
      }
      speedBoots(r.players[1]!);
      r.scene(1).refreshStats();
      crossbow(r.players[2]!);
      r.scene(2).refreshStats();
      await r.tick(30);
    }
    const old = r.worlds[0]!;
    for (const h of old.heroes) h.hp = Math.round(h.maxHp * 0.5);
    await r.tick(12);
    const before = [0, 1, 2].map((i) => full(old, i));
    const nw = await r.migrate();
    const after = [1, 2].map((i) => full(nw, i));
    await r.oldHostBack();
    const back = full(nw, 0);
    process.stdout.write(`\n[K-756 đo] đổi trước khi chuyển=${changed}\n  chỗ1(chủ mới) trước ${JSON.stringify(before[1])}\n               sau   ${JSON.stringify(after[0])}\n  chỗ2(khách)   trước ${JSON.stringify(before[2])}\n               sau   ${JSON.stringify(after[1])}\n  chỗ0(chủ cũ)  trước ${JSON.stringify(before[0])}\n               về    ${JSON.stringify(back)}\n`);
    for (const k of KEYS) {
      expect.soft(after[0]![k], `chủ mới ${k}`).toBe(before[1]![k]);
      expect.soft(after[1]![k], `khách ${k}`).toBe(before[2]![k]);
    }
    const own = buildSummary(content, r.players[0]!.char, r.players[0]!.items).stats;
    for (const k of ['speed', 'atk', 'def'] as const) expect.soft(Math.round(back[k]), `chủ cũ ${k}`).toBe(Math.round(own[k]!));
    expect.soft(back.maxHp, 'chủ cũ maxHp').toBe(own['hp']);
  });

  it('sau khi chuyển: chào lại không hồi máu; đổi đồ giữ tỉ lệ máu (không hồi đầy)', async () => {
    const r = await migRig();
    r.players[2]!.char.level = 20;
    r.scene(2).onLevelUp();
    await r.tick(30);
    const nw = await r.migrate();
    await r.tick(30);
    nw.heroes[2]!.hp = Math.round(nw.heroes[2]!.maxHp * 0.5); // đặt sau khi sim đã chạy qua dấu an toàn đầu màn
    await r.tick(6);
    const half = nw.heroes[2]!.hp;
    r.sessions[2]!.setHero(r.sessions[2]!.room.members.find((m) => m.seat === r.sessions[2]!.room.me)!.hero!);
    await r.tick(12);
    expect.soft(Math.abs(nw.heroes[2]!.hp - half), 'chào lại').toBeLessThan(10);
    speedBoots(r.players[2]!);
    r.scene(2).refreshStats();
    await r.tick(12);
    expect.soft(nw.heroes[2]!.hp, 'đổi đồ').toBeLessThan(nw.heroes[2]!.maxHp * 0.6);
  });
});

// ------------------------------------------------------------------ K-774 (F2): món chỉ trừ khi chủ phòng xác nhận đã áp
type Item = 'wind_boots' | 'bubble_shield';
const ITEMS: Item[] = ['wind_boots', 'bubble_shield'];
/** Bé ở máy `i` bấm Dùng: đúng đường App.useInMaze + MazeScene.probeUse; trả số lần trừ món. */
async function press(r: Awaited<ReturnType<typeof migRig>>, i: number, id: Item | Item[], times = 1, toast: (m: string) => void = () => {}, during?: () => void) {
  const scene = r.scene(i) as unknown as { probeUse(t: 'speed' | 'shield'): boolean; applyConsumable(u: unknown): void };
  Object.assign(scene, { fx: { burst: () => {} } });
  const ids = Array.isArray(id) ? id : Array.from({ length: times }, () => id);
  const cmd = vi.fn(async (_: string, p: { consumableId: string }) => ({ effect: content.consumables.get(p.consumableId)!.effect, left: 0 }));
  const app = { content, cmd, toast, useProbe: (t: 'speed' | 'shield') => scene.probeUse(t), bus: { emit: (_: string, u: unknown) => scene.applyConsumable(u) } };
  Object.assign((scene as unknown as { app: object }).app, { toast: () => {} });
  let done = 0;
  const all = ids.map((x) => App.prototype.useInMaze.call(app as unknown as App, x).then(() => void done++));
  during?.();
  for (let k = 0; k < 40 && done < ids.length; k++) {
    await r.tick(3);
    await vi.advanceTimersByTimeAsync(100);
  }
  await Promise.all(all);
  await r.tick(12);
  return cmd.mock.calls.length;
}

/** Phòng đã bật vật phẩm (cảnh thật bật buffDrops ở mọi màn) → khách thấy `wb`. */
async function itemRig() {
  const r = await migRig();
  r.worlds[0]!.heroes.forEach((h) => (h.buffLive = true));
  await r.tick(12);
  return r;
}
/** Máy chủ 0.9.6: bỏ tin `m: 2`, `m: 3`, ảnh không có `wb`. */
function asOld(w: World) {
  w.useBoots = () => false;
  w.useShield = () => false;
  w.heroes.forEach((h) => (h.buffLive = false));
}
const has = (w: World, id: Item) => (id === 'wind_boots' ? (w.heroes[2]!.boots?.until ?? 0) > w.time : w.heroes[2]!.gearShieldUntil - w.time > 10_000);

describe('K-774: khách dùng món, chỉ trừ khi chủ phòng đã áp', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it.each(ITEMS)('%s: chủ phòng cùng bản áp → trừ đúng 1', async (id) => {
    const r = await itemRig();
    expect(await press(r, 2, id)).toBe(1);
    expect(has(r.worlds[0]!, id)).toBe(true);
  });

  it.each(ITEMS)('%s: chủ 0.9.7 rời, máy 0.9.6 lên thay → không mất món', async (id) => {
    const r = await itemRig();
    const nw = await r.migrate();
    asOld(nw);
    await r.tick(30);
    expect(r.worlds[2]!.heroes[2]!.boots, 'khách còn giữ `wb` của chủ cũ').not.toBeNull();
    expect(await press(r, 2, id)).toBe(0);
  });

  it.each(ITEMS)('%s: ngã ở máy chủ trước khi tin tới → không mất món', async (id) => {
    const r = await itemRig();
    r.worlds[0]!.heroes[2]!.state = 'down';
    r.worlds[0]!.heroes[2]!.downedUntil = 1e12;
    r.worlds[2]!.useBoots = () => true; // khách chưa thấy mình ngã
    r.worlds[2]!.useShield = () => true;
    expect(await press(r, 2, id)).toBe(0);
  });

  it('bấm hai lần liền khi đang chờ → chỉ trừ 1', async () => {
    const r = await itemRig();
    expect(await press(r, 2, 'wind_boots', 2)).toBe(1);
  });

  // K-796 (M3): đang chờ thì không báo gì — lần đầu vẫn sắp thành công.
  it.each([
    ['bấm lại cùng món', ['wind_boots', 'wind_boots'], 1],
    // K-260101-418: hai món khác nhau cùng lúc thì món nào cũng chạy, mỗi món trừ đúng một (trước là 1).
    ['bấm món kia', ['wind_boots', 'bubble_shield'], 2],
  ] as [string, Item[], number][])('%s trong lúc chờ → không có câu báo "chưa cần"', async (_n, ids, used) => {
    const r = await itemRig();
    const toast = vi.fn();
    expect(await press(r, 2, ids, 1, toast)).toBe(used);
    for (const id of ids) expect(has(r.worlds[0]!, id), `${id} có tác dụng ở máy chủ`).toBe(true);
    expect(toast.mock.calls.flat().join(' ')).not.toMatch(/Chưa/);
  });

  it('rời ván lúc đang chờ → không trừ, không báo', async () => {
    const r = await itemRig();
    const toast = vi.fn();
    expect(await press(r, 2, 'bubble_shield', 1, toast, () => r.ctx[2]!.client!.close())).toBe(0);
    expect(toast).not.toHaveBeenCalled();
  });

  it('chủ phòng không trả lời (quá hạn) → vẫn báo để dành', async () => {
    const r = await itemRig();
    r.worlds[0]!.useBoots = () => false;
    const toast = vi.fn();
    expect(await press(r, 2, 'wind_boots', 1, toast)).toBe(0);
    expect(toast).toHaveBeenCalledTimes(1);
  });

  it('khiên bộ đồ / khiên nhặt trên map bật lúc đang chờ không tính là chủ phòng đã áp món', async () => {
    for (const source of ['gear', 'map'] as const) {
      const r = await itemRig();
      const w = r.worlds[0]!;
      w.useShield = () => {
        const h = w.heroes[2]!;
        if (source === 'map') w.applyBuff(h, 'shield');
        else Object.assign(h, { gearShield: 10, gearShieldUntil: w.time + content.combat.gear.shieldMs });
        return false;
      };
      expect(await press(r, 2, 'bubble_shield'), source).toBe(0);
    }
  });
});

// ------------------------------------------------------------------ K-774 (F4): bé mới nhận lại đúng số ghế
describe('K-774: bé mới vào trùng số ghế của bé đã rời hẳn', () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ['setInterval', 'setTimeout'] }));
  afterEach(() => void vi.useRealTimers());

  it('tóm tắt của bé mới không đè lên chỗ của bé đã rời', async () => {
    const r = await rig();
    const code = r.sessions[0]!.room.code!;
    const ls = r.sessions[1]!.room.me;
    r.sessions[1]!.leave();
    await flush();
    await r.tick(0, 6);
    expect(r.hostWorld.heroes[1]!.removed).toBe(true);
    const before = { p: { ...r.host.info.profiles[1]! }, s: stats(r.hostWorld, 1) };
    const p = player('guardian');
    const s = new LanSession({ url: 'ws://x/lan', WebSocketCtor: r.net.WebSocketCtor, hero: { cls: 'guardian', g: 'm', n: 'Moi', lv: 30 }, summary: buildSummary(content, p.char, p.items), pingMs: 1000, graceMs: 20_000 });
    s.join(code);
    await flush();
    await r.tick(0, 6);
    expect(s.room.me, 'bé mới nhận lại đúng số ghế').toBe(ls);
    expect(r.host.info.profiles[1]).toEqual(before.p);
    expect(stats(r.hostWorld, 1)).toEqual(before.s);
  });
});

// ------------------------------------------------------------------ K-796 (M1): Thẻ Đội sau khi đổi chủ phòng
describe('K-796: Thẻ Đội sau khi đổi chủ phòng', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('bé Kem rời hẳn, bé mới trùng số ghế, chủ phòng rời → chủ mới vẫn hiện Kem', async () => {
    const r = await migRig();
    const code = r.sessions[0]!.room.code!;
    const ls = r.sessions[2]!.room.me;
    const kem = { ...r.ctx[1]!.info.profiles[2]! };
    r.sessions[2]!.leave();
    await flush();
    await r.tick(12);
    const p = player('guardian');
    const s = new LanSession({ url: 'ws://x/lan', WebSocketCtor: r.net.WebSocketCtor, hero: { cls: 'guardian', g: 'm', n: 'Moi', lv: 30 }, summary: buildSummary(content, p.char, p.items), pingMs: 1000, graceMs: 20_000 });
    s.join(code);
    await flush();
    await r.tick(12);
    expect(s.room.me, 'bé mới nhận lại đúng số ghế').toBe(ls);
    await r.migrate();
    expect(r.ctx[1]!.info.profiles[2]).toEqual(kem);
  });

  it('bé đang mất sóng (chưa rời hẳn) lúc đổi chủ → vẫn lấy cấp mới nhất của bé', async () => {
    const r = await migRig();
    r.players[2]!.char.level = 20;
    const me = r.sessions[2]!.room.members.find((m) => m.seat === r.sessions[2]!.room.me)!;
    r.sessions[2]!.setHero({ ...me.hero!, lv: 20 });
    await r.tick(12);
    r.net.all[2]!.drop();
    r.net.down = true;
    await flush();
    await r.tick(12);
    expect(r.worlds[0]!.heroes[2]!.removed).toBe(true);
    await r.migrate();
    expect(r.ctx[1]!.info.profiles[2]).toMatchObject({ n: 'Kem', lv: 20 });
  });
});

// ------------------------------------------------------------------ K-774 (F3): đổi tóm tắt giữa ván vẫn chịu trần khiên bộ đồ như lúc vào phòng
describe('K-774: trần khiên bộ đồ khi áp tóm tắt giữa ván', () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ['setInterval', 'setTimeout'] }));
  afterEach(() => void vi.useRealTimers());

  it('khiên 50% trong tóm tắt mới bị kẹp còn gearShieldMax', async () => {
    const r = await rig(0, true); // cảnh thật bật creepLive: trần chỉ áp ở màn có quái theo cấp
    expect(r.hostWorld.creep).not.toBeNull();
    const me = r.sessions[1]!.room.members.find((m) => m.seat === r.sessions[1]!.room.me)!;
    const sum = buildSummary(content, r.players[1]!.char, r.players[1]!.items);
    r.sessions[1]!.setHero(me.hero!, { ...sum, gear: { ...sum.gear, specials: [{ id: 'periodic_shield', value: 0.5, cooldownMs: 8000 }] } });
    await r.tick(0, 12);
    expect(r.hostWorld.heroes[1]!.gearShieldPct).toBe(content.combat.liveRules.gearShieldMax);
  });
});

// ------------------------------------------------------------------ K-774 (F6): luật đúng trong mã nhưng trước đây chưa có test giữ
describe('K-774: chỉ số giữa ván (các đột biến từng lọt)', () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ['setInterval', 'setTimeout'] }));
  afterEach(() => void vi.useRealTimers());

  it('đang ngã rồi lên cấp: chỉ số đổi nhưng vẫn ngã, không được hồi máu', async () => {
    const r = await rig();
    const h = r.hostWorld.heroes[1]!;
    Object.assign(h, { state: 'down', hp: 0, downedUntil: 1e12 });
    const maxHp = h.maxHp;
    r.players[1]!.char.level = 20;
    r.scene(1).onLevelUp();
    await r.tick(0, 30);
    expect(h.maxHp).toBeGreaterThan(maxHp);
    expect([h.state, h.hp]).toEqual(['down', 0]);
  });

  it('lên cấp rồi đổi đồ: lần đổi đồ không hồi đầy máu lần nữa', async () => {
    const r = await rig();
    r.players[1]!.char.level = 20;
    r.scene(1).onLevelUp();
    await r.tick(0, 30);
    const h = r.hostWorld.heroes[1]!;
    h.hp = Math.round(h.maxHp * 0.5);
    speedBoots(r.players[1]!);
    r.scene(1).refreshStats();
    await r.tick(0, 30);
    expect(h.hp).toBeLessThan(h.maxHp * 0.6);
  });

  it('đổi đồ: chỉ số phụ và chí mạng / hồi máu của nghề tới được chủ phòng', async () => {
    const r = await rig();
    const me = r.sessions[1]!.room.members.find((m) => m.seat === r.sessions[1]!.room.me)!;
    const sum = buildSummary(content, r.players[1]!.char, r.players[1]!.items);
    r.sessions[1]!.setHero(me.hero!, { ...sum, gear: { ...sum.gear, manaRegen: sum.gear.manaRegen + 1 }, kit: { ...sum.kit!, critRate: 0.17, hpRegenPct: 0.01 } });
    const h = r.hostWorld.heroes[1]!;
    const regen = h.manaRegen;
    await r.tick(0, 12);
    expect(h.manaRegen).toBeCloseTo(regen + 1, 6);
    expect([h.critRate, h.hpRegenPct]).toEqual([0.17, 0.01]);
  });

  it('đổi chủ phòng: máu / mana đang cao hơn trần mới thì kẹp xuống', async () => {
    const r = await migRig();
    Object.assign(r.worlds[0]!.heroes[2]!, { maxHp: 99999, hp: 99999, maxMana: 9999, mana: 9999 });
    await r.tick(12);
    expect(r.worlds[2]!.heroes[2]!.hp, 'khách đã thấy số cao').toBe(99999);
    const h = (await r.migrate()).heroes[2]!;
    expect(h.maxHp).toBeLessThan(99999);
    expect([h.hp <= h.maxHp, h.mana <= h.maxMana]).toEqual([true, true]);
  });

  it('khách chưa thấy `wb` của chủ phòng: từ chối ngay, không gửi tin, không trừ món', async () => {
    const r = await migRig(); // chưa bật buffDrops → ảnh không có `wb`
    const send = vi.spyOn(r.sessions[2]!, 'sendApp');
    const scene = r.scene(2) as unknown as { probeUse(t: 'speed' | 'shield'): unknown };
    expect([scene.probeUse('speed'), scene.probeUse('shield')]).toEqual([false, false]);
    expect(send).not.toHaveBeenCalled();
  });
});
