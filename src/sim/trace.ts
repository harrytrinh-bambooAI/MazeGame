// Trace kiểm thử (Docs/qa/TRACE.md): ghi mỗi tick vị trí + HÌNH TRÒN (tâm, bán kính hitbox thật) của anh hùng, quái, boss, đạn, vùng,
// pet và các sự kiện (sát thương, ngã, sinh/hạ quái, nhặt, cửa, pha boss, ra cổng) thành JSONL — để test gameplay KHÔNG cần nhìn màn hình.
// CHỈ ĐỌC world (như worldLogger): không đổi trạng thái, không dùng rng → bật/tắt trace không đổi kết quả mô phỏng.
// Chỉ dùng ở bản dev/test (hook `window.__mca.trace`, runner `src/sim/trace.test.ts`); tắt mặc định.
import { Grid, TILE, Tile } from './grid';
import type { Hero } from './hero';
import type { LayersInstance } from './mechanisms/layers';
import { mechanismForKind } from './mechanisms/registry';
import type { SimEvent, TelegraphShape } from './types';
import type { World } from './world';

export const TRACE_FORMAT = 'mca-trace/1';

export interface TraceOptions {
  /** Ghi thực thể mỗi N tick (sự kiện luôn ghi đủ). Mặc định 1. */
  everyTicks?: number;
  /** Nghề theo chỗ (world không biết nghề, chỉ biết vũ khí). */
  cls?: readonly string[];
  /** Thông tin thêm vào header (màn, hạt giống…). */
  meta?: Record<string, unknown>;
  /** Trần số dòng (chống tràn bộ nhớ khi quên tắt). Mặc định 400 000; chạm trần → thêm 1 dòng `{k:"truncated", t, maxLines}` rồi ngừng ghi. */
  maxLines?: number;
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Ký tự ô trong dump bản đồ. */
const TILE_CH: Record<number, string> = { [Tile.Floor]: '.', [Tile.Wall]: '#', [Tile.Door]: 'D', [Tile.Gate]: 'G', [Tile.Pit]: '~' };
const tileCh = (t: number) => TILE_CH[t] ?? '?';

/** Điểm đặt của cơ chế vùng (ô có thể đổi giữa màn: cửa pha lê `cdoor`, đá đổ `mrubble`, hố cầu `bgap`, cầu thang `lstair`, cửa pha `pdoor`, tường bánh răng `gwall`, cổng ánh sáng `lgate`, cổng phòng xoay `rgate`…). */
function dynSpawns(w: World) {
  return w.level.spawns.filter((s) => mechanismForKind(s.kind));
}

export interface MapDump {
  k: 'map';
  level: string;
  region: string;
  unit: 'px';
  tile: number;
  w: number;
  h: number;
  /** Hàng ô (y = 0 trên cùng): `.` sàn · `#` tường · `D` cửa đóng · `G` cổng cơ chế · `~` hố/nước · `s` rêu/bùn làm chậm. */
  rows: string[];
  legend: Record<string, string>;
  /** Điểm đặt sẵn: loại, ô, tâm px, id (cửa ra, chìa, cửa khóa, rương, dấu an toàn, quái, boss, cổng sinh quái, NPC…). */
  spawns: { kind: string; id: string; tx: number; ty: number; x: number; y: number; enemy?: string; elite?: boolean }[];
  /** Quái lúc vào màn + số liệu đòn (thời gian báo trước cấu hình, ms). */
  enemies: { id: string; uid: number; type: string; r: number; hp: number; telegraphMs: number; triggerTiles: number }[];
  boss: { type: string; r: number; hp: number } | null;
  heroR: number;
  /** Ô cơ chế vùng (đổi được giữa màn) + ký tự ô LÚC DUMP; đổi về sau → sự kiện `tileChange`. */
  dyn: { kind: string; id: string; tx: number; ty: number; ch: string }[];
  /** Cầu tầng trên (Lâu Đài): mọi ô của dải (`k` 2 = cầu thang, 1 = mặt cầu). Anh hùng `layer` 1 đi trên đó dù ô dưới là tường. */
  layers: { id: string; tiles: [number, number, number][] }[];
  /** Chữ mục tiêu chính (như HUD, trừ màn đua) lúc dump; đổi về sau → sự kiện `objective`. */
  objective: string;
  /** Chỉ hook trình duyệt: hình chìa trên sàn (khung + màu) và lớp trang trí đã vẽ. */
  keyKind?: { frame: string; tint: string; region: string };
  decor?: { tileset: string; floor: string[]; items: { tx: number; ty: number; x: number; y: number; frame: string }[] };
  /** Lớp hình Mỏ Pha Lê (game/view/MineView, chỉ hook test điền): số ô ray tuyến chính, số đèn, độ sáng từng dãy, máy khoan. */
  mine?: { rail: number; lamps: number; bands: number[]; drills: { branch: number; eye: string; icon: string; powered: boolean; frame: string }[] };
  /** Lớp hình Đầm Lầy Sương (game/view/SwampView, chỉ hook test điền): số ô ván hẹp 1 ô, đèn tín hiệu (khung + độ đậm quầng). */
  swamp?: { lanes: number; signals: { tx: number; ty: number; frame: string; glow: number }[] };
  /** Lớp hình Thành Cổ (game/view/GearView, chỉ hook test điền): vạch dẫn theo khu, đèn xưởng (độ sáng từng dãy), đèn đỏ cảnh báo, đoạn tường đang chớp trên bản đồ nhỏ. */
  gear?: { stripes: number; zones: string[]; lamps: number; bands: number[]; beacons: { tx: number; ty: number; kind: string; on: boolean }[]; flashes: { tx: number; ty: number; on: boolean; untilMs: number }[] };
  /** Lớp hình Lâu Đài (game/view/CastleView, chỉ hook test điền): số cờ, đèn trăng, độ đậm quầng trăng, chấm mắt quái ẩn, alpha mặt cầu. */
  castle?: { banners: number; moonLamps: number; moonGlow: number; night: boolean; eyes: { uid: number; tx: number; ty: number; alpha: number }[]; bridge?: Record<string, unknown> };
}

export function mapDump(w: World): MapDump {
  const rows: string[] = [];
  for (let y = 0; y < w.grid.h; y++) {
    let s = '';
    for (let x = 0; x < w.grid.w; x++) {
      const t = w.grid.get(x, y);
      s += t === Tile.Floor && w.slowTiles.has(y * w.grid.w + x) ? 's' : (TILE_CH[t] ?? '?');
    }
    rows.push(s);
  }
  return {
    k: 'map',
    level: w.level.id,
    region: w.level.regionId,
    unit: 'px',
    tile: TILE,
    w: w.grid.w,
    h: w.grid.h,
    rows,
    legend: { '.': 'sàn', '#': 'tường', D: 'cửa đóng', G: 'cổng cơ chế', '~': 'hố/nước (chặn đi, không chặn đạn)', s: 'rêu/bùn (đi chậm)' },
    spawns: w.level.spawns.map((s) => ({
      kind: s.kind,
      id: s.id,
      tx: s.tx,
      ty: s.ty,
      x: s.tx * TILE + TILE / 2,
      y: s.ty * TILE + TILE / 2,
      ...(s.enemyId ? { enemy: s.enemyId } : {}),
      ...(s.elite ? { elite: true } : {}),
    })),
    enemies: w.enemies.map((e) => ({ id: `e${e.uid}`, uid: e.uid, type: e.def.id, r: r1(e.radius), hp: e.maxHp, telegraphMs: e.def.attack.telegraphMs, triggerTiles: e.def.attack.triggerTiles })),
    boss: w.boss ? { type: w.boss.spec.id, r: w.boss.radius, hp: w.boss.maxHp } : null,
    heroR: w.heroes[0]!.radius,
    dyn: dynSpawns(w).map((s) => ({ kind: s.kind, id: s.id, tx: s.tx, ty: s.ty, ch: tileCh(w.grid.get(s.tx, s.ty)) })),
    layers: ((w.mechs.find((m) => m.id === 'layers')?.inst as LayersInstance | undefined)?.bridges ?? []).map((b) => ({
      id: b.id,
      tiles: b.path.map(([x, y], i) => [x, y, i === 0 || i === b.path.length - 1 ? 2 : 1] as [number, number, number]),
    })),
    objective: w.mainObjective(),
  };
}

/** Tâm + bán kính bao (px) của một vùng báo trước. */
function shapeCircle(s: TelegraphShape): { x: number; y: number; r: number; shape: Record<string, unknown> } {
  const d = (v: { x: number; y: number }) => [r2(v.x), r2(v.y)];
  switch (s.type) {
    case 'circle':
      return { x: s.from.x, y: s.from.y, r: s.radius, shape: { type: 'circle' } };
    case 'ring':
      return { x: s.from.x, y: s.from.y, r: s.radius, shape: { type: 'ring', inner: r1(s.inner) } };
    case 'fan':
      return { x: s.from.x, y: s.from.y, r: s.radius, shape: { type: 'fan', dir: d(s.dir), arcDeg: s.arcDeg } };
    case 'lane':
      return { x: s.from.x + (s.dir.x * s.length) / 2, y: s.from.y + (s.dir.y * s.length) / 2, r: Math.hypot(s.length / 2, s.width / 2), shape: { type: 'lane', from: [r1(s.from.x), r1(s.from.y)], dir: d(s.dir), length: r1(s.length), width: r1(s.width) } };
    case 'aim':
      return { x: s.from.x + (s.dir.x * s.length) / 2, y: s.from.y + (s.dir.y * s.length) / 2, r: s.length / 2, shape: { type: 'aim', from: [r1(s.from.x), r1(s.from.y)], dir: d(s.dir), length: r1(s.length) } };
  }
}

/** Trạng thái boss không phải đòn (đòn trúng lúc này → tên đòn = đòn báo trước gần nhất). */
const BOSS_IDLE = new Set(['idle', 'walk', 'recover', 'dormant', 'phase_change', 'stunned', 'fallen', 'flipped', 'kneel', 'open', 'parked', 'stuck', 'vent', 'defeated']);
const bossMove = (state: string) => state.replace(/^telegraph_/, '');

const ENEMY_ACT: Record<string, string> = { telegraph: 'attack:telegraph', attack: 'attack:active', recover: 'recover', chase: 'move', return: 'move', idle: 'idle', hurt: 'hurt', transform: 'transform', dead: 'dead' };

/** Băm FNV-1a 32 bit (hex) của chuỗi — để so hai trace. */
export function traceHash(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}

export class WorldTrace {
  readonly lines: string[] = [];
  private readonly every: number;
  private readonly maxLines: number;
  private readonly cls: readonly string[];
  private aliveEnemies = new Set<number>();
  private zonesIn = new Map<string, Set<string>>();
  /** Ảnh lưới ô lần trước (so mỗi bước → `tileChange`) + ô cơ chế theo chỉ số ô. */
  private tiles: Uint8Array;
  private dynAt = new Map<number, { kind: string; id: string }>();
  /** Tên đòn boss gần nhất (từ trạng thái telegraph_<đòn> / trạng thái đòn). */
  private bossAttack = '';
  private objective: string;
  /** Đã chạm trần `maxLines` (dòng cuối là `{k:"truncated"}`). */
  truncated = false;

