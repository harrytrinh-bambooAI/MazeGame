# TC · 0.9.7 Giáp Cỗ Máy + mở T4 · 10 US, 82 AC
Phiên bản: v1.00 · 2026-12-31 · (QC) June (QT-4) · thẻ K-251231-658 (S97-11) · Chờ QC lead duyệt (không tự duyệt TC mình viết). Không sửa US / AC / SPEC / code / test. Chưa chạy TC (chưa có mã Giáp).

Nguồn (đọc 31/12/2026, bản mới nhất): `Docs/product/US-097-GIAP-T4.md` v1.00 (Mia, nhánh `origin/docs/us-093`, commit 56271197; 82 mã `AC-097G-*`) · `Docs/product/SPRINT-097.md` v1.00 (thẻ S97-07, S97-11, S97-19, S97-20, S97-23) · `Docs/product/PO-DECISIONS.md` PD-499, 500, 516, 525, 532, 660..665 · `Docs/product/BOSS-DIFFICULTY.md` v1.01 · mẫu format: `Docs/qa/TC-096-SAT-THU.md` v1.07 trên `docs/tc-093`.

Quy ước: khổ **A** = 667×375, **B** = 932×430, **C** = 812×375 sa21 (`sa: { t: 0, r: 47, b: 21, l: 47 }`), "—" = không có giao diện (sim / dữ liệu / lệnh). Luật cứng (CLAUDE.md): không cuộn dọc, nút ≥ 44 px, icon trước chữ, `--sa-*`, giảm chuyển động, không PvP / chat chữ / hộp may rủi / streak, không chữ "giết". Loại: **vitest** (gồm lệnh máy, script quét), **e2e** (Playwright), **tay** (người soát: PO, Ben, bench Tester, báo cáo đo của Helen). Ưu tiên: **High** = luật cứng, golden, save, an toàn trẻ em, co-op, cổng bật T4, cơ chế lõi (trần, vỡ giáp, đường boss); **Medium** = chức năng thường, hiển thị; **Low** = không dùng ở tệp này. Cột "Mở": mã câu mở của US mục 5 (Q-Ben-G1..G5, Q-Heather-G1, Q-Helen-G1), giả định G1..G9 hoặc số PD-664 / PD-665 mà TC phụ thuộc; viết theo mặc định TẠM của US và đánh dấu **[TẠM-…]**; số [TẠM] nằm trong dữ liệu, TC so với dữ liệu / công thức, chỉ cứng số đã có trong PLAN / PD (4 % boss, 10 % tinh anh, hệ số mức 1 / 0,75 / 0,5, `breakMul` 3, choáng 1000 ms, hồi 8000 / 5000 ms). Số ví dụ (M = 10 000, 12 345, 2 500, 999) là `maxHp` ÉP TAY để tính được tay `floor(M × pct × diff)`; ca biên M = 10 000 `hard` = 300 để bắt lỗi làm tròn số thực.

**Cặp `t4Live` (luật cứng PD-662):** một cờ `talents.t4Live` duy nhất. TC cặp P-1 (`t4Live = false`: giống `v0.9.6` từng bit, golden 35/35, bitparity 3/3, cỗ máy không đánh boss, tinh anh không trần, T4 khoá) và P-2 (`t4Live = true`: chỉ phần `engine: true` lên boss / tinh anh đổi, golden vẫn 35/35). 7-1, 7-2, 10-1 chạy golden ở cả hai trạng thái. **Trần thời gian (bài học K-644):** mọi TC chạy lâu (đánh dấu ⏱ ở cột Mở, ghi rõ ở bước) đặt trần ≥ 900 s; chạm trần chỉ là TBD kèm tải máy, không phải Fail. Mọi TC đều ở trạng thái **TBD (Chờ mã S97-19 / S97-20 / S97-23; PIC Tester sau khi có mã)**; không tạo tải giả để chạy.

## 1. Master: số TC và phân loại

| US | Nội dung | AC | TC 1-1 | High | Medium | Low | Có [TẠM] | vitest | e2e | tay |
|---|---|---|---|---|---|---|---|---|---|---|
| US-097G-1 | Trần cỗ máy | 10 | 10 | 10 | 0 | 0 | 7 | 10 | 0 | 0 |
| US-097G-2 | Vỡ giáp | 10 | 10 | 8 | 2 | 0 | 6 | 9 | 1 | 0 |
| US-097G-3 | Cỗ máy đánh boss | 6 | 6 | 6 | 0 | 0 | 1 | 6 | 0 | 0 |
| US-097G-4 | Thẻ map khó | 6 | 6 | 5 | 1 | 0 | 4 | 5 | 1 | 0 |
| US-097G-5 | Mở T4 | 10 | 10 | 9 | 1 | 0 | 0 | 7 | 3 | 0 |
| US-097G-6 | Chiêu lớn T4 | 8 | 8 | 6 | 2 | 0 | 1 | 5 | 3 | 0 |
| US-097G-7 | Nghề cũ, Sát Thủ, Dược Sĩ | 8 | 8 | 7 | 1 | 0 | 0 | 5 | 3 | 0 |
| US-097G-8 | Cổng đo T4 | 9 | 9 | 8 | 1 | 0 | 2 | 4 | 1 | 4 |
| US-097G-9 | Chơi chung | 7 | 7 | 6 | 1 | 0 | 2 | 6 | 1 | 0 |
| US-097G-10 | Điều kiện chung | 8 | 8 | 6 | 2 | 0 | 0 | 5 | 1 | 2 |
| X / P | TC cặp `t4Live` (P-1..P-3) và TC chéo (X-1..X-5), §2.2 | 0 | 8 | 8 | 0 | 0 | 2 | 4 | 3 | 1 |
| **Tổng** | | **82** | **90** | **79** | **11** | **0** | | | | |

Truy vết AC → TC = **82 / 82 (100 %)**, mỗi dòng AC có đúng 1 TC cùng số (mục 3). Tổng **90 TC** = 82 TC 1-1 + 3 TC cặp `t4Live` (P-1..P-3) + 5 TC chéo (X-1..X-5). Số TC có cờ [TẠM] ở cột Mở: **24**; số TC chạy lâu cần trần ≥ 900 s (⏱): **23**.

### 1.1 Phủ chiều kiểm yêu cầu → TC chính

| Chiều kiểm | TC chính |
|---|---|
| Trần cỗ máy boss / tinh anh, cửa sổ giây, n = 1 = n ≥ 2 | 1-1…1-10, 4-1…4-5, 9-1, 9-3 |
| Vỡ giáp (thanh dư, ngưỡng, choáng, hồi, dọn id) | 2-1…2-10, X-4 |
| Cỗ máy đánh boss, PD-525 giữ khi tắt, `kitDmgMul`, giáp tự bọc | 3-1…3-6, 1-6, X-4 |
| Mở T4 (giá, cấp 40 / 35 + ⭐4, Thử Lòng, ngân sách 8, save cũ, UI) | 5-1…5-10, X-2 |
| Chiêu lớn T4, Kho chiêu, clip, màu, hạt | 6-1…6-8, X-5 |
| `t4Live = false` giống v0.9.6 từng bit; golden 35/35 + bitparity 3/3 | P-1, P-3, 7-1, 7-3, 7-4, 10-1, 10-3, 3-1, 3-4 |
| `t4Live = true`: chỉ `engine: true` đổi; golden vẫn 35/35 | P-2, 7-2, 1-5, 1-6, 10-1 |
| Sát Thủ, Dược Sĩ không T4 và không đổi | 7-5…7-8 |
| Co-op (host tính, gói gộp, máy cũ, 0 sát thương lên bé) | 9-1…9-7, X-1, X-5 |
| Save cũ 0.9.6 | 4-4, 5-6, 5-7, X-2 |
| Cổng đo bật T4 (PD-660, PD-665, PD-661) | 8-1…8-9, X-3 |
| Không cuộn dọc, nút ≥ 44 px, icon trước chữ, không "giết" | 2-7, 4-6, 5-8, 5-9, 5-10, 6-8, 10-5, 10-6 |
| Tất định, không `Math.random` / `Date.now`, phân lớp | 1-10, 2-9, 10-2, P-3 |

### 1.2 Chia lô cho Tester (đề xuất; Jarvis giao khi có mã)

| Lô | Nội dung | Điều kiện chạy |
|---|---|---|
| L1 sim (vitest) | US-1, 2, 3, 4, 9 (vitest), 7-3, 7-4, P-1, P-2, P-3, 10-2, 10-3 | Sau S97-19 (trần, vỡ giáp, đường boss) |
| L2 mở T4 + Kho chiêu | US-5, 6 (vitest), 7-8, X-2 | Sau S97-20 (có thể chạy sớm bằng `t4Live: true` trong test) |
| L3 giao diện + co-op (e2e) | 2-6, 4-6, 5-8, 5-9, 5-10, 6-1, 6-5, 6-6, 7-5, 7-6, 9-6, 10-5, X-1, X-4, X-5 | Sau S97-04 / 05 / 06 / 22 (hình thật) |
| L4 golden + cổng | 7-1, 7-2, 10-1, 10-4, 10-7, 10-8 | Sau mỗi thẻ code và trước tag |
| L5 cổng đo | US-8 (8-1…8-9), X-3 | Lượt giữa Pha B và lượt cuối; quyết định `t4Live` chỉ sau lượt cuối (S97-23, Helen) |

