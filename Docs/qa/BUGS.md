# BUGS · bảng gộp P6A + P6B (Hộ vệ, Xạ thủ, Pháp sư, điều khiển + LAN + đua)
Phiên bản: v1.00 · 2026-12-13 · June (QT-4, QC lead)

Gộp từ 4 tệp gốc (không sửa tệp gốc), đọc ở phiên bản: `bugs/Helen.md` v1.01 (Hộ vệ), `bugs/Anna.md` v1.01 (Xạ thủ), `bugs/Tiara.md` v1.01 (Pháp sư), `bugs/June.md` v1.00 (điều khiển + LAN + đua). Tổng **25 mã**; 5 nhóm trùng (cùng một lỗi báo nhiều lần) nên còn **18 lỗi riêng biệt**. Không có lỗi mức chặn (Critical/High). Quy đổi mức gốc: "nên sửa" = **Medium**, "nhỏ" = **Low**. Ảnh và số đo chi tiết nằm trong tệp gốc (cột "Tệp gốc"). Nếu tệp gốc có mã mới sau ngày này, chạy lại đối chiếu (mục 3).

## 1. Bảng tổng
| Mã gốc | Mức | Tái hiện ở nghề | Trùng / liên quan | Màn | Tóm tắt | TC | Gợi ý PIC | Tệp gốc |
|---|---|---|---|---|---|---|---|---|
| BUG-A-01 | Low | Xạ thủ, Pháp sư | N1: T-01, T-07 | Thành Cổ, Lâu Đài | Bot tự chơi kẹt giữa map (chưa chắc lỗi game: có thể bot không giải cơ chế phòng xoay/đĩa) | (chạy map đầy đủ) | Dev (xác nhận map giải được bằng tay) | Anna |
| BUG-A-02 | Medium | Xạ thủ; Pháp sư khi bật god | N2: T-03 | Boss Đầm (+ Thành, Lâu Đài) | Boss hồi đầy máu, bé bị đưa về điểm đầu giữa trận dù bật god | (boss, không có TC Thủ công) | Dev (quy tắc reset); PO xác nhận | Anna |
| BUG-A-03 | Medium | Xạ thủ, Pháp sư (Hộ vệ chưa ghi) |  | Rừng, Mỏ, Thành Cổ, Lâu Đài | Quái báo trước tấn công ngay lúc tải màn (5–6 ô cách bé), không có khoảng đệm đầu màn | (vào màn) | PO (khoảng đệm bao lâu) rồi Dev | Anna |
| BUG-A-04 | Low | Xạ thủ, Pháp sư | N3: T-04 | Lâu Đài | Kim cương vàng khảm mỗi ô (~43 px), không phải mỗi 3 ô | TC-M4CASTLE-01-1 | Designer (xác nhận kỳ vọng; nếu "mỗi ô" đúng thì sửa TC/AC) | Anna |
| BUG-A-05 | Low | Xạ thủ, Pháp sư (2 điểm mẫu) |  | Thành Cổ | Vạch dẫn chủ yếu cam/vàng, chưa thấy đỏ/lime | TC-M4GEAR-01-2 | Designer | Anna |
| BUG-A-06 | Low | Xạ thủ, Pháp sư, Hộ vệ | N4: H-03 (liên quan J-04) | Mỏ, Đầm, Thành, Lâu Đài | Khung "MỤC TIÊU" y hệt mọi vùng: "Tìm chìa khóa hình lá…" | (HUD mục tiêu) | Designer / PO (chữ theo vùng có chủ ý không) | Anna |
| BUG-A-07 | Low | Xạ thủ, Hộ vệ, Pháp sư | N5: H-04, T-05 | Mỏ Pha Lê | trace-check báo giả "lấn tường" khi bé đi qua cửa pha lê đã mở (dump ghi `#`, không có sự kiện mở) | (công cụ trace-check) | Dev (Will FE-1: ghi sự kiện ô động hoặc checker bỏ qua `cdoor`) | Anna |
| BUG-H-01 | Medium | Hộ vệ |  | Mỏ, Đầm, Thành Cổ, Lâu Đài | Khiên không giảm sát thương đòn vòng/AoE (81→81, 179→179…) trong khi đòn trực diện giảm ×0,5 | TC-CLASS-06-1 | PO/BA (có phải ngoại lệ không) rồi Dev | Helen |
| BUG-H-02 | Low | Hộ vệ |  | Mỏ, Đầm | Trạm an toàn gần lối ra nhất cách 26 ô (Mỏ), 44 ô (Đầm) | TC-M4MINE-14-2, TC-M4SWAMP-14-2 | QC (định nghĩa "cửa phòng boss") rồi PO | Helen |
| BUG-H-03 | Low | Hộ vệ, Xạ thủ, Pháp sư | N4: A-06 (liên quan J-04) | Mỏ, Đầm, Thành Cổ, Lâu Đài | Khung "MỤC TIÊU" giống mọi vùng, chữ "hình lá" chỉ hợp Rừng | (HUD mục tiêu) | Designer / PO (gộp với A-06) | Helen |
| BUG-H-04 | Medium | Hộ vệ, Xạ thủ, Pháp sư | N5: A-07, T-05 | Mỏ, Đầm, Lâu Đài | trace-check báo giả "lấn tường" 15/52 tệp: ô cơ chế đổi được (cdoor, mrubble, bgap, lstair) bị coi là tường (công cụ test, không phải lỗi game) | TC-CORE-01-1 | Dev (Will FE-1: ghi trạng thái ô động vào dump, phát sự kiện khi cơ chế mở) | Helen |
| BUG-H-05 | Low | Hộ vệ |  | Lâu Đài | 1/2 464 đòn cận chiến trúng ở dist 95,7 > reach 90 (hero đang lùi) | TC-CORE-02-1 | Dev (xác nhận có chủ ý không) | Helen |
| BUG-H-06 | Low | Hộ vệ |  | Đầm, Thành Cổ, Lâu Đài | Trace cắt âm thầm ở 400 000 dòng, trace-check vẫn báo ĐẠT | (công cụ trace) | Dev (thêm dòng `truncated` hoặc tăng trần) | Helen |
| BUG-H-07 | Low | Hộ vệ |  | Mỏ, Đầm | Báo trước Tinh Thể 1000 ms (AC 0,6 s), Nấm Lao Sương báo 1200 ms, nghỉ 2000 ms: AC lệch code | TC-M4MINE-09-1, TC-M4SWAMP-09-1, TC-M4SWAMP-09-2 | PO/BA/QC (chốt con số đúng) | Helen |
| BUG-T-01 | Low | Pháp sư; Xạ thủ (A-01) | N1: A-01, T-07 | Thành Cổ | Bot Pháp sư đứng im 346 s, mana không đổi (không bắn) dù quái trong tầm 6 ô | (chạy map đầy đủ) | Dev (bot gậy phép) | Tiara |
| BUG-T-02 | Low | Pháp sư (cấp 33, 379 máu) |  | Boss Thành Cổ | Một đòn quét 900 ms hạ trọn bé đứng sát boss 2–3 ô | (boss) | PO (cân bằng) | Tiara |
| BUG-T-03 | Low | Pháp sư; Xạ thủ (A-02) | N2: A-02 | Boss Đầm, Thành, Lâu Đài | Bật god vẫn bị đưa về điểm đầu và boss hồi đầy (chỉ bản dev) | (boss) | Dev (công cụ test) | Tiara |
| BUG-T-04 | Low | Pháp sư, Xạ thủ (A-04) | N3: A-04 | Lâu Đài | Kim cương cách ~43 px = mỗi ô (tái hiện A-04) | TC-M4CASTLE-01-1 | Designer | Tiara |
| BUG-T-05 | Low | Pháp sư, Hộ vệ, Xạ thủ | N5: A-07, H-04 | Mỏ Pha Lê, Lâu Đài | trace-check báo giả (5/18 tệp): ô cửa pha lê, đá đổ, cầu thang ánh sáng đã mở vẫn là `#` | (công cụ trace) | Dev (Will FE-1) | Tiara |
| BUG-T-06 | Low | Pháp sư |  | mọi vùng | Trace thiếu sự kiện `blocked`, cờ `targetable`/`locked`, tên đòn boss nên không chứng minh được 12/216 ca không sát thương | TC-M4MINE-15-1, TC-M4X-03-1 | Dev (bổ sung trường trace) | Tiara |
| BUG-T-07 | Low | Pháp sư | N1: A-01, T-01 | Đầm Lầy Sương | Bot đứng đẩy vào khoảng cầu hỏng `bgap` tới hết 200 s, 0/3 hạt tới lối ra (bot không có logic sửa cầu) | TC-M4X-06-1 | Dev (bot; người chơi thật sửa được cầu) | Tiara |
| BUG-J-01 | Low | Xạ thủ (cảm ứng 667, 932) |  | Mọi mê cung | Ngón đặt xuống trên bản đồ nhỏ mở bản đồ lớn, bé không đi (cần ảo không nhận) | TC-MOBILE-01-1, TC-UI-03-1 | Designer (chủ ý?) rồi Dev | June |
| BUG-J-02 | Low | Xạ thủ cấp 50 |  | Rừng | Toast khoá nút L/␣ nói "mở ở cấp 40/50" dù bé đã cấp 50 và nhãn là "Nghi thức" | (HUD kỹ năng khoá) | PO/Designer (câu chữ) | June |
| BUG-J-03 | Low | Xạ thủ |  | 🏁 Đường Đua, ⚡ Hành lang bẫy | Đường đua không quái nhưng vẫn hiện K, L, ␣, E, bình Máu | TC-RACE-02-1, TC-RACE-05-1 | Designer | June |
| BUG-J-04 | Low | Xạ thủ | liên quan A-06 | ⏱ Nhanh | Hai đồng hồ (⏱ 3 phút và "Ngày · còn 5:00") và mục tiêu dài | TC-RACE-01-1 | PO (ngày/đêm trong Nhanh?) rồi Designer | June |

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

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu: gộp Helen 7, Anna 7, Tiara 7, June 4 = 25 mã | June (QT-4) |
