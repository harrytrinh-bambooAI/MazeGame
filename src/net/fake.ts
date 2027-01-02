// Relay giả trong bộ nhớ + WebSocket giả để test client không cần mạng. Cùng ngữ nghĩa với tools/lan-server.mjs
// (tạo/vào/nối lại/ân hạn/host rời), chuyển tin qua microtask → xác định, dùng được với fake timers.
import type { WebSocketLike } from './connection';
import { MAX_MEMBERS, PROTOCOL_VERSION, PROTOCOL_VERSION_P6, ROOM_MAX_P6, VILLAGE_REGION } from './protocol';

interface FMember {
  seat: number;
  token: string;
  sock: FakeSocket | null;
  timer: ReturnType<typeof setTimeout> | null;
  paused?: boolean;
  rseat?: boolean;
  /** Bản giao thức của máy giữ chỗ (v7 = hiểu ghế 3–5). */
  v: number;
}
/** K-260101-498: như `tools/relay/endHold.mjs` (bản chép: lớp `net` không import `tools/`; bài `tools/relay/endHold.test.ts` kiểm relay thật). */
interface FEnd {
  src: FMember;
  from: number;
  d: object;
  at: number;
  gone: boolean;
  to: Set<FMember>;
}
function noteApp(room: FRoom, m: FMember, d: { k?: string; why?: string; hg?: unknown; x?: unknown } | undefined) {
  if (d?.k === 'hello') m.rseat = Array.isArray(d.x) && d.x.includes('rseat');
  if (d?.k !== 'end' || m.seat !== room.host || d.why !== 'win' || typeof d.hg !== 'string' || !room.locked || !room.party) return;
  const to = new Set([...room.members.values()].filter((x) => x !== m && x.rseat && room.party!.has(x.seat)));
  const { hg, ...rest } = d;
  room.end = to.size ? { src: m, from: m.seat, d: { ...rest, g: hg }, at: Date.now(), gone: false, to } : null;
}
const noteGone = (room: FRoom, m: FMember) => {
  if (room.end?.src === m) room.end.gone = true;
};
const endFresh = (room: FRoom, graceMs: number) => (room.end?.gone && Date.now() - room.end.at <= graceMs ? room.end : null);
interface FRoom {
  code: string;
  host: number;
  hostHero: unknown;
  locked: boolean;
  /** v4: chỗ trong ván khi khoá. */
  party?: Set<number> | null;
  /** C9: ván khoá với đúng một ghế (như relay thật). */
  solo?: boolean;
  /** Ván «Giữ Cổng» (tin `lock.hold`, như relay thật). */
  hold?: boolean;
  members: Map<number, FMember>;
  /** Sức chứa xin lúc tạo: 6 chỉ khi chủ phòng v7 gửi `create.max: 6` (như relay thật). */
  max: number;
  /** Phòng tạo bằng `create.cap` (TECH-101): mọi vùng cùng trần. */
  byCap: boolean;
  declined?: Set<number>;
  /** PD-1047: chủ vừa mất quyền vì rớt mạng (như relay thật). */
  owner?: number;
  held?: number;
  orphan?: boolean;
  end?: FEnd | null;
  pauseTimer?: ReturnType<typeof setTimeout> | null;
}

export class FakeSocket implements WebSocketLike {
  readyState = 0;
  onopen: ((ev: unknown) => void) | null = null;
  onmessage: ((ev: { data: unknown }) => void) | null = null;
  onclose: ((ev: unknown) => void) | null = null;
  onerror: ((ev: unknown) => void) | null = null;
  room: FRoom | null = null;
  seat = -1;
  browse = false;
  /** `list.v` của máy đang xem sảnh: v7 nhận n thật, máy cũ nhận n cắt 3. */
  listV = 0;
  constructor(
    readonly url: string,
    private readonly net: FakeNetwork,
  ) {
    queueMicrotask(() => {
      if (this.readyState !== 0) return;
      if (net.down) return this.fail();
      if (net.hang) return;
      this.readyState = 1;
      net.sockets.add(this);
      net.all.push(this);
      this.onopen?.({});
    });
  }
  private fail() {
    this.readyState = 3;
    this.onerror?.({});
    this.onclose?.({});
  }
  send(data: string) {
    if (this.readyState !== 1) throw new Error('not open');
    if (this.silent) return;
    queueMicrotask(() => this.net.onClient(this, data, true));
  }
  close() {
    if (this.readyState >= 2) return;
    this.readyState = 3;
    this.net.sockets.delete(this);
    // Tin gửi ngay trước close (vd. bye) vẫn tới relay trước khi chỗ bị coi là rớt mạng.
    queueMicrotask(() => {
      this.net.detach(this);
      this.onclose?.({});
    });
  }
  /** Mô phỏng rớt mạng đột ngột phía client. */
  drop() {
    if (this.readyState === 3) return;
    this.readyState = 3;
    this.net.sockets.delete(this);
    this.net.detach(this);
    this.onclose?.({});
  }
  /** Kết nối "chết im" (Wi-Fi treo): phía client vẫn tưởng mở, nhưng không tin nào đi/đến; relay đã cắt phía nó (như nhịp tim). */
  silent = false;
  blackhole() {
    this.silent = true;
    this.net.sockets.delete(this);
    this.net.detach(this);
  }
  deliver(msg: unknown) {
    if (this.silent) return;
    if (this.readyState === 1) queueMicrotask(() => this.readyState === 1 && this.onmessage?.({ data: JSON.stringify(msg) }));
  }
}