## 2. Test case theo US

### US-097G-1 · Trần sát thương cỗ máy lên boss và tinh anh (10 AC → 10 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097G-1-1 | AC-097G-1-1 | `release/0.9.7` có thẻ S97-19; `combat.json` thật | 1) Parse `combat.json` bằng zod. 2) Đọc khoá `engineArmor`. 3) Bảng 8 ca xấu: bỏ lần lượt từng khoá; `capPctBoss = 0`; `capPctBoss = 1,5`; `diff.hard = 0`; `diff.very_hard = -0,5`; `stunMs = 1,5`; `breakCdMs = -1`; một giá trị `NaN` | Bản thật: có đủ `capPctBoss`, `capPctElite`, `diff.medium` / `diff.hard` / `diff.very_hard`, `breakMul`, `stunMs`, `breakCdMs` (boss / tinh anh); `capPct*` và `diff.*` ∈ (0, 1]; `stunMs`, `breakCdMs` số nguyên ≥ 0; 0 `NaN` / âm. 8/8 ca xấu: nạp LỖI rõ tên khoá thiếu / sai, không rơi về mặc định ngầm (không có giá trị mặc định trong mã). Tên khoá TẠM theo Ben | — | vitest | High | [TẠM-Q-Ben-G3]; PD-664 |
| TC-097G-1-2 | AC-097G-1-2 | `t4Live = true`, mức `medium`; 5 boss thật (mỗi vùng 1, lấy id từ dữ liệu, ghi id trong kết quả); thêm 2 `maxHp` ép tay M = 10 000 và M = 12 345 | Mỗi M: dựng boss, cho cỗ máy cố gây `10 × floor(M × 0,04)` trong MỘT cửa sổ giây (tick 0..59), đọc tổng máu boss bị trừ bởi `engine: true` | Tổng trừ = `floor(M × 0,04)` đúng, sai số 0: M = 10 000 → 400; M = 12 345 → 493 (493,8 cắt xuống); 5/5 boss thật khớp công thức. Không làm tròn lên, không vượt 1 đơn vị | — | vitest | High | [TẠM-PD-664] |
| TC-097G-1-3 | AC-097G-1-3 | `t4Live = true`; tinh anh `role: elite` thật; ép M = 2 500 và M = 999 | Như 1-2 nhưng mục tiêu là tinh anh, cố gây `10 × cap` | Tổng trừ = `floor(M × 0,10)`: M = 2 500 → 250; M = 999 → 99 (99,9 cắt xuống); ≥ 1 tinh anh thật khớp | — | vitest | High | [TẠM-PD-664] |
| TC-097G-1-4 | AC-097G-1-4 | `t4Live = true`; boss M = 10 000, mức `medium` (cap = 400) | 1) Cỗ máy ngập sát thương suốt tick 0..59, đọc máu trừ. 2) Tiếp tick 60..119. 3) Chạy tiếp tới 10 giây, cộng. 4) Ca biên: ngập tick 59 và tick 60 (giáp ranh cửa sổ) Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Giây 1 trừ 400, giây 2 trừ 400 (không mang dư của giây 1, không thưởng bù); 10 giây liên tục tổng = 4 000 = `10 × cap`; tick 59 tính cửa sổ 1, tick 60 tính cửa sổ 2 (`floor(tick / 60)`, không trượt) | — | vitest | High | [TẠM-G3] ⏱900 s |
| TC-097G-1-5 | AC-097G-1-5 | Cùng seed, cùng chuỗi đòn; quái thường (không boss, không `role: elite`) ở 5 vùng; cặp `t4Live` tắt / bật | Cỗ máy 6 Lối đánh quái thường ở mức ngập (vượt `cap` cả 10 lần); ghi từng số `hitEnemy` hai lần chạy Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Chuỗi số `hitEnemy` lên quái thường GIỐNG HỆT từng đơn vị giữa tắt và bật; 0 chỗ bị chặn; bản tắt khớp `v0.9.6` cùng seed | — | vitest | High | ⏱900 s |
| TC-097G-1-6 | AC-097G-1-6 | Cặp `t4Live` tắt / bật, cùng seed; boss và tinh anh; bé có đủ 5 nguồn: đòn thường, chiêu kho, chiêu lớn T4 bấm tay, đạn, pet | Cho từng nguồn đánh boss và tinh anh, ghi số sát thương từng đòn (nguồn không `engine: true`) Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Mọi nguồn không `engine: true`: số từng đơn vị bằng giữa tắt và bật; không nguồn nào bị trần; chỉ dòng `engine: true` được đổi. Cho boss ở bản tắt, các dòng `engine: true` = 0 (PD-525) | — | vitest | High | G7 ⏱900 s |
| TC-097G-1-7 | AC-097G-1-7 | `t4Live = true`; boss M = 10 000, cap = 400 đã đầy ở tick 10; đếm sự kiện `bossHit`, số nổi, spy `hitEnemy` / `takeHit` | Từ tick 11..59 cỗ máy gây thêm 5 000 sát thương | 0 lần gọi `hitEnemy` / `takeHit` cho phần thừa; 0 số nổi "0"; 0 sự kiện `bossHit` mới sau tick 10; thanh dư tăng đúng 5 000 (phần chặn vào thanh dư theo US-097G-2). Giây sau trần mở lại | — | vitest | High | [TẠM-G4] |
| TC-097G-1-8 | AC-097G-1-8 | `t4Live = true`; cùng seed, cùng chuỗi đòn, cùng boss; ván n = 1 và ván n = 2 (cùng M thực sau `partyScale`, ép M bằng nhau để so) | Cỗ máy ngập, đọc `cap` và số trừ mỗi giây; đọc mã tìm nhánh `n === 1` | Trần n = 1 = trần n = 2 cùng M (cùng công thức `%` × `maxHp`); không có nhánh "một mình thì miễn trần" (grep `n === 1` / `soloOnly` trong code Giáp = 0) | — | vitest | High | [TẠM-G2] |
| TC-097G-1-9 | AC-097G-1-9 | `t4Live = true`; bảng 3 mức (`medium` / `hard` / `very_hard`) × n = 1, 3, máu đã nhân `bossHp`, `partyScale`, mức; boss thật vùng 3 | Mỗi dòng: đọc `maxHp` thực (số trên thanh máu), tính cap kỳ vọng, cho cỗ máy ngập 1 giây. Ca biên số nguyên: M = 10 000, `hard` → 300; `very_hard` → 200 | ≥ 6 dòng đều có trừ = `floor(maxHp thực × pct × diff)`; M = 10 000 `hard` = 300 (không 299 vì sai số số thực), `very_hard` = 200; M = 12 345 `hard` = 370 | — | vitest | High | [TẠM-G2]; PD-664 |
| TC-097G-1-10 | AC-097G-1-10 | Cùng seed, cùng chuỗi đòn; `t4Live = true`; ván n = 3, boss mức `hard`, 60 giây | 1) Chạy hai lần, băm trạng thái cuối. 2) `grep -rnE 'Math\.random\|Date\.now' src/sim`. 3) Spy `rng` khi chạy code Giáp. Trần thời gian của lệnh ≥ 900 s | Hai băm bằng nhau; grep = 0 dòng; Giáp rút `rng` 0 lần (đếm lời gọi `rng` bản tắt = bản bật ở cùng chuỗi đòn) | — | vitest | High | ⏱900 s |

