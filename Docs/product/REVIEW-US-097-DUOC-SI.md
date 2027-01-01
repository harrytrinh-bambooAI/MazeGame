# REVIEW-US-097-DUOC-SI · Soát chéo US-097 Dược Sĩ (S97-01) với số chiêu (S97-03), SPRINT-097, PD-656..661, nguồn
Phiên bản: v1.00 · 2026-12-31 · (BA) Kane (BA-2) · thẻ K-251231-657 · đối tượng: `US-097-DUOC-SI.md` v1.00 (Celine, 74fed1a9; 12 US, 149 AC + 7 FC, 15 giả định G) trên `origin/docs/us-093` @ b32a5c11

Cách soát: đọc, không sửa US. So với `DUOC-SI-SKILL-NUMBERS.md` v1.00 (Kane), `SPRINT-097.md` v1.00, `PO-DECISIONS.md` v1.75 (PD-656..661), `GAMEPLAY-NEXT-PLAN.md` (0B.1, 0B.2, 3.1..3.4), `TRAN-PHAI-ASCENDANCY.md` v1.07 mục 7 + 8. Không chạy test. Số dòng theo từng tệp ở bản trên.

## Kết luận
**Chưa đạt, cần Celine sửa một vòng.** Cấu trúc, cổng và bảng 13 nút khớp nguồn. Lệch chính nằm ở chỗ US (viết trước khi có số) cứng số của dạng a cho cả 3 dạng, và ở luật cộng dồn buff, trần lớp độc, cách buff Giáp, cách chọn bạn nhận bình: các chỗ này mâu thuẫn trực tiếp với `DUOC-SI-SKILL-NUMBERS.md` v1.00. Một phần lệch là lỗi của số Kane (ghi rõ "Kane sửa"), không chỉ của US.
Tổng hợp: **6 Cao · 15 Trung · 13 Thấp (34 phát hiện).**

## Tiêu chí 1–4 (tóm tắt)
| Tiêu chí | Kết quả |
|---|---|
| 1. US / AC khớp số Kane (tên chiêu, vũ khí, đơn vị, trần, tầm Ống Phun, bán kính Vạc) | ❌ Tên 10 chiêu, tên 3 vũ khí, mốc cấp, mana + hồi chiêu dạng a, tầm Ống Phun 4 ô, đòn thường Vạc 2 ô, Bình Ném 1 ô: khớp. Lệch: C1..C6, T1..T4 |
| 2. Khớp SPRINT-097 và PD-656..661 | ❌ Khớp phạm vi, cờ `cls3`, 3 vũ khí, 13 mẫu / bộ, không Lối (PD-656..658), 9 ô đường thật. Lệch: nhãn (a)..(d) của PD-659 sai, thiếu PD-661, "0 số" của S97-01 (C7, T5, T6, L1) |
| 3. AC đo được, mơ hồ, trùng, mâu thuẫn | ❌ AC-097-7-3 và 6-5 mâu thuẫn với chính nó hoặc với nút cây, nhiều AC mơ hồ (A1, A3..A7), 4 nhóm AC trùng (A8..A11) |
| 4. Tính năng ngoài nguồn | ✅ Đa số có nguồn; 3 điểm nhỏ đánh dấu "ngoài nguồn" ở mục 4 (đều Thấp) |

## 1. Lệch với số chiêu `DUOC-SI-SKILL-NUMBERS.md` v1.00

