#!/usr/bin/env node
// Relay Internet (Fly.io): chỉ WebSocket /lan + GET /healthz. Không phục vụ tệp tĩnh, không chạy game, không lưu gì, không ghi địa chỉ/mã/tin.
// Cấu hình bằng biến môi trường: PORT (8080), HOST (0.0.0.0), ALLOWED_ORIGINS (phân tách dấu phẩy; bắt buộc khi NODE_ENV=production),
// ACCOUNTS_DIR (không đặt = KHÔNG có /api/accounts, trả 404), CODE_LEN, LOCK_FAILS, LOCK_MS, IDLE_MS, ROOM_MAX_MS, CODE_COOLDOWN_MS, MAX_ROOMS, ROOM_CAP_MAX (tắt nhanh trần phòng: 3..6, đặt rồi khởi động lại), FLY_MACHINE_ID. Xem Docs/platform/INTERNET-PLAY.md §1.
// Chạy cục bộ: npm run relay   (hoặc: PORT=5246 ALLOWED_ORIGINS=http://localhost:4173 npm run relay)
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { createRelayCore } from './core.mjs';
import { createAccountApi } from './accounts.mjs';

/**
 * Bắt đầu relay Internet. Trả về { server, port, rooms, core, close() }.
 * `options` đè mặc định chế độ internet của lõi (allowedOrigins: string[], now, idleMs, ...). Cổng 0 = ngẫu nhiên (test).
 */
export async function startRelayServer(options = {}) {
  const { port: listenPort = 8080, host = '0.0.0.0', maxPayload = 16 * 1024, machineId = process.env.FLY_MACHINE_ID ?? '', accountsDir, accountOpts = {}, ...coreOpts } = options;
  const core = createRelayCore({ ...coreOpts, mode: 'internet' });

  // Thư mục tài khoản: `accountsDir` (LAN/e2e). Không đặt (relay Fly internet) = KHÔNG mở /api/accounts (404): tài khoản nay ở Vercel + Upstash, không lưu RAM (R3).
  const accounts = accountsDir ? createAccountApi({ dir: accountsDir, ipSalt: process.env.ACCOUNTS_IP_SALT, originAllowed: core.originAllowed, clientIp: core.clientIp, allowedOrigins: [], ...accountOpts }) : null;

  const server = createServer(async (req, res) => {
    let path = '';
    try {
      path = new URL(req.url ?? '/', 'http://x').pathname;
    } catch {
      /* bỏ qua */
    }
    if (path === '/healthz' && (req.method === 'GET' || req.method === 'HEAD')) {
      // Fly kiểm sống; header X-Machine-Id cho test "đúng một máy" (INTERNET-PLAY R1).
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...(machineId ? { 'X-Machine-Id': machineId } : {}) });
      res.end(req.method === 'HEAD' ? undefined : 'ok');
      return;
    }
    if (accounts && (await accounts.handle(req, res, path))) return;
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404');
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload, perMessageDeflate: false });

  server.on('upgrade', (req, socket, head) => {
    let path = '';
    try {
      path = new URL(req.url ?? '/', 'http://x').pathname;
    } catch {
      /* bỏ qua */
    }
    // Sai đường hoặc sai Origin: ngắt luôn, không trả nội dung.
    if (path !== '/lan' || !core.originAllowed(req.headers.origin)) {
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => core.accept(ws, { ip: core.clientIp(req) }));
  });

  await new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(listenPort, host, ok);
  });

  return {
    server,
    port: server.address().port,
    rooms: core.rooms,
    core,
    close: () =>
      new Promise((ok) => {
        core.close();
        for (const ws of wss.clients) ws.terminate();
        server.closeAllConnections?.();
        server.close(() => ok());
      }),
  };
}

// ---------------------------------------------------------------------------------------------- CLI

const num = (name) => {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return undefined;
  const v = Number(raw);
  if (!Number.isFinite(v) || v <= 0) {
    console.error(`Biến ${name} không hợp lệ: ${raw}`);
    process.exit(1);
  }
  return v;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const origins = (process.env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (origins.length === 0) {
    if (process.env.NODE_ENV === 'production') {
      console.error('Thiếu ALLOWED_ORIGINS (ví dụ https://me-cung-anh-sang.vercel.app): relay Internet từ chối chạy không kiểm Origin.');
      process.exit(1);
    }
    console.warn('[relay] ALLOWED_ORIGINS trống → nhận mọi Origin (chỉ để chạy cục bộ).');
    origins.push('*');
  }
  const port = num('PORT') ?? 8080;
  let srv;
  try {
    srv = await startRelayServer({
      port,
      host: process.env.HOST || '0.0.0.0',
      allowedOrigins: origins,
      codeLen: num('CODE_LEN'),
      lockFails: num('LOCK_FAILS'),
      lockMs: num('LOCK_MS'),
      idleMs: num('IDLE_MS'),
      roomMaxMs: num('ROOM_MAX_MS'),
      codeCooldownMs: num('CODE_COOLDOWN_MS'),
      maxRooms: num('MAX_ROOMS'),
      capMax: num('ROOM_CAP_MAX'),
      accountsDir: process.env.ACCOUNTS_DIR || undefined,
    });
  } catch (e) {
    console.error(e?.code === 'EADDRINUSE' ? `Cổng ${port} đang bận — đặt PORT khác.` : String(e));
    process.exit(1);
  }
  console.log(`[relay] chế độ internet · cổng ${srv.port} · Origin: ${origins.join(', ')}`);
  // Chỉ số đếm mỗi 5 phút (không có địa chỉ, mã hay nội dung tin) để theo dõi chi phí và lạm dụng.
  const tick = setInterval(() => console.log(`[relay] ${JSON.stringify(srv.core.stats())}`), 300_000);
  tick.unref?.();
  const stop = () => srv.close().then(() => process.exit(0));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
