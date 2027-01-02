// Dây nối ván chơi chung (Giai đoạn 2): HostLink chạy cạnh World chuẩn của host, ClientLink nuôi World phản chiếu của máy khác.
// Thuần TypeScript (không Phaser/DOM): đồng hồ được truyền vào nên test chạy bằng relay giả + đồng hồ giả.
import type { LanSession } from '@/net/session';
import { hostPaused, seatSlot } from '@/net/room';
import { ENG_FLAG, MAX_MEMBERS, type AppMsg, type HeroProfile, type SeatBase, type SeatSummary, type StartInfo } from '@/net/protocol';
import { foldEngEvents } from './eng';
import { TeamTally } from './teamCard';
import { doneStories, StoryOnce } from './storyOnce';
import { RewardLog } from './rewardLog';
import { isMelee } from '@/sim/hero';
import { coopForParty, enginesForParty, heForParty, seatFromBase, seatFromSummary } from './summary';
import { EXTRAP_MAX_MS, extrapolate, INTERP_MIN_MS, JitterMeter } from './interp';
import { SelfPredictor } from './predict';
import { laneOfLoadout } from '@/sim/engines/lanes';
import { assembleInputs } from '@/sim/party';
import { BUFF_IDS } from '@/sim/buffs';
import { MAX_SNAP_BYTES, snapBytes, splitSnap } from './snapSplit';
import { isHoldLevel } from '@/domain/race';
import { holdOf } from '@/sim/mechanisms/hold';
import { emptyFrame, mergeExplored, mergeSnap, NetMirror, promoteMirror, type NetBase, type NetFrame } from '@/sim/netSnapshot';
import { NO_INPUT, type HeroInput, type SimEvent } from '@/sim/types';
import { TILE } from '@/sim/grid';
/** Thứ tự trạng thái anh hùng trong ảnh mạng (khớp HERO_STATES của sim/netSnapshot.ts, chỉ đọc). */
const HERO_STATE_NAMES = ['idle', 'run', 'attack', 'cast', 'hurt', 'block', 'down'] as const;
import { World, type PartySeat, type WorldOptions } from '@/sim/world';
import type { LevelDef } from '@/sim/level';
import type { Content } from '@/content';

/**
 * K-251231-990: World ván chung đúng như chủ phòng đã dựng — trùm / quái tính theo số ghế LÚC BẮT ĐẦU (`baseN`); ghế vào sau thêm bằng `addSeat`
 * sau `attach` (nền ảnh mạng = lúc dựng màn, như các máy có mặt từ đầu). Không có ai vào sau: y như `new World` rồi `attach`.
 */
export function buildPartyWorld(level: LevelDef, content: Content, opts: WorldOptions, baseN: number | undefined, attach: (w: World) => void): World {
  const seats = opts.party ?? [];
  const n = baseN ?? seats.length;
  const w = new World(level, content, { ...opts, party: seats.slice(0, n) });
  attach(w);
  if (n < seats.length) {
    for (const s of seats.slice(n)) w.addSeat(s);
    w.drainEvents(); // máy vừa vào không cần hiệu ứng "bạn mới tới" của chính mình
  }
  return w;
}

/** TECH-101 T4: trần ghế World của ván (`WorldOptions.partyCap`) = trần lúc tạo phòng: mọi máy như nhau, không đổi suốt đời phòng (mục 3.1). */
export const partyWorldCap = (room: LanSession['room']): number => room.cap ?? MAX_MEMBERS;

/**
 * Cờ hợp đồng đội của ván. Bé vào giữa ván: ghế của bé đã rời hẳn mang số trống (`vacate`), chủ phòng không tính ghế đó lúc bắt đầu
 * nên máy vào sau cũng bỏ qua (K-260101-10).
 */
export function partyCoop(info: PartyInfo, room: LanSession['room'], meCoop: boolean): boolean {
  if (info.start.cq !== undefined) return meCoop && info.start.cq; // K-260101-329: theo chủ phòng lúc Bắt đầu
  return coopForParty(countedSeats(info, room), room, meCoop);
}

/** Hệ khắc chế của ván: chỉ máy dựng World chuẩn lúc mở ván dùng; khách và chủ mới theo `he` trong ảnh. */
export function partyHe(info: PartyInfo, room: LanSession['room'], meHe: boolean): boolean {
  return heForParty(countedSeats(info, room), room, meHe);
}

function countedSeats(info: PartyInfo, room: LanSession['room']): number[] {
  const late = (info.baseN ?? info.start.seats.length) < info.start.seats.length || !!room.swaps;
  return late ? info.party.filter((ls) => room.members.some((m) => m.seat === ls)) : info.party;
}

/** K-774: chờ host xác nhận món tối đa từng này; quá hạn thì không trừ. */
const ITEM_ACK_MS = 3000;

/** Thông tin ván đã chốt (từ lệnh Bắt đầu). `party[i]` = chỗ trong phòng của anh hùng thứ i trong sim; -1 = bé đó đã rời hẳn (`forgetLeft`). */
export interface PartyInfo {
  isHost: boolean;
  party: number[];
  /** Chỗ trong sim của máy này. */
  mySeat: number;
  start: StartInfo;
  /** K-251231-990: số ghế lúc chủ phòng dựng màn (máy vào giữa ván: ít hơn `start.seats`). Vắng = `start.seats.length`. */
  baseN?: number;
  profiles: (HeroProfile | null)[];
}

/** Dựng thông tin ván từ phòng đã `started`; null nếu chưa đủ (client chưa nhận `g`). */
export function partyInfoFromSession(s: LanSession): PartyInfo | null {
  const r = s.room;
  if (r.phase !== 'started' || !r.startInfo) return null;
  const mySeat = r.party.indexOf(r.me);
  if (mySeat < 0) return null;
  return { isHost: r.me === r.host, party: [...r.party], mySeat, start: r.startInfo, baseN: s.baseN ?? r.startInfo.seats.length, profiles: r.party.map((ls) => r.members.find((m) => m.seat === ls)?.hero ?? null) };
}

/**
 * K-868: bé rời HẲN (không còn trong phòng; mất mạng trong hạn thì vẫn còn, cờ `away`) → ghế sim đó thành -1.
 * Relay cấp lại số ghế phòng cho bé mới vào: mọi chỗ tra theo số ghế không được dính gì vào anh hùng cũ.
 */
function forgetLeft(info: PartyInfo, room: LanSession['room'], left: ReadonlySet<number>) {
  if (room.phase !== 'started') return;
  info.party.forEach((ls, seat) => {
    if (ls >= 0 && (left.has(ls) || !room.members.some((m) => m.seat === ls))) info.party[seat] = -1;
  });
}

/** Ghi bé mới vào chỗ `i` của thông tin ván (sửa tại chỗ: cảnh chơi, thẻ tên, emote giữ cùng mảng). */
function seatInfo(info: PartyInfo, i: number, ls: number, base: SeatBase, room: LanSession['room']) {
  info.party[i] = ls;
  info.profiles[i] = room.members.find((m) => m.seat === ls)?.hero ?? null;
  const seats = [...info.start.seats];
  seats[i] = base;
  info.start = { ...info.start, seats };
}

/** Bé mới được cấp lại số `ls`: anh hùng cũ mang số đó (máy lỡ tin `leave`) thôi mang. */
function dropReused(info: PartyInfo, ls: number) {
  const i = info.party.indexOf(ls);
  if (i >= 0) info.party[i] = -1;
}

export const SNAP_EVERY_TICKS = 3; // 20 Hz
export const FULL_EVERY_MS = 8000;
/** Độ trễ nội suy tối thiểu phía client (ms); tự co giãn 100–200 theo jitter đo được (xem interp.ts). */
export const INTERP_MS = INTERP_MIN_MS;
export const STALL_MS = 700;

