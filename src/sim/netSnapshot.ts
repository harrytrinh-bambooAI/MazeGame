// Ảnh trạng thái cho chơi chung qua mạng (Giai đoạn 2, Docs/platform/MULTIPLAYER.md §5.3). Không phụ thuộc mạng/giao diện.
//
// • Host: `NetEncoder` (World.netSnapshot) tạo ảnh DELTA (chỉ trường đổi so với ảnh đã gửi) ở 20 Hz, hoặc ảnh ĐẦY ĐỦ (`full`) cho máy nối lại.
//   Mọi giá trị trong ảnh là TUYỆT ĐỐI (không cộng dồn) nên áp ảnh chồng lên nhau vô hại; mạng là TCP (WebSocket) nên không mất/đảo tin.
// • Client: `mergeSnap` gộp delta vào "khung" đầy đủ (NetFrame); `applyNetFrames` ghi khung đã nội suy vào một World PHẢN CHIẾU
//   (dựng từ cùng màn + cùng hạt giống, không bao giờ `step`) để lớp vẽ (ActorView, FxView, LevelView, HUD, sương) đọc như bình thường.
// • Dữ liệu riêng của boss và cơ chế vùng (mỗi module một kiểu) đi qua `reflect`/`assign`: duyệt các trường dữ liệu của chính đối tượng
//   (số, chuỗi, mảng/đối tượng JSON, Set) — module mới không cần viết mã mạng.
// Số liệu được lượng tử: vị trí px nguyên, hướng 1/100, thời gian ms 2 chữ số.
import { BEAST_KINDS, type Beast } from './beasts';
import { ALCH_BUFF_CAP, BUFF_IDS, type AlchBuffSrc } from './buffs';
import { Enemy, type EnemyState } from './enemy';
import type { Vec } from './grid';
import type { Hero, HeroState } from './hero';
import type { Pet } from './pet';
import type { Projectile, HeroShot, PartySeat, World } from './world';
import type { SimEvent } from './types';
import { Engines } from './engines';
import type { EnginesOptions } from './engines/types';

export type Rec = Record<string, number | string | boolean | null | number[] | Record<string, unknown>>;

/** Ảnh gửi qua mạng (JSON thuần). Trường vắng = không đổi (delta) hoặc rỗng (full). */
export interface NetSnap {
  tick: number;
  /** `world.time` (ms) của ảnh — trục thời gian để nội suy. */
  t: number;
  full?: 1;
  /** TECH-103-HE 3.3: ván đang bật hệ khắc chế (1), hoặc hệ và phản ứng (2). Đi ở mọi ảnh khi bật; ảnh ĐẦY ĐỦ vắng = tắt. */
  he?: 1 | 2;
  /** Anh hùng theo chỗ. */
  h?: Record<string, Rec>;
  /** Quái theo uid. `c` = [spawnId, enemyId, level, elite] cho quái sinh thêm giữa màn (không có trong màn dựng sẵn). */
  e?: Record<string, Rec>;
  /** K-909: máu tối đa quái, `{mh: [uid]}`. */
  eh?: Record<string, number[]>;
  /** K-101 L-1: đòn và nhịp quái đang sống, gom `"atk,cdScale": [uid]`; chỉ gửi khi ván đã có bé rời hẳn (`weakened`). */
  ea?: Record<string, number[]>;
  /** Pet theo chỗ chủ. */
  pt?: Record<string, Rec>;
  /** Boss: số liệu cơ bản `{x,y}` + `r` = trường dữ liệu riêng của module. */
  b?: { x: number; y: number; r?: Record<string, unknown> };
  /** Cơ chế vùng theo id module → trường đổi. */
  m?: Record<string, Record<string, unknown>>;
  /** Đạn quái [id, x, y, vx, vy, bán kính, fx]. */
  pr?: (number | string)[][];
  /** Đạn anh hùng [id, x, y, vx, vy, seat, fx]. */
  hs?: (number | string)[][];
  /** Ô lưới khác màn gốc: [chỉ số ô, loại]. */
  g?: number[][];
  /** Chỉ số rương đã mở / đang ẩn (theo `world.chests`). */
  ch?: number[];
  hd?: number[];
  /** id chìa còn nằm dưới đất, dấu an toàn đã dùng, vật nhiệm vụ đã xong. */
  kg?: string[];
  us?: string[];
  qd?: string[];
  /** Nhiệm vụ theo id: {p tiến độ, d xong, r đã lộ, s bước, v vals}. */
  q?: Record<string, Rec>;
  /** Pha từng bẫy gai (0..3). */
  tr?: number[];
  /** Xe hộ tống. */
  ct?: number[];
  /** Ô rêu tối (chỉ số ô). */
  sl?: number[];
  /** Bản đồ đã khám phá (base64 bitset) — chỉ ảnh đầy đủ. */
  ex?: string;
  /** K-393 vật bổ trợ trên map [id, x, y, chỉ số BUFF_IDS] (chỉ khi cờ `buffDrops`). */
  bd?: number[][];
  /** GT-4 vật thú [id, loại (chỉ số BEAST_KINDS), dạng, ghế, x, y, hạn, bán kính]; chim gửi x = y = 0. Chỉ ghi khi ván đã từng có thú. */
  bt?: number[][];
}

const HERO_STATES: HeroState[] = ['idle', 'run', 'attack', 'cast', 'hurt', 'block', 'down'];
export const ENEMY_STATES: EnemyState[] = ['idle', 'chase', 'telegraph', 'attack', 'recover', 'hurt', 'dead', 'return', 'transform'];
const WEAPONS = ['sword', 'hammer', 'bow', 'gun', 'wand', 'scepter', 'crossbow', 'beam_cannon', 'dagger', 'shuriken', 'claw', 'flask', 'cauldron', 'bubbler', 'whistle', 'beaststaff', 'vinewhip'] as const; // chỉ thêm cuối: chỉ số cũ giữ nguyên
const F4 = ['down', 'side', 'up'] as const;
const TRAP_PHASE = ['hidden', 'warn', 'active', 'retract'] as const;
const PET_STATES = ['follow', 'alert', 'beam'] as const;

const q2 = (v: number) => (Number.isFinite(v) ? Math.round(v * 100) / 100 : v > 0 ? 1e12 : -1e12);
const qi = (v: number) => Math.round(v);
const f4code = (f: 'down' | 'side' | 'up', flip: boolean) => F4.indexOf(f) * 2 + (flip ? 1 : 0);

// ---------------------------------------------------------------- phản chiếu trường dữ liệu (boss, cơ chế)

const MAX_DEPTH = 4;

/** Giá trị có chuyển được sang JSON không (số/chuỗi/boolean/mảng/đối tượng thuần/Set). Trả bản sao đã làm tròn hoặc `undefined`. */
function plain(v: unknown, depth = 0): unknown {
  switch (typeof v) {
    case 'number':
      return q2(v);
    case 'string':
    case 'boolean':
      return v;
    case 'undefined':
    case 'function':
    case 'symbol':
    case 'bigint':
      return undefined;
  }
  if (v === null) return null;
  if (depth >= MAX_DEPTH) return undefined;
  if (Array.isArray(v)) {
    const out: unknown[] = [];
    for (const x of v) {
      const p = plain(x, depth + 1);
      if (p === undefined) return undefined;
      out.push(p);
    }
    return out;
  }
  if (v instanceof Set) {
    const out: unknown[] = [];
    for (const x of v) {
      if (typeof x !== 'number' && typeof x !== 'string') return undefined;
      out.push(x);
    }
    return { $s: out };
  }
  const proto = Object.getPrototypeOf(v);
  if (proto !== Object.prototype && proto !== null) return undefined; // thể hiện lớp (World, Hero, Grid…) — không đi qua mạng
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(v as object)) {
    const p = plain(x, depth + 1);
    if (p !== undefined) out[k] = p;
  }
  return out;
}

/** Trường dữ liệu của `o` (bỏ các khóa `skip`) dưới dạng JSON. */
export function reflect(o: object, skip: ReadonlySet<string>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(o)) {
    if (skip.has(k)) continue;
    const p = plain((o as Record<string, unknown>)[k]);
    if (p !== undefined) out[k] = p;
  }
  return out;
}

