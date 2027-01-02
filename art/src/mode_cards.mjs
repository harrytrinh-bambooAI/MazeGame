#!/usr/bin/env node
// K-260101-59, -68 · US-102: 5 trò (mỗi trò 1 ảnh thẻ + 3 hình cách chơi) và hình «điểm riêng» của 5 vùng chiến đấu.
// Ra: art/scenes/mode_cards/<id>.svg (480×270) + public/ui/modes/<id>.webp (960×540, cần `cwebp`). KHÔNG chữ, không tim.
// Nhân vật, quái, chìa, bẫy, cửa lấy thẳng SVG có sẵn nên luôn khớp hình trong game. Chạy: node art/src/mode_cards.mjs
// Không có spec nên `npm run assets` bỏ qua thư mục này (ảnh giao diện, không vào atlas).
import fs from 'node:fs';
import nodePath from 'node:path';
import { execFileSync } from 'node:child_process';
import { Resvg } from '@resvg/resvg-js';
import { ART_ROOT, C, circle, cleanDir, ellipse, line, ngon, path, poly, polyline, rect, rng, star, writeArt } from './lib.mjs';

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

// ───────── K-260101-68: Cốt truyện, Tự do, Hai Đèn, Giữ Đèn và điểm riêng bốn vùng ─────────
// Cam chỉ dùng cho báo nguy của quái; đường bé đi, chỗ cần tới dùng vàng, lối ra và đèn trụ dùng xanh lá của game.
const T = (s, set, n, x, y, k, o = {}) => s.sprite(`tiles/${set}/${n}.svg`, x, y, k, { ax: 32, ay: 60, ...o });
const sua = (s, clip, x, y, k, f) => hero(s, 'guardian_m', clip, x, y, k, f);
const bo = (s, clip, x, y, k, f) => hero(s, 'ranger_m', clip, x, y, k, f);
const kem = (s, clip, x, y, k, f) => hero(s, 'mage_f', clip, x, y, k, f);
const foe = (s, c, clip, x, y, k, flip = false) => [s.glow(x, y - 40 * k, 52 * k, C.toxic, 0.45), s.sprite(`sprites/${c}/${clip}.svg`, x, y, k, { flip })];
const hit = (s, x, y, r) => [s.glow(x, y, r * 1.7, C.gold, 0.9), poly(star(x, y, r, r * 0.45, 9, -90), C.gold, { sw: 3 }), poly(star(x, y, r * 0.62, r * 0.3, 9, -70), C.white, { sw: 0 })];
/** Đèn trụ của game: sáng thì có cột sáng xanh lá. */
const pillar = (s, x, y, k, on, beam = on, halo = 1) => [
  beam && poly([[x - 7 * k, y - 44 * k], [x + 7 * k, y - 44 * k], [x + 20 * k, -10], [x - 20 * k, -10]], s.grad([[0, C.lime, 0.05], [1, C.lime, 0.55]]), { sw: 0 }),
  on && s.glow(x, y - 44 * k, 46 * k * halo, C.lime, 0.85 * halo),
  on && s.glow(x, y, 40 * k, C.lime, 0.5 * halo, 9 * k),
  T(s, 'tiles_forest', on ? 'light_pillar_on' : 'light_pillar_off', x, y, k),
  // Loé sáng ở đỉnh để nhìn ra là đèn khi hình thu nhỏ.
  on && [s.glow(x, y - 49 * k, 15 * k, C.white, 0.95), poly(star(x, y - 49 * k, 15 * k, 2.4 * k, 4), C.white, { sw: 0, op: 0.95 }), circle(x, y - 49 * k, 4 * k, C.white)],
];
/** Hai mũi tên tách ra hai bên: cửa / tường đang mở. */
const opens = (x, y, gap, k = 1) => [-1, 1].map((d) => poly([[0, -8], [20, -8], [20, -18], [42, 0], [20, 18], [20, 8], [0, 8]].map(([a, b]) => [x + d * (gap + a * k), y + b * k]), C.cyan, { sw: 3 }));
const trail = (d, w = 6) => [path(d, 'none', { stroke: C.ink, sw: w + 3, extra: ' stroke-dasharray="1 15"' }), path(d, 'none', { stroke: C.gold, sw: w, extra: ' stroke-dasharray="1 15"' })];
/** Mũi tên vàng chỉ xuống, đầu nhọn ở (x, y). */
const here = (s, x, y, k = 1) => [s.glow(x, y - 28 * k, 42 * k, C.gold, 0.8), poly([[-12, -57], [12, -57], [12, -31], [27, -31], [0, 0], [-27, -31], [-12, -31]].map(([a, b]) => [x + a * k, y + b * k]), C.gold, { sw: 3.5 })];
/** Dây điện trên sàn nối công tắc với cửa: viền mực, lõi xanh. */
const wire = (d, on = true) => [path(d, 'none', { stroke: C.ink, sw: 9 }), path(d, 'none', { stroke: on ? C.cyan : C.steel, sw: 4 })];
const sparks = (n, seed, color, boxes) => {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const [x, y, w, h] = boxes[i % boxes.length];
    return poly(star(x + r() * w, y + r() * h, 5 + r() * 6, 2 + r() * 2, 4), i % 3 ? color : C.white, { sw: 1.5 });
  });
};
/** Mê cung khối nhìn chếch từ trên: '#' là tường. Hàng xa nhỏ hơn hàng gần; `put(c, r)` cho toạ độ giữa ô sàn và tỉ lệ. */
function maze(s, rows, { cx = 240, y0 = 60, y1 = 262, near = 52, far = 30, wall = 20, top, side, floor, things = {} }) {
  const R = rows.length, N = rows[0].length;
  const sc = (r) => far + (near - far) * (r / R);
  const sum = (r) => far * r + ((near - far) * r * r) / (2 * R);
  const yy = (r) => y0 + ((y1 - y0) * sum(r)) / sum(R);
  const P = (c, r, z = 0) => [cx + (c - N / 2) * sc(r), yy(r) - (z * wall * sc(r)) / near];
  const put = (c, r) => [...P(c + 0.5, r + 0.72), sc(r + 0.7) / near];
  const out = [poly([P(0, 0), P(N, 0), P(N, R), P(0, R)], floor, { sw: 3 })];
  const W2 = (c, r) => rows[r]?.[c] === '#';
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < N; c++) {
      if (!W2(c, r)) continue;
      let e = c;
      while (W2(e + 1, r)) e++;
      out.push(poly([P(c, r + 1, 1), P(e + 1, r + 1, 1), P(e + 1, r + 1), P(c, r + 1)], side, { sw: 2 }));
      out.push(poly([P(c, r, 1), P(e + 1, r, 1), P(e + 1, r + 1, 1), P(c, r + 1, 1)], top, { sw: 2 }));
      out.push(line(...P(c + 0.12, r + 0.86, 1), ...P(e + 0.88, r + 0.86, 1), C.white, 1.5, { op: 0.35 }));
      c = e;
    }
    if (things[r]) out.push(things[r](put));
  }
  return { svg: out, put };
}

// ── Cốt truyện: đêm xanh, đường đèn, chân trời vàng ──
function nightBack(s, seed, hx = 240, hy = 120) {
  return [
    rect(0, 0, W, H, s.grad([[0, '#0B1B4A'], [0.35, '#1F4E8C'], [0.56, '#F0B45A'], [1, '#F0B45A']])),
    s.glow(hx, hy, 240, '#FFE9A8', 0.8, 110),
    rays(hx, hy, 28, '#FFF4C2', 0.1, seed),
    ridge(140, 44, 40, seed + 1, '#1C3A6E'),
    ridge(150, 20, 24, seed + 2, '#142B56'),
  ];
}
const field = (s, y, a = '#2C5A7A', b = '#0F2340') => rect(-10, y, W + 20, H - y + 10, s.grad([[0, a], [1, b]]), { sw: 3 });
function storyCard() {
  const s = new Scene();
  // Góc trái trên bị nhãn số bé che: đèn lớn và lối ra đặt lệch phải.
  s.add(nightBack(s, 51, 306, 90), s.glow(306, 130, 330, '#FFC45A', 0.75, 90), field(s, 140, '#3A6A86'));
  s.add(poly([[286, 140], [326, 140], [430, 280], [30, 280]], s.grad([[0, '#FFF4C2'], [1, '#B99A6A']]), { sw: 3 }));
  s.add(pillar(s, 306, 148, 2.05, true, true, 0.7));
  for (const [x, y, k] of [[238, 160, 0.9], [372, 160, 0.9], [170, 192, 1.35], [408, 194, 1.45], [60, 246, 2.1], [444, 250, 2.1]]) s.add(pillar(s, x, y, k, true, false, 0.55));
  s.add(bo(s, 'run_up/02', 158, 258, 1.15), kem(s, 'run_up/02', 320, 258, 1.15), sua(s, 'run_up/02', 240, 264, 1.25));
  s.add(motes(s, 16, 4, C.gold, 10, 130), vignette(s));
  return s;
}
function storyStep1() {
  const s = new Scene();
  s.add(nightBack(s, 61, 120, 110), field(s, 176));
  // Trạm của Bác Lâm phía sau.
  s.add(T(s, 'tiles_village', 'outpost', 60, 186, 2.1));
  // Bảng sáng kể việc: đường chấm vàng dẫn tới đèn trụ.
  s.add(s.glow(262, 72, 150, C.cyan, 0.55, 100), poly([[178, 128], [150, 142], [204, 128]], '#153C66', { sw: 3 }));
  s.add(poly([[176, 14], [352, 14], [364, 26], [364, 118], [352, 130], [176, 130], [164, 118], [164, 26]], s.grad([[0, '#1B5A8C'], [1, '#123560']]), { sw: 4 }));
  s.add(poly([[180, 20], [348, 20], [358, 30], [358, 114], [348, 124], [180, 124], [170, 114], [170, 30]], 'none', { stroke: C.cyan, sw: 2.5 }));
  s.add(trail('M186 108 Q214 66 240 88 Q262 108 286 104'), T(s, 'tiles_forest', 'light_pillar_on', 320, 118, 1.5), s.glow(320, 52, 44, C.lime, 0.8));
  s.add(hero(s, 'npc_hai', 'talk_down/01', 112, 260, 1.6));
  s.add(sua(s, 'idle_side/00', 424, 254, 1.5, true), bo(s, 'idle_side/00', 322, 262, 1.45, true));
  s.add(motes(s, 10, 14, C.gold, 10, 160), vignette(s));
  return s;
}
function storyStep2() {
  const s = new Scene();
  s.add(nightBack(s, 71, 400, 100), field(s, 180));
  s.add(pillar(s, 420, 212, 2.7, false));
  s.add(foe(s, 'creep_linh_cot', 'move_side/02', 366, 250, 1.35, true), foe(s, 'creep_soi_thep', 'hurt_side/01', 290, 258, 1.5, true));
  s.add(kem(s, 'attack_wand_side/03', 62, 232, 1.5), hero(s, 'assassin_m', 'attack_sword_side/03', 162, 256, 1.65));
  // Tia phép của Kem bay qua đầu bạn.
  s.add(s.glow(344, 196, 46, C.gold, 0.9), path('M122 122 Q240 60 338 190', 'none', { stroke: C.ink, sw: 12 }), path('M122 122 Q240 60 338 190', 'none', { stroke: C.gold, sw: 7 }), path('M122 122 Q240 60 338 190', 'none', { stroke: C.white, sw: 2.5 }), hit(s, 344, 197, 17));
  s.add(hit(s, 224, 234, 23), vignette(s));
  return s;
}
function storyStep3() {
  const s = new Scene();
  s.add(nightBack(s, 81, 240, 100), field(s, 182, '#3E7A5A', '#123A34'));
  s.add(rays(240, 76, 26, C.lime, 0.2, 6, 40), pillar(s, 240, 212, 3.5, true));
  s.add(pillar(s, 38, 190, 1.2, true, false), pillar(s, 442, 190, 1.2, true, false));
  s.add(kem(s, 'levelup_down/05', 64, 250, 1.5), bo(s, 'levelup_down/05', 148, 262, 1.55), sua(s, 'levelup_down/05', 356, 260, 1.7));
  s.add(sparks(14, 9, C.gold, [[20, 10, 120, 90], [340, 10, 120, 90]]), vignette(s));
  return s;
}

