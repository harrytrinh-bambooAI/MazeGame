# TC · 0.9.7 nghề Dược Sĩ (hệ Độc dược + Y dược) · 12 US, 149 AC + 7 FC
Phiên bản: v1.00 · 2026-12-31 · (QC) Tiara (QT-3) · thẻ K-251231-655 (S97-10) · chờ QC lead duyệt (không tự duyệt TC mình viết). Chưa có mã: mọi TC ở trạng thái "Chờ mã"; không chạy TC; không sửa US / AC / SPEC / code / test.

Nguồn (đọc 31/12/2026): `Docs/product/US-097-DUOC-SI.md` v1.00 (Celine; nhánh `origin/docs/us-093`, 149 dòng AC + 7 dòng FC, đếm bằng script ở mục 3) · `Docs/product/SPRINT-097.md` v1.00 · `Docs/product/PO-DECISIONS.md` PD-656..661 · mẫu format `Docs/qa/TC-096-SAT-THU.md` v1.07 · tránh lỗi cũ theo `Docs/qa/K565-REVIEW-TC-096.md` (16 lỗi) · bài học 0.9.6 (PD-659): hình tạm, buff đường thật, cờ lệch host / khách, golden n=1 · bài K-644 (trần thời gian).

Quy ước: khổ **A** = 667×375, **B** = 932×430, **C** = 812×375 sa21 (`sa: { t: 0, r: 47, b: 21, l: 47 }`), "—" = không có giao diện (sim / dữ liệu / lệnh). Luật cứng (CLAUDE.md): không cuộn dọc, nút ≥ 44 px, icon trước chữ, `--sa-*`, giảm chuyển động, không PvP / chat chữ / hộp may rủi / streak, không chữ "giết". Loại: **vitest** (gồm lệnh máy, script quét), **e2e** (Playwright), **tay** (người soát: PO, Dom, Ben, bench Tester). Ưu tiên: **High** = luật cứng, golden, save, an toàn trẻ em, co-op, buff đường thật, hình tạm, cơ chế lõi (độc, buff, đỡ đòn); **Medium** = chức năng thường, ma trận icon, số [tạm]; **Low** = không dùng ở bản này.

**Trần thời gian (bài K-644):** mọi TC chạy lâu (golden, `coop`, `lan_party`, bench, ván trọn vùng, hồi quy) ghi "(trần 900 s)" ở cột Loại; Tester đặt timeout ≥ **900 s** mỗi lệnh / mỗi ván, không dùng 300 s mặc định; hết trần mà chưa xong ghi TBD + lý do, không ghi Fail oan. Vòng chờ nào cũng có trần; CẤM tạo tải giả trên máy chung (máy tải cao làm test đỏ giả, K-528).

**Nhãn [TẠM-Q..]:** TC dựa vào câu mở chưa chốt (mục 5 của US) viết theo mặc định TẠM của US và đánh dấu `[TẠM-Q-…]` ở cột Mở; khi Mia chốt khác mặc định thì sửa đúng các TC có nhãn đó (bảng ở mục 4.2). Số trong dữ liệu [TẠM] (Kane S97-03) so với dữ liệu, không cứng số khi US không cho số.

## 1. Master: số TC và phân loại

| US | Nội dung | AC + FC | TC 1-1 | High | Medium | Low | Có nhãn [TẠM-Q] | vitest | e2e | tay |
|---|---|---|---|---|---|---|---|---|---|---|
| US-097-1 | Nghề và chọn nghề | 14 | 14 | 12 | 2 | 0 | 7 | 8 | 6 | 0 |
| US-097-2 | Độc bám quái | 12 | 12 | 11 | 1 | 0 | 4 | 11 | 2 | 1 |
| US-097-3 | Bình buff cho bạn | 11 | 11 | 10 | 1 | 0 | 4 | 11 | 3 | 1 |
| US-097-4 | Buff đi qua đường thật | 9 | 9 | 9 | 0 | 0 | 1 | 9 | 0 | 1 |
| US-097-5 | Hệ Độc dược + Y dược | 10 | 10 | 5 | 5 | 0 | 0 | 8 | 2 | 2 |
| US-097-6 | Ba vũ khí Dược Sĩ | 12 | 12 | 9 | 3 | 0 | 2 | 10 | 1 | 2 |
| US-097-7 | Mười chiêu Dược Sĩ | 17 | 17 | 16 | 1 | 0 | 9 | 17 | 1 | 1 |
| US-097-8 | Hai bộ đồ | 12 | 12 | 6 | 6 | 0 | 3 | 10 | 2 | 3 |
| US-097-9 | Cây Trấn Phái 13 nút | 19 | 19 | 14 | 5 | 0 | 2 | 16 | 8 | 1 |
| US-097-10 | Co-op và cờ ẩn khi chơi chung | 17 | 17 | 17 | 0 | 0 | 2 | 7 | 12 | 1 |
| US-097-11 | HUD và 10 điểm gắn hình thật | 13 | 13 | 9 | 4 | 0 | 0 | 7 | 9 | 4 |
| US-097-12 | Điều kiện chung | 10 | 10 | 9 | 1 | 0 | 0 | 6 | 2 | 4 |
| ma trận | AC-097-7-12 mở 30 ô (mục 2.1) | 0 (đã tính ở 7-12) | 30 | 6 | 24 | 0 | 30 | 30 | 0 | 0 |
| X | TC chéo (mục 2.2) | 0 | 18 | 16 | 2 | 0 | 4 | 14 | 6 | 0 |
| **Tổng** | | **156** | **204** | **149** | **55** | **0** | **68** | | | |

Truy vết AC → TC = **149 / 149 AC (100 %)** và **7 / 7 FC (100 %)**, mỗi dòng AC / FC có đúng 1 TC cùng số (mục 3, đếm bằng script). Tổng **204 TC** = 156 TC 1-1 (TC-097-7-12 là TC tổng, mở thành 30 TC ma trận ô) + 30 TC ma trận + 18 TC chéo (ghép nhiều US, gồm các TC riêng cho 4 bài học 0.9.6: X-1 hình tạm, X-2..X-6 buff đường thật, X-7..X-8 cờ lệch / trộn, X-9..X-10 golden). Cột "Có nhãn [TẠM-Q]" đếm TC còn nhãn `[TẠM-Q-…]` ở cột Mở hoặc ở Tiền điều kiện: **68 TC** (đã gồm 30 TC ma trận vì số do Kane điền).

### 1.1 Phủ chiều kiểm yêu cầu → TC chính

| Chiều kiểm | TC chính |
|---|---|
| Chọn nghề (thẻ, `?cls3`, `SAVE_VERSION` 4→5, migrate, ẩn / hiện) | 1-1…1-14, X-13, X-16 |
| Độc bám quái (nhịp 500 ms, bám khi ra vùng, trần lớp, trần / giây, boss) | 2-1…2-12, 7-5, 7-6, 7-10, X-12, X-17 |
| Bình buff (3 loại, một mình, không cộng dồn, ≤ 3 icon, dự đoán bước đi) | 3-1…3-11, 7-4, 7-7, 7-11, 10-10, 11-5, X-11 |
| **Bài 0.9.6 · buff đi qua đường thật** (`characterGear → applyGear → applyKit`) | 4-1, 4-7, X-2, X-6 |
| **Bài 0.9.6 · đỡ đòn** (R3-H1: có / không khiên, thứ tự cờ → def → Kit) | 4-2, 4-3, X-3 |
| **Bài 0.9.6 · 3 đường boss** (R3-M1: `slam`, `dash`, `slow_zone` × 3 loại mục tiêu) | 4-4, 4-5, X-4 |
| **Bài 0.9.6 · pet** (R3-M2) và không cộng hai lần (K-592 / K-594) | 4-6, 4-7, 4-8, X-5, X-6 |
| **Bài 0.9.6 · 0 hình tạm** (quét atlas, grep glyph, 10 điểm gắn hình) | 1-12, 6-10, 7-14, 8-10, 9-17, 11-1…11-4, 11-10, 12-8, X-1 |
| **Bài 0.9.6 · cờ `cls3` lệch host / khách, trộn `cls2` / `cls3`** | 10-4…10-9, X-7, X-8 |
| **Bài 0.9.6 · n=1 golden 35/35** | 2-9, 3-10, 4-9, 5-6, 6-11, 8-4, 12-1, 12-3, X-9, X-10 |
| Hệ Độc dược / Y dược (vòng, ×1,25 / ×0,8, ▲ ▽, PD-641 chưa có quái hệ) | 5-1…5-10, X-17 |
| 3 vũ khí × 10 chiêu | 6-1…6-12, 7-1…7-17, ma trận 7-12-01…30, X-18 |
| Bộ đồ (2 bộ, 26 mẫu, thưởng 6 món, rơi) | 8-1…8-12 |
| Cây 13 nút, 3 build, 1 rẽ, DÒNG không có Lối | 9-1…9-19, X-18 |
| Co-op (máy cũ gặp nghề lạ, 3 biến thể) | 10-1…10-17, X-7, X-8, X-15 |
| HUD | 11-1…11-13 |
| Không cuộn dọc, nút ≥ 44 px (3 khổ) | 1-6, 7-14, 9-18, 11-8, 11-11, 12-6, X-14 |
| Cổng chung (check-boundaries, tsc, hồi quy, bench) | 12-1…12-10 |

### 1.2 Chia lô cho Tester (đề xuất; Jarvis giao khi có mã)

| Lô | Nội dung | Điều kiện chạy |
|---|---|---|
| L1 sim (~85 TC vitest) | US-2, 3, 4, 5 + 6-3…6-6, 6-9, 6-11 + 12-1…12-3 + X-2…X-6, X-9, X-10, X-12, X-17 | Sau S97-13 / S97-14 (độc, buff, đường thật, hệ) |
| L2 dữ liệu (~75 TC vitest, gồm 30 ô) | US-1 (dữ liệu), 6, 7 + ma trận, 8, 9 + X-16, X-18 | Sau S97-12 / S97-15 / S97-17 + số Kane chốt (S97-03, Ben soát) |
| L3 giao diện + co-op (~40 TC e2e, trần 900 s) | 1-2…1-6, 1-13, 3-2, 3-9, 9-2, 9-18, 10, 11, X-1, X-7, X-8, X-11, X-13, X-14, X-15 | Sau S97-04 / S97-05 / S97-06 (hình, icon, hiệu ứng) + S97-16 / S97-18 |
| L4 cổng | 12-4…12-10 (bench 12-5 do Helen; review PO, Ben) | Cuối sprint; hồi quy ≥ 900 s mỗi bộ |

## 2. Test case theo US

### US-097-1 · Nghề và chọn nghề (14 dòng → 14 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-1-1 | AC-097-1-1 | Mã `release/0.9.7` có thẻ S97-12; `ClassId` thêm `alchemist` [TẠM-Q-Ben-1] | 1) `npx tsc --noEmit`. 2) vitest `src/content`: đọc `itemization.json` `classStats` + `defaultVariant`, mọi `byClass` của `recipes.json`, `classes.json`, `classKit.json`. 3) Đọc `weapons` lớp `alchemist` | tsc 0 lỗi; khoá `alchemist` có trong mọi `Record<ClassId, …>` (đếm = 1 mỗi tệp, thiếu 0); `classes.json` `alchemist.weapons` = đúng 3 loại Dược Sĩ, không có `sword` / `bow` / `hammer` / `wand` / `dagger` / `shuriken` / `claw`; `classKit.json` có lớp `alchemist` (đếm = 1); xoá thử 1 khoá `byClass` thì nạp content phải báo lỗi (ca âm) | — | vitest | High | [TẠM-Q-Ben-1] (mã loại vũ khí), [TẠM-Q-PO-8] (G3) |
| TC-097-1-2 | AC-097-1-2 | Không có `?cls3` (mặc định); ca (a) không `?cls2` (b) có `?cls2`; hồ sơ mới | Mở màn đăng ký, bật giảm chuyển động; đếm `.class-card`; tìm chữ "Dược Sĩ" / "Sắp có"; chụp ảnh | (a) đúng 3 thẻ (b) đúng 4 thẻ (số của 0.9.6, không hơn); 0 thẻ Dược Sĩ, 0 thẻ "Sắp có" ở cả 2 ca; số thẻ DOM là tiêu chí chính; ảnh so mẫu 0.9.6 lệch ≤ 0,1 % điểm ảnh [tạm] sau khi bật giảm chuyển động | A, B | e2e | High | [TẠM-Q-PO-1] |
| TC-097-1-3 | AC-097-1-3 | Có `?cls3`, không `?cls2` | Mở màn đăng ký; đọc thẻ Dược Sĩ: DOM + `getComputedStyle`; đếm thẻ; tìm thẻ Sát Thủ | **4** `.class-card`; thẻ Dược Sĩ: tên "Dược Sĩ", phụ đề "Thầy Thuốc Bong Bóng", icon 🧪 đứng trước chữ (chỉ số node icon < chỉ số node chữ); `--class-color` đúng giá trị Dom chốt [TẠM-Q-Dom-1]; tương phản chữ tên nghề ≥ 4,5 : 1 (PD-649) ở 4/4 thẻ; không `disabled`, không "Sắp có"; **0** thẻ Sát Thủ | A, B | e2e | High | [TẠM-Q-PO-1], [TẠM-Q-Dom-1] |
| TC-097-1-4 | AC-097-1-4 | Có cả `?cls2` và `?cls3` | Mở màn đăng ký; đếm thẻ và `data-class` | **5** `.class-card` (Hộ vệ, Pháp sư, Xạ thủ, Sát Thủ, Dược Sĩ); 0 thẻ trùng `data-class`; thứ tự ổn định giữa 2 lần mở | A, B | e2e | High | [TẠM-Q-PO-1] |
| TC-097-1-5 | AC-097-1-5 | `cls3` bật, hồ sơ mới; giới tính đang chọn = nam | Bấm thẻ Dược Sĩ; đọc `classId`, giới; nhập tên "Kem" rồi xoá tên | `classId = alchemist`; giới vẫn = nam (không preset đổi); nút Chơi bật khi tên hợp lệ, tắt khi tên rỗng | A | e2e | Medium |  |
| TC-097-1-6 | AC-097-1-6 | `cls3` bật; ca (a) 4 thẻ (b) 5 thẻ (cả hai cờ) | Mở màn đăng ký ở 667×375, 932×430, 812×375 sa21; đo `scrollHeight` / `clientHeight`; đo `getBoundingClientRect` từng thẻ; ở 812×375 đo 4 mép theo `sa` | `scrollHeight <= clientHeight` ở 3 khổ × 2 ca = 6/6; mọi thẻ ≥ 44 × 44 px; ở 812×375 sa21 thẻ cách mép trái ≥ 47, phải ≥ 47, dưới ≥ 21 px | A, B, C | e2e | High |  |
| TC-097-1-7 | AC-097-1-7 | Chuỗi hiển thị thẻ Dược Sĩ (tên, phụ đề, `aria-label`, mô tả ngắn) | Quét regex `/giết/i`; đếm từ mô tả | 0 khớp "giết"; mô tả ≤ 12 từ (đếm bằng script, ghi số từ) | — | vitest | High |  |
| TC-097-1-8 | AC-097-1-8 | Khoá `SAVE_VERSION` (`src/domain/records.ts`); ca (a) có nhân vật Dược Sĩ (b) chỉ 4 nghề cũ | Ghi bản lưu bằng 0.9.7; đọc `SAVE_VERSION` và `saveVersion` từng bundle | `SAVE_VERSION` = 5 (từ 4); 2/2 ca mọi bundle ghi `saveVersion = 5`, không theo từng nghề (Hộ vệ / Sát Thủ cũng 5) | — | vitest | High | [TẠM-Q-PO-8] (G13) |
| TC-097-1-9 | AC-097-1-9 | Bản lưu `saveVersion 4` (0.9.6; ca có và không có Sát Thủ), 1 bản `saveVersion 3`, 1 bản `saveVersion 2` | Mở bằng 0.9.7; deep-diff JSON trước / sau migrate (bỏ trường `saveVersion`) | Migrate 4→5 (bước rỗng) ở `src/storage/saveBundle.ts`; mọi nhân vật mở được; 0 khoá mất, 0 giá trị đổi; bản v3, v2 đi qua chuỗi migrate tới 5 không mất dữ liệu (3/3 bản) | — | vitest | High | [TẠM-Q-PO-8] |
| TC-097-1-10 | AC-097-1-10 | Bundle 0.9.6 THẬT (worktree `--detach v0.9.6`, đọc tối đa `saveVersion 4`) và trình đọc giả lập; bản lưu `saveVersion 5` do 0.9.7 xuất (có và không có Dược Sĩ) | Đọc bản lưu bằng cả 2 trình đọc; băm tệp trước / sau | Lỗi rõ "hãy cập nhật game" cho cả bản lưu (2 ca × 2 trình đọc; bundle thật là chuẩn, giả lập không tự khẳng định một mình); không nhập nửa chừng; băm trước = sau (0 ghi đè) | — | vitest | High | [TẠM-Q-PO-8] |
| TC-097-1-11 | AC-097-1-11 | `classKit.json` lớp `alchemist` | Parse zod; quét `NaN` / âm; `git diff v0.9.6 --` dữ liệu 4 nghề cũ | Đủ 9 trường như nghề cũ (`baseStats` hp/mana/atk/def, `growth`, `baseSpeed`, `manaRegen`, `hpRegenPct`, `cdr`, `crit`, `basicMul`); `lines` = 2 (Độc dược, Y dược); 0 `NaN`, 0 giá trị âm; diff 4 nghề cũ = 0 dòng | — | vitest | High | G14 (số do Ben / Kane) |
| TC-097-1-12 | AC-097-1-12 | Bảng clip atlas Dược Sĩ, 2 giới (`alchemist_m`, `alchemist_f`) | Script quét tên khung trong `public/assets/atlases/alchemist_{m,f}-*.json`: đếm theo (trạng thái × vũ khí × giới) | 6 trạng thái (đứng, chạy, đánh, ném bình, ngã, buff) × 3 vũ khí × 2 giới = **36** ô, mỗi ô ≥ 1 khung, thiếu **0**; in danh sách ô thiếu nếu có; khung của nghề khác lọt vào atlas = 0 (so băm tên khung) | — | vitest (script) | High | chờ S97-04 |
| TC-097-1-13 | AC-097-1-13 | Hình nghề trong ván, 2 giới; khung gốc atlas Dom | Chụp 667×375 và 932×430; cắt nhân vật cùng kích thước, so với khung gốc cùng clip | Viền không bị cắt (mọi cạnh nhân vật nằm trong khung); lệch ≤ 3 % điểm ảnh so khung gốc [tạm, QC chỉnh] | A, B | e2e (ảnh) | Medium | ngưỡng 3 % [tạm]; chờ S97-04 |
| TC-097-1-14 | FC-097-1-14 | `cls3` tắt; máy cũ (không `cls3`) | Quét `app.content` sau nạp: lớp, vũ khí, bộ đồ, cây của `alchemist`; mở màn đăng ký và Balo | Dữ liệu `alchemist` (lớp, vũ khí, bộ đồ, cây) **luôn có** trong `app.content` (đếm 4/4 nhóm); thẻ nghề, ghế, rơi đồ, hiển thị bị ẩn; nạp content không ném lỗi | — | vitest | High | G2 (TẠM, 80 %) |

