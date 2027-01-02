// Hình nhiệm vụ đội 1.0.3 (K-260101-263): Xe Mỏ, Cầu Gãy, Tường Đổi Chỗ, Gương Nhật Nguyệt + huy hiệu 4 vai.
// Gọi từ props_quest.mjs (cùng atlas, bundle core). Luật: mỗi cặp _off / _on khác nhau ở DÁNG, không chỉ ở màu;
// vật của vai nào mang dấu vai đó ở chân, cùng một chỗ. Vật chỉ dành cho vai: switch, room (guide) · watch, latch (guard) · bar (hold_door).
import { C, poly, path, line, polyline, circle, ellipse, rect, g, ngon, star } from './lib.mjs';

const INK = { stroke: C.ink, sw: 3 };
const shade = (rx = 24, y = 59) => ellipse(32, y, rx, 4, '#000', { op: 0.3 });
const loe = (x, y, r) => poly(star(x, y, r, r * 0.2, 4), C.white, { sw: 0 });

// ---------- Huy hiệu vai: thẻ giáp vuông vát góc, mũi nhọn chỉ xuống người đeo (huy hiệu nguyên liệu: bát giác + ruy băng) ----------
const PLATE = [[9, 2], [55, 2], [62, 9], [62, 42], [55, 50], [42, 50], [32, 62], [22, 50], [9, 50], [2, 42], [2, 9]];
const ROLES = {
  // Găng giáp xoè chặn trước cánh cửa
  hold_door: ['#3FA9FF', '#1F62B8', [
    rect(11, 7, 42, 38, '#1F4F96', { sw: 2.5 }), line(32, 8, 32, 44, C.ink, 2.5),
    poly([[43, 27], [51, 18], [56, 22], [51, 35], [43, 42]], C.white, INK),
    [[17, 13], [24, 8], [31, 8], [38, 12]].map(([x, y]) => poly([[x, 30], [x, y + 2], [x + 2, y], [x + 5, y], [x + 7, y + 2], [x + 7, 30]], C.white, { sw: 2.5 })),
    poly([[17, 28], [45, 28], [45, 39], [39, 47], [24, 47], [17, 39]], C.white, INK),
    rect(18.6, 26, 24.8, 5, C.white), line(23, 37, 39, 37, '#8FA3C4', 3),
  ]],
  // Đèn lồng sáng, tia hai bên
  light: ['#FFC928', '#D18E0A', [
    [[6, 13, 12, 17], [5, 27, 11, 27], [6, 41, 12, 37], [58, 13, 52, 17], [59, 27, 53, 27], [58, 41, 52, 37]].map((p) => line(...p, C.ink, 4)),
    poly([[24, 9], [40, 9], [48, 20], [48, 31], [40, 41], [24, 41], [16, 31], [16, 20]], C.white, INK),
    poly([[32, 12], [41, 25], [38, 36], [26, 36], [23, 25]], '#FF9A1A', { sw: 2.5 }), poly([[32, 23], [36, 30], [34, 35], [30, 35], [28, 30]], '#FFF4C2', { sw: 0 }),
    rect(23, 4, 18, 6, C.steelHi, { sw: 2.5 }), rect(21, 41, 22, 7, C.steelHi, { sw: 2.5 }),
  ]],
  // Cờ mũi tên chỉ đường
  guide: ['#3FD05A', '#1E8E3C', [
    line(15, 7, 15, 47, C.ink, 8), line(15, 8, 15, 46, '#DDE6F5', 3.5),
    poly([[18, 8], [41, 8], [58, 22], [41, 36], [18, 36], [26, 22]], C.white, INK),
    line(33, 22, 46, 22, '#1E8E3C', 4.5), polyline([[41, 15.5], [47.5, 22], [41, 28.5]], '#1E8E3C', 4.5),
  ]],
  // Mắt canh góc cạnh, mày thép
  guard: ['#9B6CFF', '#5A32C4', [
    poly([[5, 30], [17, 18], [32, 14], [47, 18], [59, 30], [47, 42], [32, 46], [17, 42]], C.white, INK),
    poly(ngon(32, 30, 12.5, 6), '#3A1E96', INK), poly(star(34, 27, 6, 2, 4), C.white, { sw: 0 }),
    poly([[6, 19], [18, 8], [32, 5], [46, 8], [58, 19], [46, 14.5], [32, 11.5], [18, 14.5]], C.ink, { sw: 1.5 }),
  ]],
};
function badge(role) {
  const [top, low, art] = ROLES[role];
  return [
    poly(PLATE, top, { sw: 3.5 }),
    poly([[4, 36], [60, 36], [60, 41], [54, 48], [41, 48], [32, 59], [23, 48], [10, 48], [4, 41]], low, { sw: 0 }),
    polyline([[5, 12], [10, 5], [54, 5], [59, 12]], C.white, 2, { op: 0.75 }),
    art,
  ].flat(Infinity);
}
/** Dấu vai ở chân vật: cùng huy hiệu, thu còn 26 px, giữa (32, 47). */
const mark = (role, x = 32, y = 47, k = 0.44) => g(`translate(${x - 32 * k} ${y - 32 * k}) scale(${k})`, poly(PLATE, 'none', { sw: 9 }), badge(role));

