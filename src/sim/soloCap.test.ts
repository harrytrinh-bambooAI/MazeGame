// PD-634 (US-K531): trần tổng quái thường khi chơi một mình (`combat.soloEnemyCap`): Đầm 45, Thành 55; vùng khác không trần.
import { buildContent, ContentError, getContent, RAW_CONTENT } from '@/content';
import { generateMaze } from './maze/generate';
import { REGION_MAZE_PARAMS } from './maze/params';
import { resolveLevel } from './resolveLevel';

const content = getContent();
const LV: Record<string, number> = { forest: 10, crystal_mine: 20, mist_swamp: 30, gear_citadel: 40, sun_moon_castle: 50 };
const seeds = Array.from({ length: 200 }, (_, i) => `s${i + 1}`);
const enemies = (l: { spawns: { kind: string }[] }) => l.spawns.filter((s) => s.kind === 'enemy').length;
const before = (r: string, s: string) => generateMaze({ id: `gen:${r}:${s}`, regionId: r, seed: s, level: LV[r]!, params: REGION_MAZE_PARAMS[r]! }).level;
const now = (r: string, s: string) => resolveLevel(content, `gen:${r}:${s}`, LV[r]!).level;

describe('trần quái một mình (PD-634)', () => {
  it('data: Đầm 45, Thành 55, không vùng khác', () => {
    expect(content.combat.soloEnemyCap).toEqual({ mist_swamp: 45, gear_citadel: 55 });
  });
  it('data gõ sai tên vùng (mist_swam) thì ném lỗi, không lặng lẽ mất trần', () => {
    const combat = { ...(RAW_CONTENT.combat as object), soloEnemyCap: { mist_swam: 45 } };
    expect(() => buildContent({ ...RAW_CONTENT, combat })).toThrow(ContentError);
    expect(() => buildContent({ ...RAW_CONTENT, combat })).toThrow(/soloEnemyCap: vùng mist_swam không tồn tại/);
  });
  for (const [r, cap] of [['mist_swamp', 45], ['gear_citadel', 55]] as const) {
    it(`${r}: 200 seed đều ≤ ${cap} quái; seed không vượt trần giữ nguyên từng bit`, () => {
      let over = 0;
      for (const s of seeds) {
        const a = before(r, s);
        const b = now(r, s);
        expect(enemies(b), `${r} ${s}`).toBeLessThanOrEqual(cap);
        if (enemies(a) <= cap) expect(b.spawns, `${r} ${s}`).toEqual(a.spawns);
        else over++;
      }
      expect(over).toBeGreaterThan(0);
    });
  }
  for (const r of ['forest', 'crystal_mine', 'sun_moon_castle']) {
    it(`${r}: không trần, 200 seed giống hệt trước`, () => {
      for (const s of seeds) expect(now(r, s).spawns, `${r} ${s}`).toEqual(before(r, s).spawns);
    });
  }
  it('nhóm 2 người vẫn dùng trần nhóm (không bị trần một mình đè)', () => {
    const g = resolveLevel(content, 'gen:gear_citadel:c2', 40, undefined, 2).level;
    expect(enemies(g)).toBeGreaterThan(55);
  });
});
