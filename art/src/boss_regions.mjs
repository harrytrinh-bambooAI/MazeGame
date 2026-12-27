// Sinh 4 boss vùng 2–5 (Docs/product/M4-REGIONS.md 2.2/3.2/4.2/5.2, hợp đồng Docs/design-art/M4-ART.md mục 4) → atlas boss_<id> (bundle = mã vùng).
// Khung 128, chân (64,112); game phóng 1,7–2,1×. Hướng down + side (up dùng side). Thiếu clip → game dùng idle.
// Clip: idle 4 · move 6 · telegraph 3 (đặt tên theo từng đòn của boss) · attack 4 · stunned 4 · phase_change 6 · defeat 8.
// Thanh tẩy: mắt đỏ → cyan, vết nứt tím → mảnh sáng (không vỡ nát, không ngã gục). Phong cách: robot/mech, không dễ thương.
// Chạy: node art/src/boss_regions.mjs
import { Svg, C, poly, path, line, polyline, circle, ellipse, rect, g, gOp, ngon, star, rng, mix, writeArt, cleanDir, nn } from './lib.mjs';
/** Lớp HD (IN-53b lô 3, K-251227-165): dải sáng–tối trên thân; tắt = ảnh phẳng như cũ. */
const HD = true;

const GROUND = 112;

function pose(clip, i) {
  const p = { bob: 0, phase: null, charge: 0, lunge: 0, tilt: 0, stun: false, flash: 0, eye: 1, purify: 0 };
  if (clip === 'idle') p.bob = [0, 1, 2, 1][i];
  else if (clip === 'move') {
    p.phase = (i / 6) * Math.PI * 2;
    p.bob = [0, 1.5, 0.5, 0, 1.5, 0.5][i];
  } else if (clip.startsWith('telegraph')) p.charge = (i + 1) / 3;
  else if (clip === 'attack') {
    p.lunge = [6, 12, 8, 2][i];
    p.charge = [1, 0.5, 0.2, 0][i];
  } else if (clip === 'stunned') {
    p.tilt = [8, 10, 8, 6][i];
    p.stun = true;
    p.eye = 0.4;
  } else if (clip === 'phase_change') p.flash = [0.2, 0.5, 0.8, 1, 0.6, 0.3][i];
  else if (clip === 'defeat') {
    p.purify = i / 7;
    p.eye = i < 3 ? 1 - i / 3 : 0;
  }
  return p;
}

const eyeCol = (p) => (p.purify > 0.4 ? C.cyan : C.eye);
function eyes(s, xs, y, p, w = 4) {
  return xs.map((x) => [s.glow(x, y, 5 + p.charge * 6, eyeCol(p), 0.5 + p.charge * 0.4), poly([[x - w, y - 2], [x + w, y - 1], [x + w - 1, y + 2], [x - w + 1, y + 1]], p.eye > 0 ? eyeCol(p) : '#3A3550', { sw: 1.5 })].join('')).join('');
}
const crack = (p, pts) => (p.purify > 0.6 ? '' : polyline(pts, mix(C.toxic, C.cyan, p.purify), 3));
const coreCol = (p) => (p.purify > 0.4 ? C.cyan : p.charge > 0 ? mix(C.toxic, C.orange, p.charge) : C.toxic);

