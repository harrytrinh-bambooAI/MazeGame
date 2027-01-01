// K-260101-136 (TECH-101 T7, AC-101-3-1..5): 6 màu ghế, số ghế còn giữ, ô HUD 6, thẻ tên không chồng, chấm bản đồ nhỏ, thẻ của bé đã rời.
import { describe, expect, it, vi } from 'vitest';
vi.mock('phaser', () => ({ default: { Scenes: { Events: { SHUTDOWN: 'shutdown' } } } }));
import { bigParty, heldCount, hud6Tiles } from '@/game/view/seats';
vi.mock('@/game/config', () => ({ DEPTH: { fx: 100000 }, RES: 1, FONT_TITLE: 'x' }));
import { clusterDots } from '@/game/view/minimapDots6';
import { TagLayout, overlapPairs, type TagIn } from '@/game/view/partyTags6';
import { PartyMarks, SEAT_COLORS, SEAT_CSS } from '@/game/view/partyMarks';
import type { World } from '@/sim/world';

const kid = (seat: number, x: number, y: number, w = 70): TagIn => ({ seat, me: seat === 0, x, y, down: false, w });
const clump = (n: number) => Array.from({ length: n }, (_, i) => kid(i, 500 + i * 6, 500 + i * 3));
const none = { tip: false, zone: null, cssW: 667 };

describe('màu và ghế', () => {
  it('AC-101-3-1: 6 màu, 3 màu đầu giữ nguyên', () => {
    expect([...SEAT_CSS]).toEqual(['#2DE2FF', '#FF7AB8', '#B8FF3C', '#FFFFFF', '#3F7DFF', '#12A577']);
    expect(SEAT_COLORS.map((c) => `#${c.toString(16).padStart(6, '0').toUpperCase()}`)).toEqual([...SEAT_CSS]);
  });
  it('AC-101-3-5: xét ghế còn giữ (−1 = đã rời hẳn)', () => {
    expect(heldCount([0, 1, -1, 3])).toBe(3);
    expect(bigParty([0, 1, -1, 3])).toBe(false);
    expect(bigParty([0, 1, 2, 3])).toBe(true);
  });
  it('ô HUD: mình trước, bạn theo ghế, bỏ ghế đã rời (số giữ nguyên), bé chờ không có số', () => {
    const members = [0, 2, 3, 4, 5, 7].map((seat) => ({ seat }));
    expect(hud6Tiles([0, -1, 2, 3, 4, 5], 2, members)).toEqual([
      { lan: 2, seat: 2 }, { lan: 0, seat: 0 }, { lan: 3, seat: 3 }, { lan: 4, seat: 4 }, { lan: 5, seat: 5 }, { lan: 7, seat: null },
    ]);
  });
});

describe('thẻ tên đội 4–6', () => {
  it('AC-101-3-2: 6 bé đứng sát: 0 cặp chồng, mình trên đầu, bạn dưới chân 2 cột, hàng cách 19 px', () => {
    const tags = clump(6);
    const out = new TagLayout().step(tags, 0, 1, none);
    expect(overlapPairs(out, 1)).toBe(0);
    expect(out.find((b) => b.seat === 0)!.low).toBe(false);
    const low = out.filter((b) => b.low);
    expect(low.length).toBe(5);
    expect([...new Set(low.map((b) => b.y))].sort((a, b) => a - b).map((y, i, a) => (i ? y - a[i - 1]! : 0))).toEqual([0, 19, 19]);
    expect(Math.min(...low.map((b) => b.y - 17))).toBeGreaterThanOrEqual(Math.max(...tags.map((t) => t.y)) + 33 + 3);
  });
  it('tên dài: một hàng ≤ 178 px ở màn hẹp, ≤ 260 ở màn rộng', () => {
    for (const [cssW, max] of [[667, 178], [932, 260]] as const) {
      const out = new TagLayout().step(clump(6).map((t) => ({ ...t, w: 200 })), 0, 1, { ...none, cssW });
      for (const y of new Set(out.filter((b) => b.low).map((b) => b.y))) {
        const row = out.filter((b) => b.low && b.y === y);
        expect(Math.max(...row.map((b) => b.x + b.w / 2)) - Math.min(...row.map((b) => b.x - b.w / 2))).toBeLessThanOrEqual(max + 0.01);
      }
    }
  });
  it('đứng riêng: trên đầu; dòng mách trùm đang hiện: thẻ của mình xuống chân', () => {
    const apart = Array.from({ length: 4 }, (_, i) => kid(i, 100 + i * 250, 500));
    expect(new TagLayout().step(apart, 0, 1, none).every((b) => !b.low)).toBe(true);
    expect(new TagLayout().step(apart, 0, 1, { ...none, tip: true }).filter((b) => b.low).map((b) => b.seat)).toEqual([0]);
  });
  it('tách cụm giữ kiểu xếp ≥ 300 ms; gộp cụm thì đổi ngay (không chồng)', () => {
    const l = new TagLayout();
    const near = [kid(0, 500, 500), kid(1, 510, 500)];
    const far = [kid(0, 500, 500), kid(1, 700, 500)];
    expect(l.step(near, 0, 1, none)[1]!.low).toBe(true);
    expect(l.step(far, 100, 1, none)[1]!.low).toBe(true);
    expect(l.step(far, 301, 1, none)[1]!.low).toBe(false);
    expect(l.step(near, 310, 1, none)[1]!.low).toBe(true);
  });
  it('6 bé chạy đan nhau 6 s: luôn 0 cặp chồng, thẻ không đổi trên/dưới quá 1 lần mỗi 300 ms', () => {
    const l = new TagLayout();
    const flips: number[][] = Array.from({ length: 6 }, () => []);
    let prev: boolean[] = [];
    for (let now = 0; now < 6000; now += 16) {
      const tags = Array.from({ length: 6 }, (_, i) => kid(i, 500 + Math.sin(now / 700 + i) * 160, 500 + Math.cos(now / 900 + i * 2) * 90));
      const out = l.step(tags, now, 1, none);
      expect(overlapPairs(out, 1)).toBe(0);
      const low = tags.map((t) => out.find((b) => b.seat === t.seat)!.low);
      low.forEach((v, i) => prev.length && v !== prev[i] && v === false && flips[i]!.push(now));
      prev = low;
    }
    for (const f of flips) for (let k = 1; k < f.length; k++) expect(f[k]! - f[k - 1]!).toBeGreaterThanOrEqual(300);
  });
});

