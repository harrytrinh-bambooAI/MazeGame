// Sinh tileset vùng 2–5 → art/tiles/tiles_<vùng>/*.svg + art/spec/tiles_<vùng>.json (bundle = mã vùng).
// Hợp đồng tên khung: Docs/design-art/M4-ART.md mục 1 (cùng tên như tiles_forest). Màu/chất liệu: Docs/product/M4-REGIONS.md mục 2–5.
// Phong cách STYLE.md: viền đậm #14122B, cel 3 tông, neon; siêu anh hùng/robot — không dễ thương.
// Chạy: node art/src/regions.mjs
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, star, rng, writeArt, cleanDir } from './lib.mjs';

const T = 64;

/** Chủ đề từng vùng. */
const THEMES = {
  crystal_mine: {
    floor: '#1A2034', floorD: '#141A2B', floorL: '#222A40', mark: '#262E45',
    wall: '#3B4560', wallHi: '#5E6A8A', wallD: '#262E45', rim: '#5B6478', rimHi: '#8C97AD',
    accent: C.cyan, accent2: '#B266FF', lamp: C.cyan, gate: C.cyan,
  },
  mist_swamp: {
    floor: '#7A6A52', floorD: '#5E5040', floorL: '#8A7A60', mark: '#4A3F2E',
    wall: '#1F5A55', wallHi: '#2E7A72', wallD: '#173F3C', rim: '#3E4656', rimHi: '#B87333',
    accent: '#FF7A1A', accent2: '#FF4D8D', lamp: '#FF7A1A', gate: C.gold,
  },
  gear_citadel: {
    floor: '#3A4152', floorD: '#2C3240', floorL: '#454D60', mark: '#5B6478',
    wall: '#3E4656', wallHi: '#8C97AD', wallD: '#2C3240', rim: '#5B6478', rimHi: '#B87333',
    accent: '#FF4D2E', accent2: C.gold, lamp: C.lime, gate: C.lime,
  },
  sun_moon_castle: {
    floor: '#1C2045', floorD: '#161A38', floorL: '#2A2550', mark: '#E6B84A',
    wall: '#E6E9F5', wallHi: '#FFFFFF', wallD: '#AEB4CF', rim: '#E6B84A', rimHi: '#FFF4D0',
    accent: '#FFD23F', accent2: '#C9B6FF', lamp: '#FFF4D0', gate: '#FFF4D0',
  },
};

for (const [region, P] of Object.entries(THEMES)) build(region, P);

function build(region, P) {
  const ATLAS = `tiles_${region}`;
  const OUT = `tiles/${ATLAS}`;
  const files = {};
  const put = (name, svg) => (files[name] = String(svg));
  const shadow = (s, cx, cy, rx, ry = rx * 0.3) => s.add(ellipse(cx, cy, rx, ry, '#000', { op: 0.3 }));

  // ---------- Nền ----------
  for (let v = 0; v < 4; v++) put(`floor_${v}`, floor(region, P, v));
  put('floor_path', floorPath(region, P));

  // ---------- Tường ----------
  for (let m = 0; m < 16; m++) put(`wall_top_${m}`, wallTop(region, P, m));
  for (let v = 0; v < 3; v++) put(`wall_face_${v}`, wallFace(region, P, v));

  // ---------- Vật ----------
  put('door_locked', door(P, false, shadow));
  put('door_open', door(P, true, shadow));
  put('key', key(P, shadow));
  put('chest_closed', chest(P, false, shadow));
  put('chest_open', chest(P, true, shadow));
  put('exit_closed', exitGate(P, false, shadow));
  put('exit_open', exitGate(P, true, shadow));
  put('safe_pad', safePad(P));
  put('switch_off', sw(P, false));
  put('switch_on', sw(P, true));
  for (let i = 0; i < 4; i++) put(`spike_${i}`, trap(region, P, i));
  put('light_pillar_off', pillar(P, false, shadow));
  put('light_pillar_on', pillar(P, true, shadow));
  for (let i = 0; i < 6; i++) put(`deco_${i}`, deco(region, P, i, shadow));
  mechFrames(region, P, put, shadow);

  cleanDir(OUT);
  for (const [name, svg] of Object.entries(files)) writeArt(`${OUT}/${name}.svg`, svg);
  writeArt(`spec/${ATLAS}.json`, JSON.stringify({ atlas: ATLAS, bundle: region }, null, 2) + '\n');
  console.log(`${ATLAS}: ${Object.keys(files).length} ô`);
}

// ---------------------------------------------------------------- Nền
function floor(region, P, v) {
  const s = new Svg(T);
  const R = rng(17 + v * 31 + region.length);
  if (region === 'crystal_mine') {
    // Sàn hầm khoan: vết khoan vòng cung + mảnh pha lê trang trí.
    s.add(rect(0, 0, T, T, P.floor));
    s.add(line(0, 32, T, 32, P.floorL, 1.5), line(32, 0, 32, T, P.floorL, 1.5));
    for (let i = 0; i < 2; i++) s.add(path(`M${8 + i * 24} ${50 - v * 4} Q${20 + i * 24} ${36 - v * 3} ${32 + i * 20} ${50 - v * 4}`, 'none', { sw: 2, stroke: P.mark }));
    if (v === 1 || v === 3) {
      const x = 14 + R() * 30;
      const y = 14 + R() * 30;
      s.add(s.glow(x, y, 10, P.accent, 0.35), poly([[x, y - 7], [x + 4, y], [x, y + 5], [x - 4, y]], v === 1 ? P.accent : P.accent2, { sw: 1.5 }));
    }
    if (v === 2) s.add(circle(20, 18, 1.5, P.floorL), circle(44, 46, 2, P.floorL), circle(50, 20, 1.2, P.floorL));
  } else if (region === 'mist_swamp') {
    // Sàn ván cầu thép: 4 tấm ván dọc, viền thép mép, đinh sáng.
    s.add(rect(0, 0, T, T, P.floorD));
    for (let i = 0; i < 4; i++) {
      const x = i * 16;
      s.add(rect(x + 1, 0, 14, T, i % 2 ? P.floor : P.floorL));
      s.add(line(x + 1, 0, x + 1, T, '#3B3226', 1.5));
      s.add(circle(x + 8, 8, 1.4, C.steelHi), circle(x + 8, 56, 1.4, C.steelHi));
    }
    if (v === 1) s.add(line(10, 26, 22, 30, '#3B3226', 1.5));
    if (v === 2) s.add(ellipse(42, 40, 8, 3, '#2E7A72', { op: 0.5 })); // vũng nước nhỏ
    if (v === 3) s.add(rect(0, 30, T, 4, C.steel), line(0, 30, T, 30, C.steelL, 1));
  } else if (region === 'gear_citadel') {
    // Sàn tấm thép: ron + đinh tán; biến thể lưới thoát hơi / bánh răng khảm.
    s.add(rect(0, 0, T, T, P.floor));
    s.add(rect(2, 2, 60, 60, P.floorL, { op: 0.35 }));
    s.add(line(0, 0.5, T, 0.5, P.floorD, 2), line(0.5, 0, 0.5, T, P.floorD, 2));
    for (const [x, y] of [[8, 8], [56, 8], [8, 56], [56, 56]]) s.add(circle(x, y, 2, P.mark), circle(x - 0.5, y - 0.5, 0.9, C.steelL));
    if (v === 1) for (let y = 20; y <= 44; y += 6) s.add(line(18, y, 46, y, P.floorD, 2.5)); // lưới thoát hơi
    if (v === 2) {
      s.add(poly(ngon(32, 32, 12, 8, -90, 12), 'none', { sw: 2, stroke: '#8A5626' }), circle(32, 32, 4, '#8A5626'));
    }
    if (v === 3) s.add(rect(0, 28, T, 8, '#FFD23F', { op: 0.25 }), line(0, 28, T, 28, '#FFD23F', 1, { op: 0.5 })); // vạch dẫn khu
  } else {
    // Lâu Đài: đá chàm; khảm kim cương vàng (hoa văn để đếm ô).
    s.add(rect(0, 0, T, T, v % 2 ? P.floorL : P.floor));
    s.add(line(0, 0.5, T, 0.5, P.floorD, 1.5), line(0.5, 0, 0.5, T, P.floorD, 1.5));
    // Kim cương chỉ ở floor_0 (nhịp 3 ô, PD-405 · AC-M4CASTLE-01-1); floor_2 là sàn trơn (B-K-251227-208-1).
    if (v === 0) s.add(poly([[32, 22], [42, 32], [32, 42], [22, 32]], P.mark, { sw: 2 }), poly([[32, 27], [37, 32], [32, 37], [27, 32]], '#3A3468', { sw: 0 }));
    if (v === 3) s.add(circle(16, 18, 1.5, '#C9B6FF', { op: 0.8 }), circle(46, 44, 1.2, '#FFD23F', { op: 0.8 }));
  }
  return s;
}

