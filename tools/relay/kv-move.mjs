#!/usr/bin/env node
// K-260101-448: bản CHẠY THỬ công cụ dời khoá `mcas_` giữa hai kho. Chỉ nối được redis-server trên máy (127.0.0.1, cổng khác 6379),
// không đọc env / token, không nói được với Upstash. Không xoá khoá nào. Quy trình: Docs/tech/TECH-DOI-KHO.md.
//   node tools/relay/kv-move.mjs --from <cổng> --to <cổng> --manifest m.json            → sao chép + đối chiếu
//   node tools/relay/kv-move.mjs --from <cổng> --to <cổng> --manifest m.json --verify   → chỉ đối chiếu
//   node tools/relay/kv-move.mjs --from <cổng> --to <cổng> --manifest m.json --late     → nhặt bản ghi vào kho cũ sau khi chép
import { createHash } from 'node:crypto';
import { connect } from 'node:net';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const PREFIX = 'mcas_';
const sha = (t) => createHash('sha256').update(t).digest('hex');
const digest = (e) => sha(JSON.stringify([e.type, e.value]));

/** Một câu trả lời RESP2 ở `at` → [giá trị, vị trí kế]; chưa đủ dữ liệu → null. */
function parse(b, at = 0) {
  const end = b.indexOf('\r\n', at);
  if (end < 0) return null;
  const head = b.toString('utf8', at + 1, end);
  const next = end + 2;
  const kind = String.fromCharCode(b[at]);
  if (kind === '+') return [head, next];
  if (kind === '-') return [new Error(head), next];
  if (kind === ':') return [Number(head), next];
  if (kind === '$') {
    const n = Number(head);
    if (n < 0) return [null, next];
    return b.length < next + n + 2 ? null : [b.toString('utf8', next, next + n), next + n + 2];
  }
  const out = [];
  let i = next;
  for (let k = 0; k < Number(head); k++) {
    const r = parse(b, i);
    if (!r) return null;
    out.push(r[0]);
    i = r[1];
  }
  return [out, i];
}

/** Nối redis-server trên máy. Trả `{cmd(args), close()}`. Cổng 6379 (Redis đang dùng của máy) bị từ chối. */
export async function connectLocal(port) {
  const p = Number(port);
  if (!Number.isInteger(p) || p <= 0 || p > 65535 || p === 6379) throw new Error(`Cổng không được phép: ${port}`);
  const sock = await new Promise((ok, fail) => {
    const s = connect(p, '127.0.0.1', () => ok(s));
    s.once('error', fail);
  });
  let buf = Buffer.alloc(0);
  const waiting = [];
  sock.on('data', (d) => {
    buf = Buffer.concat([buf, d]);
    for (let r = parse(buf); r; r = parse(buf)) {
      buf = buf.subarray(r[1]);
      waiting.shift()(r[0]);
    }
  });
  const raw = (args) =>
    new Promise((ok) => {
      waiting.push(ok);
      sock.write(`*${args.length}\r\n` + args.map((a) => `$${Buffer.byteLength(String(a))}\r\n${a}\r\n`).join(''));
    });
  return {
    raw,
    async cmd(...args) {
      const r = await raw(args);
      if (r instanceof Error) throw r;
      return r;
    },
    close: () => sock.destroy(),
  };
}

export async function listKeys(db) {
  const keys = new Set();
  let cursor = '0';
  do {
    const [next, found] = await db.cmd('SCAN', cursor, 'MATCH', `${PREFIX}*`, 'COUNT', 500);
    cursor = String(next);
    for (const k of found) keys.add(k);
  } while (cursor !== '0');
  return [...keys].sort();
}

/** `{type, value, ttl}` (ttl mili giây, -1 = sống mãi) hoặc null khi khoá không còn. */
export async function readKey(db, key) {
  const type = await db.cmd('TYPE', key);
  if (type === 'none') return null;
  if (type !== 'string' && type !== 'list') throw new Error(`Khoá ${key} kiểu lạ: ${type}`);
  const value = type === 'string' ? await db.cmd('GET', key) : await db.cmd('LRANGE', key, 0, -1);
  const ttl = await db.cmd('PTTL', key);
  return value === null || ttl === -2 ? null : { type, value, ttl };
}

/** Ghi đè một khoá, không DEL: chuỗi dùng SET, danh sách thêm vào cuối rồi cắt còn đúng phần mới. */
async function writeKey(db, key, e) {
  if (e.type === 'string') await db.cmd('SET', key, e.value);
  else {
    await db.cmd('RPUSH', key, ...e.value);
    await db.cmd('LTRIM', key, -e.value.length, -1);
  }
  await (e.ttl > 0 ? db.cmd('PEXPIRE', key, e.ttl) : db.cmd('PERSIST', key));
}

/**
 * Sao chép mọi khoá `mcas_`. Chạy lại được: khoá đã giống thì bỏ qua. `overwritten` giữ giá trị cũ của kho đích đã bị ghi đè (cho bước lùi).
 * `manifest` = băm từng khoá của kho nguồn lúc chép, dùng cho `applyLate`.
 */
