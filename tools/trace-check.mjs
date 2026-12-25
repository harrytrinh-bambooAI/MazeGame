#!/usr/bin/env node
// Kiểm hình học tròn trên trace JSONL (Docs/qa/TRACE.md). Chạy: node tools/trace-check.mjs <tệp.jsonl> [--tol 2] [--max 10] [--json]
// Kiểm:
//  1. wall    — anh hùng/quái/boss: hình tròn không lấn vào ô đặc (tường/cửa đóng/hố) quá `tol` px; tâm không nằm trong ô đặc.
//  2. proj    — đạn: tâm không nằm trong ô chặn đạn (tường/cửa đóng) — đạn phải dừng ở tường.
//  3. reach   — sát thương cận chiến (`dmg` kind=melee): khoảng cách tâm ≤ tầm + r (+ tol).
//  4. telegraph — quái: thời gian báo trước → ra đòn ≥ thời lượng đã đặt (tgMs) và ≥ cấu hình (telegraphMs) trừ sai số một nhịp ghi.
// Ô động: lưới theo THỜI GIAN — `door` (cửa khóa mở) và `tileChange` (cửa pha lê, đá đổ, cầu, cổng… đổi ô) cập nhật lưới khi gặp;
// cầu tầng trên (map.layers, Lâu Đài): anh hùng `layer ≥ 1` đi được trên mọi ô cầu/cầu thang dù ô dưới là tường.
// In báo cáo; mã thoát 1 nếu có lỗi, 2 nếu tệp hỏng HOẶC trace bị cắt ở trần dòng (dòng `{"k":"truncated"}`: kết quả chỉ đúng tới tick cắt).
import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const TICK_MS = 1000 / 60;

export function checkTrace(text, opts = {}) {
  const tol = opts.tol ?? 2;
  const rows = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    rows.push(JSON.parse(line));
  }
  const header = rows.find((r) => r.k === 'header');
  const map = rows.find((r) => r.k === 'map');
  if (!header || !map) throw new Error('thiếu dòng header/map');
  const T = map.tile;
  const every = header.everyTicks ?? 1;
  const grid = map.rows.map((r) => [...r]);
  const doorAt = new Map(map.spawns.filter((s) => s.kind === 'door').map((s) => [s.id, s]));
  /** Ô cầu tầng trên (mặt cầu + cầu thang): anh hùng ở tầng 1 đi được dù ô dưới đặc. */
  const bridge = new Set();
  for (const b of map.layers ?? []) for (const [x, y] of b.tiles) bridge.add(y * map.w + x);
  const cfgTg = new Map(map.enemies.map((e) => [e.id, e.telegraphMs]));
  const at = (tx, ty) => (ty < 0 || ty >= map.h || tx < 0 || tx >= map.w ? '#' : grid[ty][tx]);
  const moveSolid = (c) => c === '#' || c === 'D' || c === '~' || c === 'G';
  const shotSolid = (c) => c === '#' || c === 'D' || c === 'G';
  /** Theo ô (không theo ký tự): anh hùng trên cầu tầng trên bỏ qua ô cầu. */
  const solidFor = (r, solid) => (r.k === 'hero' && r.layer >= 1 && bridge.size ? (c, tx, ty) => !bridge.has(ty * map.w + tx) && solid(c) : solid);
  /** Tâm nằm HẲN trong một ô đặc (đúng trên mép ô = chạm, không tính — tọa độ ghi làm tròn 0,1 px). */
  const centerIn = (x, y, solid) => {
    const tx = Math.floor(x / T), ty = Math.floor(y / T);
    return x % T !== 0 && y % T !== 0 && solid(at(tx, ty), tx, ty);
  };

  const issues = { wall: [], proj: [], reach: [], telegraph: [] };
  const counts = { wall: 0, proj: 0, reach: 0, telegraph: 0 };
  const checked = { entities: 0, proj: 0, melee: 0, telegraphs: 0, tileChanges: 0, blocked: 0 };
  let truncated = null;
  const add = (kind, o) => {
    counts[kind]++;
    if (issues[kind].length < (opts.max ?? 10)) issues[kind].push(o);
  };
  /** Độ lấn sâu nhất của hình tròn vào ô đặc (px, > 0 = lấn). */
  const penetration = (x, y, r, solid) => {
    let worst = -Infinity;
    const tx0 = Math.floor((x - r) / T), tx1 = Math.floor((x + r) / T);
    const ty0 = Math.floor((y - r) / T), ty1 = Math.floor((y + r) / T);
    for (let ty = ty0; ty <= ty1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        if (!solid(at(tx, ty), tx, ty)) continue;
        const nx = Math.max(tx * T, Math.min(x, tx * T + T));
        const ny = Math.max(ty * T, Math.min(y, ty * T + T));
        worst = Math.max(worst, r - Math.hypot(x - nx, y - ny));
      }
    return worst;
  };

  const tg = new Map(); // quái → { t0, tgMs }
  for (const r of rows) {
    if (r.ev === 'door' && r.open) {
      const d = doorAt.get(r.spawn);
      if (d) grid[d.ty][d.tx] = '.';
      continue;
    }
    if (r.ev === 'tileChange') {
      checked.tileChanges++;
      if (r.ty >= 0 && r.ty < map.h && r.tx >= 0 && r.tx < map.w) grid[r.ty][r.tx] = r.to;
      continue;
    }
    if (r.ev === 'blocked') checked.blocked++;
    if (r.k === 'truncated') {
      truncated = r;
      continue;
    }
    if (r.ev === 'spawn' && r.telegraphMs !== undefined) cfgTg.set(r.id, r.telegraphMs);
    if (r.ev === 'dmg' && r.kind === 'melee') {
      checked.melee++;
      if (r.dist > r.reach + tol) add('reach', { t: r.t, from: r.from, to: r.to, dist: r.dist, reach: r.reach });
      continue;
    }
    if (!r.k || r.k === 'header' || r.k === 'map') continue;
    if (r.k === 'hero' || r.k === 'enemy' || r.k === 'boss') {
      if (r.hidden || r.removed || r.k === 'boss') {
        // boss bay/chui/đổi pha: không ép luật tường
      } else {
        checked.entities++;
        const solid = solidFor(r, moveSolid);
        const centerSolid = centerIn(r.x, r.y, solid);
        const p = penetration(r.x, r.y, r.r, solid);
        if (centerSolid || p > tol) add('wall', { t: r.t, id: r.id, x: r.x, y: r.y, r: r.r, depth: Math.round(p * 10) / 10, center: centerSolid ? at(Math.floor(r.x / T), Math.floor(r.y / T)) : undefined });
      }
      if (r.k === 'enemy') {
        const cur = tg.get(r.id);
        if (r.act === 'attack:telegraph') {
          if (!cur) tg.set(r.id, { t0: r.t, tgMs: r.tgMs ?? 0 });
        } else if (cur) {
          tg.delete(r.id);
          if (r.act === 'attack:active') {
            checked.telegraphs++;
            // Lần thấy đầu có thể trễ tối đa một nhịp ghi sau lúc vào báo trước; lúc chuyển cũng trễ tối đa một nhịp.
            const seen = (r.t - cur.t0) * TICK_MS;
            const want = Math.min(cur.tgMs || Infinity, cfgTg.get(r.id) ?? Infinity);
            if (Number.isFinite(want) && seen + (every + 1) * TICK_MS < want) add('telegraph', { t: r.t, id: r.id, seenMs: Math.round(seen), wantMs: want, tgMs: cur.tgMs, cfgMs: cfgTg.get(r.id) });
          }
        }
      }
    } else if (r.k === 'proj') {
      checked.proj++;
      if (centerIn(r.x, r.y, shotSolid)) add('proj', { t: r.t, id: r.id, x: r.x, y: r.y, owner: r.owner });
    }
  }
  const errors = counts.wall + counts.proj + counts.reach + counts.telegraph;
  return { file: opts.file, level: header.level, rows: rows.length, ticks: rows.reduce((m, r) => (typeof r.t === 'number' ? Math.max(m, r.t) : m), 0), checked, counts, issues, ok: errors === 0, truncated };
}