  constructor(
    /** World đang ghi (nơi gọi so với World hiện tại: khác → bỏ trace, tránh ghi trộn World cũ + sự kiện World mới). */
    readonly w: World,
    opts: TraceOptions = {},
  ) {
    this.every = Math.max(1, Math.round(opts.everyTicks ?? 1));
    this.maxLines = opts.maxLines ?? 400_000;
    this.cls = opts.cls ?? [];
    this.push({
      k: 'header',
      fmt: TRACE_FORMAT,
      unit: 'px',
      tile: TILE,
      t: 'tick (60 Hz, 1 tick = 16,67 ms)',
      everyTicks: this.every,
      tick0: w.tick,
      ms0: r1(w.time),
      level: w.level.id,
      seats: w.heroes.map((h, i) => ({ id: `h${h.seat}`, cls: this.cls[i] ?? null, weapon: h.weapon })),
      ...(opts.meta ?? {}),
    });
    this.push(mapDump(w));
    for (const e of w.enemies) if (e.alive) this.aliveEnemies.add(e.uid);
    this.tiles = Uint8Array.from(w.grid.tiles);
    this.objective = w.mainObjective();
    for (const s of dynSpawns(w)) this.dynAt.set(s.ty * w.grid.w + s.tx, { kind: s.kind, id: s.id });
  }

