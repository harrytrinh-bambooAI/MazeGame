#!/usr/bin/env node
// Soi mọi khung của các cặp "bé + nghề khác" (DN-7): cổ đúng chỗ, không hở cổ, không tràn khung, vật của thân không che đầu hơn thân gốc.
// Chạy: node tools/check-hero-pairs.mjs [cặp…] [--all] [--rep] [--tail] [--json tệp]   · thoát 1 nếu có khung hỏng.
//   --all = đủ 30 cặp, kể cả cặp chưa có art/spec (ghép thử trong bộ nhớ); gọi tên một cặp chưa có spec cũng được.
//   --rep = chỉ khung đại diện: đứng, chạy, đánh, chiêu, trúng đòn của mọi vũ khí × 3 hướng.
//   --tail = thử kiểu lưng suaBack "tail" cho Sữa nữ mà không sửa art/hero_pairs.json.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { KIDS, headId, loadPairStyle, neckOf, useMatrices } from './asset-pipeline/lib/pair.mjs';
import { composePair, loadArt } from './asset-pipeline/lib/spec.mjs';

const NECK = { side: 4, up: 3, down: 7 }; // ô soi quanh cổ (px @1×): phải đặc hoàn toàn, lọt nền là hở cổ
const MAX_MORE_COVER = { down: 0.06, side: 0.06, up: 0.12 }; // phần đầu bị che được phép hơn thân gốc (phần của 1); nhìn từ lưng không có mặt nên rộng hơn
// Đã xem bằng mắt: vệt vung búa cắt ngang đầu một nhịp, vẫn thấy mặt (thân gốc cũng có vệt này).
const SEEN_OK = { beastmaster: { attack_hammer_side: 0.13 } };
// Chỉ tính phần đầu từ cằm trở lên (cao hơn cổ 5 px): vai che lọn tóc rủ dưới cằm là bình thường.
const CHIN = 5;
const M = 32; // nới khung để thấy phần tràn
const args = process.argv.slice(2);
const jsonAt = args.indexOf('--json');
const jsonOut = jsonAt >= 0 ? args.splice(jsonAt, 2)[1] : null;
const flag = (n) => { const i = args.indexOf(n); return i >= 0 && !!args.splice(i, 1); };
const all = flag('--all'), rep = flag('--rep'), tail = flag('--tail');
const style = { ...loadPairStyle('art'), ...(tail && { suaBack: 'tail' }) };
const specs = readdirSync('art/spec').map((f) => JSON.parse(readFileSync(join('art/spec', f), 'utf8')));
const ALL = ['guardian', 'ranger', 'mage', 'assassin', 'alchemist', 'beastmaster'].flatMap((cls) => ['m', 'f'].flatMap((g) => Object.keys(KIDS).filter((kid) => KIDS[kid] !== cls).map((kid) => ({ atlas: `${cls}_${g}_${kid}`, body: `${cls}_${g}`, kid }))));
const hasSpec = new Set(specs.filter((s) => s.body).map((s) => s.atlas));
const pairs = ALL.filter((p) => (args.length ? args.includes(p.atlas) : all || hasSpec.has(p.atlas)));
/** Khung đại diện của một clip: giữa động tác; đứng và trúng đòn lấy khung đầu. */
const repFrame = (c) => (/^(idle|hurt)/.test(c.clip) ? c.frames[0] : /^(run|attack|skill)/.test(c.clip) ? c.frames[c.frames.length >> 1] : null);
if (!pairs.length) throw new Error('không có cặp nào để soi');

