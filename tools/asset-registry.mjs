// `npm run assets:registry [-- --label "<tên mục>"]`: sinh/cập nhật mục của phiên bản trong Docs/assets/ASSET-REGISTRY.md từ public/ (không viết tay).
// Mục cùng nhãn được thay; nhãn mới được thêm. Phiên bản sổ chỉ tăng khi nội dung một mục đã có bị đổi.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { buildAssetManifest } from './assetManifest.mjs';

const root = new URL('..', import.meta.url).pathname;
const pub = join(root, 'public');
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const paths = walk(pub).map((f) => relative(pub, f).split('\\').join('/'));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const li = process.argv.indexOf('--label');
const label = li > 0 ? process.argv[li + 1] : pkg.version;
const m = buildAssetManifest({ paths, read: (p) => readFileSync(join(pub, p)), appVersion: pkg.version });

const frames = (s) => `${s.frames['1']}/${s.frames['2']}`;
const section = [
  `## ${label}`,
  '',
  `Bản app ${m.appVersion} · mã sổ ${m.version} · ${m.sets.length} atlas · ${Object.keys(m.files).length} tệp tĩnh ngoài build/ (đường dẫn → mã băm: dist/assets/asset-manifest.json)`,
  '',
  '| Bộ (atlas) | Nhóm | Frame @1x/@2x | Đường dẫn @1x | Mã băm png @1x |',
  '|---|---|---|---|---|',
  ...m.sets.map((s) => `| ${s.key} | ${s.group} | ${frames(s)} | ${s.png['1'].path} | ${s.png['1'].hash} |`),
  '',
].join('\n');

const file = join(root, 'Docs/assets/ASSET-REGISTRY.md');
const today = new Date().toISOString().slice(0, 10);
const head = (v) => `# Sổ tài nguyên theo phiên bản (tự sinh bằng \`npm run assets:registry\`, không sửa tay)\nPhiên bản: ${v} · ${today}\n`;
let ver = 'v1.00';
let hist = [];
let secs = new Map();
if (existsSync(file)) {
  const t = readFileSync(file, 'utf8');
  ver = /Phiên bản: (v\d+\.\d+)/.exec(t)?.[1] ?? ver;
  hist = t.split('## Lịch sử\n')[1]?.split('\n').filter(Boolean) ?? [];
  for (const part of t.split('\n## ').slice(1)) {
    const [title] = part.split('\n');
    if (title !== 'Lịch sử') secs.set(title, `## ${part}`.trimEnd() + '\n');
  }
}
const old = secs.get(label);
const next = section.trimEnd() + '\n';
if (old !== next) {
  if (old) ver = `v${ver.slice(1).split('.')[0]}.${String(Number(ver.split('.')[1]) + 1).padStart(2, '0')}`;
  hist.unshift(`- ${ver} · ${today} · ${old ? 'cập nhật' : 'thêm'} mục ${label} · assets:registry`);
  secs.set(label, next);
}
mkdirSync(join(root, 'Docs/assets'), { recursive: true });
writeFileSync(file, [head(ver), ...secs.values(), '## Lịch sử', ...hist, ''].join('\n'));
console.log(`ASSET-REGISTRY ${ver}: mục "${label}" ${old === next ? 'không đổi' : 'đã ghi'} (${m.sets.length} atlas)`);