export const F_ATTACK = 1;
export const F_INTERACT = 2;
export const F_K = 4;
export const F_L = 8;
export const F_SPACE = 16;
export const F_REVIVE = 32;

export interface LinkClock {
  now(): number;
}

/** ok · stalled (📡 mất sóng) · wait (⏸ chủ phòng đang ẩn trang — cả đội chờ, giữ chỗ) · closed. */
export type LinkState = 'ok' | 'stalled' | 'wait' | 'closed';

export interface LinkCommon {
  readonly role: 'host' | 'client';
  readonly info: PartyInfo;
  state(): LinkState;
  /** Gọi khi ván phải kết thúc (host gửi `end`, hoặc phòng đóng). */
  onEnd(fn: (why: 'win' | 'quit' | 'closed') => void): () => void;
  close(): void;
}

// ------------------------------------------------------------------------------------------------ HOST

interface Remote {
  lobbySeat: number;
  seat: number;
  mx: number;
  my: number;
  revive: boolean;
  /** Giờ (host) nhận gói gần nhất — quá hạn thì coi như thả cần. */
  at: number;
  lastTick: number;
  attack: boolean;
  interact: boolean;
  skill: 'K' | 'L' | 'SPACE' | null;
  help: { target?: number } | null;
  away: boolean;
}

const HELD_STALE_MS = 400;
/** K-839: gói trễ quá `HELD_STALE_MS` khi đang đỡ bạn → giữ nguyên tiến độ (không cộng) tối đa chừng này, rồi mới coi là đã nhả. */
const REVIVE_WAIT_MS = 3000;

export class HostLink implements LinkCommon {
  readonly role = 'host' as const;
  private remotes = new Map<number, Remote>();
  private world: World | null = null;
  private seq = 0;
  /** Thẻ Đội của ván (PartyContext gán bản dùng chung qua các lần đổi vai). */
  tally = new TeamTally();
  /** TECH-103 N3: như `tally`. */
  stories = new StoryOnce();
  rewards = new RewardLog();
  private offs: (() => void)[] = [];
  private endFns = new Set<(why: 'win' | 'quit' | 'closed') => void>();
  private ticks = 0;
  private lastFullAt = 0;
  private closed = false;
  /** Số liệu để đo băng thông. */
  readonly stats = { snaps: 0, bytes: 0, maxBytes: 0, fulls: 0, inputsIn: 0, staleDropped: 0, oversize: 0 };
  /** Anh hùng của máy host đang gửi lệnh Giúp (đã chốt ở lần gọi `inputs`). */
  private localHelp: { target?: number } | null = null;

  constructor(
    private session: LanSession,
    readonly info: PartyInfo,
    /** Tóm tắt đầy đủ theo chỗ trong sim (host dựng World từ đây; cũng cần `potionPct` cho nút Giúp). */
    private sums: readonly (SeatSummary | undefined)[],
    private clock: LinkClock = { now: () => performance.now() },
  ) {
    info.party.forEach((ls, seat) => {
      if (ls >= 0 && ls !== session.room.me) this.remotes.set(ls, { lobbySeat: ls, seat, mx: 0, my: 0, revive: false, at: 0, lastTick: -1, attack: false, interact: false, skill: null, help: null, away: false });
    });
    this.offs.push(session.onApp((from, d) => this.onMsg(from, d)));
    this.offs.push(session.subscribe(() => this.onRoom()));
  }

  /** `base` = nền lúc dựng màn khi World không còn ở tick 0 (host mới sau chuyển quyền, xem `ClientLink.takeOver`). */
  attach(world: World, base?: NetBase) {
    this.world = world;
    world.netTap = true;
    if (base) world.netResetEncoder(base);
    world.netSnapshot(); // tạo bộ mã hóa ở tick 0: delta đầu tiên tính từ lúc dựng màn
    this.lastFullAt = this.clock.now();
    this.info.party.forEach((ls, seat) => {
      // K-756: chủ mới (đổi chủ giữa ván) còn giữ cấp lúc vào ván → lấy cấp mới nhất, kẻo lần đổi đồ sau bị tính là lên cấp (hồi đầy máu).
      const hero = this.session.room.members.find((m) => m.seat === ls)?.hero;
      const old = this.info.profiles[seat];
      // K-796: anh hùng đã gỡ khỏi sim mà số ghế nay mang tên / nghề khác = bé mới trùng số ghế → Thẻ Đội giữ bé cũ.
      const other = world.heroes[seat]?.removed && old && hero && (hero.n !== old.n || hero.cls !== old.cls);
      this.info.profiles[seat] = (other ? old : (hero ?? old)) ?? null;
    });
    // K-260101-143: chủ mới giữa ván — anh hùng đang bị gỡ thì coi như bạn đó «đang vắng», để `onRoom` trả lại cho bạn đã nối lại trước lúc đổi chủ.
    for (const r of this.remotes.values()) r.away = !!world.heroes[r.seat]?.removed;
    this.onRoom();
    // Máy nào đã dựng xong màn thì nhận ảnh đầu ngay; máy dựng sau sẽ tự xin (`need`).
    this.sendFull('*');
  }

  state(): LinkState {
    return this.closed ? 'closed' : this.session.connState === 'open' ? 'ok' : 'stalled';
  }

  /**
   * Host mất kết nối với relay: dừng sim cho mọi người (ván "tạm dừng") cho tới khi nối lại. Đã mất quyền chủ phòng (chờ đổi sang client) cũng dừng.
   * Host ẩn trang (tạm nghỉ, cả đội đang chờ) cũng dừng: quay lại thì chạy tiếp đúng chỗ, không ai bị đánh lúc chờ.
   */
  get paused(): boolean {
    const p = this.session.connState !== 'open' || this.session.room.host !== this.session.room.me || this.session.paused;
    if (this.wasPaused && !p) this.resumeAll();
    this.wasPaused = p;
    return p;
  }
  private wasPaused = false;
  /** Vừa hết tạm dừng: bỏ input cũ đọng lại lúc dừng (không nhân đôi), phát ảnh đầy đủ cho cả đội (ảnh đè, không lệch). */
  private resumeAll() {
    for (const r of this.remotes.values()) {
      r.attack = r.interact = false;
      r.skill = null;
      r.help = null;
      r.mx = r.my = 0;
      r.at = 0;
    }
    this.lastFullAt = this.clock.now();
    this.sendFull('*');
  }

  /** World chuẩn đang gắn (để đổi sang client khi mất quyền chủ phòng). */
  get attached(): World | null {
    return this.world;
  }

  onEnd(fn: (why: 'win' | 'quit' | 'closed') => void) {
    this.endFns.add(fn);
    return () => this.endFns.delete(fn);
  }

  private onMsg(from: number, d: AppMsg) {
    // K-199 L-4: chủ phòng cũ báo ván này đã thắng / nghỉ trước khi mình lên chủ → kết thúc cho cả đội.
    if (d.k === 'end') {
      if (d.g && this.session.wasHost(from) && d.g === this.session.gameId(this.info.start)) this.end(d.why);
      return;
    }
    const r = this.remotes.get(from);
    if (!r) return;
    if (d.k === 'in') {
      if (d.tick <= r.lastTick) {
        this.stats.staleDropped++;
        return; // gói cũ/trùng (nối lại, đảo thứ tự)
      }
      r.lastTick = d.tick;
      r.mx = d.mx;
      r.my = d.my;
      r.revive = (d.f & F_REVIVE) !== 0;
      r.at = this.clock.now();
      // Cạnh lên: giữ tới khi sim dùng (sim chạy 60 Hz, gói tới 30 Hz).
      if (d.f & F_ATTACK) r.attack = true;
      if (d.f & F_INTERACT) r.interact = true;
      if (d.f & F_K) r.skill = 'K';
      else if (d.f & F_L) r.skill = 'L';
      else if (d.f & F_SPACE) r.skill = 'SPACE';
      this.stats.inputsIn++;
    } else if (d.k === 'helpUse') {
      r.help = d.t === undefined ? {} : { target: d.t };
    } else if (d.k === 'potion') {
      const h = this.world?.heroes[r.seat];
      if (d.m === 2) h && this.world!.useBoots(h, this.info.profiles[r.seat]?.cls ?? '');
      else if (d.m === 3) h && this.world!.useShield(h);
      else this.drink(r.seat, d.m === 1);
    } else if (d.k === 'need') {
      this.sendFull(r.lobbySeat);
    }
  }