  private push(o: object) {
    if (this.truncated) return;
    if (this.lines.length >= this.maxLines) {
      // Chạm trần: ghi MỘT dòng báo cắt (vượt trần đúng 1 dòng) rồi ngừng — trace-check thấy dòng này sẽ cảnh báo (mã thoát 2).
      this.truncated = true;
      this.lines.push(JSON.stringify({ k: 'truncated', t: this.w.tick, maxLines: this.maxLines, note: 'trace bị cắt ở trần dòng; phần sau không được ghi' }));
      return;
    }
    this.lines.push(JSON.stringify(o));
  }

  private ev(name: string, data: Record<string, unknown>) {
    this.push({ t: this.w.tick, ev: name, ...data });
  }

  /** Gọi sau mỗi `world.step` + `drainEvents()` với các sự kiện của bước đó. */
  afterStep(events: readonly SimEvent[]) {
    const w = this.w;
    this.events(events);
    this.tileChanges();
    const obj = w.mainObjective();
    if (obj !== this.objective) this.ev('objective', { text: (this.objective = obj) });
    this.spawnsAndKills();
    this.zones();
    if ((w.tick - 0) % this.every === 0) this.entities();
  }

  /** Toàn bộ trace (JSONL). */
  text(): string {
    return this.lines.join('\n') + '\n';
  }

