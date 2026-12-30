# K533 · Đo AC-4 trần quái một mình (K-531) bằng Chromium
Phiên bản: v1.00 · 2026-12-30 · Helen (QT-1)

**Kết luận AC-4: KHÔNG ĐẠT** (kẹt 1/18, ngưỡng 0/18): Đầm s3 Pháp sư chạm 8 lần bị hạ (hạ 8, hạ được 30/45 quái, t=427 s). Sim của Hank báo tối đa 7 ở đúng ca này; Chromium ra 8.

## Cách đo
Bản `origin/feat/cap-solo-095` e3812782 (gồm 50e10aca, trần Đầm 45 / Thành 55). Chromium thật (Playwright `chromium_headless_shell`), game ×10, chế độ `kidlos` như K515 (đánh quái ≤ 3 ô và nhìn thấy; máu < 50 % uống bình; < 40 % lùi 1,5 s; chiêu K khi mana > 30 %; đường nền Bot). Bé cấp 21 (Đầm) / 31 (Thành), đồ Huyền thoại 10 ô khớp `referenceHeroStats`. Dừng khi 8 hạ / 900 s game / hạ hết quái / tới cổng ra. Máy chung tải 31–49.

## Bảng 18 lượt
| # | Vùng | Seed | Nghề | Số quái | Bị hạ | Thời gian (s) | Tới cổng | Kẹt | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Đầm | s3 | Hộ vệ | 45 | 4 | 560 | có | không | hạ 42 quái |
| 2 | Đầm | s3 | Xạ thủ | 45 | 6 | 522 | có | không | **sát biên** (5-7) |
| 3 | Đầm | s3 | Pháp sư | 45 | **8** | 427 | chưa | **KẸT** | hạ 30/45 |
| 4 | Đầm | s40 | Hộ vệ | 45 | 2 | 503 | có | không | |
| 5 | Đầm | s40 | Xạ thủ | 45 | 1 | 331 | có | không | |
| 6 | Đầm | s40 | Pháp sư | 45 | 4 | 475 | có | không | |
| 7 | Đầm | s90 | Hộ vệ | 45 | 3 | 564 | có | không | |
| 8 | Đầm | s90 | Xạ thủ | 45 | 2 | 407 | hạ hết quái | không | |
| 9 | Đầm | s90 | Pháp sư | 45 | 2 | 506 | hạ hết quái | không | |
| 10 | Thành | s2 | Hộ vệ | 55 | 4 | 768 | có | không | |
| 11 | Thành | s2 | Xạ thủ | 55 | 1 | 415 | có | không | |
| 12 | Thành | s2 | Pháp sư | 55 | 3 | 582 | có | không | |
| 13 | Thành | s5 | Hộ vệ | 55 | 5 | 682 | có | không | **sát biên** |
| 14 | Thành | s5 | Xạ thủ | 55 | 1 | 402 | có | không | |
| 15 | Thành | s5 | Pháp sư | 55 | 2 | 519 | có | không | |
| 16 | Thành | s137 | Hộ vệ | 55 | 3 | 663 | có | không | |
| 17 | Thành | s137 | Xạ thủ | 55 | 0 | 424 | có | không | |
| 18 | Thành | s137 | Pháp sư | 55 | 1 | 525 | có | không | |

Tổng: kẹt **1/18**; trung vị hạ Đầm 3 / Thành 2; hạ nhiều nhất 8 (Đầm s3 Pháp sư). Không lượt nào hết 900 s ("chậm" 0). Thời gian: Đầm trung vị 503 s, Thành 525 s, dài nhất 768 s (đều ≤ 900; trung vị ≤ 600). Thành s2 và s5: 4 lượt cũ kẹt ở K515 nay đều thoát (Thành s2 Hộ vệ 8 → 4).

## Đối chiếu số sim của Hank
Đầm s3 Pháp sư: sim 7, Chromium 8 (lệch +1, vượt ngưỡng). Chạy lại một lần có thể ra 6-8 vì thời điểm quái và bình khác nhau theo tải; chưa chạy lại (một lượt/ô theo brief). Chưa thấy lượt Thành nào chạm 8 (cao nhất 5).

## Đề xuất (không sửa code)
AC-4 Không đạt theo đúng luật story: "quay lại Ben/PO, không nâng ngưỡng". Cần Ben/PO quyết: hạ thêm trần Đầm (45 → thấp hơn) hoặc xét cách thức khác; Đầm s3 là seed dày nhất.

## Bằng chứng
Số thô từng lượt `Docs/qa/k533/raw/*.json` (downs có toạ độ ô, quái gần nhất, thời điểm), ca `Docs/qa/k533/casesA.json` `casesB.json`, probe `Docs/qa/k533/zz_h533.spec.ts.txt` (không commit vào src). Cột "bình" trong json có số âm ở vài lượt Thành do nhặt thêm bình, không ảnh hưởng kết luận.

## Độ tin cậy
Cao cho kết luận kẹt 1/18 (có số thô). Trung bình về độ lặp: mỗi ô một lượt, máy tải cao.

## Lịch sử
- v1.00 · 2026-12-30 · Helen · báo cáo đầu, 18 lượt kidlos trên e3812782.
