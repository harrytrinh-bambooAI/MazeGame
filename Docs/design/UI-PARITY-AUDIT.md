# Rà giao diện: web + iPad so với điện thoại xoay ngang (K-251228-243)
Phiên bản: v1.00 · 2026-12-28 · (Designer) Heather · nguồn: bản live v0.7.13 (me-cung-anh-sang.vercel.app) + code tag v0.7.13

## Tóm tắt: điều khó dùng nhất
1. **Hai bộ giao diện khác nhau, chọn theo CHIỀU CAO màn (≤ 500 px)** chứ không theo "máy cảm ứng": iPad và web luôn rơi vào bộ "máy tính cũ" nhiều chữ, còn bộ thân thiện cho trẻ (icon, ô to, búp bê nhân vật) chỉ có ở điện thoại. Gốc: `PHONE_LAND_MQ` / `COMPACT_MQ` ở `src/ui/hooks.ts:82,102`.
2. **Balo và Cửa hàng** trên iPad/web là bảng chữ dày (tab chữ, ô tìm kiếm, danh sách 1 dòng chữ nhỏ, cột chỉ số bị cắt cần cuộn), mất búp bê nhân vật và thẻ món to: trẻ chưa biết đọc không dùng được.
3. **Bảng DOM không phóng theo màn**: chữ/nút giữ cỡ px cố định (13–27 px) nên ở 1366×768 và 1920×1080 bảng đăng ký, balo, tạm dừng chỉ chiếm một mảng nhỏ giữa màn, chữ li ti; trong khi HUD trong canvas lại phóng to theo màn → hai cỡ chữ lệch nhau trên cùng một màn.
4. **Màn chơi trên iPad/web không phóng camera** (điện thoại ×1,3, boss ×1,45; iPad/web ×1) và HUD giữ cỡ "máy tính" → nhân vật, boss, quái nhỏ hơn hẳn; iPad 4:3 còn viền đen trên/dưới 78–96 px.
5. iPad (máy cảm ứng) vẫn hiện **chú thích phím WASD/J/K/Esc** ở đăng ký và Tạm dừng; web không có cần ảo (đúng hướng đã chốt) nhưng cụm nút nhỏ đi tương đối vì trần 144 px.

## Cách chụp
- Playwright headless (không mở cửa sổ), script tạm ngoài git. 6 khổ: `phone932` 932×430, `phone667` 667×375 (isMobile + hasTouch, UA iPhone) · `ipad1180` 1180×820, `ipad1024` 1024×768 (hasTouch, UA iPad) · `web1366` 1366×768, `web1920` 1920×1080 (chuột, không cảm ứng). deviceScaleFactor 1.
- Màn 01–06 chụp **trên bản live** bằng nhân vật mới tạo tạm trong trình duyệt ngầm (Playwright có `navigator.webdriver` → app tắt luồng ID, chỉ lưu localStorage; không đăng nhập, không ghi máy chủ). Làng vào bằng Tạm dừng › 🏠.
- Màn 07 (cửa hàng) và 08 (boss) không tới được bằng UI trong ngân sách (phải đi bộ tới quầy / qua 5 mê cung) → chụp trên **dev server cục bộ cùng tag v0.7.13** (`window.__mca`: `openBase(...,'shop')`, `play(...,'boss:forest')` + dịch chuyển cạnh boss). Code giống hệt live; ảnh boss có nhân vật đã gục (0/156) vì boss đánh trước khi chụp, không ảnh hưởng bố cục.
- Đủ 6 khổ × 8 màn = 48 ảnh `Docs/design/ui-parity/<màn>-<khổ>.png`. Màn "Balo/bảng nhân vật" là một (Balo chứa búp bê + chỉ số).

