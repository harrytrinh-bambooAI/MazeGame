// Đợt 2: hợp đồng "Nhanh" (mê cung nhỏ), Đường Đua Ánh Sáng + hành lang bẫy (hành lang cố định), bóng ma ghi/phát lại theo tick.
import { getContent } from '@/content';
import { referenceHeroStats } from '@/domain/testing/heroes';
import { fmtRaceMs, isShortRun, QUICK_GOAL_MS, raceKey, raceKindOf, raceLevelId, raceMedal, RACE_TRACKS, quickLevelId } from '@/domain/race';
import { Bot } from './bot';
import { decodeGhost, ghostAt, GhostRecorder, GHOST_EVERY } from './ghost';
import { generateRaceTrack } from './maze/race';
import { resolveLevel } from './resolveLevel';
import { validateLevel } from './validate';
import { STEP_MS, World } from './world';

const content = getContent();
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const lvlOf = (r: string) => content.regionById.get(r)!.levelRange![0];

function runBot(levelId: string, maxMin = 6, rec?: GhostRecorder) {
  const r = resolveLevel(content, levelId, lvlOf(levelId.split(':')[1]!));
  const w = new World(r.level, content, { seed: 's', heroStats: referenceHeroStats(content, 'guardian', Math.max(5, r.level.level)) });
  const bot = new Bot(w);
  rec?.record(w.tick, w.hero.pos.x, w.hero.pos.y);
  for (let t = 0; t < 60 * 60 * maxMin; t++) {
    w.step(bot.input());
    rec?.record(w.tick, w.hero.pos.x, w.hero.pos.y);
    if (w.drainEvents().some((e) => e.type === 'exitReached')) {
      rec?.finish(w.tick, w.hero.pos.x, w.hero.pos.y);
      return { ms: w.time, w };
    }
  }
  return { ms: -1, w };
}

