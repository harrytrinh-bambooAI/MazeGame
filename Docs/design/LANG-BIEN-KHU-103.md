Phiên bản: v1.01 · 2027-01-02

# Design spec — Làng: lối sáng, thảm, biển khu · #60 (1.0.3)
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-260101-298 · (Designer) Heather (DES-2).
- Mục tiêu: bé chưa biết đọc nhìn màu và hình là biết khu nào làm gì, và đi theo lối sáng tới đúng cổng.
- Nguồn: `US-103-GON-MAT.md` v1.01 mục 5; PD-1129; `UX-REVIEW-093.md` UX-13; `npcs.json`, `regions.json`, `sim/village.ts`, `classPad.ts` ở `wip/103-next` @ `0b503959`.
- Xong khi: dựng đúng ảnh mẫu `.claude/boards/K-298/60-*`; ca TC-103G-60-2-1 đối chiếu bảng ở mục 5.
- Ngoài phạm vi: đổi ô tường, ô đi, chỗ đứng NPC, cổng; ngày đêm; hình NPC.

**v1.01:** sàn, biểu tượng giữa làng và năm lối nay theo `LANG-NEN-5-VUNG-103.md`. Chỗ bị thay ở tệp này: màn V1 Lối sáng (một lối → năm lối), bảng điểm gấp, ô biển Đổi Nghề, màu lòng thảm. Khu, biển, màu khu và nhãn NPC giữ nguyên.

**Khi lệch nhau:** spec này thắng ảnh mẫu. Ảnh ghép từ hình thật của game bằng công cụ vẽ, chưa phải ảnh chụp game. US giao Designer lập danh sách khu: 12 khu, phủ đủ 15 NPC có chỗ đứng và Bệ Đổi Nghề.

## 1. Yêu cầu → màn
| Yêu cầu | Màn | Ghi chú |
|---|---|---|
| AC-103G-60-1 lối sáng tới cổng của mục tiêu | V1 Lối sáng | |
| AC-103G-60-2 thảm và biển mỗi khu | V2 Khu | Hình đã xuất sẵn: atlas `props_village` |
| AC-103G-60-3 nhãn NPC né HUD | V3 Nhãn NPC | |
| AC-103G-60-4 giảm chuyển động | V1 Lối sáng | Thảm, biển vốn đứng yên |
| AC-103G-60-5 va chạm không đổi | không UI: chỉ vẽ ở `LevelView`, không thêm vào `sim/village.ts` | |
| AC-103G-60-6 mỗi máy một lối | V1 Lối sáng | |

## 2. Luồng
| Luồng | Các bước | Nhánh lỗi / quay lại |
|---|---|---|
| Đi tới cổng | Vào Làng → lối sáng hiện theo cổng của mục tiêu → bé đi theo → cổng | Mục tiêu không trỏ cổng, hoặc cổng đó chưa mở: không vẽ lối |
| Mục tiêu đổi khi đang ở Làng | Lối cũ tắt, lối mới hiện ngay (không hiệu ứng) | Mục tiêu mất: lối tắt |
| Tìm một dịch vụ | Nhìn biển → tới thảm cùng màu → nói chuyện như cũ | NPC chưa có mặt (vùng chưa mở): khu đó không có thảm, không có biển |

## 3. Token dùng trong spec
| Token | Giá trị | Nguồn |
|---|---|---|
| `color/khu` | mỗi khu một màu, bảng mục 5 | năm vùng = `gateColor` trong `regions.json` |
| `color/ink` | #14122B | `--bg` |
| `color/path-in` | 42 % màu cổng + 58 % #1B2040 | |
| `size/path` | rộng 44 (viền mực), 38 (màu cổng), 31 (lòng) | đơn vị thế giới, 1 ô = 64 |
| `size/sign` | 80×112 | khoảng 52×73 px ở 667 |
| `size/arrow` | `props_hold/road_arrow` × 0,62, cách nhau 96 | dùng lại |
| `time/arrow` | chạy 96 đơn vị mỗi giây | chậm và đều, không thúc bé |

## 4. Cặp màu chữ / nền
| Cặp | Chữ / icon | Nền | Cỡ |
|---|---|---|---|
| Nhãn NPC (viền mực đang có) | #FFFFFF | #14122B | thường |

