# K-251231-681 · Soát độc lập TC-097G Giáp + T4 v1.02
Phiên bản: v1.00 · 2026-12-31 · (QC) Anna (QT-2) · thẻ K-251231-681 · chỉ báo lỗi, không sửa TC / US / TECH · không chạy TC · kết luận: **ĐẠT CÓ ĐIỀU KIỆN** (0 Cao, 4 Trung, 9 Thấp)

Đối tượng: `Docs/qa/TC-097G-GIAP-T4.md` v1.02 (June, `2582ee0e`, `origin/docs/tc-093`; 100 TC).
Đối chiếu (đọc 31/12/2026, `origin/docs/us-093`): `US-097-GIAP-T4.md` v1.02 (Mia, `e6c680c4`), `PO-DECISIONS.md` PD-674..680, `TECH-GIAP-T4-097.md` v1.00 (Ben, `22a1b670`); dữ liệu `origin/release/0.9.7` (`skills.json`, `combat.json`, `talents.json`, đọc bằng `git show`).

## 1. Kiểm bằng máy (script riêng, không dùng số tự báo)

| Kiểm | Số TC tự báo | Số đo lại | Kết quả |
|---|---|---|---|
| Mã AC lấy từ cột 1 bảng AC của US v1.02 | 89 | 89, 0 trùng | khớp |
| AC không có TC / TC trỏ AC lạ / TC có AC lệch số | 0 / 0 / - | 0 / 0 / 0 | khớp |
| Mã TC | 100 | 100, 0 trùng (89 + P-1..3 + X-1..8) | khớp |
| Ưu tiên High / Medium / bỏ | 83 / 13 / 4 | 83 / 13 / 4 | khớp |
| Loại vitest / e2e / tay / bỏ | 74 / 17 / 5 / 4 | 74 / 17 / 5 / 4 | khớp |
| TC có `[TẠM-…]` ở cột Mở | 34 | 34 (theo từng US khớp bảng §1: 8/6/4/3/2/1/0/2/3/0/5) | khớp; xem T-1 về `[tạm]` của 4-6 |
| TC ⏱900 s | 23 | 23 | khớp |
| Chữ "hoãn vỡ" | 0 | 4 lần, cả 4 là câu phủ định / lịch sử (2-11, §4.1, §4.3, Lịch sử) | xem T-3 |
| `breakCdMs.boss` | 0 | 2 lần, đều là ca âm có chủ ý (1-1, §4.1 PD-678); không còn `breakCdMs.boss` như khoá dùng | đạt; xem T-2, M-1 |

## 2. Dữ liệu `origin/release/0.9.7` (đọc bằng `git show`, mục 5 của thẻ)

- `skills.json` có 18 chiêu (guardian / ranger / mage). KHÔNG có trường `tier`: chiêu kho T3 chỉ suy ra từ hậu tố `_3` và phím SPACE: `light_dome_3` (Hộ vệ, `counterMul` 0, **không có tham số sát thương**), `star_rain_3` (Xạ thủ, `damageMul` 2,2), `light_storm_3` (Pháp sư, `damageMul` 2,4). Hộ vệ không có số biên đọc được; chưa có số biên nào ghi tên "biên chiêu kho T3". Sát Thủ / Dược Sĩ không có trong tệp (đúng, không T4).
- `combat.json` chưa có khoá `engineArmor` (đúng: S97-19 chưa làm). `talents.json`: `t4Live: false`, 24 nút `t1..t4` đều `auto: true`, `cost: 0` (khớp 5-1); gate T3 là cấp 30 + `TL-<nghề>-30`.
- Kết luận: 6-4 và 5-2 đúng khi dựa vào nhánh TBD, nhưng xem M-3.

## 3. Phát hiện

