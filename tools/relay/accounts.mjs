// API tài khoản User ID cho relay (ACC-02/ACC-03): cấp ID, lưu/đọc save theo ID trên đĩa. Hợp đồng: Docs/platform/ACCOUNT-API.md.
// Chỉ lưu {id, name, save, updatedAt}; KHÔNG lưu IP. Ghi nguyên tử (tệp tạm + rename). Chạy trên đúng một máy Fly (có volume).
import { mkdirSync, existsSync, readFileSync, writeFileSync, renameSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { randomInt, randomBytes } from 'node:crypto';

const ID_RE = /^[A-Z]\d{4}$/;
export const MAX_SAVE_BYTES = 512 * 1024;

/** Chữ đầu tên bỏ dấu, viết hoa; không có chữ thì 'B'. */
export function idLetter(name) {
  const s = String(name).normalize('NFD').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[\u0300-\u036f]/g, '');
  const m = s.match(/[A-Za-z]/);
  return m ? m[0].toUpperCase() : 'B';
}

/**
 * @param {{dir:string, now?:()=>number, maxBytes?:number, allowedOrigins:string[], clientIp:(req:any)=>string, originAllowed:(o:any)=>boolean,
 *   guessFails?:number, guessWindowMs?:number, guessLockMs?:number, registerPerMin?:number}} o
 * Trả về { handle(req,res,path) → Promise<boolean> (true = đã xử lý) }.
 */
export function createAccountApi(o) {
  const now = o.now ?? Date.now;
  const maxBytes = o.maxBytes ?? MAX_SAVE_BYTES;
  const guessFails = o.guessFails ?? 10;
  const guessWindowMs = o.guessWindowMs ?? 60_000;
  const guessLockMs = o.guessLockMs ?? 300_000;
  const regPerMin = o.registerPerMin ?? 30;
  const dir = o.dir;
  const file = (id) => join(dir, `${id}.json`);
  /** ip → { fails: number[] (giờ), lockedUntil } ; ip → giờ đăng ký. Chỉ trong bộ nhớ, không ra đĩa. */
  const guess = new Map();
  const regs = new Map();
  const sweep = () => {
    const t = now();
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
    writeFileSync(tmp, JSON.stringify(rec));
    try {
      renameSync(tmp, file(id));
    } catch (e) {
      try { unlinkSync(tmp); } catch { /* bỏ qua */ }
      throw e;
    }
  };
  const load = (id) => {
    try {
      return JSON.parse(readFileSync(file(id), 'utf8'));
    } catch {
      return null;
    }
  };

  const isLocked = (ip) => (guess.get(ip)?.lockedUntil ?? 0) > now();
  const noteFail = (ip) => {
    const t = now();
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

  function newId(name) {
    const L = idLetter(name);
    mkdirSync(dir, { recursive: true });
    for (let i = 0; i < 200; i++) {
      const id = `${L}${String(randomInt(0, 10000)).padStart(4, '0')}`;
      if (!existsSync(file(id))) return id;
    }
    // quét tuần tự từ số ngẫu nhiên khi gần đầy
    const start = randomInt(0, 10000);
    for (let k = 0; k < 10000; k++) {
      const id = `${L}${String((start + k) % 10000).padStart(4, '0')}`;
      if (!existsSync(file(id))) return id;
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
        'Access-Control-Allow-Headers': 'Content-Type',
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
        const r = (regs.get(ip) ?? []).filter((x) => t - x <= 60_000);
        if (r.length >= regPerMin) return err(req, res, 429, 'try_later'), true;
        r.push(t);
        regs.set(ip, r);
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
        const rec = { id, name, save: body.save ?? null, updatedAt: body.updatedAt ?? (body.save ? t : 0) };
        atomicWrite(id, rec);
        send(req, res, 201, { id, name, updatedAt: rec.updatedAt });
        return true;
      }

      const id = decodeURIComponent(path.slice('/api/accounts/'.length)).toUpperCase();
      if (req.method !== 'GET' && req.method !== 'PUT') return err(req, res, 405, 'method_not_allowed'), true;
      if (isLocked(ip)) return err(req, res, 429, 'try_later'), true;
      const cur = ID_RE.test(id) ? load(id) : null;
      if (!cur) {
        noteFail(ip);
        return err(req, res, 404, 'not_found'), true;
      }
      if (req.method === 'GET') {
        send(req, res, 200, { id: cur.id, name: cur.name, save: cur.save, updatedAt: cur.updatedAt });
        return true;
      }
      let body;
      try { body = JSON.parse(await readBody(req, res)); } catch (e) {
        return err(req, res, e?.code === 'too_large' ? 413 : 400, e?.code === 'too_large' ? 'too_large' : 'bad_request'), true;
      }
      if (!validSave(body?.save) || !validTs(body?.updatedAt)) return err(req, res, 400, 'bad_request'), true;
      if (body.updatedAt > cur.updatedAt) {
        const rec = { id: cur.id, name: cur.name, save: body.save, updatedAt: body.updatedAt };
        atomicWrite(id, rec);
        send(req, res, 200, { saved: true, updatedAt: rec.updatedAt });
      } else {
        send(req, res, 200, { saved: false, save: cur.save, updatedAt: cur.updatedAt, name: cur.name });
      }
      return true;
    } catch {
      err(req, res, 500, 'server_error');
      return true;
    }
  }
  return { handle };
}