## 5. Màn → component → token → hành vi → trạng thái
| Khu | Khung biển | Hình | Màu thảm | Ô chân biển | Thảm (x, y, rộng, cao) | NPC trong khu |
|---|---|---|---|---|---|---|
| Cửa hàng | `sign_shop` | xe đẩy, lấy từ `npc_shop` | #FF9A3C | 6,4 | 6, 4, 4, 2 | Cô Bông (8,4) |
| Xưởng | `sign_craft` | búa và đe, lấy từ `npc_smith` | #FF5A5A | 20,4 | 17, 4, 4, 2 | Bác Mộc (18,4) |
| Nhiệm vụ | `sign_board` | dấu «!», lấy từ `npc_quest` | #F4F1E8 | 11,4 | 11, 4, 4, 2 | Bác Lâm (13,4) |
| Hướng dẫn | `sign_help` | sách sáng, lấy từ `help` | #7FE0C2 | 6,13 | 6, 13, 4, 2 | Kỹ sư Lan (8,13) |
| Tự bán | `sign_bag` | túi vàng có tia, lấy từ `tb_quicksell` | #8FA8FF | 3,9 | 3, 9, 4, 2 | Robot Bin (5,9) |
| Bệ Đồng Hành | `sign_pet` | vuốt pha lê, lấy từ `pet` | #C08BFF | 20,12 | 19, 12, 2, 3 | Bệ Đồng Hành (20,14) |
| Bệ Đổi Nghề | `sign_class` | mặt nạ và vòng đổi, lấy từ `switch_player` | #3E8BFF | 18,12 | 15, 12, 3, 2 | Bệ Đổi Nghề (16,12) |
| Rừng Đom Đóm | `sign_forest` | cây hai tầng, **vẽ mới** | #9BFF3C | 7,2 | 7, 2, 5, 2 | Gấu Rêu (10,2) |
| Mỏ Pha Lê | `sign_crystal_mine` | cụm tinh thể, **vẽ mới** | #2DE2FF | 19,8 | 19, 6, 5, 4 | Cua Xe Khoan (22,6), Thợ mỏ Đá (22,9) |
| Đầm Lầy Sương | `sign_mist_swamp` | nấm thép, **vẽ mới** | #FF6FB5 | 23,13 | 16, 15, 3, 2 và 22, 13, 4, 4 | Bà Sậy (17,16), Miên (23,16), Nấm Lò Phản Ứng (25,15) |
| Thành Cổ Bánh Răng | `sign_gear_citadel` | bánh răng, **vẽ mới** | #D08A4E | 3,16 | 3, 15, 8, 2 | Ốc Vít (9,16), Hiệp Sĩ Máy (5,16) |
| Lâu Đài Nhật Nguyệt | `sign_sun_moon_castle` | nửa mặt trời, trăng khuyết, **vẽ mới** | #FFD23F | 1,6 | 1, 5, 4, 2 | Người Giữ Lối (3,5) |

Mọi số là ô (1 ô = 64). Chân biển đặt ở **giữa cạnh dưới** của ô, tức `x = tx·64 + 32`, `y = ty·64 + 64`, gốc hình (0,5; 1).

Điểm gấp của năm lối: bảng ở mục 5.3 của `LANG-NEN-5-VUNG-103.md` (v1.01 bỏ bảng cũ ở đây để không có hai nguồn).

Điểm gấp là tâm ô. Lối nối các điểm bằng đoạn thẳng, góc bo tròn.

| Màn | Component | Token | Hành vi | Trạng thái | Role / accessible name | Nguồn / lý do |
|---|---|---|---|---|---|---|
| V1 Lối sáng | Dải sáng, vẽ bằng `Graphics` ba lớp chồng | `size/path`, `color/path-in` | Độ sâu 12 (trên tường, dưới vật trên sàn). Dựng một lần khi cổng đổi | Có lối, không lối | N/A: hình trang trí; câu mục tiêu đã có ở khung mục tiêu | Viền neon + lòng tối thì thấy rõ cả trên thảm |
| V1 Lối sáng | Mũi tên `props_hold/road_arrow` | `size/arrow`, `time/arrow` | Trượt dọc lối, hết đường thì quay về đầu, xoay theo đoạn. Giảm chuyển động: đứng yên, mũi đầu cách điểm đầu 54 | Chạy, đứng yên | N/A: hình trang trí | AC-103G-60-1, 60-4 |
| V2 Khu | Thảm ghép từ `rug_corner`, `rug_edge`, `rug_mid` | `color/khu` | Độ sâu 11, alpha 0,7, `setTint` màu khu. Góc gốc là trái trên, cạnh gốc là cạnh trên; xoay 90° theo chiều kim đồng hồ cho các phía sau | Có khu, không có khu | N/A: hình trang trí | Không đè lên vùng đi; đồ trang trí sàn rải ngẫu nhiên vẫn vẽ trên thảm |
| V2 Khu | Biển `sign_<khu>` | `size/sign` | Độ sâu `DEPTH.actors + y chân − 4` để bé đi trước che biển, đi sau bị biển che. Không chặn đường, không bấm được | Như thảm | N/A: nhãn NPC đã mang tên khu | AC-103G-60-2. Một khung một hình nên Dev không phải ghép |
| V3 Nhãn NPC | Nhãn tên đang có | N/A: giữ màu, cỡ | Mỗi 0,2 s đo hộp nhãn trên màn với các khung HUD và nút: (1) chỗ trên đầu không chạm khung nào thì ở trên đầu; (2) có chạm thì xuống dưới chân, `y + 46`; (3) dưới chân cũng chạm thì ẩn nhãn. Về lại trên đầu khi đã trống thêm 12 px để không nhấp nháy. Đổi chỗ ngay, không trượt | Trên đầu, dưới chân, ẩn | N/A: chữ trên canvas như đang có | AC-103G-60-3. Áp cho NPC và Bệ; nhãn cổng giữ nguyên |

