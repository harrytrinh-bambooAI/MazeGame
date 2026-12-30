# TC · 0.9.6 nghề Sát Thủ (hệ Ám) · 13 US, 141 dòng AC
Phiên bản: v1.04 · 2026-12-31 · (QC) Tiara (QT-3) · thẻ K-251231-597 (sửa theo kết quả đợt 1 K593 của Anna + 5 quyết định Jarvis: atlas, tầm đo tới mép, atlas Dom, cdr nền; +3 TC chéo X-10..X-12; 183 TC) · Chờ QC lead duyệt (không tự duyệt TC mình viết). Chưa chạy test (chưa có mã): cột kết quả gần nhất = TBD, mọi TC "Chờ mã". Không sửa US / AC / SPEC / code / test.

Nguồn (đọc 31/12/2026, bản mới nhất): `Docs/product/US-096-SAT-THU.md` v1.06 (nhánh `origin/docs/us-093`, commit 0f231e63; so với v1.05 ad226173 chỉ làm rõ Q-PO-4 / PD-648, 141 dòng AC không đổi) · `Docs/tech/TECH-SAT-THU-096.md` v1.01 mục 8 (563f4ad2) · `Docs/product/PO-DECISIONS.md` PD-639..647 · `Docs/product/SAT-THU-SKILL-NUMBERS.md` v1.02 (6a7a33e6; mọi số [TẠM]) · soát độc lập `Docs/qa/K565-REVIEW-TC-096.md` (Tiara, ef82706b) · mẫu TC: `Docs/qa/TC-093-D1.md` v1.02 trên `docs/tc-093` · kết quả đợt 1 `Docs/qa/K593-RUN-096-D1.md` (Anna, 9bbf9fcc) · TECH-SAT-THU-096 v1.01 (ánh xạ khoá clip) · CHANGELOG K-251231-595.

Quy ước: khổ **A** = 667×375, **B** = 932×430, **C** = 812×375 sa21 (`sa: { t: 0, r: 47, b: 21, l: 47 }`), "—" = không có giao diện (sim / dữ liệu / lệnh). Luật cứng (CLAUDE.md): không cuộn dọc, nút ≥ 44 px, icon trước chữ, `--sa-*`, giảm chuyển động, không PvP / chat chữ / hộp may rủi / streak, không chữ "giết". Loại: **vitest** (gồm lệnh máy, script quét), **e2e** (Playwright), **tay** (người soát: PO, Dom, bench Tester). Ưu tiên: **High** = luật cứng, golden, save, an toàn trẻ em, co-op, cơ chế lõi (tàng hình, aggro, đòn hiểm); **Medium** = chức năng thường; **Low** = chỉ dấu / ma trận icon. Cột "Mở": mã câu mở (mục 4) hoặc [tạm] mà TC phụ thuộc; số [tạm] nằm trong dữ liệu, TC so với dữ liệu, không cứng số khi US không cho số. **Hướng nhìn của quái (`f`, quyết định Jarvis K-566, luật cố định, không RNG):** quái có mục tiêu → vector quái → mục tiêu (AC-4-1); quái không có mục tiêu → giữ hướng di chuyển cuối cùng; quái chưa từng di chuyển → nhìn xuống (0, +1), hướng mặc định khi sinh. Mọi TC dùng "trước / sau lưng quái" phải đặt `f` rõ trong Tiền điều kiện. **Tàng hình và sát thương do bóng (quyết định Jarvis K-566):** sát thương do bóng của Hóa Bóng b / c tự gây ra KHÔNG làm hết tàng hình; chỉ hành động mới của bé (đòn thường, chiêu gây sát thương) hoặc bé bị đánh mới làm hết. **Cách đo tầm cận chiến (quyết định Jarvis thẻ K-251231-597):** mọi tầm cận chiến (đòn thường vũ khí, Nhát Sau Lưng, tầm chọn của bóng) đo từ tâm bé tới MÉP quái = khoảng cách tâm − `e.radius` (1 ô = 64 px); biên "3,0 ô" = mép cách đúng 192 px; luôn đo 2 giá trị `e.radius` khác nhau để bắt bản đo tâm-tâm. **Hồi chiêu hiệu dụng (cùng quyết định):** hồi chiêu đo ở tick cast = dữ liệu × (1 − cdr nền 0,1 của nghề), ví dụ 8000 → 7200 ms; TC ghi cả số dữ liệu và số hiệu dụng; chỉ TC so với bảng US (8-1, 8-2) đọc số dữ liệu. Mọi TC đều ở trạng thái **TBD (Chờ mã S96-07…S96-13; PIC Tester sau khi có mã)**.

## 1. Master: số TC và phân loại

| US | Nội dung | AC | TC 1-1 | High | Medium | Low | Có câu mở | vitest | e2e | tay |
|---|---|---|---|---|---|---|---|---|---|---|
| US-096-1 | Nghề, chọn nghề | 13 | 13 | 10 | 3 | 0 | 3 | 8 | 5 | 0 |
| US-096-2 | Tàng hình | 9 | 9 | 6 | 3 | 0 | 2 | 9 | 0 | 0 |
| US-096-3 | Aggro | 10 | 10 | 7 | 3 | 0 | 2 | 10 | 1 | 1 |
| US-096-4 | Lướt sau lưng | 7 | 7 | 7 | 0 | 0 | 3 | 7 | 0 | 0 |
| US-096-5 | Đòn hiểm | 9 | 9 | 7 | 2 | 0 | 3 | 9 | 1 | 0 |
| US-096-6 | Hệ Ám + vòng khắc chế | 9 | 9 | 5 | 3 | 1 | 2 | 7 | 2 | 2 |
| US-096-7 | 3 vũ khí | 12 | 12 | 8 | 4 | 0 | 3 | 11 | 0 | 1 |
| US-096-8 | 10 chiêu | 17 | 17 | 12 | 5 | 0 | 12 | 17 | 3 | 0 |
| US-096-9 | Bộ Bóng Đêm Sao | 9 | 9 | 6 | 3 | 0 | 1 | 9 | 2 | 1 |
| US-096-10 | Cây 16 nút | 16 | 16 | 13 | 3 | 0 | 3 | 13 | 7 | 0 |
| US-096-11 | Co-op | 12 | 12 | 10 | 2 | 0 | 2 | 6 | 8 | 1 |
| US-096-12 | HUD | 10 | 10 | 6 | 3 | 1 | 3 | 5 | 7 | 2 |
| US-096-13 | Điều kiện chung | 8 | 8 | 8 | 0 | 0 | 1 | 6 | 2 | 2 |
| ma trận | AC-096-8-14 mở 30 ô (§2.1) | 0 (đã tính ở 8-14) | 30 | 6 | 24 | 0 | 30 | 30 | 0 | 0 |
| X | TC chéo (§2.2) | 0 | 12 | 9 | 3 | 0 | 4 | 10 | 3 | 0 |
| **Tổng** | | **141** | **183** | **120** | **61** | **2** | | | | |

Truy vết AC → TC = **141 / 141 (100 %)**, mỗi dòng AC có đúng 1 TC cùng số (mục 3). Tổng **183 TC** = 141 TC 1-1 (TC-096-8-14 là TC tổng, mở thành 30 TC ma trận ô) + 30 TC ma trận + 12 TC chéo (X-9 v1.03: khoá vũ khí 3 nghề cũ × 3 loại mới; X-10, X-11, X-12 mới v1.04: cdr / manaRegen từ nút cây cộng đúng 1 lần, Phi Tiêu ẩn chỉ viên đầu ×2,5, nút Nhát Sâu `loi2.2` tăng Nhát Sau Lưng). Cột "Có câu mở" đếm TC còn mã câu mở, số [tạm] hoặc đề xuất BA đang chờ ở cột Mở (TC chỉ dẫn PD đã chốt không đếm).

### 1.1 Phủ chiều kiểm yêu cầu → TC chính

| Chiều kiểm | TC chính |
|---|---|
| Chọn nghề (thẻ, `SAVE_VERSION` 4 + migrate 3→4, `?cls2` ẩn / hiện) | 1-1…1-13, X-1, X-3 |
| Tàng hình | 2-1…2-9, 12-1, 12-2, X-1 |
| Aggro n=1 / n=2 / n=3 / boss | 3-1 (n=1), 3-3, 3-4 (n=2), 3-5, 3-4 (n=3), 3-6 + 3-8 (boss), 11-4, X-4, X-5, X-8 |
| Lướt (3 ô, sau lưng, tường, tất định) | 4-1…4-7, 8-5, 8-7, 8-11, X-8 |
| Đòn hiểm (biên 120°, không RNG, chí mạng, boss, vùng Màn Đêm, Phi Tiêu lúc ẩn) | 5-1…5-9, X-4, X-8, X-11 |
| Hệ Ám + vòng khắc chế | 6-1…6-9, 9-6 |
| 3 vũ khí × 10 chiêu | 7-1…7-12, 8-1…8-17, ma trận 8-14-01…30 |
| Bộ đồ | 9-1…9-9 |
| Cây 16 nút, 3 build, 2 rẽ | 10-1…10-16, X-6, X-10, X-12 |
| Co-op (cả máy cũ gặp nghề lạ) | 11-1…11-12, X-2, 7-9 |
| HUD | 12-1…12-10 |
| Không cuộn dọc, nút ≥ 44 px (3 khổ) | 1-5, 8-15, 9-8, 10-14, 10-15, 12-5, 12-9, 13-6, X-7 |
| Golden, phân lớp, tất định | 2-7, 2-8, 3-9, 4-6, 4-7, 5-8, 6-6, 7-2, 9-4, 13-1, 13-2, 13-3 |

### 1.2 Chia lô cho Tester (đề xuất; Jarvis giao khi có mã)

| Lô | Nội dung | Điều kiện chạy |
|---|---|---|
| L1 sim (~70 TC vitest) | US-2, 3, 4, 5, 6 + 13-1…13-3 + X-4, X-5 | Sau S96-08/09 (tàng hình, aggro, lướt, đòn hiểm, hệ) |
| L2 dữ liệu (~78 TC vitest, gồm 30 ô) | US-1 (dữ liệu), 7, 8 + ma trận, 9, 10 + X-10, X-11, X-12 | Sau S96-10 + số Kane chốt (Ben soát) |
| L3 giao diện + co-op (~35 TC e2e) | 1-2…1-5, 1-12, 3-7, 10-2, 10-15, 11, 12, X-1, X-2, X-7 | Sau S96-04/05 (hình, icon) + S96-11/13 |
| L4 cổng | 13-4…13-8 (bench 13-5, review PO) | Cuối sprint |

## 2. Test case theo US

### US-096-1 · Nghề và chọn nghề (13 AC → 13 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-1-1 | AC-096-1-1 | Mã `release/0.9.6` có thẻ S96-07 | 1) `npx tsc --noEmit`. 2) vitest `src/content` (classes, classKit); đọc `weapons` của lớp `assassin` trong `classes.json` | tsc 0 lỗi; mọi `Record<ClassId, …>` có khoá `assassin`; `classes.json` và `classKit.json` đều có lớp `assassin` (đếm = 1 mỗi tệp); `classes.json` `assassin.weapons` = đúng `["dagger","shuriken","claw"]` (không có `sword` / `bow` / `hammer`; TECH §8.1) | — | vitest | High | AC-1-1 v1.05; TECH §8.1 (hết [TẠM]) |
| TC-096-1-2 | AC-096-1-2 | Không có `?cls2` (mặc định), hồ sơ mới D-ACC0 | Mở màn đăng ký; bật giảm chuyển động; đếm `.class-card`; chụp ảnh | Đúng **3** thẻ (Hộ vệ, Pháp sư, Xạ thủ), 0 thẻ chứa "Sát Thủ" hoặc "Sắp có"; số thẻ DOM = 3 là tiêu chí chính; ảnh so mẫu 0.9.5 lệch ≤ 0,1 % điểm ảnh [tạm] (sau khi bật giảm chuyển động) | A, B | e2e | High | PD-640 |
| TC-096-1-3 | AC-096-1-3 | Có `?cls2` (cờ app) | Mở màn đăng ký; đọc thẻ thứ 4: DOM, `getComputedStyle` | **4** `.class-card`; thẻ 4: tên "Sát Thủ", phụ đề "Ninja Bóng Đêm"; icon 🌙🗡 đứng trước chữ trong DOM (chỉ số node icon < chỉ số node chữ); `--class-color` = `#4B3B8F`; không `disabled`, không "Sắp có" | A, B | e2e | High |  |
| TC-096-1-4 | AC-096-1-4 | `cls2` bật; giới tính đang chọn = nữ | Bấm thẻ Sát Thủ; đọc `classId`, giới; nhập tên "Bơ" | `classId = assassin`; giới vẫn = nữ (không bị preset đổi); nút Chơi bật khi tên hợp lệ, tắt khi tên rỗng | A | e2e | Medium | |
| TC-096-1-5 | AC-096-1-5 | `cls2` bật | Mở màn đăng ký ở 667×375, 932×430, 812×375 sa21; đo `scrollHeight` / `clientHeight`; đo `getBoundingClientRect` từng thẻ | `scrollHeight <= clientHeight` ở cả 3 khổ; 4/4 thẻ ≥ 44 × 44 px; thẻ không tràn vùng an toàn: ở 812×375 sa21 cách mép trái ≥ 47, mép phải ≥ 47, mép dưới ≥ 21 px (đo 4 mép theo `sa`) | A, B, C | e2e | High |  |
| TC-096-1-6 | AC-096-1-6 | Chuỗi hiển thị thẻ Sát Thủ (tên, phụ đề, `aria-label`, mô tả) | Quét chuỗi bằng regex `/giết/i`; đếm từ mô tả | 0 khớp "giết"; mô tả ≤ 12 từ | — | vitest | High | |
| TC-096-1-7 | AC-096-1-7 | Khoá lưu toàn cục `SAVE_VERSION` (`src/domain/records.ts`); ca (a) có nhân vật Sát Thủ (b) chỉ 3 nghề cũ | Ghi bản lưu bằng 0.9.6; đọc `SAVE_VERSION` và `saveVersion` từng bundle | `SAVE_VERSION` = 4 (từ 3); 2/2 ca: mọi bundle ghi `saveVersion = 4`, không theo từng nghề (Hộ vệ / Pháp sư / Xạ thủ cũng 4) | — | vitest | High |  |
| TC-096-1-8 | AC-096-1-8 | Bản lưu `saveVersion 3` (D-OLD092 / 0.9.5, 3 nghề) và 1 bản `saveVersion 2` | Mở bằng 0.9.6; so JSON trước / sau migrate 3→4 (deep-diff, bỏ trường `saveVersion`); bản v2 đi qua chuỗi migrate tới 4 | Migrate 3→4 chạy (bước rỗng); 3/3 nhân vật mở được, 0 khoá mất, 0 giá trị đổi; bản v2 lên 4 không mất dữ liệu | — | vitest | High |  |
| TC-096-1-9 | AC-096-1-9 | Trình đọc 0.9.5 giả lập (`maxSaveVersion = 3`) và bundle v0.9.5 thật (worktree `--detach v0.9.5`); bản lưu `saveVersion 4` do 0.9.6 xuất (ca có và không có Sát Thủ) | Đọc bản lưu bằng cả 2 trình đọc (giả lập không tự khẳng định một mình); băm tệp trước / sau | Lỗi rõ "hãy cập nhật game" cho cả bản lưu (2/2 ca × 2 trình đọc, bundle thật là chuẩn); không nhập nửa chừng; băm trước = sau (0 ghi đè) | — | vitest | High |  |
| TC-096-1-10 | AC-096-1-10 | `classKit.json` lớp `assassin` | Parse zod; quét `NaN` / âm; `git diff v0.9.5 -- <dữ liệu 3 nghề cũ>` | Đủ 9 trường như nghề cũ (`baseStats` hp/mana/atk/def, `growth`, `baseSpeed`, `manaRegen`, `hpRegenPct`, `cdr`, `crit`, `basicMul`); `lines` = 2 (Ám, Gió); 0 `NaN`, 0 giá trị âm; diff 3 nghề cũ = 0 dòng | — | vitest | High | G10 (số do Ben/Kane) |
| TC-096-1-11 | AC-096-1-11 | Atlas Sát Thủ cho 2 giới (`assassin_m`, `assassin_f`; hình do Dom vẽ riêng, 76a76e34, 41 clip mỗi atlas); ánh xạ khoá clip theo TECH-SAT-THU-096 v1.01 | Chạy script quét tên khung trong `public/assets/atlases/assassin_{m,f}-*.json`: đếm theo (trạng thái × khoá clip × giới); bật tàng hình (`stealthUntil > time`) rồi đọc alpha vẽ của sprite bé ở mỗi vũ khí × giới; hết ẩn đọc lại | Atlas dùng lại khoá clip cũ: `dagger` → clip kiếm, `shuriken` → `_gun`, `claw` → `_hammer` (không đòi clip tên `dagger` / `shuriken` / `claw`). 4 trạng thái (đứng, chạy, đánh, ngã) × 3 khoá clip đã ánh xạ × 2 giới = 24 ô, mỗi ô ≥ 1 khung, thiếu = 0. Trạng thái "tàng hình mờ" KHÔNG phải khung riêng: không đếm 5 trạng thái, không đếm 30 hình; kiểm bằng vẽ mờ lúc chạy: khi ẩn alpha ≈ 0,5 (sai số ≤ 0,05 [tạm]) ở 6/6 ca (3 vũ khí × 2 giới), hết ẩn alpha = 1 | — | vitest (script) | Medium | S96-04 Dom; quyết định Jarvis thẻ 597 (1); K593 BUG-K593-02 là TC đòi sai khoá clip |
| TC-096-1-12 | AC-096-1-12 | Hình Sát Thủ trong ván, 2 giới; khung gốc trong atlas Dom (`assassin_{m,f}-*.json`, 76a76e34) | Chụp 667×375 và 932×430; cắt nhân vật cùng kích thước, so với khung gốc tương ứng (cùng clip, cùng khung) trong atlas Dom thay cho "mẫu Dom" | Viền không bị cắt (mọi cạnh nhân vật nằm trong khung); lệch ≤ 3 % điểm ảnh so khung gốc [tạm] | A, B | e2e (ảnh) | Medium | quyết định Jarvis thẻ 597 (3); ngưỡng 3 % [tạm]; K593 Blocked vì đợi mẫu Dom nay hết chặn |
| TC-096-1-13 | FC-096-1-13 | Không `?cls2` và biến thể máy cũ (hello không có `cls2`) | Nạp content; đếm lớp `assassin`, vũ khí, bộ đồ, cây Sát Thủ trong `app.content`; đếm thẻ nghề và ghế Sát Thủ ở màn đăng ký / phòng | Dữ liệu `assassin` luôn được nạp: cả 4 nhóm ≥ 1 mục; cờ `?cls2` chỉ ẩn: 0 thẻ nghề Sát Thủ, 0 ghế chọn được nghề Sát Thủ | — | vitest | High | Quyết định Jarvis 562; US v1.04 đã khớp |

