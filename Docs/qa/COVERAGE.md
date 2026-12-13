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
- Kết quả mới nhất của mỗi TC: P6D > P6E > P6C > P6B > OBSERVE (chỉ mục TC Thủ công) > cột "Kết quả gần nhất" của TC. TBD/PENDING của nguồn cao không che kết quả thật của nguồn thấp. Cùng cấp xung đột: Fail thắng.
- Phạm vi: bỏ TC có nhãn 3D (khớp `3D|three.js|webgl` trong dòng TC) và không có TC của nhánh 3D. Số TC bị loại: 0.
- Phân vùng theo nhóm: Làng=VIL; Rừng=BOSS+QUEST+STORY+FIRE; Mỏ=M4MINE; Đầm=M4SWAMP; Thành Cổ=M4GEAR; Lâu Đài=M4CASTLE; Xuyên vùng=M4X; LAN=PARTY+BAL; Đua=RACE; UI/Mobile=UI+MOBILE+KID+PARENT; còn lại = "Khác (lõi/hệ thống)".

**Nguồn đọc (số TC lấy được kết quả, trước khi hợp nhất):** P6B-HoVe.md 190 · P6B-PhapSu.md 115 · P6B-XaThu.md 143 · OBSERVE-ControlLanRace.md (mục TC Thủ công) 24 · OBSERVE-HoVe.md (mục TC Thủ công) 0 · OBSERVE-PhapSu.md (mục TC Thủ công) 39 · OBSERVE-XaThu.md (mục TC Thủ công) 17 · P6E-auto.md 59 · P6C-e2e.md 49 · P6D-trace.md 53

## 3. TỔNG
| Nhóm | Tổng | Pass | Fail | Blocked | UT | TBD | Tự động chưa chạy | % đã test |
|---|---|---|---|---|---|---|---|---|
| **TỔNG chung** | 572 | 333 | 8 | 16 | 30 | 48 | 137 | 59,6% |

- Đối soát tổng: script đếm 572 TC duy nhất (572 dòng `| TC-`); `grep -c "^| TC-"` cộng mọi TC-*.md = chạy lệnh ở mục 7. Trong phạm vi: 572.
- **Tỉ lệ đã test tổng: 59,6%** (341/572) · **Tỉ lệ đạt: 97,7%** (333/341).
- **Trung bình các nhóm: 68,5%** (38 nhóm) · trung bình các vùng: 56,4% (11 vùng).
- Mục tiêu ≥ 70%: CHƯA ĐẠT (cần thêm 60 TC có kết quả Pass/Fail để tổng chạm 70%).

