#!/usr/bin/env node
// Máy chủ LAN một lệnh: phục vụ dist/ qua HTTP (như `vite preview`) + WebSocket /lan làm "relay" ghép phòng.
// Chỉ chuyển tiếp tin giữa các thành viên: KHÔNG chạy game, KHÔNG lưu gì, KHÔNG ghi nội dung tin (xem Docs/platform/MULTIPLAYER.md).
// Chạy: npm run lan [-- --port 4174 --dist dist --host-grace 15]
import { createServer } from 'node:http';
import { randomBytes, randomInt } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';

/** Bản giao thức (khớp src/net/protocol.ts). 2: chuyển quyền chủ phòng (`host`, `decline`). 3: `pause` (ẩn trang). Máy vào phòng phải gửi đúng `v`. */
export const PROTOCOL_VERSION = 3;
export const MAX_MEMBERS = 3;
/** Mã phòng: 4 chữ số ngẫu nhiên (1000–9999), không trùng phòng đang mở, không dễ đoán (xem isGuessable). */
export const CODE_LEN = 4;

const DEFAULTS = {
  port: 4174,
  host: '0.0.0.0',
  dist: 'dist',
  /** Thời gian giữ chỗ khi một thành viên rớt mạng (điện thoại ngủ, mở lại PWA, Wi-Fi chập chờn) trước khi coi là rời phòng: 2,5 phút. */
  graceMs: 150_000,
  /**
   * Chủ phòng rớt GIỮA VÁN quá ngần này → chuyển quyền chủ phòng cho bạn còn nối có chỗ nhỏ nhất (tin `host`), cả đội chơi tiếp.
   * Chủ phòng cũ thành thành viên thường, chỗ vẫn giữ tới hết `graceMs` kể từ lúc rớt. Ở sảnh (chưa bắt đầu) vẫn như cũ: hết `graceMs` → đóng phòng.
   */
  hostGraceMs: 15_000,
  heartbeatMs: 10_000,
  maxPayload: 16 * 1024,
  /** Giới hạn mỗi phòng: xô token (dung lượng, tin/giây). 3 người × (input 60Hz + trạng thái 20Hz) ≈ 250/s → dư gấp 2. */
  rateBurst: 600,
  rateRefill: 500,
  maxRooms: 50,
  /** Số lần thử vào/tạo phòng tối đa trên một kết nối (chống dò mã). */
  maxJoinTries: 12,
  /** Gộp các thay đổi danh sách phòng trong khoảng này rồi mới đẩy cho các máy đang xem sảnh. */
  listDebounceMs: 40,
};

// ---------------------------------------------------------------------------------------------- HTTP tĩnh

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

/** Cùng quy tắc với public/vercel.json. */
export function cacheHeaders(urlPath) {
  const h = {
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
  };
  if (urlPath.startsWith('/build/')) h['Cache-Control'] = 'public, max-age=31536000, immutable';
  else if (urlPath === '/sw.js' || urlPath === '/manifest.webmanifest' || urlPath === '/' || urlPath === '/index.html' || urlPath.startsWith('/config/') || urlPath === '/assets/manifest.json')
    h['Cache-Control'] = 'no-cache';
  return h;
}

async function serveStatic(root, req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (urlPath.includes('\0')) {
    res.writeHead(400).end();
    return;
  }
  const rel = normalize(urlPath === '/' ? '/index.html' : urlPath);
  const file = join(root, rel);
  if (file !== root && !file.startsWith(root + sep)) {
    res.writeHead(403).end();
    return;
  }
  let st;
  try {
    st = await stat(file);
    if (st.isDirectory()) throw new Error('dir');
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404');
    return;
  }
  const headers = { ...cacheHeaders(urlPath), 'Content-Type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes' };
  // Range (Safari cần cho âm thanh/video).
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  let start = 0;
  let end = st.size - 1;
  let status = 200;
  if (m && (m[1] || m[2])) {
    if (m[1]) {
      start = Number(m[1]);
      if (m[2]) end = Math.min(end, Number(m[2]));
    } else {
      start = Math.max(0, st.size - Number(m[2]));
    }
    if (start > end || start >= st.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end();
      return;
    }
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
  }
  headers['Content-Length'] = end - start + 1;
  res.writeHead(status, headers);
  if (req.method === 'HEAD') return void res.end();
  createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
}

