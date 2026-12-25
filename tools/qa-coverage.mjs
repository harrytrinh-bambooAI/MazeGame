#!/usr/bin/env node
// qa-coverage: đo tỉ lệ TC đã test. Chạy: node tools/qa-coverage.mjs > Docs/qa/COVERAGE.md   (hoặc --write)
// Chỉ đọc Docs/qa/*.md, không phụ thuộc gói ngoài. Phiên bản script v1.00 · 2026-12-13 · June (QT-4)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const QA = path.join(ROOT, 'Docs', 'qa');
const NG = 70; // ngưỡng mục tiêu %
const ST = ['Pass', 'Fail', 'Blocked', 'UT', 'TBD'];
const cells = (l) => l.split('|').slice(1, -1).map((c) => c.trim());
const ID = /TC-[A-Z0-9]+-\d+-\d+/g;
const normStatus = (s) => {
  const t = s.replace(/[*`_]/g, '').trim();
  const m = /^(Pass|Fail|Blocked|UT|TBD|PENDING)\b/i.exec(t);
  if (!m) return null;
  const k = m[1].toLowerCase();
  return k === 'pending' || k === 'tbd' ? 'TBD' : k === 'ut' ? 'UT' : k[0].toUpperCase() + k.slice(1);
};

// 1. Đọc TC
const SCOPE_OUT = /\b3D\b|three\.?js|webgl/i; // quy tắc lọc: TC có nhãn 3D bị loại
const tcs = new Map();
let rawRows = 0;
const files = fs.readdirSync(QA).filter((f) => /^TC-.*\.md$/.test(f)).sort();
for (const f of files) {
  for (const l of fs.readFileSync(path.join(QA, f), 'utf8').split('\n')) {
    if (!l.startsWith('| TC-')) continue;
    rawRows++;
    const c = cells(l);
    const id = c[0];
    const loai = c[c.length - 3] || '';
    const test = c[c.length - 2] || '';
    const base = normStatus(c[c.length - 1] || '') || 'TBD';
    const testRaw = test;
    const group = id.split('-')[1];
    tcs.set(id, {
      id, group, loai: loai.replace(/[*`]/g, ''), hasTest: /\.(test|spec)\.ts|tests\//.test(test),
      e2e: /tests\/e2e\//.test(test), testRaw, manualNote: '', out3d: SCOPE_OUT.test(l), res: null, src: null, base,
    });
  }
}

// 2. Đọc kết quả theo ưu tiên P6I > P6H > P6G > P6F > P6D > P6C > P6B > OBSERVE > cột "Kết quả gần nhất"
const PRI = { P6I: 9, P6H: 8, P6G: 7, P6F: 6, P6D: 5, P6E: 4, P6C: 3, P6B: 2, OBS: 1, TC: 0 };
const apply = (id, st, src) => {
  const t = tcs.get(id);
  if (!t || !st) return;
  if (st === 'TBD') return; // TBD/PENDING của nguồn cao không che kết quả thật của nguồn thấp
  const sev = { Fail: 3, Pass: 2, Blocked: 1, UT: 1 };
  if (!t.res || PRI[src] > PRI[t.src] || (PRI[src] === PRI[t.src] && sev[st] > sev[t.res])) { t.res = st; t.src = src; }
};
const readTable = (file, src, section) => {
  const p = path.join(QA, file);
  if (!fs.existsSync(p)) return 0;
  let inSec = !section, n = 0, hdr = null;
  for (const l of fs.readFileSync(p, 'utf8').split('\n')) {
    if (l.startsWith('#')) { inSec = !section || section.test(l); hdr = null; continue; }
    if (!inSec || !l.startsWith('|')) continue;
    const c = cells(l);
    if (c[0] === 'Mã TC') { hdr = c.findIndex((x) => /^Kết quả( mới)?$/.test(x)); continue; }
    const m = c[0] && c[0].match(ID);
    if (!m) continue;
    let st = hdr >= 0 ? normStatus(c[hdr] || '') : null;
    if (!st) for (const x of c.slice(1)) { st = normStatus(x); if (st) break; }
    if (st) { apply(m[0], st, src); n++; }
  }
  return n;
};
const srcInfo = [];
const ls = fs.readdirSync(QA);
for (const f of ls.filter((x) => /^P6I-.*\.md$/.test(x)).sort()) srcInfo.push([f, readTable(f, 'P6I')]);
for (const f of ls.filter((x) => /^P6H-.*\.md$/.test(x)).sort()) srcInfo.push([f, readTable(f, 'P6H')]);
for (const f of ls.filter((x) => /^P6G-.*\.md$/.test(x)).sort()) srcInfo.push([f, readTable(f, 'P6G')]);
for (const f of ls.filter((x) => /^P6B-.*\.md$/.test(x)).sort()) srcInfo.push([f, readTable(f, 'P6B')]);
for (const f of ls.filter((x) => /^OBSERVE-.*\.md$/.test(x)).sort()) srcInfo.push([f + ' (mục TC Thủ công)', readTable(f, 'OBS', /TC Thủ công|TC thủ công/)]);
for (const f of ['P6E-auto.md', 'P6C-e2e.md', 'P6D-trace.md', 'P6F-e2e.md']) if (fs.existsSync(path.join(QA, f))) srcInfo.push([f, readTable(f, f.startsWith('P6C') ? 'P6C' : f.startsWith('P6D') ? 'P6D' : f.startsWith('P6F') ? 'P6F' : 'P6E')]);
// cột "Kết quả gần nhất" của TC (thấp nhất)
for (const t of tcs.values()) if (t.base !== 'TBD') apply(t.id, t.base, 'TC');

