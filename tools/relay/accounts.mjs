// API tài khoản User ID cho relay (ACC-02/ACC-03): cấp ID, lưu/đọc save theo ID trên đĩa. Hợp đồng: Docs/platform/ACCOUNT-API.md.
// Chỉ lưu {id, name, save, updatedAt, tokens (băm sha256)}; KHÔNG lưu IP. Ghi nguyên tử (tệp tạm + fsync + rename). Chạy trên đúng một máy Fly (có volume).
// ACC-04: token thiết bị (PUT bắt buộc), kẹp updatedAt, khoá sai theo /64 + toàn cục, trần toàn cục (tài khoản, dung lượng, đăng ký/giờ).
import { mkdirSync, readFileSync, readdirSync, statSync, openSync, writeSync, fsyncSync, closeSync, renameSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { randomInt, randomBytes, createHash, timingSafeEqual } from 'node:crypto';

const ID_RE = /^[A-Z]\d{4}$/;
export const MAX_SAVE_BYTES = 512 * 1024;
const MAX_TOKENS = 5;
const sha = (t) => createHash('sha256').update(t).digest('hex');
const sameHex = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Khoá theo IP: IPv4 giữ nguyên; IPv6 gộp /64 (4 nhóm đầu); ::ffff:a.b.c.d coi như IPv4. */
export function ipKey(ip) {
  const s = String(ip).toLowerCase().split('%')[0];
  const m4 = s.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (m4) return m4[1];
  if (!s.includes(':')) return s;
  const [head, tail = null] = s.split('::');
  const h = head ? head.split(':') : [];
  const t = tail === null ? [] : tail ? tail.split(':') : [];
  const full = tail === null ? h : [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t];
  return full.slice(0, 4).map((g) => (g || '0').replace(/^0+(?=.)/, '')).join(':') + '::/64';
}

/** Chữ đầu tên bỏ dấu, viết hoa; không có chữ thì 'B'. */
export function idLetter(name) {
  const s = String(name).normalize('NFD').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[\u0300-\u036f]/g, '');
  const m = s.match(/[A-Za-z]/);
  return m ? m[0].toUpperCase() : 'B';
}

/**
 * @param {{dir:string, now?:()=>number, maxBytes?:number, allowedOrigins:string[], clientIp:(req:any)=>string, originAllowed:(o:any)=>boolean,
 *   guessFails?:number, guessWindowMs?:number, guessLockMs?:number, registerPerMin?:number,
 *   globalFailsPerMin?:number, maxAccounts?:number, maxTotalBytes?:number, registerPerHour?:number, futureSlackMs?:number}} o
 * Trả về { handle(req,res,path) → Promise<boolean> (true = đã xử lý) }.
 */
