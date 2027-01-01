// Vùng 2 · Mỏ Pha Lê: xe mỏ + ray + bộ ghi (Docs/product/M4-REGIONS.md mục 2). Đống đá `mrubble` (data.blocks = nhóm) chắn lối vào
// ngõ cụt có rương. Xe `mcart` nằm đầu ray trong ô lớn phía trước; ray có 1 bộ ghi `mswitch` (đèn cam chỉ nhánh đang chọn):
// nhánh thẳng → xe lao vào đống đá, phá đá (vĩnh viễn); nhánh rẽ → xe dừng ở cuối ray cụt, bấm nút lime `mreset` để xe về đầu.
// E ở xe: còi 0,6 s rồi chạy; đứng sát xe lúc chạy = ngồi lên xe (đi cùng xe). Xe không gây sát thương, không bao giờ kẹt;
// quái đứng trên đường xe bị choáng 2 s.
import { TILE, Tile, type Vec } from '../grid';
import type { Hero } from '../hero';
import type { Spawn } from '../level';
import { center, type World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const MINECART_ID = 'minecart';
/** Tốc độ xe (px/s) và thời gian còi trước khi chạy [cân bằng]. */
export const CART_SPEED = 5 * TILE;
export const CART_HORN_MS = 600;
/** Quái bị xe chạy qua: choáng (Docs/product/M4-REGIONS.md: combo dụ Golem lên ray). */
export const CART_STUN_MS = 2000;

export type CartState = 'idle' | 'horn' | 'moving' | 'stuck' | 'done';

export interface MineCart {
  group: string;
  cart: Spawn;
  switch: Spawn | undefined;
  reset: Spawn | undefined;
  rubble: Spawn[];
  /** Ray chính từ đầu ray tới ô sát đống đá; nhánh rẽ bắt đầu sau ô bộ ghi `j`. */
  main: [number, number][];
  alt: [number, number][];
  j: number;
  straight: boolean;
  state: CartState;
  /** Đường đang chạy (px) + quãng đã đi. */
  path: Vec[];
  dist: number;
  hornMs: number;
  /** Các chỗ đang ngồi trên xe (đứng sát lúc xe chạy — mọi bé đứng sát đều lên xe). */
  riding: number[];
  /** Không gạt lại bộ ghi trước thời điểm này (ms). */
  switchReadyAt: number;
  pos: Vec;
  /** Hướng xe (để vẽ ngang/dọc). */
  dir: Vec;
}

export interface MineCartInstance extends MechanismInstance {
  carts: MineCart[];
}

export const decodeRail = (s: unknown): [number, number][] =>
  String(s ?? '')
    .split(';')
    .filter(Boolean)
    .map((p) => p.split(',').map(Number) as [number, number]);
export const encodeRail = (t: readonly (readonly [number, number])[]) => t.map(([x, y]) => `${x},${y}`).join(';');

const px = ([x, y]: [number, number]): Vec => ({ x: x * TILE + TILE / 2, y: y * TILE + TILE / 2 });

registerMechanism({
  id: MINECART_ID,
  kinds: ['mcart', 'mswitch', 'mreset', 'mrubble'],
  create(w: World, spawns): MineCartInstance {
    const grp = (s: Spawn) => String(s.data?.blocks ?? s.data?.opens ?? s.data?.group);
    const carts: MineCart[] = spawns
      .filter((s) => s.kind === 'mcart')
      .map((s) => {
        const g = grp(s);
        const main = decodeRail(s.data?.rail);
        return {
          group: g,
          cart: s,
          switch: spawns.find((x) => x.kind === 'mswitch' && grp(x) === g),
          reset: spawns.find((x) => x.kind === 'mreset' && grp(x) === g),
          rubble: spawns.filter((x) => x.kind === 'mrubble' && grp(x) === g),
          main,
          alt: decodeRail(s.data?.alt),
          j: Number(s.data?.j ?? 0),
          straight: Number(s.data?.straight ?? 0) === 1,
          state: 'idle' as CartState,
          path: [],
          dist: 0,
          hornMs: 0,
          riding: [],
          switchReadyAt: 0,
          pos: center(s),
          dir: { x: 1, y: 0 },
        };
      });
    for (const c of carts) for (const r of c.rubble) w.grid.set(r.tx, r.ty, Tile.Wall);
    const toStart = (c: MineCart) => {
      c.state = 'idle';
      c.pos = center(c.cart);
      c.path = [];
      c.dist = 0;
      c.riding = [];
    };
    const breakRubble = (c: MineCart, silent = false) => {
      c.state = 'done';
      for (const r of c.rubble) w.grid.set(r.tx, r.ty, Tile.Floor);
      w.gridChanged();
      if (!silent && c.rubble[0]) {
        const p = center(c.rubble[0]);
        w.emit({ type: 'bossFx', fx: 'rubble_break', x: p.x, y: p.y });
      }
    };
    const routeOf = (c: MineCart): Vec[] => (c.straight ? c.main : [...c.main.slice(0, c.j + 1), ...c.alt]).map(px);
    const usable = (c: MineCart) => c.state !== 'done';
    /** Vật gần anh hùng nhất trong các vật đang dùng được (xe / bộ ghi / nút đặt lại đứng sát nhau). */
    const pick = (world: World, near: (s: Spawn) => boolean, hero: Hero) => {
      let best: { c: MineCart; what: 'reset' | 'switch' | 'cart'; spawn: Spawn; d: number } | null = null;
      const consider = (c: MineCart, what: 'reset' | 'switch' | 'cart', spawn: Spawn | undefined) => {
        if (!spawn || !near(spawn)) return;
        const p = center(spawn);
        const d = Math.hypot(p.x - hero.pos.x, p.y - hero.pos.y);
        if (!best || d < best.d) best = { c, what, spawn, d };
      };
      for (const c of carts) {
        if (!usable(c)) continue;
        if (c.state === 'stuck') consider(c, 'reset', c.reset);
        if ((c.state === 'idle' || c.state === 'stuck') && world.time >= c.switchReadyAt) consider(c, 'switch', c.switch);
        if (c.state === 'idle') consider(c, 'cart', c.cart);
      }
      return best as { c: MineCart; what: 'reset' | 'switch' | 'cart'; spawn: Spawn } | null;
    };
    return {
      carts,
      interact(world: World, near, h) {
        const p = pick(world, near, h);
        if (!p) return false;
        const { c } = p;
        if (p.what === 'reset') {
          toStart(c);
          world.emit({ type: 'bossFx', fx: 'cart_reset', x: c.pos.x, y: c.pos.y });
        } else if (p.what === 'switch') {
          c.straight = !c.straight;
          c.switchReadyAt = world.time + 400; // chống gạt đúp khi giữ E
          const s = center(p.spawn);
          world.emit({ type: 'bossFx', fx: 'rail_switch', x: s.x, y: s.y });
        } else {
          c.state = 'horn';
          c.hornMs = CART_HORN_MS;
          world.emit({ type: 'bossFx', fx: 'cart_horn', x: c.pos.x, y: c.pos.y });
        }
        return true;
      },
      nearby(world: World, near, h) {
        const p = pick(world, near, h);
        if (!p) return null;
        return { kind: p.what === 'reset' ? 'mreset' : p.what === 'switch' ? 'mswitch' : 'mcart', spawn: p.spawn };
      },
      update(world: World, dt: number) {
        // dt tính bằng ms (STEP_MS).
        for (const c of carts) {
          if (c.state === 'horn') {
            c.hornMs -= dt;
            if (c.hornMs > 0) continue;
            c.state = 'moving';
            c.path = routeOf(c);
            c.dist = 0;
            // Đứng sát xe lúc xe chạy = ngồi lên.
            c.riding = world.heroes.filter((h) => h.state !== 'down' && !h.removed && Math.hypot(h.pos.x - c.pos.x, h.pos.y - c.pos.y) <= TILE * 0.6).map((h) => h.seat);
          }
          if (c.state !== 'moving') continue;
          c.dist += (CART_SPEED * dt) / 1000;
          let left = c.dist;
          let i = 0;
          for (; i < c.path.length - 1; i++) {
            const a = c.path[i]!;
            const b = c.path[i + 1]!;
            const seg = Math.hypot(b.x - a.x, b.y - a.y);
            if (left <= seg) {
              c.dir = { x: Math.sign(b.x - a.x), y: Math.sign(b.y - a.y) };
              c.pos = { x: a.x + (c.dir.x * left), y: a.y + (c.dir.y * left) };
              break;
            }
            left -= seg;
          }
          const arrived = i >= c.path.length - 1;
          if (arrived) c.pos = { ...c.path[c.path.length - 1]! };
          for (const seat of c.riding) {
            const h = world.heroes[seat]!;
            if (h.state !== 'down') h.pos = { ...c.pos };
          }
          // Quái đứng trên đường xe → choáng 2 s (mỗi con một lần mỗi chuyến).
          for (const e of world.enemies) {
            if (!e.alive || world.time < e.freezeUntil || Math.hypot(e.pos.x - c.pos.x, e.pos.y - c.pos.y) > TILE * 0.7) continue;
            e.freezeUntil = world.time + CART_STUN_MS;
            world.emit({ type: 'bossFx', fx: 'cart_stun', x: e.pos.x, y: e.pos.y });
          }
          if (!arrived) continue;
          c.riding = [];
          if (c.straight) breakRubble(c);
          else {
            c.state = 'stuck';
            world.emit({ type: 'hint', text: 'cart_stuck' });
          }
        }
      },
      goals(world: World) {
        const out = [];
        for (const c of carts) {
          if (!usable(c) || c.state === 'horn' || c.state === 'moving' || !c.rubble[0]) continue;
          const r = c.rubble[0];
          if (!world.chests.some((ch) => !ch.opened && !ch.hidden && Math.hypot(ch.spawn.tx - r.tx, ch.spawn.ty - r.ty) <= 8)) continue;
          if (c.state === 'stuck' && c.reset) out.push({ tx: c.reset.tx, ty: c.reset.ty, label: 'Nút đặt lại xe', interact: true });
          else if (!c.straight && c.switch) out.push({ tx: c.switch.tx, ty: c.switch.ty, label: 'Bộ ghi ray', interact: true });
          else if (c.state === 'idle') out.push({ tx: c.cart.tx, ty: c.cart.ty, label: 'Xe mỏ', interact: true });
        }
        return out;
      },
      forgetSeat(seat: number) {
        for (const c of carts) if (c.riding.includes(seat)) c.riding = c.riding.filter((x) => x !== seat);
      },
      snapshot: () => carts.map((c) => [c.group, c.straight ? 1 : 0, c.state === 'done' ? 1 : 0]),
      restore(_w: World, data: unknown) {
        for (const [g, st, done] of (data as [string, number, number][] | null) ?? []) {
          const c = carts.find((x) => x.group === g);
          if (!c) continue;
          c.straight = st === 1;
          if (done) {
            c.pos = px(c.main[c.main.length - 1] ?? [c.cart.tx, c.cart.ty]);
            breakRubble(c, true);
          }
        }
      },
    };
  },
});