// ---------- Xe Mỏ ----------
/** Ghi ray: cần ngả trái + lưỡi ray lệch hở → cần ngả phải + ray liền, mũi tên chạy. */
function railSwitch(s, on) {
  const tip = on ? [52, 13] : [12, 13];
  const rail = (p, c = C.steelHi) => [polyline(p, C.ink, 7), polyline(p, c, 3)];
  return [
    shade(30, 60),
    [6, 19, 45, 58].map((x) => rect(x - 3, 50, 6, 13, C.wood, { sw: 2 })),
    on ? [rail([[1, 54], [63, 54]], '#8FF1FF'), rail([[1, 60], [63, 60]], '#8FF1FF')]
      : [rail([[1, 54], [19, 54]]), rail([[1, 60], [19, 60]]), rail([[46, 54], [63, 54]]), rail([[46, 60], [63, 60]])],
    on && s.glow(...tip, 16, C.lime, 0.8),
    line(32, 38, ...tip, C.ink, 11), line(32, 38, ...tip, C.steelHi, 5.5),
    poly(ngon(...tip, 10, 6), on ? C.lime : C.steel, INK), on ? loe(...tip, 9) : poly(ngon(...tip, 4, 6), C.armor, { sw: 0 }),
    poly([[13, 56], [13, 38], [20, 30], [44, 30], [51, 38], [51, 56]], C.steel, INK), poly([[21, 32], [43, 32], [48, 38], [16, 38]], C.steelL, { sw: 0 }),
    on && [[6, 32], [18, 32]].map(([x, y]) => polyline([[x - 3, y - 20], [x + 4, y - 14], [x - 3, y - 8]], C.ink, 7)),
    on && [[6, 32], [18, 32]].map(([x, y]) => polyline([[x - 3, y - 20], [x + 4, y - 14], [x - 3, y - 8]], C.lime, 3.5)),
    mark('guide'),
  ];
}
/** Mốc canh: đầu gục, mi thép khép → đầu ngẩng, mắt mở có hai luồng sáng. */
function watch(s, on) {
  const head = on
    ? [
      s.glow(32, 20, 30, '#B79BFF', 0.7),
      [1, -1].map((d) => [[22, 9, 28, 3], [25, 31, 30, 36]].map(([x1, y1, x2, y2]) => [line(32 + d * x1, y1, 32 + d * x2, y2, C.ink, 7), line(32 + d * x1, y1, 32 + d * x2, y2, '#E3D4FF', 3.5)])),
      poly([[5, 20], [18, 8], [32, 3], [46, 8], [59, 20], [46, 31], [32, 35], [18, 31]], C.white, INK),
      poly(ngon(32, 19, 12.5, 6), '#6B3BE8', INK), loe(33, 18, 9),
    ]
    : [
      poly([[9, 24], [20, 15], [32, 12], [44, 15], [55, 24], [44, 33], [32, 36], [20, 33]], C.steel, INK),
      poly([[12, 23.5], [21, 17], [32, 14.5], [43, 17], [52, 23.5]], C.steelL, { sw: 0 }),
      line(11, 25, 53, 25, C.ink, 4), [20, 32, 44].map((x) => line(x, 26, x, 31, C.ink, 3)),
    ];
  return [
    shade(20),
    poly([[25, 30], [39, 30], [42, 56], [22, 56]], C.steel, INK), poly([[27, 32], [31, 32], [29, 54], [25, 54]], C.steelL, { sw: 0 }),
    poly([[14, 60], [18, 52], [46, 52], [50, 60]], C.armor, INK),
    head, mark('guard', 32, 48, 0.4),
  ];
}
/** Xe chở gương, khung 96×96: thùng xe mỏ, ba tấm gương dựng trong khung vàng, đai giữ. */
function mirrorCart() {
  const pane = (x, y, w, h, a) => g(`translate(${x} ${y}) rotate(${a})`,
    poly([[-w, 0], [-w, -h + 9], [-w + 8, -h], [w - 8, -h], [w, -h + 9], [w, 0]], C.gold, INK),
    poly([[-w + 5, 0], [-w + 5, -h + 11], [-w + 10, -h + 5], [w - 10, -h + 5], [w - 5, -h + 11], [w - 5, 0]], '#BFF2FF', { sw: 2.5 }),
    poly([[-w + 6, -h * 0.34], [w - 7, -h * 0.86], [w - 7, -h * 0.66], [-w + 6, -h * 0.14]], C.white, { sw: 0 }));
  return [
    ellipse(48, 89, 42, 5, '#000', { op: 0.3 }),
    pane(25, 54, 14, 38, -16), pane(71, 54, 14, 38, 16), pane(48, 56, 18, 51, 0),
    poly([[7, 46], [89, 46], [80, 78], [16, 78]], '#7A5236', INK), poly([[61, 48], [86, 48], [78, 76], [59, 76]], '#5C3C28', { sw: 0 }),
    poly([[4, 42], [92, 42], [92, 51], [4, 51]], C.steelL, INK), line(8, 45, 88, 45, C.steelHi, 2),
    [26, 70].map((x) => poly([[x - 5, 51], [x + 5, 51], [x + 4, 78], [x - 4, 78]], C.steel, { sw: 2.5 })),
    poly(ngon(48, 63, 10, 6), C.gold, INK), loe(48, 63, 8),
    [27, 69].map((x) => [circle(x, 81, 10, C.steel, { sw: 3 }), circle(x, 81, 4, C.steelHi, { sw: 2 })]),
  ];
}