| Màn | Tệp ảnh (thay `<khổ>`) |
|---|---|
| Ngoài (splash) | `01-ngoai-<khổ>.png` |
| Chọn nhân vật / đăng ký | `02-chon-nhan-vat-<khổ>.png` |
| Mê cung + HUD + nút | `03-me-cung-hud-<khổ>.png` |
| Balo / bảng nhân vật | `04-balo-<khổ>.png` |
| Tạm dừng | `05-tam-dung-<khổ>.png` |
| Làng | `06-lang-<khổ>.png` |
| Cửa hàng | `07-cua-hang-<khổ>.png` |
| Boss | `08-boss-<khổ>.png` |

## Số đo (CSS px, từ script)
| Khổ | Canvas | Nút Chém (J) | Cỡ chữ DOM nhỏ–lớn ở Balo | `pointer: coarse` | Bộ giao diện DOM |
|---|---|---|---|---|---|
| phone932 | lấp đầy 932×430 | 97 | 18–24 | có | điện thoại (BagLand) |
| phone667 | lấp đầy 667×375 | 84 | 18–24 | có | điện thoại |
| ipad1180 | 1180×664, viền 78 trên/dưới | 144 | 13–27 | có | máy tính (BagTabClassic) |
| ipad1024 | 1024×576, viền 96 trên/dưới | 144 | 13–27 | có | máy tính |
| web1366 | lấp đầy 1366×768 | 144 | 13–27 | không | máy tính |
| web1920 | lấp đầy 1920×1080 | 144 (trần) | 13–27 | không | máy tính |

Tỉ lệ bảng/màn: Balo điện thoại chiếm toàn màn với chữ 18–24 px trên màn cao 430 (≈ 5 % chiều cao); web1920 chữ 13 px trên màn cao 1080 (≈ 1,2 %) → nhìn nhỏ gấp ~4 lần.

## Bảng khác biệt
Ảnh: cột "Điện thoại" và "iPad/web" ghi tên tệp trong `Docs/design/ui-parity/`.

