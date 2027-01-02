// K-260101-46 (AC-101-2-5): bé vào GIỮA ván phải thấy đúng trạng thái cơ chế mê cung như chủ phòng (mã thật HostLink + ClientLink, relay giả).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildContent, RAW_CONTENT } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { FakeNetwork } from '@/net/fake';
import { SeatSummary } from '@/net/protocol';
import { LanSession } from '@/net/session';
import { buildPartyWorld, ClientLink, HostLink, partyInfoFromSession } from '@/party/link';
import { baseOf, seatFromBase, seatFromSummary } from '@/party/summary';
import { Grid, Tile, TILE } from '@/sim/grid';
import { resolveLevel } from '@/sim/resolveLevel';
import { REGION_MAZE_PARAMS } from '@/sim/maze/params';
import type { HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { emptyFrame, mergeSnap, NetMirror, promoteMirror } from '@/sim/netSnapshot';

const content = buildContent(RAW_CONTENT);
const LV = 10;
const CLASSES = ['guardian', 'mage', 'mage'] as const;
const idle: HeroInput = { mx: 0, my: 0, attack: false, interact: false };
const flush = async () => {
  for (let i = 0; i < 25; i++) await Promise.resolve();
};

async function rig(LEVEL: string, seed: string) {
  const net = new FakeNetwork();
  const now = { t: 1000 };
  const clock = { now: () => now.t };
  const sums = CLASSES.map((cls, i) => SeatSummary.parse({ stats: referenceHeroStats(content, cls, LV), weapon: i ? 'wand' : 'sword', shield: !i, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 }));
  const ss = sums.map((summary, i) => new LanSession({ url: 'ws://x/lan', WebSocketCtor: net.WebSocketCtor, hero: { cls: CLASSES[i]!, g: 'm', n: ['Bơ', 'Sữa', 'Kem'][i]!, lv: LV }, summary, pingMs: 1000, graceMs: 20_000 }));
  ss[0]!.create();
  await flush();
  ss[1]!.join(ss[0]!.room.code!);
  await flush();
  ss[1]!.setReady(true);
  await flush();
  const start = { level: LEVEL, lv: LV, seed, seats: [sums[0]!, sums[1]!].map(baseOf) };
  expect(ss[0]!.start(start)).toBe(true);
  await flush();
  const level = () => resolveLevel(content, LEVEL, LV, undefined, 2).level;
  const opts = { seed, creepLive: true, classKit: true, buffDrops: true };
  const hw = new World(level(), content, { ...opts, party: [sums[0]!, sums[1]!].map(seatFromSummary) });
  const host = new HostLink(ss[0]!, partyInfoFromSession(ss[0]!)!, [sums[0], sums[1]], clock);
  host.attach(hw);
  const clients: { link: ClientLink; w: World }[] = [];
  const client = (i: number) => {
    const info = partyInfoFromSession(ss[i]!)!;
    const link = new ClientLink(ss[i]!, info, clock);
    const w = buildPartyWorld(level(), content, { ...opts, party: info.start.seats.map(seatFromBase) }, info.baseN, (x) => link.attach(x));
    clients.push({ link, w });
    return w;
  };
  client(1);
  await flush();
  const tick = async (hostIn: HeroInput = idle) => {
    now.t += 1000 / 60;
    for (const h of hw.heroes) h.iframesUntil = 1e12; // đứng đo, không để quái đánh ngã
    hw.step(host.inputs(hostIn));
    hw.drainEvents();
    host.afterStep();
    await flush();
    for (const c of clients) {
      c.link.frame(1000 / 60);
      c.link.push(idle, false);
    }
    await flush();
  };
  const run = async (n: number, hostIn?: HeroInput) => {
    for (let i = 0; i < n; i++) await tick(hostIn);
  };
  await run(40);
  const joinLate = async () => {
    ss[2]!.join(ss[0]!.room.code!);
    await flush();
    const sum = ss[0]!.room.members.find((m) => m.seat === 2)!.sum!;
    expect(host.addMember(2, seatFromSummary(sum), baseOf(sum), sum)).toBe(true);
    await flush();
    const w = client(2);
    await flush();
    await run(90);
    return w;
  };
  return { hw, guest: clients[0]!.w, run, joinLate };
}

const put = (w: World, seat: number, t: { tx: number; ty: number }) => {
  const h = w.heroes[seat]!;
  h.pos = { x: t.tx * TILE + TILE / 2, y: t.ty * TILE + TILE / 2 };
  h.prev = { ...h.pos };
};
const around = (w: World, t: { tx: number; ty: number }) => [t, ...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ tx: t.tx + dx!, ty: t.ty + dy! }))].find((c) => !w.grid.isSolid(c.tx, c.ty)) ?? t;
const spawnsOf = (w: World, ...kinds: string[]) => w.level.spawns.filter((s) => kinds.includes(s.kind));