// ---------------------------------------------------------------------------------------------- Phòng

/** Mã quá dễ đoán/dễ gõ nhầm: cả 4 số giống nhau, dãy tăng/giảm liên tiếp (1234, 4321), lặp cặp (1212), hoặc đối xứng (1221). */
export function isGuessable(code) {
  const d = [...code].map(Number);
  if (d.every((x) => x === d[0])) return true;
  const step = d[1] - d[0];
  if ((step === 1 || step === -1) && d.every((x, i) => i === 0 || x - d[i - 1] === step)) return true;
  if (d[0] === d[2] && d[1] === d[3]) return true;
  if (d[0] === d[3] && d[1] === d[2]) return true;
  return false;
}

export function newCode(rooms) {
  for (let tries = 0; tries < 500; tries++) {
    const code = String(randomInt(1000, 10000));
    if (!isGuessable(code) && !rooms.has(code)) return code;
  }
  return null;
}

class Bucket {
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

const isSeat = (v) => Number.isInteger(v) && v >= 0 && v < MAX_MEMBERS;

/**
 * Bắt đầu máy chủ. Trả về { server, port, rooms, close() }.
 * Dùng cả trong test (port 0 = cổng ngẫu nhiên).
 */
export async function startLanServer(options = {}) {
  const o = { ...DEFAULTS, ...options };
  const root = resolve(o.dist);
  const now = o.now ?? (() => Date.now());
  /** @type {Map<string, any>} */
  const rooms = new Map();

  const server = createServer((req, res) => {
    serveStatic(root, req, res).catch(() => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: o.maxPayload, perMessageDeflate: false });

  server.on('upgrade', (req, socket, head) => {
    let path = '';
    try {
      path = new URL(req.url ?? '/', 'http://x').pathname;
    } catch {
      /* bỏ qua */
    }
    if (path !== '/lan') {
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => onConnection(ws));
  });

  const send = (ws, msg) => {
    if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
  };
  const members = (room) => [...room.members.values()].map((m) => ({ seat: m.seat, away: !m.ws, ...(m.paused ? { p: true } : {}) }));
  const broadcast = (room, msg, exceptSeat = -1) => {
    for (const m of room.members.values()) if (m.seat !== exceptSeat) send(m.ws, msg);
  };

  function closeRoom(room, why) {
    if (!rooms.delete(room.code)) return;
    room.closed = true;
    clearTimeout(room.pauseTimer);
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

  function dropMember(room, seat) {
    const m = room.members.get(seat);
    if (!m) return;
    clearTimeout(m.timer);
    room.members.delete(seat);
    if (seat === room.hostSeat) {
      // Máy chủ ván (host) chạy mô phỏng → host đi là hết ván; các bạn còn lại được báo rồi phòng đóng.
      broadcast(room, { t: 'hostLeft' });
      closeRoom(room, 'host');
      return;
    }
    broadcast(room, { t: 'leave', seat });
    if (room.members.size === 0) rooms.delete(room.code);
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
    // Giữ chỗ trong thời gian ân hạn; báo "đang mất sóng" cho các bạn.
    broadcast(room, { t: 'away', seat: m.seat, on: true });
    m.lostAt = now();
    // Chủ phòng đang tạm nghỉ (ẩn trang, iOS đóng băng rồi cắt socket): KHÔNG chuyển quyền — cả đội đang chờ đúng máy này; hạn là `pauseTimer`.
    if (room.locked && m.seat === room.hostSeat && o.hostGraceMs < o.graceMs && !m.paused) m.timer = setTimeout(() => migrateHost(room, m.seat), o.hostGraceMs);
    else m.timer = setTimeout(() => dropMember(room, m.seat), o.graceMs);
    m.timer.unref?.();
  }

  /** Chọn chủ phòng mới: bạn còn nối, chưa từ chối, chỗ nhỏ nhất. Không còn ai → báo hostLeft + đóng phòng ("đội nghỉ"). */
  function pickHost(room) {
    const next = [...room.members.values()].filter((x) => x.ws && !room.declined.has(x.seat)).sort((a, b) => a.seat - b.seat)[0];
    if (!next) {
      broadcast(room, { t: 'hostLeft' });
      closeRoom(room, 'host');
      return false;
    }
    room.hostSeat = next.seat;
    broadcast(room, { t: 'host', seat: next.seat });
    return true;
  }

  /** Chủ phòng rớt giữa ván quá `hostGraceMs`: bạn còn nối có chỗ nhỏ nhất làm chủ phòng; không còn ai nối → đóng phòng như cũ. */
  function migrateHost(room, oldSeat) {
    const old = room.members.get(oldSeat);
    if (!old || old.ws || room.closed || room.hostSeat !== oldSeat) return;
    room.declined = new Set([oldSeat]);
    if (!pickHost(room)) return;
    // Chủ phòng cũ giờ là thành viên thường: vẫn giữ chỗ (token cũ) tới hết ân hạn tính từ lúc rớt.
    const left = Math.max(0, o.graceMs - (now() - (old.lostAt ?? now())));
    old.timer = setTimeout(() => dropMember(room, oldSeat), left);
    old.timer.unref?.();
  }

  function attach(ws, room, seat) {
    const m = room.members.get(seat);
    ws.ctx.room = room;
    ws.ctx.seat = seat;
    ws.ctx.browse = false;
    m.ws = ws;
    clearTimeout(m.timer);
  }

  function handleLobby(ws, msg) {
    const c = ws.ctx;
    if (++c.tries > o.maxJoinTries) {
      send(ws, { t: 'err', c: 'tries' });
      ws.close(1008, 'tries');
      return;
    }
    // Khác bản giao thức: máy bản cũ (không gửi `v`) nhận `bad` (mã nó hiểu), máy bản khác nhận `ver` → "cần cập nhật". Không vào phòng.
    if (msg.v !== PROTOCOL_VERSION) return send(ws, { t: 'err', c: msg.v === undefined ? 'bad' : 'ver' });
    if (msg.t === 'create') {
      if (rooms.size >= o.maxRooms) return send(ws, { t: 'err', c: 'busy' });
      const code = newCode(rooms);
      if (!code) return send(ws, { t: 'err', c: 'busy' });
      const room = { code, members: new Map(), hostSeat: 0, hostHero: null, locked: false, closed: false, declined: null, bucket: new Bucket(o.rateBurst, o.rateRefill, now) };
      const token = randomBytes(8).toString('hex');
      room.members.set(0, { seat: 0, token, ws: null, timer: null });
      rooms.set(code, room);
      attach(ws, room, 0);
      scheduleList();
      send(ws, { t: 'created', v: PROTOCOL_VERSION, code, seat: 0, token, max: MAX_MEMBERS });
      return;
    }
    const code = typeof msg.code === 'string' && /^[0-9]{4}$/.test(msg.code) ? msg.code : null;
    if (!code) return send(ws, { t: 'err', c: 'bad' });
    const room = rooms.get(code);
    if (!room) return send(ws, { t: 'err', c: 'nocode' });
    if (msg.t === 'rejoin') {
      const seat = msg.seat;
      const m = isSeat(seat) ? room.members.get(seat) : undefined;
      if (!m || typeof msg.token !== 'string' || m.token !== msg.token) return send(ws, { t: 'err', c: 'nocode' });
      const old = m.ws;
      if (old) {
        // Hai máy cùng một chỗ: máy mới thắng, máy cũ được báo "đã vào từ máy khác".
        old.ctx.room = null;
        send(old, { t: 'closed', why: 'other' });
        old.close(1000, 'other');
      }
      attach(ws, room, seat);
      send(ws, { t: 'joined', v: PROTOCOL_VERSION, code, seat, token: m.token, host: room.hostSeat, members: members(room), locked: room.locked, max: MAX_MEMBERS });
      broadcast(room, { t: 'away', seat, on: false }, seat);
      return;
    }
    // join
    if (room.locked) return send(ws, { t: 'err', c: 'started' });
    let seat = 0;
    while (seat < MAX_MEMBERS && room.members.has(seat)) seat++;
    if (seat >= MAX_MEMBERS) return send(ws, { t: 'err', c: 'full' });
    const token = randomBytes(8).toString('hex');
    room.members.set(seat, { seat, token, ws: null, timer: null });
    attach(ws, room, seat);
    send(ws, { t: 'joined', v: PROTOCOL_VERSION, code, seat, token, host: room.hostSeat, members: members(room), locked: room.locked, max: MAX_MEMBERS });
    broadcast(room, { t: 'join', seat }, seat);
    scheduleList();
  }

  function handleRoom(ws, msg, room) {
    const seat = ws.ctx.seat;
    switch (msg.t) {
      case 'm': {
        if (!room.bucket.take()) return send(ws, { t: 'err', c: 'rate' });
        if (msg.d === undefined) return;
        if (seat === room.hostSeat && msg.d?.k === 'hello') {
          // Chỉ để hiện thẻ phòng: lấy biểu tượng nghề + tên nhân vật (cắt ngắn) của host; không lưu/ghi gì thêm.
          const h = msg.d.hero;
          const cls = typeof h?.cls === 'string' ? h.cls.slice(0, 24) : '';
          if (cls) {
            room.hostHero = { cls, g: h.g === 'f' ? 'f' : 'm', ...(typeof h.n === 'string' && h.n ? { n: h.n.slice(0, 12) } : {}), lv: Number.isInteger(h.lv) ? h.lv : 1 };
            scheduleList();
          }
        }
        const out = JSON.stringify({ t: 'm', from: seat, d: msg.d });
        if (msg.to === '*' || msg.to === undefined) {
          for (const m of room.members.values()) if (m.seat !== seat && m.ws?.readyState === 1) m.ws.send(out);
        } else if (isSeat(msg.to) && msg.to !== seat) {
          const m = room.members.get(msg.to);
          if (m?.ws?.readyState === 1) m.ws.send(out);
        }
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
        room.pauseTimer = null;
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
          pickHost(room);
        }
        return;
      case 'lock':
        if (seat === room.hostSeat) {
          room.locked = !!msg.on;
          scheduleList();
        }
        return;
      case 'bye': {
        // Rời phòng chủ động: không chờ ân hạn.
        ws.ctx.room = null;
        const m = room.members.get(seat);
        if (m) m.ws = null;
        dropMember(room, seat);
        ws.close(1000, 'bye');
        return;
      }
      default:
        return send(ws, { t: 'err', c: 'bad' });
    }
  }

  /** Danh sách phòng đang ở sảnh (chưa bắt đầu). Đầy phòng vẫn hiện (mờ); phòng đã khóa/bắt đầu thì biến mất. */
  function roomList() {
    return [...rooms.values()]
      .filter((r) => !r.locked && !r.closed)
      .map((r) => ({ code: r.code, host: r.hostHero, n: r.members.size, max: MAX_MEMBERS, full: r.members.size >= MAX_MEMBERS }))
      .sort((a, b) => (a.code < b.code ? -1 : 1));
  }
  const browsers = new Set();
  let lastList = '';
  let listTimer = null;
  function pushList(force = false, only = null) {
    const text = JSON.stringify({ t: 'rooms', rooms: roomList() });
    if (only) return only.readyState === 1 && only.send(text);
    if (!force && text === lastList) return;
    lastList = text;
    for (const ws of browsers) if (ws.readyState === 1 && !ws.ctx.room) ws.send(text);
  }
  function scheduleList() {
    if (listTimer) return;
    listTimer = setTimeout(() => {
      listTimer = null;
      pushList();
    }, o.listDebounceMs);
    listTimer.unref?.();
  }

  function onConnection(ws) {
    ws.ctx = { room: null, seat: -1, alive: true, tries: 0, browse: false, bucket: new Bucket(20, 10, now) };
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
        ws.ctx.browse = true;
        browsers.add(ws);
        return pushList(false, ws);
      }
      if (msg.t === 'create' || msg.t === 'join' || msg.t === 'rejoin') return handleLobby(ws, msg);
      send(ws, { t: 'err', c: 'bad' });
    });
    ws.on('close', () => {
      browsers.delete(ws);
      detach(ws);
    });
    ws.on('error', () => ws.terminate());
  }