// ── Tự do: mê cung khối tím, lối xoáy xanh ──
const VIOLET = { top: '#5A48C4', side: '#2A2068', floor: '#A9B8F2' };
const freeBack = (s, seed) => [rect(0, 0, W, H, s.grad([[0, '#1A0F4A'], [0.6, '#4B34B0'], [1, '#1A0F4A']])), s.glow(240, 40, 260, C.cyan, 0.45, 120), rays(240, 40, 26, C.cyan, 0.08, seed)];
const MAZE_BIG = ['######.##', '#.#.....#', '#.#.###.#', '#...#...#', '#.###.###', '#.......#'];
function freeCard() {
  const s = new Scene();
  s.add(freeBack(s, 91));
  const m = maze(s, MAZE_BIG, { y0: 74, y1: 250, near: 60, far: 36, wall: 15, ...VIOLET });
  s.add(s.glow(312, 50, 120, C.lime, 0.8, 80), T(s, 'tiles_forest', 'exit_open', 312, 94, 1.55), m.svg);
  const c = (a, b) => m.put(a, b - 0.4).slice(0, 2).map((v) => Math.round(v)).join(' ');
  s.add(trail(`M${c(5, 4.5)} L${c(5, 3)} L${c(7, 3)} L${c(7, 1)} L${c(6, 1)} L${c(6, 0)}`, 8));
  s.add(hero(s, 'beastmaster_f', 'run_up/02', 128, 262, 1.2), hero(s, 'assassin_f', 'run_up/02', 352, 262, 1.2), bo(s, 'run_up/02', 240, 266, 1.3));
  s.add(motes(s, 12, 31, C.cyan, 8, 90), vignette(s));
  return s;
}
/** Ô vùng: khung lục giác đứng có vật tiêu biểu của vùng. */
function door(s, x, y, k, color, sky, items, on) {
  const q = (d) => [[-34 - d, 0], [-34 - d, -86], [-18, -112 - d], [18, -112 - d], [34 + d, -86], [34 + d, 0]].map(([a, b]) => [x + a * k, y + b * k]);
  return [
    on && s.glow(x, y - 56 * k, 118 * k, color, 0.95),
    poly(q(on ? 13 : 9), on ? C.white : C.steel, { sw: 3 }),
    on && poly(q(8), C.cyan, { sw: 2 }),
    poly(q(1), s.grad(sky), { sw: 3 }),
    items(x, y, k),
  ];
}
function freeStep1() {
  const s = new Scene();
  s.add(freeBack(s, 101), rect(-10, 168, W + 20, 120, s.grad([[0, '#3A2E8A'], [1, '#120D34']]), { sw: 3 }));
  const D = {
    forest: ['#9BFF3C', [[0, '#2F8F4E'], [1, '#D8F58A']], (x, y, k) => [[-16, 62], [14, 76]].map(([a, h]) => poly([[x + a * k, y - h * k], [x + (a + 20) * k, y - 8 * k], [x + (a - 20) * k, y - 8 * k]], '#1A5232', { sw: 2.5 }))],
    mine: [C.cyan, [[0, '#2A2F66'], [1, '#5A7AE0']], (x, y, k) => T(s, 'tiles_crystal_mine', 'deco_0', x, y - 2 * k, 1.8 * k)],
    swamp: ['#FF6FB5', [[0, '#2A5A5A'], [1, '#A8E0C8']], (x, y, k) => T(s, 'tiles_mist_swamp', 'deco_0', x, y - 2 * k, 1.75 * k)],
    gear: ['#D08A4E', [[0, '#3A3040'], [1, '#B08A6A']], (x, y, k) => T(s, 'tiles_gear_citadel', 'deco_0', x, y - 14 * k, 1.35 * k)],
    castle: [C.gold, [[0, '#3A2A86'], [1, '#FFE9A8']], (x, y, k) => [T(s, 'tiles_sun_moon_castle', 'sun_disc', x - 8 * k, y - 34 * k, 0.9 * k), T(s, 'tiles_sun_moon_castle', 'moon_disc', x + 9 * k, y - 6 * k, 0.9 * k)]],
  };
  const put = (id, x, y, k, on) => door(s, x, y, k, ...D[id], on);
  s.add(put('swamp', 240, 196, 1.28, true), put('forest', 48, 172, 0.98), put('mine', 138, 172, 0.98), put('gear', 342, 172, 0.98), put('castle', 432, 172, 0.98));
  s.add(here(s, 240, 62, 0.95));
  s.add(hero(s, 'beastmaster_m', 'idle_up/00', 104, 262, 1.15), sua(s, 'idle_up/00', 376, 262, 1.15));
  s.add(vignette(s));
  return s;
}
function freeStep2() {
  const s = new Scene();
  s.add(freeBack(s, 111));
  const m = maze(s, ['#########', '#.#.....#', '#.#.###.#', '#.#...#.#', '#.###.#.#', '#.....#.#'], { y0: 22, y1: 268, near: 66, far: 44, wall: 16, ...VIOLET, things: {
    1: (p) => { const [x, y] = p(7, 1); return [s.glow(x, y - 14, 84, C.lime, 0.95), T(s, 'tiles_forest', 'key', x + 4, y + 8, 1.15)]; },
  } });
  const c = (a, b) => m.put(a, b - 0.4).slice(0, 2).map((v) => Math.round(v)).join(' ');
  s.add(m.svg, trail(`M${c(5, 4.2)} L${c(5, 3)} L${c(3, 3)} L${c(3, 1)} L${c(5.9, 1)}`, 7));
  const [hx] = m.put(5, 5);
  s.add(hero(s, 'assassin_f', 'run_up/02', hx, 264, 1.15));
  s.add(vignette(s));
  return s;
}
function freeStep3() {
  const s = new Scene();
  s.add(freeBack(s, 121));
  const block = (x, w, y, h) => [rect(x, y, w, h, VIOLET.side, { sw: 3 }), rect(x, y - 26, w, 28, VIOLET.top, { sw: 3 }), line(x + 6, y - 5, x + w - 6, y - 5, C.white, 2, { op: 0.35 }), [0.25, 0.7].map((t) => rect(x + w * t, y + h * 0.42, 20, 6, C.cyan, { sw: 2 }))];
  s.add(block(-20, 250, 96, 92), block(424, 90, 96, 92), rect(-10, 186, W + 20, 100, s.grad([[0, '#3A2E8A'], [1, '#120D34']]), { sw: 3 }));
  s.add(s.glow(330, 130, 210, C.lime, 0.9, 170), rays(330, 120, 24, C.lime, 0.16, 8, 60), T(s, 'tiles_forest', 'exit_open', 330, 222, 3.35));
  s.add(poly([[276, 222], [384, 222], [420, 280], [200, 280]], s.grad([[0, C.lime, 0.7], [1, C.lime, 0]]), { sw: 0 }));
  s.add(hero(s, 'beastmaster_m', 'run_side/02', 58, 252, 1.4), kem(s, 'run_side/02', 142, 258, 1.45), bo(s, 'run_side/06', 234, 262, 1.55));
  s.add(sparks(8, 13, C.gold, [[190, 20, 70, 110], [400, 20, 70, 110]]), vignette(s));
  return s;
}

