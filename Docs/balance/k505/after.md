# K-251230-514 · Probe trước / sau (gói 1A + 2A + 3A)
Phiên bản: v1.00 · 2026-12-30 · (Dev FE) Hank (FE-2)
Đo: sim probe của Ben (`zz_b505.probe.test.ts.txt`, chính sách kid có `lineOfSight` = 3A: chế độ `kidlos`), 3 seed (s1 s2 s3) × 3 nghề × 5 vùng, dừng ở 8 hạ / 900 s. Số hạ mỗi seed [s1, s2, s3] → trung vị. "Trước" = release/0.9.3 cd999975; "Sau" = 1A + 2A (bậc cấp ≥ 41: hp 1,5 · atk 1,2 · minHitPct 0,04 · minHits 6).

| Vùng (cấp) | Hộ vệ trước → sau | Xạ thủ trước → sau | Pháp sư trước → sau | Kẹt (8 hạ) trước → sau | Trung vị xong màn (s) trước → sau |
|---|---|---|---|---|---|
| Rừng (5) | [0,2,6] → [0,2,6] · 2 | [0,3,2] → [0,1,1] · 1 | [2,3,5] → [0,2,4] · 2 | 0 → 0 | 138 → 125 |
| Mỏ (11) | [0,1,0] → [0,1,0] · 0 | [0,3,2] → [0,3,0] · 0 | [1,6,6] → [0,3,1] · 1 | 0 → 0 | 263 → 232 |
| Đầm (21) | [2,0,8] → [2,0,8] · 2 | [4,1,8] → [3,0,8] · 3 | [8,8,8] → [6,3,8] · 6 | 5 → 3 | 280 → 336 |
| Thành (31) | [3,8,4] → [3,8,4] · 4 | [0,2,1] → [0,2,0] · 0 | [4,8,6] → [1,8,3] · 3 | 2 → 2 | 503 → 501 |
| Nhật Nguyệt (41) | [8,8,8] → [1,3,5] · 3 | [8,8,8] → [0,0,1] · 0 | [8,8,8] → [0,1,1] · 1 | 9 → 0 | không xong → 565 (2/9 hết 900 s) |

Chưa đạt (báo thật):
- Đầm: Pháp sư trung vị 6 (> 4; hơn Hộ vệ 4 hạ > 3). Đầm s3 có 63 quái (s1/s2: 17–34) và cả 3 nghề 8 hạ cả trước lẫn sau ⇒ do mật độ quái của seed (sinh mê cung = phương án 2B, không làm). Thành s2: Hộ vệ và Pháp sư 8 hạ cả trước lẫn sau (cùng loại seed).
- Kẹt 4 vùng cũ ≠ 0 (Đầm 3 = s3 ba nghề, Thành 2 = s2 Hộ vệ + Pháp sư) do hai seed trên; Hộ vệ không đổi vì 1A không chạm Hộ vệ (đòn đã đúng sàn).
- Thử minHitPct toàn cục 0,075: Đầm Xạ thủ 3 → 6, Pháp sư 6 → 5 (nhiễu theo seed), không chọn.
- Rừng: bé cấp 1 (forest_01 < fromLevel 3) không đổi: 0 hạ.
Số thô: `Docs/balance/k505/` (probe + `sum514.py.txt`); biến thể dò Nhật Nguyệt: bậc {hp 2, pct 0,06} G 4/7/8 · {hp 2, pct 0,045} medT 709 · {hp 1,5, pct 0,035} medT 672 → thêm minHits 6 mới đưa thời gian dưới 600 s.

## Lịch sử
- v1.00 · 2026-12-30 · bản đầu · Hank
