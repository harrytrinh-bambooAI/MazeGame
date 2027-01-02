// Lõi phòng của relay (dùng chung máy chủ LAN `tools/lan-server.mjs` và relay Internet `tools/relay/relay-server.mjs`).
// Chỉ chuyển tiếp tin giữa các thành viên: KHÔNG chạy game, KHÔNG lưu gì (trừ tin kết ván thắng giữ tạm trong RAM cho bạn đang đứt, endHold.mjs), KHÔNG ghi nội dung tin / địa chỉ mạng / mã phòng (xem Docs/platform/INTERNET-PLAY.md §1).
// Không biết HTTP: máy chủ gọi `core.accept(ws, { ip })` cho mỗi WebSocket đã nâng cấp.
import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { endOwed, endReplay, noteApp, noteGone } from './endHold.mjs';

/** Bản giao thức (khớp src/net/protocol.ts). 2: chuyển quyền chủ phòng. 3: `pause`. Máy vào phòng phải gửi đúng `v`. */
export const PROTOCOL_VERSION = 3;
/** Giao thức v4 (lock.party, to:'all', vào phòng khoá ở dạng chờ). Giai đoạn chuyển: relay nhận cả v=3 và v=4; tính năng v4 chỉ bật cho kết nối gửi v=4. */
export const PROTOCOL_FEATURES = 4;
/** v5 (K-251227-222): thêm tin `seat` trong `d` (relay không đọc `d`), không đổi tính năng relay. Nhận 3, 4, 5.
 * v6 (K-251228-SOC-2): thêm tin thẻ thông tin / mời / cửa sổ đổi đồ trong `d`, relay vẫn không đọc `d`. Nhận 3–6.
 * v7 (0.9.2b, K-251229-353): máy hiểu ghế 3–5 (tổ 6 bé, cờ app `party6`). Nhận 3–7. Máy v7 xin phòng 6 bằng `create.max: 6`;
 * phòng có một máy < v7 (kể cả v3–v6 hay máy 0.9.1) luôn khoá ở 3 chỗ, máy cũ không bao giờ thấy ghế ≥ 3. */
const PROTOCOL_MAX = 7;
/** Bản giao thức tối thiểu hiểu ghế 3–5. */
const PROTOCOL_P6 = 7;
const versionOk = (v) => v === PROTOCOL_VERSION || (Number.isInteger(v) && v >= PROTOCOL_FEATURES && v <= PROTOCOL_MAX);
export const MAX_MEMBERS = 3;
/** Phòng 6 bé (chỉ khi chủ phòng v7 xin `max: 6` và mọi máy trong phòng là v7). */
export const ROOM_MAX_P6 = 6;
/** Id vùng làng chung (= VILLAGE_ID của sim). Chỉ ván ở vùng này nhận tới ROOM_MAX_P6 bé (PD-538); vùng khác ≤ MAX_MEMBERS. */
export const VILLAGE_REGION = 'village';
/** Mã phòng LAN: 4 chữ số. Internet: 6 chữ số (PM-2). */
export const CODE_LEN = 4;
export const CODE_LEN_INTERNET = 6;

const LAN = {
  /** Thời gian giữ chỗ khi một thành viên rớt mạng (điện thoại ngủ, mở lại PWA, Wi-Fi chập chờn) trước khi coi là rời phòng: 2,5 phút. */
  graceMs: 150_000,
  /**
   * Chủ phòng rớt GIỮA VÁN quá ngần này → chuyển quyền chủ phòng cho bạn còn nối có chỗ nhỏ nhất (tin `host`), cả đội chơi tiếp.
   * Ở sảnh (chưa bắt đầu) vẫn như cũ: hết `graceMs` → đóng phòng.
   */
  hostGraceMs: 15_000,
  heartbeatMs: 10_000,
  /** Giới hạn mỗi phòng: xô token (dung lượng, tin/giây). 3 người × (input 60Hz + trạng thái 20Hz) ≈ 250/s → dư gấp 2. */
  rateBurst: 600,
  rateRefill: 500,
  maxRooms: 50,
  /** Xô của phòng `cap` > 3 (TECH-101 §4.2): 6 khách × ~60 tin phím/giây + ảnh; lớp dự phòng, app tự giãn tin. */
  capRateBurst: 1000,
  capRateRefill: 800,
  /** Tắt nhanh (biến `ROOM_CAP_MAX` ở relay-server): trần lớn nhất của phòng MỚI, kẹp 3..6. */
  capMax: 6,
  /** Số lần thử vào/tạo phòng tối đa trên một kết nối (chống dò mã). */
  maxJoinTries: 12,
  /** Gộp các thay đổi danh sách phòng trong khoảng này rồi mới đẩy cho các máy đang xem sảnh. */
  listDebounceMs: 40,
  codeLen: CODE_LEN,
  sweepMs: 5_000,
  /** ROOM-LOCK-01: sai mật khẩu phòng liên tiếp (theo địa chỉ, theo phòng) → nghỉ `pinLockMs`. Chỉ trong RAM, không log. */
  pinFails: 5,
  pinLockMs: 30_000,
  /** Số thẻ phòng tối đa trong danh sách Internet (LAN không giới hạn ngoài maxRooms). */
  listMax: 20,
};

/** Chỉ áp ở chế độ `internet` (có thể đè bằng biến môi trường ở relay-server). */
const INTERNET = {
  codeLen: CODE_LEN_INTERNET,
  maxRooms: 300,
  /** Sai mã liên tiếp theo địa chỉ mạng → khoá (PM-3). */
  lockFails: 5,
  lockMs: 60_000,
  /** Phòng không còn ai nối → đóng (PM-5). */
  idleMs: 600_000,
  /** Tuổi tối đa của phòng: 3 giờ (kể cả đang ở sảnh). */
  roomMaxMs: 10_800_000,
  /** Mã đã đóng không cấp lại trong 24 giờ. */
  codeCooldownMs: 86_400_000,
  maxConnsPerIp: 8,
  connsPerMin: 20,
  /** Mục theo địa chỉ không hoạt động quá ngần này thì dọn. */
  ipIdleMs: 600_000,
  /** Danh sách Origin được nhận (mảng chuỗi, hoặc ['*']). */
  allowedOrigins: [],
};