function floorPath(region, P) {
  const s = new Svg(T);
  if (region === 'crystal_mine') {
    // Ray xe mỏ chạy dọc tuyến chính (nhìn ray là biết hướng).
    s.add(rect(0, 0, T, T, P.floor));
    for (let y = 4; y < T; y += 12) s.add(rect(14, y, 36, 5, C.wood, { sw: 1.5 }));
    s.add(rect(20, 0, 4, T, C.steelL), rect(40, 0, 4, T, C.steelL));
    s.add(line(21, 0, 21, T, C.steelHi, 1), line(41, 0, 41, T, C.steelHi, 1));
  } else if (region === 'mist_swamp') {
    s.add(rect(0, 0, T, T, P.floorD));
    for (let i = 0; i < 4; i++) s.add(rect(0, i * 16 + 1, T, 14, i % 2 ? P.floor : P.floorL));
    s.add(rect(0, 0, 4, T, C.steel), rect(60, 0, 4, T, C.steel)); // viền thép = mép an toàn
  } else if (region === 'gear_citadel') {
    s.add(rect(0, 0, T, T, P.floorD));
    for (let x = 0; x < T; x += 16) s.add(poly([[x, 40], [x + 8, 24], [x + 16, 24], [x + 8, 40]], P.accent2, { sw: 0, op: 0.7 })); // vạch vàng–đen
  } else {
    s.add(rect(0, 0, T, T, P.floorL));
    s.add(rect(6, 0, 52, T, '#3A3468'));
    s.add(line(6, 0, 6, T, P.mark, 2), line(58, 0, 58, T, P.mark, 2));
  }
  return s;
}

// ---------------------------------------------------------------- Tường (bitmask N=1 E=2 S=4 W=8)
function wallTop(region, P, mask) {
  const s = new Svg(T);
  const N = mask & 1, E = mask & 2, S = mask & 4, W = mask & 8;
  const R = rng(200 + mask + region.length * 7);
  s.add(rect(0, 0, T, T, P.wall));
  if (!S) s.add(rect(0, 46, T, 12, P.wallD));
  if (!N) s.add(rect(0, 6, T, 5, P.wallHi, { op: 0.6 }));
  if (region === 'crystal_mine') {
    // Mạch pha lê (ban đêm là điểm định hướng nhỏ).
    const x = 16 + R() * 28;
    const y = 18 + R() * 24;
    s.add(s.glow(x, y, 10, mask % 3 ? C.cyan : '#B266FF', 0.35));
    s.add(polyline([[x - 10, y + 6], [x - 3, y - 1], [x + 4, y + 3], [x + 11, y - 5]], mask % 3 ? C.cyan : '#B266FF', 2.2));
  } else if (region === 'mist_swamp') {
    // Nước sâu: gợn sóng; cọc ống thép đai đồng ở góc hở.
    for (let i = 0; i < 3; i++) s.add(path(`M${8 + i * 18} ${20 + i * 12} q5 -4 10 0 q5 4 10 0`, 'none', { sw: 2, stroke: P.wallHi }));
  } else if (region === 'gear_citadel') {
    // Khối máy: đai đồng + bulông.
    s.add(rect(0, 26, T, 8, '#8A5626'), line(0, 26, T, 26, P.rimHi, 1.5));
    for (const x of [12, 32, 52]) s.add(circle(x, 30, 2, C.steelL));
  } else {
    // Đá trắng: khối xây + chỉ vàng.
    s.add(line(0, 30, T, 30, P.wallD, 2), line(32, 0, 32, 30, P.wallD, 2), line(16, 30, 16, T, P.wallD, 2), line(48, 30, 48, T, P.wallD, 2));
  }
  const rim = 6;
  if (!N) s.add(rect(0, 0, T, rim, P.rimHi), line(0, rim, T, rim, C.ink, 2));
  if (!S) s.add(rect(0, T - rim, T, rim, P.rim), line(0, T - rim, T, T - rim, C.ink, 2), line(0, T - 1.5, T, T - 1.5, C.ink, 3));
  if (!W) s.add(rect(0, 0, rim, T, P.rimHi), line(rim, 0, rim, T, C.ink, 2), line(1.5, 0, 1.5, T, C.ink, 3));
  if (!E) s.add(rect(T - rim, 0, rim, T, P.rim), line(T - rim, 0, T - rim, T, C.ink, 2), line(T - 1.5, 0, T - 1.5, T, C.ink, 3));
  if (!N) s.add(line(0, 0.75, T, 0.75, C.ink, 1.5));
  const corner = (x, y) => {
    if (region === 'mist_swamp') s.add(circle(x + 5, y + 5, 6, '#3E4656', { sw: 2 }), circle(x + 5, y + 5, 3, '#B87333'));
    else if (region === 'gear_citadel') s.add(rect(x, y, 10, 10, P.rim, { sw: 2 }), circle(x + 5, y + 5, 2.5, '#FF4D2E')); // đèn đỏ góc ngã rẽ
    else s.add(rect(x, y, 10, 10, P.rim, { sw: 2 }), circle(x + 5, y + 5, 1.6, P.rimHi));
  };
  if (!N && !W) corner(0, 0);
  if (!N && !E) corner(T - 10, 0);
  if (!S && !W) corner(0, T - 10);
  if (!S && !E) corner(T - 10, T - 10);
  return s;
}

function wallFace(region, P, v) {
  const s = new Svg(T);
  const H = 16;
  s.add(rect(0, H, T, 12, s.vgrad([[0, '#000', 0.45], [1, '#000', 0]])));
  if (region === 'mist_swamp') {
    // Mép nước: bờ thép + bọt.
    s.add(rect(0, 0, T, H, P.wallD), rect(0, 0, T, 4, P.wallHi));
    s.add(line(0, H, T, H, C.ink, 2.5));
    for (const x of [10, 30, 50]) s.add(ellipse(x + v * 3, 8, 5, 2, '#BFE3DA', { op: 0.6 }));
    return s;
  }
  s.add(rect(0, 0, T, H, P.wallD), rect(0, 0, T, 3, P.wallHi));
  s.add(line(0, H, T, H, C.ink, 2.5));
  if (region === 'crystal_mine') {
    if (v === 0) for (const x of [10, 40]) s.add(s.glow(x + 4, 8, 7, C.cyan, 0.45), poly([[x, 12], [x + 4, 3], [x + 8, 12]], C.cyan, { sw: 1.2 }));
    if (v === 1) s.add(rect(4, 6, 56, 3, '#FF7A1A'), line(4, 6, 60, 6, '#FFD23F', 1)); // dải cảnh báo
    if (v === 2) s.add(s.glow(32, 8, 10, '#B266FF', 0.5), poly([[28, 13], [32, 2], [36, 13]], '#B266FF', { sw: 1.2 }));
  } else if (region === 'gear_citadel') {
    s.add(rect(0, 5, T, 4, '#8A5626'));
    if (v === 0) for (const x of [12, 52]) s.add(s.glow(x, 8, 6, '#FF4D2E', 0.5), circle(x, 8, 2.5, '#FF4D2E'));
    if (v === 1) for (const x of [20, 28, 36, 44]) s.add(line(x, 4, x, 13, '#2C3240', 2));
  } else {
    s.add(rect(0, 4, T, 3, '#E6B84A'));
    if (v === 1) s.add(s.glow(32, 10, 10, '#FFD23F', 0.4), circle(32, 10, 3, '#FFD23F'));
    if (v === 2) s.add(poly([[26, 14], [32, 8], [38, 14]], '#E6B84A', { sw: 1 }));
  }
  return s;
}