  /**
   * Bạn `ls` vào giữa ván (v5): relay khoá lại với nhóm mới + báo `seat` cho nhóm + `start` riêng (qua `session.addToParty`), sim thêm anh hùng
   * (`World.addSeat`, hoặc G2 `World.replaceSeat` vào chỗ bé đã rời hẳn), thêm điều khiển từ xa và gửi ảnh đầy đủ cho bạn đó. false = không đủ điều kiện (không thay đổi gì).
   * `seat` do host dựng từ `hello.sum` của bạn (cùng đường `seatFromSummary` như lúc bắt đầu).
   */
  addMember(ls: number, seat: PartySeat, base: SeatBase, sum?: SeatSummary): boolean {
    const w = this.world;
    const at = seatSlot(this.session.room, this.session.leftSeats, ls);
    if (!w || this.closed || at === null || !this.session.addToParty(ls, base)) return false;
    const swap = at < this.info.party.length;
    const i = swap ? at : w.addSeat(seat);
    if (swap) {
      w.replaceSeat(i, seat);
      this.tally.note({ type: 'seatReplaced', seat: i }); // trước ảnh đầy đủ gửi bạn mới: số của bé cũ không đi kèm
    }
    this.engJoin(w, i, ls, sum);
    dropReused(this.info, ls);
    seatInfo(this.info, i, ls, base, this.session.room);
    (this.sums as (SeatSummary | undefined)[])[i] = sum;
    this.remotes.set(ls, { lobbySeat: ls, seat: i, mx: 0, my: 0, revive: false, at: 0, lastTick: -1, attack: false, interact: false, skill: null, help: null, away: false });
    this.sendFull(ls);
    return true;
  }

  /** Cỗ máy (US-091-15): máy cũ vào giữa ván → tắt cho cả ván (mọi lane null, không bật lại); máy có cờ + loadout → lane của chỗ mới. */
  private engOff = false;
  private engJoin(w: World, i: number, ls: number, sum?: SeatSummary) {
    const en = w.engines;
    if (!en) return;
    const has = !!this.session.room.members.find((m) => m.seat === ls)?.f?.includes(ENG_FLAG);
    if (!has) this.engOff = true;
    if (this.engOff) en.lanes.fill(null);
    else en.lanes[i] = sum?.eng ? laneOfLoadout(w.content, sum.eng) : null;
  }

  /** Rớt/nối lại: gỡ chỗ (bóng đứng yên) / trả chỗ + gửi ảnh đầy đủ. */
  private onRoom() {
    if (this.closed) return;
    forgetLeft(this.info, this.session.room, this.session.leftSeats); // trước cả khi dựng xong màn: bé mới có thể vào ngay sau khi bé cũ rời
    const w = this.world;
    if (!w) return;
    if (this.session.room.phase === 'closed') return this.finish('closed');
    if (this.session.room.host !== this.session.room.me) return; // đã chuyển quyền cho máy khác: PartyContext sẽ đổi sang client
    // Ghế của bé đã rời hẳn: gỡ anh hùng và điều khiển từ xa, kẻo bé mới trùng số ghế "nối lại" thành anh hùng cũ.
    // TECH-101 T5: relay đã giữ ghế đủ 150 s mới báo `leave`, nên sim không cần đồng hồ riêng.
    this.info.party.forEach((ls, seat) => {
      if (ls < 0) w.retireSeat(seat);
    });
    for (const [ls, r] of this.remotes) if (this.info.party[r.seat] !== ls) this.remotes.delete(ls);
    for (const m of this.session.room.members) {
      const r = this.remotes.get(m.seat);
      if (!r || r.away === m.away) continue;
      r.away = m.away;
      if (m.away) {
        w.removeSeat(r.seat);
        r.mx = r.my = 0;
        r.revive = false;
        r.attack = r.interact = false;
        r.skill = null;
        r.help = null;
      } else {
        r.lastTick = -1; // client nối lại đếm gói từ đầu
        w.rejoinSeat(r.seat);
        this.sendFull(r.lobbySeat);
      }
    }
    for (const m of this.session.room.members) this.applySum(w, m);
  }

  /**
   * K-745: bạn lên cấp / đổi đồ giữa ván → máy đó gửi lại `hello.sum`; áp vào anh hùng chuẩn theo đúng luật máy chủ phòng dùng cho chính mình
   * (lên cấp: đầy máu + mana; đổi đồ: giữ tỉ lệ máu). Đang ngã thì không đụng máu.
   */
  /**
   * K-260101-347: chủ mới (vừa tải lại) chưa có tóm tắt của bạn đang vắng lúc lên thay, anh hùng đó mới dựng từ phần cơ bản.
   * Lời chào đầu tiên tới thì trang bị đủ như `promoteMirror` (đồ, vũ khí, chiêu, nghề), trả lối cỗ máy và tính lại quái theo bé.
   */
  private fitSum(w: World, i: number, ls: number, hero: HeroProfile | null, sum: SeatSummary) {
    (this.sums as (SeatSummary | undefined)[])[i] = sum;
    this.info.profiles[i] = hero;
    const h = w.heroes[i]!;
    const s = seatFromSummary(sum);
    const hpRatio = h.hp / h.maxHp;
    h.applyGear(s.gear);
    if (s.weapon) h.weapon = s.weapon;
    if (s.hasShield !== undefined) h.hasShield = s.hasShield;
    if (s.skills) h.skills = s.skills;
    if (w.classKit && s.kit) h.applyKit(s.kit);
    if (w.creep) h.gearShieldPct = Math.min(h.gearShieldPct, w.content.combat.liveRules.gearShieldMax);
    const t = s.stats!;
    Object.assign(h, { maxHp: t.hp, maxMana: t.mana, atk: t.atk, def: t.def, speed: t.speed });
    if (h.state !== 'down') h.hp = Math.max(1, Math.round(t.hp * hpRatio));
    h.mana = Math.min(h.mana, t.mana);
    this.engJoin(w, i, ls, sum);
    w.rebuildCreep({}, true);
  }

  private applySum(w: World, m: { seat: number; hero: HeroProfile | null; sum?: SeatSummary }) {
    const r = this.remotes.get(m.seat);
    const old = r && this.sums[r.seat];
    if (!r || !m.sum || m.sum === old) return;
    if (w.heroes[r.seat]!.removed) return; // K-774: bé đã rời hẳn, bé mới trùng số ghế không được đè tóm tắt (Thẻ Đội)
    if (!old) return this.fitSum(w, r.seat, m.seat, m.hero, m.sum);
    const level = m.hero?.lv ?? 0;
    const up = level > (this.info.profiles[r.seat]?.lv ?? Infinity);
    (this.sums as (SeatSummary | undefined)[])[r.seat] = m.sum;
    if (!up && JSON.stringify(m.sum) === JSON.stringify(old)) return; // chào lại khi nối lại: không đổi gì
    this.info.profiles[r.seat] = m.hero;
    const h = w.heroes[r.seat]!;
    const s = seatFromSummary(m.sum);
    const hpRatio = h.hp / h.maxHp;
    const t = s.stats!;
    Object.assign(h, { maxHp: t.hp, maxMana: t.mana, atk: t.atk, def: t.def, speed: t.speed });
    if (h.state !== 'down') h.hp = up ? t.hp : Math.max(1, Math.round(t.hp * hpRatio));
    h.mana = up ? t.mana : Math.min(h.mana, t.mana);
    h.weapon = s.weapon!;
    h.hasShield = s.hasShield!;
    h.skills = s.skills!;
    h.applyGear(s.gear);
    if (w.classKit && s.kit) h.applyKit(s.kit);
    if (w.creep) h.gearShieldPct = Math.min(h.gearShieldPct, w.content.combat.liveRules.gearShieldMax); // như `World.addSeat`
  }

