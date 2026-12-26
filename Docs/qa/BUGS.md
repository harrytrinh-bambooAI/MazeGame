# BUGS · bảng gộp P6A + P6B (Hộ vệ, Xạ thủ, Pháp sư, điều khiển + LAN + đua)
Phiên bản: v1.32 · 2026-12-26 · Sven (FE-4) BUG-041-08 (phần rớt > 150 s), BUG-041-16 Đã sửa, chờ verify; Helen (QT-1) mục 14 TC-041 đợt 3 (verify BUG-041-05..10, 13, 14; +BUG-041-16, -17; BUG-041-10 mở lại); Helen (QT-1) mục 14 BUG-041-05..15 (TC-041 đợt 2) + cập nhật BUG-041-01..04; Helen (QT-1) mục 13 BUG-041-01..04 (TC-041 đợt 1); Hank (FE-2) BUG-VID-02 Đã sửa, chờ QA; Ben (TL-1) BUG-VID-02 (video vùng); Jarvis BUG-L2-01/02 Đã sửa; Mia (PO-1) BUG-A-08 Hoãn (PD-470); Anna (QT-2) BUG-A-08; June (QT-4) BUG-H-02; Sven (FE-4) fix/m4-qa-gaps; Anna (QT-2); gộp Ben (TL-1); S4-b/S4-c, BUG-L6-01 Mason (FE-3); Will (FE-1); BUG-S4C-01, BUG-ESC-01 Hank (FE-2); S5-a/S5-c Sven (FE-4)

Gộp từ 4 tệp gốc (không sửa tệp gốc), đọc ở phiên bản: `bugs/Helen.md` v1.01 (Hộ vệ), `bugs/Anna.md` v1.01 (Xạ thủ), `bugs/Tiara.md` v1.01 (Pháp sư), `bugs/June.md` v1.00 (điều khiển + LAN + đua). Tổng **25 mã**; 5 nhóm trùng (cùng một lỗi báo nhiều lần) nên còn **18 lỗi riêng biệt**. Không có lỗi mức chặn (Critical/High). Quy đổi mức gốc: "nên sửa" = **Medium**, "nhỏ" = **Low**. Ảnh và số đo chi tiết nằm trong tệp gốc (cột "Tệp gốc"). Nếu tệp gốc có mã mới sau ngày này, chạy lại đối chiếu (mục 3).

## 1. Bảng tổng
| Mã gốc | Mức | Tái hiện ở nghề | Trùng / liên quan | Màn | Tóm tắt | TC | Gợi ý PIC | Tệp gốc | Trạng thái (theo PD) |
|---|---|---|---|---|---|---|---|---|---|
| BUG-A-01 | Low | Xạ thủ, Pháp sư | N1: T-01, T-07 | Thành Cổ, Lâu Đài | Bot tự chơi kẹt giữa map (chưa chắc lỗi game: có thể bot không giải cơ chế phòng xoay/đĩa) | (chạy map đầy đủ) | Dev (xác nhận map giải được bằng tay) | Anna | Mở (bot, chưa có PD) |
| BUG-A-02 | Medium | Xạ thủ; Pháp sư khi bật god | N2: T-03 | Boss Đầm (+ Thành, Lâu Đài) | Boss hồi đầy máu, bé bị đưa về điểm đầu giữa trận dù bật god | (boss, không có TC Thủ công) | Dev (quy tắc reset); PO xác nhận | Anna | Đóng · là thiết kế (PD-404) |
| BUG-A-03 | Medium | Xạ thủ, Pháp sư (Hộ vệ chưa ghi) |  | Rừng, Mỏ, Thành Cổ, Lâu Đài | Quái báo trước tấn công ngay lúc tải màn (5–6 ô cách bé), không có khoảng đệm đầu màn | (vào màn) | PO (khoảng đệm bao lâu) rồi Dev | Anna | Đã biết · Won't fix (PD-411, Harry 13/12) |
| BUG-A-04 | Low | Xạ thủ, Pháp sư | N3: T-04 | Lâu Đài | Kim cương vàng khảm mỗi ô (~43 px), không phải mỗi 3 ô | TC-M4CASTLE-01-1 | Designer (xác nhận kỳ vọng; nếu "mỗi ô" đúng thì sửa TC/AC) | Anna | Mở → Dev F1 (PD-405, Low, không chặn 0.4.0; giữ TC-M4CASTLE-01-1) |
| BUG-A-05 | Low | Xạ thủ, Pháp sư (2 điểm mẫu) |  | Thành Cổ | Vạch dẫn chủ yếu cam/vàng, chưa thấy đỏ/lime | TC-M4GEAR-01-2 | Designer | Anna | Mở (chưa có PD) |
| BUG-A-06 | Low | Xạ thủ, Pháp sư, Hộ vệ | N4: H-03 (liên quan J-04) | Mỏ, Đầm, Thành, Lâu Đài | Khung "MỤC TIÊU" y hệt mọi vùng: "Tìm chìa khóa hình lá…" | (HUD mục tiêu) | Designer / PO (chữ theo vùng có chủ ý không) | Anna | Đang sửa · Hank F1 · fix/f1-test-bugs |
| BUG-A-07 | Low | Xạ thủ, Hộ vệ, Pháp sư | N5: H-04, T-05 | Mỏ Pha Lê | trace-check báo giả "lấn tường" khi bé đi qua cửa pha lê đã mở (dump ghi `#`, không có sự kiện mở) | (công cụ trace-check) | Dev (Will FE-1: ghi sự kiện ô động hoặc checker bỏ qua `cdoor`) | Anna | Đang sửa · Will F2 (công cụ test) |
| BUG-A-08 | Medium | Hộ vệ, Xạ thủ, Pháp sư (mô phỏng, không phụ thuộc nghề) |  | Điểm an toàn (Làng, mọi vùng) | Sim chưa có ranh giới vùng bảo vệ: quái ngoài vẫn đánh trúng bé đứng trong điểm an toàn, bé vẫn đánh xuyên ra | TC-VIL-04-2 (safeNight.test.ts it.fails) | Dev (thêm ranh giới) / PO (chốt có làm 0.4.0) | Anna | Hoãn – bản sau (PD-470): sửa đổi 2 golden Rừng đóng băng, cần Harry mở khoá; AC-VIL-04-2 đã viết lại theo hành vi thật |
| BUG-H-01 | Medium | Hộ vệ |  | Mỏ, Đầm, Thành Cổ, Lâu Đài | Khiên không giảm sát thương đòn vòng/AoE (81→81, 179→179…) trong khi đòn trực diện giảm ×0,5 | TC-CLASS-06-1 | PO/BA (có phải ngoại lệ không) rồi Dev | Helen | Đóng · ngoại lệ có chủ ý (PD-401) |
| BUG-H-02 | Low | Hộ vệ |  | Mỏ, Đầm | Trạm an toàn gần lối ra nhất cách 26 ô (Mỏ), 44 ô (Đầm) | TC-M4MINE-14-2, TC-M4SWAMP-14-2 | QC đã định nghĩa "cửa" = ô exit (TC-M4MINE-14-3, TC-M4SWAMP-14-3); chờ PO chốt PD-457 | Helen | Đóng · PO chốt PD-457 phương án B 14/12 (không phải lỗi game) |
| BUG-H-03 | Low | Hộ vệ, Xạ thủ, Pháp sư | N4: A-06 (liên quan J-04) | Mỏ, Đầm, Thành Cổ, Lâu Đài | Khung "MỤC TIÊU" giống mọi vùng, chữ "hình lá" chỉ hợp Rừng | (HUD mục tiêu) | Designer / PO (gộp với A-06) | Helen | Đang sửa · Hank F1 · fix/f1-test-bugs |
| BUG-H-04 | Medium | Hộ vệ, Xạ thủ, Pháp sư | N5: A-07, T-05 | Mỏ, Đầm, Lâu Đài | trace-check báo giả "lấn tường" 15/52 tệp: ô cơ chế đổi được (cdoor, mrubble, bgap, lstair) bị coi là tường (công cụ test, không phải lỗi game) | TC-CORE-01-1 | Dev (Will FE-1: ghi trạng thái ô động vào dump, phát sự kiện khi cơ chế mở) | Helen | Đang sửa · Will F2 (công cụ test) |
| BUG-H-05 | Low | Hộ vệ |  | Lâu Đài | 1/2 464 đòn cận chiến trúng ở dist 95,7 > reach 90 (hero đang lùi) | TC-CORE-02-1 | Dev (xác nhận có chủ ý không) | Helen | Mở (chưa có PD) |
| BUG-H-06 | Low | Hộ vệ |  | Đầm, Thành Cổ, Lâu Đài | Trace cắt âm thầm ở 400 000 dòng, trace-check vẫn báo ĐẠT | (công cụ trace) | Dev (thêm dòng `truncated` hoặc tăng trần) | Helen | Đang sửa · Will F2 (công cụ test) |
| BUG-H-07 | Low | Hộ vệ |  | Mỏ, Đầm | Báo trước Tinh Thể 1000 ms (AC 0,6 s), Nấm Lao Sương báo 1200 ms, nghỉ 2000 ms: AC lệch code | TC-M4MINE-09-1, TC-M4SWAMP-09-1, TC-M4SWAMP-09-2 | PO/BA/QC (chốt con số đúng) | Helen | Đóng sau sửa AC (PD-403; AC-M4MINE-09-1, M4SWAMP-09-1/2 v1.01, TC đã sửa) |
| BUG-T-01 | Low | Pháp sư; Xạ thủ (A-01) | N1: A-01, T-07 | Thành Cổ | Bot Pháp sư đứng im 346 s, mana không đổi (không bắn) dù quái trong tầm 6 ô | (chạy map đầy đủ) | Dev (bot gậy phép) | Tiara | Mở (bot, chưa có PD) |
| BUG-T-02 | Low | Pháp sư (cấp 33, 379 máu) |  | Boss Thành Cổ | Một đòn quét 900 ms hạ trọn bé đứng sát boss 2–3 ô | (boss) | PO (cân bằng) | Tiara | Mở → Dev F1 (PD-402: trần 50% máu bé mỗi đòn boss) |
| BUG-T-03 | Low | Pháp sư; Xạ thủ (A-02) | N2: A-02 | Boss Đầm, Thành, Lâu Đài | Bật god vẫn bị đưa về điểm đầu và boss hồi đầy (chỉ bản dev) | (boss) | Dev (công cụ test) | Tiara | Đóng (PD-404; god đã sửa ở T2) |
| BUG-T-04 | Low | Pháp sư, Xạ thủ (A-04) | N3: A-04 | Lâu Đài | Kim cương cách ~43 px = mỗi ô (tái hiện A-04) | TC-M4CASTLE-01-1 | Designer | Tiara | Mở → Dev F1 (PD-405) |
| BUG-T-05 | Low | Pháp sư, Hộ vệ, Xạ thủ | N5: A-07, H-04 | Mỏ Pha Lê, Lâu Đài | trace-check báo giả (5/18 tệp): ô cửa pha lê, đá đổ, cầu thang ánh sáng đã mở vẫn là `#` | (công cụ trace) | Dev (Will FE-1) | Tiara | Đang sửa · Will F2 (công cụ test) |
| BUG-T-06 | Low | Pháp sư |  | mọi vùng | Trace thiếu sự kiện `blocked`, cờ `targetable`/`locked`, tên đòn boss nên không chứng minh được 12/216 ca không sát thương | TC-M4MINE-15-1, TC-M4X-03-1 | Dev (bổ sung trường trace) | Tiara | Đang sửa · Will F2 (công cụ test) |
| BUG-T-07 | Low | Pháp sư | N1: A-01, T-01 | Đầm Lầy Sương | Bot đứng đẩy vào khoảng cầu hỏng `bgap` tới hết 200 s, 0/3 hạt tới lối ra (bot không có logic sửa cầu) | TC-M4X-06-1 | Dev (bot; người chơi thật sửa được cầu) | Tiara | Mở (bot, chưa có PD) |
| BUG-J-01 | Low | Xạ thủ (cảm ứng 667, 932) |  | Mọi mê cung | Ngón đặt xuống trên bản đồ nhỏ mở bản đồ lớn, bé không đi (cần ảo không nhận) | TC-MOBILE-01-1, TC-UI-03-1 | Designer (chủ ý?) rồi Dev | June | Đang sửa · Hank F1 · fix/f1-test-bugs |
| BUG-J-02 | Low | Xạ thủ cấp 50 |  | Rừng | Toast khoá nút L/␣ nói "mở ở cấp 40/50" dù bé đã cấp 50 và nhãn là "Nghi thức" | (HUD kỹ năng khoá) | PO/Designer (câu chữ) | June | Đang sửa · Hank F1 · fix/f1-test-bugs |
| BUG-J-03 | Low | Xạ thủ |  | 🏁 Đường Đua, ⚡ Hành lang bẫy | Đường đua không quái nhưng vẫn hiện K, L, ␣, E, bình Máu | TC-RACE-02-1, TC-RACE-05-1 | Designer | June | Đang sửa · Hank F1 · fix/f1-test-bugs |
| BUG-J-04 | Low | Xạ thủ | liên quan A-06 | ⏱ Nhanh | Hai đồng hồ (⏱ 3 phút và "Ngày · còn 5:00") và mục tiêu dài | TC-RACE-01-1 | PO (ngày/đêm trong Nhanh?) rồi Designer | June | Đang sửa · Hank F1 · fix/f1-test-bugs |

