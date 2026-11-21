#!/usr/bin/env node
// Tạo public/config/ten-goi.json — FILE TÊN GỌI sửa được khi chơi/kiểm thử (SKILL-01, NPC-01 chốt 2026-10-24):
// tên kỹ năng + biến thể, NPC (tên/vai/nhãn), pet + ngoại hình pet, Ấn kỹ năng, nghề. Game nạp file này TRƯỚC overrides.json
// (cùng định dạng ghi đè: mảng có "id" gộp theo id). Sửa tên → lưu → tải lại trang (F5).
// Chạy: npm run config:names           (không ghi đè file đã có)
//       npm run config:names -- --force (tạo lại từ dữ liệu gốc, mất tên đã sửa)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'src/content/data');
const OUT = join(ROOT, 'public/config/ten-goi.json');
const read = (f) => JSON.parse(readFileSync(join(DATA, f), 'utf8'));

if (existsSync(OUT) && !process.argv.includes('--force')) {
  console.log(`${OUT} đã có — giữ nguyên (thêm --force để tạo lại từ dữ liệu gốc).`);
  process.exit(0);
}

const skills = read('skills.json');
const progression = read('progression.json');
const out = {
  _huong_dan: [
    'File TÊN GỌI: đổi tên hiển thị trong game mà không cần build lại. Sửa giá trị "name"/"role"/"label", GIỮ NGUYÊN "id".',
    'Lưu file rồi tải lại trang (F5). Sai cú pháp → game dùng tên mặc định và báo lỗi chỉ rõ chỗ sai.',
    'skills: tên kỹ năng (mục có "variantOf" là dạng biến thể từ sách — tên tạm, SKILL-01). npcs: tên/vai/nhãn NPC ở làng và trong hội thoại.',
    'pets: tên + mô tả pet, tên ngoại hình pet. progression.skillBooks.runes: tên Ấn. classes: tên nghề.',
    'Thứ tự áp: ten-goi.json → overrides.json → bảng cấu hình trong game (Cài đặt). Lớp sau thắng lớp trước.',
  ],
  skills: skills.map((s) => ({ id: s.id, name: s.name, ...(s.variantOf ? { _bien_the_cua: s.variantOf } : {}) })),
  npcs: read('npcs.json').map((n) => ({ id: n.id, name: n.name, role: n.role, label: n.label })),
  pets: {
    pets: read('pets.json').pets.map((p) => ({ id: p.id, name: p.name, move: p.move })),
    skins: read('pets.json').skins.map((s) => ({ id: s.id, name: s.name })),
  },
  progression: { skillBooks: { runes: progression.skillBooks.runes.map((r) => ({ id: r.id, name: r.name })) } },
  classes: read('classes.json').map((c) => ({ id: c.id, name: c.name })),
};
writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
console.log(`Đã tạo ${OUT}`);