  /** Chỗ `seat` vừa uống bình của mình (máy đó đã trừ bình): hồi `potionPct` máu tối đa nếu còn đứng. Bình là đồ của người chơi, sim không có túi nên host áp thẳng. */
  drink(seat: number, mana = false) {
    const w = this.world;
    const h = w?.heroes[seat];
    if (!w || !h || h.state === 'down' || h.removed) return;
    if (mana) {
      // K-276: bình năng lượng — hồi % mana tối đa theo consumables.json.
      const pct = (w.content.consumables.get('mana_potion')?.effect as { amount?: number } | undefined)?.amount ?? 0.4;
      h.mana = Math.min(h.maxMana, h.mana + Math.round(h.maxMana * pct));
      return;
    }
    const heal = Math.min(h.maxHp - h.hp, Math.max(1, Math.round(h.maxHp * (this.sums[seat]?.potionPct ?? 0.35))));
    if (heal <= 0) return;
    h.hp += heal;
    w.emit({ type: 'heroHeal', amount: heal, x: h.pos.x, y: h.pos.y, seat });
  }

  /** Cả đội đứng ở cổng ra (mọi bé còn đứng) — một bé bấm E ở cổng chưa đủ để kết thúc màn. */
  exitOk(): boolean {
    return !!this.world && this.world.allAtExit();
  }

  /** Nút Giúp của chính host (chỗ của host trong sim = 0). */
  helpLocal(target?: number) {
    this.localHelp = target === undefined ? {} : { target };
  }

  /** Input mọi chỗ cho bước sim kế tiếp, theo thứ tự chỗ (host chỗ `mySeat` dùng `local`). */
  inputs(local: HeroInput): HeroInput[] {
    const now = this.clock.now();
    const n = this.info.party.length;
    const items: { seat: number; input: HeroInput }[] = [];
    const mine: HeroInput = { ...local };
    if (this.localHelp) {
      mine.help = { ...this.localHelp, healPct: this.sums[this.info.mySeat]?.potionPct ?? 0 };
      this.localHelp = null;
    } else mine.help = null;
    items.push({ seat: this.info.mySeat, input: mine });
    for (const r of this.remotes.values()) {
      const fresh = now - r.at <= HELD_STALE_MS;
      const input: HeroInput = {
        mx: fresh ? r.mx : 0,
        my: fresh ? r.my : 0,
        attack: r.attack,
        interact: r.interact,
        skill: r.skill,
        revive: fresh && r.revive,
        ...(!fresh && r.revive && now - r.at <= REVIVE_WAIT_MS ? { reviveWait: true } : {}),
        help: r.help ? { ...r.help, healPct: this.sums[r.seat]?.potionPct ?? 0 } : null,
      };
      r.attack = r.interact = false;
      r.skill = null;
      r.help = null;
      items.push({ seat: r.seat, input });
    }
    return assembleInputs(n, items, NO_INPUT);
  }

  /** Gọi sau mỗi `world.step`: cứ 3 tick phát một ảnh delta + sự kiện. */
  afterStep() {
    const w = this.world;
    if (!w || this.closed) return;
    if (++this.ticks % SNAP_EVERY_TICKS !== 0) return;
    const now = this.clock.now();
    const full = now - this.lastFullAt >= FULL_EVERY_MS;
    let d = w.netSnapshot();
    const ev = foldEngEvents(w.takeNetEvents(), (s) => w.engines?.lanes[s]?.kind ?? '').map((e) => (e['type'] === 'exitReached' && !this.exitOk() ? { type: 'hint', text: 'waitExit' } : e));
    for (const e of ev) this.tally.note(e as unknown as SimEvent);
    // N3: chủ phòng nhận sự kiện thẳng từ World; ghi «đã trao» để lỡ xuống làm khách không trao lần nữa.
    for (const e of ev as unknown as SimEvent[]) if (e.type === 'storyComplete') this.stories.first(e.storyId);
    this.rewards.note(ev as unknown as SimEvent[], w.heroes.length);
    for (const e of ev as unknown as SimEvent[]) this.rewards.first(e);
    let whole = false;
    let rest: Record<string, unknown> | null = null;
    if (full) {
      const all = this.fittingFull(w, ev);
      if (snapBytes({ d: all, ev }) <= MAX_SNAP_BYTES) {
        d = all;
        whole = true;
      } else {
        // K-915: quá trần cả sau khi nén → delta đi như thường, rồi ảnh đầy đủ đi thành các phần CHỈ TRỘN THÊM (bỏ `d.full`): máy nhận không
        // dựng lại khung, nên không giật và quái không chớp về chỗ cũ mỗi 8 giây. `ex` chỉ đọc ở ảnh dựng lại → bỏ.
        const { full: _full, ex: _ex, ...state } = w.netFull() as unknown as Record<string, unknown>;
        rest = state;
      }
      this.lastFullAt = now;
      this.stats.fulls++;
    }
    const n = this.seq++;
    this.send({ k: 'snap', n, ...(whole ? { full: true } : {}), d: d as unknown as Record<string, unknown>, ...(ev.length ? { ev } : {}), ...(full ? this.tallyField() : {}) }, '*');
    // K-260101-347: delta bị chia đã dùng thêm số → phần đầy đủ mang số MỚI NHẤT, kẻo khách tưởng mất tin, xin lại và bỏ sự kiện đang chờ.
    if (rest) this.send({ k: 'snap', n: this.seq - 1, full: true, d: rest }, '*');
  }

  private sendFull(lobbySeat: number | '*') {
    const w = this.world;
    if (!w) return;
    this.stats.fulls++;
    // Ảnh đầy đủ gửi riêng một máy KHÔNG tiêu số thứ tự phát sóng (máy khác sẽ thấy lỗ hổng → xin ảnh đầy đủ lại → bão `need`): mang số của tin phát sóng gần nhất.
    const n = lobbySeat === '*' ? this.seq++ : Math.max(0, this.seq - 1);
    const d = this.fittingFull(w) as unknown as Record<string, unknown>;
    this.send({ k: 'snap', n, full: true, d, ...this.tallyField() }, lobbySeat);
    // TECH-103: sổ thưởng đi thành một phần chỉ trộn thêm (như phần chia của K-915): không loại tin mới, không đẩy ảnh quá trần.
    const rw = this.rewards.dump();
    if (rw.length) this.send({ k: 'snap', n, full: true, d: { tick: d['tick'], t: d['t'] }, rw }, lobbySeat);
  }

  /** K-260101-16: bé vào giữa / tải lại không tự đếm được phần đã qua. Phòng không ai vào giữa: không gửi gì thêm. */
  private tallyField(): { tl?: number[][] } {
    const { start, baseN } = this.info;
    return start.seats.length > (baseN ?? start.seats.length) || this.session.room.swaps ? { tl: this.tally.dump() } : {};
  }

  /** Ảnh đầy đủ; sắp quá trần thì dùng bản nén (bỏ trường còn như lúc dựng màn). Dưới trần thì giữ nguyên như cũ. */
  private fittingFull(w: World, ev: unknown[] = []) {
    const all = w.netFull();
    return snapBytes({ d: all, ev }) <= MAX_SNAP_BYTES ? all : w.netFull(true);
  }

