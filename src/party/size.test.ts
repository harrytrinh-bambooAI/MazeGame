// 0.9.2b (K-251229-353) · AC-092-11-8 (PD-535): ảnh làng chung 6 bé ≤ 2048 byte mỗi tin `snap` @20 Hz (Ben đo lại trên Fly sau).
// Đo byte THẬT của tin phát ra `JSON.stringify({ k:'snap', ... })` (đúng dạng đi qua relay) từ World làng chung 6 bé THẬT (cờ `party6`, K-251229-356;
// bản K-353 dựng 3 bé rồi nhân bản ghi hero). Mỗi bé nhận cùng một tin (host phát `*`/`all` một lần) nên "một người nhận" = một tin.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { resolveLevel } from '@/sim/resolveLevel';
import { NO_INPUT, type HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { ROOM_MAX_P6 } from '@/net/protocol';

const content = getContent();
const LIMIT = 2048;
const CLASSES = ['guardian', 'ranger', 'mage', 'guardian', 'ranger', 'mage'] as const;

function village(): World {
  const level = resolveLevel(content, 'village', 10, undefined, ROOM_MAX_P6).level;
  const seats = CLASSES.map((cls) => ({ stats: referenceHeroStats(content, cls, 10), gear: referenceHeroGear(content, cls, 10), petId: null }));
  return new World(level, content, { seed: 'p6-size', party: seats, party6: true });
}
const wire = (n: number, d: unknown, ev: unknown[] = []) => JSON.stringify({ k: 'snap', n, d, ev });
const bytes = (s: string) => new TextEncoder().encode(s).length;
/** Sáu bé đi bộ theo 6 hướng khác nhau + vài cú đánh/tương tác: ca xấu cho delta (mọi bé đổi vị trí mỗi ảnh). */
const walk = (tick: number): HeroInput[] =>
  Array.from({ length: ROOM_MAX_P6 }, (_, i) => ({ ...NO_INPUT, mx: Math.cos((i * Math.PI) / 3), my: Math.sin((i * Math.PI) / 3), attack: tick % 20 === i, interact: tick % 30 === i }) as HeroInput);

describe('Cỡ ảnh làng chung 6 bé (AC-092-11-8, PD-535)', () => {
  it('ảnh dựng đủ 6 bản ghi hero (chỗ 0..5)', () => {
    const w = village();
    w.step(walk(0));
    expect(Object.keys(JSON.parse(wire(-1, w.netFull())).d.h)).toHaveLength(ROOM_MAX_P6);
  });
  it('ảnh đầy đủ (nối lại / định kỳ) 6 bé ≤ 2048 byte', () => {
    const w = village();
    w.step(walk(0));
    const full = bytes(wire(-1, w.netFull()));
    expect(full).toBeLessThanOrEqual(LIMIT);
  });
  it('mọi ảnh delta @20 Hz trong 20 giây, 6 bé đi liên tục: lớn nhất ≤ 2048 byte', () => {
    const w = village();
    w.netSnapshot();
    w.netTap = true;
    let max = 0;
    let sum = 0;
    let count = 0;
    for (let i = 0; i < 1200; i++) {
      w.step(walk(i));
      w.drainEvents();
      if ((i + 1) % 3 === 0) {
        const s = bytes(wire(i, w.netSnapshot(), w.takeNetEvents()));
        max = Math.max(max, s);
        sum += s;
        count++;
      }
    }
    expect(count).toBe(400);
    expect(max).toBeLessThanOrEqual(LIMIT);
    expect(sum / count).toBeLessThan(LIMIT);
  });
});