/** Những gì bé nhìn thấy / được chỉ dẫn, theo từng cơ chế. */
function seen(w: World) {
  const out: Record<string, unknown> = {};
  for (const m of w.mechs) {
    const i = m.inst as unknown as Record<string, any>;
    const goals = (m.inst.goals?.(w) ?? []).map((g: any) => `${g.tx},${g.ty},${g.label}`);
    out[m.id] = {
      goals,
      ...(m.id === 'sunmoon' ? { phase: i.phase } : {}),
      ...(m.id === 'crystal' ? { open: [...i.open].sort(), on: [...i.on].map((s: any) => s.id).sort() } : {}),
      ...(m.id === 'layers' ? { layer: w.heroes.map((h) => i.layerOf(h.seat)) } : {}),
      ...(m.id === 'rotroom' ? { rooms: i.rooms.map((r: any) => [r.rot, r.open]) } : {}),
    };
  }
  out['grid'] = [...w.grid.tiles].join('');
  out['chests'] = w.chests.map((c) => `${+c.opened}${+c.hidden}`).join();
  out['keys'] = [w.partyKeys, w.keysOnGround.map((k) => k.id)];
  out['quests'] = w.quests.map((q) => [q.progress, q.done, q.revealed, q.step]);
  const g = w.nextGoal();
  out['next'] = g ? `${g.step}@${Grid.tileOf(g.x)},${Grid.tileOf(g.y)}` : null;
  return out;
}
const diff = (a: Record<string, unknown>, b: Record<string, unknown>) =>
  Object.keys(a).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map((k) => (k === 'grid' ? k : `${k} chủ ${JSON.stringify(a[k])} khách ${JSON.stringify(b[k])}`));

/** Chủ phòng làm đúng theo chỉ dẫn `steps` lần (bật cơ chế thật). */
async function follow(r: Awaited<ReturnType<typeof rig>>, steps: number, each?: () => Promise<void>) {
  const { hw, run } = r;
  const floors: { tx: number; ty: number }[] = [];
  for (let ty = 0; ty < hw.grid.h; ty++) for (let tx = 0; tx < hw.grid.w; tx++) if (hw.grid.get(tx, ty) === Tile.Floor) floors.push({ tx, ty });
  let last = '';
  for (let i = 0; i < steps; i++) {
    const g = hw.nextGoal();
    if (!g) break;
    const t = { tx: Grid.tileOf(g.x), ty: Grid.tileOf(g.y) };
    const sig = `${g.step}@${t.tx},${t.ty}`;
    if (sig === last) for (const e of hw.enemies) if (Math.hypot(e.pos.x - g.x, e.pos.y - g.y) < 128) (e.hp = 0), (e.state = 'dead');
    last = sig;
    put(hw, 0, around(hw, t));
    await run(3);
    await run(1, { ...idle, interact: true });
    await run(100);
    put(hw, 0, floors[(i * 131 + 7) % floors.length]!);
    await run(30);
    await each?.();
  }
}

const REGIONS = Object.keys(REGION_MAZE_PARAMS);
const SEEDS = (process.env.LJ_SEEDS ?? 'next1').split(',');