  private send(d: Extract<AppMsg, { k: 'snap' }>, to: number | '*') {
    const parts = splitSnap(d, this.world?.heroes.map((h) => h.pos) ?? [], () => this.seq++);
    if (parts.length > 1) this.stats.oversize++; // đã phải chia
    for (const part of parts) {
      const len = snapBytes(part);
      this.stats.snaps++;
      this.stats.bytes += len;
      this.stats.maxBytes = Math.max(this.stats.maxBytes, len);
      this.session.sendApp(part, to);
    }
  }

  /** Sổ thưởng kèm số liệu ván: bé tải lại trang nhận đủ ở sảnh (K-260101-291). */
  private finalRewards() {
    const w = this.world;
    if (!w) return this.rewards.dump();
    const elite = w.level.spawns.flatMap((s) => {
      const d = w.level.quests?.find((q) => q.id === s.questId)?.difficulty;
      return d ? [[s.id, d] as const] : [];
    });
    return this.rewards.final(w.heroes.length, {
      regionId: w.level.regionId,
      level: w.level.level,
      chestsTotal: w.chests.length,
      chestsOpened: w.chests.filter((c) => c.opened).length,
      questsTotal: w.quests.length,
      questsDone: w.quests.filter((q) => q.done).length,
      elite: Object.fromEntries(elite),
      ...(isHoldLevel(w.level.id) ? { round: holdOf(w).round } : {}),
    });
  }

  /** Báo cả đội ván kết thúc. */
  end(why: 'win' | 'quit') {
    if (this.closed) return;
    // 'all': bé đang chờ ⏳ cũng nghe; mở khoá phòng ở relay để cả phòng về sảnh (không rời phòng).
    this.session.ended(why, this.info.start, doneStories(this.world?.quests ?? []), this.finalRewards()); // K-199: hai tin dưới gửi một lần — đứt mạng thì phiên gửi bù
    this.session.sendApp({ k: 'end', why }, 'all');
    this.session.unlock();
    this.finish(why);
  }

  private finish(why: 'win' | 'quit' | 'closed') {
    if (this.closed) return;
    this.closed = true;
    for (const f of [...this.endFns]) f(why);
  }

  close() {
    this.closed = true;
    for (const o of this.offs) o();
    this.offs = [];
    if (this.world) this.world.netTap = false;
  }
}

// ------------------------------------------------------------------------------------------------ CLIENT

export class ClientLink implements LinkCommon {
  readonly role = 'client' as const;
  tally = new TeamTally();
  stories = new StoryOnce();
  rewards = new RewardLog();
  private frames: NetFrame[] = [];
  private newest: NetFrame | null = null;
  /** Ảnh liền trước `newest` (để tính vận tốc đoán trước). */
  private prevNewest: NetFrame | null = null;
  private jitter = new JitterMeter();
  /** Tự đoán bước đi của chính mình (NET-LAG-02 P1-b): mặc định bật khi chơi qua Internet. */
  predictSelf: boolean;
  private predictor: SelfPredictor;
  private curIn = { mx: 0, my: 0 };
  private pendingEv: { t: number; ev: SimEvent[] }[] = [];
  private renderT = 0;
  private haveRender = false;
  private lastSnapAt = 0;
  private lastN = -1;
  private needAt = -1e9;
  private world: World | null = null;
  private mirror: NetMirror | null = null;
  private offs: (() => void)[] = [];
  private endFns = new Set<(why: 'win' | 'quit' | 'closed') => void>();
  private closed = false;
  private seq = 0;
  // Gom input giữa hai lần gửi: cạnh lên giữ tới khi gửi.
  private acc = { mx: 0, my: 0, revive: false, attack: false, interact: false, skill: null as 'K' | 'L' | 'SPACE' | null };
  private lastSentF = 0;
  private lastSentMx = 0;
  private lastSentMy = 0;
  private lastSendAt = -1e9;
  /** Vị trí hiển thị làm mượt của chính mình. */
  private selfPos: { x: number; y: number } | null = null;
  readonly stats = { snaps: 0, bytes: 0, resyncs: 0, applyErrors: 0, sentInputs: 0 };
  /** true từ khi nhận ảnh đầy đủ đầu tiên (trước đó World phản chiếu chưa có dữ liệu). */
  ready = false;
  private resyncing = true;
  /** Chủ phòng vừa đổi: bỏ delta cho tới ảnh đầy đủ đầu tiên của host mới (số thứ tự của host mới bắt đầu lại). */
  private awaitHostFull = false;

  constructor(
    private session: LanSession,
    readonly info: PartyInfo,
    private clock: LinkClock = { now: () => performance.now() },
  ) {
    this.predictSelf = session.kind === 'internet';
    this.predictor = new SelfPredictor((p, dx, dy) => {
      const w = this.world;
      const me = w?.heroes[this.info.mySeat];
      if (!w || !me) return;
      const keep = { x: me.pos.x, y: me.pos.y };
      me.pos.x = p.x;
      me.pos.y = p.y;
      w.moveHero(dx, dy, me);
      p.x = me.pos.x;
      p.y = me.pos.y;
      me.pos.x = keep.x;
      me.pos.y = keep.y;
    });
    this.offs.push(session.onApp((from, d) => this.onMsg(from, d)));
    this.offs.push(session.subscribe(() => this.onRoom()));
  }

  /** `base` = World dựng mới cùng màn + hạt giống khi `world` không còn ở tick 0 (host cũ thành client sau chuyển quyền). */
  attach(world: World, base?: World) {
    this.world = world;
    this.mirror = new NetMirror(world, base); // ngay sau khi dựng màn (tick 0), hoặc nền lấy từ `base`
    world.viewSeat = this.info.mySeat;
    this.lastSnapAt = this.clock.now();
    this.requestFull();
  }

  state(): LinkState {
    if (this.closed) return 'closed';
    if (this.session.connState !== 'open') return 'stalled';
    if (this.hostWaiting()) return 'wait';
    return this.clock.now() - this.lastSnapAt > STALL_MS ? 'stalled' : 'ok';
  }
  /** Chủ phòng đang ẩn trang (relay báo `pause`). */
  hostWaiting(): boolean {
    return hostPaused(this.session.room);
  }

  onEnd(fn: (why: 'win' | 'quit' | 'closed') => void) {
    this.endFns.add(fn);
    return () => this.endFns.delete(fn);
  }

  /** Xin host gửi lại ảnh đầy đủ (sau nối lại, thiếu số thứ tự). */
  requestFull() {
    const now = this.clock.now();
    if (now - this.needAt < 500) return;
    this.needAt = now;
    this.resyncing = true;
    this.stats.resyncs++;
    this.session.sendApp({ k: 'need' }, this.info.party[this.hostSeatIndex()] ?? 0);
  }
  private hostSeatIndex() {
    return Math.max(0, this.info.party.indexOf(this.session.room.host));
  }

  /**
   * Đã có ảnh để dựng lại World chuẩn khi máy này được chuyển quyền chủ phòng. Đang chờ ảnh đầy đủ (vừa tự nối lại, thiếu số thứ tự)
   * thì ảnh đang giữ có thể CŨ → không dựng (tránh tua lùi cả đội), để relay chọn bạn khác.
   */
  get canTakeOver(): boolean {
    return this.ready && !this.resyncing && !!this.newest && !!this.mirror && !this.closed;
  }

