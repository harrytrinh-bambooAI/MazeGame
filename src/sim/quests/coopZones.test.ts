// TECH-103 N9 · ba vùng sau chạy qua đường thật: sinh màn đủ vật, ảnh đầy đủ dưới trần một tin. Bài luật chơi thuộc N10, N11.
import { referenceHeroStats } from '@/domain/testing/heroes';
import { resolveLevel } from '../resolveLevel';
import { World } from '../world';
import { content } from './coopKit';

const THREE = ['coop_swamp', 'coop_citadel', 'coop_castle'].map((id) => content.coopQuests.find((q) => q.id === id) ?? { id, region: '', stages: [] });
const LV: Record<string, number> = { coop_swamp: 25, coop_citadel: 35, coop_castle: 45 };
const level = (q: { id: string; region: string }, seed: string, n: number) => resolveLevel(content, `gen:${q.region}:${seed}|s=${q.id}`, LV[q.id]!, undefined, n).level;

for (const q of THREE)
  describe(q.id, () => {
    it('màn sinh được ở nhiều hạt giống, mọi số bé: đủ vật, không hai vật trùng ô', () => {
      const want = q.stages.reduce((a, s) => a + s.target, 0);
      for (let i = 0; i < 25; i++)
        for (const n of [1, 2, 3, 6]) {
          const objs = level(q, `seed${i}`, n).spawns.filter((x) => x.questId && x.kind !== 'enemy');
          expect(objs).toHaveLength(want);
          expect(new Set(objs.map((x) => `${x.tx},${x.ty}`)).size).toBe(want);
        }
    });

    for (const n of [3, 6])
      it(`ảnh đầy đủ ${n} bé dưới trần một tin`, () => {
        const lv = level(q, 'abc12345', n);
        const party = Array.from({ length: n }, () => ({ stats: referenceHeroStats(content, 'guardian', LV[q.id]!) }));
        const w = new World(lv, content, { seed: 's', party, coopQuests: true, partyCap: 6 });
        for (const s of lv.spawns) if (s.questId) w.questDone.add(s.id);
        const size = new TextEncoder().encode(JSON.stringify(w.netFull())).length;
        console.log(`[cỡ tin] ${q.id} ${n} bé: ${size} byte`);
        expect(size).toBeLessThan(15_000); // MAX_SNAP_BYTES (party/snapSplit)
      });
  });