function revive(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(revive);
  if (v && typeof v === 'object') {
    const r = v as Record<string, unknown>;
    if (Array.isArray(r['$s']) && Object.keys(r).length === 1) return new Set(r['$s'] as (number | string)[]);
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(r)) out[k] = revive(x);
    return out;
  }
  return v;
}

/** Ghi các trường phản chiếu lên `o` (Set được thay nội dung tại chỗ để giữ tham chiếu). */
export function assign(o: object, rec: Record<string, unknown>, skip: ReadonlySet<string>) {
  const t = o as Record<string, unknown>;
  for (const [k, v] of Object.entries(rec)) {
    if (skip.has(k)) continue;
    const desc = Object.getOwnPropertyDescriptor(o, k);
    if (!desc || !('value' in desc) || desc.writable === false || typeof desc.value === 'function') continue;
    const nv = revive(v);
    const cur = t[k];
    if (cur instanceof Set && nv instanceof Set) {
      cur.clear();
      for (const x of nv) cur.add(x);
    } else if (cur && typeof cur === 'object' && !Array.isArray(cur) && Object.getPrototypeOf(cur) === Object.prototype && nv && typeof nv === 'object' && !Array.isArray(nv) && !(nv instanceof Set)) {
      // Đối tượng thuần (vd. facing/pos con): ghi đè trường để giữ tham chiếu mà module đang cầm.
      for (const key of Object.keys(cur)) delete (cur as Record<string, unknown>)[key];
      Object.assign(cur, nv);
    } else t[k] = nv;
  }
}

const BOSS_SKIP = new Set(['pos', 'prev', 'home']);

/** Trạng thái lúc dựng màn (chuỗi JSON theo trường) mà ảnh đầy đủ được phép bỏ qua. `n` = số quái có sẵn lúc dựng màn. */
export interface NetBase {
  n: number;
  e: Map<number, string>;
  m: Map<string, Map<string, string>>;
  b: Map<string, string>;
}
const MECH_SKIP = new Set<string>();

// ---------------------------------------------------------------- mã hóa (host)

function diffRec(prev: Rec | undefined, cur: Rec): Rec | null {
  if (!prev) return cur;
  let out: Rec | null = null;
  for (const k in cur) {
    const a = prev[k];
    const b = cur[k];
    const same = a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]));
    if (!same) (out ??= {})[k] = b as Rec[string];
  }
  return out;
}

function heroRec(h: Hero, time: number): Rec {
  return {
    x: qi(h.pos.x),
    y: qi(h.pos.y),
    fx: Math.round(h.facing.x * 100),
    fy: Math.round(h.facing.y * 100),
    s: HERO_STATES.indexOf(h.state),
    ss: q2(h.stateSince),
    hp: qi(h.hp),
    mh: qi(h.maxHp),
    mn: qi(h.mana),
    mm: qi(h.maxMana),
    k: h.keys,
    wp: (WEAPONS as readonly string[]).indexOf(h.weapon),
    sh: h.hasShield,
    aa: q2(h.attackAt),
    ca: q2(h.castAt),
    cb: h.castSkill?.behavior ?? '',
    su: q2(h.starShieldUntil),
    iu: q2(h.iframesUntil),
    bu: q2(h.blockUntil),
    cd: [q2(h.cooldownUntil.K ?? 0), q2(h.cooldownUntil.L ?? 0), q2(h.cooldownUntil.SPACE ?? 0)],
    gs: qi(h.gearShield),
    gu: q2(h.gearShieldUntil),
    // K-892 H7: hạn khiên bong bóng (khiên đồ không được đè). Chỉ chủ mới đọc; máy cũ bỏ qua khoá lạ.
    ...(h.itemShieldUntil > time ? { isu: q2(h.itemShieldUntil) } : {}),
    du: q2(h.downedUntil),
    rm: qi(h.reviveMs),
    rb: h.reviveBy,
    rv: h.removed,
    hc: q2(h.helpCdUntil),
    cp: [qi(h.checkpoint.x), qi(h.checkpoint.y)],
    // K-393: hạn vật bổ trợ theo thứ tự BUFF_IDS — chỉ khi cờ `buffDrops` (cờ tắt: bản ghi y như cũ).
    ...(h.buffLive ? { bf: BUFF_IDS.map((id) => q2(h.buffUntil[id] ?? 0)) } : {}),
    // K-746 Giày Gió = [hạn, %, trần tốc]. Gửi cả khi chưa dùng: máy khách biết chủ phòng hiểu món này rồi mới trừ. Máy cũ bỏ qua khoá lạ.
    ...(h.buffLive ? { wb: h.boots ? [q2(h.boots.until), Math.round(h.boots.amt * 100), Math.round(h.boots.cap)] : [0, 0, 0] } : {}),
    // S96-13: Sát Thủ — hạn ẩn thân + hạn Màn Đêm; CHỈ khi còn hạn (> time; K-590 L3, nghề cũ: bản ghi y như 0.9.5). Hết hạn gửi [0,0] một lần (xem build).
    ...(h.stealthUntil > time || h.veilUntil > time ? { st: [q2(h.stealthUntil), q2(h.veilUntil)] } : {}),
    // K-602 (TECH §8.2): hạn bóng Bóng Đánh Theo, CHỈ khi còn hạn; hết hạn gửi 0 một lần (xem build). Máy cũ bỏ qua khoá lạ.
    ...(h.shadowUntil > time ? { sdu: q2(h.shadowUntil) } : {}),
    // S97-18 (TECH §5): buff Dược Sĩ = [hạn sát thương, hạn tốc độ, hạn giáp, % tốc độ đã kẹp trần] (§11.6 A1); CHỈ khi còn hạn, hết hạn gửi [0,0,0,0] một lần (xem build). Máy cũ bỏ qua khoá lạ.
    // K-739: `abs` = từng nguồn [nguồn, loại, mức, hạn] để máy lên làm chủ phòng giữ đúng mức và ném lại không cộng đôi. Máy cũ bỏ qua.
    ...(abOf(h, time) ? { ab: abOf(h, time), abs: absOf(h, time) } : {}),
  };
}

const AB_KINDS = ['damage', 'speed', 'def'] as const;
/** `ab` của bé `h` lúc `time`; undefined khi không có nguồn buff Dược Sĩ nào còn hạn (nghề cũ: luôn undefined). */
function abOf(h: Hero, time: number): number[] | undefined {
  if (!h.alchBuff.length) return undefined;
  const until = [0, 0, 0];
  for (const b of h.alchBuff) {
    if (b.until <= time) continue;
    const i = AB_KINDS.indexOf(b.kind);
    if (b.until > until[i]!) until[i] = b.until;
  }
  return until.some((u) => u > 0) ? [q2(until[0]!), q2(until[1]!), q2(until[2]!), Math.round(h.alchAmt('speed', time) * 100)] : undefined;
}

function absOf(h: Hero, time: number): string {
  return JSON.stringify(h.alchBuff.filter((b) => b.until > time).map((b) => [b.src, AB_KINDS.indexOf(b.kind), b.amt, q2(b.until)]));
}

/** Đọc `abs` từ mạng; null = vắng / rác (chủ phòng cũ) → dùng `ab`. */
function readAbs(v: unknown): AlchBuffSrc[] | null {
  if (typeof v !== 'string') return null;
  try {
    const rows: unknown = JSON.parse(v);
    if (!Array.isArray(rows)) return null;
    return rows.slice(0, 24).flatMap((r) => {
      const kind = Array.isArray(r) ? AB_KINDS[num(r[1], -1)] : undefined;
      return kind ? [{ src: String((r as unknown[])[0]).slice(0, 60), kind, amt: Math.max(0, Math.min(ALCH_BUFF_CAP, num((r as unknown[])[2]))), until: num((r as unknown[])[3]) }] : [];
    });
  } catch {
    return null;
  }
}