/** Tô phẳng: đầu đỏ, tóc lam, phần còn lại lục; bỏ bóng, quầng, viền lọc. `show` = phần nào được vẽ. */
function mask(svg, head, hair, show) {
  const paint = (s, col) => s.replace(/\b(fill|stroke)="(?!none")(?:#[0-9A-Fa-f]+|url\([^)]*\))"/g, col ? `$1="${col}"` : '$1="none"');
  const cut = svg.indexOf('</defs>');
  let defs = svg.slice(0, cut);
  const saved = [];
  for (const [ids, col] of [[hair, show.includes('t') ? '#0000FF' : null], [head, show.includes('h') ? '#FF0000' : null]])
    for (const id of ids) {
      const i = defs.indexOf(`<g id="${id}"`);
      if (i < 0) continue;
      let d = 0, end = i;
      for (const m of defs.slice(i).matchAll(/<g\b|<\/g>/g)) { d += m[0] === '</g>' ? -1 : 1; if (!d) { end = i + m.index + 4; break; } }
      saved.push(paint(defs.slice(i, end), col));
      defs = `${defs.slice(0, i)}@@${saved.length - 1}@@${defs.slice(end)}`;
    }
  defs = paint(defs, show.includes('b') ? '#00FF00' : null);
  for (let i = saved.length - 1; i >= 0; i--) defs = defs.replace(`@@${i}@@`, saved[i]);
  const body = paint(svg.slice(cut).replace(/<(?:ellipse|circle|path|rect)\b[^>]*fill="(?:#000|url\([^)]*(?:glow|core|bubble|beam)[^)]*\))"[^>]*\/>/g, ''), show.includes('b') ? '#00FF00' : null);
  const flat = (defs + body).replace(/ filter="[^"]*"/g, '').replace(/viewBox="0 0 128 128" width="128" height="128"/, `viewBox="${-M} ${-M} ${128 + 2 * M} ${128 + 2 * M}"`);
  return new Resvg(flat, { fitTo: { mode: 'width', value: 128 + 2 * M } }).render().pixels;
}
const W = 128 + 2 * M;
const HEADS = ['k-sua-gF-head', 'k-sua-gB-head', 'k-sua-gmA-head', 'k-bo-rF-head', 'k-bo-rB-head', 'k-bo-rmA-head', 'k-bo-rfA-head', 'k-bo-rfA-head-back', 'k-kem-mg-headF', 'k-kem-mg-headB', 'k-kem-mmA-head', 'k-kem-mfA-head'];
const HAIRS = ['gfA-sec', 'k-tail', 'rfA-braid', 'rF-braid', 'rB-braid', 'mfA-braid', 'mg-braidF', 'mg-braidB'];
function measure(svg, head, hair, neck) {
  const all = mask(svg, head, hair, 'hbt'), only = mask(svg, head, hair, 'h'), body = mask(svg, head, hair, 'b'), tuft = mask(svg, head, hair, 't');
  const a = (neck.rot * Math.PI) / 180;
  let area = 0, seen = 0, overlap = 0, outHead = 0, outHair = 0;
  for (let i = 0; i < W * W; i++) {
    const x = i % W, y = (i / W) | 0, out = x < M || y < M || x >= M + 128 || y >= M + 128;
    if (tuft[i * 4 + 3] > 128 && out) outHair++;
    if (only[i * 4 + 3] <= 128) continue;
    if ((x + 0.5 - M - neck.x) * -Math.sin(a) + (y + 0.5 - M - neck.y) * Math.cos(a) < -CHIN) {
      area++;
      if (all[i * 4 + 1] <= 128) seen++;
    }
    if (body[i * 4 + 3] > 128) overlap++;
    if (out) outHead++;
  }
  return { area, cover: 1 - seen / area, overlap, outHead, outHair };
}

/** Số điểm ảnh lọt nền trong ô quanh cổ, trên hình thật (bỏ độ mờ của clip biến mất). */
function neckHoles(svg, id) {
  const n = neckOf(svg, id);
  const px = new Resvg(svg.replace(/(<\/defs>[\s\S]*)/, (b) => b.replace(/<g ([^>]*) opacity="[\d.]+"/g, '<g $1')), { fitTo: { mode: 'width', value: 256 } }).render().pixels;
  let holes = 0;
  const a = (n.rot * Math.PI) / 180;
  for (let u = -NECK.side; u <= NECK.side; u += 0.5)
    for (let v = -NECK.up; v <= NECK.down; v += 0.5) {
      const x = Math.round((n.x + u * Math.cos(a) - v * Math.sin(a)) * 2), y = Math.round((n.y + u * Math.sin(a) + v * Math.cos(a)) * 2);
      if (px[(y * 256 + x) * 4 + 3] < 250) holes++;
    }
  return holes;
}

let bad = 0;
const report = {};
for (const p of pairs) {
  const { atlases, errors } = loadArt('art', hasSpec.has(p.atlas) ? [p.atlas, p.body] : [p.body]);
  if (errors.length) throw new Error(errors.join('\n'));
  const base = atlases.find((a) => a.atlas === p.body);
  let pair = atlases.find((a) => a.atlas === p.atlas);
  if (!pair || tail) {
    pair = { ...base, frames: base.frames.map((f) => ({ name: f.name })) };
    composePair('art', p, pair.frames, pair.clips, style);
  }
  const baseBy = new Map(base.frames.map((f) => [f.name, f.svg]));
  const [, cls, g] = /^(\w+)_([mf])$/.exec(p.body);
  const same = pair.clips.length === base.clips.length && pair.clips.every((c, i) => { const b = base.clips[i]; return c.clip === b.clip && c.facing === b.facing && c.fps === b.fps && c.loop === b.loop && JSON.stringify([c.frames, c.events]) === JSON.stringify([b.frames, b.events]); });
  if (!same) { bad++; console.log(`✗ ${p.atlas}: clip không khớp thân gốc`); }
  const reps = rep && new Set(pair.clips.map(repFrame));
  const rows = pair.frames.filter((f) => !reps || reps.has(f.name)).map((f) => {
    const facing = /_(down|side|up)\//.exec(f.name)[1], id = headId(cls, g, facing), b = baseBy.get(f.name);
    const shift = Math.max(...useMatrices(f.svg, id)[0].map((v, i) => Math.abs(v - useMatrices(b, id)[0][i])));
    const a = measure(f.svg, HEADS, HAIRS.map((h) => `k-${p.kid}-${h}`), neckOf(f.svg, id)), o = measure(b, [id], HAIRS, neckOf(b, id));
    const holes = neckHoles(f.svg, id);
    const why = [shift > 0.001 && 'lệch cổ', holes > 0 && 'hở cổ', a.outHead > 0 && 'đầu tràn khung', a.outHair > 0 && 'tóc tràn khung', a.cover - o.cover > (SEEN_OK[cls]?.[f.name.split('/')[0]] ?? MAX_MORE_COVER[facing]) && 'đầu bị che hơn thân gốc'].filter(Boolean);
    return { name: f.name, shift, holes, ...a, baseOverlap: o.overlap, baseCover: o.cover, why };
  });
  report[p.atlas] = rows;
  const fail = rows.filter((r) => r.why.length);
  bad += fail.length;
  console.log(`${fail.length ? '✗' : '✓'} ${p.atlas}: ${rows.length} khung, ${pair.clips.length} clip × hướng khớp thân gốc; lệch cổ lớn nhất ${Math.max(...rows.map((r) => r.shift)).toFixed(3)} px; điểm lọt nền ở cổ ${rows.reduce((n, r) => n + r.holes, 0)}; đầu tràn khung ${rows.reduce((n, r) => n + r.outHead, 0)}, tóc tràn khung ${rows.reduce((n, r) => n + r.outHair, 0)}; đầu bị che nhiều nhất ${(100 * Math.max(...rows.map((r) => r.cover))).toFixed(0)} % (thân gốc ${(100 * Math.max(...rows.map((r) => r.baseCover))).toFixed(0)} %)`);
  for (const r of fail) console.log(`  ${r.name}: ${r.why.join(', ')} (lọt ${r.holes}, che ${(100 * r.cover).toFixed(0)} / ${(100 * r.baseCover).toFixed(0)} %, tràn đầu ${r.outHead} tóc ${r.outHair})`);
}
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(report));
process.exit(bad ? 1 : 0);
