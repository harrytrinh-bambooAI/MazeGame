// K-251231-745: đổi chỉ số giữa ván chơi chung (lên cấp / đổi đồ / đổi vũ khí) — host và máy khách phải cùng chỉ số.
// Chạy đúng mã cảnh thật (MazeScene.onLevelUp / refreshStats) trên HostLink + ClientLink qua relay giả.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '@/content';
import { CLASS_KIT_LIVE } from '@/domain/character/classKit';
import { SET_TIER_LIVE } from '@/domain/items/equipment';
import { referenceRarity } from '@/domain/testing/heroes';
import { characterGear, characterStats } from '@/domain/items/equipment';
import { craftItemSpec, isTwoHanded, makeItemRecord, usableByClass } from '@/domain/items/items';
import type { CharacterRecord, ItemRecord } from '@/domain/records';
import { FakeNetwork } from '@/net/fake';
import { LanSession } from '@/net/session';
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

async function rig(rtt = 0) {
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
  const hostWorld = new World(level(), content, { seed: start.seed, party: sums.map(seatFromSummary), classKit: CLASS_KIT_LIVE });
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
  return { players, host, hostWorld, mirror, client, tick, scene, sessions };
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
  return { players, sessions, ctx, worlds, tick, scene, migrate, oldHostBack };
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

// ------------------------------------------------------------------ K-762: chơi chung dùng cùng bảng thưởng bộ đồ như một mình
/** Đủ 5 nghề × mọi bộ nghề: mặc n món đầu (vũ khí 1 tay). */
const setCases = (['guardian', 'ranger', 'mage', 'assassin', 'alchemist'] as const).flatMap((cls) =>
  [...content.sets.values()]
    .filter((set) => set.classAffinity === cls)
    .flatMap((set) => {
      const tpls = [...content.itemTemplates.values()].filter((t) => t.setId === set.id && usableByClass(content, t, cls));
      const picked = set.slots.flatMap((slot) => {
        const t = tpls.find((x) => x.slot === (slot === 'ring2' ? 'ring' : slot) && (slot !== 'weapon' || !isTwoHanded(content, x.id)));
        return t ? [{ slot, t }] : [];
      });
      return [2, 4, picked.length].map((n) => ({ cls, set: set.id, n, picked: picked.slice(0, n) }));
    }),
);

describe('K-762: chỉ số ghế chơi chung = chỉ số chơi một mình', () => {
  it('có đủ 5 nghề', () => expect(new Set(setCases.map((c) => c.cls)).size).toBe(5));
  it.each(setCases)('$cls $set $n món', ({ cls, picked }) => {
    const items = new Map<string, ItemRecord>();
    const equipment: Record<string, string> = {};
    for (const { slot, t } of picked) {
      const spec = craftItemSpec(content, { template: t, level: Math.max(t.minLevel, Math.min(t.maxLevel, 50)), rarity: 'legendary', forClass: cls, variant: content.itemization.defaultVariant[cls] });
      items.set(slot, makeItemRecord(spec, { id: slot, charId: 'x', source: 'CRAFT', now: 0 }));
      equipment[slot] = slot;
    }
    const char = { id: 'x', classId: cls, level: 50, equipment, flags: {}, petId: null } as unknown as CharacterRecord;
    const sum = buildSummary(content, char, items);
    // Đúng các tham số mà cảnh một mình dùng (MazeScene: classKit + setTier).
    expect(sum.stats).toEqual(characterStats(content, { classId: cls, level: 50, equipment, flags: {}, classKit: CLASS_KIT_LIVE, setTier: SET_TIER_LIVE }, items));
    const g = characterGear(content, char, items, SET_TIER_LIVE);
    expect(sum.gear).toEqual({ rangedDamage: g.rangedDamage, skillCost: g.skillCost, elementDamage: g.elementDamage, cdr: g.cdr, manaRegen: g.manaRegen, specials: g.specials.map((x) => ({ id: x.id, value: x.value, cooldownMs: x.cooldownMs })) });
  });
});
