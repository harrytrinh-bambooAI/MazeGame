Phiên bản: v1.00 · 2026-12-28

# B-K-251228-277 · Soát mất icon trên trang thật (bản 0.8.1)
Người soát: (Tester) Tiara (QT-3). Nguồn: https://me-cung-anh-sang.vercel.app (soát 28/12 20:45–20:58), commit v0.8.1 (53a6c5a6). Dừng sớm theo lệnh coordinator (gốc lỗi đã tìm ra, thẻ B-281).

**Đã soát 207/260 lượt màn×khổ (≈80%)**: 8 cấu hình × 26 màn-con (đăng ký, trong trận, sau lên cấp, tạm dừng, Balo + 6 tab + Bán nhanh, căn cứ 5 tab, cài đặt, hành trình, làng, thắng, danh sách nhân vật, sảnh chơi cùng, tải lại, Balo sau tải lại). Chưa soát: chromium iPad (lỗi dựng, 0/26), web@2x (6/26 thì bị dừng), build local `vite preview` (0/26), dev local chỉ 1 khổ (24/26, bản thử).

## Kết quả (hồ sơ MỚI TINH, trang thật)
| Cấu hình (engine · khổ · dpr) | Đã soát | Icon trống (ph / ảnh lỗi / chữ L thay icon) | Ô Balo trống / tổng | Ghi chú |
|---|---|---|---|---|
| chromium · 1440×900 · 1 | 26/26 | 0 / 0 / 0 | 1/41 | 0 lỗi mạng |
| chromium · 932×430 · 3 (cảm ứng) | 25/26 | 0 / 0 / 0 | 1/41 | 1 màn timeout (nút Bán nhanh) |
| chromium · 844×390 · 3 | 26/26 | 0 / 0 / 0 | 1/41 | |
| chromium · 667×375 · 2 | 26/26 | 0 / 0 / 0 | 1/41 | |
| webkit · 932×430 · 3 | 26/26 | 0 / 0 / 0 | 1/41 | 0 lỗi console |
| webkit · 844×390 · 3 | 26/26 | 0 / **1 ảnh giải mã quá 8 s** (`icons_items@2x.png`) / 0 | 1/41 | 18 cảnh báo console, 10 request huỷ; lỗi "XMLHttpRequest ... access control checks" khi tải atlas @2x (ranger_m, props_quest, npc_mien) |
| webkit · 667×375 · 2 | 26/26 | 0 / 0 / 0 | 1/41 | 35 request huỷ, 40 cảnh báo console (tải atlas bị huỷ khi đổi màn) |
| webkit · iPad 1180×820 · 2 | 26/26 | 0 / 0 / 0 | 1/41 | |
Ghi chú: "ph" = phần tử Icon nền trống (`.icon.ph`); "1 ô trống" trong Balo ở mọi cấu hình, gồm cả chromium, nên là ô không có icon theo thiết kế hoặc lỗi chung, chưa truy tên (không phải lỗi riêng iPhone). Màn "Thắng" có 1 Icon `ph` ở mọi cấu hình (kể cả dev local) = lỗi nền, giống bản dev. Chữ L thay icon: 0 ca ở hồ sơ mới tinh (cả 8 cấu hình), vì hồ sơ thử không có chiêu Giáp Đá ở ô L.
Khung chơi: canvas luôn phủ kín 932×430, 844×390, 667×375 ở hồ sơ mới (không thấy viền đen như ảnh iPhone của Harry) → ảnh Harry có khung nhỏ là trạng thái khác (xoay/thanh Safari), chưa tái hiện.

## Bằng chứng nghi nguyên nhân: service worker giữ atlas bản cũ
- Lệnh `sw.template.js`: atlas (`assets/atlases/*`) đi nhánh **cacheFirst**, URL **không có mã băm**, tìm cache bằng `ignoreSearch` và `anyCache` (mọi cache `mca-*`); `carryOver` chép nguyên atlas cũ sang cache mới khi kích hoạt (dòng `KEEP = /assets\/atlases/`). Chỉ `manifest.json` đi mạng trước. Atlas cùng tên không bao giờ tự làm mới.
- Thử trên máy (chromium 932×430, hồ sơ có SW, build v0.7.7 cổng 5392): cache `mca-6fb6df159f6d-r2` có 540 mục; atlas icon do SW trả lại ở bản v0.7.7 có số khung: core 17, **items 102, portraits 6, skills 53, ui 28**; bản v0.8.1 trên máy chủ: core 17, **items 196, portraits 6, skills 145, ui 46**. Nghĩa là máy đã có SW bản cũ sẽ nhận atlas thiếu 94 khung đồ, 92 khung chiêu, 18 khung UI → `Icon` ra ô trống (`.icon.ph`), nút chiêu ra chữ L (không có khung chiêu → `iconFrame()` trả null, `HudScene.ts:773`). Khớp ảnh Harry (ô đồ chỉ còn số, nút Giáp Đá chữ L, các icon Phaser cũ vẫn hiện).
- CHƯA chạy được bước B/C (đổi sang build v0.8.1 cùng cổng 5392 rồi đo ô trống) do bị dừng. Phần A chạy xong và có ảnh. Kết luận "SW làm mất icon" hiện là **suy ra từ dữ liệu cache + mã**, chưa là đo trực tiếp trên bản nâng cấp.
- Quét tĩnh 112 chiêu `classKit.json`: 0 chiêu thiếu khung trong atlas v0.8.1 (nên chữ L không do dữ liệu bản mới).

## Chưa làm / việc còn lại
Chạy tiếp `Docs/qa/b277/upgrade.mjs` (A→B→C) cho chromium + webkit; build local + dev local đủ khổ; chuyển trạng thái "chơi lâu" (bộ nhớ iOS, Sven B-278 truy). Script: `Docs/qa/b277/audit.mjs` (soát từng màn), `upgrade.mjs` (nâng cấp có SW). Kết quả thô: `Docs/qa/b277/results/*.json`.

## Ảnh (Docs/qa/b277/img/)
- `live-webkit-ph932-fresh-05-balo-trong-tran.png`: Balo đủ icon, trang thật, webkit, hồ sơ mới.
- `live-webkit-ph932-fresh-02-trong-tran.png`, `live-webkit-ph844-fresh-02-trong-tran.png`, `live-webkit-ph667-fresh-02-trong-tran.png`: khung chơi phủ kín.
- `upgrade-v0.7.7-chromium-ph932-A-ban-cu-v0.7.7.png`: hồ sơ có SW bản cũ (v0.7.7), trước khi nâng cấp.
- `live-chromium-ph932-fresh-05-balo-trong-tran.png`, `dev-chromium-ph932-fresh-05-balo-trong-tran.png`, `live-webkit-ph932-fresh-05-balo-tab1.png`: đối chiếu.

## Lịch sử
- v1.00 · 2026-12-28 · bản nộp sớm theo lệnh dừng · Tiara (QT-3)