Trạng thái cập nhật 2026-12-13 theo PO-DECISIONS v1.00 (PD-401..406) và AC-M4 v1.01. Ghi chú: TC-M4X-10-1 sửa theo PD-406 (HP Khó = thường; Rất khó +10%), không phải bug. Tổng kết: Đóng 4 (A-02, H-01, H-07, T-03); Mở → Dev F1 3 (T-02, T-04, A-04); Đang sửa Hank F1 7 (A-03, A-06, H-03, J-01..04); Đang sửa Will F2 5 (A-07, H-04, H-06, T-05, T-06); Mở chưa có PD 6 (A-01, A-05, H-02, H-05, T-01, T-07).

## 2. Nhóm trùng (cùng một lỗi)
| Nhóm | Mã | Lỗi chung | Mức nhóm | Gợi ý PIC |
|---|---|---|---|---|
| N1 | A-01 + T-01 + T-07 | Bot tự chơi kẹt giữa map (Thành Cổ, Lâu Đài, Đầm: không giải được cơ chế phòng xoay/đĩa/cầu) | Low | Dev (bot) |
| N2 | A-02 + T-03 | Boss reset (hồi đầy, đưa bé về điểm đầu) khi bật god / khi bé ngã | Medium | Dev + PO |
| N3 | A-04 + T-04 | Kim cương Lâu Đài mỗi ô thay vì mỗi 3 ô | Low | Designer |
| N4 | A-06 + H-03 (J-04 cùng gốc câu chữ) | "MỤC TIÊU" giống mọi vùng | Low | Designer / PO |
| N5 | A-07 + H-04 + T-05 | trace-check báo giả "lấn tường" ở ô cơ chế đổi được (công cụ test, không phải lỗi game) | Medium (theo H-04) | Dev (Will FE-1) |

## 3. Đếm
| Mức | Số mã | Số lỗi riêng biệt |
|---|---|---|
| Critical / High (chặn) | 0 | 0 |
| Medium (nên sửa) | 4 (A-02, A-03, H-01, H-04) | 4 (N2, A-03, H-01, N5) |
| Low (nhỏ) | 21 | 14 |
| Tổng | 25 | 18 |

Theo nguồn: Helen 7, Anna 7, Tiara 7, June 4.

Ghi chú: BUG-A-03 chưa kiểm ở Hộ vệ (Helen không ghi): đề nghị Helen đối chiếu. A-05 mới lấy mẫu 2 điểm ở Pháp sư. Các mã chỉ nằm ở công cụ test hoặc bản dev (A-07, H-04, T-05, H-06, T-06, T-03) không ảnh hưởng người chơi thật.

## 4. Lô 2 test tự động (nguồn: test tự động Lô 2 · Sven, nhánh origin/test/auto-lot2)

Chín ca `it.fails` (chú thích BUG?) được ghi thành lỗi riêng, chưa tính vào bảng tổng mục 1–3 (25 mã). Mức: Medium = lỗi chức năng cơ chế/nhiệm vụ; Low = lệch AC hoặc chưa làm. Loại "Chưa làm (US Dở)" không phải lỗi code mà là hạng mục US chưa xong (xem `Docs/product/stories/US-M4.md`); 13-2 thuộc US Chưa, 07-1 Chưa.

| Mã | Mức | Loại | Tóm tắt | TC (test) | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-L2-01 | Medium | Lỗi code | Chuỗi 2 công tắc: giẫm 1 công tắc đã mở cửa, AC cần đủ 2 (mechanisms/crystal.ts mở nhóm ngay) | TC-M4MINE-02-2 (crystal.test.ts) | test tự động Lô 2 · Sven | Đã sửa (B15, PD-468; crystal.test 12/12) |
| BUG-L2-02 | Medium | Lỗi code | Gạt lại công tắc không đóng cửa; mở cửa pha lê là vĩnh viễn | TC-M4MINE-02-3 (crystal.test.ts) | test tự động Lô 2 · Sven | Đã sửa (B15, PD-468; crystal.test 12/12) |
| BUG-L2-03 | Low | Lệch AC | Còi/đèn xe mỏ báo trước 600 ms (CART_HORN_MS), AC 1 s: sửa game hay sửa AC | TC-M4MINE-03-4 (minecart.test.ts) | test tự động Lô 2 · Sven | Mở · cần PD |
| BUG-L2-04 | Low | Chưa làm (US Dở) | Chưa có máy khoan địa danh 3×2, đèn mắt mỗi nhánh khác màu. US-M4MINE-07 đang Chưa | TC-M4MINE-07-1 (crystal.test.ts) | test tự động Lô 2 · Sven | Backlog US |
| BUG-L2-05 | Low | Lỗi code | Quái đánh xa (Tinh Thể) vẫn đứng canh cửa pha lê ≤ 3 ô (seed grp-2), bộ sinh chưa có luật; độ khó Trung bình | TC-M4MINE-13-1 (crystal.test.ts) | test tự động Lô 2 · Sven | Đã sửa (S2-a, luật `gateShy`) · chờ QA |
| BUG-L2-06 | Low | Chưa làm (US Dở) | Chưa có quái theo độ khó (Trụ sau cửa pha lê ở Khó, Thạch Anh Tím + Tinh Thể ở Rất khó). US-M4MINE-13 đang Chưa | TC-M4MINE-13-2 (crystal.test.ts) | test tự động Lô 2 · Sven | Đã sửa (S2-a) · chờ QA |
| BUG-L2-07 | Low | Lệch AC | Mưa Pha Lê của Cua báo trước 900 ms (telegraphMs), AC 1,0 s: sửa game hay sửa AC | TC-M4MINE-16-3 (crab.test.ts) | test tự động Lô 2 · Sven | Mở · cần PD |
| BUG-L2-08 | Low | Chưa làm (US Dở) | Hạ Cua xong, về làng không thấy cua làm máy đào (Gấu Rêu có, Cua chưa). US-M4MINE-18 đang Dở | TC-M4MINE-18-2 (crab.test.ts) | test tự động Lô 2 · Sven | Đã sửa (S2-b, Sven) · chờ QT kiểm lại |
| BUG-L2-09 | Medium | Lỗi code | Sửa xe mỏ: lắp bộ phận xong xe không chạy (bước lắp chỉ là điểm tương tác, chưa nối xe). US-M4MINE-21 đang Dở | TC-M4MINE-21-1 (mineQuests.test.ts) | test tự động Lô 2 · Sven | Đã sửa · Hank S2-c · feat/m4-s2c-mine-quests (còi 1 s rồi xe chạy; hình xe chạy: nợ Will) |