### US-096-2 · Tàng hình (9 AC → 9 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-2-1 | AC-096-2-1 | Sát Thủ cấp ≥ 10, mana đầy, có Hóa Bóng ở ô chiêu; `time = T0` | Cast Hóa Bóng | `stealthUntil = T0 + 3000`; mana giảm đúng 14; hồi chiêu bắt đầu ở T0: dữ liệu 8000 ms, hiệu dụng 7200 ms (= 8000 × (1 − cdr nền 0,1 của nghề)), TC đo số hiệu dụng | — | vitest | High | số [tạm] |
| TC-096-2-2 | AC-096-2-2 | Đang tàng hình, không đánh, không bị trúng | Chạy tick tới T0 + 2999 rồi T0 + 3000 | Ở 2999: `stealthUntil > time`; ở 3000: `stealthUntil <= time`, trạng thái tắt đúng tick đó (không trễ 1 tick) | — | vitest | High | |
| TC-096-2-3 | AC-096-2-3 | Đang tàng hình, có quái cạnh; ca (c): vừa cast Hóa Bóng dạng b hoặc c ở T0 (bóng có sát thương riêng); ca (d): đang tàng hình ở T0 và có Bóng Đánh Theo / Phân Thân Bóng chạy từ trước; ca (e): đang tàng hình, cast Bóng Đánh Theo hoặc Phân Thân Bóng | (a) đòn thường (b) 1 chiêu gây sát thương của bé (c) không có hành động nào của bé; chờ bóng ném / cào trúng quái (d) không có hành động nào của bé; chờ nhát Bóng Đánh Theo (giây 2 / 4 / 6) và vụ nổ Phân Thân Bóng (giây 4) trúng quái (e) cast Bóng Đánh Theo; rồi cast Phân Thân Bóng; rồi cast Hóa Bóng | (a), (b): `stealthUntil = 0` ở tick ra đòn; đòn đó nhân ×2,5 (đòn hiểm). (c): sát thương do bóng của Hóa Bóng tự gây ra KHÔNG làm hết tàng hình: `stealthUntil` vẫn = T0 + 3000 ở mọi tick tới T0 + 2999. (d) đòn của bóng (nhát Bóng Đánh Theo, nổ Phân Thân Bóng) KHÔNG làm hết ẩn: `stealthUntil` giữ nguyên qua mọi tick bóng trúng quái. (e) cast Bóng Đánh Theo và cast Phân Thân Bóng là hành động của bé: `stealthUntil = 0` ở tick cast; cast Hóa Bóng KHÔNG làm hết (TECH §8.5). Chỉ hành động của bé (đòn thường, cast chiêu, trừ Hóa Bóng) hoặc bé bị đánh mới làm hết | — | vitest | High | PD-639; TECH §8.5 (Jarvis K-566 (2)); AC-2-3 v1.05 đã nói rõ |
| TC-096-2-4 | AC-096-2-4 | Đang tàng hình | Sát Thủ nhận sát thương lần lượt từ (a) quái (b) boss (c) bẫy | 3/3 ca: `stealthUntil = 0` ngay tick bị trúng | — | vitest | High | PD-639 |
| TC-096-2-5 | AC-096-2-5 | Đang tàng hình; có Màn Đêm mở khoá | (a) cast Màn Đêm (b) di chuyển 2 s | Cả 2 ca: `stealthUntil` không đổi, vẫn tàng hình tới đủ 3000 ms | — | vitest | Medium | PD-639 |
| TC-096-2-6 | AC-096-2-6 | Đang tàng hình, Hóa Bóng đang hồi | Cast lại Hóa Bóng ở T0 + 1000 | Cast bị từ chối; `stealthUntil` giữ nguyên `T0 + 3000`; mana không giảm; hồi chiêu còn 6200 ms (hiệu dụng 7200 − 1000; dữ liệu 8000 × (1 − cdr nền 0,1)) | — | vitest | Medium | |
| TC-096-2-7 | AC-096-2-7 | Ván golden (3 nghề cũ) | `npx vitest run src/sim/golden`; chạy kèm test bit-parity | 35/35 đạt, bitparity 3/3; `stealthUntil` luôn 0 ở mọi tick; dòng RNG + vị trí quái giống từng bit 0.9.5 | — | vitest | High | |
| TC-096-2-8 | AC-096-2-8 | `src/sim/skills.ts` behavior `stealth` | Quét mã: grep `Math.random`, `Date.now`; `node tools/check-boundaries.mjs` | 0 khớp; boundaries sạch; bộ đếm `rng` trước / sau cast bằng nhau | — | vitest | High | |
| TC-096-2-9 | AC-096-2-9 | Sát Thủ tàng hình còn 2000 ms, bé thoát ván (và ca: ván kết thúc) | Vào ván mới; đọc `stealthUntil`; đọc bản lưu | `stealthUntil = 0` ở ván mới cả 2 ca; bản lưu không chứa khoá `stealthUntil` | — | vitest | Medium | |

### US-096-3 · Aggro: quái bỏ mục tiêu (10 AC → 10 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-3-1 | AC-096-3-1 | n=1; 3 quái thường + 1 tinh anh đang đuổi Sát Thủ | Cast Hóa Bóng; chạy 3000 ms; đo khoảng cách quái→bé mỗi tick | Từ tick kế tiếp 4/4 quái ở trạng thái lang thang (0 đòn đánh bé); khoảng cách không giảm do đuổi trong 3000 ms | — | vitest | High | |
| TC-096-3-2 | AC-096-3-2 | n=1, đang tàng hình, quái lang thang trong tầm phát hiện | Cho hết tàng hình (3 cách: đủ giờ, đánh, bị trúng) | Tick kế tiếp quái đuổi lại ở 3/3 cách; luật đuổi như 0.9.5 | — | vitest | High | |
| TC-096-3-3 | AC-096-3-3 | n=2: bé A Sát Thủ tàng hình; bé B đứng | Cho quái chọn mục tiêu | `target = B` ở mọi quái; A không có trong pool | — | vitest | High | |
| TC-096-3-4 | AC-096-3-4 | (a) n=2, cả 2 tàng hình (b) n=3, cả 3 tàng hình (c) n=2, bé kia ngã | Cho quái chọn mục tiêu | 3/3 ca: pool rỗng → quái lang thang (giống 3-1); không lỗi, không `target` treo | — | vitest | High | |
| TC-096-3-5 | AC-096-3-5 | n=3: 1 Sát Thủ tàng hình + 2 bé thường ở 2 khoảng cách khác nhau; ca hòa khoảng cách | Cho quái chọn mục tiêu | Chọn 1 trong 2 bé thường theo luật khoảng cách; hòa → `uid` nhỏ; thứ tự và số lần rút RNG bằng đúng bản n=3 không có Sát Thủ | — | vitest | High | |
| TC-096-3-6 | AC-096-3-6 | Boss `kind: boss` đang đuổi Sát Thủ; ca n=1, n=2, n=3 | Sát Thủ tàng hình 3000 ms; ghi `target` boss từng tick | Boss không bỏ mục tiêu; pool chỉ còn Sát Thủ → vẫn đuổi; 0 tick `target = null` khi còn ≥ 1 bé sống; ưu tiên giảm đúng số `combat.json` | — | vitest | High | Q-Ben-2 (số) |
| TC-096-3-7 | AC-096-3-7 | Quái lang thang vì tàng hình (n=1) | Chụp ảnh; đếm dấu "?" mỗi quái; cho quái đuổi lại | Dấu "?" là icon, 0 chữ; mỗi quái ≤ 1 dấu; dấu tắt ngay tick quái đuổi lại | A, B | e2e (ảnh) + vitest | Medium | Q-Dom-1 |
| TC-096-3-8 | AC-096-3-8 | Boss không bỏ mục tiêu | Sát Thủ tàng hình; đếm dấu "?" trên boss | 0 dấu "?" trên boss | A | vitest | Medium | |
| TC-096-3-9 | AC-096-3-9 | Mọi ván golden, không ai tàng hình | `npx vitest run src/sim/golden`; so thứ tự cập nhật thực thể và dòng RNG | 35/35; nhánh `pickTarget` mới 0 lần chạy; RNG giống từng bit 0.9.5 | — | vitest | High | |
| TC-096-3-10 | FC-096-3-10 | Quái lang thang vì tàng hình | Đo máu quái, vị trí, hình (clip) từ tick mất mục tiêu tới đuổi lại | Quái không bị đẩy lùi, không mất máu, không đổi hình chỉ vì mất mục tiêu (3/3 đại lượng đứng nguyên); PO soát | — | vitest + tay (PO) | Medium | |

### US-096-4 · Lướt sau lưng (7 AC → 7 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-4-1 | AC-096-4-1 | Quái Q ở (10, 10) có mục tiêu là Sát Thủ đứng ở phía +x của Q nên f = (1, 0) (vector quái → mục tiêu, AC-4-1); Sát Thủ cách Q 3 ô, có chỗ trống sau Q | Cast Nhát Sau Lưng lên Q | Điểm đến = Q + 1 ô ngược f = (9, 10) (sai số 0); Sát Thủ đứng đúng ô đó khi dash xong; `f` lấy từ vector quái → mục tiêu (không đọc `Enemy.facing` khi quái có mục tiêu, và không gọi `targetOf` / `pickTarget`: `targetSeat` / `targetUntil` không đổi sau cast) | — | vitest | High | quái không mục tiêu (`Enemy.facing`, mặc định (0, +1)): xem X-8; TECH §8.5 |
| TC-096-4-2 | AC-096-4-2 | Như 4-1 nhưng ô sau Q là tường (`grid.clearPath` sai) | Cast | Lướt thường tới Q; vị trí cuối không nằm trong ô tường; không xuyên tường; sau 60 tick không kẹt (vị trí đổi được) | — | vitest | High | |
| TC-096-4-3 | AC-096-4-3 | Tầm chọn đo từ tâm Sát Thủ tới MÉP quái = khoảng cách tâm − `e.radius`, giống các đòn cận chiến khác (1 ô = 64 px). Dạng a (tầm 3 ô = 192 px), b (2 ô = 128 px), c (2,5 ô = 160 px); (a) 2 quái có mép ở 2 và 3 ô (b) 2 quái cùng khoảng cách, `uid` 5 và 9 (c) quái duy nhất có mép ở 4 ô; quái dựng với 2 giá trị `e.radius` khác nhau (vd nhỏ và lớn) | Cast Nhát Sau Lưng; mỗi dạng a / b / c thử quái ở biên trong và biên ngoài theo MÉP: a 3,0 và 3,1 ô; b 2,0 và 2,1 ô; c 2,5 và 2,6 ô (tâm quái = tầm_px + `e.radius`, mép đúng 3,0 ô = tâm cách 192 px + `e.radius`); lặp với cả 2 giá trị `e.radius`; đọc mana, hồi chiêu | Biên trong chọn được, biên ngoài không cast (3 dạng × 2 phía × 2 bán kính = 12/12); bản đo tâm-tâm (bỏ `e.radius`) Fail ở bán kính lớn; 2 quái có mép ở 2 và 3 ô: chọn quái 2 ô; hòa khoảng cách: chọn `uid` 5; quái duy nhất ngoài tầm: không cast, mana không đổi, hồi chiêu không bắt đầu (số hiệu dụng khi cast được: dữ liệu × (1 − cdr nền 0,1)) | — | vitest | High | G9, Q-Ben-4 (tầm 3 / 2 / 2,5 ô đã trả lời TECH §7.3); quyết định Jarvis thẻ 597 (2); K593 BUG-K593-03 là TC đặt biên theo tâm nên đỏ giả (mã `d ≤ tầm + bán kính quái` = đo mép, đúng); đề xuất BA: bảng số cột "Tầm" ghi tầm ném (b 8 ô) khác tầm chọn mục tiêu (b 2 ô), nên tách hai cột |
| TC-096-4-4 | AC-096-4-4 | Q nhìn +x, Sát Thủ tới sau lưng | Cast; đo sát thương, mana, hồi chiêu | Sát thương = cơ sở × 2,5; mana trừ 18; hồi chiêu dữ liệu 6000 ms, hiệu dụng 5400 ms (= 6000 × (1 − cdr nền 0,1)), TC đo số hiệu dụng | — | vitest | High | số [tạm] |
| TC-096-4-5 | AC-096-4-5 | Sát Thủ cấp ≥ 10 nhìn +x; 2 quái trên đường lướt, 1 quái ngoài đường | Cast Lướt Gió | Dịch chuyển đúng 3 ô theo hướng nhìn; 2 quái trên đường bị chém, quái ngoài đường không; mana 14, hồi chiêu dữ liệu 4000 ms, hiệu dụng 3600 ms (= 4000 × (1 − cdr nền 0,1)), TC đo số hiệu dụng; `behind` không bật (không tới sau lưng) | — | vitest | High | số [tạm] |
| TC-096-4-6 | AC-096-4-6 | `dash` của 3 nghề cũ (không `behind`) | `npx vitest run src/sim/golden` | 35/35, bitparity 3/3; kết quả giống 0.9.5 | — | vitest | High | |
| TC-096-4-7 | AC-096-4-7 | Mọi nhánh `behind` | Quét `Math.random`/`Date.now`; chạy cùng đầu vào 2 lần, so bit | 0 khớp; 2 lần chạy bằng nhau từng bit (hash trạng thái trùng) | — | vitest | High | |