### US-097G-2 · Phần dư thành vỡ giáp (10 AC → 10 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097G-2-1 | AC-097G-2-1 | `t4Live = true`; boss M = 10 000 mức `medium` (cap 400); thanh dư = 0 | Bảng 8 dòng, mỗi dòng một đòn engine gây `d`, còn `r` trần: (d 100, r 400); (d 400, r 400); (d 401, r 400); (d 1 000, r 400); (d 500, r 0); (d 1, r 0); (d 399, r 1); (d 0, r 400) | Trừ máu = `min(d, r)`; thanh dư += `max(d − r, 0)`: 0 / 0 / 1 / 600 / 500 / 1 / 398 / 0; đủ 8/8 dòng, không âm | — | vitest | High |   |
| TC-097G-2-2 | AC-097G-2-2 | `t4Live = true`; boss M = 10 000, `medium`: ngưỡng = `3 × floor(10 000 × 0,04)` = 1 200 | 1) Nạp dư tới 1 199. 2) Nạp thêm 1 (= 1 200). 3) Lặp với ngưỡng boss M = 12 345 (3 × 493 = 1 479): dư 1 478 rồi 1 479 | Ở 1 199: 0 sự kiện `armorBreak`; ở 1 200: đúng 1 sự kiện và thanh = 0. M = 12 345: 1 478 không vỡ, 1 479 vỡ (không vỡ khi thiếu 1 đơn vị) | — | vitest | High | [TẠM-G5]; PD-664 |
| TC-097G-2-3 | AC-097G-2-3 | `t4Live = true`; tinh anh M = 2 500: ngưỡng = `3 × 250` = 750 | Nạp dư tới 749, rồi +1 | 749: 0 vỡ; 750: đúng 1 `armorBreak`, thanh về 0 | — | vitest | High | [TẠM-G5] |
| TC-097G-2-4 | AC-097G-2-4 | Boss (và tinh anh) vừa `armorBreak`; `stunMs` = 1000 ms (60 tick) | Đếm tick mục tiêu: vị trí đổi? có ra đòn / chiêu? Đọc mã tìm cơ chế choáng; kiểm với tinh anh và boss | Đúng 60 tick: 0 di chuyển, 0 ra đòn; tick thứ 61 chạy lại bình thường. Choáng đi qua cơ chế sẵn có (tinh anh `freezeUntil`; boss theo đường choáng sẵn có), 0 trường / hàm choáng mới (review Ben). Nếu Ben báo boss không có đường choáng sẵn: TBD chờ Mia đề xuất lại, không tự cắt | — | vitest | High | [TẠM-Q-Ben-G1] |
| TC-097G-2-5 | AC-097G-2-5 | `t4Live = true`; boss `medium`, cỗ máy ngập suốt 60 giây (3 600 tick); ghi thời điểm từng `armorBreak`. Trần thời gian ≥ 900 s | Chạy 1 ván; đếm `armorBreak`, tổng thời gian choáng, thanh dư trong mỗi `breakCdMs` (8 000 ms) Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | ≤ 8 lần vỡ giáp (`ceil(60 000 / 8 000)`); tổng choáng ≤ 8 000 ms (≤ 1/7 thời gian); trong 8 000 ms sau mỗi vỡ thanh dư KHÔNG tăng (tiếp tục = 0). Lặp với tinh anh (`breakCdMs` 5 000): ≤ 12 lần | — | vitest | High | [TẠM-G5]; PD-664 ⏱900 s |
| TC-097G-2-6 | AC-097G-2-6 | `t4Live = true`; boss vừa `armorBreak`, ván 1 bé và ván 3 bé; ghi sát thương nhận bởi mục tiêu và bé; spy `onHit` cỗ máy | Quan sát hình nổ + chớp; đếm sát thương sau `armorBreak`; chụp hình nổ | Có hình nổ lớn (clip `shockwave` atlas `fx_enemies` + chớp màu hệ; không vẽ mới) và choáng; 0 sát thương thêm lên mục tiêu; 0 sát thương lên bé; 0 lần `onHit` cỗ máy do `armorBreak` | A, B | e2e | High | [TẠM-Q-Heather-G1] |
| TC-097G-2-7 | AC-097G-2-7 | Chuỗi mới: nhãn "Vỡ giáp", mô tả, `aria-label` | Quét chuỗi bằng regex `/giết/i`; đo chỉ số node icon so với node chữ; đếm từ | 0 khớp "giết"; icon 🛡💥 đứng TRƯỚC chữ trong DOM; mỗi chuỗi ≤ 3 từ | — | vitest | High |   |
| TC-097G-2-8 | AC-097G-2-8 | `t4Live = true`; boss có thanh dư 600; sau đó boss ngất / rời ván | Xoá mục tiêu; mở ván kế; đọc map thanh dư; lặp 20 ván liên tiếp, đo số khoá map | Thanh dư của id mục tiêu bị xoá; ván kế bắt đầu 0; map không giữ id chết (số khoá sau 20 ván = số mục tiêu đang sống, không tăng) | — | vitest | Medium | [TẠM-G5] |
| TC-097G-2-9 | AC-097G-2-9 | Cùng seed, cùng chuỗi đòn; `t4Live = true` | Chạy 2 lần, so danh sách (số lần vỡ giáp, tick từng lần) | Bằng nhau từng giá trị (số lần và tick) | — | vitest | High |   |
| TC-097G-2-10 | AC-097G-2-10 | Ván 3 bé, boss, cỗ máy tối đa, 60 giây; Chromium; máy thấp. Trần thời gian ≥ 900 s | Đếm hạt hình vỡ giáp mỗi khung; bench fps ≥ 60 giây (Tester) Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Hình vỡ giáp tuân trần 60 hạt (AC-091-13-1) ở mọi khung; fps ≥ 30 ở bench. Chưa có máy thật: ghi TBD + PIC Tester, KHÔNG báo Đạt | A | vitest | Medium | bench máy thấp TBD (PIC Tester) ⏱900 s |

### US-097G-3 · Cỗ máy đánh được boss (xử lý PD-525) (6 AC → 6 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097G-3-1 | AC-097G-3-1 | `t4Live = false`; 6 Lối; bản `release/0.9.7` đã build; so với probe `helen/boss91.probe.test.ts` (kiểu PD-525). Trần thời gian ≥ 900 s | Chạy probe cho 6 Lối: bật / tắt Lối, trận boss vùng 1..5; ghi `bossDmgOn`, `bossDmgOff`, thời gian hạ boss, `engRun` Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | `bossDmgOn = bossDmgOff` từng đơn vị; thời gian hạ boss bật / tắt chênh ≤ 0,1 s; `engRun = 0` ở mọi Lối trong trận boss (PD-525 giữ nguyên) | — | vitest | High | PD-525; PD-662 ⏱900 s |
| TC-097G-3-2 | AC-097G-3-2 | `t4Live = true`; bé có Lối ≥ T1 (6 Lối); trận boss | Đánh boss; đọc `engRun` và sát thương `engine: true` mỗi giây | `engRun > 0` ở 6/6 Lối; mỗi giây sát thương cỗ máy lên boss ≤ `cap` (như 1-2); không giây nào vượt | — | vitest | High | PD-662 |
| TC-097G-3-3 | AC-097G-3-3 | `t4Live = true`; bật bộ đồ có `kitDmgMul` ≠ 1 qua đường thật `characterGear → applyGear → applyKit`; boss thật | Đo hệ số trên từng đường `takeHit` lên boss: đòn thường, chiêu kho, đạn, slam, dash, slow_zone, chiêu lớn bấm tay, `engine: true`, pet (`noKit`) | `kitDmgMul` nhân ĐÚNG 1 lần mỗi đường (không 0, không 2); đường `engine: true` KHÔNG nhân `kitDmgMul` (khớp `world.ts:1838`); pet không thừa hưởng. Ghi bảng 9 đường × hệ số | — | vitest | High | K-624 |
| TC-097G-3-4 | AC-097G-3-4 | `t4Live = false`; mã `release/0.9.7` và tag `v0.9.6` | 1) Spy mọi hàm Giáp khi chạy bộ trận boss (0 lần gọi). 2) `git diff v0.9.6 -- src/sim/boss`, đọc từng khối thay đổi. 3) Chạy cặp so v0.9.6 | 0 lời gọi Giáp; mọi khối diff ngoài `src/sim/boss` nằm sau nhánh `if (t4Live)` (0 dòng đổi hành vi khi tắt); cặp so khớp từng bit. Ben review ký | — | vitest | High | PD-662 |
| TC-097G-3-5 | AC-097G-3-5 | `t4Live = true`; boss đang giáp tự bọc (`armorMs` / `armorCdMs` có sẵn); bảng 4 ca (ngoài / trong giáp × dư thấp / cao) | Cỗ máy đánh boss khi giáp tự bọc chạy; đọc số trừ máu và thanh dư | Hành vi giáp tự bọc KHÔNG đổi so với v0.9.6; số trừ = kết quả sau giáp tự bọc rồi mới trần; thanh dư tính theo phần sát thương ĐẾN (không phải phần còn lại sau giáp tự bọc). Thứ tự khác với đề xuất: ghi Remark chờ Ben | — | vitest | High | [TẠM-Q-Ben-G4] |
| TC-097G-3-6 | AC-097G-3-6 | Cặp `t4Live` tắt / bật; tinh anh `role: elite`; cùng seed | Cỗ máy đánh tinh anh: ghi số, so tắt với bật | Tắt: số từng đơn vị = v0.9.6; bật: cỗ máy vẫn đánh được tinh anh như hiện nay, chỉ THÊM trần (khớp 1-3) | — | vitest | High | PD-525 |

### US-097G-4 · Thẻ map khó thêm giáp dày hơn (6 AC → 6 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097G-4-1 | AC-097G-4-1 | `combat.json` thật | Đọc `engineArmor.diff` | Đúng `medium` 1, `hard` 0,75, `very_hard` 0,5; `medium` = 1 (Dễ giống US-097G-1); thứ tự không tăng (1 ≥ 0,75 ≥ 0,5) | — | vitest | High | [TẠM-PD-664] |
| TC-097G-4-2 | AC-097G-4-2 | `t4Live = true`; boss M = 10 000 và M = 12 345 | Cỗ máy ngập 1 giây ở `hard`, rồi `very_hard` | M = 10 000: `hard` 300, `very_hard` 200; M = 12 345: `hard` `floor(12 345 × 0,04 × 0,75)` = 370, `very_hard` 246 | — | vitest | High | [TẠM-PD-664] |
| TC-097G-4-3 | AC-097G-4-3 | `t4Live = true`; tinh anh cùng map ở `very_hard`; M = 2 500 và M = 999 | Như 4-2 cho tinh anh | M = 2 500: 125 (`floor(2 500 × 0,10 × 0,5)`); M = 999: 49 (49,95 cắt xuống) | — | vitest | High | [TẠM-PD-664] |
| TC-097G-4-4 | AC-097G-4-4 | `t4Live = true`; bộ chọn mức boss (`questDifficulty`); bản lưu cũ không có khoá mức | 1) Ván 1 ở `very_hard`, ván 2 đổi `medium`: đọc cap. 2) Mở bản lưu cũ (v0.9.6), vào trận boss | Cap theo mức của VÁN ĐANG CHẠY, không lẫn giữa ván (ván 2 = 400 với M = 10 000); bản lưu cũ không khoá mức → `medium` | — | vitest | High |   |
| TC-097G-4-5 | AC-097G-4-5 | `t4Live = true`; bé chọn `very_hard`; vùng cuối nơi `bossDiffFor` trả `hard`; trận Rồng Nhật Thực | Vào trận; đọc mức thực chạy và cap | Cap dùng mức THỰC CHẠY `hard` (0,75 → 300 với M = 10 000), không dùng `very_hard` (200) | — | vitest | High |   |
| TC-097G-4-6 | AC-097G-4-6 | Màn chọn mức có sẵn; `t4Live` tắt và bật | Mở ở 667×375 và 932×430; đo `scrollHeight`, đếm nút, đo nút; chụp, so mẫu 0.9.6 | Bố cục không đổi: cùng số nút, 0 nút mới; không cuộn dọc; mọi nút ≥ 44 px; ảnh lệch ≤ 3 % điểm ảnh [tạm, QC chỉnh] | A, B | e2e | Medium | [tạm] ngưỡng ảnh 3 % |