// ── Hai Đèn: rừng đêm xanh lục, hai bạn hai việc. Sữa giữ công tắc, Kem thắp đèn. ──
function woodBack(s, seed) {
  const r = rng(seed);
  const out = [rect(0, 0, W, H, s.grad([[0, '#04202E'], [0.6, '#14606A'], [1, '#4FB59A']])), s.glow(240, 100, 260, '#8FF0D0', 0.35, 110)];
  for (let x = 0; x < W + 20; x += 26 + r() * 16) {
    const h = 70 + r() * 50, y = 176;
    out.push(poly([[x, y - h], [x + h * 0.3, y - h * 0.4], [x + h * 0.16, y - h * 0.42], [x + h * 0.34, y], [x - h * 0.34, y], [x - h * 0.16, y - h * 0.42], [x - h * 0.3, y - h * 0.4]], '#0D4450', { sw: 2.5 }));
  }
  return [...out, field(s, 172, '#2A7A66', '#0B2E38')];
}
/** Công tắc sàn đang được giữ: bệ bát giác của game, cột sáng xanh. */
const plate = (s, x, y, k = 2.2) => [s.glow(x, y, 46 * k, C.cyan, 0.85, 20 * k), T(s, 'tiles_forest', 'switch_on', x, y + 24 * k * 0.55, k, { ky: k * 0.62 }), poly([[x - 17 * k, y - 4], [x + 17 * k, y - 4], [x + 23 * k, y - 84 * k], [x - 23 * k, y - 84 * k]], s.grad([[0, C.cyan, 0], [1, C.cyan, 0.5]]), { sw: 0 })];
const wood = (x, w, y, h) => [rect(x, y, w, h, '#4A5670', { sw: 3 }), rect(x, y - 22, w, 24, '#2F8F4E', { sw: 3 }), line(x + 5, y - 17, x + w - 5, y - 17, '#9BE88A', 2.5, { op: 0.6 }), rect(x + w / 2 - 10, y + h * 0.4, 20, 6, C.cyan, { sw: 2 })];
function coopCard() {
  const s = new Scene();
  s.add(woodBack(s, 131));
  s.add(wood(166, 24, 104, 84), wood(292, 24, 104, 84), s.glow(241, 140, 70, C.lime, 0.5), T(s, 'tiles_forest', 'door_open', 241, 192, 1.85));
  s.add(wire('M120 240 Q176 244 192 216 L198 190'));
  s.add(pillar(s, 420, 226, 2.9, true), plate(s, 92, 244, 2.3), sua(s, 'idle_down/00', 92, 246, 1.75));
  s.add(kem(s, 'attack_wand_side/03', 308, 260, 1.7), hit(s, 384, 116, 15));
  s.add(motes(s, 16, 15, C.lime, 10, 160), vignette(s));
  return s;
}
function coopStep1() {
  const s = new Scene();
  s.add(woodBack(s, 141), wood(-10, 250, 104, 84), wood(402, 90, 104, 84));
  s.add(s.glow(324, 130, 120, C.lime, 0.75), rect(276, 100, 96, 90, '#8FE0B0'), T(s, 'tiles_forest', 'door_open', 324, 206, 2.9));
  s.add(wire('M146 232 Q236 240 262 222 L276 196'), plate(s, 106, 236, 2.7), sua(s, 'idle_down/00', 106, 240, 1.85));
  s.add(poly([[276, 190], [372, 190], [410, 280], [238, 280]], s.grad([[0, C.lime, 0.5], [1, C.lime, 0]]), { sw: 0 }), opens(324, 26, 8), kem(s, 'run_up/02', 324, 258, 1.45), vignette(s));
  return s;
}
function coopStep2() {
  const s = new Scene();
  s.add(woodBack(s, 151), wood(-10, 34, 84, 92), wood(112, 24, 84, 92));
  s.add(T(s, 'tiles_forest', 'door_open', 68, 186, 1.5), plate(s, 68, 182, 1.3), sua(s, 'idle_down/00', 68, 184, 1.12));
  s.add(pillar(s, 360, 196, 2, false), pillar(s, 444, 196, 2, false));
  s.add(pillar(s, 270, 232, 3, true), kem(s, 'attack_wand_side/03', 158, 262, 1.75), hit(s, 236, 116, 15));
  s.add(trail('M306 240 Q350 252 372 222', 6), trail('M394 212 Q420 226 436 212', 6));
  s.add(motes(s, 10, 16, C.lime, 10, 160), vignette(s));
  return s;
}
function coopStep3() {
  const s = new Scene();
  s.add(woodBack(s, 161), rays(240, 90, 26, C.lime, 0.13, 7, 30));
  s.add(pillar(s, 54, 214, 2.7, true), pillar(s, 426, 214, 2.7, true), pillar(s, 240, 200, 2.9, true));
  s.add(sua(s, 'levelup_down/05', 148, 262, 1.7), kem(s, 'levelup_down/05', 334, 262, 1.7));
  s.add(sparks(14, 19, C.gold, [[100, 8, 90, 60], [290, 8, 90, 60]]), vignette(s));
  return s;
}

// ── Điểm riêng bốn vùng (câu vùng PD-916) ──
/** Đống đá chặn đường ray, vỡ tung khi xe tới. */
const boulder = (x, y, k) => [[-26, -2, 20], [18, -4, 22], [-6, -30, 20], [26, -34, 11], [-34, -32, 9]].map(([a, b, r], i) => [poly(ngon(x + a * k, y + b * k - r * k * 0.5, r * k, 6, i * 23), i % 2 ? '#7A86A8' : '#5B6478', { sw: 3 }), poly(ngon(x + (a - 4) * k, y + (b - 5) * k - r * k * 0.5, r * k * 0.45, 5, i * 31), '#A9B6D4', { sw: 0, op: 0.7 })]);
function mineBack(s) {
  s.add(rect(0, 0, W, H, s.grad([[0, '#0E1236'], [0.6, '#2B3A86'], [1, '#1A2050']])), s.glow(240, 110, 260, C.cyan, 0.35, 120), ridge(120, 70, 30, 171, '#1B2358'));
  const r = rng(12);
  for (let i = 0; i < 9; i++) { const x = i * 58 + r() * 20, h = 34 + r() * 46; s.add(poly([[x - 9, 172], [x - 11, 172 - h * 0.6], [x, 172 - h], [x + 11, 172 - h * 0.6], [x + 9, 172]], i % 2 ? '#7B5CFF' : '#27B6DA', { sw: 2.5, op: 0.85 })); }
  s.add(rect(-10, 168, W + 20, 120, s.grad([[0, '#3A4474'], [1, '#141838']]), { sw: 3 }));
}
function regionMine() {
  const s = new Scene(), M = 'tiles_crystal_mine';
  mineBack(s);
  // Nửa trái: giẫm công tắc, cửa pha lê mở.
  s.add(s.glow(176, 130, 80, C.cyan, 0.7), rect(146, 92, 60, 92, '#BFF4FF'), T(s, M, 'crystal_door_open', 176, 190, 1.75));
  s.add(opens(176, 62, 6, 0.85), wire('M92 238 Q140 244 158 214 L164 194'), plate(s, 62, 234, 2), bo(s, 'idle_down/00', 62, 236, 1.5));
  // Nửa phải: xe mỏ phá đá, lộ rương.
  s.add(s.glow(430, 196, 90, C.gold, 0.9), T(s, M, 'chest_open', 432, 222, 1.5));
  s.add(Array.from({ length: 10 }, (_, i) => rect(214 + i * 28, 234, 9, 22, C.wood, { sw: 2 })), rect(206, 238, 290, 4, C.steelHi, { sw: 2 }), rect(206, 250, 290, 4, C.steelHi, { sw: 2 }));
  s.add(boulder(386, 246, 0.85), T(s, M, 'cart_1', 292, 252, 2.2), line(206, 176, 230, 176, C.white, 4, { op: 0.8 }), line(196, 198, 228, 198, C.white, 4, { op: 0.8 }), hit(s, 354, 198, 30));
  s.add([[392, 150, 9], [418, 168, 6], [372, 146, 6]].map(([x, y, q], i) => poly(ngon(x, y, q, 5, i * 20), C.steelL, { sw: 2.5 })), vignette(s));
  return s;
}
function swampBack(s) {
  s.add(rect(0, 0, W, H, s.grad([[0, '#0F3A44'], [0.6, '#3F8F86'], [1, '#1B5A55']])), ridge(130, 50, 46, 181, '#1C5458'));
  for (const [x, h] of [[18, 120], [196, 96], [300, 110], [452, 130]]) s.add(line(x, 170, x + 4, 170 - h, '#12383C', 10), line(x + 2, 170 - h * 0.6, x + 26, 170 - h * 0.85, '#12383C', 5));
  // Mặt nước, bờ ván trái phải, khoảng cầu gãy.
  s.add(rect(-10, 168, W + 20, 120, s.grad([[0, '#2C8C7C'], [1, '#0F4440']]), { sw: 3 }));
}
function regionSwamp() {
  const s = new Scene(), M = 'tiles_mist_swamp';
  swampBack(s);
  for (const [x, y, w] of [[306, 190, 30], [352, 262, 40], [330, 206, 20], [372, 196, 20]]) s.add(line(x, y, x + w, y, '#8FE8D0', 3, { op: 0.6 }));
  const deck = (x0, x1) => [poly([[x0, 212], [x1, 212], [x1, 252], [x0, 252]], '#8A7A5C', { sw: 3.5 }), rect(x0, 252, x1 - x0, 10, '#4C4230', { sw: 3 }), Array.from({ length: Math.floor((x1 - x0) / 24) }, (_, i) => line(x0 + 14 + i * 24, 214, x0 + 14 + i * 24, 250, C.ink, 2, { op: 0.5 }))];
  s.add(deck(-10, 298), deck(410, 492));
  s.add(s.glow(354, 232, 74, C.cyan, 0.55, 40), path('M304 214 L404 214 L404 250 L304 250 Z', C.cyan, { stroke: C.cyan, sw: 4, op: 0.9, extra: ' fill-opacity="0.18" stroke-dasharray="9 9"' }));
  // Sương dạt sang phải, quanh đèn thì trong.
  const fog = (x, y, rx, ry, op) => ellipse(x, y, rx, ry, '#DDF5EE', { op });
  s.add(fog(452, 84, 92, 34, 0.55), fog(400, 120, 70, 22, 0.45), fog(470, 140, 70, 26, 0.6), fog(476, 40, 70, 26, 0.45), fog(380, 62, 46, 16, 0.35), fog(430, 176, 80, 18, 0.55), fog(420, 30, 60, 18, 0.5));
  s.add(s.glow(64, 92, 170, '#FFE9A8', 0.9, 130), T(s, M, 'fog_lamp_on', 64, 232, 3.3));
  s.add([[152, 74], [168, 104], [158, 44]].map(([x, y]) => poly([[x, y - 7], [x + 26, y - 7], [x + 26, y - 15], [x + 46, y], [x + 26, y + 15], [x + 26, y + 7], [x, y + 7]], '#FFF4C2', { sw: 2.5, op: 0.95 })));
  s.add(hero(s, 'alchemist_f', 'idle_side/00', 128, 244, 1.45, true));
  s.add(kem(s, 'run_side/02', 244, 248, 1.5), s.glow(288, 168, 50, C.cyan, 0.9), T(s, M, 'bridge_part', 290, 200, 1.35));
  s.add(path('M322 156 Q354 150 356 190', 'none', { stroke: C.ink, sw: 11 }), path('M322 156 Q354 150 356 190', 'none', { stroke: C.gold, sw: 5.5 }), poly([[342, 184], [370, 184], [356, 206]], C.gold, { sw: 3 }));
  s.add(vignette(s));
  return s;
}
function regionGear() {
  const s = new Scene(), M = 'tiles_gear_citadel';
  const cog = (x, y, r, n, fill, a = 0) => { const p = []; for (let i = 0; i < n; i++) for (const [d, q] of [[-0.3, 0.82], [-0.2, 1], [0.2, 1], [0.3, 0.82]]) { const t = a + ((i + d) / n) * Math.PI * 2; p.push([x + Math.cos(t) * r * q, y + Math.sin(t) * r * q]); } return [poly(p, fill, { sw: 3 }), circle(x, y, r * 0.4, '#2E2734', { sw: 3 })]; };
  s.add(rect(0, 0, W, H, s.grad([[0, '#2A2436'], [0.6, '#7A5A4A'], [1, '#D9A06A']])), s.glow(330, 90, 200, '#FFE0A8', 0.45, 110), cog(300, 60, 62, 12, '#5E4A4C'), cog(210, 20, 44, 10, '#4C3E46', 0.2), cog(430, 40, 54, 11, '#4C3E46', 0.1));
  s.add(rect(-10, 176, W + 20, 110, s.grad([[0, '#5A5266'], [1, '#221E2E']]), { sw: 3 }));
  // Trái: hai tấm tường trượt ra, chừa lối sáng cho bé chạy qua.
  const slab = (x) => [rect(x, 62, 62, 132, '#8A5527', { sw: 3.5 }), rect(x, 62, 62, 20, '#B8743A', { sw: 3 }), [0, 1, 2].map((i) => poly([[x + 4 + i * 20, 84], [x + 16 + i * 20, 84], [x + 4 + i * 20, 96]], C.gold, { sw: 0 })), rect(x + 14, 116, 34, 50, '#3E4456', { sw: 3 }), circle(x + 31, 141, 9, '#B8743A', { sw: 3 })];
  s.add(rect(62, 70, 82, 122, '#FFF4C2'), s.glow(103, 130, 90, '#FFF4C2', 0.9), rect(-10, 190, 226, 8, '#3E4456', { sw: 2.5 }), slab(0), slab(146));
  s.add(opens(103, 42, 8), hero(s, 'assassin_f', 'run_side/02', 106, 252, 1.5));
  // Phải: gạt cần, đĩa phòng xoay, rương lộ ra.
  s.add(s.glow(396, 190, 110, C.lime, 0.55, 60), ellipse(396, 204, 84, 32, '#3E4456', { sw: 3 }), ellipse(396, 196, 84, 32, '#B8743A', { sw: 3.5 }), ellipse(396, 195, 66, 24, '#4A5068', { sw: 3 }));
  s.add(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return ellipse(396 + Math.cos(a) * 75, 196 + Math.sin(a) * 28, 4, 2.6, C.gold, { sw: 1.5 }); }));
  s.add(s.glow(396, 160, 60, C.gold, 0.9), T(s, M, 'chest_open', 396, 204, 1.35));
  const spin = 'M322 168 Q334 96 390 92 Q436 92 448 132';
  s.add(path(spin, 'none', { stroke: C.ink, sw: 15 }), path(spin, 'none', { stroke: C.lime, sw: 9 }), poly([[430, 132], [466, 124], [454, 158]], C.lime, { sw: 3 }));
  s.add(T(s, M, 'rot_lever_on', 310, 258, 1.8), sua(s, 'attack_sword_side/01', 250, 262, 1.55), vignette(s));
  return s;
}
function regionCastle() {
  const s = new Scene(), M = 'tiles_sun_moon_castle';
  s.add(rect(0, 0, W / 2, H, s.grad([[0, '#150F4A'], [1, '#5B46C8']])), rect(W / 2, 0, W / 2, H, s.grad([[0, '#F2A93C'], [1, '#FFF1C2']])), s.glow(240, 90, 130, C.white, 0.35, 150));
  const r = rng(5);
  for (let i = 0; i < 14; i++) s.add(circle(r() * 225, r() * 90, 1 + r() * 1.3, C.white, { op: 0.85 }));
  const tower = (x, h, w, a, b) => [rect(x - w / 2, 178 - h, w, h, a, { sw: 3 }), poly([[x - w / 2 - 6, 178 - h], [x, 178 - h - w * 0.9], [x + w / 2 + 6, 178 - h]], b, { sw: 3 })];
  s.add(tower(20, 70, 36, '#4A3AA0', '#2A1F70'), tower(206, 88, 36, '#4A3AA0', '#2A1F70'), tower(276, 88, 36, '#E8E4F2', '#D99A2E'), tower(462, 78, 36, '#E8E4F2', '#D99A2E'));
  s.add(rect(-10, 176, W + 20, 110, s.grad([[0, '#D5D4EA'], [1, '#6E6AA0']]), { sw: 3 }), line(240, 178, 240, 280, C.ink, 2, { op: 0.35 }));
  // Trái: chạm đĩa thành trăng, cửa trăng mở.
  s.add(s.glow(170, 136, 90, '#B79BFF', 0.95), rect(138, 84, 64, 104, '#CDBBFF'), T(s, M, 'sun_gate_open', 170, 194, 1.85), rect(114, 68, 112, 18, '#F4F2FF', { sw: 3 }), circle(170, 74, 15, '#6B3BE8', { sw: 3 }), circle(176, 70, 11, '#1E1850'));
  s.add(s.glow(102, 128, 56, '#9B7BFF', 1), poly([[90, 156], [114, 156], [118, 216], [86, 216]], '#F4F2FF', { sw: 3 }), circle(102, 134, 27, C.gold, { sw: 3 }), circle(102, 134, 21, '#6B3BE8', { sw: 3 }), circle(110, 127, 15, '#1E1850'));
  s.add(kem(s, 'attack_wand_side/03', 42, 254, 1.5));
  // Phải: thấu kính mặt trời → gương → ô nhận, lộ rương.
  const beam = (pts) => [path(pts, 'none', { stroke: C.ink, sw: 13 }), path(pts, 'none', { stroke: C.gold, sw: 9 }), path(pts, 'none', { stroke: C.white, sw: 3.5 })];
  s.add(s.glow(440, 212, 70, C.lime, 0.8), T(s, M, 'chest_open', 430, 256, 1.45));
  s.add(s.glow(356, 24, 60, C.gold, 1), beam('M356 30 L356 138 L440 138'), circle(356, 24, 17, C.gold, { sw: 3 }), circle(356, 24, 9, C.white));
  s.add(T(s, M, 'mirror', 356, 208, 2.3), T(s, M, 'receptor_on', 444, 182, 1.4));
  s.add(hero(s, 'beastmaster_f', 'run_side/02', 284, 262, 1.4), vignette(s));
  return s;
}