if (process.argv.includes('--list-pending')) { for (const t of tcs.values()) if (!t.res && t.loai === 'Tự động' && t.hasTest) console.log([t.id, t.e2e ? 'e2e' : 'vitest', t.testRaw.replace(/`/g, '')].join('\t')); process.exit(0); }
// 3. Phân loại
const zoneOf = { VIL: 'Làng', BOSS: 'Rừng', QUEST: 'Rừng', STORY: 'Rừng', FIRE: 'Rừng', M4MINE: 'Mỏ', M4SWAMP: 'Đầm', M4GEAR: 'Thành Cổ', M4CASTLE: 'Lâu Đài',
  PARTY: 'LAN', BAL: 'LAN', RACE: 'Đua', UI: 'UI/Mobile', MOBILE: 'UI/Mobile', KID: 'UI/Mobile', PARENT: 'UI/Mobile', M4X: 'Xuyên vùng' };
const ZONES = ['Làng', 'Rừng', 'Mỏ', 'Đầm', 'Thành Cổ', 'Lâu Đài', 'Xuyên vùng', 'LAN', 'Đua', 'UI/Mobile'];
const zero = () => ({ tong: 0, Pass: 0, Fail: 0, Blocked: 0, UT: 0, TBD: 0, tdChay: 0, thieu: 0, e2e: 0, thucong: 0 });
const add = (o, t) => {
  o.tong++;
  if (t.res) o[t.res]++;
  else if (t.loai === 'Tự động' && t.hasTest) { o.tdChay++; if (t.e2e) o.e2e++; }
  else { o.TBD++; if (t.loai === 'Thiếu') o.thieu++; else if (t.loai === 'Thủ công') o.thucong++; }
};
const inScope = [...tcs.values()].filter((t) => !t.out3d);
const out3d = tcs.size - inScope.length;
const G = {}, Z = {}, T = zero();
for (const t of inScope) { add((G[t.group] ||= zero()), t); add((Z[zoneOf[t.group] || 'Khác (lõi/hệ thống)'] ||= zero()), t); add(T, t); }
const pct = (o) => (o.tong ? (100 * (o.Pass + o.Fail)) / o.tong : 0);
const f1 = (x) => x.toFixed(1).replace('.', ',') + '%';
const row = (k, o) => `| ${k} | ${o.tong} | ${o.Pass} | ${o.Fail} | ${o.Blocked} | ${o.UT} | ${o.TBD} | ${o.tdChay} | ${f1(pct(o))} |`;
const hdr = '| Nhóm | Tổng | Pass | Fail | Blocked | UT | TBD | Tự động chưa chạy | % đã test |\n|---|---|---|---|---|---|---|---|---|';
const why = (o) => {
  const p = [['Thiếu test (chưa có TC chạy được)', o.thieu], ['Tự động chưa chạy: e2e cần Chrome/dev server', o.e2e], ['Tự động chưa chạy: vitest chưa chạy lại', o.tdChay - o.e2e],
    ['Thủ công chưa làm', o.thucong], ['Blocked (máy thật/dữ liệu)', o.Blocked], ['UT (chưa chắc, cần video/đo)', o.UT]].filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return p.map((x) => `${x[0]} ${x[1]}`).join('; ') || '—';
};
const avg = (obj) => { const v = Object.values(obj); return v.reduce((s, o) => s + pct(o), 0) / v.length; };
const done = T.Pass + T.Fail;
const grepTotal = rawRows; // đếm dòng "^| TC-" trong mọi TC-*.md
const today = new Date().toISOString().slice(0, 10);

const L = [];
L.push('# COVERAGE · Tỉ lệ TC đã test', `Phiên bản: v1.00 · ${today} · June (QT-4)`, '');
L.push('Sinh bằng `node tools/qa-coverage.mjs > Docs/qa/COVERAGE.md` (hoặc `--write`). Không sửa tay.', '');
L.push('## 1. Định nghĩa', '- **Tỉ lệ đã test = (Pass + Fail) / tổng TC trong phạm vi.** Blocked, UT, TBD, Tự động chưa chạy KHÔNG tính là đã test.',
  '- **Tỉ lệ đạt = Pass / (Pass + Fail).**', `- Mục tiêu Harry (13/12): trung bình ≥ ${NG}% (trừ 3D).`,
  `- **Tự động chưa chạy**: TC Loại Tự động đã trỏ tới tệp test nhưng chưa có kết quả chạy ở P6B/P6C/P6D/OBSERVE (không tính Pass).`, '');
L.push('## 2. Quy tắc', '- Nguồn TC: mọi `Docs/qa/TC-*.md` (dòng `| TC-…`).',
  '- Kết quả mới nhất của mỗi TC: P6I (mọi tệp `Docs/qa/P6I-*.md`, ưu tiên CAO NHẤT, trên P6H) > P6H > P6G > P6F > P6D > P6E > P6C > P6B > OBSERVE (chỉ mục TC Thủ công) > cột "Kết quả gần nhất" của TC. TBD/PENDING của nguồn cao không che kết quả thật của nguồn thấp. Cùng cấp xung đột: Fail thắng.',
  '- Phạm vi: bỏ TC có nhãn 3D (khớp `3D|three.js|webgl` trong dòng TC) và không có TC của nhánh 3D. Số TC bị loại: ' + out3d + '.',
  '- Phân vùng theo nhóm: Làng=VIL; Rừng=BOSS+QUEST+STORY+FIRE; Mỏ=M4MINE; Đầm=M4SWAMP; Thành Cổ=M4GEAR; Lâu Đài=M4CASTLE; Xuyên vùng=M4X; LAN=PARTY+BAL; Đua=RACE; UI/Mobile=UI+MOBILE+KID+PARENT; còn lại = "Khác (lõi/hệ thống)".', '',
  '**Nguồn đọc (số TC lấy được kết quả, trước khi hợp nhất):** ' + srcInfo.map((x) => `${x[0]} ${x[1]}`).join(' · '), '');
L.push('## 3. TỔNG', hdr, row('**TỔNG chung**', T), '',
  `- Đối soát tổng: script đếm ${tcs.size} TC duy nhất (${grepTotal} dòng \`| TC-\`); \`grep -c "^| TC-"\` cộng mọi TC-*.md = chạy lệnh ở mục 7. Trong phạm vi: ${inScope.length}.`,
  `- **Tỉ lệ đã test tổng: ${f1(pct(T))}** (${done}/${T.tong}) · **Tỉ lệ đạt: ${f1(done ? (100 * T.Pass) / done : 0)}** (${T.Pass}/${done}).`,
  `- **Trung bình các nhóm: ${f1(avg(G))}** (${Object.keys(G).length} nhóm) · trung bình các vùng: ${f1(avg(Z))} (${Object.keys(Z).length} vùng).`,
  `- Mục tiêu ≥ ${NG}%: ${pct(T) >= NG && avg(G) >= NG ? 'ĐẠT' : 'CHƯA ĐẠT'} (cần thêm ${Math.max(0, Math.ceil((NG * T.tong) / 100) - done)} TC có kết quả Pass/Fail để tổng chạm ${NG}%).`, '');
L.push('## 4. Theo nhóm TC', hdr, ...Object.keys(G).sort().map((k) => row(k, G[k])), '');
L.push('## 5. Theo vùng', hdr, ...[...ZONES, 'Khác (lõi/hệ thống)'].filter((k) => Z[k]).map((k) => row(k, Z[k])), '');
const low = (obj) => Object.entries(obj).filter(([, o]) => pct(o) < NG).sort((a, b) => pct(a[1]) - pct(b[1]));
L.push(`## 6. Nhóm / vùng dưới ${NG}% (thấp nhất trước)`, '| Nhóm | % đã test | Lý do chính (số TC) |', '|---|---|---|', ...low(G).map(([k, o]) => `| ${k} | ${f1(pct(o))} | ${why(o)} |`), '',
  '| Vùng | % đã test | Lý do chính (số TC) |', '|---|---|---|', ...low(Z).map(([k, o]) => `| ${k} | ${f1(pct(o))} | ${why(o)} |`), '');
L.push('## 7. Kiểm lại', '```', 'cat Docs/qa/TC-*.md | grep -c "^| TC-"', 'node tools/qa-coverage.mjs --write', '```', '',
  '## Lịch sử', '| Phiên bản | Ngày | Thay đổi | Ai |', '|---|---|---|---|', `| v1.00 | ${today} | Bản đầu: thước đo tỉ lệ đã test | June (QT-4) |`);
const text = L.join('\n') + '\n';
if (process.argv.includes('--write')) { fs.writeFileSync(path.join(QA, 'COVERAGE.md'), text); console.error('Ghi Docs/qa/COVERAGE.md'); } else process.stdout.write(text);
console.error(`[qa-coverage] script=${tcs.size} duy nhất / ${rawRows} dòng; grep=${rawRows}; trong phạm vi ${inScope.length}; đã test ${done} (${f1(pct(T))})`);