export function createAccountApi(o) {
  const now = o.now ?? Date.now;
  const maxBytes = o.maxBytes ?? MAX_SAVE_BYTES;
  const guessFails = o.guessFails ?? 10;
  const guessWindowMs = o.guessWindowMs ?? 60_000;
  const guessLockMs = o.guessLockMs ?? 300_000;
  const regPerMin = o.registerPerMin ?? 10;
  const globalFails = o.globalFailsPerMin ?? 100;
  const maxAccounts = o.maxAccounts ?? 2000;
  const maxTotalBytes = o.maxTotalBytes ?? 500 * 1024 * 1024;
  const regPerHour = o.registerPerHour ?? 200;
  const futureSlack = o.futureSlackMs ?? 5 * 60_000;
  const dir = o.dir;
  const file = (id) => join(dir, `${id}.json`);
  /** ip → { fails: number[] (giờ), lockedUntil } ; ip → giờ đăng ký. Chỉ trong bộ nhớ, không ra đĩa. */
  const guess = new Map();
  const regs = new Map();
  let globalFailTs = [];
  let globalRegTs = [];
  let lastSweep = 0;
  /** Quét Map tối đa 1 lần/60 s (A-9), không quét mỗi yêu cầu. */
  const sweep = () => {
    const t = now();
    if (t - lastSweep < 60_000 && t >= lastSweep) return;
    lastSweep = t;
    for (const [k, v] of guess) if (v.lockedUntil <= t && v.fails.every((f) => t - f > guessWindowMs)) guess.delete(k);
    for (const [k, v] of regs) if (v.every((f) => t - f > 60_000)) regs.delete(k);
  };

  const send = (req, res, status, body) => {
    const origin = req.headers.origin;
    const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin' };
    if (typeof origin === 'string' && o.originAllowed(origin)) {
      h['Access-Control-Allow-Origin'] = origin;
    }
    res.writeHead(status, h);
    res.end(JSON.stringify(body));
  };
  const err = (req, res, status, code) => send(req, res, status, { error: code });

  const readBody = (req, res) =>
    new Promise((ok, fail) => {
      const chunks = [];
      let n = 0;
      let failed = false;
      req.on('data', (c) => {
        n += c.length;
        if (n > maxBytes) {
          if (failed) return;
          failed = true;
          // Trả 413 trước, rồi mới ngắt kết nối (destroy ngay sẽ làm client thấy ECONNRESET thay vì 413).
          res.once('finish', () => req.destroy?.());
          chunks.length = 0;
          fail(Object.assign(new Error('too_large'), { code: 'too_large' }));
          return;
        }
        if (!failed) chunks.push(c);
      });
      req.on('end', () => !failed && ok(Buffer.concat(chunks).toString('utf8')));
      req.on('error', fail);
    });

  const atomicWrite = (id, rec) => {
    mkdirSync(dir, { recursive: true });
    const tmp = join(dir, `.${id}.${randomBytes(4).toString('hex')}.tmp`);
    const data = Buffer.from(JSON.stringify(rec));
    try {
      const fd = openSync(tmp, 'w');
      try { writeSync(fd, data); fsyncSync(fd); } finally { closeSync(fd); }
      renameSync(tmp, file(id));
    } catch (e) {
      try { unlinkSync(tmp); } catch { /* bỏ qua */ }
      throw e;
    }
    try { const dfd = openSync(dir, 'r'); try { fsyncSync(dfd); } finally { closeSync(dfd); } } catch { /* một số hệ điều hành không fsync thư mục */ }
    index().set(id, data.length);
  };
  /** Chỉ mục id → cỡ tệp, đọc thư mục MỘT lần (lười), rồi cập nhật khi ghi: tránh existsSync lặp (A-3). */
  let idx = null;
  const index = () => {
    if (idx) return idx;
    idx = new Map();
    mkdirSync(dir, { recursive: true });
    for (const f of readdirSync(dir)) {
      if (!/^[A-Z]\d{4}\.json$/.test(f)) continue;
      try { idx.set(f.slice(0, 5), statSync(join(dir, f)).size); } catch { /* bỏ qua */ }
    }
    return idx;
  };
  const totalBytes = () => { let n = 0; for (const v of index().values()) n += v; return n; };
  const load = (id) => {
    try {
      return JSON.parse(readFileSync(file(id), 'utf8'));
    } catch {
      return null;
    }
  };

  const isLocked = (ip) => (guess.get(ipKey(ip))?.lockedUntil ?? 0) > now();
  /** Toàn cục: từ `globalFails` lượt sai/phút trở lên (mọi IP) thì GET/PUT bị 429 cho đến khi tụt xuống (làm chậm kẻ quét nhiều IP). */
  const globalTripped = () => {
    const t = now();
    globalFailTs = globalFailTs.filter((f) => t - f <= 60_000);
    return globalFailTs.length >= globalFails;
  };
  const noteFail = (rawIp) => {
    const ip = ipKey(rawIp);
    const t = now();
    globalFailTs.push(t);
    const g = guess.get(ip) ?? { fails: [], lockedUntil: 0 };
    g.fails = g.fails.filter((f) => t - f <= guessWindowMs);
    g.fails.push(t);
    if (g.fails.length >= guessFails) {
      g.lockedUntil = t + guessLockMs;
      g.fails = [];
    }
    guess.set(ip, g);
  };

  const validSave = (s) => s !== null && typeof s === 'object' && !Array.isArray(s);
  const cleanName = (n) => (typeof n === 'string' ? n.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 24) : '');
  const validTs = (t) => typeof t === 'number' && Number.isFinite(t) && t >= 0;

  const taken = (id) => index().has(id);
  function newId(name) {
    const L = idLetter(name);
    for (let i = 0; i < 200; i++) {
      const id = `${L}${String(randomInt(0, 10000)).padStart(4, '0')}`;
      if (!taken(id)) return id;
    }
    // quét tuần tự từ số ngẫu nhiên khi gần đầy
    const start = randomInt(0, 10000);
    for (let k = 0; k < 10000; k++) {
      const id = `${L}${String((start + k) % 10000).padStart(4, '0')}`;
      if (!taken(id)) return id;
    }
    return null;
  }

  async function handle(req, res, path) {
    if (path !== '/api/accounts' && !path.startsWith('/api/accounts/')) return false;
    const origin = req.headers.origin;
    if (!o.originAllowed(origin)) {
      err(req, res, 403, 'forbidden');
      return true;
    }
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '600',
        Vary: 'Origin',
      });
      res.end();
      return true;
    }
    const ip = o.clientIp(req);
    sweep();

    try {
      if (path === '/api/accounts') {
        if (req.method !== 'POST') return err(req, res, 405, 'method_not_allowed'), true;
        const t = now();
        const k = ipKey(ip);
        const r = (regs.get(k) ?? []).filter((x) => t - x <= 60_000);
        if (r.length >= regPerMin) return err(req, res, 429, 'try_later'), true;
        globalRegTs = globalRegTs.filter((x) => t - x <= 3_600_000);
        if (globalRegTs.length >= regPerHour || index().size >= maxAccounts || totalBytes() >= maxTotalBytes) return err(req, res, 503, 'full'), true;
        r.push(t);
        regs.set(k, r);
        let body;
        try { body = JSON.parse(await readBody(req, res)); } catch (e) {
          return err(req, res, e?.code === 'too_large' ? 413 : 400, e?.code === 'too_large' ? 'too_large' : 'bad_request'), true;
        }
        const name = cleanName(body?.name);
        if (!name) return err(req, res, 400, 'bad_request'), true;
        if (body.save !== undefined && !validSave(body.save)) return err(req, res, 400, 'bad_request'), true;
        if (body.updatedAt !== undefined && !validTs(body.updatedAt)) return err(req, res, 400, 'bad_request'), true;
        const id = newId(name);
        if (!id) return err(req, res, 409, 'letter_full'), true;
        const token = randomBytes(16).toString('hex');
        const tNow = now();
        const updatedAt = Math.min(body.updatedAt ?? (body.save ? tNow : 0), tNow + futureSlack);
        const rec = { id, name, save: body.save ?? null, updatedAt, tokens: [sha(token)] };
        atomicWrite(id, rec);
        globalRegTs.push(t);
        send(req, res, 201, { id, name, updatedAt, token, serverNow: tNow });
        return true;
      }

      let id;
      try { id = decodeURIComponent(path.slice('/api/accounts/'.length)).toUpperCase(); } catch { id = ''; }
      if (req.method !== 'GET' && req.method !== 'PUT') return err(req, res, 405, 'method_not_allowed'), true;
      if (isLocked(ip) || globalTripped()) return err(req, res, 429, 'try_later'), true;
      const cur = ID_RE.test(id) ? load(id) : null;
      if (!cur) {
        noteFail(ip);
        return err(req, res, 404, 'not_found'), true;
      }
      if (req.method === 'GET') {
        // "Chỉ cần ID là vào": GET đúng ID cấp luôn token mới cho thiết bị này (giữ tối đa MAX_TOKENS token gần nhất).
        const token = randomBytes(16).toString('hex');
        const tokens = [...(Array.isArray(cur.tokens) ? cur.tokens : []), sha(token)].slice(-MAX_TOKENS);
        atomicWrite(id, { ...cur, tokens });
        send(req, res, 200, { id: cur.id, name: cur.name, save: cur.save, updatedAt: cur.updatedAt, token, serverNow: now() });
        return true;
      }
      const m = /^Bearer ([0-9a-f]{32})$/.exec(String(req.headers.authorization ?? ''));
      const h = m ? sha(m[1]) : '';
      if (!h || !(Array.isArray(cur.tokens) ? cur.tokens : []).some((x) => typeof x === 'string' && sameHex(x, h))) {
        noteFail(ip);
        return err(req, res, 404, 'not_found'), true;
      }
      let body;
      try { body = JSON.parse(await readBody(req, res)); } catch (e) {
        return err(req, res, e?.code === 'too_large' ? 413 : 400, e?.code === 'too_large' ? 'too_large' : 'bad_request'), true;
      }
      if (!validSave(body?.save) || !validTs(body?.updatedAt)) return err(req, res, 400, 'bad_request'), true;
      // A-4: đọc lại SAU khi nhận thân yêu cầu; từ đây đến lúc ghi là mã đồng bộ nên không bị chen ngang.
      const fresh = load(id);
      if (!fresh) return err(req, res, 404, 'not_found'), true;
      const tNow = now();
      const ts = Math.min(body.updatedAt, tNow + futureSlack);
      if (ts > fresh.updatedAt) {
        const rec = { ...fresh, save: body.save, updatedAt: ts };
        const delta = Buffer.byteLength(JSON.stringify(rec)) - (index().get(id) ?? 0);
        if (delta > 0 && totalBytes() + delta > maxTotalBytes) return err(req, res, 503, 'full'), true;
        atomicWrite(id, rec);
        send(req, res, 200, { saved: true, updatedAt: ts, serverNow: tNow });
      } else {
        send(req, res, 200, { saved: false, save: fresh.save, updatedAt: fresh.updatedAt, name: fresh.name, serverNow: tNow });
      }
      return true;
    } catch {
      err(req, res, 500, 'server_error');
      return true;
    }
  }
  return { handle };
}
