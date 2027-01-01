// Kho cho API tài khoản (ACC-06): lõi accounts.mjs chỉ nói chuyện với giao diện này (bất đồng bộ), nên chạy được trên
// tệp (relay cục bộ/LAN), bộ nhớ (test), hoặc Upstash Redis (Vercel Functions: instance serverless không chung bộ nhớ).
// Giao diện: getTokens(id) · addToken(id, hash, max) (token nằm riêng khỏi bản ghi save trên Redis; putAccount không đụng token) · getAccount(id) · getRev(id)? → chỉ updatedAt, không đọc cả bản lưu (kho mạng) · createAccount(id, rec, room) → true | false (ID đã có) | 'full' · putAccount(id, rec, prevBytes, prev, room) → false = bản đang giữ đã khác `prev` (bản getAccount trả), chưa ghi · 'full' = lớn thêm thì tổng byte vượt `room`, chưa ghi
//   `room` = trần tổng byte; kho kiểm và ghi trong CÙNG một bước nguyên tử (K-260101-03), nên gửi song song không vượt được.
//   stats() → {count, bytes} · incr(key, ttlMs) → số đếm trong cửa sổ (đặt TTL ở lần đầu) · decr(key, ttlMs) trả lại một suất · peek(keys[]) → số[] · flag(key, ttlMs).
// KHÔNG BAO GIỜ log/in token hay biến môi trường bí mật.
import { mkdirSync, readFileSync, readdirSync, statSync, openSync, writeSync, fsyncSync, closeSync, renameSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';

const bytesOf = (rec) => Buffer.byteLength(JSON.stringify(rec));

/** Bộ đếm có TTL trong bộ nhớ (dùng cho kho tệp và kho bộ nhớ). */
function memoryCounters(now) {
  const m = new Map();
  const live = (k) => {
    const e = m.get(k);
    if (!e) return null;
    if (e.exp <= now()) { m.delete(k); return null; }
    return e;
  };
  return {
    async incr(key, ttlMs) {
      if (m.size > 20000) for (const k of [...m.keys()]) live(k);
      const e = live(key);
      if (e) { e.v += 1; return e.v; }
      m.set(key, { v: 1, exp: now() + ttlMs });
      return 1;
    },
    async decr(key) { const e = live(key); if (e && e.v > 0) e.v -= 1; },
    async peek(keys) { return keys.map((k) => live(k)?.v ?? 0); },
    async flag(key, ttlMs) { m.set(key, { v: 1, exp: now() + ttlMs }); },
  };
}

export function memoryStore({ now = Date.now } = {}) {
  const accs = new Map();
  let total = 0;
  return {
    ...memoryCounters(now),
    async getAccount(id) { const s = accs.get(id); return s ? JSON.parse(s) : null; },
    // Không await giữa kiểm trần và ghi: nguyên tử trong tiến trình.
    async createAccount(id, rec, room = Infinity) {
      if (accs.has(id)) return false;
      const s = JSON.stringify(rec);
      if (total + Buffer.byteLength(s) > room) return 'full';
      accs.set(id, s);
      total += Buffer.byteLength(s);
      return true;
    },
    // putAccount KHÔNG ghi đè token: giữ danh sách token đang lưu (R2: GET cấp token và PUT ghi save không đè nhau).
    async putAccount(id, rec, _prevBytes, _prev, room = Infinity) {
      const cur = accs.get(id);
      const s = JSON.stringify({ ...rec, tokens: cur ? JSON.parse(cur).tokens ?? [] : rec.tokens });
      const delta = Buffer.byteLength(s) - Buffer.byteLength(cur ?? '');
      if (delta > 0 && total + delta > room) return 'full';
      total += delta;
      accs.set(id, s);
    },
    async getTokens(id) { const s = accs.get(id); return s ? JSON.parse(s).tokens ?? [] : []; },
    async addToken(id, hash, max) {
      const cur = accs.get(id);
      if (!cur) return;
      const rec = JSON.parse(cur);
      rec.tokens = [...(rec.tokens ?? []), hash].slice(-max);
      const s = JSON.stringify(rec);
      total += Buffer.byteLength(s) - Buffer.byteLength(cur);
      accs.set(id, s);
    },
    async stats() { return { count: accs.size, bytes: total }; },
  };
}

/** Kho tệp: một tệp JSON mỗi ID, ghi nguyên tử (tệp tạm + fsync + rename). Chỉ đúng khi MỘT tiến trình giữ thư mục. */
export function fileStore(dir, { now = Date.now } = {}) {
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
  const atomicWrite = (id, rec) => {
    mkdirSync(dir, { recursive: true });
    const tmp = join(dir, `.${id}.${randomBytes(4).toString('hex')}.tmp`);
    const data = Buffer.from(JSON.stringify(rec));
    try {
      const fd = openSync(tmp, 'w');
      try { writeSync(fd, data); fsyncSync(fd); } finally { closeSync(fd); }
      renameSync(tmp, join(dir, `${id}.json`));
    } catch (e) {
      try { unlinkSync(tmp); } catch { /* bỏ qua */ }
      throw e;
    }
    try { const dfd = openSync(dir, 'r'); try { fsyncSync(dfd); } finally { closeSync(dfd); } } catch { /* một số hệ điều hành không fsync thư mục */ }
    index().set(id, data.length);
  };
  return {
    ...memoryCounters(now),
    async getAccount(id) {
      try { return JSON.parse(readFileSync(join(dir, `${id}.json`), 'utf8')); } catch { return null; }
    },
    async createAccount(id, rec, room = Infinity) {
      if (index().has(id)) return false;
      if (totalBytes() + bytesOf(rec) > room) return 'full';
      atomicWrite(id, rec);
      return true;
    },
    // Đọc-ghi đồng bộ (không await ở giữa) nên nguyên tử trong một tiến trình; putAccount giữ nguyên token đang lưu (R2).
    async putAccount(id, rec, _prevBytes, _prev, room = Infinity) {
      let tokens = rec.tokens;
      try { tokens = JSON.parse(readFileSync(join(dir, `${id}.json`), 'utf8')).tokens ?? []; } catch { /* tệp chưa có */ }
      const next = { ...rec, tokens };
      const delta = bytesOf(next) - (index().get(id) ?? 0);
      if (delta > 0 && totalBytes() + delta > room) return 'full';
      atomicWrite(id, next);
    },
    async getTokens(id) {
      try { return JSON.parse(readFileSync(join(dir, `${id}.json`), 'utf8')).tokens ?? []; } catch { return []; }
    },
    async addToken(id, hash, max) {
      let rec;
      try { rec = JSON.parse(readFileSync(join(dir, `${id}.json`), 'utf8')); } catch { return; }
      atomicWrite(id, { ...rec, tokens: [...(rec.tokens ?? []), hash].slice(-max) });
    },
    async stats() { return { count: index().size, bytes: totalBytes() }; },
  };
}

/** Thông tin Upstash từ env (Vercel Marketplace đặt KV_REST_API_*; Upstash trực tiếp đặt UPSTASH_REDIS_REST_*). Không có → null. */
export function redisEnv(env = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

/** Ghi bản lưu CHỈ KHI bản đang giữ còn đúng bản đã đọc (so sha1) và còn chỗ, một lệnh nguyên tử giữa các instance. 0 = bản đã đổi · 2 = quá trần · 1 = đã ghi. */
const PUT_IF_UNCHANGED = "local v = redis.call('GET', KEYS[1]) if not v or redis.sha1hex(v) ~= ARGV[1] then return 0 end if tonumber(ARGV[3]) > 0 and tonumber(redis.call('GET', KEYS[2]) or '0') + tonumber(ARGV[3]) > tonumber(ARGV[4]) then return 2 end redis.call('SET', KEYS[1], ARGV[2]) redis.call('INCRBY', KEYS[2], ARGV[3]) return 1";
/** Tạo tài khoản CHỈ KHI ID mới và còn chỗ. KEYS: bản ghi, tổng byte, số tài khoản, token. ARGV: bản ghi, cỡ, trần, token…. 0 = ID đã có · 2 = quá trần · 1 = đã tạo. */
const CREATE_IF_ROOM = "if redis.call('EXISTS', KEYS[1]) == 1 then return 0 end if tonumber(redis.call('GET', KEYS[2]) or '0') + tonumber(ARGV[2]) > tonumber(ARGV[3]) then return 2 end redis.call('SET', KEYS[1], ARGV[1]) redis.call('INCRBY', KEYS[2], ARGV[2]) redis.call('INCR', KEYS[3]) for i = 4, #ARGV do redis.call('RPUSH', KEYS[4], ARGV[i]) end return 1";
/** JSON không có Infinity. */
const capArg = (room) => Math.min(room, Number.MAX_SAFE_INTEGER);

const storeError = () => Object.assign(new Error('store'), { code: 'store' });
/** Mọi khoá có tiền tố `mcas_` (DB-01: dùng chung Redis sos-gm2-kv): mcas_acc:<id> · mcas_tok:<id> · mcas_n · mcas_b · mcas_gg · mcas_gf:<ip> · mcas_gl:<ip> · mcas_rm:<ipHash> · mcas_rh */

/** Gói lệnh Upstash REST (/pipeline). Lỗi mạng/HTTP/lệnh → ném {code:'store'} (không kèm URL/token); lỗi lệnh có thêm `rejected` = mã lỗi viết hoa. Dùng chung cho redisStore và tools/relay/rename-id.mjs. */
export function redisPipeline({ url, token, fetch: f = globalThis.fetch }) {
  const base = String(url).replace(/\/+$/, '');
  return async (cmds) => {
    let r;
    try {
      r = await f(`${base}/pipeline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(cmds),
      });
    } catch { throw storeError(); }
    if (!r.ok) throw storeError();
    let out;
    try { out = await r.json(); } catch { throw storeError(); }
    if (!Array.isArray(out)) throw storeError();
    const bad = out.find((x) => x?.error !== undefined);
    // Chỉ giữ mã lỗi (ERR, NOPERM…): câu lỗi của nhà cung cấp có thể lặp lại khoá / nội dung.
    if (bad) throw Object.assign(storeError(), { rejected: /^[A-Z]+\b/.exec(String(bad.error))?.[0] ?? '' });
    return out.map((x) => x.result);
  };
}

/** Kho Upstash Redis qua REST (fetch). Lỗi mạng/HTTP → ném {code:'store'} (không kèm URL/token). */
export function redisStore({ url, token, fetch, prefix = 'mcas_' }) {
  const pipeline = redisPipeline({ url, token, fetch });
  const K = (s) => prefix + s;
  const A = (id) => K(`acc:${id}`);
  const T = (id) => K(`tok:${id}`); // token tách khoá riêng (danh sách băm): GET cấp token và PUT ghi save không đè nhau (R2)
  const strip = (rec) => { const { tokens: _t, ...r } = rec; return r; };
  const CNT = K('n');
  const BYTES = K('b');
  const raw = new WeakMap(); // bản ghi getAccount trả ra → chuỗi y nguyên đang nằm trong kho
  return {
    async getAccount(id) {
      const [v] = await pipeline([['GET', A(id)]]);
      if (v == null) return null;
      const rec = JSON.parse(v);
      raw.set(rec, v);
      return rec;
    },
    // updatedAt nằm cuối bản ghi: chỉ lấy đuôi, khỏi tải cả bản lưu về mỗi lượt hỏi (K-251231-972). Không đọc được đuôi → đọc cả bản ghi.
    async getRev(id) {
      let tail = '';
      try { [tail] = await pipeline([['GETRANGE', A(id), -40, -1]]); } catch (e) { if (e.rejected === undefined) throw e; }
      const m = /,"updatedAt":(\d+(?:\.\d+)?)\}$/.exec(tail ?? '');
      return m ? Number(m[1]) : (await this.getAccount(id))?.updatedAt ?? null;
    },
    async createAccount(id, rec, room = Infinity) {
      const s = JSON.stringify(strip(rec));
      const size = Buffer.byteLength(s);
      const toks = Array.isArray(rec.tokens) ? rec.tokens : [];
      try {
        const [code] = await pipeline([['EVAL', CREATE_IF_ROOM, 4, A(id), BYTES, CNT, T(id), s, size, capArg(room), ...toks]]);
        return Number(code) === 2 ? 'full' : Number(code) === 1;
      } catch (e) {
        if (e.rejected === undefined) throw e;
        // Không cho EVAL: ghi trước, INCRBY trả tổng mới, quá trần thì gỡ bản vừa tạo. Song song chỉ có thể từ chối dư, không vượt.
        console.warn(`[accounts] kho từ chối ghi nguyên tử (${e.rejected}), lùi về giữ-chỗ-rồi-trả`);
        const [ok] = await pipeline([['SET', A(id), s, 'NX']]);
        if (ok !== 'OK') return false;
        const [total] = await pipeline([['INCRBY', BYTES, size]]);
        if (Number(total) > room) {
          await pipeline([['DEL', A(id)], ['INCRBY', BYTES, -size]]);
          return 'full';
        }
        await pipeline([['INCR', CNT], ...(toks.length ? [['RPUSH', T(id), ...toks]] : [])]);
        return true;
      }
    },
    async putAccount(id, rec, _prevBytes, prev, room = Infinity) {
      const was = raw.get(prev);
      const s = JSON.stringify(strip(rec));
      const sum = createHash('sha1').update(was).digest('hex');
      const delta = Buffer.byteLength(s) - Buffer.byteLength(was);
      try {
        const [code] = await pipeline([['EVAL', PUT_IF_UNCHANGED, 2, A(id), BYTES, sum, s, delta, capArg(room)]]);
        return Number(code) === 2 ? 'full' : Number(code) === 1;
      } catch (e) {
        if (e.rejected === undefined) throw e;
        // Nhà cung cấp không cho EVAL: kiểm rồi ghi bằng lệnh thường (không còn nguyên tử giữa các instance).
        console.warn(`[accounts] kho từ chối ghi nguyên tử (${e.rejected}), lùi về kiểm-rồi-ghi`);
        const [now] = await pipeline([['GET', A(id)]]);
        if (now !== was) return false; // có máy ghi xen: lõi đọc lại và xét lại saveVersion
        // Giữ chỗ TRƯỚC khi ghi (INCRBY nguyên tử, trả tổng mới): quá trần hoặc không ghi được thì trả lại.
        const [total] = await pipeline([['INCRBY', BYTES, delta]]);
        const giveBack = () => pipeline([['INCRBY', BYTES, -delta]]);
        if (delta > 0 && Number(total) > room) {
          await giveBack();
          return 'full';
        }
        // XX: chỉ ghi lên bản ghi còn đó (rename-id / xoá xen giữa thì không dựng lại; tạo mới đi createAccount, không qua đây).
        let ok;
        try {
          [ok] = await pipeline([['SET', A(id), s, 'XX']]);
        } catch (e) {
          // SET hỏng: bị từ chối = chắc chắn chưa ghi. Mất mạng = chưa rõ: đọc lại, còn bản cũ mới trả chỗ (không đọc được thì để dư, không đếm thiếu).
          const unwritten = e.rejected !== undefined || (await pipeline([['GET', A(id)]]).then(([v]) => v === was, () => false));
          if (unwritten) await giveBack().catch(() => {});
          throw e;
        }
        if (ok !== 'OK') {
          await giveBack();
          return false;
        }
        return true;
      }
    },
    async getTokens(id) { const [l] = await pipeline([['LRANGE', T(id), 0, -1]]); return Array.isArray(l) ? l : []; },
    // RPUSH + LTRIM: mỗi lệnh nguyên tử trên khoá token riêng, không đụng khoá save.
    async addToken(id, hash, max) { await pipeline([['RPUSH', T(id), hash], ['LTRIM', T(id), -max, -1]]); },
    async stats() {
      const [n, b] = await pipeline([['GET', CNT], ['GET', BYTES]]);
      return { count: Number(n) || 0, bytes: Number(b) || 0 };
    },
    async incr(key, ttlMs) {
      // SET NX PX (đặt TTL khi tạo khoá) rồi INCR: chạy chắc trên Upstash (không dùng PEXPIRE NX).
      const r = await pipeline([['SET', K(key), 0, 'NX', 'PX', ttlMs], ['INCR', K(key)]]);
      return Number(r[1]);
    },
    // SET NX PX trước DECR: cửa sổ vừa hết hạn thì khoá mới vẫn có TTL, không để lại số âm sống mãi.
    async decr(key, ttlMs) { await pipeline([['SET', K(key), 0, 'NX', 'PX', ttlMs], ['DECR', K(key)]]); },
    async peek(keys) {
      const r = await pipeline(keys.map((k) => ['GET', K(k)]));
      return r.map((x) => Number(x) || 0);
    },
    async flag(key, ttlMs) { await pipeline([['SET', K(key), 1, 'PX', ttlMs]]); },
  };
}

export { bytesOf };
