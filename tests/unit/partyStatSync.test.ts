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
import { parseAsciiLevel } from '@/sim/level';
import type { HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { MazeScene } from '@/game/scenes/MazeScene';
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