## 5. Lô 3 test tự động (nguồn: test tự động Lô 3 · Mason, nhánh origin/test/auto-lot3)

7 ca `it.fails` (BUG?) ghi thành lỗi riêng, chưa tính vào mục 1–3. Quy ước mức như mục 4. Ba ca lệch thời gian (10-1, 11-1, 13-1) cần PO chốt như PD-403; 10-1 còn dưới sàn báo trước 0,9 s.

| Mã | Mức | Loại | Tóm tắt | TC (test) | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-L3-01 | Low | Chưa làm | Golem Thạch Anh Tím biến hình chưa tách 4 mảnh vỏ (sim chỉ có sự kiện biến hình chung) | TC-M4MINE-12-1 (enemyAttacks.test.ts) | test tự động Lô 3 · Mason | Đã sửa (S2-a) · chờ QA |
| BUG-L3-02 | Low | Chưa làm | Sau biến hình chưa có đòn nạp 1,0 s rồi mọc hàng gai 3,0 s chặn đạn | TC-M4MINE-12-2 (enemyAttacks.test.ts) | test tự động Lô 3 · Mason | Đã sửa (S2-a) · chờ QA |
| BUG-L3-03 | Low | Lệch AC | Nấm Pháo Bào Tử báo 1000 ms, AC 0,7 s (dưới sàn 0,9 s); chưa có đạn bay chậm, bào tử rơi thẳng chỗ Bé | TC-M4SWAMP-10-1 (enemyAttacks.test.ts) | test tự động Lô 3 · Mason | Đã sửa (S3-a) · chờ QA |
| BUG-L3-04 | Low | Lệch AC | Bào tử chạm tường: game để mây bào tử làm chậm 2,5 s; AC: vỡ 6 hạt, không để vũng | TC-M4SWAMP-10-2 (enemyAttacks.test.ts) | test tự động Lô 3 · Mason | Đã sửa (S3-a) · chờ QA |
| BUG-L3-05 | Low | Lệch AC | Nấm Đầm húc: viền lóe trắng báo 700 ms, AC 600 ms: sửa game hay sửa AC | TC-M4SWAMP-11-1 (heroGear.test.ts) | test tự động Lô 3 · Mason | Đã sửa (S3-a) · chờ QA |
| BUG-L3-06 | Low | Lệch AC | Ảo Sương: vòng hồng–cam chỗ trồi hiện 1200 ms (chung hành vi burrow, PD-403), AC 1,0 s | TC-M4SWAMP-13-1 (enemyAttacks.test.ts) | test tự động Lô 3 · Mason | Đã sửa (S3-a) · chờ QA |
| BUG-L3-07 | Medium | Lỗi code | Ảo Sương ẩn được ở nơi không có sương (đã xua đèn); AC: chỉ ẩn trong mảng sương (burrow ẩn mọi nơi, ảnh hưởng chơi công bằng) | TC-M4SWAMP-13-2 (enemyAttacks.test.ts) | test tự động Lô 3 · Mason | Đã sửa (S3-a) · chờ QA |

## 6. Lô 5 test tự động (nguồn: test tự động Lô 5 · Mason, nhánh origin/test/auto-lot5)

9 ca BUG? (gear.test.ts 6, gearEnemies.test.ts 3) ghi thành lỗi riêng, chưa tính vào mục 1–3. Phần "bẫy và đòn quái không trùng nhịp" của 14-1 chưa đo.

| Mã | Mức | Loại | Tóm tắt | TC (test) | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-L5-01 | Low | Chưa làm | Chưa có hộp đẩy trên băng chuyền tới công tắc đè mở cửa (conveyor.ts chỉ đẩy anh hùng) | TC-M4GEAR-06-3 (gear.test.ts) | test tự động Lô 5 · Mason | Đã sửa, chờ QA (S4-c, Mason: hộp `crate` E đẩy lên băng → công tắc sàn → cửa ngõ cụt có rương mở) |
| BUG-L5-02 | Low | Chưa làm | Bản đồ nhỏ chưa chớp vàng 2,0 s đoạn tường vừa đổi chỗ | TC-M4GEAR-08-1 (gear.test.ts) | test tự động Lô 5 · Mason | Backlog US |
| BUG-L5-03 | Low | Chưa làm | Bản đồ nhỏ chưa trả đoạn tường về màu thường sau 2,0 s (cùng gốc 08-1) | TC-M4GEAR-08-2 (gear.test.ts) | test tự động Lô 5 · Mason | Backlog US |
| BUG-L5-04 | Low | Chưa làm | Chưa có quái Lính Chốt Búa ở Thành Cổ (búa 4 khung, ô cam 2×2) | TC-M4GEAR-09-2 (gearEnemies.test.ts) | test tự động Lô 5 · Mason | Đã sửa, chờ QA (S4-a, Mason: Lính Chốt Búa `linh_chot_bua` (hammer)) |
| BUG-L5-05 | Medium | Lỗi code | Lính Khiên xoay mặt tức thì theo Bé, AC: quay chậm; Bé không vòng ra sau được nên cơ chế khiên mất ý nghĩa | TC-M4GEAR-11-1 (gearEnemies.test.ts) | test tự động Lô 5 · Mason | Đã sửa, chờ QA (S4-a, Mason: Khiên quay 90°/s, chỉ húc khi Bé ở trước mặt) |
| BUG-L5-06 | Low | Lệch AC | Choáng lúc Đội Trưởng nạp cưa không ngắt đòn (code giữ đòn đã báo, có chủ ý): sửa game hay sửa AC | TC-M4GEAR-13-2 (gearEnemies.test.ts) | test tự động Lô 5 · Mason | Đã sửa, chờ QA (S4-a, Mason: choáng/trói lúc nạp → ngắt đòn (`saw_break`)) |
| BUG-L5-07 | Medium | Lỗi code | Bộ sinh vẫn đặt quái trong phòng xoay (đo 60 seed: 29 quái trên đĩa / 119 phòng), AC: không sinh quái ở đó | TC-M4GEAR-14-1 (gear.test.ts) | test tự động Lô 5 · Mason | Đã sửa, chờ QA (S4-a, Mason: `difficulty.avoid` rroom 2 ô (lọc sau khi xáo, rng giữ nguyên)) |
| BUG-L5-08 | Low | Lỗi code | Độ khó Trung bình: nhóm quái 2–4 con lẫn loại (groupSize [2,4]); AC: 2–3 con cùng 1 loại | TC-M4GEAR-14-1 (gear.test.ts) | test tự động Lô 5 · Mason | Đã sửa, chờ QA (S4-a, Mason: groupSize [2, 3] + nhóm 1 loại) |
| BUG-L5-09 | Low | Chưa làm | Bộ sinh mê cung chưa có độ khó (MazeGenOptions không có difficulty) nên Khó/Rất khó không đổi phối quái | TC-M4GEAR-14-2 (gear.test.ts) | test tự động Lô 5 · Mason | Đã sửa, chờ QA (S4-a, Mason: `MazeGenOptions.difficulty` + bảng Khó/Rất khó) |

## 7. Lô 4 test tự động (nguồn: test tự động Lô 4 · Sven, nhánh origin/integrate/0.4.0)

6 ca `it.fails` (BUG?) và 2 ca `it.skip` (cần van, chưa có trong code) ghi thành lỗi riêng, chưa tính vào mục 1–3. Quy ước mức như mục 4.