// ---------------------------------------------------------------- 1. Cua Xe Khoan
function crab(s, f, p) {
  const out = [];
  const by = p.bob;
  const legSwing = (k) => (p.phase == null ? 0 : Math.sin(p.phase + k) * 4);
  // 6 chân thép
  for (let k = 0; k < 3; k++) {
    for (const sx of f === 'side' ? [1] : [-1, 1]) {
      const x0 = 64 + sx * (16 + k * 8);
      out.push(polyline([[x0, 88 + by], [x0 + sx * 14, 80 + by + legSwing(k)], [x0 + sx * 20, GROUND - 2]], '#5B6478', 5), polyline([[x0, 88 + by], [x0 + sx * 14, 80 + by + legSwing(k)], [x0 + sx * 20, GROUND - 2]], C.ink, 1.5));
    }
  }
  // thân xe tăng thấp rộng
  const body = [[24, 78], [104, 78], [110, 90], [100, 100], [28, 100], [18, 90]].map(([x, y]) => [x, y + by]);
  out.push(poly(body, '#8C97AD', { sw: 4 }), poly([[20, 90], [108, 90], [100, 100], [28, 100]].map(([x, y]) => [x, y + by]), '#5B6478', { sw: 0 }), poly(body, 'none', { sw: 4 }));
  // chùm pha lê "vỏ khóa" trên lưng
  out.push(s.glow(64, 66 + by, 22, C.cyan, 0.35));
  for (const [x, h, col] of [[48, 16, '#B266FF'], [58, 24, C.cyan], [70, 20, '#8A2BE2'], [80, 14, C.cyan]]) out.push(poly([[x - 5, 80 + by], [x, 80 + by - h], [x + 5, 80 + by]], p.purify > 0.5 ? C.cyan : col, { sw: 2.5 }));
  // kính mắt 2 khe
  out.push(rect(52, 84 + by, 24, 8, '#232A45', { sw: 2.5 }), eyes(s, [58, 70], 88 + by, p, 3.5));
  // lõi tím dưới mặt nạ
  out.push(s.glow(64, 96 + by, 8, coreCol(p), 0.6), poly(ngon(64, 96 + by, 4, 6), coreCol(p), { sw: 1.5 }));
  // càng trái = mũi khoan sọc cam, càng phải = kìm răng pha lê
  const reach = p.lunge;
  out.push(poly([[18, 84 + by], [4 - reach, 78 + by], [4 - reach, 92 + by]], '#FF7A1A', { sw: 3 }), line(10 - reach, 80 + by, 12 - reach, 90 + by, '#FFD23F', 2));
  out.push(poly([[108, 82 + by], [124 + reach * 0.5, 74 + by], [118 + reach * 0.5, 86 + by]], '#8C97AD', { sw: 3 }), poly([[108, 92 + by], [124 + reach * 0.5, 100 + by], [118 + reach * 0.5, 88 + by]], '#8C97AD', { sw: 3 }));
  out.push(crack(p, [[36, 84 + by], [42, 90 + by], [38, 96 + by]]));
  if (p.ph >= 2) {
    // GĐ2 Dạng Pháo Pha Lê: vỏ tách thành 2 bệ pháo hai bên, mũi khoan bọc pha lê tím.
    for (const sx of [-1, 1]) {
      const x = 64 + sx * 30;
      out.push(rect(x - 9, 56 + by, 18, 16, '#5B6478', { sw: 3 }), rect(x - 4, 44 + by, 8, 14, '#232A45', { sw: 2.5 }));
      out.push(s.glow(x, 44 + by, 6 + p.charge * 8, C.white, 0.5 + p.charge * 0.4), circle(x, 44 + by, 3.5, p.charge > 0 ? C.white : C.cyan, { sw: 1.5 }));
    }
    out.push(poly([[18, 84 + by], [4 - p.lunge, 78 + by], [4 - p.lunge, 92 + by]], '#8A2BE2', { sw: 3, op: 0.85 }));
  }
  return out.join('');
}

