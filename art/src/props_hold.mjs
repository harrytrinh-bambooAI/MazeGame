// Hình trong ván của «Giữ Cổng» (US-102, K-260101-184) → art/tiles/props_hold/*.svg + art/spec/props_hold.json (bundle core)
// Cùng nơi với tranh chọn trò gate_card: trụ thép giáp + vạch cyan, lõi lục giác vàng, lòng cổng là màn sáng.
//   gate_<whole|cracked|breaking>_<0..3>  cổng đứng dọc 1×4 ô, cắt từ trên xuống (0 trụ trên, 1–2 màn sáng + lõi, 3 trụ dưới)
//   door_<0..2>                           cửa quái 1×3 ô, miệng mở sang phải
//   queue_slot / queue_slot_boss          đế dưới quái đang chờ / chỗ của trùm nhỏ (có vương miện; view chưa gọi)
//   zone_<shield|sword|plus>_<off|on>     góc trái trên của ô đứng 2×2, ba góc kia lật hình
//   role_<shield|sword|plus>              huy hiệu vai
//   road_arrow                            mũi chỉ đường, hướng sang phải (xoay khi vẽ)
// Không dùng màu cam: cam chỉ dành cho báo nguy của quái. Chạy: node art/src/props_hold.mjs
import { Svg, C, poly, line, polyline, rect, g, ngon, writeArt, cleanDir } from './lib.mjs';

const OUT = 'tiles/props_hold';
const T = 64;
cleanDir(OUT);
/** Vẽ một hình cao nhiều ô rồi cắt thành từng ô 64×64. */
const slice = (name, n, draw) => {
  for (let i = 0; i < n; i++) {
    const s = new Svg(T);
    s.add(g(`translate(0 ${-i * T})`, draw(s)));
    // resvg sập khi lớp `opacity` nằm ngoài khung: ở đây chỉ dùng cho mảng không viền nên đổi sang fill-opacity.
    writeArt(`${OUT}/${name}_${i}.svg`, String(s).replace(/ opacity=/g, ' fill-opacity='));
  }
};
const one = (name, draw) => {
  const s = new Svg(T);
  s.add(draw(s));
  writeArt(`${OUT}/${name}.svg`, String(s));
};
const INK = { stroke: C.ink, sw: 3 };
/** Vết nứt: nét mực to, lõi sáng mảnh bên trong nếu `lit`. */
const crack = (p, w = 6, lit) => [polyline(p, C.ink, w), lit && polyline(p, lit, w * 0.3)];