### US-096-5 · Đòn hiểm (9 AC → 9 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-5-1 | AC-096-5-1 | Quái Q không có mục tiêu, `Enemy.facing` = (1, 0) do lần di chuyển cuối theo +x (TECH §8.5; mặc định (0, +1) khi chưa từng đi); Sát Thủ ở phía −x (góc 180°), không tàng hình | Đánh thường 1 lần; so với đánh từ trước mặt; ca thêm: nhát Bóng Đánh Theo và vụ nổ Phân Thân Bóng trúng Q từ phía −x | Sát thương = ×2,5 so với từ trước mặt (cùng cơ sở, tắt chí mạng); đòn của bóng (Bóng Đánh Theo, nổ Phân Thân Bóng, Hóa Bóng c) trúng từ sau lưng vẫn hệ số 1, không `backstabMul` (TECH §8.3) | — | vitest | High | AC-5-1 v1.05; TECH §8.3, §8.5 |
| TC-096-5-2 | AC-096-5-2 | Quái Q không có mục tiêu, `Enemy.facing` = (1, 0) (lần di chuyển cuối theo +x); (a) Sát Thủ ở −x (sau lưng), không tàng hình (b) tàng hình, đứng ở +x (trước mặt quái) (c) tàng hình VÀ ở −x (sau lưng quái) | Đòn đầu tiên trúng | Cả 3 ca nhân ×2,5; ca (c) đúng ×2,5, KHÔNG ×6,25 (hai nguồn không nhân chồng, tối đa ×2,5; TECH §8.4); `stealthUntil = 0` sau đòn (ca b); đòn thứ 2 không còn nhân (nếu ở trước mặt) | — | vitest | High | AC-5-2 v1.05; TECH §8.4 |
| TC-096-5-3 | AC-096-5-3 | Quái Q không có mục tiêu, lần di chuyển cuối theo +x nên f = (1, 0); Sát Thủ không tàng hình; góc 119°, 120°, 121° | Đánh thường mỗi góc | 119° và 120°: hệ số 1; 121°: hệ số 2,5 (biên đúng) | — | vitest | High |  |
| TC-096-5-4 | AC-096-5-4 | Đòn hiểm, cùng đầu vào chạy 100 lần | Ghi sát thương; ghi bộ đếm `rng` trước / sau đường ×2,5 | 100/100 lần cùng sát thương; bộ đếm `rng` trước = sau | — | vitest | High | |
| TC-096-5-5 | AC-096-5-5 | Ép chí mạng (seed cố định) + sau lưng | Tính sát thương; so ca chỉ chí mạng, ca chỉ sau lưng | Sát thương = cơ sở × 2,5 × hệ số chí mạng; số lần rút `rng` bằng ca chỉ chí mạng | — | vitest | High | G3 (60 %) |
| TC-096-5-6 | AC-096-5-6 | (a) tinh anh (b) boss; Sát Thủ sau lưng | Đánh thường | Cả 2 ca ×2,5 | — | vitest | Medium | G3 |
| TC-096-5-7 | AC-096-5-7 | Đòn hiểm trúng quái trong ván | Chụp ảnh; đếm sao vàng; quét chuỗi `/giết/i`; đo quái bị đánh văng | 1 sao vàng xuất hiện; quái bị đánh văng (vị trí đổi > 0 như nghề khác); 0 "giết", 0 vệt máu | A, B | e2e (ảnh) + vitest | Medium | |
| TC-096-5-8 | AC-096-5-8 | Hero Hộ vệ / Pháp sư / Xạ thủ trúng quái từ sau lưng | Tính sát thương; golden | Hệ số 1 (3/3 nghề); golden 35/35 không đổi | — | vitest | High | |
| TC-096-5-9 | AC-096-5-9 | Sát Thủ đứng trong vùng Màn Đêm (không tàng hình); quái Q không có mục tiêu, `Enemy.facing` = (1, 0) (lần di chuyển cuối theo +x) | Đánh trúng quái lần lượt (a) từ trước (0°) (b) góc 120° (c) góc 121° (sau lưng) (d) Sát Thủ vừa cast Hóa Bóng (tàng hình thật còn) rồi đứng trong vùng, đánh từ trước (0°); ghi sát thương | (a) và (b): hệ số 1, không `backstabMul`; (c): ×2,5; (d) ×2,5 theo AC-5-2 (tàng hình thật còn nên vùng không hạ xuống ×1), rồi `stealthUntil = 0` ngay tick đó nhưng bé VẪN ẩn nhờ `veilUntil`; từ đòn kế, ×2,5 chỉ khi đánh sau lưng (TECH §8.4); ×2,5 không nhân chồng thành ×6,25; Màn Đêm không tự cho ×2,5 mọi hướng (khác tàng hình thật, AC-5-2) | — | vitest | High | PD-646; quyết định Jarvis K-566 (hướng nhìn quái); ca (d) theo TECH §8.4 (luật chồng đã chốt) |

### US-096-6 · Hệ Ám + vòng khắc chế (9 AC → 9 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-6-1 | AC-096-6-1 | `combat.elements` trong dữ liệu | Quét | Có `Ám`; vòng phụ đúng thứ tự Gió → Độc dược → Sinh Vật → Ám → Sét → Gió (6 cạnh); mạnh = 1,25; yếu = 0,8; không hệ = 1 | — | vitest | High | Q-Ben-5; hệ số [tạm] |
| TC-096-6-2 | AC-096-6-2 | `elements` bật; quái thử hệ Sét dựng trong test (fixture gán `element`) | Chiêu Ám đánh quái; so với quái không hệ | Sát thương = ×1,25 so với không hệ | — | vitest | High | quái thử (PD-641) |
| TC-096-6-3 | AC-096-6-3 | `elements` bật; quái thử hệ Sinh Vật | Chiêu Ám đánh quái | ×0,8 | — | vitest | High | |
| TC-096-6-4 | AC-096-6-4 | `elements` bật; quái hệ Kim, hệ Lửa, và không hệ | Chiêu Ám đánh 3 quái | 3/3 ca ×1 | — | vitest | Medium | |
| TC-096-6-5 | AC-096-6-5 | 10 chiêu Sát Thủ | Quét `element` mỗi chiêu | 5 chiêu dòng Ám có `element = Ám`; 5 chiêu dòng Gió có `element = Gió`; 10/10 có hệ | — | vitest | High | |
| TC-096-6-6 | AC-096-6-6 | `elements` tắt; 3 nghề cũ | Chạy sim + golden; đếm lần đọc `element` (bọc dữ liệu chiêu bằng getter đếm truy cập, hoặc `vi.spyOn` trên hàm tra hệ), lần rút RNG | 0 lần đọc `element`; RNG không thêm; sát thương giống 0.9.5 từng bit; golden 35/35 | — | vitest | High |  |
| TC-096-6-7 | AC-096-6-7 | `elements` bật; quái thử hệ Sét và hệ Sinh Vật dựng bằng hook dữ liệu thử trong e2e (đặt `element` cho 2 quái; chờ hook, PD-641: 0 quái trong game có hệ) | Mở bảng chiêu; chụp ảnh ô chiêu Ám | Chiêu "mạnh với" sáng viền + dấu ▲; "yếu với" mờ + dấu ▽; 0 chữ, 0 số trên ô | A, B | e2e (ảnh) | Medium | quái thử (PD-641); chờ hook dữ liệu thử (đề xuất Dev); nếu hook không có: hạ xuống vitest kiểm cờ + dữ liệu |
| TC-096-6-8 | AC-096-6-8 | Cast chiêu Ám; bật giảm chuyển động | Chụp khung hiệu ứng; đo màu; đo tần số nhấp nháy | Màu chủ đạo `#1B1F3B` + viền `#B9A7FF`; 0 vết nứt tím phát sáng; nhấp nháy = 0 khi giảm chuyển động; Dom soát | A, B | e2e (ảnh) + tay (Dom) | Medium | |
| TC-096-6-9 | AC-096-6-9 | Bản phát hành 0.9.6 | Quét `enemies.json` đếm quái có `element`; đọc báo cáo phát hành | Nếu đếm = 0: báo cáo có dòng "vòng khắc chế chưa hiện trong ván"; test 6-2 và 6-3 dùng quái thử | — | vitest + tay (PO) | Low | PD-641 |

### US-096-7 · Ba vũ khí Sát Thủ (12 AC → 12 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-7-1 | AC-096-7-1 | Dữ liệu vũ khí | Quét `combat.json` / `items`: loại tay, loại vũ khí; đọc `WeaponType`, `HeroWeapon`, `SeatBase.weapon` | Đúng 3 vũ khí Sát Thủ, loại tay 1 / 1 / 2, loại vũ khí `dagger` / `shuriken` / `claw` (3/3 giá trị có trong `WeaponType`, `HeroWeapon`, `SeatBase.weapon`; `shuriken` thuộc `RANGED_WEAPONS`); mỗi cái có tên, icon, hình, chỉ số đánh thường > 0 | — | vitest | High | G8; TECH §8.1 (Q-Ben-3 đã trả lời) |
| TC-096-7-2 | AC-096-7-2 | Hộ vệ, Pháp sư, Xạ thủ | Thử mặc từng vũ khí Sát Thủ (3 × 3 = 9 lần, chi tiết 9 cặp ở TC-096-X-9); đọc `weapons` 3 nghề cũ; `git diff v0.9.5` dữ liệu vũ khí cũ; golden | 9/9 lần bị từ chối với mã `WRONG_CLASS`; `weapons` của Sát Thủ chỉ gồm `dagger` / `shuriken` / `claw`, 3 nghề cũ không có loại nào trong 3 loại này; diff vũ khí 3 nghề cũ = 0 dòng; golden 35/35 | — | vitest | High | G8; TECH §8.1; khoá chi tiết: X-9 |
| TC-096-7-3 | AC-096-7-3 | Sát Thủ cầm Song Đoản Đao, 1 quái trong tầm | Đánh thường 1 lần; ghi tick từng nhát | Đúng 3 nhát; 2 nhát liền cách nhau 120 ms (2 khoảng, sai số 0 tick); tầm 60 đo từ tâm bé tới MÉP quái (khoảng cách tâm − `e.radius`) theo đúng hàm tầm của kiếm trong `combat.json`, cùng cách đo với Nhát Sau Lưng (4-3); Tester đối chiếu hàm tầm trước khi chạy [tạm]; nhát từ quái có mép ở 61 không trúng; mép ở 60 trúng; lặp với 2 giá trị `e.radius` | — | vitest | High | TECH §8.1 (Q-Ben-3 đã trả lời; TC theo hành vi, không đổi) |
| TC-096-7-4 | AC-096-7-4 | Song Đoản Đao | Đọc dữ liệu; quét mã tìm số cứng | Sát thương mỗi nhát > 0 và đọc từ dữ liệu; 0 hằng số sát thương cứng trong mã | — | vitest | Medium | TECH §8.1 (Q-Ben-3 đã trả lời; TC theo hành vi, không đổi); tổng 3 nhát do S96-03/15 |
| TC-096-7-5 | AC-096-7-5 | Phi Tiêu Bóng, quái ở 5 ô và ở 6 ô | Đánh thường 1 lần | Đúng 2 phi tiêu; góc mở = dữ liệu; phi tiêu tan ở 5 ô tính quãng bay từ tâm bé (đạn không phải đòn cận chiến; quái tâm ở 5,0 ô bị trúng, tâm ở 6,0 ô không) [tạm: Tester đối chiếu mã đạn, nếu đạn tính tới mép quái thì ghi lại khác biệt cho QC] | — | vitest | High | |
| TC-096-7-6 | AC-096-7-6 | Phi tiêu trúng quái 1; (a) có quái 2 trong tầm (b) không có quái 2 | Đánh thường | (a) nảy đúng 1 lần sang quái gần nhất khác, không nảy lần 2; (b) tan bóng, 0 lần nảy | — | vitest | High | |
| TC-096-7-7 | AC-096-7-7 | Móng Vuốt Bóng; quái ở -60° / 0° / +60° / +61° và 180° | Đánh thường; đo khoảng giữa 2 đòn; so 2 vũ khí kia | Trúng quái ở −60°…+60°, không trúng ở 61° và 180° (cung 120°; quái đặt trong tầm đo theo MÉP, 2 giá trị `e.radius`); khoảng giữa 2 đòn > cả Song Đoản Đao và Phi Tiêu Bóng | — | vitest | High | |
| TC-096-7-8 | AC-096-7-8 | Móng Vuốt Bóng; 4 quái quanh bé | Đánh liên tiếp 9 đòn; rồi đổi vũ khí giữa chừng; rồi ngã sau đòn 2 | Đòn 3, 6, 9 = "xé bóng" đánh vùng (bán kính = dữ liệu), đòn 1, 2, 4, 5, 7, 8 = thường; bộ đếm về 0 khi đổi vũ khí và khi ngã | — | vitest | High | |
| TC-096-7-9 | AC-096-7-9 | `cls2` tắt; phòng có máy cũ | Đổi / rơi / nạp vũ khí; mở Balo; bắt tin `start` | dữ liệu 3 vũ khí vẫn nạp (≥ 1 mục mỗi loại); 0 rơi, 0 trong Balo; 0 tin `start` chứa vũ khí lạ | — | vitest (`src/net`) | High | Quyết định Jarvis 562; US v1.04 đã khớp |
| TC-096-7-10 | AC-096-7-10 | n=1, cấp ≥ 10; Hóa Bóng ở ô chiêu | Cầm Song Đoản Đao → cast; đổi Phi Tiêu Bóng → cast; đổi Móng Vuốt Bóng → cast | 3 lần cast cho 3 dạng khác nhau: a để lại bóng, b bóng ném phi tiêu, c bóng cào; dạng đổi ngay ở cast kế tiếp | — | vitest | Medium | Q-Ben-1 |
| TC-096-7-11 | AC-096-7-11 | Ma trận icon | Chạy script quét | 3/3 icon vũ khí có (thiếu = 0); không còn emoji [tạm] khi tới cổng 13-8 | — | vitest (script) | Medium | S96-05 |
| TC-096-7-12 | FC-096-7-12 | Hình + hiệu ứng 3 vũ khí | Quét hiệu ứng (không đích bé khác, không máu); xem ảnh | 0 hiệu ứng lên bé khác; 0 máu; màu Ám; Móng Vuốt "ngầu như mèo đen", không dễ thương (PO + Dom ký) | A, B | tay (PO, Dom) | Medium | |