describe('bản đồ nhỏ', () => {
  it('AC-101-3-3: 6 chấm trùng chỗ dàn 3 cột, không chồng, trong khung', () => {
    const frame = { x: 0, y: 0, w: 120, h: 120 };
    const out = clusterDots(Array.from({ length: 6 }, () => ({ x: 2, y: 2 })), 15, frame);
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) expect(Math.hypot(out[i]!.x - out[j]!.x, out[i]!.y - out[j]!.y)).toBeGreaterThanOrEqual(15 - 0.5);
    for (const p of out) expect(Math.min(p.x, p.y)).toBeGreaterThanOrEqual(7.5);
  });
});

describe('K-260101-131: thẻ của bé đã rời', () => {
  const fake = () => {
    const made: { visible: boolean; text: string }[] = [];
    const obj = (text = '') => {
      const o: Record<string, unknown> = { visible: true, text, get width() { return 7 * (this.text as string).length; } };
      const p: unknown = new Proxy(o, { get: (t, k: string) => (k in t ? t[k] : k === 'setVisible' ? (v: boolean) => ((t['visible'] = v), p) : k === 'setText' ? (v: string) => ((t['text'] = v), p) : () => p) });
      made.push(o as never);
      return p;
    };
    return { made, scene: { add: { graphics: () => obj(), text: (_x: number, _y: number, t: string) => obj(t) }, events: { once: () => {} }, cameras: { main: { width: 667, zoom: 1, worldView: { x: 0, y: 0 } } }, scale: { displaySize: { width: 667 } } } };
  };
  it('đội 6: tên ngắn hiện đủ, tên dài cắt «…»', () => {
    const { made, scene } = fake();
    const heroes = Array.from({ length: 6 }, (_, seat) => ({ seat, pos: { x: seat * 300, y: 300 }, state: 'idle', removed: false, reviveMs: 0, downedUntil: 0 }));
    const names = ['Bo', 'Sữa', 'Kem', 'Mít Ướt', 'Dâu Tây', 'Chuối Tiêu Xanh'].map((n) => ({ n, cls: 'mage' }));
    const marks = new PartyMarks(scene as never, { heroes, time: 0 } as unknown as World, names, 0, () => false, () => null, () => undefined, () => [0, 1, 2, 3, 4, 5]);
    marks.update(0);
    marks.update(16);
    const shown = made.filter((o) => o.visible).map((o) => o.text);
    expect(shown).toEqual(expect.arrayContaining(['Bo', 'Sữa', 'Kem', 'Mít Ướt']));
    expect(shown.some((t) => t.startsWith('Chuối') && t.endsWith('…'))).toBe(true);
  });
  it('đội 6: thanh trùm che chỗ trên đầu mình thì thẻ của mình xuống chân', () => {
    const heroes = Array.from({ length: 6 }, (_, seat) => ({ seat, pos: { x: seat * 300, y: 300 }, state: 'idle', removed: false, reviveMs: 0, downedUntil: 0 }));
    for (const [top, low] of [[0, false], [120, false], [200, true]] as const) {
      const { scene } = fake();
      const marks = new PartyMarks(scene as never, { heroes, time: 0 } as unknown as World, [], 0, () => false, () => null, () => undefined, () => [0, 1, 2, 3, 4, 5], () => ({ zone: null, tip: false, top }));
      marks.update(0);
      expect(marks.big!.boxes.find((b) => b.seat === 0)!.low).toBe(low);
    }
  });
  for (const n of [2, 3, 6]) {
    it(`đội ${n}: bé đã rời hẳn không còn thẻ tên; bé mất mạng thì còn`, () => {
      const { made, scene } = fake();
      const heroes = Array.from({ length: n }, (_, seat) => ({ seat, pos: { x: seat * 300, y: 300 }, state: 'idle', removed: false, reviveMs: 0, downedUntil: 0 }));
      const party = heroes.map((h) => h.seat);
      const names = heroes.map((h) => ({ n: `Be${h.seat}`, cls: 'mage' }));
      const marks = new PartyMarks(scene as never, { heroes, time: 0 } as unknown as World, names, 0, () => false, () => null, () => undefined, () => party);
      const shown = () => made.some((o) => o.text === `Be${n - 1}` && o.visible);
      heroes[n - 1]!.removed = true;
      marks.update(0);
      expect(shown()).toBe(true);
      party[n - 1] = -1;
      marks.update(16);
      expect(shown()).toBe(false);
    });
  }
});