### US-097-2 · Độc bám quái (12 dòng → 12 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-2-1 | AC-097-2-1 | Sim n = 1; quái thường Q (đứng yên) dính độc: `poisonDmg` = d, 1 lớp, `poisonUntil` = T0 + 3000 | Chạy 1500 ms mô phỏng từ T0; ghi máu Q và `poisonNextAt` ở mỗi tick; lặp với 3 lớp | Q mất `poisonDmg × số lớp` đúng mỗi 500 ms: 3 nhịp ở 1500 ms (1 lớp: 3d; 3 lớp: 9d, sai số 0); 2 nhịp liền cách đúng 500 ms mô phỏng; `poisonNextAt` tiến đúng +500 ms; bản sai trừ mỗi tick (16,67 ms) hoặc quên nhân lớp sẽ lệch số | — | vitest | High |  |
| TC-097-2-2 | AC-097-2-2 | Quái đang độc đi ra khỏi vùng bong bóng; vùng hết hạn trước `poisonUntil` | Cho Q chạy ra khỏi vùng; hết vùng; đo máu mỗi nhịp tới `poisonUntil`; đo tick `poisonUntil` | Q vẫn mất máu theo nhịp sau khi vùng hết tới `poisonUntil`; ngay tick `time ≥ poisonUntil` 0 nhịp nào nữa (nhịp ở đúng mốc hết hạn không trừ); bản sai gắn độc vào vùng thì dừng sớm | — | vitest | High |  |
| TC-097-2-3 | AC-097-2-3 | Bong Bóng Ngủ Gật (mốc 10); quái thường và tinh anh; `data.slowMul` (dữ liệu, 0 < x < 1) [TẠM-Q-Kane-1] | Đặt quái vào bong bóng; đo tốc độ mỗi tick trong 2000 ms; đọc cờ 💤; chờ hết; đo lại; chụp ảnh ở 1 điểm | Trong 2000 ms tốc độ = tốc độ gốc × `slowMul`; 💤 hiện; tại tick hết 2000 ms tốc độ = gốc và 💤 tắt CÙNG tick; Q vẫn di chuyển (`stunned` không bật, vị trí đổi); ảnh có icon 💤 ở quái | A | vitest + e2e (ảnh) | High | [TẠM-Q-Kane-1] (G4) |
| TC-097-2-4 | AC-097-2-4 | Boss (`kind: boss`) trúng độc 3 lớp | Chạy 3000 ms; đo máu, tốc độ, cờ 💤 | Boss mất máu độc theo nhịp (có trần AC-2-7); tốc độ boss = gốc suốt 3000 ms; 💤 không bao giờ bật; `stunned` không bật | — | vitest | High | [TẠM-Q-PO-4] (G5) |
| TC-097-2-5 | AC-097-2-5 | Quái chịu độc từ 2 chiêu và 2 bé Dược Sĩ; trần lớp `maxStacks` = 5 (dữ liệu, mặc định) | Áp độc lần 1…7 lần liên tiếp, mỗi lần cách 200 ms; đo số lớp và `poisonUntil` | Số lớp tăng 1…5 rồi dừng ở 5 (không bao giờ 6); lần áp thứ 6, 7 chỉ làm mới `poisonUntil`; bản sai tăng không trần sẽ thấy lớp 7 | — | vitest | High | [TẠM-Q-PO-3] |
| TC-097-2-6 | AC-097-2-6 | Dược Sĩ có buff Sức Mạnh +20 % (dựng bằng đường thật); `poisonDmg` gốc = d | Áp độc lúc có buff; đo nhịp 1; để buff hết (6000 ms) khi độc còn hạn; đo nhịp kế | `poisonDmg` = d × 1,2 (chốt lúc áp); sau khi buff hết `poisonDmg` vẫn = d × 1,2 (không về d, không tính lại); đối chứng: áp độc lúc không buff = d | — | vitest | High | [TẠM-G8] (60 %) |
| TC-097-2-7 | AC-097-2-7 | Bảng n = 1, 2, 3 bé Dược Sĩ cùng đánh độc lên 1 quái; trần độc / giây `poisonCapPerSec` (dữ liệu) [TẠM-Q-PO-3] | Áp độc dồn dập từ n bé 5 s; đo tổng sát thương độc lên quái trong từng cửa sổ 1 s | Mọi cửa sổ 1 s (kể cả cửa sổ trượt) ≤ trần độc; n = 3 không lớn hơn trần so với n = 1 khi cả hai chạm trần; 3/3 ca đạt | — | vitest | High | [TẠM-Q-PO-3] |
| TC-097-2-8 | AC-097-2-8 | Quái chết vì độc, ở 667×375 | Để Q chết do nhịp độc cuối; chụp chuỗi ảnh 0,1 s trong 1,5 s | Q "ngất" rồi tan thành đom đóm như quái thường; 0 máu, 0 đổi màu da, 0 mặt đau, 0 chữ; hiệu ứng duy nhất của sát thương độc là bong bóng nổ "bụp"; Dom / PO ký ảnh | A | e2e (ảnh) + tay (Dom) | High | chờ S97-06 |
| TC-097-2-9 | AC-097-2-9 | Ván KHÔNG có Dược Sĩ (golden); 3 kịch bản n = 1 | `npx vitest run src/sim/golden` (trần 900 s); đo `poisonUntil` mọi quái mọi tick | 35/35, bitparity 3/3; `poisonUntil` luôn 0 / không đặt ở mọi quái mọi tick; dòng RNG và vị trí quái giống từng bit 0.9.6 | — | vitest (trần 900 s) | High |  |
| TC-097-2-10 | AC-097-2-10 | `src/sim` phần độc | Quét mã: `Math.random`, `Date.now`; so số lần rút `rng` trước / sau khi có độc (cùng seed) | 0 `Math.random`, 0 `Date.now`; số lần rút `rng` giống nhau ở ván có độc và ván không độc cùng seed; `node tools/check-boundaries.mjs` sạch | — | vitest | High |  |
| TC-097-2-11 | AC-097-2-11 | Quái đang độc, ván kết thúc / thoát; có bản lưu | Thoát ván; vào ván mới; ghi bản lưu; quét JSON bản lưu tìm `poison` | Ván mới: mọi quái `poisonUntil` = 0; bản lưu không chứa khoá độc nào (0 khớp) | — | vitest | Medium |  |
| TC-097-2-12 | FC-097-2-12 | Quét mọi chiêu có độc (5 chiêu Độc + nút cây) | Quét danh sách đích hợp lệ của độc; thử áp độc lên bé, lên pet (bé n = 2) | 0 đường áp độc lên bé khác; 0 sát thương độc lên bé; 0 độc lên pet; thử cố tình áp: bị bỏ qua, 0 lỗi ném | — | vitest | High |  |

### US-097-3 · Bình buff cho bạn (11 dòng → 11 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-3-1 | AC-097-3-1 | n = 2 và n = 3; Dược Sĩ D, bạn A ở trong bán kính vùng, bạn B ngoài vùng, bạn C đã ngã; dữ liệu `buffRadius`, tầm ném [TẠM-Q-Kane-1] | D cast Bình Sức Mạnh theo hướng nhắm; đo điểm rơi; đọc `Hero.buff` của D, A, B, C | A (và D nếu trong vùng) nhận Sức Mạnh +20 % đúng 6000 ms; B ngoài vùng 0 buff (kiểm biên: ở `buffRadius` − 1 px nhận, `buffRadius` + 1 px không); C (ngã) 0 buff; bình KHÔNG tự nhắm bạn gần nhất | — | vitest | High | [TẠM-Q-PO-2] (G10), [TẠM-Q-Kane-1] |
| TC-097-3-2 | AC-097-3-2 | n = 1, Dược Sĩ một mình | Cast từng bình: Sức Mạnh, Chạy Nhanh, Giáp; đọc điểm rơi, `Hero.buff`, console | Bình rơi dưới chân; buff áp lên chính Dược Sĩ (3/3 loại); 0 lỗi "không có đích", 0 lỗi console; e2e: thấy vòng hồng dưới chân | A | vitest + e2e | High | [TẠM-Q-PO-2] |
| TC-097-3-3 | AC-097-3-3 | Bé có đường thật; tốc độ gốc v | Cast Bình Chạy Nhanh lên bé; đo `speedMul` và quãng đường mỗi tick; chờ 5000 ms | `speedMul` = 1,25 trong đúng 5000 ms; tick `time ≥ buff.until` `speedMul` = 1,0; quãng đường 1 s = 1,25 × bản không buff (sai số 0) | — | vitest | High |  |
| TC-097-3-4 | AC-097-3-4 | Bé có `def` = D (đường thật); quái đánh đòn có sát thương s | Cast Bình Giáp; đo `def` hiệu lực; cho quái đánh; tính tay sát thương nhận bằng công thức def có sẵn; chờ 6000 ms rồi đánh lại | `def` hiệu lực = D × 1,25 trong 6000 ms; sát thương nhận = công thức def với `def` mới (không phải s × 0,8 nhân thẳng); hết 6000 ms sát thương nhận như chưa buff | — | vitest | High | [TẠM-G9] (60 %), [TẠM-Q-Ben-5] |
| TC-097-3-5 | AC-097-3-5 | Bé có Sức Mạnh còn 3000 ms; ca (a) trúng thêm bình Sức Mạnh (6000 ms) (b) trúng bình Sức Mạnh yếu hơn (giả lập +10 %) | Áp bình thứ hai; đọc số buff Sức Mạnh, giá trị, `until` | (a) đúng 1 buff Sức Mạnh: giá trị +20 % (KHÔNG +40 %), hạn = hạn lớn nhất (6000 ms mới); (b) giữ +20 % và hạn lớn nhất; sát thương gây ra ×1,2, không ×1,4 | — | vitest | High | [TẠM-G6] (75 %) |
| TC-097-3-6 | AC-097-3-6 | Bé có Sức Mạnh; trúng thêm Chạy Nhanh và Giáp (khác loại); các hạn khác nhau (6, 5, 6 s) | Chạy 7000 ms; đọc từng buff mỗi 500 ms; đếm icon trên đầu (e2e) | Cả 3 buff chạy; mỗi loại hạn riêng: Chạy Nhanh tắt ở 5000 ms, hai loại kia ở 6000 ms, loại nào hết tắt loại đó; icon trên đầu tối đa 3, không bao giờ có icon thứ 4 | A | vitest + e2e | High | [TẠM-Q-Ben-2] (một `until` hay mỗi loại) |
| TC-097-3-7 | AC-097-3-7 | Quét mọi chiêu Y dược; n = 2 có 1 bé khác đội giả (nếu có) hoặc quái trong vùng | Cố ném bình lên quái, lên bé đã ngã, lên pet; quét danh sách đích; đo máu mọi bé sau cast | Chỉ bé còn sống cùng đội (kể cả Dược Sĩ) nhận; 0 buff xấu lên bé khác; 0 sát thương lên bé; quái / pet 0 buff | — | vitest | High |  |
| TC-097-3-8 | AC-097-3-8 | Quét dữ liệu 5 chiêu Y dược + nút `loi1.f1` | Quét: mọi hiệu ứng hồi máu; chạy từng chiêu, đo máu bé mỗi tick | 0 chiêu hồi máu tức thì (máu không nhảy trong 1 tick); mọi hồi theo nhịp; Dược Sĩ đánh một mình được nhờ chiêu Độc (ván n = 1 hạ 1 quái thường chỉ bằng Độc); PO ký | — | vitest + tay (PO) | High |  |
| TC-097-3-9 | AC-097-3-9 | Host + máy khách; bé khách có Chạy Nhanh; `party/predict.ts` | Chạy 5 s theo 1 đường thẳng ở khách có buff và khách không buff; đo sai lệch vị trí khách so host mỗi 500 ms | Công thức tốc độ của `predict.ts` gồm `speedMul` buff; sai lệch vị trí lớn nhất của bé có buff ≤ của bé không buff; không giật (0 lần kéo lại vị trí > 1 ô) | A | vitest + e2e `coop` (trần 900 s) | High |  |
| TC-097-3-10 | AC-097-3-10 | Ván không có Dược Sĩ | Chạy golden (trần 900 s); đếm lần đặt `Hero.buff`; quét mã đường dmg / speed / def có phép nhân `× 1` mới | `Hero.buff` không bao giờ đặt; không phép nhân ×1 thêm (chỉ `if`); golden 35/35, bitparity 3/3, so bit giống 0.9.6 | — | vitest (trần 900 s) | High |  |
| TC-097-3-11 | AC-097-3-11 | Bé đang buff, ván kết thúc | Thoát; vào ván mới; ghi bản lưu; quét `buff` | `Hero.buff` rỗng ở ván mới; bản lưu 0 khoá buff | — | vitest | Medium |  |