### US-096-8 · Mười chiêu Sát Thủ (17 AC → 17 TC, AC-8-14 mở thành 30 TC ma trận ở §2.1)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-8-1 | AC-096-8-1 | `classKit.json` lớp `assassin` | Quét | Đúng 10 chiêu kho: 5 Ám + 5 Gió, mốc 10 / 20 / 30 / 40 / 50 mỗi dòng 1; `unlock` = `kit_10`…`kit_50`; tên, icon, mana, hồi chiêu khớp bảng US-096-8 (10/10; hồi chiêu so ở số DỮ LIỆU, chưa nhân cdr nền 0,1) | — | vitest | High | mana, hồi chiêu [tạm] |
| TC-096-8-2 | AC-096-8-2 | `weaponSkills` Sát Thủ | Quét: đếm ô; mana, hồi chiêu, tầm mỗi ô; 4 ô không sát thương đọc theo bảng 8.6 của TECH | 30 ô (10 × 3); mana > 0, hồi chiêu > 0 mọi ô; **26 ô gây sát thương** có tầm > 0 (theo bảng số v1.02); **4 ô không sát thương** kiểm theo TECH bảng 8.6: Hóa Bóng a `durationMs 3000`, `damageMul` vắng hoặc 0, tầm 0; Màn Đêm a `radius 128`, `durationMs 5000`, `veil 1`; Màn Đêm b `aheadTiles 6`, `radius 128`; Màn Đêm c `radius 224`; ô trống = 0; 0 Fail dự kiến ở 4 ô này | — | vitest | High | Q-Ben-4; AC-8-2 v1.05; TECH §8.6; số bảng v1.02 [TẠM] |
| TC-096-8-3 | AC-096-8-3 | Sát Thủ cấp 9, 10, 29, 30, 49, 50 | Mở bảng chiêu; thử gán vào 3 ô theo thứ tự tuỳ ý | Chiêu mốc N mở đúng ở cấp N (9 → khoá 🔒, 10 → mở); chiêu chưa mở không gán được; gán tự do 3 ô như 3 nghề cũ | A, B | vitest + e2e | High | |
| TC-096-8-4 | AC-096-8-4 | Hóa Bóng ở 3 dạng | Cast dạng a, b, c; ghi `stealthUntil` mỗi tick từ T0 tới T0 + 3000, kể cả tick bóng gây sát thương; đối chứng: đòn thường / chiêu sát thương của chính bé hoặc bé bị đánh giữa chừng | 3/3 tàng hình 3000 ms (AC-096-2-1): `stealthUntil` vẫn = T0 + 3000 ở mọi tick tới T0 + 2999, KỂ CẢ khi bóng dạng b (phi tiêu) và c (cào) gây sát thương lên quái (bản tự huỷ tàng hình khi bóng trúng = Fail); đối chứng: hành động mới của bé hoặc bé bị đánh → `stealthUntil = 0` ở tick đó (AC-2-3, 2-4); a để lại 1 bóng, b bóng ném phi tiêu, c bóng cào vùng; không ném lỗi | — | vitest | High | Q-Ben-1; quyết định Jarvis K-566 (2); TECH §8.5 |
| TC-096-8-5 | AC-096-8-5 | Lướt Gió ở 3 dạng | Cast a, b, c | 3/3 lướt 3 ô; a 2 nhát; b ném 2 phi tiêu khi lướt; c vệt vùng | — | vitest | High | số bảng số v1.02 [TẠM] |
| TC-096-8-6 | AC-096-8-6 | Nhát Sau Lưng ở 3 dạng; quái Q có mục tiêu là Sát Thủ ở phía +x nên f = (1, 0) | Cast a, b, c | 3/3 lướt ra sau quái, ×2,5; a nối thêm 1 nhát; b ném sau lưng; c xé vùng nhỏ | — | vitest | High | số bảng số v1.02 [TẠM]quyết định Jarvis K-566 (hướng nhìn quái) |
| TC-096-8-7 | AC-096-8-7 | Lướt Chẻ Đôi | Cast; đếm lần lướt; đọc mana, hồi chiêu | Theo dữ liệu bảng số v1.02 (không cứng số): `repeat` 2 × 2,4 ô (tổng 4,8); mana 18; hồi chiêu dữ liệu 6000 ms, hiệu dụng 5400 ms (cdr nền 0,1) | — | vitest | Medium | US v1.04 trỏ bảng số v1.02 (2,4 ô mỗi lần); TC theo dữ liệu [TẠM] |
| TC-096-8-8 | AC-096-8-8 | Bóng Đánh Theo dạng a, 3 quái: Q1 ở 1 ô (trong tầm chọn 96, thông tầm nhìn), Q2 ở 3 ô, Q3 sau tường; ca (b): không có quái trong tầm | Cast tại `t0`; để Sát Thủ chạy 6 s; ghi từng tick: `shadowUntil`, bản ghi `strikes`, mục tiêu quái, công sát thương; đọc snapshot trước / trong / sau 6 s | `shadowUntil = t0 + 6000`; nhát k = 1..3 đánh ở tick đầu tiên có `time ≥ t0 + k × 2000` (giây 2 / 4 / 6, `intervalMs = 6000 / 3`), rồi bóng tan; dạng a: tầm chọn 96 px đo từ tâm Sát Thủ tới tâm quái trừ `e.radius`, cần `lineOfSight`, chọn quái gần nhất (bằng nhau thì `uid` nhỏ), mỗi nhát là vùng `radius 48` tại tâm quái đã chọn (Q1 trúng; Q2 ở 3 ô và Q3 sau tường KHÔNG được chọn); ca (b): không có quái thì bỏ nhát đó, không dời sang tick sau, tối đa 3 nhát (0 nhát bù); a 3 nhát / b ném (tầm 6 ô) / c cào; bóng không phải thực thể: 0 quái chọn bóng làm mục tiêu, 0 AI riêng; sát thương ghi công Sát Thủ (id nguồn = Sát Thủ); nhát của bóng không tính đòn hiểm (hệ số 1) và không làm hết tàng hình; snapshot chỉ có `sdu` khi > 0 (vắng khi bóng hết và khi ván không có Sát Thủ); snapshot ván 3 nghề cũ giống từng bit 0.9.5 (`party6`, `netSnapshot` xanh, TECH G7) | — | vitest | High | TECH §8.2; AC-8-8 v1.05; Q-Ben-1 đã trả lời |
| TC-096-8-9 | AC-096-8-9 | Lốc Dao; quái ở 2 và 4 ô cách tâm | Cast; đo khoảng cách tới tâm trước / sau | Khoảng cách sau < trước với mọi quái trong tầm; quái ngoài tầm không đổi; lực kéo `pull` 160 px/s (a, c), nhịp 250 ms, không kéo quá tâm: quái dừng ở bán kính quái + 16 px (đo biên: ≥ bán kính + 16 px, không gần hơn; AC-8-9, TECH §7.1); boss và quái cầm khiên không bị kéo; dạng b không kéo; a nhanh / b tia xa / c vùng lớn | — | vitest | Medium | Q-Ben-4; `pull` 160 và 250 ms theo bảng số v1.02 [TẠM] |
| TC-096-8-10 | AC-096-8-10 | Màn Đêm; bé trong vùng, rồi ra khỏi vùng; có bẫy trong vùng | Cast; để quái đuổi; bé đánh trong vùng; bé bị quái trúng đòn trong vùng; rời vùng (đo mốc +0, +249, +250 ms); thêm 1 boss đuổi; chờ 5 s | Vùng sống 5000 ms; bé trong vùng ra khỏi pool và KHÔNG hết ẩn khi đánh và khi bị trúng đòn (2/2 ca); ra khỏi vùng: ở +249 ms còn ngoài pool, ở +250 ms vào lại pool (mốc 0 / 249 / 250 đúng từng tick); sim ghi `veilUntil` (+250 ms mỗi tick), KHÔNG ghi `stealthUntil`; ẩn = `stealthUntil > time` hoặc `veilUntil > time`, hai nguồn không cộng dồn (ca Hóa Bóng còn 1 s rồi vào vùng: ẩn tới khi cả 2 hết, trường này không kéo dài trường kia); đòn hiểm tối đa ×2,5; snapshot `st = max(stealthUntil, veilUntil)`; boss chỉ giảm ưu tiên, không bỏ mục tiêu; ra khỏi vùng → trở lại pool; đường đi và bẫy không bị che; a nhỏ / b xa / c rộng | A, B | vitest + e2e | High | PD-644; TECH §8.4; AC-8-10 v1.05 |
| TC-096-8-11 | AC-096-8-11 | Lướt Liên Hoàn; 4 quái thẳng hàng | Cast dạng a, b, c | Theo dữ liệu bảng số v1.02 (không cứng số): `repeat` 3 × 2 ô (tổng 6); lướt qua đúng 3 quái, quái thứ 4 không bị lướt qua; 3/3 dạng | — | vitest | Medium | US v1.04 trỏ bảng số v1.02; số Kane [TẠM] |
| TC-096-8-12 | AC-096-8-12 | Phân Thân Bóng; quái trong tầm | Cast tại `t0`; đo mục tiêu quái từng tick; đợi tới `t0 + 4000`; đo sát thương và choáng của từng dạng; đặt quái ở trong 1 vùng nổ và trong cả 2 vùng nổ | 2 bóng (`count 2`) cách nhau 3 ô, chỉ là hình (không phải thực thể); quái trong tầm KHÔNG chọn bóng làm mục tiêu (0 tick `target` = bóng; vẫn chọn theo luật thường); nổ đúng giây 4 (`t0 + 4000`), kể cả khi Sát Thủ ngã; CHỈ dạng a gây sát thương (bán kính 160, `round(atk × 1,8)` mỗi bóng, choáng 1000 ms); dạng b và c CHỈ choáng, `dmg 0` (0 sát thương nổ): b 800 ms bán kính 160 [TẠM], c 1000 ms bán kính 192; quái trong cả 2 vùng a trúng 2 lần, choáng không cộng dồn (`max`); boss ăn sát thương nổ a, không bị choáng; vụ nổ không tính đòn hiểm và không làm hết ẩn; b ném 2 phi tiêu mỗi bóng / c cào 2 lần (giây 2 và giây 4, lần giây 4 xử lý trước vụ nổ cùng tick) | — | vitest | High | TECH §8.3; AC-8-12 v1.05; bán kính nổ b 160 [TẠM] (bảng số chỉ ghi tầm ném 8 ô; Kane); bóng chỉ là hình (Jarvis 562); nhử quái: backlog K-564 |
| TC-096-8-13 | AC-096-8-13 | Bão Dao | Cast a, b, c; đếm đợt | 4 đợt dao gió, vùng 3 ô (bán kính theo dữ liệu); 3/3 dạng | — | vitest | Medium | |
| TC-096-8-14 | AC-096-8-14 | 10 chiêu × 3 vũ khí | Chạy test dữ liệu 30 ca (xem §2.1: 30 TC) | 30/30 ca: không ném lỗi; có hiệu ứng = ≥ 1 bản ghi `strikes` / đạn / vùng đúng kiểu chiêu (bóng không phải thực thể, TECH §7.3: không đếm thực thể); trừ đúng mana; hồi đúng chiêu (hiệu dụng = dữ liệu × (1 − cdr nền 0,1)); và số nhát / số đạn / bán kính / số lần lặp / sát thương tổng khớp cột "Hiệu ứng riêng" của ô (tiêu chí Pass, sai số 0 so dữ liệu bảng số v1.02) | — | vitest | High | số bảng số v1.02 [TẠM] |
| TC-096-8-15 | AC-096-8-15 | Icon 10 chiêu | Script quét; đo nút chiêu ở 667×375 | 10/10 icon (thiếu = 0); nút chiêu ≥ 44 px | A | vitest (script) + e2e | Medium | S96-05 |
| TC-096-8-16 | AC-096-8-16 | `cls2` tắt | Quét kho chiêu | dữ liệu 10 chiêu vẫn nạp; 3 nghề cũ thấy 0 chiêu Sát Thủ; kho 3 nghề cũ = 35 chiêu, giống 0.9.5 | — | vitest | High | Quyết định Jarvis 562; US v1.04 đã khớp |
| TC-096-8-17 | FC-096-8-17 | Mọi chiêu | Quét sát thương lên bé khác; quét `/giết/i` tên + mô tả | 0 chiêu gây sát thương lên bé; 0 "giết" | — | vitest | High | |

#### 2.1 Ma trận 30 TC cho AC-096-8-14 (10 chiêu × 3 vũ khí; số từ `SAT-THU-SKILL-NUMBERS.md` v1.02, mọi số [TẠM])

Mỗi dòng: Tiền điều kiện = Sát Thủ cấp ≥ mốc, mana đầy, đúng vũ khí, 1–3 quái trong tầm. Bước = cast 1 lần. Kết quả mong đợi = không ném lỗi + có hiệu ứng (≥ 1 bản ghi `strikes` / đạn / vùng; bóng không phải thực thể, TECH §7.3) + mana trừ đúng cột 💧 + hồi chiêu: cột ⏱ là số DỮ LIỆU, số đo ở tick cast là hiệu dụng = cột ⏱ × (1 − cdr nền 0,1 của nghề) (vd 8000 → 7200 ms; Tester ghi cả hai số, Pass khi hiệu dụng khớp, sai số 0) + số nhát / số đạn / bán kính / số lần lặp / sát thương tổng ở cột "Hiệu ứng riêng" là tiêu chí Pass (sai số 0 so dữ liệu bảng số v1.02). Loại = vitest, Khổ = — , Mở = "số bảng số v1.02 [TẠM]" (Q-Kane-1 đã trả lời), thêm Q-Ben-1 (bóng, đã trả lời TECH §7.3) / Q-Ben-4 nếu có.

