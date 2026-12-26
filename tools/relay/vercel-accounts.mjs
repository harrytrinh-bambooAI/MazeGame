// Cầu nối Vercel Functions -> lõi API tài khoản (tools/relay/accounts.mjs). Thư mục `_lib` không thành route.
// Hợp đồng đường dẫn/JSON giữ nguyên Docs/platform/ACCOUNT-API.md. KHÔNG log token / biến môi trường.
import { createAccountApi } from './accounts.mjs';
import { redisEnv, redisStore } from './accounts-store.mjs';

const DEFAULT_ORIGINS = ['https://me-cung-anh-sang.vercel.app'];
const LOCAL_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
/** Trang game chạy từ máy chủ LAN trong nhà (http://IP nội bộ:cổng) — ACC-08. */
const LAN_RE = /^http:\/\/(10\.\d{1,3}|172\.(1[6-9]|2\d|3[01])|192\.168|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7]))\.\d{1,3}\.\d{1,3}(:\d+)?$/;

/** Origin game được phép: cùng domain (chính), danh sách ALLOWED_ORIGINS, localhost. Không có Origin (GET cùng domain, công cụ) = nhận. */
export function makeOriginAllowed(env = process.env) {
  const list = (env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean) : DEFAULT_ORIGINS);
  return (origin, req) => {
    if (origin === undefined || origin === null || origin === '') return true;
    if (typeof origin !== 'string') return false;
    if (list.includes('*') || list.includes(origin) || LOCAL_RE.test(origin) || LAN_RE.test(origin)) return true;
    const host = req?.headers?.host;
    return typeof host === 'string' && (origin === `https://${host}` || origin === `http://${host}`);
  };
}

/** IP khách: phần tử đầu của x-forwarded-for, rồi x-real-ip. */
export function vercelClientIp(req) {
  const xff = req.headers?.['x-forwarded-for'];
  const first = (Array.isArray(xff) ? xff[0] : String(xff ?? '')).split(',')[0].trim();
  if (first) return first;
  const real = req.headers?.['x-real-ip'];
  return (Array.isArray(real) ? real[0] : real) || req.socket?.remoteAddress || '';
}

/** Trần chỉnh được bằng env (test trên preview): ACCOUNTS_MAX, ACCOUNTS_MAX_MB, ACCOUNTS_REG_PER_MIN, ACCOUNTS_REG_PER_HOUR. Không đặt/sai = mặc định ACC-04/07. */
export function limitsFromEnv(env = process.env) {
  const num = (k, mul = 1) => { const n = Number(env[k]); return env[k] && Number.isFinite(n) && n > 0 ? n * mul : undefined; };
  const l = { maxAccounts: num('ACCOUNTS_MAX'), maxTotalBytes: num('ACCOUNTS_MAX_MB', 1024 * 1024), registerPerMin: num('ACCOUNTS_REG_PER_MIN'), registerPerHour: num('ACCOUNTS_REG_PER_HOUR') };
  return Object.fromEntries(Object.entries(l).filter(([, v]) => v !== undefined));
}

let cached = null;
/** `deps` chỉ để test: { env, fetch, store, now }. Chạy thật thì cache theo tiến trình (kho Redis không giữ trạng thái). */
function getApi(deps) {
  if (!deps && cached) return cached;
  const env = deps?.env ?? process.env;
  let store = deps?.store ?? null;
  if (!store) {
    const r = redisEnv(env);
    if (r) store = redisStore({ ...r, fetch: deps?.fetch });
  }
  const api = store
    ? createAccountApi({ ...limitsFromEnv(env), store, now: deps?.now, originAllowed: makeOriginAllowed(env), clientIp: vercelClientIp, allowedOrigins: [], ipSalt: env.ACCOUNTS_IP_SALT })
    : null;
  if (!deps) cached = api;
  return api;
}

function pathOf(req, fixedId) {
  if (fixedId === undefined) return '/api/accounts';
  const q = req.query?.id;
  let id = Array.isArray(q) ? q[0] : q;
  if (typeof id !== 'string' || !id) {
    try { id = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname.split('/').pop() ?? ''); } catch { id = ''; }
  }
  return `/api/accounts/${encodeURIComponent(id)}`;
}

/** Tạo handler Vercel. `withId` = true cho [id].mjs. */
export function makeHandler(withId, deps) {
  return async function handler(req, res) {
    const api = getApi(deps);
    if (!api) {
      res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: 'store' }));
      return;
    }
    const handled = await api.handle(req, res, pathOf(req, withId ? '' : undefined));
    if (!handled) {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'not_found' }));
    }
  };
}
