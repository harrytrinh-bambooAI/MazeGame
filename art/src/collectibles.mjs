// Hình dùng chung cho đồ sưu tầm (Sổ Tem Đường Về, skin pet, đồ trang trí làng).
// - skinMotif(): phụ kiện skin pet — dùng cho atlas pet_skins (overlay đặt lên đầu pet) và icon skin_* trong icons_items.
// - addCollectibleIcons(put, icon): thêm icon 64×64 vào icons_items (gọi từ art/src/icons_items.mjs).
import { C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, star, mix } from './lib.mjs';

export const SKINS = {
  leaf: { name: 'Lá Non', col: C.lime, colD: '#5FC21E', tint: 0xb8ff8a },
  mist: { name: 'Sương Nhẹ', col: '#BFF7EE', colD: '#6FC9B8', tint: 0xbff7ee },
  gear: { name: 'Bánh Răng Nhỏ', col: '#E8B070', colD: '#B87333', tint: 0xe8b070 },
  sunmoon: { name: 'Nhật Nguyệt', col: '#FFD23F', colD: '#2B1E6B', tint: 0xffe7a0 },
};

/** Bánh răng n răng (đa giác). */
export function gearPts(cx, cy, r, n = 8, depth = 0.25) {
  const out = [];
  for (let k = 0; k < n * 4; k++) {
    const a = (k / (n * 4)) * Math.PI * 2;
    const rr = k % 4 < 2 ? r : r * (1 - depth);
    out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return out;
}

/** Lá cơ khí: hình lá nhọn, viền mực, gân sáng. (cx,cy) = cuống, hướng theo góc ang (độ, 0 = sang phải). */
export function mechLeaf(cx, cy, len, w, ang, fill, vein = C.cyan, sw = 2.5) {
  const d = `M0 0 Q${len * 0.45} ${-w} ${len} 0 Q${len * 0.45} ${w} 0 0Z`;
  return g(`translate(${cx} ${cy}) rotate(${ang})`,
    path(d, fill, { sw }),
    path(`M0 0 Q${len * 0.45} ${w * 0.95} ${len} 0Z`, '#000', { sw: 0, op: 0.2 }),
    line(len * 0.08, 0, len * 0.9, 0, vein, Math.max(1, sw * 0.55)),
    line(len * 0.35, 0, len * 0.5, -w * 0.5, vein, Math.max(0.8, sw * 0.4)),
    line(len * 0.55, 0, len * 0.7, w * 0.42, vein, Math.max(0.8, sw * 0.4)),
  );
}

/**
 * Phụ kiện skin vẽ quanh tâm (cx, cy), cỡ ~ k*40 px. Đáy phụ kiện ≈ cy + 10k (chỗ chạm đầu pet).
 */
export function skinMotif(s, id, cx, cy, k = 1) {
  const sw = 2.5;
  const out = [];
  const P = ([x, y]) => [cx + x * k, cy + y * k];
  if (id === 'leaf') {
    // kẹp thép + 2 lá non xòe chữ V + nụ đèn lime
    out.push(s.glow(cx, cy - 4 * k, 18 * k, C.lime, 0.4));
    out.push(mechLeaf(cx - 2 * k, cy + 6 * k, 22 * k, 8 * k, -130, '#3FAF5E', C.lime, sw));
    out.push(mechLeaf(cx + 2 * k, cy + 6 * k, 22 * k, 8 * k, -50, '#2F8F4E', C.lime, sw));
    out.push(poly([P([-8, 6]), P([8, 6]), P([6, 12]), P([-6, 12])], C.steel, { sw: 2 }));
    out.push(line(cx - 5 * k, cy + 8 * k, cx + 5 * k, cy + 8 * k, C.steelHi, 1.2));
    out.push(poly(ngon(cx, cy - 2 * k, 3.5 * k, 6), C.lime, { sw: 1.8 }));
  } else if (id === 'mist') {
    // vòng sương lơ lửng + 2 cuộn khói + đèn sương nhỏ
    out.push(s.glow(cx, cy, 20 * k, '#BFF7EE', 0.45, 12 * k));
    out.push(ellipse(cx, cy + 2 * k, 18 * k, 6 * k, 'none', { sw: 5, stroke: C.ink }));
    out.push(ellipse(cx, cy + 2 * k, 18 * k, 6 * k, 'none', { sw: 2.6, stroke: '#BFF7EE' }));
    out.push(ellipse(cx, cy + 2 * k, 18 * k, 6 * k, 'none', { sw: 1.4, stroke: '#FF4D8D', dash: `${4 * k} ${6 * k}` }));
    out.push(path(`M${cx - 18 * k} ${cy - 2 * k} q${-4 * k} ${-8 * k} ${3 * k} ${-11 * k} q${6 * k} ${-1 * k} ${4 * k} ${5 * k}`, 'none', { sw: 2.4, stroke: '#BFF7EE' }));
    out.push(path(`M${cx + 18 * k} ${cy - 2 * k} q${4 * k} ${-8 * k} ${-3 * k} ${-11 * k} q${-6 * k} ${-1 * k} ${-4 * k} ${5 * k}`, 'none', { sw: 2.4, stroke: '#BFF7EE' }));
    out.push(line(cx, cy - 2 * k, cx, cy - 8 * k, C.steel, 2));
    out.push(poly(ngon(cx, cy - 12 * k, 5 * k, 6), '#2E6A5A', { sw: 2 }), poly(ngon(cx, cy - 12 * k, 2.6 * k, 6), '#BFF7EE', { sw: 0 }));
  } else if (id === 'gear') {
    // mũ bánh răng đồng + chóp đinh vít + 2 đinh tán
    out.push(s.glow(cx, cy, 16 * k, '#FFB36B', 0.3));
    out.push(poly(gearPts(cx, cy, 14 * k, 8, 0.22), '#C98A3A', { sw: sw }));
    out.push(path(`M${cx} ${cy - 14 * k} L${cx + 14 * k} ${cy} L${cx} ${cy + 14 * k}Z`, '#8A5222', { sw: 0, op: 0.45 }));
    out.push(circle(cx, cy, 6.5 * k, C.steelL, { sw: 2 }));
    out.push(line(cx - 3.5 * k, cy, cx + 3.5 * k, cy, C.ink, 2), line(cx, cy - 3.5 * k, cx, cy + 3.5 * k, C.ink, 2));
    for (const a of [45, 135, 225, 315]) {
      const r = (a * Math.PI) / 180;
      out.push(circle(cx + Math.cos(r) * 10 * k, cy + Math.sin(r) * 10 * k, 1.3 * k, '#FFE0B0'));
    }
  } else if (id === 'sunmoon') {
    // vòng miện: nửa mặt trời vàng có tia · nửa trăng chàm, sao nhỏ
    out.push(s.glow(cx, cy, 20 * k, '#FFE7A0', 0.45));
    for (let i = 0; i < 5; i++) {
      const a = ((-180 + i * 22.5 - 45) * Math.PI) / 180;
      out.push(poly([[cx + Math.cos(a - 0.12) * 11 * k, cy + Math.sin(a - 0.12) * 11 * k], [cx + Math.cos(a) * 18 * k, cy + Math.sin(a) * 18 * k], [cx + Math.cos(a + 0.12) * 11 * k, cy + Math.sin(a + 0.12) * 11 * k]], C.gold, { sw: 1.8 }));
    }
    out.push(circle(cx, cy, 11 * k, '#2B1E6B', { sw: sw }));
    out.push(path(`M${cx} ${cy - 11 * k} A${11 * k} ${11 * k} 0 0 0 ${cx} ${cy + 11 * k}Z`, C.gold, { sw: 0 }));
    out.push(path(`M${cx + 2 * k} ${cy - 7 * k} A${7 * k} ${7 * k} 0 1 1 ${cx + 2 * k} ${cy + 7 * k} A${5 * k} ${5 * k} 0 1 0 ${cx + 2 * k} ${cy - 7 * k}Z`, '#DDE6F5', { sw: 0 }));
    out.push(circle(cx, cy, 11 * k, 'none', { sw: sw }));
    out.push(poly(star(cx + 15 * k, cy - 10 * k, 4 * k, 1.4 * k, 4), '#FFF1C2', { sw: 1.2 }));
    out.push(line(cx - 7 * k, cy - 4 * k, cx - 4 * k, cy - 8 * k, C.white, 1.4));
  }
  return out.join('');
}

// ============================================================ ICON SƯU TẦM (64×64, icons_items)
const REGION_STAMP = {
  forest: { bg: '#1F5F38', fg: C.lime, ink: '#2F8F4E' },
  crystal: { bg: '#262E5A', fg: C.cyan, ink: '#B266FF' },
  mist: { bg: '#1F4A40', fg: '#BFF7EE', ink: '#FF4D8D' },
  gear: { bg: '#5A3418', fg: '#E8B070', ink: '#FF7A1A' },
  sunmoon: { bg: '#2B1E6B', fg: C.gold, ink: '#E6E9F5' },
};

/** Khung tem bưu chính răng cưa (đục lỗ) — trả chuỗi SVG. */
function stampFrame(x0, y0, w, h, paper, inner) {
  const r = 2.6, step = 7.2;
  let d = `M${x0} ${y0}`;
  const holes = [];
  for (let x = x0 + step / 2; x < x0 + w; x += step) holes.push([x, y0], [x, y0 + h]);
  for (let y = y0 + step / 2; y < y0 + h; y += step) holes.push([x0, y], [x0 + w, y]);
  d = `M${x0} ${y0} H${x0 + w} V${y0 + h} H${x0} Z`;
  const mask = holes.map(([x, y]) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0Z`).join('');
  return `<path d="${d}${mask}" fill="${paper}" fill-rule="evenodd" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>` +
    rect(x0 + 6, y0 + 6, w - 12, h - 12, inner, { sw: 2.2 });
}

function stampMotif(s, id, cx, cy) {
  const R = REGION_STAMP[id];
  switch (id) {
    case 'forest':
      return s.glow(cx + 6, cy - 6, 10, C.lime, 0.8) + mechLeaf(cx - 9, cy + 9, 22, 8, -45, '#3FAF5E', C.lime, 2.2) +
        circle(cx + 7, cy - 7, 3, C.lime, { sw: 1.5 }) + circle(cx - 7, cy - 6, 1.6, C.lime);
    case 'crystal':
      return s.glow(cx, cy, 12, C.cyan, 0.6) +
        poly([[cx, cy - 13], [cx + 7, cy - 4], [cx + 5, cy + 11], [cx - 5, cy + 11], [cx - 7, cy - 4]], C.cyan, { sw: 2.2 }) +
        poly([[cx, cy - 13], [cx + 7, cy - 4], [cx + 5, cy + 11], [cx, cy + 11]], '#1597B8', { sw: 0 }) +
        poly([[cx - 12, cy + 11], [cx - 9, cy + 1], [cx - 5, cy + 11]], '#B266FF', { sw: 1.8 }) +
        line(cx - 2, cy - 8, cx - 4, cy + 2, C.white, 1.4);
    case 'mist':
      return s.glow(cx, cy, 12, '#BFF7EE', 0.6) + line(cx, cy - 14, cx, cy - 9, C.steelL, 2) +
        poly(ngon(cx, cy - 1, 8, 6), '#2E6A5A', { sw: 2.2 }) + poly(ngon(cx, cy - 1, 4.5, 6), '#BFF7EE', { sw: 0 }) +
        path(`M${cx - 14} ${cy + 11} q4 -4 8 0 t8 0 t8 0 t6 0`, 'none', { sw: 2, stroke: '#BFF7EE' });
    case 'gear':
      return poly(gearPts(cx, cy, 12, 8, 0.25), '#E8B070', { sw: 2.2 }) + circle(cx, cy, 4.5, R.bg, { sw: 2 }) +
        circle(cx, cy, 1.6, '#FF7A1A');
    case 'sunmoon':
      return s.glow(cx, cy, 12, C.gold, 0.5) + circle(cx, cy, 10, '#2B1E6B', { sw: 2.2 }) +
        path(`M${cx} ${cy - 10} A10 10 0 0 0 ${cx} ${cy + 10}Z`, C.gold, { sw: 0 }) +
        path(`M${cx + 2} ${cy - 6} A6 6 0 1 1 ${cx + 2} ${cy + 6} A4.5 4.5 0 1 0 ${cx + 2} ${cy - 6}Z`, '#E6E9F5', { sw: 0 }) +
        circle(cx, cy, 10, 'none', { sw: 2.2 });
  }
  return '';
}

/** Thêm icon đồ sưu tầm vào atlas icons_items. put(name, svg), icon(fn) như trong icons_items.mjs. */
export function addCollectibleIcons(put, icon) {
  // ---- Tem vùng: tem bưu chính răng cưa, nền màu vùng, họa tiết + dải màu đáy
  for (const id of Object.keys(REGION_STAMP)) {
    const R = REGION_STAMP[id];
    put(`stamp_${id}`, icon((s) => {
      s.add(g('rotate(-6 32 32)',
        rect(10, 7, 46, 54, '#000', { op: 0.25 }),
        stampFrame(8, 4, 46, 54, '#EEF2FA', R.bg),
        stampMotif(s, id, 31, 26),
        rect(14, 44, 34, 6, R.ink, { sw: 1.8 }),
        line(17, 47, 30, 47, mix(R.ink, '#FFFFFF', 0.5), 1.4),
      ));
    }));
  }
  // ---- Sổ Tem Đường Về: sổ bìa xanh căn cứ, tem lime dán chéo + băng đeo thép
  put('stamp_book', icon((s) => {
    s.add(s.glow(32, 32, 28, C.gold, 0.25));
    s.add(poly([[14, 8], [54, 6], [56, 56], [16, 58]], '#E9E2C8', { sw: 3.5 }));
    s.add(poly([[8, 10], [48, 6], [50, 56], [10, 60]], '#2B3A6E', { sw: 4 }));
    s.add(poly([[8, 10], [16, 9], [18, 59], [10, 60]], '#1F2A55', { sw: 3 }));
    s.add(polyline([[22, 12], [42, 10]], '#4A5C9E', 2));
    s.add(g('rotate(8 34 30)', stampFrame(22, 16, 22, 26, '#EEF2FA', '#1F5F38'), circle(33, 29, 3.2, C.lime, { sw: 1.4 })));
    s.add(g('rotate(-10 30 44)', rect(22, 38, 16, 12, '#2B1E6B', { sw: 2 }), circle(30, 44, 3, C.gold, { sw: 1.2 })));
    s.add(rect(44, 24, 10, 14, C.steel, { sw: 2.5 }), circle(49, 31, 2.2, C.gold, { sw: 1.2 }));
  }));
  // ---- Thẻ tên xe hàng: thẻ thép bo góc, lỗ xỏ dây, vạch cam + bánh xe
  put('cart_tag', icon((s) => {
    s.add(path('M10 16 Q2 8 8 4', 'none', { sw: 2.5, stroke: C.orange }));
    const t = [[8, 14], [20, 6], [58, 6], [58, 46], [20, 46], [8, 38]];
    s.add(poly(t.map(([x, y]) => [x + 2, y + 3]), '#000', { sw: 0, op: 0.25 }));
    s.add(poly(t, C.steelL, { sw: 3.5 }));
    s.add(poly([[33, 6], [58, 6], [58, 46], [33, 46]], C.steel, { sw: 0, op: 0.6 }));
    s.add(poly(t, 'none', { sw: 3.5 }));
    s.add(circle(16, 26, 4, C.ink), circle(16, 26, 2, '#3A4258'));
    s.add(rect(26, 12, 26, 6, C.orange, { sw: 2 }));
    s.add(line(26, 25, 52, 25, '#3A4258', 3), line(26, 32, 46, 32, '#3A4258', 3));
    // xe hàng nhỏ
    s.add(rect(28, 50, 26, 9, '#6B4A3A', { sw: 2.5 }), circle(33, 60, 3, C.steel, { sw: 2 }), circle(49, 60, 3, C.steel, { sw: 2 }));
    s.add(line(30, 54, 52, 54, C.orange, 1.6));
  }));
  // ---- Mảnh bản đồ lưu niệm: giấy rách, đường đi nét đứt, đích X vàng + đom đóm
  put('souvenir_map', icon((s) => {
    const p = [[6, 12], [22, 6], [40, 10], [58, 6], [56, 26], [60, 40], [54, 58], [34, 54], [18, 60], [8, 48], [4, 30]];
    s.add(poly(p.map(([x, y]) => [x + 2, y + 3]), '#000', { sw: 0, op: 0.25 }));
    s.add(poly(p, '#E9E2C8', { sw: 3.5 }));
    s.add(polyline([[22, 6], [24, 30], [18, 60]], '#C9BF98', 2), polyline([[40, 10], [38, 34], [34, 54]], '#C9BF98', 2));
    s.add(path('M12 48 Q18 34 28 38 T40 24 T50 16', 'none', { sw: 2.6, stroke: '#2E8B57', extra: ' stroke-dasharray="4 3"' }));
    s.add(poly(star(50, 16, 7, 2.5, 4, 45), C.orange, { sw: 2 }));
    s.add(poly([[12, 14], [18, 16], [14, 22]], '#4A6FB0', { sw: 1.6 }), path('M40 44 q4 -6 10 -2 q-2 6 -10 2Z', '#2F8F4E', { sw: 1.6 }));
    s.add(s.glow(12, 48, 7, C.lime, 0.7), circle(12, 48, 2.6, C.lime, { sw: 1.4 }));
  }));
  // ---- La Bàn Năm Nhịp: vòng 5 đoạn màu 5 vùng quanh kim cyan
  put('compass', icon((s) => {
    const cols = [C.lime, C.cyan, '#FF4D8D', '#E8B070', C.gold];
    s.add(s.glow(32, 32, 30, C.cyan, 0.3));
    s.add(circle(32, 32, 27, '#3A4258', { sw: 3.5 }));
    for (let i = 0; i < 5; i++) {
      const a0 = ((-90 + i * 72 + 5) * Math.PI) / 180, a1 = ((-90 + (i + 1) * 72 - 5) * Math.PI) / 180;
      const R1 = 23, R2 = 16;
      const d = `M${32 + Math.cos(a0) * R1} ${32 + Math.sin(a0) * R1} A${R1} ${R1} 0 0 1 ${32 + Math.cos(a1) * R1} ${32 + Math.sin(a1) * R1} L${32 + Math.cos(a1) * R2} ${32 + Math.sin(a1) * R2} A${R2} ${R2} 0 0 0 ${32 + Math.cos(a0) * R2} ${32 + Math.sin(a0) * R2}Z`;
      s.add(path(d, cols[i], { sw: 2 }));
    }
    s.add(circle(32, 32, 13, '#141A2E', { sw: 2.5 }));
    s.add(poly([[32, 20], [36, 32], [32, 44], [28, 32]], C.white, { sw: 2 }), poly([[32, 20], [36, 32], [28, 32]], C.cyan, { sw: 0 }));
    s.add(circle(32, 32, 2.4, C.gold, { sw: 1.2 }));
    s.add(rect(28, 1, 8, 6, C.steelL, { sw: 2.5 }));
  }));
  // ---- Danh hiệu Người Mở Lối: huy chương lục giác vàng, đèn cyan + mũi tên lối mở, dải băng
  put('title_badge', icon((s) => {
    s.add(poly([[18, 40], [26, 44], [22, 62], [16, 56], [10, 60]], C.cyan, { sw: 3 }), poly([[46, 40], [38, 44], [42, 62], [48, 56], [54, 60]], '#1597B8', { sw: 3 }));
    s.add(s.glow(32, 26, 28, C.gold, 0.4));
    s.add(poly(ngon(32, 26, 24, 6, -90), C.gold, { sw: 3.5 }));
    s.add(poly([[32, 2], [52.8, 14], [52.8, 38], [32, 50]], '#B88A20', { sw: 0, op: 0.55 }));
    s.add(poly(ngon(32, 26, 24, 6, -90), 'none', { sw: 3.5 }));
    s.add(poly(ngon(32, 26, 16, 6, -90), '#141A2E', { sw: 2.5 }));
    s.add(s.glow(32, 26, 12, C.cyan, 0.7));
    s.add(poly([[32, 14], [40, 24], [35, 24], [35, 36], [29, 36], [29, 24], [24, 24]], C.cyan, { sw: 2 }));
    s.add(line(30.5, 25, 30.5, 34, C.white, 1.3));
  }));
  // ---- Trang phục lễ hội: áo giáp lễ hội đỏ-vàng, đèn lồng nhỏ trên ngực, khăn quàng cyan
  put('outfit_festival', icon((s) => {
    s.add(s.glow(32, 32, 28, C.gold, 0.25));
    const t = [[16, 10], [48, 10], [54, 30], [46, 58], [18, 58], [10, 30]];
    s.add(poly(t, '#C8341E', { sw: 4 }));
    s.add(poly([[32, 10], [48, 10], [54, 30], [46, 58], [32, 58]], '#8E1F12', { sw: 0, op: 0.6 }));
    s.add(poly(t, 'none', { sw: 4 }));
    s.add(poly([[2, 18], [18, 12], [24, 22], [20, 32], [6, 32]], C.gold, { sw: 3 }), poly([[62, 18], [46, 12], [40, 22], [44, 32], [58, 32]], '#B88A20', { sw: 3 }));
    s.add(polyline([[20, 14], [32, 26], [44, 14]], C.gold, 3));
    s.add(path('M20 14 L32 26 L44 14 L40 22 L32 30 L24 22Z', C.cyan, { sw: 2 }));
    s.add(rect(18, 46, 28, 5, C.gold, { sw: 2 }));
    s.add(s.glow(32, 38, 9, C.gold, 0.7), poly(ngon(32, 38, 6, 6), C.gold, { sw: 2 }), poly(ngon(32, 38, 2.5, 6), '#FFF2B0', { sw: 0 }));
  }));
  // ---- Mẫu skin pet: ô mẫu lục giác màu skin + phụ kiện
  for (const [id, S] of Object.entries(SKINS)) {
    put(`skin_${id}`, icon((s) => {
      s.add(s.glow(32, 34, 28, S.col, 0.3));
      s.add(poly(ngon(32, 36, 24, 6, -90), '#232A45', { sw: 3.5 }));
      s.add(poly(ngon(32, 36, 18, 6, -90), mix(S.col, '#232A45', 0.55), { sw: 2 }));
      s.add(poly(ngon(32, 36, 18, 6, -90).slice(0, 4).concat([[32, 36]]), mix(S.col, '#232A45', 0.3), { sw: 0, op: 0.6 }));
      s.add(skinMotif(s, id, 32, 30, 1.05));
      s.add(rect(18, 54, 28, 5, S.col, { sw: 2 }));
    }));
  }
  // ---- Icon đồ trang trí (thu nhỏ từ prop làng)
  put('deco_lamp_nest', icon((s) => drawLampNest(s, 32, 62, 0.92)));
  put('deco_mailbox', icon((s) => drawMailbox(s, 32, 62, 0.92)));
  put('deco_loi_ve', icon((s) => drawLoiVe(s, 32, 62, 0.92)));
}

// ============================================================ PROP LÀNG (dùng chung prop 64×64 + icon)
// (bx, by) = điểm chân giữa đáy, k = tỉ lệ. Không vẽ bóng (prop tự thêm).
const sc = (bx, by, k) => `translate(${bx} ${by}) scale(${k}) translate(-32 -62)`;

/** Tổ đèn: cột thép + giỏ tổ đan thép ôm 5 đèn lục giác nhỏ (vàng/cyan/lime). */
export function drawLampNest(s, bx = 32, by = 62, k = 1) {
  const out = [];
  out.push(s.glow(32, 16, 26, C.gold, 0.45));
  out.push(poly([[24, 62], [26, 56], [38, 56], [40, 62]], C.steel, { sw: 2.5 }));
  out.push(rect(29.5, 26, 5, 31, '#3E4656', { sw: 2.5 }), line(31, 30, 31, 52, C.steelL, 1));
  out.push(rect(26, 40, 12, 3, C.orange, { sw: 1.2 }));
  // giỏ tổ
  out.push(path('M8 18 Q10 32 32 32 Q54 32 56 18 Z', '#6B4A3A', { sw: 3 }));
  out.push(path('M12 22 Q20 28 32 28 Q44 28 52 22', 'none', { sw: 1.6, stroke: '#9C7A55' }));
  out.push(path('M32 18 Q48 26 56 18 Q54 32 32 32Z', '#000', { sw: 0, op: 0.2 }));
  // đèn trong tổ
  for (const [x, y, c, r] of [[18, 16, C.gold, 5], [32, 12, C.cyan, 6.5], [46, 16, C.lime, 5], [25, 6, C.gold, 4], [40, 6, C.gold, 4]]) {
    out.push(s.glow(x, y, r * 2.4, c, 0.6), poly(ngon(x, y, r, 6), c, { sw: 2 }), poly(ngon(x, y, r * 0.4, 6), '#FFFFFF', { sw: 0 }));
  }
  out.push(line(8, 18, 56, 18, C.steelL, 2.5), line(8, 18, 56, 18, C.ink, 0.8, { op: 0.6 }));
  return s.add(g(sc(bx, by, k), out));
}

/** Hòm thư làng kiểu mech: thân thép trên chân, khe thư, cờ báo cam, đèn cyan, phù hiệu lục giác. */
export function drawMailbox(s, bx = 32, by = 62, k = 1) {
  const out = [];
  out.push(poly([[24, 62], [26, 57], [38, 57], [40, 62]], C.steel, { sw: 2.5 }));
  out.push(rect(29, 38, 6, 20, '#3E4656', { sw: 2.5 }));
  const body = [[12, 40], [12, 18], [18, 10], [46, 10], [52, 18], [52, 40]];
  out.push(poly(body, '#2F6BFF', { sw: 3 }));
  out.push(poly([[32, 10], [46, 10], [52, 18], [52, 40], [32, 40]], '#1E4BC2', { sw: 0 }));
  out.push(poly(body, 'none', { sw: 3 }));
  out.push(polyline([[14, 20], [19, 13], [30, 13]], '#8FB0FF', 2));
  out.push(rect(18, 21, 28, 5, '#141A2E', { sw: 2 }));
  out.push(poly(ngon(32, 33, 5, 6), C.gold, { sw: 1.8 }), poly(ngon(32, 33, 2, 6), '#FFF2B0', { sw: 0 }));
  out.push(rect(10, 38, 44, 4, C.steelL, { sw: 2 }));
  // cờ báo thư
  out.push(line(54, 36, 54, 12, C.ink, 4.5), line(54, 36, 54, 12, C.steelL, 2));
  out.push(poly([[54, 12], [63, 15], [54, 19]], C.orange, { sw: 2 }));
  out.push(s.glow(16, 14, 7, C.cyan, 0.7), circle(16, 15, 2, C.cyan, { sw: 1.2 }));
  // lá thư thò ra
  out.push(poly([[24, 23], [38, 21], [39, 25], [25, 26]], '#EEF2FA', { sw: 1.5 }));
  return s.add(g(sc(bx, by, k), out));
}

/** Tranh "Lối Về" trên giá vẽ: khung đồng, tranh đêm có lối đèn sáng dẫn về cổng làng. */
export function drawLoiVe(s, bx = 32, by = 62, k = 1) {
  const out = [];
  // giá vẽ 3 chân
  out.push(line(18, 62, 28, 14, C.ink, 5), line(18, 62, 28, 14, '#6B4A3A', 2.6));
  out.push(line(46, 62, 36, 14, C.ink, 5), line(46, 62, 36, 14, '#6B4A3A', 2.6));
  out.push(line(32, 60, 32, 40, C.ink, 4.5), line(32, 60, 32, 40, '#4E3428', 2.2));
  out.push(rect(12, 44, 40, 4, C.steel, { sw: 2 }));
  // khung tranh
  out.push(rect(8, 6, 48, 38, '#B87333', { sw: 3 }));
  out.push(rect(12, 10, 40, 30, '#141A3E', { sw: 2 }));
  // tranh: trời đêm, đồi, lối đi sáng tới cổng
  out.push(circle(44, 16, 3, C.gold), circle(20, 14, 1, C.white), circle(30, 13, 0.8, C.white));
  out.push(path('M12 30 Q22 24 32 28 T52 26 L52 40 L12 40Z', '#1F5F38', { sw: 0 }));
  out.push(path('M30 40 Q34 34 31 30 Q29 27 33 24', 'none', { sw: 3.2, stroke: C.gold }));
  out.push(path('M30 40 Q34 34 31 30 Q29 27 33 24', 'none', { sw: 1.2, stroke: '#FFF2B0' }));
  for (const [x, y] of [[33, 37], [31, 31], [32, 26]]) out.push(s.glow(x, y, 4, C.gold, 0.8));
  out.push(poly([[30, 24], [33, 19], [36, 24]], C.cyan, { sw: 1.2 }));
  out.push(rect(8, 6, 48, 38, 'none', { sw: 3 }));
  out.push(line(10, 8, 30, 8, '#E09A55', 1.4));
  out.push(rect(26, 2, 12, 5, C.steel, { sw: 2 }));
  return s.add(g(sc(bx, by, k), out));
}

/** Trạm gác vùng: chòi nhỏ trung tính (xám-trắng) + đèn + cờ — game tint màu vùng. */
export function drawOutpost(s) {
  const out = [];
  // cột cờ
  out.push(line(52, 60, 52, 6, C.ink, 5), line(52, 60, 52, 6, '#C9CCD4', 2.4));
  out.push(path('M53 7 L63 10 L60 14 L63 18 L53 20Z', '#E4E8F0', { sw: 2 }));
  out.push(line(55, 11, 59, 12, '#FFFFFF', 1.2));
  // chòi
  out.push(poly([[8, 58], [8, 32], [42, 32], [42, 58]], '#6E7280', { sw: 3 }));
  out.push(poly([[26, 32], [42, 32], [42, 58], [26, 58]], '#4A4E5A', { sw: 0, op: 0.6 }));
  out.push(poly([[8, 58], [8, 32], [42, 32], [42, 58]], 'none', { sw: 3 }));
  out.push(poly([[4, 34], [12, 22], [38, 22], [46, 34]], '#A3A7B3', { sw: 3 }));
  out.push(line(10, 25, 36, 25, '#E4E8F0', 1.6));
  // cửa sổ sáng + bảng
  out.push(s.glow(18, 42, 10, '#FFFFFF', 0.6));
  out.push(rect(13, 37, 11, 9, '#FFFFFF', { sw: 2 }));
  out.push(rect(28, 38, 10, 20, '#2A2E3A', { sw: 2 }));
  out.push(rect(6, 52, 38, 4, '#C9CCD4', { sw: 1.5 }));
  // đèn trên mái
  out.push(rect(22, 14, 6, 8, '#3A3E4A', { sw: 2 }));
  out.push(s.glow(25, 10, 9, '#FFFFFF', 0.8), poly(ngon(25, 10, 5, 6), '#FFFFFF', { sw: 2 }));
  return out.join('');
}
