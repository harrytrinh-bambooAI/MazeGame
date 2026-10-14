// Đóng gói Design/**/*.dc.html thành canvas Claude Design: project/canvas.json + project/<file>.dc.html (phẳng).
// Dùng: node Design/_kit/build-canvas.mjs <thư-mục-đích>
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { join, relative, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DESIGN = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.argv[2];
if (!OUT) throw new Error('Cần thư mục đích');

const PAGES = [
  ['00-tong-quan', 'tong-quan', 'Tổng quan'],
  ['01-dinh-huong-my-thuat', 'my-thuat', '01 Mỹ thuật'],
  ['02-nhan-vat', 'nhan-vat', '02 Nhân vật'],
  ['03-ban-do', 'ban-do', '03 Bản đồ'],
  ['04-quai', 'quai', '04 Quái'],
  ['05-boss', 'boss', '05 Boss'],
  ['06-vat-pham', 'vat-pham', '06 Vật phẩm'],
  ['07-trang-bi', 'trang-bi', '07 Trang bị'],
  ['08-cua-hang', 'cua-hang', '08 Cửa hàng'],
  ['09-giao-dien', 'giao-dien', '09 Giao diện'],
  ['10-hoat-anh-hieu-ung', 'hoat-anh', '10 Hoạt ảnh & VFX'],
  ['11-am-thanh', 'am-thanh', '11 Âm thanh'],
];
const PER_ROW = 3;
const GAP_X = 80;
const GAP_Y = 120;
const INTERACTIVE = new Set(['sfx.dc.html']);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name.startsWith('_') ? [] : walk(p);
    return name.endsWith('.dc.html') ? [p] : [];
  });
}

const files = walk(DESIGN).sort();
const seen = new Map();
const boards = {};
const order = [];
const notes = {};
const pages = [];

mkdirSync(join(OUT, 'project'), { recursive: true });

for (const [folder, pageId, pageName] of PAGES) {
  const inPage = files.filter((f) => relative(DESIGN, f).split('/')[0] === folder);
  if (!inPage.length) continue;
  pages.push({ id: pageId, name: pageName });

  let x = 0, y = 0, rowH = 0, col = 0, rowW = 0, maxW = 0;
  for (const src of inPage) {
    const name = basename(src);
    if (seen.has(name)) throw new Error(`Trùng tên file: ${name} (${seen.get(name)} và ${src})`);
    seen.set(name, src);

    const html = readFileSync(src, 'utf8');
    const propsAttr = html.match(/data-props='([^']*)'/);
    if (!propsAttr) throw new Error(`Thiếu data-props: ${src}`);
    const props = JSON.parse(propsAttr[1].replace(/&#39;/g, "'").replace(/&amp;/g, '&'));
    const { width: w, height: h } = props.$preview ?? {};
    if (!w || !h) throw new Error(`Thiếu $preview: ${src}`);
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() ?? name;

    if (col === PER_ROW) { x = 0; y += rowH + GAP_Y; rowH = 0; col = 0; rowW = 0; }
    boards[name] = {
      x, y, w, h, title, page: pageId,
      ...(INTERACTIVE.has(name) ? { is_interactive: true } : {}),
    };
    order.push(name);
    copyFileSync(src, join(OUT, 'project', name));
    x += w + GAP_X; rowW += (col ? GAP_X : 0) + w; maxW = Math.max(maxW, rowW);
    rowH = Math.max(rowH, h); col++;
  }
  if (pageId !== 'tong-quan') {
    notes[`t-${pageId}`] = { x: 0, y: -300, text: pageName, kind: 'title1', maxW, page: pageId };
  }
}

// Main.dc.html phải là bảng đầu tiên (entry)
order.sort((a, b) => (a === 'Main.dc.html' ? -1 : b === 'Main.dc.html' ? 1 : 0));

const canvas = {
  v: 3,
  createdOnFiles: { v: 1, at: process.env.CANVAS_CREATED_AT ?? new Date().toISOString().replace(/\.\d+Z$/, 'Z') },
  title: 'Mê Cung Ánh Sáng — Game Design',
  launch: { view: 'canvas' },
  pages,
  boards,
  order,
  notes,
  designSystems: [],
};
writeFileSync(join(OUT, 'project', 'canvas.json'), JSON.stringify(canvas, null, 2));
console.log(JSON.stringify({ boards: order.length, pages: pages.map((p) => p.name) }));