// ---------- Cổng ----------
/** Trụ giáp (ô trên cùng = trụ xa, ô dưới cùng = trụ gần, cùng đứng thẳng). Sắp vỡ: gãy ngang thân. */
function tower(stage, near) {
  const gone = stage === 'breaking';
  const lit = stage === 'whole' || (stage === 'cracked' && !near);
  const body = gone
    ? (near ? [[3, 62], [3, 36], [15, 27], [22, 36], [34, 20], [44, 30], [61, 14], [61, 62]] : [[3, 62], [3, 30], [14, 36], [24, 20], [33, 29], [48, 12], [61, 20], [61, 62]])
    : [[3, 62], [3, 27], [13, 16], [51, 16], [61, 27], [61, 62]];
  const horn = [[3, 36], [1, 1], [9, 10], [17, 20], [14, 30]]; // lưỡi giáp dựng đứng như hai cánh thép trong tranh
  const lost = stage === 'cracked' && !near;
  return [
    poly(body, C.steelL, INK),
    !gone && poly([[15, 19], [49, 19], [55, 26], [9, 26]], C.white, { sw: 0, op: 0.85 }),
    poly([[6, 60], [6, gone ? 44 : 34], [12, gone ? 40 : 34], [12, 60]], C.steelHi, { sw: 0, op: gone ? 0.45 : 0.9 }),
    !gone && poly(lost ? [[3, 36], [2, 22], [9, 26], [15, 21], [14, 30]] : horn, C.steelL, INK),
    !gone && g('translate(64 0) scale(-1 1)', poly(horn, C.steelL, INK)),
    poly([[20, 57], [20, 38], [26, 31], [38, 31], [44, 38], [44, 57]], C.armor, { sw: 2.5 }),
    line(32, 39, 32, 50, lit ? C.cyan : '#3E4A6E', 6),
    stage === 'cracked' && crack(near ? [[61, 32], [50, 38], [54, 48], [44, 62]] : [[17, 18], [24, 26], [13, 36], [19, 48]], 4.5),
    gone && crack([[24, 24], [17, 38], [26, 46], [20, 60]], 4.5),
    gone && crack([[50, 20], [47, 36], [56, 46]], 4),
  ];
}
function gate(s, stage) {
  const towers = [tower(stage, false), g('translate(0 192)', tower(stage, true))];
  const hex = (y, r, fill, o) => poly(ngon(32, y, r, 6), fill, o);
  if (stage !== 'breaking') {
    const whole = stage === 'whole';
    const light = s.vgrad(whole ? [[0, C.cyan, 1], [0.3, '#FFF4C2', 1], [0.5, C.white, 1], [0.7, '#FFF4C2', 1], [1, C.cyan, 1]] : [[0, '#2FA9C9', 1], [0.3, '#B9CBD0', 1], [0.7, '#B9CBD0', 1], [1, '#2FA9C9', 1]]);
    return [
      rect(5, 54, 54, 164, light, INK),
      whole && [18, 46].map((x) => line(x, 62, x, 208, C.white, 4)),
      rect(5, 58, 6, 158, C.steelHi, { sw: 2 }), rect(53, 58, 6, 158, C.steelL, { sw: 2 }),
      !whole && [
        crack([[11, 74], [26, 82], [20, 92], [40, 100], [53, 90]], 7),
        crack([[26, 82], [34, 72]], 5),
        crack([[53, 168], [38, 172], [42, 184], [22, 178], [11, 190]], 7),
        crack([[22, 178], [16, 166]], 5),
        poly([[3, 76], [14, 84], [3, 94]], C.ink, { sw: 0 }),
      ],
      towers,
      poly([[2, 112], [12, 98], [52, 98], [62, 112], [62, 144], [52, 158], [12, 158], [2, 144]], C.steelL, INK),
      poly([[13, 101], [51, 101], [58, 111], [6, 111]], C.white, { sw: 0, op: 0.8 }),
      hex(128, 27, C.armor, INK),
      hex(128, 20, whole ? C.gold : '#D8C15A', { sw: 2 }),
      hex(128, 10, whole ? C.white : '#FFF4C2', { sw: 0 }),
      !whole && crack([[40, 99], [33, 114], [41, 126], [28, 136], [34, 157]], 5),
    ];
  }
  // Sắp vỡ: màn sáng tắt, chỉ còn mảnh nhọn bám mép; lõi gãy đôi; bên trái thủng hẳn.
  return [
    poly([[22, 56], [60, 56], [60, 222], [26, 222], [16, 190], [30, 170], [12, 152], [26, 140], [20, 120], [34, 104], [14, 88], [28, 74]], '#1A1030', INK),
    poly([[60, 58], [60, 104], [50, 84], [42, 92], [38, 58]], '#B9F2FF', { sw: 2.5 }),
    poly([[60, 214], [60, 162], [48, 180], [40, 168], [30, 214]], '#B9F2FF', { sw: 2.5 }),
    poly([[5, 60], [18, 60], [12, 82], [5, 72]], '#8FC6D8', { sw: 2.5 }),
    poly([[5, 214], [18, 214], [9, 184]], '#8FC6D8', { sw: 2.5 }),
    towers,
    poly([[62, 110], [62, 146], [50, 156], [42, 140], [48, 128], [40, 112], [52, 100]], C.steelL, INK),
    // lõi lục giác gãy đôi, hai nửa lệch nhau
    g('translate(3 -5) rotate(9 32 128)', poly([[32, 103], [54, 115], [54, 141], [36, 151], [40, 134], [30, 124]], C.armor, { sw: 2.5 }), poly([[35, 110], [48, 118], [48, 137], [42, 141], [45, 131], [36, 121]], '#F0D060', { sw: 1.5 })),
    g('translate(-4 12) rotate(-16 24 130)', poly([[26, 106], [10, 115], [10, 141], [28, 151], [33, 137], [23, 126]], C.armor, { sw: 2.5 }), poly([[22, 115], [16, 119], [16, 137], [25, 143], [27, 138], [18, 128]], '#F0D060', { sw: 1.5 })),
  ];
}
for (const stage of ['whole', 'cracked', 'breaking']) slice(`gate_${stage}`, 4, (s) => gate(s, stage));