export class FakeNetwork {
  readonly rooms = new Map<string, FRoom>();
  readonly sockets = new Set<FakeSocket>();
  /** Mọi socket đã mở, theo thứ tự (để test rớt đúng một máy). */
  readonly all: FakeSocket[] = [];
  /** true = mọi lần nối mới đều thất bại (mô phỏng mất Wi-Fi). */
  down = false;
  /** true = lần nối mới treo (không mở, không lỗi) — Wi-Fi treo. */
  hang = false;
  serverTime = 1_000_000;
  graceMs = 150_000;
  /** Như relay thật: chủ phòng rớt giữa ván quá ngần này → chuyển quyền cho bạn còn nối có chỗ nhỏ nhất. */
  hostGraceMs = 15_000;
  private codeSeq = 0;
  /** Như biến `ROOM_CAP_MAX` của relay thật. */
  capMax = ROOM_MAX_P6;
  /** true = relay bản cũ: bỏ qua `create.cap` (AC-101-7-6). */
  noCap = false;

  /** Như relay thật (core.mjs `capOf`): 6 chỉ khi phòng xin 6 và MỌI máy giữ chỗ là v7; ngược lại 3. */
  private cap(r: FRoom) {
    return r.max > MAX_MEMBERS && [...r.members.values()].every((m) => m.v >= PROTOCOL_VERSION_P6) ? r.max : MAX_MEMBERS;
  }
  private list(wide = false) {
    return [...this.rooms.values()]
      .filter((r) => !r.locked && !r.orphan)
      .map((r) =>
        wide
          ? { code: r.code, host: r.hostHero ?? null, n: r.members.size, max: this.cap(r), full: r.members.size >= this.cap(r) }
          : { code: r.code, host: r.hostHero ?? null, n: Math.min(r.members.size, MAX_MEMBERS), max: MAX_MEMBERS, full: r.members.size >= MAX_MEMBERS || [...r.members.keys()].some((k) => k >= MAX_MEMBERS) },
      );
  }
  /** Đẩy danh sách phòng cho mọi máy đang xem sảnh (đồng bộ, không debounce). */
  private pushList() {
    for (const s of this.sockets) if (s.browse && !s.room) s.deliver({ t: 'rooms', rooms: this.list(s.listV >= PROTOCOL_VERSION_P6) });
  }

  /** Truyền làm WebSocketCtor. */
  readonly WebSocketCtor = class extends FakeSocket {} as unknown as new (url: string) => WebSocketLike;
  constructor() {
    const net = this;
    this.WebSocketCtor = class extends FakeSocket {
      constructor(url: string) {
        super(url, net);
      }
    } as unknown as new (url: string) => WebSocketLike;
  }

  private news(r: FRoom, t: 'join' | 'leave' | 'away', seat: number, except = -1, extra: object = {}) {
    for (const m of r.members.values()) if (m.seat !== except) m.sock?.deliver({ t, seat, ...extra, ...(r.byCap && m.v >= PROTOCOL_VERSION_P6 ? { max: this.cap(r) } : {}) });
  }
  private members(r: FRoom) {
    return [...r.members.values()].map((m) => ({ seat: m.seat, away: !m.sock, ...(m.paused ? { p: true } : {}) }));
  }
  private bcast(r: FRoom, msg: unknown, except = -1) {
    for (const m of r.members.values()) if (m.seat !== except) m.sock?.deliver(msg);
  }