/** `su` = mốc hết chậm thật (chủ phòng truyền `World.drowsyUntil`: gồm cả vùng ngủ gật). */
function enemyRec(e: Enemy, time: number, su = e.slowUntil): Rec {
  return {
    x: qi(e.pos.x),
    y: qi(e.pos.y),
    hp: qi(e.hp),
    s: ENEMY_STATES.indexOf(e.state),
    f: f4code(e.facing4, e.flipX),
    h: e.hidden,
    w: e.ward,
    l: e.linkUid,
    t: e.transformed,
    a: e.aggro,
    // «Giữ Cổng» AC-102-4-18: quái phá cổng (không đổi suốt đời con quái); CHỈ khi bật.
    ...(e.rusher ? { ru: true } : {}),
    // S96-13: mất dấu mục tiêu (dấu "?"); CHỈ khi bật. Tắt gửi ls:false một lần (xem build).
    ...(e.lostSight ? { ls: true } : {}),
    // S97-18 (TECH §5): độc bám quái = [lớp, hạn]; CHỈ khi poisonUntil > time, hết hạn gửi [0,0] một lần (xem build).
    ...(e.poisonUntil > time ? { pz: [e.poisonStacks, q2(e.poisonUntil)] } : {}),
    // AC-097-2-3: hạn chậm của chiêu Độc, khách chỉ dùng để vẽ 💤 (không gửi mức); CHỈ khi slowUntil > time, hết hạn gửi 0 một lần (xem build).
    ...(su > time ? { su: q2(su) } : {}),
  };
}

function petRec(p: Pet): Rec {
  return { x: qi(p.pos.x), y: qi(p.pos.y), f: f4code(p.facing4, p.flipX), mv: p.moving, s: PET_STATES.indexOf(p.state) };
}

/** Mã hóa ảnh. Mỗi World một bộ mã hóa: nhớ phần đã gửi để chỉ gửi delta. */
export class NetEncoder {
  private last = {
    h: new Map<number, Rec>(),
    e: new Map<number, Rec>(),
    eh: new Map<number, number>(),
    ea: new Map<number, string>(),
    pt: new Map<number, Rec>(),
    b: '',
    m: new Map<string, Map<string, string>>(),
    bm: new Map<string, string>(),
    pr: '',
    hs: '',
    tiles: null as Uint8Array | null,
    lists: new Map<string, string>(),
    q: new Map<number | string, Rec>(),
    tr: '',
    ct: '',
  };
  /** Số quái có sẵn khi dựng màn: uid > số này là quái sinh thêm (kèm `c`). */
  private baseEnemies: number;
  /**
   * Trạng thái lúc dựng màn (chỉ khi bộ mã hóa tạo ở tick 0): ảnh ĐẦY ĐỦ bỏ qua phần còn nguyên như lúc dựng — World phản chiếu dựng cùng màn
   * nên đã có sẵn (xem `NetMirror`). Giữ ảnh đầy đủ nhỏ (quái ngủ, danh sách điểm sinh tĩnh trong module cơ chế).
   */
  private base: NetBase | null = null;

  /** `base` = trạng thái lúc dựng màn lấy từ nơi khác (host mới sau chuyển quyền: nền của `NetMirror`), khi World không còn ở tick 0. */
  constructor(
    private w: World,
    base?: NetBase,
  ) {
    this.baseEnemies = base ? base.n : w.enemies.length;
    if (base) {
      this.base = base;
      this.build(false, true);
    } else if (w.tick === 0) {
      this.base = { n: w.enemies.length, e: new Map(), m: new Map(), b: new Map() };
      for (const e of w.enemies) this.base.e.set(e.uid, JSON.stringify(enemyRec(e, w.time, w.drowsyUntil(e))));
      for (const mech of w.mechs) {
        const mm = new Map<string, string>();
        for (const [k, v] of Object.entries(reflect(mech.inst, MECH_SKIP))) mm.set(k, JSON.stringify(v));
        this.base.m.set(mech.id, mm);
      }
      if (w.boss) for (const [k, v] of Object.entries(reflect(w.boss, BOSS_SKIP))) this.base.b.set(k, JSON.stringify(v));
      // Máy phản chiếu dựng cùng màn nên đã khớp lúc này: delta đầu tiên chỉ chứa phần đổi từ đây.
      this.build(false, true);
    }
  }

  /** G1: chỗ `seat` đổi sang bé khác — delta kế gửi trọn bản ghi, kèm số 0 cho các trường chỉ có khi đang bật (máy khách gộp dồn bản ghi). */
  private swapped = new Set<number>();
  forgetSeat(seat: number) {
    this.swapped.add(seat);
    this.last.pt.delete(seat);
  }

  /** Ảnh delta cho phát sóng (cập nhật phần "đã gửi"). */
  snapshot(): NetSnap {
    return this.build(false, true);
  }

  /** Ảnh đầy đủ cho một máy (nối lại): KHÔNG đụng phần "đã gửi" của phát sóng. */
  full(compact = false): NetSnap {
    return this.build(true, false, compact);
  }