### US-097-4 · Buff đi qua đường thật (9 dòng → 9 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-4-1 | AC-097-4-1 | Dược Sĩ + Hộ vệ, có đồ, có nghề, có Kit; công thức tính tay (dmg, tốc độ, def) viết sẵn trong test | Dựng bé bằng `characterGear → applyGear → applyKit` (tìm trong mã test: 0 chỗ `new Hero({…số ép tay})`); đọc dmg / tốc độ / def; so công thức tay | Số cuối = công thức tay (sai số 0) ở 3 chỉ số × 2 nghề; quét mã test buff: 0 `Hero` dựng giả bằng tay; thiếu 1 bước trong chuỗi thì test đỏ | — | vitest | High | bài 0.9.6 (đường thật) |
| TC-097-4-2 | AC-097-4-2 | Hộ vệ KHÔNG cầm khiên (Kit `dmgTakenMul 0,5`) có buff Giáp | Cho 1 đòn trực diện; đọc sự kiện và trạng thái bé; lặp không có buff Giáp làm đối chứng | Có `heroHurt`, `state === 'hurt'`, `knock.until > time`; KHÔNG có `heroBlock`; Lối `khien_day_len` không tăng tầng (tầng giữ nguyên); đối chứng không buff cho cùng kết quả về cờ; bản sai (đỡ đòn tính từ hệ số < 1) sẽ thấy `heroBlock` | — | vitest | High | bài R3-H1 |
| TC-097-4-3 | AC-097-4-3 | Hộ vệ CẦM khiên, có buff Giáp; sát thương gốc s | Cho 1 đòn trực diện; đọc `heroBlock`; đo sát thương nhận; tính tay theo thứ tự: cờ đỡ đòn → `def` ×1,25 → Kit | Vẫn `heroBlock` như 0.9.6; sát thương nhận = sát thương đỡ đòn × hiệu ứng Giáp MỘT lần (sai số 0 so tính tay); bản sai giảm hai lần (0,5 × 0,8…) sẽ lệch | — | vitest | High | bài R3-H1 |
| TC-097-4-4 | AC-097-4-4 | Bé có Sức Mạnh +20 %; chiêu `slam`, `dash`, `slow_zone`; mục tiêu: quái thường, tinh anh, boss | Dùng 3 chiêu × 3 loại mục tiêu = 9 ca; đo sát thương mỗi ca; đối chiếu bản không buff | 9/9 ca sát thương ×1,2 (sai số 0) so không buff; boss không bị bỏ sót buff ở bất kỳ đường nào; bản sai chỉ áp trên quái thường sẽ đỏ ở 3 ca boss | — | vitest (bảng 9 ca) | High | bài R3-M1 |
| TC-097-4-5 | AC-097-4-5 | Bảng "mọi đường `takeHit` / dmg buff phải đi qua" của Ben (S97-02) [TẠM-Q-Ben-3]; buff Giáp và Sức Mạnh | Với mỗi dòng bảng (slam, dash, slow_zone của boss, đạn, bẫy, …): chạy 1 ca có buff; đếm số dòng bảng và số test | Số test ≥ số dòng bảng (mỗi dòng ≥ 1 test, 0 dòng không test); danh sách đường quét bằng grep `takeHit` trong `src/sim` trùng bảng (0 đường bỏ sót); Ben ký | — | vitest + tay (Ben) | High | [TẠM-Q-Ben-3] (bảng chưa có) |
| TC-097-4-6 | AC-097-4-6 | Bé có Sức Mạnh và pet; pet đứng trong vùng bình | Cho pet đánh quái; ném bình Sức Mạnh lên chỗ pet; đo sát thương pet; so pet 4 nghề cũ | Sát thương pet KHÔNG nhân buff của chủ (số = số không buff); pet không nhận buff khi đứng trong vùng; hệ số nghề (`dmgMul` identity) giữ nguyên, pet 4 nghề cũ giống từng số 0.9.6 | — | vitest | High | bài R3-M2 |
| TC-097-4-7 | AC-097-4-7 | Bé có đồ +a %, Kit +b %, Trấn Phái +c %, buff +20 % cùng lúc (đường thật) | Đánh quái; đo sát thương; tính tay công thức 4 nguồn; thử bỏ từng nguồn một | Mỗi nguồn nhân MỘT lần; sát thương = công thức tay (sai số 0); bỏ nguồn nào thì sát thương đổi đúng nguồn đó; 0 nguồn cộng hai lần hay ghi đè nguồn khác | — | vitest | High | bài K-592 / K-594 |
| TC-097-4-8 | AC-097-4-8 | n = 2, 2 Dược Sĩ cùng ném Sức Mạnh lên bé X (X cũng là 1 trong 2) | Ném lần lượt (nguồn A rồi nguồn B, hạn khác nhau); đọc buff của X | 1 buff Sức Mạnh +20 % (không +40 %); hạn = hạn lớn nhất; kết quả giống nhau dù thứ tự A→B hay B→A | — | vitest | High |  |
| TC-097-4-9 | AC-097-4-9 | 4 nghề cũ; ca (a) `cls3` tắt (b) `cls3` bật, ván không có Dược Sĩ | Chạy đường thật cho 4 nghề; xuất bảng chỉ số; so với bảng 0.9.6; chạy golden (trần 900 s) | Bảng chỉ số 4 nghề × 2 ca giống 0.9.6 từng số (0 lệch); golden 35/35 | — | vitest (trần 900 s) | High |  |

### US-097-5 · Hệ Độc dược + Y dược (10 dòng → 10 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-5-1 | AC-097-5-1 | `combat.elements` trong dữ liệu | Quét `combat.elements`; đọc vòng phụ, hệ số | Có `Độc dược` và `Y dược`; vòng phụ = Gió → Độc dược → Sinh Vật → Ám → Sét → Gió (5 cạnh, đúng thứ tự); `Y dược` không nằm trong vòng nào; mạnh 1,25, yếu 0,8, không hệ 1 [tạm] | — | vitest | High | hệ số [tạm] |
| TC-097-5-2 | AC-097-5-2 | `elements` bật; quái thử hệ Sinh Vật (hook dữ liệu thử trong vitest) | Chiêu Độc dược đánh quái thử; đo sát thương; so bản không hệ | Sát thương ×1,25 (sai số 0); đảo hệ quái thành Gió thì không ×1,25 | — | vitest (bảng) | High | hệ số [tạm]; PD-641 (0 quái có hệ) |
| TC-097-5-3 | AC-097-5-3 | `elements` bật; quái thử hệ Gió | Chiêu Độc dược đánh quái thử Gió | ×0,8 (sai số 0) | — | vitest (bảng) | High | hệ số [tạm] |
| TC-097-5-4 | AC-097-5-4 | `elements` bật; quái hệ Sét, Ám (không thuộc cặp), không hệ; chiêu Y dược đánh Sinh Vật, Gió, không hệ | Đo sát thương 3 + 3 ca | 6/6 ca ×1; Y dược không bao giờ ×1,25 hay ×0,8 | — | vitest (bảng) | High |  |
| TC-097-5-5 | AC-097-5-5 | `classKit.json` + `skillFx` 10 chiêu | Quét `element` từng chiêu; so nhãn 2 dòng `lines` | 5 chiêu dòng Độc = `Độc dược`, 5 chiêu dòng Y dược = `Y dược`; 10/10 có hệ, 0 chiêu thiếu hoặc sai dòng | — | vitest | Medium |  |
| TC-097-5-6 | AC-097-5-6 | `elements` TẮT; 4 nghề cũ; seed cố định | Chạy sim; đếm đọc trường `element`; đếm lần gọi RNG; chạy golden (trần 900 s); so bit | 0 lần đọc `element`; 0 lần RNG thêm; sát thương giống từng bit; golden 35/35 | — | vitest (trần 900 s) | High |  |
| TC-097-5-7 | AC-097-5-7 | `elements` bật; chiêu "mạnh với" và "yếu với" hệ quái; khổ A | Chụp ô chiêu cho 2 ca; đếm chữ / số trên ô | "Mạnh với": sáng viền + dấu ▲; "yếu với": mờ + dấu ▽; 0 chữ, 0 số ở ô chiêu | A, B | e2e (ảnh) | Medium | ghi chú: ▲ ▽ là dấu quy ước của US |
| TC-097-5-8 | AC-097-5-8 | Chiêu Độc dược và Y dược; giảm chuyển động tắt, rồi bật | Cast mỗi dạng; chụp chuỗi; đo màu chủ đạo; bật giảm chuyển động chụp lại | Độc dược: bong bóng xanh lime, nổ "bụp", 💤; Y dược: vòng / sương hồng; giảm chuyển động bật: 0 nhấp nháy (khung đầu giữ); Dom ký | A | e2e (ảnh) + tay (Dom) | Medium | chờ S97-06 |
| TC-097-5-9 | AC-097-5-9 | Bản phát hành 0.9.7; `enemies.json` | Quét `enemies.json` tìm `element`; đọc báo cáo phát hành; chạy lại 5-2, 5-3 bằng quái thử | Nếu 0 quái có `element` thì báo cáo ghi rõ "vòng khắc chế chưa hiện trong ván"; 5-2 / 5-3 dùng quái thử (không cần quái thật); PO ký | — | vitest + tay (PO) | Medium | [TẠM-G7] (PD-641) |
| TC-097-5-10 | AC-097-5-10 | `elements` bật; độc 3 lớp áp bằng chiêu Độc dược lên quái thử hệ Sinh Vật, rồi đổi hệ quái giữa chừng (ca âm) | Đo sát thương 4 nhịp; đổi hệ quái ở nhịp 2 (chỉ trong test) | Mỗi nhịp dùng hệ Độc dược của chiêu đã áp (chốt lúc áp): ×1,25 đều 4 nhịp; nhịp 2 đổi hệ quái không làm đổi số (ca âm: bản tính lại mỗi nhịp sẽ lệch) | — | vitest | Medium |  |

### US-097-6 · Ba vũ khí Dược Sĩ (12 dòng → 12 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-6-1 | AC-097-6-1 | Dữ liệu vũ khí; `WeaponType`, `HeroWeapon`, `SeatBase.weapon` [TẠM-Q-Ben-1] | Quét `classes.json`, `weapons.json`; đọc `WeaponType`, `HeroWeapon`, `SeatBase.weapon` trong mã | Đúng 3 vũ khí Dược Sĩ, tay 1 / 2 / 1 (Bình Ném, Vạc Thuốc, Ống Phun Bong Bóng); mỗi vũ khí có tên, icon, hình, `basicMul` > 0; loại sim mới có mặt ở cả 3 kiểu `WeaponType`, `HeroWeapon`, `SeatBase.weapon` (đếm = 3 mỗi kiểu); 0 loại trùng nghề cũ | — | vitest | High | [TẠM-Q-Ben-1], [TẠM-G3] |
| TC-097-6-2 | AC-097-6-2 | Hộ vệ, Pháp sư, Xạ thủ, Sát Thủ trong kho; 3 mẫu vũ khí Dược Sĩ trong Balo | 12 cặp: 4 nghề × 3 loại; thử mặc qua `canEquip` / UI; đọc `equipment`; đối chứng: Dược Sĩ mặc 3 loại; Dược Sĩ thử mặc vũ khí nghề cũ | 12/12 cặp `WRONG_CLASS`, đồ đang mặc không đổi; Dược Sĩ mặc đủ 3 loại; Dược Sĩ mặc `sword` / `bow` / `hammer` / `wand` / `dagger` / `shuriken` / `claw` = `WRONG_CLASS`; dữ liệu vũ khí 4 nghề cũ diff = 0 dòng; golden không đổi | — | vitest | High |  |
| TC-097-6-3 | AC-097-6-3 | Dược Sĩ cầm Bình Ném; quái Q cách `d` ô (d ≤ tầm) | Đánh thường 1 lần; đếm đạn; đo bán kính nổ, tầm tối đa; ca biên: Q ở đúng 1 ô và 1,1 ô tính từ điểm rơi | Ném 1 bình theo vòng cung tới điểm rơi, nổ bong bóng bán kính 1 ô (Q cách 1 ô: trúng; 1,1 ô: không); tầm tối đa theo dữ liệu (> 0), đạn không bay quá tầm | — | vitest | High |  |
| TC-097-6-4 | AC-097-6-4 | Dược Sĩ cầm Vạc Thuốc; 3 quái ở 1,9 / 2,1 ô; đối chứng Bình Ném, Ống Phun | Đánh thường; đo vị trí vùng nở; đo bán kính; đo khoảng thời gian giữa hai đòn của cả 3 vũ khí | Bong bóng nở QUANH Dược Sĩ bán kính 2 ô (quái 1,9 trúng, 2,1 không), không có đạn bay đi; khoảng giữa hai đòn của Vạc > của Bình Ném và > của Ống Phun (so dữ liệu) | — | vitest + content | High |  |
| TC-097-6-5 | AC-097-6-5 | Dược Sĩ cầm Ống Phun Bong Bóng; quái ở 3,9 / 4,1 ô | Đánh thường 1 lần; đếm bong bóng sinh ra; đo tầm | Đúng 5 bong bóng nhỏ thành chùm, tầm tối đa 4 ô (quái 3,9 trúng, 4,1 không); bong bóng thứ 6 không có (đếm = 5) | — | vitest | High |  |
| TC-097-6-6 | AC-097-6-6 | 3 vũ khí; quái thường Q máu đầy | Đánh thường mỗi vũ khí; đo sát thương, `basicMul`; đọc `poisonUntil` của Q sau đòn | Sát thương theo `basicMul` dữ liệu (> 0), sai số 0; `poisonUntil` = 0 sau đòn thường (3/3 vũ khí): đòn thường không để lại độc; bản sai (độc từ đòn thường) đỏ | — | vitest | High | [TẠM-G11], [TẠM-Q-PO-8] |
| TC-097-6-7 | AC-097-6-7 | 3 vũ khí; giảm chuyển động tắt / bật | Chụp hiệu ứng đòn thường mỗi vũ khí ở 667×375 | Bình Ném: bong bóng lime (kiểu Độc) hoặc vòng hồng (kiểu Y dược); Vạc: sương hồng / bong bóng lime; Ống: chùm bong bóng, nổ "bụp", 💤; Dom ký 3/3 | A | e2e (ảnh) + tay (Dom) | Medium | chờ S97-06 |
| TC-097-6-8 | AC-097-6-8 | `cls3` TẮT; ván 4 nghề cũ; 1 máy cũ trong phòng | Rơi boss / vùng 30 lượt (seed cố định); mở Balo; bắt tin `start` tới máy cũ | Dữ liệu 3 vũ khí vẫn nạp; 0 lượt rơi ra vũ khí Dược Sĩ; Balo 0 vũ khí Dược Sĩ; tin `start` tới máy cũ không chứa vũ khí lạ (0 khớp) | — | vitest (`src/net`) | High |  |
| TC-097-6-9 | AC-097-6-9 | n = 1; Dược Sĩ cấp ≥ 10 có chiêu Bong Bóng Ngủ Gật ở ô 1 | Cast với Bình Ném, đổi sang Vạc Thuốc giữa màn, cast, đổi sang Ống Phun, cast | Dạng a / b / c của chiêu đổi theo vũ khí đang cầm: hình dạng vùng (ném vòng cung / vạc vùng / chùm) khác nhau 3/3; không cần vào lại ván | — | vitest | Medium |  |
| TC-097-6-10 | AC-097-6-10 | Ma trận icon 3 vũ khí | Script quét icon: 3 vũ khí × (Balo, popup, thẻ); so với emoji [tạm] | Đủ 3 icon thật, thiếu 0, emoji [tạm] 0 | — | vitest (script) | Medium | chờ S97-05 |
| TC-097-6-11 | AC-097-6-11 | Nhánh `v0.9.6`; thêm loại vũ khí vào map `WEAPON` của golden | `git diff --stat v0.9.6 -- src/sim/golden`; `git diff v0.9.6 -- src/sim/golden` | Chỉ ĐÚNG 1 dòng kiểu dữ liệu `scenarios.ts:15` (có `tệp:dòng`, Jarvis duyệt); mọi kịch bản golden khác 0 dòng; không tạo lại `src/sim/golden/*` (đếm tệp mới = 0) | — | vitest (lệnh máy) | High |  |
| TC-097-6-12 | FC-097-6-12 | Hình + hiệu ứng 3 vũ khí | Xem ảnh chụp 3 vũ khí; quét mã đường sát thương lên bé; xem tông màu | Không PvP (0 đường gây sát thương lên bé); không máu; tông "ngầu, độc dược vui" (không dễ thương quá, không đáng sợ); PO + Dom ký | A | tay (PO, Dom) | High |  |