// ── Giữ Đèn: quảng trường đêm chàm, một đèn trụ lớn ở giữa, quái hai phía ──
function plaza(s, seed) {
  return [
    rect(0, 0, W, H, s.grad([[0, '#0C0A2E'], [0.6, '#2A2A7A'], [1, '#4C50B0']])),
    ridge(140, 56, 44, seed, '#1A1A52'),
    rect(-10, 170, W + 20, 120, s.grad([[0, '#3E4684'], [1, '#12143A']]), { sw: 3 }),
  ];
}
const sides = (s, dim) => [
  poly([[-10, 206], [490, 206], [490, 252], [-10, 252]], s.grad([[0, '#8890C4'], [1, '#585E98']]), { sw: 3 }),
  [[6, 1], [62, 1], [474, -1], [418, -1]].map(([x, d]) => poly([[0, -13], [13, -13], [29, 0], [13, 13], [0, 13], [15, 0]].map(([a, b]) => [x + a * d, 229 + b]), '#E3D4FF', { sw: 2, op: dim ? 0.55 : 0.95 })),
];
const ring = (s, rx = 128, y = 228) => [s.glow(240, y, rx * 1.4, C.lime, 0.7, 50), ellipse(240, y, rx, rx * 0.26, C.ink, { op: 0.9 }), ellipse(240, y, rx - 3, rx * 0.26 - 3, '#9FE8FF'), ellipse(240, y, rx - 12, rx * 0.26 - 7, '#5E7A6A', { sw: 2 })];
/** Đèn Trụ trong ván (props_hold/lamp_whole, K-260101-238): cột sáng + quầng như `pillar`, loé ở viên pha lê. */
const lamp = (s, x, y, k) => {
  const gy = y - 130 * k;
  return [
    poly([[x - 12 * k, gy], [x + 12 * k, gy], [x + 42 * k, -10], [x - 42 * k, -10]], s.grad([[0, C.lime, 0.05], [1, C.lime, 0.55]]), { sw: 0 }),
    s.glow(x, gy, 104 * k, C.lime, 0.85), s.glow(x, y, 90 * k, C.lime, 0.5, 20 * k),
    s.sprite('tiles/props_hold/lamp_whole.svg', x, y, k, { ax: 64, ay: 161 }),
    s.glow(x, gy, 26 * k, C.white, 0.95), poly(star(x, gy, 32 * k, 5 * k, 4), C.white, { sw: 0, op: 0.95 }),
  ];
};
function lampCard() {
  const s = new Scene();
  s.add(plaza(s, 191), rays(240, 70, 28, C.lime, 0.14, 3, 30), s.glow(20, 180, 130, '#B04DFF', 0.9), s.glow(460, 180, 130, '#B04DFF', 0.9), sides(s), ring(s, 120), lamp(s, 240, 226, 1.2));
  s.add(foe(s, 'creep_nam_dam', 'move_side/02', 44, 250, 1.65), foe(s, 'creep_golem_dam', 'move_side/02', 436, 250, 1.65, true));
  s.add(sua(s, 'block_side/02', 160, 260, 1.65, true), hero(s, 'alchemist_f', 'attack_gun_side/02', 324, 260, 1.65));
  s.add(vignette(s));
  return s;
}
function lampStep1() {
  const s = new Scene();
  s.add(plaza(s, 201), sides(s, true), ring(s, 168), lamp(s, 240, 222, 1.15));
  s.add(sua(s, 'idle_down/00', 150, 254, 1.55), bo(s, 'run_side/02', 428, 258, 1.5, true), [392, 378, 364].map((x, i) => ellipse(x, 252, 5, 3, C.gold, { op: 0.9 - i * 0.2, sw: 1 })));
  s.add(here(s, 330, 232, 1.1), vignette(s));
  return s;
}
function lampStep2() {
  const s = new Scene();
  s.add(plaza(s, 211), sides(s), ring(s, 110), lamp(s, 240, 222, 1.08));
  s.add(foe(s, 'creep_linh_cot', 'move_side/02', 24, 246, 1.35), foe(s, 'creep_nam_dam', 'hurt_side/01', 446, 250, 1.4, true));
  s.add(bo(s, 'attack_bow_side/02', 172, 258, 1.6, true), sua(s, 'attack_hammer_side/04', 330, 260, 1.7));
  s.add(line(70, 176, 130, 176, C.ink, 8), line(72, 176, 130, 176, C.white, 3.5), hit(s, 60, 176, 20), hit(s, 396, 236, 27), vignette(s));
  return s;
}
function lampStep3() {
  const s = new Scene();
  s.add(plaza(s, 221), rays(240, 70, 30, '#FFF4C2', 0.3, 5, 40), s.glow(240, 90, 260, C.gold, 0.55, 150), ring(s, 200), lamp(s, 240, 226, 1.28));
  s.add(hero(s, 'alchemist_m', 'levelup_down/05', 72, 254, 1.55), sua(s, 'levelup_down/05', 156, 264, 1.6), hero(s, 'beastmaster_m', 'levelup_down/05', 372, 260, 1.6));
  s.add(sparks(16, 29, C.gold, [[10, 8, 140, 90], [330, 8, 140, 90]]), vignette(s));
  return s;
}