  private build(full: boolean, commit: boolean, compact = false): NetSnap {
    const w = this.w;
    const L = this.last;
    const out: NetSnap = { tick: w.tick, t: q2(w.time) };
    if (full) out.full = 1;
    if (w.elements) out.he = w.reactions ? 2 : 1; // mọi ảnh, không chỉ ảnh đầy đủ: ảnh đầy đủ đầu tiên của phát sóng tới sau 8 s

    // Anh hùng / quái / pet: bản ghi theo trường, chỉ trường đổi.
    const h: Record<string, Rec> = {};
    for (const x of w.heroes) {
      const swap = this.swapped.has(x.seat);
      const cur: Rec = swap ? { isu: 0, st: [0, 0], sdu: 0, ab: [0, 0, 0, 0], abs: '[]', cc: 0, ...heroRec(x, w.time) } : heroRec(x, w.time);
      // K-260101-431: số lần tung chiêu đã đếm của Lối CHUỖI (đồng hồ máy khách + chủ mới đếm tiếp). Máy cũ bỏ qua khoá lạ.
      const cc = w.engines?.lanes[x.seat]?.kind === 'chain' ? (w.engines.layers[x.seat] ?? 0) : 0;
      if (cc || L.h.get(x.seat)?.['cc'] !== undefined) cur['cc'] = cc; // đã gửi một lần thì gửi tiếp cả số 0: ảnh đủ và ảnh delta ra cùng bản ghi
      if (!cur['st'] && L.h.get(x.seat)?.['st']) cur['st'] = [0, 0];
      if (!cur['sdu'] && L.h.get(x.seat)?.['sdu']) cur['sdu'] = 0;
      if (!cur['ab'] && L.h.get(x.seat)?.['ab']) cur['ab'] = [0, 0, 0, 0];
      const prev = swap ? undefined : L.h.get(x.seat);
      const d = full ? cur : diffRec(prev, cur);
      if (d) h[x.seat] = d;
      // K-251231-990: ảnh đầy đủ riêng cho một máy cho thấy số khác số đã phát → đánh dấu trong nền delta, để số đó đổi ngược lại thì ảnh kế vẫn gửi.
      // Dấu là '?' chứ không xoá (K-260101-39 C-2): các dòng "hết trạng thái → gửi số 0" ở trên cần thấy trường đó ĐÃ từng ra ngoài.
      const ahead = full && !commit && prev ? diffRec(prev, cur) : null;
      if (ahead) L.h.set(x.seat, { ...prev, ...Object.fromEntries(Object.keys(ahead).map((k) => [k, '?'])) } as Rec);
      if (commit) L.h.set(x.seat, cur), this.swapped.delete(x.seat);
    }
    if (Object.keys(h).length) out.h = h;

    const e: Record<string, Rec> = {};
    for (let i = 0; i < w.enemies.length; i++) {
      const en = w.enemies[i]!;
      const cur = enemyRec(en, w.time, w.drowsyUntil(en));
      if (!cur['ls'] && L.e.get(en.uid)?.['ls']) cur['ls'] = false;
      if (!cur['pz'] && L.e.get(en.uid)?.['pz']) cur['pz'] = [0, 0];
      if (!cur['su'] && L.e.get(en.uid)?.['su']) cur['su'] = 0;
      const prev = full ? undefined : L.e.get(en.uid);
      const atBuild = full ? this.base?.e.get(en.uid) : undefined;
      if (atBuild === JSON.stringify(cur)) continue; // còn nguyên như lúc dựng màn
      // K-915 `compact` (ảnh đầy đủ sắp vượt trần relay): chỉ trường KHÁC lúc dựng màn — máy nhận đã trộn nền của mình dưới bản ghi (`NetMirror.merged`),
      // máy cũ cũng vậy. x, y, hp luôn gửi: dự đoán đọc thẳng x/y, còn máu nền của máy phản chiếu thấp hơn chủ phòng.
      const d = compact && atBuild ? { ...diffRec(JSON.parse(atBuild) as Rec, cur), x: cur['x']!, y: cur['y']!, hp: cur['hp']! } : diffRec(prev, cur);
      if (d) {
        const rec = d === cur && i >= this.baseEnemies ? { ...d, c: [en.spawnId, en.def.id, en.level, en.elite ? 1 : 0] as unknown as Rec[string] } : d;
        e[en.uid] = rec;
      }
      // Như trên, cho các trường chỉ có khi đang dính trạng thái: máy xin ảnh thấy `ls`/`pz`/`su` trước lần phát sóng thì vẫn phải nhận tin hết.
      const sent = full && !commit ? L.e.get(en.uid) : undefined;
      if (sent) for (const k of ['ls', 'pz', 'su']) if (cur[k] && JSON.stringify(cur[k]) !== JSON.stringify(sent[k])) L.e.set(en.uid, { ...L.e.get(en.uid), [k]: '?' });
      if (commit) L.e.set(en.uid, cur);
    }
    if (Object.keys(e).length) out.e = e;

    // K-909: máu tối đa của quái đang sống, gom theo giá trị {mh: [uid]}. Nằm NGOÀI bản ghi quái vì nền lúc dựng màn của máy phản chiếu
    // thiếu kit nên số của nó thấp hơn chủ phòng; chủ mới cần đúng số này. Đầy đủ: mọi con; delta: chỉ con mới / đổi. Máy cũ bỏ qua khóa lạ.
    // Không có sàn theo nhân vật (`creep` null) thì máu không phụ thuộc sức đánh → không gửi, ảnh giữ từng byte.
    const eh: Record<string, number[]> = {};
    for (const en of w.creep || w.rules.sendMaxHp ? w.enemies : []) {
      if (!en.alive) continue;
      const mh = qi(en.maxHp);
      if (full || L.eh.get(en.uid) !== mh) (eh[mh] ??= []).push(en.uid);
      if (commit) L.eh.set(en.uid, mh);
    }
    if (Object.keys(eh).length) out.eh = eh;
    // Như `eh`: chủ mới không đoán lại được đòn / nhịp từ máu (bé thay chỗ, bé rời đổi sàn), nên gửi đúng số. Chưa ai rời: không gửi.
    const ea: Record<string, number[]> = {};
    for (const en of w.creep && w.weakened ? w.enemies : []) {
      if (!en.alive) continue;
      const hit = `${en.atk},${en.cdScale}`;
      if (full || L.ea.get(en.uid) !== hit) (ea[hit] ??= []).push(en.uid);
      if (commit) L.ea.set(en.uid, hit);
    }
    if (Object.keys(ea).length) out.ea = ea;

    const pt: Record<string, Rec> = {};
    for (const p of w.pets) {
      const cur = petRec(p);
      const d = full ? cur : diffRec(L.pt.get(p.ownerSeat), cur);
      if (d) pt[p.ownerSeat] = d;
      if (commit) L.pt.set(p.ownerSeat, cur);
    }
    if (Object.keys(pt).length) out.pt = pt;

    // Boss + cơ chế: trường phản chiếu, chỉ trường đổi (so chuỗi JSON).
    const bs = w.boss;
    if (bs) {
      const r = reflect(bs, BOSS_SKIP);
      const rd: Record<string, unknown> = {};
      for (const k in r) {
        const s = JSON.stringify(r[k]);
        if (full ? this.base?.b.get(k) !== s : L.bm.get(k) !== s) rd[k] = r[k];
        if (commit) L.bm.set(k, s);
      }
      const base = `${qi(bs.pos.x)},${qi(bs.pos.y)}`;
      if (full || base !== L.b || Object.keys(rd).length) out.b = { x: qi(bs.pos.x), y: qi(bs.pos.y), ...(Object.keys(rd).length ? { r: rd } : {}) };
      if (commit) L.b = base;
    }
    const m: Record<string, Record<string, unknown>> = {};
    for (const mech of w.mechs) {
      const r = reflect(mech.inst, MECH_SKIP);
      let last = L.m.get(mech.id);
      if (!last && commit) L.m.set(mech.id, (last = new Map()));
      const rd: Record<string, unknown> = {};
      for (const k in r) {
        const s = JSON.stringify(r[k]);
        if (full ? this.base?.m.get(mech.id)?.get(k) !== s : last?.get(k) !== s) rd[k] = r[k];
        if (commit) last!.set(k, s);
      }
      if (Object.keys(rd).length) m[mech.id] = rd;
    }
    if (Object.keys(m).length) out.m = m;

    // Đạn: danh sách thay nguyên khối (rẻ: ≤ vài chục viên).
    const pr = w.projectiles.map((p) => [p.id, qi(p.pos.x), qi(p.pos.y), qi(p.vel.x), qi(p.vel.y), qi(p.radius), p.fx ?? '']);
    const prs = JSON.stringify(pr);
    if (full ? pr.length : prs !== L.pr) out.pr = pr;
    const hs = w.heroShots.map((p) => [p.id, qi(p.pos.x), qi(p.pos.y), qi(p.vel.x), qi(p.vel.y), p.ownerSeat, p.fx]);
    const hss = JSON.stringify(hs);
    if (full ? hs.length : hss !== L.hs) out.hs = hs;
    if (commit) (L.pr = prs, (L.hs = hss));

    // Lưới: ô khác màn gốc (cửa mở, cột vỡ, cổng cơ chế).
    const base = w.level.grid.tiles;
    const tiles = w.grid.tiles;
    const g: number[][] = [];
    const prevT = L.tiles;
    // Full: khác màn gốc. Delta: khác lần gửi trước (giá trị tuyệt đối theo ô → áp chồng vô hại).
    for (let i = 0; i < tiles.length; i++) if (tiles[i] !== (full || !prevT ? base[i] : prevT[i])) g.push([i, tiles[i]!]);
    if (g.length) out.g = g;
    if (commit) L.tiles = Uint8Array.from(tiles);

    // Danh sách nhỏ, thay nguyên khối khi đổi.
    const list = <T extends keyof NetSnap>(k: T, v: NonNullable<NetSnap[T]>) => {
      const s = JSON.stringify(v);
      if (full ? (v as unknown[]).length : L.lists.get(k) !== s) out[k] = v;
      if (commit) L.lists.set(k, s);
    };
    list('ch', w.chests.flatMap((c, i) => (c.opened ? [i] : [])));
    list('hd', w.chests.flatMap((c, i) => (c.hidden ? [i] : [])));
    const onGround = new Set(w.keysOnGround.map((s) => s.id));
    list('kg', [...onGround]);
    list('us', [...w.usedSafes]);
    list('qd', [...w.questDone]);
    list('sl', [...w.slowTiles]);
    if (w.heroes[0]?.buffLive) list('bd', w.buffDrops.map((d) => [d.id, d.x, d.y, BUFF_IDS.indexOf(d.kind)]));
    // Chim đi theo bé: gửi 0,0 để danh sách không đổi mỗi ảnh. Thú cuối tan thì `[]` đi đúng một lần; phòng chưa gọi thú không có khoá `bt`.
    if (w.beasts.length || L.lists.has('bt'))
      list('bt', w.beasts.map((b) => [b.id, BEAST_KINDS.indexOf(b.kind), b.form, b.seat, b.kind === 'bird' ? 0 : qi(b.x), b.kind === 'bird' ? 0 : qi(b.y), q2(b.until), qi(b.r)]));
    if (w.traps.length) {
      const tr = w.traps.map((t) => TRAP_PHASE.indexOf(t.phase));
      const s = tr.join();
      if (full || L.tr !== s) out.tr = tr;
      if (commit) L.tr = s;
    }
    if (w.cart) {
      const ct = [qi(w.cart.pos.x), qi(w.cart.pos.y)];
      const s = ct.join();
      if (full || L.ct !== s) out.ct = ct;
      if (commit) L.ct = s;
    }
    const q: Record<string, Rec> = {};
    for (const qs of w.quests) {
      const cur: Rec = { p: qs.progress, d: qs.done, r: qs.revealed, s: qs.step, ...(qs.vals ? { v: { ...qs.vals } } : {}) };
      const prev = full ? undefined : L.q.get(qs.id);
      const same = prev && JSON.stringify(prev) === JSON.stringify(cur);
      if (!same) q[qs.id] = cur;
      if (commit) L.q.set(qs.id, cur);
    }
    if (Object.keys(q).length) out.q = q;

    if (full) out.ex = w.vision.exploredBase64();
    return out;
  }
}

