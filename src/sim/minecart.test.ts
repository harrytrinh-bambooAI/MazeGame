// Xe mỏ + bộ ghi (Mỏ Pha Lê): đống đá chắn ngõ cụt có rương; gạt bộ ghi → đẩy xe → xe phá đá; nhánh cụt → nút đặt lại.
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { Tile } from './grid';
import { MINECART_ID, type MineCartInstance } from './mechanisms/minecart';
import { resolveLevel } from './resolveLevel';
import { validateLevel } from './validate';
import { World } from './world';

const content = getContent();

function seedWithCart() {
  for (let i = 0; i < 40; i++) if (resolveLevel(content, `gen:crystal_mine:m${i}`, 11).level.spawns.some((s) => s.kind === 'mcart')) return `m${i}`;
  return '';
}

function makeWorld(seed: string) {
  const r = resolveLevel(content, `gen:crystal_mine:${seed}`, 11);
  const b = baseStats(content.classes.get('guardian')!, content.progression, 15);
  const w = new World(r.level, content, { seed: 's', heroStats: { ...b, hp: b.hp * 2, atk: b.atk * 2, def: b.def * 2 } });
  const inst = w.mechs.find((m) => m.id === MINECART_ID)!.inst as MineCartInstance;
  return { r, w, inst };
}

describe('xe mỏ + bộ ghi Mỏ Pha Lê', () => {
  it('nhiều mê cung Mỏ có xe mỏ; màn hợp lệ (giải được)', () => {
    let n = 0;
    for (let i = 0; i < 40; i++) {
      const r = resolveLevel(content, `gen:crystal_mine:m${i}`, 11);
      expect(validateLevel(r.level).errors, `seed m${i}`).toEqual([]);
      if (r.level.spawns.some((s) => s.kind === 'mcart')) n++;
    }
    expect(n).toBeGreaterThan(5);
  });

  it('nhánh cụt → xe dừng, nút đặt lại đưa xe về; nhánh thẳng → phá đá; ngồi lên xe thì đi cùng', () => {
    const { w, inst } = makeWorld(seedWithCart());
    const c = inst.carts[0]!;
    expect(c.rubble.every((s) => w.grid.get(s.tx, s.ty) === Tile.Wall)).toBe(true);
    const near = (s: { tx: number; ty: number }) => (t: { tx: number; ty: number }) => t.tx === s.tx && t.ty === s.ty;
    const run = (frames: number) => {
      for (let i = 0; i < frames; i++) w.step({ move: { x: 0, y: 0 } } as never);
    };
    // Mặc định chọn nhánh cụt.
    expect(c.straight).toBe(false);
    w.hero.pos = { x: c.cart.tx * 64 + 32, y: c.cart.ty * 64 + 32 };
    expect(inst.interact!(w, near(c.cart), w.hero)).toBe(true);
    for (let i = 0; i < 60 * 4 && c.state !== 'stuck'; i++) run(1);
    expect(c.state).toBe('stuck');
    // Ngồi lên xe: anh hùng tới cuối nhánh cụt cùng xe.
    expect(Math.hypot(w.hero.pos.x - c.pos.x, w.hero.pos.y - c.pos.y)).toBeLessThan(2);
    expect(w.grid.isSolid(Math.floor(w.hero.pos.x / 64), Math.floor(w.hero.pos.y / 64))).toBe(false);
    expect(inst.interact!(w, near(c.reset!), w.hero)).toBe(true);
    expect(c.state).toBe('idle');
    expect(inst.interact!(w, near(c.switch!), w.hero)).toBe(true);
    expect(c.straight).toBe(true);
    // Lưu/khôi phục giữa chừng giữ bộ ghi.
    const snap = inst.snapshot!();
    expect(inst.interact!(w, near(c.cart), w.hero)).toBe(true);
    run(60 * 4);
    expect(c.state).toBe('done');
    expect(c.rubble.every((s) => w.grid.get(s.tx, s.ty) === Tile.Floor)).toBe(true);
    const { w: w2, inst: i2 } = makeWorld(seedWithCart());
    i2.restore!(w2, snap);
    expect(i2.carts[0]!.straight).toBe(true);
    i2.restore!(w2, inst.snapshot!());
    expect(i2.carts[0]!.rubble.every((s) => w2.grid.get(s.tx, s.ty) === Tile.Floor)).toBe(true);
  });

  it('quái đứng trên ray bị xe chạy qua → choáng 2 s', () => {
    const { w, inst } = makeWorld(seedWithCart());
    const c = inst.carts[0]!;
    const e = w.enemies.find((x) => x.alive)!;
    const [mx, my] = c.main[c.j]!;
    e.pos = { x: mx * 64 + 32, y: my * 64 + 32 };
    w.hero.pos = { x: c.cart.tx * 64 + 32 + 400, y: c.cart.ty * 64 + 32 };
    inst.interact!(w, (t) => t.tx === c.cart.tx && t.ty === c.cart.ty, w.hero);
    let stunned = false;
    for (let i = 0; i < 60 * 3 && !stunned; i++) {
      e.pos = { x: mx * 64 + 32, y: my * 64 + 32 };
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      stunned = w.drainEvents().some((ev) => ev.type === 'bossFx' && ev.fx === 'cart_stun');
    }
    expect(stunned).toBe(true);
    expect(e.freezeUntil - w.time).toBeGreaterThan(1500);
  });

  it('bot gạt bộ ghi, đẩy xe, phá đá', () => {
    const { w } = makeWorld(seedWithCart());
    const rubble = w.level.spawns.filter((s) => s.kind === 'mrubble');
    const bot = new Bot(w);
    for (let t = 0; t < 60 * 60 * 15 && rubble.some((g) => w.grid.get(g.tx, g.ty) !== Tile.Floor); t++) w.step(bot.input());
    expect(rubble.every((g) => w.grid.get(g.tx, g.ty) === Tile.Floor)).toBe(true);
  }, 300_000);
});