| TC | Mốc · chiêu · vũ khí | 💧 | ⏱ | Tầm (ô) | Hiệu ứng riêng cần thấy | Ưu | Mở |
|---|---|---|---|---|---|---|---|
| TC-096-8-14-01 | 10 · Hóa Bóng 🌙👤 · a · Song Đoản Đao | 14 | 8 s (8000) | — | để lại 1 bóng (chỉ là hình) đứng cạnh 1,5 s, KHÔNG kiểm nhử quái (backlog K-564); không sát thương; sát thương tổng —; kiểm theo TECH bảng 8.6: `durationMs 3000`, `damageMul` vắng hoặc 0, tầm 0 | High | số bảng số v1.02 [TẠM], Q-Ben-1 |
| TC-096-8-14-02 | 10 · Hóa Bóng 🌙👤 · b · Phi Tiêu Bóng | 16 | 8 s (8000) | 7 | bóng ném 2 phi tiêu × 0,9 (`count` 2); sát thương tổng 1,8; sát thương do bóng KHÔNG làm hết tàng hình: `stealthUntil` giữ T0 + 3000 qua tick bóng trúng quái (quyết định Jarvis K-566) | High | số bảng số v1.02 [TẠM], Q-Ben-1 |
| TC-096-8-14-03 | 10 · Hóa Bóng 🌙👤 · c · Móng Vuốt Bóng | 16 | 8,8 s (8800) | 2,25 | bóng cào 1 lần vùng bán kính 144 (2,25 ô) × 1,8; sát thương tổng 1,8; sát thương do bóng KHÔNG làm hết tàng hình: `stealthUntil` giữ T0 + 3000 qua tick bóng trúng quái (quyết định Jarvis K-566) | High | số bảng số v1.02 [TẠM], Q-Ben-1 |
| TC-096-8-14-04 | 10 · Lướt Gió 💨🗡 · a · Song Đoản Đao | 14 | 4 s (4000) | 3,0 | 2 nhát × 1,0 trên đường lướt; sát thương tổng 2,0 | High | số bảng số v1.02 [TẠM] |
| TC-096-8-14-05 | 10 · Lướt Gió 💨🗡 · b · Phi Tiêu Bóng | 16 | 4,4 s (4400) | 7 | ném 2 phi tiêu × 0,95 khi lướt (`count` 2), tầm ném 7 ô; sát thương tổng 1,9 | High | số bảng số v1.02 [TẠM] |
| TC-096-8-14-06 | 10 · Lướt Gió 💨🗡 · c · Móng Vuốt Bóng | 16 | 4,6 s (4600) | 3,0 | vệt vùng dọc đường lướt bán kính 128 × 1,8 (đánh mọi quái trong vệt); sát thương tổng 1,8 | High | số bảng số v1.02 [TẠM] |
| TC-096-8-14-07 | 20 · Nhát Sau Lưng 🌙🗡 · a · Song Đoản Đao | 18 | 6 s (6000) | 3,0 | lướt 3 ô; nhát sau lưng 1,2 × 2,5 = 3,0 + nối thêm 1 nhát 0,3; sát thương tổng 3,3 | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-08 | 20 · Nhát Sau Lưng 🌙🗡 · b · Phi Tiêu Bóng | 20 | 6,6 s (6600) | 8 | lướt 2 ô ra sau rồi ném 2 phi tiêu: 2 × 0,6 × 2,5 = 3,0; tầm ném 8 ô; sát thương tổng 3,0 | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-09 | 20 · Nhát Sau Lưng 🌙🗡 · c · Móng Vuốt Bóng | 20 | 6,8 s (6800) | 2,5 | lướt 2,5 ô; xé vùng nhỏ bán kính 112 (1,75 ô): 1,12 × 2,5 = 2,8, đánh mọi quái trong vùng; sát thương tổng 2,8 | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-10 | 20 · Lướt Chẻ Đôi 💨🗡 · a · Song Đoản Đao | 18 | 6 s (6000) | 4,8 | `repeat` 2 × 2,4 ô; mỗi lần lướt chém 1 nhát × 1,0; sát thương tổng 2,0 | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-11 | 20 · Lướt Chẻ Đôi 💨🗡 · b · Phi Tiêu Bóng | 20 | 6,6 s (6600) | 8 | mỗi lần lướt ném 1 phi tiêu × 1,1; tầm ném 8 ô; sát thương tổng 2,2 | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-12 | 20 · Lướt Chẻ Đôi 💨🗡 · c · Móng Vuốt Bóng | 20 | 6,8 s (6800) | 4,8 | mỗi lần lướt để vệt vùng bán kính 96 × 1,2; sát thương tổng 2,4 | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-13 | 30 · Bóng Đánh Theo 🌙👥 · a · Song Đoản Đao | 24 | 10 s (10000) | 1,5 | bóng chém 3 nhát × 0,8, tầm 1,5 ô; sát thương tổng 2,4; tầm chọn 96 px, mỗi nhát `radius 48`, đánh giây 2 / 4 / 6, không có quái thì bỏ nhát (TECH §8.2) | Medium | số bảng số v1.02 [TẠM], Q-Ben-1 |
| TC-096-8-14-14 | 30 · Bóng Đánh Theo 🌙👥 · b · Phi Tiêu Bóng | 26 | 10,5 s (10500) | 6,0 | bóng ném 3 phi tiêu × 0,9, tầm 6 ô; sát thương tổng 2,7; tầm chọn 384 px (6 ô, đo tới MÉP quái), `radius 0`, giây 2 / 4 / 6, bỏ nhát khi không quái (TECH §8.2) | Medium | số bảng số v1.02 [TẠM], Q-Ben-1 |
| TC-096-8-14-15 | 30 · Bóng Đánh Theo 🌙👥 · c · Móng Vuốt Bóng | 26 | 10,8 s (10800) | 2,0 | bóng cào 3 lần vùng bán kính 128 (2 ô) × 0,9; sát thương tổng 2,7; tầm chọn 128 px, `radius 128`, giây 2 / 4 / 6, bỏ nhát khi không quái (TECH §8.2) | Medium | số bảng số v1.02 [TẠM], Q-Ben-1 |
| TC-096-8-14-16 | 30 · Lốc Dao 💨🌀 · a · Song Đoản Đao | 24 | 9 s (9000) | 1,5 | 4 vòng × 0,7, bán kính 96 (1,5 ô), cách 250 ms, hút `pull` 160; sát thương tổng 2,8 | Medium | số bảng số v1.02 [TẠM], Q-Ben-4 |
| TC-096-8-14-17 | 30 · Lốc Dao 💨🌀 · b · Phi Tiêu Bóng | 26 | 9,5 s (9500) | 6,0 | 3 tia dao ra xa × 0,9, tầm 6 ô; sát thương tổng 2,7 | Medium | số bảng số v1.02 [TẠM], Q-Ben-4 |
| TC-096-8-14-18 | 30 · Lốc Dao 💨🌀 · c · Móng Vuốt Bóng | 26 | 10 s (10000) | 3,0 | 2 vòng × 1,4, bán kính 192 (3 ô), vùng lớn, hút `pull` 160; sát thương tổng 2,8 | Medium | số bảng số v1.02 [TẠM], Q-Ben-4 |
| TC-096-8-14-19 | 40 · Màn Đêm 🌙⭕ · a · Song Đoản Đao | 34 | 14 s (14000) | — | vùng nhỏ bán kính 128 (2 ô) quanh người; sát thương tổng —; kiểm theo TECH bảng 8.6: `radius 128`, `aheadTiles 0`, `durationMs 5000`, `veil 1`; ghi `veilUntil` riêng | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-20 | 40 · Màn Đêm 🌙⭕ · b · Phi Tiêu Bóng | 36 | 14 s (14000) | — | đặt vùng cách người 6 ô, bán kính 128 (2 ô); sát thương tổng —; kiểm theo TECH bảng 8.6: `aheadTiles 6`, `radius 128`; ghi `veilUntil` riêng | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-21 | 40 · Màn Đêm 🌙⭕ · c · Móng Vuốt Bóng | 36 | 15 s (15000) | — | vùng rộng bán kính 224 (3,5 ô) quanh người; sát thương tổng —; kiểm theo TECH bảng 8.6: `radius 224`, `aheadTiles 0`; ghi `veilUntil` riêng | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-22 | 40 · Lướt Liên Hoàn 💨🔗 · a · Song Đoản Đao | 34 | 14 s (14000) | 6,0 | `repeat` 3 × 2 ô; mỗi lần lướt chém × 1,3; sát thương tổng 3,9 | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-23 | 40 · Lướt Liên Hoàn 💨🔗 · b · Phi Tiêu Bóng | 36 | 14,5 s (14500) | 8 | `repeat` 3 × 2 ô; mỗi lần lướt ném 1 phi tiêu × 1,2; tầm ném 8 ô; sát thương tổng 3,6 | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-24 | 40 · Lướt Liên Hoàn 💨🔗 · c · Móng Vuốt Bóng | 36 | 15 s (15000) | 6,0 | `repeat` 3 × 2 ô; mỗi lần lướt vệt vùng bán kính 96 × 1,25; sát thương tổng 3,75 | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-25 | 50 · Phân Thân Bóng 🌙✖2 · a · Song Đoản Đao | 44 | 20 s (20000) | 5,5 | 2 bóng đặt cách 3 ô; nổ bán kính 160 (2,5 ô) × 1,8 mỗi bóng; choáng 1000 ms; sát thương tổng 3,6; nổ ở giây 4, chỉ dạng a có sát thương (TECH §8.3) | Medium | số bảng số v1.02 [TẠM], Q-Ben-1, Q-Ben-4 |
| TC-096-8-14-26 | 50 · Phân Thân Bóng 🌙✖2 · b · Phi Tiêu Bóng | 46 | 21 s (21000) | 8 | 2 bóng, mỗi bóng ném 2 phi tiêu × 0,9 trong 4 s; nổ choáng 800 ms (không sát thương); tầm 8 ô; sát thương tổng 3,6; nổ ở giây 4, `dmg 0` chỉ choáng, bán kính nổ 160 [TẠM] (TECH §8.3) | Medium | số bảng số v1.02 [TẠM], Q-Ben-1, Q-Ben-4 |
| TC-096-8-14-27 | 50 · Phân Thân Bóng 🌙✖2 · c · Móng Vuốt Bóng | 46 | 22 s (22000) | 6,0 | 2 bóng, mỗi bóng cào 2 lần × 1,0; nổ bán kính 192 (3 ô) choáng 1000 ms; sát thương tổng 4,0; nổ ở giây 4, `dmg 0` chỉ choáng (TECH §8.3) | Medium | số bảng số v1.02 [TẠM], Q-Ben-1, Q-Ben-4 |
| TC-096-8-14-28 | 50 · Bão Dao 💨🌪 · a · Song Đoản Đao | 44 | 20 s (20000) | 4,5 | 4 × 1,3; vùng bán kính 192 (3 ô) đặt trước người 1,5 ô; cách 300 ms; sát thương tổng 5,2 | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-29 | 50 · Bão Dao 💨🌪 · b · Phi Tiêu Bóng | 46 | 21 s (21000) | 6,0 | 4 × 1,1; dao bay ra: vùng bán kính 128 (2 ô) đặt trước người 4 ô; sát thương tổng 4,4 | Medium | số bảng số v1.02 [TẠM] |
| TC-096-8-14-30 | 50 · Bão Dao 💨🌪 · c · Móng Vuốt Bóng | 46 | 22 s (22000) | 5,5 | 4 × 1,2; vùng lớn bán kính 224 (3,5 ô) đặt trước người 2 ô; sát thương tổng 4,8 | Medium | số bảng số v1.02 [TẠM] |

### US-096-9 · Bộ đồ Bóng Đêm Sao (9 AC → 9 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-9-1 | AC-096-9-1 | `sets.json` | Quét bộ `Bóng Đêm Sao` | `classAffinity = assassin`, `element = Ám`; đủ mẫu cho 10 ô (mũ, áo, dây lưng, quần, bao tay, giày, dây chuyền, nhẫn, nhẫn 2, áo choàng); thiếu ô = 0 | — | vitest | High | PD-643 |
| TC-096-9-2 | AC-096-9-2 | `sets.json` mẫu vũ khí | Quét theo loại vũ khí | Mỗi loại trong 3 vũ khí có ≥ 1 mẫu mang tên / hình / màu Bóng Đêm Sao (3/3) | — | vitest | Medium | PD-643 (10 đồ + 3 vũ khí = 13 mẫu) |
| TC-096-9-3 | AC-096-9-3 | `setTiers.json` | Quét `bySet` + `display` | Có mục cho bộ; màu hệ Ám ở 4 bậc (uncommon, rare, legendary, mythic): 4/4 bậc có màu | — | vitest | Medium | |
| TC-096-9-4 | AC-096-9-4 | Mẫu đồ cũ, id `${prefix}_${slot}` | `git diff v0.9.5` dữ liệu đồ; quét bảng `craftItemSpec` rút; golden | 0 mẫu cũ đổi; 0 thuộc tính phụ thêm vào bảng dùng chung; golden 35/35 | — | vitest + git diff | High | |
| TC-096-9-5 | AC-096-9-5 | `cls2` bật; bảng rơi boss / vùng | Mô phỏng rơi N = 1000 lượt mỗi nguồn rơi, seed 96 [tạm] (tăng N nếu có ô chưa ra ≥ 1); đếm tỉ lệ rơi từng ô; so bảng rơi bộ nghề đang có; Sát Thủ mặc; mở Balo + búp bê | ≥ 1 mẫu bộ rơi cho mỗi ô trong 10 ô; tỉ lệ rơi mỗi ô = bảng bộ nghề đang có (sai số 0 theo dữ liệu, PD-643); 0 nguồn rơi mới; Sát Thủ mặc được; đồ nằm đúng ô trên búp bê | A | vitest + e2e | High | PD-643 (tỉ lệ rơi) |
| TC-096-9-6 | AC-096-9-6 | Sát Thủ mặc đủ bộ, `elements` bật rồi tắt | Đọc Chiến lực hiển thị; tính lại bằng `characterPower` | Số hiển thị = số hàm tính (sai số 0); thưởng "+% sát thương hệ" có hiệu lực khi `elements` bật, bằng 0 khi tắt | — | vitest | High | |
| TC-096-9-7 | AC-096-9-7 | `cls2` tắt | Quét bảng rơi và Balo | Dữ liệu bộ Bóng Đêm Sao vẫn nạp; mẫu: 0 rơi, 0 trong Balo | — | vitest | High | Quyết định Jarvis 562; US v1.04 đã khớp |
| TC-096-9-8 | AC-096-9-8 | Hình + icon đồ | Script quét; xem icon ở Balo 667×375 | Đủ 10 icon đồ + 3 icon vũ khí (13/13); icon hiển thị ≥ 44 px đọc được; hình theo PLAN 3.4 (mũ trùm tím nhạt, áo choàng sao, bao tay móng bạc) | A | vitest (script) + e2e | Medium | S96-04/05 |
| TC-096-9-9 | FC-096-9-9 | Rơi bộ | Quét nguồn rơi; quét đường nạp tiền | 0 hộp may rủi mới (dùng bảng boss / vùng có sẵn); 0 ép nạp tiền; PO soát | — | vitest + tay (PO) | High | |

### US-096-10 · Cây Trấn Phái Sát Thủ 16 nút (16 AC → 16 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-10-1 | AC-096-10-1 | `talents.json` | Script so từng dòng với bảng 16 nút của US-096-10 (id, giá, cổng cấp, Requires, Excludes); cộng giá | 16 nút; 0 lệch ở 16 × 5 trường; tổng giá 27; tổng mở hết 23 (mỗi rẽ tính 1 nút) | — | vitest | High | |
| TC-096-10-2 | AC-096-10-2 | `cls2` bật; Sát Thủ | Mở Trấn Phái; đếm `[data-testid=talent-ring]`, `[data-testid^=talent-node-]`; so chuỗi cấu trúc 6 cây | 1 `talent-ring`; 16 `talent-node-*`; hình "Dao chéo" khác mọi cây còn lại trong `RING_LAYOUT` (0 cặp cùng chuỗi cấu trúc; nguồn 6 cây = `RING_LAYOUT` ở `talentRingLayout.ts` sau S96-12, TECH §1; nếu chỉ có 4 cây thì sửa "5" thành số thực) | A, B | e2e | High |  |
| TC-096-10-3 | AC-096-10-3 | `cls2` tắt | Mở Trấn Phái; nạp `talents.json`; so 3 cây cũ với 0.9.5 | Cây Sát Thủ không hiện ở Trấn Phái (dữ liệu có thể đã nạp); 3 cây cũ giống 0.9.5 (diff rỗng) | A | vitest + e2e | High | Quyết định Jarvis 562; US v1.04 đã khớp |
| TC-096-10-4 | AC-096-10-4 | Sát Thủ cấp 10 / 20 / 30 / 40 | Đếm điểm kiếm được từng mốc; thử mở nút theo mọi thứ tự khả dĩ | Điểm tích luỹ 2 / 5 / 8 / 12 (lịch 2 / 3 / 3 / 4); `earned ≤ 12`; 8 điểm đủ mở xong cấp 30; mỗi mốc còn ≥ 1 nút mở được (không kẹt điểm) | — | vitest | High | |
| TC-096-10-5 | AC-096-10-5 | Build Bóng Đông (8 điểm) | Mở lần lượt Bóng Phụ, Bóng Nổ, Nhát Nhanh, Nhát Sâu, Hóa Bóng, Bước Nhẹ | 6 nút mở, mỗi nút qua đủ cổng cấp + Requires; 0 nút bị Excludes chặn; điểm còn = 0 (1+2+1+1+2+1 = 8) | A | vitest + e2e | High | |
| TC-096-10-6 | AC-096-10-6 | Build Phi Tiêu Gió | Mở Lướt Gió, Tiêu Nhanh, Tiêu Xa, Tiêu Nảy, Áo Chàm | 5 nút, điểm còn = 0 (2+1+1+2+2 = 8); mỗi nút đủ cổng; 0 Excludes chặn | A | vitest + e2e | High | |
| TC-096-10-7 | AC-096-10-7 | Build Vuốt Mèo | Mở Móng Xé, Hóa Bóng, Đao Sắc, Bước Nhẹ | 4 nút, điểm còn = 0 (3+2+2+1 = 8); đủ cổng | A | vitest + e2e | High | |
| TC-096-10-8 | AC-096-10-8 | Hai rẽ: `loi1.f0` / `loi1.f1`, `he1.f0` / `he1.f1`; đã mở `loi1.1` | Mở f0; thử mở f1; gỡ f0; mở f1; tẩy | f1 bị chặn khi f0 mở (4/4 cặp-thứ-tự); sau gỡ f0 mở được f1; tẩy = gỡ khoá, điểm hoàn đủ | — | vitest | High | |
| TC-096-10-9 | AC-096-10-9 | Mở `vk1.1`, `vk2.1`, `vk3.1` | `characterStats` khi cầm đúng loại vs loại khác (3 × 3 cặp) | Cầm đúng: chỉ số cộng đúng; cầm sai: chỉ số = chưa mở nút (sai số 0) | — | vitest | High | |
| TC-096-10-10 | AC-096-10-10 | Cây 16 nút | Quét nhóm theo nhánh | Mỗi 3 vũ khí có ≥ 1 nhánh (`vk1`, `vk2`, `vk3`); ≥ 1 nhánh HỖ TRỢ chung (`ht1`, `ht2`) có hiệu lực với cả 3 vũ khí | — | vitest | Medium | |
| TC-096-10-11 | AC-096-10-11 | 3 build 8 điểm và 3 build 12 điểm | Đo Chiến lực; tính lệch lớn nhất | Lệch ≤ 12 % ở 8 điểm và ở 12 điểm; ghi số đo (đối chiếu 3,1 % / 2,8 % của US) | — | vitest / bench | High | số [tạm] (Ben đối chiếu) |
| TC-096-10-12 | AC-096-10-12 | 16 nút | Quét `characterStats`: tham số mỗi nút vs cột "Hiệu ứng"; kiểm kẹp trần; so chỉ số 3 nghề cũ | 16/16 nút đúng tham số (vd `loi2.1` `cdr` +3 %, `ht1.1` `def` +15 %); chỉ số cây kẹp trần; 3 nghề cũ không đổi | — | vitest | Medium | số [tạm] |
| TC-096-10-13 | AC-096-10-13 | Đã mở nút; đổi vũ khí, đổi ô chiêu | Lưu, mở lại | Cây + ô chiêu giữ nguyên (diff rỗng); nghề cũ đọc cây của mình như 0.9.5 | — | vitest | High | |
| TC-096-10-14 | AC-096-10-14 | Icon 16 nút | Script quét ma trận icon; đo nút | 16/16 icon, thiếu = 0; nút ≥ 44 px | A, B | vitest (script) | Medium | S96-05 |
| TC-096-10-15 | AC-096-10-15 | Cây ở 3 khổ | Mở; đo cuộn dọc; đo 16 nút; thứ tự icon/chữ | `scrollHeight <= clientHeight`; 16/16 nút ≥ 44 px; icon trước chữ ở 667×375, 932×430, 812×375 sa21; ở 812×375 sa21 cách mép trái / phải ≥ 47 px, mép dưới ≥ 21 px | A, B, C | e2e | High |  |
| TC-096-10-16 | AC-096-10-16 | Sát Thủ trong ván nhóm (host + 1 khách) | Mở Trấn Phái giữa ván | Hiện khoá 🔒 như 3 nghề cũ; không mở được nút; so với Hộ vệ cùng cảnh: cùng hành vi | A | e2e `coop` | High | PD-638 |