// ---------------------------------------------------------------- sự kiện cho client

/** Sự kiện sim gửi cho client: làm tròn số, bỏ sự kiện vô ích. */
export function compactEvents(evs: readonly SimEvent[]): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  for (const e of evs) {
    if (e.type === 'enemyAttack') continue; // không ai nghe
    const p = plain(e);
    if (p && typeof p === 'object') out.push(p as Record<string, unknown>);
  }
  return out;
}

// ---------------------------------------------------------------- khung phía client

/** Trạng thái đầy đủ tại một ảnh (gộp delta). Mọi Map/Record sao chép khi gộp: khung cũ giữ nguyên để nội suy. */
export interface NetFrame {
  tick: number;
  t: number;
  h: Record<string, Rec>;
  e: Record<string, Rec>;
  /** K-909: uid → máu tối đa ở chủ phòng (rỗng = chủ phòng máy cũ). */
  eh: Record<string, number>;
  ea: Record<string, string>;
  pt: Record<string, Rec>;
  b: { x: number; y: number } | null;
  /** Trường riêng boss/cơ chế (tích lũy). */
  br: Record<string, unknown>;
  m: Record<string, Record<string, unknown>>;
  pr: (number | string)[][];
  hs: (number | string)[][];
  g: Map<number, number>;
  ch: number[];
  hd: number[];
  kg: string[];
  us: string[];
  qd: string[];
  sl: number[];
  q: Record<string, Rec>;
  tr: number[];
  ct: number[] | null;
  /** K-393 vật bổ trợ [id, x, y, chỉ số BUFF_IDS]. */
  bd: number[][];
  /** GT-4 vật thú (xem `NetSnap.bt`). */
  bt: number[][];
  ex?: string;
  /** Ảnh này là ảnh đầy đủ. */
  full: boolean;
  he: boolean;
  hx: boolean;
}

export const emptyFrame = (): NetFrame => ({ tick: 0, t: 0, h: {}, e: {}, eh: {}, ea: {}, pt: {}, b: null, br: {}, m: {}, pr: [], hs: [], g: new Map(), ch: [], hd: [], kg: [], us: [], qd: [], sl: [], q: {}, tr: [], ct: null, bd: [], bt: [], full: false, he: false, hx: false });

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const arr = <T>(v: unknown, d: T[]): T[] => (Array.isArray(v) ? (v as T[]) : d);

function mergeRecs(prev: Record<string, Rec>, patch: Record<string, unknown> | undefined, full: boolean): Record<string, Rec> {
  const out: Record<string, Rec> = full ? {} : { ...prev };
  if (!isObj(patch)) return out;
  for (const [k, v] of Object.entries(patch)) if (isObj(v)) out[k] = { ...(out[k] ?? {}), ...(v as Rec) };
  return out;
}

/** Gộp một ảnh (delta hoặc đầy đủ) vào khung trước → khung mới. Dữ liệu sai dạng bị bỏ qua từng phần, không ném lỗi. */
export function mergeSnap(prev: NetFrame, snap: Record<string, unknown>): NetFrame {
  const full = snap['full'] === 1 || snap['full'] === true;
  const base = full ? emptyFrame() : prev;
  const f: NetFrame = {
    ...base,
    tick: num(snap['tick'], prev.tick),
    t: num(snap['t'], prev.t),
    full,
    he: snap['he'] === 1 || snap['he'] === 2 || (!full && prev.he),
    hx: snap['he'] === 2 || (!full && snap['he'] === undefined && prev.hx),
    h: mergeRecs(base.h, snap['h'] as Record<string, unknown>, full),
    e: mergeRecs(base.e, snap['e'] as Record<string, unknown>, full),
    pt: mergeRecs(base.pt, snap['pt'] as Record<string, unknown>, full),
    q: mergeRecs(base.q, snap['q'] as Record<string, unknown>, full),
    m: { ...base.m },
    br: { ...base.br },
    g: new Map(base.g),
    ex: full && typeof snap['ex'] === 'string' ? (snap['ex'] as string) : undefined,
  };
  if (isObj(snap['eh'])) {
    f.eh = { ...base.eh };
    for (const [mh, uids] of Object.entries(snap['eh'])) if (Number(mh) > 0) for (const uid of arr<number>(uids, [])) f.eh[uid] = Number(mh);
  }
  if (isObj(snap['ea'])) {
    f.ea = { ...base.ea };
    for (const [hit, uids] of Object.entries(snap['ea'])) for (const uid of arr<number>(uids, [])) f.ea[uid] = hit;
  }
  const b = snap['b'];
  if (isObj(b)) {
    f.b = { x: num(b['x']), y: num(b['y']) };
    if (isObj(b['r'])) f.br = { ...f.br, ...(b['r'] as Record<string, unknown>) };
  }
  if (isObj(snap['m'])) for (const [id, r] of Object.entries(snap['m'])) if (isObj(r)) f.m[id] = { ...(f.m[id] ?? {}), ...r };
  if ('pr' in snap) f.pr = arr(snap['pr'], []);
  else if (full) f.pr = [];
  if ('hs' in snap) f.hs = arr(snap['hs'], []);
  else if (full) f.hs = [];
  if (Array.isArray(snap['g'])) for (const p of snap['g'] as unknown[]) if (Array.isArray(p) && p.length === 2) f.g.set(num(p[0]), num(p[1]));
  for (const k of ['ch', 'hd', 'sl', 'tr'] as const) if (k in snap) f[k] = arr<number>(snap[k], []);
  for (const k of ['kg', 'us', 'qd'] as const) if (k in snap) f[k] = arr<string>(snap[k], []);
  if (Array.isArray(snap['ct'])) f.ct = (snap['ct'] as unknown[]).map((x) => num(x));
  if ('bd' in snap) f.bd = arr<unknown>(snap['bd'], []).filter((d): d is number[] => Array.isArray(d) && d.length === 4).map((d) => d.map((x) => num(x)));
  if ('bt' in snap) f.bt = arr<unknown>(snap['bt'], []).filter((b): b is number[] => Array.isArray(b) && b.length === 8).map((b) => b.map((x) => num(x)));
  return f;
}

// ---------------------------------------------------------------- áp khung vào World phản chiếu

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function setPos(o: { pos: Vec; prev: Vec }, x: number, y: number) {
  o.pos.x = x;
  o.pos.y = y;
  o.prev.x = x;
  o.prev.y = y;
}

/**
 * World phản chiếu của client + phép áp khung. Dựng NGAY SAU `new World(...)` (tick 0): nhớ trạng thái lúc dựng màn của quái, boss và cơ chế —
 * phần mà ảnh đầy đủ bỏ qua vì còn nguyên (xem `NetEncoder.base`).
 */