| # | Mức | Mã AC | Phát hiện | Đề xuất sửa |
|---|---|---|---|---|
| C1 | **Cao** | AC-097-7-3 | Viết "cast ở **cả 3 vũ khí**: mana **14**, hồi chiêu **4000 ms**, vùng bán kính **1 ô**". Số Kane: a 14 · 4000 · 1 ô; b **16 · 4400 · 2,25 ô**; c **16 · 4500 · chùm 5 × tầm 4 ô**. Chính AC cũng đòi "3 hình dạng khác nhau", tự mâu thuẫn với "1 ô ở cả 3". | Viết AC theo từng dạng (bảng a / b / c) hoặc "mana, hồi chiêu, bán kính theo hàng tương ứng của `DUOC-SI-SKILL-NUMBERS.md` mục 3"; kiểm máy bằng so với dữ liệu, không cứng 14 / 4000 cho cả 3. |
| C2 | **Cao** | AC-097-7-4 | "3 dạng chỉ khác nhau ở vùng nhận, số buff và hạn **giống nhau**". Số Kane: Bình Sức Mạnh b **+16 % 6 s** (80 % giá trị), c **+20 % 4,2 s** (70 % thời gian); Chạy Nhanh b +20 %, c 3,5 s; Giáp b +20 %, c 4,2 s. Dạng b / c có mana 16 và hồi chiêu 6600 / 6800. | Bỏ câu "giống nhau"; chép giá trị theo dạng. Cùng sửa AC-097-7-7 (Chạy Nhanh, Giáp chỉ đúng với dạng a). |
| C3 | **Cao** | AC-097-2-5, Q-PO-3, G12 | Trần lớp độc mặc định **5**. Số Kane (mục 7): trần **6**, vì Vạc Bong Bóng Lớn dạng a tăng tới **6 lớp** (cột "độc 6 lớp") và để chừa 1 lớp so với ngưỡng nổ ≥ 5 của Dịch Bùng Phát. Với trần 5, ô Vạc a không bao giờ đạt 6 lớp: AC-097-2-5 kiểm trần sẽ ngược số liệu. | Đổi mặc định Q-PO-3 thành **6** (hoặc Kane hạ Vạc a xuống 5 và ghi v1.01). Chốt một số, sửa AC-097-2-5, 2-7, 7-6, 7-10 theo. Đề xuất: lấy 6 (đã kiểm biên 30/30). |
| C4 | **Cao** | G6, AC-097-3-5, 4-8, 7-11, 10-10 | US: cùng loại buff gặp nhau lấy **mạnh nhất, không cộng dồn**, kể cả từ Dược Sĩ khác (4-8). Số Kane: mỗi loại cộng dồn **từ mọi nguồn Dược Sĩ trong tổ, tới trần +30 %**, chỉ cùng nguồn không chồng (làm mới thời gian); Phước Vô Tận (+6 % mỗi bạn × 5 = +30 %) và Mưa Thuốc Thần cộng chung vào trần đó. Hai luật cho kết quả khác nhau: 2 bình Sức Mạnh (+20 %, +20 %) ra +20 % (US) hay +30 % kẹp trần (Kane). Luật cộng của Kane chưa có AC nào (không AC nào nhắc trần +30 %). | PO chốt một luật (mặc định đề xuất: theo Kane, vì cần trần +30 % để giữ bản sắc Pháp sư > mọi nghề, PLAN / Harry 31/12; SPRINT H1 chỉ yêu cầu "không ghi đè / không cộng hai lần"). Celine sửa G6 + 3-5 + 4-8, thêm AC "tổng buff mỗi loại ≤ +30 % mọi nguồn" (đo bằng bảng n = 1/2/3 Dược Sĩ). |
| C5 | **Cao** | AC-097-4-2, 4-3, G9, Q-Ben-5 | US: buff Giáp = `def` hiệu lực ×1,25, **không** nhân thẳng vào sát thương nhận (tránh R3-H1). Số Kane mục 7: quy đổi **`dmgTakenMul` × 0,8** (giả định B6). Cách của Kane chính là kiểu hệ số < 1 gây R3-H1. | **Kane sửa** `DUOC-SI-SKILL-NUMBERS.md` v1.01: mục 7 dòng "Phòng thủ +25 %" thành `def` × 1,25 qua công thức def có sẵn; B6 chuyển Ben giữ nguyên câu; US-097 không đổi. |
| C6 | **Cao** | AC-097-3-1, 7-4, G10, Q-PO-2 | US: bình bay tới điểm rơi, nổ vùng, **mọi bé trong vùng** nhận, "không tự nhắm bạn". Số Kane: dạng a ném tới **1 bạn** (B5: chọn bạn gần nhất, hết bạn thì lên mình), b vùng quanh mình, c chùm. PLAN 0B.2 ghi "ném cho bạn", bảng cũ dòng 214 ghi "bạn gần hoặc cho mình". | PO ký Q-PO-2 trước khi Dev làm. Nếu theo US: **Kane sửa** cột "Hiệu ứng riêng" dạng a của 3 bình buff (bán kính 64 tại điểm rơi, không chọn bạn). Nếu theo PLAN ("ném cho bạn"): Celine sửa G10 + AC-097-3-1. Ghi chung 1 quyết định PD. |
| C7 | Trung | AC-097-7-5 | "Tối đa 3 quái nhận **thêm** (không tính quái trúng đầu)". Số Kane: "tối đa 3 quái nhận độc **gồm** quái trúng đầu"; dạng b **không nhảy**, dạng c nhảy 1 lần (tối đa 2 quái). Câu B3 của Kane chuyển Ben; PLAN 0.3 "nhảy tối đa 3 quái" không nói rõ. | Thống nhất theo Ben (S97-02). Tạm: sửa AC theo Kane (gồm quái đầu) và ghi 3 dạng (a 3, b 0 nhảy, c 2). Nút `loi1.2` Độc Nảy (jumps +1) chỉ tác dụng với a và c (xem T3). |
| C8 | Trung | AC-097-7-6 | "Mỗi lần trúng thêm **1 lớp**", nổ khi đúng 3 lớp, "không nổ lại ở lớp 4 trừ khi về dưới 3". Số Kane: dạng a, b **2 lớp mỗi lần**, c tối đa 2; nổ 1 lần mỗi lần đủ lớp và **lớp về 0** sau nổ (B4). Hai luật nổ khác nhau. | Sửa AC theo hàng 30 của bảng Kane (2 lớp / lần; nổ → về 0), hoặc đổi số Kane. Chốt cùng Ben B4. |
| C9 | Trung | AC-097-7-8 | "Vùng 4 ô, 6000 ms, mana 34, hồi chiêu 14000" áp cho mọi dạng. Số Kane: a 4 ô, 34 · 14 s; **b 3,5 ô, 36 · 15,4 s; c 3 ô, 36 · 15,8 s**; thêm lớp mỗi 1000 / 1200 / 1200 ms, tối đa 6 / 5 / 5. | Tách theo dạng như C1. |
| C10 | Trung | AC-097-7-11, Q-PO-6 | Mặc định Mưa Thuốc Thần: áp 3 loại "theo số buff gốc" (+20 / +25 / +25). Số Kane: **+15 % mỗi loại**, 5 s (b 12 %, c 3,5 s) vì dưới trần +30 %. | Đổi Q-PO-6 và AC theo +15 %, hoặc Kane đổi số. |
| C11 | Trung | AC-097-7-10 | "Mỗi quái nổ tối đa **1 lần** mỗi cast"; Kane: nổ chuyền tối đa **3 lần nổ** (tổng, chống vòng lặp), quái kề nhận 2 lớp rồi nổ tiếp nếu đủ 5. Hai giới hạn khác nhau (mỗi quái vs tổng). | Ghi cả hai: mỗi quái ≤ 1 lần và tổng ≤ 3 lần nổ chuyền mỗi cast; thêm bán kính 192 (3 ô) × 3,5. |
| C12 | Trung | AC-097-7-9, Q-PO-5 | "Trần là dữ liệu" nhưng Kane đã có số: +6 % sát thương + giáp mỗi bạn (b 5 %), tối đa 5 bạn = +30 % (= trần buff); tính cả mình, không tính pet (B10). | Thay "dữ liệu" bằng số Kane; thêm ca n = 5, 6 (vượt 5 thì đứng +30 %). |
| C13 | Thấp | AC-097-7-2 | "4 ô tầm '—' nếu có": bảng Kane **không có** ô tầm "—" (30 / 30 có tầm; "—" chỉ ở cột sát thương của 15 ô Y dược). | Sửa: "15 ô Y dược: sát thương '—'; 30 / 30 ô có tầm > 0". |
| C14 | Thấp | AC-097-6-4, 6-5 | Khớp số (Vạc vùng 2 ô = 128, Ống Phun 5 bong bóng, tầm 4 ô). Thiếu: Bình Ném đòn thường tầm 6 ô (Kane), Ống Phun / Vạc nằm **ngoài biên đòn thường cũ** (Kane mục 6). | Thêm "tầm Bình Ném = 6 ô" cho khỏi "dữ liệu"; giữ ghi chú ngoài biên cho Helen. |