// ---------------------------------------------------------------- 2. Nấm Lò Phản Ứng
function mushroom(s, f, p) {
  const out = [];
  const by = p.bob;
  const step = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 4);
  // 2 chân piston
  for (const [x, k] of [[50, 0], [78, Math.PI]]) out.push(rect(x - 6, 86 + by, 12, GROUND - 86 - by - step(k), '#5B6478', { sw: 3 }), rect(x - 9, GROUND - 6 - step(k), 18, 6, '#444C60', { sw: 2.5 }));
  // thân thép ống neon hồng
  out.push(rect(40, 66 + by, 48, 26, '#444C60', { sw: 4 }), line(42, 72 + by, 86, 72 + by, '#FF4D8D', 2.5), line(42, 84 + by, 86, 84 + by, '#FF4D8D', 2));
  out.push(s.glow(64, 78 + by, 9, coreCol(p), 0.6), poly(ngon(64, 78 + by, 5, 6), coreCol(p), { sw: 2 }));
  // mũ vòm giáp tím mận + lỗ thông hơi lục giác hồng
  out.push(path(`M18 ${66 + by} Q20 ${30 + by} 64 ${28 + by} Q108 ${30 + by} 110 ${66 + by}Z`, '#6B2A5E', { sw: 4 }));
  out.push(path(`M24 ${60 + by} Q30 ${40 + by} 64 ${38 + by}`, 'none', { sw: 2.5, stroke: '#8C97AD' }));
  for (const [x, y] of [[40, 48], [64, 40], [88, 48], [52, 58], [76, 58]]) {
    const col = p.purify > 0.5 ? C.lime : p.charge > 0 ? mix('#FF4D8D', C.orange, p.charge) : '#FF4D8D';
    out.push(s.glow(x, y + by, 6 + p.charge * 4, col, 0.6), poly(ngon(x, y + by, 4.5, 6), col, { sw: 1.5 }));
  }
  // khe sáng dưới mũ + kính mắt đỏ
  out.push(rect(30, 64 + by, 68, 4, '#FF4D8D', { op: 0.8 }), eyes(s, [56, 72], 70 + by, p));
  // tay trái thép 3 ngón, tay phải ống pháo bào tử
  out.push(polyline([[40, 74 + by], [28, 82 + by], [26, 92 + by]], '#5B6478', 5), polyline([[88, 74 + by], [104 + p.lunge * 0.4, 72 + by]], '#232A45', 9));
  if (p.charge > 0) out.push(s.glow(108 + p.lunge * 0.4, 72 + by, 10, '#FF4D8D', 0.8));
  out.push(crack(p, [[70, 44 + by], [76, 50 + by], [72, 56 + by]]));
  if (p.ph === 2) {
    // GĐ2 Dạng Tán Xoay: 4 cánh tán xòe quanh mũ.
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + (p.spin ?? 0);
      out.push(poly([[64, 44 + by], [64 + Math.cos(a - 0.2) * 52, 44 + by + Math.sin(a - 0.2) * 22], [64 + Math.cos(a + 0.2) * 52, 44 + by + Math.sin(a + 0.2) * 22]], '#6B2A5E', { sw: 2.5, op: 0.85 }));
    }
  }
  if (p.ph >= 3) {
    // GĐ3 Lõi Nở Hoa: mũ hé mở như cánh hoa, lõi tím lớn lộ ra.
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI + (k / 5) * Math.PI;
      out.push(poly([[64, 40 + by], [64 + Math.cos(a - 0.25) * 34, 40 + by + Math.sin(a - 0.25) * 26], [64 + Math.cos(a + 0.25) * 34, 40 + by + Math.sin(a + 0.25) * 26]], '#8A2BE2', { sw: 2.5 }));
    }
    out.push(s.glow(64, 38 + by, 16, coreCol(p), 0.8), poly(ngon(64, 38 + by, 8, 6), coreCol(p), { sw: 2.5 }));
  }
  return out.join('');
}