export class NetMirror {
  private baseE = new Map<number, Rec>();
  /** Máu tối đa tự dựng của quái sinh giữa màn (không có trong nền). */
  private spawnedMax = new Map<number, number>();
  private baseM = new Map<string, Record<string, unknown>>();
  private baseB: Record<string, unknown> = {};
  private cache = new WeakMap<NetFrame, { e: Record<string, Rec>; m: Record<string, Record<string, unknown>>; br: Record<string, unknown> }>();

  /**
   * `base` = World dựng mới từ cùng màn + hạt giống (tick 0) để lấy nền; mặc định chính `w` (dựng ngay sau `new World`).
   * Host cũ thành client sau chuyển quyền: World của nó đã chạy nên phải lấy nền từ một World dựng mới.
   */
  constructor(
    readonly w: World,
    base: World = w,
  ) {
    for (const e of base.enemies) this.baseE.set(e.uid, enemyRec(e, base.time));
    for (const m of base.mechs) this.baseM.set(m.id, reflect(m.inst, MECH_SKIP));
    if (base.boss) this.baseB = reflect(base.boss, BOSS_SKIP);
  }

  /** Nền lúc dựng màn ở dạng của bộ mã hóa — host mới (sau chuyển quyền) dùng để ảnh đầy đủ vẫn gọn và khớp nền của các client khác. */
  netBase(): NetBase {
    const b: NetBase = { n: this.baseE.size, e: new Map(), m: new Map(), b: new Map() };
    for (const [uid, r] of this.baseE) b.e.set(uid, JSON.stringify(r));
    for (const [id, r] of this.baseM) b.m.set(id, new Map(Object.entries(r).map(([k, v]) => [k, JSON.stringify(v)])));
    for (const [k, v] of Object.entries(this.baseB)) b.b.set(k, JSON.stringify(v));
    return b;
  }

  /** Khung + nền lúc dựng màn (tính một lần cho mỗi khung). */
  private merged(f: NetFrame) {
    let c = this.cache.get(f);
    if (!c) {
      const e: Record<string, Rec> = {};
      for (const [uid, base] of this.baseE) e[uid] = f.e[uid] ? { ...base, ...f.e[uid] } : base;
      for (const [uid, r] of Object.entries(f.e)) if (!(uid in e)) e[uid] = r; // quái sinh thêm (có `c`)
      const m: Record<string, Record<string, unknown>> = {};
      for (const [id, base] of this.baseM) m[id] = f.m[id] ? { ...base, ...f.m[id] } : base;
      c = { e, m, br: { ...this.baseB, ...f.br } };
      this.cache.set(f, c);
    }
    return c;
  }