## 2. Lệch với SPRINT-097 và PD-656..661

| # | Mức | Mã AC | Phát hiện | Đề xuất sửa |
|---|---|---|---|---|
| S1 | Trung | Luật cứng 8, AC-097-10-6..10-9, 10-15, 10-16, 12-5, 12-9, 12-10, 2 mục "PD-659 (x)" | Nhãn sai. PD-659 thật: **(a) hình, (b) cân bằng, (c) bot, (d) buff / khoá qua đường thật, (e) đổi số**. US dùng (b) = buff đường thật, (c) = cờ ẩn co-op, (d) = đổi số. Trong cùng file: AC-097-12-5 "(b)" = cân bằng (đúng), AC-097-10-15 "(c)" = bot (đúng), nhưng AC-097-4-1 "(d)" = đường thật (đúng) và AC-097-10-6..9 "(c)" = cờ ẩn (sai, PD-659 không có cổng cờ ẩn co-op: nó đến từ PD-656 và PD-640). | Sửa nhãn: buff đường thật = (d); đổi số = (e); cờ ẩn co-op ghi nguồn PD-656 + PD-640 (+ "ba cổng rút từ 0.9.6" ở SPRINT-097 §4 là hình / cân bằng / đường thật buff, **không** có cờ ẩn). Sửa luật cứng 8 cho khớp SPRINT: 3 cổng = hình (S97-25), đo 2 vòng (S97-23), đường thật + rà `takeHit` (S97-13, 24). Cờ ẩn co-op là yêu cầu riêng, giữ nhưng gỡ khỏi chữ "3 cổng". |
| S2 | Trung | AC-097-12-5, mục Nguồn | US dẫn `PO-DECISIONS.md` **v1.74**, thiếu **PD-661** (v1.75: ngưỡng đo nghề ẩn: N4 bằng bot, N5 hạ tối đa theo ô ≤ 3 / Nhật Nguyệt ≤ 4, ≥ 3 seed, **N4-D** sàn ≥ 60 % Pháp sư, B-D chiêu + độc ≤ 70 %). AC-097-12-5 chỉ ghi "từng ngưỡng Đạt / Không đạt". | Thêm PD-661 vào Nguồn; AC-097-12-5: dẫn N4, N5, N4-D, B-D, 3 seed, luật nhiễu (đạt\* 1/6). Dòng "chơi một mình: buff không có thước riêng" cũng cần AC-097-10-15 nhắc. |
| S3 | Trung | AC-097-5-9 | AC kiểm "quái không có hệ nên vòng khắc chế không hiện" bằng "báo cáo phát hành ghi rõ" (kiểm bằng review): không đo bằng máy. Nguồn: PD-657 / PD-641 chỉ nói quái chưa gán hệ. | Thêm lệnh kiểm: `grep` / vitest `enemies.json` có 0 `element`; hoặc hạ xuống "ghi chú phát hành" và bỏ khỏi bảng AC. |
| S4 | Thấp | Q-PO-8, Q-PO-1 | Q-PO-8 xin PO "nhận G3, G11, G13": PD-657 đã chốt G3 (3 vũ khí). | Ghi "G3 đã chốt ở PD-657" để khỏi hỏi lại. |
| S5 | Thấp | AC-097-9-3 | Dẫn AC-TP-19 (TP v1.07 viết "khi cờ `cls2` tắt" cho cả Dược Sĩ). PD-656 đổi sang `cls3`. | Ghi chú "AC-TP-19 áp với `cls3` theo PD-656" và Celine / Mia nhắc đồng bộ ở TP v1.08. |

