// Xe mỏ + bộ ghi (Mỏ Pha Lê): đống đá chắn ngõ cụt có rương; gạt bộ ghi → đẩy xe → xe phá đá; nhánh cụt → nút đặt lại.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getContent } from '@/content';
import { baseStats } from '@/domain/character/stats';
import { Bot } from './bot';
import { Tile } from './grid';
import { CART_HORN_MS, MINECART_ID, type MineCartInstance } from './mechanisms/minecart';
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

// ---------------------------------------------------------------- Lô 2 tự động hoá (Docs/qa/AUTOMATION-PLAN.md) — Sven
describe('xe mỏ Mỏ Pha Lê · Lô 2', () => {
  const idle = (w: World, frames: number) => {
    for (let i = 0; i < frames; i++) w.step({ mx: 0, my: 0, attack: false, interact: false });
  };
  const at = (s: { tx: number; ty: number }) => (t: { tx: number; ty: number }) => t.tx === s.tx && t.ty === s.ty;

  // AC-M4MINE-03-3 v1.06 / PD-409 dự phòng: còi sim giữ CART_HORN_MS = 600 ms (golden n=1) + đèn báo sớm ở lớp hình
  // (src/game/view/cartWarn.ts WARN_LEAD_MS, đèn sáng khi xe còn ≤ WARN_LEAD_MS tới ô) → tổng cảnh báo ≥ 1 s.
  // Sim không được import game (luật phân lớp) → đọc hằng WARN_LEAD_MS từ mã nguồn; hành vi đèn: cartWarn.test.ts.
  it('TC-M4MINE-03-4 sau nút đặt lại: còi sim 600 ms + đèn lớp hình, tổng báo trước ≥ 1 s', () => {
    const { w, inst } = makeWorld(seedWithCart());
    w.enemies.length = 0;
    const c = inst.carts[0]!;
    w.hero.pos = { x: c.cart.tx * 64 + 32 + 400, y: c.cart.ty * 64 + 32 };
    expect(inst.interact!(w, at(c.cart), w.hero)).toBe(true);
    for (let i = 0; i < 60 * 4 && c.state !== 'stuck'; i++) idle(w, 1);
    expect(c.state).toBe('stuck');
    expect(inst.interact!(w, at(c.reset!), w.hero)).toBe(true);
    expect(c.state).toBe('idle');
    w.drainEvents();
    expect(inst.interact!(w, at(c.cart), w.hero)).toBe(true);
    const hornAt = w.drainEvents().some((e) => e.type === 'bossFx' && e.fx === 'cart_horn') ? w.time : -1;
    expect(hornAt).toBeGreaterThanOrEqual(0);
    let goAt = -1;
    for (let i = 0; i < 60 * 3 && goAt < 0; i++) {
      idle(w, 1);
      if (c.state === 'moving') goAt = w.time;
    }
    expect(goAt).toBeGreaterThan(0);
    expect(CART_HORN_MS).toBe(600);
    expect(goAt - hornAt, 'còi sim báo trước (ms)').toBeGreaterThanOrEqual(CART_HORN_MS);
    const src = readFileSync(fileURLToPath(new URL('../game/view/cartWarn.ts', import.meta.url)), 'utf8');
    const lead = Number(/export const WARN_LEAD_MS = (\d+)/.exec(src)?.[1]);
    expect(lead, 'đèn lớp hình bật trước khi xe tới (ms)').toBeGreaterThanOrEqual(1000);
    expect(Math.max(lead, goAt - hornAt), 'tổng cảnh báo còi + đèn (ms)').toBeGreaterThanOrEqual(1000);
  });

  it('TC-M4MINE-04-2 quái ngoài ray (sát cạnh ray) không bị choáng, không mất máu khi xe chạy qua', () => {
    const { w, inst } = makeWorld(seedWithCart());
    const c = inst.carts[0]!;
    const rail = new Set([...c.main, ...c.alt].map(([x, y]) => `${x},${y}`));
    // Ô sàn sát ray (vuông góc với ray chính), không nằm trên ray.
    let side: [number, number] | null = null;
    for (const [x, y] of c.main.slice(1)) {
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) {
        const t: [number, number] = [x + dx, y + dy];
        if (!side && !rail.has(`${t[0]},${t[1]}`) && w.grid.get(t[0], t[1]) === Tile.Floor) side = t;
      }
    }
    expect(side).not.toBeNull();
    const e = w.enemies.find((x) => x.alive)!;
    w.enemies.length = 0;
    w.enemies.push(e);
    const pin = () => (e.pos = { x: side![0] * 64 + 32, y: side![1] * 64 + 32 });
    pin();
    const hp = e.hp;
    c.straight = true; // chạy hết ray chính (đi ngang qua quái)
    w.hero.pos = { x: c.cart.tx * 64 + 32 + 600, y: c.cart.ty * 64 + 32 + 600 };
    expect(inst.interact!(w, at(c.cart), w.hero)).toBe(true);
    let stunned = false;
    let passed = false;
    for (let i = 0; i < 60 * 5 && c.state !== 'done'; i++) {
      pin();
      w.step({ mx: 0, my: 0, attack: false, interact: false });
      if (Math.hypot(c.pos.x - e.pos.x, c.pos.y - e.pos.y) <= 64 * 1.2) passed = true;
      stunned ||= w.drainEvents().some((ev) => ev.type === 'bossFx' && ev.fx === 'cart_stun');
    }
    expect(c.state).toBe('done');
    expect(passed, 'xe đã chạy ngang qua quái').toBe(true);
    expect(stunned).toBe(false);
    expect(e.freezeUntil).toBeLessThanOrEqual(w.time);
    expect(e.hp).toBe(hp);
  });
});
