// Khung cỗ máy (US-091-2): hàng đợi kích hoạt có trần, chọn mục tiêu tất định (khoảng cách, uid), KHÔNG rút `rng`.
// Cờ tắt: `World.engines === null`, mọi móc ở world.ts là `if (this.engines)` → không vào nhánh, không cấp bộ nhớ.
import type { SkillDef } from '@/content';
import { TILE } from '../grid';
import type { BossBase } from '../boss/base';
import type { Enemy } from '../enemy';
import type { Hero } from '../hero';
import type { World } from '../world';
import { Armor } from './armor';
import { TICKS_PER_SECOND } from './types';
import type { Activation, EngineCtx, EngineHooks, EngineLane, EnginesOptions, LaneParams, PerStar, Target } from './types';

export type { Activation, EngineHooks, EngineLane, EnginesOptions, LaneParams, PerStar, Target } from './types';

/** Trần (PD-497 / Ben §8.1): ≤ 8 kích hoạt / tick / bé, ≤ 64 / giây / bé, chéo tối đa 4 tầng. */
export const ENGINE_CAP = { perTick: 8, perSecond: 64, maxDepth: 4, cell: 4 * TILE } as const;

const registry = new Map<string, EngineHooks>();
export function registerEngine(kind: string, hooks: EngineHooks) {
  registry.set(kind, hooks);
}

/** Cộng ⭐ vào tham số đã tính (chỉ khoá đã có; `cap` rỗng giữ rỗng). */
export function withStars(params: LaneParams, perStar: PerStar | undefined, stars: number): LaneParams {
  const out: LaneParams = { ...params };
  if (!perStar) return out;
  for (const k of Object.keys(perStar) as (keyof LaneParams)[]) if (out[k] !== undefined) out[k] = out[k]! + (perStar[k] ?? 0) * stars;
  return out;
}

export class Engines implements EngineCtx {
  lanes: (EngineLane | null)[];
  /** Hàng đợi theo chỗ (FIFO). */
  readonly queues: Activation[][] = [];
  /** Trạng thái theo quái chỉ khi dùng: lớp TÍCH theo chỗ. Xoá khi quái chết. */
  readonly stacks = new Map<number, number[]>();
  /** Lớp khiên theo chỗ (chồng lên bé khi chặn đòn, `LaneParams.onBlock`). */
  readonly layers: number[] = [];
  /** Số đã xử trong tick vừa rồi theo chỗ; tổng, số bỏ vì `depth`, số ô lưới đã quét. */
  readonly tickProcessed: number[] = [];
  readonly stats = { processed: 0, dropped: 0, cells: 0, bursts: 0 };
  private secUsed: number[] = [];
  private secId = -1;
  private bucket = new Map<number, Enemy[]>();
  private bucketTick = -1;
  /** Giáp Cỗ Máy (S97-19): chỉ có khi `opts.armor` (cờ `t4Live`, đọc ở `engineOptionsFor`); null = đường 0.9.6 y nguyên. */
  readonly armor: Armor | null;

  constructor(opts: EnginesOptions) {
    this.lanes = opts.lanes ? [...opts.lanes] : [];
    this.armor = opts.armor ? new Armor(opts.armor) : null;
  }

  /** G1: chỗ `seat` đổi sang bé khác → bỏ hàng đợi, lớp tích, trần giây và lane của bé cũ (người gọi gán lane mới sau). */
  forgetSeat(seat: number) {
    if (this.queues[seat]) this.queues[seat] = [];
    for (const arr of [this.layers, this.secUsed, this.tickProcessed]) if (seat < arr.length) arr[seat] = 0;
    for (const arr of this.stacks.values()) if (seat < arr.length) arr[seat] = 0;
    if (seat < this.lanes.length) this.lanes[seat] = null;
  }

  private laneOf(seat: number): EngineLane | null {
    return this.lanes[seat] ?? null;
  }

  /** Xếp hàng; `from` = kích hoạt sinh ra nó (khác động cơ → depth + 1). Trả false nếu bị bỏ vì quá `maxDepth`. */
  enqueue(act: Activation, from?: Activation): boolean {
    // CHUỖI luôn +1 (EST-092 R1): vòng A → B → A cùng loại `chain` phải chạm `maxDepth`; LAN/TÍCH giữ luật cũ.
    if (from) act.depth = from.depth + (from.kind === act.kind && act.kind !== 'chain' ? 0 : 1);
    if (act.depth > ENGINE_CAP.maxDepth) {
      this.stats.dropped++;
      return false;
    }
    (this.queues[act.seat] ??= []).push(act);
    return true;
  }