Khớp, không phát hiện: PD-656 (cờ `cls3` độc lập, thẻ ẩn, không "Sắp có", máy thiếu cờ bị chặn: AC-1-2..1-4, 10-4..10-9); PD-657 (3 vũ khí, 10 chiêu, 2 bộ × 13 mẫu = 26, màu tím, `elements`, quái chưa gán hệ, một mình buff lên mình, không hồi tức thì: AC-3-2, 3-8, 5-9, 8-1, 8-2); PD-658 (không Lối: AC-9-4, FC trong §0); S97-01 "≥ 1 AC mỗi chiêu mốc 10 và mỗi vũ khí" (AC-7-13, 6-3..6-5); "AC nêu thứ tự với đỡ đòn và pet" (AC-4-2, 4-3, 4-6); golden ngoại lệ đúng 1 dòng (AC-6-11, 12-1).

## 3. AC không đo được, mơ hồ, trùng, mâu thuẫn

| # | Mức | Mã AC | Loại | Phát hiện | Đề xuất sửa |
|---|---|---|---|---|---|
| A1 | Trung | Toàn US (47 chỗ "dữ liệu", 4 "theo dữ liệu"): AC-097-2-3, 2-5, 2-7, 3-1, 6-3, 7-6, 7-8, 7-9, 7-10, 9-9 | Mơ hồ / vi phạm Xong khi S97-01 | SPRINT S97-01: "mỗi AC Given/When/Then **có số** (giây, ô, %, lớp)". US để số là "dữ liệu" vì viết trước S97-03. Nay đã có số Kane (v1.00, [TẠM]). | Thay "dữ liệu" bằng số hoặc bằng "bằng hàng X của `DUOC-SI-SKILL-NUMBERS.md` mục 3 / 7" (kiểm máy: so dữ liệu với bảng). Danh sách số cần chép: `slowMul` 0,45; nhịp 500 ms; 0,1 / lớp / nhịp; trần lớp 6; trần buff +30 %; bán kính 64 / 144 / 160 / 192 / 224 / 256; tầm 7 / 6 / 5 / 4 / 3,5 / 2,25 / 2,5. |
| A2 | Trung | AC-097-6-5 và nút `vk3.1` Ống Dài (AC-097-9-1) | Mâu thuẫn | AC-097-6-5: "bong bóng thứ 6 không có". Nút Ống Dài (TP, US §9): "chùm **thêm 1 bong bóng**" (= 6). | Sửa AC-6-5: "khi **chưa** mở nút Ống Dài: đúng 5; mở Ống Dài: 6 (AC-097-9-x)"; thêm AC cho `vk3.1`. |
| A3 | Trung | AC-097-9-1 / 9-4 và `loi1.2` Độc Nảy | Mơ hồ | Nút Độc Nảy `jumps` +1 "(Độc Truyền Nhiễm)" (Q-Ben-4); theo Kane dạng b không nhảy, dạng c nhảy 1 lần. Không rõ +1 áp cho dạng nào. | Ghi: áp cho dạng a, c; dạng b không có `jumps` nên nút vô hiệu khi cầm Vạc. Thêm AC. |
| A4 | Trung | AC-097-7-16 | Mơ hồ | "Luật cứng 14 SPRINT §3": SPRINT §3 ghi "Luật 14 (rà ngang)" của DECISIONS, không đánh số "luật cứng 14"; "danh sách đã rà được ghi ở thẻ code" không kiểm bằng máy. | Gỡ mã "luật cứng 14"; kiểm bằng `grep` nút vũ khí Dược Sĩ không chứa `sword` / `bow` / `hammer` / `wand` (đã có ở AC-9-15). |
| A5 | Thấp | AC-097-1-12 | Không đo rõ | "36 hình cho 2 giới": AC-1-5 ghi "nghề này không có preset tên / giới". SPRINT S97-04 ghi 6 trạng thái × 3 vũ khí, không nêu "mỗi giới". | Hỏi Dom (S97-04): Dược Sĩ có 2 giới không; nếu có thì giữ 36, nếu không thì 18. |
| A6 | Thấp | AC-097-11-5, 3-6 | Mơ hồ nhẹ | "Vòng sáng hồng / khiên hồng mờ / vệt hồng" gắn cứng màu hồng cho cả 3 buff nhưng 3 buff khác tác dụng; Q-Dom-1 chưa chốt. | Để Dom chốt ở spec S97-04, AC chỉ kiểm "3 icon khác nhau, ≤ 3". |
| A7 | Thấp | AC-097-8-7 | Mơ hồ | "Hành vi theo Q-PO-7 (mặc định áp boss)" + "ghi rõ 1 trong 2" kiểm bằng review. SPRINT S97-15 đã chốt "thưởng bộ có test áp cả boss (bài K-626)". | Đổi thành AC đo: `elementDamage` áp lên boss giống quái thường (vitest). |
| A8 | Trung | **Trùng**: AC-097-2-8 và 11-9 | Trùng | Cả hai: quái chết vì độc thành đom đóm, không máu, không đổi màu da. | Gộp: giữ 11-9, bỏ 2-8 (hoặc 2-8 chỉ kiểm hành vi sim, 11-9 kiểm ảnh). |
| A9 | Thấp | **Trùng**: AC-097-1-7, 11-7, 12-7 (quét chữ "giết") | Trùng | Ba chỗ quét cùng chuỗi. | Một AC 12-7 quét toàn chuỗi mọi nơi; 1-7 và 11-7 chỉ dẫn tới 12-7. |
| A10 | Thấp | **Trùng**: AC-097-2-9, 3-10, 4-9, 5-6, 6-2, 7-15, 8-9, 9-3, 12-1, 12-3 (golden, cờ tắt = từng bit) | Trùng có chủ ý | 10 AC cùng lệnh golden 35/35. Chấp nhận để mỗi US tự đứng, nhưng QC sẽ sinh 10 TC trùng. | Giữ 12-1 + 12-3 là cổng; các US còn lại chỉ ghi phần riêng (vd 3-10 "không ×1 thêm", 5-6 "không đọc `element`"). |
| A11 | Thấp | **Trùng**: AC-097-10-14 và 3-9 (dự đoán bước đi); AC-097-9-19 và 10-12 (khoá Trấn Phái co-op); AC-097-6-11 và 12-1 (ngoại lệ 1 dòng); AC-097-11-4 và 11-1 (0 hình tạm) | Trùng | Cùng kiểm. | Gộp hoặc dẫn chéo. |
| A12 | Trung | AC-097-4-5 + Q-Ben-3 | Không đo được lúc này | AC phụ thuộc "bảng do Ben lập ở S97-02" (chưa có); "mỗi dòng ≥ 1 test" không có danh sách để đếm. | Chờ Ben; hoặc ghi tối thiểu 9 ca của 4-4 + đường `takeHit` của đạn và bẫy, kèm số tối thiểu. |

