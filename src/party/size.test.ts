// 0.9.2b (K-251229-353) · AC-092-11-8 (PD-535): ảnh làng chung 6 bé ≤ 2048 byte mỗi tin `snap` @20 Hz (Ben đo lại trên Fly sau).
// Đo byte THẬT của tin phát ra `JSON.stringify({ k:'snap', ... })` (đúng dạng đi qua relay). `World` hiện chỉ dựng tối đa 3 hero (MAX_PARTY, sim của Ben,
// không sửa ở thẻ này) → ảnh 6 bé = ảnh thật của World làng 3 bé + 3 bản ghi hero thật nhân thêm ở chỗ 3..5 (cùng dạng, vị trí dịch đi).
// Mỗi bé nhận cùng một tin (host phát `*`/`all` một lần) nên "một người nhận" = một tin.
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { referenceHeroGear, referenceHeroStats } from '@/domain/testing/heroes';
import { resolveLevel } from '@/sim/resolveLevel';
import { NO_INPUT, type HeroInput } from '@/sim/types';
import { World } from '@/sim/world';
import { MAX_MEMBERS, ROOM_MAX_P6 } from '@/net/protocol';

const content = getContent();
const LIMIT = 2048;
const CLASSES = ['guardian', 'ranger', 'mage', 'guardian', 'ranger', 'mage'] as const;

function village(): World {
  const level = resolveLevel(content, 'village', 10, undefined, MAX_MEMBERS).level;
  const seats = CLASSES.slice(0, MAX_MEMBERS).map((cls) => ({ stats: referenceHeroStats(content, cls, 10), gear: referenceHeroGear(content, cls, 10), petId: null }));
  return new World(level, content, { seed: 'p6-size', party: seats });
}
/** Nhân 3 bản ghi hero thật thành 6 (chỗ 3..5 = bản của chỗ 0..2 lệch vị trí) rồi đóng thành tin `snap`. */
function six(d: Record<string, any>): Record<string, any> {
  const h: Record<string, any> = { ...(d.h ?? {}) };
  for (let i = 0; i < MAX_MEMBERS; i++) {
    const r = h[String(i)];
    if (r) h[String(i + MAX_MEMBERS)] = JSON.parse(JSON.stringify(r).replace(/(\"x\":)(-?[0-9.]+)/, (_m, a, b) => a + (Number(b) + 1.25)));
  }
  return { ...d, h };
}
const wire = (n: number, d: unknown, ev: unknown[] = []) => JSON.stringify({ k: 'snap', n, d: six(d as Record<string, any>), ev });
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