  detach(s: FakeSocket) {
    const r = s.room;
    if (!r) return;
    s.room = null;
    const m = r.members.get(s.seat);
    if (!m || m.sock !== s) return;
    m.sock = null;
    noteGone(r, m);
    this.bcast(r, { t: 'away', seat: m.seat, on: true });
    if (r.locked && m.seat === r.host && this.hostGraceMs < this.graceMs && !m.paused && !(r.solo && r.members.size === 1)) m.timer = setTimeout(() => this.migrate(r, m.seat), this.hostGraceMs);
    else m.timer = setTimeout(() => this.drop(r, m.seat), this.graceMs);
  }

  private pickHost(r: FRoom, back?: FRoom['members'] extends Map<number, infer M> ? M : never): boolean {
    const waits = (x: { seat: number }) => (r.locked && r.party && !r.party.has(x.seat) ? 1 : 0); // K-876, như core.mjs
    const next = [...r.members.values()].filter((x) => x.sock && !r.declined?.has(x.seat)).sort((a, b) => waits(a) - waits(b) || a.seat - b.seat)[0] ?? back;
    if (!next) {
      this.bcast(r, { t: 'hostLeft' });
      this.bcast(r, { t: 'closed', why: 'host' });
      for (const x of r.members.values()) {
        if (x.timer) clearTimeout(x.timer);
        if (x.sock) x.sock.room = null;
      }
      this.rooms.delete(r.code);
      return false;
    }
    r.host = next.seat;
    this.bcast(r, { t: 'host', seat: next.seat });
    return true;
  }

  private migrate(r: FRoom, old: number) {
    const m = r.members.get(old);
    if (!m || m.sock || r.host !== old || !this.rooms.has(r.code)) return;
    // R-3 + PD-1041, như relay thật: ván một ghế hoặc «Giữ Cổng» không còn ai đang nối thì giữ đủ `graceMs`.
    if ((r.solo || r.hold) && ![...r.members.values()].some((x) => x.sock)) {
      m.timer = setTimeout(() => this.drop(r, old), Math.max(0, this.graceMs - this.hostGraceMs));
      return;
    }
    r.declined = new Set([old]);
    r.owner = old;
    if (!this.pickHost(r)) return;
    m.timer = setTimeout(() => this.drop(r, old), Math.max(0, this.graceMs - this.hostGraceMs));
  }

  private drop(r: FRoom, seat: number, transfer = false) {
    const m = r.members.get(seat);
    if (!m) return;
    if (m.timer) clearTimeout(m.timer);
    if (r.held === seat) {
      this.bcast(r, { t: 'hostLeft' });
      this.bcast(r, { t: 'closed', why: 'host' });
      for (const x of r.members.values()) {
        if (x.timer) clearTimeout(x.timer);
        if (x.sock) x.sock.room = null;
      }
      this.rooms.delete(r.code);
      return;
    }
    noteGone(r, m);
    r.members.delete(seat);
    if (seat === r.host && ![...r.members.values()].some((x) => x.sock) && [...(endFresh(r, this.graceMs)?.to ?? [])].some((x) => r.members.get(x.seat) === x)) {
      r.orphan = true;
      r.party?.delete(seat);
      return this.pushList();
    }
    if (seat === r.host && transfer && [...r.members.values()].some((x) => x.sock)) {
      // Host bấm rời (bye): như relay thật — chuyển quyền cho bạn còn nối (chỗ nhỏ nhất), đội không giải tán.
      this.news(r, 'leave', seat);
      if (r.party) r.party.delete(seat);
      r.declined = new Set([seat]);
      r.owner = undefined;
      this.pickHost(r);
      this.pushList();
      return;
    }
    if (seat === r.host) {
      this.bcast(r, { t: 'hostLeft' });
      this.bcast(r, { t: 'closed', why: 'host' });
      for (const x of r.members.values()) {
        if (x.timer) clearTimeout(x.timer);
        if (x.sock) x.sock.room = null;
      }
      this.rooms.delete(r.code);
      this.pushList();
      return;
    }
    r.party?.delete(seat); // như relay thật (core.mjs `dropMember`): bé rời hẳn ra khỏi nhóm → bé mới trùng số ghế vào ở dạng chờ
    this.news(r, 'leave', seat);
    if (r.members.size === 0) this.rooms.delete(r.code);
    this.pushList();
  }

