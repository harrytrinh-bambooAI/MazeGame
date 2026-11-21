#!/usr/bin/env node
// Xuất bản sao THAM KHẢO (chỉ đọc) của toàn bộ dữ liệu game vào public/config/mac-dinh/<tên>.json
// để người kiểm thử biết có thể ghi đè trường nào trong public/config/overrides.json. Sửa các file này không có tác dụng.
// Chạy: npm run config:export
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'src/content/data');
const OUT = join(ROOT, 'public/config/mac-dinh');

mkdirSync(OUT, { recursive: true });
const files = readdirSync(DATA).filter((f) => f.endsWith('.json'));
for (const f of files) {
  const data = JSON.parse(readFileSync(join(DATA, f), 'utf8'));
  writeFileSync(join(OUT, f), `${JSON.stringify(data, null, 2)}\n`);
}
// Màn chơi: khóa "levels" là một mảng (gộp theo id).
const levelsDir = join(DATA, 'levels');
const levels = readdirSync(levelsDir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(levelsDir, f), 'utf8')));
writeFileSync(join(OUT, 'levels.json'), `${JSON.stringify(levels, null, 2)}\n`);
writeFileSync(
  join(OUT, '_DOC_TRUOC.txt'),
  'Bản sao THAM KHẢO dữ liệu mặc định (tạo bởi npm run config:export). Sửa ở đây KHÔNG có tác dụng.\n' +
    'Muốn đổi: chép phần cần đổi vào public/config/overrides.json (cùng tên khóa = tên file bỏ .json) rồi tải lại trang.\n' +
    'Hướng dẫn: Docs/engineering/CONFIG.md\n',
);
console.log(`Đã xuất ${files.length + 1} file vào ${OUT}`);
