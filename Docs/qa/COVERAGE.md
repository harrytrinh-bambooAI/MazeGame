# COVERAGE · Tỉ lệ TC đã test
Phiên bản: v1.00 · 2026-12-13 · June (QT-4)

Sinh bằng `node tools/qa-coverage.mjs > Docs/qa/COVERAGE.md` (hoặc `--write`). Không sửa tay.

## 1. Định nghĩa
- **Tỉ lệ đã test = (Pass + Fail) / tổng TC trong phạm vi.** Blocked, UT, TBD, Tự động chưa chạy KHÔNG tính là đã test.
- **Tỉ lệ đạt = Pass / (Pass + Fail).**
- Mục tiêu Harry (13/12): trung bình ≥ 70% (trừ 3D).
- **Tự động chưa chạy**: TC Loại Tự động đã trỏ tới tệp test nhưng chưa có kết quả chạy ở P6B/P6C/P6D/OBSERVE (không tính Pass).

## 2. Quy tắc
- Nguồn TC: mọi `Docs/qa/TC-*.md` (dòng `| TC-…`).
- Kết quả mới nhất của mỗi TC: P6D > P6C > P6B > OBSERVE (chỉ mục TC Thủ công) > cột "Kết quả gần nhất" của TC. TBD/PENDING của nguồn cao không che kết quả thật của nguồn thấp. Cùng cấp xung đột: Fail thắng.
- Phạm vi: bỏ TC có nhãn 3D (khớp `3D|three.js|webgl` trong dòng TC) và không có TC của nhánh 3D. Số TC bị loại: 0.
- Phân vùng theo nhóm: Làng=VIL; Rừng=BOSS+QUEST+STORY+FIRE; Mỏ=M4MINE; Đầm=M4SWAMP; Thành Cổ=M4GEAR; Lâu Đài=M4CASTLE; Xuyên vùng=M4X; LAN=PARTY+BAL; Đua=RACE; UI/Mobile=UI+MOBILE+KID+PARENT; còn lại = "Khác (lõi/hệ thống)".

**Nguồn đọc (số TC lấy được kết quả, trước khi hợp nhất):** P6B-HoVe.md 190 · P6B-PhapSu.md 115 · P6B-XaThu.md 143 · OBSERVE-ControlLanRace.md (mục TC Thủ công) 24 · OBSERVE-HoVe.md (mục TC Thủ công) 0 · OBSERVE-PhapSu.md (mục TC Thủ công) 39 · OBSERVE-XaThu.md (mục TC Thủ công) 17 · P6C-e2e.md 49 · P6D-trace.md 53

## 3. TỔNG
| Nhóm | Tổng | Pass | Fail | Blocked | UT | TBD | Tự động chưa chạy | % đã test |
|---|---|---|---|---|---|---|---|---|
| **TỔNG chung** | 572 | 244 | 6 | 22 | 30 | 146 | 124 | 43,7% |

- Đối soát tổng: script đếm 572 TC duy nhất (572 dòng `| TC-`); `grep -c "^| TC-"` cộng mọi TC-*.md = chạy lệnh ở mục 7. Trong phạm vi: 572.
- **Tỉ lệ đã test tổng: 43,7%** (250/572) · **Tỉ lệ đạt: 97,6%** (244/250).
- **Trung bình các nhóm: 50,2%** (38 nhóm) · trung bình các vùng: 43,1% (11 vùng).
- Mục tiêu ≥ 70%: CHƯA ĐẠT (cần thêm 151 TC có kết quả Pass/Fail để tổng chạm 70%).