  /** Quái còn sống, bắt được (lọc lúc quét), trong `rangePx` quanh (x,y); thứ tự (khoảng cách, uid) tăng dần. Tìm bằng lưới ô, không quét mọi quái. */
  query(w: World, x: number, y: number, rangePx: number): Target[] {
    if (this.bucketTick !== w.tick) {
      this.bucket.clear();
      for (const e of w.enemies) {
        const k = this.key(Math.floor(e.pos.x / ENGINE_CAP.cell), Math.floor(e.pos.y / ENGINE_CAP.cell));
        const arr = this.bucket.get(k);
        if (arr) arr.push(e);
        else this.bucket.set(k, [e]);
      }
      this.bucketTick = w.tick;
    }
    const c = ENGINE_CAP.cell;
    const out: { e: Target; d: number }[] = [];
    for (let cx = Math.floor((x - rangePx) / c); cx <= Math.floor((x + rangePx) / c); cx++) {
      for (let cy = Math.floor((y - rangePx) / c); cy <= Math.floor((y + rangePx) / c); cy++) {
        this.stats.cells++;
        const arr = this.bucket.get(this.key(cx, cy));
        if (!arr) continue;
        for (const e of arr) {
          if (!e.alive || !e.targetable) continue; // lưới dựng một lần mỗi nhịp: lọc lúc quét để quái vừa hạ không bị chọn
          const d = Math.hypot(e.pos.x - x, e.pos.y - y);
          if (d <= rangePx) out.push({ e, d });
        }
      }
    }
    const b = this.armor && w.boss; // boss là mục tiêu (uid −1) chỉ khi có Giáp; bất tử thì bỏ như quái không bắt được (GA5)
    if (b && b.alive && !b.invulnerable) {
      const d = Math.hypot(b.pos.x - x, b.pos.y - y);
      if (d <= rangePx) out.push({ e: b, d });
    }
    out.sort((a, b) => a.d - b.d || a.e.uid - b.e.uid);
    return out.map((o) => o.e);
  }

  private key(cx: number, cy: number) {
    return (cx + 32768) * 65536 + (cy + 32768);
  }

  /** Sát thương cỗ máy: số đã trừ giáp một lần ở đòn gốc, không trừ giáp lần nữa; không rút `rng`, không chí mạng, không kích móc `onHit` (tránh đệ quy). */
  damage(w: World, e: Target, dmg: number, seat: number, from: { x: number; y: number }) {
    const d = Math.max(1, Math.round(dmg));
    if (e === w.boss) {
      return this.armor?.hitBoss(w, e as BossBase, d, seat); // cửa duy nhất của Giáp (J1); không Giáp thì boss không vào `query` (PD-525)
    }
    const en = e as Enemy;
    if (this.armor?.isElite(en)) return this.armor.hitElite(w, en, d, seat, from);
    w.hitEnemy(en, d, from, 0, 0, { seat, engine: true });
  }

  onHit(w: World, e: Target, seat: number, dmg: number, killed: boolean) {
    const lane = this.laneOf(seat);
    if (lane) registry.get(lane.kind)?.onHit?.(this, w, e, seat, dmg, killed, lane);
  }

  onCast(w: World, h: Hero, skill: SkillDef) {
    const lane = this.laneOf(h.seat);
    if (lane) registry.get(lane.kind)?.onCast?.(this, w, h, skill, lane);
  }

  onBlock(w: World, h: Hero) {
    const lane = this.laneOf(h.seat);
    if (lane) registry.get(lane.kind)?.onBlock?.(this, w, h, lane);
  }

  onKill(w: World, e: Target) {
    this.armor?.forget(e.uid);
    for (const h of registry.values()) h.onKill?.(this, w, e);
  }

  /** Cuối bước tick: xử hàng đợi (≤ 8 / tick / bé, ≤ 64 / giây / bé; dư dời sang tick sau). */
  tick(w: World) {
    this.armor?.prune(w.enemies);
    const sec = Math.floor(w.tick / TICKS_PER_SECOND);
    if (sec !== this.secId) {
      this.secId = sec;
      this.secUsed = [];
    }
    for (let seat = 0; seat < this.queues.length; seat++) {
      const q = this.queues[seat];
      let n = 0;
      let used = this.secUsed[seat] ?? 0;
      while (q && q.length && n < ENGINE_CAP.perTick && used < ENGINE_CAP.perSecond) {
        const act = q.shift()!;
        registry.get(act.kind)?.run?.(this, w, act, this.laneOf(seat));
        w.emit({ type: 'engRun', seat });
        n++;
        used++;
      }
      this.secUsed[seat] = used;
      this.tickProcessed[seat] = n;
      this.stats.processed += n;
    }
  }
}