  hash(): string {
    return traceHash(this.text());
  }

  // ------------------------------------------------------------------ thực thể

  private heroAct(h: Hero): string {
    const now = this.w.time;
    switch (h.state) {
      case 'attack': {
        const sw = this.w.content.combat[h.weapon === 'hammer' ? 'hammer' : 'sword'];
        return h.attackHitDone ? 'attack:recover' : now - h.attackAt < sw.windupMs ? 'attack:windup' : 'attack:active';
      }
      case 'cast':
        return `cast:${h.castSkill?.behavior ?? '?'}`;
      case 'run':
        return 'move';
      default:
        return h.state;
    }
  }

  private entities() {
    const w = this.w;
    const t = w.tick;
    const now = w.time;
    const v = (o: { pos: { x: number; y: number }; prev: { x: number; y: number } }) => ({ vx: r1((o.pos.x - o.prev.x) * 60), vy: r1((o.pos.y - o.prev.y) * 60) });
    w.heroes.forEach((h, i) => {
      this.push({
        t,
        id: `h${h.seat}`,
        k: 'hero',
        ...(this.cls[i] ? { cls: this.cls[i] } : {}),
        x: r1(h.pos.x),
        y: r1(h.pos.y),
        r: h.radius,
        dir: [r2(h.facing.x), r2(h.facing.y)],
        act: this.heroAct(h),
        hp: Math.round(h.hp),
        maxHp: h.maxHp,
        mana: Math.round(h.mana),
        ...v(h),
        ...(w.heroLayer(h) > 0 ? { layer: w.heroLayer(h) } : {}),
        ...(h.removed ? { removed: true } : {}),
      });
    });
    for (const e of w.enemies) {
      if (!e.alive) continue;
      const left = e.stateUntil - now;
      this.push({
        t,
        id: `e${e.uid}`,
        k: 'enemy',
        type: e.def.id,
        x: r1(e.pos.x),
        y: r1(e.pos.y),
        r: r1(e.radius),
        dir: e.facing4,
        act: ENEMY_ACT[e.state] ?? e.state,
        hp: Math.round(e.hp),
        maxHp: e.maxHp,
        ...(left > 0 ? { msLeft: Math.round(left) } : {}),
        ...(e.state === 'telegraph' ? { tgMs: Math.round(e.stateUntil - e.stateSince) } : {}),
        ...(e.hidden ? { hidden: true } : {}),
        ...(e.targetable ? {} : { targetable: false }),
        ...(e.ward > 0 ? { ward: e.ward } : {}),
        ...v(e),
      });
    }
    const b = w.boss;
    if (b && b.alive) {
      const left = b.stateUntil - now;
      this.push({ t, id: 'boss', k: 'boss', type: b.spec.id, x: r1(b.pos.x), y: r1(b.pos.y), r: b.radius, act: `${b.state}:p${b.phase}`, hp: Math.round(b.hp), maxHp: b.maxHp, ...(left > 0 ? { msLeft: Math.round(left) } : {}), ...v(b) });
    }
    for (const p of w.projectiles) this.push({ t, id: `p${p.id}`, k: 'proj', x: r1(p.pos.x), y: r1(p.pos.y), r: p.radius, vx: r1(p.vel.x), vy: r1(p.vel.y), owner: p.ownerUid >= 0 ? `e${p.ownerUid}` : 'boss', ...(p.fx ? { type: p.fx } : {}) });
    for (const p of w.heroShots) this.push({ t, id: `s${p.id}`, k: 'proj', x: r1(p.pos.x), y: r1(p.pos.y), r: p.radius, vx: r1(p.vel.x), vy: r1(p.vel.y), owner: `h${p.ownerSeat}`, type: p.fx });
    w.dangers.forEach((d, i) => {
      const c = shapeCircle(d.shape);
      this.push({ t, id: `z${i}`, k: 'zone', type: 'telegraph', x: r1(c.x), y: r1(c.y), r: r1(c.r), msLeft: Math.round(d.until - now), ...c.shape });
    });
    for (const z of w.slowZones) this.push({ t, id: `zs${r1(z.x)}_${r1(z.y)}`, k: 'zone', type: 'slow', x: r1(z.x), y: r1(z.y), r: r1(z.r), msLeft: Math.round(z.until - now) });
    for (const z of w.heroSlowZones) this.push({ t, id: `zh${r1(z.x)}_${r1(z.y)}`, k: 'zone', type: 'heroSlow', x: r1(z.x), y: r1(z.y), r: r1(z.r), msLeft: Math.round(z.until - now) });
    for (const s of w.strikes) this.push({ t, id: `zk${r1(s.x)}_${r1(s.y)}`, k: 'zone', type: `strike:${s.fx}`, x: r1(s.x), y: r1(s.y), r: r1(s.r), msLeft: Math.round(s.at - now) });
    for (const z of w.roots) this.push({ t, id: `zr${z.id}`, k: 'zone', type: 'root', x: r1(z.x), y: r1(z.y), r: r1(z.r), msLeft: Math.round(z.until - now) });
    for (const p of w.pets) this.push({ t, id: `pet${p.ownerSeat}`, k: 'pet', x: r1(p.pos.x), y: r1(p.pos.y), r: 12, act: p.state, ...v(p) });
  }