  /**
   * Chuyển quyền chủ phòng về máy này: World phản chiếu thành World chuẩn từ ảnh gần nhất (xem `promoteMirror`).
   * `seats` = chỗ đầy đủ theo thứ tự chỗ (từ `sums`: tóm tắt mỗi bạn đã gửi kèm hello); `sums` còn để dựng lại cỗ máy. Null = chưa có ảnh nào → không dựng lại được.
   * Dòng ngẫu nhiên gieo lại từ hạt giống ván + tick của ảnh (xác định).
   */
  takeOver(seats: readonly (PartySeat | undefined)[], sums: readonly (SeatSummary | undefined)[] = []): { world: World; base: NetBase; enemyMaxHp: Record<string, number> } | null {
    if (!this.canTakeOver) return null;
    const f = this.newest!;
    // Cỗ máy như chủ phòng đầu (`enginesForParty`). Bạn đã rời phòng không còn cờ ở relay → suy từ tóm tắt đã gửi (có `eng` ⇔ có cờ).
    const { me, members } = this.session.room;
    // K-260101-347: bạn chưa chào trang này (vắng lúc mình tải lại) thì theo chủ phòng lúc Bắt đầu (`en`), không tắt cỗ máy cả đội; lane trả khi bạn chào (`fitSum`).
    const all = this.info.party.map((ls, i) => {
      const m = members.find((x) => x.seat === ls);
      return m?.f ? m : ({ seat: ls, f: sums[i]?.eng !== undefined || (!sums[i] && this.info.start.en) ? [ENG_FLAG] : [] } as unknown as (typeof members)[number]);
    });
    const engines = enginesForParty(this.mirror!.w.content, sums, this.info.party, { me, members: all });
    const world = promoteMirror(this.mirror!, f, seats, `${this.info.start.seed}:host:${f.tick}`, engines);
    world.viewSeat = this.info.mySeat;
    return { world, base: this.mirror!.netBase(), enemyMaxHp: f.eh };
  }

  private wasOpen = true;
  private hostSeen = -2;
  private onRoom() {
    const r = this.session.room;
    if (this.closed) return;
    if (r.phase === 'closed') return this.finish('closed');
    forgetLeft(this.info, r, this.session.leftSeats); // khách cũng nhớ: lỡ được làm chủ phòng thì không lấy tóm tắt của bé mới cho anh hùng cũ
    // Chủ phòng đổi (chuyển quyền giữa ván): số thứ tự ảnh của host mới bắt đầu lại → bỏ nền cũ, xin ảnh đầy đủ từ host mới.
    if (this.hostSeen === -2) this.hostSeen = r.host;
    else if (r.host !== this.hostSeen) {
      this.hostSeen = r.host;
      if (r.host !== r.me) {
        // Ảnh đang giữ vẫn là ảnh mới nhất của host cũ (không cũ hơn của máy khác) → KHÔNG đánh dấu `resyncing` (vẫn dựng lại được nếu
        // host mới từ chối và relay chọn máy này); chỉ bỏ delta cho tới ảnh đầy đủ đầu tiên của host mới.
        this.lastN = -1;
        this.awaitHostFull = true;
        this.needAt = -1e9;
        this.stats.resyncs++;
        this.session.sendApp({ k: 'need' }, r.host);
      }
    }
    // Nối lại sau khi rớt: bỏ nền cũ, xin ảnh đầy đủ (và bỏ qua delta tới trước ảnh đó).
    const open = this.session.connState === 'open';
    if (open && !this.wasOpen && !this.closed) {
      this.needAt = -1e9;
      this.requestFull();
    }
    this.wasOpen = open;
  }

  private onMsg(from: number, d: AppMsg) {
    // Chỉ nghe host; K-260101-307: ở sảnh mà mình vừa lên chủ thì nghe tin kết ván (đúng `g`) của bạn giữ sổ.
    const r = this.session.room;
    if (from !== r.host && !(d.k === 'end' && d.g && r.phase === 'lobby' && r.me === r.host)) return;
    if (d.k === 'end') {
      if (!d.g || d.g === this.session.gameId(this.info.start)) {
        this.stories.pending(this.pendingEvents());
        this.stories.later(d.q ?? [], this.fromStart());
        this.rewards.pending(this.pendingEvents());
        this.laterRewards(d.rw);
        this.finish(d.why);
      }
      return;
    }
    if (d.k === 'seat' && d.n) return this.swapSeat(d.i, d.ls, d.base, d.n);
    if (d.k === 'seat') {
      // v5: bạn vào giữa ván. Idempotent: chỉ nhận đúng chỗ kế tiếp (bạn mới tự dựng đủ chỗ từ `start`, nên `seat` tới trễ bị bỏ qua).
      const w = this.world;
      if (!w || d.i !== this.info.party.length || w.heroes.length !== d.i) return;
      w.addSeat(seatFromBase(d.base));
      dropReused(this.info, d.ls);
      seatInfo(this.info, d.i, d.ls, d.base, this.session.room);
      return;
    }
    if (d.k !== 'snap') return;
    const w = this.world;
    if (!w) return;
    try {
      const full = d.full === true;
      if (!full && this.awaitHostFull) return;
      if (!full && (this.resyncing || (this.lastN >= 0 && d.n !== this.lastN + 1))) {
        if (!this.resyncing) this.requestFull();
        if (this.resyncing) return; // chưa có nền để áp delta
      }
      this.lastN = d.n;
      const now = this.clock.now();
      this.lastSnapAt = now;
      this.stats.snaps++;
      const frame = mergeSnap(this.newest ?? emptyFrame(), d.d);
      let reset = false;
      if (full) {
        if (this.resyncing || this.awaitHostFull) {
          reset = true;
          // Nối lại / lần đầu / host mới: bỏ bộ đệm cũ, bắt đầu nội suy từ ảnh này.
          this.frames = [];
          this.pendingEv = [];
          this.haveRender = false;
          this.prevNewest = null;
          this.jitter.gap();
          this.predictor.reset();
        }
        this.resyncing = false;
        this.awaitHostFull = false;
        this.ready = true;
        if (frame.ex) mergeExplored(w, frame.ex);
      }
      this.jitter.onSnap(now, frame.t);
      this.prevNewest = reset ? null : this.newest; // R7: ảnh đầy đủ định kỳ vẫn giữ ảnh trước (chỉ nhánh nối lại mới xoá, ở trên)
      this.newest = frame;
      this.frames.push(frame);
      if (this.frames.length > 16) this.frames.shift();
      if (d.ev?.length) this.pendingEv.push({ t: frame.t, ev: d.ev as unknown as SimEvent[] });
      for (const e of d.ev ?? []) this.tally.note(e as unknown as SimEvent);
      if (d.ev?.length) this.rewards.note(d.ev as unknown as SimEvent[], w.heroes.length);
      this.laterRewards(d.rw);
      if (d.tl) this.tally.load(d.tl); // sau `ev`: bảng của chủ phòng đã gồm sự kiện trong chính tin này
      this.ackItems();
    } catch {
      this.stats.applyErrors++;
      this.requestFull();
    }
  }

  /**
   * G2: chỗ `i` sang bé mới. `room.swaps` (phiên cập nhật SAU bộ nghe này) cho biết đã thay chưa — chủ phòng gửi lại khi máy này nối lại.
   * Khung cũ trong bộ đệm còn mang bé trước → bỏ phần chỗ đó, kẻo đè lên bé mới; ảnh kế của chủ phòng gửi trọn bản ghi.
   */
  private swapSeat(i: number, ls: number, base: SeatBase, n: number) {
    if (i === this.info.mySeat || i >= this.info.party.length || n <= (this.session.room.swaps?.[i] ?? 0)) return;
    this.world?.replaceSeat(i, seatFromBase(base)); // màn chưa dựng xong: chỉ sửa thông tin, World dựng từ `start` mới
    dropReused(this.info, ls);
    seatInfo(this.info, i, ls, base, this.session.room);
    for (const f of [this.newest, this.prevNewest, ...this.frames]) {
      if (!f) continue;
      delete f.h[i];
      delete f.pt[i];
    }
  }