// ---------------------------------------------------------------- Vật tương tác (màu nhấn theo vùng)
function door(P, open, shadow) {
  const s = new Svg(T);
  shadow(s, 32, 60, 30, 3);
  for (const x of [3, 49]) {
    s.add(poly([[x, 8], [x + 12, 8], [x + 12, 60], [x, 60]], P.rim, { sw: 3 }));
    s.add(rect(x + 2, 10, 3, 48, P.rimHi, { op: 0.8 }));
    const lamp = open ? C.lime : C.orange;
    s.add(s.glow(x + 6, 20, 6, lamp, 0.6), rect(x + 4, 18, 4, 5, lamp, { sw: 1.5 }));
  }
  if (!open) {
    // Cửa khóa trượt 2 cánh + ổ khóa theo chất liệu vùng.
    s.add(rect(15, 10, 17, 48, C.steel, { sw: 2.5 }), rect(32, 10, 17, 48, C.steelL, { sw: 2.5 }));
    s.add(s.glow(32, 34, 14, P.accent, 0.6), poly(ngon(32, 34, 9, 6, -90, 9), C.armor, { sw: 2.5 }), poly(ngon(32, 34, 5, 6, -90, 5), P.accent, { sw: 0 }));
  } else {
    s.add(rect(15, 10, 5, 48, C.steel, { sw: 2 }), rect(44, 10, 5, 48, C.steelL, { sw: 2 }));
  }
  return s;
}

function key(P, shadow) {
  const s = new Svg(T);
  shadow(s, 32, 56, 14, 3.5);
  s.add(s.glow(32, 30, 26, P.accent, 0.5));
  s.add(
    g(
      'rotate(-30 32 30)',
      circle(32, 48, 6, C.steelL, { sw: 3 }),
      circle(32, 48, 2.5, C.ink),
      rect(29.5, 34, 5, 10, C.steel, { sw: 2.5 }),
      poly([[32, 8], [42, 22], [32, 34], [22, 22]], P.accent, { sw: 3 }),
      poly([[32, 8], [42, 22], [32, 34]], P.accent2, { sw: 0, op: 0.6 }),
      line(27, 16, 29, 12, C.white, 1.5),
    ),
  );
  return s;
}

function chest(P, open, shadow) {
  const s = new Svg(T);
  shadow(s, 32, 56, 26, 4);
  if (open) {
    s.add(s.glow(32, 24, 26, P.accent, 0.6));
    s.add(poly([[12, 8], [52, 8], [56, 22], [8, 22]], '#3E4559', { sw: 3 }));
    s.add(poly([[8, 22], [56, 22], [56, 30], [8, 30]], '#0F1424', { sw: 3 }));
    s.add(rect(12, 24, 40, 5, P.accent, { op: 0.85 }));
  } else {
    s.add(poly([[10, 14], [54, 14], [56, 30], [8, 30]], P.rimHi, { sw: 3 }));
    s.add(line(12, 17, 52, 17, C.steelHi, 2));
  }
  s.add(poly([[8, 30], [56, 30], [54, 54], [10, 54]], P.rim, { sw: 3 }));
  s.add(rect(10, 46, 44, 7, '#454C5E'));
  s.add(rect(12, 36, 12, 4, P.accent2, { sw: 1.5 }), rect(40, 36, 12, 4, P.accent2, { sw: 1.5 }));
  if (!open) s.add(s.glow(32, 34, 12, P.accent, 0.6));
  s.add(poly(ngon(32, open ? 36 : 32, 7, 6), C.armor, { sw: 2.5 }), poly(ngon(32, open ? 36 : 32, 4, 6), open ? '#3E4559' : P.accent, { sw: 0 }));
  return s;
}

function exitGate(P, open, shadow) {
  const s = new Svg(T);
  shadow(s, 32, 60, 30, 3);
  const inner = [[16, 60], [16, 22], [22, 14], [42, 14], [48, 22], [48, 60]];
  if (open) {
    s.add(s.glow(32, 36, 34, P.gate, 0.55));
    s.add(poly(inner, s.vgrad([[0, C.white, 1], [0.5, P.gate, 1], [1, P.rim, 1]]), { sw: 0 }));
  } else {
    s.add(poly(inner, '#0D1020', { sw: 0 }));
    for (const y of [26, 36, 46]) s.add(line(20, y, 44, y, '#262E45', 2));
  }
  s.add(path('M4 60 L4 22 L16 6 L48 6 L60 22 L60 60 L48 60 L48 22 L42 14 L22 14 L16 22 L16 60Z', P.rim, { sw: 3 }));
  s.add(polyline([[6, 58], [6, 23], [17, 8], [47, 8]], P.rimHi, 2));
  for (const x of [7, 51]) {
    if (open) s.add(s.glow(x + 3, 34, 8, P.gate, 0.7));
    s.add(rect(x, 30, 6, 9, open ? P.gate : '#2C3240', { sw: 2 }));
  }
  const arrow = [[32, 22], [42, 33], [36, 33], [36, 48], [28, 48], [28, 33], [22, 33]];
  s.add(poly(arrow, open ? C.white : 'none', { sw: open ? 3 : 2, stroke: open ? C.ink : '#3D4A6A' }));
  return s;
}

function safePad(P) {
  const s = new Svg(T);
  s.add(s.glow(32, 34, 31, P.lamp, 0.35, 26));
  s.add(ellipse(32, 34, 29, 24, 'none', { sw: 2.5, stroke: P.lamp, dash: '6 4' }));
  s.add(poly(ngon(32, 35, 20, 6, -90, 16), '#2A3350', { sw: 3 }));
  s.add(poly(ngon(32, 33, 20, 6, -90, 16), P.rim, { sw: 3 }));
  s.add(poly(ngon(32, 33, 14, 6, -90, 11), C.armor, { sw: 2 }));
  s.add(s.glow(32, 33, 12, P.lamp, 0.8));
  s.add(poly(ngon(32, 33, 9, 6, -90, 7.5), P.lamp, { sw: 2 }));
  s.add(rect(30.5, 28, 3, 10, C.ink), rect(27, 31.5, 10, 3, C.ink));
  return s;
}

function sw(P, on) {
  const s = new Svg(T);
  const dy = on ? 2 : 0;
  s.add(poly(ngon(32, 36, 24, 8, -67.5, 20), '#2A3350', { sw: 3 }));
  if (on) s.add(s.glow(32, 34, 30, P.accent, 0.45));
  s.add(poly(ngon(32, 32 + dy, 22, 8, -67.5, 18), P.rim, { sw: 3 }));
  s.add(poly(ngon(32, 32 + dy, 12, 6, -90, 10), C.armor, { sw: 2.5 }));
  s.add(poly(ngon(32, 32 + dy, 8, 6, -90, 6.5), on ? P.accent : '#3B4A6B', { sw: on ? 0 : 1.5, stroke: P.accent }));
  return s;
}