## 4. Theo nhóm TC
| Nhóm | Tổng | Pass | Fail | Blocked | UT | TBD | Tự động chưa chạy | % đã test |
|---|---|---|---|---|---|---|---|---|
| ALBUM | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| ART | 9 | 0 | 0 | 0 | 0 | 1 | 8 | 0,0% |
| BAG | 10 | 8 | 0 | 1 | 0 | 1 | 0 | 80,0% |
| BAL | 3 | 2 | 0 | 0 | 0 | 1 | 0 | 66,7% |
| BOSS | 7 | 5 | 0 | 2 | 0 | 0 | 0 | 71,4% |
| CLASS | 11 | 9 | 0 | 0 | 0 | 1 | 1 | 81,8% |
| CORE | 16 | 7 | 0 | 8 | 1 | 0 | 0 | 43,8% |
| CRAFT | 8 | 7 | 0 | 1 | 0 | 0 | 0 | 87,5% |
| DATA | 17 | 1 | 0 | 0 | 0 | 0 | 16 | 5,9% |
| FIRE | 5 | 4 | 0 | 0 | 0 | 0 | 1 | 80,0% |
| FND | 21 | 0 | 0 | 0 | 0 | 3 | 18 | 0,0% |
| JRN | 4 | 2 | 0 | 1 | 0 | 1 | 0 | 50,0% |
| JUICE | 7 | 6 | 0 | 0 | 1 | 0 | 0 | 85,7% |
| KID | 10 | 0 | 0 | 0 | 0 | 0 | 10 | 0,0% |
| LOOT | 7 | 6 | 0 | 1 | 0 | 0 | 0 | 85,7% |
| M4CASTLE | 42 | 20 | 0 | 1 | 4 | 17 | 0 | 47,6% |
| M4GEAR | 47 | 21 | 0 | 0 | 4 | 22 | 0 | 44,7% |
| M4MINE | 55 | 24 | 1 | 0 | 1 | 29 | 0 | 45,5% |
| M4SWAMP | 48 | 13 | 2 | 0 | 2 | 31 | 0 | 31,3% |
| M4X | 62 | 28 | 0 | 1 | 5 | 28 | 0 | 45,2% |
| MAZE | 8 | 7 | 0 | 1 | 0 | 0 | 0 | 87,5% |
| MEM | 2 | 0 | 0 | 0 | 1 | 0 | 1 | 0,0% |
| MOBILE | 11 | 1 | 0 | 1 | 3 | 0 | 6 | 9,1% |
| PARENT | 5 | 3 | 0 | 0 | 0 | 0 | 2 | 60,0% |
| PARTY | 19 | 6 | 0 | 0 | 3 | 0 | 10 | 31,6% |
| PET | 6 | 3 | 0 | 0 | 0 | 0 | 3 | 50,0% |
| QUEST | 10 | 5 | 3 | 0 | 1 | 0 | 1 | 80,0% |
| RACE | 28 | 2 | 0 | 1 | 3 | 8 | 14 | 7,1% |
| REL | 4 | 0 | 0 | 0 | 1 | 2 | 1 | 0,0% |
| SAVE | 17 | 0 | 0 | 0 | 0 | 0 | 17 | 0,0% |
| SELL | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| SHOP | 12 | 11 | 0 | 1 | 0 | 0 | 0 | 91,7% |
| SKILL | 10 | 9 | 0 | 0 | 0 | 0 | 1 | 90,0% |
| STORY | 11 | 10 | 0 | 0 | 0 | 0 | 1 | 90,9% |
| TEL | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0,0% |
| UI | 11 | 1 | 0 | 0 | 0 | 0 | 10 | 9,1% |
| VIL | 7 | 5 | 0 | 0 | 0 | 1 | 1 | 71,4% |
| VIS | 8 | 6 | 0 | 2 | 0 | 0 | 0 | 75,0% |

## 5. Theo vùng
| Nhóm | Tổng | Pass | Fail | Blocked | UT | TBD | Tự động chưa chạy | % đã test |
|---|---|---|---|---|---|---|---|---|
| Làng | 7 | 5 | 0 | 0 | 0 | 1 | 1 | 71,4% |
| Rừng | 33 | 24 | 3 | 2 | 1 | 0 | 3 | 81,8% |
| Mỏ | 55 | 24 | 1 | 0 | 1 | 29 | 0 | 45,5% |
| Đầm | 48 | 13 | 2 | 0 | 2 | 31 | 0 | 31,3% |
| Thành Cổ | 47 | 21 | 0 | 0 | 4 | 22 | 0 | 44,7% |
| Lâu Đài | 42 | 20 | 0 | 1 | 4 | 17 | 0 | 47,6% |
| Xuyên vùng | 62 | 28 | 0 | 1 | 5 | 28 | 0 | 45,2% |
| LAN | 22 | 8 | 0 | 0 | 3 | 1 | 10 | 36,4% |
| Đua | 28 | 2 | 0 | 1 | 3 | 8 | 14 | 7,1% |
| UI/Mobile | 37 | 5 | 0 | 1 | 3 | 0 | 28 | 13,5% |
| Khác (lõi/hệ thống) | 191 | 94 | 0 | 16 | 4 | 9 | 68 | 49,2% |