| Mã | Mức | Loại | Tóm tắt | TC (test) | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-L4-01 | Medium | Lỗi code | Đèn xua sương chưa nối với cửa/cầu nào (mlamp không có data.opens): bật hết đèn không đổi ô nào | TC-M4SWAMP-04-2 (mist.test.ts) | test tự động Lô 4 · Sven | Đã sửa, chờ QA (S3-c, Hank: mạng 2–3 đèn xua sương mở cầu ánh sáng vào ngõ có rương; test 04-2 `it.fails` → `it`) |
| BUG-L4-02 | Low | Lỗi code | Dải Lốc của Nấm Lò Phản Ứng xoay nhảy 45° mỗi lần ra đòn, hướng đứng yên lúc báo; AC: quay liên tục 1 vòng/8 s | TC-M4SWAMP-16-1 (mushroom.test.ts) | test tự động Lô 4 · Sven | Đã sửa, chờ QA (S3-b, Sven: theo PD-417 giữ nhảy 45°, báo cam trước mỗi bước; test đổi kỳ vọng) |
| BUG-L4-03 | Low | Chưa làm | Thanh tẩy xong chưa có cầu tự nối và nấm ở lại làm trạm lọc sương (làng không có trạm lọc theo cờ boss:giant_mushroom) | TC-M4SWAMP-18-2 (mushroom.test.ts) | test tự động Lô 4 · Sven | Đã sửa, chờ QA (S3-b, Sven: cầu tiếp theo tự nối khi hạ nấm, npc Trạm lọc ở làng) |
| BUG-L4-04 | Low | Chưa làm | Hộ tống Khó chưa có phục kích (guards 0), xe/NPC chưa có máu và điểm khôi phục | TC-M4SWAMP-19-2 (swampQuests.test.ts); TC-QUEST-02-3 Rừng (forestQuests.test.ts, mẫu chung) | test tự động Lô 4 · Sven; Rừng · Will | Đã sửa, chờ QA (S3-c, Hank: Khó 2 ga phục kích × 2 quái; xe hợp đồng có máu, ga = điểm khôi phục; Rừng TC-QUEST-02-3: đạt, test sửa đặt quái sát xe tới khi hết máu → về ga, hồi 100; `it.fails` → `it` · Will 13/12) |
| BUG-L4-05 | Low | Chưa làm | Quái trộm đồ Khó/Rất khó chưa có dấu giả: mọi dấu đều thật (số dấu = target) | TC-M4SWAMP-21-2 (swampQuests.test.ts); TC-QUEST-02-3 Rừng (forestQuests.test.ts, mẫu chung) | test tự động Lô 4 · Sven; Rừng · Will | Đã sửa, chờ QA (S3-c, Hank: Khó/Rất khó thêm 2 dấu giả, E vào dấu giả không tiến bước; Rừng TC-QUEST-02-3 đạt sau B7) |
| BUG-L4-06 | Medium | Lỗi code | Thắp sáng Rất khó: thắp đủ đèn chỉ hoàn thành nhiệm vụ, không mở cửa/cầu liên kết (cùng gốc 04-2) | TC-M4SWAMP-22-1 (swampQuests.test.ts) | test tự động Lô 4 · Sven | Đã sửa, chờ QA (S3-c, Hank: đèn trụ Rất khó ở Đầm là mạng đèn mở cầu ánh sáng) |
| BUG-L4-07 | Low | Chưa làm | Chưa có cần gạt van (đèn đỏ → lime, van mở); test để it.skip chờ cơ chế (vd mechanisms/valve.ts) | TC-M4SWAMP-07-1 (valve.test.ts, it.skip) | test tự động Lô 4 · Sven | Đã sửa, chờ QA (S3-c, Hank: `src/sim/mechanisms/valve.ts`, bỏ it.skip) |
| BUG-L4-08 | Low | Chưa làm | Chưa có cơ chế van nên chưa kiểm gạt lại về trạng thái đầu, không tính lượt hỏng, đường không khóa (cùng gốc 07-1) | TC-M4SWAMP-07-2 (valve.test.ts, it.skip) | test tự động Lô 4 · Sven | Đã sửa, chờ QA (S3-c, Hank: gạt lại về đầu, 10 lần liên tiếp, mọi trạng thái có đường ra, cần ở cả hai phía) |

## 8. Lô 6 test tự động (nguồn: test tự động Lô 6 · Mason, nhánh origin/integrate/0.4.0)

5 ca BUG? (knight.test.ts 2, gearQuests.test.ts 3 ca, trong đó 20-2 chạy cho 2 độ khó). Ca 16-1 lệch thời gian báo trước cần PO chốt theo PD-410. knightPurify.test.ts không có BUG?.

| Mã | Mức | Loại | Tóm tắt | TC (test) | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-L6-01 | Low | Lệch AC | Chém Quét của Hiệp Sĩ Máy báo 900 ms (PD-410: mọi đòn boss ≥ 1,0 s), AC-M4GEAR-16-1 ghi 0,8 s: sửa game hay sửa AC | TC-M4GEAR-16-1 (knight.test.ts) | test tự động Lô 6 · Mason | Đã sửa, chờ QA (Mason, `fix/m4-knight-sweep`: báo max(1000, telegraph−100); golden boss-citadel-guardian tạo lại) |
| BUG-L6-02 | Low | Chưa làm | npcs.json chưa có NPC Hiệp Sĩ (requires boss:mech_knight): thanh tẩy xong làng không đổi | TC-M4GEAR-19-2 (knight.test.ts) | test tự động Lô 6 · Mason | Đã sửa, chờ QA (S4-b, Mason: NPC `knight` hộ vệ cạnh cổng Thành Cổ, cần cờ boss:mech_knight) |
| BUG-L6-03 | Low | Chưa làm | Bảo vệ cổng làng Trung bình: quái canh rải khắp mê cung từ đầu, chưa có 2 đợt kéo tới cổng (≤ 12 ô) từ một hướng | TC-M4GEAR-20-1 (gearQuests.test.ts) | test tự động Lô 6 · Mason | Đã sửa, chờ QA (S4-c, Mason: 2 đợt ở 1 lối kề cổng ≤ 12 ô, ra khi giữ cổng / hạ hết đợt trước) |
| BUG-L6-04 | Low | Chưa làm | Bảo vệ cổng làng Khó/Rất khó: chưa có 2 lối vào hay luân phiên nhiều lối quanh cổng (2 ca hard, very_hard) | TC-M4GEAR-20-2 (gearQuests.test.ts) | test tự động Lô 6 · Mason | Đã sửa, chờ QA (S4-c, Mason: Khó 2 lối, Rất khó luân phiên 3 lối theo đợt sau bước sửa cổng) |
| BUG-L6-05 | Low | Chưa làm | Hành lang bẫy Khó: hai cơ cấu cùng loại switch, công tắc không gắn bẫy, chưa có bước tắt 2 loại cơ cấu | TC-M4GEAR-21-1 (gearQuests.test.ts) | test tự động Lô 6 · Mason | Đã sửa, chờ QA (S4-c, Mason: Khó công tắc + cần gạt, mỗi cơ cấu tắt một búa piston; mọi độ khó có bước "Tới cuối hành lang") |
| BUG-S4C-01 | Low | Lỗi code | Bot gạt phòng xoay rr0 mãi không mở được rương (mê cung `gen:gear_citadel:bot-…trap_corridor…medium`, bot kẹt tới hết 25 phút); không liên quan hợp đồng — cùng hạt giống không hợp đồng bot vẫn ra | (thăm dò khi viết bot S4-c, gearQuests.test.ts dùng hạt giống `s4c-`) | S4-c · Mason | Đã sửa, chờ QA (lỗi bot: đứng giữa cần rr0 và nút đặt lại cách 2 ô, E trúng nút → đĩa quay về đầu mãi; bot không bấm khi E trúng nút đặt lại; test `BUG-S4C-01` gearQuests.test.ts đỏ 681 lần xoay → xanh; golden không đổi · Hank) |

## 9. Lô 7 test tự động (nguồn: test tự động Lô 7 · Mason, nhánh origin/integrate/0.4.0)

9 ca BUG? (dragon.lot7 4, castleEnemies 3, castleMirror 1, castleQuests 1; 16-2 có hai ca). **BUG-L7-02 (Rồng không bao giờ ra Quật Đuôi) mức High, Mở · Dev**: lỗi hành vi boss làm mất một đòn của trận boss. dragonPurify.test.ts không có BUG?.

