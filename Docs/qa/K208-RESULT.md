Phiên bản: v1.00 · 2026-12-27
# K208 · Nợ test REL-0.8.0 (Helen, thẻ K-251227-208)
Nhánh test/k208-debt từ origin/feat/0.4.3 (89fa985b); PW_PORT=5278, --workers=1; load máy 40–45 trong lúc chạy.

| # | Ca | Lần 1 | Lần 2 | Kết luận | Bằng chứng / bug |
|---|----|-------|-------|----------|------------------|
| 1 | mobile_shell:600 MATRIX HUD + nút ngoài vùng an toàn (17 thiết bị) | Fail | Fail (iPhone 12 mini, iPad 9) | (b) lỗi sản phẩm, tất định, không do tải | B-K-251227-208-2 |
| 2 | mobile_shell:705 xoay 180° + toàn màn hình | Fail | Fail | (b) cùng nguyên nhân | B-K-251227-208-2 |
| 3 | mobile_shell:745 iPad Split View 678 | Fail | Fail | (b) cùng nguyên nhân | B-K-251227-208-2 |
| 4 | castleLights.test AC-M4CASTLE-01-1 | Fail | Fail | (b) lỗi tài sản: atlas tiles_sun_moon_castle đổi ở a3b014a0 (Art Full HD 27/12), floor_2 có 52 điểm vàng #E6B84A, AC chỉ cho floor_0 | B-K-251227-208-1 |

Nguyên nhân ca 1–3: `HudScene.minTextCss()` (thêm ở hotfix 0.7.6, 0f0650cf) gồm expText cỡ 12 và powerText cỡ 14 nhân tỉ lệ canvas; màn nhỏ còn 8,8–9,6 CSS px < ngưỡng 10,9 (quy tắc D3 chữ ≥ 11 px). Mọi lỗi ở lần 1 (19 thiết bị/ca) cùng một khẳng định `chữ HUD`; vùng an toàn/chồng lấn sạch. Spec không sửa vì ngưỡng D3 vẫn là quy tắc cứng.

Ghi chú splash.spec "Thoát hiện lời tạm biệt, Quay lại": nút Thoát đổi ở release/0.7.9 (K-210, ẩn ở tab thường); sửa spec khi gộp về, không làm ở đây.

Tổng: 0/4 Pass, 4/4 có kết luận (4 lỗi sản phẩm, 2 thẻ bug cho Will). Không sửa src, không đụng golden.

## Lịch sử
- v1.00 · 2026-12-27 · bản đầu · Helen