// ── Bốn thẻ nhiệm vụ đội 1.0.3 (K-260101-263): hai bé hai việc, vật lấy từ props_quest/coop_* ──
const Q = (s, n, x, y, k, o = {}) => T(s, 'props_quest', `coop_${n}`, x, y, k, o);
function coopMineCard() {
  const s = new Scene();
  mineBack(s);
  s.add(s.glow(240, 150, 190, '#9FE8FF', 0.6, 110), rays(240, 120, 24, '#9FE8FF', 0.1, 4, 60));
  s.add(Array.from({ length: 18 }, (_, i) => rect(-6 + i * 28, 232, 10, 26, C.wood, { sw: 2 })), rect(-10, 237, 500, 5, C.steelHi, { sw: 2 }), rect(-10, 250, 500, 5, C.steelHi, { sw: 2 }));
  s.add(Q(s, 'switch_on', 60, 226, 1.65), Q(s, 'watch_on', 418, 222, 1.75));
  s.add(s.sprite('tiles/props_quest/coop_mirror_cart.svg', 232, 254, 1.95, { ax: 48, ay: 91 }), poly(star(252, 102, 28, 5, 4), C.white, { sw: 0 }));
  s.add([[136, 176], [130, 190]].map(([x, y], i) => line(x - 22 - i * 4, y, x, y, C.white, 4, { op: 0.8 })));
  s.add(bo(s, 'run_side/02', 122, 264, 1.4), sua(s, 'block_side/02', 344, 264, 1.45, true));
  s.add(motes(s, 10, 33, C.cyan, 20, 150), vignette(s));
  return s;
}
function coopSwampCard() {
  const s = new Scene(), M = 'tiles_mist_swamp';
  swampBack(s);
  const deck = (x0, x1, bite) => [poly([[x0, 206], ...(bite > 0 ? [[x1, 206], [x1 - 14, 216], [x1 + 6, 224], [x1 - 10, 236], [x1, 246]] : [[x1, 206], [x1, 246]]), [x0, 246], ...(bite < 0 ? [[x0 + 12, 238], [x0 - 6, 226], [x0 + 10, 216]] : [])], '#A87B4E', { sw: 3.5 }), rect(x0 - (bite < 0 ? 0 : 4), 246, x1 - x0, 12, C.steelL, { sw: 3 }), Array.from({ length: 6 }, (_, i) => (bite > 0 ? x1 - 32 - i * 28 : x0 + 32 + i * 28)).map((x) => line(x, 208, x, 244, C.ink, 2.5, { op: 0.55 }))];
  s.add(s.glow(240, 214, 120, C.cyan, 0.7, 60), deck(-14, 186, 1), deck(294, 494, -1));
  // Nhịp cầu mới ghép lại giữa khoảng gãy
  s.add([[208, 216, -10], [240, 226, 6], [272, 214, 12]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${rect(-11, -20, 22, 40, '#C99A66', { sw: 3 })}${line(-5, -15, -5, 15, '#F0CFA0', 2.5)}</g>`));
  s.add(opens(240, 166, -74, 0.95));
  s.add(s.glow(46, 84, 140, '#FFE9A8', 0.95, 110), T(s, M, 'fog_lamp_on', 46, 222, 3), Q(s, 'latch_on', 410, 222, 1.9));
  s.add(kem(s, 'attack_wand_side/03', 128, 250, 1.6, true), sua(s, 'attack_sword_side/01', 336, 250, 1.6));
  s.add(hit(s, 410, 126, 16), [[20, 44, 70, 20], [470, 60, 80, 26], [452, 30, 60, 16]].map(([x, y, a, b]) => ellipse(x, y, a, b, '#DDF5EE', { op: 0.35 })), motes(s, 8, 44, C.lime, 20, 150), vignette(s));
  return s;
}
function coopCitadelCard() {
  const s = new Scene();
  const cog = (x, y, r, n, a = 0) => [poly(Array.from({ length: n }, (_, i) => [[-0.3, 0.82], [-0.2, 1], [0.2, 1], [0.3, 0.82]].map(([d, q]) => { const t = a + ((i + d) / n) * Math.PI * 2; return [x + Math.cos(t) * r * q, y + Math.sin(t) * r * q]; })).flat(), '#54434A', { sw: 3 }), circle(x, y, r * 0.4, '#2E2734', { sw: 3 })];
  s.add(rect(0, 0, W, H, s.grad([[0, '#2A2436'], [0.6, '#7A5A4A'], [1, '#D9A06A']])), cog(36, 30, 56, 12), cog(446, 34, 60, 12, 0.1));
  s.add(s.glow(240, 120, 170, '#FFE0A8', 0.8, 130), rect(-10, 186, W + 20, 100, s.grad([[0, '#5A5266'], [1, '#221E2E']]), { sw: 3 }));
  // Hai khối tường trượt ngược chiều, lối sáng ở giữa
  const slab = (x, y) => [rect(x, y, 74, 138, '#8A5527', { sw: 3.5 }), rect(x, y, 74, 20, '#C98A3C', { sw: 3 }), rect(x + 14, y + 36, 46, 84, '#3E4456', { sw: 3 })];
  const shift = (x, y, d) => poly([[-9, 24], [-9, 0], [-20, 0], [0, -26], [20, 0], [9, 0], [9, 24]].map(([a, b]) => [x + a, y + b * d]), C.cyan, { sw: 3 });
  s.add(rect(184, 46, 112, 146, '#FFF4C2'), s.glow(240, 120, 100, '#FFF4C2', 0.9), slab(112, 36), slab(294, 66), shift(149, 114, 1), shift(331, 144, -1));
  s.add(poly([[184, 192], [296, 192], [350, 280], [130, 280]], s.grad([[0, '#FFF4C2', 0.75], [1, '#FFF4C2', 0]]), { sw: 0 }));
  s.add(Q(s, 'bar_on', 64, 226, 1.7), Q(s, 'room_on', 412, 228, 1.85));
  s.add(sua(s, 'block_side/02', 148, 262, 1.5, true), bo(s, 'run_side/02', 334, 262, 1.5), kem(s, 'run_up/02', 240, 258, 1.4), vignette(s));
  return s;
}
function coopCastleCard() {
  const s = new Scene(), M = 'tiles_sun_moon_castle';
  s.add(rect(0, 0, W / 2, H, s.grad([[0, '#F2A93C'], [1, '#FFF1C2']])), rect(W / 2, 0, W / 2, H, s.grad([[0, '#150F4A'], [1, '#5B46C8']])), rays(240, 96, 30, C.white, 0.12, 9, 40));
  const r = rng(6);
  for (let i = 0; i < 14; i++) s.add(circle(255 + r() * 220, r() * 90, 1 + r() * 1.3, C.white, { op: 0.85 }));
  s.add(rect(-10, 180, W + 20, 110, s.grad([[0, '#D5D4EA'], [1, '#6E6AA0']]), { sw: 3 }), s.glow(240, 130, 130, C.white, 0.8, 130));
  // Cổng nhật nguyệt mở ở giữa, hai tia qua hai gương tới cổng
  s.add(rect(200, 70, 80, 120, '#FFF9E0'), T(s, M, 'sun_gate_open', 240, 196, 2.3), rect(168, 48, 144, 22, '#F4F2FF', { sw: 3 }), circle(240, 56, 20, C.gold, { sw: 3 }), path('M240 36 A20 20 0 0 1 240 76 Z', '#3A2A9A', { sw: 3 }));
  const beam = (pts, c) => [polyline(pts, C.ink, 12), polyline(pts, c, 8), polyline(pts, C.white, 3)];
  s.add(beam([[62, 146], [62, 30], [218, 56]], C.gold), beam([[418, 146], [418, 30], [262, 56]], '#A98BFF'));
  const glass = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${rect(-26, -8, 52, 16, C.gold, { sw: 3, rx: 4 })}${rect(-21, -4.5, 42, 9, '#CFF8FF', { sw: 2 })}</g>`;
  s.add(glass(62, 28, -42), glass(418, 28, 42), Q(s, 'sun_on', 62, 232, 2.1), Q(s, 'moon_on', 418, 232, 2.1));
  s.add(sua(s, 'attack_sword_side/01', 146, 260, 1.6, true), kem(s, 'attack_wand_side/03', 334, 260, 1.6), vignette(s));
  return s;
}

// ── Ba hình «cách chơi» của bốn nhiệm vụ đội 1.0.3 (K-260101-274) ──
// Hình 1 việc cần làm, hình 2 chia vai (hai ô chéo, huy hiệu vai trên đầu như trong ván), hình 3 lúc thắng.
/** Đèn trụ riêng của vùng; sáng thì có quầng vàng và ba tia ở chóp, chừa ngọn lửa của đèn. */
const post = (s, set, x, y, k, on) => [
  on && [s.glow(x, y - 44 * k, 58 * k, '#FFE08A', 0.95), s.glow(x, y, 40 * k, '#FFE08A', 0.5, 9 * k)],
  !on && s.glow(x, y - 30 * k, 46 * k, C.white, 0.5),
  T(s, set, on ? 'light_pillar_on' : 'light_pillar_off', x, y, k),
  on && [-52, 52].map((a) => line(x + Math.sin((a * Math.PI) / 180) * 18 * k, y - 44 * k - Math.cos((a * Math.PI) / 180) * 18 * k, x + Math.sin((a * Math.PI) / 180) * 27 * k, y - 44 * k - Math.cos((a * Math.PI) / 180) * 27 * k, '#FFF4C2', 3.5 * k)),
  on && line(x, y - 67 * k, x, y - 76 * k, '#FFF4C2', 3.5 * k),
];
const role = (s, n, x, y, k = 1.1) => s.sprite(`tiles/props_quest/role_${n}.svg`, x, y, k, { ax: 32, ay: 32 });
/** Ô bên phải của hình chia vai: nền đổi sắc và vạch chéo trắng viền mực. */
const split = (s, tint) => [
  poly([[262, -10], [500, -10], [500, 290], [218, 290]], tint, { sw: 0, op: 0.34 }),
  line(262, -10, 218, 290, C.ink, 18), line(262, -10, 218, 290, C.white, 9),
];
const party = (s) => sparks(18, 37, C.gold, [[60, 10, 110, 90], [310, 10, 110, 90]]);
const rails = (y) => [Array.from({ length: 18 }, (_, i) => rect(-6 + i * 28, y, 10, 26, C.wood, { sw: 2 })), rect(-10, y + 5, 500, 5, C.steelHi, { sw: 2 }), rect(-10, y + 18, 500, 5, C.steelHi, { sw: 2 })];
const mineCart = (s, x, y, k) => [s.glow(x, y - 60 * k, 90 * k, '#9FE8FF', 0.7), s.sprite('tiles/props_quest/coop_mirror_cart.svg', x, y, k, { ax: 48, ay: 91 }), poly(star(x + 10 * k, y - 78 * k, 15 * k, 3 * k, 4), C.white, { sw: 0 })];
const station = (s, x, y, k) => [s.glow(x + 6 * k, y - 40 * k, 40 * k, C.lime, 0.75), T(s, 'props_quest', 'stop_flag', x, y, k)];

function coopMine1() {
  const s = new Scene();
  mineBack(s);
  s.add(station(s, 318, 234, 1.5), station(s, 384, 234, 1.5), station(s, 450, 234, 1.5), rails(230));
  s.add(mineCart(s, 158, 250, 1.6), [[72, 150], [66, 166]].map(([x, y]) => line(x - 26, y, x, y, C.white, 4, { op: 0.8 })));
  // Đường vàng nhảy qua từng ga tới ga cuối.
  s.add(trail('M232 128 Q276 70 318 118 Q350 70 384 118 Q414 72 440 108', 8), here(s, 450, 130, 0.95));
  s.add(sua(s, 'run_side/02', 48, 264, 1.35), bo(s, 'run_side/02', 268, 264, 1.35), vignette(s));
  return s;
}
function coopMine2() {
  const s = new Scene();
  mineBack(s);
  s.add(split(s, '#7B3FE0'));
  s.add(Q(s, 'switch_off', 204, 156, 1.05), Q(s, 'watch_off', 292, 156, 1.15));
  s.add(s.glow(158, 206, 80, C.lime, 0.6), Q(s, 'switch_on', 158, 256, 1.7), s.glow(326, 190, 80, '#B79BFF', 0.7), Q(s, 'watch_on', 326, 254, 1.75));
  s.add(bo(s, 'idle_side/00', 64, 260, 1.55), sua(s, 'block_side/02', 424, 260, 1.6, true), role(s, 'guide', 120, 58, 1.2), role(s, 'guard', 416, 58, 1.2));
  s.add(vignette(s));
  return s;
}
function coopMine3() {
  const s = new Scene();
  mineBack(s);
  s.add(s.glow(240, 110, 240, '#FFE9A8', 0.7, 150), rays(240, 110, 28, '#FFF4C2', 0.26, 4, 50));
  s.add(station(s, 148, 232, 1.5), station(s, 332, 232, 2.1), rails(230), mineCart(s, 240, 252, 1.9));
  s.add(bo(s, 'levelup_down/05', 78, 262, 1.6), sua(s, 'levelup_down/05', 406, 262, 1.65), party(s), vignette(s));
  return s;
}

/** Cầu đúng hình trong ván, nhìn từ trên: bờ xa, nước, cầu, bờ gần. */
function bridgeBack(s, fixed) {
  const M = 'tiles_mist_swamp';
  s.add(rect(0, 0, W, H, s.grad([[0, '#0F3A44'], [1, '#3F8F86']])), ridge(56, 40, 46, 181, '#1C5458'));
  for (const [x, h] of [[18, 60], [452, 62]]) s.add(line(x, 66, x + 4, 66 - h, '#12383C', 10), line(x + 2, 66 - h * 0.6, x + 26, 66 - h * 0.85, '#12383C', 5));
  s.add(rect(-10, 62, W + 20, 44, s.grad([[0, '#6F8F5A'], [1, '#43603F']]), { sw: 3 }), rect(-10, 104, W + 20, 128, s.grad([[0, '#1F7468'], [1, '#0F4440']]), { sw: 3 }));
  for (const [x, y, w] of [[40, 130, 46], [84, 172, 34], [20, 200, 40], [368, 126, 40], [404, 168, 52], [352, 200, 34]]) s.add(line(x, y, x + w, y, '#8FE8D0', 3.5, { op: 0.6 }));
  s.add(rect(-10, 224, W + 20, 60, s.grad([[0, '#7FA064'], [1, '#3A5438']]), { sw: 3 }));
  s.add(s.glow(240, 166, 130, fixed ? '#FFE08A' : C.cyan, 0.5, 90), s.sprite(`tiles/props_quest/coop_bridge_${fixed ? 'fixed' : 'broken'}.svg`, 240, 166, 2.55, { ax: 32, ay: 32 }));
}
function coopSwamp1() {
  const s = new Scene();
  bridgeBack(s, false);
  // Hai mũi tên ép vào chỗ gãy: nối cầu lại. Bờ bên kia có cổng quái đang nhả quái.
  const join = (y, d) => poly([[-10, -34], [10, -34], [10, -14], [24, -14], [0, 12], [-24, -14], [-10, -14]].map(([a, b]) => [240 + a * 1.15, y + b * d * 1.15]), C.cyan, { sw: 3.5 });
  s.add(join(138, 1), join(196, -1));
  s.add(s.glow(402, 70, 80, '#B04DFF', 0.9), s.sprite('sprites/props_echo/spawner_side/00.svg', 414, 112, 1.15), foe(s, 'creep_nam_dam', 'move_side/02', 346, 128, 1.1, true));
  s.add(kem(s, 'run_side/02', 62, 262, 1.5), sua(s, 'run_side/02', 142, 266, 1.5), bo(s, 'run_side/02', 380, 264, 1.5, true), vignette(s));
  return s;
}
function coopSwamp2() {
  const s = new Scene(), M = 'tiles_mist_swamp';
  swampBack(s);
  s.add(rect(-10, 176, W + 20, 110, s.grad([[0, '#7FA064'], [1, '#2E4630']]), { sw: 3 }), split(s, '#3A1F8A'));
  s.add(post(s, M, 148, 166, 1.15, false), post(s, M, 212, 166, 1.15, false), post(s, M, 170, 256, 2, true));
  s.add(s.glow(324, 200, 90, C.cyan, 0.6), Q(s, 'latch_on', 322, 256, 1.75));
  s.add(kem(s, 'attack_wand_side/03', 66, 260, 1.55), sua(s, 'attack_sword_side/01', 428, 260, 1.55, true), role(s, 'light', 120, 58, 1.2), role(s, 'guard', 416, 58, 1.2), vignette(s));
  return s;
}
function coopSwamp3() {
  const s = new Scene(), M = 'tiles_mist_swamp';
  bridgeBack(s, true);
  s.add(rays(240, 150, 28, '#FFF4C2', 0.2, 4, 110));
  for (const x of [56, 128, 424]) s.add(post(s, M, x, 108, 1.35, true));
  s.add(kem(s, 'levelup_down/05', 196, 236, 1.4), sua(s, 'levelup_down/05', 282, 240, 1.45), bo(s, 'levelup_down/05', 92, 264, 1.5), hero(s, 'alchemist_f', 'levelup_down/05', 388, 264, 1.5));
  s.add(sparks(12, 37, C.gold, [[160, 8, 160, 50], [350, 120, 110, 90]]), vignette(s));
  return s;
}

function citadelBack(s) {
  const cog = (x, y, r, n, a = 0) => [poly(Array.from({ length: n }, (_, i) => [[-0.3, 0.82], [-0.2, 1], [0.2, 1], [0.3, 0.82]].map(([d, q]) => { const t = a + ((i + d) / n) * Math.PI * 2; return [x + Math.cos(t) * r * q, y + Math.sin(t) * r * q]; })).flat(), '#54434A', { sw: 3 }), circle(x, y, r * 0.4, '#2E2734', { sw: 3 })];
  s.add(rect(0, 0, W, H, s.grad([[0, '#2A2436'], [0.6, '#7A5A4A'], [1, '#D9A06A']])), cog(36, 30, 56, 12), cog(446, 34, 60, 12, 0.1), rect(-10, 180, W + 20, 106, s.grad([[0, '#5A5266'], [1, '#221E2E']]), { sw: 3 }));
}
/** Khối tường đổi chỗ (shift_block của ván, kéo cao thành tường). `held`: đang được neo giữ, viền xanh lá. */
const slab = (s, x, y, w, h, held) => [held && [s.glow(x + w / 2, y + h / 2, h * 0.75, C.lime, 0.6), rect(x - 6, y - 6, w + 12, h + 12, C.lime, { sw: 3 })], rect(x, y, w, h, '#8A5527', { sw: 3.5 }), rect(x, y, w, 20, '#C98A3C', { sw: 3 }), [0, 1, 2].map((i) => poly([[x + 4 + (i * w) / 3, y + 22], [x + 18 + (i * w) / 3, y + 22], [x + 4 + (i * w) / 3, y + 36]], C.gold, { sw: 0 }))];
/** Điểm neo đúng hình trong ván: đĩa đồng, tám hạt; bật thì có vòng xanh lá toả ra. */
const anchor = (s, x, y, r, on) => [
  on && [s.glow(x, y, r * 3, C.lime, 0.7, r * 1.5), ellipse(x, y, r * 2.5, r * 1.15, C.lime, { op: 0.28 }), ellipse(x, y, r * 2.5, r * 1.15, 'none', { stroke: C.lime, sw: 5 })],
  ellipse(x, y, r, r * 0.68, '#8A5426', { sw: 3.5 }), ellipse(x, y, r * 0.5, r * 0.34, on ? C.lime : '#3E4456', { sw: 3 }),
  Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return circle(x + Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 0.76, r * 0.24, '#E0A060', { sw: 2.5 }); }),
];
function coopCitadel1() {
  const s = new Scene();
  citadelBack(s);
  // Trái: neo đã bật, tường đứng yên (viền xanh lá), lối mở. Phải: tường còn trượt, neo chưa bật.
  s.add(rect(156, 50, 78, 136, '#FFF4C2'), s.glow(195, 120, 90, '#FFF4C2', 0.9), poly([[156, 184], [234, 184], [262, 280], [128, 280]], s.grad([[0, '#FFF4C2', 0.8], [1, '#FFF4C2', 0]]), { sw: 0 }));
  s.add(slab(s, 86, 46, 62, 138, true), slab(s, 242, 46, 62, 138, true));
  s.add(slab(s, 372, 58, 66, 126, false), [[1, 72], [-1, 122]].map(([d, y]) => poly([[-10, 24], [-10, 0], [-23, 0], [0, -26], [23, 0], [10, 0], [10, 24]].map(([a, b]) => [405 + a, y + 26 + b * d]), C.cyan, { sw: 3 })));
  s.add(anchor(s, 104, 236, 25, true), anchor(s, 410, 250, 22, false), here(s, 410, 226, 0.62));
  s.add(sua(s, 'attack_sword_side/01', 40, 262, 1.45), kem(s, 'run_up/02', 196, 252, 1.3), bo(s, 'run_side/02', 318, 264, 1.45), vignette(s));
  return s;
}
function coopCitadel2() {
  const s = new Scene();
  citadelBack(s);
  s.add(split(s, '#1E7A4A'));
  s.add(s.glow(164, 200, 90, C.gold, 0.7), Q(s, 'bar_on', 160, 254, 1.85));
  s.add(Q(s, 'room_off', 300, 158, 1.1), Q(s, 'room_off', 364, 158, 1.1), s.glow(330, 200, 80, C.lime, 0.6), Q(s, 'room_on', 318, 258, 1.75));
  s.add(sua(s, 'block_side/02', 60, 260, 1.6), bo(s, 'idle_side/00', 428, 260, 1.55, true), role(s, 'hold_door', 120, 58, 1.2), role(s, 'guide', 416, 58, 1.2), vignette(s));
  return s;
}
function coopCitadel3() {
  const s = new Scene();
  citadelBack(s);
  s.add(s.glow(240, 110, 240, '#FFE9A8', 0.8, 150), rays(240, 110, 28, '#FFF4C2', 0.26, 4, 60));
  s.add(rect(176, 30, 128, 156, '#FFF4C2', { sw: 3 }), s.glow(240, 110, 110, C.white, 0.9), slab(s, 104, 36, 66, 148, true), slab(s, 310, 36, 66, 148, true));
  s.add(poly([[176, 184], [304, 184], [360, 280], [120, 280]], s.grad([[0, '#FFF4C2', 0.85], [1, '#FFF4C2', 0]]), { sw: 0 }));
  // Đủ ba mốc phòng.
  s.add(Q(s, 'room_on', 54, 206, 1.5), Q(s, 'room_on', 240, 186, 1.5), Q(s, 'room_on', 424, 206, 1.5));
  s.add(sua(s, 'levelup_down/05', 128, 262, 1.55), kem(s, 'levelup_down/05', 240, 266, 1.5), bo(s, 'levelup_down/05', 352, 262, 1.5), party(s), vignette(s));
  return s;
}

