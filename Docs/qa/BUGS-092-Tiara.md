Phiên bản: v1.00 · 2026-12-29

# BUGS · TC-092 R1 · Tiara (Tester, QT-3) · thẻ K-251229-370

Nhánh chạy: `origin/release/0.9.2` (ecffe3bb). Kết quả TC ở `Docs/qa/R1-092-Tiara.md`. `T/` = `Docs/qa/r1-092-tiara/`. Mức: Critical / High / Medium / Low. PIC gợi ý: người sửa; người báo (Tiara) verify rồi retest.

| Mã | Mức | TC | Màn | Tóm tắt | PIC gợi ý | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-092-T-01 | Medium | TC-092-X-19 | Ván (mọi nghề, thấy ở Pháp sư) | Số sát thương nổi chồng lên nhau khi ≥ 4 số cùng lúc: nhiều cặp che 100% nhau, không đọc được | Dev FE (FxView) | Mở |
| BUG-092-T-02 | Low | TC-092-5-6, X-1 (phần chữ); làm đỏ e2e gốc `TC-092-4`, `TC-092-5`, `K-351`, `TC-091-12-1` | Tab Trấn Phái (Balo → Sách) | Câu mô tả Lối bị cắt bằng "…" ở mọi khổ: "Giáo xuyên rồi nảy, mỗi nảy mạnh h…" (Lối 2 Hộ vệ) và "Mỗi phát bắn thêm dấu, đủ dấu thì nổ" (Lối đầu Xạ thủ ở 932×430) | Dev FE / Designer (rút chữ hoặc cho xuống dòng) | Mở |
| BUG-092-T-03 | Medium | TC-092-13-1, 13-7, X-2 (sảnh 6) | Sảnh phòng 6 bé (`?party6`) | Ở 667×375 nút ⇄ đổi đồ của cột trái đè lên chân dung cột phải (thấy bằng mắt trên ảnh); với sa-bottom 21 các nút kick / ⇄ của chỗ 4 giao với nút Bắt đầu (máy chủ) và nút Theo đội trưởng (máy khách). 932×430 sạch | Dev FE (Brian, lobby.tsx) | Mở |

## BUG-092-T-01 · Số sát thương nổi chồng nhau (TC-092-X-19)

- **Mức:** Medium (ca P2, mẫu B-350 nhưng ở số sát thương).
- **Bước tái hiện (máy kiểm):** `PW_PORT=<cổng> npx playwright test --project=chromium --workers=1 tests/e2e/r1_092_tiara_lane2.spec.ts -g "X-19"`. Thủ công: Kem (Pháp sư, cấp 40, đủ 4 Thử Luyện), mua T1–T3 Sét Nhảy và Phép Kích Phép, đổi sang Phép Kích Phép; vào ván Rừng (`gen:forest:x19-667`), dồn ≥ 5 quái vào một cụm, bấm K + Space liên tục.
- **Kết quả thật:** tới 12 số nổi cùng lúc; đo hộp chữ `FxView.numbers`: cỡ A 667×375 có 19 cặp che nhau ≥ 50% diện tích trong 45 lần lấy mẫu (cặp tệ nhất che 100%); cỡ B 932×430 có 16–27 cặp ≥ 50% trong 43–44 lần lấy mẫu (hai lượt đo). Ảnh khung đỏ quanh cụm chồng: `T/shots/lane2_x19-667x375-4.png`, `lane2_x19-667x375-5.png`, `lane2_x19-932x430-3.png`, `lane2_x19-932x430-5.png`; số liệu `T/logs/lane2-results.jsonl`.
- **Kết quả mong đợi (TC-092-X-19):** mỗi số sát thương đọc được; không cặp số nào che nhau đến mất chữ.
- **Gợi ý nguyên nhân (đọc mã, chưa sửa):** `FxView.number()` chỉ lệch ngẫu nhiên ±8 px theo trục ngang (`Math.random() - 0.5) * 16`), không có luật tránh chồng; quái đứng sát nhau thì số rơi gần như cùng điểm.
- **Người báo verify:** Tiara; retest bằng cùng lệnh, đạt khi 0 cặp ≥ 50%.