  // ------------------------------------------------------------------ sự kiện

  /** Ô đổi loại so với bước trước (cửa pha lê mở, đá đổ vỡ, cầu dựng, cổng đóng/mở…): `tileChange {tx,ty,from,to,kind?,spawn?}`. */
  private tileChanges() {
    const g = this.w.grid;
    const cur = g.tiles;
    if (cur.length !== this.tiles.length) return;
    for (let i = 0; i < cur.length; i++) {
      if (cur[i] === this.tiles[i]) continue;
      const d = this.dynAt.get(i);
      this.ev('tileChange', { tx: i % g.w, ty: Math.floor(i / g.w), from: tileCh(this.tiles[i]!), to: tileCh(cur[i]!), ...(d ? { kind: d.kind, spawn: d.id } : {}) });
      this.tiles[i] = cur[i]!;
    }
  }

  private spawnsAndKills() {
    const w = this.w;
    for (const e of w.enemies) {
      if (e.alive && !this.aliveEnemies.has(e.uid)) {
        this.aliveEnemies.add(e.uid);
        this.ev('spawn', { id: `e${e.uid}`, type: e.def.id, x: r1(e.pos.x), y: r1(e.pos.y), r: r1(e.radius), telegraphMs: e.def.attack.telegraphMs });
      } else if (!e.alive && this.aliveEnemies.delete(e.uid)) this.ev('kill', { id: `e${e.uid}`, type: e.def.id, x: r1(e.pos.x), y: r1(e.pos.y) });
    }
  }

