#!/usr/bin/env node
// Công cụ đo cỗ máy Lối (US-091 AC-091-6-8, B-K-251229-328; B-K-251229-329 Ben: dòng cấp 35 T3 ⭐0 xét theo khuôn T3, bảng trước/sau; B-K-251229-335 Ben: bảng tầng theo cấp; K-251229-354 Ben: cột chiêu kích qua chuỗi, trước/sau v1.03 → v1.04). CHỈ ĐO, không đổi số trong engines.json.
// Dùng: node tools/bench-engine.mjs  →  Docs/qa/tc091-r1/bench-engine.{md,json}
// Chạy tools/bench-engine.test.ts (vitest, sim headless tất định, 5 seed × 60 s) rồi dựng bảng so với khuôn mẫu Độc Lan.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'Docs/qa/tc091-r1');
mkdirSync(OUT, { recursive: true });
const json = join(OUT, 'bench-engine.json');

const r = spawnSync('npx', ['vitest', 'run', 'tools/bench-engine.test.ts'], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, BENCH_ENGINE: '1', BENCH_ENGINE_OUT: json } });
if (r.status !== 0) process.exit(r.status ?? 1);
const d = JSON.parse(readFileSync(json, 'utf8'));
// Ảnh chụp lần đo v1.03 (trước K-251229-354: CHUỖI theo tầng, bé Lối CHUỖI dùng chiêu bộ nghề): có thì in bảng trước/sau.
const prevPath = join(OUT, 'bench-engine.v1.03.json');
const prev = existsSync(prevPath) ? JSON.parse(readFileSync(prevPath, 'utf8')) : null;