## 4. Tính năng ngoài nguồn

| # | Mức | Mã AC | Phát hiện | Đề xuất sửa |
|---|---|---|---|---|
| O1 | Thấp | AC-097-11-6 | "Vòng / hạt ≤ **60** cùng lúc": số 60 lấy từ AC-096-12-6 (Ám, US-096). Không có trong PLAN / PD cho Dược Sĩ. **Ngoài nguồn** (tiền lệ). | Ghi nguồn "tiền lệ AC-096-12-6" hoặc để Dom chốt. |
| O2 | Thấp | AC-097-1-9 | "Bản lưu cũ hơn (3, 2) đi qua chuỗi migrate tới 5": SPRINT / TECH chỉ nêu 4 → 5 (G13). **Ngoài nguồn** (hành vi chuỗi migrate có sẵn, không phải mới). | Giữ nhưng ghi "hồi quy chuỗi có sẵn". |
| O3 | Thấp | AC-097-10-4, 10-5 | Lời nhắc chữ "≤ 12 từ" trong sảnh: nguồn (PD-656) chỉ ghi "bị chặn rõ ràng". Với bé chưa biết đọc nên là icon 🔒 trước chữ; chữ là thêm. **Ngoài nguồn** nhẹ. | Giữ icon 🔒 bắt buộc; chữ tuỳ chọn. |

