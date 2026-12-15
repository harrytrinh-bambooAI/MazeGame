# P6I · RERUN-FAILS-2: chạy lại 14 TC Fail
Phiên bản: v1.00 · 2026-12-14 · Anna (QT-2)

Nguồn: `integrate/0.4.0` 520e940; `git diff e392a87 520e940 -- src tests` rỗng, nên lượt chạy trên e392a87 (sáng 14/12, bằng chứng chép sang `Docs/qa/evidence/rerun-fails2/`) vẫn đúng cho 520e940. Riêng 2 tệp (02-x, VIL-04-2) chạy lại trên chính nhánh này.
Lệnh: vitest 8 tệp `--maxWorkers=2` (95 xanh + 4 expected-fail; `vitest.log`); `vitest run crystal.test.ts safeNight.test.ts -t "TC-M4MINE-02|TC-VIL-04-2"` (`vitest-02-vil.log`: 1 xanh + 4 expected-fail); Playwright `quests.spec.ts` (1/1, 37,7 s) và `m3.spec.ts` (2/2, 52,9 s) workers=1 (`e2e-quests.log`, `e2e-m3.log`); đo cổng 14-2 bằng hook trên 4 hạt giống × 2 vùng, 667×375 (`door142.json`, ảnh `door-*.png`).
Lưu ý: "expected fail" nghĩa là ca `it.fails` vẫn đỏ đúng như mô tả lỗi, tức lỗi CÒN, nên TC vẫn Fail (lượt trước ghi nhầm "không thuộc 14 TC").

## Bảng
| Mã TC | Trước | Kết quả mới | Bằng chứng | Bug |
|---|---|---|---|---|
| TC-M4MINE-02-2 | Fail | Fail | crystal.test.ts `it.fails` vẫn đỏ đúng lỗi: giẫm 1 trong 2 công tắc đã mở cửa. `vitest-02-vil.log` | BUG-L2-01 (Mở · Dev) |
| TC-M4MINE-02-3 | Fail | Fail | Ca "gạt lại → cửa về đóng" `it.fails` vẫn đỏ; ca 300 mê cung "không khóa đường" xanh (phần AC này đạt). `vitest-02-vil.log` | BUG-L2-02 (Mở · Dev) |
| TC-M4MINE-03-4 | Fail | Pass | minecart.test.ts (còi sim 600 ms + đèn lớp hình ≥ 1 s) + cartWarn.test.ts xanh. `vitest.log` | BUG-L2-03 (đã chốt PD-409 dự phòng) |
| TC-M4MINE-16-3 | Fail | Pass | crab.test.ts: quá nhiệt 3,0 s, Mưa Pha Lê 3 vòng, báo trước 0,9 s (ngoại lệ PD-410) xanh. `vitest.log` | BUG-L2-07 (đã chốt) |
| TC-M4MINE-14-2 | Fail | Pass | Đo 4 hạt giống: cổng light=1 từ vị trí cách 2 ngã rẽ; ảnh cổng (mũi tên) trong khung. `door142.json`, `door-mine-vis142.png`, `door-mine-h2.png`. Phần điểm an toàn đã tách sang 14-3 | BUG-H-02 (Đóng · PD-457 B) |
| TC-M4SWAMP-14-2 | Fail | Pass | Như trên cho Đầm: light=1 ở 4 hạt giống. `door-swamp-h1.png`, `door-swamp-vis142.png` | BUG-H-02 (Đóng) |
| TC-QUEST-01-1 | Fail | Pass | e2e quests E10 xanh 37,7 s, hiện "Hoàn thành" + thưởng. `e2e-quests.log` | BUG-H-08 (không còn tái hiện) |
| TC-QUEST-03-1 | Fail | Pass | Như trên (gợi ý 3 mức trong cùng spec) | BUG-H-08 |
| TC-QUEST-05-2 | Fail | Pass | Như trên | BUG-H-08 |
| TC-CLASS-02-2 | Fail | Pass | e2e m3 E11 ranger + mage: 2/2 xanh 52,9 s, bot hết mê cung. `e2e-m3.log` | BUG-H-09 (không còn tái hiện) |
| TC-M4GEAR-16-1 | Fail | Pass | knight.test.ts: Chém Quét báo ≥ 1,0 s (PD-410) và Nện Khiên xanh. `vitest.log` | BUG-L6-01 (Đã sửa) |
| TC-M4GEAR-21-1 | Fail | Pass | gearQuests.test.ts 14 ca xanh, gồm bot trap_corridor medium | BUG-S4C-01 (Đã sửa) |
| TC-M4CASTLE-18-3 | Fail | Pass | dragon.lot7.test.ts: gương gần bé nhất sáng sau 2 vòng, ca đã thành `it` thường | BUG-L7-04 (Đã sửa) |
| TC-VIL-04-2 | Fail | Fail | safeNight.test.ts 2 ca `it.fails` vẫn đỏ: quái ngoài vẫn đánh trúng bé trong điểm an toàn, bé đánh xuyên ra. `vitest-02-vil.log` | BUG-A-08 (mới, Medium · Dev/PO) |

## Tóm tắt
Pass 11 · Fail 3 (TC-M4MINE-02-2, TC-M4MINE-02-3, TC-VIL-04-2) · TBD 0.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-14 | Bản đầu: 14 TC Fail chạy lại | Anna (QT-2) |