### US-097-7 · Mười chiêu Dược Sĩ (17 dòng → 17 TC, AC-097-7-12 mở thành 30 TC ma trận ở 2.1)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-7-1 | AC-097-7-1 | `classKit.json` lớp `alchemist` | Quét; đối chiếu bảng 10 chiêu ở US-097-7; thử chọn 3 ô | Đúng 10 chiêu kho: 5 Độc + 5 Y dược; mốc 10 / 20 / 30 / 40 / 50 mỗi dòng 1 chiêu; tên và icon khớp bảng; chọn tự do vào 3 ô theo luật có sẵn (4 thử chọn không đúng luật bị chặn) | — | vitest | High |  |
| TC-097-7-2 | AC-097-7-2 | `weaponSkills` của 10 chiêu; số Kane (S97-03) [TẠM-Q-Kane-1] | Quét 30 ô: mana, hồi chiêu, số hiệu ứng; đối chiếu mana / hồi chiêu dạng a với bảng ở US | Đủ 30 ô (10 × 3), 0 ô trống; mỗi ô mana > 0 và hồi chiêu > 0; dạng a khớp bảng US (14·4 s, 14·6 s, 20·6 s, 18·6 s, 24·8 s, 24·9 s, 34·14 s, 36·14 s, 46·20 s, 46·20 s); ô tầm "—" (nếu có) theo bảng số Kane | — | vitest | High | [TẠM-Q-Kane-1] |
| TC-097-7-3 | AC-097-7-3 | Dược Sĩ cấp ≥ 10; mana đầy; quái thường, tinh anh, boss trong tầm; cả 3 vũ khí | Cast Bong Bóng Ngủ Gật ở từng vũ khí; đo mana, hồi chiêu, bán kính vùng, tốc độ quái, 💤, độc | Mana trừ 14; hồi chiêu 4000 ms (hiệu dụng theo `cdr` của nghề, ghi cả hai số); vùng bán kính 1 ô; thường / tinh anh chậm 2000 ms + 💤 + độc nhẹ; 3 dạng 3 hình khác nhau (ném vòng cung / vạc vùng / chùm); boss chỉ nhận độc, không chậm, không 💤 | — | vitest (× 3 vũ khí) | High | [TẠM-Q-PO-4] |
| TC-097-7-4 | AC-097-7-4 | Dược Sĩ + 1 bạn trong vùng, 1 bạn ngoài vùng; cả 3 vũ khí | Cast Bình Sức Mạnh; đo mana, hồi chiêu, buff của bạn; một mình (n = 1) cast | Mana 14; hồi chiêu 6000 ms; buff +20 % 6000 ms; một mình áp lên mình; 3 dạng chỉ khác nhau ở vùng nhận (dữ liệu), số buff và hạn giống nhau (3/3 giống) | — | vitest (× 3) | High | [TẠM-Q-Kane-1] |
| TC-097-7-5 | AC-097-7-5 | Cấp ≥ 20; 6 quái kề nhau, quái đầu tiên dính độc; cả 3 vũ khí | Cast Độc Truyền Nhiễm; theo dõi độc nhảy khi quái đầu chết và theo nhịp; đếm quái nhận thêm; đo mana, hồi chiêu | Độc nhảy sang quái kề, tối đa 3 quái nhận thêm (không tính quái trúng đầu); không quá 3 (quái thứ 4 không nhận); không nhảy về quái đã dính; mana 20; hồi chiêu 6000 ms; mỗi lần nhảy chịu trần lớp (AC-2-5) | — | vitest (× 3) | High |  |
| TC-097-7-6 | AC-097-7-6 | Cấp ≥ 30; quái Q; cả 3 vũ khí | Cast Độc Tích Lớp nhiều lần; đếm lớp và số lần nổ; lên 3 lớp rồi lên 4 lớp; cho về dưới 3 rồi lên lại 3 | Mỗi lần trúng +1 lớp (trần AC-2-5); ĐÚNG khi đạt 3 lớp thì nổ nhỏ 1 lần (bán kính, sát thương theo dữ liệu); lớp 4 không nổ lại; về dưới 3 rồi lên 3 nổ lại; mana 24, hồi chiêu 8000 ms | — | vitest (× 3) | High | [TẠM-Q-PO-3] |
| TC-097-7-7 | AC-097-7-7 | Cấp ≥ 30; bạn B trong vùng; cả 3 vũ khí | Cast Bình Chạy Nhanh (mốc 20), rồi Bình Giáp (mốc 30); đo mana, hồi chiêu, `speedMul`, `def`; n = 1 cast | Chạy Nhanh: mana 18, hồi chiêu 6000 ms, +25 % tốc độ 5000 ms; Giáp: mana 24, hồi chiêu 9000 ms, +25 % phòng thủ 6000 ms; một mình áp lên mình (2/2 chiêu) | — | vitest (× 3) | High |  |
| TC-097-7-8 | AC-097-7-8 | Cấp ≥ 40; quái thường và boss trong vùng; cả 3 vũ khí | Cast Vạc Bong Bóng Lớn; đo bán kính, thời gian; đi qua vùng; theo dõi vị trí vùng ở dạng b khi Dược Sĩ di chuyển | Vùng bán kính 4 ô, kéo dài 6000 ms; quái trong vùng chậm + độc nhẹ; mana 34, hồi chiêu 14000 ms; dạng a vạc đặt xuống điểm nhắm, b đi theo Dược Sĩ, c phun vùng (3 hình khác nhau); boss chỉ độc, không chậm | — | vitest (× 3) | High | [TẠM-Q-PO-4] |
| TC-097-7-9 | AC-097-7-9 | Cấp ≥ 40; n = 1, 2, 3 bé trong vùng; trần `blessCap` (dữ liệu) [TẠM-Q-PO-5] | Cast Phước Vô Tận ở từng n; đo hệ số phước mỗi bé; mana, hồi chiêu | Phước chồng lên cả đội, mỗi bé mạnh hơn khi n tăng; tổng hệ số không vượt trần ở n = 1, 2, 3 (3/3); n = 1 vẫn có tác dụng; mana 36, hồi chiêu 14000 ms | — | vitest (n = 1/2/3) | High | [TẠM-Q-PO-5] |
| TC-097-7-10 | AC-097-7-10 | Cấp ≥ 50; quái ở 4 lớp, 5 lớp, 6 lớp; 5 quái kề nhau; cả 3 vũ khí | Cast Dịch Bùng Phát; đếm quái nổ; đếm số lần nổ mỗi quái; đo nổ dây chuyền; chạy với giới hạn thời gian | Quái ≥ 5 lớp nổ; nổ lan dây chuyền sang quái kề; mỗi quái nổ tối đa 1 lần mỗi cast (đếm ≤ 1); quái 4 lớp không nổ; KHÔNG vòng lặp vô hạn (xong < 1 s, đếm vòng ≤ số quái); mana 46, hồi chiêu 20000 ms | — | vitest (× 3) | High | [TẠM-Q-PO-3] |
| TC-097-7-11 | AC-097-7-11 | Cấp ≥ 50; 3 bé; cả 3 vũ khí | Cast Mưa Thuốc Thần; theo dõi 5000 ms; đọc loại buff từng bé; một mình cast | Mưa buff đội trong 5000 ms; áp cả 3 loại (Sức Mạnh, Chạy Nhanh, Giáp) theo số gốc, theo luật không cộng dồn; mana 46, hồi chiêu 20000 ms; một mình áp lên mình | — | vitest (× 3) | High | [TẠM-Q-PO-6] |
| TC-097-7-12 | AC-097-7-12 | 10 chiêu × 3 vũ khí = 30 ô (mục 2.1 của tệp này) | Chạy 30 ca của ma trận 7-12-01…30 | 30 / 30 ca: không ném lỗi, có hiệu ứng (≥ 1 bản ghi vùng / đạn / buff), trừ đúng mana, hồi đúng chiêu (hồi chiêu hiệu dụng = dữ liệu × (1 − `cdr`)); ghi từng ô Pass / Fail | — | vitest (30 ca) | High | [TẠM-Q-Kane-1] |
| TC-097-7-13 | AC-097-7-13 | Chiêu mốc 10 (Bong Bóng Ngủ Gật, Bình Sức Mạnh) × 3 vũ khí; 3 đòn thường | Liệt kê test trong mã; ghép ma trận chiêu × vũ khí | 6 test (2 chiêu × 3 vũ khí) + 3 test đòn thường (6-3..6-5) = 9; 0 ô thiếu test; xoá 1 test thì cổng ma trận đỏ | — | vitest + ma trận | High |  |
| TC-097-7-14 | AC-097-7-14 | Ma trận icon 10 chiêu; khổ A, B | Script quét 10 icon; đo nút chiêu bằng `getBoundingClientRect` | Đủ 10 icon (thay emoji [tạm]), thiếu 0; nút chiêu ≥ 44 px ở 2 khổ | A, B | vitest (script) + e2e | Medium | chờ S97-05 |
| TC-097-7-15 | AC-097-7-15 | `cls3` TẮT; 4 nghề cũ | Quét kho chiêu của 4 nghề; so với 0.9.6 | Dữ liệu 10 chiêu vẫn nạp; 4 nghề cũ không thấy chiêu nào của Dược Sĩ (0 khớp); kho chiêu 4 nghề = 0.9.6 (diff 0 dòng) | — | vitest | High |  |
| TC-097-7-16 | AC-097-7-16 | Mã `src/` (UI sảnh, nút vũ khí, bot, cây, nhãn dòng) | Grep `sword|bow|hammer|wand` ở đường Dược Sĩ; mở nút vũ khí Dược Sĩ; đọc danh sách rà của thẻ code | Nút vũ khí Dược Sĩ không hiện `sword` / `bow` / `hammer` / `wand` cũ (0 khớp); danh sách "chỗ giả định theo nghề cũ" đã rà có ở thẻ S97-12..19; Ben ký | — | vitest + tay (Ben) | High | bài K-584 |
| TC-097-7-17 | FC-097-7-17 | Mọi chiêu; chuỗi tên / mô tả | Quét: đích sát thương / buff xấu; regex `/giết/i`; hồi máu tức thì | 0 chiêu gây sát thương hoặc buff xấu lên bé khác; 0 chữ "giết"; 0 hồi máu tức thì | — | vitest | High |  |

#### 2.1 Ma trận 30 TC cho AC-097-7-12 (10 chiêu × 3 vũ khí)

Mỗi dòng: Tiền điều kiện = Dược Sĩ cấp ≥ mốc, mana đầy, đúng vũ khí, 1–3 quái hoặc 1–2 bạn trong tầm. Bước = cast 1 lần. Kết quả mong đợi = không ném lỗi + có hiệu ứng (≥ 1 bản ghi vùng / đạn / buff) + mana trừ đúng cột 💧 + hồi chiêu: cột ⏱ là số DỮ LIỆU, số đo là hiệu dụng = cột ⏱ × (1 − `cdr` nền nghề) (Tester ghi cả hai số, Pass khi hiệu dụng khớp, sai số 0) + cột "Hiệu ứng riêng" là tiêu chí Pass. Dạng a (Bình Ném): 💧 và ⏱ lấy từ bảng US-097-7; dạng b, c: số do Kane điền (S97-03) nên so với dữ liệu, mang nhãn [TẠM-Q-Kane-1]. Loại = vitest, Khổ = —.

