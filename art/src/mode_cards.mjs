#!/usr/bin/env node
// K-260101-59 · US-102: tranh thẻ chế độ «Giữ Cổng» (1 ảnh thẻ + 3 hình cách chơi) và hình «điểm riêng» của Rừng Đom Đóm.
// Ra: art/scenes/mode_cards/<id>.svg (480×270) + public/ui/modes/<id>.webp (960×540, cần `cwebp`). KHÔNG chữ, không tim.
// Nhân vật, quái, chìa, bẫy, cửa lấy thẳng SVG có sẵn nên luôn khớp hình trong game. Chạy: node art/src/mode_cards.mjs
// Không có spec nên `npm run assets` bỏ qua thư mục này (ảnh giao diện, không vào atlas).
import fs from 'node:fs';
import nodePath from 'node:path';
import { execFileSync } from 'node:child_process';
import { Resvg } from '@resvg/resvg-js';
import { ART_ROOT, C, circle, cleanDir, ellipse, line, ngon, path, poly, rect, rng, star, writeArt } from './lib.mjs';

const W = 480;
const H = 270;

/** Bộ dựng SVG chữ nhật (cùng kiểu ending_scenes.mjs; tệp đó tự chạy khi import nên không dùng chung được). */
class Scene {
  defs = [];
  body = [];
  n = 0;
  id(p) {
    return `${p}${this.n++}`;
  }
  add(...parts) {
    this.body.push(...parts.flat(9).filter(Boolean));
    return this;
  }
  glow(cx, cy, r, color, op = 0.7, ry = r) {
    const id = this.id('gl');
    this.defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="0.45" stop-color="${color}" stop-opacity="${op * 0.45}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`);
    return `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${ry}" fill="url(#${id})"/>`;
  }
  grad(stops, x2 = 0, y2 = 1) {
    const id = this.id('lg');
    this.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`);
    return `url(#${id})`;
  }
  /** Đặt một SVG có sẵn: điểm neo (ax, ay) của khung gốc nằm ở (x, y), phóng k, lật ngang nếu flip. */
  sprite(rel, x, y, k, { flip = false, ax = 64, ay = 112, ky = k } = {}) {
    const p = this.id('s') + '-';
    let t = fs.readFileSync(nodePath.join(ART_ROOT, rel), 'utf8');
    t = t.slice(t.indexOf('>', t.indexOf('<svg')) + 1, t.lastIndexOf('</svg>'));
    t = t.replace(/id="/g, `id="${p}`).replace(/url\(#/g, `url(#${p}`).replace(/href="#/g, `href="#${p}`);
    return `<g transform="translate(${x + (flip ? ax : -ax) * k} ${y - ay * ky}) scale(${flip ? -k : k} ${ky})">${t}</g>`;
  }
  toString() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${this.defs.join('')}</defs>${this.body.join('')}</svg>\n`;
  }
}

const hero = (s, h, clip, x, y, k, flip = false) => [ellipse(x, y, 27 * k, 5 * k, C.ink, { op: 0.45 }), s.sprite(`sprites/${h}/${clip}.svg`, x, y, k, { flip })];
const creep = (s, c, clip, x, y, k) => [s.glow(x, y - 40 * k, 52 * k, C.toxic, 0.45), s.sprite(`sprites/${c}/${clip}.svg`, x, y, k)];

function rays(cx, cy, n, color, op, seed, r0 = 30) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + r() * 0.08;
    const w = 0.02 + r() * 0.03;
    const at = (t, d) => [cx + Math.cos(a + t) * d, cy + Math.sin(a + t) * d];
    return poly([at(-w, r0), at(-w, 620), at(w, 620), at(w, r0)], color, { sw: 0, op });
  });
}
function ridge(y, amp, step, seed, fill) {
  const r = rng(seed);
  const p = [[-10, H + 10]];
  for (let x = -10; x <= W + 20; x += step) p.push([x, y - r() * amp]);
  return poly([...p, [W + 20, H + 10]], fill, { sw: 0 });
}
function motes(s, n, seed, color, y0, y1) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = r() * W, y = y0 + r() * (y1 - y0), q = 0.9 + r() * 1.8;
    return [s.glow(x, y, q * 4, color, 0.55), circle(x, y, q * 0.7, C.white, { op: 0.9 })];
  });
}
function vignette(s) {
  const id = s.id('vg');
  s.defs.push(`<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.78"><stop offset="0.65" stop-color="${C.ink}" stop-opacity="0"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0.7"/></radialGradient>`);
  return rect(0, 0, W, H, `url(#${id})`);
}
/** Vệt va chạm kiểu truyện tranh. */
const impact = (s, x, y, r) => [s.glow(x, y, r * 1.7, C.gold, 0.9), poly(star(x, y, r, r * 0.45, 9, -90), C.orange, { sw: 3 }), poly(star(x, y, r * 0.66, r * 0.3, 9, -70), '#FFF4C2', { sw: 0 })];

/** Cổng ánh sáng: hai trụ thép giáp, xà ngang có lõi lục giác, lòng cổng là màn sáng. (x, yb) = giữa chân cổng. Cao ~170·k. */
function gate(s, x, yb, k, power = 1) {
  const p = (pts) => pts.map(([a, b]) => [x + a * k, yb + b * k]);
  const both = (f) => [f(1), f(-1)];
  const sw = 3 * Math.min(1.2, k);
  return [
    s.glow(x, yb - 74 * k, 150 * k * power, '#FFE9A8', 0.8, 130 * k * power),
    s.glow(x, yb - 74 * k, 90 * k, C.cyan, 0.5),
    poly(p([[-44, 0], [-44, -112], [44, -112], [44, 0]]), s.grad([[0, C.cyan], [0.45, '#FFF4C2'], [1, C.white]]), { sw }),
    [-27, -9, 9, 27].map((a) => line(x + a * k, yb - 108 * k, x + a * k, yb - 3 * k, C.white, 3 * k, { op: 0.75 })),
    poly(p([[-14, -18], [0, -32], [14, -18], [14, -8], [0, -22], [-14, -8]]), C.cyan, { sw: 0, op: 0.55 }),
    poly(p([[-14, -42], [0, -56], [14, -42], [14, -32], [0, -46], [-14, -32]]), C.cyan, { sw: 0, op: 0.4 }),
    both((d) => poly(p([[d * 72, -126], [d * 96, -156], [d * 90, -104], [d * 74, -92]]), C.steelL, { sw })),
    both((d) => poly(p([[d * 42, 0], [d * 42, -120], [d * 50, -136], [d * 70, -136], [d * 78, -120], [d * 78, -16], [d * 86, 0]]), C.steel, { sw })),
    both((d) => poly(p([[d * 44, -6], [d * 44, -118], [d * 51, -131], [d * 56, -131], [d * 56, -6]]), C.steelHi, { sw: 0, op: 0.75 })),
    both((d) => poly(p([[d * 60, -30], [d * 72, -30], [d * 72, -104], [d * 66, -112], [d * 60, -104]]), C.armor, { sw: sw * 0.7 })),
    both((d) => line(x + d * 66 * k, yb - 38 * k, x + d * 66 * k, yb - 98 * k, C.cyan, 4 * k)),
    poly(p([[-58, -112], [-52, -140], [-26, -150], [26, -150], [52, -140], [58, -112], [36, -106], [-36, -106]]), C.steelL, { sw }),
    poly(p([[-50, -138], [-26, -147], [26, -147], [50, -138]]), C.white, { sw: 0, op: 0.7 }),
    s.glow(x, yb - 134 * k, 44 * k, C.gold, 0.95),
    poly(ngon(x, yb - 134 * k, 25 * k, 6), C.armor, { sw }),
    poly(ngon(x, yb - 134 * k, 18 * k, 6), C.gold, { sw: sw * 0.6 }),
    poly(ngon(x, yb - 134 * k, 9 * k, 6), C.white, { sw: 0 }),
  ];
}

/** Nền chung của map Giữ Cổng: đêm tím phía quái, tường thành thép, ánh vàng quanh cổng. */
function fortBack(s, gx, seed) {
  const out = [
    rect(0, 0, W, H, s.grad([[0, '#151040'], [0.55, '#3A2A86'], [1, '#7A4FC0']])),
    s.glow(gx, 90, 300, '#FFC76A', 0.6, 190),
    rays(gx, 90, 30, '#FFF4C2', 0.09, seed),
    ridge(132, 46, 34, seed + 1, '#2A2068'),
    ridge(150, 26, 26, seed + 2, '#1F1850'),
  ];
  // Tường thành: khối thép + răng cưa + đèn vạch.
  const wall = [[-10, 206], [-10, 128]];
  for (let x = -10; x < W + 20; x += 34) wall.push([x, 128], [x, 114], [x + 20, 114], [x + 20, 128]);
  out.push(poly([...wall, [W + 20, 206]], s.grad([[0, '#55608A'], [1, '#2B3158']]), { sw: 3 }));
  out.push(line(-10, 142, W + 20, 142, C.ink, 2, { op: 0.6 }), line(-10, 172, W + 20, 172, C.ink, 2, { op: 0.4 }));
  for (let x = 20; x < W; x += 68) out.push(rect(x, 153, 18, 5, C.cyan, { sw: 1.5 }));
  return out;
}
/** Đất + đường quái đi: dải đá sáng viền vàng, mũi tên đỏ cam chỉ về cổng. */
function road(s, x0, x1, yTop, yBot, arrows, groundY = 186) {
  const mid = (yTop + yBot) / 2;
  const h = (yBot - yTop) * 0.3;
  return [
    rect(-10, groundY, W + 20, H - groundY + 10, s.grad([[0, '#39306E'], [1, '#1B1640']]), { sw: 3 }),
    poly([[x0, yTop], [x1, yTop], [x1, yBot], [x0, yBot]], s.grad([[0, '#9A86C8'], [1, '#6A5A9E']]), { sw: 3 }),
    line(x0, yTop + 4, x1, yTop + 4, C.gold, 2.5, { op: 0.8 }),
    line(x0, yBot - 4, x1, yBot - 4, C.gold, 2.5, { op: 0.8 }),
    arrows.map((x) => poly([[x, mid - h], [x + 12, mid - h], [x + 28, mid], [x + 12, mid + h], [x, mid + h], [x + 15, mid]], C.orange, { sw: 2, op: 0.95 })),
  ];
}

function gateCard() {
  const s = new Scene();
  s.add(fortBack(s, 382, 3), road(s, -10, 490, 212, 256, [4, 84, 168]));
  s.add(gate(s, 382, 226, 1.08, 1.1));
  s.add(s.glow(382, 236, 110, '#FFF4C2', 0.7, 22));
  s.add(creep(s, 'creep_nam_dam', 'move_side/02', 30, 236, 1.3), creep(s, 'creep_soi_thep', 'move_side/02', 112, 246, 1.5));
  s.add(hero(s, 'guardian_m', 'block_side/02', 236, 257, 2.05, true));
  s.add(motes(s, 12, 9, C.gold, 20, 190), vignette(s));
  return s;
}

const ROLE = {
  shield: (x, y) => [poly([[x - 11, y - 11], [x, y - 15], [x + 11, y - 11], [x + 10, y + 3], [x, y + 14], [x - 10, y + 3]], C.cyan, { sw: 2.5 }), poly([[x, y - 15], [x + 11, y - 11], [x + 10, y + 3], [x, y + 14]], '#1A8FD0', { sw: 0 })],
  bow: (x, y) => [path(`M${x - 5} ${y - 14} Q${x + 15} ${y} ${x - 5} ${y + 14}`, 'none', { stroke: C.ink, sw: 8 }), path(`M${x - 5} ${y - 14} Q${x + 15} ${y} ${x - 5} ${y + 14}`, 'none', { stroke: C.orange, sw: 4 }), line(x - 5, y - 13, x - 5, y + 13, C.white, 1.6), line(x - 13, y, x + 10, y, C.ink, 5.5), line(x - 13, y, x + 10, y, C.white, 2.5), poly([[x + 8, y - 6], [x + 17, y], [x + 8, y + 6]], C.gold, { sw: 2 })],
  plus: (x, y) => poly([[x - 5, y - 14], [x + 5, y - 14], [x + 5, y - 5], [x + 14, y - 5], [x + 14, y + 5], [x + 5, y + 5], [x + 5, y + 14], [x - 5, y + 14], [x - 5, y + 5], [x - 14, y + 5], [x - 14, y - 5], [x - 5, y - 5]], C.lime, { sw: 2.5 }),
};
function pad(s, x, y, role, color, on) {
  return [
    on && s.glow(x, y, 84, color, 0.9, 44),
    on && poly([[x - 40, y], [x + 40, y], [x + 54, 60], [x - 54, 60]], s.grad([[0, color, 0], [1, color, 0.6]]), { sw: 0 }),
    poly(ngon(x, y, 58, 6, 0, 24), on ? color : '#6E78A0', { sw: 3 }),
    poly(ngon(x, y, 47, 6, 0, 18), on ? '#FFF4C2' : '#2B3158', { sw: 2 }),
    poly(ngon(x, y + 24, 23, 6, 0), on ? '#FFF4C2' : C.armor, { sw: 3 }),
    poly(ngon(x, y + 24, 19, 6, 0), C.armor, { sw: 0 }),
    ROLE[role](x, y + 24),
  ];
}
function gateStep1() {
  const s = new Scene();
  s.add(fortBack(s, 262, 21), rect(-10, 170, W + 20, 120, s.grad([[0, '#4A3F8A'], [1, '#1B1640']]), { sw: 3 }));
  s.add(gate(s, 262, 166, 0.86));
  s.add(pad(s, 84, 220, 'shield', C.cyan, true), pad(s, 262, 220, 'bow', C.orange, false), pad(s, 410, 220, 'plus', C.lime, false));
  s.add(hero(s, 'guardian_m', 'idle_down/00', 84, 218, 1.5));
  // Bé đang chạy tới ô giữa: vệt bước chân + mũi tên vàng chỉ xuống ô.
  s.add([126, 141, 156].map((x, i) => ellipse(x, 226, 5, 3, C.gold, { op: 0.45 + i * 0.2, sw: 1 })));
  s.add(hero(s, 'ranger_m', 'run_side/02', 184, 224, 1.5));
  s.add(s.glow(262, 166, 42, C.gold, 0.85), poly([[250, 138], [274, 138], [274, 164], [289, 164], [262, 195], [235, 164], [250, 164]], C.gold, { sw: 3.5 }), poly([[255, 142], [262, 142], [262, 166], [248, 168]], '#FFF4C2', { sw: 0, op: 0.8 }));
  s.add(motes(s, 10, 12, C.gold, 20, 150), vignette(s));
  return s;
}
function gateStep2() {
  const s = new Scene();
  s.add(fortBack(s, 430, 31), road(s, -10, 490, 206, 258, [286, 372]));
  s.add(gate(s, 440, 224, 1));
  s.add(creep(s, 'creep_golem_dam', 'move_side/02', 30, 236, 1.35));
  s.add(creep(s, 'creep_soi_thep', 'hurt_side/01', 122, 248, 1.55));
  s.add(hero(s, 'ranger_m', 'attack_bow_side/02', 334, 222, 1.4, true));
  s.add(hero(s, 'guardian_m', 'attack_hammer_side/04', 236, 256, 2, true));
  s.add(impact(s, 166, 232, 30));
  // Mũi tên của xạ thủ bay qua đầu sói tới quái sau.
  s.add(line(128, 148, 176, 144, C.gold, 3, { op: 0.75 }), line(84, 152, 132, 148, C.ink, 7), line(86, 152, 132, 148, C.white, 3), poly([[90, 142], [66, 154], [91, 161]], C.gold, { sw: 2.5 }));
  s.add(vignette(s));
  return s;
}
function gateStep3() {
  const s = new Scene();
  s.add(fortBack(s, 240, 41), rays(240, 110, 26, '#FFF4C2', 0.3, 5, 60), rect(-10, 186, W + 20, 100, s.grad([[0, '#5A4A9A'], [1, '#1B1640']]), { sw: 3 }));
  s.add(gate(s, 240, 200, 1.16, 1.5));
  s.add(s.glow(240, 222, 220, '#FFE9A8', 0.55, 34));
  s.add(hero(s, 'ranger_m', 'levelup_down/05', 92, 250, 1.6), hero(s, 'mage_f', 'levelup_down/05', 388, 250, 1.6), hero(s, 'guardian_m', 'levelup_down/05', 240, 260, 1.7));
  const r = rng(8);
  for (let i = 0; i < 16; i++) s.add(poly(star(i % 2 ? 14 + r() * 100 : 366 + r() * 100, 14 + r() * 100, 5 + r() * 6, 2 + r() * 2, 4), i % 3 ? C.gold : C.white, { sw: 1.5 }));
  s.add(vignette(s));
  return s;
}

/** Rừng Đom Đóm: bé lấy chìa khoá lá, vòng qua bẫy gai, mở cửa lá. */
function regionForest() {
  const s = new Scene();
  s.add(rect(0, 0, W, H, s.grad([[0, '#0E2A22'], [0.6, '#2F8F4E'], [1, '#D8F58A']])), s.glow(250, 110, 260, '#E8FFB0', 0.6, 130), rays(250, 100, 26, C.white, 0.07, 4));
  const tree = (x, yb, h, fill) => {
    const w = h * 0.42;
    return [rect(x - h * 0.04, yb - h * 0.14, h * 0.08, h * 0.16, C.wood, { sw: 2 }), poly([[x, yb - h], [x + w, yb - h * 0.45], [x + w * 0.45, yb - h * 0.5], [x + w * 0.8, yb - h * 0.1], [x - w * 0.8, yb - h * 0.1], [x - w * 0.45, yb - h * 0.5], [x - w, yb - h * 0.45]], fill, { sw: 2.5 })];
  };
  const r = rng(6);
  for (let x = 6; x < W; x += 30 + r() * 14) s.add(tree(x, 158, 62 + r() * 40, '#1F5F38'));
  s.add(tree(24, 190, 150, '#1A5232'), tree(330, 178, 120, '#1A5232'));
  s.add(path(`M-10 ${H + 10} L-10 176 Q240 164 490 176 L490 ${H + 10} Z`, s.grad([[0, '#2F8F4E'], [1, '#123A24']]), { sw: 3 }));
  // Lối đá rêu.
  s.add(poly([[-10, 206], [490, 198], [490, 250], [-10, 262]], s.grad([[0, '#7C8A6A'], [1, '#4C5A48']]), { sw: 3 }));
  for (const x of [40, 120, 320, 400]) s.add(line(x, 206, x - 8, 258, C.ink, 2, { op: 0.35 }));
  const T = 'tiles/tiles_forest/';
  const tile = (n, x, y, k, o = {}) => s.sprite(`${T}${n}.svg`, x, y, k, { ax: 32, ay: 60, ...o });
  s.add(s.glow(420, 150, 90, C.cyan, 0.55), tile('door_locked', 418, 238, 2.15));
  s.add(s.glow(212, 236, 74, C.orange, 0.75, 36), tile('spike_2', 212, 262, 1.5, { ky: 1.2 }));
  // Đường đi gợi ý: vòng qua bẫy, lấy chìa, tới cửa.
  const dash = ' stroke-dasharray="1 15"';
  const arc = 'M128 178 Q190 92 262 110 M300 130 Q340 150 352 176';
  s.add(path(arc, 'none', { stroke: C.ink, sw: 9, extra: dash }), path(arc, 'none', { stroke: C.gold, sw: 6, extra: dash }));
  s.add(s.glow(282, 116, 66, C.lime, 0.9), tile('key', 282, 152, 1.35));
  s.add(hero(s, 'ranger_m', 'run_side/02', 92, 252, 1.85));
  s.add(motes(s, 20, 7, C.lime, 20, 240), vignette(s));
  return s;
}

const ALL = { gate_card: gateCard, gate_step_1: gateStep1, gate_step_2: gateStep2, gate_step_3: gateStep3, region_forest: regionForest };
cleanDir('scenes/mode_cards');
const out = nodePath.join(ART_ROOT, '../public/ui/modes');
fs.mkdirSync(out, { recursive: true });
for (const [id, make] of Object.entries(ALL)) {
  const svg = String(make());
  writeArt(`scenes/mode_cards/${id}.svg`, svg);
  const png = nodePath.join(out, `${id}.png`);
  fs.writeFileSync(png, new Resvg(svg, { fitTo: { mode: 'width', value: 960 } }).render().asPng());
  execFileSync('cwebp', ['-quiet', '-q', '82', png, '-o', nodePath.join(out, `${id}.webp`)]);
  fs.unlinkSync(png);
}
console.log(`✓ mode_cards: ${Object.keys(ALL).length} tranh`);