### US-097G-5 · Mở T4 (10 AC → 10 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097G-5-1 | AC-097G-5-1 | `t4Live = true`; 6 Lối | Đọc giá từng tầng; tính tổng Lối và ngân sách; `talentSpend` bảng | T0 = 0, T1 = T2 = T3 = 1, T4 = 3 (6 Lối đều khớp); tổng 1 Lối = 6; ngân sách = 8 | — | vitest | High | PD-516 |
| TC-097G-5-2 | AC-097G-5-2 | `t4Live = true`; bé cấp 40, có T1..T3 cùng Lối, đã xong Thử Lòng (`TL-<nghề>-40`), có ≥ 3 điểm; chạy cho 3 nghề cũ | Mua T4 | Mua được; điểm còn lại giảm đúng 3; `talentMaxTier = 4`; 3/3 nghề (6 Lối) đều qua | — | vitest | High |   |
| TC-097G-5-3 | AC-097G-5-3 | `t4Live = true`; bảng 6 ca: (cấp 35, ⭐ 4, xong Thử Lòng); (cấp 34, ⭐ 4); (cấp 35, ⭐ 3); (cấp 35, ⭐ 4, CHƯA xong Thử Lòng); (cấp 40, ⭐ 0, xong Thử Lòng); (cấp 39, ⭐ 4, xong) | Mua T4 ở từng ca | Mua được: ca 1, ca 5, ca 6; từ chối: ca 2 (cấp 34), ca 3 (⭐ 3), ca 4 (thiếu Thử Lòng); từ chối đúng lý do hiện cho bé | — | vitest | High | `earlyT4Stars` = 4 |
| TC-097G-5-4 | AC-097G-5-4 | `t4Live = true`; bé đủ cấp, đủ điểm, đã xong Thử Lòng; 3 ca: thiếu T1; thiếu T2; thiếu T3 (cùng Lối) | Mua T4 | Cả 3 ca từ chối: cần tầng trước cùng Lối; điểm không đổi; ca có T1..T3 ở Lối KHÁC vẫn từ chối | — | vitest | High |   |
| TC-097G-5-5 | AC-097G-5-5 | `t4Live = true`; ca A: Lối A đủ T1..T4 (6 điểm); ca B: rải T1..T3 hai Lối (6 điểm) | Ca A: mua T1, T2 Lối B rồi T3 Lối B. Ca B: mua T4 | Ca A: T1, T2 mua được (6 + 2 = 8), T3 từ chối (9 > 8). Ca B: T4 từ chối (6 + 3 = 9 > 8). `talentSpend` không bao giờ > 8 | — | vitest | High |   |
| TC-097G-5-6 | AC-097G-5-6 | `t4Live = true`; bản lưu 0.9.6: 2 Lối × T1..T3 (6 điểm), còn 2 điểm chưa tiêu | 1) Mở bằng 0.9.7, đọc điểm. 2) Mua T4 Lối A. 3) Tẩy ở Làng (luật có sẵn) rồi mua lại | Còn nguyên 2 điểm chưa tiêu; mua T4 từ chối vì chỉ còn 2 (< 3); sau Tẩy hoàn điểm đủ thì mua được; tổng điểm không mất, không âm | — | vitest | High | PD-532 |
| TC-097G-5-7 | AC-097G-5-7 | Bản lưu đã có cờ T4 (từ playtest cũ) | 1) `t4Live = false`: mở save, đọc `talentMaxTier`. 2) Đổi `true`, mở lại. 3) Đổi `false`, mở lại, đọc cờ trong save | Tắt: Lối kẹp ≤ T3 (như `lanes.ts:51`); bật: giữ T4 đã mua, không mất; tắt lại: kẹp ≤ T3 nhưng cờ T4 trong save KHÔNG bị xoá (byte save không đổi so với trước khi tắt) | — | vitest | High | PD-516 |
| TC-097G-5-8 | AC-097G-5-8 | `t4Live = false`; tab Trấn Phái | Mở tab; đọc nút T4 (`talent_t4_lock`); đếm nút Mua; đọc nhãn | Nút T4 xám 🔒, không số, không nút Mua, nhãn "chưa mở" (đúng SPEC-093-D2 dòng 139); e2e `talent_t4_lock` xanh | A, B | e2e | High | PD-516 |
| TC-097G-5-9 | AC-097G-5-9 | `t4Live = true`; tab Trấn Phái; 4 trạng thái: đủ điều kiện; chưa đủ cấp (🔒 40); thiếu Thử Lòng (📜); ⭐ 4 mở sớm cấp 35 | Mở từng trạng thái ở 667×375 và 932×430; đọc nhãn / icon so `talentTab.tsx`; đo nút Mua; đo cuộn; tìm `data-testid="talent-node-t4"` | Mỗi trạng thái đúng nhãn / icon theo `talentTab.tsx`; nút Mua ≥ 44 px; không cuộn dọc ở cả 2 khổ; `data-testid="talent-node-t4"` có ở cả 4; bộ `talent_t4_*` mới 8/8 ca (4 × 2 khổ) | A, B | e2e | High |   |
| TC-097G-5-10 | AC-097G-5-10 | `t4Live = true`; 6 Lối × T4 | Chụp 6 Lối × 2 khổ = 12 ảnh; so T4 với T0 (kích thước, độ sáng) | 12/12 ảnh: T4 lớn và sáng hơn T0 (AC-092-17-7 giữ); không cắt, không chữ tràn; QC chụp, ảnh lưu kèm TC | A, B | e2e | Medium |   |

### US-097G-6 · Chiêu lớn T4 vào Kho chiêu và hiển thị (8 AC → 8 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097G-6-1 | AC-097G-6-1 | `t4Live = true`; bé đã mua T4 (6 Lối thử lần lượt) | Mở Balo → Sách → 📖 Kho chiêu; đếm chiêu T4; gắn vào K, L, Space; đếm nút gắn | Kho có đủ 6 chiêu T4 (Khiên Bùng, Sét Phủ, Phát Bắn Hạ Gục, Giáo Rền, Phép Vòng, Hạ Rền), mỗi Lối 1 chiêu; gắn được vào 1 trong 3 ô; KHÔNG có ô / nút thứ 4 | A, B | e2e | High | PD-499 |
| TC-097G-6-2 | AC-097G-6-2 | `t4Live = false` | Mở Kho chiêu (`talentKit`); đếm chiêu T4 và T1..T3 | 0 chiêu T4 (khớp `talentKit.test.ts:105`); chiêu T1..T3 còn nguyên số lượng | — | vitest | High | PD-516 |
| TC-097G-6-3 | AC-097G-6-3 | `t4Live = true`; chiêu T4 đã gắn 1 ô; chiêu thường đã gắn 2 ô; cỗ máy đang chạy | Tung chiêu T4; đọc trạng thái cỗ máy, 2 chiêu kia, mana (đường thật) | Chiêu T4 chồng lên cỗ máy, cỗ máy KHÔNG bị thay / tắt; 2 chiêu thường không đổi; mana trừ đúng `manaCost` trong dữ liệu | — | vitest | High | PD-499 |
| TC-097G-6-4 | AC-097G-6-4 | `t4Live = true`; boss; 6 chiêu T4 | Tung từng chiêu T4 lên boss; tách phần `engine: true` và phần chiêu kho; đo mỗi giây | Phần `engine: true` ≤ `cap` mỗi giây ở 6/6 chiêu; phần chiêu kho (không `engine`) nằm trong biên chiêu kho cùng cấp (số biên do Ben / Kane chốt: chưa có thì TBD, ghi số đo) | — | vitest | High | [TẠM-G7]; [TẠM-Q-Ben-G2] |
| TC-097G-6-5 | AC-097G-6-5 | `t4Live = true`; 6 Lối × tầng T4; 667×375 | Tung chiêu T4 mỗi Lối; đọc clip (`fxPrefix` + icon hệ ×N); chạy đường 2D và 3D; kiểm số nổi 3D | Clip T4 KHÔNG rỗng ở 6/6 Lối (Pháp sư, Xạ thủ đỏ ở K373 phải xanh); clip theo `fxPrefix` + icon hệ trước ×N; vẽ cả 2D và 3D, số nổi 3D không chồng; `x13` mở rộng xanh | A | e2e | High | AC-092-17-3 (K373) |
| TC-097G-6-6 | AC-097G-6-6 | `t4Live = true`; Lối Khiên Bùng | Tung; lấy mẫu màu vòng; so với `elementStyles.kim` | Màu Kim là cyan theo `elementStyles.kim`, không vàng; ảnh QC chụp kèm | A | e2e | Medium | AC-092-17-8 (K349) |
| TC-097G-6-7 | AC-097G-6-7 | `t4Live = true`; cỗ máy T4 tạo > 60 hạt (ép số hạt 120) | Vẽ; đếm sprite; so độ phủ T4 với T0..T3 | ≤ 60 hạt; T4 phủ rộng nhất nhờ cỡ / sáng (không nhờ thêm hạt) | — | vitest | Medium | AC-091-13-1 |
| TC-097G-6-8 | AC-097G-6-8 | Tên, mô tả, nhãn của 6 chiêu T4 | Quét `/giết/i`, `/\[tạm\]\|T\.B\.D/i`; đếm chữ mô tả; kiểm vị trí icon | 0 "giết"; mô tả 6 đến 10 chữ; icon trước chữ; 0 `[tạm]` / `T.B.D` trong dữ liệu và màn hình bé (AC-092-3-8) | — | vitest | High |   |