  /**
   * Ghi trạng thái nội suy giữa khung `a` (đã tới) và `b` (kế tiếp, có thể null) vào World phản chiếu. `k` ∈ [0,1].
   * Vị trí nội suy; trạng thái rời rạc lấy từ `a`. Gọi `world.netRefresh()` sau đó để dựng lại tầm nhìn.
   */
  apply(a: NetFrame, b: NetFrame | null, k: number, time: number): void {
    const w = this.w;
    const bb = b ?? a;
    const ca = this.merged(a);
    const cb = this.merged(bb);
    w.time = time;
    w.tick = a.tick;
    (w as { elements: boolean }).elements = a.he; // khách không tự suy: theo chủ phòng, chủ mới giữ giá trị ảnh cuối (PD-1107)
    (w as { reactions: boolean }).reactions = a.hx;
    // Anh hùng
    for (const hero of w.heroes) {
      const ra = a.h[hero.seat];
      if (!ra) continue;
      const rb = bb.h[hero.seat] ?? ra;
      setPos(hero, lerp(num(ra['x']), num(rb['x']), k), lerp(num(ra['y']), num(rb['y']), k));
      hero.facing = { x: num(ra['fx']) / 100, y: num(ra['fy']) / 100 };
      hero.setFacing(hero.facing.x, hero.facing.y);
      hero.state = HERO_STATES[num(ra['s'])] ?? 'idle';
      hero.stateSince = num(ra['ss']);
      hero.hp = num(ra['hp']);
      hero.maxHp = Math.max(1, num(ra['mh'], 1));
      hero.mana = num(ra['mn']);
      hero.maxMana = num(ra['mm']);
      hero.keys = num(ra['k']);
      hero.weapon = WEAPONS[num(ra['wp'])] ?? hero.weapon;
      hero.hasShield = ra['sh'] === true;
      hero.attackAt = num(ra['aa'], -1e12);
      hero.castAt = num(ra['ca']);
      const cbh = typeof ra['cb'] === 'string' ? ra['cb'] : '';
      hero.castSkill = cbh ? ({ behavior: cbh } as Hero['castSkill']) : null;
      hero.starShieldUntil = num(ra['su']);
      hero.iframesUntil = num(ra['iu']);
      hero.blockUntil = num(ra['bu']);
      const cd = arr<number>(ra['cd'], [0, 0, 0]);
      hero.cooldownUntil = { K: num(cd[0]), L: num(cd[1]), SPACE: num(cd[2]) };
      hero.gearShield = num(ra['gs']);
      hero.gearShieldUntil = num(ra['gu']);
      hero.downedUntil = num(ra['du']);
      hero.reviveMs = num(ra['rm']);
      hero.reviveBy = num(ra['rb'], -1);
      hero.removed = ra['rv'] === true;
      hero.helpCdUntil = num(ra['hc']);
      const st = arr<number>(ra['st'], [0, 0]); // S96-13: thiếu/rác = không ẩn (máy cũ gửi ảnh không có `st`)
      hero.stealthUntil = num(st[0]);
      hero.veilUntil = num(st[1]);
      w.castCounts[hero.seat] = num(ra['cc']);
      hero.shadowUntil = num(ra['sdu']); // K-602: thiếu = không có bóng
      // S97-18: `ab` → vòng / icon buff trên máy khách + % tốc độ cho bước đoán D10 (mức sát thương / giáp không gửi: chỉ host tính). Thiếu / rác = 0.
      // Chỉ ghi đè khi ảnh CÓ `ab` (host cũ / chưa từng buff: giữ nguyên, bước đoán D10 vẫn dùng nguồn cục bộ).
      if (Array.isArray(ra['ab'])) {
        const ab = ra['ab'] as unknown[];
        hero.alchBuff = AB_KINDS.flatMap((kind, i) => (num(ab[i]) > 0 ? [{ src: `net:${kind}`, kind, amt: kind === 'speed' ? Math.max(0, Math.min(ALCH_BUFF_CAP, num(ab[3]) / 100)) : 0, until: num(ab[i]) }] : []));
      }
      if (Array.isArray(ra['wb'])) {
        const wb = ra['wb'] as unknown[];
        hero.boots = { until: num(wb[0]), amt: Math.max(0, Math.min(1, num(wb[1]) / 100)), cap: Math.max(0, num(wb[2])) };
      }
      if (Array.isArray(ra['bf'])) {
        const bf = ra['bf'] as unknown[];
        hero.buffLive = true;
        hero.buffUntil = {};
        BUFF_IDS.forEach((id, i) => {
          const u = num(bf[i]);
          if (u > 0) hero.buffUntil[id] = u;
        });
      }
      const cp = ra['cp'];
      if (Array.isArray(cp) && cp.length === 2) hero.checkpoint = { x: num(cp[0], hero.checkpoint.x), y: num(cp[1], hero.checkpoint.y) };
    }
    // Quái (tạo thêm cho quái sinh giữa màn)
    const have = new Map<number, Enemy>();
    for (const e of w.enemies) have.set(e.uid, e);
    for (const [uidS, ra] of Object.entries(ca.e)) {
      const uid = Number(uidS);
      let e = have.get(uid);
      if (!e) {
        const c = arr<unknown>(ra['c'], []);
        const def = typeof c[1] === 'string' ? w.content.enemies.get(c[1]) : undefined;
        if (!def || typeof c[0] !== 'string') continue;
        e = new Enemy(uid, c[0], def, num(c[2], w.level.level), { x: num(ra['x']), y: num(ra['y']) }, num(c[3]) === 1);
        e.applyParty(w.scale, w.creep); // như host: máu tối đa (thanh máu) và hồi chiêu theo số người
        this.spawnedMax.set(uid, e.maxHp);
        w.enemies.push(e);
        have.set(uid, e);
      }
      const rb = cb.e[uidS] ?? ra;
      const ax = num(ra['x']);
      const ay = num(ra['y']);
      const bx = num(rb['x'], ax);
      const by = num(rb['y'], ay);
      // Vừa dịch chuyển xa (chui đất, đáp): không trượt từ chỗ cũ.
      const jump = Math.hypot(bx - ax, by - ay) > 400;
      setPos(e, jump ? bx : lerp(ax, bx, k), jump ? by : lerp(ay, by, k));
      // K-251231-976: máu tối đa theo chủ phòng (`eh`, K-909) — số máy này tự dựng thiếu kit nên thanh máu lệch. Chủ phòng cũ không gửi: giữ số tự dựng.
      // Chủ phòng chưa gửi `hp` = quái còn nguyên từ lúc dựng màn → đầy máu theo số của chủ phòng, không phải số tự dựng.
      const mh = a.eh[uid];
      // K-260101-01 (B4): khung không có (chủ phòng mới là máy 0.9.6) → về số lúc dựng màn, đừng giữ số của chủ cũ.
      const built = this.baseE.get(uid)?.['hp'] ?? this.spawnedMax.get(uid);
      e.maxHp = mh ?? num(built, e.maxHp);
      e.hp = mh !== undefined && a.e[uidS]?.['hp'] === undefined ? mh : num(ra['hp'], e.hp);
      e.state = ENEMY_STATES[num(ra['s'])] ?? e.state;
      const f = num(ra['f']);
      e.facing4 = F4[Math.floor(f / 2)] ?? 'down';
      e.flipX = (f & 1) === 1;
      e.hidden = ra['h'] === true;
      e.ward = num(ra['w']);
      e.linkUid = num(ra['l'], -1);
      e.transformed = ra['t'] === true;
      e.aggro = ra['a'] === true;
      e.rusher = ra['ru'] === true;
      e.lostSight = ra['ls'] === true;
      const pz = arr<number>(ra['pz'], [0, 0]); // S97-18: thiếu / rác = không độc
      e.poisonStacks = num(pz[0]);
      e.poisonUntil = num(pz[1]);
      e.slowUntil = num(ra['su']);
    }
    // Pet
    for (const p of w.pets) {
      const ra = a.pt[p.ownerSeat];
      if (!ra) continue;
      const rb = bb.pt[p.ownerSeat] ?? ra;
      setPos(p, lerp(num(ra['x']), num(rb['x']), k), lerp(num(ra['y']), num(rb['y']), k));
      const f = num(ra['f']);
      p.facing4 = F4[Math.floor(f / 2)] ?? 'down';
      p.flipX = (f & 1) === 1;
      p.moving = ra['mv'] === true;
      p.state = PET_STATES[num(ra['s'])] ?? 'follow';
    }
    // Boss
    const boss = w.boss;
    if (boss && a.b) {
      const nb = bb.b ?? a.b;
      setPos(boss, lerp(a.b.x, nb.x, k), lerp(a.b.y, nb.y, k));
      assign(boss, ca.br, BOSS_SKIP);
    }
    // Cơ chế
    for (const mech of w.mechs) {
      const r = ca.m[mech.id];
      if (!r) continue;
      // K-260101-25: hàm của cơ chế (`goals`…) cầm đúng mảng lúc dựng màn → đổ nội dung vào mảng cũ, không thay mảng.
      const inst = mech.inst as unknown as Record<string, unknown>;
      const arrays = Object.entries(inst).filter((x): x is [string, unknown[]] => Array.isArray(x[1]));
      assign(inst, r, MECH_SKIP);
      for (const [key, held] of arrays) {
        const now = inst[key];
        if (now === held || !Array.isArray(now)) continue;
        held.splice(0, held.length, ...now);
        inst[key] = held;
      }
    }
    // Đạn
    syncShots(w.projectiles, a.pr, bb.pr, k, (id, x, y, vx, vy, r, fx) => ({ id, ownerUid: -1, pos: { x, y }, prev: { x, y }, vel: { x: vx, y: vy }, radius: r, damage: 0, knockback: 0, rangeLeft: 0, ...(fx ? { fx: String(fx) } : {}) }) as Projectile);
    syncShots(w.heroShots, a.hs, bb.hs, k, (id, x, y, vx, vy, seat, fx) => ({ id, ownerSeat: num(seat), pos: { x, y }, prev: { x, y }, vel: { x: vx, y: vy }, radius: 8, damage: 0, rangeLeft: 0, pierceLeft: 0, hit: new Set(), fx: String(fx), aoeRadius: 0, aoeDamage: 0, stunMs: 0, healPct: 0, bounceLeft: 0, bounceDamage: 0, bounceRange: 0, pierceMul: 1 }) as HeroShot);
    // Lưới (cửa mở, cột vỡ, cổng)
    applyGrid(w, a.g);
    // Rương / chìa / dấu an toàn / nhiệm vụ / bẫy / xe / rêu
    w.chests.forEach((c, i) => {
      c.opened = a.ch.includes(i);
      c.hidden = a.hd.includes(i);
    });
    const keep = new Set(a.kg);
    for (let i = w.keysOnGround.length - 1; i >= 0; i--) if (!keep.has(w.keysOnGround[i]!.id)) w.keysOnGround.splice(i, 1);
    // K-393 vật bổ trợ: thay nguyên danh sách theo host.
    if (a.bd.length || w.buffDrops.length) {
      w.buffDrops.length = 0;
      for (const d of a.bd) {
        const kind = BUFF_IDS[d[3]!];
        if (kind) w.buffDrops.push({ id: d[0]!, kind, x: d[1]!, y: d[2]! });
      }
    }
    // Vật thú: thay nguyên danh sách theo host; chỉ vẽ khi còn trong `bt` VÀ chưa quá hạn (AC-099-2-10). Máy phản chiếu không chạy luật nên phần đòn để trống.
    if (a.bt.length || w.beasts.length) {
      w.beasts.length = 0;
      for (const [id, k2, form, seat, x, y, until, r] of a.bt as [number, number, number, number, number, number, number, number][]) {
        const kind = BEAST_KINDS[k2];
        const owner = w.heroes[seat];
        if (!kind || !owner || until <= time) continue;
        const at = kind === 'bird' ? owner.pos : { x, y };
        w.beasts.push({ id, kind, form: form as Beast['form'], seat, x: at.x, y: at.y, r, from: 0, until, every: 0, nextAt: 0, dmg: 0, pull: 0, rootMs: 0, markMul: 0, rooted: new Set(), fx: '' });
      }
    }
    // Thay cả danh sách (chủ phòng xoá dấu của bé đã bị thay chỗ), không chỉ thêm.
    const us = w.usedSafes;
    if (us.size !== a.us.length || a.us.some((id) => !us.has(id))) {
      us.clear();
      for (const id of a.us) us.add(id);
    }
    // Thay cả danh sách: bật đèn sai thứ tự thì chủ phòng TẮT lại, chỉ thêm thì máy khách còn đèn sáng (AC-103Q-2-5).
    w.questDone.clear();
    for (const id of a.qd) w.questDone.add(id);
    for (const qs of w.quests) {
      const r = a.q[qs.id];
      if (!r) continue;
      qs.progress = num(r['p']);
      qs.done = r['d'] === true;
      qs.revealed = r['r'] === true;
      qs.step = typeof r['s'] === 'string' ? r['s'] : qs.step;
      if (isObj(r['v'])) qs.vals = { ...(r['v'] as Record<string, number>) };
    }
    w.traps.forEach((t, i) => {
      t.phase = TRAP_PHASE[num(a.tr[i])] ?? 'hidden';
    });
    if (w.cart && a.ct) {
      const cc = bb.ct ?? a.ct;
      setPos(w.cart, lerp(num(a.ct[0]), num(cc[0]), k), lerp(num(a.ct[1]), num(cc[1]), k));
    }
    const sl = w.slowTiles;
    if (sl.size !== a.sl.length || a.sl.some((i) => !sl.has(i))) {
      sl.clear();
      for (const i of a.sl) sl.add(i);
    }
  }
}

