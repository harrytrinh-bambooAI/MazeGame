// #63 · AC-103G-63-1/2/5/7: đường bay, «+N», số cấp, trần 10 vật.
import { describe, expect, it, vi } from 'vitest';
import { FLY, LootFly, type FlyGeo, type FlySlot, type Loot } from './lootFly';

const geo = (over: Partial<FlyGeo> = {}): FlyGeo => ({ k: 1, gold: { x: 130, y: 122 }, bag: { x: 330, y: 63 }, frameRight: 320, reduce: false, ...over });
const loot = (over: Partial<Loot> = {}): Loot => ({ x: 500, y: 250, gold: 12, items: [], ...over });
const item = (autoSold = false) => ({ icon: 'sword', color: '#4da3ff', autoSold });
const on = (m: LootFly): FlySlot[] => m.slots.filter((s) => s.on);
const run = (m: LootFly, ms: number, dt = 16) => {
  for (let t = 0; t < ms; t += dt) m.step(Math.min(dt, ms - t));
};

describe('AC-103G-63-1 vàng bay về ô vàng', () => {
  it('đồng vàng rời chỗ rơi, tới ô vàng trong ≤ 0,8 s rồi mới hiện «+N»', () => {
    const m = new LootFly();
    m.add(loot(), geo());
    const c = on(m)[0]!;
    expect([c.x, c.y]).toEqual([500, 250]);
    run(m, 560);
    expect(m.goldLabel()).toBeNull();
    run(m, 240);
    expect(on(m)).toHaveLength(0);
    expect([Math.round(c.x), Math.round(c.y)]).toEqual([130, 122]);
    expect(m.goldLabel()).toBe('+12');
    expect(FLY.popMs + FLY.flyMs).toBeLessThanOrEqual(800);
  });

  it('tới trong 1 s thì cộng một số, nảy lại; hết 1 s về tổng, lượt sau đếm lại', () => {
    const m = new LootFly();
    m.add(loot({ gold: 30 }), geo());
    run(m, 900);
    m.add(loot({ gold: 13 }), geo());
    run(m, 600);
    expect(m.goldLabel()).toBe('+43');
    run(m, 90);
    expect(m.goldScale(false)).toBeGreaterThan(1);
    run(m, FLY.holdMs);
    expect(m.goldLabel()).toBeNull();
    expect(m.goldScale(false)).toBe(1);
    m.add(loot({ gold: 5 }), geo());
    run(m, 600);
    expect(m.goldLabel()).toBe('+5');
  });

  it('0 vàng và không món: không vẽ gì', () => {
    const m = new LootFly();
    m.add(loot({ gold: 0 }), geo());
    expect(on(m)).toHaveLength(0);
  });

  it('đường vàng không đi qua thanh máu, mana của khung trái (chỗ rơi khắp phần phải khung)', () => {
    for (let sx = 330; sx <= 900; sx += 20)
      for (let sy = 20; sy <= 480; sy += 20) {
        const m = new LootFly();
        m.add(loot({ x: sx, y: sy }), geo());
        const c = on(m)[0]!;
        while (c.on) {
          expect(c.x < 306 && c.y < 96 && c.y > 28,  `${sx},${sy} → ${c.x},${c.y}`).toBe(false);
          m.step(10);
        }
      }
  });

  it('tạm dừng (dt 0) thì đứng nguyên', () => {
    const m = new LootFly();
    m.add(loot(), geo());
    run(m, 300);
    const x = on(m)[0]!.x;
    m.step(0);
    expect(on(m)[0]!.x).toBe(x);
  });
});