### US-097G-7 · Không đổi người chơi cũ, Sát Thủ và Dược Sĩ (8 AC → 8 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097G-7-1 | AC-097G-7-1 | `t4Live = false`; mã `release/0.9.7`; tag `v0.9.6`. Trần thời gian ≥ 900 s | 1) `npx vitest run src/sim/golden`. 2) `git diff --stat v0.9.6 -- src/sim/golden` Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Golden 35/35, bitparity 3/3; diff = 0 dòng (ngoại lệ DUY NHẤT: 1 dòng `scenarios.ts:15` của S96 đã có trong v0.9.6, không thêm dòng mới); không tạo lại `src/sim/golden/*` | — | vitest | High | luật cứng 2 ⏱900 s |
| TC-097G-7-2 | AC-097G-7-2 | `t4Live = true`; như 7-1. Trần thời gian ≥ 900 s | Như 7-1 Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Golden 35/35, bitparity 3/3; diff = 0 dòng (golden n = 1 không bật cỗ máy nên Giáp không chạm) | — | vitest | High | luật cứng 2 ⏱900 s |
| TC-097G-7-3 | AC-097G-7-3 | Hộ vệ / Pháp sư / Xạ thủ, n = 1, KHÔNG chọn Lối; cùng seed, cùng chuỗi đòn; vùng 1..5. Trần thời gian ≥ 900 s | Với 15 ô (3 nghề × 5 vùng): chạy `t4Live` tắt và bật, mục tiêu quái thường, tinh anh, boss; so băm trạng thái cuối Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | 15/15 ô bằng nhau từng bit cho quái thường, tinh anh và boss | — | vitest | High | ⏱900 s |
| TC-097G-7-4 | AC-097G-7-4 | 3 nghề cũ có Lối, n = 1; chỉ đánh quái thường; cùng seed. Trần thời gian ≥ 900 s | Chạy tắt / bật, ghi từng số sát thương Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Từng đơn vị sát thương bằng nhau (Giáp không áp quái thường); 6 Lối × 5 vùng đạt | — | vitest | High | ⏱900 s |
| TC-097G-7-5 | AC-097G-7-5 | Sát Thủ `assassin`, cây 16 nút; `?cls2` bật; `t4Live` tắt rồi bật | Mở tab Trấn Phái, đếm nút T4; đánh boss, so số từng đơn vị tắt / bật; tắt `?cls2` | KHÔNG có nút T4 (không Lối trong `engines.json`); sát thương lên boss từng đơn vị bằng nhau (không `engine: true`); `?cls2` tắt thì không đổi gì | A | e2e | High | PD-658; PD-648; PD-663 |
| TC-097G-7-6 | AC-097G-7-6 | Dược Sĩ `alchemist`, cây 13 nút; `t4Live` tắt rồi bật; boss có độc | Mở tab, đếm nút T4; bật nút DÒNG; đánh boss; so số tắt / bật; đo độc lên boss | KHÔNG có nút T4; nút DÒNG chỉ đổi tham số chiêu (không `engine: true`); sát thương lên boss từng đơn vị bằng nhau; độc lên boss theo trần độc của Dược Sĩ KHÔNG bị Giáp trần lần hai | A | e2e | High | PD-658; PD-663 |
| TC-097G-7-7 | AC-097G-7-7 | Hai tệp `US-097G` (tệp này) và `US-097-DUOC-SI.md` (Celine); `SPRINT-097.md` | `grep` tệp Dược Sĩ tìm "mua T4"; đọc cột S97-20 của SPRINT; đối chiếu AC-097G-7-6 | 0 AC của `US-097-DUOC-SI.md` nói "Dược Sĩ mua T4"; cột S97-20 "Dược Sĩ mua được T4" đã được thay hoặc có ghi chú trỏ AC-097G-7-6 (chưa sửa: Jarvis sửa chữ ở SPRINT lần sau, ghi TBD PIC Jarvis); PO review | — | vitest | Medium | PD-663; PIC Jarvis |
| TC-097G-7-8 | AC-097G-7-8 | `t4Live = true`; Hộ vệ / Pháp sư / Xạ thủ có Lối; chơi một mình | Mua T4 đủ điều kiện ở cả 2 Lối mỗi nghề (6 Lối); gắn chiêu lớn; tung | Mua được theo 5-2, 5-3; CẢ HAI Lối của mỗi nghề có T4; chiêu lớn dùng được (6-1); 6/6 Lối đạt | A | e2e | High | PD-663 |

### US-097G-8 · Cổng đo trần boss và điều kiện bật T4 (9 AC → 9 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097G-8-1 | AC-097G-8-1 | Báo cáo S97-23 của Helen; 12 ô (6 Lối × boss vùng 4 và vùng 5, cấp 31..50, mức `medium`); bot + Chromium. Trần thời gian mỗi lượt ≥ 900 s | 1) Mỗi ô ≥ 3 seed (12 × 3 = 36 lượt). 2) Mỗi lượt ghi `engineDmgMax1s / maxHp`, số lần vỡ giáp, thời gian hạ boss. 3) Đếm ô, seed, trường Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | 36/36 lượt có đủ 3 trường; 12/12 ô; chạy bằng Chromium (không chỉ headless, K-609). Máy quá tải: chia 2 đợt, KHÔNG bỏ ô; thiếu lượt ghi TBD + PIC Helen | A | tay | High | [TẠM-Q-Helen-G1]; PD-665 ⏱900 s |
| TC-097G-8-2 | AC-097G-8-2 | Mọi lượt ở 8-1 có log từng giây | Probe vitest + log: đếm giây vi phạm `engineDmgMax1s ≤ capPct × maxHp × diff` Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | 0 vi phạm ở mọi giây của mọi lượt (36/36) | — | vitest | High | PD-665 (a) ⏱900 s |
| TC-097G-8-3 | AC-097G-8-3 | Báo cáo S97-23; mỗi Lối T4 và cùng nghề cùng cấp KHÔNG chọn Lối | Tính trung vị thời gian hạ boss từng Lối so với không Lối; đọc % rút ngắn; kiểm ca ép: 19 % và 21 % | Mọi Lối rút ngắn ≤ 20 % (khớp N4 của PD-661); ca ép 19 % Đạt, 21 % Không đạt; vượt thì ghi Không đạt, báo cáo nêu số thật | — | tay | High | [TẠM-PD-665(b)] |
| TC-097G-8-4 | AC-097G-8-4 | Mọi lượt ở 8-1 có log choáng | Tính tổng thời gian boss choáng / thời gian trận; tìm choáng liên tục Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Tỉ lệ ≤ 1/7 ở mọi lượt; 0 lượt boss bị khoá choáng liên tục (khoảng cách hai lần vỡ giáp ≥ `breakCdMs`) | — | vitest | High | PD-665 (c) ⏱900 s |
| TC-097G-8-5 | AC-097G-8-5 | Ô đo có 1 lượt vượt 8-3 hoặc 8-4; luật nhiễu PD-661 | Đo thêm 3 seed; ca ép: 0 / 6, 1 / 6, 2 / 6 lượt vượt Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | 0 / 6 = Đạt; 1 / 6 = Đạt\*; ≥ 2 / 6 = Không đạt; báo cáo ghi rõ nhãn | — | tay | High | PD-661 ⏱900 s |
| TC-097G-8-6 | AC-097G-8-6 | Báo cáo lượt cuối ghi Đạt (36 / 36 hoặc Đạt\*); trước khi cắt tag 0.9.7 | Đọc `talents.json`; chạy `talents.test.ts` dữ liệu thật; đọc PD ghi kết quả | `"t4Live": true`; dòng test "dữ liệu thật: TALENT_LIVE bật, t4Live tắt" đã đổi thành `[true, true]` và xanh; có 1 dòng PD ghi "Đạt" + số đo | — | vitest | High | PD-660; Q-H1 |
| TC-097G-8-7 | AC-097G-8-7 | Báo cáo KHÔNG Đạt hoặc chưa đo kịp; cắt tag | Đọc `talents.json`, `talents.test.ts`, CHANGELOG, thẻ đề xuất 0.9.8 | `"t4Live": false`; test giữ `[true, false]`; Dược Sĩ vẫn phát hành; CHANGELOG có "T4 chờ"; không đổi lộ trình; có thẻ đề xuất chỉnh số của Mia cho 0.9.8 | — | vitest | High | PD-660; Q-H1 |
| TC-097G-8-8 | AC-097G-8-8 | Hai nhánh 8-6 và 8-7, mỗi nhánh một lần chạy | Chạy `talent_t4_lock` và `talent_t4_*` ở từng nhánh; so dữ liệu với test | Nhánh `false`: `talent_t4_lock` xanh; nhánh `true`: `talent_t4_*` xanh; 0 nhánh lệch dữ liệu / test | A | e2e | High |   |
| TC-097G-8-9 | AC-097G-8-9 | Báo cáo đo S97-23 | Quét số trần / ngưỡng vỡ giáp: có nhãn [TẠM]? có số đo thật? | Mọi số trần / ngưỡng ghi [TẠM] cho tới khi Harry duyệt (H-51); báo cáo nêu số đo thật (không chỉ "Đạt"); PO review | — | tay | Medium | K-642; PD-659 (b) |

