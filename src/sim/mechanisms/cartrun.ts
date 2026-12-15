// US-RACE-07 · B2 🛤️ Xe mỏ tốc hành: xe tự chạy dọc đường ray 3 làn (tốc độ tăng dần nhẹ); bé chỉ đổi làn lên/xuống.
// Đá chắn: đụng = xe chậm lại ~1 s (KHÔNG mất máu, không thua). Pha lê: nhặt = tăng tốc ngắn + đếm 💎 (trang trí).
// Về cuối ray → sự kiện `exitReached` như đường đua (kỷ lục, huy chương, bóng ma ở RaceView). Chỉ dùng cho id `race:<vùng>:<n>|t=cart`
// — KHÔNG liên quan xe mỏ câu đố của Mỏ Pha Lê (`minecart.ts`). Thuần, tất định: không đồng hồ thật, không ngẫu nhiên.
import { TILE } from '../grid';
import type { Hero } from '../hero';
import type { Spawn } from '../level';
import type { HeroInput } from '../types';
import type { World } from '../world';
import { registerMechanism, type MechanismInstance } from './registry';

export const CARTRUN_ID = 'cartrun';

/** Thông số xe (px, ms). Đổi ở đây là đổi thời gian chuẩn (`cartParMs`) theo. */
export const CART = {
  /** Tốc độ lúc lăn bánh → tối đa (px/s); tăng đều `accel` px/s². */
  v0: 170,
  vMax: 300,
  accel: 8,
  /** Tốc độ chuyển làn (px/s): 2 ô ≈ 0,27 s. */
  laneSpeed: 480,
  /** Đụng đá: còn 35 % tốc độ trong 1 s. */
  bumpMs: 1000,
  bumpMul: 0.35,
  /** Nhặt pha lê: nhanh hơn 30 % trong 0,7 s. */
  boostMs: 700,
  boostMul: 1.3,
  /** Bé chưa bấm gì: xe tự lăn sau 1,2 s (đồng hồ chỉ tính từ lúc xe chạy). */
  autoStartMs: 1200,
  /** Bán kính chạm đá / pha lê (px). */
  hitX: 40,
  hitY: 40,
  gemR: 48,
} as const;

/** Làn (ô y) của đường ray: 3 làn cách nhau 2 ô; giữa là làn xuất phát. */
export const CART_LANES = [1, 3, 5] as const;
export const CART_ROWS = 7;

export interface CartThing {
  id: string;
  x: number;
  y: number;
  lane: number;
  hit: boolean;
}

export interface CartRunInstance extends MechanismInstance {
  /** Tâm các làn (px). */
  laneY: number[];
  finishX: number;
  rocks: CartThing[];
  gems: CartThing[];
  started: boolean;
  startedAt: number;
  finished: boolean;
  lane: number;
  /** Tốc độ hiện tại (px/s, sau hệ số chậm/nhanh) — view lăn bánh theo. */
  speed: number;
  slowUntil: number;
  boostUntil: number;
  /** Lần đụng đá gần nhất (ms sim) — view rung nhẹ / âm thanh; -1 = chưa. */
  bumpAt: number;
  bumps: number;
  gemCount: number;
}

/** Tốc độ nền sau `ms` kể từ lúc lăn bánh. */
export const cartBaseSpeed = (ms: number) => Math.min(CART.vMax, CART.v0 + (CART.accel * ms) / 1000);

/** Thời gian chuẩn (ms): xe chạy hết `distPx` không đụng đá, không nhặt pha lê — cùng bước 60 Hz với sim. */
export function cartParMs(distPx: number): number {
  const dt = 1000 / 60;
  let x = 0;
  let t = 0;
  while (x < distPx) {
    t += dt;
    x += (cartBaseSpeed(t - dt) * dt) / 1000;
  }
  return Math.round(t);
}

const center = (t: number) => t * TILE + TILE / 2;