// ---------------------------------------------------------------- 3. Hiệp Sĩ Máy
function knight(s, f, p) {
  const out = [];
  const by = p.bob;
  const step = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 4);
  for (const [x, k] of [[52, 0], [76, Math.PI]]) out.push(poly([[x - 8, 90 + by], [x + 8, 90 + by], [x + 9, GROUND - step(k)], [x - 9, GROUND - step(k)]], '#232A45', { sw: 3 }));
  // thân khối vuông giáp sắt viền đồng
  out.push(rect(40, 54 + by, 48, 38, '#5B6478', { sw: 4 }), rect(40, 54 + by, 48, 5, '#B87333'), rect(40, 86 + by, 48, 4, '#8A5426'));
  // tấm ngực (mở lộ lõi khi bị choáng)
  out.push(rect(54, 62 + by, 20, 18, p.stun ? '#232A45' : '#8C97AD', { sw: 2.5 }));
  if (p.stun || p.purify > 0) out.push(s.glow(64, 71 + by, 10, coreCol(p), 0.7), poly(ngon(64, 71 + by, 5, 6), coreCol(p), { sw: 2 }));
  // mũ trụ khe mắt
  out.push(rect(52, 34 + by, 24, 22, '#5B6478', { sw: 4 }), rect(52, 34 + by, 24, 4, '#B87333'), rect(55, 43 + by, 18, 4, '#14122B'), eyes(s, [60, 68], 45 + by, p, 3));
  // tay trái khiên tháp huy hiệu bánh răng, tay phải đại kiếm
  out.push(rect(18 - p.lunge * 0.2, 52 + by, 24, 46, '#8C97AD', { sw: 4 }), rect(18 - p.lunge * 0.2, 52 + by, 24, 5, '#B87333'));
  out.push(poly(ngon(30 - p.lunge * 0.2, 75 + by, 8, 8, -90, 8), '#B87333', { sw: 2 }), circle(30 - p.lunge * 0.2, 75 + by, 3, '#232A45'));
  const swordCol = p.charge > 0 ? mix('#DDE6F5', '#FF4D2E', p.charge) : '#DDE6F5';
  out.push(rect(90, 60 + by, 8, 10, '#8A5426', { sw: 2 }));
  out.push(poly([[92 + p.lunge, 60 + by], [96 + p.lunge, 60 + by], [98 + p.lunge, 14 + by], [94 + p.lunge, 8 + by], [90 + p.lunge, 14 + by]], swordCol, { sw: 3 }));
  if (p.charge > 0) out.push(s.glow(94 + p.lunge, 30 + by, 12, '#FF4D2E', 0.5 * p.charge, 26));
  out.push(crack(p, [[44, 64 + by], [48, 70 + by], [44, 76 + by]]));
  if (p.ph >= 2) {
    // GĐ2 Mở Giáp Pháo: cầu vai bật thành 2 nòng pháo (hơi nước).
    for (const x of [42, 86]) out.push(rect(x - 6, 40 + by, 12, 16, '#5B6478', { sw: 3 }), circle(x, 40 + by, 4, p.charge > 0 ? '#FF7A1A' : '#14122B', { sw: 2 }));
    if (p.charge > 0) out.push(s.glow(42, 40 + by, 10, '#FF7A1A', 0.7), s.glow(86, 40 + by, 10, '#FF7A1A', 0.7));
  }
  if (p.ph >= 3) {
    // GĐ3 Lõi Lộ Diện: cửa ngực mở lộ lõi, kiếm hóa lưỡi năng lượng đỏ, vòng bánh răng sau lưng.
    out.push(circle(64, 50 + by, 34, 'none', { sw: 3, stroke: '#B87333', dash: '8 5' }));
    out.push(s.glow(64, 71 + by, 12, coreCol(p), 0.8), poly(ngon(64, 71 + by, 6, 6), coreCol(p), { sw: 2 }));
    out.push(s.glow(94 + p.lunge, 30 + by, 10, '#FF4D2E', 0.7, 26), rect(92 + p.lunge, 10 + by, 4, 50, '#FF4D2E', { op: 0.9 }));
  }
  return out.join('');
}

