// IN-38 lô 1 (Docs/design/ICON-REDESIGN.md): 18 icon thay emoji ở Balo, so Chiến lực, NPC. Dom (DES-1), K-251227-129.
// Gọi từ icons_ui.mjs → cùng atlas icons_ui (bundle core), 64×64, viền mực #14122B 3.5–4, khối 2 tông + vệt sáng, quầng màu nhóm.
// Dáng góc cạnh kiểu giáp/robot (vát góc, lục giác, đinh tán) — KHÔNG tròn mềm dễ thương. Chỉ thêm khung mới; khung cũ giữ nguyên.
import { C, circle, g, line, ngon, path, poly, polyline, rect, star } from './lib.mjs';

const GOLD_D = '#B88400';
const GOLD_L = '#FFF4C2';
const ORANGE_D = '#B84A00';
const LIME_D = '#4E9E12';
const BLUE = '#2F6BFF';
const BLUE_D = '#1E48B8';
const RED = '#FF4D5E';
const RED_D = '#B3203A';
const VIO = '#B98CFF';
const VIO_D = '#6B3FC4';
const PAPER = '#E9EEF8';

/** Khối có viền mực: vẽ mặt sáng, phủ mặt tối, vẽ lại viền. */
const block = (pts, fill, dark, darkPts, sw = 4) => [poly(pts, fill, { sw }), poly(darkPts, dark, { sw: 0 }), poly(pts, 'none', { sw })];
/** Mũi tên dày vát (chỉ lên) tại tâm x, từ y0 tới y1. */
const fatArrow = (cx, y0, y1, w, fill, dark) => {
  const h = y1 - y0;
  const P = [[cx, y0], [cx + w, y0 + h * 0.45], [cx + w * 0.42, y0 + h * 0.45], [cx + w * 0.42, y1], [cx - w * 0.42, y1], [cx - w * 0.42, y0 + h * 0.45], [cx - w, y0 + h * 0.45]];
  return block(P, fill, dark, [[cx, y0], [cx + w, y0 + h * 0.45], [cx + w * 0.42, y0 + h * 0.45], [cx + w * 0.42, y1], [cx, y1]]);
};