describe('K-260101-46 bé vào giữa ván', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  for (const region of REGIONS)
    for (const s of SEEDS)
      it(`${region} ${s}: bật cơ chế rồi bé thứ ba vào`, { timeout: 600_000 }, async () => {
        const r = await rig(`gen:${region}:${s}`, 'late');
        const { hw, run } = r;
        // Giẫm công tắc đầu tiên, gạt mỗi loại cần một lần, đứng giữa cầu nhiều lớp.
        for (const kinds of [['cswitch'], ['vlever'], ['pdisk'], ['lmirror'], ['mlamp'], ['rlever'], ['hlever'], ['crate'], ['mswitch'], ['mcart'], ['bpart'], ['bgap']]) {
          const sp = spawnsOf(hw, ...kinds)[0];
          if (!sp) continue;
          put(hw, 0, around(hw, sp));
          if (kinds[0] === 'cswitch') put(hw, 0, sp);
          await run(3);
          await run(1, { ...idle, interact: true });
          await run(100);
        }
        await follow(r, 25);
        const bridge = spawnsOf(hw, 'lstair')[0];
        if (bridge) {
          const path = String(bridge.data?.path).split(';').map((p) => p.split(',').map(Number));
          for (const [tx, ty] of path.slice(0, Math.ceil(path.length / 2))) {
            put(hw, 1, { tx: tx!, ty: ty! });
            await run(8);
          }
        }
        const w3 = await r.joinLate();
        const bad = new Set<string>();
        const check = async (label: string) => {
          await run(90);
          // Tường bánh răng đổi theo đồng hồ, máy khách trễ ~0,1 s: lệch lưới đúng lúc đổi thì đo lại.
          if (diff(seen(hw), seen(w3)).includes('grid') || diff(seen(hw), seen(r.guest)).includes('grid')) await run(30);
          for (const d of diff(seen(hw), seen(w3))) bad.add(`${label}: bé mới ${d.slice(0, 300)}`);
          for (const d of diff(seen(hw), seen(r.guest))) bad.add(`${label}: bé cũ ${d.slice(0, 300)}`);
        };
        await check('vừa vào');
        let n = 0;
        await follow(r, 12, () => check(`bước ${n++}`));
        console.log(region, s, 'cơ chế', hw.mechs.map((m) => m.id).join(), 'lệch', bad.size);
        expect([...bad]).toEqual([]);
      });

  it('Nhật Nguyệt cuối ván: đổi pha qua lại, đĩa được chỉ giống chủ phòng', { timeout: 600_000 }, async () => {
    for (const s of ['d']) {
      const r = await rig(`gen:sun_moon_castle:${s}`, 'late');
      const { hw } = r;
      // Cuối ván: rương và việc nhiệm vụ đã xong, chỉ còn đường ra.
      hw.chests.forEach((c) => (c.opened = true));
      hw.keysOnGround.splice(0);
      for (const sp of hw.level.spawns) if (sp.questId) hw.questDone.add(sp.id);
      for (const e of hw.enemies) if (e.questId) (e.hp = 0), (e.state = 'dead');
      await follow(r, 6);
      const w3 = await r.joinLate();
      const floors: { tx: number; ty: number }[] = [];
      for (let ty = 0; ty < hw.grid.h; ty++) for (let tx = 0; tx < hw.grid.w; tx++) if (hw.grid.get(tx, ty) === Tile.Floor) floors.push({ tx, ty });
      const goal = (w: World) => (w.mechs.find((m) => m.id === 'sunmoon')!.inst.goals!(w) as { tx: number; ty: number }[]).map((g) => `${g.tx},${g.ty}`).join();
      let shown = 0;
      const bad: string[] = [];
      for (let n = 0; n < 30; n++) {
        put(hw, 0, floors[Math.floor((((n * 13 + 5) % 30) * (floors.length - 1)) / 30)]!);
        if (n % 3 === 0) (hw.mechs.find((m) => m.id === 'sunmoon')!.inst as unknown as { phase: string }).phase = n % 6 ? 'moon' : 'sun';
        await r.run(240);
        if (goal(hw)) shown++;
        if (goal(hw) !== goal(w3)) bad.push(`#${n} chủ [${goal(hw)}] mới [${goal(w3)}] cũ [${goal(r.guest)}]`);
      }
      expect(shown).toBeGreaterThan(0);
      expect(bad).toEqual([]);
    }
  });

  it('van: gạt mở rồi đóng khi hết rương, chỉ dẫn hai máy như nhau', { timeout: 600_000 }, async () => {
    const r = await rig('gen:mist_swamp:next1', 'late');
    const { hw, run } = r;
    expect(spawnsOf(hw, 'vlever').length).toBeGreaterThan(0);
    hw.chests.forEach((c) => (c.opened = true));
    const lever = spawnsOf(hw, 'vlever')[0]!;
    for (let i = 0; i < 2; i++) {
      put(hw, 0, around(hw, lever));
      await run(3);
      await run(1, { ...idle, interact: true });
      await run(100);
    }
    const w3 = await r.joinLate();
    const goals = (w: World) => (w.mechs.find((m) => m.id === 'valve')!.inst.goals!(w) as { tx: number; ty: number }[]).map((g) => `${g.tx},${g.ty}`);
    expect(goals(r.guest)).toEqual(goals(hw));
    expect(goals(w3)).toEqual(goals(hw));
  });

  it('phòng xoay: lên chủ phòng đúng lúc đĩa đang xoay thì xoay nốt, không lỗi', { timeout: 600_000 }, async () => {
    const LEVEL = 'gen:gear_citadel:next1';
    const r = await rig(LEVEL, 'late');
    const { hw, run } = r;
    const rot = (w: World) => (w.mechs.find((m) => m.id === 'rotroom')!.inst as unknown as { rooms: { rot: number; turn: unknown }[] }).rooms;
    const lever = spawnsOf(hw, 'rlever')[0]!;
    put(hw, 0, around(hw, lever));
    put(hw, 1, spawnsOf(hw, 'rroom').find((s) => s.data?.room === lever.data?.room) ?? spawnsOf(hw, 'rroom')[0]!); // bé thứ hai đứng trên đĩa: được chở
    await run(3);
    await run(1, { ...idle, interact: true });
    await run(12);
    expect(rot(hw).some((x) => x.turn)).toBe(true);
    const w = new World(resolveLevel(content, LEVEL, LV, undefined, 2).level, content, { seed: 'late', party: hw.heroes.map((h) => seatFromSummary(SeatSummary.parse({ stats: referenceHeroStats(content, h.seat ? 'mage' : 'guardian', LV), weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 }))) });
    const p = promoteMirror(new NetMirror(w), mergeSnap(emptyFrame(), JSON.parse(JSON.stringify(hw.netFull())) as never), [], 'k46', null);
    for (let i = 0; i < 90; i++) p.step([idle, idle]);
    await run(90);
    expect(rot(p).map((x) => [x.rot, !!x.turn])).toEqual(rot(hw).map((x) => [x.rot, !!x.turn]));
  });
});
