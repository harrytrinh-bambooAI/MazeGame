#!/usr/bin/env node
// Công cụ đo cỗ máy Lối (US-091 AC-091-6-8, B-K-251229-328). CHỈ ĐO, không đổi số trong engines.json.
// Dùng: node tools/bench-engine.mjs  →  Docs/qa/tc091-r1/bench-engine.{md,json}
// Chạy tools/bench-engine.test.ts (vitest, sim headless tất định, 5 seed × 60 s) rồi dựng bảng so với khuôn mẫu Độc Lan.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'Docs/qa/tc091-r1');
mkdirSync(OUT, { recursive: true });
const json = join(OUT, 'bench-engine.json');

const r = spawnSync('npx', ['vitest', 'run', 'tools/bench-engine.test.ts'], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, BENCH_ENGINE: '1', BENCH_ENGINE_OUT: json } });
if (r.status !== 0) process.exit(r.status ?? 1);
const d = JSON.parse(readFileSync(json, 'utf8'));

/** Khuôn mẫu Độc Lan [tạm]: cấp 1 ≈ 90 (80–100), cấp 10 < 100, cấp 20 ≈ 100 (90–110), cấp 30 > 100, cấp 35–40 ≥ 400. */
const EXPECT = {
  1: [(x) => x >= 80 && x <= 100, '≈ 90'],
  10: [(x) => x < 100, '< 100'],
  20: [(x) => x >= 90 && x <= 110, '≈ 100'],
  30: [(x) => x > 100, '> 100'],
  35: [(x) => x >= 400, '≥ 400'],
  40: [(x) => x >= 400, '≥ 400'],
};
const f = (x, n = 0) => x.toFixed(n);
const NAME = { khien_day_len: 'Khiên Dày Lên', set_nhay: 'Sét Nhảy', dau_chong: 'Dấu Chồng' };
const L = [];
L.push('# Bảng đo cỗ máy Lối · AC-091-6-8', '', 'Phiên bản: v1.00 · ' + new Date().toLocaleDateString('sv') + ' · Will (Dev FE) · thẻ B-K-251229-328', '');
L.push('Mọi số là [tạm]. CHỈ ĐO, không chỉnh `engines.json`. Dữ liệu thô: `bench-engine.json`. Chạy lại: `node tools/bench-engine.mjs`.', '');
L.push('## Cách đo', '');
L.push(`- Sim headless tất định (\`World\`), bé nghề của Lối với đồ tham chiếu \`referenceHeroStats/Gear\` đúng cấp; ${d.foes} quái thường (Sói Thép Rêu) cùng cấp quanh bé, chết thì thế con mới; bé đuổi quái gần nhất, đánh thường mỗi 0,5 s, không dùng chiêu; bé không ngã (godMode) để đủ ${d.ticks / 60} s.`);
L.push(`- Mỗi ô: trung bình ${d.seeds.length} seed (${d.seeds.join(', ')}). DPS = tổng sát thương báo bởi \`enemyHit\` (gồm đòn cỗ máy) ÷ giây.`);
L.push('- **Chỉ số 100** = cùng bé, cấp, đồ, seed nhưng KHÔNG có Lối. Chỉ số = DPS có Lối ÷ DPS không Lối × 100 (min–max là chỉ số từng seed).');
L.push('- Tầng theo cấp: 1→T0, 10→T1, 20→T2, 30→T3, 40→T4; cấp 35 đo hai dòng: T4 mở sớm (⭐4) và T3 (⭐0). Chiêu lớn T4 (phím K) không dùng, chỉ đo phần cỗ máy bị động.');
L.push('- Khiên Dày Lên chỉ nổ khi bé chặn (bé Hộ vệ cầm khiên, không đang đánh, đòn trực diện): có quái đánh vào bé, cột "chặn" là số lần chặn / 60 s.', '');
L.push('## Bảng chỉ số', '');
L.push('| Lối | Cấp | Tầng · ⭐ | DPS tắt | DPS bật | **Chỉ số** | min–max | Khuôn mẫu | Kết luận | % sát thương từ cỗ máy | Đòn cỗ máy / 60 s | Chặn / 60 s | Đòn thường / quái chết |');
L.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const dev = [];
for (const r of d.rows) {
  const [ok, txt] = EXPECT[r.level];
  const good = ok(r.index);
  if (!good) dev.push(r);
  L.push(`| ${NAME[r.lane]} | ${r.level} | T${r.tier} · ⭐${r.stars} | ${f(r.dpsOff, 1)} | ${f(r.dpsOn, 1)} | **${f(r.index)}** | ${f(r.idxMin)}–${f(r.idxMax)} | ${txt} | ${good ? 'khớp' : '**LỆCH**'} | ${f(r.engShare * 100)}% | ${f(r.engHits)} | ${f(r.blocks, 1)} | ${f(r.hitsPerKill, 1)} |`);
}
L.push('', `Ô lệch khuôn mẫu: ${dev.length} / ${d.rows.length}.`, '');
for (const r of dev) L.push(`- ${NAME[r.lane]} cấp ${r.level} (T${r.tier}, ⭐${r.stars}): chỉ số ${f(r.index)}, mong đợi ${EXPECT[r.level][1]}.`);
L.push('', '## Đơn mục tiêu theo ⭐ (cấp 40, T4, một quái máu rất lớn)', '');
L.push('| Lối | ⭐ | Sát thương mỗi đòn thường | DPS tổng (gồm cỗ máy) | % từ cỗ máy | Đòn cỗ máy / 60 s | Chặn / 60 s |', '|---|---|---|---|---|---|---|');
for (const s of d.single) L.push(`| ${NAME[s.lane]} | ${s.stars} | ${f(s.directPerHit, 2)} | ${f(s.dps, 1)} | ${f(s.engShare * 100)}% | ${f(s.engHits)} | ${f(s.blocks, 1)} |`);
const same = ['khien_day_len', 'set_nhay', 'dau_chong'].every((id) => {
  const [a, b] = d.single.filter((s) => s.lane === id);
  return a.directPerHit === b.directPerHit;
});
L.push('', `Sát thương mỗi đòn thường giữa ⭐0 và ⭐5: ${same ? 'giống từng bit ở cả 3 Lối (khớp AC: ⭐ không tăng sát thương đơn)' : '**KHÁC** ở ít nhất một Lối'}.`, '');
L.push('## Lịch sử', '', '- v1.00 · ' + new Date().toLocaleDateString('sv') + ' · tạo bằng `tools/bench-engine.mjs` · Will (Dev FE)', '');
writeFileSync(join(OUT, 'bench-engine.md'), L.join('\n'));
console.log(L.join('\n'));