type ShotRow = (number | string)[];

/** Đồng bộ danh sách đạn (theo id) với hàng của khung a; vị trí nội suy tới khung b nếu cùng id. */
function syncShots<T extends { id: number; pos: Vec; prev: Vec }>(list: T[], ra: ShotRow[], rb: ShotRow[], k: number, make: (id: number, x: number, y: number, vx: number, vy: number, extra: number, fx: string | number) => T) {
  const next = new Map<number, ShotRow>();
  for (const r of rb) next.set(num(r[0]), r);
  const have = new Map<number, T>();
  for (const s of list) have.set(s.id, s);
  list.length = 0;
  for (const r of ra) {
    const id = num(r[0]);
    const x = num(r[1]);
    const y = num(r[2]);
    const n = next.get(id);
    const px = n ? lerp(x, num(n[1]), k) : x;
    const py = n ? lerp(y, num(n[2]), k) : y;
    const s = have.get(id) ?? make(id, px, py, num(r[3]), num(r[4]), num(r[5]), r[6] ?? '');
    setPos(s, px, py);
    (s as unknown as { vel: Vec }).vel = { x: num(r[3]), y: num(r[4]) };
    list.push(s);
  }
}

function applyGrid(w: World, g: Map<number, number>) {
  const base = w.level.grid.tiles;
  const tiles = w.grid.tiles;
  let changed = false;
  // Ô đã đổi so với màn gốc theo ảnh; ô không còn trong `g` trở về gốc (đóng lại cổng cơ chế…).
  for (let i = 0; i < tiles.length; i++) {
    const want = g.get(i) ?? base[i]!;
    if (tiles[i] !== want) {
      tiles[i] = want;
      changed = true;
    }
  }
  if (changed) {
    const p = (w as unknown as { pillars: Set<number> }).pillars;
    for (const s of w.level.spawns) if (s.kind === 'pillar') (tiles[s.ty * w.grid.w + s.tx] === 1 ? p.add(s.ty * w.grid.w + s.tx) : p.delete(s.ty * w.grid.w + s.tx));
    w.vision.bakeStatic();
    w.refreshFlow(true); // K-260101-25: cửa / cổng đổi mà bé đứng yên thì `netRefresh` không tự tính lại
  }
}

/** Gộp bản đồ đã khám phá của host (ảnh đầy đủ) vào tầm nhìn của World phản chiếu. */
export function mergeExplored(w: World, b64: string) {
  try {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const ex = w.vision.explored;
    for (let i = 0; i < ex.length; i++) if ((bytes[i >> 3]! >> (i & 7)) & 1) ex[i] = 1;
    w.vision.version++;
  } catch {
    /* ảnh hỏng: bỏ qua, tầm nhìn tự lấp dần */
  }
}


// ---------------------------------------------------------------- chuyển quyền host (client → World chuẩn)

/**
 * Chuyển quyền host: biến World PHẢN CHIẾU của một client thành World CHUẨN để chạy tiếp ván từ ảnh gần nhất (`frame`).
 * Xác định: cùng màn + hạt giống + `frame` + `seats` + `rngSeed` ⇒ cùng trạng thái (và cùng kết quả khi chạy tiếp với cùng input).
 * Mất mát có chủ ý (ảnh mạng là ảnh để vẽ): đạn đang bay bị bỏ, hồi chiêu/hẹn giờ nội bộ của quái về mặc định, dòng ngẫu nhiên gieo lại
 * từ `rngSeed`, bộ đếm cổng sinh quái dựng lại từ quái đang có. Trạng thái nhìn thấy (vị trí, máu, ngã, rương, chìa, cửa, nhiệm vụ, boss, cơ chế,
 * vùng đã khám phá) giữ nguyên.
 * `seats` = chỗ đầy đủ (kỹ năng + chỉ số phụ) theo thứ tự chỗ; chỗ vắng giữ phần cơ bản đã có.
 * `engines` = cỗ máy của ván theo `enginesForParty` (null = tắt), như chủ phòng đầu tiên lúc dựng World.
 */
export function promoteMirror(mirror: NetMirror, frame: NetFrame, seats: readonly (PartySeat | undefined)[], rngSeed: string, engines: EnginesOptions | null): World {
  const w = mirror.w;
  w.heroes.forEach((h, i) => {
    const s = seats[i];
    if (!s) return;
    h.applyGear(s.gear);
    if (s.weapon) h.weapon = s.weapon;
    if (s.hasShield !== undefined) h.hasShield = s.hasShield;
    if (s.skills) h.skills = s.skills;
    if (w.classKit && s.kit) h.applyKit(s.kit);
    if (w.creep) h.gearShieldPct = Math.min(h.gearShieldPct, w.content.combat.liveRules.gearShieldMax); // trần khiên đồ như lúc World dựng (`creepLive`)
  });
  mirror.apply(frame, null, 0, frame.t);
  w.hostHits = frame.ea; // dùng ở `rebuildCreep`, sau khi đã gỡ ghế rời và gán kit
  w.time = frame.t;
  w.tick = frame.tick;
  for (const h of w.heroes) {
    // K-739: phản chiếu chỉ giữ % tốc độ → lấy lại đủ nguồn + mức từ `abs` (chủ phòng cũ không gửi: giữ như cũ). Rỗng = đã hết hạn (`abs` cũ còn trong bản ghi).
    const abs = h.alchBuff.length ? readAbs(frame.h[h.seat]?.['abs']) : null;
    if (abs) h.alchBuff = abs;
    h.itemShieldUntil = num(frame.h[h.seat]?.['isu']); // mốc đã qua còn trong bản ghi cũng vô hại
    // Phản chiếu chỉ có "hình" của chiêu đang niệm → bỏ chiêu, đứng yên (ngã giữ nguyên để còn cứu).
    h.castSkill = null;
    if (h.state === 'cast' || h.state === 'attack' || h.state === 'hurt' || h.state === 'block') h.setState('idle', w.time);
    h.prev = { ...h.pos };
  }
  // Ảnh quái chỉ có lớp + hạn độc (không có mốc nhịp) → giữ lại thì nhịp chạy bù từ đầu ván: xoá, mất tối đa vài giây độc.
  for (const e of w.enemies) {
    e.prev = { ...e.pos };
    e.poisonStacks = 0;
    e.poisonUntil = 0;
    e.slowUntil = 0; // chỉ có hạn, không có mức: không giữ 💤 cho quái không còn chậm
    // TECH-103-HE 3.6: hệ nhớ không đi trong ảnh → chủ mới xoá, mất nhiều nhất một phản ứng, không nổ lại phản ứng cũ.
    e.reactEl = undefined;
    e.reactAt = e.reactBy = e.reactLockUntil = e.splashLockUntil = 0;
    e.poisonNoKit = false;
  }
  w.projectiles.length = 0;
  w.heroShots.length = 0;
  // Máy từng làm chủ rồi xuống khách còn giữ đòn hẹn giờ / vùng của lần trước (ảnh không mang theo) → lên chủ lại thì nổ bù: xoá (K-251231-969).
  w.clearPending();
  w.beasts.length = 0; // TECH-099 §3.2: ảnh thiếu sát thương, nhịp, sức kéo nên không dựng lại được; giữ là còn hình mà hết tác dụng (PD-746)
  // Dựng mới theo nhóm hiện tại (khách không có cỗ máy; máy từng làm chủ còn lane / thanh Giáp cũ) → Giáp, lớp TÍCH bắt đầu từ 0.
  (w as { engines: Engines | null }).engines = engines ? new Engines(engines) : null;
  for (const h of w.heroes) if (w.engines?.lanes[h.seat]?.kind === 'chain') w.engines.layers[h.seat] = num(frame.h[h.seat]?.['cc']); // K-260101-431: đếm tiếp
  w.reseedRng(rngSeed);
  w.restoreSpawnerCounts();
  w.restoreBuffSeq();
  w.restoreAbsences();
  w.netRefresh();
  return w;
}