  // Nhịp tim: socket không trả pong trong một chu kỳ → ngắt (rồi vào ân hạn giữ chỗ).
  const beat = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.ctx.alive) {
        ws.terminate();
        continue;
      }
      ws.ctx.alive = false;
      ws.ping();
    }
  }, o.heartbeatMs);
  beat.unref?.();

  await new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(o.port, o.host, ok);
  });
  const port = server.address().port;

  return {
    server,
    port,
    rooms,
    close: () =>
      new Promise((ok) => {
        clearInterval(beat);
        clearTimeout(listTimer);
        for (const r of [...rooms.values()]) closeRoom(r, 'server');
        for (const ws of wss.clients) ws.terminate();
        server.closeAllConnections?.();
        server.close(() => ok());
      }),
  };
}

/** Địa chỉ IPv4 trong mạng LAN của máy này. */
export function lanAddresses() {
  const out = [];
  for (const [name, list] of Object.entries(networkInterfaces())) {
    for (const a of list ?? []) if (a.family === 'IPv4' && !a.internal) out.push({ name, address: a.address });
  }
  return out;
}

// ---------------------------------------------------------------------------------------------- CLI

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const eq = a.indexOf('=');
    const key = (eq > 0 ? a.slice(0, eq) : a).replace(/^--/, '');
    const val = eq > 0 ? a.slice(eq + 1) : argv[++i];
    if (key === 'port') out.port = Number(val);
    else if (key === 'dist') out.dist = val;
    else if (key === 'host') out.host = val;
    else if (key === 'host-grace') out.hostGraceMs = Math.round(Number(val) * 1000);
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = parseArgs(process.argv.slice(2));
  const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
  const dist = resolve(args.dist ?? join(root, 'dist'));
  try {
    await stat(join(dist, 'index.html'));
  } catch {
    console.error(`Không thấy ${join(dist, 'index.html')} — chạy "npm run build" trước (hoặc --dist <thư mục>).`);
    process.exit(1);
  }
  if (args.hostGraceMs !== undefined && !(Number.isFinite(args.hostGraceMs) && args.hostGraceMs >= 1000)) {
    console.error('--host-grace <giây> không hợp lệ (≥ 1)');
    process.exit(1);
  }
  if (args.port !== undefined && !(Number.isInteger(args.port) && args.port >= 0 && args.port < 65536)) {
    console.error('--port không hợp lệ');
    process.exit(1);
  }
  let srv;
  try {
    srv = await startLanServer({ ...args, dist });
  } catch (e) {
    console.error(e?.code === 'EADDRINUSE' ? `Cổng ${args.port ?? DEFAULTS.port} đang bận — thử --port khác.` : String(e));
    process.exit(1);
  }
  console.log(`\nMê Cung Ánh Sáng · máy chủ LAN đang chạy (cổng ${srv.port})\nMở trên điện thoại cùng Wi-Fi:`);
  for (const a of lanAddresses()) console.log(`  http://${a.address}:${srv.port}   (${a.name})`);
  console.log(`  http://localhost:${srv.port}   (máy này)\nDừng: Ctrl+C\n`);
  const stop = () => srv.close().then(() => process.exit(0));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