function castleBack(s, y = 180) {
  s.add(rect(0, 0, W / 2, H, s.grad([[0, '#F2A93C'], [1, '#FFF1C2']])), rect(W / 2, 0, W / 2, H, s.grad([[0, '#150F4A'], [1, '#5B46C8']])));
  const r = rng(6);
  for (let i = 0; i < 14; i++) s.add(circle(255 + r() * 220, r() * 90, 1 + r() * 1.3, C.white, { op: 0.85 }));
  s.add(rect(-10, y, W + 20, H - y + 20, s.grad([[0, '#D5D4EA'], [1, '#6E6AA0']]), { sw: 3 }));
}
/** Gương xoay đúng hình trong ván: mặt tròn tối, kim, chấm đích xanh lá. `a` góc kim, `t` góc đích (độ, 0 = lên). */
function dial(s, x, y, r, a, t) {
  const on = a === t, at = (d, q) => [x + Math.sin((d * Math.PI) / 180) * q, y - Math.cos((d * Math.PI) / 180) * q], c = on ? C.lime : C.cyan;
  return [on && s.glow(x, y, r * 2, C.lime, 0.9), circle(x, y, r + 5, C.ink), circle(x, y, r, on ? C.lime : '#8C97AD'), circle(x, y, r - 7, '#232A45', { sw: 2 }), line(x, y, ...at(a, r * 0.78), C.ink, r * 0.34), line(x, y, ...at(a, r * 0.78), c, r * 0.2), circle(x, y, r * 0.15, C.white, { sw: 2 }), circle(...at(t, r * 1.32), r * 0.24, C.lime, { sw: 3.5 })];
}
function coopCastle1() {
  const s = new Scene();
  castleBack(s, 96);
  s.add(line(240, 98, 240, 280, C.ink, 2, { op: 0.25 }));
  s.add(s.glow(244, 168, 120, C.cyan, 0.6), dial(s, 250, 186, 56, -90, 0));
  // Mũi tên vàng: xoay kim tới chấm xanh.
  const arc = 'M172 166 A80 80 0 0 1 208 116';
  s.add(path(arc, 'none', { stroke: C.ink, sw: 19 }), path(arc, 'none', { stroke: C.gold, sw: 12 }), poly([[196, 93], [236, 102], [217, 138]], C.gold, { sw: 3.5 }));
  s.add(dial(s, 414, 84, 32, 90, 90), dial(s, 414, 204, 32, 180, 0));
  s.add(kem(s, 'attack_wand_side/03', 96, 260, 1.7), vignette(s));
  return s;
}
function coopCastle2() {
  const s = new Scene(), M = 'tiles_sun_moon_castle';
  s.add(rect(0, 0, W, H, s.grad([[0, '#2A1F70'], [1, '#8A78E0']])), rect(-10, 180, W + 20, 110, s.grad([[0, '#D5D4EA'], [1, '#6E6AA0']]), { sw: 3 }), split(s, '#0B4A8A'));
  s.add(post(s, M, 148, 170, 1.15, false), post(s, M, 212, 170, 1.15, false), post(s, M, 170, 256, 2, true));
  s.add(s.glow(322, 200, 90, C.gold, 0.7), Q(s, 'bar_on', 326, 254, 1.85));
  s.add(kem(s, 'attack_wand_side/03', 66, 260, 1.55), sua(s, 'block_side/02', 430, 260, 1.6, true), role(s, 'light', 120, 58, 1.2), role(s, 'hold_door', 416, 58, 1.2), vignette(s));
  return s;
}
function coopCastle3() {
  const s = new Scene(), M = 'tiles_sun_moon_castle';
  castleBack(s);
  s.add(s.glow(240, 120, 220, C.white, 0.85, 150), rays(240, 110, 28, C.white, 0.28, 9, 60));
  s.add(rect(186, 54, 108, 142, '#FFF9E0'), s.glow(240, 130, 70, '#FFF4C2', 0.9), T(s, M, 'sun_gate_open', 240, 204, 2.9), rect(150, 30, 180, 24, '#F4F2FF', { sw: 3 }), circle(240, 42, 25, C.gold, { sw: 3 }), path('M240 17 A25 25 0 0 1 240 67 Z', '#3A2A9A', { sw: 3 }));
  s.add(poly([[186, 196], [294, 196], [350, 280], [130, 280]], s.grad([[0, '#FFF9E0', 0.95], [1, '#FFF9E0', 0]]), { sw: 0 }), opens(240, 128, 4, 0.95));
  s.add(Q(s, 'sun_on', 62, 226, 1.85), Q(s, 'moon_on', 418, 226, 1.85));
  s.add(sua(s, 'levelup_down/05', 146, 262, 1.65), kem(s, 'levelup_down/05', 334, 262, 1.65), sparks(12, 41, C.gold, [[90, 60, 60, 60], [330, 60, 60, 60]]), vignette(s));
  return s;
}