export function addUiLot1(icon) {
  // ================================================================ THANH CÔNG CỤ BALO
  // Sắp xếp (🕒↓): 3 thanh giáp dài→ngắn xếp bậc + mũi tên cyan chỉ xuống bên phải.
  icon('tb_sort', (s) => {
    s.add(s.glow(32, 32, 30, C.cyan, 0.35));
    for (const [y, w] of [[10, 34], [26, 26], [42, 18]]) {
      s.add(...block([[6, y], [6 + w, y], [10 + w, y + 6], [6 + w, y + 12], [6, y + 12]], C.steelHi, C.steelL, [[6, y + 6], [10 + w, y + 6], [6 + w, y + 12], [6, y + 12]], 3.5));
    }
    s.add(g('rotate(180 50 32)', ...fatArrow(50, 8, 56, 11, C.cyan, '#1597B8')));
  });
  // Bán nhanh (💰): túi vàng giáp có dấu tia chớp (nhanh) + 2 đồng xu bay.
  icon('tb_quicksell', (s) => {
    s.add(s.glow(32, 36, 30, C.gold, 0.4));
    const bag = [[20, 20], [44, 20], [54, 34], [54, 52], [48, 58], [16, 58], [10, 52], [10, 34]];
    s.add(...block(bag, C.gold, GOLD_D, [[32, 20], [44, 20], [54, 34], [54, 52], [48, 58], [32, 58]]));
    s.add(...block([[22, 8], [42, 8], [38, 20], [26, 20]], C.gold, GOLD_D, [[32, 8], [42, 8], [38, 20], [32, 20]], 3.5));
    s.add(rect(20, 18, 24, 5, C.orange, { sw: 3 }));
    s.add(poly([[34, 26], [24, 42], [31, 42], [28, 54], [40, 36], [33, 36]], C.white, { sw: 2.5 }));
    s.add(circle(56, 14, 6, C.gold, { sw: 3 }), poly(ngon(56, 14, 3, 6), GOLD_L, { sw: 0 }));
    s.add(line(14, 30, 18, 25, C.white, 2, { op: 0.8 }));
  });
  // Tự mặc đồ (🧥✨): giáp ngực robot + mũi tên vòng lime (tự động) + sao sáng.
  icon('tb_autoequip', (s) => {
    s.add(s.glow(30, 34, 30, C.lime, 0.35));
    const ch = [[10, 16], [20, 10], [26, 16], [34, 16], [40, 10], [50, 16], [50, 34], [42, 36], [42, 56], [18, 56], [18, 36], [10, 34]];
    s.add(...block(ch, BLUE, BLUE_D, [[30, 16], [34, 16], [40, 10], [50, 16], [50, 34], [42, 36], [42, 56], [30, 56]]));
    s.add(poly(ngon(30, 32, 6, 6), C.cyan, { sw: 2.5 }), circle(30, 32, 2, C.white));
    s.add(path('M40 60 A16 16 0 0 0 60 44', 'none', { sw: 9, stroke: C.ink }), path('M40 60 A16 16 0 0 0 60 44', 'none', { sw: 4.5, stroke: C.lime }));
    s.add(poly([[54, 42], [63, 36], [63, 50]], C.lime, { sw: 2.5 }));
    s.add(poly(star(54, 10, 8, 2.6, 4), C.gold, { sw: 1.8 }));
  });

  // ================================================================ SO CHIẾN LỰC + CHIẾN LỰC
  // Mạnh hơn (↑): mũi tên lime vát. Yếu hơn (↓): mũi tên cam-đỏ. Bằng (=): 2 thanh thép.
  icon('cmp_up', (s) => {
    s.add(s.glow(32, 32, 30, C.lime, 0.4));
    s.add(...fatArrow(32, 4, 60, 26, C.lime, LIME_D));
    s.add(line(22, 26, 30, 12, C.white, 2.5, { op: 0.8 }));
  });
  icon('cmp_down', (s) => {
    s.add(s.glow(32, 32, 30, RED, 0.35));
    s.add(g('rotate(180 32 32)', ...fatArrow(32, 4, 60, 26, RED, RED_D)));
  });
  icon('cmp_same', (s) => {
    s.add(s.glow(32, 32, 30, C.steelHi, 0.25));
    for (const y of [14, 36]) s.add(...block([[6, y], [54, y], [58, y + 7], [54, y + 14], [6, y + 14], [10, y + 7]], C.steelHi, C.steelL, [[10, y + 7], [58, y + 7], [54, y + 14], [6, y + 14]], 3.5));
  });
  // Chiến lực (⚡): tia sét vàng đặc trên lõi lục giác cam (lò phản ứng).
  icon('stat_power', (s) => {
    s.add(s.glow(32, 32, 30, C.gold, 0.45));
    s.add(poly(ngon(32, 32, 27, 6), C.armor, { sw: 4 }), poly(ngon(32, 32, 21, 6), 'none', { sw: 2.5, stroke: C.orange }));
    const B = [[36, 6], [16, 36], [29, 36], [24, 58], [48, 26], [35, 26], [42, 6]];
    s.add(...block(B, C.gold, GOLD_D, [[39, 6], [42, 6], [35, 26], [48, 26], [24, 58], [32, 36]], 3.5));
    s.add(line(34, 12, 26, 26, C.white, 2, { op: 0.85 }));
  });

  // ================================================================ NHÓM BALO
  // Trang bị (⚔️): kiếm + khiên lục giác chồng chéo.
  icon('bag_gear', (s) => {
    s.add(s.glow(32, 32, 30, C.cyan, 0.35));
    const sh = ngon(24, 30, 19, 6);
    s.add(poly(sh, BLUE, { sw: 4 }), poly(sh.slice(0, 4).concat([[24, 30]]), BLUE_D, { sw: 0 }), poly(sh, 'none', { sw: 4 }));
    s.add(poly(ngon(24, 30, 7, 6), C.cyan, { sw: 2.5 }), circle(24, 30, 2.2, C.white));
    s.add(g('rotate(45 36 34)',
      poly([[31, 8], [36, 0], [41, 8], [41, 42], [31, 42]], C.steelHi, { sw: 3.5 }),
      poly([[36, 0], [41, 8], [41, 42], [36, 42]], C.steelL, { sw: 0 }),
      poly([[31, 8], [36, 0], [41, 8], [41, 42], [31, 42]], 'none', { sw: 3.5 }),
      line(34, 8, 34, 40, C.white, 1.8),
      rect(24, 42, 24, 6, C.gold, { sw: 3 }),
      rect(33, 48, 6, 12, C.wood, { sw: 2.5 }),
      poly(ngon(36, 63, 4, 6), C.gold, { sw: 2 }),
    ));
  });
  // Vật phẩm dùng (🧪): bình máu giáp — thân lục giác đỏ, nắp thép, chữ thập trắng (khớp bình máu thật).
  icon('bag_potion', (s) => {
    s.add(s.glow(32, 36, 30, RED, 0.38));
    s.add(...block([[24, 4], [40, 4], [40, 14], [24, 14]], C.steelL, C.steel, [[32, 4], [40, 4], [40, 14], [32, 14]], 3.5));
    const body = [[22, 14], [42, 14], [42, 20], [54, 30], [54, 54], [46, 60], [18, 60], [10, 54], [10, 30], [22, 20]];
    s.add(...block(body, RED, RED_D, [[32, 14], [42, 14], [42, 20], [54, 30], [54, 54], [46, 60], [32, 60]]));
    s.add(rect(27, 32, 10, 22, C.white, { sw: 2.5 }), rect(21, 38, 22, 10, C.white, { sw: 2.5 }), rect(28, 33, 8, 20, C.white), rect(22, 39, 20, 8, C.white));
    s.add(line(15, 32, 15, 46, '#FF9AA5', 2.5));
  });
  // Sách kỹ năng (📖): sách bìa giáp đóng, góc kim loại, ngọc chiêu cyan giữa bìa.
  icon('bag_book', (s) => {
    s.add(s.glow(32, 32, 30, VIO, 0.4));
    s.add(rect(14, 8, 40, 50, PAPER, { sw: 3.5 }));
    s.add(...block([[8, 6], [48, 6], [52, 10], [52, 54], [48, 58], [8, 58]], VIO, VIO_D, [[30, 6], [48, 6], [52, 10], [52, 54], [48, 58], [30, 58]]));
    s.add(rect(8, 6, 8, 52, VIO_D, { sw: 3 }));
    for (const [x, y] of [[44, 10], [44, 50]]) s.add(poly([[x, y - 2], [x + 6, y - 2], [x + 6, y + 4]], C.steelHi, { sw: 1.8 }));
    s.add(poly(ngon(33, 32, 10, 6), C.cyan, { sw: 3 }), poly(star(33, 32, 6, 2.2, 4), C.white, { sw: 0 }));
  });
  // Nguyên liệu (🪵): 2 thanh thép + mảnh pha lê buộc dây — kho vật liệu chế tạo, không dùng khúc gỗ hoạt hình.
  icon('bag_material', (s) => {
    s.add(s.glow(32, 36, 30, C.orange, 0.32));
    for (const y of [36, 46]) s.add(...block([[4, y], [46, y], [52, y + 5], [46, y + 10], [4, y + 10], [8, y + 5]], C.steelL, C.steel, [[8, y + 5], [52, y + 5], [46, y + 10], [4, y + 10]], 3.5));
    s.add(...block([[44, 8], [58, 22], [52, 46], [38, 46], [32, 22]], C.cyan, '#1597B8', [[44, 8], [58, 22], [52, 46], [45, 46]], 3.5));
    s.add(line(40, 22, 44, 14, C.white, 2));
  });
  // Đã khoá / Ưa thích (⭐): ngôi sao vát 5 cánh vàng trong vòng thép (huy hiệu).
  icon('bag_favorite', (s) => {
    s.add(s.glow(32, 32, 30, C.gold, 0.45));
    s.add(poly(ngon(32, 32, 27, 8, -90 + 22.5), C.steel, { sw: 4 }));
    const st = star(32, 34, 21, 9, 5);
    s.add(poly(st, C.gold, { sw: 3.5 }), poly([[32, 34], ...st.slice(0, 6)], GOLD_D, { sw: 0, op: 0.55 }), poly(st, 'none', { sw: 3.5 }));
    s.add(line(26, 22, 30, 16, C.white, 2.2));
  });
  // Lịch sử bán (🧾): bảng dữ liệu kẹp giáp — 3 dòng + đồng xu, mũi tên ra (đã bán). Không có chữ.
  icon('bag_history', (s) => {
    s.add(s.glow(32, 32, 30, C.cyan, 0.3));
    s.add(...block([[10, 8], [46, 8], [50, 12], [50, 58], [10, 58]], C.armor, '#1A2036', [[30, 8], [46, 8], [50, 12], [50, 58], [30, 58]]));
    s.add(rect(20, 4, 20, 9, C.steelL, { sw: 3 }));
    for (const y of [22, 32, 42]) s.add(circle(18, y + 2, 2.5, C.gold, { sw: 1.5 }), rect(24, y, 18, 4, C.cyan, { sw: 0, op: 0.9 }));
    s.add(...block([[38, 44], [52, 44], [52, 38], [62, 49], [52, 60], [52, 54], [38, 54]], C.lime, LIME_D, [[38, 49], [62, 49], [52, 60], [52, 54], [38, 54]], 3));
  });
  // Túi vàng (💰): túi giáp vàng thắt dây cam, đồng xu lục giác nổi trên thân.
  icon('cur_goldbag', (s) => {
    s.add(s.glow(32, 36, 30, C.gold, 0.42));
    const bag = [[22, 20], [42, 20], [54, 34], [54, 52], [48, 58], [16, 58], [10, 52], [10, 34]];
    s.add(...block(bag, C.gold, GOLD_D, [[32, 20], [42, 20], [54, 34], [54, 52], [48, 58], [32, 58]]));
    s.add(...block([[20, 6], [30, 12], [34, 12], [44, 6], [40, 20], [24, 20]], C.gold, GOLD_D, [[32, 12], [34, 12], [44, 6], [40, 20], [32, 20]], 3.5));
    s.add(rect(20, 18, 24, 5, C.orange, { sw: 3 }));
    s.add(circle(32, 40, 10, C.gold, { sw: 3 }), poly(ngon(32, 40, 6, 6), GOLD_L, { sw: 2 }));
    s.add(line(15, 32, 19, 27, C.white, 2, { op: 0.8 }));
  });

  // ================================================================ CHỨC NĂNG NPC (làng, bản đồ nhỏ)
  // Khung chung: khiên lục giác tối viền màu chức năng → nhìn ra "đây là NPC", phân biệt bằng hình giữa.
  const plate = (s, accent) => {
    s.add(s.glow(32, 32, 30, accent, 0.38));
    s.add(poly(ngon(32, 32, 29, 6), C.armor, { sw: 4 }), poly(ngon(32, 32, 24, 6), 'none', { sw: 2.5, stroke: accent }));
  };
  // Cửa hàng (🛒): xe đẩy hàng giáp có thùng hàng vàng.
  icon('npc_shop', (s) => {
    plate(s, C.gold);
    s.add(polyline([[10, 18], [17, 18], [22, 40], [46, 40]], C.ink, 7), polyline([[10, 18], [17, 18], [22, 40], [46, 40]], C.steelHi, 3));
    s.add(...block([[19, 22], [50, 22], [46, 36], [22, 36]], C.gold, GOLD_D, [[34, 22], [50, 22], [46, 36], [34, 36]], 3));
    s.add(line(34, 23, 34, 35, C.ink, 2));
    for (const x of [25, 43]) s.add(circle(x, 48, 4.5, C.steel, { sw: 3 }), circle(x, 48, 1.5, C.cyan));
  });
  // Nhiệm vụ (❗): chấm than vát dày vàng-cam.
  icon('npc_quest', (s) => {
    plate(s, C.orange);
    s.add(...block([[26, 10], [38, 10], [36, 38], [28, 38]], C.gold, GOLD_D, [[32, 10], [38, 10], [36, 38], [32, 38]], 3.5));
    s.add(...block([[27, 44], [37, 44], [37, 54], [27, 54]], C.gold, GOLD_D, [[32, 44], [37, 44], [37, 54], [32, 54]], 3.5));
  });
  // Trò chuyện (😊): bóng thoại vát cyan với 3 chấm — nói chuyện, không mặt cười.
  icon('npc_talk', (s) => {
    plate(s, C.cyan);
    const b = [[12, 16], [52, 16], [52, 40], [30, 40], [20, 50], [22, 40], [12, 40]];
    s.add(...block(b, C.steelHi, C.steelL, [[32, 16], [52, 16], [52, 40], [32, 40]], 3.5));
    for (const x of [22, 32, 42]) s.add(rect(x - 3, 25, 6, 6, BLUE, { sw: 1.5 }));
  });
  // Thợ rèn (🔨): búa rèn chéo trên đe nhỏ, tia lửa.
  icon('npc_smith', (s) => {
    plate(s, C.orange);
    s.add(...block([[14, 42], [46, 42], [52, 38], [52, 46], [42, 50], [22, 50], [14, 46]], C.steel, '#454D62', [[30, 46], [52, 46], [42, 50], [22, 50]], 3));
    s.add(line(42, 38, 24, 20, C.ink, 7), line(42, 38, 24, 20, C.wood, 3.5));
    s.add(g('rotate(-45 22 18)', rect(12, 11, 20, 14, C.steelL, { sw: 3 }), rect(12, 11, 20, 4, C.steelHi), rect(12, 11, 20, 14, 'none', { sw: 3 })));
    s.add(poly(star(44, 34, 5, 1.8, 4), C.gold, { sw: 1.2 }), line(50, 30, 54, 26, C.orange, 2.5));
  });
}