/** Bẫy 4 pha (ẩn/báo/bật/thu) theo vùng: mỏ = đá rơi, đầm = bùn phun, thành = búa piston, lâu đài = khe tia nắng. */
function trap(region, P, st) {
  const s = new Svg(T);
  if (st === 1) s.add(s.glow(32, 33, 32, C.orange, 0.55));
  s.add(rect(7, 9, 50, 48, region === 'mist_swamp' ? '#4A3F2E' : '#343B4E', { sw: 3, rx: 3 }));
  for (const [x, y, sx, sy] of [[9, 11, 1, 1], [55, 11, -1, 1], [9, 55, 1, -1], [55, 55, -1, -1]]) {
    s.add(poly([[x, y], [x + 9 * sx, y], [x, y + 9 * sy]], st === 0 ? '#A85A22' : C.orange, { sw: 0 }));
  }
  if (st === 1) s.add(ellipse(32, 33, 27, 25, 'none', { sw: 3, stroke: C.orange, dash: '7 4' }));
  if (region === 'crystal_mine') {
    if (st >= 1) s.add(ellipse(32, 34, st === 2 ? 18 : 12, st === 2 ? 12 : 8, '#000', { op: 0.35 }));
    if (st === 2) s.add(poly([[22, 30], [30, 20], [42, 24], [44, 38], [30, 42]], '#5E6A8A', { sw: 3 }), polyline([[28, 26], [36, 34]], C.cyan, 1.5));
    if (st === 3) for (const [x, y] of [[20, 26], [42, 24], [26, 44], [44, 42]]) s.add(poly([[x, y - 4], [x + 4, y], [x, y + 3], [x - 4, y]], '#5E6A8A', { sw: 1.5 }));
  } else if (region === 'mist_swamp') {
    s.add(ellipse(32, 34, 12, 8, '#33291C', { sw: 2 }));
    if (st === 1) for (let i = 0; i < 3; i++) s.add(circle(26 + i * 6, 30 - i * 3, 3, '#6B5A40', { sw: 1 }));
    if (st === 2) s.add(path('M22 36 Q24 8 32 4 Q40 8 42 36Z', '#6B5A40', { sw: 2.5 }), circle(30, 14, 3, '#C99BFF', { op: 0.7 }));
  } else if (region === 'gear_citadel') {
    const lit = st === 1 ? 3 : 0;
    for (let i = 0; i < 3; i++) s.add(circle(20 + i * 12, 16, 3.5, i < lit ? '#FF4D2E' : '#4A4F5E', { sw: 1.5 }));
    s.add(rect(20, st === 2 ? 26 : 22, 24, st === 2 ? 24 : 16, C.steelL, { sw: 3 }));
    if (st === 2) for (const [x, y] of [[16, 50], [48, 50], [32, 54]]) s.add(circle(x, y, 2, C.orange));
  } else {
    s.add(rect(14, 30, 36, 6, st === 0 ? '#2A2550' : C.orange, { sw: 2 }));
    if (st === 2) s.add(s.glow(32, 33, 30, '#FFD23F', 0.6, 8), rect(8, 31, 48, 4, '#FFF4D0'));
  }
  return s;
}

function pillar(P, on, shadow) {
  const s = new Svg(T);
  shadow(s, 32, 59, 16, 4);
  if (on) s.add(s.glow(32, 14, 26, P.lamp, 0.6));
  s.add(poly([[22, 58], [22, 20], [26, 14], [38, 14], [42, 20], [42, 58]], P.rim, { sw: 3 }));
  s.add(poly([[34, 15], [38, 15], [41, 20], [41, 57], [34, 57]], '#454C5E', { sw: 0, op: 0.6 }));
  s.add(poly([[25, 14], [32, 2], [39, 14]], on ? P.lamp : '#3A3A50', { sw: 3 }));
  for (const y of [26, 33]) s.add(rect(26, y, 12, 3, on ? P.lamp : '#2A3040', { sw: 1 }));
  return s;
}

function deco(region, P, i, shadow) {
  const s = new Svg(T);
  if (region === 'crystal_mine') {
    // cụm pha lê / tà vẹt cũ / đá vụn / đèn mỏ / bánh xe mỏ / máy khoan mini
    if (i === 0 || i === 3) {
      shadow(s, 32, 52, 18, 4);
      const col = i === 0 ? C.cyan : '#B266FF';
      s.add(s.glow(32, 34, 22, col, 0.4));
      for (const [x, h] of [[24, 22], [32, 30], [40, 18]]) s.add(poly([[x - 5, 52], [x, 52 - h], [x + 5, 52]], col, { sw: 2.5 }));
    } else if (i === 1) s.add(rect(10, 30, 44, 8, C.wood, { sw: 2 }), rect(16, 44, 34, 6, C.wood, { sw: 2, op: 0.8 }));
    else if (i === 2) for (const [x, y, r] of [[24, 40, 7], [38, 44, 5], [32, 34, 4]]) s.add(circle(x, y, r, '#5E6A8A', { sw: 2 }));
    else if (i === 4) s.add(circle(32, 40, 12, C.steel, { sw: 3 }), circle(32, 40, 4, C.armor), line(20, 40, 44, 40, C.ink, 2));
    else s.add(rect(14, 26, 30, 22, '#FF7A1A', { sw: 3 }), poly([[44, 30], [56, 37], [44, 44]], C.steelL, { sw: 2.5 }), line(18, 30, 26, 44, '#FFD23F', 3));
  } else if (region === 'mist_swamp') {
    // nấm phát quang / lau sậy / cọc ống / đèn tín hiệu / lá súng / bong bóng
    if (i === 0) {
      shadow(s, 32, 50, 16, 3.5);
      for (const [x, y, r, c] of [[24, 34, 8, '#FF4D8D'], [40, 40, 6, '#C99BFF']]) s.add(rect(x - 2, y, 4, 50 - y, '#D7E0C8', { sw: 1.5 }), s.glow(x, y, r * 2, c, 0.5), path(`M${x - r} ${y + 1} Q${x} ${y - r * 1.4} ${x + r} ${y + 1}Z`, c, { sw: 2.5 }));
    } else if (i === 1) for (const x of [20, 28, 36, 44]) s.add(line(x, 54, x + 3, 22 + (x % 7), '#5E7A3A', 3), ellipse(x + 3, 24 + (x % 7), 2, 5, '#8A6A3A'));
    else if (i === 2) s.add(rect(24, 18, 16, 36, '#3E4656', { sw: 3 }), rect(24, 30, 16, 5, '#B87333'));
    else if (i === 3) s.add(rect(30, 20, 4, 34, '#3E4656', { sw: 2 }), s.glow(32, 18, 10, '#FF7A1A', 0.6), circle(32, 18, 5, '#FF7A1A', { sw: 2 }));
    else if (i === 4) s.add(ellipse(30, 40, 14, 8, '#2E7A72', { sw: 2 }), path('M30 40 L42 34', 'none', { sw: 2 }));
    else for (const [x, y, r] of [[24, 40, 4], [34, 34, 3], [40, 44, 5]]) s.add(circle(x, y, r, 'none', { sw: 1.5, stroke: '#BFE3DA' }));
  } else if (region === 'gear_citadel') {
    // bánh răng / ống hơi / thùng / đèn đỏ quay / xích / bảng điều khiển
    if (i === 0 || i === 4) {
      shadow(s, 32, 50, 20, 4);
      const teeth = [];
      for (let k = 0; k < 10; k++) {
        const a0 = (k / 10) * Math.PI * 2;
        teeth.push(...[a0 - 0.15, a0 + 0.15].map((a) => [32 + Math.cos(a) * 18, 38 + Math.sin(a) * 18]));
        teeth.push(...[a0 + 0.25, a0 + 0.47].map((a) => [32 + Math.cos(a) * 14, 38 + Math.sin(a) * 14]));
      }
      s.add(poly(teeth, i === 0 ? '#B87333' : C.steel, { sw: 2.5 }), circle(32, 38, 5, C.armor, { sw: 2 }));
    } else if (i === 1) s.add(rect(8, 28, 48, 10, C.steel, { sw: 3 }), ellipse(48, 22, 6, 4, '#DDE6F5', { op: 0.5 }));
    else if (i === 2) s.add(rect(16, 24, 32, 28, '#8A5626', { sw: 3 }), line(16, 38, 48, 38, C.ink, 2));
    else if (i === 3) s.add(rect(26, 30, 12, 20, C.steel, { sw: 2.5 }), s.glow(32, 26, 12, '#FF4D2E', 0.6), circle(32, 26, 6, '#FF4D2E', { sw: 2 }));
    else s.add(rect(14, 22, 36, 28, C.armor, { sw: 3 }), circle(24, 32, 3, C.lime), circle(32, 32, 3, '#FF4D2E'), rect(22, 40, 20, 4, C.cyan));
  } else {
    // cờ vàng / cột trăng / bình hoa đá / gương nhỏ / ngôi sao khảm / đĩa nguyệt
    if (i === 0) s.add(rect(30, 12, 3, 44, P.rim, { sw: 1.5 }), poly([[33, 14], [52, 20], [33, 28]], '#FFD23F', { sw: 2.5 }));
    else if (i === 1) s.add(rect(24, 20, 16, 36, P.wall, { sw: 3 }), circle(32, 16, 6, '#C9B6FF', { sw: 2 }));
    else if (i === 2) s.add(path('M22 54 L24 36 Q32 30 40 36 L42 54Z', P.wallD, { sw: 3 }), circle(32, 30, 5, '#9BFF3C', { sw: 2 }));
    else if (i === 3) s.add(rect(26, 22, 12, 30, '#5B6478', { sw: 2.5 }), rect(28, 24, 8, 20, '#DDF3FF'));
    else if (i === 4) s.add(poly(ngon(32, 36, 12, 5, -90, 12), '#E6B84A', { sw: 2 }));
    else s.add(s.glow(32, 36, 16, '#6A3DE8', 0.5), circle(32, 36, 10, '#6A3DE8', { sw: 2.5 }), circle(28, 32, 3, '#C9B6FF'));
  }
  return s;
}