## 4. Theo nhóm TC
| Nhóm | Tổng | Pass | Fail | Blocked | UT | TBD | Tự động chưa chạy | % đã test |
|---|---|---|---|---|---|---|---|---|
| ALBUM | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| ART | 9 | 5 | 0 | 0 | 0 | 1 | 3 | 55,6% |
| BAG | 10 | 9 | 0 | 0 | 0 | 1 | 0 | 90,0% |
| BAL | 3 | 2 | 0 | 0 | 0 | 1 | 0 | 66,7% |
| BOSS | 7 | 5 | 0 | 2 | 0 | 0 | 0 | 71,4% |
| CLASS | 11 | 9 | 1 | 0 | 0 | 1 | 0 | 90,9% |
| CORE | 16 | 7 | 1 | 7 | 1 | 0 | 0 | 50,0% |
| CRAFT | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| DATA | 17 | 17 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| FIRE | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| FND | 21 | 10 | 0 | 0 | 0 | 3 | 8 | 47,6% |
| JRN | 4 | 2 | 0 | 1 | 0 | 1 | 0 | 50,0% |
| JUICE | 7 | 6 | 0 | 0 | 1 | 0 | 0 | 85,7% |
| KID | 10 | 1 | 0 | 0 | 0 | 0 | 9 | 10,0% |
| LOOT | 7 | 6 | 0 | 1 | 0 | 0 | 0 | 85,7% |
| M4CASTLE | 42 | 24 | 0 | 1 | 4 | 13 | 0 | 57,1% |
| M4GEAR | 47 | 25 | 0 | 0 | 4 | 0 | 18 | 53,2% |
| M4MINE | 55 | 29 | 1 | 0 | 1 | 4 | 20 | 54,5% |
| M4SWAMP | 48 | 16 | 2 | 0 | 2 | 3 | 25 | 37,5% |
| M4X | 62 | 28 | 0 | 1 | 5 | 12 | 16 | 45,2% |
| MAZE | 8 | 7 | 0 | 1 | 0 | 0 | 0 | 87,5% |
| MEM | 2 | 1 | 0 | 0 | 1 | 0 | 0 | 50,0% |
| MOBILE | 11 | 1 | 0 | 1 | 3 | 0 | 6 | 9,1% |
| PARENT | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| PARTY | 19 | 14 | 0 | 0 | 3 | 0 | 2 | 73,7% |
| PET | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| QUEST | 10 | 6 | 3 | 0 | 1 | 0 | 0 | 90,0% |
| RACE | 28 | 6 | 0 | 1 | 3 | 6 | 12 | 21,4% |
| REL | 4 | 0 | 0 | 0 | 1 | 2 | 1 | 0,0% |
| SAVE | 17 | 11 | 0 | 0 | 0 | 0 | 6 | 64,7% |
| SELL | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| SHOP | 12 | 12 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| SKILL | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| STORY | 11 | 10 | 0 | 0 | 0 | 0 | 1 | 90,9% |
| TEL | 2 | 1 | 0 | 0 | 0 | 0 | 1 | 50,0% |
| UI | 11 | 3 | 0 | 0 | 0 | 0 | 8 | 27,3% |
| VIL | 7 | 6 | 0 | 0 | 0 | 0 | 1 | 85,7% |
| VIS | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 100,0% |

## 5. Theo vùng
| Nhóm | Tổng | Pass | Fail | Blocked | UT | TBD | Tự động chưa chạy | % đã test |
|---|---|---|---|---|---|---|---|---|
| Làng | 7 | 6 | 0 | 0 | 0 | 0 | 1 | 85,7% |
| Rừng | 33 | 26 | 3 | 2 | 1 | 0 | 1 | 87,9% |
| Mỏ | 55 | 29 | 1 | 0 | 1 | 4 | 20 | 54,5% |
| Đầm | 48 | 16 | 2 | 0 | 2 | 3 | 25 | 37,5% |
| Thành Cổ | 47 | 25 | 0 | 0 | 4 | 0 | 18 | 53,2% |
| Lâu Đài | 42 | 24 | 0 | 1 | 4 | 13 | 0 | 57,1% |
| Xuyên vùng | 62 | 28 | 0 | 1 | 5 | 12 | 16 | 45,2% |
| LAN | 22 | 16 | 0 | 0 | 3 | 1 | 2 | 72,7% |
| Đua | 28 | 6 | 0 | 1 | 3 | 6 | 12 | 21,4% |
| UI/Mobile | 37 | 10 | 0 | 1 | 3 | 0 | 23 | 27,0% |
| Khác (lõi/hệ thống) | 191 | 147 | 2 | 10 | 4 | 9 | 19 | 78,0% |