// ---------- Cửa quái: miệng tối, khung sắt đen có gai, ánh tím toả ra đường ----------
slice('door', 3, (s) => {
  s.defs.push(`<linearGradient id="maw"><stop offset="0" stop-color="#07040F"/><stop offset="0.55" stop-color="#241043"/><stop offset="1" stop-color="#8A2BE2" stop-opacity="0"/></linearGradient>`);
  const fang = (y) => poly([[2, y - 13], [25, y], [2, y + 13]], '#3A3358', { sw: 2.5 });
  const jaw = [
    poly([[1, 1], [40, 1], [63, 17], [45, 15], [47, 31], [32, 19], [26, 35], [15, 24], [1, 31]], '#3A3358', INK),
    poly([[4, 4], [38, 4], [48, 11], [6, 11]], '#8A7FB8', { sw: 0 }),
    line(8, 17, 20, 17, '#C07BFF', 4),
  ];
  return [
    rect(0, 8, 64, 176, 'url(#maw)'),
    fang(50), fang(81), fang(111), fang(142),
    [50, 81, 111, 142].map((y) => line(5, y - 7, 15, y - 2, '#8A7FB8', 2)),
    jaw,
    g('translate(0 192) scale(1 -1)', jaw),
  ];
});

// ---------- Quái đang chờ ----------
// Chân quái nằm ở y ≈ 22 của khung (view đặt quái cao hơn tâm ô 10 px), nên đĩa nằm quanh đó; số con ở góc phải dưới.
const disc = (rx, ry, sw) => [poly(ngon(32, 25, rx, 6, 0, ry), C.ink, { sw: sw + 4, op: 0.9 }), poly(ngon(32, 25, rx, 6, 0, ry), '#241043', { sw, stroke: '#C07BFF' })];
one('queue_slot', () => disc(25, 13, 3));
one('queue_slot_boss', () => [
  disc(28, 16, 5),
  poly([[10, 60], [7, 39], [17, 48], [24, 34], [31, 48], [41, 39], [38, 60]], C.gold, INK), // vương miện trước đĩa: chỗ của trùm nhỏ
  line(13, 55, 35, 55, C.white, 2),
]);

// ---------- Ô đứng + huy hiệu vai ----------
const ROLE = {
  shield: { color: '#4FC3FF', art: [poly([[14, 17], [32, 10], [50, 17], [48, 37], [32, 54], [16, 37]], '#4FC3FF', INK), poly([[32, 12], [48, 18.5], [46, 36], [32, 51]], '#1A6FB0', { sw: 0 }), poly([[21, 21], [32, 17], [32, 24], [22, 27]], C.white, { sw: 0, op: 0.9 })] },
  sword: { color: '#C9B6FF', art: [1, -1].map((d) => g(d < 0 ? 'translate(64 0) scale(-1 1)' : '', poly([[9, 8], [19, 11], [44, 38], [38, 44], [11, 19]], C.white, INK), line(13, 12, 39, 40, '#9AA6C8', 2), poly([[33, 46], [46, 33], [50, 37], [37, 50]], '#8E6CFF', { sw: 2.5 }), line(46, 46, 52, 52, C.ink, 9), line(46, 46, 52, 52, '#C9B6FF', 4))) },
  plus: { color: '#5EE06A', art: [poly([[24, 9], [40, 9], [40, 24], [55, 24], [55, 40], [40, 40], [40, 55], [24, 55], [24, 40], [9, 40], [9, 24], [24, 24]], '#5EE06A', INK), poly([[27, 12], [37, 12], [37, 15], [27, 15]], C.white, { sw: 0, op: 0.8 })] },
};
for (const [role, { color, art }] of Object.entries(ROLE)) {
  one(`role_${role}`, () => art);
  // Góc trái trên của bát giác 128×128. Trống: viền xám đứt đoạn, lòng tối. Có bé: viền màu dày + lòng sáng.
  one(`zone_${role}_off`, () => [
    poly([[4, 70], [4, 20], [20, 4], [70, 4], [70, 70]], C.ink, { sw: 0, op: 0.5 }),
    [[[5, 40], [5, 21], [21, 5], [40, 5]], [[5, 70], [5, 56]], [[56, 5], [70, 5]]].map((p) => [polyline(p, C.ink, 8), polyline(p, color, 3.5)]),
  ]);
  one(`zone_${role}_on`, () => [
    poly([[6, 80], [6, 21], [21, 6], [80, 6], [80, 80]], color, { sw: 5 }),
    poly([[17, 80], [17, 27], [27, 17], [80, 17], [80, 80]], '#FFF4C2', { sw: 2, op: 0.9 }),
  ]);
}

// ---------- Mũi chỉ đường: cùng dáng mũi trên đường trong tranh, màu tím nhạt của cửa quái ----------
one('road_arrow', () => poly([[14, 12], [30, 12], [52, 32], [30, 52], [14, 52], [32, 32]], '#E3D4FF', { sw: 4 }));

writeArt('spec/props_hold.json', JSON.stringify({ atlas: 'props_hold', bundle: 'core' }, null, 2) + '\n');
