# COVERAGE · Tỉ lệ TC đã test
Phiên bản: v1.00 · 2026-12-14 · June (QT-4)

Sinh bằng `node tools/qa-coverage.mjs > Docs/qa/COVERAGE.md` (hoặc `--write`). Không sửa tay.

## 1. Định nghĩa
- **Tỉ lệ đã test = (Pass + Fail) / tổng TC trong phạm vi.** Blocked, UT, TBD, Tự động chưa chạy KHÔNG tính là đã test.
- **Tỉ lệ đạt = Pass / (Pass + Fail).**
- Mục tiêu Harry (13/12): trung bình ≥ 70% (trừ 3D).
- **Tự động chưa chạy**: TC Loại Tự động đã trỏ tới tệp test nhưng chưa có kết quả chạy ở P6B/P6C/P6D/OBSERVE (không tính Pass).

## 2. Quy tắc
- Nguồn TC: mọi `Docs/qa/TC-*.md` (dòng `| TC-…`).
- Kết quả mới nhất của mỗi TC: P6I (mọi tệp `Docs/qa/P6I-*.md`, ưu tiên CAO NHẤT, trên P6H) > P6H > P6G > P6F > P6D > P6E > P6C > P6B > OBSERVE (chỉ mục TC Thủ công) > cột "Kết quả gần nhất" của TC. TBD/PENDING của nguồn cao không che kết quả thật của nguồn thấp. Cùng cấp xung đột: Fail thắng.
- Phạm vi: bỏ TC có nhãn 3D (khớp `3D|three.js|webgl` trong dòng TC) và không có TC của nhánh 3D. Số TC bị loại: 0.
- Phân vùng theo nhóm: Làng=VIL; Rừng=BOSS+QUEST+STORY+FIRE; Mỏ=M4MINE; Đầm=M4SWAMP; Thành Cổ=M4GEAR; Lâu Đài=M4CASTLE; Xuyên vùng=M4X; LAN=PARTY+BAL; Đua=RACE; UI/Mobile=UI+MOBILE+KID+PARENT; còn lại = "Khác (lõi/hệ thống)".

**Nguồn đọc (số TC lấy được kết quả, trước khi hợp nhất):** P6I-rerun.md 14 · P6H-castle.md 6 · P6H-lan.md 10 · P6H-music.md 4 · P6H-perf.md 0 · P6H-vis.md 13 · P6G-castle.md 36 · P6G-cross.md 72 · P6G-gear.md 47 · P6G-mine.md 55 · P6G-swamp.md 48 · P6B-HoVe.md 190 · P6B-PhapSu.md 115 · P6B-XaThu.md 143 · OBSERVE-ControlLanRace.md (mục TC Thủ công) 24 · OBSERVE-HoVe.md (mục TC Thủ công) 0 · OBSERVE-PhapSu.md (mục TC Thủ công) 39 · OBSERVE-XaThu.md (mục TC Thủ công) 17 · P6E-auto.md 161 · P6C-e2e.md 49 · P6D-trace.md 53 · P6F-e2e.md 68

## 3. TỔNG
| Nhóm | Tổng | Pass | Fail | Blocked | UT | TBD | Tự động chưa chạy | % đã test |
|---|---|---|---|---|---|---|---|---|
| **TỔNG chung** | 601 | 563 | 3 | 4 | 18 | 12 | 1 | 94,2% |

- Đối soát tổng: script đếm 601 TC duy nhất (601 dòng `| TC-`); `grep -c "^| TC-"` cộng mọi TC-*.md = chạy lệnh ở mục 7. Trong phạm vi: 601.
- **Tỉ lệ đã test tổng: 94,2%** (566/601) · **Tỉ lệ đạt: 99,5%** (563/566).
- **Trung bình các nhóm: 92,3%** (39 nhóm) · trung bình các vùng: 93,0% (11 vùng).
- Mục tiêu ≥ 70%: ĐẠT (cần thêm 0 TC có kết quả Pass/Fail để tổng chạm 70%).

