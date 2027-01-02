// API tài khoản User ID cho relay (ACC-02/ACC-03): cấp ID, lưu/đọc save theo ID trên đĩa. Hợp đồng: Docs/platform/ACCOUNT-API.md.
// Chỉ lưu {id, name, save, updatedAt, tokens (băm sha256)}; KHÔNG lưu IP. Lõi không biết kho: nhận `store` bất đồng bộ (accounts-store.mjs: tệp / bộ nhớ / Upstash Redis), mọi bộ đếm giới hạn đi qua store (ACC-06).
// ACC-04: token thiết bị (PUT bắt buộc), kẹp updatedAt, khoá sai theo /64 + toàn cục, trần toàn cục (tài khoản, dung lượng, đăng ký/giờ).
import { randomInt, randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { fileStore, memoryStore, bytesOf } from './accounts-store.mjs';

const ID_RE = /^[A-Z]\d{4}$/;
export const MAX_SAVE_BYTES = 512 * 1024;
/** Trần thân SAU giải nén (PD-849). Thân nén và thân thường trên đường truyền vẫn theo MAX_SAVE_BYTES. */
export const MAX_INFLATED_BYTES = 4 * 1024 * 1024;
/** Trần gói ĐĂNG KÝ (chưa đăng nhập), tính sau giải nén. 512 KB để máy 0.9.6 đã chơi lâu mà chưa có ID vẫn được cấp (K-251231-989). */
export const MAX_REGISTER_BYTES = 512 * 1024;
/** Phần thêm của bản ghi trong kho (id, tên, giờ, băm token) ngoài bản lưu. */
const RECORD_OVERHEAD = 1024;
/** Bản lưu thật lồng chưa tới 10 tầng; lồng quá sâu làm máy chủ chạy rất lâu. */
const MAX_DEPTH = 64;
/** Một phiên mỗi ID: đăng nhập (GET ?login=1) thay token cũ bằng token mới; token cũ bị đá (409 session_replaced). */
const MAX_TOKENS = 1;
/** Khoá IP trong kho là BĂM (sha256, cắt 24 hex) của ipKey, không bao giờ lưu IP thô; khoá có TTL nên tự hết. */
/** Muối mặc định cố định trong mã (đặt ACCOUNTS_IP_SALT để đổi); chống dò ngược IPv4 từ khoá băm. */
export const DEFAULT_IP_SALT = 'mca-ip-v1';
/** App đang chạy thật (0.9.6) không gửi `sv`: đọc được tới bản lưu số 4 (K-260101-465). */
const SV_UNSTATED = 4;
const sha = (t) => createHash('sha256').update(t).digest('hex');
const sameHex = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Số định dạng của bản lưu (`saveVersion` do máy gửi); vắng hoặc lạ → 0, coi như cũ nhất. */
const saveVersionOf = (s) => (Number.isSafeInteger(s?.saveVersion) && s.saveVersion > 0 ? s.saveVersion : 0);

/** Đếm tầng ngoặc ngoài chuỗi, dừng ngay khi quá MAX_DEPTH: chặn trước khi JSON.parse dựng cả cây. */
function tooDeep(text) {
  for (let i = 0, depth = 0, str = false; i < text.length; i++) {
    const c = text[i];
    if (str) { if (c === '\\') i++; else if (c === '"') str = false; } else if (c === '"') str = true;
    else if (c === '{' || c === '[') { if (++depth > MAX_DEPTH) return true; } else if (c === '}' || c === ']') depth--;
  }
  return false;
}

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
 * @param {{store?:import('./accounts-store.mjs').AccountStore, dir?:string, now?:()=>number, maxBytes?:number, allowedOrigins?:string[], clientIp:(req:any)=>string, originAllowed:(o:any, req?:any)=>boolean,
 *   guessFails?:number, guessWindowMs?:number, guessLockMs?:number, registerPerMin?:number,
 *   globalFailsPerMin?:number, maxAccounts?:number, maxTotalBytes?:number, registerPerHour?:number, futureSlackMs?:number, drainMs?:number}} o
 * `store` > `dir` (kho tệp) > bộ nhớ. Trả về { handle(req,res,path) → Promise<boolean> (true = đã xử lý) }.
 */
export function createAccountApi(o) {
  const now = o.now ?? Date.now;
  const salt = o.ipSalt || DEFAULT_IP_SALT;
  const ipHash = (ip) => createHash('sha256').update(`${salt}|${ipKey(ip)}`).digest('hex').slice(0, 24);
  const store = o.store ?? (o.dir ? fileStore(o.dir, { now }) : memoryStore({ now }));
  const maxBytes = o.maxBytes ?? MAX_SAVE_BYTES;
  const guessFails = o.guessFails ?? 10;
  const guessWindowMs = o.guessWindowMs ?? 60_000;
  const guessLockMs = o.guessLockMs ?? 300_000;
  const regPerMin = o.registerPerMin ?? 10;
  const globalFails = o.globalFailsPerMin ?? 100;
  const maxAccounts = o.maxAccounts ?? 2000;
  const maxTotalBytes = o.maxTotalBytes ?? 200 * 1024 * 1024;
  const regPerHour = o.registerPerHour ?? 200;
  const futureSlack = o.futureSlackMs ?? 5 * 60_000;
  const drainMs = o.drainMs ?? 10_000;

  const send = (req, res, status, body) => {
    const origin = req.headers.origin;
    const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin' };
    if (typeof origin === 'string' && o.originAllowed(origin, req)) {
      h['Access-Control-Allow-Origin'] = origin;
    }
    res.writeHead(status, h);
    res.end(JSON.stringify(body));
  };
  const err = (req, res, status, code) => send(req, res, status, { error: code });
  const tooLarge = () => Object.assign(new Error('too_large'), { code: 'too_large' });

  /** Thân gzip nhận ra bằng 2 byte đầu (JSON không thể bắt đầu thế): không cần Content-Encoding, khỏi đổi CORS. */
  const decode = (buf, inflated) => {
    if (buf[0] !== 0x1f || buf[1] !== 0x8b) return buf.toString('utf8');
    // maxOutputLength: zlib dừng ngay khi vượt trần (gói nhỏ bung rất to không chiếm bộ nhớ).
    try { return gunzipSync(buf, { maxOutputLength: inflated }).toString('utf8'); } catch (e) {
      throw e.code === 'ERR_BUFFER_TOO_LARGE' ? tooLarge() : Object.assign(new Error('bad'), { code: 'bad' });
    }
  };

  /** `cap`: trần riêng của đường này, áp cho cả thân trên đường truyền lẫn thân sau giải nén. `plain`: trần thân KHÔNG nén trên đường truyền. */
  const readBody = async (req, res, cap = MAX_INFLATED_BYTES, plain = Math.min(maxBytes, cap)) => {
    const raw = await readRaw(req, res, Math.max(plain, Math.min(maxBytes, cap)));
    const zip = Buffer.isBuffer(raw) && raw[0] === 0x1f && raw[1] === 0x8b;
    if (Buffer.byteLength(raw) > (zip ? Math.min(maxBytes, cap) : plain)) throw tooLarge();
    const text = Buffer.isBuffer(raw) ? decode(raw, cap) : raw;
    if (tooDeep(text)) throw Object.assign(new Error('bad'), { code: 'bad' });
    return text;
  };

  const readRaw = (req, res, limit) => {
    // Vercel đã đọc sẵn thân (req.body: object đã parse / chuỗi / Buffer); truy cập có thể ném khi JSON hỏng.
    if (req.body !== undefined || req.readableEnded) {
      let b;
      try { b = req.body; } catch { return Promise.reject(Object.assign(new Error('bad'), { code: 'bad' })); }
      const text = b === undefined || b === null ? '' : typeof b === 'string' || Buffer.isBuffer(b) ? b : JSON.stringify(b);
      return Buffer.byteLength(text) > limit ? Promise.reject(tooLarge()) : Promise.resolve(text);
    }
    return new Promise((ok, fail) => {
      const chunks = [];
      let n = 0;
      // Quá trần: đọc bỏ phần còn lại rồi mới trả 413. Trả và ngắt khi máy còn đang gửi thì máy thấy đứt kết nối, không thấy 413 (K-251231-989).
      // Xả cũng có trần byte và trần giờ: quá thì trả 413 rồi ngắt.
      let timer;
      const cut = () => {
        clearTimeout(timer);
        res.once('finish', () => req.destroy?.());
        fail(tooLarge());
        n = Infinity;
      };
      req.on('data', (c) => {
        if (n === Infinity) return;
        n += c.length;
        if (n <= limit) return void chunks.push(c);
        chunks.length = 0;
        timer ??= setTimeout(cut, drainMs);
        if (n > limit + MAX_INFLATED_BYTES) cut();
      });
      req.on('end', () => {
        clearTimeout(timer);
        if (n <= limit) ok(Buffer.concat(chunks));
        else fail(tooLarge());
      });
      req.on('error', (e) => (clearTimeout(timer), fail(e)));
    });
  };

  /** Khoá IP bị khoá (đoán ID quá nhiều), hoặc toàn cục chạm ngưỡng (làm chậm kẻ quét nhiều IP). Cửa sổ cố định qua store. */
  const blocked = async (ip) => {
    const [lock, g] = await store.peek([`gl:${ipHash(ip)}`, 'gg']);
    return { lock: lock > 0, global: g >= globalFails };
  };
  const noteFail = async (rawIp) => {
    const ip = ipHash(rawIp);
    await store.incr('gg', 60_000);
    const n = await store.incr(`gf:${ip}`, guessWindowMs);
    if (n >= guessFails) await store.flag(`gl:${ip}`, guessLockMs);
  };

  const validSave = (s) => s !== null && typeof s === 'object' && !Array.isArray(s);
  const cleanName = (n) => (typeof n === 'string' ? n.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 24) : '');
  const validTs = (t) => typeof t === 'number' && Number.isFinite(t) && t >= 0;

  /** Cấp tài khoản với ID mới: createAccount là NX nguyên tử, nên hai instance không bao giờ cấp trùng. → bản ghi | 'full' | null (hết số). */
  async function createWithNewId(name, make, room) {
    const L = idLetter(name);
    const start = randomInt(0, 10000);
    // 200 số ngẫu nhiên, rồi quét tuần tự từ số ngẫu nhiên khi gần đầy
    for (let k = 0; k < 10200; k++) {
      const n = k < 200 ? randomInt(0, 10000) : (start + k - 200) % 10000;
      const id = `${L}${String(n).padStart(4, '0')}`;
      const rec = make(id);
      const made = await store.createAccount(id, rec, room);
      if (made === 'full') return 'full';
      if (made) return rec;
    }
    return null;
  }
  /** Bản trên 512 KB chỉ được dùng nửa kho: đăng ký ẩn danh rồi gửi gói lớn không làm đầy được kho (K-251231-989). */
  const roomFor = (size) => (size > MAX_SAVE_BYTES ? maxTotalBytes / 2 : maxTotalBytes);

  async function handle(req, res, path) {
    if (path !== '/api/accounts' && !path.startsWith('/api/accounts/')) return false;
    const origin = req.headers.origin;
    if (!o.originAllowed(origin, req)) {
      err(req, res, 403, 'forbidden');
      return true;
    }
    if (req.method === 'OPTIONS') {
      const h = {
        'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '600',
        Vary: 'Origin',
      };
      if (typeof origin === 'string') h['Access-Control-Allow-Origin'] = origin;
      res.writeHead(204, h);
      res.end();
      return true;
    }
    const ip = o.clientIp(req);

    try {
      if (path === '/api/accounts') {
        if (req.method !== 'POST') return err(req, res, 405, 'method_not_allowed'), true;
        if ((await store.incr(`rm:${ipHash(ip)}`, 60_000)) > regPerMin) return err(req, res, 429, 'try_later'), true;
        const [hourRegs] = await store.peek(['rh']);
        const st = await store.stats();
        if (hourRegs >= regPerHour || st.count >= maxAccounts || st.bytes >= maxTotalBytes) return err(req, res, 503, 'full'), true;
        let body;
        try { body = JSON.parse(await readBody(req, res, MAX_REGISTER_BYTES)); } catch (e) {
          return err(req, res, e?.code === 'too_large' ? 413 : 400, e?.code === 'too_large' ? 'too_large' : 'bad_request'), true;
        }
        const name = cleanName(body?.name);
        if (!name) return err(req, res, 400, 'bad_request'), true;
        if (body.save !== undefined && !validSave(body.save)) return err(req, res, 400, 'bad_request'), true;
        if (body.updatedAt !== undefined && !validTs(body.updatedAt)) return err(req, res, 400, 'bad_request'), true;
        const token = randomBytes(16).toString('hex');
        const tNow = now();
        const updatedAt = Math.min(body.updatedAt ?? (body.save ? tNow : 0), tNow + futureSlack);
        const make = (id) => ({ id, name, save: body.save ?? null, updatedAt, tokens: [sha(token)] });
        // Trần tính theo cỡ bản ghi SAU khi ghi lại: số như 1e20 gửi 5 byte, ghi thành 22 byte (K-251231-989).
        const size = bytesOf(make('A0000'));
        if (size > MAX_REGISTER_BYTES + RECORD_OVERHEAD) return err(req, res, 413, 'too_large'), true;
        // Giữ suất đăng ký TRƯỚC khi tạo (incr nguyên tử), tạo không thành thì trả lại (K-260101-03).
        const giveBack = () => store.decr('rh', 3_600_000).catch(() => {});
        if ((await store.incr('rh', 3_600_000)) > regPerHour) {
          await giveBack();
          return err(req, res, 503, 'full'), true;
        }
        let rec;
        try {
          rec = await createWithNewId(name, make, roomFor(size));
        } finally {
          if (!rec || rec === 'full') await giveBack();
        }
        if (rec === 'full') return err(req, res, 503, 'full'), true;
        if (!rec) return err(req, res, 409, 'letter_full'), true;
        send(req, res, 201, { id: rec.id, name, updatedAt, token, serverNow: tNow });
        return true;
      }

      let id;
      try { id = decodeURIComponent(path.slice('/api/accounts/'.length)).toUpperCase(); } catch { id = ''; }
      if (req.method !== 'GET' && req.method !== 'PUT') return err(req, res, 405, 'method_not_allowed'), true;
      const blk = await blocked(ip);
      if (blk.lock) return err(req, res, 429, 'try_later'), true;
      const m = /^Bearer ([0-9a-f]{32})$/.exec(String(req.headers.authorization ?? ''));
      const h = m ? sha(m[1]) : '';
      const query = (() => { try { return new URL(req.url ?? '/', 'http://x').searchParams; } catch { return new URLSearchParams(); } })();
      const tokenOk = async () => !!h && (await store.getTokens(id)).some((x) => typeof x === 'string' && sameHex(x, h));
      // `?rev=1` (K-251231-972): máy có phiên đúng chỉ hỏi số phiên bản (updatedAt), không đọc và không gửi bản lưu. Không đúng phiên → đường GET thường.
      if (req.method === 'GET' && query.get('rev') === '1' && ID_RE.test(id) && (await tokenOk())) {
        const updatedAt = store.getRev ? await store.getRev(id) : (await store.getAccount(id))?.updatedAt;
        if (typeof updatedAt === 'number') return send(req, res, 200, { id, updatedAt, serverNow: now() }), true;
      }
      const cur = ID_RE.test(id) ? await store.getAccount(id) : null;
      // Token đúng = đã xác thực: bộ đếm sai TOÀN CỤC chỉ chặn/làm chậm yêu cầu chưa xác thực (đoán ID), không chặn PUT/GET có token đúng.
      const authed = !!cur && (await tokenOk());
      if (blk.global && !authed) return err(req, res, 429, 'try_later'), true;
      if (!cur) {
        await noteFail(ip);
        return err(req, res, 404, 'not_found'), true;
      }
      const hasBearer = !!m; // có gửi token nhưng không khớp token hiện tại = phiên đã bị đăng nhập nơi khác thay
      const loginFlag = query.get('login') === '1';
      if (req.method === 'GET') {
        if (authed) {
          // GET có Bearer còn hợp lệ: không cấp token mới, trả lại đúng token đang dùng.
          send(req, res, 200, { id: cur.id, name: cur.name, save: cur.save, updatedAt: cur.updatedAt, token: m[1], serverNow: now() });
          return true;
        }
        if (hasBearer) return err(req, res, 409, 'session_replaced'), true;
        // K-260101-465: app không đọc được bản đang giữ (`sv` = số bản lưu app đọc được) thì không cấp phiên, không thu hồi phiên đang
        // dùng. Cấp rồi thì app cũ không nhập được nhưng giữ phiên, lên bản mới là đẩy dữ liệu cũ đè lên. 409 để 0.9.6 giữ cờ «bị đá».
        if (loginFlag && saveVersionOf(cur.save) > (Number(query.get('sv')) || SV_UNSTATED)) return err(req, res, 409, 'session_replaced'), true;
        // Đăng nhập (GET ?login=1, không token hợp lệ): cấp token mới và THU HỒI token cũ (MAX_TOKENS = 1) → máy đang dùng ID bị đá.
        // GET không login và không token: chỉ đọc (không cấp token, không ghi được) — máy bản cũ không đá được ai.
        let token;
        if (loginFlag) {
          token = randomBytes(16).toString('hex');
          // addToken chỉ đụng khoá token (nguyên tử), không ghi lại bản ghi save → không đè PUT song song (R2).
          await store.addToken(id, sha(token), MAX_TOKENS);
        }
        send(req, res, 200, { id: cur.id, name: cur.name, save: cur.save, updatedAt: cur.updatedAt, ...(token ? { token } : {}), serverNow: now() });
        return true;
      }
      // PUT với ID có thật: không token → 404; token sai/cũ (đã bị đá) → 409 session_replaced; cả hai KHÔNG tính là "đoán sai" (R4) và không ghi.
      if (!authed) return hasBearer ? (err(req, res, 409, 'session_replaced'), true) : (err(req, res, 404, 'not_found'), true);
      let body;
      // K-260101-451: máy không nén được (iOS < 16.4, app 0.9.6) gửi thô. Đã xác thực thì nhận thô tới trần sau giải nén: bị 413 ở đây
      // là máy chủ giữ bản cũ, rồi lần nhập lại ID đè mất đồ trên máy.
      try { body = JSON.parse(await readBody(req, res, MAX_INFLATED_BYTES, o.maxBytes ?? MAX_INFLATED_BYTES)); } catch (e) {
        return err(req, res, e?.code === 'too_large' ? 413 : 400, e?.code === 'too_large' ? 'too_large' : 'bad_request'), true;
      }
      if (!validSave(body?.save) || !validTs(body?.updatedAt)) return err(req, res, 400, 'bad_request'), true;
      // A-4: đọc lại SAU khi nhận thân yêu cầu (bản mới nhất trong kho). Kho Redis chỉ ghi khi bản đó chưa đổi (nhiều instance):
      // trả false → máy khác vừa ghi xen → đọc lại và xét lại.
      const tNow = now();
      const ts = Math.min(body.updatedAt, tNow + futureSlack);
      for (let tries = 0; tries < 3; tries++) {
        const fresh = await store.getAccount(id);
        if (!fresh) return err(req, res, 404, 'not_found'), true;
        // Máy còn bản cũ không được đè bản lưu định dạng mới hơn (mất đồ, điểm nghề mới): trả saved=false như khi giờ cũ hơn.
        if (!(ts > fresh.updatedAt && saveVersionOf(body.save) >= saveVersionOf(fresh.save))) {
          send(req, res, 200, { saved: false, save: fresh.save, updatedAt: fresh.updatedAt, name: fresh.name, serverNow: tNow });
          return true;
        }
        const rec = { ...fresh, save: body.save, updatedAt: ts };
        const size = bytesOf(rec);
        if (size > MAX_INFLATED_BYTES + RECORD_OVERHEAD) return err(req, res, 413, 'too_large'), true;
        // Trần kiểm ngay trong lệnh ghi của kho, không đọc tổng trước (K-260101-03).
        const put = await store.putAccount(id, rec, bytesOf(fresh), fresh, roomFor(size));
        if (put === 'full') return err(req, res, 503, 'full'), true;
        if (put !== false) {
          send(req, res, 200, { saved: true, updatedAt: ts, serverNow: tNow });
          return true;
        }
      }
      err(req, res, 503, 'store');
      return true;
    } catch (e) {
      if (e?.code === 'store') err(req, res, 503, 'store');
      else err(req, res, 500, 'server_error');
      return true;
    }
  }
  return { handle };
}