// ---------------------------------------------------------------- 4. Rồng Vành Nhật Thực
function dragon(s, f, p) {
  const out = [];
  const by = p.bob;
  const step = (k) => (p.phase == null ? 0 : Math.max(0, Math.sin(p.phase + k)) * 4);
  // vành nhật thực giữa 2 cánh
  const ringCol = p.purify > 0.6 ? '#FFF4C2' : '#140F33';
  out.push(s.glow(64, 22 + by, 24 + p.charge * 8, p.purify > 0.6 ? '#FFF4C2' : '#FFB627', 0.5 + p.charge * 0.3), circle(64, 22 + by, 13, ringCol, { sw: 3, stroke: '#FF7A1A' }));
  // 2 cánh lưỡi kiếm
  for (const sx of [-1, 1]) {
    const wx = 64 + sx * 12;
    out.push(poly([[wx, 56 + by], [wx + sx * 44, 24 + by - p.charge * 6], [wx + sx * 36, 42 + by], [wx + sx * 48, 46 + by], [wx + sx * 20, 64 + by]], '#E6E9F5', { sw: 3 }));
    out.push(line(wx + sx * 6, 54 + by, wx + sx * 40, 30 + by, '#E6B84A', 2));
  }
  // 4 chân
  for (const [x, k] of [[40, 0], [54, Math.PI], [74, 0], [88, Math.PI]]) out.push(poly([[x - 5, 86 + by], [x + 5, 86 + by], [x + 6, GROUND - step(k)], [x - 7, GROUND - step(k)]], '#B9BED3', { sw: 3 }));
  // thân giáp đá trắng viền vàng
  out.push(path(`M30 ${90 + by} Q34 ${62 + by} 64 ${60 + by} Q94 ${62 + by} 98 ${90 + by}Z`, '#E6E9F5', { sw: 4 }), path(`M36 ${84 + by} Q64 ${74 + by} 92 ${84 + by}`, 'none', { sw: 2.5, stroke: '#E6B84A' }));
  out.push(s.glow(64, 78 + by, 8, coreCol(p), 0.6), poly(ngon(64, 78 + by, 4.5, 6), coreCol(p), { sw: 2 }));
  // cổ dài + đầu sừng vàng (hơi thở nạp cam)
  const hx = 64 + (f === 'side' ? 18 + p.lunge : 0);
  out.push(poly([[58, 64 + by], [70, 64 + by], [hx + 6, 50 + by], [hx - 6, 50 + by]], '#E6E9F5', { sw: 3 }));
  out.push(poly([[hx - 10, 50 + by], [hx + 10, 50 + by], [hx + 8, 62 + by], [hx - 8, 62 + by]], '#E6E9F5', { sw: 3.5 }));
  for (const sx of [-1, 1]) out.push(poly([[hx + sx * 6, 50 + by], [hx + sx * 14, 38 + by], [hx + sx * 9, 50 + by]], '#E6B84A', { sw: 2.5 }));
  out.push(eyes(s, [hx - 4, hx + 4], 55 + by, p, 3));
  if (p.charge > 0) out.push(s.glow(hx, 64 + by, 10 + p.charge * 6, '#FF7A1A', 0.8));
  // đuôi mũi giáo
  out.push(polyline([[30, 90 + by], [14, 100 + by], [8, 94 + by]], '#E6E9F5', 5), poly([[8, 90 + by], [2, 94 + by], [8, 98 + by]], '#E6B84A', { sw: 2 }));
  out.push(crack(p, [[80, 70 + by], [84, 76 + by], [80, 82 + by]]));
  if (p.ph === 2) {
    // GĐ2 Bay Ngày–Đêm: cánh dang rộng (6 lưỡi mỗi bên), bóng tách khỏi thân.
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) out.push(poly([[64 + sx * 20, 60 + by], [64 + sx * (58 - k * 6), 18 + k * 12 + by], [64 + sx * (50 - k * 6), 30 + k * 12 + by]], '#E6E9F5', { sw: 2.5 }));
  }
  if (p.ph >= 3) {
    // GĐ3 Nhật Thực Toàn Phần: vành phóng to thành hào quang, giáp ngực tách lộ lõi tím.
    out.push(circle(64, 22 + by, 24, 'none', { sw: 4, stroke: '#FFB627', op: 0.9 }));
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      out.push(line(64 + Math.cos(a) * 26, 22 + by + Math.sin(a) * 26, 64 + Math.cos(a) * 34, 22 + by + Math.sin(a) * 34, '#FF7A1A', 2.5));
    }
    out.push(s.glow(64, 78 + by, 12, coreCol(p), 0.8), poly(ngon(64, 78 + by, 6.5, 6), coreCol(p), { sw: 2.5 }));
  }
  return out.join('');
}