// ---------- Cầu Gãy ----------
/** Ô cầu 64×64 đi theo chiều dọc như bridge_fixed (xoay 90° cho lối ngang). Gãy: hai đầu ván toạc, dầm đứt, hở nước. */
function bridge(fixed) {
  const water = [rect(0, 0, 64, 64, '#0B3A3A'), [[16, 27, 15], [34, 37, 16], [22, 42, 8]].map(([x, y, w]) => line(x, y, x + w, y, '#4FB8A4', 2.5))];
  const plank = (y, c = '#B98A5A') => [rect(9, y, 46, 11, c, { sw: 2.5 }), line(13, y + 3, 51, y + 3, '#E0B98A', 2), [14, 50].map((x) => circle(x, y + 6.5, 1.8, C.ink))];
  if (fixed) {
    return [
      water, [0, 10.6, 21.2, 31.8, 42.4, 53].map((y, i) => plank(y, i % 2 ? '#A87B4E' : '#B98A5A')),
      [1, 53].map((x) => [rect(x, -3, 10, 70, C.steelL, { sw: 3 }), line(x + 3, 0, x + 3, 64, C.steelHi, 2.5), [10, 32, 54].map((y) => poly(ngon(x + 5, y, 3.6, 6), C.gold, { sw: 1.8 }))]),
    ];
  }
  const half = [
    poly([[9, -3], [55, -3], [55, 13], [48, 22], [43, 13], [36, 19], [30, 11], [22, 21], [17, 12], [9, 16]], '#A87B4E', INK),
    line(10, 8, 54, 8, C.ink, 2.5), line(13, 2, 51, 2, '#E0B98A', 2),
    poly([[1, -3], [11, -3], [11, 15], [6, 23], [1, 17]], C.steelL, INK), poly([[53, -3], [63, -3], [63, 12], [57, 10], [53, 18]], C.steelL, INK),
  ];
  return [water, half, g('translate(64 64) rotate(180)', half), g('rotate(-24 33 33)', rect(20, 28, 25, 8, '#B98A5A', { sw: 2.5 }))];
}
/** Chốt cầu: đinh thép treo cao, hai càng mở → đinh đóng ngập, hai càng khoá lại. */
function latch(s, on) {
  const y = on ? 19 : 0;
  const pin = [
    poly([[26, y + 11], [38, y + 11], [38, y + 27], [32, y + 36], [26, y + 27]], C.steelHi, INK),
    poly([[15, y + 2], [49, y + 2], [49, y + 12], [15, y + 12]], on ? C.cyan : C.steelL, INK), line(19, y + 5, 45, y + 5, C.white, 2.5),
  ];
  const claw = on
    ? poly([[2, 54], [2, 28], [10, 20], [20, 24], [20, 32], [12, 33], [12, 54]], C.steelL, INK)
    : poly([[2, 54], [7, 40], [1, 28], [3, 17], [11, 26], [16, 39], [13, 54]], C.steelL, INK);
  return [
    shade(28, 60), on && s.glow(32, 24, 28, C.cyan, 0.6), pin,
    claw, g('translate(64 0) scale(-1 1)', claw),
    poly([[6, 60], [6, 44], [13, 38], [26, 38], [28, 42], [36, 42], [38, 38], [51, 38], [58, 44], [58, 60]], C.steel, INK), poly([[9, 46], [15, 41], [25, 41], [25, 46]], C.steelL, { sw: 0 }),
    on && [[6, 12], [58, 12]].map(([x, q]) => loe(x, q, 7)),
    mark('guard', 32, 50, 0.4),
  ];
}