| # | Mức | Mã TC | Phát hiện | Đề xuất |
|---|---|---|---|---|
| M-1 | Trung | 1-1 | Kỳ vọng nói khoá lồng `breakCdMs.boss` / `.elite` là sai (nạp lỗi) nhưng bảng 17 ca xấu KHÔNG có dòng nào đưa khoá lồng vào. Bản sai "nạp được cả khoá lồng làm dự phòng" vẫn qua đủ 17/17 (dòng bỏ khoá phẳng không có khoá lồng đi kèm). | Thêm ca thứ 18: chỉ có `breakCdMs: {boss, elite}`, không có khoá phẳng, phải nạp LỖI; và ca có cả hai, cũng phải lỗi hoặc bỏ lồng. Cập nhật "17" thành "18". |
| M-2 | Trung | 1-5, 3-6, 7-4 (và 3-1) | Kỳ vọng ghi "bản tắt khớp `v0.9.6` / số từng đơn vị = v0.9.6", nhưng bước chỉ so tắt với bật cùng mã. Nếu bản sai làm đổi đường tắt (cả hai trạng thái cùng sai), TC vẫn xanh. Chỉ P-1 / 10-3 gắn với ảnh băm chụp trên tag `v0.9.6` (TECH B4). 3-1 so Lối bật / tắt bằng probe trên cùng mã, không có tham chiếu tag. | Ở 1-5, 3-6, 7-4 ghi rõ nguồn so: ảnh băm `armorParity.v096.json` chụp trên tag `v0.9.6` (hoặc chạy cùng hàm ở worktree `--detach v0.9.6`), hoặc bỏ chữ "= v0.9.6" khỏi kỳ vọng và trỏ sang P-1. 3-1: thêm đối chiếu số `bossDmg` với giá trị ghi trên `v0.9.6`. |
| M-3 | Trung | 6-4 | (a) Chữ "6/6 nghề" sai: có 3 nghề có T4 (Hộ vệ, Pháp sư, Xạ thủ) và 6 Lối; biên chiêu kho T3 "cùng nghề" dùng chung cho 2 Lối. (b) Theo §2: Hộ vệ không có số biên đọc được và `skills.json` không có trường T3, nên ca Hộ vệ luôn rơi vào nhánh "TBD, không Fail"; phần chiêu kho của chiêu T4 vượt biên không bao giờ đỏ ở Hộ vệ. (c) Chưa nói cách xác định "chiêu kho T3" (hậu tố `_3`? phím SPACE?). | Sửa "6/6 nghề" thành "6 Lối / 3 nghề". Ghi cách chọn chiêu T3 cùng nghề (id `_3`). Nêu rõ Hộ vệ chưa có số biên: TBD PIC Kane có hạn, không để TBD vô thời hạn; đề xuất BA/Mia: AC cần nói biên Hộ vệ là gì (chiêu khiên không có sát thương). |
| M-4 | Trung | 2-11 | Ca A gộp 3 trạng thái (`phase_change` / `dormant` / giáp tự bọc) và ca B gộp 3 loại khiên trong một dòng; bản sai chỉ tích thanh ở một trạng thái vẫn qua nếu Tester chỉ chọn một. 1-11 đã tách 6 dòng nhưng 2-11 chưa. Giá trị G "ghi lại" không cố định, ca C "đưa thanh vượt ngưỡng" không nêu số. | Tách bảng theo từng trạng thái (6 dòng như 1-11); đặt G cụ thể (ví dụ ngưỡng − 1 = 1 199 với M = 10 000) để bản sai tích-khi-bất-tử vỡ ngay lúc hết bất tử. |
| T-1 | Thấp | 4-6 | Nhãn `[tạm]` chữ thường trong cột Mở trong khi 34 TC khác dùng `[TẠM-…]`; chữ thường là nhãn mà 6-8 quét như chữ cấm trên màn bé. Số 34 đúng vì 4-6 không được tính, nhưng ngưỡng 0,1 % thực chất cũng là giá trị tạm. | Đổi thành `[TẠM-QC-ngưỡng ảnh]` và tính 35, hoặc ghi rõ lý do không tính. |
| T-2 | Thấp | 8-4 | Còn `breakCdMs` trần ("khoảng cách hai lần vỡ giáp ≥ `breakCdMs`"): không còn là khoá nào sau PD-678. | Đổi thành `breakCdMsBoss`. |
| T-3 | Thấp | 2-11 | Cột Kết quả chứa cụm "không có chuyện hoãn vỡ" (và dòng Lịch sử / §4): một `git grep 'hoãn vỡ'` vẫn ra dòng. | Đổi thành "vỡ chờ = 0" (cụm đã dùng ở cùng ô) để quét sạch. |
| T-4 | Thấp | 5-2 | Ca âm "cấp 39 (xong Thử Lòng)" không đạt được trong game vì `TL-<nghề>-40` có `minLevel: 40`; phải ép dữ liệu. AC 5-2 trong US v1.02 chưa có chữ "đạt T3 theo nút" (chỉ có ở PD-680), ca âm thứ 3 của TC đi trước AC. | Ghi "ép dữ liệu" cho ca 39; đề xuất BA đưa điều kiện T3 vào chữ AC 5-2. |
| T-5 | Thấp | X-4 | Ngưỡng "thời gian ≥ thời gian không Lối × 0,8" là số mới ngoài AC / PD, và lỏng hơn 8-3 (1 − 16,7 % = 0,833). | Dùng 0,833 (tham chiếu 8-3) hoặc bỏ số, trỏ 8-3. |
| T-6 | Thấp | 2-10, 8-1 | Cột Loại ghi `vitest` nhưng bước là bench fps / Chromium + bot, Khổ A. | Đổi Loại thành `e2e` (hoặc ghi "vitest + bench"). |
| T-7 | Thấp | P-1 | Kỳ vọng "T4 khoá (nút 🔒)": 5-9 / X-7 đã chốt không so ký tự emoji. | Đổi thành "icon khoá (id khung như 5-8)". |
| T-8 | Thấp | 7-7 | Mẫu `git grep "mua T4\|mua được T4"` bắt cả câu hợp lệ "không mua T4", đỏ nhầm. | Dùng mẫu "mua được T4" hoặc nêu danh sách dòng được phép. |
| T-9 | Thấp | §1, X-1, X-6 | Master đếm "96 TC chạy được" gộp X-1 / X-6 (chỉ ghi nhận, không Pass / Fail); X-1 / X-6 còn Ưu Medium và nằm trong lô L3. 2-4 (b), 2-11 và 1-11 chỉ cover boss; elite bất tử (ward / khiên, TECH GA2 / J5) không có TC. | Ghi thêm "94 TC tính Pass / Fail + 2 ghi nhận". Elite bất tử: đề xuất BA / Mia xem có cần AC (NO-EXTRA: không tự thêm TC). |

