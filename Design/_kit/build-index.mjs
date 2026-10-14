// Tạo lại Design/index.html (trình xem mọi bảng) từ Design/**/*.dc.html + _kit/index.template.html.
// Dùng: node Design/_kit/build-index.mjs   (hook Claude Code tự chạy khi có file .dc.html được ghi/sửa)
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DESIGN = join(dirname(fileURLToPath(import.meta.url)), '..');

// Tên nhóm hiển thị; thư mục mới chưa có ở đây sẽ dùng tên thư mục.
const GROUP_NAMES = {
  '00-tong-quan': 'Tổng quan',
  '01-dinh-huong-my-thuat': '01 · Định hướng mỹ thuật',
  '02-nhan-vat': '02 · Nhân vật',
  '03-ban-do': '03 · Bản đồ',
  '04-quai': '04 · Quái',
  '05-boss': '05 · Boss',
  '06-vat-pham': '06 · Vật phẩm',
  '07-trang-bi': '07 · Trang bị',
  '08-cua-hang': '08 · Cửa hàng',
  '09-giao-dien': '09 · Giao diện',
  '10-hoat-anh-hieu-ung': '10 · Hoạt ảnh & hiệu ứng',
  '11-am-thanh': '11 · Âm thanh',
};

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name.startsWith('_') || name.startsWith('.') ? [] : walk(p);
    return name.endsWith('.dc.html') ? [p] : [];
  });
}

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

const groups = new Map();
for (const file of walk(DESIGN).sort()) {
  const path = relative(DESIGN, file).split('\\').join('/');
  const top = path.split('/')[0];
  if (!path.includes('/')) continue; // bỏ file nằm ngay gốc Design/
  const html = readFileSync(file, 'utf8');
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() || path.split('/').pop());
  const size = html.match(/width:\s*(\d+)px;\s*height:\s*(\d+)px/);
  if (!groups.has(top)) groups.set(top, []);
  groups.get(top).push({
    path,
    title,
    w: size ? +size[1] : 1600,
    h: size ? +size[2] : 1200,
    interactive: false,
  });
}

const data = [...groups.keys()].sort().map((k) => ({ group: GROUP_NAMES[k] || k, items: groups.get(k) }));
const count = data.reduce((n, g) => n + g.items.length, 0);
const tpl = readFileSync(join(DESIGN, '_kit/index.template.html'), 'utf8');
const out = tpl.replace('__DATA__', () => JSON.stringify(data)).replace('__N__', String(count));

const target = join(DESIGN, 'index.html');
let prev = '';
try { prev = readFileSync(target, 'utf8'); } catch {}
if (prev !== out) {
  writeFileSync(target, out);
  console.log(`index.html: ${count} bảng (đã cập nhật)`);
} else {
  console.log(`index.html: ${count} bảng (không đổi)`);
}