  private attach(s: FakeSocket, r: FRoom, seat: number) {
    const m = r.members.get(seat)!;
    s.room = r;
    s.seat = seat;
    s.browse = false;
    m.sock = s;
    if (r.held === m.seat) r.held = undefined;
    if (m.timer) clearTimeout(m.timer);
  }

  onClient(s: FakeSocket, text: string, sent = false) {
    if (s.readyState !== 1 && !sent) return;
    const msg = JSON.parse(text) as { t: string; v?: number; max?: number; cap?: number; code?: string; seat?: number; token?: string; to?: number | '*' | 'all'; d?: unknown; c?: number; on?: boolean; party?: number[]; r?: string; hold?: boolean };
    if (msg.t === 'ping') return s.deliver({ t: 'pong', c: msg.c, s: this.serverTime });
    const r = s.room;
    if (r) {
      if (msg.t === 'm') {
        const d = msg.d as { k?: string; hero?: unknown } | undefined;
        const me = r.members.get(s.seat);
        if (me) noteApp(r, me, d);
        if (s.seat === r.host && d?.k === 'hello') {
          r.hostHero = d.hero;
          this.pushList();
        }
        // Khoá + `*` = chỉ nhóm chơi; `all` = mọi người trong phòng (như relay thật).
        for (const m of r.members.values()) {
          if (m.seat === s.seat) continue;
          const broadcast = msg.to === undefined || msg.to === '*' || msg.to === 'all';
          if (broadcast && msg.to !== 'all' && r.locked && r.party && !r.party.has(m.seat)) continue;
          if (broadcast || msg.to === m.seat) m.sock?.deliver({ t: 'm', from: s.seat, d: msg.d });
        }
      } else if (msg.t === 'pause') {
        const m = r.members.get(s.seat);
        const on = msg.on === true;
        if (!m || !!m.paused === on) return;
        m.paused = on;
        this.bcast(r, { t: 'pause', seat: s.seat, on }, s.seat);
        if (s.seat !== r.host) return;
        if (r.pauseTimer) clearTimeout(r.pauseTimer);
        r.pauseTimer = null;
        if (on && r.locked)
          r.pauseTimer = setTimeout(() => {
            if (!this.rooms.has(r.code) || !r.members.get(r.host)?.paused) return;
            this.drop(r, r.host);
          }, this.graceMs);
      } else if (msg.t === 'decline' && s.seat === r.host && r.locked && r.declined) {
        r.declined.add(s.seat);
        const back = r.hold && r.owner !== undefined ? r.members.get(r.owner) : undefined;
        if (back) r.declined.delete(back.seat);
        this.pickHost(r, back);
        if (back && r.host === back.seat) {
          r.owner = undefined;
          if (!back.sock) r.held = back.seat;
        }
      } else if (msg.t === 'lock' && s.seat === r.host) {
        r.locked = !!msg.on;
        if (r.locked) r.end = null;
        r.solo = r.locked && msg.party?.length === 1;
        r.hold = r.locked && msg.hold === true;
        // Ván tối đa 3 bé (PD-538, như relay thật): chủ phòng trước, rồi theo thứ tự đã gửi; bạn thừa chờ ⏳.
        const given = r.locked ? [...new Set(Array.isArray(msg.party) ? msg.party.filter((x) => r.members.has(x)) : [...r.members.keys()])] : [];
        // Riêng làng chung của phòng 6 bé (mọi máy v7): tới 6 bé, snap `*` tới cả 6 (K-251229-366).
        const cap = r.byCap || msg.r === VILLAGE_REGION ? this.cap(r) : MAX_MEMBERS;
        r.party = r.locked ? new Set(given.length <= cap ? given : [...(given.includes(s.seat) ? [s.seat] : []), ...given.filter((x) => x !== s.seat)].slice(0, cap)) : null;
        this.pushList();
      }
      else if (msg.t === 'kick' && s.seat === r.host) {
        const k = (msg as { seat?: number }).seat;
        const t = k !== undefined && k !== s.seat ? r.members.get(k) : undefined;
        if (t) {
          const ks = t.sock;
          t.sock = null;
          if (ks) {
            ks.room = null;
            ks.deliver({ t: 'closed', why: 'kick' });
          }
          this.drop(r, t.seat);
          if (ks) queueMicrotask(() => queueMicrotask(() => ks.close()));
        }
      } else if (msg.t === 'bye') {
        s.room = null;
        const m = r.members.get(s.seat);
        if (m) m.sock = null;
        this.drop(r, s.seat, true);
      }
      return;
    }
    if ((msg.t === 'create' || msg.t === 'join' || msg.t === 'rejoin') && msg.v !== PROTOCOL_VERSION && msg.v !== PROTOCOL_VERSION_P6) return s.deliver({ t: 'err', c: msg.v === undefined ? 'bad' : 'ver' });
    const v = msg.v ?? PROTOCOL_VERSION;
    if (msg.t === 'list') {
      s.browse = true;
      s.listV = msg.v ?? 0;
      return s.deliver({ t: 'rooms', rooms: this.list(s.listV >= PROTOCOL_VERSION_P6) });
    }
    if (msg.t === 'create') {
      const code = String(1000 + (this.codeSeq++ % 9000)).replace(/^(\d)\1{3}$/, '1357');
      const asked = !this.noCap && v >= PROTOCOL_VERSION_P6 && Number.isInteger(msg.cap) && msg.cap! >= MAX_MEMBERS && msg.cap! <= ROOM_MAX_P6 ? msg.cap! : null;
      const max = Math.min(this.capMax, asked ?? (v >= PROTOCOL_VERSION_P6 && msg.max === ROOM_MAX_P6 ? ROOM_MAX_P6 : MAX_MEMBERS));
      const room: FRoom = { code, host: 0, hostHero: null, locked: false, max, byCap: asked !== null, members: new Map([[0, { seat: 0, token: `t${code}0`, sock: null, timer: null, v }]]) };
      this.rooms.set(code, room);
      this.attach(s, room, 0);
      s.deliver({ t: 'created', v, code, seat: 0, token: `t${code}0`, max, ...(room.byCap ? { cap: max } : {}) });
      return this.pushList();
    }
    const room = msg.code ? this.rooms.get(msg.code) : undefined;
    if (!room || (room.orphan && msg.t === 'join')) return s.deliver({ t: 'err', c: 'nocode' });
    if (msg.t === 'rejoin') {
      const m = room.members.get(msg.seat ?? -1);
      if (!m || m.token !== msg.token) return s.deliver({ t: 'err', c: 'nocode' });
      if (v < PROTOCOL_VERSION_P6 && [...room.members.keys()].some((k) => k >= MAX_MEMBERS)) return s.deliver({ t: 'err', c: 'full' });
      if (m.sock) {
        m.sock.deliver({ t: 'closed', why: 'other' });
        m.sock.room = null;
      }
      m.v = v;
      this.attach(s, room, m.seat);
      s.deliver({ t: 'joined', v, code: room.code, seat: m.seat, token: m.token, host: room.host, members: this.members(room), locked: room.locked, ...(room.locked && room.party ? { party: [...room.party] } : {}), max: this.cap(room), ...(room.byCap && v >= PROTOCOL_VERSION_P6 ? { cap: room.max } : {}) });
      const owed = endFresh(room, this.graceMs);
      if (owed?.to.has(m)) s.deliver({ t: 'm', from: owed.from, d: owed.d });
      if (room.orphan) {
        room.orphan = false;
        room.declined = new Set([room.host]);
        this.pickHost(room);
      }
      return this.news(room, 'away', m.seat, m.seat, { on: false });
    }
    if (msg.t === 'join') {
      // Như relay thật: máy < v7 vào thì phòng khoá 3, và chỉ vào khi chưa ai ngồi ghế ≥ 3.
      const cap = v >= PROTOCOL_VERSION_P6 ? this.cap(room) : MAX_MEMBERS;
      if (v < PROTOCOL_VERSION_P6 && [...room.members.keys()].some((k) => k >= MAX_MEMBERS)) return s.deliver({ t: 'err', c: 'full' });
      let seat = 0;
      while (seat < cap && room.members.has(seat)) seat++;
      if (seat >= cap) return s.deliver({ t: 'err', c: 'full' });
      room.members.set(seat, { seat, token: `t${room.code}${seat}`, sock: null, timer: null, v });
      this.attach(s, room, seat);
      s.deliver({ t: 'joined', v, code: room.code, seat, token: `t${room.code}${seat}`, host: room.host, members: this.members(room), locked: room.locked, ...(room.locked && room.party ? { party: [...room.party] } : {}), max: this.cap(room), ...(room.byCap && v >= PROTOCOL_VERSION_P6 ? { cap: room.max } : {}) });
      this.news(room, 'join', seat, seat);
      this.pushList();
    }
  }

  /** Cắt mọi kết nối đang mở (client thấy onclose). */
  dropAll() {
    for (const s of [...this.sockets]) s.drop();
  }
}
