// K-260101-227 (PD-1043, AC-102-8-1): chủ bấm ⏸ khi bạn đang vắng thì ván đứng; bạn nối lại thì ván chạy lại.
// `core.mjs` thật + `LanSession` thật + đúng hàm `update` của `MazeScene` (dừng ở chỗ sim bắt đầu chạy).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getContent } from '../../src/content';
import { referenceHeroStats } from '../../src/domain/testing/heroes';
import { MazeScene } from '../../src/game/scenes/MazeScene';
import { SeatSummary } from '../../src/net/protocol';
import { IN_GAME_RECONNECT_MS, PartyContext } from '../../src/party/context';
import { buildPartyWorld, partyInfoFromSession } from '../../src/party/link';
import { seatFromSummary } from '../../src/party/summary';
import { resolveLevel } from '../../src/sim/resolveLevel';
import { coreNet } from './coreBridge';

vi.hoisted(() => {
  Object.assign(globalThis, { window: { addEventListener: () => {}, removeEventListener: () => {}, matchMedia: () => ({ matches: false, addEventListener: () => {} }), devicePixelRatio: 1, innerWidth: 800, innerHeight: 400, location: { search: '' } }, location: { search: '' }, document: { addEventListener: () => {}, removeEventListener: () => {}, hidden: false, documentElement: { style: {} }, createElement: () => ({ getContext: () => null, style: {} }), querySelector: () => null } });
});
vi.mock('phaser', () => {
  // Cảnh chỉ cần Phaser lúc khai báo lớp: mọi đường dẫn đều là một lớp rỗng.
  const stub = (): unknown => new Proxy(class {}, { get: (t, p) => (p in t ? Reflect.get(t, p) : ((t as unknown as Record<PropertyKey, unknown>)[p] = stub())) });
  const P = stub() as Record<string, unknown>;
  return { default: P, ...Object.fromEntries(['Scene', 'GameObjects', 'Scenes', 'Math', 'Geom', 'Input', 'Display', 'BlendModes', 'Scale', 'Textures', 'Cameras', 'Curves', 'Utils', 'AUTO'].map((k) => [k, P[k]])) };
});

beforeEach(() => vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => vi.useRealTimers());
const pass = (s: number) => vi.advanceTimersByTimeAsync(s * 1000);

const content = getContent();
const SUM = SeatSummary.parse({ stats: referenceHeroStats(content, 'guardian', 5), weapon: 'sword', shield: false, pet: null, skills: {}, gear: { rangedDamage: 0, skillCost: 0, cdr: 0, manaRegen: 0, specials: [] }, potionPct: 0.35 });

/** Hai bé vào ván Giữ Cổng; màn của chủ phòng dựng như `MazeScene`. */
async function playing() {
  const net = coreNet();
  const opts = { summary: SUM, rules: { gate: { min: 1, max: 3 } }, modes: ['gate'] };
  const h = net.make(0, opts);
  const g = net.make(1, opts);
  let game = 0;
  h.setStarter((party) => ({ level: 'gen:forest:mid1', lv: 5, seed: `v${++game}`, seats: party.map(() => ({ stats: SUM.stats, weapon: SUM.weapon, shield: false, pet: null })) }));
  h.create();
  await pass(0.1);
  g.join(h.room.code!);
  await pass(0.1);
  h.setPick('forest', undefined, undefined, undefined, 'gate');
  await pass(0.1);
  h.go();
  await pass(4);
  for (const s of [h, g]) s.conn.setGraceMs(IN_GAME_RECONNECT_MS);
  const info = partyInfoFromSession(h)!;
  const ctx = new PartyContext(h, info, [SUM, SUM], { now: () => Date.now() });
  const level = resolveLevel(content, info.start.level, 5, undefined, 2).level;
  const world = buildPartyWorld(level, content, { seed: info.start.seed, party: [seatFromSummary(SUM), seatFromSummary(SUM)] }, info.baseN, (w) => ctx.host!.attach(w));

  const RAN = new Error('sim chạy');
  const scene = Object.assign(Object.create(MazeScene.prototype) as Record<string, unknown>, { party: ctx, world, data_: { levelId: info.start.level }, paused: false, mapPaused: false, finished: false, lastNowMs: 0, perf: { record: () => {} }, wlog: null, engineFx: { update: () => {} } });
  Object.defineProperty(scene, 'playMs', { get: () => 0, set: () => { throw RAN; } });
  /** true = khung này sim chạy; false = cảnh đứng yên vì ⏸. */
  const runs = () => {
    try {
      (scene as unknown as MazeScene).update(0, 16);
      return false;
    } catch (e) {
      if (e === RAN) return true;
      throw e;
    }
  };
  const lose = () => {
    g.line.down = true;
    net.drop(g);
    return async () => {
      g.line.down = false;
      g.kick();
      await pass(1);
    };
  };
  return { net, h, g, scene, runs, lose, ctx };
}

describe('⏸ khi bạn đang vắng (PD-1043, AC-102-8-1)', () => {
  it('bạn đang nối: ⏸ không dừng cho cả đội', async () => {
    const m = await playing();
    m.scene.paused = true;
    expect(m.runs()).toBe(true);
  });
  it.each([5, 60, 149])('bạn vắng: ⏸ dừng được ván; bạn nối lại ở giây %i (chủ vẫn để bảng ⏸) → ván chạy lại', async (s) => {
    const m = await playing();
    const back = m.lose();
    await pass(1);
    m.scene.paused = true;
    expect(m.runs()).toBe(false);
    await pass(s - 1);
    expect(m.runs()).toBe(false);
    await back();
    expect(m.scene.paused).toBe(true);
    expect(m.runs()).toBe(true);
    expect(m.ctx.host!.paused).toBe(false);
  });
});