## 4. Theo nhóm TC
| Nhóm | Tổng | Pass | Fail | Blocked | UT | TBD | Tự động chưa chạy | % đã test |
|---|---|---|---|---|---|---|---|---|
| ALBUM | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| ART | 9 | 8 | 0 | 0 | 0 | 1 | 0 | 88,9% |
| BAG | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| BAL | 3 | 2 | 0 | 0 | 0 | 1 | 0 | 66,7% |
| BOSS | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| CLASS | 11 | 10 | 0 | 0 | 0 | 1 | 0 | 90,9% |
| CORE | 16 | 15 | 0 | 0 | 1 | 0 | 0 | 93,8% |
| CRAFT | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| DATA | 17 | 17 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| FIRE | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| FND | 21 | 21 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| JRN | 4 | 3 | 0 | 0 | 1 | 0 | 0 | 75,0% |
| JUICE | 7 | 6 | 0 | 0 | 1 | 0 | 0 | 85,7% |
| KID | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| LOOT | 7 | 6 | 0 | 1 | 0 | 0 | 0 | 85,7% |
| M4CASTLE | 42 | 42 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| M4GEAR | 48 | 48 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| M4MINE | 57 | 53 | 2 | 0 | 1 | 1 | 0 | 96,5% |
| M4SWAMP | 49 | 47 | 0 | 0 | 2 | 0 | 0 | 95,9% |
| M4X | 74 | 70 | 0 | 1 | 3 | 0 | 0 | 94,6% |
| MAZE | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| MEM | 2 | 1 | 0 | 0 | 1 | 0 | 0 | 50,0% |
| MOBILE | 11 | 7 | 0 | 1 | 3 | 0 | 0 | 63,6% |
| PARENT | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| PARTY | 19 | 18 | 0 | 0 | 1 | 0 | 0 | 94,7% |
| PERF | 11 | 9 | 0 | 0 | 0 | 2 | 0 | 81,8% |
| PET | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| QUEST | 12 | 12 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| RACE | 28 | 17 | 0 | 1 | 3 | 6 | 1 | 60,7% |
| REL | 4 | 3 | 0 | 0 | 1 | 0 | 0 | 75,0% |
| SAVE | 17 | 17 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| SELL | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| SHOP | 12 | 12 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| SKILL | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| STORY | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| TEL | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| UI | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| VIL | 7 | 6 | 1 | 0 | 0 | 0 | 0 | 100,0% |
| VIS | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 100,0% |

## 5. Theo vùng
| Nhóm | Tổng | Pass | Fail | Blocked | UT | TBD | Tự động chưa chạy | % đã test |
|---|---|---|---|---|---|---|---|---|
| Làng | 7 | 6 | 1 | 0 | 0 | 0 | 0 | 100,0% |
| Rừng | 35 | 35 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| Mỏ | 57 | 53 | 2 | 0 | 1 | 1 | 0 | 96,5% |
| Đầm | 49 | 47 | 0 | 0 | 2 | 0 | 0 | 95,9% |
| Thành Cổ | 48 | 48 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| Lâu Đài | 42 | 42 | 0 | 0 | 0 | 0 | 0 | 100,0% |
| Xuyên vùng | 74 | 70 | 0 | 1 | 3 | 0 | 0 | 94,6% |
| LAN | 22 | 20 | 0 | 0 | 1 | 1 | 0 | 90,9% |
| Đua | 28 | 17 | 0 | 1 | 3 | 6 | 1 | 60,7% |
| UI/Mobile | 37 | 33 | 0 | 1 | 3 | 0 | 0 | 89,2% |
| Khác (lõi/hệ thống) | 202 | 192 | 0 | 1 | 5 | 4 | 0 | 95,0% |

## 6. Nhóm / vùng dưới 70% (thấp nhất trước)
| Nhóm | % đã test | Lý do chính (số TC) |
|---|---|---|
| MEM | 50,0% | UT (chưa chắc, cần video/đo) 1 |
| RACE | 60,7% | Thủ công chưa làm 6; UT (chưa chắc, cần video/đo) 3; Tự động chưa chạy: vitest chưa chạy lại 1 |
| MOBILE | 63,6% | UT (chưa chắc, cần video/đo) 3; Blocked (máy thật/dữ liệu) 1 |
| BAL | 66,7% | Thủ công chưa làm 1 |

| Vùng | % đã test | Lý do chính (số TC) |
|---|---|---|
| Đua | 60,7% | Thủ công chưa làm 6; UT (chưa chắc, cần video/đo) 3; Tự động chưa chạy: vitest chưa chạy lại 1 |

## 7. Kiểm lại
```
cat Docs/qa/TC-*.md | grep -c "^| TC-"
node tools/qa-coverage.mjs --write
```

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-14 | Bản đầu: thước đo tỉ lệ đã test | June (QT-4) |
