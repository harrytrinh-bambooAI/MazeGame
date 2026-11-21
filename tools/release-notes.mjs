#!/usr/bin/env node
// In ra ghi chú phát hành của một phiên bản, lấy từ CHANGELOG.md.
// Dùng: node tools/release-notes.mjs 0.3.0   (hoặc v0.3.0; bỏ trống = "Chưa phát hành")
// Thoát mã 1 nếu không tìm thấy mục tương ứng (để CI dừng, tránh release trống).
import { readFileSync } from 'node:fs';

const arg = (process.argv[2] ?? '').replace(/^v/, '');
const want = arg || 'Chưa phát hành';
const lines = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8').split('\n');

const isHead = (l) => l.startsWith('## [');
const start = lines.findIndex((l) => isHead(l) && l.slice(4).startsWith(`${want}]`));
if (start < 0) {
  console.error(`CHANGELOG.md: không có mục "## [${want}]"`);
  process.exit(1);
}
let end = lines.findIndex((l, i) => i > start && isHead(l));
if (end < 0) end = lines.length;
const body = lines.slice(start + 1, end).join('\n').trim();
if (!body) {
  console.error(`CHANGELOG.md: mục "${want}" trống`);
  process.exit(1);
}
console.log(body);
