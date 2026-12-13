// Tính số đo từ perflog-*.json (tools/qa-video-perf.mjs). Bỏ 10 s đầu (khởi động). Tiara (QT-3)
import fs from 'node:fs';
const dir = process.argv[2] || '/Users/harry/IdeaProjects/MazeGame/.claude/qa-video/perf';
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const f = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '—');
console.log('| Cảnh | Cỡ | n mẫu | FPS tb | FPS p5 | FPS min | ms/khung tb | max ms/khung | % khung >33 ms | Trễ p50 | Trễ p95 | Trễ max | load đầu | quái |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const fn of fs.readdirSync(dir).filter((x) => /^perflog-.*\.json$/.test(x)).sort()) {
  const { meta, log } = JSON.parse(fs.readFileSync(`${dir}/${fn}`, 'utf8'));
  const s = log.filter((x) => x.t >= meta.t0 + 10000);
  if (!s.length) continue;
  const fps = s.map((x) => x.fps), frames = fps.reduce((a, b) => a + b, 0);
  const lat = s.filter((x) => x.inputs > 0 && x.lat != null).map((x) => x.lat);
  const lm = Math.max(...s.map((x) => x.latMax10s ?? 0));
  console.log(`| ${meta.scene} | ${meta.size}${meta.tag.includes('mobile') ? ' (667×375 ×2)' : ''} | ${s.length} | ${f(fps.reduce((a, b) => a + b, 0) / fps.length)} | ${f(q(fps, 0.05))} | ${f(Math.min(...fps))} | ${f(s.reduce((a, x) => a + x.msAvg, 0) / s.length, 2)} | ${f(Math.max(...s.map((x) => x.msMax)))} | ${f((100 * s.reduce((a, x) => a + x.slow, 0)) / frames, 2)} | ${f(q(lat, 0.5))} | ${f(q(lat, 0.95))} | ${f(lm)} | ${f(meta.load1, 1)} | ${f(Math.max(...s.map((x) => x.enemies)), 0)} |`);
}
