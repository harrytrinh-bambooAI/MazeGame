#!/usr/bin/env node
// Đổi ID đăng nhập một tài khoản trên kho Upstash Redis (K-251227-216). Chạy tay bởi chủ dự án, KHÔNG phải route Vercel.
//   node tools/relay/rename-id.mjs --list B                 → ID · tên · cấp (từ save) mọi tài khoản bắt đầu bằng B, cấp giảm dần
//   node tools/relay/rename-id.mjs --from B1234 --to B2018  → chạy thử (không ghi gì)
//   node tools/relay/rename-id.mjs --from B1234 --to B2018 --apply → ghi thật
// Khoá gắn với ID: mcas_acc:<id> (bản ghi + save) và mcas_tok:<id> (token thiết bị). Bộ đếm mcas_n / mcas_b không đổi (cùng số tài khoản, cùng độ dài ID).
// Env đọc trong tiến trình qua redisEnv (KV_REST_API_* hoặc UPSTASH_REDIS_REST_*); KHÔNG BAO GIỜ in URL/token.
import { pathToFileURL } from 'node:url';
import { redisEnv, redisPipeline } from './accounts-store.mjs';

const ID_RE = /^[A-Z]\d{4}$/;
const PREFIX = 'mcas_';
const A = (id) => `${PREFIX}acc:${id}`;
const T = (id) => `${PREFIX}tok:${id}`;
const fail = (msg) => Object.assign(new Error(msg), { code: 'refuse' });

/** Mọi tài khoản có ID bắt đầu bằng `letter`: [{id, name, level}] sắp theo cấp giảm dần (cấp lấy ở save.character.level). */
export async function listAccounts(cmd, letter) {
  if (!/^[A-Z]$/.test(letter ?? '')) throw fail('Chữ cái phải là một chữ in hoa A–Z.');
  const keys = [];
  let cursor = '0';
  do {
    const [r] = await cmd([['SCAN', cursor, 'MATCH', `${A(letter)}*`, 'COUNT', 500]]);
    cursor = String(r[0]);
    keys.push(...r[1]);
  } while (cursor !== '0');
  const ids = [...new Set(keys)].map((k) => k.slice(A('').length)).filter((id) => ID_RE.test(id));
  if (!ids.length) return [];
  const vals = await cmd(ids.map((id) => ['GET', A(id)]));
  const rows = [];
  ids.forEach((id, i) => {
    if (vals[i] == null) return;
    let rec = null;
    try { rec = JSON.parse(vals[i]); } catch { /* bản ghi hỏng: vẫn liệt kê */ }
    const lv = Number(rec?.save?.character?.level);
    rows.push({ id, name: String(rec?.name ?? '?'), level: Number.isFinite(lv) ? lv : 0 });
  });
  return rows.sort((a, b) => b.level - a.level || a.id.localeCompare(b.id));
}

/**
 * Chuyển tài khoản `from` sang `to`, giữ nguyên save và token. Mặc định chạy thử (apply=false: chỉ đọc).
 * Ghi Y trước (SET NX), kiểm lại, rồi mới xoá X; X bị ghi trong lúc chuyển (bé đang chơi) → gỡ Y, giữ X, báo thử lại.
 */
export async function renameId(cmd, from, to, { apply = false } = {}) {
  if (!ID_RE.test(from ?? '')) throw fail(`ID cũ sai định dạng: ${from}`);
  if (!ID_RE.test(to ?? '')) throw fail(`ID mới sai định dạng (cần 1 chữ in hoa + 4 số): ${to}`);
  if (from[0] !== to[0]) throw fail(`ID mới phải cùng chữ đầu với ID cũ (${from[0]}).`);
  if (from === to) throw fail('ID mới trùng ID cũ.');
  const [cur, tokens, hasTo, toksTo] = await cmd([['GET', A(from)], ['LRANGE', T(from), 0, -1], ['EXISTS', A(to)], ['EXISTS', T(to)]]);
  if (cur == null) throw fail(`Không có tài khoản ${from}.`);
  if (Number(hasTo) || Number(toksTo)) throw fail(`ID ${to} đã có người dùng — không ghi đè.`);
  const rec = JSON.parse(cur);
  const toks = Array.isArray(tokens) ? tokens : [];
  const info = { from, to, name: String(rec.name ?? '?'), level: Number(rec?.save?.character?.level) || 0, tokens: toks.length, applied: false };
  if (!apply) return info;

  const next = JSON.stringify({ ...rec, id: to });
  const [ok] = await cmd([['SET', A(to), next, 'NX']]);
  if (ok !== 'OK') throw fail(`ID ${to} vừa bị chiếm — không ghi đè.`);
  if (toks.length) await cmd([['RPUSH', T(to), ...toks]]);
  const [gotTo, gotToks, curAgain] = await cmd([['GET', A(to)], ['LRANGE', T(to), 0, -1], ['GET', A(from)]]);
  const sameToks = (Array.isArray(gotToks) ? gotToks : []).length === toks.length;
  if (gotTo !== next || !sameToks || curAgain !== cur) {
    await cmd([['DEL', A(to), T(to)]]);
    throw fail(curAgain !== cur ? `${from} vừa được lưu (có máy đang chơi) — đã hoàn tác, giữ nguyên ${from}; đóng game rồi chạy lại.` : `Ghi ${to} không khớp — đã hoàn tác, giữ nguyên ${from}.`);
  }
  await cmd([['DEL', A(from), T(from)]]);
  return { ...info, applied: true };
}

function arg(argv, name) {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
}

/** CLI. Trả mã thoát. `deps` chỉ để test. */
export async function main(argv, { env = process.env, fetch, out = console.log, err = console.error } = {}) {
  const r = redisEnv(env);
  if (!r) { err('Thiếu env Redis (KV_REST_API_URL/KV_REST_API_TOKEN). Chạy qua: vercel env run -e production -- node tools/relay/rename-id.mjs …'); return 2; }
  const cmd = redisPipeline({ ...r, fetch });
  try {
    const letter = arg(argv, '--list');
    if (letter !== undefined) {
      const rows = await listAccounts(cmd, letter.toUpperCase());
      if (!rows.length) out(`Không có tài khoản nào bắt đầu bằng ${letter.toUpperCase()}.`);
      for (const x of rows) out(`${x.id} · ${x.name} · cấp ${x.level}`);
      return 0;
    }
    const from = arg(argv, '--from');
    const to = arg(argv, '--to');
    if (!from || !to) { err('Cách dùng: --list <chữ> | --from <ID cũ> --to <ID mới> [--apply]'); return 2; }
    const apply = argv.includes('--apply');
    const x = await renameId(cmd, from.toUpperCase(), to.toUpperCase(), { apply });
    out(`${x.applied ? 'ĐÃ ĐỔI' : 'CHẠY THỬ (chưa ghi)'}: ${x.from} → ${x.to} · ${x.name} · cấp ${x.level} · ${x.tokens} token${x.applied ? '' : ' · thêm --apply để ghi thật'}`);
    return 0;
  } catch (e) {
    err(e?.code === 'refuse' ? `Từ chối: ${e.message}` : 'Lỗi kho (mạng hoặc Redis): ID cũ chưa bị xoá, save còn nguyên; chạy --list <chữ> để xem rồi báo Ben.');
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((c) => { process.exitCode = c; });
}