| # | Màn | Mô tả khác biệt | Điện thoại | iPad / web | Mức | Nguyên nhân trong code | Cách sửa đề xuất |
|---|---|---|---|---|---|---|---|
| D1 | Balo / bảng nhân vật | Điện thoại: búp bê nhân vật giữa, 10 ô trang bị quanh, tab nhóm là icon, chỉ số 1 dòng dưới. iPad/web: lưới ô có nhãn chữ, 8 tab chữ, ô tìm kiếm, nút "Mới nhất", cột chỉ số dài bị cắt đáy (phải cuộn), không có búp bê | `04-balo-phone932.png` | `04-balo-ipad1180.png`, `04-balo-web1920.png` | **cao** | `src/ui/base.tsx:311` chọn `BagLand` chỉ khi `usePhoneLand()`; `PHONE_LAND_MQ = '(max-height: 500px) and (min-width: 600px)'` ở `src/ui/hooks.ts:102` | Đổi điều kiện thành "màn ngang (rộng ≥ 600, ngang ≥ cao)" cho mọi máy → luôn dùng `BagLand`; bảng phóng theo màn (mục D9) |
| D2 | Cửa hàng | Điện thoại: thẻ món to 3 cột (icon 40 px, tên, giá vàng to), tab icon. iPad/web: danh sách 1 dòng chữ nhỏ, nhãn "Chưa dùng được", tab chữ "Balo/Cửa hàng/Xưởng/Đồng hành/Bộ sưu tập", phần "Kệ ghim / Quầy thiết yếu" xếp dọc cần cuộn | `07-cua-hang-phone932.png` | `07-cua-hang-ipad1180.png`, `07-cua-hang-web1366.png` | **cao** | `src/ui/base.tsx:964-965, 1153-1154` (`useCompact`/`usePhoneLand` rẽ nhánh), tab chữ `base.tsx:76` | Như D1: một bố cục "ngang" duy nhất cho Cửa hàng/Xưởng/Đồng hành, bỏ nhánh classic khi màn ngang |
| D3 | Mọi bảng DOM (đăng ký, Balo, cửa hàng, tạm dừng, cài đặt) | Cỡ chữ/nút cố định px: ở 1366/1920 bảng đăng ký chỉ ~1/3 màn, ô tên rộng 360 px, nút "Bắt đầu" nhỏ; HUD canvas lại to theo màn → lệch cỡ | `02-chon-nhan-vat-phone667.png` | `02-chon-nhan-vat-web1920.png`, `05-tam-dung-web1366.png` | **cao** | Không có hệ số phóng DOM: CSS dùng px (`styles.css:854-856` ô tên `max-width: 360px`); khối phóng chỉ có ở `@media (max-height: 500px) and (min-width: 600px)` `styles.css:2183, 2656, 3314` | Một biến `--ui-k` = chiều cao màn / 430 (trần ~2,2) đặt ở `:root`, mọi cỡ trong bố cục ngang tính theo `calc(px * var(--ui-k))` (hoặc `zoom`/`transform: scale` cho khung bảng) → bảng trên iPad/web là bản phóng to của bảng điện thoại |
| D4 | Mê cung + HUD | iPad/web: HUD không phóng (×1), camera ×1 → nhân vật/quái nhỏ, khung mục tiêu chữ nhỏ tương đối; điện thoại HUD ×1,4–1,6 và camera ×1,3 | `03-me-cung-hud-phone932.png` | `03-me-cung-hud-ipad1180.png`, `03-me-cung-hud-web1920.png` | **cao** | `src/game/viewport.ts:37-40` `hudScaleFor` = 1 khi canvas ≥ 500 px; `viewport.ts:44-46` `isPhoneCanvas` → `cameraZoomFactor` (`viewport.ts:52-55`) = 1 | Bỏ ngưỡng 500: HUD và camera dùng cùng hệ số "như điện thoại" ở mọi khổ ngang (cùng tỉ lệ khung nhìn / ô lưới), chỉ phóng theo độ phân giải. Cần Dev kiểm luật tầm nhìn đêm ≥ 4,5 ô (MOBILE.md D2) |
| D5 | Boss | Như D4 ở phòng boss: điện thoại ×1,45 nên boss + thanh máu boss to rõ; iPad/web boss nhỏ, thanh máu boss mảnh | `08-boss-phone932.png` | `08-boss-ipad1024.png`, `08-boss-web1366.png` | **cao** | `viewport.ts:52-55` (nhánh `boss` chỉ cho điện thoại) | Theo D4: hệ số boss áp mọi khổ ngang |
| D6 | Mê cung / làng trên iPad 4:3 | Canvas giữ 16:9 → viền đen trên/dưới 78 px (1180×820) và 96 px (1024×768); hàng nút Dừng/Balo/Gợi ý và cụm nút nằm đè lên viền, khung chơi nhỏ đi | `06-lang-phone932.png` | `06-lang-ipad1024.png`, `03-me-cung-hud-ipad1180.png` | vừa | `viewport.ts:10-13` `logicalWidth` kẹp tối thiểu 1280 (16:9) | Cho phép tỉ lệ logic thấp tới 4:3 (chiều rộng tối thiểu ~960) hoặc tăng chiều cao logic trên 4:3 để lấp đầy; HUD neo mép như điện thoại |
| D7 | Đăng ký / tạm dừng trên iPad | iPad cảm ứng vẫn hiện dòng chú thích phím "WASD / J đánh / K kỹ năng / Esc tạm dừng" (vô nghĩa với trẻ cầm iPad); điện thoại không hiện | `02-chon-nhan-vat-phone932.png` | `02-chon-nhan-vat-ipad1180.png`, `05-tam-dung-ipad1180.png` | vừa | `<Help />` (`src/ui/screens.tsx:258, 594, 664`, nội dung `screens.tsx:600-603`) chỉ ẩn bằng `body.touch-on .help` (`styles.css:1476`) và `@media (max-height: 520px)` (`styles.css:1533`); lớp `touch-on` bị gỡ khi có bảng che (`src/game/input/TouchControls.ts:656-660` `setActive(false)`) và chưa có ở màn đăng ký → iPad (cao > 520) luôn thấy | Ẩn/hiện theo `controlMode()` (`src/app/touch.ts:33-35`): chỉ hiện khi `keyboard`; đặt lớp riêng trên `body` (vd `ctl-touch`) không phụ thuộc bảng che |
| D8 | Tạm dừng | Web/iPad thêm đoạn chữ "Đồng hồ trong mê cung đã dừng…", nút xếp 1 cột dài (Cài đặt, Đổi người chơi mỗi nút 1 hàng) → bảng cao 644–707 px, nhiều chữ | `05-tam-dung-phone932.png` | `05-tam-dung-web1366.png`, `05-tam-dung-ipad1180.png` | vừa | Nhánh classic ở `src/ui/screens.tsx:630-665` + CSS gọn chỉ trong `@media (max-height: 520px)` `styles.css:1516` | Dùng bố cục điện thoại (2 nút to + 1 hàng 3 nút + hàng icon), phóng theo D3 |
| D9 | Cài đặt, trợ giúp, sổ tài khoản, sưu tập, trạm NPC | Cùng kiểu: bản điện thoại dùng icon + chữ ngắn, bản iPad/web thêm chú thích dài ("— cần điều khiển và nút trên màn hình", "— do phụ huynh đặt") | (không chụp riêng) | (không chụp riêng) | vừa | `src/ui/settings.tsx:54-133`, `screens.tsx:213, 341`, `station.tsx:29`, `collection.tsx:29,48`, `album.tsx:140` đều rẽ theo `usePhoneLand()` | Gộp theo cùng điều kiện mới ở D1 (một chỗ sửa trong `hooks.ts` kéo theo cả 6 tệp) |
| D10 | Mê cung trên web | Web không có cần ảo (đúng hướng chốt: phím + chuột); cụm nút J/K/L/Máu/Dùng vẫn hiện, có nhãn phím; nút J trần 144 px nên ở 1920 nhỏ tương đối (≈ 13 % chiều cao, điện thoại ≈ 23 %) | `03-me-cung-hud-phone932.png` | `03-me-cung-hud-web1920.png` | thấp | Trần cỡ nút cụm (đo được 144 px ở mọi khổ lớn) | Cỡ nút tính theo % chiều cao như điện thoại (≈ 22 %), không trần cứng; giữ nhãn phím trên web |
| D11 | Ngoài (splash) | Bố cục giống nhau, chỉ phóng; ổn | `01-ngoai-phone932.png` | `01-ngoai-web1920.png` | thấp | — | Không cần sửa |
| D12 | Chọn nhân vật trên iPad | iPad có nút "Cài app" nhỏ cạnh "Bắt đầu"; điện thoại nút to cùng cỡ. Web không có (đúng) | `02-chon-nhan-vat-phone667.png` | `02-chon-nhan-vat-ipad1180.png` | thấp | Theo D3 (cỡ px) | Sửa cùng D3 |

