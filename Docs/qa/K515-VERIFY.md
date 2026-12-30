# K515 · Đo lại bản cân bằng 0.9.4 (K-514 của Hank) bằng Chromium thật
Phiên bản: v1.00 · 2026-12-30 · Helen (Tester, QT-1) · thẻ K-251230-515
Nguồn: code `origin/release/0.9.4` `ab03a4c3` (Hank K-514, gói 1A+2A+3A; `Docs/balance/k505/after.md` v1.00); ngưỡng `Docs/product/SPRINT-094.md` v1.00 + PD-621..625 (Mia, 30/12); cách đo `Docs/qa/K507-VERIFY.md` v1.00.

## Kết luận
- **CHƯA ĐẠT cổng K-505: 1 ngưỡng đỏ (kẹt ở 4 vùng cũ), 7 ngưỡng xanh.** Đỏ: 3/36 lượt ở 4 vùng cũ chạm trần 8 hạ (Đầm s3 Hộ vệ + Pháp sư, Thành s2 Hộ vệ), ngưỡng là 0. Cả 3 nằm ở **seed dày** (Đầm s3 63 quái, Thành s2 64 quái): bỏ 2 seed này thì kẹt = 0 (nhưng đó là số tham khảo, không thay ngưỡng).
- Xanh: trung vị hạ từng ô vùng × nghề (15/15 ô), gộp vùng, Pháp sư − Hộ vệ ≤ 3 (Đầm đúng 3), không hồi quy, thời gian xong màn (trung vị ≤ 600 s, mọi lượt ≤ 900 s), "chậm" ≤ 1/9, Nhật Nguyệt kẹt 0/9.
- Nhật Nguyệt (cấp 41) từ 8/7/8 → **0/0/1** (trung vị Hộ vệ/Xạ thủ/Pháp sư); Thành "chậm" 4/6 → 0/9. Cải thiện lớn so với K507.
- Số quái từng seed (xem Bảng seed): seed dày chỉ ảnh hưởng 3 lượt kẹt; NN s3 có 114 quái nhưng 0 kẹt.

## Cách đo (đúng K507, khác ở kid-policy)
- Chromium thật (Playwright `chromium_headless_shell`, tốc độ game ×10; số hạ đo theo giờ game), app thật `app.createCharacter` + `app.play`, `gen:<vùng>:s1|s2|s3`, bé cấp 5 Tốt / 11 Hiếm / 21, 31, 41 Huyền thoại, 10 ô đồ tham chiếu + `cheatStats` bù khớp `referenceHeroStats(..., live=true)`; 5 vùng × 3 nghề × 3 seed = **45/45 lượt có số**.
- Kid-policy chế độ **`kidlos`** (3A): như `kid` K507 (đánh quái ≤ 3 ô, máu < 50 % uống bình, < 40 % lùi 1,5 s, chiêu K khi mana > 30 %) nhưng **chỉ đánh quái nhìn thấy** (`world.grid.lineOfSight(hero, quái)`); đường đi nền là Bot. Dừng khi 8 hạ / 900 s game / hạ hết quái / tới cổng ra.
- "Xong màn" = hạ hết quái hoặc tới cổng ra; thời gian lấy giờ game lúc dừng (lượt 8 hạ/hết giờ ghi thời điểm dừng, chặn dưới).
- Máy chung tải 26–52 (> 40, các agent khác cùng chạy; không tạo tải giả); số hạ tính theo giờ game nên ít nhạy tải. 2 lượt Thành s2 (Hộ vệ, Xạ thủ) hỏng giữa chừng lúc đầy đĩa (trang trắng) → đo lại từ đầu, chỉ tính lượt đo lại. Thành s1 Hộ vệ Playwright báo ✘ nhưng đã ghi đủ RESULT + JSON (số hợp lệ).

## Bảng seed (số quái mỗi mê cung) và "seed dày"
| Vùng | s1 | s2 | s3 | Seed dày (ghi riêng) |
|---|---|---|---|---|
| Rừng (5) | 12 | 15 | 16 | không |
| Mỏ (11) | 26 | 35 | 23 | không |
| Đầm (21) | 34 | 17 | **63** | **s3** |
| Thành (31) | 39 | **64** | 45 | **s2** |
| Nhật Nguyệt (41) | 61 | 74 | 114 | (cấp 41 vốn đông; NN s3 114 quái 0 kẹt) |

