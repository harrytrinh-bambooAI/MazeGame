#!/usr/bin/env node
// US-M4X-33 · PD-455 (phương án A): 6 tranh cảnh kết thúc tuyến chính → art/scenes/scenes_ending/<id>.svg (480×270, kind scene).
// 5 tranh vùng (Rừng → Lâu Đài): trời rạng lại theo màu vùng, boss đã thanh tẩy đứng yên (mắt đỏ → cyan, quầng vàng),
// 5 Đèn Trụ trên dải núi — tranh thứ i sáng i trụ, trụ mới sáng có tia + chớp sao. Tranh chào: Bơ/Sữa/Kem (khung levelup)
// + 4 pet, nền nổ tia kiểu truyện tranh, 5 trụ đều sáng. Tông "anh hùng ngầu": viền mực đậm, neon, vạch tốc độ; KHÔNG chữ.
// Nhân vật/boss lấy thẳng SVG sprite có sẵn (như portraits.mjs) → luôn khớp hình trong game.
// Chạy SAU khi sinh sprite: node art/src/ending_scenes.mjs && npm run assets
import fs from 'node:fs';
import nodePath from 'node:path';
import { ART_ROOT, C, circle, cleanDir, ellipse, line, mix, ngon, path, poly, rect, rng, star, writeArt } from './lib.mjs';

const ATLAS = 'scenes_ending';
const W = 480;
const H = 270;
/** Đỉnh dải núi chứa Đèn Trụ (y) và vị trí 5 trụ. */
const RIDGE_Y = 112;
const PILLAR_X = [48, 136, 240, 344, 432];
/** Vùng an toàn (BUG-H-19): màn 932×430 phủ kín cắt ~24 px trên/dưới; chấm tiến độ + nút Bỏ qua nằm ở đáy
 * → chân/bóng boss, nhân vật, pet đặt trên y ≤ 228; góc phải-dưới (x ≥ 437, y ≥ 215) để trống cho nút Bỏ qua. */
const FEET_Y = 214;