### US-097G-9 · Chơi chung (7 AC → 7 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097G-9-1 | AC-097G-9-1 | Phòng 2 bé và phòng 3 bé; `t4Live = true`; mọi ghế có cỗ máy; 1 boss | Cùng đánh boss, cỗ máy mọi ghế ngập; đọc tổng sát thương `engine: true` mỗi giây | Tổng mọi ghế ≤ `cap` mỗi giây (không `cap × số bé`); 2/2 và 3/3 ghế đạt | — | vitest | High | [TẠM-G1] |
| TC-097G-9-2 | AC-097G-9-2 | Như 9-1 | Chia công hạ boss theo luật hiện có; đọc phần công từng bé | Bé nào có đánh trúng thì số công ≥ 1 hit (không bé nào 0 đóng góp nhìn thấy); chia theo luật có sẵn, không luật mới | — | vitest | Medium |   |
| TC-097G-9-3 | AC-097G-9-3 | Boss n = 3 (máu ×4,5 theo `partyScale`); `t4Live = true` | Tính cap; ngập 1 giây; so với 1-9 | `cap` theo `maxHp` đã nhân `partyScale` (M thực); khớp công thức bảng 1-9 | — | vitest | High | [TẠM-G2] |
| TC-097G-9-4 | AC-097G-9-4 | `engTrust`; host `t4Live = false` rồi `true`; khách gửi `t = 4` | 1) Host tắt: nhận `t = 4`. 2) Host bật. 3) Đọc nơi tính trần / thanh dư | Host tắt: kẹp ≤ T3 (như `lanes.ts:51`); host bật: giữ T4; trần và thanh dư tính Ở HOST, khách không tự tính (0 mã Giáp chạy ở khách) | — | vitest | High |   |
| TC-097G-9-5 | AC-097G-9-5 | `engNet`; phòng 3 bé; boss vỡ giáp nhiều lần | Bắt gói mạng khi `armorBreak`; đếm tin mỗi hit; đo tick hiển thị ở khách; đọc snapshot | 1 gói gộp (id mục tiêu, tick), 0 tin mỗi hit; khách thấy nổ + choáng đúng tick ± 1; thanh dư KHÔNG có trong snapshot | — | vitest | High |   |
| TC-097G-9-6 | AC-097G-9-6 | Máy cũ (`t4Live` tắt) vào phòng host `t4Live` bật; và ngược lại. Trần thời gian ≥ 900 s | Vào phòng; đọc cờ giao thức `eng` / T4; chơi 60 giây; đọc băm trạng thái hai máy Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Cờ không khớp: máy cũ bị chặn rõ ràng, hoặc cỗ máy tắt cho cả ván (đúng luật `eng` có sẵn); không treo; 2 máy không lệch trạng thái; e2e `lan_party` xanh | A | e2e | High | ⏱900 s |
| TC-097G-9-7 | AC-097G-9-7 | Phòng 3 bé; mọi hiệu ứng vỡ giáp, chiêu T4 | Quét sát thương lên bé khác và mọi đòn bé với bé khi vỡ giáp | 0 sát thương lên bé khác; 0 PvP | — | vitest | High | luật cứng 6 |

### US-097G-10 · Điều kiện chung (8 AC → 8 TC)

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097G-10-1 | AC-097G-10-1 | Mọi thẻ code S97-19, S97-20; cả `t4Live` tắt và bật. Trần thời gian ≥ 900 s | Sau mỗi bước: `npx vitest run src/sim/golden` ở tắt rồi bật; `git diff --stat v0.9.6 -- src/sim/golden` Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | 2/2 trạng thái: 35/35, bitparity 3/3; diff = 0 (ngoại lệ chỉ `scenarios.ts:15`) | — | vitest | High | CLAUDE.md ⏱900 s |
| TC-097G-10-2 | AC-097G-10-2 | Trước handoff mỗi thẻ code | `node tools/check-boundaries.mjs`; `npx tsc --noEmit`; `grep -rnE 'Math\.random\|Date\.now' src/sim` | Cả 3 sạch (0 lỗi, 0 dòng) | — | vitest | High |   |
| TC-097G-10-3 | AC-097G-10-3 | `t4Live = false`; spy toàn bộ hàm Giáp | Chạy bộ test "tắt = giống v0.9.6 từng bit"; đếm lời gọi Giáp; diff hành vi | 0 lần gọi Giáp; diff hành vi so v0.9.6 = 0; test xanh | — | vitest | High | PD-662 |
| TC-097G-10-4 | AC-097G-10-4 | Trước phát hành 0.9.7. Trần thời gian ≥ 900 s mỗi lệnh | `vitest related`; `mobile_shell`, core, `coop`, `talent_t4_*`, `lan_party`, `boss*` / `live*`; story + contracts; `npm run build`. KHÔNG chạy toàn bộ Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Story 26/26; contracts 26/26; mọi nhóm xanh; build sạch; chỉ phần bị ảnh hưởng (affected) | — | vitest | High | K-644; chỉ affected ⏱900 s |
| TC-097G-10-5 | AC-097G-10-5 | Màn mới / đổi: tab T4, Kho chiêu, hình vỡ giáp | Chạy `x1-matrix` mở rộng ở 667×375 và 932×430 (thêm 812×375 sa21 nếu có) | Không cuộn dọc; nút ≥ 44 px; icon trước chữ; `--sa-*` đúng (mép dưới ≥ 21 px ở sa21); giảm chuyển động có hiệu lực | A, B, C | e2e | High |   |
| TC-097G-10-6 | AC-097G-10-6 | Mọi chuỗi và hiệu ứng mới | Quét `/giết/i`; tìm chat chữ, PvP, hộp may rủi, streak; PO review | 0 "giết"; 0 chat chữ; 0 PvP; 0 hộp may rủi mới; 0 streak | — | vitest | High | luật cứng 6 |
| TC-097G-10-7 | AC-097G-10-7 | Trước tag; bảng 10 điểm gắn hình của S97-04 / 05 / 06 / 22 | Xem hình vỡ giáp và hình chiêu T4; tìm nhãn [tạm] | Hình là hình thật (0 [tạm]); thuộc bảng 10 điểm; PO review ký | — | tay | Medium |   |
| TC-097G-10-8 | AC-097G-10-8 | Mỗi thẻ code, trước handoff | Đọc danh sách "chỗ giả định cỗ máy không đụng boss"; đối chiếu 7 nơi: `world.ts` mọi `takeHit`, `engines/index.ts` `damage()`, `lanes.ts` kẹp T3, `talentTab.tsx`, `talentKit`, bot, `party/eng*` | Danh sách có đủ 7 nơi, mỗi nơi 1 dòng kết luận; Ben review ký; thiếu nơi nào thì Không đạt | — | tay | Medium | luật 14 |

### 2.2 TC cặp `t4Live` và TC chéo (P, X): ghép nhiều US, không thay TC 1-1

