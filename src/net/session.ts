// Phiên LAN: ghép LanConnection + máy trạng thái phòng + phát hello/ready tự động. UI chỉ gọi hàm ở đây.
import { LanConnection, type ConnState, type WebSocketCtor } from './connection';
import { z } from 'zod';
import { Code, HeroProfile, CLS2_FLAG, CLS3_FLAG, CLS4_FLAG, COOP_FLAG, HE_FLAG, HX_FLAG, ENG_FLAG, G6_FLAG, HOLD_LEVEL, HOLD_MODES, LAN_PATH, MAX_MEMBERS, P6_FLAG, PROTOCOL_VERSION_P6, QUIZ_LEVEL, QUIZ_MODE, RSEAT_FLAG, ROOM_MAX_P6, SOC_FLAG, VILLAGE_REGION, parseAppMsg, Seat, type AppMsg, type ClientMsg, type RoomPick, type SeatBase, type SeatSummary, type StartInfo } from './protocol';
import { canJoinMatch, canStart, holdMatch, hostGroup, initialRoom, joinCount, lacks, matchNeed, holdStage, type HoldStage, pickNeed, planCount, reduceRoom, regionOf, seatSlot, type CoopNeed, type ModeRules, type RoomEvent, type RoomView, soloMatch, vacate } from './room';

/** Nơi nhớ chỗ ngồi để "↩ Về đội" (localStorage; rỗng/lỗi thì bỏ qua). */
export interface SeatStorage {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}
export const SAVED_SEAT_KEY = 'mca.lan.seat.v1';
const SavedSeat = z.object({
  code: Code,
  seat: Seat,
  token: z.string().min(1).max(64),
  at: z.number(),
  roster: z.array(z.object({ seat: Seat, cls: z.string().max(24), g: z.enum(['m', 'f']), lk: HeroProfile.shape.lk })).max(ROOM_MAX_P6),
  /** K-260101-16: số ghế lúc bắt đầu của ván `game` (mã phòng + mê cung + hạt giống). Bản cũ / số hỏng: bỏ qua, vẫn về đội. */
  base: z.object({ game: z.string().max(200), n: z.number().int().min(1).max(ROOM_MAX_P6), s: z.boolean().optional(), i: Seat.optional(), w: z.string().max(64).optional(), x: z.boolean().optional() }).optional().catch(undefined),
  /** US-102: bản đồ + chế độ đang chọn của máy này (giữ qua lần tải lại). */
  pick: z.object({ r: z.string().min(1).max(24), lv: z.number().int().optional(), m: z.enum(['s', 'f']).optional(), d: z.enum(['hard', 'very_hard']).optional(), md: z.string().min(1).max(24).optional() }).optional().catch(undefined),
  /** K-199 L-3: ván mình làm chủ đã xong mà chưa chắc relay / đội đã nghe (tải lại trang vẫn gửi bù). */
  done: z.object({ g: z.string().max(200), why: z.enum(['win', 'quit']), r: z.string().max(24).nullable(), party: z.array(Seat).max(ROOM_MAX_P6), q: z.array(z.string().max(64)).max(8).optional(), rw: z.array(z.object({ n: z.number(), e: z.record(z.string(), z.unknown()) })).max(80).optional() }).optional().catch(undefined),
});
export type SavedSeat = z.infer<typeof SavedSeat>;

/** K-260101-291: kết quả một ván đã đóng cho máy tải lại trang (không còn màn chơi). */
export interface LateResult {
  why: 'win' | 'quit';
  level: string;
  seed: string;
  /** Ghế của bé trong ván đó. */
  seat: number;
  rw: NonNullable<NonNullable<SavedSeat['done']>['rw']>;
}

/** Đọc chỗ đã lưu nếu còn trong thời gian giữ chỗ (mặc định 150 s = ân hạn của relay). */
export function readSavedSeat(storage: SeatStorage | undefined, nowMs: number, reserveMs = 150_000): SavedSeat | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(SAVED_SEAT_KEY);
    if (!raw) return null;
    const r = SavedSeat.safeParse(JSON.parse(raw));
    if (!r.success || nowMs - r.data.at > reserveMs || nowMs < r.data.at) {
      storage.removeItem(SAVED_SEAT_KEY);
      return null;
    }
    return r.data;
  } catch {
    return null;
  }
}

export interface SessionOptions {
  storage?: SeatStorage;
  /** Giờ treo tường (ms) để so tuổi chỗ đã lưu; mặc định Date.now. */
  wallNow?: () => number;
  reserveMs?: number;
  url: string;
  /** Đường nối: 'lan' (relay cùng nguồn, mã 4 số, có `list`) hoặc 'internet' (relay công cộng, mã 6 số, không `list`). Mặc định 'lan'. */
  kind?: RelayKind;
  WebSocketCtor: WebSocketCtor;
  hero: HeroProfile;
  /** Tóm tắt nhân vật gửi kèm hello cho host (Giai đoạn 2). */
  summary?: SeatSummary;
  now?: () => number;
  pingMs?: number;
  graceMs?: number;
  /** Cờ `party6` (0.9.2b, mặc định TẮT): bật thì gửi giao thức v7, báo cờ `p6` trong `hello.f` và `create` xin phòng 6 bé. Tắt = y như 0.9.1 (v6, phòng 3). */
  party6?: boolean;
  /** TECH-101: trần phòng 3..6 (`App.partyCap`). Trên 3: gửi giao thức v7, cờ `p6` + `g6`, `create.cap`. Vắng / 3 = mọi tin như cũ. */
  cap?: number;
  /** Cờ `coop` (0.9.3, E2-9, mặc định TẮT): bật thì báo cờ `coop` trong `hello.f`. Tắt = y như 0.9.2 (không có cờ). */
  coop?: boolean;
  /** US-103-PHAN-KHOA: cờ của phần chưa mở (`shutNeeds`): máy này làm chủ cũng không dựng ván cần cờ đó. */
  shut?: readonly string[];
  /** Cờ `he` (hệ khắc chế) — báo qua `hello.x`. */
  he?: boolean;
  /** Cờ `hx` (phản ứng hệ) — báo qua `hello.x`. */
  hx?: boolean;
  /** US-102: mã khả năng của chế độ mới đang mở (`peerCodes`), gửi trong `hello.x`. Rỗng / vắng = tin không đổi. */
  modes?: readonly string[];
  /** Dải cấp từng vùng để chọn quái của ván giữ; vắng = theo vùng đang chọn. */
  holdStages?: readonly HoldStage[];
  /** US-102: số bé tối thiểu / tối đa theo trò. */
  rules?: ModeRules;
  /** TECH-103: bảng nhiệm vụ đội → cờ máy bạn phải có (lớp mạng không đọc content nên sảnh đưa vào). */
  quests?: readonly CoopNeed[];
  /** Cờ `cls2` (0.9.6, S96-07, mặc định TẮT): bật thì báo cờ `cls2` trong `hello.f`. Tắt = y như 0.9.5. */
  cls2?: boolean;
  /** Cờ `cls4` (0.9.8, KT-1, mặc định TẮT): bật thì báo cờ `cls4` trong `hello.x`. Tắt = tin `hello` không có khoá `x`. */
  cls4?: boolean;
  /** Cờ `cls3` (0.9.7, S97-12, mặc định TẮT): bật thì báo cờ `cls3` trong `hello.f`. Tắt = y như 0.9.6. */
  cls3?: boolean;
}

/** URL relay cùng nguồn với trang (hoặc ?lan=host:port để thử). */
export function defaultLanUrl(loc: { protocol: string; host: string; search: string }): string {
  const q = new URLSearchParams(loc.search).get('lan');
  const host = q && /^[A-Za-z0-9.\-:]{1,80}$/.test(q) ? q : loc.host;
  return `${loc.protocol === 'https:' ? 'wss' : 'ws'}://${host}${LAN_PATH}`;
}

export type RelayKind = 'lan' | 'internet';
export interface Endpoint {
  kind: RelayKind;
  url: string;
}
export interface EndpointInput {
  loc: { protocol: string; host: string; search: string };
  /** `import.meta.env.VITE_RELAY_URL` (vắng/rỗng = không có đường Internet). */
  relayUrl?: string | undefined;
  /** Công tắc phụ huynh "Chơi qua Internet" (REL-04, mặc định bật). */
  internetOn: boolean;
  /** Kết quả `GET /lan/ping` = 204 (trang đang mở từ `npm run lan`). */
  lanPing: boolean;
}

/**
 * Các đường nối khả dụng, theo thứ tự LAN rồi Internet (Docs/platform/INTERNET-PLAY.md §1.6). Thuần: kết quả ping và công tắc do nơi gọi truyền vào.
 * 1) `?lan=host:port` → chỉ [lan] (thử tay như 0.4.0). 2) LAN cùng nguồn chỉ khi `lanPing`. 3) Internet khi có `VITE_RELAY_URL` hợp lệ (ws/wss) VÀ công tắc bật.
 */
export function relayEndpoints(i: EndpointInput): Endpoint[] {
  if (new URLSearchParams(i.loc.search).get('lan')) return [{ kind: 'lan', url: defaultLanUrl(i.loc) }];
  const out: Endpoint[] = [];
  if (i.lanPing) out.push({ kind: 'lan', url: defaultLanUrl(i.loc) });
  const u = i.relayUrl?.trim();
  if (i.internetOn && u && /^wss?:\/\/[^\s]+$/i.test(u)) out.push({ kind: 'internet', url: u });
  return out;
}