Không phát hiện tính năng mới nào ngoài PLAN / TRAN-PHAI / PD: ▲ / ▽ (PLAN 3.2 dòng 356), 3 buff (0B.2), bảng 13 nút (khớp TP mục 7 từng hàng: id, giá, cổng, Requires, Excludes; tổng giá 25, mở hết 23; build mẫu 8 / 12 điểm), `elementDamage` +8 % (tiền lệ PD-652, SPRINT S97-15 "thưởng bộ chỉ hệ"). Không có Phản Ứng Hệ, Gọi Thú, T4, Lối riêng lọt vào.

## 5. Việc theo người
| Ai | Việc | Mã phát hiện |
|---|---|---|
| Celine (BA-1) | Sửa US-097 v1.01: C1..C4, C7..C14, S1..S5, A1..A12, O1..O3; ghi vào Lịch sử AC / TC bị kéo theo (PD-659 (e)) | tất cả trừ C5, C6 (một phần) |
| Kane (BA-2) | Sửa `DUOC-SI-SKILL-NUMBERS.md` v1.01: C5 (Giáp = `def` × 1,25), C6 nếu PO chọn theo US, C3 nếu hạ trần | C3, C5, C6 |
| Mia (PO-1) | Chốt: Q-PO-2 (cách nhận bình), luật cộng dồn buff (C4), trần lớp 5 hay 6 (C3), Q-PO-6 (C10); ghi PD một dòng | C3, C4, C6, C10 |
| Ben (TL-1) | B3, B4, B6 (số Kane) trùng Q-Ben-5 của US: trả lời một lần | C5, C7, C8 |