### US-096-11 · Co-op (12 AC → 12 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-11-1 | AC-096-11-1 | Snapshot; phòng có `cls2` và phòng không có | Bé tàng hình → đọc `st`; hết tàng hình; phòng không `cls2` | `st = 1` khi `stealthUntil > time`; vắng hoặc 0 khi không; phòng không `cls2`: 0 tin có `st` | — | vitest (`src/net`) | High | |
| TC-096-11-2 | AC-096-11-2 | Host = Sát Thủ + 1 khách Hộ vệ (2 context) | Sát Thủ tàng hình; đọc độ mờ ở máy khách; hết tàng hình | Máy khách vẽ Sát Thủ mờ 0,5; hết tàng hình = 1 | A | e2e `coop` | High | PD-645 |
| TC-096-11-3 | AC-096-11-3 | Như 11-2; quái đuổi | Sát Thủ tàng hình; so `target` quái trên 2 máy | Cả 2 máy: quái đuổi khách (pool loại Sát Thủ); `target` hai máy bằng nhau theo snapshot | A | e2e `coop` | High | |
| TC-096-11-4 | AC-096-11-4 | Boss; Sát Thủ tàng hình; n=2 và n=3 | Boss chọn mục tiêu; các bạn ngã lần lượt | Ưu tiên Sát Thủ giảm; mọi bạn ngã → boss đuổi Sát Thủ; 0 tick `target = null` khi còn ≥ 1 bé sống | A | vitest + e2e | High | Q-Ben-2 |
| TC-096-11-5 | AC-096-11-5 | Phòng có Sát Thủ; 3 biến thể máy cũ: (i) hello có `f` nhưng thiếu `cls2` (ii) hello không có `f` (iii) bundle v0.9.5 thật (worktree `--detach v0.9.5`) | Từng biến thể (i), (ii), (iii) vào phòng | 3/3 biến thể: sảnh hiện 🔒 + lời nhắc cập nhật ≤ 12 từ; không im lặng, không treo (phản hồi trong ≤ 3 s); (iii) host 0.9.5 thật nhận ghế Sát Thủ thì không treo, lỗi nêu rõ (TECH §5) | A | e2e `lan_party` | High |  |
| TC-096-11-6 | AC-096-11-6 | Bé Sát Thủ + phòng có máy không `cls2` | Vào phòng | Sảnh khoá bé Sát Thủ (🔒 + lời nhắc ≤ 12 từ); các bé khác vào chơi bình thường | A | e2e `lan_party` | High | |
| TC-096-11-7 | AC-096-11-7 | Host chọn tính năng theo giao mọi bé; phòng có máy cũ | Gửi `start`; bắt tin tới máy cũ | 0 tin `start` chứa `assassin` hoặc vũ khí mới tới máy cũ | — | vitest (`src/net`, `src/party`) | High | |
| TC-096-11-8 | AC-096-11-8 | Phòng 2 Sát Thủ | Cả 2 tàng hình lệch nhau 1000 ms | Mỗi bé có `stealthUntil` riêng; 2 bé thấy nhau mờ 0,5; quái lang thang (giống 3-4) | A | e2e / vitest n=2 | Medium | |
| TC-096-11-9 | AC-096-11-9 | Sát Thủ ở ván nhóm | Mở Balo, đổi chiêu, đổi vũ khí, Trấn Phái giữa ván (4 lần) | 4/4 bị khoá 🔒 như 3 nghề cũ; đồ không tự mặc giữa ván | A | e2e `coop` | High | PD-638 |
| TC-096-11-10 | AC-096-11-10 | Bé Sát Thủ trong sảnh, HUD đội, thẻ thông tin, màn kết quả | Quét 4 chỗ; đọc console | 4/4 chỗ: icon nghề + màu `#4B3B8F` + tên "Sát Thủ"; 0 lỗi console; 0 chỗ rơi về nghề mặc định | A, B | e2e | High | màu [tạm] |
| TC-096-11-11 | AC-096-11-11 | Bot Sát Thủ; ván solo, 2, 3 bé | Chạy bot; đếm lần Hóa Bóng; `BENCH=1` | Hóa Bóng ≥ 1 lần mỗi ván; 0 ngoại lệ khi bạn tàng hình; bench chạy xong (exit 0) | — | vitest bot + bench | Medium | |
| TC-096-11-12 | AC-096-11-12 | Co-op Sát Thủ | Quét hiệu ứng, chat, emote | 0 chiêu / hiệu ứng gây sát thương lên bé khác; 0 chat chữ; emote chỉ icon | — | vitest + tay (PO) | High | |

### US-096-12 · HUD (10 AC → 10 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-12-1 | AC-096-12-1 | Sát Thủ tàng hình | Chụp ảnh; đọc cờ HUD (hook `buff-hud`) ở tick đầu, tick hết | Hình mờ 50 % + viền bóng + icon 🌙 cùng hiện; cả 3 tắt đúng tick hết tàng hình | A, B | e2e (ảnh) + vitest | High | PD-645; Q-Dom-1 |
| TC-096-12-2 | AC-096-12-2 | Icon 🌙; bật `prefers-reduced-motion` | Quét chữ / số trên icon; đo nhấp nháy | 0 số / chữ đếm ngược; nhấp nháy = 0 khi giảm chuyển động | A | vitest + e2e | High | |
| TC-096-12-3 | AC-096-12-3 | Quái lang thang vì tàng hình | Chụp ảnh ở 2 khổ; đếm dấu "?" mỗi quái | ≤ 1 dấu / quái; 0 chữ; dấu thấy rõ (kích thước theo spec Dom, đo bằng pixel) | A, B | e2e (ảnh) | Medium | Q-Dom-1 |
| TC-096-12-4 | AC-096-12-4 | Mọi chuỗi HUD, tên chiêu, thẻ nghề, mô tả Sát Thủ | Quét `/giết/i` | 0 khớp | — | vitest | High | |
| TC-096-12-5 | AC-096-12-5 | Sát Thủ trong ván; 3 ô chiêu (K / L / Space; cảm ứng) | Đo nút và cuộn ở 3 khổ; kiểm `--sa-*` | Icon đúng 3 chiêu đang gán; mỗi nút ≥ 44 px; `scrollHeight <= clientHeight`; nút không lấn vùng `--sa-*` (812×375 sa21: cách mép trái ≥ 47, phải ≥ 47, dưới ≥ 21 px) | A, B, C | e2e | High |  |
| TC-096-12-6 | AC-096-12-6 | Bật giảm chuyển động; cast nhiều chiêu Ám cùng lúc | Đếm vòng / hạt Ám mỗi khung; đo nhấp nháy | Nhấp nháy = 0; số vòng / hạt Ám ≤ 60 ở mọi khung | A | e2e + vitest | Medium | |
| TC-096-12-7 | AC-096-12-7 | Sát Thủ hạ quái | Chụp chuỗi ảnh | Quái "ngất" rồi tan thành đom đóm tím; 0 máu, 0 chữ; Dom soát | A, B | e2e (ảnh) + tay (Dom) | High | |
| TC-096-12-8 | AC-096-12-8 | Ma trận icon | Script quét | Đủ 2 dấu giao (🌙 và "?"), thiếu = 0 | — | vitest (script) | Low | S96-05 |
| TC-096-12-9 | AC-096-12-9 | Màn chơi Sát Thủ | Chụp ở 667×375 và 932×430; so ảnh chuẩn HUD Sát Thủ do Dom giao (đường dẫn ghi ở Tiền điều kiện khi có; atlas không chứa HUD nên không dùng khung gốc atlas như 1-12); đo cuộn | Lệch ≤ 3 % điểm ảnh so ảnh chuẩn [tạm]; HUD không cuộn dọc; chưa có ảnh chuẩn thì phần so ảnh = TBD "Cần: Dom giao ảnh chuẩn" (cuộn dọc vẫn đo được) | A, B | e2e (ảnh) | Medium | ngưỡng [tạm]; Q-Dom-1 |
| TC-096-12-10 | FC-096-12-10 | Toàn HUD Sát Thủ | Quét chat chữ, dữ liệu cá nhân, đếm ngược | 0 chat chữ; 0 dữ liệu cá nhân; 0 đếm ngược gây áp lực; PO soát | A | tay (PO) | High | |

### US-096-13 · Điều kiện chung (8 AC → 8 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-13-1 | AC-096-13-1 | Sau mỗi bước của mọi thẻ code | `npx vitest run src/sim/golden`; `git diff --stat v0.9.5 -- src/sim/golden` | 35/35 đạt, bitparity 3/3; diff = 0 dòng; không tạo lại `src/sim/golden/*` | — | vitest (lệnh) | High | |
| TC-096-13-2 | AC-096-13-2 | Trước handoff | `node tools/check-boundaries.mjs`; `npx tsc --noEmit`; grep `Math.random`/`Date.now` trong `src/sim` | boundaries sạch; tsc 0 lỗi; 0 khớp | — | vitest (lệnh) | High | |
| TC-096-13-3 | AC-096-13-3 | Phát hành 0.9.6 | Đọc `WorldOptions`; tắt `cls2` và `elements`, chạy golden 3 ca n=1 | Cả 2 cờ mặc định tắt; golden 3 ca n=1 giống từng bit 0.9.5 | — | vitest | High | |
| TC-096-13-4 | AC-096-13-4 | Trước phát hành | `vitest related` (phần đụng), `mobile_shell`, core, `coop`, `lan_party`; `npm run build` | Phần ảnh hưởng đỏ = 0 (ca đỏ có sẵn đối chiếu `.claude/DECISIONS.md`); build exit 0 | — | vitest + e2e (lệnh) | High | |
| TC-096-13-5 | AC-096-13-5 | Bản có Sát Thủ chơi được; 5 vùng × 3 seed (cách đo K507 / SPRINT-094 §3) | Chạy bench kidlos (probe Playwright như K540, `Docs/qa/k540/zz_h540.spec.ts.txt`, cổng riêng); ghi số hạ, kẹt, thời gian | Trung vị hạ mỗi vùng ≤ cột Hộ vệ SPRINT-094 §3.1 (Nhật Nguyệt ≤ 3; 4 vùng còn lại ≤ 3 [tạm]); 0 lượt kẹt (8 hạ) ở Rừng / Mỏ / Đầm / Thành; trung vị xong màn ≤ 600 s | — | bench (máy; Tester Helen chạy) | High | ngưỡng [tạm] |
| TC-096-13-6 | AC-096-13-6 | Mọi màn mới (thẻ nghề, cây, HUD) | `x1-matrix` mở rộng: 3 khổ × 3 màn | 9/9 ô ma trận: không cuộn dọc, nút ≥ 44 px, icon trước chữ, tôn trọng `--sa-*` (812×375 sa21: mép trái / phải ≥ 47, dưới ≥ 21 px), giảm chuyển động | A, B, C | e2e | High |  |
| TC-096-13-7 | AC-096-13-7 | Mọi chuỗi + hiệu ứng mới | Quét "giết", chat chữ, PvP, hộp may rủi, streak | 5/5 đếm = 0; PO soát | — | vitest + tay (PO) | High | |
| TC-096-13-8 | AC-096-13-8 | Trước tag | Kiểm hình thật: atlas, 3 vũ khí, 10 chiêu, 16 nút, bộ đồ, 2 dấu | 0 hình [tạm] còn lại (script quét cờ tạm = 0); Mia ký nhận | — | tay (PO) | High | |

### 2.2 TC chéo (X): ghép nhiều US, không thay TC 1-1

