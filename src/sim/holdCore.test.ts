// US-102 thẻ C1 (TECH-102 3.1, 3.2): tám móc lõi cho «Giữ Cổng» và bài thử cách B. Module ở đây chỉ để thử móc và đường
// đi; luật trong ván (6 chỗ đánh, đợt, máu cổng) là thẻ C3, C4.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { holdLevelId } from '@/domain/race';
import { Enemy, hitReaction, moveToward } from './enemy';
import { FlowField } from './flowField';
import { Grid, TILE } from './grid';
import { HOLD_LAYOUT as L, holdLevel, holdWave } from './holdMap';
import type { LevelDef, SpawnKind } from './level';
import { mechanismModules, NO_MECH_RULES, registerMechanism } from './mechanisms';
import { NetEncoder } from './netSnapshot';
import { partyScaleRow } from './party';
import { resolveLevel } from './resolveLevel';
import { NO_INPUT, type SimEvent } from './types';
import { STEP_MS, World, type PartySeat, type WorldOptions } from './world';

const content = getContent();
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const KIND = 'hold_probe' as SpawnKind;
const GROUP_MS = 8000;
const center = (c: { tx: number; ty: number }) => ({ x: c.tx * TILE + TILE / 2, y: c.ty * TILE + TILE / 2 });

// ---- module thử: mỗi ô biết bước kế tới cổng (cách B) ------------------------------------------------------------------

interface Probe {
  /** Nhóm quái còn chờ ra (mã quái). */
  groups: string[][];
  arrived: Set<number>;
  driven: number;
}
const probes = new WeakMap<World, Probe>();

registerMechanism({
  id: 'hold-probe',
  kinds: [KIND],
  rules: { maxSeats: 3, down: { downedMs: 8000, reviveChannelMs: 1500, reviveHpPct: 0.5, riseHpPct: 0.5 }, atkPermille: true, noEliteLive: true, noKillReward: true, sendMaxHp: true },
  create(world) {
    const flow = new FlowField(world.grid, 200);
    flow.setTargets(L.stands.map((c) => c.tx), L.stands.map((c) => c.ty), L.stands.length);
    const door = L.doors[0]![1]!;
    const speed = (flow.distanceAt(door.tx, door.ty) * TILE) / 20; // đi hết đường trong 20 giây (TECH 3.2 luật 5)
    const p: Probe = { groups: [], arrived: new Set(), driven: 0 };
    probes.set(world, p);
    let sent = 0;
    return {
      update(w) {
        while (p.groups.length && w.time >= sent * GROUP_MS) {
          p.groups.shift()!.forEach((id, i) => {
            const at = L.doors[0]![i % 3]!;
            const uid = 1 + w.enemies.length;
            const e = new Enemy(uid, `probe:${uid}`, content.enemies.get(id)!, w.level.level, center({ tx: at.tx + Math.floor(i / 3), ty: at.ty }), false);
            w.enemies.push(e);
          });
          sent++;
        }
      },
      enemyDrive(w, e, dt) {
        p.driven++;
        e.aggro = false;
        if (hitReaction(e, w, dt) || p.arrived.has(e.uid)) return true;
        const tx = Grid.tileOf(e.pos.x);
        const ty = Grid.tileOf(e.pos.y);
        if (flow.distanceAt(tx, ty) === 0) {
          p.arrived.add(e.uid);
          return true;
        }
        e.state = 'chase';
        moveToward(e, w, flow.nextStep(e.pos.x, e.pos.y) ?? center({ tx, ty }), speed / e.speedMul, dt, false);
        return true;
      },
    };
  },
});

// ---- dựng màn ------------------------------------------------------------------------------------------------------

const stats = () => baseStats(content.classes.get('guardian')!, content.progression, 5);
const seats = (n: number): PartySeat[] => Array.from({ length: n }, () => ({ stats: stats() }));
function probeLevel(region: string, level: number): LevelDef {
  const base = holdLevel(holdLevelId(region, 'thu'), region, level);
  return { ...base, spawns: [...base.spawns.filter((s) => s.kind !== 'hold'), { id: 'probe', kind: KIND, tx: L.safe.tx, ty: L.safe.ty }] };
}
const mk = (n: number, opts: Partial<WorldOptions> = {}, region = 'forest', level = 1) => new World(probeLevel(region, level), content, { seed: 's', party: seats(n), ...opts });
const foe = (w: World, id: string, tx: number, ty: number, elite = false) => {
  const e = new Enemy(900 + w.enemies.length, `t:${w.enemies.length}`, content.enemies.get(id)!, w.level.level, center({ tx, ty }), elite);
  w.enemies.push(e);
  return e;
};
function run(w: World, ms: number): SimEvent[] {
  const ev: SimEvent[] = [];
  for (let t = 0; t < ms; t += STEP_MS) {
    w.step(w.heroes.map(() => NO_INPUT));
    ev.push(...w.drainEvents());
  }
  return ev;
}