## Tư duy phía sau
Nguồn: `US-097-DUOC-SI.md` v1.00 đọc hết (464 dòng), `DUOC-SI-SKILL-NUMBERS.md` v1.00 (số của chính tôi), `SPRINT-097.md` (S97-01, cổng, bài học), PD-656..661 (v1.75), PLAN 0B / 3.2 / 3.3, TRAN-PHAI mục 7 + 8 (đối chiếu từng hàng 13 nút). Lựa chọn: xem số của Kane là một bên của phép so, không mặc định bên nào đúng; chỗ nào lỗi ở số tôi thì ghi "Kane sửa" (C5) thay vì bắt Celine sửa. Vì sao C3 đến C6 xếp Cao: cả bốn làm test sinh từ AC ngược với dữ liệu Dev nạp từ S97-03, và C4 / C5 chạm đúng bài H1 của PD-659. Giả định: số Kane [TẠM] chưa đo (Helen S97-23), nên đề xuất "đổi AC theo Kane" là mặc định, PO có thể đổi chiều; độ tin cậy cao ở các lệch dựa trên chữ trong hai tệp (C1, C2, C9, S1, S2), trung bình ở C4 và C6 vì là chọn luật. Chưa kiểm: PLAN 0B.1 / 3.4 từng chữ cho bộ đồ (26 mẫu), vì AC-097-8-x khớp PD-657 và không có số mâu thuẫn; chưa soát `TECH v1.03` (Ben).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: soát 4 điểm cho `US-097-DUOC-SI.md` v1.00: 34 phát hiện (6 Cao · 15 Trung · 13 Thấp), 3 điểm ngoài nguồn; K-251231-657 | (BA) Kane |