describe('Đợt 2 · màn ngắn', () => {
  it('id màn: nhận dạng, khóa kỷ lục, loại', () => {
    expect(isShortRun(quickLevelId('forest', 'ab12'))).toBe(true);
    expect(isShortRun(raceLevelId('forest', 2, true))).toBe(true);
    expect(isShortRun('gen:forest:x')).toBe(false);
    expect(raceKey('quick:forest:ab12')).toBe('quick:forest');
    expect(raceKey('race:forest:2|t=trap')).toBe('race:forest:2|t=trap');
    expect(raceKey('gen:forest:x')).toBeNull();
    expect(raceKindOf('race:forest:1')).toBe('race');
    expect(raceKindOf('race:forest:1|t=trap')).toBe('trap');
    expect(fmtRaceMs(65_340)).toBe('1:05.3');
    expect(raceMedal(10_000, 10_000)).toBe(3);
    expect(raceMedal(16_000, 10_000)).toBe(2);
    expect(raceMedal(30_000, 10_000)).toBe(1);
    expect(raceMedal(19_000, 10_000, 'trap')).toBe(3);
  });

  it('"Nhanh": mọi vùng × 60 seed hợp lệ, 4×4 ô lớn, 1 cửa khóa, không hợp đồng con', () => {
    for (const r of REGIONS) {
      for (let i = 0; i < 60; i++) {
        const lv = resolveLevel(content, quickLevelId(r, `q${i}`), lvlOf(r));
        expect(validateLevel(lv.level).errors, `${r} q${i}`).toEqual([]);
        expect(lv.level.quests ?? []).toEqual([]);
        expect(lv.level.spawns.filter((s) => s.kind === 'chest').length).toBeLessThanOrEqual(1);
        expect(lv.level.grid.w).toBeLessThanOrEqual(4 * 6 + 1);
      }
    }
  });

  it('"Nhanh": bot (người chơi có đồ) về đích Rừng dưới 3 phút trung bình', () => {
    const times: number[] = [];
    for (let i = 0; i < 6; i++) {
      const { ms } = runBot(quickLevelId('forest', `b${i}`));
      expect(ms, `b${i}`).toBeGreaterThan(0);
      times.push(ms);
    }
    const avg = times.reduce((a, b) => a + b) / times.length;
    console.log(`Nhanh Rừng: TB ${fmtRaceMs(avg)} · chậm nhất ${fmtRaceMs(Math.max(...times))}`);
    expect(avg).toBeLessThan(QUICK_GOAL_MS);
  }, 120_000);

  it('đường đua + hành lang bẫy: mọi vùng × đường hợp lệ, cố định theo (vùng, đường), không quái', () => {
    for (const r of REGIONS) {
      for (let t = 1; t <= RACE_TRACKS; t++) {
        for (const trap of [false, true]) {
          const a = resolveLevel(content, raceLevelId(r, t, trap), lvlOf(r)).level;
          const b = resolveLevel(content, raceLevelId(r, t, trap), 50).level;
          expect(validateLevel(a).errors).toEqual([]);
          expect(Array.from(a.grid.tiles)).toEqual(Array.from(b.grid.tiles));
          expect(a.spawns.map((s) => [s.kind, s.tx, s.ty, s.phaseMs])).toEqual(b.spawns.map((s) => [s.kind, s.tx, s.ty, s.phaseMs]));
          expect(a.spawns.some((s) => s.kind === 'enemy')).toBe(false);
          expect(a.spawns.some((s) => s.kind === 'spike')).toBe(trap);
        }
      }
    }
    expect(() => resolveLevel(content, 'race:forest:9', 1)).toThrow();
  });

  it('thời gian chuẩn hợp lý (≈ 15–60 s), hành lang bẫy có hàng gai chắn hết bề ngang lệch pha', () => {
    for (const r of REGIONS) {
      for (let t = 1; t <= RACE_TRACKS; t++) {
        const tr = generateRaceTrack({ id: 'x', regionId: r, track: String(t), level: 1, kind: 'race' });
        expect(tr.parMs).toBeGreaterThan(12_000);
        expect(tr.parMs).toBeLessThan(60_000);
        const trap = generateRaceTrack({ id: 'x', regionId: r, track: String(t), level: 1, kind: 'trap' });
        const spikes = trap.level.spawns.filter((s) => s.kind === 'spike');
        const phases = new Set(spikes.map((s) => s.phaseMs));
        expect(phases.size).toBeGreaterThan(3);
        expect(spikes.length % 3).toBe(0);
      }
    }
  });

  it('bot về đích đường đua và hành lang bẫy (Rừng, 3 đường)', () => {
    for (let t = 1; t <= RACE_TRACKS; t++) {
      for (const trap of [false, true]) {
        const { ms } = runBot(raceLevelId('forest', t, trap), 4);
        expect(ms, `đường ${t} ${trap ? 'bẫy' : ''}`).toBeGreaterThan(0);
      }
    }
  }, 120_000);

  it('bóng ma: ghi theo tick, mã hóa/giải mã khớp, cùng input → cùng bóng ma', () => {
    const recA = new GhostRecorder();
    const recB = new GhostRecorder();
    const a = runBot(raceLevelId('forest', 1), 4, recA);
    const b = runBot(raceLevelId('forest', 1), 4, recB);
    expect(a.ms).toBe(b.ms);
    expect(recA.encode()).toEqual(recB.encode());
    const g = decodeGhost(JSON.parse(JSON.stringify(recA.encode())) as number[])!;
    expect(g.xs).toEqual(recA.xs);
    expect(g.stepMs).toBeCloseTo(GHOST_EVERY * STEP_MS);
    // Mẫu thứ i = vị trí ở tick i·every; nội suy giữa hai mẫu.
    const p = ghostAt(g, 10 * g.stepMs);
    expect([p.x, p.y]).toEqual([recA.xs[10], recA.ys[10]]);
    const mid = ghostAt(g, 10.5 * g.stepMs);
    expect(mid.x).toBeCloseTo((recA.xs[10]! + recA.xs[11]!) / 2);
    expect(ghostAt(g, a.ms + 5000).done).toBe(true);
    // Vị trí cuối của bóng ma ≈ đích.
    const ex = a.w.exits[0]!;
    expect(Math.hypot(g.xs.at(-1)! - (ex.tx + 0.5) * 64, g.ys.at(-1)! - (ex.ty + 0.5) * 64)).toBeLessThan(96);
  }, 60_000);

  it('bóng ma: dữ liệu hỏng → null; bỏ lỡ tick vẫn giữ chỉ số mẫu = tick/every', () => {
    expect(decodeGhost(undefined)).toBeNull();
    expect(decodeGhost([9, 6, 1, 1])).toBeNull();
    expect(decodeGhost([1, 0, 1, 1])).toBeNull();
    expect(decodeGhost([1, 6, 1])).toBeNull();
    const r = new GhostRecorder();
    r.record(0, 10, 10);
    r.record(18, 40, 10); // bỏ lỡ tick 6 và 12
    expect(r.xs).toEqual([10, 10, 10, 40]);
    r.record(18, 99, 99); // trùng tick → bỏ qua
    expect(r.xs.length).toBe(4);
  });
});