  /**
   * Mỗi khung hình: ghi trạng thái nội suy vào World phản chiếu và trả sự kiện đã "tới giờ" (cho âm thanh/hiệu ứng/thưởng).
   * `dtMs` = thời gian thật kể từ khung trước.
   */
  frame(dtMs: number): SimEvent[] {
    const w = this.world;
    const nf = this.newest;
    if (!w || !nf || !this.ready) return [];
    const target = nf.t - this.jitter.interpMs();
    if (!this.haveRender) {
      this.renderT = Math.max(this.frames[0]?.t ?? nf.t, target);
      this.haveRender = true;
    } else {
      this.renderT += dtMs;
      const err = target - this.renderT;
      // Chậm quá 200 ms thì nhảy; đang đoán trước (renderT vượt ảnh mới nhất tới EXTRAP_MAX_MS) là bình thường, không nhảy lùi.
      if (err > 200 || err < -(this.jitter.interpMs() + EXTRAP_MAX_MS + 100)) this.renderT = target;
      else this.renderT += err * 0.05; // kéo mượt về đúng độ trễ, không giật
    }
    // Hết ảnh mới: đoán trước theo vận tốc tối đa EXTRAP_MS rồi đứng yên chờ.
    if (this.renderT > nf.t + EXTRAP_MAX_MS) this.renderT = nf.t + EXTRAP_MAX_MS;
    const over = Math.max(0, this.renderT - nf.t);
    // Bỏ khung cũ hơn A.
    let ai = 0;
    for (let i = 0; i < this.frames.length; i++) if (this.frames[i]!.t <= this.renderT) ai = i;
    if (ai > 0) this.frames.splice(0, ai);
    const a = this.frames[0]!;
    const b = this.frames[1] ?? null;
    const k = b && b.t > a.t ? Math.min(1, Math.max(0, (this.renderT - a.t) / (b.t - a.t))) : 0;
    try {
      this.mirror!.apply(a, b, k, this.renderT);
      if (over > 0) this.extrapolateOthers(w, nf, over);
      if (!this.predictOwn(w, nf, dtMs)) this.smoothSelf(w, nf, dtMs);
      w.netRefresh();
    } catch {
      this.stats.applyErrors++;
    }
    const out: SimEvent[] = [];
    while (this.pendingEv.length && this.pendingEv[0]!.t <= this.renderT) out.push(...this.pendingEv.shift()!.ev);
    // N3: nối lại thì ảnh đủ bước mà sự kiện đã lỡ → tự trao; sự kiện thật của chuyện đã trao thì bỏ.
    const fresh = [...this.rewards.take(), ...out.filter((e) => (e.type === 'storyComplete' ? this.stories.first(e.storyId) : this.rewards.first(e)))];
    for (const id of this.stories.see(w.quests, this.fromStart())) fresh.push({ type: 'storyComplete', storyId: id });
    return fresh;
  }

  /** Sự kiện đã nhận, chưa tới giờ hiện. */
  pendingEvents(): SimEvent[] {
    return this.pendingEv.flatMap((p) => p.ev);
  }

  /** Sổ gửi bù: bé thay chỗ người khác không nhận phần của bé cũ. */
  private laterRewards(list: Extract<AppMsg, { k: 'snap' }>['rw']) {
    const i = this.info.mySeat;
    if (list && !this.session.room.swaps?.[i] && this.session.ownsSeat) this.rewards.later(list, i);
  }

  /** Bé này ngồi ghế từ lúc dựng màn (không phải vào giữa ván). */
  fromStart(): boolean {
    const i = this.info.mySeat;
    return i < (this.info.baseN ?? this.info.start.seats.length) && !this.session.room.swaps?.[i] && this.session.ownsSeat;
  }

  /** Bạn và quái: hết ảnh mới thì đẩy thêm `over` ms theo vận tốc giữa hai ảnh cuối (chính mình do smoothSelf lo). */
  private extrapolateOthers(w: World, nf: NetFrame, over: number) {
    const pv = this.prevNewest;
    if (!pv) return;
    const gap = nf.t - pv.t;
    for (const h of w.heroes) {
      if (h.seat === this.info.mySeat) continue;
      const c = nf.h[h.seat];
      const p = pv.h[h.seat];
      if (!c || !p) continue;
      const q = extrapolate({ x: Number(c['x']), y: Number(c['y']) }, { x: Number(p['x']), y: Number(p['y']) }, gap, over, h.speed * 1.5);
      if (!Number.isFinite(q.x + q.y)) continue;
      h.pos.x = h.prev.x = q.x;
      h.pos.y = h.prev.y = q.y;
    }
    for (const e of w.enemies) {
      const c = nf.e[e.uid];
      const p = pv.e[e.uid];
      if (!c || !p || c['h'] === true) continue;
      const q = extrapolate({ x: Number(c['x']), y: Number(c['y']) }, { x: Number(p['x']), y: Number(p['y']) }, gap, over, e.def.speed * 1.5);
      if (!Number.isFinite(q.x + q.y)) continue;
      e.pos.x = e.prev.x = q.x;
      e.pos.y = e.prev.y = q.y;
    }
  }

  /** Độ trễ nội suy đang dùng (ms) và jitter đo được — để test/overlay. */
  get interpMs(): number {
    return this.jitter.interpMs();
  }

  /**
   * Chính mình: đi ngay theo cần đang giữ (chỉ di chuyển + chặn tường bằng luật của World phản chiếu), chỉnh dần về vị trí host báo.
   * Host đang bận (đánh, niệm, bị đẩy, ngã) thì trả false → `smoothSelf` bám host như cũ.
   */
  private predictOwn(w: World, nf: NetFrame, dtMs: number): boolean {
    if (!this.predictSelf) return false;
    const me = w.heroes[this.info.mySeat];
    const r = nf.h[this.info.mySeat];
    if (!me || !r || me.removed) return false;
    const x = Number(r['x']);
    const y = Number(r['y']);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const now = this.clock.now();
    // R5: trạng thái đọc từ cùng ảnh mới nhất với vị trí (không phải ảnh nội suy).
    const st = HERO_STATE_NAMES[Number(r['s'])] ?? 'idle';
    const free = st === 'idle' || st === 'run' || st === 'attack' || st === 'cast' || st === 'block';
    const locked = st === 'attack' || st === 'cast' || st === 'block';
    const { mx, my } = this.curIn;
    // R1/R3/R4: cùng công thức host (world.ts updateHero): hệ số tốc độ ô × boss × vùng chậm × hệ số đánh/niệm/đỡ; tính tại chỗ đang đoán.
    const at = this.predictor.pos ?? me.pos;
    const cfg = w.content.combat;
    const sw = isMelee(me.weapon) ? cfg[me.weapon] : cfg.ranged[me.weapon];
    const slow = w.speedMulAt(Math.floor(at.x / TILE), Math.floor(at.y / TILE)) * (w.boss?.alive ? w.boss.heroSpeedMul(w, at) : 1) * (w.heroSlowZones.length ? w.heroZoneMul(at) : 1);
    const factor = (st === 'attack' ? sw.moveFactor : st === 'cast' ? 0.3 : st === 'block' ? 0.5 : 1) * slow;
    // R3: sàn xoay / băng chuyền kéo người chơi (đọc từ World phản chiếu, không sửa sim).
    let px = 0;
    let py = 0;
    const bp = w.boss?.alive ? w.boss.heroPush(w, me) : null;
    if (bp) {
      px += bp.x;
      py += bp.y;
    }
    for (const m of w.mechs) {
      const p = m.inst.heroPush?.(w, me);
      if (p) {
        px += p.x;
        py += p.y;
      }
    }
    const out = this.predictor.step(now, dtMs, mx, my, me.runSpeed(factor, w.time), { x, y, free, fresh: now - this.lastSnapAt < 800 }, px || py ? { x: px, y: py } : null);
    if (!out) return false;
    me.pos.x = me.prev.x = out.x;
    me.pos.y = me.prev.y = out.y;
    const len = Math.hypot(mx, my);
    if (!locked) {
      if (len > 0.1) {
        me.setFacing(mx / Math.max(1, len), my / Math.max(1, len));
        me.state = 'run';
      } else if (me.state === 'run') me.state = 'idle';
    }
    this.selfPos = { x: out.x, y: out.y }; // host bận (đánh/niệm…) thì smoothSelf êm dần từ chỗ đã đoán về host, không giật lùi
    return true;
  }