| TC | Mốc · chiêu · dạng · vũ khí | 💧 | ⏱ | Hiệu ứng riêng cần thấy | Ưu | Mở |
|---|---|---|---|---|---|---|
| TC-097-7-12-01 | 10 · Bong Bóng Ngủ Gật 🧪🫧 · a · Bình Ném | 14 | 4 s (4000) | vùng 1 ô; quái thường / tinh anh chậm 2000 ms + 💤 + độc nhẹ; boss chỉ độc (không chậm, không 💤); a ném vòng cung · b vạc vùng · c chùm | High | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-02 | 10 · Bong Bóng Ngủ Gật 🧪🫧 · b · Vạc Thuốc | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | vùng 1 ô; quái thường / tinh anh chậm 2000 ms + 💤 + độc nhẹ; boss chỉ độc (không chậm, không 💤); a ném vòng cung · b vạc vùng · c chùm | High | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-03 | 10 · Bong Bóng Ngủ Gật 🧪🫧 · c · Ống Phun Bong Bóng | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | vùng 1 ô; quái thường / tinh anh chậm 2000 ms + 💤 + độc nhẹ; boss chỉ độc (không chậm, không 💤); a ném vòng cung · b vạc vùng · c chùm | High | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-04 | 10 · Bình Sức Mạnh 🧪💪 · a · Bình Ném | 14 | 6 s (6000) | buff Sức Mạnh +20 % 6000 ms cho bé trong vùng; một mình áp lên mình; 3 dạng giống số buff và hạn, khác vùng nhận | High | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-05 | 10 · Bình Sức Mạnh 🧪💪 · b · Vạc Thuốc | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | buff Sức Mạnh +20 % 6000 ms cho bé trong vùng; một mình áp lên mình; 3 dạng giống số buff và hạn, khác vùng nhận | High | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-06 | 10 · Bình Sức Mạnh 🧪💪 · c · Ống Phun Bong Bóng | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | buff Sức Mạnh +20 % 6000 ms cho bé trong vùng; một mình áp lên mình; 3 dạng giống số buff và hạn, khác vùng nhận | High | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-07 | 20 · Độc Truyền Nhiễm 🧪🫧↗ · a · Bình Ném | 20 | 6 s (6000) | độc nhảy tối đa 3 quái (không tính quái đầu), không nhảy về quái đã dính, chịu trần lớp | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-08 | 20 · Độc Truyền Nhiễm 🧪🫧↗ · b · Vạc Thuốc | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | độc nhảy tối đa 3 quái (không tính quái đầu), không nhảy về quái đã dính, chịu trần lớp | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-09 | 20 · Độc Truyền Nhiễm 🧪🫧↗ · c · Ống Phun Bong Bóng | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | độc nhảy tối đa 3 quái (không tính quái đầu), không nhảy về quái đã dính, chịu trần lớp | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-10 | 20 · Bình Chạy Nhanh 🧪👟 · a · Bình Ném | 18 | 6 s (6000) | +25 % tốc độ 5000 ms; một mình áp lên mình | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-11 | 20 · Bình Chạy Nhanh 🧪👟 · b · Vạc Thuốc | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | +25 % tốc độ 5000 ms; một mình áp lên mình | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-12 | 20 · Bình Chạy Nhanh 🧪👟 · c · Ống Phun Bong Bóng | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | +25 % tốc độ 5000 ms; một mình áp lên mình | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-13 | 30 · Độc Tích Lớp 🧪🫧➕ · a · Bình Ném | 24 | 8 s (8000) | +1 lớp mỗi lần trúng; nổ nhỏ đúng khi đạt 3 lớp, không nổ lại ở lớp 4 | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-14 | 30 · Độc Tích Lớp 🧪🫧➕ · b · Vạc Thuốc | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | +1 lớp mỗi lần trúng; nổ nhỏ đúng khi đạt 3 lớp, không nổ lại ở lớp 4 | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-15 | 30 · Độc Tích Lớp 🧪🫧➕ · c · Ống Phun Bong Bóng | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | +1 lớp mỗi lần trúng; nổ nhỏ đúng khi đạt 3 lớp, không nổ lại ở lớp 4 | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-16 | 30 · Bình Giáp 🧪🛡 · a · Bình Ném | 24 | 9 s (9000) | `def` ×1,25 trong 6000 ms; không biến đòn thành đỡ đòn; một mình áp lên mình | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-17 | 30 · Bình Giáp 🧪🛡 · b · Vạc Thuốc | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | `def` ×1,25 trong 6000 ms; không biến đòn thành đỡ đòn; một mình áp lên mình | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-18 | 30 · Bình Giáp 🧪🛡 · c · Ống Phun Bong Bóng | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | `def` ×1,25 trong 6000 ms; không biến đòn thành đỡ đòn; một mình áp lên mình | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-19 | 40 · Vạc Bong Bóng Lớn 🧪🫧⭕ · a · Bình Ném | 34 | 14 s (14000) | vùng 4 ô 6000 ms; quái chậm + độc nhẹ; boss chỉ độc; a vạc đặt xuống · b vạc quanh mình · c phun vùng | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-20 | 40 · Vạc Bong Bóng Lớn 🧪🫧⭕ · b · Vạc Thuốc | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | vùng 4 ô 6000 ms; quái chậm + độc nhẹ; boss chỉ độc; a vạc đặt xuống · b vạc quanh mình · c phun vùng | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-21 | 40 · Vạc Bong Bóng Lớn 🧪🫧⭕ · c · Ống Phun Bong Bóng | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | vùng 4 ô 6000 ms; quái chậm + độc nhẹ; boss chỉ độc; a vạc đặt xuống · b vạc quanh mình · c phun vùng | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-22 | 40 · Phước Vô Tận 🧪❤♾ · a · Bình Ném | 36 | 14 s (14000) | phước chồng cả đội, tổng hệ số không vượt trần (dữ liệu); n = 1 vẫn có tác dụng | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-23 | 40 · Phước Vô Tận 🧪❤♾ · b · Vạc Thuốc | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | phước chồng cả đội, tổng hệ số không vượt trần (dữ liệu); n = 1 vẫn có tác dụng | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-24 | 40 · Phước Vô Tận 🧪❤♾ · c · Ống Phun Bong Bóng | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | phước chồng cả đội, tổng hệ số không vượt trần (dữ liệu); n = 1 vẫn có tác dụng | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-25 | 50 · Dịch Bùng Phát 🧪🫧💥 · a · Bình Ném | 46 | 20 s (20000) | quái ≥ 5 lớp nổ dây chuyền, mỗi quái ≤ 1 lần mỗi cast, không vòng lặp vô hạn | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-26 | 50 · Dịch Bùng Phát 🧪🫧💥 · b · Vạc Thuốc | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | quái ≥ 5 lớp nổ dây chuyền, mỗi quái ≤ 1 lần mỗi cast, không vòng lặp vô hạn | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-27 | 50 · Dịch Bùng Phát 🧪🫧💥 · c · Ống Phun Bong Bóng | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | quái ≥ 5 lớp nổ dây chuyền, mỗi quái ≤ 1 lần mỗi cast, không vòng lặp vô hạn | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-28 | 50 · Mưa Thuốc Thần 🧪🌧 · a · Bình Ném | 46 | 20 s (20000) | mưa buff đội 5000 ms, cả 3 loại buff theo luật không cộng dồn; một mình áp lên mình | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-29 | 50 · Mưa Thuốc Thần 🧪🌧 · b · Vạc Thuốc | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | mưa buff đội 5000 ms, cả 3 loại buff theo luật không cộng dồn; một mình áp lên mình | Medium | số Kane [TẠM-Q-Kane-1] |
| TC-097-7-12-30 | 50 · Mưa Thuốc Thần 🧪🌧 · c · Ống Phun Bong Bóng | dữ liệu [TẠM-Q-Kane-1] | dữ liệu [TẠM-Q-Kane-1] | mưa buff đội 5000 ms, cả 3 loại buff theo luật không cộng dồn; một mình áp lên mình | Medium | số Kane [TẠM-Q-Kane-1] |

### US-097-8 · Hai bộ đồ (12 dòng → 12 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-8-1 | AC-097-8-1 | `sets.json` | Quét 2 bộ; đếm mẫu đồ theo ô | Có `Thầy Thuốc Đom Đóm` (`element = Y dược`) và `Pháp Chế Bong Bóng` (`element = Độc dược`); `classAffinity = alchemist`; mỗi bộ đủ mẫu cho 10 ô (mũ, áo, dây lưng, quần, bao tay, giày, dây chuyền, nhẫn, nhẫn 2, áo choàng) → 20 mẫu đồ; thiếu 0 ô | — | vitest | High |  |
| TC-097-8-2 | AC-097-8-2 | Mẫu vũ khí của bộ | Quét 3 loại × 2 bộ | Mỗi loại vũ khí có ≥ 1 mẫu mang tên / hình / màu của MỖI bộ: 3 × 2 = 6 mẫu; tổng 2 bộ = 26 mẫu (20 + 6) | — | vitest | Medium | [TẠM-Q-Dom-2] |
| TC-097-8-3 | AC-097-8-3 | `setTiers.json` | Quét `bySet`, `display`; màu theo bậc; thẻ món | Có `bySet` + `display` cho 2 bộ; độ hiếm tím (PD-643); thân đồ + hiệu ứng theo màu hệ (hồng Y dược, lime Độc dược); thẻ món hiện chấm icon hệ (🧪❤ hoặc 🧪🫧); 4 / 4 bậc có màu | — | vitest | Medium |  |
| TC-097-8-4 | AC-097-8-4 | Mẫu đồ cũ; `craftItemSpec`; id `${prefix}_${slot}` golden | Diff dữ liệu so v0.9.6; chạy golden (trần 900 s) | 0 mẫu cũ bị đổi; không thuộc tính phụ mới trong bảng dùng chung mà `craftItemSpec` rút; golden 35/35 | — | vitest (trần 900 s) | High |  |
| TC-097-8-5 | AC-097-8-5 | Dược Sĩ mặc 5 món, rồi 6 món Pháp Chế Bong Bóng; `elements` bật / tắt; Thầy Thuốc 6 món [TẠM-Q-PO-7] | Đo `elementDamage`, Chiến lực: 4 ca (5 món, 6 món + bật, 6 món + tắt, Thầy Thuốc 6 món) | 6 món + `elements` bật: +8 % sát thương Độc dược (`elementDamage` 0,08); `elements` tắt hoặc dưới 6 món: 0, Chiến lực không đổi; Thầy Thuốc: chỉ chỉ số thường theo bảng tím, không `elementDamage` | — | vitest | High | [TẠM-Q-PO-7] |
| TC-097-8-6 | AC-097-8-6 | Dược Sĩ mặc bộ | Đọc `characterPower`; tính lại bằng `characterStats` + thưởng bộ | Số hiển thị = số tính lại (sai số 0) ở 2 bộ × (mặc đủ, mặc nửa) | — | vitest | Medium |  |
| TC-097-8-7 | AC-097-8-7 | `elementDamage` 0,08 của Pháp Chế; boss; quái thường | Đánh boss và quái thường cùng chiêu Độc dược, 6 món; đo | Theo quyết định PO ở Q-PO-7: mặc định áp cả boss, cùng đường sát thương với quái thường (số boss = số quái thường × cùng hệ số); ghi rõ 1 trong 2 trong Remark, không mơ hồ | — | vitest + tay (PO) | Medium | [TẠM-Q-PO-7] |
| TC-097-8-8 | AC-097-8-8 | Bảng rơi boss / vùng / Thử Luyện; seed cố định; 2000 lượt mỗi nguồn | Mô phỏng 2000 lượt; đếm mẫu 2 bộ rơi theo ô; so tỉ lệ bộ nghề hiện có; mặc; mở Balo / búp bê | Mỗi ô rơi ≥ 1 mẫu; tỉ lệ như bộ nghề hiện có (sai số theo dữ liệu); mặc được; hiện ở Balo / búp bê đúng ô; 0 nguồn rơi mới (đếm bảng rơi mới = 0) | A | vitest + e2e | High |  |
| TC-097-8-9 | AC-097-8-9 | `cls3` TẮT | Quét bảng rơi và Balo | Dữ liệu 2 bộ vẫn nạp; 0 mẫu rơi, 0 mẫu trong Balo | — | vitest | High |  |
| TC-097-8-10 | AC-097-8-10 | Ma trận icon 26 + hình đồ; Balo ở 667×375 | Script quét: 10 ô × 2 bộ + 6 vũ khí = 26 icon; mở Balo đo icon | Đủ 26 icon, thiếu 0; icon 44 px đọc được ở Balo; hình đúng ý PLAN 3.4 (Dom ký) | A | vitest (script) + e2e | Medium | chờ S97-04, S97-05 |
| TC-097-8-11 | AC-097-8-11 | Mỗi bộ; ART-SYNC | Đối chiếu icon, hình món, hiệu ứng đánh, hệ của từng bộ; PO duyệt | "icon = hình món = hiệu ứng đánh = hệ" khớp ở 2/2 bộ; Mia ký "ngầu, không máu me, độc dược vui" | — | tay (PO, Dom) | Medium |  |
| TC-097-8-12 | FC-097-8-12 | Quét luật rơi bộ | Quét hộp may rủi mới, ép nạp tiền | 0 hộp may rủi mới; 0 ép nạp tiền; PO ký | — | tay (PO) | High |  |

### US-097-9 · Cây Trấn Phái 13 nút (19 dòng → 19 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-9-1 | AC-097-9-1 | `talents.json`; bảng 13 nút của US-097-9 | Script so từng dòng (id, giá, cổng cấp, Requires, Excludes) | Đúng 13 nút Dược Sĩ, 0 lệch từng trường; tổng giá 25; tổng mở hết 23 (rẽ tính 1 nút) | — | vitest (script so bảng) | High |  |
| TC-097-9-2 | AC-097-9-2 | `cls3` bật; Dược Sĩ; khổ A, B | Mở Trấn Phái; đếm `[data-testid=talent-ring]`, `[data-testid^=talent-node-]`; so cấu trúc với 5 cây khác (chuỗi cạnh) | Đúng 1 `talent-ring`; 13 `talent-node-*`; 0 cặp cây (6 cây) cùng chuỗi cấu trúc (so bố cục `RING_LAYOUT`) | A, B | e2e | High |  |
| TC-097-9-3 | AC-097-9-3 | `cls3` TẮT | Mở Trấn Phái các nghề; nạp `talents.json` | Dữ liệu cây Dược Sĩ vẫn nạp; cây Dược Sĩ không hiện; 5 cây cũ giống 0.9.6 (ảnh + DOM) | A | vitest + e2e | High |  |
| TC-097-9-4 | AC-097-9-4 | Nút `loi1.1`, `loi1.2`, `loi1.f0`, `loi1.f1`, `loi2.1`; `engines.json` | Quét hiệu ứng từng nút; đếm `laneId` / động cơ; `git diff v0.9.6 -- engines.json`; mở Trấn Phái khi KHÔNG có Lối | Mỗi nút chỉ đổi tham số chiêu (`range`, `jumps`, lớp độc, chiêu phụ); 0 nút có `laneId` / động cơ Lối; diff `engines.json` = 0; Trấn Phái hiện bình thường không cần Lối (không ném lỗi `talentModel` / `ringModel`) | — | vitest | High | [TẠM-Q-Ben-4] |
| TC-097-9-5 | AC-097-9-5 | Dược Sĩ cấp 10 / 20 / 30 / 40 | Cho lên cấp; đếm điểm; thử mở nút ở mỗi mốc | Điểm kiếm theo lịch 2 / 3 / 3 / 4 (tổng 12); `earned ≤ 12`; 8 điểm đủ mở xong cấp 30; mỗi mốc còn ≥ 1 nút mở được (4/4 mốc), không kẹt điểm | — | vitest | High |  |
| TC-097-9-6 | AC-097-9-6 | Dược Sĩ cấp 30, 8 điểm, cổng Thử Luyện đã qua | Mở lần lượt Độc Gần → Độc Nảy → Vạc Độc → Độc Chồng → Vạc Rộng | 8 điểm mở đúng 5 nút; mỗi nút qua đủ cổng cấp và Requires; 0 nút bị Excludes chặn; điểm còn lại = 0; đảo thứ tự (Độc Nảy trước Độc Gần) bị chặn | — | vitest + e2e | High |  |
| TC-097-9-7 | AC-097-9-7 | Như 9-6 | Mở Độc Gần → Độc Nảy → Phước Hồng → Áo Trắng → Bước Thuốc | 8 điểm mở đúng 5 nút; điểm còn lại 0; 0 nút bị chặn | — | vitest + e2e | High |  |
| TC-097-9-8 | AC-097-9-8 | Như 9-6 | Mở Ống Dài → Bình Nhanh → Bình Nổ → Độc Gần | 8 điểm mở đúng 4 nút; điểm còn lại 0; 0 nút bị chặn | — | vitest + e2e | High |  |
| TC-097-9-9 | AC-097-9-9 | Mở `loi1.f1` Phước Hồng; 2 bạn trong vùng, 1 bạn ngoài | Dùng chiêu phụ; đo máu bạn mỗi tick trong 5 s | Hồi theo nhịp trong 5 s cho bạn trong vùng (không tức thì: 0 tick nhảy máu); tổng hồi mỗi nhịp theo dữ liệu; không hồi đầy máu một lần; bạn ngoài vùng 0 hồi | — | vitest | High | [TẠM-Q-Ben-6] |
| TC-097-9-10 | AC-097-9-10 | Mở `loi1.f0`, thử mở `loi1.f1`; rồi gỡ | Mở nút kia; gỡ nút đã mở; mở nút kia; dùng tẩy | Mở nút kia bị chặn (Excludes); gỡ nút đã mở rồi mở được nút kia; tẩy = gỡ khoá (điểm hoàn lại đúng giá 2) | — | vitest | High |  |
| TC-097-9-11 | AC-097-9-11 | Nút `vk1.*` / `vk2.*` / `vk3.*` đã mở; 3 vũ khí | Tính `characterStats` cầm đúng loại và loại khác | Chỉ có hiệu lực khi cầm đúng loại (Bình Ném / Vạc Thuốc / Ống Phun); cầm loại khác = chỉ số y như chưa mở (so từng trường); 9 ca (3 nhánh × 3 vũ khí) đạt | — | vitest | High |  |
| TC-097-9-12 | AC-097-9-12 | `talents.json` | Quét nhánh | Mỗi loại vũ khí ≥ 1 nhánh (`vk1`, `vk2`, `vk3`); ≥ 1 nhánh HỖ TRỢ chung (`ht1`) có hiệu lực mọi vũ khí (3/3 vũ khí) | — | vitest | Medium |  |
| TC-097-9-13 | AC-097-9-13 | 3 build mẫu × 8 điểm và 12 điểm; đo Chiến lực | Chạy bench Chiến lực 6 ca; tính lệch lớn nhất; ghi số | Lệch lớn nhất ≤ 12 % ở 8 điểm và 12 điểm; ghi số đo (ngưỡng hiện đo 5,2 % / 5,0 %); sai lệch > 12 % → Fail kèm bảng | — | vitest / bench QC (trần 900 s) | Medium |  |
| TC-097-9-14 | AC-097-9-14 | Nút nhỏ có số [tạm] | Với mỗi nút: so `characterStats` có / không nút; kiểm kẹp trần | Hiệu ứng mỗi nút = đúng tham số cột "Hiệu ứng" (vd `def` +15 %, `baseSpeed` +6 %, `hpRegenPct` +0,0075); mọi nút kẹp trần chỉ số cây; số 4 nghề cũ không đổi | — | vitest | Medium | số [tạm] TRAN-PHAI |
| TC-097-9-15 | AC-097-9-15 | `talents.json` Dược Sĩ | Grep `sword|bow|hammer|wand` trong nhánh Dược Sĩ; đọc danh sách rà | 0 giả định vũ khí nghề cũ; danh sách chỗ đã rà có ở thẻ code; Ben ký | — | vitest + tay (Ben) | Medium | bài K-584 |
| TC-097-9-16 | AC-097-9-16 | Bé đã chọn nút, ô chiêu, vũ khí; lưu và mở lại | Lưu → thoát → mở; so cây, ô chiêu; mở nhân vật nghề cũ | Cây và ô chiêu giữ nguyên (0 lệch); nghề cũ đọc cây của mình như 0.9.6 | — | vitest (storage) | High |  |
| TC-097-9-17 | AC-097-9-17 | Ma trận icon 13 nút | Script quét; đo nút | Đủ 13 icon (thay emoji [tạm]), thiếu 0; nút ≥ 44 px | A, B | vitest (script) + e2e | Medium | chờ S97-05 |
| TC-097-9-18 | AC-097-9-18 | Cây ở 3 khổ | Mở Trấn Phái ở 667×375, 932×430, 812×375 sa21; đo cuộn, 13 nút | `scrollHeight <= clientHeight` ở 3/3 khổ; 13 nút ≥ 44 px; icon trước chữ | A, B, C | e2e | High |  |
| TC-097-9-19 | AC-097-9-19 | Ván chơi nhóm có Dược Sĩ | Mở Trấn Phái giữa ván | Khoá 🔒 như 4 nghề cũ (hồi quy); 0 thay đổi cây giữa ván | A | e2e `coop` (trần 900 s) | High |  |

