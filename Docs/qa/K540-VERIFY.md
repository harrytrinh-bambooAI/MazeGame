# K540 · Đo lại AC-4 trần quái một mình (K-531) bằng Chromium
Phiên bản: v1.00 · 2026-12-30 · Helen (QT-1)

**Kết luận AC-4: ĐẠT** (kẹt 0/20, ngưỡng 0/20; bị hạ tối đa 6, ngưỡng ≤ 6). Lượt cao nhất là Thành s2 Hộ vệ 6 hạ (sát biên, đúng số sim của Hank). Đầm s3 Pháp sư chạy 3 lần đều 4 hạ (K533: 8).

## Cách đo
Bản `origin/feat/cap-solo-095` 6b9fa162 (PD-634 trần Đầm 45 / Thành 55 + PD-635 sàn sát thương cấp 21–30, bỏ Nấm Lao khỏi heavyEnemies). Chromium thật (Playwright `chromium_headless_shell`), game ×10, chế độ `kidlos` y K533/K515 (đánh quái ≤ 3 ô và nhìn thấy; máu < 50 % uống bình; < 40 % lùi 1,5 s; chiêu K khi mana > 30 %; đường nền Bot). Bé cấp 21 (Đầm) / 31 (Thành), đồ Huyền thoại 10 ô khớp `referenceHeroStats`. Dừng khi 8 hạ / 900 s game / hạ hết quái / tới cổng ra. Máy chung tải 18–50. 20 lượt = 18 (Đầm s3/s40/s90, Thành s2/s5/s137 × 3 nghề) + 2 lặp Đầm s3 Pháp sư.

## Bảng 20 lượt
| # | Vùng | Seed | Nghề | Số quái | Bị hạ | Thời gian (s) | Tới cổng | Kẹt | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Đầm | s3 | Hộ vệ | 45 | 0 | 459 | có | không | hạ 42/45 |
| 2 | Đầm | s3 | Xạ thủ | 45 | 1 | 373 | có | không | hạ 43/45 |
| 3 | Đầm | s3 | Pháp sư | 45 | 4 | 562 | có | không | hạ 40/45 |
| 4 | Đầm | s40 | Hộ vệ | 45 | 0 | 413 | có | không | hạ 40/45 |
| 5 | Đầm | s40 | Xạ thủ | 45 | 0 | 331 | có | không | hạ 39/45 |
| 6 | Đầm | s40 | Pháp sư | 45 | 1 | 391 | có | không | hạ 38/45 |
| 7 | Đầm | s90 | Hộ vệ | 45 | 2 | 475 | có | không | hạ 44/45 |
| 8 | Đầm | s90 | Xạ thủ | 45 | 0 | 371 | hạ hết quái | không | hạ 45/45 |
| 9 | Đầm | s90 | Pháp sư | 45 | 1 | 455 | hạ hết quái | không | hạ 45/45 |
| 10 | Thành | s2 | Hộ vệ | 55 | 6 | 840 | có | không | hạ 40/55 · **sát biên** |
| 11 | Thành | s2 | Xạ thủ | 55 | 0 | 387 | có | không | hạ 45/55 |
| 12 | Thành | s2 | Pháp sư | 55 | 2 | 557 | có | không | hạ 48/55 |
| 13 | Thành | s5 | Hộ vệ | 55 | 3 | 636 | có | không | hạ 42/55 |
| 14 | Thành | s5 | Xạ thủ | 55 | 0 | 406 | có | không | hạ 45/55 |
| 15 | Thành | s5 | Pháp sư | 55 | 3 | 590 | có | không | hạ 42/55 |
| 16 | Thành | s137 | Hộ vệ | 55 | 4 | 747 | có | không | hạ 47/55 |
| 17 | Thành | s137 | Xạ thủ | 55 | 0 | 389 | có | không | hạ 45/55 |
| 18 | Thành | s137 | Pháp sư | 55 | 1 | 525 | có | không | hạ 49/55 |
| 19 | Đầm | s3 | Pháp sư | 45 | 4 | 525 | có | không | hạ 43/45 · lặp |
| 20 | Đầm | s3 | Pháp sư | 45 | 4 | 535 | có | không | hạ 43/45 · lặp |

Tổng: kẹt **0/20**; hạ nhiều nhất **6** (Thành s2 Hộ vệ); trung vị hạ 1 (Đầm 1, Thành 2). Không lượt nào hết 900 s. Thời gian trung vị 467 s, dài nhất 840 s (Thành s2 Hộ vệ). Lượt 19–20 là lần chạy lại: Đầm s3 Pháp sư = 4, 4, 4 (lần 1, 2, 3).

## So với K533 (e3812782, 18 lượt)
| Chỉ số | K533 | K540 |
|---|---|---|
| Kẹt | 1/18 (Đầm s3 Pháp sư 8 hạ) | 0/20 |
| Hạ nhiều nhất | 8 | 6 |
| Đầm s3 Pháp sư | 8 | 4 / 4 / 4 |
| Đầm s3 Hộ vệ / Xạ thủ | 4 / 6 | 0 / 1 |
| Thành s2 Hộ vệ | 4 | 6 (xấu hơn 2, vẫn ≤ 6) |
| Thành s137 Hộ vệ | 3 | 4 |
| Thành s5 Hộ vệ | 5 | 3 |
Đầm giảm rõ (trung vị 3 → 1). Thành Hộ vệ lên-xuống hai chiều (s2 +2, s137 +1, s5 −2), chưa phải xu hướng; s2 Hộ vệ là ô cần theo dõi vì đã chạm đúng biên 6.

## Đối chiếu sim của Hank
Đầm s3 Pháp sư: sim 5, Chromium 4/4/4 (không vượt). Thành s2 Hộ vệ: sim 6, Chromium 6 (khớp).

## Đề xuất
AC-4 đủ điều kiện đóng theo ngưỡng của story. Ghi nhận: Thành s2 Hộ vệ sát biên (6), dao động theo tải nên lần chạy sau có thể ra 6–7; mỗi ô một lượt (trừ Đầm s3 Pháp sư 3 lượt). Không sửa code.

## Bằng chứng
Số thô từng lượt `Docs/qa/k540/raw/*.json` (downs có toạ độ ô, quái gần nhất, thời điểm; lượt `-r2`, `-r3` là lặp), ca `Docs/qa/k540/casesA.json` `casesB.json`, probe `Docs/qa/k540/zz_h540.spec.ts.txt` (không commit vào src). Lượt r3 chạy lại riêng một lần vì vite chung tắt khi dòng A xong (lỗi kết nối, không phải kết quả game). Cột "bình" có thể âm do nhặt thêm bình.

## Độ tin cậy
Cao cho "kẹt 0/20" (có số thô). Trung bình về độ lặp: mỗi ô một lượt, máy tải cao.

## Lịch sử
- v1.00 · 2026-12-30 · Helen · báo cáo đầu, 20 lượt kidlos trên 6b9fa162.