## Pass/Fail từng ngưỡng
### 1. Trung vị hạ theo ô vùng × nghề (3 seed; số hạ [s1, s2, s3])
| Vùng | Hộ vệ (ngưỡng) | Xạ thủ (ngưỡng) | Pháp sư (ngưỡng) | Kết |
|---|---|---|---|---|
| Nhật Nguyệt | [0,0,0] **0** (≤3) Pass | [0,0,0] **0** (≤4) Pass | [0,1,1] **1** (≤5) Pass | Pass |
| Thành | [2,8,2] **2** (≤3) Pass | [0,1,0] **0** (≤3) Pass | [0,2,3] **2** (≤4) Pass | Pass |
| Đầm | [1,1,8] **1** (≤3) Pass | [3,0,7] **3** (≤3) Pass | [4,0,8] **4** (≤4) Pass | Pass |
| Mỏ | [0,0,0] **0** (≤3) Pass | [0,1,0] **0** (≤3) Pass | [0,1,1] **1** (≤4) Pass | Pass |
| Rừng cấp 5 | [0,0,3] **0** (≤3) Pass | [0,2,1] **1** (≤3) Pass | [0,1,2] **1** (≤3) Pass | Pass |

Đầm Xạ thủ 3 và Pháp sư 4 đúng ngưỡng (không còn dư). Tách riêng "seed dày": Đầm s3 hạ 8/7/8 (Hộ vệ/Xạ thủ/Pháp sư) và Thành s2 hạ 8/1/2; **bỏ 2 seed này** thì trung vị Đầm (s1,s2) 1 / 1,5 / 2 và Thành (s1,s3) 2 / 0 / 1,5 (đều thấp hơn ngưỡng).

### 2. Gộp theo vùng (9 lượt)
| Vùng | Trung vị 9 lượt | Ngưỡng | Kết |
|---|---|---|---|
| Nhật Nguyệt | 0 | ≤ 4 | Pass |
| Thành | 2 | ≤ 3 | Pass |
| Đầm | 3 | ≤ 3 | Pass (đúng ngưỡng) |
| Mỏ | 0 | ≤ 3 | Pass |
| Rừng | 1 | ≤ 3 | Pass |

### 3. Pháp sư − Hộ vệ ≤ 3 (trung vị)
Nhật Nguyệt 1−0=1 · Thành 2−2=0 · Đầm 4−1=**3** · Mỏ 1−0=1 · Rừng 1−0=1 → **Pass** (Đầm đúng ngưỡng).

### 4. Không hồi quy 4 vùng cũ (≤ "Hiện tại" + 1, trừ ô đã có ngưỡng riêng)
Mọi ô 4 vùng cũ đều có ngưỡng riêng ở mục 1 và đều Pass → **Pass** (không có ô nào ngoài ngưỡng). Ghi chú: Đầm Xạ thủ 0,5 (K507) → 3 (đã trong ngưỡng, nhưng xấu hơn trước; do s3 dày).

### 5. Thời gian xong màn (giờ game)
| Vùng | Trung vị (≤ 600 s) | Lượt dài nhất (≤ 900 s) | "Chậm" hết 900 s còn sống (≤ 1/9) | Kết |
|---|---|---|---|---|
| Rừng | 123 | 242 | 0 | Pass |
| Mỏ | 218 | 303 | 0 | Pass |
| Đầm | 359 | 562 | 0 | Pass |
| Thành | 479 | 664 | 0 | Pass (K507: 4/6 chậm) |
| Nhật Nguyệt | 553 | **900** (s3 Pháp sư, hạ 1, 96/114 quái) | 1/9 | Pass (sát: dài nhất đúng 900, chậm 1/9 = ngưỡng) |

### 6. Kẹt (chạm trần 8 hạ)
| Vùng | Lượt kẹt | Ngưỡng | Kết |
|---|---|---|---|
| Rừng | 0/9 | 0 | Pass |
| Mỏ | 0/9 | 0 | Pass |
| Đầm | **2/9** (s3 Hộ vệ 8, s3 Pháp sư 8; s3 Xạ thủ 7 hạ, tới cổng) | 0 | **Fail** (seed dày 63 quái) |
| Thành | **1/9** (s2 Hộ vệ 8) | 0 | **Fail** (seed dày 64 quái) |
| Nhật Nguyệt | 0/9 | ≤ 1/9 | Pass |