## Ghi chú phụ (ngoài phạm vi so sánh)
- `02-chon-nhan-vat-phone667.png`: nút làm mới góc trên trái đè chữ "NGƯỜI CHƠI MỚI" ở 667×375 (lỗi nhỏ trên điện thoại, ghi lại để PO quyết có mở thẻ không).

## Đề xuất thứ tự sửa (cho PO / Dev FE quyết)
1. Một điều kiện "màn ngang" duy nhất thay `PHONE_LAND_MQ`/`COMPACT_MQ` (D1, D2, D8, D9) — sửa ở `hooks.ts` + các khối CSS `styles.css:1842, 2183, 2656, 3314`.
2. Hệ số phóng DOM `--ui-k` theo chiều cao (D3, D12).
3. HUD + camera dùng hệ số điện thoại mọi khổ (D4, D5), rồi lấp đầy 4:3 (D6).
4. Chú thích phím theo `controlMode()` (D7), cỡ nút theo % (D10).
Đây là đề xuất; phạm vi và thứ tự do PO chốt (ghi PO-DECISIONS).

## Lịch sử
- v1.00 · 2026-12-28 · Bản đầu: 48 ảnh (6 khổ × 8 màn), 12 khác biệt, nguyên nhân trong code tag v0.7.13 · (Designer) Heather · K-251228-243