| TC | Ghép AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-096-X-1 | 1-3, 1-4, 2-1, 5-2, 12-1 | `cls2` bật, hồ sơ mới; quái Q đứng trước mặt Sát Thủ, đang đuổi Sát Thủ (f = hướng tới Sát Thủ; khi Q lang thang vì tàng hình, Q giữ hướng cuối này) | Tạo Sát Thủ "Bơ" → vào ván → Hóa Bóng → đánh quái từ trước mặt | Đường đi liền mạch 1 lần: `classId = assassin`; tàng hình; đòn đầu ×2,5 và hết tàng hình; icon 🌙 + mờ tắt cùng tick; 0 lỗi console | A | e2e | High | quyết định Jarvis K-566 (hướng nhìn quái) |
| TC-096-X-2 | 11-5, 11-6, 11-7 | 1 máy mới (`cls2`) + 1 máy cũ (3 biến thể: hello có `f` thiếu `cls2`, hello không có `f`, bundle v0.9.5 thật) | (a) máy cũ vào phòng có Sát Thủ (b) Sát Thủ vào phòng có máy cũ (c) host bắt tin `start` | (a) máy cũ thấy 🔒 + lời nhắc, không treo (b) Sát Thủ bị khoá, bạn khác vào bình thường (c) 0 tin lạ tới máy cũ; 3/3 chiều đúng ở cả 3 biến thể máy cũ | A | e2e `lan_party` + vitest | High |  |
| TC-096-X-3 | 1-7, 1-8, 1-9, 10-13 | Bản lưu có 3 nghề cũ + 1 Sát Thủ có cây | Mở 0.9.6 (có `?cls2`) → bỏ `?cls2` → mở lại; mở bằng đọc giả lập v3 (tối đa 3) | Có: 4 nhân vật đọc được; bỏ: Sát Thủ ẩn (3 thẻ nghề), bản lưu giữ nguyên (băm không đổi); đọc giả lập v3: báo lỗi "cập nhật game" cho cả bản lưu, 0 ghi đè | — | vitest | High | PD-640 |
| TC-096-X-4 | 3-6, 5-6, 5-5 | Boss; Sát Thủ tàng hình rồi đánh từ sau lưng, ép chí mạng | Chạy đủ chu kỳ tàng hình → đánh | Boss vẫn có mục tiêu suốt; đòn đầu ×2,5 × chí mạng; số lần rút RNG = ca chỉ chí mạng | — | vitest | High | Q-Ben-2, G3 |
| TC-096-X-5 | 8-10, 8-12, 3-3, 3-5 | n=3: Sát Thủ + 2 bé; Màn Đêm và Phân Thân Bóng chồng nhau | Cast cả 2 chiêu; theo dõi pool và `target` từng tick | Pool không chứa Sát Thủ khi trong vùng Màn Đêm; quái KHÔNG chọn bóng Phân Thân làm mục tiêu (bóng chỉ là hình); khi bóng nổ (giây 4; chỉ dạng a có sát thương, b / c chỉ choáng; vùng Màn Đêm ghi `veilUntil`, không đụng `stealthUntil`) và vùng hết, quay lại luật chọn thường (khoảng cách, `uid`); 0 `target` treo | — | vitest | Medium | Q-Ben-1; PD-644; bóng chỉ là hình (Jarvis 562) |
| TC-096-X-6 | 10-2, 10-9, 7-2 | Sát Thủ mở `vk2.*`; đổi vũ khí | Cầm Phi Tiêu Bóng → chỉ số; đổi Song Đoản Đao → chỉ số; thử Hộ vệ mặc | Nhánh `vk2.*` chỉ cộng khi cầm Phi Tiêu Bóng; Hộ vệ không mặc được vũ khí; chỉ số cây kẹp trần | — | vitest | Medium | |
| TC-096-X-7 | 1-5, 10-15, 12-5, 13-6 | `cls2` bật | Duyệt 3 màn mới (đăng ký, Trấn Phái, ván) ở 3 khổ: đo cuộn, nút, `--sa-*` | 9/9 ô đạt: `scrollHeight <= clientHeight`; nút ≥ 44 px; không lấn vùng an toàn (812×375 sa21: mép trái / phải ≥ 47, dưới ≥ 21 px) | A, B, C | e2e | High |  |
| TC-096-X-8 | 2-1, 3-1, 4-1, 5-1, 5-3 | n=1, Sát Thủ cấp ≥ 10; Q ở (10, 10); luật hướng nhìn (`Enemy.facing`, TECH §8.5): không mục tiêu → giữ hướng di chuyển cuối, chưa từng di chuyển → nhìn xuống (0, +1) | (a) Q đang đuổi Sát Thủ đứng ở (7, 10) nên f = (−1, 0); Sát Thủ cast Hóa Bóng → Q lang thang giữ f = (−1, 0); Sát Thủ cast Nhát Sau Lưng lên Q (b) Q `target = null`, lần di chuyển cuối theo +x (f = (1, 0)); Sát Thủ không tàng hình đánh thường từ góc 119° rồi 121° quanh f (c) Q `target = null`, chưa từng di chuyển (f = (0, +1)); Sát Thủ đánh từ (10, 9) rồi từ (10, 11); chạy mỗi ca 2 lần cùng đầu vào | (a) điểm đến = Q + 1 ô ngược f = (11, 10) (sai số 0), đòn ×2,5 (b) 119° ×1, 121° ×2,5 (c) từ (10, 9) (sau lưng 180°) ×2,5; từ (10, 11) (trước mặt 0°) ×1; 2 lần chạy bằng nhau từng bit, bộ đếm `rng` không đổi; bản dùng f = 0 hoặc hướng cũ sẽ Fail | — | vitest | High | quyết định Jarvis K-566 (hướng nhìn quái); AC-4-1 v1.05 đã bổ |
| TC-096-X-9 | 7-2, 1-1 | Hộ vệ, Pháp sư, Xạ thủ đứng trong kho; có 3 mẫu vũ khí Sát Thủ trong Balo: Song Đoản Đao (`dagger`), Phi Tiêu Bóng (`shuriken`), Móng Vuốt Bóng (`claw`); chạy `canEquip` / thử mặc qua UI | 9 cặp, mỗi cặp 1 lần: {Hộ vệ, Pháp sư, Xạ thủ} × {`dagger`, `shuriken`, `claw`}; sau mỗi lần đọc món đang mặc, `equipment` của nghề; đối chứng: Sát Thủ mặc cả 3 loại; đối chứng ngược: Sát Thủ thử mặc `sword`, `bow`, `hammer` | 9/9 cặp trả `WRONG_CLASS` (0 cặp mặc được), món đang mặc không đổi, `equipment` của nghề cũ đúng từng bit trước và sau; `usableByClass` = false ở 9/9 cặp; Sát Thủ mặc được 3/3 loại mới; Sát Thủ thử `sword` / `bow` / `hammer` cũng `WRONG_CLASS` (3/3); `weapons` của 3 nghề cũ không đổi (diff = 0); `cfg.ranged` không cho Hộ vệ / Pháp sư bắn kiểu `shuriken`; golden 35/35 | — | vitest | High | TECH §8.1; G8 |
| TC-096-X-10 | 10-9, 10-12, 4-4 | N1 (K-595): đi ĐÚNG đường thật như World: `characterGear` → `Hero.applyGear` → `kitCombat` (với `talentEffectsOf`) → `Hero.applyKit`, không ép số vào hero; cấp 30; mỗi ca 2 hero giống hệt: chưa mở nút / đã mở nút; ca (a) Sát Thủ cầm Song Đoản Đao (b) Hộ vệ cầm `sword` (c) Pháp sư cầm `wand` | Đo `cdMul` và `manaRegen` của hero: (a) mở `vk1.2` Đao Nhanh (`cdr` +6 %) (b) mở `vk1.2` (`cdr` +6 %) (c) mở `vk1.2`, rồi `ht1.1` (mỗi nút `manaRegen` +0,5), rồi `ht1.2` (`cdr` +3 %); lấy hiệu (chưa mở − đã mở); quét thêm mọi nút V / H / Dòng-không-Lối có khoá effect của cả 4 nghề | (a), (b): `cdMul` giảm đúng 0,06 (sai số 1e-6): cộng ĐÚNG 1 lần (cộng 2 lần = 0,12 Fail, không cộng = 0 Fail); (c): `manaRegen` tăng đúng +0,5 cho mỗi nút (không +1,0), `cdMul` giảm đúng 0,03 ở `ht1.2`; cdr nền 0,1 của nghề còn nguyên khi chưa mở nút; quét: mọi khoá effect có nút dùng → delta hero = δ (kẹp theo `cap`), không gấp đôi, không bằng 0; khoá của chiêu phụ / hệ không rò vào `cdMul`, `manaRegen`, `rangedMul`, `critRate`, `hpRegenPct`, `basicMul` | — | vitest | High | N1 K-595 (CHANGELOG); PD-571, PD-594; K593 không có ca nào đo số từ nút cây nên chưa chạy lại |
| TC-096-X-11 | 5-1, 5-2, 7-5, 2-3 | L2 (K-595): Sát Thủ cấp ≥ 10 cầm Phi Tiêu Bóng (`count 2`), Hóa Bóng ở ô chiêu, vừa cast (`stealthUntil > time`); quái Q đứng trước mặt (f đặt rõ, đòn không từ sau lưng), đủ máu để sống qua cả 2 phi tiêu; tắt chí mạng | (a) đánh thường 1 lần lúc đang ẩn (2 phi tiêu bay ra), đo sát thương từng viên (b) đánh thường lần kế tiếp (đã hết ẩn), đo từng viên | (a) viên 1 = đòn hiểm ×2,5 (`stealthUntil = 0` sau viên 1), viên 2 hệ số 1 (không ×2,5, không ×6,25): tỉ số viên 1 / viên 2 = 2,5; (b) cả 2 viên hệ số 1; bản cả 2 viên ×2,5 Fail, bản không viên nào ×2,5 Fail; không rút `rng` thêm (5-4) | — | vitest | High | L2 K-595 (CHANGELOG); AC-5-2 (tàng hình thật cho ×2,5, tối đa ×2,5) |
| TC-096-X-12 | 10-12, 8-6, 8-12 | `loi2.2` Nhát Sâu (`burstMul` +10 % theo US-096-10, [tạm]; Requires `loi2.1`, đủ cổng cấp); Sát Thủ cầm Song Đoản Đao; 2 hero giống hệt: chưa mở / đã mở `loi2.2`; quái Q có mục tiêu là Sát Thủ ở phía +x (f = (1, 0)) | (a) cast Nhát Sau Lưng lên Q, đo `damageMul` hiệu dụng và sát thương nhát sau lưng (b) cast Phân Thân Bóng (dạng a), đợi nổ giây 4, đo sát thương nổ và bán kính nổ (c) cast Lướt Gió và Bóng Đánh Theo, đo sát thương | (a) `damageMul` của Nhát Sau Lưng tăng đúng +0,1 (vd 1,2 → 1,3, bảng số v1.02 [TẠM]), sát thương nhát sau lưng tăng tương ứng và vẫn ×2,5 theo AC-4-4; (b) sát thương nổ và bán kính nổ Phân Thân Bóng KHÔNG đổi (bản `loi2.2` vẫn tăng Phân Thân Bóng Fail); (c) hai chiêu kia không đổi | — | vitest | Medium | N2 K-595 (CHANGELOG); số 10 % [tạm] |

## 3. Bảng truy vết AC → TC (141 / 141)

| AC | TC | AC | TC | AC | TC | AC | TC |
|---|---|---|---|---|---|---|---|
| AC-096-1-1 | TC-096-1-1 | AC-096-1-2 | TC-096-1-2 | AC-096-1-3 | TC-096-1-3 | AC-096-1-4 | TC-096-1-4 |
| AC-096-1-5 | TC-096-1-5 | AC-096-1-6 | TC-096-1-6 | AC-096-1-7 | TC-096-1-7 | AC-096-1-8 | TC-096-1-8 |
| AC-096-1-9 | TC-096-1-9 | AC-096-1-10 | TC-096-1-10 | AC-096-1-11 | TC-096-1-11 | AC-096-1-12 | TC-096-1-12 |
| FC-096-1-13 | TC-096-1-13 | AC-096-2-1 | TC-096-2-1 | AC-096-2-2 | TC-096-2-2 | AC-096-2-3 | TC-096-2-3 |
| AC-096-2-4 | TC-096-2-4 | AC-096-2-5 | TC-096-2-5 | AC-096-2-6 | TC-096-2-6 | AC-096-2-7 | TC-096-2-7 |
| AC-096-2-8 | TC-096-2-8 | AC-096-2-9 | TC-096-2-9 | AC-096-3-1 | TC-096-3-1 | AC-096-3-2 | TC-096-3-2 |
| AC-096-3-3 | TC-096-3-3 | AC-096-3-4 | TC-096-3-4 | AC-096-3-5 | TC-096-3-5 | AC-096-3-6 | TC-096-3-6 |
| AC-096-3-7 | TC-096-3-7 | AC-096-3-8 | TC-096-3-8 | AC-096-3-9 | TC-096-3-9 | FC-096-3-10 | TC-096-3-10 |
| AC-096-4-1 | TC-096-4-1 | AC-096-4-2 | TC-096-4-2 | AC-096-4-3 | TC-096-4-3 | AC-096-4-4 | TC-096-4-4 |
| AC-096-4-5 | TC-096-4-5 | AC-096-4-6 | TC-096-4-6 | AC-096-4-7 | TC-096-4-7 | AC-096-5-1 | TC-096-5-1 |
| AC-096-5-2 | TC-096-5-2 | AC-096-5-3 | TC-096-5-3 | AC-096-5-4 | TC-096-5-4 | AC-096-5-5 | TC-096-5-5 |
| AC-096-5-6 | TC-096-5-6 | AC-096-5-7 | TC-096-5-7 | AC-096-5-8 | TC-096-5-8 | AC-096-5-9 | TC-096-5-9 |
| AC-096-6-1 | TC-096-6-1 | AC-096-6-2 | TC-096-6-2 | AC-096-6-3 | TC-096-6-3 | AC-096-6-4 | TC-096-6-4 |
| AC-096-6-5 | TC-096-6-5 | AC-096-6-6 | TC-096-6-6 | AC-096-6-7 | TC-096-6-7 | AC-096-6-8 | TC-096-6-8 |
| AC-096-6-9 | TC-096-6-9 | AC-096-7-1 | TC-096-7-1 | AC-096-7-2 | TC-096-7-2 | AC-096-7-3 | TC-096-7-3 |
| AC-096-7-4 | TC-096-7-4 | AC-096-7-5 | TC-096-7-5 | AC-096-7-6 | TC-096-7-6 | AC-096-7-7 | TC-096-7-7 |
| AC-096-7-8 | TC-096-7-8 | AC-096-7-9 | TC-096-7-9 | AC-096-7-10 | TC-096-7-10 | AC-096-7-11 | TC-096-7-11 |
| FC-096-7-12 | TC-096-7-12 | AC-096-8-1 | TC-096-8-1 | AC-096-8-2 | TC-096-8-2 | AC-096-8-3 | TC-096-8-3 |
| AC-096-8-4 | TC-096-8-4 | AC-096-8-5 | TC-096-8-5 | AC-096-8-6 | TC-096-8-6 | AC-096-8-7 | TC-096-8-7 |
| AC-096-8-8 | TC-096-8-8 | AC-096-8-9 | TC-096-8-9 | AC-096-8-10 | TC-096-8-10 | AC-096-8-11 | TC-096-8-11 |
| AC-096-8-12 | TC-096-8-12 | AC-096-8-13 | TC-096-8-13 | AC-096-8-14 | TC-096-8-14 | AC-096-8-15 | TC-096-8-15 |
| AC-096-8-16 | TC-096-8-16 | FC-096-8-17 | TC-096-8-17 | AC-096-9-1 | TC-096-9-1 | AC-096-9-2 | TC-096-9-2 |
| AC-096-9-3 | TC-096-9-3 | AC-096-9-4 | TC-096-9-4 | AC-096-9-5 | TC-096-9-5 | AC-096-9-6 | TC-096-9-6 |
| AC-096-9-7 | TC-096-9-7 | AC-096-9-8 | TC-096-9-8 | FC-096-9-9 | TC-096-9-9 | AC-096-10-1 | TC-096-10-1 |
| AC-096-10-2 | TC-096-10-2 | AC-096-10-3 | TC-096-10-3 | AC-096-10-4 | TC-096-10-4 | AC-096-10-5 | TC-096-10-5 |
| AC-096-10-6 | TC-096-10-6 | AC-096-10-7 | TC-096-10-7 | AC-096-10-8 | TC-096-10-8 | AC-096-10-9 | TC-096-10-9 |
| AC-096-10-10 | TC-096-10-10 | AC-096-10-11 | TC-096-10-11 | AC-096-10-12 | TC-096-10-12 | AC-096-10-13 | TC-096-10-13 |
| AC-096-10-14 | TC-096-10-14 | AC-096-10-15 | TC-096-10-15 | AC-096-10-16 | TC-096-10-16 | AC-096-11-1 | TC-096-11-1 |
| AC-096-11-2 | TC-096-11-2 | AC-096-11-3 | TC-096-11-3 | AC-096-11-4 | TC-096-11-4 | AC-096-11-5 | TC-096-11-5 |
| AC-096-11-6 | TC-096-11-6 | AC-096-11-7 | TC-096-11-7 | AC-096-11-8 | TC-096-11-8 | AC-096-11-9 | TC-096-11-9 |
| AC-096-11-10 | TC-096-11-10 | AC-096-11-11 | TC-096-11-11 | AC-096-11-12 | TC-096-11-12 | AC-096-12-1 | TC-096-12-1 |
| AC-096-12-2 | TC-096-12-2 | AC-096-12-3 | TC-096-12-3 | AC-096-12-4 | TC-096-12-4 | AC-096-12-5 | TC-096-12-5 |
| AC-096-12-6 | TC-096-12-6 | AC-096-12-7 | TC-096-12-7 | AC-096-12-8 | TC-096-12-8 | AC-096-12-9 | TC-096-12-9 |
| FC-096-12-10 | TC-096-12-10 | AC-096-13-1 | TC-096-13-1 | AC-096-13-2 | TC-096-13-2 | AC-096-13-3 | TC-096-13-3 |
| AC-096-13-4 | TC-096-13-4 | AC-096-13-5 | TC-096-13-5 | AC-096-13-6 | TC-096-13-6 | AC-096-13-7 | TC-096-13-7 |
| AC-096-13-8 | TC-096-13-8 |

Kiểm máy (31/12): script đếm dòng `AC-096-*` / `FC-096-*` của US-096-SAT-THU v1.06 (0f231e63; v1.05 ad226173 cùng 141 mã) = 141 mã; mã có TC cùng số trong §2 = 141; thiếu 0, thừa 0; 183 mã TC (141 + 30 ô ma trận + 12 chéo), 0 trùng; ma trận 30 ô so từng dòng với `SAT-THU-SKILL-NUMBERS.md` v1.02: lệch 0 (TC-096-X-8 là TC chéo, không thay TC 1-1).

## 4. TC phụ thuộc câu mở và các điểm đã chốt

### 4.1 Đã chốt (bỏ cờ câu mở; TC viết theo PD)