## 4. Kiểm 7 điểm của thẻ

| # | Nội dung | Kết quả |
|---|---|---|
| 1 | Truy vết 89 AC / 100 TC, 0 thiếu, 34 [TẠM] | Đạt (mục 1). |
| 2 | Kỳ vọng đo được, bản sai bị đỏ | Phần lớn đạt: số cụ thể, đo số trừ máu thực, ca biên tick 59 / 60, 8 dòng 2-1, ngưỡng 1 199 / 1 200. Thiếu: M-1, M-2, M-4. |
| 3 | "Giống 0.9.6" chỉ khi `t4Live = false`, ảnh băm trên tag `v0.9.6` | Đạt ở P-1, 10-3, P-3, X-1 / X-6 (bundle thật từ tag). 7-2 / P-2 đúng (golden n = 1, engines null) và không đòi từng bit khi bật. Chưa đạt ở 1-5, 3-6, 7-4, 3-1 (M-2). |
| 4 | 2-11 ba ca bất tử / khiên / đối chứng | Có đủ ba ca A / B / C, "vỡ chờ" = 0, không còn hoãn vỡ; còn M-4, T-3. |
| 5 | 5-2 / 6-4 và `skills.json` | Xem §2 và M-3, T-4. |
| 6 | X-1 / X-6 chỉ ghi nhận | Đạt (ghi "CHỈ GHI NHẬN", không Pass / Fail); T-9 về cách đếm. |
| 7 | Nhãn, tiền tố | Đạt (không dùng `breakCdMs.boss` làm khoá; "hoãn vỡ" chỉ còn dạng phủ định); T-2, T-3. |

## 5. Kết luận

**ĐẠT CÓ ĐIỀU KIỆN.** Truy vết, đếm, luật tắt = v0.9.6 ở P-1 / 10-3 đúng. Điều kiện trước khi giao Tester: sửa M-1..M-4 (June, v1.03); T-1..T-9 sửa cùng lượt hoặc ghi lý do. Dữ liệu 6-4 còn thiếu số biên Hộ vệ (PIC Kane, câu cho Mia).

## 6. Tư duy phía sau

Nguồn: bảng AC của US v1.02 (đếm bằng script `-I`), TECH GA2..GA9 / B4 / P1b / P6, PD-674..680, `git show` dữ liệu 0.9.7. Chọn đọc kỳ vọng từng TC rủi ro (1-x, 2-11, 6-4, 5-2) thay vì đọc đều. Giả định: tag `v0.9.6` có (đã `git tag -l`); cách đếm [TẠM] chỉ cột Mở. Không chạy TC. Độ tin cậy: cao cho phần đếm; trung bình cho M-3 (c) và T-9 (cần Mia / Ben).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát độc lập TC-097G v1.02 (2582ee0e), 4 Trung, 9 Thấp; thẻ K-251231-681 | (QC) Anna (QT-2) |