/** Trạng thái từng cách chơi trên màn chọn (DES-NET-01 §3): ok hoặc lý do mờ. */
export type NetState = 'ok' | 'noserver' | 'parent' | 'nobuild' | 'offline';
export interface NetChoice {
  kind: RelayKind;
  url: string;
  state: NetState;
}
/** Nhớ cách chơi lần trước (chỉ để focus sẵn ở màn chọn, DQ-NET-02). */
export const LAST_KIND_KEY = 'mca.lan.kind';
/**
 * LAN-HIDE-01: TẠM ẨN lựa chọn chơi LAN ở màn Chơi cùng với người chơi (thẻ Ở nhà, hướng dẫn Wi-Fi, ghi chú máy chủ). Mã LAN + relay giữ nguyên.
 * Bật lại: đặt VITE_LAN=1 lúc build/chạy (playwright webServer đã đặt). Dev có `?nolan` để giả lập bản người chơi (test lan_hide).
 */
export const LAN_ENABLED = import.meta.env.VITE_LAN === '1' && !(import.meta.env.DEV && typeof location !== 'undefined' && /[?&]nolan\b/.test(location.search));

/**
 * Cả hai cách kèm trạng thái (không lọc bỏ): LAN = ok khi `?lan=` hoặc ping 204, không thì `noserver`;
 * Internet = `nobuild` (không có VITE_RELAY_URL hợp lệ) > `parent` (công tắc phụ huynh tắt) > `offline` (navigator.onLine = false) > ok.
 */
export function netChoices(i: EndpointInput & { online?: boolean }): NetChoice[] {
  const manual = !!new URLSearchParams(i.loc.search).get('lan');
  const u = i.relayUrl?.trim() ?? '';
  const valid = /^wss?:\/\/[^\s]+$/i.test(u);
  const net: NetState = !valid ? 'nobuild' : !i.internetOn ? 'parent' : i.online === false ? 'offline' : 'ok';
  return [
    { kind: 'lan', url: defaultLanUrl(i.loc), state: manual || i.lanPing ? 'ok' : 'noserver' },
    { kind: 'internet', url: valid ? u : '', state: net },
  ];
}

/** Hỏi `GET /lan/ping` cùng nguồn; 204 = có máy chủ LAN. Lỗi mạng/404 (Vercel)/quá `ms` (1,5 s) = không có. */
export async function probeLanPing(fetchFn: (url: string) => Promise<{ status: number }>, ms = 1500): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const slow = new Promise<{ status: number }>((_, rej) => {
      timer = setTimeout(() => rej(new Error('timeout')), ms);
    });
    return (await Promise.race([fetchFn(`${LAN_PATH}/ping`), slow])).status === 204;
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Thời gian tự nối lại ở sảnh (mặc định của LanConnection; giữa ván PartyContext nâng lên). */
export const LOBBY_RECONNECT_MS = 20_000;
/** K-199: sau ván mình làm chủ (bằng thời gian relay giữ chỗ). */
const UNSENT_RECONNECT_MS = 150_000;

/** Quá hạn này vắng mặt giữa ván thì relay chuyển quyền chủ phòng (`hostGraceMs` 15 s ở tools/relay/core.mjs), cộng dư. */
export const HOST_HANDOVER_MS = 16_500;

/** Tin đổi đồ (PD-477) + thẻ thông tin / lời mời (v6): đi thẳng tới người nghe `onApp` (TradeEngine), không qua bộ giảm phòng. */
/** Nhịp phát ping của mình cho cả phòng. */
export const PING_SHARE_MS = 3000;
const TRADE_KINDS = new Set<string>(['tOffer', 'tAns', 'tPrep', 'tReady', 'tDo', 'tDone', 'tStop', 'tAsk', 'tPut', 'tTake', 'tGold', 'tLock', 'tCount', 'tBusy', 'iAsk', 'iCard', 'inv', 'invAns']);

export class LanSession {
  readonly kind: RelayKind;
  /** Cờ `party6` của phiên này (cố định lúc tạo). */
  readonly party6: boolean;
  /** Trần phòng máy này xin khi tạo phòng. */
  readonly cap: number;
  private readonly modes: readonly string[];
  private readonly holdStages: readonly HoldStage[];
  /** Lựa chọn đã lưu vừa được lấy lại khi nối lại; sảnh đọc một lần. */
  private restored: RoomPick | null = null;
  private rejoinPick: RoomPick | null = null;
  /** Cờ `coop` của phiên này (cố định lúc tạo). */
  readonly coop: boolean;
  private readonly shut: readonly string[];
  readonly he: boolean;
  readonly hx: boolean;
  readonly cls2: boolean;
  readonly cls4: boolean;
  readonly cls3: boolean;
  private view: RoomView = initialRoom();
  /** Phòng máy này đang thấy; luôn kèm luật số bé theo trò (`opts.rules`). */
  get room(): RoomView {
    return this.view;
  }
  set room(v: RoomView) {
    this.view = (this.rules && !v.rules) || (this.quests && !v.quests) ? { ...v, rules: this.rules, ...(this.quests ? { quests: this.quests, own: [...(this.coop ? [COOP_FLAG] : []), ...this.modes] } : {}) } : v;
  }
  private rules: ModeRules | undefined;
  private quests: readonly CoopNeed[] | undefined;
  readonly conn: LanConnection;
  private listeners = new Set<() => void>();
  /** K-879: ghế trong nhóm của ván mà bé đã rời hẳn. `room.party` còn giữ số đó, relay có thể cấp lại cho bé mới. Hết ván thì quên. */
  private left = new Set<number>();
  get leftSeats(): ReadonlySet<number> {
    return this.left;
  }
  private myReady = false;
  /** Lần cuối còn trong ván có phải một mình không (hỏi được cả sau khi phòng đã đóng). */
  private wasSolo = false;
  /** Ván chỉ còn một ghế (C9) hoặc, ở «Giữ Cổng», mọi bạn trong ván đã rời hẳn (PD-938). Bạn chỉ vắng vẫn giữ ghế. */
  private aloneNow(): boolean {
    const r = this.room;
    return soloMatch(r) || (holdMatch(r.startInfo) && r.party.every((s) => s === r.me || this.left.has(s)));
  }
  get solo(): boolean {
    return this.room.phase === 'started' ? this.aloneNow() : this.wasSolo;
  }
  /** V1c: phiên này đã chơi một ván trong phòng. */
  private played = false;
  private lastGroup = new Set<number>();
  /** Ghế đã chơi trong phòng và còn giữ chỗ (chủ phòng xét bé bấm «↩ Về đội»). */
  get lastParty(): ReadonlySet<number> {
    return this.lastGroup;
  }
  /** V1b: bé đang giữ ghế vừa nối lại giữa lúc đếm 3-2-1. */
  private back = new Set<number>();
  /** Phiên này vào lại phòng bằng chỗ đã lưu (trang mới, không còn ván trong tay). */
  private resumed = false;
  /** Máy này đang ẩn trang / bị đóng băng (gửi `pause` cho relay; nối lại thì gửi lại). */
  private myPaused = false;
  /** Đang giữ kết nối xem sảnh (chưa vào phòng). */
  private browsing = false;
  hero: HeroProfile;
  summary?: SeatSummary;
  private base: SavedSeat['base'];
  /** K-199: ván mình làm chủ phòng và đã kết thúc gần nhất, để gửi bù cho máy lỡ tin `end`. */
  private done: SavedSeat['done'];
  /** K-199: chưa chắc relay đã nghe (`end` + mở khoá gửi một lần). Hết khi phòng báo đã mở khoá hoặc có ván khác. */
  private owed = false;
  /** Ghế đã làm chủ phòng của ván đang chạy rồi mất quyền: chỉ các ghế này được báo «ván đó đã xong». */
  private exHosts = new Set<number>();
  wasHost(seat: number): boolean {
    return this.exHosts.has(seat);
  }
  /** Tên của một ván trong phòng này. */
  gameId(start: { level: string; seed: string }): string {
    return `${this.room.code}|${start.level}|${start.seed}`;
  }
  /** Chủ phòng sắp phát `end` (gọi TRƯỚC khi gửi): nhớ kết quả phòng khi tin không tới nơi. */
  ended(why: 'win' | 'quit', start: { level: string; seed: string }, q: readonly string[] = [], rw: NonNullable<SavedSeat['done']>['rw'] = []) {
    this.done = { g: this.gameId(start), why, r: this.room.playRegion, party: [...this.room.party], ...(q.length ? { q: q.slice(0, 8) } : {}), ...(rw.length ? { rw } : {}) };
    this.owed = true;
    this.persist();
  }
  /** Gửi bù kết quả cho một bạn trong ván đó. Máy cũ bỏ khoá `g` (sẽ kết thúc ván đang chơi) nên chỉ gửi cho máy bản này (cờ `rseat`). */
  private sendResult(to: number) {
    const d = this.done;
    if (d?.party.includes(to) && this.room.members.find((m) => m.seat === to)?.f?.includes(RSEAT_FLAG)) this.sendApp({ k: 'end', why: d.why, g: d.g }, to);
  }
  /**
   * K-199 L-4: ván mình đã thắng mà phòng vẫn đang chạy dưới chủ mới (hoặc tin cũ của ván đó tới): KHÔNG vào lại (thưởng hai lần),
   * đứng chờ ⏳ và báo chủ mới kết thúc ván.
   */
  private park() {
    const host = this.room.host;
    this.dispatch({ type: 'lobbyAgain' });
    this.dispatch({ type: 'server', msg: { t: 'm', from: host, d: { k: 'wait', r: this.done!.r ?? 'forest' } } });
    this.sendApp({ k: 'end', why: this.done!.why, g: this.done!.g }, host);
  }
  /** Số ghế lúc chủ phòng dựng màn của ván đang chơi: chốt lần đầu thấy ván, giữ qua nối lại / tải lại trang. */
  get baseN(): number | undefined {
    return this.base?.n;
  }
  /** TECH-101 S1: đúng `baseN` cho bé vào sau thứ hai trở đi. Phòng 3 không gửi (dây giữ nguyên). */
  private bn(): { bn?: number } {
    // T1b: xét trần LÚC TẠO (`cap`): máy cũ vào làm `max` về 3 mà bé tải lại vẫn cần `bn`. Phòng `?party6` cũ không có `cap`.
    return (this.room.cap ?? this.room.max) > MAX_MEMBERS && this.baseN ? { bn: this.baseN } : {};
  }
  /** Bản đồ mình đang chọn (gửi `pick` khi vào phòng / có người vào / đổi). */
  private myPick: RoomPick | null = null;
  /** HOTFIX 0.7.8: tiến độ cốt truyện chính của mình (gửi lại khi có người vào / nối lại). */
  private myStory: number | null = null;
  /** PARTY-NEXT-01: máy này đủ điều kiện vào bản đồ kế chưa (gửi lại khi có người vào / nối lại). */
  private myElig: { r: string; ok: boolean } | null = null;
  /** Host: dựng thông tin ván cho nhóm + vùng; có hàm này thì nhóm chỉ tính bạn đã gửi tóm tắt nhân vật. Trả null = chưa dựng được. */
  private starter: ((party: number[], r: string) => StartInfo | null) | null = null;
  private countTimer: ReturnType<typeof setTimeout> | null = null;
  private evaluating = false;
  /** Tự đếm 3-2-1 khi đủ nhóm (mặc định bật). Tắt (thử nghiệm `?nocount`) thì host chỉ bắt đầu bằng nút 🚀. */
  private autoCount = true;
  /** Đội trưởng vừa bấm 🚀: host bắt đầu đếm 3-2-1 ngay khi tính được nhóm (chỉ một lần). */
  private goReq = false;
  /** Khách có tự theo bản đồ của đội trưởng không (tắt = giả lập máy v4 cũ, chỉ để thử). */
  followLeader = true;
  /** Giờ treo tường (ms) hết khoá đoán mã (lỗi `wait`); 0 = không khoá. */
  private waitUntilMs = 0;
  private readonly nowFn: () => number;
  /** Tin giữa ván (in/snap/helpUse/end/need) đi đường riêng — không đánh thức giao diện sảnh 20 lần/giây. */
  private appListeners = new Set<(from: number, d: AppMsg) => void>();
  private readonly storage?: SeatStorage;
  private readonly wallNow: () => number;
  private readonly reserveMs: number;

