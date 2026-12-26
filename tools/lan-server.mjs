#!/usr/bin/env node
// Máy chủ LAN một lệnh: phục vụ dist/ qua HTTP (như `vite preview`) + WebSocket /lan làm "relay" ghép phòng.
// Lõi phòng nằm ở tools/relay/core.mjs (dùng chung với relay Internet). Chỉ chuyển tiếp tin: KHÔNG chạy game, KHÔNG lưu gì, KHÔNG ghi nội dung tin (xem Docs/platform/MULTIPLAYER.md).
// Chạy: npm run lan [-- --port 4174 --dist dist --host-grace 15]
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { createRelayCore, CODE_LEN, PROTOCOL_FEATURES, isGuessable, MAX_MEMBERS, newCode, PROTOCOL_VERSION } from './relay/core.mjs';

export { CODE_LEN, PROTOCOL_FEATURES, isGuessable, MAX_MEMBERS, newCode, PROTOCOL_VERSION };

const DEFAULTS = {
  port: 4174,
  host: '0.0.0.0',
  dist: 'dist',
  maxPayload: 16 * 1024,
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


// ---------------------------------------------------------------------------------------------- Máy chủ

/**
 * Bắt đầu máy chủ. Trả về { server, port, rooms, close() }.
 * Dùng cả trong test (port 0 = cổng ngẫu nhiên). Các tuỳ chọn khác (graceMs, now, ...) chuyển thẳng cho lõi phòng.
 */
export async function startLanServer(options = {}) {
  const { dist, port: listenPort, host, maxPayload, ...coreOpts } = { ...DEFAULTS, ...options };
  const root = resolve(dist);
  const core = createRelayCore({ ...coreOpts, mode: 'lan' });

  const server = createServer((req, res) => {
    // Trang dùng để biết "đang mở từ máy chủ LAN cùng nguồn" (INTERNET-PLAY §1.6).
    if (req.url === '/lan/ping' && (req.method === 'GET' || req.method === 'HEAD')) {
      res.writeHead(204, { 'Cache-Control': 'no-store' }).end();
      return;
    }
    serveStatic(root, req, res).catch(() => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload, perMessageDeflate: false });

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
    wss.handleUpgrade(req, socket, head, (ws) => core.accept(ws, { ip: core.clientIp(req) }));
  });

  await new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(listenPort, host, ok);
  });
  const port = server.address().port;

  return {
    server,
    port,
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