// ---------- Then cửa (Tường Đổi Chỗ, Gương Nhật Nguyệt) ----------
/** Then dựng chéo, cánh cửa hé tối → then nằm ngang khớp hai ngàm, cửa khép. */
function doorBar(s, on) {
  const leaf = on
    ? [rect(9, 7, 23, 49, '#7E8CAE', { sw: 2.5 }), rect(32, 7, 23, 49, '#6B7897', { sw: 2.5 })]
    : [rect(9, 7, 46, 49, '#120C26', { sw: 2.5 }), poly([[9, 7], [23, 11], [23, 53], [9, 56]], '#7E8CAE', { sw: 2.5 }), poly([[55, 7], [41, 11], [41, 53], [55, 56]], '#6B7897', { sw: 2.5 })];
  const bar = [rect(-29, -6, 58, 12, on ? C.gold : '#C9A24A', { sw: 3 }), line(-25, -2.6, 25, -2.6, '#FFF4C2', 2.5), [-17, 17].map((x) => rect(x - 2.5, -6, 5, 12, C.steel, { sw: 2 }))];
  const hook = (x) => poly([[x - 6, 17], [x - 1, 17], [x - 1, 29], [x + 6, 29], [x + 6, 36], [x - 6, 36]], C.steelHi, { sw: 2.5 });
  return [
    shade(30, 60), poly([[3, 59], [3, 7], [9, 2], [55, 2], [61, 7], [61, 59], [55, 59], [55, 9], [9, 9], [9, 59]], C.steel, INK), leaf,
    !on && [hook(14), g('translate(64 0) scale(-1 1)', hook(14))],
    on ? [g('translate(32 24)', bar), [8, 56].map((x) => poly([[x - 6, 15], [x + 6, 15], [x + 6, 33], [x - 6, 33]], C.steelHi, INK)), [8, 56].map((x) => circle(x, 24, 2.6, C.ink))]
      : g('translate(36 29) rotate(-62)', bar),
    mark('hold_door', 32, 48, 0.42),
  ];
}
/** Mốc phòng xoay: cờ cuốn chặt quanh cột → cờ mũi tên bung, đế bánh răng bật lên. */
function room(s, on) {
  const cog = (r) => Array.from({ length: 10 }, (_, i) => [[-0.3, 0.8], [-0.18, 1], [0.18, 1], [0.3, 0.8]].map(([d, q]) => { const a = ((i + d) / 10) * Math.PI * 2; return [32 + Math.cos(a) * r * q, 53 + Math.sin(a) * r * q * 0.32]; })).flat();
  return [
    shade(29, 58), poly(cog(30), on ? '#C98A3C' : '#6A5648', INK),
    line(20, 52, 20, 5, C.ink, 8), line(20, 51, 20, 5, C.steelHi, 3.5), poly(ngon(20, 5, 4.5, 6), on ? C.gold : C.steel, { sw: 2.5 }),
    on ? [s.glow(42, 21, 24, C.lime, 0.5), poly([[23, 8], [44, 8], [62, 21], [44, 34], [23, 34], [31, 21]], C.lime, INK), polyline([[40, 13.5], [49, 21], [40, 28.5]], C.white, 4.5)]
      : [poly([[15, 11], [26, 9], [28, 20], [26, 33], [22, 40], [15, 36], [13, 22]], '#4F7A58', INK), line(14, 19, 27, 15, C.ink, 2.5), line(14, 28, 27, 24, C.ink, 2.5)],
    mark('guide', 35, 49, 0.4),
  ];
}