// ---------------------------------------------------------------- Khung
function frame(draw, facing, clip, i, ph = 1) {
  const s = new Svg(128, { hd: HD });
  const p = pose(clip, i);
  p.ph = ph;
  p.spin = i * 0.5;
  s.add(ellipse(64, GROUND, 40, 8, '#000', { op: 0.3 }));
  const tilt = p.tilt ? `rotate(${p.tilt} 64 ${GROUND})` : '';
  const flip = facing === 'side' ? '' : '';
  const bodyStr = draw(s, facing, p);
  s.add(g([tilt, flip].filter(Boolean).join(' ') || '', bodyStr));
  if (p.stun) for (let k = 0; k < 3; k++) {
    const a = (i / 4) * Math.PI * 2 + (k / 3) * Math.PI * 2;
    s.add(poly(star(64 + Math.cos(a) * 18, 26 + Math.sin(a) * 6, 5, 2, 5), '#FFD23F', { sw: 1.5 }));
  }
  if (p.flash) s.add(s.glow(64, 70, 50, C.white, 0.5 * p.flash));
  if (clip === 'defeat' && i >= 3) {
    const R = rng(13 + i);
    for (let k = 0; k < 8; k++) {
      const x = 30 + R() * 68;
      const y = 90 - (i - 3) * 10 - R() * 40;
      s.add(s.glow(x, y, 6, k % 2 ? C.cyan : C.lime, 0.8), circle(x, y, 1.8, C.white));
    }
  }
  return s;
}

const BOSSES = [
  { id: 'crystal_crab', region: 'crystal_mine', draw: crab, phases: 2, tele: ['telegraph_sweep', 'telegraph_clamp', 'telegraph_beam', 'telegraph_rain'] },
  { id: 'giant_mushroom', phases: 3, region: 'mist_swamp', draw: mushroom, tele: ['telegraph_slam', 'telegraph_rain', 'telegraph_cross', 'telegraph_wave'] },
  { id: 'mech_knight', phases: 3, region: 'gear_citadel', draw: knight, tele: ['telegraph_sweep', 'telegraph_slam', 'telegraph_steam', 'telegraph_spin'] },
  { id: 'eclipse_dragon', phases: 3, region: 'sun_moon_castle', draw: dragon, tele: ['telegraph_breath', 'telegraph_tail', 'telegraph_sky', 'telegraph_dive', 'telegraph_orbs', 'telegraph_ebeam'] },
];

let total = 0;
for (const b of BOSSES) {
  const atlas = `boss_${b.id}`;
  const root = `sprites/${atlas}`;
  cleanDir(root);
  const defs = {
    idle: { fps: 8, loop: true, frames: 4, facings: ['down', 'side'] },
    move: { fps: 10, loop: true, frames: 6, facings: ['down', 'side'] },
    attack: { fps: 12, loop: false, frames: 4, facings: ['down', 'side'] },
    stunned: { fps: 8, loop: true, frames: 4, facings: ['down', 'side'] },
    phase_change: { fps: 6, loop: false, frames: 6, facings: ['down'] },
    defeat: { fps: 8, loop: false, frames: 8, facings: ['down'] },
    ...Object.fromEntries(b.tele.map((t) => [t, { fps: 6, loop: false, frames: 3, facings: ['down', 'side'] }])),
  };
  const clips = {};
  // Hình dạng theo giai đoạn: clip <tên>_p2 / _p3 (game dùng nếu có — BossView). Biến hình/thanh tẩy chỉ một bản.
  for (let ph = 1; ph <= b.phases; ph++) {
    for (const [clip, def] of Object.entries(defs)) {
      if (ph > 1 && (clip === 'phase_change' || clip === 'defeat')) continue;
      const name = ph > 1 ? `${clip}_p${ph}` : clip;
      clips[name] = { fps: def.fps, loop: def.loop, facings: def.facings, frames: def.frames };
      for (const facing of def.facings) {
        for (let i = 0; i < def.frames; i++) {
          // Biến hình 1→2 dùng hình GĐ2 ở nửa sau; thanh tẩy dùng hình giai đoạn cuối.
          const drawPh = clip === 'defeat' ? b.phases : clip === 'phase_change' && i >= 3 ? 2 : ph;
          writeArt(`${root}/${name}_${facing}/${nn(i)}.svg`, String(frame(b.draw, facing, clip, i, drawPh)));
          total++;
        }
      }
    }
  }
  writeArt(`spec/${atlas}.json`, JSON.stringify({ atlas, bundle: b.region, clips }, null, 2) + '\n');
}
console.log(`boss_regions: ${total} khung, ${BOSSES.length} boss`);
void gOp;