| TC | AC | Tiền điều kiện | Bước | Kết quả mong đợi (đo được) | Khổ | Loại | Ưu | Mở |
|---|---|---|---|---|---|---|---|---|
| TC-097G-P-1 | (cặp t4Live = false) 7-1, 7-3, 10-3 | `t4Live = false`; build `release/0.9.7`; tag `v0.9.6`; 3 nghề cũ × 5 vùng + 6 Lối; cùng seed. Trần thời gian ≥ 900 s | 1) Chạy chuỗi đòn cố định (quái thường, tinh anh, boss) ở v0.9.6 và 0.9.7-tắt; so băm. 2) `npx vitest run src/sim/golden`. 3) Trong trận boss đọc `engRun`; spy hàm Giáp Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Băm bằng nhau từng bit ở mọi ô; golden 35/35 + bitparity 3/3; `engRun = 0` trong trận boss; 0 lời gọi Giáp; tinh anh không trần; T4 khoá (nút 🔒); PD-525 / PD-516 giữ | — | vitest | High | PD-662 ⏱900 s |
| TC-097G-P-2 | (cặp t4Live = true) 7-2, 1-5, 1-6 | `t4Live = true`; cùng seed, cùng chuỗi đòn với P-1. Trần thời gian ≥ 900 s | 1) Chạy lại chuỗi P-1. 2) So từng đòn với P-1. 3) `npx vitest run src/sim/golden` Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Chỉ các dòng `engine: true` lên boss / tinh anh khác P-1; mọi dòng khác (quái thường, đòn thường, chiêu kho, chiêu lớn bấm tay, đạn, pet) bằng nhau từng đơn vị; golden 35/35 + bitparity 3/3 | — | vitest | High | PD-662 ⏱900 s |
| TC-097G-P-3 | (cặp) 5-7, 10-3 | Cùng một tiến trình chạy 3 ván: tắt → bật → tắt (đổi dữ liệu `t4Live` giữa ván); cùng seed. Trần thời gian ≥ 900 s | Ghi băm cuối ván 1 và ván 3; đọc thanh dư, bộ đếm cửa sổ giây, map mục tiêu sau ván 2 Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Ván 3 băm = ván 1 (bằng v0.9.6); không rò thanh dư / bộ đếm sang ván khác; map mục tiêu rỗng sau mỗi ván | — | vitest | High | ⏱900 s |
| TC-097G-X-1 | AC-097G-9-1, 9-4, 9-5, 9-6, 2-6 | Co-op 3 bé, host `t4Live = true`, 1 khách là máy cũ (tắt); boss mức `hard`. Trần thời gian ≥ 900 s | 1) Máy cũ vào phòng (9-6). 2) Bỏ máy cũ, 3 máy mới đánh boss tới 3 lần vỡ giáp. 3) Đọc trần, gói mạng, sát thương lên bé, hình nổ ở 3 máy Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Máy cũ bị chặn / tắt cỗ máy rõ ràng; phòng 3 máy mới: tổng cỗ máy ≤ `cap` (0,75 × 4 %), mỗi vỡ giáp 1 gói gộp, 3 máy thấy nổ đúng tick ± 1, 0 sát thương lên bé, 0 lệch trạng thái | A | e2e | High | ⏱900 s |
| TC-097G-X-2 | AC-097G-5-6, 5-7, 4-4 | Bản lưu thật của 0.9.6 (2 Lối × T1..T3, 2 điểm dư, không khoá mức); mở ở `t4Live` tắt, bật, tắt | 1) Mở save ở 3 trạng thái. 2) Đọc điểm, tầng, ⭐, mức boss, cờ T4. 3) Mua T4 khi bật, tắt lại | Không lỗi, không mất điểm, tầng, ⭐; mức boss mặc định `medium`; cờ T4 mua rồi giữ nguyên byte khi tắt; mở lại bật vẫn T4; điểm = ngân sách − đã tiêu ở mọi bước | — | vitest | High | PD-532; PD-516 |
| TC-097G-X-3 | AC-097G-8-1..8-9, 8-6, 8-7 | Cổng đo bật T4 (PD-660, PD-665): 3 giả lập báo cáo: Đạt 36 / 36; Đạt\* (1 / 6); Không đạt (2 / 6); chưa đo kịp | 1) Với từng báo cáo, áp luật quyết định `t4Live` (8-5). 2) Cắt tag giả lập (nhánh, không phát hành). 3) Chạy 8-8 ở nhánh tương ứng | Đạt và Đạt\* → `true` + `talent_t4_*` xanh; Không đạt và chưa đo → `false` + `talent_t4_lock` xanh + CHANGELOG "T4 chờ"; 0 nhánh lệch dữ liệu / test; không tự bật khi chưa có báo cáo | A | tay | High | PD-660; PD-665; PD-661 |
| TC-097G-X-4 | AC-097G-1-4, 2-5, 3-5, 4-5, 8-4 | Boss vùng cuối (Rồng Nhật Thực), `very_hard` bị khoá → `hard`; giáp tự bọc; cỗ máy 6 Lối; 3 bé; Chromium + bot. Trần thời gian ≥ 900 s | Chạy 1 trận tới khi hạ boss; ghi cap, số trừ, số vỡ giáp, tổng choáng, thời gian hạ boss; lặp 2 lần cùng seed Trần thời gian của lệnh ≥ 900 s (`--testTimeout=900000` / Playwright `timeout: 900_000`); chạm trần KHÔNG tính Fail: ghi TBD + tải máy (K-644). | Trần dùng mức `hard`; số trừ = sau giáp tự bọc rồi trần; vỡ giáp ≤ giới hạn 2-5; choáng ≤ 1/7; hai lần băm bằng nhau; boss không bị hạ trong vài giây (thời gian ≥ thời gian không Lối × 0,8) | A | e2e | High | [TẠM-Q-Ben-G4] ⏱900 s |
| TC-097G-X-5 | AC-097G-6-3, 6-4, 6-7, 2-6, 9-7 | Co-op 3 bé, `t4Live = true`, cùng tung chiêu lớn T4 lên boss khi cỗ máy ngập và vừa vỡ giáp | Đếm hạt mỗi khung; đo sát thương `engine: true` mỗi giây; đọc sát thương lên bé; đọc fps; chụp | ≤ 60 hạt; `engine: true` ≤ `cap`; 0 sát thương lên bé; không treo; ảnh T4 rõ, số nổi không chồng; fps TBD + PIC Tester nếu chưa có máy thật | A, B | e2e | High | [TẠM-G7] |

## 3. Bảng truy vết AC → TC (82 / 82)

| AC | TC | AC | TC | AC | TC | AC | TC |
|---|---|---|---|---|---|---|---|
| AC-097G-1-1 | TC-097G-1-1 | AC-097G-1-2 | TC-097G-1-2 | AC-097G-1-3 | TC-097G-1-3 | AC-097G-1-4 | TC-097G-1-4 |
| AC-097G-1-5 | TC-097G-1-5 | AC-097G-1-6 | TC-097G-1-6 | AC-097G-1-7 | TC-097G-1-7 | AC-097G-1-8 | TC-097G-1-8 |
| AC-097G-1-9 | TC-097G-1-9 | AC-097G-1-10 | TC-097G-1-10 | AC-097G-2-1 | TC-097G-2-1 | AC-097G-2-2 | TC-097G-2-2 |
| AC-097G-2-3 | TC-097G-2-3 | AC-097G-2-4 | TC-097G-2-4 | AC-097G-2-5 | TC-097G-2-5 | AC-097G-2-6 | TC-097G-2-6 |
| AC-097G-2-7 | TC-097G-2-7 | AC-097G-2-8 | TC-097G-2-8 | AC-097G-2-9 | TC-097G-2-9 | AC-097G-2-10 | TC-097G-2-10 |
| AC-097G-3-1 | TC-097G-3-1 | AC-097G-3-2 | TC-097G-3-2 | AC-097G-3-3 | TC-097G-3-3 | AC-097G-3-4 | TC-097G-3-4 |
| AC-097G-3-5 | TC-097G-3-5 | AC-097G-3-6 | TC-097G-3-6 | AC-097G-4-1 | TC-097G-4-1 | AC-097G-4-2 | TC-097G-4-2 |
| AC-097G-4-3 | TC-097G-4-3 | AC-097G-4-4 | TC-097G-4-4 | AC-097G-4-5 | TC-097G-4-5 | AC-097G-4-6 | TC-097G-4-6 |
| AC-097G-5-1 | TC-097G-5-1 | AC-097G-5-2 | TC-097G-5-2 | AC-097G-5-3 | TC-097G-5-3 | AC-097G-5-4 | TC-097G-5-4 |
| AC-097G-5-5 | TC-097G-5-5 | AC-097G-5-6 | TC-097G-5-6 | AC-097G-5-7 | TC-097G-5-7 | AC-097G-5-8 | TC-097G-5-8 |
| AC-097G-5-9 | TC-097G-5-9 | AC-097G-5-10 | TC-097G-5-10 | AC-097G-6-1 | TC-097G-6-1 | AC-097G-6-2 | TC-097G-6-2 |
| AC-097G-6-3 | TC-097G-6-3 | AC-097G-6-4 | TC-097G-6-4 | AC-097G-6-5 | TC-097G-6-5 | AC-097G-6-6 | TC-097G-6-6 |
| AC-097G-6-7 | TC-097G-6-7 | AC-097G-6-8 | TC-097G-6-8 | AC-097G-7-1 | TC-097G-7-1 | AC-097G-7-2 | TC-097G-7-2 |
| AC-097G-7-3 | TC-097G-7-3 | AC-097G-7-4 | TC-097G-7-4 | AC-097G-7-5 | TC-097G-7-5 | AC-097G-7-6 | TC-097G-7-6 |
| AC-097G-7-7 | TC-097G-7-7 | AC-097G-7-8 | TC-097G-7-8 | AC-097G-8-1 | TC-097G-8-1 | AC-097G-8-2 | TC-097G-8-2 |
| AC-097G-8-3 | TC-097G-8-3 | AC-097G-8-4 | TC-097G-8-4 | AC-097G-8-5 | TC-097G-8-5 | AC-097G-8-6 | TC-097G-8-6 |
| AC-097G-8-7 | TC-097G-8-7 | AC-097G-8-8 | TC-097G-8-8 | AC-097G-8-9 | TC-097G-8-9 | AC-097G-9-1 | TC-097G-9-1 |
| AC-097G-9-2 | TC-097G-9-2 | AC-097G-9-3 | TC-097G-9-3 | AC-097G-9-4 | TC-097G-9-4 | AC-097G-9-5 | TC-097G-9-5 |
| AC-097G-9-6 | TC-097G-9-6 | AC-097G-9-7 | TC-097G-9-7 | AC-097G-10-1 | TC-097G-10-1 | AC-097G-10-2 | TC-097G-10-2 |
| AC-097G-10-3 | TC-097G-10-3 | AC-097G-10-4 | TC-097G-10-4 | AC-097G-10-5 | TC-097G-10-5 | AC-097G-10-6 | TC-097G-10-6 |
| AC-097G-10-7 | TC-097G-10-7 | AC-097G-10-8 | TC-097G-10-8 |   |   |   |   |

