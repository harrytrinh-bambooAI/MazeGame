#!/usr/bin/env node
// K-260101-448: kiểm cổng C04 và C10 qua API tài khoản, trên kho TRỐNG (máy chủ cục bộ, hoặc bản xem thử trỏ kho thử).
//   node tools/relay/kv-check.mjs --base http://127.0.0.1:PORT
// Tạo MỘT tài khoản thử tên «Thu» mỗi lần chạy. Không đọc env / token. Từ chối trang thật.
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

const LIVE = 'me-cung-anh-sang.vercel.app';
const ITEMS = 3000;

/** Bản lưu thử: 3.000 món cỡ như món thật, trên 512 KB khi chưa nén. */
export function bigSave(charId, n = ITEMS, saveVersion = 6) {
  const items = Array.from({ length: n }, (_, i) => ({
    id: `${charId}-it-${String(i).padStart(5, '0')}`, charId, templateId: 'sword_wood', level: 1 + (i % 30), rarity: 'common',
    variant: 'balanced', affixes: [{ stat: 'atk', value: i % 9 }], state: 'OWNED', source: 'DROP', createdAt: 1_700_000_000_000 + i, paidPrice: null, junk: false,
  }));
  return { format: 'mca-character', saveVersion, character: { id: charId, name: 'Thu', level: 30, exp: 100, gold: 12345 }, items };
}

export async function main(argv, { out = console.log } = {}) {
  const base = String(argv[argv.indexOf('--base') + 1] ?? '').replace(/\/+$/, '');
  if (!argv.includes('--base') || !/^https?:\/\//.test(base)) return out('Cách dùng: --base <http(s)://máy-chủ-thử>'), 2;
  if (new URL(base).hostname.toLowerCase().startsWith(LIVE)) return out('Từ chối: đây là trang thật.'), 2;
  let failed = 0;
  const check = (name, ok, detail = '') => {
    if (!ok) failed++;
    out(`${ok ? 'ĐẠT ' : 'HỎNG'} ${name}${detail ? ` · ${detail}` : ''}`);
  };
  const call = async (method, path, token, body) => {
    const r = await fetch(`${base}${path}`, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body });
    return { status: r.status, body: await r.json().catch(() => ({})) };
  };
  const put = (id, token, save, updatedAt, zip = true) => {
    const text = JSON.stringify({ save, updatedAt });
    return call('PUT', `/api/accounts/${id}`, token, zip ? gzipSync(text) : text);
  };

  const made = await call('POST', '/api/accounts', undefined, JSON.stringify({ name: 'Thu', save: { saveVersion: 6 }, updatedAt: 1 }));
  check('tạo tài khoản thử', made.status === 201, `HTTP ${made.status} id ${made.body.id ?? '-'}`);
  if (made.status !== 201) return 1;
  const { id, token } = made.body;

  const save = bigSave('c-thu');
  const raw = Buffer.byteLength(JSON.stringify({ save, updatedAt: 10 }));
  const zipped = gzipSync(JSON.stringify({ save, updatedAt: 10 })).length;
  const p = await put(id, token, save, 10);
  check('C04 gói trên 512 KB (nén) được lưu', raw > 512 * 1024 && p.body.saved === true, `thô ${raw} B · nén ${zipped} B · HTTP ${p.status}`);
  const got = await call('GET', `/api/accounts/${id}`, token);
  check('C04 kéo về đủ 3.000 món', got.body.save?.items?.length === ITEMS && JSON.stringify(got.body.save) === JSON.stringify(save), `${got.body.save?.items?.length ?? 0} món`);

  const older = await put(id, token, bigSave('c-thu', 1), 9);
  check('C10 giờ cũ hơn không đè', older.body.saved === false, `saved ${older.body.saved}`);
  const oldApp = await put(id, token, bigSave('c-thu', 1, 5), 99);
  check('C10 máy cũ (saveVersion thấp) không đè dù giờ mới hơn', oldApp.body.saved === false, `saved ${oldApp.body.saved}`);
  const after = await call('GET', `/api/accounts/${id}`, token);
  check('C10 kho vẫn giữ bản 3.000 món', after.body.save?.items?.length === ITEMS && after.body.updatedAt === 10);
  const login = await call('GET', `/api/accounts/${id}?login=1`);
  const kicked = await put(id, token, save, 100);
  check('C10 máy bị đăng nhập chỗ khác không ghi được', login.status === 200 && kicked.status === 409, `HTTP ${kicked.status}`);
  out(failed ? `KHÔNG ĐẠT: ${failed} mục` : 'ĐẠT cả');
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((c) => (process.exitCode = c), (e) => (console.error(e.message), (process.exitCode = 1)));
}