// ---------- Đĩa nhật, đĩa nguyệt ----------
const stand = (slot) => [shade(25, 60), poly([[9, 60], [12, 46], [52, 46], [55, 60]], C.steel, INK), poly([[13, 48], [51, 48], [52, 52], [12, 52]], C.steelL, { sw: 0 }), slot];
/** Nhật: nửa đĩa còn chìm trong bệ, tia cụt → đĩa tròn nhô hẳn, tám tia nhọn. Bệ khắc ba tam giác. */
function sun(s, on) {
  const teeth = [22, 32, 42].map((x) => poly([[x - 3.5, 58], [x, 53], [x + 3.5, 58]], on ? C.gold : C.armor, { sw: 1 }));
  if (on) return [s.glow(32, 24, 32, C.gold, 0.75), rect(28, 36, 8, 12, C.steelL, { sw: 2.5 }), poly(star(32, 24, 23.5, 13, 8), C.gold, INK), circle(32, 24, 10.5, '#FFF4C2', { sw: 2.5 }), loe(32, 24, 9), stand(teeth)];
  return [
    [-62, -31, 0, 31, 62].map((a) => g(`rotate(${a} 32 46)`, poly([[26.5, 31], [32, 19], [37.5, 31]], '#8C7A45', { sw: 2.5 }))),
    path('M15 47 A17 17 0 0 1 49 47 Z', '#A8924F', { sw: 3 }), path('M23 47 A9 9 0 0 1 41 47 Z', '#6E6038', { sw: 2.5 }), stand(teeth),
  ];
}
/** Nguyệt: lưỡi liềm nằm ngửa trên bệ → đĩa đêm dựng đứng, lưỡi liềm sáng ôm ngôi sao. Bệ khắc một hình thoi. */
function moon(s, on) {
  const gem = poly([[32, 50], [39, 55.5], [32, 61], [25, 55.5]], on ? '#CDB8FF' : C.armor, { sw: 2 });
  const arc = (r, k) => `M0 ${-r} A${r} ${r} 0 1 0 ${r} 0 A${r * k} ${r * k} 0 1 1 0 ${-r} Z`;
  if (on) {
    return [
      s.glow(32, 24, 32, '#A98BFF', 0.7), rect(28, 40, 8, 9, C.steelL, { sw: 2.5 }),
      circle(32, 23.5, 21.5, '#1E1850', { sw: 3 }), circle(32, 23.5, 18.8, 'none', { sw: 1.8, stroke: '#8E8BFF' }),
      g('translate(30 25.5)', path(arc(14.5, 0.78), '#F2EEFF', { sw: 2.5 })), poly(star(40, 17, 7.5, 2.4, 4), C.white, { sw: 1.5 }), stand(gem),
    ];
  }
  return [g('translate(31 31) rotate(-20)', path(arc(18, 0.8), '#B4AEE0', { sw: 3 })), stand(gem)];
}

export const COOP_SIZES = { coop_mirror_cart: [96, 96] };
/** put(tên, svg) của props_quest; S = lớp Svg (khung 64, xe gương 96). */
export function addCoop(put, S) {
  const one = (name, draw, size = 64) => {
    const s = new S(size);
    s.add(...[draw(s)].flat(Infinity).filter(Boolean));
    put(name, s);
  };
  for (const role of Object.keys(ROLES)) one(`role_${role}`, () => badge(role));
  for (const [name, f] of Object.entries({ switch: railSwitch, watch, latch, bar: doorBar, room, sun, moon })) {
    one(`coop_${name}_off`, (s) => f(s, false));
    one(`coop_${name}_on`, (s) => f(s, true));
  }
  one('coop_bridge_broken', () => bridge(false));
  one('coop_bridge_fixed', () => bridge(true));
  one('coop_mirror_cart', mirrorCart, 96);
}