  constructor(opts: SessionOptions) {
    this.kind = opts.kind ?? 'lan';
    this.cap = Math.min(ROOM_MAX_P6, Math.max(MAX_MEMBERS, opts.cap ?? MAX_MEMBERS));
    this.party6 = opts.party6 === true || this.cap > MAX_MEMBERS;
    this.coop = opts.coop === true;
    this.shut = opts.shut ?? [];
    this.he = opts.he === true;
    this.hx = opts.hx === true;
    this.modes = opts.modes ?? [];
    this.holdStages = opts.holdStages ?? [];
    this.rules = opts.rules;
    this.quests = opts.quests;
    this.cls2 = opts.cls2 === true;
    this.cls4 = opts.cls4 === true;
    this.cls3 = opts.cls3 === true;
    this.nowFn = opts.now ?? (() => Date.now());
    this.hero = opts.hero;
    this.summary = opts.summary;
    this.storage = opts.storage;
    this.wallNow = opts.wallNow ?? (() => Date.now());
    if (opts.now) this.monoNow = opts.now;
    this.reserveMs = opts.reserveMs ?? 150_000;
    this.conn = new LanConnection({ url: opts.url, WebSocketCtor: opts.WebSocketCtor, now: opts.now, pingMs: opts.pingMs, graceMs: opts.graceMs, ...(this.party6 ? { protocolVersion: PROTOCOL_VERSION_P6 } : {}) });
    this.conn.on((e) => {
      if (e.type === 'state') {
        if (e.state === 'open' && this.room.phase === 'connecting' && this.browsing) this.dispatch({ type: 'browsing' });
        return this.notify();
      }
      if (e.type === 'clock') {
        this.sharePing();
        return this.notify();
      }
      if (e.type === 'failed') return this.dispatch({ type: 'fail', error: e.reason });
      const m = e.msg;
      if (m.t === 'm') {
        const d = parseAppMsg(m.d);
        // Chụp TRƯỚC khi người nghe xử lý `end` (màn chơi đưa phòng về sảnh và xoá nhóm).
        const inMatch = this.room.phase === 'started';
        const team = [...this.room.party];
        if (d && (d.k === 'in' || d.k === 'snap' || d.k === 'helpUse' || d.k === 'potion' || d.k === 'end' || d.k === 'need' || d.k === 'seat' || TRADE_KINDS.has(d.k))) {
          for (const l of [...this.appListeners]) l(m.from, d);
          if (d.k !== 'need' && d.k !== 'end' && d.k !== 'seat') return;
        }
        if (d?.k === 'ready' && !d.on) this.catchUp(m.from);
        if (m.from === this.room.host && d?.k === 'end' && (!d.g || d.g === this.done?.g)) this.owed = false;
        // K-260101-307: mình vừa lên chủ ở sảnh thì sổ và dấu nhiệm vụ đến từ bạn giữ nó (tin phải mang `g`, dưới đây so đúng ván của mình).
        const fromTeam = m.from === this.room.host || (this.room.me === this.room.host && this.room.phase === 'lobby' && d?.k === 'end' && !!d.g);
        // N3: chỉ bé ngồi từ lúc dựng đúng ván đó (`base.s`); bé vào sau không nhận (AC 4-4).
        if (fromTeam && d?.k === 'end' && d.q && this.resumed && this.room.phase === 'lobby' && this.base?.s && (!d.g || d.g === this.base.game)) this.missed = [...d.q];
        if (fromTeam && d?.k === 'end' && d.rw) this.keepResult(d, d.rw, inMatch, team);
        if (m.from === this.room.host && d?.k === 'start' && d.g && this.done) {
          if (this.gameId(d.g) !== this.done.g) this.owed = false;
          else if (this.owed) {
            if (this.room.phase === 'started') this.park();
            else this.sendApp({ k: 'end', why: this.done.why, g: this.done.g }, m.from);
            return;
          }
        }
      }
      if (m.t === 'joined' && this.rejoinPick) {
        this.myPick = this.restored = this.rejoinPick;
        this.rejoinPick = null;
      }
      // K-199: bạn vừa nối lại có thể đã lỡ kết quả ván trước → gửi bù TRƯỚC lệnh Bắt đầu của ván kế.
      if (m.t === 'away' && !m.on && m.seat !== this.room.me && (this.room.me === this.room.host || (m.seat === this.room.host && this.room.phase === 'lobby'))) this.sendResult(m.seat);
      // G2: máy vừa nối lại có thể lỡ tin thay chỗ → gửi lại TRƯỚC khi chủ phòng gửi ảnh đầy đủ (ảnh đi trong `dispatch`).
      if (m.t === 'away' && !m.on && m.seat !== this.room.me && this.room.me === this.room.host && this.room.phase === 'started') this.sendSwaps(m.seat);
      // K-101 N-1: tin thay chỗ / Bắt đầu chỉ gửi một lần — chủ phòng lỡ lúc bạn nối lại (mình đang mất sóng) thì không ai gửi bù.
      // Vừa lên chủ thì gửi tin thay chỗ trước ảnh đầy đủ như trên; máy đã nhận rồi tự bỏ qua theo `n`.
      if (m.t === 'host' && m.seat === this.room.me && this.room.phase === 'started') for (const x of this.room.members) if (x.seat !== this.room.me && !x.away) this.sendSwaps(x.seat);
      // G2: hai bé cùng chờ ⏳ không nghe được lời chào phát chung của nhau (relay chỉ gửi nhóm đang chơi) → chào riêng lại một lần.
      if (m.t === 'away' && !m.on && this.room.count) this.back.add(m.seat);
      const stranger = m.t === 'm' && this.room.waiting && !this.room.party.includes(m.from) && !this.room.members.find((x) => x.seat === m.from)?.hero && parseAppMsg(m.d)?.k === 'hello' ? m.from : null;
      // K-260101-347: chủ mới chưa biết cờ của bạn vắng lúc mình tải lại → lúc bạn «nối lại» chưa gửi bù được, đợi lời chào.
      const unmet = m.t === 'm' && !this.room.members.find((x) => x.seat === m.from)?.f && parseAppMsg(m.d)?.k === 'hello' ? m.from : null;
      this.dispatch({ type: 'server', msg: e.msg });
      const r = this.room;
      if (stranger !== null) this.sendApp(this.helloMsg(), stranger);
      // K-260101-307: đổi chủ khi phòng đã ở sảnh — bạn giữ sổ gửi cho chủ mới; chủ mới có sổ thì gửi cho mọi bạn.
      if (m.t === 'host' && this.done && r.phase === 'lobby') for (const x of r.members) if (x.seat !== r.me && !x.away && (m.seat === r.me || x.seat === m.seat)) this.sendResult(x.seat);
      if (unmet !== null && r.me === r.host) {
        if (r.phase === 'lobby') this.sendResult(unmet);
        // K-260101-369: ván đang chạy thì bạn đó có thể lỡ tin thêm chỗ → gửi bù, rồi ảnh đầy đủ (đi qua đường `need` sẵn có).
        else if (r.phase === 'started' && r.party.includes(unmet)) {
          this.sendSwaps(unmet);
          for (const l of [...this.appListeners]) l(unmet, { k: 'need' });
        }
      }
      if (m.t === 'created' || m.t === 'joined') {
        // Giới thiệu mình (và trạng thái sẵn sàng) cho cả phòng; nối lại cũng phát lại.
        this.dispatch({ type: 'localHello', hero: this.hero, sum: this.summary });
        this.dispatch({ type: 'localReady', on: this.myReady });
        this.sendApp(this.helloMsg());
        if (this.myReady) this.sendApp({ k: 'ready', on: true });
        this.announcePick();
        if (this.myElig) this.sendApp({ k: 'elig', ...this.myElig }, 'all');
        // Relay nhớ trạng thái tạm nghỉ của chỗ này; lệch với máy (vd. ẩn rồi hiện lại khi đang mất sóng) → gửi lại.
        const relayPaused = m.t === 'joined' && m.members.some((x) => x.seat === m.seat && x.p === true);
        if (relayPaused !== this.myPaused) {
          this.conn.send({ t: 'pause', on: this.myPaused });
          this.dispatch({ type: 'server', msg: { t: 'pause', seat: m.seat, on: this.myPaused } });
        }
        // K-101 N-4: phòng khoá chỉ chuyển tin phát chung tới nhóm đang chơi → nối lại giữa ván phải chào riêng bé đang chờ ⏳ (vào lúc mình mất sóng).
        if (m.t === 'joined' && m.locked && m.party)
          for (const x of m.members)
            if (x.seat !== m.seat && !x.away && !m.party.includes(x.seat)) {
              this.sendApp(this.helloMsg(), x.seat);
              if (this.myStory !== null) this.sendApp({ k: 'sp', n: this.myStory }, x.seat);
            }
        // Nối lại giữa ván: xin host gửi lại trạng thái đầy đủ.
        if (m.t === 'joined' && m.locked && m.host !== m.seat) this.sendApp({ k: 'need' }, m.host);
        if (m.t === 'joined' && this.done) {
          // K-199: relay mở khoá rồi = `end` (gửi trước lệnh mở khoá) đã tới nơi.
          if (!m.locked) this.owed = false;
          else if (this.owed && m.host === m.seat) {
            // L-3: thắng lúc đứt mạng, vẫn là chủ → phát lại `end`, mở khoá, về sảnh.
            this.sendApp({ k: 'end', why: this.done.why }, 'all');
            this.unlock();
            this.dispatch({ type: 'lobbyAgain' });
            this.announcePick();
            this.owed = false;
          } else if (this.owed) this.park(); // L-4: đã có chủ mới đang chạy lại ván đó
          if (m.host === m.seat) for (const x of m.members) if (x.seat !== m.seat && !x.away) this.sendResult(x.seat);
        }
      } else if (m.t === 'join' || (m.t === 'away' && !m.on && m.seat !== r.me)) {
        // Bạn mới vào / vừa nối lại: gửi riêng hồ sơ + sẵn sàng (host giữa ván: gửi lại lệnh Bắt đầu) để đồng bộ.
        const to = m.t === 'join' ? m.seat : m.seat;
        this.sendApp(this.helloMsg(), to);
        if (this.myReady) this.sendApp({ k: 'ready', on: true }, to);
        if (this.myPick) this.sendApp({ k: 'pick', ...this.myPick }, to);
        if (this.myElig) this.sendApp({ k: 'elig', ...this.myElig }, to);
        if (this.myStory !== null) this.sendApp({ k: 'sp', n: this.myStory }, to);
        // Phòng đang chơi: bạn mới vào chờ ván kế, báo bản đồ của đội (⏳).
        if (m.t === 'join' && r.me === r.host && r.phase === 'started' && r.playRegion) this.sendApp({ k: 'wait', r: r.playRegion }, to);
        if (m.t === 'away' && r.phase === 'started' && r.me === r.host) this.sendStart(to);
      } else if (m.t === 'host' && m.seat === r.me && r.waiting && r.phase === 'lobby') {
        // Chủ phòng và cả nhóm đang chơi đã rời, relay chọn bé đang chờ làm chủ phòng: không có ván để chạy → mở khoá, cả phòng về sảnh.
        this.conn.send({ t: 'lock', on: false });
        this.sendApp({ k: 'end', why: this.owed && this.done ? this.done.why : 'quit' }, 'all');
        this.dispatch({ type: 'lobbyAgain' });
        this.announcePick();
      } else if (m.t === 'closed' || m.t === 'hostLeft') {
        this.forget();
      } else if (m.t === 'err') {
        if (r.phase === 'lobby' || r.phase === 'started') {
          // Nối lại mà phòng/chỗ không còn (hết ân hạn, relay khởi động lại) → đội đã nghỉ.
          if (m.c === 'nocode' || m.c === 'ver') {
            this.forget();
            this.dispatch({ type: 'server', msg: { t: 'closed', why: 'gone' } });
          }
          return; // lỗi tốc độ/tin xấu trong phòng: bỏ qua
        }
        if (m.c === 'nocode' || m.c === 'started' || m.c === 'ver') this.forget();
        this.rejoinPick = null;
        // Vào/nối lại không được: quay lại xem sảnh trên cùng kết nối (ROOM-LOCK-01: Internet cũng có danh sách).
        if (m.c === 'wait') this.waitUntilMs = this.wallNow() + (m.s ?? 60) * 1000;
        this.browsing = true;
        this.conn.send({ t: 'list' });
        this.dispatch({ type: 'browsing' });
        this.dispatch({ type: 'server', msg: m });
      }
      // K-199 L-4: chủ mới lỡ lời báo (đang đứt, hoặc vừa đổi lần nữa) → báo lại.
      if (this.owed && this.done && this.room.waiting && ((m.t === 'host' && m.seat !== r.me) || (m.t === 'away' && !m.on && m.seat === r.host))) this.sendApp({ k: 'end', why: this.done.why, g: this.done.g }, r.host);
      // K-101 N-1: chủ phòng vừa nối lại / vừa lên chủ không biết ai đã lỡ gì lúc phòng vắng chủ → gửi lại cho mọi bạn đang nối.
      if (((m.t === 'joined' && m.host === m.seat) || (m.t === 'host' && m.seat === r.me)) && r.phase === 'started' && r.startInfo)
        for (const x of r.members)
          if (x.seat !== r.me && !x.away) {
            this.sendSwaps(x.seat);
            this.sendStart(x.seat);
          }
      if (this.room.phase === 'lobby' || this.room.phase === 'started') this.persist();
      if (m.t === 'joined' || m.t === 'away' || m.t === 'leave' || m.t === 'host') this.handOver(m.t === 'host');
      // R-4 (PD-938): ở «Giữ Cổng» bạn rời hẳn còn một bé → chủ khoá lại một ghế, máy chủ giữ phòng như ván một mình. Trò khác giữ như cũ.
      const now = this.room;
      if ((m.t === 'joined' || m.t === 'leave' || m.t === 'host') && now.phase === 'started' && now.me === now.host && now.party.length > 1 && holdMatch(now.startInfo) && this.aloneNow())
        this.lock([now.me], now.playRegion ?? undefined, true);
    });
  }