  /** Vào/ra vùng báo trước, vùng chậm, rêu: theo từng anh hùng (tâm anh hùng trong vòng bao). */
  private zones() {
    const w = this.w;
    const cur: { key: string; type: string; x: number; y: number; r: number }[] = [];
    w.dangers.forEach((d) => {
      const c = shapeCircle(d.shape);
      cur.push({ key: `tg:${r1(c.x)},${r1(c.y)},${r1(c.r)}`, type: `telegraph:${d.shape.type}`, ...c });
    });
    for (const z of w.heroSlowZones) cur.push({ key: `hs:${r1(z.x)},${r1(z.y)}`, type: 'heroSlow', x: z.x, y: z.y, r: z.r });
    for (const h of w.heroes) {
      const id = `h${h.seat}`;
      const was = this.zonesIn.get(id) ?? new Set<string>();
      const now = new Set<string>();
      for (const z of cur) {
        if (Math.hypot(h.pos.x - z.x, h.pos.y - z.y) > z.r + h.radius) continue;
        now.add(z.key);
        if (!was.has(z.key)) this.ev('zoneEnter', { id, zone: z.key, type: z.type, x: r1(h.pos.x), y: r1(h.pos.y) });
      }
      const moss = w.slowTiles.has(Grid.tileOf(h.pos.y) * w.grid.w + Grid.tileOf(h.pos.x));
      if (moss) {
        now.add('moss');
        if (!was.has('moss')) this.ev('zoneEnter', { id, zone: 'moss', type: 'moss', x: r1(h.pos.x), y: r1(h.pos.y) });
      }
      for (const k of was) if (!now.has(k)) this.ev('zoneExit', { id, zone: k, x: r1(h.pos.x), y: r1(h.pos.y) });
      this.zonesIn.set(id, now);
    }
  }