// ---------------------------------------------------------------- Khung cơ chế riêng (Docs/design-art/M4-ART.md mục 1, bảng "Khung thêm")
function mechFrames(region, P, put, shadow) {
  const S = () => new Svg(T);
  if (region === 'crystal_mine') {
    // Ray + xe mỏ (xe nhìn ngang theo trục x; game xoay khi chạy dọc), đá rơi, cổng sinh quái.
    { const s = S(); for (let x = 4; x < T; x += 12) s.add(rect(x, 14, 5, 36, C.wood, { sw: 1.5 })); s.add(rect(0, 20, T, 4, C.steelL), rect(0, 40, T, 4, C.steelL)); put('rail_h', s); }
    { const s = S(); for (let y = 4; y < T; y += 12) s.add(rect(14, y, 36, 5, C.wood, { sw: 1.5 })); s.add(rect(20, 0, 4, T, C.steelL), rect(40, 0, 4, T, C.steelL)); put('rail_v', s); }
    { const s = S(); s.add(rect(0, 20, 40, 4, C.steelL), rect(0, 40, 40, 4, C.steelL), rect(40, 14, 10, 36, '#FF7A1A', { sw: 2.5 }), line(42, 18, 48, 46, '#FFD23F', 2)); put('rail_end', s); }
    for (let i = 0; i < 4; i++) {
      const s = S();
      shadow(s, 32, 54, 26, 4);
      s.add(poly([[8, 26], [56, 26], [52, 48], [12, 48]], '#6B4A2E', { sw: 3 }), rect(12, 18, 40, 8, C.cyan, { sw: 2 }), poly([[14, 18], [22, 10], [30, 18]], '#B266FF', { sw: 1.5 }));
      for (const x of [18, 46]) s.add(circle(x, 50, 6, C.armor, { sw: 2.5 }), line(x, 50, x + Math.cos(i * 1.57) * 5, 50 + Math.sin(i * 1.57) * 5, C.steelHi, 2));
      if (i % 2) s.add(circle(10, 52, 2, '#FFD23F'), circle(54, 52, 2, '#FFD23F'));
      put(`cart_${i}`, s);
    }
    { const s = S(); s.add(ellipse(32, 36, 20, 14, '#000', { op: 0.35 }), ellipse(32, 36, 20, 14, 'none', { sw: 2.5, stroke: C.orange, dash: '6 4' })); put('rock_shadow', s); }
    for (let i = 0; i < 3; i++) {
      const s = S();
      const k = i * 6;
      if (i === 0) s.add(poly([[18, 34], [28, 22], [44, 26], [46, 40], [30, 44]], '#5E6A8A', { sw: 3 }), polyline([[26, 28], [36, 36]], C.cyan, 1.5));
      else for (const [x, y] of [[20, 30], [42, 28], [26, 46], [44, 44]]) s.add(poly([[x - 5 - k * 0.3, y], [x, y - 5], [x + 4 + k * 0.3, y + 3]], '#5E6A8A', { sw: 1.5, op: i === 2 ? 0.6 : 1 }));
      put(`rock_${i}`, s);
    }
    for (const on of [true, false]) {
      const s = S();
      s.add(poly(ngon(32, 34, 24, 6, -90, 20), '#2A1747', { sw: 3 }));
      if (on) s.add(s.glow(32, 34, 22, '#8A2BE2', 0.7), poly(ngon(32, 34, 9, 6), '#FF4D2E', { sw: 2 }));
      else s.add(poly(ngon(32, 34, 9, 6), C.cyan, { sw: 2 }));
      for (const a of [0, 1, 2]) s.add(poly([[32 + Math.cos(a * 2.1) * 18, 34 + Math.sin(a * 2.1) * 14], [32 + Math.cos(a * 2.1 + 0.3) * 26, 34 + Math.sin(a * 2.1 + 0.3) * 20], [32 + Math.cos(a * 2.1 + 0.5) * 18, 34 + Math.sin(a * 2.1 + 0.5) * 14]], on ? '#B266FF' : C.cyan, { sw: 1.5 }));
      put(on ? 'portal_on' : 'portal_off', s);
    }
    crystalMineExtras(S, put, shadow);
  } else if (region === 'mist_swamp') {
    for (const on of [false, true]) {
      const s = S();
      shadow(s, 32, 58, 10, 3);
      s.add(rect(29, 22, 6, 36, '#3E4656', { sw: 2.5 }), rect(29, 40, 6, 4, '#B87333'));
      if (on) s.add(s.glow(32, 16, 18, '#FF7A1A', 0.7));
      s.add(poly(ngon(32, 16, 8, 6), on ? '#FF7A1A' : '#4A4F5E', { sw: 2.5 }));
      put(on ? 'fog_lamp_on' : 'fog_lamp_off', s);
    }
    { const s = S(); s.add(rect(0, 0, T, T, '#1F5A55'), rect(8, 8, 48, 48, 'none', { sw: 2, stroke: C.cyan, dash: '5 4' }), rect(0, 0, 8, T, '#FFD23F'), rect(56, 0, 8, T, '#FFD23F')); for (let y = 0; y < T; y += 16) s.add(rect(0, y, 8, 8, C.ink), rect(56, y + 8, 8, 8, C.ink)); put('bridge_broken', s); }
    { const s = S(); s.add(rect(0, 0, T, T, '#1F5A55'), rect(6, 0, 52, T, '#7A6A52', { sw: 2.5 })); for (let y = 8; y < T; y += 14) s.add(line(6, y, 58, y, '#5E5040', 2)); s.add(rect(6, 0, 4, T, C.steel), rect(54, 0, 4, T, C.steel)); put('bridge_fixed', s); }
    { const s = S(); shadow(s, 32, 50, 18, 3); s.add(s.glow(32, 34, 22, C.cyan, 0.6), rect(14, 28, 36, 12, '#7A6A52', { sw: 2.5 }), rect(14, 28, 36, 12, 'none', { sw: 2, stroke: C.cyan })); put('bridge_part', s); }
    for (let i = 0; i < 4; i++) {
      const s = S();
      s.add(ellipse(32, 40, 18, 10, '#33291C', { sw: 2.5 }));
      if (i === 1) for (let k = 0; k < 3; k++) s.add(circle(26 + k * 6, 36 - k * 2, 3, '#6B5A40', { sw: 1 }));
      if (i === 2) s.add(path('M20 42 Q22 10 32 4 Q42 10 44 42Z', '#6B5A40', { sw: 2.5 }), circle(30, 16, 3, '#C99BFF', { op: 0.7 }));
      if (i === 3) s.add(ellipse(32, 40, 12, 6, '#6B5A40', { op: 0.6 }));
      put(`geyser_${i}`, s);
    }
    for (const fake of [false, true]) { const s = S(); for (const [x, y] of [[22, 40], [36, 28]]) s.add(ellipse(x, y, 5, 7, fake ? '#6B5A40' : '#33291C', { op: fake ? 0.5 : 0.9 }), circle(x - 4, y - 8, 1.6, fake ? '#6B5A40' : '#33291C'), circle(x + 4, y - 8, 1.6, fake ? '#6B5A40' : '#33291C')); put(fake ? 'footprint_fake' : 'footprint', s); }
  } else if (region === 'gear_citadel') {
    for (let i = 0; i < 4; i++) {
      const s = S();
      s.add(rect(10, 12, 44, 44, '#3E4656', { sw: 3 }), rect(10, 12, 44, 5, '#B87333'));
      const lit = i === 1 ? 3 : 0;
      for (let k = 0; k < 3; k++) s.add(circle(20 + k * 12, 6, 3.5, k < lit ? '#FF4D2E' : '#4A4F5E', { sw: 1.5 }));
      const h = [12, 16, 30, 20][i];
      s.add(rect(18, 18, 28, h, C.steelL, { sw: 3 }));
      if (i === 2) for (const [x, y] of [[14, 54], [50, 54], [32, 58]]) s.add(circle(x, y, 2, C.orange));
      put(`piston_${i}`, s);
    }
    for (let i = 0; i < 4; i++) {
      const s = S();
      s.add(rect(0, 8, T, 48, '#2C3240'), line(0, 8, T, 8, C.steelL, 2), line(0, 56, T, 56, C.steelL, 2));
      for (let k = -1; k < 4; k++) { const x = k * 20 + i * 5; s.add(poly([[x + 12, 32], [x, 22], [x, 42]], '#FFD23F', { sw: 1.5 })); }
      put(`conveyor_${i}`, s);
    }
    { const s = S(); s.add(rect(4, 4, 56, 56, '#8A5426', { sw: 3 })); for (let x = 4; x < 60; x += 14) s.add(poly([[x, 4], [x + 7, 4], [x, 11]], '#FFD23F', { sw: 0 })); put('shift_block', s); }
    { const s = S(); s.add(rect(0, 28, T, 8, '#5B6478', { op: 0.6 }), line(0, 28, T, 28, '#8C97AD', 1.5)); put('shift_rail', s); }
    { const s = S(); s.add(rect(4, 4, 56, 56, 'none', { sw: 2.5, stroke: '#FFD23F', dash: '7 5' })); put('shift_target', s); }
    for (const on of [false, true]) { const s = S(); s.add(rect(18, 40, 28, 12, '#3E4656', { sw: 2.5 }), line(32, 44, 32 + (on ? 12 : -12), 20, on ? C.lime : '#FF4D2E', 4), circle(32 + (on ? 12 : -12), 20, 4, on ? C.lime : '#FF4D2E', { sw: 1.5 })); put(on ? 'rot_lever_on' : 'rot_lever_off', s); }
    for (const on of [false, true]) { const s = S(); s.add(poly(ngon(32, 34, 18, 8, -90, 18), '#8A5426', { sw: 3 }), circle(32, 34, 8, on ? C.lime : '#4A4F5E', { sw: 2 })); if (on) s.add(s.glow(32, 34, 20, C.lime, 0.4)); put(on ? 'stabilizer_on' : 'stabilizer_off', s); }
    {
      // Nút đặt lại phòng xoay: đế bát giác đồng (cel 2 tông, 4 đinh), vành vạch vàng–đen, nút vòm lime + mũi vòng "đặt lại".
      const s = S();
      shadow(s, 32, 56, 22, 4);
      const base = ngon(32, 36, 24, 8, -90 + 22.5, 20);
      s.add(poly(base, '#B87333', { sw: 3 }), poly([base[2], base[3], base[4], base[5], base[6], [32, 36]], '#8A5426', { sw: 0 }), poly(base, 'none', { sw: 3 }));
      for (const [x, y] of [[14, 30], [50, 30], [16, 46], [48, 46]]) s.add(circle(x, y, 2, '#FFD9A8', { sw: 1.2 }));
      s.add(ellipse(32, 34, 15, 12.5, '#2C3240', { sw: 2.5 }));
      for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; s.add(line(32 + Math.cos(a) * 11, 34 + Math.sin(a) * 9, 32 + Math.cos(a) * 14, 34 + Math.sin(a) * 11.5, '#FFD23F', 2.5)); }
      s.add(s.glow(32, 30, 20, C.lime, 0.55));
      s.add(ellipse(32, 33, 10, 8, '#5FCB1E', { sw: 2.5 }), ellipse(32, 30, 10, 7.5, C.lime, { sw: 2.5 }));
      s.add(path('M27 27 A6 5 0 1 0 32 25', 'none', { sw: 2.2, stroke: C.ink }), poly([[31, 22], [35, 25], [31, 28]], C.ink, { sw: 0 }));
      s.add(path('M25 28 Q26 25 29 24', 'none', { sw: 1.5, stroke: '#E8FFD0' }));
      put('rot_reset', s);
    }
    gearCitadelExtras(S, put);
  } else {
    { const s = S(); s.add(rect(28, 30, 8, 26, '#5B6478', { sw: 2.5 }), line(18, 44, 46, 16, '#DDF3FF', 7), line(18, 44, 46, 16, C.ink, 1.5)); put('mirror', s); }
    { const s = S(); s.add(s.glow(32, 30, 20, '#FFD23F', 0.6), circle(32, 30, 12, '#E6B84A', { sw: 3 }), circle(32, 30, 6, '#FFF4C2'), rect(26, 42, 12, 14, '#5B6478', { sw: 2.5 })); put('sun_lens', s); }
    for (const on of [false, true]) { const s = S(); if (on) s.add(s.glow(32, 32, 24, '#9BFF3C', 0.5)); s.add(poly(ngon(32, 32, 18, 6, -90, 18), on ? '#9BFF3C' : '#3A3468', { sw: 3 }), poly(ngon(32, 32, 10, 6, -90, 10), 'none', { sw: 2, stroke: '#E6B84A' })); put(on ? 'receptor_on' : 'receptor_off', s); }
    for (const open of [false, true]) { const s = S(); if (!open) s.add(rect(2, 2, 60, 60, '#E6E9F5', { sw: 3 }), rect(6, 6, 52, 52, 'none', { sw: 2.5, stroke: '#E6B84A' }), circle(32, 32, 9, '#FFD23F', { sw: 2 })); else s.add(rect(2, 2, 8, 60, '#E6E9F5', { sw: 2.5 }), rect(54, 2, 8, 60, '#E6E9F5', { sw: 2.5 })); put(open ? 'sun_gate_open' : 'sun_gate_closed', s); }
    for (let i = 0; i < 4; i++) { const s = S(); s.add(rect(4, 26, 56, 12, '#2A2550', { sw: 2.5 })); if (i === 1) s.add(rect(6, 28, 52, 8, '#FF7A1A', { op: 0.8 })); if (i === 2) s.add(s.glow(32, 32, 30, '#FFD23F', 0.6, 10), rect(4, 29, 56, 6, '#FFF4C2')); if (i === 3) s.add(rect(6, 29, 52, 6, '#FFB627', { op: 0.4 })); put(`suntrap_${i}`, s); }
    for (const moon of [false, true]) { const s = S(); s.add(s.glow(32, 32, 22, moon ? '#6A3DE8' : '#FFD23F', 0.5), circle(32, 32, 16, moon ? '#6A3DE8' : '#FFD23F', { sw: 3 })); if (moon) s.add(circle(38, 28, 12, '#1C2045')); put(moon ? 'moon_disc' : 'sun_disc', s); }
    { const s = S(); s.add(s.glow(32, 32, 18, C.cyan, 0.7), poly(ngon(32, 32, 10, 6), C.cyan, { sw: 2.5 }), circle(30, 30, 3, C.white)); put('energy_orb', s); }
    for (const on of [false, true]) { const s = S(); s.add(rect(22, 20, 20, 36, '#E6E9F5', { sw: 3 }), circle(32, 18, 7, on ? C.cyan : '#3A3468', { sw: 2 })); if (on) s.add(s.glow(32, 18, 14, C.cyan, 0.6)); put(on ? 'orb_pylon_on' : 'orb_pylon_off', s); }
    const runes = [() => circle(32, 32, 10, 'none', { sw: 3, stroke: '#FFD23F' }), () => path('M36 20 A12 12 0 1 0 36 44 A9 9 0 1 1 36 20Z', '#C9B6FF', { sw: 2 }), () => poly(star(32, 32, 12, 5, 5), '#E6E9F5', { sw: 2 })];
    runes.forEach((r, i) => { const s = S(); s.add(r()); put(`rune_${i}`, s); });
    { const s = S(); s.add(rect(14, 12, 36, 44, '#AEB4CF', { sw: 3 }), line(20, 24, 44, 24, '#E6B84A', 2), line(20, 34, 44, 34, '#E6B84A', 2), line(20, 44, 38, 44, '#E6B84A', 2)); put('rune_tablet', s); }
    castleLayerFrames(S, put);
  }
}