export async function copyAll(src, dst) {
  const manifest = {};
  const overwritten = {};
  let copied = 0;
  for (const key of await listKeys(src)) {
    const e = await readKey(src, key);
    if (!e) continue; // hết hạn giữa chừng
    manifest[key] = digest(e);
    const old = await readKey(dst, key);
    if (old && digest(old) === manifest[key]) continue;
    if (old) overwritten[key] = old;
    await writeKey(dst, key, e);
    copied++;
  }
  return { manifest, overwritten, copied };
}

/** Đối chiếu đếm và băm từng khoá. Khoá có hạn sống được phép hết hạn giữa hai lần đọc; `extra` (chỉ có ở đích) chỉ báo, không xoá. */
export async function verify(src, dst, { ttlSlackMs = 5000 } = {}) {
  const [a, b] = [await listKeys(src), await listKeys(dst)];
  const missing = [];
  const diff = [];
  let compared = 0;
  let permanent = 0;
  for (const key of a) {
    const x = await readKey(src, key);
    if (!x) continue;
    const y = await readKey(dst, key);
    if (!y) {
      if (x.ttl < 0 || x.ttl > ttlSlackMs) missing.push(key);
      continue;
    }
    compared++;
    if (x.ttl < 0) permanent++;
    if (digest(x) !== digest(y) || x.ttl < 0 !== y.ttl < 0 || (x.ttl > 0 && Math.abs(x.ttl - y.ttl) > ttlSlackMs)) diff.push(key);
  }
  const inSrc = new Set(a);
  const extra = b.filter((k) => !inSrc.has(k));
  return { ok: !missing.length && !diff.length, source: a.length, target: b.length, compared, permanent, missing, diff, extra };
}

const newer = (a, b) => a.updatedAt > b.updatedAt && (a.save?.saveVersion ?? 0) >= (b.save?.saveVersion ?? 0);

/**
 * Sau khi chuyển: khoá nào ở kho cũ khác `manifest` là có ghi muộn. Kho mới chưa đổi khoá đó (hoặc chưa có) → chép sang
 * (bản ghi bé: chỉ khi mới hơn và định dạng không lùi, đúng luật máy chủ). Cả hai cùng đổi → không đè, trả về `conflicts` để người xem.
 * Bộ đếm `mcas_n` / `mcas_b` của kho mới được cộng theo bản ghi vừa chép. Khoá giới hạn tần suất bỏ qua (tự hết hạn).
 */
export async function applyLate(oldDb, newDb, manifest) {
  const applied = [];
  const conflicts = [];
  const skipped = [];
  for (const key of await listKeys(oldDb)) {
    const rest = key.slice(PREFIX.length);
    const isAcc = rest.startsWith('acc:');
    if (!isAcc && !rest.startsWith('tok:')) continue;
    const e = await readKey(oldDb, key);
    if (!e || digest(e) === manifest[key]) continue;
    const cur = await readKey(newDb, key);
    if (cur && digest(cur) === digest(e)) continue;
    if (cur && digest(cur) !== manifest[key]) {
      conflicts.push(key);
      continue;
    }
    if (isAcc && cur && !newer(JSON.parse(e.value), JSON.parse(cur.value))) {
      skipped.push(key);
      continue;
    }
    await writeKey(newDb, key, e);
    if (isAcc) {
      await newDb.cmd('INCRBY', `${PREFIX}b`, Buffer.byteLength(e.value) - (cur ? Buffer.byteLength(cur.value) : 0));
      if (!cur) await newDb.cmd('INCR', `${PREFIX}n`);
    }
    applied.push(key);
  }
  return { applied, conflicts, skipped };
}

const arg = (argv, name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);

export async function main(argv, { out = console.log } = {}) {
  const [from, to, file] = [arg(argv, '--from'), arg(argv, '--to'), arg(argv, '--manifest')];
  if (!from || !to || from === to || !file) {
    out('Cách dùng: --from <cổng> --to <cổng khác> --manifest <tệp> [--verify | --late]');
    return 2;
  }
  const src = await connectLocal(from);
  const dst = await connectLocal(to);
  try {
    if (argv.includes('--late')) {
      const r = await applyLate(src, dst, JSON.parse(readFileSync(file, 'utf8')).manifest);
      out(`ghi muộn: chép ${r.applied.length} · bỏ qua (cũ hơn) ${r.skipped.length} · xung đột ${r.conflicts.length} ${r.conflicts.join(' ')}`);
      return r.conflicts.length ? 1 : 0;
    }
    if (!argv.includes('--verify')) {
      const r = await copyAll(src, dst);
      // Tệp chứa băm khoá và giá trị cũ bị đè (có dữ liệu của bé): để ở máy chủ dự án, không đưa lên git.
      writeFileSync(file, JSON.stringify({ manifest: r.manifest, overwritten: r.overwritten }), { mode: 0o600 });
      out(`đã chép ${r.copied} / ${Object.keys(r.manifest).length} khoá`);
    }
    const v = await verify(src, dst);
    out(`đối chiếu: nguồn ${v.source} · đích ${v.target} · so ${v.compared} (sống mãi ${v.permanent}) · thiếu ${v.missing.length} · lệch ${v.diff.length} · thừa ở đích ${v.extra.length} → ${v.ok ? 'ĐẠT' : 'KHÔNG ĐẠT'}`);
    return v.ok ? 0 : 1;
  } finally {
    src.close();
    dst.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((c) => (process.exitCode = c), (e) => (console.error(e.message), (process.exitCode = 1)));
}