  private events(evs: readonly SimEvent[]) {
    const w = this.w;
    const seatOf = (s: number | undefined) => `h${s ?? 0}`;
    // Ngữ cảnh của bước: anh hùng vừa ra đòn cận chiến (đòn trúng ở bước này là đòn kiếm/búa), đạn vừa trúng anh hùng.
    const meleeNow = new Set<number>();
    for (const h of w.heroes) {
      if (h.ranged || h.state !== 'attack' || !h.attackHitDone) continue;
      const sw = w.content.combat[h.weapon === 'hammer' ? 'hammer' : 'sword'];
      if (w.time - h.attackAt - sw.windupMs < 1000 / 60 - 1e-6) meleeNow.add(h.seat);
    }
    const projHit = evs.filter((e) => e.type === 'projectileGone' && e.hitHero) as Extract<SimEvent, { type: 'projectileGone' }>[];
    const b = w.boss;
    if (b?.alive && !BOSS_IDLE.has(b.state)) this.bossAttack = bossMove(b.state);
    const bossAtk = () => (b && !BOSS_IDLE.has(b.state) ? bossMove(b.state) : this.bossAttack || null);
    for (const e of evs) {
      switch (e.type) {
        case 'enemyHit': {
          const seat = e.seat ?? 0;
          const h = w.heroes[seat];
          const en = w.enemies.find((x) => x.uid === e.uid);
          if (h && meleeNow.has(seat) && en) {
            const sw = w.content.combat[h.weapon === 'hammer' ? 'hammer' : 'sword'];
            // Đòn kiếm tính lúc đầu bước (trước khi anh hùng đi): đo từ `prev`.
            this.ev('dmg', { from: seatOf(seat), to: `e${e.uid}`, amount: e.damage, x: r1(e.x), y: r1(e.y), kind: 'melee', dist: r1(Math.hypot(e.x - h.prev.x, e.y - h.prev.y)), reach: r1(sw.range + en.radius) });
          } else this.ev('dmg', { from: seatOf(seat), to: `e${e.uid}`, amount: e.damage, x: r1(e.x), y: r1(e.y), kind: 'shot_or_skill' });
          break;
        }
        case 'bossHit':
          this.ev('dmg', { from: seatOf(e.seat), to: 'boss', amount: e.damage, x: r1(e.x), y: r1(e.y), kind: e.exposed ? 'exposed' : 'hit' });
          break;
        case 'heroHurt': {
          const h = w.heroes[e.seat ?? 0]!;
          const p = projHit.find((g) => Math.hypot(g.x - h.pos.x, g.y - h.pos.y) <= h.radius + 64);
          let from = p ? `p${p.id}` : '';
          let kind = p ? 'proj' : 'other';
          if (!p) {
            let best = Infinity;
            for (const en of w.enemies) {
              if (!en.alive || en.state !== 'attack') continue;
              const d = Math.hypot(en.pos.x - h.pos.x, en.pos.y - h.pos.y);
              if (d < best) (best = d), (from = `e${en.uid}`), (kind = 'enemy');
            }
            if (w.boss?.alive) {
              const d = Math.hypot(w.boss.pos.x - h.pos.x, w.boss.pos.y - h.pos.y);
              if (d < best) (from = 'boss'), (kind = 'boss');
            }
          }
          const src = from.startsWith('p') ? w.projectiles.find((q) => `p${q.id}` === from) : undefined;
          const atkEnemy = (uid: number) => w.enemies.find((x) => x.uid === uid)?.def.behavior ?? null;
          const attackId = kind === 'boss' ? bossAtk() : kind === 'enemy' ? atkEnemy(Number(from.slice(1))) : kind === 'proj' ? (src ? (src.ownerUid >= 0 ? atkEnemy(src.ownerUid) : bossAtk()) : null) : null;
          this.ev('dmg', { from: from || '?', to: seatOf(e.seat), amount: e.damage, x: r1(e.x), y: r1(e.y), kind, ...(attackId ? { attackId } : {}) });
          break;
        }
        case 'heroDown':
          this.ev('down', { id: seatOf(e.seat), x: r1(w.heroes[e.seat ?? 0]!.pos.x), y: r1(w.heroes[e.seat ?? 0]!.pos.y) });
          break;
        case 'heroRevived':
          this.ev('revive', { id: seatOf(e.seat), by: e.by >= 0 && e.by !== e.seat ? seatOf(e.by) : 'self', hp: Math.round(e.hp) });
          break;
        case 'heroRespawn':
          this.ev('revive', { id: seatOf(e.seat), by: 'respawn' });
          break;
        case 'keyTaken':
          this.ev('pickup', { id: seatOf(e.seat), item: 'key', spawn: e.spawnId });
          break;
        case 'chestOpened':
          this.ev('pickup', { id: seatOf(e.seat), item: e.treasure ? 'treasure' : 'chest', spawn: e.spawnId, x: r1(e.x), y: r1(e.y) });
          break;
        case 'supplyTaken':
          this.ev('pickup', { id: seatOf(e.seat), item: 'supply', spawn: e.spawnId });
          break;
        case 'lightLit':
          this.ev('pickup', { id: seatOf(e.seat), item: 'crystal', spawn: e.spawnId, x: r1(e.x), y: r1(e.y) });
          break;
        case 'doorOpened':
          this.ev('door', { id: seatOf(e.seat), spawn: e.spawnId, open: true });
          break;
        case 'doorLocked':
          this.ev('door', { id: seatOf(e.seat), spawn: e.spawnId, open: false });
          break;
        case 'bossPhase':
          this.ev('bossPhase', { phase: e.phase, hp: w.boss ? Math.round(w.boss.hp) : null });
          break;
        case 'bossDefeated':
          this.ev('kill', { id: 'boss', type: e.bossId, x: r1(e.x), y: r1(e.y) });
          break;
        case 'exitReached':
          this.ev('exit', { id: seatOf(e.seat), spawn: e.spawnId });
          break;
        case 'exitLocked':
          this.ev('exit', { id: seatOf(e.seat), spawn: e.spawnId, locked: true });
          break;
        case 'telegraph': {
          // Chủ của vùng: theo đúng đối tượng hình đã đưa vào w.dangers (quái / boss / bẫy vùng).
          const owner = w.dangers.find((d) => d.shape === e.shape)?.owner;
          const en = e.uid >= 0 ? w.enemies.find((x) => x.uid === e.uid) : undefined;
          const isBoss = !en && !!b && (owner === b || owner == null);
          const id = en ? `e${e.uid}` : isBoss ? 'boss' : 'hazard';
          const attackId = en ? en.def.behavior : isBoss ? bossAtk() : 'hazard';
          this.ev('telegraph', { id, shape: e.shape.type, ms: e.durationMs, ...(attackId ? { attackId } : {}) });
          break;
        }
        case 'blocked': {
          // Đòn bị chặn: boss bất tử/giáp, quái biến hình, giáp trước (khiên, mai gương, lăng kính), khiên pha lê (ward).
          const en = e.uid >= 0 ? w.enemies.find((x) => x.uid === e.uid) : undefined;
          const reason = !en ? 'boss' : en.state === 'transform' ? 'transform' : en.def.shield ? (en.def.shield.deflect ?? 'shield') : 'ward';
          this.ev('blocked', { id: en ? `e${e.uid}` : 'boss', ...(en ? { type: en.def.id } : {}), x: r1(e.x), y: r1(e.y), reason });
          break;
        }
        default:
          break;
      }
    }
  }
}