### US-097-10 · Co-op và cờ ẩn khi chơi chung (17 dòng → 17 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-10-1 | AC-097-10-1 | Phòng `cls3`, n = 6 bé × số quái tối đa; quái đang độc, bé đang buff, 1 phần tử hạn = 0 | Bắt snapshot; đọc `pz`, hạn buff; đo byte `pz`; phòng không `cls3` bắt snapshot | Có `pz` cho quái đang độc và hạn buff cho bé đang buff; phần tử hạn = 0 vắng; phòng không `cls3`: 0 `pz`; byte `pz` ≤ 2 KB ở n = 6; snapshot ván cũ (`party6`, `netSnapshot`) giống 0.9.6 | — | vitest (`src/net`, đo byte) | High | [TẠM-Q-Ben-2] |
| TC-097-10-2 | AC-097-10-2 | Host Dược Sĩ + khách Hộ vệ (2 trình duyệt) | Dược Sĩ ném Bình Sức Mạnh vào khách; chụp màn khách; đọc chỉ số khách ở host | Khách thấy vòng buff hồng và icon buff trên đầu mình; trên host sát thương / tốc độ / def của khách đổi đúng (buff có thật, không chỉ vẽ) | A | e2e `coop` (trần 900 s) | High |  |
| TC-097-10-3 | AC-097-10-3 | Như 10-2 | Quái trúng độc; chụp màn host và khách | Cả hai máy thấy quái ánh xanh lục + 💤 (thường / tinh anh) và bong bóng nổ; máu quái trừ đồng bộ theo nhịp host (lệch ≤ 1 nhịp 500 ms); boss: xanh lục, không 💤 | A | e2e `coop` | High |  |
| TC-097-10-4 | AC-097-10-4 | Máy giả `cls3` tắt (3 biến thể: hello có `f` thiếu `cls3`, hello không có `f`, bundle v0.9.6 THẬT) vào phòng đã có Dược Sĩ | Máy cũ vào phòng; theo dõi sảnh | Sảnh hiện 🔒 + lời nhắc cập nhật ≤ 12 từ (không im lặng, không treo); 3/3 biến thể đúng; bundle thật là chuẩn | A | e2e `lan_party` | High |  |
| TC-097-10-5 | AC-097-10-5 | Bé nghề Dược Sĩ vào phòng có máy không `cls3` | Vào phòng; xem sảnh; các bé khác thao tác | Sảnh khoá bé Dược Sĩ (🔒 + lời nhắc); các bé khác chơi bình thường (0 treo) | A | e2e `lan_party` | High |  |
| TC-097-10-6 | AC-097-10-6 | Host TẮT `?cls3`, khách BẬT `?cls3` | Khách mở màn chọn nghề trong sảnh phòng | Khách không thấy / không chọn được Dược Sĩ (tính năng theo GIAO của mọi máy, như `cls2`); không "Sắp có"; 4 thẻ như 0.9.6 (không `?cls2`: 3 thẻ) | A | e2e `lan_party` | High | bài 0.9.6 (cờ lệch host / khách) |
| TC-097-10-7 | AC-097-10-7 | Host BẬT `?cls3`, khách TẮT | Khách vào phòng chưa có Dược Sĩ; rồi host chọn Dược Sĩ cho mình | Khách vào được; ghế Dược Sĩ không mở cho khách; sau khi host chọn Dược Sĩ khách bị chặn như 10-4 | A | e2e `lan_party` | High | bài 0.9.6 (cờ lệch host / khách) |
| TC-097-10-8 | AC-097-10-8 | Host chọn tính năng theo giao mọi bé; máy không `cls3` | Bắt toàn bộ tin `start` tới máy không `cls3` (`src/net`, `src/party`) | 0 tin chứa `alchemist`, vũ khí Dược Sĩ, `pz`, buff lạ ở máy không `cls3` (đếm = 0 trên 3 ván mẫu) | — | vitest | High |  |
| TC-097-10-9 | AC-097-10-9 | Máy A `cls2` + `cls3`, máy B chỉ `cls2`, máy C chỉ `cls3`; thử mọi tổ hợp 2 máy và 3 máy [TẠM-Q-PO-1] | Mở sảnh chung; xem thẻ nghề mỗi máy; đổi 1 máy bỏ cờ giữa chừng | Mỗi nghề mới chỉ hiện khi MỌI máy có cờ tương ứng: Sát Thủ cần `cls2` ở cả 3 máy, Dược Sĩ cần `cls3` ở cả 3; A+B: chỉ Sát Thủ; A+C: chỉ Dược Sĩ; A+B+C: cả hai KHÔNG hiện; không máy nào treo | A | vitest (`src/party`) + e2e | High | [TẠM-Q-PO-1]; bài 0.9.6 (trộn `cls2` / `cls3`) |
| TC-097-10-10 | AC-097-10-10 | Phòng 2 Dược Sĩ (D1, D2); bé X | Cả hai ném bình buff; đọc buff của X và của D1, D2 | Mỗi bé có buff riêng; trùng loại lấy mạnh nhất không cộng dồn (+20 %, không +40 %); icon buff ≤ 3 trên đầu mỗi bé | A | vitest (n = 2) + e2e | High |  |
| TC-097-10-11 | AC-097-10-11 | Tổ 3 bé có 1 Dược Sĩ; seed cố định | Chạy ván từ Rừng tới Nhật Nguyệt (trần 900 s mỗi ván); quét console | Ván chạy trọn không lỗi; buff / độc hoạt động; 0 lỗi console | A | e2e `coop` 3 bé (trần 900 s) | High |  |
| TC-097-10-12 | AC-097-10-12 | Dược Sĩ ở ván nhóm | Mở Balo, đổi chiêu, đổi vũ khí, Trấn Phái giữa ván; chờ nhặt đồ | Khoá 🔒 như 4 nghề cũ (4/4 thao tác); đồ không tự mặc giữa ván | A | e2e `coop` | High |  |
| TC-097-10-13 | AC-097-10-13 | Bé Dược Sĩ; sảnh, HUD đội, thẻ thông tin, màn kết quả | Quét 4 màn; đọc icon, màu, tên; quét console | Mọi chỗ hiện icon 🧪 + màu nghề + tên "Dược Sĩ"; 0 lỗi console; 0 chỗ rơi về nghề mặc định (đếm = 0) | A | e2e + quét console | High |  |
| TC-097-10-14 | AC-097-10-14 | Buff tốc độ × dự đoán máy khách | Chạy theo TC-097-3-9 | Xem TC-097-3-9 (không giật); kết quả giống nhau ở 2 TC | A | e2e `coop` | High |  |
| TC-097-10-15 | AC-097-10-15 | Bot đo cân bằng Dược Sĩ; ván một mình; `BENCH=1`; Chromium | Chạy bot 5 vùng × 3 seed (trần 900 s mỗi ván); đếm lần ném bình buff, lần chiêu Độc; chạy ≥ 4 test bot | Bot ném bình buff ≥ 1 lần mỗi ván (rơi dưới chân) và dùng chiêu Độc ≥ 1 lần; 0 ngoại lệ; bench xong; số đo chốt bằng Chromium (không chỉ headless, K-609) | — | vitest (bot) + bench | High |  |
| TC-097-10-16 | AC-097-10-16 | Bot ván 2–3 bé có bạn Dược Sĩ | Chạy bot (trần 900 s); đếm lượt kẹt | Bot không treo / ném lỗi khi trúng bình buff; 0 lượt kẹt do buff | — | vitest (bot) + bench | High |  |
| TC-097-10-17 | FC-097-10-17 | Co-op Dược Sĩ | Quét đích sát thương / buff xấu; quét ô chat; xem emote | 0 chiêu / hiệu ứng gây sát thương hoặc buff xấu lên bé khác; 0 chat chữ; emote là icon; PO ký | — | vitest + tay (PO) | High |  |

### US-097-11 · HUD và 10 điểm gắn hình thật (13 dòng → 13 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-11-1 | AC-097-11-1 | Bản phát hành; bé Dược Sĩ; 10 điểm gắn hình (sảnh / thẻ nghề, chân dung HUD, chân dung đội, nút J, popup đòn thường, nút chiêu, đạn từng vũ khí, hiệu ứng trúng, hạt hạ quái, màn kết quả) | Quét từng điểm ở 667×375 và 932×430: chụp ảnh, đọc tên khung / tên tệp hình; so với atlas và `Docs/design/` | 10 / 10 điểm hiện hình thật của Dược Sĩ (có trong atlas / `Docs/design/` kèm spec); 0 điểm còn emoji / hình [tạm]; 0 hình nghề khác; ngoại lệ phải có `tệp:dòng` và Mia ký; in bảng 10 điểm × 2 khổ = 20 ô Đạt / Không | A, B | e2e (ảnh) + vitest (script quét) + tay (PO) | High | bài 0.9.6 (0 hình tạm) |
| TC-097-11-2 | AC-097-11-2 | Bắn từng vũ khí | Đánh thường mỗi vũ khí; chụp đạn; đọc tên clip đạn | Mỗi vũ khí có hình đạn riêng (bình, bong bóng vạc, chùm bong bóng); 0 "arrow" chung; 0 clip đạn của nghề khác (so băm tên khung với 4 nghề cũ) | A | e2e (ảnh) | High | bài K-628, K-632 |
| TC-097-11-3 | AC-097-11-3 | Quái bị chậm / choáng, hạ quái; mã `MazeScene.ts`, `render3d/run.ts` | `grep "'★'"` hai tệp; xem quái chậm, quái choáng ở khổ A | `grep "'★'"` = 0 dòng (ngoại lệ ghi `tệp:dòng`); quái chậm có icon 💤 (hình thật, không chữ); quái choáng không dùng ★ | A | vitest (grep) + e2e (ảnh) | High | bài K-640, K-643 |
| TC-097-11-4 | AC-097-11-4 | Trước phát hành; mã `src/` sảnh / HUD / popup của Dược Sĩ | Grep emoji [tạm] (🧪, 💪, 👟, 🛡, 💤, ★ …) ở sảnh / HUD / popup Dược Sĩ; so tên khung đã dùng | 0 dòng hình [tạm] còn ở 10 điểm (mỗi emoji ở đường Dược Sĩ có `tệp:dòng` ngoại lệ hoặc là hình atlas); PO ký | — | vitest (grep) + tay (PO) | High | bài 0.9.6 (0 hình tạm) |
| TC-097-11-5 | AC-097-11-5 | Bé có đủ 3 buff; màn mình và màn bạn | Chụp trên đầu bé; đếm icon; tìm số / chữ | 💪 Sức Mạnh, 👟 Chạy Nhanh, 🛡 Giáp + vòng sáng hồng / khiên hồng mờ / vệt hồng; tối đa 3 icon; 0 số / chữ đếm ngược | A | e2e (ảnh) + vitest | High |  |
| TC-097-11-6 | AC-097-11-6 | Icon buff, 💤, dấu độc; `prefers-reduced-motion: reduce` | Bật giảm chuyển động; chụp 2 s liên tiếp; đếm hạt | Tắt nhấp nháy; vòng / hạt ≤ 60 cùng lúc; giữ khung đầu | A | e2e + vitest | Medium |  |
| TC-097-11-7 | AC-097-11-7 | Mọi chuỗi HUD, tên chiêu, thẻ nghề, mô tả Dược Sĩ | Quét regex `/giết/i` | 0 khớp "giết" | — | vitest | High |  |
| TC-097-11-8 | AC-097-11-8 | Ô chiêu Dược Sĩ (3 ô; K / L / Space; nút cảm ứng); khổ A, B | Mở ván; đo nút; kiểm icon; đo `--sa-*`; cuộn | Icon chiêu đúng; nút ≥ 44 px; không cuộn dọc; vùng an toàn `--sa-*` tôn trọng | A, B | e2e | High |  |
| TC-097-11-9 | AC-097-11-9 | Hạ quái bằng độc; khổ A | Chụp chuỗi khi quái chết | Quái "ngất" rồi tan thành đom đóm; 0 máu, 0 đổi màu da, 0 chữ; Dom ký | A | e2e (ảnh) + tay (Dom) | High |  |
| TC-097-11-10 | AC-097-11-10 | Ma trận icon dấu độc, 💤, 3 icon buff | Script quét | Đủ 2 dấu + 3 icon buff = 5; thiếu 0 | — | vitest (script) | Medium | chờ S97-05 |
| TC-097-11-11 | AC-097-11-11 | Màn chơi Dược Sĩ 667×375, 932×430; mẫu Dom | Chụp; so mẫu Dom; kiểm HUD cuộn | Lệch ≤ 3 % điểm ảnh [tạm, QC chỉnh]; HUD không cuộn dọc | A, B | e2e (ảnh) | Medium | ngưỡng 3 % [tạm] |
| TC-097-11-12 | AC-097-11-12 | Hiệu ứng bong bóng nổ "bụp", vòng hồng buff, vệt hồng chạy nhanh, khiên hồng mờ; giảm chuyển động bật | Quét atlas 4 hiệu ứng; chụp | Mỗi hiệu ứng có khung atlas (4/4); giữ khung đầu; không nhấp nháy | A | e2e | Medium | chờ S97-06 |
| TC-097-11-13 | FC-097-11-13 | Toàn HUD Dược Sĩ | Quét chat chữ, dữ liệu cá nhân, đếm ngược | 0 chat chữ; 0 dữ liệu cá nhân; 0 đếm ngược gây áp lực; PO ký | — | tay (PO) | High |  |

