# Tiến độ tập 1 — "Đêm chiếc đèn đi lạc" (2 bìa + 12 trang)

Hồ sơ: `pages.mjs` (STYLE + CAST + 14 trang: tranh/thoại/SFX/âm thanh/animation). Ghép chữ: `node compose.mjs <id|all>` (art/<id>.png + layout/<id>.json → out/<id>.png 1080×1920).

## Quy trình mỗi trang
1. Gọi Figma `generate_image` (fileKey ZLjr5VgLk0TsYkbuG0321c, model gemini-3.1-flash-image, width 1152 height 2048) với prompt = STYLE + CAST của nhân vật trong trang + `art` của trang.
2. `download_assets` → curl rawImages → lưu `art/<id>.png`.
3. Xem ảnh, viết `layout/<id>.json` (bóng thoại/SFX/badge theo vị trí khung), chạy compose, kiểm tra.
4. Sau khi đủ 14 trang: dựng bản đọc animation + âm thanh (HTML).

## Trạng thái ảnh (cập nhật sau mỗi trang)
Chưa có ảnh trang nào. Credit Figma AI gói cá nhân hết ngày 2026-10-17; reset 2026-10-18T00:00Z (~7h sáng VN). ~10–12 ảnh/ngày.
Thứ tự đề xuất: cover1, p01…p09 (ngày 1) → p10…p12, cover2, kem-battle (ngày 2).
User chọn: chờ reset, làm theo đợt.

## Cập nhật 2026-10-19
Đã sinh & tải về `art/`: cover1, p01–p09 (768×1376, sẽ upscale lên 1080×1920 khi ghép). Hết credit sau 10 ảnh/ngày; reset 2026-10-20T00:00Z.
CÒN THIẾU: p10, p11, p12, cover2 (+ heroes/kem-battle.png). Prompt: `node prompt.mjs <id>`; thêm "NO WORDS" vào cuối STYLE (AI hay chèn chữ tiếng Anh, vd "shake" ở p01 khung 3 — phải che khi ghép).
Bước kế: viết layout/<id>.json cho các trang đã có, `node compose.mjs all`.

## Cập nhật cuối 2026-10-19
- Đã ghép chữ xong: cover1, p01–p09 → `out/*.png` (1080×1920). Layout JSON ở `layout/`. Bộ ghép chữ đã sửa đuôi bóng thoại.
- Credit hết sau 10 ảnh; reset 2026-10-20T00:00Z. CÒN: p10, p11, p12, cover2, heroes/kem-battle.png → sinh ảnh (`node prompt.mjs <id>`, thêm "NO WORDS"), tải vào `art/`, viết `layout/<id>.json`, `node compose.mjs all`.
- Sau đó: bản đọc animation + âm thanh (HTML) và xuất PDF.
- Lưu ý: AI hay chèn chữ lạ (p01 "shake", p09 "click") → che bằng SFX tiếng Việt cùng vị trí. Ảnh gốc 768×1376, upscale lên 1080×1920.

## Version 2 của lớp chữ (2026-10-19)
`node compose2.mjs <id|all>` → `out/v2/<id>.png` (v1 giữ nguyên ở `out/`). Layout ở `layout2/<id>.json` (x,y = góc trên-trái bóng thoại; tail = điểm trỏ vào người nói; maxw = bề rộng tối đa).
Font nhúng: Baloo 2 (thoại 26px cố định, lời dẫn 22px, nhãn tên 15px), Bangers (SFX/tiêu đề) — trong `fonts/`. Bóng thoại ôm sát chữ, đặt vào chỗ trống/nền.
Khi có p10, p11, p12, cover2: xem lưới tọa độ (PIL vẽ lưới 100px lên art) → viết layout2 → compose2.

## Version 3 (2026-10-19)
`node compose2.mjs <id|all> v3` → `out/v3/`. Giống v2 nhưng bóng thoại chỉ là hình bo tròn, không đuôi nhọn; nhãn tên trên viền cho biết người nói. Dùng chung `layout2/`.

## 2026-10-21 — ĐỦ 14 TRANG
Đã sinh & ghép chữ (v3): p10, p11, p12, cover2 → `out/v3/`. p10 sinh lại lần 2 vì bản đầu lệch mẫu (Bơ áo xanh ngọc, Kem tóc vàng) — bản lỗi giữ ở `art/p10_v1_offmodel.png`.
Còn lại: `heroes/kem-battle.png` (chưa sinh), bản đọc animation + âm thanh (HTML), PDF, sửa Story: Kem 6→5 tuổi.