| Câu | Chốt | TC | Ghi chú |
|---|---|---|---|
| Q-PO-1 | PD-639: hết tàng hình khi đủ 3 s, đòn thường, chiêu gây sát thương, nhận sát thương; Hóa Bóng / Màn Đêm không làm hết | 2-3, 2-4, 2-5 | Kết quả mong đợi giữ nguyên, Mở chỉ còn PD-639 |
| Q-PO-2 | PD-640: ẩn thẻ Sát Thủ khi không `?cls2` (3 thẻ) | 1-2, X-3 | 10-3 xem 4.3 |
| Q-PO-3 | PD-641: 0.9.6 không gán hệ quái; kiểm bằng quái thử | 6-2, 6-7, 6-9 | |
| Q-PO-4 | PD-642: không Lối riêng | (không có TC) | |
| Q-PO-5 | PD-643: 10 đồ + 3 vũ khí = 13 mẫu, rơi theo bảng có sẵn | 9-1, 9-2, 9-5 | |
| Q-PO-6 | PD-644: Màn Đêm loại khỏi pool, 5 s, không hết khi đánh | 8-10, X-5 | |
| Q-PO-7 | PD-645: mờ 50 % + viền bóng + 🌙 | 11-2, 12-1 | 12-1 còn Q-Dom-1 |
| Q-PO-8 | PD-646: đòn hiểm trong Màn Đêm chỉ khi sau lưng (> 120°) | **5-9 (TC mới)** | Biên 120° → ×1, 121° → ×2,5 |
| Q-Kane-1 | bảng số v1.02: 30 ô đủ số; `repeat` Liên Hoàn 3 × 2 ô, Chẻ Đôi 2 × 2,4 ô; Lốc Dao `pull` 160, nhịp 250 ms | 8-2, 8-5, 8-6, 8-7, 8-9, 8-11, 8-14, 30 ô ma trận | Số vẫn [TẠM], Helen đo lại ở S96-15 |
| Q-Ben-1, Q-Ben-4 | TECH v1.00 §7.3: bóng không phải thực thể; lực kéo `pull 160`, choáng 1000 / 800 / 1000 ms, tầm Nhát Sau Lưng 3 / 2 / 2,5 ô | các TC ghi mã đó | Không còn là câu mở; mã giữ ở cột Mở để truy vết. |
| Quyết định Jarvis K-566 (1) hướng nhìn quái | quái không mục tiêu giữ hướng di chuyển cuối; chưa từng di chuyển thì nhìn xuống (0, +1); cố định, không RNG | 4-1, 5-1, 5-2, 5-3, 5-9, 8-6, X-1, X-8 | Tiền điều kiện đặt `f` rõ |
| Quyết định Jarvis K-566 (2) sát thương do bóng | Sát thương do bóng của Hóa Bóng b / c tự gây ra KHÔNG làm hết tàng hình; chỉ đòn thường, chiêu gây sát thương của bé hoặc bé bị đánh mới làm hết | 2-3, 8-4, 8-14-02, 8-14-03 | Bóng Đánh Theo và nổ Phân Thân chưa có luật: đề xuất BA (4.3) |
| 3 quyết định Jarvis (thẻ 562) | (1) dữ liệu `assassin` luôn nạp, `?cls2` chỉ ẩn thẻ nghề + ghế; (2) Liên Hoàn / Chẻ Đôi kiểm theo dữ liệu bảng số v1.02; (3) bóng Phân Thân chỉ là hình, quái không chọn | 1-13, 7-9, 8-16, 9-7, 10-3 / 8-7, 8-11 / 8-12, X-5 | US v1.04 (6a7a33e6) đã khớp chữ |
| Q-Ben-3 (TECH v1.01 §8.1, G8) | Vũ khí riêng `dagger` / `shuriken` / `claw`, không dùng lại `sword` / `bow` / `hammer`; 3 nghề cũ không đổi `weapons` nên mặc 3 vũ khí mới thì `WRONG_CLASS` | 1-1, 7-1, 7-2, X-9 (7-3, 7-4 kiểm lại: theo hành vi, không đổi) | Helen đã không đồng ý với soát #11 ở v1.02; TECH §8.1 xác nhận đúng hướng đó |
| TECH v1.01 §8.2 (Bóng Đánh Theo) | nhát ở giây 2 / 4 / 6; tầm chọn 96, `radius 48`; không có quái thì bỏ nhát; đòn bóng không đòn hiểm | 8-8, 8-14-13..15, 5-1 | |
| TECH v1.01 §8.3 (nổ Phân Thân) | nổ giây 4; chỉ dạng a sát thương, b / c chỉ choáng; bán kính b 160 [TẠM] | 8-12, 8-14-25..27, X-5 | Số b [TẠM], hỏi Kane |
| TECH v1.01 §8.4 (Màn Đêm) | `veilUntil` riêng, không cộng dồn, đòn hiểm tối đa ×2,5; ẩn = `stealthUntil` hoặc `veilUntil` | 8-10, 5-2, 5-9 (d), 8-14-19..21 | |
| TECH v1.01 §8.5 (Jarvis K-566) | `Enemy.facing` (mặc định (0, +1)); đòn bóng không phá ẩn; cast Bóng Đánh Theo / Phân Thân phá ẩn, cast Hóa Bóng không | 4-1, 5-1, 2-3, X-8 | |
| TECH v1.01 §8.6 (AC-8-2) | 26 ô tầm > 0 + 4 ô không sát thương kiểm theo bảng 8.6 | 8-2, 8-14-01, 8-14-19..21 | Không còn 4 Fail dự kiến |
| Quyết định Jarvis thẻ K-251231-597 (5 điều) | (1) atlas Sát Thủ dùng lại khoá clip cũ (TECH v1.01): `dagger` → clip kiếm, `shuriken` → `_gun`, `claw` → `_hammer`; 41 clip / atlas (Dom, 76a76e34); "tàng hình mờ" là vẽ mờ 50 % lúc chạy, không phải khung riêng; (2) tầm Nhát Sau Lưng đo tới MÉP quái như đòn cận chiến khác; (3) 1-12 so khung gốc trong atlas Dom, ngưỡng 3 % [tạm]; (4) hồi chiêu hiệu dụng = dữ liệu × (1 − cdr nền 0,1); (5) luật 14: rà toàn bộ TC cùng mẫu | 1-11, 1-12, 4-3, 7-3, 7-5, 7-7, 8-1, 8-7, 8-14, 8-14-xx, 2-1, 2-6, 4-4, 4-5, 12-9, X-10..X-12 | Chi tiết ở Lịch sử v1.04 |

### 4.2 Còn mở

| Câu mở | Nội dung | TC bị ảnh hưởng | Cách xử lý |
|---|---|---|---|
| Q-Ben-2 | Số boss giảm ưu tiên | 3-6, 11-4, X-4 | Chỉ kiểm "không bỏ mục tiêu"; số so với `combat.json` |
| Q-Ben-5 | `combat.elements` đủ 5 hệ | 6-1 | Mặc định đủ 5 hệ |
| Q-Dom-1 | Kích thước dấu "?", viền, độ mờ | 3-7, 12-1, 12-3, 12-9 (1-12 đã chuyển sang so khung gốc atlas Dom) | Đo pixel theo spec Dom khi có |
| G3 · G10 · số [tạm] | Giả định BA, số trong dữ liệu | 5-5, 5-6, 1-10 và các TC ghi [tạm] | So với dữ liệu |

### 4.3 Đề xuất BA (US v1.05 đã nhận AC-4-1, AC-2-3, AC-8-2; còn lại chờ BA)

| Mã AC | Chữ hiện tại | Đề xuất |
|---|---|---|
| AC-096-4-3, bảng số | Cột "Tầm" lẫn tầm chọn (b 2 ô) với tầm ném (b 8 ô) | Tách 2 cột |
| AC-096-5-9 | Chưa nói Hóa Bóng đang chạy + trong vùng Màn Đêm đánh từ trước mặt (TECH §8.4 đã chốt: ×2,5, rồi hết `stealthUntil`, vẫn ẩn nhờ `veilUntil`) | Ghi luật chồng vào AC-5-9 |

Ngưỡng ảnh chụp ≤ 3 % [tạm] (1-12 so khung gốc atlas Dom; 12-9 chờ ảnh chuẩn HUD của Dom): QC chỉnh khi có số đo thật.

## 5. Giả định QC và tư duy phía sau

- Giả định TẠM (ghi cho QC lead soát, không hỏi Harry): (1) TC-096-8-14 là TC tổng, 30 ô ma trận là TC con của nó, đếm riêng nên tổng 183 (v1.04; 180 ở v1.03); (2) "Chờ mã" áp mọi TC vì chưa có commit nào cho `assassin`; (3) hệ số, mana, hồi chiêu lấy từ US + `SAT-THU-SKILL-NUMBERS` [TẠM], TC so với dữ liệu; (4) bench 13-5 là việc của Tester (Helen) khi có mã, ngoài phạm vi viết TC này.
- Nguồn: US-096-SAT-THU v1.05 (ad226173), TECH-SAT-THU-096 v1.01 mục 8 (563f4ad2), SAT-THU-SKILL-NUMBERS v1.02 (6a7a33e6), K565-REVIEW-TC-096 (ef82706b), PO-DECISIONS PD-639..647, mẫu TC-093-D1. Lựa chọn: mỗi AC một TC cùng số để truy vết 100 %; riêng AC-8-14 mở 30 ô vì "30 / 30 ca chạy được" cần 30 kết quả riêng; thêm 7 TC chéo cho luồng đi qua nhiều US (v1.03 +X-9; v1.04 +X-10..12 cho N1, L2, `loi2.2` đã chốt ở K-595). Vì sao: bản code sai nào vẫn qua? Ví dụ quên biên 120° vs 121° (5-3), nảy phi tiêu 2 lần (7-6), boss `target = null` (3-6), máy cũ nhận `assassin` (11-7), `stealthUntil` lọt vào golden (2-7). v1.01: 3 quyết định Jarvis đi trước chữ US v1.03 nên ghi ở 4.3 chờ BA sửa. Độ tin cậy 80 %: cao ở sim / cây (có số); thấp ở "bóng" (Q-Ben-1) và HUD (chờ spec Dom).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.04 | 2026-12-31 | Sửa theo kết quả đợt 1 K593 (Anna, 9bbf9fcc) + 5 quyết định Jarvis, thẻ K-251231-597 (Tiara): (1) 1-11 atlas dùng lại khoá clip cũ (dagger → clip kiếm, shuriken → `_gun`, claw → `_hammer`), đếm 4 trạng thái × 3 khoá × 2 giới = 24 ô, bỏ "5 trạng thái / 30 hình", thêm bước đo alpha ≈ 0,5 khi ẩn; (2) 4-3 tầm Nhát Sau Lưng đo tới MÉP quái, biên 3,0 / 3,1 (2,0 / 2,1; 2,5 / 2,6) ô theo mép, 2 giá trị `e.radius` (BUG-K593-03 là TC đặt biên theo tâm); (3) 1-12 so khung gốc atlas Dom (ngưỡng 3 % [tạm]); (4) hồi chiêu hiệu dụng = dữ liệu × (1 − cdr nền 0,1) ở 2-1 (7200), 2-6 (còn 6200), 4-4 (5400), 4-5 (3600), 8-7, 8-14 và 30 ô ma trận (8-1, 8-2 giữ số dữ liệu); (5) luật 14 rà 180 TC theo 4 mẫu, sửa thêm cùng mẫu: tầm tâm-tâm ở 7-3 → mép, ghi cách đo ở 7-5 / 7-7 / 8-14-14, 12-9 "mẫu Dom" → ảnh chuẩn HUD của Dom (chưa có thì TBD "Cần Dom"), 4.2 / 4.3 Q-Dom-1; không đổi: 8-8 (đã đo mép), 8-9 (bán kính quái + 16), tên clip `sword` / `bow` / `hammer` ở 1-1, 7-2, X-9 (đúng, là danh sách cấm). +3 TC chéo X-10 (N1: cdr / manaRegen nút cây đường thật cộng 1 lần), X-11 (L2: Phi Tiêu ẩn chỉ viên đầu ×2,5), X-12 (`loi2.2` tăng Nhát Sau Lưng, không tăng Phân Thân Bóng) → 183 TC (141 + 30 + 12), High 120 / Medium 61 / Low 2, truy vết 141 / 141 không đổi; nguồn US v1.06 (0f231e63, AC không đổi). Chờ QC lead duyệt | (QC) Tiara (QT-3) |
| v1.03 | 2026-12-31 | Đồng bộ US v1.05 (ad226173) + TECH v1.01 mục 8 (563f4ad2), thẻ K-251231-572: 11 AC đổi: 1-1 (`weapons` assassin), 2-3 (ẩn mất khi bé ra đòn / cast / bị đánh; đòn bóng không phá), 4-1 và 5-1 (`Enemy.facing`, mặc định (0, +1); đòn bóng không đòn hiểm), 5-2 (tối đa ×2,5, ca c không ×6,25), 7-1 / 7-2 (3 loại `dagger` / `shuriken` / `claw`, `WRONG_CLASS`), 8-2 (26 ô tầm > 0 + 4 ô theo bảng 8.6), 8-8 (96, `radius 48`, giây 2 / 4 / 6, bỏ nhát), 8-10 (`veilUntil` riêng), 8-12 (nổ giây 4, chỉ a sát thương, b 160 [TẠM]); G8, Q-Ben-3 đóng; kiểm lại 7-3 / 7-4: chỉ đổi cột Mở, hành vi không đổi (7-1 phải sửa, khác lời Celine); ma trận 14-01, 13..15, 19..21, 25..27 ghi thêm số TECH, số bảng số v1.02 giữ nguyên (30/30 khớp); +TC-096-X-9 khoá vũ khí 3 nghề cũ × 3 loại mới (9 cặp `WRONG_CLASS`) → 180 TC, truy vết 141/141; 4.1 / 4.2 / 4.3 cập nhật | (QC) Helen (QT-1) |
| v1.02 | 2026-12-31 | Sửa 16 lỗi soát K565 (Tiara): #1 hướng nhìn quái `f` (Jarvis K-566) đặt rõ ở 4-1, 5-1, 5-2, 5-3, 5-9, 8-6, X-1 + TC chéo mới X-8 (179 TC); #2 sát thương do bóng không làm hết tàng hình: 2-3, 8-4, 8-14-02, 8-14-03; #3 ma trận: định nghĩa "có hiệu ứng" + số nhát / bán kính / sát thương tổng là tiêu chí Pass; #4 8-2 tầm "—" 4 ô; #5 4-3 biên 3 dạng; #6 8-10 trúng đòn / 250 ms / boss, 5-9 (d); #7 6-7 hook quái thử; #8 3 biến thể máy cũ + bundle v0.9.5 thật (11-5, X-2, 1-9); #9 `sdu` (8-8); #10 9-5 N và seed; #11 đồng bộ US v1.04 + bảng số v1.02, 4.2 / 4.3 viết lại; #12 4 mép `sa`; #13 1-2 ngưỡng; #14 7-3, 8-9; #15 10-2; #16 13-5, 6-6. Không đồng ý: #11 chỉ ở điểm Q-Ben-3 (TECH chưa trả lời, giữ mở); thẻ K-251231-566 | (QC) Helen (QT-1) |
| v1.01 | 2026-12-31 | Đồng bộ US v1.03: bỏ cờ câu mở đã chốt (Q-PO-1..8, Q-Kane-1 → PD-639..646, Kane v1.01); +TC-096-5-9 (AC-5-9, PD-646) → 141 AC / 178 TC, truy vết 141/141; AC-1-7/1-8/1-9 theo `SAVE_VERSION` 4 + migrate 3→4; 3 quyết định Jarvis (dữ liệu luôn nạp, Liên Hoàn / Chẻ Đôi theo dữ liệu, bóng Phân Thân chỉ là hình); 30 ô ma trận cập nhật theo bảng số v1.01 (6 ô đổi: Chẻ Đôi, Lốc Dao, Liên Hoàn); mục 4 chia 4.1 / 4.2 / 4.3; thẻ K-251231-562 | (QC) Helen (QT-1) |
| v1.00 | 2026-12-31 | Bản đầu: 177 TC (140 TC 1-1, 30 TC ma trận ô chiêu, 7 TC chéo), truy vết AC → TC 140 / 140, 15 câu mở đánh dấu; thẻ K-251231-554 (S96-06) | (QC) Helen (QT-1) |