| Mã | Mức | Loại | Tóm tắt | TC (test) | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-L7-01 | Low | Lỗi code | Nón hơi thở Rồng chỉ tính sát thương một lần lúc nổ; AC: nón giữ 0,8 s, bước vào nón 0,4 s sau vẫn trúng | TC-M4CASTLE-16-1 (dragon.lot7.test.ts) | test tự động Lô 7 · Mason | Đã sửa, chờ QA (S5-b, Sven: nón giữ 0,8 s, ai bước vào vẫn trúng; it.fails → it) |
| BUG-L7-02 | High | Lỗi code | Rồng không bao giờ ra Quật Đuôi: PatternBoss.begin() gọi face() quay về phía bé TRƯỚC khi xét bé ở sau lưng, nên đòn vòng cung 140° sau lưng không bao giờ kích hoạt | TC-M4CASTLE-16-2 (dragon.lot7.test.ts) | test tự động Lô 7 · Mason | Đã sửa, chờ QA (6b58d85, Hank; S5-b Sven chạy lại test xanh) |
| BUG-L7-03 | Low | Lệch AC | Quật Đuôi báo 900 ms (PD-410: mọi đòn boss ≥ 1,0 s), AC-M4CASTLE-16-2 ghi 0,8 s: sửa game hay sửa AC | TC-M4CASTLE-16-2 (dragon.lot7.test.ts) | test tự động Lô 7 · Mason | Đã sửa, chờ QA (PD-416: sửa AC theo game 0,9 s; S5-b Sven đổi test it.fails → it 0,9 s) |
| BUG-L7-04 | Low | Lỗi code | Mật mã gương sau 2 vòng: gợi ý chỉ sáng gương kế tiếp trong tia (vế hintHard trùng m === next), không sáng gương gần bé nhất | TC-M4CASTLE-18-3 (dragon.lot7.test.ts) | test tự động Lô 7 · Mason | Đã sửa, chờ QA (Sven, fix/m4-qa-gaps: sau 2 vòng tia gương gần bé nhất cũng sáng — `props` dragon.ts; ca it.fails → it; chỉ lớp hiển thị, golden không đổi) |
| BUG-L7-05 | Low | Chưa làm | Khó + ban ngày: quái chưa nhanh hơn/vồ xa hơn (sim chỉ đổi mai Rùa Long theo ngày/đêm) | TC-M4CASTLE-14-1 (castleEnemies.test.ts) | test tự động Lô 7 · Mason | Đã sửa, chờ QA (S5-a, Sven: Khó + ban ngày rồng đuổi ×1,25, vồ/lao +0,5 ô — `sunPhase`, enemies/castle.ts) |
| BUG-L7-06 | Low | Chưa làm | Lâu Đài chưa có Long Vuốt Thép (nhún → dải cam 3 ô → lao vồ, trượt thêm 0,5 ô) | TC-M4CASTLE-09-2 (castleEnemies.test.ts) | test tự động Lô 7 · Mason | Đã sửa, chờ QA (S5-a, Sven: Long Vuốt Thép `long_vuot` (claw_pounce) nhún 4 khung, dải 3 ô, trượt 0,5 ô, quay đầu) |
| BUG-L7-07 | Low | Chưa làm | Ban đêm đòn Long Phun chưa sáng hơn ban ngày: sự kiện hiển thị tia ngày và đêm giống hệt | TC-M4CASTLE-10-2 (castleEnemies.test.ts) | test tự động Lô 7 · Mason | Đã sửa, chờ QA (S5-a, Sven: Long Phun đổi tia → cầu trăng bay chậm, đêm fx `moon_orb_night`; hình sáng hơn chờ Will) |
| BUG-L7-08 | Low | Chưa làm | Chưa có nút đặt lại gương: cửa nắng đã mở là mở vĩnh viễn, gương đã mở cửa không nhận E nữa | TC-M4CASTLE-03-1 (castleMirror.test.ts) | test tự động Lô 7 · Mason | Đã sửa, chờ QA (S5-c, Sven: gương đã mở bấm E = đặt lại, cửa đóng lại, PD-423) |
| BUG-L7-09 | Low | Lỗi code | Giải mật mã Trung bình: quests.json cipher.stages.medium[0].target = 2, AC ghép đúng 3 biểu tượng | TC-M4CASTLE-20-1 (castleQuests.test.ts) | test tự động Lô 7 · Mason | Đã sửa, chờ QA (S5-c, Sven: cipher Trung bình target 3 — mẫu dùng chung Mỏ/Thành Cổ/Lâu Đài theo M4-REGIONS §6.1 loại 11) |

## 10. Lô 8 test tự động (nguồn: test tự động Lô 8 · Sven, nhánh origin/integrate/0.4.0)

2 ca BUG? (cứu NPC không đặt cờ). Hai ca `it.skip` (lõi ngực/lõi người máy chưa có trong code) cùng mã TC nhưng không tính là BUG?, ghi chú ở đây, chưa lập mã.

| Mã | Mức | Loại | Tóm tắt | TC (test) | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-L8-01 | Medium | Lỗi code | Giải cứu Thợ mỏ Đá (MQ03-01) không cấp cờ npc:*_rescued (grants.flags rỗng) nên làng/trạng thái cứu không đổi | TC-M4X-23-1 (npcRescue.test.ts) | test tự động Lô 8 · Sven | Đã sửa, chờ QA (S6-a, Hank: MQ03-01 cấp npc:da_rescued) |
| BUG-L8-02 | Medium | Lỗi code | Giải cứu người máy Thành Cổ (MQ07-03) không cấp cờ npc:*_rescued (grants.flags rỗng) | TC-M4X-24-1 (npcRescue.test.ts) | test tự động Lô 8 · Sven | Đã sửa, chờ QA (S6-a, Hank: MQ07-03 cấp npc:ocvit_rescued) |

## 11. Hợp đồng Hộ tống (nguồn: Sven báo contracts.test.ts đỏ trên integrate/0.4.0 b048647)

| Mã | Mức | Loại | Tóm tắt | TC (test) | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-ESC-01 | Medium | Bot (không phải lỗi game) | Hộ tống Khó ở Lâu Đài: bot dẫn xe qua cầu tầng trên (xe chỉ đi sàn, không lên cầu) rồi đứng trên cầu chờ xe mãi → hết 25 phút không xong. Bé thật không kẹt: rời cầu là xe theo tiếp. Sửa: khi dẫn xe, bot ưu tiên đường sàn (không có thì mới đi cầu) | contracts.test.ts `bot hoàn thành escort ở sun_moon_castle (hard)`; CONTRACTS_FULL escort 5 vùng × 3 độ khó | Sven · Hank sửa (fix/m4-escort-hard) | Đã sửa, chờ QA |

## 12. Video walkthrough vùng (nguồn: quay LAN 3 người 25/12, Hank; Ben xác định)

| Mã | Mức | Loại | Tóm tắt | TC (test) | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-VID-02 | Medium | Lỗi code (chơi chung 3 người) | Thành Cổ chơi chung 3 người không có phòng xoay: `partyScale["3"].cellSizeAdd = 1` → inner 6, bộ trang trí gear_citadel chỉ chạy khi `inner === 5` (`regions.ts:243`). n=1 40/40, n=2 40/40, n=3 0/40 hạt giống có phòng xoay. Sửa mặc định: tổng quát cho inner ≥ 5, khung 5×5 sát lối vào (2–3 giờ, chạy golden + frozen-guard) | TC-M4GEAR-VID02 (`src/sim/bugVid02.test.ts`, đã đổi `it.fails` → `it`) | Hank (video v1.01), Ben (TL-1) | Đã sửa, chờ QA (Hank 26/12: `regions.ts` khung 5×5 sát lối vào, phần ô dư lấp tường; n=1/2 giữ nguyên) |
| BUG-VID-03 | — | Hook test (không phải lỗi game) | Số 739036818 ở video Mỏ: `partyKill()` dùng `hitEnemy(e, 1e9)` khi quay; đòn thật cấp 50 ≤ 139, không tràn số. Đề xuất `partyKill` dùng `e.hp` | `src/sim/bugVid03.test.ts` | Ben (TL-1) | Đóng (không phải lỗi) |

## 13. TC-041 đợt 1 (nguồn: chạy 26/12, Helen QT-1; nhánh fix/0.4.1, HEAD fe4b10b + sửa dở của Will; ảnh `Docs/qa/tc041-run1/`)

| Mã | Mức | Loại | Tóm tắt | TC (test) | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-041-01 | Low | Lệch thiết kế (kích thước balo búp bê) | Ô trang bị, nút nhóm và khung nhỏ hơn DES-BAG-01 §2.1/§2.3. Tái hiện: tạo nhân vật bất kỳ → mở Balo ở 667×375 (`--sa-b` 21): ô 44 px (46 khi `--sa-*` = 0), DES ghi 48; ở 932×430: ô 48 (DES 56), khung búp bê rộng 280 (DES 380), nút nhóm 44×44 (DES 48×48), cột chi tiết x=683..883 (DES ≈708..924). Nguyên nhân gần nhất: `paperDoll.tsx` chỉ chọn ô 56 khi khung ≥ 340 nhưng lưới 3 cột ≥ 860 chỉ cho khung 280 nên nhánh 56 không bao giờ chạy; `S = floor((khungCao − 32)/5)` thấp hơn công thức DES. Chức năng, không cuộn, vùng chạm ≥ 44 đều đạt. Đề xuất: Dom/PO chốt số đúng (sửa DES hoặc code) | TC-BAG-01-1..6, TC-BAG-04-4 (kèm ghi chú TC-BAG-04-3) | Helen · ảnh `bag-*-1-trong.png` | Đã sửa, đã verify đợt 2 (Pass*): theo quyết định BUG-041 — 667 giữ ô 44 px (quầng/cột/dây đúng); 932 ô 56 px, khung 294 (TRD-02). Đóng nếu Dom/PO đồng ý Pass* |
| BUG-041-02 | Low | Lệch thiết kế (nút Chơi cùng) | Nút Chơi cùng ở Tạm dừng không có viền cyan 3 px và nằm CẠNH "Chơi tiếp" (hàng 1, 2 cột) thay vì "dưới Chơi tiếp" (AC-PARTY-22-1, DES §3.2). Tái hiện: chơi một mình mê cung Mỏ → ⏸ → xem nút (667×375 và 932×430): computed `border` 2 px `rgb(47,53,102)` (= `--line`), cao 68. Nguyên nhân gần nhất: `.btn` ghi đè `.coop-btn` (paperDoll.css) và lưới `.pause-main.two` đặt 2 cột cùng hàng. Chức năng đạt: chạm mở sảnh ngay, 0 hộp xác nhận, mờ ở boss | TC-PARTY-22-1-1 | Helen · `pause-667x375.png` so với `mock-667-pause-choi-cung.png` | Đã sửa, đã verify đợt 2: nút Chơi cùng viền cyan 3 px `rgb(45,226,255)` ở cả hai cỡ; vị trí CẠNH Chơi tiếp giữ theo quyết định BUG-041 (Pass*). Đóng |
| BUG-041-03 | Low | Thiếu hiển thị | Vào sảnh từ Tạm dừng không thấy icon 💾 ✓ 2 s ở thanh đầu sảnh (DES-BAG-01 §3.1 bước 2) nên bé/phụ huynh không biết đã lưu. Tái hiện: có vàng mới → ⏸ → Chơi cùng → xem thanh đầu sảnh 3 s (DOM chỉ có ⬅ 📡 🏠 ❓ 🙈). Dữ liệu vẫn lưu đúng (vàng 555 còn sau tải lại → Tiếp tục). Ghi chú: `lobby.tsx` đang được Will sửa, kiểm lại sau khi commit | TC-PARTY-22-1-5 | Helen · `lobby-from-pause-667x375.png` | Đã sửa, đã verify đợt 2 (Pass*): 💾✓ hiện sau 0,5–0,6 s ở cả hai cỡ, dữ liệu còn sau tải lại. Thời gian hiện đo 3,3–4,1 s (AC ghi 2 s) khi máy tải cao — cần đo lại khi máy rảnh |
| BUG-041-04 | Low | Lỗi test (không phải sản phẩm) | `tests/e2e/mobile_shell.spec.ts` dòng 240 luôn bấm `detail-back` khi có `bag-body`, nhưng ở rộng ≥ 860 chi tiết là cột riêng không có nút ◀ nên ca "MOBILE · pixel7 915x412" đỏ (timeout chờ `detail-back`). Tái hiện: `PW_PORT=<cổng> npx playwright test tests/e2e/mobile_shell.spec.ts --project=chromium -g "pixel7"`. Sửa: chỉ bấm khi `detail-back` đang hiện | TC-BAG-06-2 | Helen · log chạy 26/12 | Đã sửa, đã verify đợt 2: mobile_shell "pixel7 915x412" xanh (29/31 xanh; 2 đỏ khác xem BUG-041-14 và ghi chú voice_files) |

