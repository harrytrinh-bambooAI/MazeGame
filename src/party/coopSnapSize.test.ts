// TECH-103 mục 3.6 · cỡ tin lúc quái đã bị đánh (N10, N11): ảnh đầy đủ đi qua bộ chia `splitSnap` thật, không tin nào quá 16 KB.
import { emptyFrame, mergeSnap, type NetFrame } from '@/sim/netSnapshot';
import { hurtAll, mkZone } from '@/sim/quests/coopZoneKit';
import { splitSnap, snapBytes } from './snapSplit';

const CAP = 16_384;
const wire = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

for (const id of ['coop_swamp', 'coop_citadel', 'coop_castle'])
  for (const n of [3, 6])
    it(`${id} ${n} bé: mọi tin dưới 16 KB, ghép lại đủ quái`, () => {
      const w = hurtAll(mkZone(id, n));
      const d = w.netFull();
      const parts = splitSnap({ k: 'snap', n: 1, full: true, d: d as never }, w.heroes.map((h) => h.pos), () => 2);
      const sizes = parts.map((p) => snapBytes(p));
      console.log(`[cỡ tin đã đánh] ${id} ${n} bé: ${snapBytes(d)} byte trước khi chia, tin lớn nhất ${Math.max(...sizes)} byte, ${parts.length} tin, ${w.enemies.length} quái`);
      expect(w.enemies.filter((e) => e.hp < e.maxHp).length).toBeGreaterThan(0);
      expect(Math.max(...sizes)).toBeLessThan(CAP);
      const whole = mergeSnap(emptyFrame(), wire(d) as never);
      const joined = parts.reduce<NetFrame>((f, p) => mergeSnap(f, wire(p.d) as never), emptyFrame());
      expect(joined.e).toEqual(whole.e);
      expect(joined.q).toEqual(whole.q);
    });