### Tổng 45 lượt
| Vùng | Seed | Hộ vệ hạ / dừng / s | Xạ thủ | Pháp sư | Quái |
|---|---|---|---|---|---|
| Rừng | s1 | 0 cleared 97 | 0 cleared 62 | 0 cleared 78 | 12 |
| Rừng | s2 | 0 cleared 148 | 2 cleared 123 | 1 cleared 129 | 15 |
| Rừng | s3 | 3 cleared 242 | 1 cleared 112 | 2 cleared 134 | 16 |
| Mỏ | s1 | 0 cleared 239 | 0 cleared 172 | 0 exit 218 | 26 |
| Mỏ | s2 | 0 exit 290 | 1 exit 222 | 1 exit 303 | 35 |
| Mỏ | s3 | 0 cleared 137 | 0 cleared 114 | 1 cleared 184 | 23 |
| Đầm | s1 | 1 cleared 359 | 3 cleared 296 | 4 cleared 495 | 34 |
| Đầm | s2 | 1 cleared 251 | 0 cleared 167 | 0 cleared 216 | 17 |
| Đầm | s3 (dày) | **8 kẹt** 423 | 7 exit 562 | **8 kẹt** 364 | 63 |
| Thành | s1 | 2 exit 611 | 0 exit 367 | 0 exit 479 | 39 |
| Thành | s2 (dày) | **8 kẹt** 664 | 1 exit 441 | 2 exit 605 | 64 |
| Thành | s3 | 2 exit 534 | 0 exit 337 | 3 exit 449 | 45 |
| Nhật Nguyệt | s1 | 0 exit 513 | 0 exit 379 | 0 exit 475 | 61 |
| Nhật Nguyệt | s2 | 0 exit 573 | 0 exit 433 | 1 exit 553 | 74 |
| Nhật Nguyệt | s3 | 0 exit 826 | 0 exit 591 | 1 hết 900 s | 114 |

## Ảnh bằng chứng (khung đỏ: máu + cấp bé; mũi tên chỉ ra số; dòng vàng ghi ca)
`Docs/qa/k515/img/`: `mist_swamp-L21-s3-guardian.jpg` (8 hạ, kẹt, Đầm s3), `mist_swamp-L21-s3-mage.jpg` (8 hạ, kẹt), `gear_citadel-L31-s2-guardian.jpg` (8 hạ, kẹt, Thành s2), `sun_moon_castle-L41-s3-mage.jpg` (hết 900 s, 1 hạ), `sun_moon_castle-L41-s1-guardian.jpg` (0 hạ, ca Pass), `forest-L5-s3-guardian.jpg` (3 hạ, ca cao nhất Rừng). Số thô từng lượt: `Docs/qa/k515/raw/*.json`; probe `zz_h515.spec.ts.txt` (Playwright, không commit vào src), tổng hợp `sum515.py.txt`.

## Độ tin cậy và giới hạn
- Vừa: 1 lần chạy/ca, 3 seed (trung vị 3 lượt); không thú cưng; so K507 (2 seed, kid không LOS) chỉ chiều tham khảo vì đổi chính sách LOS và thêm seed s3. Kẹt ở 3 lượt là 3 điểm dữ liệu đơn lẻ trên 2 seed dày, không phải mẫu nhiều seed.
- Đề xuất (không đổi ngưỡng): Mia xét ngưỡng kẹt "0" có loại seed dày (> ~60 quái ở vùng cấp ≤ 31) hay không, hoặc Hank xử lý mật độ quái (phương án 2B đã loại ở after.md). Đây là việc của PO/Dev, Helen không đề xuất số.
- Không đụng src/bot/golden.

## Lịch sử
- v1.00 · 2026-12-30 · Helen · báo cáo đầu: 45 lượt Chromium kidlos trên release/0.9.4 `ab03a4c3`; 7 ngưỡng xanh, kẹt 4 vùng cũ đỏ (3 lượt, seed dày).
