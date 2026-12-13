#!/usr/bin/env node
// Tạo lại baseline golden CHỈ cho kịch bản M4 (PD-418, Docs/qa/GOLDEN.md).
// Dùng: npm run golden:update-m4 -- <id…>
// - Từ chối khi không có id, khi có id thuộc nhóm frozen (Rừng/Làng/lõi) hoặc id không phải M4.
// - Chạy vitest src/sim/golden/golden.test.ts với GOLDEN_UPDATE_M4 → chỉ thay baseline của các id đó.
// - In báo cáo khác biệt (kịch bản nào, trường nào đổi) ra stdout và NỐI THÊM vào Docs/qa/golden-m4-diff.md (có ngày).
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCEN = join(ROOT, 'src/sim/golden/scenarios.ts');
const DOC = join(ROOT, 'Docs/qa/golden-m4-diff.md');

/** Đọc danh sách tường minh `export const <NAME>: readonly string[] = [ … ];` trong scenarios.ts. */
export function readIdList(src, name) {
  const m = new RegExp(`export const ${name}[^=]*=\\s*\\[([\\s\\S]*?)\\];`).exec(src);
  if (!m) throw new Error(`không thấy ${name} trong scenarios.ts`);
  return [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
}

/** Kiểm danh sách id; trả về lý do từ chối hoặc null. */
export function checkIds(ids, frozen, m4) {
  if (!ids.length) return 'không có id. Dùng: npm run golden:update-m4 -- <id M4…>';
  const fz = ids.filter((id) => frozen.includes(id));
  if (fz.length) return `id thuộc nhóm frozen (PD-418 cấm tạo lại): ${fz.join(', ')}`;
  const unk = ids.filter((id) => !m4.includes(id));
  if (unk.length) return `id không phải kịch bản M4: ${unk.join(', ')}`;
  return null;
}

/** Báo cáo markdown từ danh sách { id, fields }. */
export function renderReport(report, when) {
  const lines = [`## ${when} · golden:update-m4 ${report.map((r) => r.id).join(' ')}`, ''];
  for (const r of report) {
    if (!r.fields) lines.push(`- \`${r.id}\`: KHÔNG chạy được (xem lỗi vitest)`);
    else if (!r.fields.length) lines.push(`- \`${r.id}\`: không khác biệt`);
    else {
      lines.push(`- \`${r.id}\`: ${r.fields.length} trường đổi`);
      for (const f of r.fields) lines.push(`  - ${f.field}: ${f.before} → ${f.after}`);
    }
  }
  lines.push('', 'Lý do / story đã duyệt / Ben soát / dòng PD: _(điền trước khi gộp)_', '');
  return lines.join('\n');
}

function main() {
  const ids = [...new Set(process.argv.slice(2).filter((a) => a !== '--'))];
  const src = readFileSync(SCEN, 'utf8');
  const why = checkIds(ids, readIdList(src, 'FROZEN_IDS'), readIdList(src, 'M4_IDS'));
  if (why) {
    console.error(`golden:update-m4 từ chối: ${why}`);
    process.exit(2);
  }
  const tmp = mkdtempSync(join(tmpdir(), 'golden-m4-'));
  const reportFile = join(tmp, 'report.json');
  const res = spawnSync('npx', ['vitest', 'run', 'src/sim/golden/golden.test.ts', '--maxWorkers=2'], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, GOLDEN_UPDATE_M4: ids.join(','), GOLDEN_UPDATE_REPORT: reportFile },
  });
  if (!existsSync(reportFile)) {
    rmSync(tmp, { recursive: true, force: true });
    console.error('golden:update-m4: vitest không ghi báo cáo — baseline không đổi.');
    process.exit(res.status || 1);
  }
  const report = JSON.parse(readFileSync(reportFile, 'utf8'));
  rmSync(tmp, { recursive: true, force: true });
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const when = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const md = renderReport(report, when);
  console.log('\n' + md);
  if (!existsSync(DOC)) writeFileSync(DOC, 'Phiên bản: v1.00 · 2026-12-13\n\n# Báo cáo khác biệt golden M4 (PD-418)\n\nNhật ký nối thêm do `npm run golden:update-m4` ghi; quy trình: Docs/qa/GOLDEN.md.\n\n');
  appendFileSync(DOC, md + '\n');
  process.exit(res.status ?? 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