// ── Phòng Đố Vui 1.0.3 (K-260101-294, US-103Q): phòng sáng, 2 gương xoay, 3 đèn có số, cổng ra; không quái ──
// Gương là `dial` (mặt tròn có kim và chấm đích như QuestProps.ts), đèn và cổng lấy từ tiles_crystal_mine.
const QZ = 'tiles_crystal_mine';
/** Phòng nhìn thẳng: tường vàng ghép khớp, sàn sáng. `niches` = [x, nửa rộng, đỉnh] các hốc tối để đèn và gương nổi lên. */
function quizRoom(s, seed, niches = [], y = 186) {
  const seam = (x) => path(`M${x} -6 V34 q14 -4 14 9 t-14 9 V84 q-14 -4 -14 9 t14 9 V${y}`, 'none', { stroke: '#8A4B12', sw: 3, extra: ' stroke-opacity="0.38"' });
  return [
    rect(0, 0, W, H, s.grad([[0, '#E0842A'], [0.7, '#FFD27A']])), rays(240, 60, 24, C.white, 0.13, seed, 40),
    [34, 126, 240, 354, 446].map(seam),
    rect(-10, 0, W + 20, 13, '#6B3A12', { sw: 3 }),
    niches.map(([x, w, t]) => [path(`M${x - w} ${y} V${t + w * 0.6} L${x - w * 0.55} ${t} H${x + w * 0.55} L${x + w} ${t + w * 0.6} V${y} Z`, '#FFF1C2', { sw: 3.5 }), path(`M${x - w + 8} ${y} V${t + w * 0.6 + 4} L${x - w * 0.55 + 4} ${t + 8} H${x + w * 0.55 - 4} L${x + w - 8} ${t + w * 0.6 + 4} V${y} Z`, s.grad([[0, '#12204E'], [1, '#2B4C96']]), { sw: 2.5 })]),
    rect(-10, y, W + 20, H - y + 12, s.grad([[0, '#FFF3CF'], [1, '#D79A4E']]), { sw: 3.5 }),
    [-3, -2, -1, 1, 2, 3].map((i) => line(240 + i * 74, y + 2, 240 + i * 128, 282, '#8A4B12', 2, { op: 0.3 })),
  ];
}
/** Số 1, 2, 3 vẽ bằng nét (không dùng phông), trắng viền mực như nhãn số trên đèn trong ván. */
const num = (n, x, y, k) => {
  const d = { 1: 'M-7 -8 L2 -15 V15', 2: 'M-9 -8 C-8 -18 10 -18 9 -6 C8 2 -4 6 -9 14 H10', 3: 'M-9 -13 H8 L-1 -2 C14 -2 12 16 -1 15 C-6 15 -9 12 -10 9' }[n];
  return `<g transform="translate(${x} ${y}) scale(${k})">${path(d, 'none', { stroke: C.ink, sw: 15 })}${path(d, 'none', { stroke: C.white, sw: 6.5 })}</g>`;
};
const numLamp = (s, n, x, y, k, on) => [
  on && [s.glow(x, y - 44 * k, 62 * k, C.cyan, 0.9), s.glow(x, y, 42 * k, C.cyan, 0.7, 10 * k)],
  T(s, QZ, on ? 'light_pillar_on' : 'light_pillar_off', x, y, k),
  on && [s.glow(x, y - 48 * k, 20 * k, C.white, 0.95), poly(star(x, y - 48 * k, 25 * k, 4.5 * k, 4), C.white, { sw: 0 })],
  num(n, x, y - 66 * k - 8, Math.max(0.95, k * 0.62)),
];
const turnArrow = (x, y, r) => {
  const at = (a, q) => [x + Math.sin((a * Math.PI) / 180) * q, y - Math.cos((a * Math.PI) / 180) * q], f = (p) => p.map((v) => v.toFixed(1)).join(' ');
  const d = `M${f(at(-72, r))} A${r} ${r} 0 0 1 ${f(at(-36, r))}`;
  return [path(d, 'none', { stroke: C.ink, sw: 19 }), path(d, 'none', { stroke: C.cyan, sw: 12 }), poly([at(-38, r - 19), at(-38, r + 19), at(-14, r)], C.cyan, { sw: 3.5 })];
};
function quizCard() {
  // Góc trái trên chừa cho nhãn số bé (che tới khoảng 228×88 ở thẻ 120 px).
  const s = new Scene();
  s.add(quizRoom(s, 7, [[58, 35, 62], [134, 35, 62], [210, 35, 62], [386, 76, 22]]));
  s.add(numLamp(s, 1, 58, 200, 1.1, true), numLamp(s, 2, 134, 200, 1.1, true), numLamp(s, 3, 210, 200, 1.1, false));
  s.add(dial(s, 386, 118, 46, -90, 0), turnArrow(386, 118, 62));
  s.add(kem(s, 'attack_wand_side/03', 262, 264, 1.45, true), sua(s, 'idle_down/00', 336, 266, 1.45), hero(s, 'beastmaster_f', 'idle_side/00', 440, 264, 1.38, true), vignette(s));
  return s;
}
function quizStep1() {
  const s = new Scene();
  s.add(quizRoom(s, 11, [[236, 104, 22], [414, 56, 62]]));
  s.add(s.glow(236, 130, 120, C.cyan, 0.5), dial(s, 236, 136, 60, -90, 0), turnArrow(236, 136, 79), dial(s, 414, 130, 33, 90, 90));
  s.add(hero(s, 'beastmaster_f', 'idle_side/00', 84, 262, 1.75), vignette(s));
  return s;
}
function quizStep2() {
  const s = new Scene();
  s.add(quizRoom(s, 13, [[108, 54, 36], [250, 54, 36], [392, 54, 36]]));
  s.add(numLamp(s, 1, 108, 200, 1.6, true), numLamp(s, 2, 250, 200, 1.6, true), numLamp(s, 3, 392, 200, 1.6, false));
  s.add([179, 321].map((x) => poly([[-13, -8], [0, -8], [0, -19], [17, 0], [0, 19], [0, 8], [-13, 8]].map(([a, b]) => [x + a, 112 + b]), C.cyan, { sw: 3.5 })), kem(s, 'attack_wand_side/03', 190, 266, 1.5), vignette(s));
  return s;
}
function quizStep3() {
  const s = new Scene();
  s.add(quizRoom(s, 17, [[56, 44, 52], [424, 44, 52]]), s.glow(240, 120, 190, C.white, 0.9, 140), rays(240, 110, 26, C.white, 0.3, 5, 60));
  s.add(T(s, QZ, 'exit_open', 240, 212, 3.1), poly([[200, 204], [280, 204], [330, 280], [150, 280]], s.grad([[0, C.white, 0.9], [1, C.cyan, 0.1]]), { sw: 0 }));
  s.add(dial(s, 52, 104, 24, 90, 90), numLamp(s, 3, 424, 194, 1.1, true));
  s.add(kem(s, 'run_up/02', 292, 236, 1.25), sua(s, 'run_up/02', 196, 246, 1.35), hero(s, 'beastmaster_f', 'run_up/02', 122, 264, 1.5), hero(s, 'assassin_m', 'run_up/02', 356, 264, 1.5), vignette(s));
  return s;
}