// ---------------------------------------------------------------- Mỏ Pha Lê: cửa/cần pha lê, bánh xe mỏ, máy khoan
// Cửa + cần được game tô màu nhóm (setTint, phép nhân màu) → phần cần đổi màu vẽ gần trắng, viền mực giữ tối.
function crystalMineExtras(S, put, shadow) {
  const PALE = '#EAF6FF', PALE_D = '#B9CCE0', PALE_L = '#FFFFFF';
  // Cụm tinh thể nhọn: [x đáy giữa, y đáy, nửa rộng, cao].
  const shard = (x, y, w, h, tilt = 0) => [[x - w, y], [x - w * 0.6 + tilt * 0.4, y - h * 0.7], [x + tilt, y - h], [x + w * 0.6 + tilt * 0.4, y - h * 0.7], [x + w, y]];
  const crystal = (s, x, y, w, h, tilt = 0) => {
    const p = shard(x, y, w, h, tilt);
    s.add(poly(p, PALE, { sw: 2.5 }));
    s.add(poly([p[2], p[3], p[4], [x + tilt * 0.2, y]], PALE_D, { sw: 0 })); // mặt tối bên phải (cel)
    s.add(poly(p, 'none', { sw: 2.5 }));
    s.add(line(x - w * 0.35, y - h * 0.25, x - w * 0.15 + tilt * 0.6, y - h * 0.8, PALE_L, 1.5));
  };
  const posts = (s) => {
    // Khung cột thép hai bên + dầm ngang trên (không tô màu nhóm: vẽ thép sáng để tint vẫn đọc ra kim loại).
    for (const x of [2, 52]) s.add(rect(x, 6, 10, 54, C.steelL, { sw: 2.5 }), rect(x + 2, 8, 3, 50, C.steelHi, { op: 0.7 }), circle(x + 5, 14, 1.8, C.ink), circle(x + 5, 52, 1.8, C.ink));
    s.add(rect(2, 2, 60, 8, C.steelHi, { sw: 2.5 }));
    for (let x = 8; x < 58; x += 10) s.add(poly([[x, 2.5], [x + 5, 2.5], [x, 9.5]], C.ink, { sw: 0, op: 0.55 }));
  };
  {
    // Cửa đóng: bức tinh thể dựng kín giữa hai cột.
    const s = S();
    shadow(s, 32, 60, 28, 3);
    s.add(s.glow(32, 36, 28, PALE_L, 0.35));
    s.add(rect(12, 54, 40, 7, '#2A3150', { sw: 2.5 }));
    posts(s);
    crystal(s, 20, 58, 9, 40, -2);
    crystal(s, 44, 58, 9, 38, 2);
    crystal(s, 32, 58, 11, 48, 0);
    crystal(s, 26, 58, 5, 22, -3);
    crystal(s, 39, 58, 5, 24, 3);
    s.add(poly(ngon(32, 30, 4, 6), PALE_L, { sw: 1.5 })); // lõi khóa
    put('crystal_door_closed', s);
  }
  {
    // Cửa mở: tinh thể rút xuống khe sàn — chỉ còn chóp nhô thấp, khe tối, vạch dẫn đường.
    const s = S();
    posts(s);
    s.add(rect(12, 50, 40, 11, '#141A2B', { sw: 2.5 }));
    for (const [x, w, h] of [[19, 5, 6], [32, 6, 8], [45, 5, 6], [26, 3, 4], [39, 3, 4]]) crystal(s, x, 58, w, h);
    s.add(line(32, 16, 32, 44, PALE_D, 2, { dash: '4 5', op: 0.8 }));
    put('crystal_door_open', s);
  }
  for (const on of [false, true]) {
    // Cần gạt pha lê: đế lục giác thép, cần nghiêng trái (tắt) / phải (bật), núm trắng trung tính (game tô màu nhóm).
    const s = S();
    shadow(s, 32, 56, 20, 4);
    const base = ngon(32, 46, 20, 6, -90, 12);
    s.add(poly(base, C.steel, { sw: 3 }));
    s.add(poly(ngon(32, 44, 13, 6, -90, 7), C.armor, { sw: 2 }));
    s.add(rect(22, 42, 20, 4, on ? PALE_L : '#4A4F5E', { sw: 1.5 })); // khe dẫn, sáng khi bật
    const kx = 32 + (on ? 14 : -14), ky = 16;
    if (on) s.add(s.glow(kx, ky, 18, PALE_L, 0.6));
    s.add(line(32, 44, kx, ky, C.ink, 7), line(32, 44, kx, ky, C.steelHi, 4));
    s.add(circle(32, 44, 4.5, C.steelL, { sw: 2 }));
    s.add(poly(ngon(kx, ky, 8, 6, -90), PALE, { sw: 2.5 }), poly(ngon(kx, ky, 4, 6, -90), PALE_L, { sw: 0 }));
    s.add(line(kx - 4, ky - 3, kx - 1, ky - 6, C.white, 1.5));
    put(on ? 'lever_on' : 'lever_off', s);
  }
  {
    // Bánh xe mỏ (vật nhiệm vụ sửa xe): vành thép 6 nan, trục cyan phát sáng.
    const s = S();
    shadow(s, 32, 58, 18, 4);
    s.add(s.glow(32, 32, 30, C.cyan, 0.45));
    s.add(circle(32, 32, 22, C.armor, { sw: 3.5 }));
    s.add(circle(32, 32, 17, C.steel, { sw: 2 }));
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + 0.3;
      s.add(line(32, 32, 32 + Math.cos(a) * 16, 32 + Math.sin(a) * 16, C.steelHi, 3.5));
    }
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      s.add(circle(32 + Math.cos(a) * 20, 32 + Math.sin(a) * 20, 1.6, C.steelL));
    }
    s.add(poly(ngon(32, 32, 7, 6), C.cyan, { sw: 2.5 }), circle(31, 31, 2.4, C.white));
    s.add(path('M14 24 Q18 14 28 11', 'none', { sw: 2, stroke: C.steelHi }));
    put('cart_part', s);
  }
  for (let i = 0; i < 2; i++) {
    // Máy khoan địa danh (1 ô): thân máy giáp, mũi khoan nón xoắn hướng xuống, đèn lõi cyan; 2 khung xoay vân mũi.
    const s = S();
    shadow(s, 32, 60, 22, 4);
    s.add(rect(10, 4, 44, 26, '#3B4560', { sw: 3 }));
    s.add(rect(10, 4, 44, 6, '#FF7A1A', { sw: 2 }));
    for (let x = 12; x < 52; x += 8) s.add(poly([[x, 4.5], [x + 4, 4.5], [x, 9.5]], C.ink, { sw: 0 }));
    s.add(rect(14, 14, 10, 12, C.armor, { sw: 2 }), rect(40, 14, 10, 12, C.armor, { sw: 2 }));
    s.add(s.glow(32, 20, 12, C.cyan, 0.7), poly(ngon(32, 20, 6, 6), C.cyan, { sw: 2 }));
    s.add(rect(24, 30, 16, 6, C.steel, { sw: 2.5 }));
    const cone = [[20, 36], [44, 36], [32, 60]];
    s.add(poly(cone, C.steelL, { sw: 3 }));
    for (let k = 0; k < 4; k++) {
      const y = 38 + k * 5 + (i ? 2.5 : 0);
      const half = 12 * (1 - (y - 36) / 24);
      s.add(line(32 - half, y, 32 + half, y + 3, C.ink, 1.8));
    }
    s.add(poly([[32, 36], [44, 36], [32, 60]], C.steel, { sw: 0, op: 0.5 }));
    s.add(poly(cone, 'none', { sw: 3 }));
    if (i === 1) for (const [x, y] of [[16, 56], [48, 54], [24, 62]]) s.add(poly([[x, y - 3], [x + 2.5, y], [x, y + 3], [x - 2.5, y]], C.cyan, { sw: 1 }));
    s.add(circle(16, 9, 1.8, i ? '#FF4D2E' : '#4A4F5E'), circle(48, 9, 1.8, i ? '#4A4F5E' : '#FF4D2E'));
    put(`drill_${i}`, s);
  }
}