## BUG-092-T-02 · Câu mô tả Lối bị cắt "…" (TC-092-5-6 / X-1 phần chữ)

- **Mức:** Low. Chữ mất ý, nhưng nút, vùng chạm và cuộn dọc đều đúng.
- **Bước tái hiện:** Làng → Balo → Sách kỹ năng → tab Trấn Phái, Hộ vệ, xem Lối "Giáo Xuyên Nảy" (hoặc Xạ thủ ở 932×430). `.tp-loi-tx small` có `scrollWidth > clientWidth`. Máy kiểm: `talent_tab.spec.ts` ca `TC-092-4`, `TC-092-5`, `K-351` (12 khổ × sa-b) và `TC-091-12-1 · dau` (932×430) đỏ chung một lỗi `chữ bị cắt: …`.
- **Kết quả thật:** 17 ca đỏ vì lỗi này ở lượt `talent_tab` đầy đủ (+ 3 ca đỏ do va chạm thư mục test-results, không phải lỗi game) (`T/logs/e2e-talent-tab.log`); ảnh có khung đỏ: `T/shots/bug-T02-chu-bi-cat-667x375.png`.
- **Kết quả mong đợi:** câu mô tả 6–10 chữ hiện đủ (US-092-3 / luật giao diện: chữ ngắn, không cắt).
- **Ghi chú:** bản sao `r1_092_tiara_talent_nocut.spec.ts` chỉ bỏ đúng dòng đo "chữ bị cắt": 18/18 ca xanh (2 ca 812×375 bị hết giờ 90 s do máy tải, chạy lại xanh), nên các luật đổi Lối / cuộn dọc / nút ≥ 44 đều đúng.
- **Người báo verify:** Tiara.

## BUG-092-T-03 · Sảnh phòng 6 bé: nút ⇄ đè chân dung, hàng chạm hàng nút (TC-092-13-1, 13-7, X-2)

- **Mức:** Medium (luật giao diện: không chồng nút).
- **Bước tái hiện:** `VITE_RELAY_URL=ws://127.0.0.1:<cổng>/lan RELAY_PORT=<cổng> PW_PORT=<cổng vite có VITE_RELAY_URL> npx playwright test --project=chromium --workers=1 tests/e2e/r1_092_tiara_p6.spec.ts -g "P6 667x375"`. Thủ công: mở `/?res=1&lobby&party6` (667×375), tạo phòng, 5 bé vào bằng mã.
- **Kết quả thật:** (a) 667×375 sa-b 0: ảnh `T/shots/p6_lobby6-host-667x375-sab0-norm.png`, nút ⇄ (đổi đồ) cột trái đè lên chân dung cột phải ở hàng 2 và 3 (nút với nút thì chưa giao nên máy đo `giao` báo sạch). (b) 667×375 sa-b 21 (thường và giảm chuyển động): máy chủ `giao kick-4×lobby-start`, `giao trade-open-4×lobby-start`; máy khách `giao trade-open-4×lobby-follow`; ảnh `T/shots/p6_lobby6-host-667x375-sab21-norm.png` (cùng cặp, hàng thứ 3 chạm hàng nút dưới). (c) 932×430 sa-b 0 / 21: sạch. Số đo: `T/logs/p6-cells.jsonl` (mục `lobby-*`, khoá `bad`).
- **Kết quả mong đợi:** AC-092-13-1 / 13-7: nút ≥ 44 px, không chồng, không cuộn dọc.
- **Người báo verify:** Tiara.

## Lịch sử
- v1.00 · 2026-12-29 · Tiara (QT-3) · K-251229-370 · 3 bug đầu từ lượt R1 0.9.2 (phần Tiara).