Kiểm máy (31/12): script đếm dòng `AC-097G-*` của `US-097-GIAP-T4.md` v1.00 (56271197) = **82** mã, 0 trùng; mã có TC cùng số trong §2 = **82**; thiếu **0**, thừa **0**, trùng **0**; tổng **90** mã TC, 0 trùng (82 TC 1-1 + P-1..P-3 + X-1..X-5).

## 4. TC phụ thuộc câu mở và các điểm đã chốt

### 4.1 Đã chốt (TC viết theo PD)

| Câu | Chốt | TC | Ghi chú |
|---|---|---|---|
| Q-PO-G1 · PD-662 | Một cờ `t4Live` cho cả T4 và Giáp; tắt = giống 0.9.6 từng bit, PD-525 giữ; bật = Giáp chạy, cỗ máy đánh boss có trần, PD-525 hết hiệu lực | 3-1…3-4, 10-3, P-1, P-2, P-3 | Cặp tắt / bật bắt buộc |
| Q-PO-G2 · PD-663 | Sát Thủ và Dược Sĩ không T4 (không Lối: PD-648, PD-658) | 7-5…7-8 | 7-7 phụ thuộc Celine / Jarvis sửa SPRINT |
| Q-PO-G3 · PD-664 | Số Giáp [TẠM] trong dữ liệu: 4 % / 10 %, `breakMul` 3, choáng 1000 ms, hồi 8 s / 5 s, mức 1 / 0,75 / 0,5 | 1-1, 1-2, 1-3, 1-9, 2-2, 2-5, 4-1…4-3 | Số vẫn [TẠM], Helen đo S97-23 |
| Q-PO-G4 · PD-665 | Định nghĩa Đạt bật T4: 12 ô × 3 seed, 0 vi phạm trần, rút ngắn ≤ 20 % [TẠM], choáng ≤ 1/7, luật nhiễu PD-661 | 8-1…8-9, X-3 | |
| Q-H1 · PD-660 | T4 bật khi đo Đạt, không thì tắt và vẫn phát hành | 8-6, 8-7, X-3 | |

### 4.2 Còn mở (TC viết theo mặc định TẠM, đánh dấu [TẠM-Q..])

| Câu mở | Mặc định TC đang dùng | TC bị ảnh hưởng | Cách xử lý |
|---|---|---|---|
| Q-Ben-G1 | Dùng cơ chế choáng có sẵn (tinh anh `freezeUntil`; boss theo đường choáng sẵn có), không thêm cơ chế mới | 2-4 | Ben báo boss không có đường choáng: TBD, Mia đề xuất lại |
| Q-Ben-G2 · G7 | Phần chiêu T4 kích nổ qua `damage()` bị trần; chiêu bấm tay như chiêu kho trong biên cùng cấp | 1-6, 6-4, X-5 | Số biên chiêu kho do Ben / Kane chốt; chưa có thì ghi số đo |
| Q-Ben-G3 | Tên khoá `engineArmor`, sự kiện `armorBreak`, tệp `armor.test.ts` giữ TẠM | 1-1, 2-2, 2-3, 2-9 | Ben đổi tên thì TC đổi chữ, không đổi kỳ vọng |
| Q-Ben-G4 | Giáp tự bọc trước rồi trần; thanh dư tính theo phần sát thương đến | 3-5, X-4 | Thứ tự khác: sửa kỳ vọng theo Ben |
| Q-Ben-G5 | Cắt ước S97-19 / 20: việc của Mia, không ảnh hưởng TC | — | |
| Q-Heather-G1 | Hình nổ dùng clip `shockwave` + chớp màu hệ, không vẽ mới | 2-6 | Heather đề xuất hình khác thì đổi bước chụp |
| Q-Helen-G1 | Giữ 36 lượt; quá tải máy thì chia 2 đợt, không bỏ ô | 8-1 | Thiếu lượt ghi TBD + PIC Helen |
| G1..G6 | Một mục tiêu cho cả đội (G1); `maxHp` thực sau `bossHp`, `partyScale`, mức (G2); cửa sổ `floor(tick / 60)` (G3); hết trần không gọi `hitEnemy` / `takeHit` (G4); thanh dư không tự giảm, không tích trong hồi (G5) | 1-4, 1-7, 1-8, 1-9, 2-2, 2-3, 2-5, 2-8, 9-1, 9-3 | Số trong dữ liệu, TC so với dữ liệu |

### 4.3 Đề xuất BA (chưa sửa US; chỉ ghi để BA / Mia xem)

| Mã AC | Chữ hiện tại | Đề xuất |
|---|---|---|
| AC-097G-2-5 | "Tổng choáng ≤ 1/7 thời gian" và "≤ 8 lần × 1000 ms" cùng một AC; tinh anh (hồi 5 s, ≤ 12 lần) chưa có giới hạn ghi trong AC | Ghi giới hạn tinh anh vào AC (TC 2-5 đang kiểm 12 lần theo `ceil(60 000 / 5 000)`) |
| AC-097G-6-4 | "Biên chiêu kho cùng cấp (số do Ben / Kane chốt)" chưa có số | Ghi số biên hoặc nơi lấy số; TC 6-4 tạm ghi số đo |
| AC-097G-7-7 | Điều kiện "SPRINT được thay" phụ thuộc việc của Jarvis, không kiểm bằng mã | Tách thành phần kiểm tệp Dược Sĩ (kiểm được) và phần SPRINT (việc Jarvis) |
| AC-097G-8-3 | "≤ 20 %" kèm câu "đường PD-525 cũ cho thấy…" lẫn lý do trong cột Thì | Tách lý do ra khỏi điều kiện đo |

## 5. Giả định QC và tư duy phía sau

- Giả định TẠM (ghi cho QC lead soát, không hỏi Harry): (1) mỗi AC đúng 1 TC cùng số để truy vết 82 / 82; thêm 8 TC (3 cặp `t4Live`, 5 chéo) cho luồng đi qua nhiều US, độ tin cậy 80 %; (2) "Chờ mã" áp mọi TC vì chưa có commit nào cho Giáp (`release/0.9.7` chỉ có cờ `t4Live`); (3) M = 10 000, 12 345, 2 500, 999 là `maxHp` ép tay để kiểm công thức, không phải số boss thật (5 boss thật lấy từ dữ liệu khi chạy), 75 %; (4) 5-3 ca (cấp 39, ⭐ 4) và (cấp 40, ⭐ 0) suy từ "cấp 40 hoặc cấp 35 + ⭐ 4" của US, 80 %; (5) 2-5 giới hạn tinh anh 12 lần suy từ cùng công thức `ceil(60 000 / breakCdMs)`, 70 %; (6) 8-3 ca ép 19 % / 21 % để kiểm đúng biên ≤ 20 %, 80 %; (7) TC chạy lâu đặt trần ≥ 900 s theo K-644; (8) không tạo tải giả, không chạy TC.
- Nguồn: US-097-GIAP-T4 v1.00 (56271197), SPRINT-097 v1.00, PD-499 / 500 / 516 / 525 / 532 / 660..665, mẫu TC-096-SAT-THU v1.07. Lựa chọn: bám format TC-096 (9 cột, bảng truy vết 4 cặp mỗi dòng, mục câu mở, Lịch sử); ca biên số nguyên (M = 10 000 `hard` = 300) vì `floor` trên số thực dễ sai 1 đơn vị; cặp P-1 / P-2 tách khỏi 7-1 / 7-2 để có một TC so từng bit toàn chuỗi đòn chứ không chỉ chạy golden; cổng đo 8-x kiểm cả báo cáo (tay) lẫn log (vitest). Vì sao: bài học 0.9.6 là AC mơ hồ, số đo muộn, và test chạm trần thời gian khi máy tải (K-644). Độ tin cậy: cao cho khung, truy vết, luật tắt = v0.9.6; trung bình cho số [TẠM] và Q-Ben-G1 / G2 / G4 (chờ Ben).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: 90 TC (82 TC 1-1, 3 TC cặp `t4Live`, 5 TC chéo), truy vết AC → TC 82 / 82, 24 TC có cờ [TẠM-Q..], 23 TC trần thời gian ≥ 900 s; viết theo US v1.00 (56271197); thẻ K-251231-658 (S97-11) | (QC) June (QT-4) |