// ---------------------------------------------------------------- Thành Bánh Răng: bàn xoay, công tắc bẫy
function gearCitadelExtras(S, put) {
  {
    // Bàn xoay (1 ô 64×64, game xoay): đĩa thép, vành răng đồng 12 răng, mũi tên chỉ hướng (lên = hướng 0).
    const s = S();
    const teeth = [];
    for (let k = 0; k < 24; k++) {
      const a = ((k * 15 - 90) * Math.PI) / 180;
      const r = k % 2 ? 26 : 31;
      teeth.push([32 + Math.cos(a - 0.09) * r, 32 + Math.sin(a - 0.09) * r], [32 + Math.cos(a + 0.09) * r, 32 + Math.sin(a + 0.09) * r]);
    }
    s.add(poly(teeth, '#B87333', { sw: 2.5 }));
    s.add(circle(32, 32, 24, '#8A5426', { sw: 2.5 }));
    s.add(circle(32, 32, 20, '#454D60', { sw: 2.5 }));
    s.add(path('M18 26 A15 15 0 0 1 40 14', 'none', { sw: 2, stroke: C.steelL }));
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      s.add(circle(32 + Math.cos(a) * 15, 32 + Math.sin(a) * 15, 1.8, C.steelHi));
    }
    s.add(poly([[32, 13], [42, 25], [36, 25], [36, 40], [28, 40], [28, 25], [22, 25]], C.lime, { sw: 2.5 }));
    s.add(line(30, 26, 30, 37, '#D8FFB0', 1.5));
    s.add(circle(32, 46, 3.5, '#B87333', { sw: 1.5 }));
    put('turntable', s);
  }
  {
    // Công tắc bẫy: tấm nén sàn viền vạch vàng–đen, lõi đỏ cảnh báo, mũi tên chỉ xuống "đừng giẫm".
    const s = S();
    s.add(rect(6, 6, 52, 52, '#2C3240', { sw: 3 }));
    // Vạch vàng–đen quanh mép.
    for (let x = 6; x < 58; x += 8) s.add(poly([[x, 6], [x + 4, 6], [x, 12]], '#FFD23F', { sw: 0 }), poly([[x, 58], [x + 4, 58], [x, 52]], '#FFD23F', { sw: 0 }));
    for (let y = 6; y < 58; y += 8) s.add(poly([[6, y], [6, y + 4], [12, y]], '#FFD23F', { sw: 0 }), poly([[58, y], [58, y + 4], [52, y]], '#FFD23F', { sw: 0 }));
    s.add(rect(14, 14, 36, 36, '#3E4656', { sw: 2.5 }));
    s.add(s.glow(32, 32, 16, '#FF4D2E', 0.7));
    s.add(poly(ngon(32, 32, 11, 6, -90), '#FF4D2E', { sw: 2.5 }));
    s.add(poly([[32, 38], [26, 28], [30, 28], [30, 24], [34, 24], [34, 28], [38, 28]], C.white, { sw: 1.5 }));
    put('trap_switch', s);
  }
}