/** Khuôn mẫu Độc Lan [tạm]: cấp 1 ≈ 90 (80–100), cấp 10 < 100, cấp 20 ≈ 100 (90–110), cấp 30 > 100, cấp 35–40 ≥ 400. */
const EXPECT = {
  1: [(x) => x >= 80 && x <= 100, '≈ 90'],
  10: [(x) => x < 100, '< 100'],
  20: [(x) => x >= 90 && x <= 110, '≈ 100'],
  30: [(x) => x > 100, '> 100'],
  35: [(x) => x >= 400, '≥ 400'],
  40: [(x) => x >= 400, '≥ 400'],
};
/** Cấp 35 chưa mở T4 (⭐ < 4) vẫn là T3: khuôn §0.3 đặt ≥ 400 cho T4 ("Cấp 35–40 · T4 · 3đ"), T3 theo dòng cấp 30 (> 100). */
const expectOf = (r) => EXPECT[r.level === 35 && r.tier < 4 ? 30 : r.level];
const f = (x, n = 0) => x.toFixed(n);
const NAME = { khien_day_len: 'Khiên Dày Lên', set_nhay: 'Sét Nhảy', dau_chong: 'Dấu Chồng', giao_xuyen_nay: 'Giáo Xuyên Nảy', phep_kich_phep: 'Phép Kích Phép (CHUỖI)', ha_mot_no_nhieu: 'Hạ Một Nổ Nhiều (CHUỖI)' };
/** Lối CHUỖI (K-251229-345): bé bấm K mỗi 1 s ở cả hai lượt bật / tắt (cần tung chiêu); Lối khác không bấm. */
const L = [];
L.push('# Bảng đo cỗ máy Lối · AC-091-6-8', '', 'Phiên bản: v1.04 · ' + new Date().toLocaleDateString('sv') + ' · Ben (Tech Lead) · thẻ K-251229-354 (v1.03 Justin K-251229-344, v1.02 Ben B-K-251229-335, v1.01 Ben B-K-251229-329, v1.00 Will B-K-251229-328)', '');
L.push('Mọi số là [tạm]. Công cụ CHỈ ĐO; số trong `engines.json` chỉnh tay ở B-K-251229-329, B-K-251229-335, K-251229-344 (Khiên Dày Lên cấp 10, 3 Lối thứ 2) và K-251229-354 (2 Lối CHUỖI). Dữ liệu thô: `bench-engine.json` (v1.00: `bench-engine.v1.00.json`, v1.01: `bench-engine.v1.01.json`, v1.02: `bench-engine.v1.02.json`, v1.03: `bench-engine.v1.03.json`). Chạy lại: `node tools/bench-engine.mjs`.', '');
L.push('## Cách đo', '');
L.push(`- Sim headless tất định (\`World\`), bé nghề của Lối với đồ tham chiếu \`referenceHeroStats/Gear\` đúng cấp; ${d.foes} quái thường (Sói Thép Rêu) cùng cấp quanh bé, chết thì thế con mới; bé đuổi quái gần nhất, đánh thường mỗi 0,5 s, không dùng chiêu; bé không ngã (godMode) để đủ ${d.ticks / 60} s.`);
L.push(`- Mỗi ô: trung bình ${d.seeds.length} seed (${d.seeds.join(', ')}). DPS = tổng sát thương báo bởi \`enemyHit\` (gồm đòn cỗ máy) ÷ giây; số này tính cả phần dư khi quái đã hết máu (overkill), nên chỉ số rất cao ở T3–T4 là trần trên, không phải tốc độ hạ quái.`);
L.push('- **Chỉ số 100** = cùng bé, cấp, đồ, seed nhưng KHÔNG có Lối. Chỉ số = DPS có Lối ÷ DPS không Lối × 100 (min–max là chỉ số từng seed).');
L.push('- Tầng theo cấp: 1→T0, 10→T1, 20→T2, 30→T3, 40→T4; cấp 35 đo hai dòng: T4 mở sớm (⭐4) và T3 (⭐0). Chiêu lớn T4 (phím K) không dùng, chỉ đo phần cỗ máy bị động.');
L.push('- Dòng cấp 35 T3 ⭐0 (chưa mở T4 sớm) xét theo khuôn T3 (> 100), không theo ≥ 400: kế hoạch §0.3 đặt mốc ≥ 400 cho T4 ("Cấp 35–40 · T4 · 3đ"), T3 là 140. Theo luật cũ (≥ 400) thì dòng này thêm 2 ô lệch (Khiên, Dấu Chồng).');
L.push('- Lối CHUỖI (K-251229-354): bé có 3 ô chiêu theo bộ nghề như khi chơi thật (`kitSkillsFor`, CLASS_KIT_LIVE: cấp 1 chưa có chiêu, cấp 10 có 2, cấp 20+ có 3) và bấm K mỗi 1 s ở cả lượt bật lẫn tắt; Lối khác giữ `skillsFor` cũ, không bấm (số y bản v1.03). Đòn của chiêu kích qua chuỗi không mang dấu cỗ máy nên cột "% sát thương từ cỗ máy" của CHUỖI là 0; cột "Chiêu kích qua chuỗi / 60 s" đếm `skillCast` phát trong bước cỗ máy.');
L.push('- Khiên Dày Lên chỉ nổ khi bé chặn (bé Hộ vệ cầm khiên, không đang đánh, đòn trực diện): có quái đánh vào bé, cột "chặn" là số lần chặn / 60 s.', '');
L.push('## Bảng chỉ số', '');
L.push('| Lối | Cấp | Tầng · ⭐ | DPS tắt | DPS bật | **Chỉ số** | min–max | Khuôn mẫu | Kết luận | % sát thương từ cỗ máy | Đòn cỗ máy / 60 s | Chặn / 60 s | Đòn thường / quái chết | Chiêu kích qua chuỗi / 60 s |');
L.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const dev = [];
for (const r of d.rows) {
  const [ok, txt] = expectOf(r);
  const good = ok(r.index);
  if (!good) dev.push(r);
  L.push(`| ${NAME[r.lane] ?? r.lane} | ${r.level} | T${r.tier} · ⭐${r.stars} | ${f(r.dpsOff, 1)} | ${f(r.dpsOn, 1)} | **${f(r.index)}** | ${f(r.idxMin)}–${f(r.idxMax)} | ${txt} | ${good ? 'khớp' : '**LỆCH**'} | ${f(r.engShare * 100)}% | ${f(r.engHits)} | ${f(r.blocks, 1)} | ${f(r.hitsPerKill, 1)} | ${f(r.chainCasts ?? 0, 1)} |`);
}
L.push('', `Ô lệch khuôn mẫu: ${dev.length} / ${d.rows.length}.`, '');
/** Lý do ô còn lệch sau B-K-251229-329 (chỉ chỉnh số, không đổi logic cỗ máy); đề xuất cho 0.9.2. */
const WHY = {};
const T4LOCK = 'T4 đang khoá (t4Live=false, PD-516): đo như T3, khuôn ≥ 400 chuyển CR sang 0.9.7 cùng Giáp Cỗ Máy (PD-522, PD-534).';
for (const r of dev) L.push(`- ${NAME[r.lane] ?? r.lane} cấp ${r.level} (T${r.tier}, ⭐${r.stars}): chỉ số ${f(r.index)}, mong đợi ${expectOf(r)[1]}.${WHY[`${r.lane}:${r.level}`] ?? (r.tier === 4 ? ' Lý do: ' + T4LOCK : '') ? ' Lý do: ' + (WHY[`${r.lane}:${r.level}`] ?? T4LOCK) : ''}`);
L.push('', 'Số đã chỉnh trong `engines.json` (B-K-251229-329): Khiên T0 cap 1 (lớp khiên, chưa nổ), T3 ngưỡng 2 · cap 2 · nổ 2,0×; Sét T0 1 nhảy · 0,02× (sét nhỏ, gần như không sát thương), T1 1 nhảy · tầm 1 ô · 0,02×, T2 2 nhảy · tầm 1,5 ô · 0,1×; Dấu Chồng T1–T4 ngưỡng 1 · cap 1 (quái thường chết sau 2–2,4 đòn nên ngưỡng ≥ 2 không bao giờ nổ), nổ 0,05 / 0,03 / 0,5 / 1,8×. Ô cấp 1–10 của Sét và cấp 10 của Dấu Chồng đạt ≤ 100 nhờ cỗ máy rất nhỏ (1–6% sát thương) và dao động sim; biên mỏng, đổi sim có thể lật.', '', 'Số đã chỉnh thêm (B-K-251229-335, O-5 TC-091 R2: tầng sau không được yếu hơn tầng trước): Khiên T2 ngưỡng 4 → 3, cap 4 → 3 (T2 = T1 nhưng nổ to hơn, vùng rộng hơn); Sét T0 tầm 2,0 → 1,2 ô, T1 tầm 1,0 → 1,3 ô (T2 giữ 1,5 ô); Dấu Chồng T0 nổ 0,6 → 0,05 (bằng T1, ngưỡng 2 nên kém T1), T2 nổ 0,03 → 0,05 (bằng T1), vùng nổ 2,0 → 2,1 ô. Không đổi T3, T4 (T4 khoá, t4Live=false).');
L.push('', 'Số đã chỉnh (K-251229-354, 2 Lối CHUỖI; khoá có sẵn trong LaneParams, thêm nghĩa cho CHUỖI): `burstMul` = hệ số sát thương (`damageMul`) của chiêu kích qua chuỗi, `threshold` = số lần bé tự tung chiêu cho một lần kích. Phép Kích Phép T0 ngưỡng 3 · 0,1× / T1 ngưỡng 2 · 0,15× / T2 ngưỡng 2 · 0,3× / T3 mỗi lần · 2× / T4 như T3; Hạ Một Nổ Nhiều giữ tầm 2,0 → 4,0 ô, thêm 0,25 / 0,5 / 1 / 4 / 4×. Ngưỡng 2 ở cấp 20 vì chiêu ô L (Vòng Băng) làm chậm quái 5 s, phần làm chậm không theo hệ số sát thương: kích mỗi lần thì chỉ số ≥ 111 dù 0,1×.');
// Tầng theo cấp (B-K-251229-335): cùng cấp, T0..T3 ⭐0. Ô = chỉ số (sát thương cỗ máy, % DPS không Lối).
// CHUỖI: cỗ máy = chiêu kích qua chuỗi / 60 s × burstMul của tầng (đòn chiêu không mang dấu cỗ máy).
const MUL = Object.fromEntries(JSON.parse(readFileSync(join(ROOT, 'src/content/data/engines.json'), 'utf8')).lanes.filter((l) => l.engine === 'chain').map((l) => [l.id, l.tiers.map((t) => t.params.burstMul ?? 1)]));
const engOf = (r) => (MUL[r.lane] ? (r.chainCasts ?? 0) * MUL[r.lane][r.tier] : r.index * r.engShare);
const cell = (r) => `${f(r.index)} (${f(engOf(r), 1)})`;
const up = (xs) => xs.every((x, i) => i === 0 || x >= xs[i - 1]);
const tierRows = (dd) => {
  const m = new Map();
  for (const r of dd?.tiers ?? []) m.set(`${r.lane}:${r.level}`, [...(m.get(`${r.lane}:${r.level}`) ?? []), r].sort((a, b) => a.tier - b.tier));
  return m;
};
const T = tierRows(d), TP = tierRows(prev);
L.push('', '## Tầng theo cấp (cùng cấp, T0 → T3, ⭐0)', '');
L.push('Mỗi ô: **chỉ số** (sát thương cỗ máy tính bằng % DPS không Lối; Lối CHUỖI: chiêu kích qua chuỗi / 60 s × `burstMul`). Tầng sau không yếu hơn tầng trước khi (1) tham số trội: tầm / số nhảy / hệ số nổ / vùng nổ không giảm, ngưỡng nổ không tăng; (2) sát thương cỗ máy đo được không giảm. Chỉ số tổng dao động ±10 theo seed khi cỗ máy < 10% sát thương (một đòn cỗ máy làm lệch nhịp quái chết, quái thế chỗ), nên cột "chỉ số" chỉ để tham khảo: vd. Sét T0 tầm 1,0 ô đo 107 còn tầm 2,0 ô đo 96 ở cấp 1. T4 khoá (t4Live=false), không đo.', '');
L.push('| Lối | Cấp | T0 | T1 | T2 | T3 | Cỗ máy tăng dần | Chỉ số tăng dần |', '|---|---|---|---|---|---|---|---|');
let engBad = 0;
for (const [k, rs] of T) {
  const [lane, level] = k.split(':');
  const e = up(rs.map(engOf)), i = up(rs.map((r) => Math.round(r.index)));
  if (!e) engBad++;
  L.push(`| ${NAME[lane]} | ${level} | ${rs.map(cell).join(' | ')} | ${e ? 'có' : '**KHÔNG**'} | ${i ? 'có' : 'không (dao động)'} |`);
}
L.push('', `Ô cỗ máy giảm khi lên tầng: ${engBad} / ${T.size}.`);
if (TP.size) {
  L.push('', '### Trước / sau (v1.03 → v1.04, 2 Lối CHUỖI K-251229-354)', '');
  L.push('| Lối | Cấp | v1.03 T0 | v1.03 T1 | v1.03 T2 | v1.03 T3 | v1.04 T0 | v1.04 T1 | v1.04 T2 | v1.04 T3 | Cỗ máy tăng dần v1.03 → v1.04 |', '|---|---|---|---|---|---|---|---|---|---|---|');
  for (const [k, rs] of T) {
    const o = TP.get(k) ?? [];
    const [lane, level] = k.split(':');
    L.push(`| ${NAME[lane]} | ${level} | ${o.map(cell).join(' | ')} | ${rs.map(cell).join(' | ')} | ${o.length ? (up(o.map(engOf)) ? 'có' : 'không') : '—'} → ${up(rs.map(engOf)) ? 'có' : '**không**'} |`);
  }
}
if (prev) {
  L.push('', '## Trước / sau (v1.03 → v1.04, 2 Lối CHUỖI K-251229-354)', '');
  L.push('| Lối | Cấp | Tầng · ⭐ | Khuôn mẫu | Chỉ số v1.03 | Chỉ số v1.04 | Kết luận v1.04 |', '|---|---|---|---|---|---|---|');
  for (const r of d.rows) {
    const o = prev.rows.find((x) => x.lane === r.lane && x.level === r.level && x.tier === r.tier && x.stars === r.stars);
    const [ok, txt] = expectOf(r);
    L.push(`| ${NAME[r.lane] ?? r.lane} | ${r.level} | T${r.tier} · ⭐${r.stars} | ${txt} | ${o ? f(o.index) : '—'} | **${f(r.index)}** | ${ok(r.index) ? 'khớp' : '**LỆCH**'} |`);
  }
}
L.push('', '## Đơn mục tiêu theo ⭐ (cấp 40, T4, một quái máu rất lớn)', '');
L.push('| Lối | ⭐ | Sát thương mỗi đòn thường | DPS tổng (gồm cỗ máy) | % từ cỗ máy | Đòn cỗ máy / 60 s | Chặn / 60 s |', '|---|---|---|---|---|---|---|');
for (const s of d.single) L.push(`| ${NAME[s.lane]} | ${s.stars} | ${f(s.directPerHit, 2)} | ${f(s.dps, 1)} | ${f(s.engShare * 100)}% | ${f(s.engHits)} | ${f(s.blocks, 1)} |`);
const same = [...new Set(d.single.map((s) => s.lane))].every((id) => {
  const [a, b] = d.single.filter((s) => s.lane === id);
  return a.directPerHit === b.directPerHit;
});
L.push('', `Sát thương mỗi đòn thường giữa ⭐0 và ⭐5: ${same ? `giống từng bit ở cả ${new Set(d.single.map((s) => s.lane)).size} Lối (khớp AC: ⭐ không tăng sát thương đơn)` : '**KHÁC** ở ít nhất một Lối'}.`, '');
L.push('## Lịch sử', '', '- v1.04 · ' + new Date().toLocaleDateString('sv') + ' · K-251229-354: 2 Lối CHUỖI theo tầng (`burstMul`, `threshold`), bé Lối CHUỖI dùng chiêu bộ nghề, cột chiêu kích qua chuỗi; bảng trước/sau v1.03 → v1.04 · Ben (Tech Lead)', '- v1.03 · ' + new Date().toLocaleDateString('sv') + ' · K-251229-344: `starAt` riêng từng Lối (PD-523), Khiên Dày Lên cấp 10 ≤ 99 (PD-522), thêm 3 Lối thứ 2 (Giáo Xuyên Nảy, Phép Kích Phép, Hạ Một Nổ Nhiều); bảng trước/sau v1.02 → v1.03 · Justin (Dev BE)', '- v1.02 · ' + new Date().toLocaleDateString('sv') + ' · thêm bảng tầng theo cấp (T0 → T3 cùng cấp) + trước/sau; chỉnh `engines.json` để tầng sau không yếu hơn tầng trước (O-5 TC-091 R2) · Ben (Tech Lead)', '- v1.01 · 2026-12-29 · đo lại sau khi chỉnh `engines.json`; dòng cấp 35 T3 xét theo khuôn T3; thêm bảng trước/sau · Ben (Tech Lead)', '- v1.00 · 2026-12-29 · tạo bằng `tools/bench-engine.mjs` · Will (Dev FE)', '');
writeFileSync(join(OUT, 'bench-engine.md'), L.join('\n'));
console.log(L.join('\n'));