## 6. Nhóm / vùng dưới 70% (thấp nhất trước)
| Nhóm | % đã test | Lý do chính (số TC) |
|---|---|---|
| REL | 0,0% | Thiếu test (chưa có TC chạy được) 2; Tự động chưa chạy: vitest chưa chạy lại 1; UT (chưa chắc, cần video/đo) 1 |
| MOBILE | 9,1% | Tự động chưa chạy: e2e cần Chrome/dev server 6; UT (chưa chắc, cần video/đo) 3; Blocked (máy thật/dữ liệu) 1 |
| KID | 10,0% | Tự động chưa chạy: e2e cần Chrome/dev server 9 |
| RACE | 21,4% | Tự động chưa chạy: e2e cần Chrome/dev server 9; Thủ công chưa làm 6; Tự động chưa chạy: vitest chưa chạy lại 3 |
| UI | 27,3% | Tự động chưa chạy: e2e cần Chrome/dev server 8 |
| M4SWAMP | 37,5% | Tự động chưa chạy: vitest chưa chạy lại 25; Thiếu test (chưa có TC chạy được) 2; UT (chưa chắc, cần video/đo) 2 |
| M4X | 45,2% | Tự động chưa chạy: vitest chưa chạy lại 16; Thiếu test (chưa có TC chạy được) 11; UT (chưa chắc, cần video/đo) 5 |
| FND | 47,6% | Tự động chưa chạy: e2e cần Chrome/dev server 7; Thủ công chưa làm 3; Tự động chưa chạy: vitest chưa chạy lại 1 |
| CORE | 50,0% | Blocked (máy thật/dữ liệu) 7; UT (chưa chắc, cần video/đo) 1 |
| JRN | 50,0% | Thủ công chưa làm 1; Blocked (máy thật/dữ liệu) 1 |
| MEM | 50,0% | UT (chưa chắc, cần video/đo) 1 |
| TEL | 50,0% | Tự động chưa chạy: e2e cần Chrome/dev server 1 |
| M4GEAR | 53,2% | Tự động chưa chạy: vitest chưa chạy lại 18; UT (chưa chắc, cần video/đo) 4 |
| M4MINE | 54,5% | Tự động chưa chạy: vitest chưa chạy lại 20; Thiếu test (chưa có TC chạy được) 2; Thủ công chưa làm 2 |
| ART | 55,6% | Tự động chưa chạy: e2e cần Chrome/dev server 3; Thủ công chưa làm 1 |
| M4CASTLE | 57,1% | Thiếu test (chưa có TC chạy được) 12; UT (chưa chắc, cần video/đo) 4; Thủ công chưa làm 1 |
| SAVE | 64,7% | Tự động chưa chạy: e2e cần Chrome/dev server 6 |
| BAL | 66,7% | Thủ công chưa làm 1 |

| Vùng | % đã test | Lý do chính (số TC) |
|---|---|---|
| Đua | 21,4% | Tự động chưa chạy: e2e cần Chrome/dev server 9; Thủ công chưa làm 6; Tự động chưa chạy: vitest chưa chạy lại 3 |
| UI/Mobile | 27,0% | Tự động chưa chạy: e2e cần Chrome/dev server 23; UT (chưa chắc, cần video/đo) 3; Blocked (máy thật/dữ liệu) 1 |
| Đầm | 37,5% | Tự động chưa chạy: vitest chưa chạy lại 25; Thiếu test (chưa có TC chạy được) 2; UT (chưa chắc, cần video/đo) 2 |
| Xuyên vùng | 45,2% | Tự động chưa chạy: vitest chưa chạy lại 16; Thiếu test (chưa có TC chạy được) 11; UT (chưa chắc, cần video/đo) 5 |
| Thành Cổ | 53,2% | Tự động chưa chạy: vitest chưa chạy lại 18; UT (chưa chắc, cần video/đo) 4 |
| Mỏ | 54,5% | Tự động chưa chạy: vitest chưa chạy lại 20; Thiếu test (chưa có TC chạy được) 2; Thủ công chưa làm 2 |
| Lâu Đài | 57,1% | Thiếu test (chưa có TC chạy được) 12; UT (chưa chắc, cần video/đo) 4; Thủ công chưa làm 1 |

## 7. Kiểm lại
```
cat Docs/qa/TC-*.md | grep -c "^| TC-"
node tools/qa-coverage.mjs --write
```

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-13 | Bản đầu: thước đo tỉ lệ đã test | June (QT-4) |