// ---------------------------------------------------------------- Lâu Đài: cầu tầng trên + cầu thang (src/game/view/mech/layers.ts)
// Cả hai vẽ theo trục NGANG; game xoay 90° khi cầu chạy dọc. Mép trái/phải tràn khung (x −2…66) để các ô ghép liền, không lộ viền.
function castleLayerFrames(S, put) {
  const STONE = '#E6E9F5', STONE_L = '#FFFFFF', STONE_D = '#AEB4CF', GOLD = '#E6B84A', GOLD_L = '#FFF4D0';
  {
    // Mặt cầu đá trắng: phiến ghép so le, rãnh dẫn cyan giữa, mép hông tối (cel); lan can vàng 2 bên + trụ giữa ô.
    const s = S();
    s.add(rect(-2, 9, 68, 46, STONE, { sw: 3 }));
    s.add(rect(-2, 46, 68, 7, STONE_D), line(-2, 46, 66, 46, '#8F95B3', 1.5));
    s.add(line(16, 11, 16, 29, STONE_D, 2), line(48, 11, 48, 29, STONE_D, 2), line(32, 35, 32, 45, STONE_D, 2), line(0, 13, 64, 13, STONE_L, 1.5));
    s.add(rect(-2, 29, 68, 6, '#2A2550'), line(-2, 32, 66, 32, C.cyan, 2), line(-2, 32, 66, 32, '#DDFBFF', 0.8));
    for (const y of [3, 53]) {
      s.add(rect(-2, y, 68, 7, GOLD, { sw: 2.5 }), line(-2, y + 2, 66, y + 2, GOLD_L, 1.5));
      s.add(rect(27, y - 2, 10, 11, '#FFD23F', { sw: 2.5 }), rect(29, y, 3, 7, GOLD_L));
    }
    put('bridge_upper', s);
  }
  {
    // Cầu thang: 4 bậc đá lên dần sang PHẢI (phía mặt cầu) — bậc càng cao càng sáng, mặt đứng tối bên trái mỗi bậc;
    // thành vàng hai bên cao dần; mũi tên cyan chỉ chiều lên.
    const s = S();
    const tread = ['#6F7596', '#8F95B3', '#BCC2DA', STONE];
    for (let k = 0; k < 4; k++) {
      const x = k * 16;
      s.add(rect(x - (k ? 0 : 2), 10, 16 + (k ? (k === 3 ? 2 : 0) : 2), 44, tread[k], { sw: 2.5 }));
      s.add(rect(x, 11, 4, 42, '#4A4F72', { op: 0.75 }));
      s.add(line(x + 6, 13, x + 14, 13, k === 3 ? STONE_L : '#DDE6F5', 1.2, { op: 0.6 + k * 0.1 }));
    }
    for (const top of [true, false]) {
      const p = top ? [[-2, 8], [66, 3], [66, 10], [-2, 11]] : [[-2, 53], [66, 54], [66, 61], [-2, 56]];
      s.add(poly(p, GOLD, { sw: 2.5 }), line(2, top ? 9 : 54.5, 62, top ? 5 : 55.5, GOLD_L, 1.2));
    }
    for (const x of [22, 38]) s.add(polyline([[x, 25], [x + 6, 32], [x, 39]], C.ink, 5), polyline([[x, 25], [x + 6, 32], [x, 39]], C.cyan, 2.5));
    put('stair', s);
  }
}

void C.white;