## 6. Nhóm / vùng dưới 70% (thấp nhất trước)
| Nhóm | % đã test | Lý do chính (số TC) |
|---|---|---|
| ART | 0,0% | Tự động chưa chạy: vitest chưa chạy lại 5; Tự động chưa chạy: e2e cần Chrome/dev server 3; Thủ công chưa làm 1 |
| FND | 0,0% | Tự động chưa chạy: vitest chưa chạy lại 11; Tự động chưa chạy: e2e cần Chrome/dev server 7; Thủ công chưa làm 3 |
| KID | 0,0% | Tự động chưa chạy: e2e cần Chrome/dev server 9; Tự động chưa chạy: vitest chưa chạy lại 1 |
| MEM | 0,0% | Tự động chưa chạy: e2e cần Chrome/dev server 1; UT (chưa chắc, cần video/đo) 1 |
| REL | 0,0% | Thiếu test (chưa có TC chạy được) 2; Tự động chưa chạy: vitest chưa chạy lại 1; UT (chưa chắc, cần video/đo) 1 |
| SAVE | 0,0% | Tự động chưa chạy: vitest chưa chạy lại 11; Tự động chưa chạy: e2e cần Chrome/dev server 6 |
| TEL | 0,0% | Tự động chưa chạy: e2e cần Chrome/dev server 1; Tự động chưa chạy: vitest chưa chạy lại 1 |
| DATA | 5,9% | Tự động chưa chạy: vitest chưa chạy lại 16 |
| RACE | 7,1% | Tự động chưa chạy: e2e cần Chrome/dev server 9; Thủ công chưa làm 6; Tự động chưa chạy: vitest chưa chạy lại 5 |
| MOBILE | 9,1% | Tự động chưa chạy: e2e cần Chrome/dev server 6; UT (chưa chắc, cần video/đo) 3; Blocked (máy thật/dữ liệu) 1 |
| UI | 9,1% | Tự động chưa chạy: e2e cần Chrome/dev server 8; Tự động chưa chạy: vitest chưa chạy lại 2 |
| M4SWAMP | 31,3% | Thiếu test (chưa có TC chạy được) 30; UT (chưa chắc, cần video/đo) 2; Thủ công chưa làm 1 |
| PARTY | 31,6% | Tự động chưa chạy: vitest chưa chạy lại 8; UT (chưa chắc, cần video/đo) 3; Tự động chưa chạy: e2e cần Chrome/dev server 2 |
| CORE | 43,8% | Blocked (máy thật/dữ liệu) 8; UT (chưa chắc, cần video/đo) 1 |
| M4GEAR | 44,7% | Thiếu test (chưa có TC chạy được) 22; UT (chưa chắc, cần video/đo) 4 |
| M4X | 45,2% | Thiếu test (chưa có TC chạy được) 27; UT (chưa chắc, cần video/đo) 5; Thủ công chưa làm 1 |
| M4MINE | 45,5% | Thiếu test (chưa có TC chạy được) 27; Thủ công chưa làm 2; UT (chưa chắc, cần video/đo) 1 |
| M4CASTLE | 47,6% | Thiếu test (chưa có TC chạy được) 16; UT (chưa chắc, cần video/đo) 4; Thủ công chưa làm 1 |
| JRN | 50,0% | Thủ công chưa làm 1; Blocked (máy thật/dữ liệu) 1 |
| PET | 50,0% | Tự động chưa chạy: e2e cần Chrome/dev server 3 |
| PARENT | 60,0% | Tự động chưa chạy: e2e cần Chrome/dev server 2 |
| BAL | 66,7% | Thủ công chưa làm 1 |

| Vùng | % đã test | Lý do chính (số TC) |
|---|---|---|
| Đua | 7,1% | Tự động chưa chạy: e2e cần Chrome/dev server 9; Thủ công chưa làm 6; Tự động chưa chạy: vitest chưa chạy lại 5 |
| UI/Mobile | 13,5% | Tự động chưa chạy: e2e cần Chrome/dev server 25; Tự động chưa chạy: vitest chưa chạy lại 3; UT (chưa chắc, cần video/đo) 3 |
| Đầm | 31,3% | Thiếu test (chưa có TC chạy được) 30; UT (chưa chắc, cần video/đo) 2; Thủ công chưa làm 1 |
| LAN | 36,4% | Tự động chưa chạy: vitest chưa chạy lại 8; UT (chưa chắc, cần video/đo) 3; Tự động chưa chạy: e2e cần Chrome/dev server 2 |
| Thành Cổ | 44,7% | Thiếu test (chưa có TC chạy được) 22; UT (chưa chắc, cần video/đo) 4 |
| Xuyên vùng | 45,2% | Thiếu test (chưa có TC chạy được) 27; UT (chưa chắc, cần video/đo) 5; Thủ công chưa làm 1 |
| Mỏ | 45,5% | Thiếu test (chưa có TC chạy được) 27; Thủ công chưa làm 2; UT (chưa chắc, cần video/đo) 1 |
| Lâu Đài | 47,6% | Thiếu test (chưa có TC chạy được) 16; UT (chưa chắc, cần video/đo) 4; Thủ công chưa làm 1 |
| Khác (lõi/hệ thống) | 49,2% | Tự động chưa chạy: vitest chưa chạy lại 45; Tự động chưa chạy: e2e cần Chrome/dev server 23; Blocked (máy thật/dữ liệu) 16 |

## 7. Kiểm lại
```
cat Docs/qa/TC-*.md | grep -c "^| TC-"
node tools/qa-coverage.mjs --write
```

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu: thước đo tỉ lệ đã test | June (QT-4) |