// ---- màn cũ ----------------------------------------------------------------------------------------------------------

describe('màn cũ không gọi móc nào', () => {
  it('không module nào của game khai luật lõi hay tự lái quái', () => {
    const live = mechanismModules().filter((m) => m.id !== 'hold-probe' && m.id !== 'hold');
    expect(live.length).toBeGreaterThan(5);
    for (const m of live) expect(m.rules, m.id).toBeUndefined();
  });

  it('World các vùng và làng: luật rỗng, không lái quái, bảng ngã đúng bảng gốc', () => {
    const ids = [...REGIONS.map((r) => `gen:${r}:moc`), ...REGIONS.map((r) => `boss:${r}`), 'village'];
    let built = 0;
    for (const id of ids) {
      if (id.startsWith('boss:') && !content.regionById.get(id.slice(5))?.bossId) continue;
      const level = resolveLevel(content, id, 10).level;
      const w = new World(level, content, { seed: 'cu', party: seats(1) });
      expect(w.rules, id).toBe(NO_MECH_RULES);
      expect((w as unknown as { enemyDrive?: unknown }).enemyDrive, id).toBeUndefined();
      expect(w.scale, id).toBe(partyScaleRow(content.combat, 1));
      built++;
    }
    expect(built).toBeGreaterThanOrEqual(8);
  });
});

// ---- tám móc -----------------------------------------------------------------------------------------------------------

describe('tám móc lõi', () => {
  it('1. quái được module lái trước phép cho ngủ: ở xa bé vẫn đi', () => {
    const w = mk(1);
    const e = foe(w, content.hold.enemyByRegion['forest']![0]!, 1, 3);
    w.heroes[0]!.pos = center({ tx: 200, ty: 200 });
    const from = { ...e.pos };
    run(w, 1000);
    expect(Math.hypot(e.pos.x - from.x, e.pos.y - from.y)).toBeGreaterThan(TILE / 2);
  });

  it('2, 3. một bé ngã: nằm 8 giây rồi tự dậy 50 % ở điểm an toàn, màn không đặt lại', () => {
    const w = mk(1);
    const h = w.heroes[0]!;
    const e = foe(w, content.hold.enemyByRegion['forest']![0]!, 1, 3);
    run(w, 2000);
    const gone = { ...e.pos };
    h.pos = center({ tx: 12, ty: 4 });
    w.damageHero(1000, e.pos, 0, h);
    expect(h.state).toBe('down');
    expect(h.downedUntil - w.time).toBe(8000);
    const ev = run(w, 7900);
    expect(h.state).toBe('down');
    ev.push(...run(w, 300));
    expect(h.state).not.toBe('down');
    expect(h.hp).toBe(Math.round(h.maxHp * 0.5));
    expect(Math.hypot(h.pos.x - h.checkpoint.x, h.pos.y - h.checkpoint.y)).toBeLessThan(TILE);
    expect(e.pos.x).toBeGreaterThan(gone.x);
    expect(ev.some((x) => x.type === 'heroRespawn')).toBe(false);
  });

  it('2, 3. cả đội ngã: không đặt lại màn, từng bé tự dậy; đỡ bạn mất 1,5 giây', () => {
    const w = mk(2);
    const [a, b] = w.heroes as [World['hero'], World['hero']];
    w.damageHero(1000, a.pos, 0, a);
    w.damageHero(1000, b.pos, 0, b);
    const ev = run(w, 8200);
    expect(ev.some((x) => x.type === 'partyWipe' || x.type === 'heroRespawn')).toBe(false);
    expect([a.state, b.state]).not.toContain('down');
    expect(w.scale.reviveChannelMs).toBe(1500);
  });

  it('4. atk là phần nghìn máu tối đa, giáp không giảm; khiên vẫn giảm', () => {
    const w = mk(1);
    const h = w.heroes[0]!;
    h.def = 500;
    w.damageHero(120, { x: h.pos.x - 10, y: h.pos.y }, 0, h);
    expect(h.maxHp - h.hp).toBe(Math.round(h.maxHp * 0.12));
    h.hp = h.maxHp;
    h.iframesUntil = 0;
    h.hasShield = true;
    h.facing = { x: 1, y: 0 };
    w.damageHero(120, { x: h.pos.x + 10, y: h.pos.y }, 0, h);
    expect(h.maxHp - h.hp).toBeLessThan(Math.round(h.maxHp * 0.12));
  });

  it('5. tinh anh không có khiên bất tử và đòn chí tử', () => {
    const w = mk(1, { creepLive: true }, 'forest', 20);
    const e = foe(w, content.hold.enemyByRegion['forest']![0]!, 14, 11, true);
    e.hp = 1;
    const ev = run(w, 20000);
    expect(e.shieldsDone).toBe(0);
    expect(e.lethalAt).toBe(0);
    expect(ev.some((x) => x.type === 'enemyFx' && x.fx === 'elite_shield')).toBe(false);
  });

  it('6. hạ quái mang dấu «không thưởng», không rơi vật bổ trợ', () => {
    const w = mk(1, { buffDrops: true });
    for (let i = 0; i < 40; i++) w.hitEnemy(foe(w, content.hold.enemyByRegion['forest']![0]!, 3, 3), 100000, w.hero.pos, 0, 0);
    const down = w.drainEvents().filter((x) => x.type === 'enemyDefeated');
    expect(down).toHaveLength(40);
    for (const x of down) expect(x).toMatchObject({ rewardPct: 0, noLoot: true });
    expect(w.buffDrops).toHaveLength(0);
  });

  it('7. ảnh mạng gửi máu tối đa của quái cả khi không có bảng sức quái (đội cấp 1–2)', () => {
    const w = mk(1);
    const e = foe(w, content.hold.enemyByRegion['forest']![0]!, 3, 3);
    expect(w.creep).toBeNull();
    const eh = new NetEncoder(w).full().eh as Record<string, number[]>;
    expect(eh).toEqual({ [e.maxHp]: [e.uid] });
  });

  it('8. màn này trần 3 chỗ dù phòng mở 6', () => {
    const w = mk(6, { partyCap: 6 });
    expect(w.heroes).toHaveLength(3);
    expect(() => w.addSeat(seats(1)[0]!)).toThrow(/3 chỗ/);
  });
});