### US-097-12 · Điều kiện chung (10 dòng → 10 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-12-1 | AC-097-12-1 | Nhánh `release/0.9.7`; sau mỗi bước | `npx vitest run src/sim/golden` (trần 900 s); `git diff --stat v0.9.6 -- src/sim/golden` | 35/35, bitparity 3/3; diff chỉ ĐÚNG 1 dòng `scenarios.ts:15` (Jarvis duyệt), mọi thứ khác 0; không tạo lại `src/sim/golden/*` | — | vitest (lệnh máy, trần 900 s) | High | bài 0.9.6 (n=1 golden 35/35) |
| TC-097-12-2 | AC-097-12-2 | Trước handoff | `node tools/check-boundaries.mjs`; `npx tsc --noEmit`; grep `Math.random|Date.now` trong `src/sim` | check-boundaries sạch; tsc sạch; 0 khớp `Math.random` / `Date.now` | — | vitest (lệnh máy) | High |  |
| TC-097-12-3 | AC-097-12-3 | Cờ `cls3` và `elements`; `WorldOptions` | Đọc mặc định; chạy 3 golden n = 1 với cả 2 cờ tắt; so bit | Mặc định `cls3` và `elements` = tắt; tắt cả hai = 4 nghề cũ giống từng bit 0.9.6; golden 3 ca n = 1 giống | — | vitest (trần 900 s) | High |  |
| TC-097-12-4 | AC-097-12-4 | Hồi quy trước phát hành | `vitest related`; `mobile_shell`, core, `coop`, `lan_party` (trần 900 s mỗi bộ); `npm run build`; story 26/26, contracts 26/26 | Mọi bộ đạt; build sạch; story 26/26, contracts 26/26; 4 ca Lâu Đài / Cầu không bị cắt oan vì trần (bài K-644, đặt trần ≥ 900 s) | — | vitest + e2e (lệnh máy, trần 900 s) | High | bài K-644 |
| TC-097-12-5 | AC-097-12-5 | Bench Dược Sĩ 5 vùng × 3 seed, Chromium, 2 vòng | Chạy bench giữa Pha B và cuối (trần 900 s mỗi ván); ghi từng ngưỡng `NGUONG-DO-NGHE-AN.md` | Mỗi ngưỡng ghi Đạt / Không đạt; Dược Sĩ không phá vòng sát thương Pháp sư > Xạ thủ; 0 lượt kẹt; số [TẠM] sửa theo PD ghi lại; nghề ẩn dưới cờ không chặn phát hành | — | bench (Tester Helen, trần 900 s) | High | [TẠM-ngưỡng], S97-09 |
| TC-097-12-6 | AC-097-12-6 | Mọi màn mới (thẻ nghề, cây, HUD) | Chạy `x1-matrix` mở rộng: 3 màn × 3 khổ (667×375, 932×430, 812×375 sa21) | 9/9 ô đạt: không cuộn dọc, nút ≥ 44 px, icon trước chữ, `--sa-*` (812×375: trái / phải ≥ 47, dưới ≥ 21 px), giảm chuyển động | A, B, C | e2e `x1-matrix` | High |  |
| TC-097-12-7 | AC-097-12-7 | Mọi chuỗi và hiệu ứng mới | Quét: "giết", chat chữ, PvP, hộp may rủi, streak | 0 chữ "giết"; 0 chat chữ; 0 PvP; 0 hộp may rủi mới; 0 streak; PO ký | — | vitest + tay (PO) | High |  |
| TC-097-12-8 | AC-097-12-8 | Trước tag phát hành | Chạy TC-097-11-1; xem ảnh 10 điểm; hỏi Mia | 0 hình tạm (kết quả 11-1 = 20/20 ô Đạt); Mia không nhận hình tạm; Jarvis xem ảnh 10 điểm và ký | — | tay (PO, Jarvis) | High | bài 0.9.6 (0 hình tạm) |
| TC-097-12-9 | AC-097-12-9 | Soát độc lập diff lần 2 (S97-24) | Đọc báo cáo của Ben; tìm mục thứ tự buff / đỡ đòn và 3 đường boss | Báo cáo ghi riêng thứ tự buff / đỡ đòn (4-2, 4-3) và 3 đường boss (4-4); 0 lỗi Cao chưa xử lý | — | tay (Ben) | High |  |
| TC-097-12-10 | AC-097-12-10 | Mỗi lần đổi số hoặc AC trong US | Đọc mục Lịch sử của US; so các AC đổi với TC | Mục Lịch sử liệt kê AC / TC bị kéo theo; cổng "= 0 dòng" ghi ngoại lệ `tệp:dòng`; TC bị kéo theo được sửa cùng lần | — | tay (BA, QC) | Medium |  |

### 2.2 TC chéo (X): ghép nhiều US, không thay TC 1-1; gồm TC riêng cho bài học 0.9.6

| TC | Ghép AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097-X-1 | 11-1, 11-4, 1-12, 6-10, 7-14, 8-10, 9-17, 11-10 | Bản phát hành; bé Dược Sĩ 2 giới | (a) Quét atlas: `public/assets/atlases/alchemist_{m,f}-*.json` đếm khung theo (trạng thái × vũ khí × giới) (b) grep glyph tạm trong `src/` đường Dược Sĩ: 🧪, 💪, 👟, 🛡, 💤, ❤, ★ ở sảnh / HUD / popup / nút / màn kết quả (c) quét ma trận icon (3 vũ khí + 10 chiêu + 26 đồ + 13 nút + 5 dấu) (d) so băm tên khung 10 điểm với atlas 4 nghề cũ | (a) 36/36 ô, thiếu 0 (b) 0 glyph tạm còn ở 10 điểm, mỗi ngoại lệ có `tệp:dòng` + Mia ký (c) thiếu 0 ở mọi ma trận (d) 0 hình trùng của nghề khác; kết quả in thành 1 bảng; MỘT chỗ thiếu thì cổng phát hành đỏ | A, B | vitest (script) + e2e (ảnh) | High | bài 0.9.6 (0 hình tạm) |
| TC-097-X-2 | 4-1, 4-7, 3-4, 3-1 | Dược Sĩ D + Hộ vệ H; cấp 30; đồ + Kit + Trấn Phái + buff | Dựng D và H bằng `characterGear → applyGear → applyKit`; (a) bé H nhận bình Sức Mạnh + Giáp từ D; đo dmg, def, tốc độ; (b) cho H đánh quái; tính tay | Số cuối khớp công thức tay (sai số 0) ở 3 chỉ số; buff đi qua đúng chuỗi (không `Hero` dựng tay); mỗi nguồn nhân 1 lần | — | vitest | High | bài 0.9.6 (đường thật) |
| TC-097-X-3 | 4-2, 4-3, 3-4 | Hộ vệ H ×3 ca: (a) không khiên + Giáp (b) có khiên + Giáp (c) có khiên, không Giáp | Mỗi ca cho 1 đòn trực diện cùng sát thương s; đo cờ đỡ đòn, sát thương nhận, tầng `khien_day_len` | (a) `heroHurt`, 0 `heroBlock`, tầng không tăng (b) `heroBlock`, sát thương = đỡ đòn × Giáp 1 lần (c) `heroBlock` như 0.9.6; thứ tự cờ đỡ đòn → def → Kit giữ ở 3/3 ca | — | vitest | High | bài R3-H1 |
| TC-097-X-4 | 4-4, 4-5, 3-10 | Bé có Sức Mạnh; boss với `slam`, `dash`, `slow_zone`; 3 loại mục tiêu | 9 ca; so sát thương với không buff; thêm đường "đạn" và "bẫy" nếu có trong bảng Ben | 9/9 ca ×1,2; bất kỳ đường nào của bảng Ben thiếu buff = Fail kèm tên đường | — | vitest (bảng 9 ca) | High | bài R3-M1 |
| TC-097-X-5 | 4-6, 3-5 | Bé có pet; Dược Sĩ cạnh pet | Pet đánh quái khi chủ có Sức Mạnh; bình Giáp / Sức Mạnh nổ lên pet | Sát thương pet không đổi (không ×1,2); pet không có `Hero.buff`; 4 nghề cũ + pet giống 0.9.6 | — | vitest | High | bài R3-M2 |
| TC-097-X-6 | 4-7, 3-5, 4-8, 2-6 | Bé có đồ, Kit, Trấn Phái, Sức Mạnh; 2 nguồn buff | Đo sát thương; ném bình thứ hai; tính tay tích hệ số | Mỗi hệ số một lần; sau bình thứ hai không +40 %; độc chốt tại lúc áp; công thức tay khớp, sai số 0 | — | vitest | High | bài K-592 / K-594 (không cộng hai lần) |
| TC-097-X-7 | 10-6, 10-7, 10-4, 10-5 | Host và khách có cờ `cls3` lệch: (a) host tắt, khách bật (b) host bật, khách tắt (c) host bật, khách là bundle v0.9.6 thật | 3 ca; mỗi ca vào sảnh, xem thẻ nghề, thử chọn Dược Sĩ, bắt tin `start` | (a) khách không thấy Dược Sĩ (b) khách vào được, ghế Dược Sĩ khoá, host chọn Dược Sĩ thì khách 🔒 (c) bundle thật nhận 🔒, 0 tin lạ, không treo; 3/3 ca đạt | A | e2e `lan_party` (trần 900 s) + vitest | High | bài 0.9.6 (cờ lệch) |
| TC-097-X-8 | 10-9, 1-4, 10-8 | 3 máy A (`cls2`+`cls3`), B (`cls2`), C (`cls3`); 7 tổ hợp máy | Cho mỗi tổ hợp vào sảnh; ghi thẻ nghề hiện; bắt tin `start` | Sát Thủ hiện chỉ khi mọi máy có `cls2`; Dược Sĩ chỉ khi mọi máy có `cls3`; 7/7 tổ hợp đúng; 0 tin lạ tới máy thiếu cờ | — | vitest (`src/party`) | High | bài 0.9.6 (trộn `cls2` / `cls3`); [TẠM-Q-PO-1] |
| TC-097-X-9 | 2-9, 3-10, 4-9, 5-6, 6-11, 12-1, 12-3, 8-4 | Nhánh `release/0.9.7`; golden của `v0.9.6` | (a) `npx vitest run src/sim/golden` (b) bitparity (c) `git diff --stat v0.9.6 -- src/sim/golden` (d) ghi số liệu, trần 900 s mỗi lệnh | Golden 35/35, bitparity 3/3; diff chỉ 1 dòng `scenarios.ts:15` (ngoại lệ có `tệp:dòng`), 0 tệp golden mới; bài 0.9.6 n=1 35/35 | — | vitest (trần 900 s) | High | bài 0.9.6 (n=1 golden 35/35) |
| TC-097-X-10 | 12-3, 5-6, 3-10, 2-9, 4-9 | `cls3` TẮT và `elements` TẮT; 3 kịch bản n = 1; seed cố định | Chạy sim 4 nghề cũ ở 2 build (v0.9.6 và 0.9.7); băm trạng thái sim mỗi 60 tick | Băm giống từng điểm (0 lệch) trong 3 kịch bản; 0 lần đọc `element`, 0 `Hero.buff`, 0 `poisonUntil` | — | vitest (trần 900 s) | High |  |
| TC-097-X-11 | 3-9, 10-14, 3-3 | Host + khách có Chạy Nhanh; mạng giả trễ 120 ms (công cụ của `lan_party`, không tạo tải giả trên máy chung) | Chạy 5 s thẳng + 1 ngoặt; đo sai lệch vị trí khách so host | Sai lệch của bé có buff ≤ của bé không buff; 0 kéo lại > 1 ô | A | e2e `coop` (trần 900 s) | Medium |  |
| TC-097-X-12 | 2-5, 2-7, 7-5, 7-6, 7-10 | 3 Dược Sĩ cùng dồn Độc Truyền Nhiễm + Độc Tích Lớp + Dịch Bùng Phát lên 1 đàn 8 quái | Chạy 10 s; đo lớp, trần độc / giây, số nổ | Lớp ≤ 5; trần độc / giây không bị vượt; mỗi quái nổ ≤ 1 lần mỗi cast; xong < 1 s mô phỏng, 0 vòng lặp vô hạn | — | vitest | High | [TẠM-Q-PO-3] |
| TC-097-X-13 | 1-3, 1-5, 3-2, 2-1, 11-8 | `?cls3`, hồ sơ mới, n = 1 | Tạo Dược Sĩ "Sữa" → vào ván → cast Bình Sức Mạnh (rơi dưới chân) → cast Bong Bóng Ngủ Gật lên quái → quái chết bởi độc | Đường đi liền mạch: `classId = alchemist`; buff lên mình; quái chậm + 💤, độc trừ máu, quái tan thành đom đóm; 0 lỗi console | A | e2e (trần 900 s) | High |  |
| TC-097-X-14 | 1-6, 9-18, 11-8, 12-6 | `cls3` bật | Duyệt 3 màn mới (đăng ký, Trấn Phái, ván) ở 3 khổ | 9/9 ô: `scrollHeight <= clientHeight`; nút ≥ 44 px; không lấn vùng an toàn (812×375 sa21: trái / phải ≥ 47, dưới ≥ 21 px) | A, B, C | e2e | High |  |
| TC-097-X-15 | 10-11, 10-2, 10-3, 10-12 | 3 bé (Dược Sĩ + Hộ vệ + Pháp sư), host + 2 khách | Chơi trọn Rừng → Nhật Nguyệt, trần 900 s mỗi vùng; ghi buff, độc, console | Ván hoàn tất; buff / độc đồng bộ ở cả 3 máy; 0 lỗi console; 0 lượt kẹt | A | e2e `coop` (trần 900 s mỗi vùng) | High |  |
| TC-097-X-16 | 1-8, 1-9, 1-10 | Bản lưu 4 nghề + Dược Sĩ có cây; bundle 0.9.6 thật | Mở bằng 0.9.7 → bỏ `?cls3` → mở lại; đọc bằng bundle 0.9.6 thật | Có `?cls3`: 5 nhân vật đọc được; bỏ: Dược Sĩ ẩn, bản lưu giữ nguyên (băm không đổi); bundle 0.9.6: báo "cập nhật game", 0 ghi đè | — | vitest | High | [TẠM-Q-PO-8] |
| TC-097-X-17 | 2-4, 5-2, 7-3, 7-8 | Boss; `elements` bật; Bong Bóng Ngủ Gật + Vạc Bong Bóng Lớn | Cast 2 chiêu lên boss và tinh anh; đo tốc độ, 💤, độc, hệ số hệ | Boss: độc theo trần, 0 chậm, 0 💤; tinh anh: chậm + 💤 như quái thường; hệ số hệ áp cả hai; không đứng im (không choáng) | — | vitest | High | [TẠM-Q-PO-4] |
| TC-097-X-18 | 6-2, 9-11, 7-16, 9-15 | 4 nghề cũ + Dược Sĩ; nhánh `vk*`; nút vũ khí | Thử 12 cặp mặc + mở nhánh vũ khí; grep vũ khí nghề cũ ở đường Dược Sĩ | 12/12 cặp WRONG_CLASS; `vk*` chỉ hiệu lực đúng loại; 0 giả định `sword` / `bow` / `hammer` / `wand` | — | vitest | Medium | bài K-584 |

## 3. Bảng truy vết AC → TC (149 AC + 7 FC = 156 dòng)