registerMechanism({
  id: CARTRUN_ID,
  kinds: ['cartrun', 'cartrock', 'cartgem'],
  create(w: World, spawns: Spawn[]): CartRunInstance {
    const run = spawns.find((s) => s.kind === 'cartrun');
    const laneY = CART_LANES.map(center);
    const laneOf = (ty: number) => Math.max(0, CART_LANES.indexOf(ty as (typeof CART_LANES)[number]));
    const thing = (s: Spawn): CartThing => ({ id: s.id, x: center(s.tx), y: center(s.ty), lane: laneOf(s.ty), hit: false });
    let lastDir = 0;
    const inst: CartRunInstance = {
      laneY,
      finishX: center(Number(run?.data?.finish ?? w.grid.w - 3)),
      rocks: spawns.filter((s) => s.kind === 'cartrock').map(thing),
      gems: spawns.filter((s) => s.kind === 'cartgem').map(thing),
      started: false,
      startedAt: 0,
      finished: false,
      lane: run ? laneOf(run.ty) : 1,
      speed: 0,
      slowUntil: -1,
      boostUntil: -1,
      bumpAt: -1,
      bumps: 0,
      gemCount: 0,
      lightAll: true,
      heroDrive(world: World, h: Hero, input: HeroInput): boolean {
        if (h.seat !== 0) return false; // màn ngắn chơi một mình
        const now = world.time;
        const dt = 1000 / 60;
        h.setFacing(1, 0);
        if (inst.finished) {
          inst.speed = 0;
          return true;
        }
        const dir = input.my > 0.5 ? 1 : input.my < -0.5 ? -1 : 0;
        if (!inst.started) {
          if (dir === 0 && Math.abs(input.mx) < 0.5 && !input.attack && now < CART.autoStartMs) {
            lastDir = dir;
            return true;
          }
          inst.started = true;
          inst.startedAt = now - dt;
        }
        // Đổi làn: cạnh bấm luôn đổi (chạm nhanh 2 lần = 2 làn); giữ thì đổi tiếp khi xe đã vào hẳn làn.
        const settled = Math.abs(h.pos.y - laneY[inst.lane]!) < 2;
        if (dir !== 0 && (dir !== lastDir || settled)) inst.lane = Math.max(0, Math.min(laneY.length - 1, inst.lane + dir));
        lastDir = dir;
        const ty = laneY[inst.lane]!;
        const dy = ty - h.pos.y;
        const vy = (CART.laneSpeed * dt) / 1000;
        h.pos.y = Math.abs(dy) <= vy ? ty : h.pos.y + Math.sign(dy) * vy;
        const mul = now < inst.slowUntil ? CART.bumpMul : now < inst.boostUntil ? CART.boostMul : 1;
        inst.speed = cartBaseSpeed(now - dt - inst.startedAt) * mul;
        h.pos.x = Math.min(inst.finishX, h.pos.x + (inst.speed * dt) / 1000);
        h.setState('idle', now);
        for (const r of inst.rocks) {
          if (r.hit || Math.abs(r.x - h.pos.x) > CART.hitX || Math.abs(r.y - h.pos.y) > CART.hitY) continue;
          r.hit = true; // đá vỡ (không đụng lại lần nữa)
          inst.bumps++;
          inst.bumpAt = now;
          inst.slowUntil = now + CART.bumpMs;
          inst.boostUntil = -1;
        }
        for (const g of inst.gems) {
          if (g.hit || Math.hypot(g.x - h.pos.x, g.y - h.pos.y) > CART.gemR) continue;
          g.hit = true;
          inst.gemCount++;
          if (now >= inst.slowUntil) inst.boostUntil = now + CART.boostMs;
        }
        if (h.pos.x >= inst.finishX) {
          inst.finished = true;
          inst.speed = 0;
          const exit = world.exits[0];
          if (exit) world.emit({ type: 'exitReached', spawnId: exit.id, seat: h.seat });
        }
        return true;
      },
      snapshot: () => null,
      restore: () => {},
    };
    return inst;
  },
});