function report(res) {
  const lines = [];
  lines.push(`trace-check · ${res.file ?? ''} · màn ${res.level} · ${res.rows} dòng · tới tick ${res.ticks}`);
  lines.push(`  đã kiểm: ${res.checked.entities} vị trí thực thể · ${res.checked.proj} vị trí đạn · ${res.checked.melee} đòn cận chiến · ${res.checked.telegraphs} lần báo trước→ra đòn · ${res.checked.tileChanges} lần đổi ô · ${res.checked.blocked} đòn bị chặn`);
  const name = { wall: 'lấn tường', proj: 'đạn trong tường', reach: 'đòn quá tầm', telegraph: 'báo trước quá ngắn' };
  for (const k of Object.keys(res.counts)) {
    lines.push(`  ${res.counts[k] ? '✗' : '✓'} ${name[k]}: ${res.counts[k]}`);
    for (const i of res.issues[k]) lines.push(`      ${JSON.stringify(i)}`);
  }
  if (res.truncated) lines.push(`  ⚠ TRACE BỊ CẮT ở trần ${res.truncated.maxLines} dòng (tick ${res.truncated.t}): phần sau không được kiểm — tăng trần (TRACE_MAX_LINES / trace(true,{maxLines})) hoặc TRACE_EVERY`);
  lines.push(res.ok ? (res.truncated ? 'KẾT QUẢ: ĐẠT (CHƯA ĐỦ — trace bị cắt)' : 'KẾT QUẢ: ĐẠT') : 'KẾT QUẢ: LỖI');
  return lines.join('\n');
}

// So bằng URL chuẩn (dấu cách, ký tự lạ, symlink, Windows) — so chuỗi thô làm CLI im lặng thoát 0.
const isMain = (() => {
  try {
    return !!process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
  } catch {
    return false;
  }
})();
if (isMain) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--') && !/^\d+(\.\d+)?$/.test(a));
  const num = (k, d) => {
    const i = args.indexOf(k);
    return i >= 0 ? Number(args[i + 1]) : d;
  };
  if (!file) {
    console.error('Cách dùng: node tools/trace-check.mjs <tệp.jsonl> [--tol 2] [--max 10] [--json]');
    process.exit(2);
  }
  let res;
  try {
    res = checkTrace(readFileSync(file, 'utf8'), { tol: num('--tol', 2), max: num('--max', 10), file });
  } catch (e) {
    console.error(`Không đọc được trace: ${e.message}`);
    process.exit(2);
  }
  console.log(args.includes('--json') ? JSON.stringify(res, null, 2) : report(res));
  process.exit(!res.ok ? 1 : res.truncated ? 2 : 0);
}