  /**
   * Chủ phòng tải lại trang giữa ván: relay vẫn coi mình là chủ nhưng máy này không còn ván để chạy.
   * Vắng mặt quá hạn để relay chuyển quyền cho bạn đang có ván, rồi vào lại làm khách (chủ mới gửi lại lệnh Bắt đầu).
   * `picked` = relay vừa CHỌN máy này làm chủ: nhiều bé cùng tải lại mà cứ vắng mặt tiếp thì quyền chủ nhảy qua lại mãi → từ chối,
   * relay chọn bạn kế (không còn ai → đội nghỉ).
   */
  private handOver(picked = false) {
    const r = this.room;
    if (!this.resumed || r.phase !== 'started' || r.me !== r.host || r.startInfo) return;
    if (picked && r.members.length > 1) {
      this.decline();
      this.conn.rest(1000); // nối lại thì chủ mới gửi lại lệnh Bắt đầu
    } else if (r.members.some((x) => x.seat !== r.me && !x.away)) this.conn.rest(HOST_HANDOVER_MS);
    else if (r.members.length === 1) {
      // Không còn bạn nào trong phòng: mở khoá, về sảnh.
      this.conn.send({ t: 'lock', on: false });
      this.dispatch({ type: 'lobbyAgain' });
    }
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private notify() {
    for (const l of [...this.listeners]) l();
  }
  private dispatch(ev: RoomEvent) {
    const before = this.room.party;
    const wasHost = this.room.host;
    this.room = reduceRoom(this.room, ev);
    if (this.room.phase === 'started' && wasHost >= 0 && this.room.host !== wasHost) this.exHosts.add(wasHost);
    const { phase, waiting, party, members, code, startInfo: g, lateAt } = this.room;
    // K-147, K-248: ván không có bạn vắng (một hay nhiều ghế, mấy ván liền) không làm bạn đó thôi là bé của đội; rời phòng / số đổi người thì bỏ (dưới).
    if (before.length && !party.length) this.lastGroup = new Set([...before, ...this.lastGroup]);
    // Số ghế đổi người thì không còn là bé của ván trước.
    if (ev.type === 'server' && (ev.msg.t === 'join' || ev.msg.t === 'leave')) this.lastGroup.delete(ev.msg.seat);
    if (ev.type === 'leave' || ev.type === 'connecting') {
      this.lastGroup.clear();
      this.played = false;
      this.done = undefined;
      this.owed = false;
    }
    if (phase === 'started' && party.includes(this.room.me)) {
      this.played = true;
      this.myReady = false;
    }
    if (phase === 'started' && g) {
      const game = `${code}|${g.level}|${g.seed}`;
      if (this.base?.game !== game) {
        const n = lateAt ?? g.seats.length;
        const i = party.indexOf(this.room.me);
        this.fresh = game;
        this.base = { game, n, ...(i >= 0 && i < n && !this.room.swaps?.[i] ? { s: true, i } : {}), ...(this.who ? { w: this.who } : {}) };
        this.exHosts.clear();
      }
    }
    if (phase !== 'started' && !waiting) this.left.clear();
    else {
      // Nối lại: nhóm relay gửi (`joined.party`) là nhóm đang chơi. Ghế cũ vắng trong đó = đã rời lúc mình mất sóng (S6); ghế có trong đó = ván mới (S8).
      const live = ev.type === 'server' && ev.msg.t === 'joined' ? ev.msg.party : undefined;
      if (live) {
        for (const s of before) if (s !== this.room.me && !live.includes(s)) this.left.add(s);
        for (const s of live) this.left.delete(s);
      }
      // G2: tin thay chỗ → số ghế đó có người lại (độ dài nhóm không đổi nên dòng dưới không thấy).
      const swap = ev.type === 'server' && ev.msg.t === 'm' && ev.msg.from === this.room.host ? parseAppMsg(ev.msg.d) : null;
      if (swap?.k === 'seat' && swap.n) this.left.delete(swap.ls);
      if (swap?.k === 'start') for (const i of swap.gone ?? []) if (swap.party[i] !== undefined && swap.party[i] !== this.room.me) this.left.add(swap.party[i]!);
      // Bé mới vào giữa ván (tin `seat`): số ghế đó có người lại.
      if (party.length === before.length + 1) this.left.delete(party[party.length - 1]!);
      for (const s of party) if (!members.some((m) => m.seat === s)) this.left.add(s);
    }
    if (phase === 'started') this.wasSolo = this.aloneNow();
    this.follow();
    this.hostTick();
    this.notify();
  }
  /** Khách theo đội trưởng (PARTY-MAP-01): bản đồ của chủ phòng là bản đồ của mình, gửi lại cho cả phòng. */
  private follow() {
    const r = this.room;
    if (!this.followLeader || r.phase !== 'lobby' || r.me < 0 || r.me === r.host || r.waiting || r.locked) return;
    const lead = r.picks[r.host];
    if (!lead || (this.myPick?.r === lead.r && this.myPick?.lv === lead.lv && this.myPick?.m === lead.m && this.myPick?.d === lead.d && this.myPick?.md === lead.md)) return;
    this.myPick = { ...lead };
    this.announcePick();
  }
  /** Đội trưởng (chủ phòng) bấm 🚀: đếm 3-2-1 rồi cả đội cùng vào. false = chưa có bạn nối (🚀 mờ). */
  go(): boolean {
    if (!this.canStart) return false;
    if (!this.autoCount) return this.start();
    if (this.room.count) return true;
    this.goReq = true;
    this.hostTick();
    this.goReq = false;
    return true;
  }

  /** Giờ của relay (ms): giờ máy cộng độ lệch đã đo (chưa đo thì giờ máy). */
  relayNow(): number {
    return this.nowFn() + (this.conn.clock.has ? this.conn.clock.offset : 0);
  }
  /** Số giây còn lại bị khoá đoán mã (0 = không khoá). */
  waitSecs(): number {
    return Math.max(0, Math.ceil((this.waitUntilMs - this.wallNow()) / 1000));
  }
  /** Host: đăng ký hàm dựng thông tin ván; từ đó nhóm chỉ tính bạn đã có tóm tắt nhân vật. */
  setStarter(fn: ((party: number[], r: string) => StartInfo | null) | null) {
    this.starter = fn;
    this.hostTick();
  }
  setAutoCount(on: boolean) {
    this.autoCount = on;
    this.hostTick();
  }
  /** Chọn bản đồ (gửi cho cả phòng, kể cả bạn đang chờ). Đổi bản đồ thì bỏ sẵn sàng. */
  setPick(r: string, lv?: number, m?: 's' | 'f', d?: 'hard' | 'very_hard', md?: string) {
    // Khách không tự chọn bản đồ (đi theo đội trưởng); đang đếm 3-2-1 thì bản đồ khoá (AC-25-1, 25-6).
    if (this.room.phase === 'lobby' && this.room.me >= 0 && (this.room.count || (this.followLeader && this.room.me !== this.room.host))) return;
    const changed = !!this.myPick && (this.myPick.r !== r || (this.myPick.m ?? 'f') !== (m ?? 'f') || this.myPick.md !== md);
    this.myPick = { r, ...(lv === undefined ? {} : { lv }), ...(m === undefined ? {} : { m }), ...(d === undefined ? {} : { d }), ...(md === undefined ? {} : { md }) };
    this.announcePick();
    if (this.room.phase === 'lobby') this.persist();
    if (changed && this.myReady) this.setReady(false);
  }
  get pick(): string | null {
    return this.myPick?.r ?? null;
  }
  /** HOTFIX 0.7.8: báo cả phòng tiến độ cốt truyện chính của mình (chỉ gửi khi đổi hoặc phòng chưa biết). */
  announceStory(n: number) {
    const cur = this.room.story[this.room.me];
    if (this.myStory === n && cur === n) return;
    this.myStory = n;
    this.dispatch({ type: 'localStory', n });
    this.sendApp({ k: 'sp', n }, 'all');
  }
  /** PARTY-NEXT-01: báo cả phòng máy mình đủ/không đủ điều kiện vào bản đồ `r` (sau màn thắng). Chỉ gửi khi đổi. */
  announceElig(r: string, ok: boolean) {
    // IN-54: ván mới xoá bảng `elig` của cả phòng → chỉ bỏ qua khi bảng của mình còn đúng tin này (trước đây kẹt 'wait' từ màn 2).
    const cur = this.room.elig[this.room.me];
    if (this.myElig?.r === r && this.myElig.ok === ok && cur?.r === r && cur.ok === ok) return;
    this.myElig = { r, ok };
    this.dispatch({ type: 'localElig', r, ok });
    this.sendApp({ k: 'elig', r, ok }, 'all');
  }
  /** PARTY-NEXT-01: đội trưởng báo cả đội về làng. */
  homeAll(): boolean {
    if (this.room.me < 0 || this.room.me !== this.room.host) return false;
    this.atHome = true;
    return this.sendApp({ k: 'home' }, 'all');
  }
  /** K-260101-466: đội trưởng đã bấm «Về làng» sau ván vừa rồi (ván mới thì thôi). */
  private atHome = false;
  /**
   * K-260101-466 (PD-1218): bạn nối lại sau khi thắng lúc mất mạng, nhận kết quả xong thì báo `ready: false` khi về sảnh.
   * Đội đã đi tiếp thì nhắc riêng bạn đó: ván mới đang chạy → `wait`; cả đội đã về làng → `home`.
   */
  private catchUp(to: number) {
    const r = this.room;
    if (r.me < 0 || r.me !== r.host) return;
    if (r.phase === 'started' && r.playRegion && !r.party.includes(to)) this.sendApp({ k: 'wait', r: r.playRegion }, to);
    else if (r.phase === 'lobby' && this.atHome) this.sendApp({ k: 'home' }, to);
  }
  private announcePick() {
    if (!this.myPick) return;
    this.dispatch({ type: 'localPick', ...this.myPick });
    this.sendApp({ k: 'pick', ...this.myPick }, 'all');
  }

  /** Host: giữ đếm 3-2-1 đúng với nhóm hiện tại; tới giờ thì vào ván. */
  private hostTick() {
    const r = this.room;
    if (this.evaluating) return;
    if (!this.autoCount || r.me < 0 || r.me !== r.host || r.phase !== 'lobby') {
      if (this.countTimer) clearTimeout(this.countTimer);
      this.countTimer = null;
      return;
    }
    this.evaluating = true;
    try {
      // Huỷ rồi (nếu còn đủ nhóm) đếm lại từ đầu trong cùng một lượt.
      for (let i = 0; i < 2; i++) {
        const plan = planCount(this.room, this.relayNow(), !!this.starter, this.goReq);
        if (plan.act === 'none') break;
        if (plan.act === 'count' || plan.act === 'cancel') this.goReq = false;
        const d: AppMsg = plan.act === 'cancel' ? { k: 'count', cancel: true } : { k: 'count', r: plan.r, party: plan.party, at: Math.round(plan.at) };
        this.sendApp(d, 'all');
        this.room = reduceRoom(this.room, { type: 'server', msg: { t: 'm', from: this.room.me, d } });
        if (plan.act === 'count') break;
      }
      const c = this.room.count;
      if (this.countTimer) clearTimeout(this.countTimer);
      this.countTimer = null;
      const more = joinCount(this.room, this.back, !!this.starter);
      if (c && more) {
        const d: AppMsg = { k: 'count', r: c.r, party: more, at: c.at };
        this.sendApp(d, 'all');
        this.room = reduceRoom(this.room, { type: 'server', msg: { t: 'm', from: this.room.me, d } });
      }
      if (!c) this.back.clear();
      if (c) this.countTimer = setTimeout(() => this.fireCount(), Math.max(0, c.at - this.relayNow()));
    } finally {
      this.evaluating = false;
    }
  }
  private fireCount() {
    this.countTimer = null;
    const c = this.room.count;
    if (!c || this.room.phase !== 'lobby') return;
    if (planCount(this.room, this.relayNow(), !!this.starter).act !== 'none') return this.hostTick();
    // Nhóm vào = bạn trong nhóm chốt lúc đếm mà còn nối (bạn rớt giữa chừng không chặn).
    const party = hostGroup(this.room, !!this.starter) ?? c.party;
    const info = this.makeStart(party, c.r) ?? undefined;
    if (this.starter && !info) {
      // Chưa dựng được ván (thiếu dữ liệu): huỷ đếm, chờ lượt sau.
      this.sendApp({ k: 'count', cancel: true }, 'all');
      this.room = reduceRoom(this.room, { type: 'server', msg: { t: 'm', from: this.room.me, d: { k: 'count', cancel: true } } });
      return this.notify();
    }
    this.begin(party, c.r, info);
  }

  /**
   * V1c (AC-101-6-10): bé đã chơi trong phòng, nay ⏳ vì vắng lúc chủ bấm ván kế → được xin vào lại.
   * Chủ phòng bản cũ (thiếu cờ `rseat`) không hiểu lời xin nên không hiện.
   * Trò giữ mà máy này thiếu: chủ phòng không đưa vào được (`joinCount`) nên cũng không hiện, bé chỉ chờ ⏳.
   */
  get canReturn(): boolean {
    const r = this.room;
    const need = r.waitNeed ?? pickNeed(r);
    if (need && !this.modes.includes(need) && !(need === COOP_FLAG && this.coop)) return false;
    return this.played && !this.owed && r.phase === 'lobby' && r.waiting && !!r.members.find((m) => m.seat === r.host)?.f?.includes(RSEAT_FLAG);
  }
  /** «↩ Về đội»: gửi tin `ready` sẵn có, chủ phòng đưa vào như khi bé bấm ✔ lời mời. */
  returnToTeam() {
    if (this.canReturn) this.setReady(true);
  }

  /** Chỗ đã lưu còn giữ được → hiện nút "↩ Về đội". */
  saved(): SavedSeat | null {
    return readSavedSeat(this.storage, this.wallNow(), this.reserveMs);
  }
  /** Nối lại đúng chỗ cũ bằng mã bí mật của chỗ đó. */
  rejoinSaved(): boolean {
    const sv = this.saved();
    if (!sv) return false;
    this.myReady = false;
    this.browsing = false;
    this.resumed = true;
    this.base = sv.base;
    // Đội trưởng tải lại: relay không nhớ tin của phòng, nên lấy lại lựa chọn từ chỗ đã lưu (0 byte dây mới).
    // Chỉ áp lựa chọn đã lưu khi vào lại ĐƯỢC (M-2): hỏng thì sảnh giữ lựa chọn của nó. Chỗ lưu của bản trước không có `pick` → không áp (M-1).
    this.restored = null;
    this.rejoinPick = sv.pick ?? null;
    this.dispatch({ type: 'connecting' });
    this.done = sv.done; // sau `connecting` (xoá trạng thái phòng cũ)
    this.owed = !!sv.done;
    this.conn.start({ t: 'rejoin', code: sv.code, seat: sv.seat, token: sv.token });
    return true;
  }
  /** Lựa chọn lấy lại sau khi nối lại (một lần). */
  takeRestoredPick(): RoomPick | null {
    const p = this.restored;
    this.restored = null;
    return p;
  }
  /** Bỏ chỗ đã lưu (✖ trên nút Về đội, hoặc đội đã nghỉ). */
  forget() {
    try {
      this.storage?.removeItem(SAVED_SEAT_KEY);
    } catch {
      /* bỏ qua */
    }
  }
  private persist() {
    const c = this.conn.credentials;
    if (!this.storage || !c) return;
    // C9 (AC-102-8-4): ván một mình thì tải lại là về Làng, không giữ chỗ trên máy; có bạn vào phòng thì lưu lại.
    if (this.room.phase === 'started' && this.aloneNow() && this.room.members.length === 1) return this.forget();
    const roster = this.room.members.flatMap((m) => (m.hero ? [{ seat: m.seat, cls: m.hero.cls, g: m.hero.g, lk: m.hero.lk }] : []));
    try {
      this.storage.setItem(SAVED_SEAT_KEY, JSON.stringify({ ...c, at: this.wallNow(), roster, base: this.base, ...(this.myPick ? { pick: this.myPick } : {}), ...(this.owed ? { done: this.done } : {}) }));
    } catch {
      /* bỏ qua */
    }
  }

  get connState(): ConnState {
    return this.conn.state;
  }
  get rtt(): number {
    return this.conn.clock.rtt;
  }
  get synced(): boolean {
    return this.conn.clock.has;
  }
  get canStart(): boolean {
    return canStart(this.room, !!this.starter);
  }

  private lastPingAt = -Infinity;
  private monoNow: () => number = () => performance.now();
  /** Phát ping của máy này cho cả phòng (≥ 3 s/lần; chỉ khi đã vào phòng và đo được). Relay chỉ chuyển tiếp. */
  private sharePing() {
    const t = this.monoNow();
    if (this.room.me < 0 || (this.room.phase !== 'lobby' && this.room.phase !== 'started') || this.myPaused || this.conn.state !== 'open' || !this.conn.clock.has || t - this.lastPingAt < PING_SHARE_MS) return;
    this.lastPingAt = t;
    this.sendApp({ k: 'ping', ms: Math.min(9999, Math.max(0, Math.round(this.conn.clock.rtt))) }, 'all');
  }

  private helloMsg(): AppMsg {
    return { k: 'hello', hero: this.hero, ...(this.summary ? { sum: this.summary } : {}), f: ['mid', 'vlg', SOC_FLAG, ...(this.coop ? [COOP_FLAG] : []), ...(this.cls2 ? [CLS2_FLAG] : []), ...(this.cls3 ? [CLS3_FLAG] : []), ...(this.summary?.eng !== undefined ? [ENG_FLAG] : []), ...(this.party6 ? [P6_FLAG] : [])], x: [...(this.cls4 ? [CLS4_FLAG] : []), ...(this.cap > MAX_MEMBERS ? [G6_FLAG] : []), RSEAT_FLAG, ...(this.he ? [HE_FLAG] : []), ...(this.hx ? [HX_FLAG] : []), ...this.modes] };
  }

  /** Gửi một tin ván (`to` vắng = mọi bạn). Trả false nếu đang không nối được. */
  sendApp(d: AppMsg, to?: number | '*' | 'all'): boolean {
    // Chưa ở trong phòng (đang xem sảnh) thì relay trả `bad` → bé thấy «⚠️ Lỗi». Hồ sơ / bản đồ đã nhớ trong máy, vào phòng sẽ gửi.
    if (this.room.phase === 'browsing') return false;
    // TECH-103: tin `end` của ván đã xong (kể cả mọi lần gửi bù) mang thêm dấu nhiệm vụ đủ bước + sổ thưởng; máy bản cũ bỏ qua khoá lạ.
    const done = d.k === 'end' && d.why === this.done?.why && (d.g ? d.g === this.done.g : this.owed) ? this.done : undefined;
    // K-260101-498: `hg` chỉ relay đọc (giữ kết quả thắng cho bạn đang đứt khi mình rời); máy nhận bỏ khoá lạ.
    const hg = done?.why === 'win' && to === 'all' ? { hg: done.g } : undefined;
    const msg: ClientMsg = { t: 'm', d: done?.q || done?.rw || hg ? ({ ...d, q: done!.q, rw: done!.rw, ...hg } as AppMsg) : d, ...(to === undefined ? {} : { to }) };
    return this.conn.send(msg);
  }

  /** N3: dấu trong `end` tới khi máy tải lại trang không còn màn chơi (ván đã đóng): sảnh lấy một lần rồi trao thưởng. */
  private missed: string[] = [];
  takeMissed(who?: string): string[] {
    return this.isWho(who) ? this.missed.splice(0) : [];
  }

  /** Mã nhân vật đang dùng ở máy này (sảnh đặt); chỗ đã lưu nhớ mã của ván đang chơi để anh chị em chung máy không nhận hộ. */
  who: string | undefined;
  private isWho(who: string | undefined): boolean {
    return !this.base?.x && (who === undefined || !this.base?.w || this.base.w === who);
  }
  /** K-260101-307: nhân vật mà thưởng của ván này thuộc về (vắng: chỗ lưu cũ, hoặc ghế đã đổi nhân vật giữa ván). */
  get owner(): string | undefined {
    return this.base?.x ? undefined : this.base?.w;
  }
  /** Máy này còn được nhận sổ thưởng của ván (đúng nhân vật đã chơi). */
  get ownsSeat(): boolean {
    return this.isWho(this.who);
  }
  /** Ván bắt đầu ngay trên trang này (chưa qua tải lại) → nhân vật vào màn đầu tiên là chủ của phần thưởng. */
  private fresh: string | undefined;
  /**
   * Màn chơi của ván đang chạy mở bằng nhân vật `charId`. Tải lại giữa ván rồi vào bằng nhân vật khác: ghế này đã có hai bé nhận,
   * nên sổ gửi bù không trao cho ai nữa (`x`), chỉ còn thưởng nhận trực tiếp.
   */
  play(charId: string) {
    this.who = charId;
    const b = this.base;
    if (!b) return; // bé vào giữa ván (không có `s`) cũng là chủ thưởng mình nhận trực tiếp
    if (this.fresh === b.game) b.w = charId;
    else if (b.w && b.w !== charId) b.x = true;
    this.fresh = undefined;
    this.persist();
  }

  private late: LateResult | null = null;
  /** K-260101-291: sổ thưởng của ván đã đóng, lấy một lần. */
  takeResult(who?: string): LateResult | null {
    if (!this.isWho(who)) return null;
    const r = this.late;
    this.late = null;
    return r;
  }

  private keepResult(d: { why: 'win' | 'quit'; g?: string | undefined; q?: string[] | undefined }, rw: LateResult['rw'], inMatch: boolean, team: number[]) {
    const b = this.base;
    if (!b) return;
    if (inMatch) {
      // Máy nhận kết quả giữ một bản: sau ván mà lên làm chủ thì vẫn gửi bù được (`owed` giữ false: không phải tin mình nợ).
      if (!this.owed && (d.g ?? b.game) === b.game) this.done = { g: b.game, why: d.why, r: this.room.playRegion, party: team, ...(d.q ? { q: d.q } : {}), rw };
      return;
    }
    if (!this.resumed || this.room.phase !== 'lobby' || !b.s || b.i === undefined || d.g !== b.game) return;
    // Id màn có dấu `|` bên trong: mã phòng ở đầu, hạt giống ở cuối.
    const parts = b.game.split('|');
    this.late = { why: d.why, level: parts.slice(1, -1).join('|'), seed: parts.at(-1)!, seat: b.i, rw };
  }

  /** Nghe tin giữa ván từ bạn khác (`from` = chỗ trong phòng). Trả hàm hủy. */
  onApp(fn: (from: number, d: AppMsg) => void): () => void {
    this.appListeners.add(fn);
    return () => this.appListeners.delete(fn);
  }

  /** Nối relay và xem danh sách phòng mở. */
  browse() {
    this.resumed = false;
    this.rejoinPick = this.restored = null;
    this.myReady = false;
    this.browsing = true;
    this.dispatch({ type: 'connecting' });
    this.conn.start({ t: 'list' });
  }
  private enter(msg: ClientMsg) {
    this.resumed = false;
    this.rejoinPick = this.restored = null;
    this.myReady = false;
    this.browsing = false;
    // Đang xem sảnh → dùng luôn kết nối; chưa nối được thì mở mới.
    if (this.conn.state === 'open' && this.conn.send(msg)) return;
    this.dispatch({ type: 'connecting' });
    this.conn.start(msg);
  }
  /** `pin` (4 số) = phòng Khoá; vắng = phòng Mở (ROOM-LOCK-01). Cờ `party6` bật → xin phòng 6 bé (relay chỉ cho khi mọi máy v7). */
  create(pin?: string) {
    this.enter({ t: 'create', ...(pin ? { pin } : {}), ...(this.cap > MAX_MEMBERS ? { cap: this.cap } : this.party6 ? { max: ROOM_MAX_P6 } : {}) });
  }
  /** `pin`: mật khẩu phòng Khoá (rỗng = chưa có; máy mới luôn gửi trường này để relay phân biệt với máy cũ). */
  join(code: string, pin = '') {
    this.enter({ t: 'join', code, pin });
  }

  setReady(on: boolean) {
    this.myReady = on;
    this.dispatch({ type: 'localReady', on });
    this.sendApp({ k: 'ready', on });
  }
  setHero(hero: HeroProfile, summary?: SeatSummary) {
    this.hero = hero;
    if (summary) this.summary = summary;
    this.dispatch({ type: 'localHello', hero, sum: this.summary });
    this.sendApp(this.helloMsg());
  }
  /**
   * Trang bị ẩn / sắp đóng băng (`on`) hoặc hiện lại. Báo relay (relay báo cả phòng); khi hiện lại thì kiểm kết nối ngay
   * (Wi-Fi/iOS có thể đã cắt socket mà trình duyệt chưa báo) để nối lại sớm.
   */
  setPaused(on: boolean) {
    if (this.myPaused !== on) {
      this.myPaused = on;
      if (this.room.me >= 0) {
        this.conn.send({ t: 'pause', on });
        this.dispatch({ type: 'server', msg: { t: 'pause', seat: this.room.me, on } });
      }
    }
    if (!on) this.conn.kick();
  }
  get paused(): boolean {
    return this.myPaused;
  }
  /** Trang đóng hẳn khi chơi một mình trong phòng chỉ có mình: chỗ không lưu (AC-102-8-4) nên trả phòng ngay, đừng để phòng ma 150 s (R-2). */
  closing() {
    if (this.room.phase === 'started' && this.aloneNow() && this.room.members.length === 1) this.conn.stop();
  }
  /** Có mạng lại (sự kiện `online`): thử nối lại ngay. */
  kick() {
    this.conn.kick();
  }
  /** Được chọn làm chủ phòng nhưng không dựng lại được ván: nhờ relay chọn bạn kế tiếp (không còn ai → đội nghỉ). */
  decline() {
    this.conn.send({ t: 'decline' });
  }
  emote(e: number) {
    this.sendApp({ k: 'emote', e });
  }
  /** Host: khóa phòng + báo cả phòng bắt đầu (kèm thông tin ván nếu có). */
  start(info?: StartInfo): boolean {
    return this.startWith(this.room, info);
  }
  /**
   * 🔁 sau thắng của trò giữ `mode`: cùng luật vào ván với 🚀 ở sảnh (không đòi mở vùng / đủ cấp, một bé cũng được, giữ phòng).
   * Bạn máy thiếu trò (vào giữa ván trước, đang ⏳) đứng ngoài nhóm và ở lại chờ.
   */
  replayHold(mode: string): boolean {
    const room = this.room;
    if (room.me !== room.host || this.shut.includes(mode)) return false;
    return this.startWith({ ...room, members: room.members.filter((m) => !lacks(room, m, mode)) });
  }
  private startWith(view: RoomView, info?: StartInfo): boolean {
    // K-199: đang nối lại thì lệnh khoá phòng không tới ai — đừng vào ván một mình.
    if (this.conn.state !== 'open') return false;
    // ▶ / 🔁 (TECH-103, lỗi 256): màn đã dựng sẵn thì bạn thiếu cờ của màn đó đứng ngoài và ở lại chờ.
    const need = view.quests ? matchNeed(view, info) : null; // phiên không có bảng (bài cũ dựng tay): như trước
    if (need && this.shut.includes(need)) return false; // US-103-PHAN-KHOA: phần chưa mở thì không khởi động (🚀, 🔁, ván tiếp)
    if (need) view = { ...view, members: view.members.filter((m) => !lacks(view, m, need)) };
    const party = hostGroup(view, !!this.starter, info?.seats.length === 1); // 1 chỗ: giữ phòng cho bạn vắng (K-147)
    if (!party) return false;
    const r = regionOf(view, view.me) ?? undefined;
    const made = info ?? (r ? this.makeStart(party, r) : undefined);
    if (this.starter && !made) return false; // chưa dựng được ván: không bắt đầu
    this.begin(party, r, made ?? undefined);
    return true;
  }
  /**
   * Thông tin ván: hàm của sảnh dựng, riêng hai trò giữ đổi sang map của trò đó, vùng và cấp màn theo bé cấp thấp nhất trong nhóm.
   * null = chưa dựng được, hoặc có bạn trong nhóm dùng máy không chơi được trò này.
   */
  private makeStart(party: number[], r: string): StartInfo | null | undefined {
    const info = this.starter?.(party, r);
    const room = this.room;
    const mode = room.picks[room.host]?.md;
    if (!info) return info;
    const hold = !!mode && HOLD_MODES.includes(mode);
    const quiz = mode === QUIZ_MODE;
    const need = hold || quiz ? mode : matchNeed(room, info);
    if (need && this.shut.includes(need)) return null;
    if (room.members.some((m) => party.includes(m.seat) && lacks(room, m, need))) return null; // thiếu cờ: «chưa được», không đổi sang màn khác
    // Đố Vui: một phòng cố định, không theo vùng hay cấp của ai.
    if (quiz) return { ...info, level: `${QUIZ_LEVEL}crystal_mine:${info.seed}` };
    if (!hold) return info;
    const lvs = room.members.flatMap((m) => (party.includes(m.seat) && m.hero ? [m.hero.lv] : []));
    const stage = holdStage(this.holdStages, Math.min(...lvs));
    const region = stage?.region ?? (r === VILLAGE_REGION ? 'forest' : r);
    return { ...info, ...(stage ? { lv: stage.lv } : {}), level: `${HOLD_LEVEL}${mode}:${region}:${info.seed}` };
  }
  private lock(party: number[], r: string | undefined, hold: boolean) {
    this.conn.send({ t: 'lock', on: true, party, ...(r ? { r } : {}), ...(hold ? { hold: true } : {}) });
  }
  /** Khoá phòng theo nhóm, báo nhóm vào ván và báo ⏳ cho bạn ngoài nhóm. */
  private begin(party: number[], r: string | undefined, info?: StartInfo) {
    this.resumed = false;
    this.owed = false;
    this.exHosts.clear();
    this.atHome = false;
    const outside = this.room.members.filter((m) => !party.includes(m.seat)).map((m) => m.seat);
    if (holdMatch(info)) r = info!.level.split(':')[2];
    this.lock(party, r, holdMatch(info));
    // K-260101-329: lúc này mọi bé trong nhóm đều đã chào, cờ đủ — chốt luật đội vào lệnh Bắt đầu.
    // Máy không bật nhiệm vụ đội không gửi gì thêm (dây trần 3 giữ từng byte, `capWire`).
    const cq = party.every((s) => s === this.room.me || !!this.room.members.find((m) => m.seat === s)?.f?.includes(COOP_FLAG));
    const en = this.summary?.eng !== undefined ? party.every((s) => s === this.room.me || !!this.room.members.find((m) => m.seat === s)?.f?.includes(ENG_FLAG)) : undefined;
    const d: AppMsg = { k: 'start', party, ...(info ? { g: { ...info, ...(this.coop ? { cq } : {}), ...(en === undefined ? {} : { en }) } } : {}), ...(r ? { r } : {}) };
    this.sendApp(d, '*');
    if (r) for (const seat of outside) this.sendApp({ k: 'wait', r }, seat);
    this.dispatch({ type: 'server', msg: { t: 'm', from: this.room.me, d } });
    if (this.aloneNow()) this.persist(); // một mình: không có tin nào tới nữa để bỏ chỗ đã lưu
  }
  /**
   * Host, giữa ván (v5): đưa bạn `ls` (đang ⏳ ở phòng khoá) vào nhóm ở chỗ `seatSlot` — thêm cuối, hoặc (G2) thay chỗ bé đã rời hẳn:
   * khoá lại với nhóm mới (relay tính lại người nhận `snap`), báo `seat` cho cả nhóm, gửi riêng `start` đủ chỗ cho bạn mới.
   * false = không đủ điều kiện (không phải host / chưa ở ván / bạn đó không có trong phòng, đã trong nhóm, hoặc hết chỗ). Chỉ gọi khi bạn mới có cờ `mid` (máy v4 bỏ qua `seat`).
   */
  addToParty(ls: number, base: SeatBase): boolean {
    const r = this.room;
    if (r.me !== r.host || r.phase !== 'started' || !r.startInfo || (r.party.includes(ls) && !this.left.has(ls)) || !r.members.some((m) => m.seat === ls) || !canJoinMatch(r, ls)) return false;
    const at = seatSlot(r, this.left, ls);
    if (at === null) return false;
    const swap = at < r.party.length;
    const party = vacate(r.party, (s) => this.left.has(s), r.members, r.max);
    party[at] = ls;
    const seats = [...r.startInfo.seats];
    seats[at] = base;
    const seat: AppMsg = { k: 'seat', i: at, ls, base, ...(swap ? { n: (r.swaps?.[at] ?? 0) + 1 } : {}) };
    // K-879: relay chỉ gom ghế đang có bé; `seat` / `start` giữ đủ độ dài (chỗ trong sim không xê dịch), ghế đã rời là số trống (`vacate`).
    const members = new Set(r.members.map((m) => m.seat));
    this.lock(party.filter((s) => members.has(s) && (s === ls || !this.left.has(s))), r.playRegion ?? undefined, holdMatch(r.startInfo));
    this.sendApp(seat, '*');
    this.dispatch({ type: 'server', msg: { t: 'm', from: r.me, d: seat } });
    // G2: ván đã thay chỗ thì bạn mới cần biết mọi chỗ đã thay (lỡ làm chủ phòng) và số ghế lúc dựng màn — kể cả phòng 3.
    this.sendSwaps(ls);
    this.sendApp({ k: 'start', party, g: { ...r.startInfo, seats }, ...(r.playRegion ? { r: r.playRegion } : {}), ...(this.room.swaps && this.baseN ? { bn: this.baseN } : this.bn()), ...this.gone(party), ...this.swapCounts() }, ls);
    return true;
  }
  /** Host giữa ván: gửi (lại) lệnh Bắt đầu cho một máy. Máy đang trong ván nhận lại không đổi gì. */
  private sendStart(to: number) {
    const r = this.room;
    if (this.left.has(to)) return;
    const party = vacate(r.party, (s) => this.left.has(s), r.members, r.max);
    this.sendApp({ k: 'start', party, ...(r.startInfo ? { g: r.startInfo } : {}), ...(r.swaps && this.baseN ? { bn: this.baseN } : this.bn()), ...this.gone(party), ...this.swapCounts() }, to);
  }
  /** G2: ván đã thay chỗ → `start` kèm các chỗ bé đã rời (số ghế ở đó có thể đã cấp cho bạn đang chờ). Chưa thay chỗ: không thêm gì. */
  private gone(party: readonly number[]): { gone?: number[] } {
    if (!this.room.swaps) return {};
    const gone = party.flatMap((s, i) => (this.left.has(s) ? [i] : []));
    return gone.length ? { gone } : {};
  }
  /** K-101 N-3: đi kèm `start` (ván chưa thay chỗ: không thêm gì). */
  private swapCounts(): { sn?: Record<number, number> } {
    return this.room.swaps ? { sn: this.room.swaps } : {};
  }
  /** G2: chủ phòng gửi lại các chỗ đã thay (bé đang ngồi) cho một máy. Máy đã nhận rồi thì bỏ qua theo `n`. */
  private sendSwaps(to: number) {
    const r = this.room;
    for (const [k, n] of Object.entries(r.swaps ?? {})) {
      const i = Number(k);
      const ls = r.party[i];
      const base = r.startInfo?.seats[i];
      if (base && ls !== undefined && !this.left.has(ls) && r.members.some((m) => m.seat === ls)) this.sendApp({ k: 'seat', i, ls, base, n }, to);
    }
    // K-199: tin THÊM chỗ cũng chỉ gửi một lần → gửi lại theo thứ tự; máy đã có chỗ đó tự bỏ qua (`i` phải là chỗ kế tiếp).
    if (!r.startInfo || !r.members.find((m) => m.seat === to)?.f?.includes(RSEAT_FLAG)) return;
    const party = vacate(r.party, (s) => this.left.has(s), r.members, r.max);
    // Máy đang ngồi chỗ `k` dựng cảnh đã có đủ các chỗ tới `k` (lệnh Bắt đầu của nó), chỉ có thể thiếu chỗ sau đó.
    for (let i = Math.max(this.baseN ?? party.length, party.indexOf(to) + 1); i < r.startInfo.seats.length; i++) {
      const ls = party[i];
      if (!r.swaps?.[i] && ls !== undefined) this.sendApp({ k: 'seat', i, ls, base: r.startInfo.seats[i]! }, to);
    }
  }
  /** Host: ván xong → mở khoá phòng ở relay (bé chờ và nhóm cũ cùng về sảnh). */
  unlock() {
    if (this.room.me === this.room.host) this.conn.send({ t: 'lock', on: false });
  }
  /** Ván xong: giữ kết nối + chỗ trong phòng, về sảnh cùng bản đồ để vào ván kế. false = phòng không còn (đã đóng / mất kết nối). */
  backToLobby(): boolean {
    const p = this.room.phase;
    // K-199 L-3: chủ phòng thắng đúng lúc đang nối lại → vẫn giữ phòng, nối được thì gửi bù kết quả.
    if ((this.conn.state !== 'open' && !(this.owed && this.conn.state === 'reconnecting')) || (p !== 'started' && p !== 'lobby')) return false;
    // Vừa kết thúc ván: tin có thể chưa tới → tự nối lại đủ thời gian relay giữ chỗ.
    this.conn.setGraceMs(this.owed ? UNSENT_RECONNECT_MS : LOBBY_RECONNECT_MS);
    this.myReady = false;
    this.goReq = false;
    if (this.countTimer) clearTimeout(this.countTimer);
    this.countTimer = null;
    this.dispatch({ type: 'lobbyAgain' });
    this.sendApp({ k: 'ready', on: false }, 'all');
    this.announcePick();
    this.persist();
    return true;
  }
  /** HOTFIX 0.7.3: đội trưởng mời bạn ở chỗ `seat` ra khỏi đội. false = không phải chủ phòng / không có bạn đó. */
  kickMember(seat: number): boolean {
    const r = this.room;
    if (r.me < 0 || r.me !== r.host || seat === r.me || !r.members.some((m) => m.seat === seat)) return false;
    this.conn.send({ t: 'kick', seat });
    return true;
  }
  /** Rời phòng (về xem sảnh) hoặc, khi đang xem sảnh, ngắt hẳn. */
  leave(backToBrowse = false) {
    this.conn.stop();
    this.forget();
    if (this.countTimer) clearTimeout(this.countTimer);
    this.countTimer = null;
    this.myReady = false;
    this.browsing = false;
    // Phòng kế mở ở 🌀 (AC-102A-5-5, PD-893): không mang theo 📜 / 🔦 / mức trùm của phòng vừa rời (M-3).
    if (this.myPick) this.myPick = { r: this.myPick.r, m: 'f' };
    this.dispatch({ type: 'leave' });
    if (backToBrowse) this.browse();
  }
}