| AC / FC | TC | AC / FC | TC | AC / FC | TC | AC / FC | TC |
|---|---|---|---|---|---|---|---|
| AC-097-1-1 | TC-097-1-1 | AC-097-1-2 | TC-097-1-2 | AC-097-1-3 | TC-097-1-3 | AC-097-1-4 | TC-097-1-4 |
| AC-097-1-5 | TC-097-1-5 | AC-097-1-6 | TC-097-1-6 | AC-097-1-7 | TC-097-1-7 | AC-097-1-8 | TC-097-1-8 |
| AC-097-1-9 | TC-097-1-9 | AC-097-1-10 | TC-097-1-10 | AC-097-1-11 | TC-097-1-11 | AC-097-1-12 | TC-097-1-12 |
| AC-097-1-13 | TC-097-1-13 | FC-097-1-14 | TC-097-1-14 | AC-097-2-1 | TC-097-2-1 | AC-097-2-2 | TC-097-2-2 |
| AC-097-2-3 | TC-097-2-3 | AC-097-2-4 | TC-097-2-4 | AC-097-2-5 | TC-097-2-5 | AC-097-2-6 | TC-097-2-6 |
| AC-097-2-7 | TC-097-2-7 | AC-097-2-8 | TC-097-2-8 | AC-097-2-9 | TC-097-2-9 | AC-097-2-10 | TC-097-2-10 |
| AC-097-2-11 | TC-097-2-11 | FC-097-2-12 | TC-097-2-12 | AC-097-3-1 | TC-097-3-1 | AC-097-3-2 | TC-097-3-2 |
| AC-097-3-3 | TC-097-3-3 | AC-097-3-4 | TC-097-3-4 | AC-097-3-5 | TC-097-3-5 | AC-097-3-6 | TC-097-3-6 |
| AC-097-3-7 | TC-097-3-7 | AC-097-3-8 | TC-097-3-8 | AC-097-3-9 | TC-097-3-9 | AC-097-3-10 | TC-097-3-10 |
| AC-097-3-11 | TC-097-3-11 | AC-097-4-1 | TC-097-4-1 | AC-097-4-2 | TC-097-4-2 | AC-097-4-3 | TC-097-4-3 |
| AC-097-4-4 | TC-097-4-4 | AC-097-4-5 | TC-097-4-5 | AC-097-4-6 | TC-097-4-6 | AC-097-4-7 | TC-097-4-7 |
| AC-097-4-8 | TC-097-4-8 | AC-097-4-9 | TC-097-4-9 | AC-097-5-1 | TC-097-5-1 | AC-097-5-2 | TC-097-5-2 |
| AC-097-5-3 | TC-097-5-3 | AC-097-5-4 | TC-097-5-4 | AC-097-5-5 | TC-097-5-5 | AC-097-5-6 | TC-097-5-6 |
| AC-097-5-7 | TC-097-5-7 | AC-097-5-8 | TC-097-5-8 | AC-097-5-9 | TC-097-5-9 | AC-097-5-10 | TC-097-5-10 |
| AC-097-6-1 | TC-097-6-1 | AC-097-6-2 | TC-097-6-2 | AC-097-6-3 | TC-097-6-3 | AC-097-6-4 | TC-097-6-4 |
| AC-097-6-5 | TC-097-6-5 | AC-097-6-6 | TC-097-6-6 | AC-097-6-7 | TC-097-6-7 | AC-097-6-8 | TC-097-6-8 |
| AC-097-6-9 | TC-097-6-9 | AC-097-6-10 | TC-097-6-10 | AC-097-6-11 | TC-097-6-11 | FC-097-6-12 | TC-097-6-12 |
| AC-097-7-1 | TC-097-7-1 | AC-097-7-2 | TC-097-7-2 | AC-097-7-3 | TC-097-7-3 | AC-097-7-4 | TC-097-7-4 |
| AC-097-7-5 | TC-097-7-5 | AC-097-7-6 | TC-097-7-6 | AC-097-7-7 | TC-097-7-7 | AC-097-7-8 | TC-097-7-8 |
| AC-097-7-9 | TC-097-7-9 | AC-097-7-10 | TC-097-7-10 | AC-097-7-11 | TC-097-7-11 | AC-097-7-12 | TC-097-7-12 |
| AC-097-7-13 | TC-097-7-13 | AC-097-7-14 | TC-097-7-14 | AC-097-7-15 | TC-097-7-15 | AC-097-7-16 | TC-097-7-16 |
| FC-097-7-17 | TC-097-7-17 | AC-097-8-1 | TC-097-8-1 | AC-097-8-2 | TC-097-8-2 | AC-097-8-3 | TC-097-8-3 |
| AC-097-8-4 | TC-097-8-4 | AC-097-8-5 | TC-097-8-5 | AC-097-8-6 | TC-097-8-6 | AC-097-8-7 | TC-097-8-7 |
| AC-097-8-8 | TC-097-8-8 | AC-097-8-9 | TC-097-8-9 | AC-097-8-10 | TC-097-8-10 | AC-097-8-11 | TC-097-8-11 |
| FC-097-8-12 | TC-097-8-12 | AC-097-9-1 | TC-097-9-1 | AC-097-9-2 | TC-097-9-2 | AC-097-9-3 | TC-097-9-3 |
| AC-097-9-4 | TC-097-9-4 | AC-097-9-5 | TC-097-9-5 | AC-097-9-6 | TC-097-9-6 | AC-097-9-7 | TC-097-9-7 |
| AC-097-9-8 | TC-097-9-8 | AC-097-9-9 | TC-097-9-9 | AC-097-9-10 | TC-097-9-10 | AC-097-9-11 | TC-097-9-11 |
| AC-097-9-12 | TC-097-9-12 | AC-097-9-13 | TC-097-9-13 | AC-097-9-14 | TC-097-9-14 | AC-097-9-15 | TC-097-9-15 |
| AC-097-9-16 | TC-097-9-16 | AC-097-9-17 | TC-097-9-17 | AC-097-9-18 | TC-097-9-18 | AC-097-9-19 | TC-097-9-19 |
| AC-097-10-1 | TC-097-10-1 | AC-097-10-2 | TC-097-10-2 | AC-097-10-3 | TC-097-10-3 | AC-097-10-4 | TC-097-10-4 |
| AC-097-10-5 | TC-097-10-5 | AC-097-10-6 | TC-097-10-6 | AC-097-10-7 | TC-097-10-7 | AC-097-10-8 | TC-097-10-8 |
| AC-097-10-9 | TC-097-10-9 | AC-097-10-10 | TC-097-10-10 | AC-097-10-11 | TC-097-10-11 | AC-097-10-12 | TC-097-10-12 |
| AC-097-10-13 | TC-097-10-13 | AC-097-10-14 | TC-097-10-14 | AC-097-10-15 | TC-097-10-15 | AC-097-10-16 | TC-097-10-16 |
| FC-097-10-17 | TC-097-10-17 | AC-097-11-1 | TC-097-11-1 | AC-097-11-2 | TC-097-11-2 | AC-097-11-3 | TC-097-11-3 |
| AC-097-11-4 | TC-097-11-4 | AC-097-11-5 | TC-097-11-5 | AC-097-11-6 | TC-097-11-6 | AC-097-11-7 | TC-097-11-7 |
| AC-097-11-8 | TC-097-11-8 | AC-097-11-9 | TC-097-11-9 | AC-097-11-10 | TC-097-11-10 | AC-097-11-11 | TC-097-11-11 |
| AC-097-11-12 | TC-097-11-12 | FC-097-11-13 | TC-097-11-13 | AC-097-12-1 | TC-097-12-1 | AC-097-12-2 | TC-097-12-2 |
| AC-097-12-3 | TC-097-12-3 | AC-097-12-4 | TC-097-12-4 | AC-097-12-5 | TC-097-12-5 | AC-097-12-6 | TC-097-12-6 |
| AC-097-12-7 | TC-097-12-7 | AC-097-12-8 | TC-097-12-8 | AC-097-12-9 | TC-097-12-9 | AC-097-12-10 | TC-097-12-10 |

**Kết quả đếm bằng script** (31/12/2026; script lấy mã AC / FC ở cột 1 của bảng AC trong US v1.00 bằng `grep -E '^\| (AC|FC)-097-'` và mã AC ở cột 2 của bảng TC trong tệp này):

```
KET QUA DEM: AC 149 (co TC 149) · FC 7 (co TC 7) · thieu [] · TC tro AC la [] · TC 1-1 156 · trung 0 · ma tran 30 · X 18 · X tro AC la [] · tong TC 204 · TC co nhan TAM-Q 68
```

Đạt: 149 / 149 AC và 7 / 7 FC có ≥ 1 TC; 0 AC thiếu; 0 TC trỏ AC lạ; 0 mã TC trùng.

## 4. Điểm đã chốt và TC phụ thuộc câu mở

### 4.1 Đã chốt (TC viết theo PD)

- PD-656 (phạm vi, cờ `cls3`), PD-657 (3 vũ khí, 13 mẫu / bộ), PD-658 (không Lối riêng: nút DÒNG chỉ đổi tham số chiêu: 9-4), PD-659 (3 cổng: hình tạm, đường thật, cờ ẩn co-op; (d) liệt kê AC / TC kéo theo: 12-10), PD-660; PD-640/641/643/647/649/652 (tiền lệ Sát Thủ: cờ độc lập, 0 quái có hệ, màu tím, 3 loại vũ khí sim mới, tương phản 4,5 : 1, thưởng bộ).

### 4.2 Còn mở: nhãn [TẠM-Q-…] (mặc định TẠM của US đã dùng; sửa khi Mia / Ben / Kane / Dom chốt khác)

| Câu | Mặc định TẠM đã dùng | TC mang nhãn (sửa khi đổi) |
|---|---|---|
| Q-Ben-1 | mã `alchemist`, mã 3 loại vũ khí, tên cờ `cls3` | 1-1, 6-1 |
| Q-Ben-2 | mỗi loại buff một hạn riêng (quan sát được); `pz` ≤ 2 KB | 3-6, 10-1 |
| Q-Ben-3 | bảng mọi đường `takeHit` do Ben lập; chưa có thì 4-5 chờ | 4-5 |
| Q-Ben-4 | nút DÒNG có hiệu lực không cần động cơ Lối | 9-4 |
| Q-Ben-5 | buff Giáp dựng bằng `def` ×1,25 | 3-4 |
| Q-Ben-6 | chiêu phụ nút rẽ theo cơ chế 0.9.6 (`he1.f0`) | 9-9 |
| Q-Dom-1 | màu nghề, kích thước icon buff | 1-3 |
| Q-Dom-2 | bộ 26 mẫu có quá lớn không | 8-2 |
| Q-Kane-1 | số 30 ô, sát thương độc nhẹ, hệ số chậm, bán kính bình, tầm, trần | 2-3, 3-1, 7-2, 7-4, 7-12, 7-12-01, 7-12-02, 7-12-03, 7-12-04, 7-12-05, 7-12-06, 7-12-07, 7-12-08, 7-12-09, 7-12-10, 7-12-11, 7-12-12, 7-12-13, 7-12-14, 7-12-15, 7-12-16, 7-12-17, 7-12-18, 7-12-19, 7-12-20, 7-12-21, 7-12-22, 7-12-23, 7-12-24, 7-12-25, 7-12-26, 7-12-27, 7-12-28, 7-12-29, 7-12-30 |
| Q-PO-1 | `cls3` độc lập với `cls2` (G1) | 1-2, 1-3, 1-4, 10-9, X-8 |
| Q-PO-2 | bình buff không tự nhắm bạn, nổ vùng tại điểm rơi (G10) | 3-1, 3-2 |
| Q-PO-3 | trần lớp 5; trần độc / giây là dữ liệu | 2-5, 2-7, 7-6, 7-10, X-12 |
| Q-PO-4 | boss chỉ nhận độc, không chậm / 💤 (G5) | 2-4, 7-3, 7-8, X-17 |
| Q-PO-5 | trần Phước Vô Tận là dữ liệu; n = 1 vẫn có tác dụng | 7-9 |
| Q-PO-6 | Mưa Thuốc Thần áp cả 3 loại buff | 7-11 |
| Q-PO-7 | Pháp Chế +8 % hệ Độc dược chỉ khi `elements` bật, áp cả boss; Thầy Thuốc không có thưởng hệ | 8-5, 8-7 |
| Q-PO-8 | nhận G3 (3 loại vũ khí sim mới), G11 (đòn thường không độc), G13 (`SAVE_VERSION` 5) | 1-1, 1-8, 1-9, 1-10, 6-6, X-16 |

### 4.3 Đề xuất BA (không sửa US; kèm mã AC)

| # | AC | Điều thiếu hoặc mơ hồ (bản code sai nào vẫn qua) | Đề xuất |
|---|---|---|---|
| 1 | AC-097-2-1 | Nhịp độc "mỗi 500 ms" nhưng nhịp đầu tiên tính từ lúc áp hay sau 500 ms? Bản trừ ngay lúc áp hoặc trễ 1 nhịp đều qua nếu TC chỉ đếm tổng | BA nói rõ nhịp 1; 2-1 hiện đo tổng 3 nhịp ở 1500 ms (chấp nhận nhịp 1 ở T0 + 500) |
| 2 | AC-097-3-1 | "Bé còn sống trong vùng": tính tâm hay mép bé? Biên bán kính chưa nói | BA nói đo tâm-tâm hay tâm-mép; 3-1 đo ± 1 px quanh `buffRadius` theo tâm |
| 3 | AC-097-4-3 | Thứ tự "cờ đỡ đòn → `def` ×1,25 → Kit" có số cụ thể không; bản đỡ hai lần vẫn qua nếu không có công thức | Ben ghi công thức tay vào bảng S97-02; 4-3 so với công thức đó |
| 4 | AC-097-7-5 | "Nhảy theo nhịp" hay "khi chết": hai nhánh khác nhau | BA chọn 1; 7-5 đo cả hai, Pass nếu mỗi nhánh có trong dữ liệu |
| 5 | AC-097-10-4 | "Lời nhắc ≤ 12 từ" nhưng không nêu nội dung chữ | Dom / BA ghi chuỗi; 10-4 đếm từ, không so chữ |
| 6 | AC-097-5-7 | Dấu ▲ ▽ là chữ hay icon; "0 chữ" có tính ▲ ▽ không | BA nói rõ ▲ ▽ là hình; 5-7 coi là hình |

Các điểm trên là ý kiến QC, chưa phải quyết định; BA / PO quyết. Mặc định TẠM trong cột "Kết quả mong đợi" của TC tương ứng.

## 5. Giả định QC và tư duy phía sau

- Giả định TẠM (ghi cho QC lead soát, không hỏi Harry): (1) TC-097-7-12 là TC tổng, 30 ô ma trận là TC con, đếm riêng nên tổng 204; (2) "Chờ mã" áp mọi TC vì chưa có commit nào cho `alchemist`; (3) số 30 ô dạng b, c, sát thương, hệ số chậm, bán kính, trần: dữ liệu của Kane (S97-03), TC so với dữ liệu, không cứng số; (4) bench 12-5, 10-15 là việc của Tester (Helen) khi có mã; (5) 4 bài học 0.9.6 có TC riêng ở mục 2.2 và được in ở bảng 1.1; (6) trần 900 s áp cho mọi TC chạy lâu (bài K-644); (7) ▲ ▽ trong 5-7 coi là dấu hình theo chữ US; (8) TC loại "tay" cần người ký (PO / Dom / Ben) nên không thể do Tester tự Pass.
- Nguồn: US-097-DUOC-SI v1.00, SPRINT-097 v1.00, PD-656..661, mẫu TC-096 v1.07, K565-REVIEW-TC-096, bài K-644. Lựa chọn: mỗi AC / FC một TC cùng số để truy vết 100 %; riêng AC-7-12 mở 30 ô vì "30 / 30 ca chạy được" cần 30 kết quả riêng; thêm 18 TC chéo cho luồng đi qua nhiều US và cho 4 bài học 0.9.6. Vì sao: bản code sai nào vẫn qua? Ví dụ: buff Giáp nhân thẳng vào sát thương nhận làm mọi đòn thành đỡ đòn (4-2), buff chỉ áp trên quái thường mất ở boss (4-4), pet nhận ×1,2 của chủ (4-6), emoji ★ hay 💤 còn lại ở 1 trong 10 điểm gắn hình (11-1, X-1), host tắt cờ mà khách bật vẫn thấy Dược Sĩ (10-6), cờ `cls2` / `cls3` trộn làm sảnh treo (X-8), golden n=1 bị đổi 1 byte (X-9), độc không trần làm 3 bé vượt trần giây (2-7), nổ Dịch Bùng Phát lặp vô hạn (7-10), tăng `SAVE_VERSION` mà quên migrate 3→5 (1-9). Áp bài K565: "có hiệu ứng" định nghĩa bằng bản ghi đo được; mọi số "dữ liệu" nói rõ so với tệp nào; biên 2 phía (3-1, 6-3…6-5); 3 biến thể máy cũ kèm bundle 0.9.6 thật (10-4, X-7); `sdu` / `pz` kiểm cả khi vắng (10-1). Độ tin cậy: cao với cấu trúc, truy vết, cổng bài học; trung bình với TC dựa G4, G5, G8, G9, G10 (đã gắn nhãn); thấp với số của Kane (chưa có).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: 204 TC (156 TC 1-1 cho 149 AC + 7 FC, 30 TC ma trận ô chiêu, 18 TC chéo gồm 4 nhóm bài học 0.9.6), truy vết AC / FC → TC 156 / 156, 68 TC mang nhãn [TẠM-Q-…], trần ≥ 900 s cho TC chạy lâu; thẻ K-251231-655 (S97-10); chờ QC lead duyệt | (QC) Tiara (QT-3) |