**Khung phải né:** khung nhân vật, hàng đồng đội hoặc lưới 6 chân dung, bản đồ nhỏ, khung mục tiêu, `TouchControls.buttonRects()`, vòng cần ảo.

**Khu theo bé:** khu hiện khi có ít nhất một NPC của khu trong `w.npcs`. Đầm Lầy có hai mảnh thảm: mảnh (16,15) đi với Bà Sậy, mảnh (22,13) và biển hiện khi có bất kỳ NPC nào của vùng.

**2–6 bé:** lối vẽ theo mục tiêu của bé trên máy đó, không gửi mạng. Thảm và biển theo NPC đang có mặt trong Làng chung.

**667 và 932:** cùng toạ độ thế giới, không có số riêng theo cỡ.

## 6. Ma trận data × UI
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Lối sáng | Một lối | Mục tiêu không trỏ cổng: không vẽ | Mục tiêu đổi: vẽ lại | N/A: năm lối cố định | N/A: như Vắng | N/A: dữ liệu trong máy | Thiếu hình mũi: chỉ còn dải | Cổng chưa mở: không vẽ |
| Khu | Thảm + biển | NPC chưa có mặt: không vẽ | N/A: NPC không rời Làng trong lượt | N/A: không chữ | N/A: như Vắng | N/A: atlas tải cùng bộ lõi | Thiếu `props_village`: bỏ qua, Làng như cũ | N/A: không có quyền |
| Nhãn NPC | Trên đầu hoặc dưới chân | Không có tên: không nhãn | N/A: tên cố định | «Nấm Lò Phản Ứng · Trạm lọc» sát mép phải: như đang có | N/A: như Vắng | N/A: dữ liệu trong máy | N/A: không tải | N/A: không có quyền |

## 7. Hình đã xuất
Atlas `props_village` (bundle `core`, kiểu tile như `props_hold`): 15 khung, một trang, @1x 44 KB, @2x 79 KB. Nguồn `art/src/props_village.mjs`. Dựng lại: `node art/src/props_village.mjs && npm run assets -- --only props_village`. Chưa chỗ nào trong mã gọi tới.

## 8. DQ mở
| DQ | Màn | Câu hỏi | Mặc định đề xuất | Ai chốt | Trạng thái |
|---|---|---|---|---|---|
| DQ-1 | V1 | «Mục tiêu đang trỏ cổng nào» lấy ở đâu? Mã Làng đang ghi cứng cổng Rừng (`world.mainObjective`, `hudGoals` «🌲 ⬆️») | Dùng `app.storyHint().region`; không có vùng thì không vẽ. Khung mục tiêu còn ghi Rừng sẽ lệch với lối khi mục tiêu ở vùng khác: cần sửa cùng lúc hay để thẻ riêng | PO (Mia) | TẠM |
| DQ-2 | V3 | Ẩn nhãn khi cả hai chỗ đều bị che có được không? AC chỉ nói đặt xuống chân | Ẩn. Đã thử 332 ô đứng ở mỗi cỡ: bé đứng trong 1,6 ô quanh NPC thì nhãn không bao giờ bị ẩn | PO (Mia) | TẠM |
| DQ-3 | V2 | Cua Xe Khoan và Nấm Lò Phản Ứng chưa có hình NPC riêng (đang hiện hình tạm) | Không làm trong thẻ này; biển khu đã nói đúng vùng | PO (Mia) | TẠM |

## 9. Căn cứ quyết định
Đã đọc US, PD, mã Làng, và dựng lại cả Làng từ hình thật. Máy soát vị trí: 12 khu, **0 lỗi** (thảm không phủ tường, không chồng nhau; tấm biển không chạm nhãn hay biển khác; lối không qua tường, NPC, chân biển). Hình dịch vụ lấy từ icon đang dùng ở bản đồ nhỏ và Balo để bé gặp lại đúng hình; năm vùng chưa có hình nên vẽ mới. Phương án khác: biển treo trên đầu NPC; bỏ vì cao 3 ô, che NPC hàng trên. Khung game thật có thể lệch do máy quay trượt theo bé; chưa chạy trong trình duyệt. Tin cậy: khá (80 %).

## Lịch sử
- v1.01 · 2027-01-02 · (Designer) Heather · lối, sàn, giữa làng chuyển sang `LANG-NEN-5-VUNG-103.md`; biển Đổi Nghề xuống ô (18,12); lòng thảm đậm hơn (#3A3E50) cho NPC rõ; K-260101-324.
- v1.00 · 2027-01-02 · (Designer) Heather · bản đầu, K-260101-298.