## 14. TC-041 đợt 2 (nguồn: chạy 26/12, Helen QT-1 · thẻ K-251226-24; nhánh fix/0.4.1, HEAD ee96238 + sửa chưa commit của Sven/Will/Hank/Mason ở `src/ui/lobby.tsx`, `src/net/session.ts`, `src/app/App.ts` …; ảnh + log `Docs/qa/tc041-run2/`)

Cách chạy: Playwright headless nhiều trang (mỗi trang = một máy) qua relay cục bộ (`tools/relay/relay-server.mjs`, cổng 5280/5282) trên bản dựng `vite build --mode test` đóng băng (để nguồn đang bị sửa không làm tải lại trang giữa chừng). Máy chạy test quá tải (load 35–55 trên 10 lõi) nên các ca đo thời gian ≤ 1 s dễ lệch; ca nào nghi do tải đã ghi rõ trong khung Đợt 2 của `TC-041.md`.

| Mã | Mức | Loại | Tóm tắt | TC (test) | Nguồn | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-041-05 | Medium | Lỗi code (sảnh nhập mã) | Nhập sai mã phòng LẦN 2 TRỞ ĐI không hiện thông báo: chỉ lần đầu có toast "🔎 Không thấy phòng", các lần 2–5 màn im lặng nên bé không biết mình vừa gõ sai. Tái hiện: mở sảnh Internet (relay chạy) → Nhập mã → gõ `100001` → ✅ (thấy toast) → đợi 3 s → gõ `100002` → ✅ (không toast) → lặp tới lần 5; trên bản đã kiểm `tests/e2e/internet_party.spec.ts` ca "nhập sai mã 6 số liên tiếp" đỏ ở bước chờ `lobby-error`. Nguyên nhân gần nhất: `lobby.tsx` effect theo `[err, s.room.rooms, s.room.phase]` không chạy lại khi cùng một lỗi lặp (giá trị `room.error` không đổi). Quan hệ: máy chủ vẫn đếm đúng và khoá ở lần 6 (đã Pass) | TC-PARTY-17-5-4 (UI), 17-5-1 | Helen · `Docs/qa/tc041-run2/specs/l1b.spec.ts`, log l1b | Đã verify đợt 3 (Pass): 3 lần nhập sai liên tiếp (cách ≥ 2,7 s) đều hiện toast "🔎 Không thấy phòng"; relay-probe 13 ca xanh. Đóng |
| BUG-041-06 | Low | Lỗi code (Giảm chuyển động) | Balo không tôn trọng Giảm chuyển động: ô đang chọn vẫn chạy `animation-name: doll-pulse`. Tái hiện: Cài đặt bật "Giảm chuyển động" → mở Balo → chạm một ô búp bê → computed style của `.doll-slot.chosen` = `doll-pulse` (mong đợi `none`). Nguyên nhân gần nhất: CSS `.rm .doll-slot.chosen { animation: none }` cần lớp `rm` ở tổ tiên, nhưng `base.tsx`/`paperDoll.tsx` không gắn lớp `rm` (đã dò html/body/overlay: không có) | TC-BAG-05-3 | Helen · `specs/b1.spec.ts` | Đã verify đợt 3 (Pass): bật Giảm chuyển động → `.doll-slot.chosen` animation = none, vòng chọn tĩnh 3 px vẫn thấy, cả 667×375 và 932×430 (TC-BAG-05-3). Đóng |
| BUG-041-07 | Low | Lệch thiết kế (ô đang chọn) | Chạm ô trống rồi chạm ô có đồ → HAI ô cùng có vòng chọn cyan (`.doll-slot.chosen` = mũ + khiên); DES-BAG-01 §2.4 ghi "chỉ một ô tại một thời điểm". Tái hiện: nhân vật mới → Balo → chạm ô Mũ (trống) → chạm ô Khiên → đếm `.doll-slot.chosen` = 2 (cả 667×375 và 932×430) | TC-BAG-03-3 | Helen · `TC-BAG-03-3_*.png` | Đã verify đợt 3 (Pass): chạm ô trống rồi ô có đồ → chỉ 1 ô `.chosen` ở cả hai cỡ (TC-BAG-03-3). Đóng |
| BUG-041-08 | High | Lỗi code (đổi đồ, rớt mạng đúng lúc chốt) | Mất tin chốt `tDo` do rớt mạng khiến giao dịch lệch và KẸT: chủ phòng/bên bán A đã chốt (vàng +40, mất món) nhưng bên mua B không nhận `tDo` → B còn `prep` + 40 vàng giữ escrow, màn đếm của B treo ở "…", B không nhận được lời mời đổi đồ mới, và không tự phục hồi dù nối lại ngay hay tải lại trang (đợi tới 45 s). Hệ quả: món đã rời A mà không vào B; vàng của B bị giữ; chỉ hết hạn 24 giờ mới hoàn (lúc đó A đã giữ 40 vàng → vàng bị nhân đôi). Tái hiện (đã dựng bằng hook `__eat`/`__drop` trong `specs/t5.spec.ts` ca T5b): A (Bơ) mời B (Sữa) một món Thường, B ✔, A giữ ✔ → trong lúc đếm 5 s chặn khung nhận `"k":"tDo"` ở B rồi ngắt mạng B khi A đã thấy "Xong" → nối lại B → quan sát B: `prep` vẫn 1, escrow 40, màn đổi đồ ở bước đếm. Nguyên nhân gần nhất (đọc mã): `trade.ts › recover()` bỏ qua giao dịch có `locals.get(id).stage === 'prep'` ("đang chạy bình thường") nên sau nối lại B không hỏi `tAsk`; sau tải lại vẫn chưa thấy chốt trong 45 s. Ghi chú: ca TC-23-8-1 (rớt TRƯỚC khi chốt) và 8-6 (lặp tDo) đạt | TC-PARTY-23-8-3, 8-4, 8-5, 10-3 (và AC-PARTY-23-8) | Helen · `specs/t5.spec.ts`, `t4.spec.ts`, `TC-PARTY-23-8-4_B-932x430.png` | Đã verify một phần đợt 3: rớt ngắn → B tự về, prep về 0 sau 3,1 s, B nhận lời mời mới; rớt 30 s → B thấy 😴 Mất kết nối, tải lại + Về đội → prep 0, escrow 0, tổng vàng/món bảo toàn (TC-PARTY-23-8-4 Pass); rớt 200 s: KHÔNG đạt (TC-PARTY-23-8-5 Fail): phòng đã đóng, B tải lại không còn Về đội, prep 1 + escrow 40 treo (A giữ 140) → hết hạn 24 giờ hoàn thì vàng nhân đôi — Mở lại phần rớt > 150 s (High). **Đã sửa, chờ verify (Sven 26/12, K-251226-36):** hai pha thật — host gửi tDo cho bên đưa vàng TRƯỚC, bên đưa món chỉ nhận tDo khi bên kia đã commit (tDone); hoàn tự động sau 24 giờ CHỈ cho bên đưa vàng (chắc chắn bên kia chưa commit), bên sau và bản lưu cũ đang kẹt giữ chỗ chờ gặp lại bạn (tAsk → tDo | tStop), không hoàn mù → không nhân đôi/mất vàng, món. Verify: TC-PARTY-23-8-5 (rớt > 150 s, phòng đóng: bên bán chưa giữ vàng, bên mua giữ escrow; gặp lại → hoàn tất đúng một lần). Phát hiện kèm: màn đếm bên mua còn treo (BUG-041-16) |
| BUG-041-09 | Low | Lệch AC (thông báo phòng đầy) | Bé thứ 4 gõ mã phòng đã đủ 3 bé: màn hiện chữ "🚫 Đầy rồi" thay vì icon 🚫👥 không chữ như TC/AC (bé chưa biết đọc). Tái hiện: 3 máy trong phòng → máy thứ 4 gõ mã → xem `lobby-error`. Máy chủ trả đúng `full` | TC-PARTY-17-4-1 | Helen · `specs/l1.spec.ts` | Đã verify đợt 3 (Pass): bé thứ 4 thấy icon 🚫👥 không chữ, C rời → D vào được (TC-PARTY-17-4-1). Đóng |
| BUG-041-10 | Medium | Tính năng thiếu (chip Chơi cùng ở Hành trình) | Chip `journey-party` chỉ có icon Chơi cùng, KHÔNG có trạng thái xám khi chưa nối phòng và chấm xanh khi có bạn đang chờ (AC-PARTY-22-7); do đó không có gì để tắt khi bạn rời. Tái hiện: Hành trình → xem chip 👥 ở cả hai cỡ (DOM không có lớp/dấu chấm trạng thái; `screens.tsx` chỉ vẽ `CoopIcon`). Cần PO xác nhận AC-22-7 có nằm trong 0.4.1 không | TC-PARTY-22-7-1, 22-7-2 | Helen · `TC-PARTY-22-7-1_journeys-667x375.png` | Mở lại (đợt 3). Tái hiện: bản dựng mới, tài khoản mới → Hành trình (chưa từng mở sảnh trong phiên) → chip 👥 `journey-party` có lớp `idle` nhưng icon vẫn đủ màu: computed `filter` của `.coop-icon` = `none` (cả 667×375 và 932×430; ảnh `tc041-run3/TC-PARTY-22-7-1_journeys-667x375.png`). Luật xám/chấm xanh nằm ở `lobbyNet.css`, chỉ nạp cùng gói sảnh (xem BUG-041-17). Chấm xanh khi có bạn chờ và tắt khi bạn rời: chưa dựng được ở Hành trình (⬅ ở sảnh = rời phòng) → TC 22-7-2 TBD |
| BUG-041-11 | Medium | Lỗi code / mơ hồ AC (đổi bản đồ khi đang đếm) | C đổi sang bản đồ của nhóm NGAY KHI đang đếm 3-2-1 (còn ≥ 1 s) nhưng KHÔNG được vào ván chung: ván vẫn bắt đầu với 2 bé, 🔀 biến mất, C ở lại sảnh (cả khi C đã bấm sẵn sàng trước, cả khi chưa). AC-PARTY-22-5 ghi "C đổi sang bản đồ của bạn trước khi vào ván thì cùng vào chung". Tái hiện: 3 máy trong phòng, A,B chọn Mỏ, C chọn Rừng → B sẵn sàng → khi `lobby-count` hiện, C chạm Mỏ → chờ ván mở → đếm `heroes` = 2. Có thể là thiết kế (nhóm chốt lúc bắt đầu đếm) → PO chốt, sửa AC hoặc code | TC-PARTY-22-5-2 | Helen · `specs/l2c.spec.ts` | Đã đóng (DECISIONS BUG-041b: khác bản đồ = khác nhóm, LOB-01). Đợt 3 chạy lại TC-PARTY-22-5-2 hai biến thể: hành vi giữ nguyên (ván 2 bé, C ở sảnh ⏳) → ca chấm Pass*; cần BA/QC sửa kỳ vọng AC-PARTY-22-5 |
| BUG-041-12 | Medium | Lỗi code (nối lại sau 150 s) | Bé rớt mạng QUÁ 150 s, khi mạng trở lại vẫn ở màn chơi cũ (mê cung đóng băng, không thông báo, không về sảnh) ít nhất 2 phút, dù máy chủ đã nhả ghế (A,B thấy ghế C `removed`) và ván A,B chạy tiếp. Tái hiện: ván 3 máy → ngắt C 200 s bằng `partyDrop(200000)` → nối lại → quan sát C thêm 2 phút (`specs/l5b.spec.ts`). Mong đợi (TC 22-6-3): chỗ đã nhả, C ở sảnh | TC-PARTY-22-6-3 (mốc 200 s) | Helen · `TC-PARTY-22-6-3_C-200s-sau-noi-lai-667x375.png` | Đã đóng (DECISIONS BUG-041c: rớt quá 150 s → toast "Đội nghỉ rồi" + về làng là đúng; spec cũ kiểm sai). Đợt 3 chạy lại mốc 200 s: C về Làng (ảnh `tc041-run3/TC-PARTY-22-6-3_C-200s-sau-noi-lai-667x375.png`) → TC-PARTY-22-6-3 Pass* |
| BUG-041-13 | Medium | Lỗi code (chủ phòng rớt khi đang đổi đồ ở sảnh) | Chủ phòng C rớt giữa lúc A→B đang đếm 5 s ở SẢNH (chưa vào ván): giao dịch của A và B treo ở bước đếm 151 s (tới khi relay đóng phòng sau 150 s), trong thời gian đó A,B không mời lại được. AC-PARTY-23-8 ghi "chủ phòng rớt → giao dịch huỷ". Vì chưa vào ván nên không có chuyển quyền chủ phòng (chuyển quyền chỉ ở ván). Tái hiện: 3 máy trong phòng sảnh → A mời B, ✔, ✔ → đếm → ngắt C ở giây 3 → quan sát A,B. Vàng/đồ hai bên giữ nguyên (không mất) | TC-PARTY-23-8-2 | Helen · `specs/t6.spec.ts` | Đã verify đợt 3 (Pass): chủ phòng rớt ở giây ~3 → A/B thoát bước đếm sau 3 s (trước 150 s), vàng/đồ nguyên, A mời lại được (TC-PARTY-23-8-2). Đóng |
| BUG-041-14 | Low | Lỗi test hoặc giao diện (bảng Thú cưng ở 667) | `tests/e2e/mobile_shell.spec.ts` "MOBILE · se 667x375" đỏ: bảng Thú cưng (`12-pet`) có `div.base-body.single` cuộn dọc 347>309 (80 % màn) — vi phạm "không cuộn dọc ở 667×375". Tái hiện: `PW_PORT=<cổng> npx playwright test tests/e2e/mobile_shell.spec.ts -g "se 667x375"`. Không thuộc balo nhưng cùng khung `base-body` (đang bị sửa dở) | TC-BAG-06-2 (ghi chú) | Helen · log `mobile_shell` | Đã verify đợt 3 (Pass): `mobile_shell.spec.ts` "se 667x375" xanh (bảng Thú cưng không cuộn) và "pixel7 915x412" xanh. Đóng |
| BUG-041-15 | Medium | Hiệu năng/đồng bộ (cần đo lại) | Độ trễ đồng bộ ván chung 3 máy qua relay thử đo 4,5–7,8 s cho vị trí bé (17-2-2) và 1,9–3,9 s cho tổng chìa (21-1-1) khi máy chạy test tải 36–55 trên 10 lõi; chỉ một lần máy rảnh hơn đo 0,32–0,84 s (đạt ≤ 1 s). Chưa kết luận là lỗi sản phẩm hay do máy thử: cần đo lại trên thiết bị thật/mạng thật. Tái hiện: `specs/lat.spec.ts` (3 trang, `partyMove` ở host rồi đo tới khi hai máy kia thấy bé tới ô) | TC-PARTY-17-2-2, 21-1-1 | Helen · `specs/lat.spec.ts`, `specs/l4b.spec.ts` | Mở (đo lại khi load < 10 — chưa có lúc rảnh). Đợt 3: lat.spec (load 17–21) 6 mẫu vị trí 730/830/724/696/606/553 ms (trung vị 0,7 s, đều ≤ 1 s) và giữ nối 3 phút 0 lần rớt; l1.spec (load ~20) mẫu xấu nhất 1859 ms; đợt 2 (load 36–54) 4,5–7,8 s. Số đo phụ thuộc tải máy, chưa kết luận lỗi sản phẩm |
| BUG-041-16 | Medium | Lỗi code (đổi đồ, màn đếm bên mua treo) | Bên mua B rớt mạng lúc đang đếm 5 s; bên bán A thấy huỷ. Khi B nối lại, màn đổi đồ của B VẪN hiện bước đếm "…" (✕ ✔ ➜ …) vô thời hạn (quan sát ≥ 60 s) và không hiện lời mời mới của A; nút ✖ (`trade-cancel`) thử chạm không ăn trong 3 s (tap timeout, chưa rõ vì sao), nút ✕ đóng (`trade-close`) thoát được. Vàng/đồ KHÔNG lệch (B 500 / prep 0). Bé chưa biết đọc sẽ kẹt trước màn đếm treo. Tái hiện: 2 máy trong phòng Internet, A mời món Thường, B ✔, A ✔ → khi A thấy vòng đếm 2 s, ngắt mạng B (hook `__drop`) → đợi A thấy ✖/kết quả, 14 s sau nối lại B → xem `[data-testid=trade]` ở B: `data-step="count"`; A mời lại → B không nhảy sang `invite` tới khi bấm `trade-close`. Nguyên nhân gần nhất: trạng thái bước của B không bị dọn khi giao dịch bị huỷ lúc B vắng | TC-PARTY-23-10-3, 23-8-3 (làm 23-10-3 chỉ Pass*) | Helen · `tc041-run3/BUG-041-16_B-man-dem-treo-932x430.png`, `specs/t2.spec.ts`, `t5.spec.ts` | Đã sửa, chờ verify (Sven 26/12, K-251226-36): rớt khỏi phòng → giao dịch chưa chốt tự huỷ ở máy bé (màn đếm đóng), và lời mời mới của host dọn giao dịch cũ còn sót; e2e `trade.spec.ts` ca "bên mua rớt lúc đếm"
| BUG-041-17 | Medium | Lỗi code (CSS nạp lười) | Chip 👥 ở Hành trình không xám ở lần vào đầu tiên: luật `.party-chip.idle .coop-icon { filter: grayscale(1) }` và chấm xanh `.party-dot` nằm trong `src/ui/lobbyNet.css`, mà tệp này chỉ được nạp cùng gói sảnh (`lobby-*.css`, nạp lười khi mở sảnh). Tái hiện: tài khoản mới → Hành trình (không mở sảnh) → đọc computed `filter` của `.party-chip .coop-icon` = `none`; mở sảnh một lần rồi quay lại thì xám. Sửa gợi ý: đưa 3 luật `.party-chip*` sang `race.css`/`styles.css` (gói chính) | TC-PARTY-22-7-1 (BUG-041-10 mở lại) | Helen · `tc041-run3/TC-PARTY-22-7-1_journeys-667x375.png`, `specs/z10.spec.ts` | Mới (Medium)


## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.32 | 2026-12-26 | BUG-041-08 phần rớt > 150 s + BUG-041-16: Đã sửa, chờ verify (hai pha, hoàn 24 giờ chỉ bên đưa vàng, màn đếm tự đóng khi rớt) | (Dev FE) Sven (FE-4) |
| v1.31 | 2026-12-26 | Mục 14 đợt 3: verify BUG-041-05/06/07/09/13/14 Đã verify, -08 một phần, -10 Mở lại, -11/-12 ghi đã đóng, -15 số đo mới; +BUG-041-16 (màn đếm bên mua treo), +BUG-041-17 (chip Chơi cùng không xám lần đầu) | (Tester) Helen (QT-1) |
| v1.30 | 2026-12-26 | Mục 14: BUG-041-05..15 từ TC-041 đợt 2 (nhập sai mã im lặng, Balo rm/ô chọn, mất tDo kẹt đổi đồ, phòng đầy chữ, chip Chơi cùng, đổi bản đồ khi đếm, nối lại >150 s, chủ phòng rớt khi đổi đồ, bảng Thú cưng 667); BUG-041-01..04 → Đã sửa, đã verify | (Tester) Helen (QT-1) |
| v1.29 | 2026-12-26 | Mục 13: BUG-041-01..04 từ TC-041 đợt 1 (balo, nút Chơi cùng, 💾✓, spec mobile_shell) | (Tester) Helen (QT-1) |
| v1.28 | 2026-12-26 | BUG-VID-02 → Đã sửa, chờ QA | Hank (FE-2) |
| v1.27 | 2026-12-25 | Mục 12: BUG-VID-02 Mở (phòng xoay chơi 3 người), BUG-VID-03 không phải lỗi | Ben (TL-1), Jarvis ghi |
| v1.26 | 2026-12-15 | BUG-L2-01, L2-02 → Đã sửa (B15, PD-468; crystal.test 12/12 lúc 15/12 22:34) | Jarvis |
| v1.25 | 2026-12-14 | BUG-A-08 → Hoãn – bản sau (PD-470) | Mia (PO-1) |
| v1.24 | 2026-12-14 | +BUG-A-08 (TC-VIL-04-2, từ P6I-rerun.md) | Anna (QT-2) |
| v1.23 | 2026-12-14 | BUG-H-02 đóng (PD-457 CHỐT B) | Mia (PO-1) |
| v1.22 | 2026-12-14 | BUG-H-02: ghi định nghĩa "cửa" = ô exit, TC-M4MINE-14-3/SWAMP-14-3, chờ PO chốt PD-457 TẠM | June (QT-4) |
| v1.21 | 2026-12-13 | BUG-L7-04 Đã sửa, chờ QA | Sven (FE-4) |
| v1.20 | 2026-12-13 | Gộp B10 S5-a+c: giữ trạng thái cả hai (BUG-L7-05..09 Đã sửa, chờ QA) | Ben (TL-1) |
| v1.19 | 2026-12-13 | Thêm mục 11 BUG-ESC-01 (bot hộ tống qua cầu Lâu Đài), Đã sửa, chờ QA; gộp B9b (Ben TL-1) | Hank (FE-2) |
| v1.18 | 2026-12-13 | BUG-L6-01 → Đã sửa, chờ QA (Chém Quét báo 1,0 s); gộp B9b vào integrate/0.4.0 (Ben TL-1) | Mason (FE-3) |
| v1.17 | 2026-12-13 | Gộp B9a fix/m4-s4c-rotroom: BUG-S4C-01 → Đã sửa, chờ QA (bot phòng xoay) | Ben (TL-1) |
| v1.16 | 2026-12-13 | Gộp B8 test/forest-cart-hp: giữ cả hai (S4-b/c + BUG-L4-04 ca xe máu Rừng đạt) | Ben (TL-1) |
| v1.15 | 2026-12-13 | Gộp B8 S4-b+c: giữ trạng thái cả hai (BUG-L5-01, L6-02..05 Đã sửa, chờ QA; thêm BUG-S4C-01) | Ben (TL-1) |
| v1.15 (nhánh cart-hp) | 2026-12-13 | BUG-L4-04: ca xe máu Rừng TC-QUEST-02-3 sửa test, `it.fails` → `it` (đạt) | Will (FE-1) |
| v1.14 | 2026-12-13 | Gộp B7 test/m4-pd-align: BUG-L4-04/05 giữ "Đã sửa" (S3-c) + thêm TC-QUEST-02-3 Rừng (dấu giả đạt; ca xe máu test còn it.fails) | Ben (TL-1) |
| v1.13 | 2026-12-13 | Gộp B7 S3-c: giữ trạng thái cả hai (BUG-L4-01/04..08 Đã sửa, chờ QA) | Ben (TL-1) |
| v1.13 (nhánh pd-align) | 2026-12-13 | BUG-L4-04/05 thêm TC-QUEST-02-3 Rừng (cùng mẫu `escort`/`thief`), ghi lệch PD-445 | Will (FE-1) |
| v1.13 (nhánh S4-bc) | 2026-12-13 | S4-b/S4-c: BUG-L5-01, L6-02..05 → Đã sửa, chờ QA; thêm BUG-S4C-01 (bot kẹt phòng xoay) | Mason (FE-3) |
| v1.14 (nhánh rotroom) | 2026-12-13 | BUG-S4C-01 → Đã sửa, chờ QA (bot phòng xoay) | Hank (FE-2) |
| v1.13 (nhánh S5-ac) | 2026-12-13 | S5-a/S5-c: BUG-L7-05, L7-06, L7-07, L7-08, L7-09 → Đã sửa, chờ QA | Sven (FE-4) |
| v1.12 | 2026-12-13 | S6-a: BUG-L8-01, BUG-L8-02 → Đã sửa, chờ QA | Hank (FE-2) |
| v1.11 | 2026-12-13 | S5-b: BUG-L7-01, L7-02, L7-03 → Đã sửa, chờ QA | Sven (FE-4) |
| v1.10 | 2026-12-13 | S4-a: BUG-L5-04..09 → Đã sửa, chờ QA | Mason (FE-3) |
| v1.10 (nhánh S3-c) | 2026-12-13 | S3-c: BUG-L4-01, 04, 05, 06, 07, 08 → Đã sửa, chờ QA | Hank (FE-2) |
| v1.09 | 2026-12-13 | S3-b: BUG-L4-02, BUG-L4-03 → Đã sửa, chờ QA | Sven (FE-4) |
| v1.08 | 2026-12-13 | Gộp S3-a: giữ trạng thái S2-c + S3-a | Ben (TL-1) |
| v1.07 | 2026-12-13 | Gộp S2-c: BUG-L2-09 Đã sửa, giữ trạng thái S2-a/S2-b | Ben (TL-1) |
| v1.07 | 2026-12-13 | S3-a: BUG-L3-03..07 (quái Đầm) → Đã sửa · chờ QA (03/05/06 theo PD-412/413/414: giữ số game, thêm đạn bay/lóe trắng) | Mason (FE-3) |
| v1.06 | 2026-12-13 | Gộp S2-a + S2-b: giữ trạng thái cả hai | Ben (TL-1) |
| v1.05 | 2026-12-13 | S2-a: BUG-L2-05, L2-06, L3-01, L3-02 → Đã sửa · chờ QA | Mason (FE-3) |
| v1.05 | 2026-12-13 | BUG-L2-08 → Đã sửa (S2-b: cua máy đào ở làng) | Sven (FE-4) |
| v1.05 | 2026-12-13 | BUG-L2-09 → Đã sửa (S2-c) | Hank (FE-2) |
| v1.04 | 2026-12-13 | Thêm mục 7 (Lô 4: BUG-L4-01..08), 8 (Lô 6: BUG-L6-01..05), 9 (Lô 7: BUG-L7-01..09, có 1 High), 10 (Lô 8: BUG-L8-01..02) | Anna (QT-2) |
| v1.03 | 2026-12-13 | Thêm mục 5 (Lô 3: BUG-L3-01..07) và mục 6 (Lô 5: BUG-L5-01..09); BUG-A-03 → Đã biết · Won't fix (PD-411, Harry 13/12) | Anna (QT-2) |
| v1.02 | 2026-12-13 | Thêm mục 4: 9 lỗi Lô 2 test tự động BUG-L2-01..09 | June (QT-4) |
| v1.01 | 2026-12-13 | Thêm cột Trạng thái theo PD-401..406 cho 25 mã; ghi PD-406 cho TC-M4X-10-1 | June (QT-4) |
| v1.00 | 2026-12-13 | Bản đầu: gộp Helen 7, Anna 7, Tiara 7, June 4 = 25 mã | June (QT-4) |