  /** Chính mình: bám ảnh mới nhất bằng làm mượt nhanh (~60 ms) thay vì trễ nội suy 100 ms. */
  private smoothSelf(w: World, nf: NetFrame, dtMs: number) {
    const me = w.heroes[this.info.mySeat];
    const r = nf.h[this.info.mySeat];
    if (!me || !r || me.state === 'down') {
      this.selfPos = null;
      return;
    }
    const tx = Number(r['x']);
    const ty = Number(r['y']);
    if (!Number.isFinite(tx) || !Number.isFinite(ty)) return;
    if (!this.selfPos || Math.hypot(this.selfPos.x - tx, this.selfPos.y - ty) > 220) this.selfPos = { x: tx, y: ty };
    else {
      const k = 1 - Math.exp(-dtMs / 60);
      this.selfPos.x += (tx - this.selfPos.x) * k;
      this.selfPos.y += (ty - this.selfPos.y) * k;
    }
    me.pos.x = me.prev.x = this.selfPos.x;
    me.pos.y = me.prev.y = this.selfPos.y;
  }

  /** Nhận input mỗi khung hình từ InputMap; gửi ~30 Hz (10 Hz khi đứng yên), cạnh lên gửi ngay. */
  push(input: HeroInput, revive: boolean) {
    const a = this.acc;
    if (this.hostWaiting() || this.session.connState !== 'open') {
      // Chủ phòng đang nghỉ / mất sóng: không gom, không gửi (quay lại không dồn cú đánh cũ); lần gửi đầu sau đó là trạng thái mới.
      a.attack = a.interact = false;
      a.skill = null;
      this.lastSentF = -1;
      this.curIn.mx = this.curIn.my = 0;
      return;
    }
    a.mx = input.mx;
    a.my = input.my;
    this.curIn.mx = input.mx;
    this.curIn.my = input.my;
    a.revive = revive;
    if (input.attack) a.attack = true;
    if (input.interact) a.interact = true;
    if (input.skill) a.skill = input.skill;
    const now = this.clock.now();
    const f = (a.attack ? F_ATTACK : 0) | (a.interact ? F_INTERACT : 0) | (a.skill === 'K' ? F_K : a.skill === 'L' ? F_L : a.skill === 'SPACE' ? F_SPACE : 0) | (a.revive ? F_REVIVE : 0);
    const moving = a.mx !== 0 || a.my !== 0;
    const edge = (f & 31) !== 0;
    const changed = f !== this.lastSentF || Math.abs(a.mx - this.lastSentMx) > 0.02 || Math.abs(a.my - this.lastSentMy) > 0.02;
    const since = now - this.lastSendAt;
    if (!(since >= (moving || f ? 33 : 100) || (changed && since >= 12) || (edge && since >= 8))) return;
    this.lastSendAt = now;
    this.lastSentF = f;
    this.lastSentMx = a.mx;
    this.lastSentMy = a.my;
    this.stats.sentInputs++;
    const r2 = (v: number) => Math.round(Math.max(-1, Math.min(1, v)) * 100) / 100;
    this.session.sendApp({ k: 'in', tick: this.seq++, mx: r2(a.mx), my: r2(a.my), f }, this.info.party[this.hostSeatIndex()] ?? 0);
    a.attack = a.interact = false;
    a.skill = null;
  }

  /** K-260101-156: chủ phòng đang nghe được không. `potion` chỉ gửi một lần, không ai gửi bù → chỉ trừ bình khi chắc. */
  hostReachable(): boolean {
    return this.state() === 'ok' && !this.session.room.members.some((m) => m.seat === this.session.room.host && m.away);
  }

  /** Đã uống bình của mình: báo host hồi máu (client đã tự trừ bình). */
  potion(mana = false) {
    this.session.sendApp(mana ? { k: 'potion', m: 1 } : { k: 'potion' }, this.info.party[this.hostSeatIndex()] ?? 0);
  }

  /** K-746: xin host tăng tốc bằng Giày Gió. true = ảnh của host cho thấy đã áp (chỉ lúc đó mới trừ món); false = host không áp;
   *  null = không có câu trả lời (đang chờ món trước / rời ván, K-796) → không trừ, không báo. */
  useBoots() {
    return this.useItem(2);
  }

  /** K-753: như `useBoots`, cho Khiên bong bóng (khách biết qua ảnh `gs`/`gu`). */
  useShield() {
    return this.useItem(3);
  }

  /** K-411: Giày Gió (2) / Khiên bong bóng (3) của mình còn tác dụng theo ảnh mới nhất của chủ phòng. */
  itemLive(m: 2 | 3): boolean {
    const mine = this.newest?.h[this.info.mySeat];
    if (!mine) return false;
    const t = this.newest!.t;
    if (m === 2) return Number((mine['wb'] as number[] | undefined)?.[0] ?? 0) > t;
    const until = Number(mine['isu'] ?? 0);
    return until > t && Number(mine['gs'] ?? 0) > 0 && Number(mine['gu'] ?? 0) >= until;
  }

  /** K-774: món đang chờ host xác nhận, mỗi loại một chỗ (K-418: giày và khiên chờ cùng lúc được). */
  private itemWait = new Map<2 | 3, (stop?: boolean) => void>();
  /** Gọi sau mỗi ảnh mới; `stop` = bỏ chờ. */
  private ackItems(stop?: boolean) {
    for (const f of [...this.itemWait.values()]) f(stop);
  }
  private useItem(m: 2 | 3): Promise<boolean | null> {
    if (this.itemWait.has(m)) return Promise.resolve(null);
    const mine = () => this.newest?.h[this.info.mySeat];
    // Hạn hiệu ứng trong ảnh: Giày Gió = `wb[0]`, khiên = `gu`.
    const until = () => Number((m === 2 ? (mine()?.['wb'] as number[] | undefined)?.[0] : mine()?.['gu']) ?? 0);
    const mapShield = () => (mine()?.['bf'] as number[] | undefined)?.[BUFF_IDS.indexOf('shield')];
    const before = until();
    const mapBefore = mapShield();
    // Khiên bộ đồ (ngắn hơn) và khiên nhặt trên map cũng đẩy `gu`: không tính.
    const fromItem = () => m === 2 || (mapShield() === mapBefore && until() - this.newest!.t > this.world!.content.combat.gear.shieldMs);
    return new Promise((done) => {
      const end = (ok: boolean | null) => {
        clearTimeout(timer);
        this.itemWait.delete(m);
        done(ok);
      };
      const timer = setTimeout(() => end(false), ITEM_ACK_MS);
      this.itemWait.set(m, (stop) => {
        if (stop) end(null);
        else if (until() > before && fromItem()) end(true);
      });
      this.session.sendApp({ k: 'potion', m }, this.info.party[this.hostSeatIndex()] ?? 0);
    });
  }

  /** Nút Giúp: host kiểm; kết quả tới bằng sự kiện helpOk/helpNo. */
  help(target?: number) {
    this.session.sendApp({ k: 'helpUse', ...(target === undefined ? {} : { t: target }) }, this.info.party[this.hostSeatIndex()] ?? 0);
  }

  private finish(why: 'win' | 'quit' | 'closed') {
    if (this.closed) return;
    this.closed = true;
    for (const f of [...this.endFns]) f(why);
  }

  close() {
    this.closed = true;
    this.ackItems(true);
    for (const o of this.offs) o();
    this.offs = [];
  }
}

export type PartyLink = HostLink | ClientLink;