describe('AC-103G-63-2 đồ về Balo', () => {
  it('món giữ bay về nút Balo (+12), cách nhau 0,09 s, tới nơi thì nút nảy', () => {
    const bag = vi.fn();
    const m = new LootFly(bag);
    m.add(loot({ gold: 0, items: [item(), item()] }), geo());
    const [a, b] = on(m);
    expect(a!.age === 0).toBe(true);
    expect(b!.age).toBe(-FLY.gapMs);
    expect(b!.size).toBe(0);
    run(m, 800);
    expect([Math.round(a!.x), Math.round(a!.y)]).toEqual([330, 75]);
    expect(bag).toHaveBeenCalledTimes(2);
  });

  it('món tự bán: đứng 0,12 s tại chỗ rơi rồi một đồng vàng bay, tiền không cộng hai lần, không nảy Balo', () => {
    const bag = vi.fn();
    const m = new LootFly(bag);
    m.add(loot({ gold: 40, items: [item(true)] }), geo());
    expect(on(m).map((s) => [s.kind, s.mode])).toEqual([['item', 'sell'], ['coin', 'fly']]);
    run(m, 100);
    expect(on(m)[0]!.size).toBe(32);
    run(m, 40);
    expect(on(m).map((s) => s.kind)).toEqual(['coin']);
    run(m, 660);
    expect(m.goldLabel()).toBe('+40');
    expect(bag).not.toHaveBeenCalled();
  });

  it('máy không có nút Balo: bay về chip cấp', () => {
    const m = new LootFly();
    m.add(loot({ gold: 0, items: [item()] }), geo({ chip: { x: 66, y: 92 } }));
    const s = on(m)[0]!;
    run(m, 700);
    expect([Math.round(s.x), Math.round(s.y)]).toEqual([66, 92]);
  });
});

describe('AC-103G-63-7 trần vật bay', () => {
  it('tối đa 10 cùng lúc, dùng lại đúng các ô; quá trần vàng vẫn cộng, Balo vẫn nảy', () => {
    const bag = vi.fn();
    const m = new LootFly(bag);
    const slots = [...m.slots];
    for (let i = 0; i < 10; i++) m.add(loot({ gold: 1 }), geo());
    m.add(loot({ gold: 7, items: [item()] }), geo());
    expect(on(m)).toHaveLength(FLY.max);
    expect(m.goldLabel()).toBe('+7');
    expect(bag).toHaveBeenCalledTimes(1);
    run(m, 700);
    m.add(loot(), geo());
    expect(m.slots).toHaveLength(FLY.max);
    m.slots.forEach((s, i) => expect(s).toBe(slots[i]));
  });
});

describe('AC-103G-63-3 số cấp', () => {
  it('1 s: vào 1,5 → 1, đứng, mờ; lên nhiều cấp chỉ giữ số cuối', () => {
    const m = new LootFly();
    expect(m.levelLook(false)).toBeNull();
    m.level(12);
    m.level(13);
    expect(m.levelN).toBe(13);
    expect(m.levelLook(false)).toEqual({ alpha: 1, scale: 1.5 });
    run(m, 500);
    expect(m.levelLook(false)).toEqual({ alpha: 1, scale: 1 });
    run(m, 410);
    expect(m.levelLook(false)!.alpha).toBeLessThan(1);
    run(m, 100);
    expect(m.levelLook(false)).toBeNull();
  });
});

describe('AC-103G-63-5 giảm chuyển động', () => {
  const calm = geo({ reduce: true });
  it('vàng: không bay, «+N» hiện ngay, không nảy, ≤ 1 s', () => {
    const m = new LootFly();
    m.add(loot(), calm);
    expect(on(m)).toHaveLength(0);
    expect(m.goldLabel()).toBe('+12');
    expect(m.goldScale(true)).toBe(1);
    run(m, 1000);
    expect(m.goldLabel()).toBeNull();
  });
  it('món: đứng yên dưới nút Balo, tối đa 3, cách 44 px, 1 s; món tự bán chỉ thành tiền', () => {
    const bag = vi.fn();
    const m = new LootFly(bag);
    m.add(loot({ gold: 3, items: [item(), item(), item(), item(), item(true)] }), calm);
    expect(on(m).map((s) => s.x)).toEqual([286, 330, 374]);
    run(m, 500);
    expect(on(m).map((s) => s.x)).toEqual([286, 330, 374]);
    run(m, 500);
    expect(on(m)).toHaveLength(0);
    expect(bag).not.toHaveBeenCalled();
  });
  it('lên cấp cùng lúc với đồ: số cấp trước, món sau khi số tắt; số cấp tĩnh', () => {
    const m = new LootFly();
    m.level(5);
    m.add(loot({ gold: 0, items: [item()] }), calm);
    expect(m.levelLook(true)).toEqual({ alpha: 1, scale: 1 });
    expect(on(m)[0]!.size).toBe(0);
    run(m, 1008);
    expect(m.levelLook(true)).toBeNull();
    expect(on(m)[0]!.size).toBeGreaterThan(0);
  });
});