// ---- cách B: đi hết đường ------------------------------------------------------------------------------------------

describe('cách B: ba loại quái đi hết đường thử', () => {
  it('30 hạt giống, đội 3 bé: mọi con tới cổng, 0 con đứng yên quá 5 giây', () => {
    let total = 0;
    const kinds = new Set<string>();
    for (let seed = 0; seed < 30; seed++) {
      const region = REGIONS[seed % 5]!;
      const w = new World(probeLevel(region, 1), content, { seed: `di${seed}`, party: seats(3) });
      const p = probes.get(w)!;
      p.groups = holdWave(content, region, 3, seed % 3);
      const count = p.groups.flat().length;
      const lastOut = (p.groups.length - 1) * GROUP_MS;
      p.groups.flat().forEach((id) => kinds.add(`${region}:${content.hold.enemyByRegion[region]!.indexOf(id)}`));
      const anchor = new Map<number, { x: number; y: number; t: number }>();
      let still = 0;
      for (let t = 0; t < lastOut + 40000; t += STEP_MS) {
        w.step(w.heroes.map(() => NO_INPUT));
        w.drainEvents();
        // Mỗi 2 giây một con bị đánh bật lệch đường: phải tự về đường.
        if (w.tick % 120 === 60) {
          const live = w.enemies.filter((e) => e.alive && !p.arrived.has(e.uid));
          const e = live[(seed + w.tick) % (live.length || 1)];
          if (e) w.hitEnemy(e, 1, { x: e.pos.x - 5, y: e.pos.y + ((seed + w.tick) % 7) - 3 }, 240, 120);
        }
        for (const e of w.enemies) {
          if (!e.alive || p.arrived.has(e.uid)) continue;
          const a = anchor.get(e.uid);
          if (!a || Math.hypot(e.pos.x - a.x, e.pos.y - a.y) > TILE / 2) anchor.set(e.uid, { x: e.pos.x, y: e.pos.y, t: w.time });
          else if (w.time - a.t > 5000) {
            still++;
            anchor.set(e.uid, { ...a, t: Infinity });
          }
        }
      }
      expect({ seed, still, arrived: p.arrived.size }).toEqual({ seed, still: 0, arrived: count });
      total += count;
    }
    expect(total).toBeGreaterThan(200);
    for (const region of REGIONS) for (const role of [0, 1, 2]) expect(kinds).toContain(`${region}:${role}`);
  });
});
