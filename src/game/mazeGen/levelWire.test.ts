import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Grid } from '@/sim/grid';
import { resolveLevel } from '@/sim/resolveLevel';
import { World } from '@/sim/world';
import { isGeneratedLevelId, makeGenHandler, unpackLevel, type GenArgs } from './levelWire';

const content = getContent();
const REGIONS = ['forest', 'crystal_mine', 'mist_swamp', 'gear_citadel', 'sun_moon_castle'];
const SEEDS = ['1', '42', 'abc', 'M07x', 'trace'];

/** Mô phỏng đường đi qua worker: handler thuần → structured clone (như postMessage) → mở gói. */
function viaWorker(a: GenArgs) {
  const reply = makeGenHandler(() => content)({ id: 1, args: a, layers: [] }, () => 0);
  if (!reply.ok) throw new Error(reply.error);
  return unpackLevel(structuredClone(reply.packed));
}

function simSig(level: ReturnType<typeof resolveLevel>['level']) {
  const w = new World(level, content, { seed: 'sig', heroStats: baseStats(content.classes.get('guardian')!, content.progression, 5) });
  for (let f = 0; f < 240; f++) w.step({ mx: f % 120 < 60 ? 1 : 0, my: f % 120 < 60 ? 0 : 1, attack: f % 20 === 0, interact: false });
  return JSON.stringify(w.snapshot());
}

describe('US-MAZE-07 sinh mê cung qua Web Worker giống từng bit gọi trực tiếp', () => {
  it('chỉ màn sinh theo seed đi worker', () => {
    expect(isGeneratedLevelId('gen:forest:1')).toBe(true);
    expect(isGeneratedLevelId('quick:forest:1')).toBe(true);
    expect(isGeneratedLevelId('race:forest:1')).toBe(true);
    expect(isGeneratedLevelId('village')).toBe(false);
    expect(isGeneratedLevelId('boss:forest')).toBe(false);
  });

  for (const r of REGIONS)
    it(`${r}: ${SEEDS.length} seed × (1 và 3 người) giống hệt; tường là Grid thật`, () => {
      const lv = content.regionById.get(r)!.levelRange![0];
      for (const seed of SEEDS)
        for (const partyN of [1, 3]) {
          const a = { levelId: `gen:${r}:${seed}`, playerLevel: lv, partyN };
          const direct = resolveLevel(content, a.levelId, a.playerLevel, undefined, partyN);
          const w = viaWorker(a);
          expect(w.level.grid).toBeInstanceOf(Grid);
          expect(Buffer.from(w.level.grid.tiles).equals(Buffer.from(direct.level.grid.tiles))).toBe(true);
          expect(w).toEqual(direct);
          expect(JSON.stringify(w)).toBe(JSON.stringify(direct));
        }
    });

  it('mê cung Nhanh + đường đua + nhiệm vụ cốt truyện cũng giống hệt', () => {
    const ids = ['quick:forest:7', 'quick:gear_citadel:9', 'race:forest:2', 'race:crystal_mine:1|t=cart', 'race:mist_swamp:3|t=trap'];
    for (const levelId of ids) expect(viaWorker({ levelId, playerLevel: 10, partyN: 1 }), levelId).toEqual(resolveLevel(content, levelId, 10));
  });

  it('chạy mô phỏng 240 khung trên màn từ worker = trên màn gọi trực tiếp (Rừng + 4 vùng M4)', () => {
    for (const r of REGIONS) {
      const levelId = `gen:${r}:sig`;
      const lv = content.regionById.get(r)!.levelRange![0];
      expect(simSig(viaWorker({ levelId, playerLevel: lv, partyN: 1 }).level), r).toBe(simSig(resolveLevel(content, levelId, lv).level));
    }
  });

  it('lỗi dựng màn trả về ok:false (không ném trong worker)', () => {
    const r = makeGenHandler(() => content)({ id: 9, args: { levelId: 'gen:khong_co:1', playerLevel: 1, partyN: 1 }, layers: [] }, () => 0);
    expect(r).toMatchObject({ id: 9, ok: false });
  });
});