/** Bộ dựng SVG chữ nhật (lib.Svg chỉ vuông). */
class Scene {
  constructor() {
    this.defs = [];
    this.body = [];
    this.n = 0;
  }
  id(p = 'g') {
    return `${p}${this.n++}`;
  }
  add(...parts) {
    for (const p of parts.flat()) if (p) this.body.push(p);
    return this;
  }
  glow(cx, cy, r, color, op = 0.7, ry = r) {
    const id = this.id('gl');
    this.defs.push(
      `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="0.45" stop-color="${color}" stop-opacity="${op * 0.45}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
    );
    return `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${ry}" fill="url(#${id})"/>`;
  }
  vgrad(stops) {
    const id = this.id('lg');
    this.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`);
    return `url(#${id})`;
  }
  toString() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${this.defs.join('')}</defs>${this.body.join('')}</svg>\n`;
  }
}

/** Ruột một SVG sprite (bỏ thẻ <svg>), đổi id để không trùng; `recolor` = [[từ, sang]…]. */
function spriteInner(rel, prefix, recolor = []) {
  let t = fs.readFileSync(nodePath.join(ART_ROOT, rel), 'utf8');
  const open = t.indexOf('>', t.indexOf('<svg'));
  t = t.slice(open + 1, t.lastIndexOf('</svg>'));
  for (const [a, b] of recolor) t = t.split(a).join(b);
  return t.replace(/id="/g, `id="${prefix}`).replace(/url\(#/g, `url(#${prefix}`).replace(/href="#/g, `href="#${prefix}`);
}
/** Đặt sprite 128 sao cho điểm neo chân (64,112) nằm ở (x, y), phóng k. */
const placeSprite = (inner, x, y, k, flip = false) =>
  `<g transform="translate(${x - (flip ? -64 : 64) * k} ${y - 112 * k}) scale(${flip ? -k : k} ${k})">${inner}</g>`;

/** Dải núi/đồi gồ ghề có seed, đóng xuống đáy. */
function ridge(y, amp, step, seed, fill, o = {}) {
  const r = rng(seed);
  const p = [[-10, H + 10], [-10, y]];
  for (let x = -10; x <= W + 10; x += step) p.push([x, y - r() * amp]);
  p.push([W + 10, y], [W + 10, H + 10]);
  return poly(p, fill, { sw: o.sw ?? 0, ...o });
}

/** Vạch tốc độ tỏa từ (cx, cy) — chất truyện tranh. */
function rays(s, cx, cy, n, color, op, seed, r0 = 30, r1 = 600) {
  const r = rng(seed);
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.08;
    const w = 0.018 + r() * 0.03;
    out.push(
      poly(
        [
          [cx + Math.cos(a - w) * r0, cy + Math.sin(a - w) * r0],
          [cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1],
          [cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1],
          [cx + Math.cos(a + w) * r0, cy + Math.sin(a + w) * r0],
        ],
        color,
        { sw: 0, op },
      ),
    );
  }
  return out;
}

/** Đèn Trụ: đế thang, thân thép vạch cyan, lõi lục giác. lit → lõi vàng trắng, quầng + tia trời; fresh → chớp sao. */
function pillar(s, x, yb, lit, fresh, k = 1) {
  const out = [];
  const cy = yb - 40 * k;
  if (lit) {
    const beam = s.vgrad([[0, C.cyan, 0], [0.7, '#FFF4C2', 0.35], [1, '#FFF4C2', 0.7]]);
    out.push(poly([[x - 3 * k, cy], [x + 3 * k, cy], [x + 14 * k, 0], [x - 14 * k, 0]], beam, { sw: 0 }));
    out.push(s.glow(x, cy, 34 * k, '#FFE9A8', 0.85));
    out.push(s.glow(x, cy, 16 * k, C.cyan, 0.6));
  }
  out.push(poly([[x - 11 * k, yb], [x + 11 * k, yb], [x + 7 * k, yb - 7 * k], [x - 7 * k, yb - 7 * k]], lit ? C.steelL : C.steel, { sw: 2 * k }));
  out.push(rect(x - 4.5 * k, yb - 32 * k, 9 * k, 26 * k, lit ? C.steelHi : C.armor, { sw: 2 * k }));
  out.push(line(x, yb - 30 * k, x, yb - 9 * k, lit ? C.cyan : '#3A3D55', 2 * k));
  out.push(poly(ngon(x, cy, 8 * k, 6, -90), lit ? '#FFF4C2' : C.shadowPurple, { sw: 2.2 * k }));
  out.push(poly(ngon(x, cy, 4 * k, 6, -90), lit ? C.white : '#3A2A6B', { sw: 0 }));
  if (fresh) {
    out.push(poly(star(x, cy, 22 * k, 4 * k, 4, -90), C.white, { sw: 0, op: 0.9 }));
    out.push(poly(star(x, cy, 14 * k, 3 * k, 4, -45), C.cyan, { sw: 0, op: 0.8 }));
  }
  return out;
}

/** Đốm sáng bay (đom đóm / bụi pha lê / bào tử) có seed. */
function motes(s, n, seed, color, y0, y1, rMax = 2.2) {
  const r = rng(seed);
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = y0 + r() * (y1 - y0), rr = 0.8 + r() * rMax;
    out.push(s.glow(x, y, rr * 4, color, 0.55), circle(x, y, rr * 0.7, C.white, { op: 0.9 }));
  }
  return out;
}

// ---------- Cảnh vật riêng từng vùng (phía sau trụ, sau đó là nền đất + boss) ----------
const tree = (x, yb, h, fill) => {
  const w = h * 0.42;
  return [
    poly([[x, yb - h], [x + w, yb - h * 0.45], [x + w * 0.45, yb - h * 0.5], [x + w * 0.8, yb - h * 0.1], [x - w * 0.8, yb - h * 0.1], [x - w * 0.45, yb - h * 0.5], [x - w, yb - h * 0.45]], fill, { sw: 2 }),
    rect(x - 2.5, yb - h * 0.12, 5, h * 0.12 + 2, C.wood, { sw: 1.5 }),
  ];
};
const gear = (cx, cy, r, fill, teeth = 10) => [poly(star(cx, cy, r, r * 0.8, teeth, 0), fill, { sw: 2.5 }), circle(cx, cy, r * 0.32, C.ink)];
const crystal = (x, yb, h, w, fill, hi) => [
  poly([[x - w, yb], [x - w * 0.7, yb - h * 0.75], [x, yb - h], [x + w * 0.7, yb - h * 0.75], [x + w, yb]], fill, { sw: 2.2 }),
  poly([[x, yb - h], [x + w * 0.7, yb - h * 0.75], [x + w * 0.35, yb]], hi, { sw: 0, op: 0.6 }),
];
const shroom = (x, yb, h, cap, stem) => [
  rect(x - h * 0.08, yb - h * 0.7, h * 0.16, h * 0.7, stem, { sw: 2 }),
  path(`M${x - h * 0.42} ${yb - h * 0.62} Q${x} ${yb - h * 1.15} ${x + h * 0.42} ${yb - h * 0.62} Z`, cap, { sw: 2.2 }),
  circle(x - h * 0.15, yb - h * 0.8, h * 0.05, C.white, { op: 0.7 }),
  circle(x + h * 0.12, yb - h * 0.74, h * 0.04, C.white, { op: 0.7 }),
];

const REGIONS = {
  forest: {
    boss: 'boss_moss_bear', k: 1.25,
    sky: [['0', '#0E2A22'], ['0.55', '#2F8F4E'], ['1', '#E8FFB0']], sun: '#FFF4C2', accent: C.lime,
    far: '#1F5F38', mid: '#173F2A', ground: ['#2F8F4E', '#14301F'],
    back(s) {
      const out = [ridge(RIDGE_Y + 6, 22, 30, 11, '#2A6B45')];
      const r = rng(5);
      for (let x = 8; x < W; x += 26 + r() * 10) out.push(...tree(x, RIDGE_Y + 14 + r() * 8, 34 + r() * 22, '#1F5F38'));
      out.push(ridge(RIDGE_Y + 40, 14, 40, 13, '#173F2A'));
      for (const [x, h] of [[18, 120], [70, 96], [410, 110], [462, 128]]) out.push(...tree(x, 236, h, C.leafD));
      return out;
    },
    front: (s) => motes(s, 22, 7, C.lime, 120, 250),
  },
  crystal_mine: {
    boss: 'boss_crystal_crab', k: 1.3,
    sky: [['0', '#120B2E'], ['0.55', '#3B2A7A'], ['1', '#7FE8FF']], sun: '#BFF6FF', accent: C.cyan,
    far: '#2A2160', mid: '#1C1645', ground: ['#3B2A7A', '#160F33'],
    back(s) {
      const out = [ridge(RIDGE_Y + 6, 26, 24, 21, '#2A2160')];
      const r = rng(9);
      for (let x = 14; x < W; x += 34 + r() * 18) out.push(...crystal(x, RIDGE_Y + 18, 26 + r() * 30, 7 + r() * 5, r() < 0.5 ? '#4FB8E8' : '#8E6BFF', C.white));
      // Thạch nhũ trên đỉnh khung (miệng hang).
      const st = [[-10, -10], [W + 10, -10]];
      for (let x = W + 10; x >= -10; x -= 20) st.push([x, 8 + r() * 22], [x - 10, 22 + r() * 30]);
      out.push(poly(st, '#120B2E', { sw: 2.5 }));
      out.push(...crystal(36, 250, 110, 24, '#2DE2FF', C.white), ...crystal(74, 246, 70, 16, '#8E6BFF', C.white));
      out.push(...crystal(446, 252, 120, 26, '#8E6BFF', C.white), ...crystal(404, 248, 66, 15, '#2DE2FF', C.white));
      return out;
    },
    front: (s) => motes(s, 18, 17, C.cyan, 60, 250, 1.6),
  },
  mist_swamp: {
    boss: 'boss_giant_mushroom', k: 1.2,
    sky: [['0', '#22123A'], ['0.55', '#5A2A6B'], ['1', '#FF9FD0']], sun: '#FFE0F0', accent: '#FF9FD0',
    far: '#3F1F52', mid: '#2A1747', ground: ['#3E5A4A', '#1A2620'],
    back(s) {
      const out = [ridge(RIDGE_Y + 6, 16, 36, 31, '#3F1F52')];
      const r = rng(13);
      for (let x = 20; x < W; x += 50 + r() * 30) out.push(...shroom(x, RIDGE_Y + 16, 30 + r() * 24, '#7A3B8F', '#CFC2D8'));
      // Mặt nước phản chiếu trời + sương.
      out.push(rect(-5, 178, W + 10, 40, s.vgrad([[0, '#FF9FD0', 0.55], [1, '#5A2A6B', 0.2]])));
      for (let i = 0; i < 4; i++) out.push(ellipse(60 + i * 120, 176 + (i % 2) * 8, 110, 9, C.white, { op: 0.22 }));
      out.push(...shroom(40, 250, 120, '#B04FC8', '#E8DDF0'), ...shroom(446, 254, 104, '#7A3B8F', '#E8DDF0'));
      for (const x of [96, 112, 372, 388, 400]) out.push(line(x, 250, x + 4, 196 + (x % 17), '#5F7F4A', 3));
      return out;
    },
    front: (s) => [...motes(s, 16, 23, '#FFD0F0', 100, 240), ellipse(240, 258, 260, 12, C.white, { op: 0.18 })],
  },
  gear_citadel: {
    boss: 'boss_mech_knight', k: 1.25,
    sky: [['0', '#1E120A'], ['0.55', '#7A4A1A'], ['1', '#FFD27A']], sun: '#FFF0C0', accent: C.orange,
    far: '#4A2F18', mid: '#2E1D10', ground: ['#6B4A2A', '#24160C'],
    back(s) {
      const out = [];
      // Tháp + ống khói + bánh răng.
      for (const [x, w, h] of [[30, 34, 70], [92, 26, 50], [168, 30, 64], [312, 30, 60], [384, 28, 74], [446, 36, 56]]) {
        out.push(rect(x - w / 2, RIDGE_Y + 14 - h, w, h + 20, '#4A2F18', { sw: 2.2 }));
        out.push(poly([[x - w / 2 - 4, RIDGE_Y + 14 - h], [x, RIDGE_Y - h], [x + w / 2 + 4, RIDGE_Y + 14 - h]], '#3A2412', { sw: 2.2 }));
        out.push(rect(x - 3, RIDGE_Y + 22 - h, 6, 9, C.gold, { sw: 1, op: 0.9 }));
      }
      out.push(...gear(120, RIDGE_Y - 18, 22, '#5B4A3A'), ...gear(362, RIDGE_Y - 26, 28, '#5B4A3A', 12));
      out.push(ridge(RIDGE_Y + 22, 8, 40, 41, '#3A2412'));
      out.push(...gear(30, 230, 54, '#6B5642', 14), ...gear(458, 214, 44, '#6B5642', 12));
      out.push(rect(-5, 200, 70, 10, C.steel, { sw: 2 }), rect(410, 196, 80, 10, C.steel, { sw: 2 }));
      return out;
    },
    front: (s) => motes(s, 16, 29, C.gold, 110, 250, 1.4),
  },
  sun_moon_castle: {
    boss: 'boss_eclipse_dragon', k: 1.25,
    sky: [['0', '#2A1F5A'], ['0.55', '#B06A2A'], ['1', '#FFF4C2']], sun: '#FFF4C2', accent: C.gold,
    far: '#5A3A6B', mid: '#3A2450', ground: ['#8A6A3A', '#2A1A12'],
    back(s) {
      // Mặt trời + trăng khuyết cùng sáng (Nhật Nguyệt hòa lại).
      const out = [s.glow(112, 40, 40, '#FFE9A8', 0.9), circle(112, 40, 15, '#FFF4C2', { sw: 2.5 })];
      out.push(s.glow(370, 36, 30, '#BFD8FF', 0.7), path('M362 22 A16 16 0 1 0 384 46 A12 12 0 1 1 362 22 Z', '#DDE6F5', { sw: 2.5 }));
      // Lâu đài: thân + tháp nhọn.
      out.push(rect(150, RIDGE_Y - 34, 180, 54, '#5A3A6B', { sw: 2.5 }));
      for (const [x, w, h] of [[160, 22, 70], [204, 18, 52], [240, 30, 96], [276, 18, 52], [320, 22, 70]]) {
        out.push(rect(x - w / 2, RIDGE_Y - h, w, h, '#6B4A80', { sw: 2.2 }));
        out.push(poly([[x - w / 2 - 3, RIDGE_Y - h], [x, RIDGE_Y - h - w * 1.3], [x + w / 2 + 3, RIDGE_Y - h]], '#3A2450', { sw: 2.2 }));
        out.push(rect(x - 2.5, RIDGE_Y - h + 10, 5, 8, C.gold, { sw: 1 }));
      }
      out.push(ridge(RIDGE_Y + 16, 10, 36, 51, '#4A2F5A'));
      return out;
    },
    front: (s) => motes(s, 20, 37, C.gold, 100, 250),
  },
};

/** Khung chung: trời → mặt trời rạng → tia → cảnh vùng → trụ → nền đất → boss → đốm sáng → viền tối. */
function regionScene(id, i) {
  const R = REGIONS[id];
  const s = new Scene();
  s.add(rect(0, 0, W, H, s.vgrad(R.sky.map(([o, c]) => [o, c, 1]))));
  s.add(s.glow(240, RIDGE_Y + 10, 220, R.sun, 0.75, 120));
  s.add(rays(s, 240, RIDGE_Y + 10, 28, C.white, 0.08, 100 + i));
  s.add(R.back(s));
  // Trụ: trên dải núi, i+1 trụ sáng, trụ thứ i vừa sáng.
  s.add(PILLAR_X.map((x, j) => pillar(s, x, RIDGE_Y + (j === 2 ? 0 : 6), j <= i, j === i)));
  // Nền đất trước + quầng thanh tẩy sau boss.
  s.add(path(`M-10 ${H + 10} L-10 214 Q120 196 240 204 Q360 212 490 196 L490 ${H + 10} Z`, s.vgrad([[0, R.ground[0]], [1, R.ground[1]]]), { sw: 3 }));
  s.add(s.glow(240, FEET_Y - 66, 96, '#FFE9A8', 0.6, 80), s.glow(240, FEET_Y - 66, 52, R.accent, 0.35));
  s.add(ellipse(240, FEET_Y - 2, 70, 8, C.ink, { op: 0.35 }));
  const boss = spriteInner(`sprites/${R.boss}/idle_down/00.svg`, `${id}b-`, [['#FF4D2E', C.cyan], ['#8A2BE2', '#FFD23F']]);
  s.add(placeSprite(boss, 240, FEET_Y, R.k));
  s.add(R.front(s));
  s.add(vignette(s));
  return String(s);
}

/** Viền tối 4 góc (khung truyện tranh) + vạch mực. */
function vignette(s) {
  const id = s.id('vg');
  s.defs.push(`<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="${C.ink}" stop-opacity="0"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0.75"/></radialGradient>`);
  return [rect(0, 0, W, H, `url(#${id})`), rect(2, 2, W - 4, H - 4, 'none', { sw: 4 })];
}

/** Tranh chào: Bơ (Xạ thủ), Sữa (Hộ vệ), Kem (Pháp sư) tư thế lên cấp + 4 pet, 5 trụ cùng sáng. */
function greetScene() {
  const s = new Scene();
  s.add(rect(0, 0, W, H, s.vgrad([[0, '#14214F'], [0.5, '#2F6BFF'], [1, '#FFD23F']])));
  s.add(s.glow(240, 120, 260, '#FFF4C2', 0.9, 160));
  s.add(rays(s, 240, 130, 36, '#FFF4C2', 0.22, 7, 40));
  s.add(rays(s, 240, 130, 18, C.cyan, 0.12, 8, 60));
  s.add(ridge(RIDGE_Y + 8, 18, 34, 61, '#24356B'));
  s.add(PILLAR_X.map((x, j) => pillar(s, x, RIDGE_Y + (j === 2 ? 2 : 8), true, false, 0.85)));
  s.add(path(`M-10 ${H + 10} L-10 208 Q240 186 490 208 L490 ${H + 10} Z`, s.vgrad([[0, '#2F8F4E'], [1, '#0F2E1F']]), { sw: 3 }));
  // Ba anh hùng — Sữa (Hộ vệ) giữa, Bơ trái, Kem phải.
  const heroes = [
    ['ranger_m', 150, 'bo'],
    ['guardian_m', 240, 'sua'],
    ['mage_f', 330, 'kem'],
  ];
  for (const [h, x, p] of heroes) {
    s.add(s.glow(x, 144, 56, mix('#FFF4C2', C.cyan, 0.3), 0.55), ellipse(x, 216, 34, 7, C.ink, { op: 0.4 }));
    s.add(placeSprite(spriteInner(`sprites/${h}/levelup_down/05.svg`, `${p}-`), x, 218, 1.55));
  }
  // Pet hàng trước (chân y 226, trên chấm tiến độ); ong Ti Tách bay lơ lửng (chân y 190) để góc phải-dưới trống cho nút Bỏ qua.
  const pets = [['pet_fox', 46, 226], ['pet_turtle', 98, 226], ['pet_drone', 386, 226], ['pet_titach', 432, 190]];
  for (const [p, x, y] of pets) {
    const fly = y < 208; // bóng của pet bay rơi xuống mặt cỏ, nhỏ và nhạt hơn
    s.add(ellipse(x, fly ? 206 : y, fly ? 12 : 20, fly ? 3 : 4, C.ink, { op: fly ? 0.25 : 0.4 }));
    s.add(placeSprite(spriteInner(`sprites/${p}/idle_down/00.svg`, `${p}-`), x, y, 0.95, x > 240));
  }
  s.add(motes(s, 24, 71, C.gold, 20, 200));
  s.add(vignette(s));
  return String(s);
}

cleanDir(`scenes/${ATLAS}`);
const ids = Object.keys(REGIONS);
ids.forEach((id, i) => writeArt(`scenes/${ATLAS}/${id}.svg`, regionScene(id, i)));
writeArt(`scenes/${ATLAS}/greet.svg`, greetScene());
writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: 'ending', kind: 'scene' }, null, 2) + '\n');
console.log(`✓ ${ATLAS}: ${ids.length + 1} tranh`);