// ── Thẻ 🏆 Đua Kỷ Lục, khoá ở 1.0.3 (K-260101-337, US-103K L7): bé chạy, đồng hồ bấm giờ, cúp ở vạch đích ──
/** Đồng hồ bấm giờ: mặt trắng, phần giờ đã chạy tô lam đậm, kim chỉ giờ vàng; đủ sáng tối để còn rõ khi thẻ khoá mất màu. */
const stopwatch = (s, x, y, r) => {
  const at = (a, q) => [x + Math.sin((a * Math.PI) / 180) * q, y - Math.cos((a * Math.PI) / 180) * q];
  const f = (p) => p.map((v) => v.toFixed(1)).join(' ');
  const [hx, hy] = at(120, r * 0.66);
  return [
    s.glow(x, y, r * 1.7, C.cyan, 0.7),
    rect(x - r * 0.13, y - r * 1.34, r * 0.26, r * 0.4, C.steelL, { sw: 3.5 }), rect(x - r * 0.3, y - r * 1.5, r * 0.6, r * 0.26, C.gold, { sw: 3.5, rx: 4 }),
    `<g transform="rotate(42 ${x} ${y})">${rect(x - r * 0.12, y - r * 1.24, r * 0.24, r * 0.3, C.gold, { sw: 3.5 })}</g>`,
    circle(x, y, r, C.steel, { sw: 4.5 }), path(`M${f(at(-80, r * 0.9))} A${r * 0.9} ${r * 0.9} 0 0 1 ${f(at(10, r * 0.9))}`, 'none', { stroke: C.steelHi, sw: 5 }),
    circle(x, y, r * 0.8, C.white, { sw: 3.5 }),
    path(`M${x} ${y} L${f(at(0, r * 0.76))} A${r * 0.76} ${r * 0.76} 0 0 1 ${f(at(120, r * 0.76))} Z`, '#2F7BE8', { sw: 2.5 }),
    Array.from({ length: 12 }, (_, i) => line(...at(i * 30, r * (i % 3 ? 0.67 : 0.58)), ...at(i * 30, r * 0.74), C.ink, i % 3 ? 2.5 : 4.5)),
    line(x, y, hx, hy, C.ink, r * 0.2), line(x, y, hx, hy, C.gold, r * 0.1), circle(x, y, r * 0.12, C.gold, { sw: 3 }),
  ];
};
/** Cúp vàng hai quai, khiên sao giữa thân; đứng trên bục, đáy ở y. */
const trophy = (s, x, y, k) => {
  const P = (a) => a.map(([u, v]) => [x + u * k, y + v * k]);
  const ear = (d) => `M${x + d * 34 * k} ${y - 104 * k} H${x + d * 58 * k} V${y - 84 * k} L${x + d * 28 * k} ${y - 54 * k}`;
  return [
    s.glow(x, y - 70 * k, 110 * k, C.gold, 0.85),
    [-1, 1].map((d) => [path(ear(d), 'none', { stroke: C.ink, sw: 19 * k }), path(ear(d), 'none', { stroke: '#E8A317', sw: 10 * k })]),
    poly(P([[-9, -48], [9, -48], [12, -18], [-12, -18]]), '#E8A317', { sw: 3.5 }), poly(P([[-26, -18], [26, -18], [32, 0], [-32, 0]]), C.armor, { sw: 3.5 }), rect(x - 14 * k, y - 12 * k, 28 * k, 6 * k, C.gold),
    poly(P([[-40, -116], [40, -116], [37, -76], [18, -46], [-18, -46], [-37, -76]]), C.gold, { sw: 4 }), poly(P([[14, -114], [38, -114], [35, -77], [17, -48], [4, -48]]), '#E8A317'),
    poly(P([[-31, -108], [-20, -108], [-20, -78], [-29, -84]]), '#FFF6C8'), rect(x - 45 * k, y - 124 * k, 90 * k, 13 * k, '#FFF6C8', { sw: 3.5 }),
    poly(star(x, y - 84 * k, 19 * k, 8 * k, 5), C.white, { sw: 3 }),
  ];
};
const checker = (x, y, w, h, n, skew) => Array.from({ length: n * 2 }, (_, i) => {
  const r = Math.floor(i / n), c = i % n, sx = (v) => x + skew * v;
  return poly([[sx(r) + c * w, y + r * h], [sx(r) + (c + 1) * w, y + r * h], [sx(r + 1) + (c + 1) * w, y + (r + 1) * h], [sx(r + 1) + c * w, y + (r + 1) * h]], (r + c) % 2 ? C.white : C.ink, { sw: 1.5 });
});
function recordCard() {
  // Góc trái trên chừa cho nhãn số bé, góc phải trên cho 🔒.
  const s = new Scene();
  s.add(rect(0, 0, W, H, s.grad([[0, '#08243A'], [0.62, '#137C84'], [1, '#0C3A4E']])), rays(392, 110, 28, '#FFF4C2', 0.2, 7, 40), ridge(150, 54, 40, 23, '#0B3B46'), ridge(176, 30, 30, 9, '#0A2A38'));
  s.add(poly([[-10, 192], [490, 192], [490, 282], [-10, 282]], s.grad([[0, '#8890C4'], [1, '#4A508A']]), { sw: 3.5 }), rect(-10, 192, 500, 9, C.cyan, { sw: 2.5 }));
  s.add(checker(318, 206, 20, 32, 8, -14));
  s.add(s.glow(130, 170, 130, '#BFF6FF', 0.75, 110), stopwatch(s, 250, 122, 58), trophy(s, 392, 242, 1.26));
  s.add([[2, 128, 58], [-6, 160, 46], [4, 196, 40], [-4, 232, 62]].map(([x, y, w]) => [line(x, y, x + w, y, C.ink, 9), line(x, y, x + w, y, C.white, 4.5)]));
  s.add(ellipse(116, 256, 48, 8, C.ink, { op: 0.45 }), `<g transform="rotate(13 116 200)">${s.sprite('sprites/assassin_f/run_side/07.svg', 116, 252, 1.9)}</g>`, vignette(s));
  return s;
}

const ALL = {
  gate_card: gateCard, gate_step_1: gateStep1, gate_step_2: gateStep2, gate_step_3: gateStep3, region_forest: regionForest,
  story_card: storyCard, story_step_1: storyStep1, story_step_2: storyStep2, story_step_3: storyStep3,
  free_card: freeCard, free_step_1: freeStep1, free_step_2: freeStep2, free_step_3: freeStep3,
  coop_card: coopCard, coop_step_1: coopStep1, coop_step_2: coopStep2, coop_step_3: coopStep3,
  region_crystal_mine: regionMine, region_mist_swamp: regionSwamp, region_gear_citadel: regionGear, region_sun_moon_castle: regionCastle,
  coop_mine_card: coopMineCard, coop_swamp_card: coopSwampCard, coop_citadel_card: coopCitadelCard, coop_castle_card: coopCastleCard,
  coop_mine_step_1: coopMine1, coop_mine_step_2: coopMine2, coop_mine_step_3: coopMine3, coop_swamp_step_1: coopSwamp1, coop_swamp_step_2: coopSwamp2, coop_swamp_step_3: coopSwamp3,
  coop_citadel_step_1: coopCitadel1, coop_citadel_step_2: coopCitadel2, coop_citadel_step_3: coopCitadel3, coop_castle_step_1: coopCastle1, coop_castle_step_2: coopCastle2, coop_castle_step_3: coopCastle3,
  lamp_card: lampCard, lamp_step_1: lampStep1, lamp_step_2: lampStep2, lamp_step_3: lampStep3,
  record_card: recordCard,
  quiz_card: quizCard, quiz_step_1: quizStep1, quiz_step_2: quizStep2, quiz_step_3: quizStep3,
};
// Thêm tên hình sau lệnh để chỉ dựng những hình đó.
const only = process.argv.slice(2);
const todo = Object.entries(ALL).filter(([id]) => !only.length || only.includes(id));
if (!only.length) cleanDir('scenes/mode_cards');
const out = nodePath.join(ART_ROOT, '../public/ui/modes');
fs.mkdirSync(out, { recursive: true });
for (const [id, make] of todo) {
  const svg = String(make());
  writeArt(`scenes/mode_cards/${id}.svg`, svg);
  const png = nodePath.join(out, `${id}.png`);
  fs.writeFileSync(png, new Resvg(svg, { fitTo: { mode: 'width', value: 960 } }).render().asPng());
  execFileSync('cwebp', ['-quiet', '-q', '82', png, '-o', nodePath.join(out, `${id}.webp`)]);
  fs.unlinkSync(png);
}
console.log(`✓ mode_cards: ${todo.length} tranh`);