// ---------------------------------------------------------------------------------------------- Mã phòng

/**
 * Mã quá dễ đoán/dễ gõ nhầm: toàn số giống nhau, dãy tăng/giảm liên tiếp (1234, 654321), lặp 2 ký tự (1212, 121212),
 * lặp 3 ký tự (123123), hoặc đối xứng (1221, 123321).
 */
export function isGuessable(code) {
  const d = [...code].map(Number);
  const n = d.length;
  if (d.every((x) => x === d[0])) return true;
  const step = d[1] - d[0];
  if ((step === 1 || step === -1) && d.every((x, i) => i === 0 || x - d[i - 1] === step)) return true;
  for (const p of [2, 3]) if (n % p === 0 && n > p && d.every((x, i) => x === d[i % p])) return true;
  if (d.every((x, i) => x === d[n - 1 - i])) return true;
  return false;
}

/**
 * Mã mới: `len` chữ số, không trùng phòng đang mở, không dễ đoán, không nằm trong `recent` (Map mã → giờ đóng) còn hạn `cooldownMs`.
 * Hết chỗ → null.
 */
export function newCode(rooms, opts = {}) {
  const len = typeof opts === 'number' ? opts : (opts.len ?? CODE_LEN);
  const recent = typeof opts === 'object' ? opts.recent : undefined;
  const nowMs = typeof opts === 'object' && opts.now ? opts.now() : Date.now();
  const cooldown = typeof opts === 'object' ? (opts.cooldownMs ?? 0) : 0;
  const lo = 10 ** (len - 1);
  for (let tries = 0; tries < 500; tries++) {
    const code = String(randomInt(lo, lo * 10));
    if (isGuessable(code) || rooms.has(code)) continue;
    const closedAt = recent?.get(code);
    if (closedAt !== undefined && nowMs - closedAt < cooldown) continue;
    return code;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------- Tiện ích

export class Bucket {
  constructor(burst, refill, now) {
    this.burst = burst;
    this.refill = refill;
    this.tokens = burst;
    this.at = now();
    this.now = now;
  }
  take() {
    const t = this.now();
    this.tokens = Math.min(this.burst, this.tokens + ((t - this.at) / 1000) * this.refill);
    this.at = t;
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }
}

const isSeat = (v) => Number.isInteger(v) && v >= 0 && v < ROOM_MAX_P6;
/** Sức chứa hiện tại: trần của phòng (> 3) chỉ khi MỌI máy (kể cả máy đang mất sóng, còn giữ chỗ) là v7; ngược lại 3. */
const capOf = (room) => (room.max > MAX_MEMBERS && [...room.members.values()].every((m) => m.v >= PROTOCOL_P6) ? room.max : MAX_MEMBERS);

/** Origin có được nhận không. `internet`: chỉ trong danh sách (hoặc '*'), không có Origin = từ chối. `lan`: nhận hết (xem ghi chú ở lan-server). */
export function originAllowed(mode, origin, allowed) {
  if (mode !== 'internet') return true;
  if (allowed.includes('*')) return true;
  return typeof origin === 'string' && allowed.includes(origin);
}

/** Địa chỉ mạng của yêu cầu: chỉ tin `Fly-Client-IP` ở chế độ internet (relay chạy sau Fly proxy). */
export function clientIp(mode, req) {
  if (mode === 'internet') {
    const h = req.headers?.['fly-client-ip'];
    if (typeof h === 'string' && h) return h;
  }
  return req.socket?.remoteAddress ?? '';
}

// ---------------------------------------------------------------------------------------------- Lõi

/**
 * Tạo lõi phòng. Trả về { rooms, accept(ws, info), sweep(), stats(), close(), mode, originAllowed(origin), clientIp(req) }.
 * `options.now` = đồng hồ (test dùng đồng hồ giả; sau khi chỉnh giờ gọi `sweep()` để chạy dọn hạn).
 */
export function createRelayCore(options = {}) {
  const mode = options.mode === 'internet' ? 'internet' : 'lan';
  const o = { ...LAN, ...(mode === 'internet' ? INTERNET : {}), ...stripUndefined(options) };
  const internet = mode === 'internet';
  const capMax = Math.min(ROOM_MAX_P6, Math.max(MAX_MEMBERS, Math.floor(o.capMax)));
  const now = o.now ?? (() => Date.now());
  /** @type {Map<string, any>} */
  const rooms = new Map();
  /** Mã đã đóng → giờ đóng (chỉ internet). */
  const recentCodes = new Map();
  /** Theo địa chỉ mạng (chỉ internet): { conns, fails, lockUntil, opens: number[], at }. Chỉ trong bộ nhớ, không ghi log. */
  const perIp = new Map();
  /** @type {Set<any>} */
  const sockets = new Set();
  const browsers = new Set();

  const send = (ws, msg) => {
    if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
  };
  const members = (room) => [...room.members.values()].map((m) => ({ seat: m.seat, away: !m.ws, ...(m.paused ? { p: true } : {}) }));
  const broadcast = (room, msg, exceptSeat = -1) => {
    for (const m of room.members.values()) if (m.seat !== exceptSeat) send(m.ws, msg);
  };
  /** `join` / `leave` / nối lại (`away`): phòng `cap` báo thêm trần hiện tại cho máy v7 (máy cũ vào / rời làm đổi); còn lại đúng từng byte như cũ. */
  const memberNews = (room, t, seat, exceptSeat = -1, extra = {}) => {
    for (const m of room.members.values()) if (m.seat !== exceptSeat) send(m.ws, { t, seat, ...extra, ...(room.byCap && m.v >= PROTOCOL_P6 ? { max: capOf(room) } : {}) });
  };
  const joinedMsg = (room, seat, token, ver) => ({
    t: 'joined',
    v: ver,
    code: room.code,
    seat,
    token,
    host: room.hostSeat,
    members: members(room),
    locked: room.locked,
    ...(ver >= 4 && room.locked && room.party ? { party: [...room.party] } : {}),
    max: capOf(room),
    // Chỉ phòng tạo bằng `cap`, chỉ máy v7: máy cũ nhận tin y như trước.
    ...(room.byCap && ver >= PROTOCOL_P6 ? { cap: room.max } : {}),
  });
  /** Trạng thái đoán mật khẩu của một địa chỉ ở một phòng (chỉ RAM). */
  const pinEntry = (room, ip) => {
    let e = room.pinTries.get(ip);
    if (!e) room.pinTries.set(ip, (e = { fails: 0, until: 0 }));
    return e;
  };
  const pinMatches = (room, pin) => {
    if (typeof pin !== 'string' || !/^[0-9]{4}$/.test(pin)) return false;
    return timingSafeEqual(Buffer.from(pin), Buffer.from(room.pin));
  };

  // -------------------------------------------------------------------------------------------- Phòng

  function closeRoom(room, why) {
    if (!rooms.delete(room.code)) return;
    room.closed = true;
    if (internet) recentCodes.set(room.code, now());
    clearTimeout(room.pauseTimer);
    clearTimeout(room.yieldTimer);
    scheduleList();
    for (const m of room.members.values()) {
      clearTimeout(m.timer);
      if (m.ws) {
        m.ws.ctx.room = null;
        send(m.ws, { t: 'closed', why });
        m.ws.close(1000, why);
      }
    }
    room.members.clear();
  }

  function dropMember(room, seat, transfer = false) {
    const m = room.members.get(seat);
    if (!m) return;
    clearTimeout(m.timer);
    // PD-1047 b: chủ được trả quyền lúc đang vắng mà hết 150 s vẫn chưa về: không còn ai chạy được ván.
    if (room.held === seat) {
      broadcast(room, { t: 'hostLeft' });
      closeRoom(room, 'host');
      return;
    }
    noteGone(room, m);
    room.members.delete(seat);
    room.queue = room.queue.filter((s) => s !== seat);
    // K-260101-498: đội trưởng đi mà không còn ai nối, nhưng còn bạn đang đứt chưa nhận kết quả → giữ phòng không chủ tới hết hạn của bạn đó.
    if (seat === room.hostSeat && ![...room.members.values()].some((x) => x.ws) && endOwed(room, now(), o.graceMs)) {
      room.orphan = true;
      if (room.party) room.party.delete(seat);
      scheduleList();
      return;
    }
    // IN-57: đội trưởng hết ân hạn mà còn bạn đang nối → chuyển quyền (như bấm rời), đội không giải tán; hết người mới đóng phòng.
    if (seat === room.hostSeat && !transfer && ![...room.members.values()].some((x) => x.ws)) {
      // Không còn ai nối: host đi là hết phòng; các bạn còn lại được báo rồi phòng đóng.
      broadcast(room, { t: 'hostLeft' });
      closeRoom(room, 'host');
      return;
    }
    if (seat === room.hostSeat) {
      // Host bấm rời (bye): như rớt mạng — chuyển quyền cho bạn còn nối (client dựng lại như `lan_host_transfer`);
      // không còn ai nối thì `pickHost` báo hostLeft + đóng phòng. Cả phòng sảnh lẫn phòng đang chơi.
      memberNews(room, 'leave', seat);
      if (room.party) room.party.delete(seat);
      room.declined = new Set([seat]);
      room.owner = null;
      if (!pickHost(room)) return;
      if (room.members.size === 0) closeRoom(room, 'empty');
      scheduleList();
      return;
    }
    memberNews(room, 'leave', seat);
    if (room.party) room.party.delete(seat);
    if (room.members.size === 0) closeRoom(room, 'empty');
    scheduleList();
  }

  function detach(ws) {
    const c = ws.ctx;
    const room = c.room;
    if (!room) return;
    c.room = null;
    const m = room.members.get(c.seat);
    if (!m || m.ws !== ws) return; // đã bị kết nối mới thay thế (rejoin)
    m.ws = null;
    if (room.closed) return;
    noteGone(room, m);
    // Giữ chỗ trong thời gian ân hạn; báo "đang mất sóng" cho các bạn.
    broadcast(room, { t: 'away', seat: m.seat, on: true });
    m.lostAt = now();
    if (room.idleSince === null && ![...room.members.values()].some((x) => x.ws)) room.idleSince = now();
    // C9 (PD-927): ván một ghế mà phòng chỉ còn đúng bé đó: không có ai để chuyển quyền, giữ phòng đủ `graceMs` (150 s).
    const alone = room.solo && room.members.size === 1;
    // Chủ phòng đang tạm nghỉ (ẩn trang, iOS đóng băng rồi cắt socket): KHÔNG chuyển quyền — cả đội đang chờ đúng máy này; hạn là `pauseTimer`.
    if (room.locked && m.seat === room.hostSeat && o.hostGraceMs < o.graceMs && !m.paused && !alone) m.timer = setTimeout(() => migrateHost(room, m.seat), o.hostGraceMs);
    else m.timer = setTimeout(() => dropMember(room, m.seat), o.graceMs);
    m.timer.unref?.();
  }

  /** Chọn chủ phòng mới: bạn còn nối, chưa từ chối, đang trong ván trước (K-876: bé đang chờ không có ván để chạy), rồi chỗ nhỏ nhất. Không còn ai → báo hostLeft + đóng phòng ("đội nghỉ"). */
  function pickHost(room, back = null) {
    const waits = (x) => (room.locked && room.party && !room.party.has(x.seat) ? 1 : 0);
    const next = [...room.members.values()].filter((x) => x.ws && !room.declined.has(x.seat)).sort((a, b) => waits(a) - waits(b) || a.seat - b.seat)[0] ?? back;
    if (!next) {
      broadcast(room, { t: 'hostLeft' });
      closeRoom(room, 'host');
      return false;
    }
    // PD-541: chủ cũ (nếu còn trong phòng) thành bé thường xếp cuối hàng; chủ mới ra khỏi hàng.
    room.queue = [...room.queue.filter((s) => s !== next.seat && s !== room.hostSeat), ...(room.members.has(room.hostSeat) && room.hostSeat !== next.seat ? [room.hostSeat] : [])];
    room.hostSeat = next.seat;
    broadcast(room, { t: 'host', seat: next.seat });
    return true;
  }

  /** Chủ phòng rớt giữa ván quá `hostGraceMs`: bạn còn nối có chỗ nhỏ nhất làm chủ phòng; không còn ai nối → đóng phòng như cũ. */
  function migrateHost(room, oldSeat) {
    const old = room.members.get(oldSeat);
    if (!old || old.ws || room.closed || room.hostSeat !== oldSeat) return;
    // R-3 (PD-927) + PD-1041: ván một ghế, hoặc ván «Giữ Cổng» mấy ghế cũng vậy, mà lúc hết hạn chờ không còn bạn nào đang nối: không có ai để chuyển quyền, giữ đủ `graceMs`.
    if ((room.solo || room.hold) && ![...room.members.values()].some((x) => x.ws)) {
      old.timer = setTimeout(() => dropMember(room, oldSeat), Math.max(0, o.graceMs - (now() - (old.lostAt ?? now()))));
      old.timer.unref?.();
      return;
    }
    room.declined = new Set([oldSeat]);
    room.owner = oldSeat;
    if (!pickHost(room)) return;
    // Chủ phòng cũ giờ là thành viên thường: vẫn giữ chỗ (token cũ) tới hết ân hạn tính từ lúc rớt.
    const left = Math.max(0, o.graceMs - (now() - (old.lostAt ?? now())));
    old.timer = setTimeout(() => dropMember(room, oldSeat), left);
    old.timer.unref?.();
  }

  /** Chủ ván một ghế đang tạm nghỉ nhường chủ cho bạn đang nối; không có ai thì giữ nguyên (hạn là `pauseTimer`). */
  function yieldHost(room, seat) {
    const h = room.members.get(seat);
    if (room.closed || !h?.paused || !room.solo || room.hostSeat !== seat) return;
    if (![...room.members.values()].some((x) => x.seat !== seat && x.ws)) return;
    clearTimeout(room.pauseTimer);
    room.pauseTimer = null;
    room.declined = new Set([seat]);
    room.owner = null;
    pickHost(room);
  }

  function attach(ws, room, seat) {
    const m = room.members.get(seat);
    ws.ctx.room = room;
    ws.ctx.seat = seat;
    ws.ctx.browse = false;
    m.ws = ws;
    clearTimeout(m.timer);
    if (room.held === seat) room.held = null;
  }

  /** Phòng quá tuổi (internet): không nhận bé mới. */
  const expired = (room) => internet && now() - room.createdAt >= o.roomMaxMs;

  // -------------------------------------------------------------------------------------------- Địa chỉ mạng (internet)

  function ipEntry(ip) {
    let e = perIp.get(ip);
    if (!e) perIp.set(ip, (e = { conns: 0, fails: 0, lockUntil: 0, opens: [], at: now() }));
    e.at = now();
    return e;
  }
  /** Còn khoá? Trả số giây còn lại (≥ 1) hoặc 0. */
  function lockedSeconds(ip) {
    const e = perIp.get(ip);
    if (!e || e.lockUntil <= now()) return 0;
    return Math.max(1, Math.ceil((e.lockUntil - now()) / 1000));
  }
  function guessFailed(ip) {
    const e = ipEntry(ip);
    if (e.lockUntil > 0 && e.lockUntil <= now()) {
      e.lockUntil = 0;
      e.fails = 0;
    }
    if (++e.fails >= o.lockFails) {
      e.lockUntil = now() + o.lockMs;
      e.fails = 0;
    }
  }
  function guessOk(ip) {
    const e = perIp.get(ip);
    if (e) e.fails = 0;
  }

  // -------------------------------------------------------------------------------------------- Tin sảnh

  function handleLobby(ws, msg) {
    const c = ws.ctx;
    if (++c.tries > o.maxJoinTries) {
      send(ws, { t: 'err', c: 'tries' });
      ws.close(1008, 'tries');
      return;
    }
    // Khác bản giao thức: máy bản cũ (không gửi `v`) nhận `bad` (mã nó hiểu), máy bản khác nhận `ver` → "cần cập nhật". Không vào phòng.
    if (!versionOk(msg.v)) return send(ws, { t: 'err', c: msg.v === undefined ? 'bad' : 'ver' });
    c.v = msg.v;
    if (msg.t === 'create') {
      if (rooms.size >= o.maxRooms) return send(ws, { t: 'err', c: 'busy' });
      const code = newCode(rooms, { len: o.codeLen, recent: recentCodes, now, cooldownMs: internet ? o.codeCooldownMs : 0 });
      if (!code) return send(ws, { t: 'err', c: 'busy' });
      // TECH-101: `cap` 3..6 = mọi vùng cùng trần; `max: 6` (0.9.x `?party6`) giữ luật cũ (chỉ làng tới 6).
      const asked = c.v >= PROTOCOL_P6 && Number.isInteger(msg.cap) && msg.cap >= MAX_MEMBERS && msg.cap <= ROOM_MAX_P6 ? msg.cap : null;
      const max = Math.min(capMax, asked ?? (c.v >= PROTOCOL_P6 && msg.max === ROOM_MAX_P6 ? ROOM_MAX_P6 : MAX_MEMBERS));
      const big = asked !== null && max > MAX_MEMBERS;
      const room = {
        code,
        members: new Map(),
        hostSeat: 0,
        hostHero: null,
        /** ROOM-LOCK-01: mật khẩu 4 số (chỉ RAM, không log, không ghi đĩa); null = phòng Mở. */
        pin: typeof msg.pin === 'string' && /^[0-9]{4}$/.test(msg.pin) ? msg.pin : null,
        pinTries: new Map(),
        locked: false,
        party: null,
        /** C9 (TECH-102, PD-927): ván được khoá với đúng MỘT ghế (một bé chơi một mình). */
        solo: false,
        /** Hàng chờ xoay vòng chọn bé vào ván khi phòng > 3 bé (PD-541): chỗ bé thường, đầu hàng vào trước. Chỉ RAM, không gửi đi. */
        queue: [],
        region: null,
        /** Sức chứa phòng xin lúc tạo (đã kẹp `capMax`); > 3 chỉ cho chủ phòng v7. */
        max,
        /** Phòng tạo bằng `cap`. */
        byCap: asked !== null,
        closed: false,
        declined: null,
        /** PD-1047: chủ vừa mất quyền vì rớt mạng, để trả lại khi không bạn nào dựng được ván. */
        owner: null,
        /** PD-1047: chủ vắng mặt vừa được trả quyền; hết hạn mà chưa về thì đóng phòng. */
        held: null,
        createdAt: now(),
        idleSince: null,
        bucket: big ? new Bucket(o.capRateBurst, o.capRateRefill, now) : new Bucket(o.rateBurst, o.rateRefill, now),
      };
      const token = randomBytes(8).toString('hex');
      room.members.set(0, { seat: 0, token, ws: null, timer: null, v: c.v });
      rooms.set(code, room);
      attach(ws, room, 0);
      scheduleList();
      send(ws, { t: 'created', v: msg.v, code, seat: 0, token, max: room.max, ...(room.byCap ? { cap: room.max } : {}) });
      return;
    }
    // join / rejoin: ở internet, bị khoá theo địa chỉ thì từ chối NGAY, không tra mã (không lộ phòng có hay không; mã đúng cũng từ chối).
    if (internet) {
      const s = lockedSeconds(c.ip);
      if (s > 0) return send(ws, { t: 'err', c: 'wait', s });
    }
    const code = typeof msg.code === 'string' && new RegExp(`^[0-9]{${o.codeLen}}$`).test(msg.code) ? msg.code : null;
    if (!code) return send(ws, { t: 'err', c: 'bad' });
    const room = rooms.get(code);
    if (!room) {
      if (internet) guessFailed(c.ip);
      return send(ws, { t: 'err', c: 'nocode' });
    }
    if (msg.t === 'rejoin') {
      const seat = msg.seat;
      const m = isSeat(seat) ? room.members.get(seat) : undefined;
      if (!m || typeof msg.token !== 'string' || m.token !== msg.token) {
        if (internet) guessFailed(c.ip);
        return send(ws, { t: 'err', c: 'nocode' });
      }
      if (internet) guessOk(c.ip);
      // T1b (soát A-1): chỗ đã giữ nhưng nối lại bằng bản < v7 khi phòng có ghế 4–6: máy đó không parse được ghế ≥ 3 và lần khoá sau sẽ cắt ảnh của các bé cuối. Không phải đoán mã sai.
      if (c.v < PROTOCOL_P6 && [...room.members.keys()].some((s) => s >= MAX_MEMBERS)) return send(ws, { t: 'err', c: 'full' });
      const old = m.ws;
      if (old) {
        // Hai máy cùng một chỗ: máy mới thắng, máy cũ được báo "đã vào từ máy khác".
        old.ctx.room = null;
        send(old, { t: 'closed', why: 'other' });
        old.close(1000, 'other');
      }
      m.v = c.v;
      attach(ws, room, seat);
      send(ws, joinedMsg(room, seat, m.token, c.v));
      // K-260101-498: kết quả gửi bù đi ngay sau `joined` (lúc `host` còn là người đã phát nó), rồi mới chọn chủ mới.
      const owed = endReplay(room, m, now(), o.graceMs);
      if (owed) send(ws, owed);
      if (room.orphan) {
        room.orphan = false;
        room.declined = new Set([room.hostSeat]);
        pickHost(room);
      }
      // T1b (soát A-2): bản khác nối lại làm trần đổi → báo như `join` / `leave`.
      memberNews(room, 'away', seat, seat, { on: false });
      return;
    }
    // join
    if (internet) guessOk(c.ip);
    // Phòng quá 3 giờ: không nhận bé mới, nói trung tính như mã sai/đã đóng.
    if (expired(room) || room.orphan) return send(ws, { t: 'err', c: 'nocode' });
    // Phòng Khoá (ROOM-LOCK-01): cần đúng mật khẩu. Máy cũ không gửi `pin` → `bad`; gửi rỗng = "cần mật khẩu" (không tính lần sai);
    // sai `pinFails` lần liên tiếp (theo địa chỉ + phòng) → `wait` `pinLockMs`.
    if (room.pin) {
      const pe = pinEntry(room, c.ip);
      if (pe.until > now()) return send(ws, { t: 'err', c: 'wait', s: Math.max(1, Math.ceil((pe.until - now()) / 1000)) });
      if (msg.pin === undefined) return send(ws, { t: 'err', c: 'bad' });
      if (msg.pin === '') return send(ws, { t: 'err', c: 'pin' });
      if (!pinMatches(room, msg.pin)) {
        if (++pe.fails >= o.pinFails) {
          pe.fails = 0;
          pe.until = now() + o.pinLockMs;
          return send(ws, { t: 'err', c: 'wait', s: Math.ceil(o.pinLockMs / 1000) });
        }
        return send(ws, { t: 'err', c: 'pin' });
      }
      room.pinTries.delete(c.ip);
    }
    // Phòng đang chơi (khoá): v4 vào ở dạng CHỜ (`joined.locked = true`, không thuộc `party`); v3 như cũ → `started`.
    if (room.locked && c.v < PROTOCOL_FEATURES) return send(ws, { t: 'err', c: 'started' });
    // Sức chứa SAU khi bạn này vào: máy < v7 vào thì phòng khoá ở 3, và chỉ vào được khi chưa ai ngồi ghế ≥ 3 (máy cũ không parse được ghế 3–5).
    const cap = c.v >= PROTOCOL_P6 ? capOf(room) : MAX_MEMBERS;
    if (c.v < PROTOCOL_P6 && [...room.members.keys()].some((s) => s >= MAX_MEMBERS)) return send(ws, { t: 'err', c: 'full' });
    let seat = 0;
    while (seat < cap && room.members.has(seat)) seat++;
    if (seat >= cap) return send(ws, { t: 'err', c: 'full' });
    const token = randomBytes(8).toString('hex');
    room.members.set(seat, { seat, token, ws: null, timer: null, v: c.v });
    room.queue.push(seat);
    attach(ws, room, seat);
    send(ws, joinedMsg(room, seat, token, c.v));
    memberNews(room, 'join', seat, seat);
    scheduleList();
  }

  /** `to:'*'` (hoặc bỏ trống) khi phòng khoá = chỉ trong nhóm chơi (snap không tới bé đang chờ). `to:'all'` = mọi người trong phòng. */
  function route(room, seat, msg, out, v) {
    if (msg.to === 'all' && v < PROTOCOL_FEATURES) return; // v3 không có 'all'
    const to = msg.to;
    if (to === '*' || to === undefined || to === 'all') {
      const onlyParty = to !== 'all' && room.locked && room.party;
      for (const m of room.members.values()) {
        if (m.seat === seat || m.ws?.readyState !== 1) continue;
        if (onlyParty && !room.party.has(m.seat)) continue;
        m.ws.send(out);
      }
    } else if (isSeat(to) && to !== seat) {
      const m = room.members.get(to);
      if (m?.ws?.readyState === 1) m.ws.send(out);
    }
  }

  function handleRoom(ws, msg, room) {
    const seat = ws.ctx.seat;
    switch (msg.t) {
      case 'm': {
        if (!room.bucket.take()) return send(ws, { t: 'err', c: 'rate' });
        if (msg.d === undefined) return;
        const me = room.members.get(seat);
        if (me) noteApp(room, me, seat === room.hostSeat, msg.d, now());
        if (seat === room.hostSeat && msg.d?.k === 'hello') {
          // Chỉ để hiện thẻ phòng (LAN + Internet): lấy biểu tượng nghề + tên nhân vật (cắt ngắn) của host; không lưu/ghi gì thêm.
          const h = msg.d.hero;
          const cls = typeof h?.cls === 'string' ? h.cls.slice(0, 24) : '';
          if (cls) {
            room.hostHero = { cls, g: h.g === 'f' ? 'f' : 'm', ...(typeof h.n === 'string' && h.n ? { n: h.n.slice(0, 12) } : {}), lv: Number.isInteger(h.lv) ? h.lv : 1, ...(['bo', 'sua', 'kem'].includes(h.lk) ? { lk: h.lk } : {}) };
            scheduleList();
          }
        }
        route(room, seat, msg, JSON.stringify({ t: 'm', from: seat, d: msg.d }), ws.ctx.v);
        return;
      }
      case 'pause': {
        // Ẩn trang / quay lại. Chủ phòng giữa ván tạm nghỉ → cả đội chờ; quá `graceMs` kể từ lúc nghỉ → "đội nghỉ" (đóng phòng).
        const m = room.members.get(seat);
        const on = msg.on === true;
        if (!m || !!m.paused === on) return;
        m.paused = on;
        broadcast(room, { t: 'pause', seat, on }, seat);
        if (seat !== room.hostSeat) return;
        clearTimeout(room.pauseTimer);
        clearTimeout(room.yieldTimer);
        room.pauseTimer = null;
        // PD-944 (AC-102-8-1): «Giữ Cổng» một ghế có bạn đang chờ: chủ khoá máy quá `hostGraceMs` thì bạn lên chủ, như khi mất mạng.
        if (on && room.locked && room.solo && room.hold && o.hostGraceMs < o.graceMs) {
          room.yieldTimer = setTimeout(() => yieldHost(room, seat), o.hostGraceMs);
          room.yieldTimer.unref?.();
        }
        if (on && room.locked) {
          room.pauseTimer = setTimeout(() => {
            const h = room.members.get(room.hostSeat);
            if (room.closed || !h?.paused) return;
            broadcast(room, { t: 'hostLeft' });
            closeRoom(room, 'host');
          }, o.graceMs);
          room.pauseTimer.unref?.();
        }
        return;
      }
      case 'decline':
        // Chủ phòng vừa được chọn không dựng lại được ván → chọn bạn kế tiếp.
        if (seat === room.hostSeat && room.locked && room.declined) {
          room.declined.add(seat);
          // PD-1047 b: «Giữ Cổng», không còn ai nhận được ván mà chủ cũ còn trong hạn → trả quyền (hạn 150 s tính từ lúc rớt vẫn chạy).
          const back = room.hold ? room.members.get(room.owner) : undefined;
          if (back) room.declined.delete(back.seat); // chủ cũ mà cũng từ chối thì đóng như thường
          pickHost(room, back);
          if (back && room.hostSeat === back.seat) {
            room.owner = null;
            if (!back.ws) room.held = back.seat;
          }
        }
        return;
      case 'lock':
        if (seat === room.hostSeat) {
          const on = !!msg.on;
          const wasLocked = room.locked;
          room.locked = on;
          if (on) room.end = null; // ván mới: bỏ kết quả ván trước
          // Theo nhóm máy gửi, không theo nhóm sau khi lọc / bạn rời: ván thường luôn khoá ≥ 2 ghế nên không đổi luật.
          room.solo = on && Array.isArray(msg.party) && msg.party.length === 1;
          room.hold = on && msg.hold === true;
          if (on) {
            // Nhóm chơi: `party` (chỗ hợp lệ, đang có trong phòng); không gửi thì mặc định = mọi người đang có mặt lúc khoá.
            const given = ws.ctx.v >= PROTOCOL_FEATURES && Array.isArray(msg.party) ? msg.party.filter((s) => isSeat(s) && room.members.has(s)) : [...room.members.keys()];
            // Ván chiến đấu tối đa 3 bé (PD-538, đường A): chủ phòng luôn trong ván, rồi bé đầu hàng chờ (PD-541); bạn thừa ở lại chờ ⏳.
            const uniq = [...new Set(given)];
            const rest = uniq.filter((s) => s !== seat);
            const ordered = [...room.queue.filter((s) => rest.includes(s)), ...rest.filter((s) => !room.queue.includes(s))];
            // Phòng `cap`: mọi vùng cùng trần (PD-887). Phòng `max: 6` cũ: chỉ làng chung (K-251229-366).
            const region = typeof msg.r === 'string' && /^[\w-]{1,24}$/.test(msg.r) ? msg.r : null;
            const cap = room.byCap || region === VILLAGE_REGION ? capOf(room) : MAX_MEMBERS;
            const chosen = uniq.length <= cap ? uniq : [...(uniq.includes(seat) ? [seat] : []), ...ordered].slice(0, cap);
            room.party = new Set(chosen);
            // Ván mới (không phải khoá lại giữa ván) ở phòng > 3 bé: các bé thường vừa vào ván xuống cuối hàng (làng chung không xoay).
            if (!wasLocked && room.members.size > MAX_MEMBERS && cap === MAX_MEMBERS) {
              const moved = ordered.filter((s) => chosen.includes(s));
              room.queue = [...room.queue.filter((s) => !moved.includes(s)), ...moved];
            }
            // Tùy chọn (PARTY-MAP-01): bản đồ của ván, hiện trên thẻ phòng LAN. Sai dạng → bỏ qua, không lỗi.
            room.region = region;
          } else {
            room.party = null;
            room.region = null;
            // Ván kết thúc ở phòng đã quá 3 giờ → đóng.
            if (expired(room)) {
              closeRoom(room, 'time');
              return;
            }
          }
          scheduleList();
        }
        return;
      case 'bye': {
        // Rời phòng chủ động: không chờ ân hạn.
        ws.ctx.room = null;
        const m = room.members.get(seat);
        if (m) m.ws = null;
        dropMember(room, seat, true);
        ws.close(1000, 'bye');
        return;
      }
      case 'kick': {
        // Chỉ chủ phòng; không tự đá mình. Bạn bị mời ra nhận `closed` why 'kick' rồi bị ngắt; cả phòng nhận `leave`.
        const t = isSeat(msg.seat) ? room.members.get(msg.seat) : undefined;
        if (seat !== room.hostSeat || !t || t.seat === seat) return;
        const tws = t.ws;
        if (tws) {
          tws.ctx.room = null;
          t.ws = null;
          send(tws, { t: 'closed', why: 'kick' });
        }
        dropMember(room, t.seat, true);
        tws?.close(1000, 'kick');
        return;
      }
      default:
        return send(ws, { t: 'err', c: 'bad' });
    }
  }

  // -------------------------------------------------------------------------------------------- Danh sách phòng (LAN)

  /**
   * Danh sách phòng đang ở sảnh (chưa bắt đầu). Đầy phòng vẫn hiện (mờ); phòng đã khóa/bắt đầu thì biến mất.
   * ROOM-LOCK-01: Internet cũng có danh sách (tối đa `listMax` thẻ, phòng còn chỗ lên trước); thẻ phòng Khoá có `lk:true`, không bao giờ kèm mật khẩu.
   */
  function roomList(wide = true) {
    // Phòng khoá vẫn hiện nếu chủ phòng (v4+) báo bản đồ (`lock.r`): thẻ có `r` + `p:true` để sảnh thấy ai đang ở bản đồ nào.
    const all = [...rooms.values()]
      .filter((r) => !r.closed && !r.orphan && (!r.locked || r.region))
      .map((r) => ({
        code: r.code,
        host: r.hostHero,
        // Máy < v7 (không báo `v` ở `list`) không parse được n > 3: cắt n, max = 3, đầy khi ≥ 3 bé hoặc đã có ghế ≥ 3.
        n: wide ? r.members.size : Math.min(r.members.size, MAX_MEMBERS),
        max: wide ? capOf(r) : MAX_MEMBERS,
        full: wide ? r.members.size >= capOf(r) : r.members.size >= MAX_MEMBERS || [...r.members.keys()].some((s) => s >= MAX_MEMBERS),
        ...(r.pin ? { lk: true } : {}),
        ...(r.region ? { r: r.region, p: !!r.locked } : {}),
      }))
      .sort((a, b) => (internet && a.full !== b.full ? (a.full ? 1 : -1) : a.code < b.code ? -1 : 1));
    return internet ? all.slice(0, o.listMax) : all;
  }
  let lastList = '';
  let listTimer = null;
  const listText = (wide) => JSON.stringify({ t: 'rooms', rooms: roomList(wide) });
  function pushList(force = false, only = null) {
    if (only) return only.readyState === 1 && only.send(listText(only.ctx.v >= PROTOCOL_P6));
    const narrow = listText(false);
    const wide = listText(true);
    if (!force && narrow + wide === lastList) return;
    lastList = narrow + wide;
    for (const ws of browsers) if (ws.readyState === 1 && !ws.ctx.room) ws.send(ws.ctx.v >= PROTOCOL_P6 ? wide : narrow);
  }
  function scheduleList() {
    if (listTimer) return;
    listTimer = setTimeout(() => {
      listTimer = null;
      pushList();
    }, o.listDebounceMs);
    listTimer.unref?.();
  }

  // -------------------------------------------------------------------------------------------- Kết nối

  /**
   * Nhận một WebSocket đã nâng cấp. `info.ip` = địa chỉ mạng (chỉ dùng ở internet, không ghi log).
   * Trả false nếu bị từ chối (quá số kết nối / tốc độ mở kết nối theo địa chỉ): đã gửi `busy` và đóng 1008.
   */
  function accept(ws, info = {}) {
    const ip = info.ip ?? '';
    ws.ctx = { v: 0, room: null, seat: -1, alive: true, tries: 0, browse: false, ip, counted: false, bucket: new Bucket(20, 10, now) };
    if (internet) {
      const e = ipEntry(ip);
      const t = now();
      e.opens = e.opens.filter((x) => t - x < 60_000);
      if (e.conns >= o.maxConnsPerIp || e.opens.length >= o.connsPerMin) {
        send(ws, { t: 'err', c: 'busy' });
        ws.close(1008, 'busy');
        return false;
      }
      e.opens.push(t);
      e.conns++;
      ws.ctx.counted = true;
    }
    sockets.add(ws);
    ws.on('pong', () => (ws.ctx.alive = true));
    ws.on('message', (data, isBinary) => {
      if (isBinary) return send(ws, { t: 'err', c: 'bad' });
      let msg;
      try {
        msg = JSON.parse(data.toString());
      } catch {
        return send(ws, { t: 'err', c: 'bad' });
      }
      if (!msg || typeof msg !== 'object' || typeof msg.t !== 'string') return send(ws, { t: 'err', c: 'bad' });
      if (msg.t === 'ping') return send(ws, { t: 'pong', c: msg.c, s: now() });
      const room = ws.ctx.room;
      if (room) return handleRoom(ws, msg, room);
      if (!ws.ctx.bucket.take()) return; // chưa vào phòng: giới hạn nhẹ để không bị dội tin
      if (msg.t === 'list') {
        ws.ctx.v = Number.isInteger(msg.v) ? msg.v : 0;
        ws.ctx.browse = true;
        browsers.add(ws);
        return pushList(false, ws);
      }
      if (msg.t === 'create' || msg.t === 'join' || msg.t === 'rejoin') return handleLobby(ws, msg);
      send(ws, { t: 'err', c: 'bad' });
    });
    ws.on('close', () => {
      sockets.delete(ws);
      browsers.delete(ws);
      if (ws.ctx.counted) {
        const e = perIp.get(ws.ctx.ip);
        if (e) e.conns = Math.max(0, e.conns - 1);
      }
      detach(ws);
    });
    ws.on('error', () => ws.terminate());
    return true;
  }

  // -------------------------------------------------------------------------------------------- Dọn hạn + nhịp tim

  /** Dọn theo đồng hồ `now`: phòng không ai nối quá `idleMs`, phòng quá 3 giờ ở sảnh, mã hết cooldown, mục địa chỉ cũ. Chỉ internet. */
  function sweep() {
    if (!internet) return;
    const t = now();
    for (const room of [...rooms.values()]) {
      const anyone = [...room.members.values()].some((m) => m.ws);
      if (anyone) room.idleSince = null;
      else if (room.idleSince === null) room.idleSince = t;
      if (room.idleSince !== null && t - room.idleSince >= o.idleMs) closeRoom(room, 'idle');
      else if (!room.locked && t - room.createdAt >= o.roomMaxMs) closeRoom(room, 'time');
    }
    for (const [code, at] of recentCodes) if (t - at >= o.codeCooldownMs) recentCodes.delete(code);
    for (const [ip, e] of perIp) if (e.conns === 0 && e.lockUntil <= t && t - e.at >= o.ipIdleMs) perIp.delete(ip);
  }

  // Nhịp tim: socket không trả pong trong một chu kỳ → ngắt (rồi vào ân hạn giữ chỗ).
  const beat = setInterval(() => {
    for (const ws of sockets) {
      if (!ws.ctx.alive) {
        ws.terminate();
        continue;
      }
      ws.ctx.alive = false;
      ws.ping();
    }
  }, o.heartbeatMs);
  beat.unref?.();
  const sweeper = internet ? setInterval(sweep, o.sweepMs) : null;
  sweeper?.unref?.();

  return {
    mode,
    rooms,
    options: o,
    accept,
    sweep,
    /** Chỉ số đếm (không có địa chỉ/mã): dùng cho log 5 phút một lần. */
    stats: () => ({ rooms: rooms.size, conns: sockets.size, locks: [...perIp.values()].filter((e) => e.lockUntil > now()).length }),
    originAllowed: (origin) => originAllowed(mode, origin, o.allowedOrigins),
    clientIp: (req) => clientIp(mode, req),
    close() {
      clearInterval(beat);
      if (sweeper) clearInterval(sweeper);
      clearTimeout(listTimer);
      for (const r of [...rooms.values()]) closeRoom(r, 'server');
      for (const ws of sockets) ws.terminate();
    },
  };
}

function stripUndefined(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));
}
