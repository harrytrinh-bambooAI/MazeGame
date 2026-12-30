Phiên bản: v1.00 · 2026-12-30

# Design spec — DR-04 màn chào có logo + anh hùng lớn · DR-05 HUD PC gọn, thấy mê cung rộng hơn
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-251230-520 · sprint 0.9.4 · (Designer) Heather (DES-2) · cho Dev FE slot E3-1 (DR-04) và E3-2 (DR-05, Ben soát) theo `Docs/product/EST-093.md`.
Mục tiêu / Nguồn (ngày) / Xong khi / Ngoài phạm vi: spec hình + bố cục + token cho DR-04 và DR-05 / Harry duyệt hướng H-47 (30/12), `Docs/design/UX-REVIEW-093.md` v1.00 (UX-03, UX-05, DR-04, DR-05), `PO-DECISIONS.md` PD-561, PD-564, `EST-093.md` E3-1/E3-2, `SPEC-093-D1.md` v1.01 (DR-02 tên điền sẵn + 🎲), mã nhánh `origin/docs/us-093` f516f490 (30/12): `src/ui/screens.tsx` `CreateCharacter`, `src/game/viewport.ts`, `src/game/createGame.ts`, `src/game/input/TouchControls.ts`, `src/game/view/CombatFeel.ts`, `src/content/data/juice.json` / mockup đủ khổ, đo 0 cuộn dọc + 0 nút < 44 px, có số ô mê cung thấy trước / sau / không sửa code, không đổi sim, không đổi HUD điện thoại, không vẽ nhân vật mới.
**Khi lệch nhau:** PO-DECISIONS và AC của BA thắng spec này về luật; spec này thắng ảnh mock về hình và số đo. Lệch thì ghi DQ, không để Dev tự chọn.

Ảnh (trong repo): `Docs/design/dr-04-05/`
- DR-04: `dr04-667x375-truoc-sau.png`, `dr04-932x430-truoc-sau.png`, `dr04-1920x1080-truoc-sau.png` (trái: 0.9.2 thật, phải: mock), `dr04-<khổ>.png` (mock lẻ), `dr04-932x430-3-nghe.png` (Hộ vệ / Xạ thủ / Pháp sư).
- DR-05: `dr05-1920-truoc-sau.png`, `dr05-1366-truoc-sau.png`, `dr05-<khổ>-sau.png`.
- Logo: `logo-emblem.svg` (nguồn), `logo-emblem-512.png` (xem trước).

## 0. Khổ màn
| Khổ | Máy mẫu | DR-04 đổi gì theo khổ | DR-05 |
|---|---|---|---|
| 667×375 | iPhone SE ngang | bố cục 2 cột, hero cao 58 vh | không đổi (HUD điện thoại giữ nguyên) |
| 932×430 | iPhone 14 Pro Max ngang | như 667 | không đổi |
| 1366×768 | laptop | như 1920 (`--ui-z` = 1,59) | HUD gọn: hệ số HUD 1,40 → 1,06, nút cảm ứng 115 → 88 px, camera ×1,3 → ×1,1 |
| 1920×1080 | PC Full HD | bố cục điện thoại 861×484 phóng `--ui-z` = 2,23 (luật D11 có sẵn) | HUD gọn: hệ số HUD 1,40 → 0,75, nút 162 → 88 px, camera ×1,3 → ×1,1 |

## 1. Yêu cầu → màn
| Yêu cầu (BR / REQ + tên ngắn) | Màn | Ghi chú |
|---|---|---|
| DR-04 / UX-03 logo + anh hùng lớn ở màn đầu | Đăng ký | thay khung form; màn splash giữ nguyên |
| DR-04 3 nút nghề hình đầu, 1 nút Chơi | Đăng ký | dùng lại nút nghề, `start` có sẵn; đổi hình, không thêm hành vi |
| DR-02 / PD-561 tên điền sẵn + 🎲 | Đăng ký | giữ đúng `SPEC-093-D1` §5, chỉ dời vị trí |
| DR-05 / UX-05 HUD PC gọn | Trong mê cung | chỉ khi là PC (§5 điều kiện) |
| DR-05 thấy mê cung rộng hơn | Trong mê cung | chỉ lớp hiển thị, không chạm sim (EST E3-2) |
| Điện thoại giữ nguyên HUD | Trong mê cung | điều kiện PC sai → mọi số như 0.9.2 |

## 2. Luồng
| Luồng (ai, muốn gì) | Các bước (màn → thao tác → thấy gì) | Nhánh lỗi / quay lại (hỏng ở đâu, còn giữ gì, đi tiếp thế nào) |
|---|---|---|
| Bé mới vào lần đầu | splash → Bắt đầu → màn chào: hero Hộ vệ to, tên "Sữa" sẵn → chạm ▶ Chơi (0 phím gõ) | tên trùng / sai: nút ▶ Chơi mờ + chữ báo dưới ô tên như hiện có (`register-msg`), bé chạm 🎲 |
| Bé đổi nghề | chạm đầu Xạ thủ → hero đổi thành Bơ, tên đổi "Bơ" (nếu chưa gõ tay), nền đổi màu nghề | nghề `ready = false`: nút đầu mờ + nhãn "Sắp có" như hiện có, không chọn được |
| Bé đổi Nam / Nữ | chạm 👧 Nữ → hero đổi bộ `_f` | N/A: luôn có đủ 6 bộ hình |
| Từ danh sách người chơi tạo người mới | màn chào có nút ← Quay lại ở góc phải trên | ← Quay lại → về danh sách như hiện có |
| Chơi trên PC | vào mê cung: HUD nhỏ, thấy 18×10 ô | cửa sổ đổi cỡ xuống dưới ngưỡng PC → về số điện thoại ngay lần `resize` sau |
| Gặp boss trên PC | camera ×1,23 khi boss thức (cùng tỉ lệ 1,45 / 1,3 hiện có) | giảm chuyển động: đổi zoom ngay, không trượt (như hiện có) |

## 3. Token dùng trong spec
| Token (tên ngữ nghĩa) | Giá trị | Nguồn (style / design system) |
|---|---|---|
| `color/bg` | #14122b | `styles.css` `--bg` |
| `color/surface` | #1a1d40 | `styles.css` `.chip` nền (mock dùng #1a1d40cc) |
| `color/line` | #2f3566 | `styles.css` `--line` |
| `color/text` | #f4f1e8 | `styles.css` `--text` |
| `color/muted` | #c9c6e0 | `styles.css` `--muted` |
| `color/focus` | #2de2ff | `styles.css` `--cyan` (ô tên, 🎲, chip giới tính đang chọn) |
| `color/primary` | #ff7a1a | `styles.css` `--orange`; nút ▶ Chơi dùng y `.splash-start` |
| `color/on-primary` | #14122b | `.splash-start` chữ |
| `color/ok` | #9bff3c | `styles.css` `--lime` ("✓ Tên dùng được") |
| `color/class` | `classes.json` `color`: #2F6BFF / #2E8B57 / #6A3DE8 | nền tỏa sau hero + viền nút đầu đang chọn |
| `font/logo` | 'Baloo 2' 800, 25 px, line-height 0,95, gradient #bff7ff → #2de2ff → #ffd23f | như `.splash-title`, nhỏ lại |
| `font/play` | 'Baloo 2' 800, 26 px | mới (nhãn nút ▶ Chơi) |
| `size/hero` | min(58 vh, 300 px) vuông, `object-fit: contain` | mới (DR-04) |
| `size/head` | 60 px + viền 3 px (66 px) | mới (nút đầu nghề) |
| `size/play` | cao 60 px + viền 2 px (64 px), rộng 100 % cột phải | như nút ▶ Chơi SPEC-093-D1 |
| `size/logo` | huy hiệu 58×58 px | mới |
| `size/touch-min` | 44 px | luật dự án |
| `hud/px-pc` | 1,13 CSS px cho 1 đơn vị HUD (= 1,35 × 0,836 của khổ 932) | mới (DR-05); UX-REVIEW gợi ý 1,3–1,4 lần khổ 932 |
| `hud/tb-pc-max` | 88 px (= 1,35 × 65 px của 932) | mới (DR-05), thay `--tb` khi PC |
| `hud/margin-pc-max` | 1,35 (hệ số lề `m` trong `TouchControls.layout`) | mới (DR-05) |
| `cam/pc` | phone 1,1 · boss 1,23 | mới (DR-05), `juice.json` `zoom` thêm cặp PC hoặc hằng trong `viewport.ts` (Dev chọn, Ben soát) |
| `pc/when` | `matchMedia('(hover: hover) and (pointer: fine)')` VÀ cạnh ngắn cửa sổ ≥ 700 CSS px | mới (DR-05) |

## 4. Cặp màu chữ / nền (máy tính tương phản AA)
| Cặp | Chữ / icon | Nền | Cỡ (thường / lớn / icon) |
|---|---|---|---|
| Đăng ký (Nút ▶ Chơi) | #14122b | #ff7a1a | lớn |
| Tên trong ô | #f4f1e8 | #14122b | lớn |
| "✓ Tên dùng được" | #9bff3c | #14122b | thường |
| Nhãn nghề chưa chọn | #c9c6e0 | #14122b | thường |
| Chip giới tính đang chọn | #2de2ff | #1a1d40 | thường |
| Chip giới tính chưa chọn | #f4f1e8 | #1a1d40 | thường |
| Phím gợi ý PC | #c9c6e0 | #14122b | thường |

## 5. Màn → component → token → hành vi → trạng thái
| Màn (frame + node ID) | Component | Token | Hành vi (trigger → kết quả) | Trạng thái (8 trạng thái data × UI) | Role / accessible name (cho selector test) | Nguồn / lý do |
|---|---|---|---|---|---|---|
| Đăng ký (Màn chào (`dr04-*.png`)) | lưới 2 cột `1.08fr 1fr`, gap 12, lề `max(12px, --sa-*)` | `color/bg`, `color/class` | nền: gradient dọc #1b1840 → #14122b → #0b0a19 + vầng `color/class` 38 % ở 27 % / 62 % + lưới cyan 48 px op 0,16 che mờ quanh hero (CSS tĩnh) | đổi nghề: đổi `--cls`, chuyển màu 200 ms (tắt khi giảm chuyển động) | dialog "Người chơi mới" | UX-03; không thêm canvas mới |
| Đăng ký (Hero lớn) | `<img>` SVG tĩnh `levelup_down/06` (tư thế giơ vũ khí, có vòng vàng dưới chân) | `size/hero` | đổi theo nghề + giới tính (6 tệp) | không hoạt ảnh (tĩnh nên tự đạt giảm chuyển động) | img "Anh hùng <tên nghề>" | dùng art có sẵn `art/sprites/<nghề>_<m|f>/levelup_down/06.svg`; atlas @2x chỉ 198 px thân, phóng 2,7× ở 1080 sẽ mờ |
| Đăng ký (Chip giới tính) | `.chip` có sẵn, dưới hero | `size/touch-min` (48 cao), `color/focus` | chạm → `setGender` như hiện có | đang chọn: viền + chữ `color/focus` | button "Nam" / "Nữ" (giữ chữ, thêm icon 👦 / 👧 trước) | icon trước chữ |
| Đăng ký (Logo) | huy hiệu `logo-emblem.svg` + chữ DOM "Mê Cung / Ánh Sáng" 2 dòng | `size/logo`, `font/logo` | tĩnh | N/A: hình tĩnh, xem §6 | heading cấp 1 "Mê Cung Ánh Sáng" (huy hiệu `aria-hidden`) | chữ để DOM: dấu tiếng Việt sắc nét, không cần đổi font sang path |
| Đăng ký (Ô tên + 🎲) | như `SPEC-093-D1` §5 | `color/focus` | như D1 | như D1 | textbox "Tên người chơi" (`register-name`), button "Đổi tên ngẫu nhiên" (`name-dice`) | PD-561 |
| Đăng ký (Nút đầu nghề ×3) | nút `.class-card` hiện có đổi hình: tròn 66 px, ảnh `idle_down/00.svg` phóng 190 %, vị trí 50 % / 12 % (thấy đầu + vai), nhãn 12 px dưới | `size/head`, `color/class` | chạm → `setClassId` + giới tính theo `HERO_PRESET` như hiện có | đang chọn: viền `color/class` + vòng tối 3 px + tỏa 16 px; `ready = false`: mờ 50 % + "Sắp có" | button "<Tên nghề>: <blurb>" (giữ `aria-label` hiện có) | UX-03 "3 nút nghề hình đầu" |
| Nút ▶ Chơi | `start` hiện có, đổi kiểu sang `.splash-start` | `size/play`, `font/play`, `color/primary` | chạm / Enter → `start()` như hiện có | mờ khi `busy` hoặc `problem` (như hiện có); nhịp sáng `splash-pulse` tắt khi giảm chuyển động | button "Chơi" (`start`) | 1 nút CHƠI duy nhất; nhãn "▶ Chơi" thay "Bắt đầu phiêu lưu ▶" |
| Đăng ký (Nút góc phải trên) | 🆔 `login-by-id`, cài app `InstallButton`, ← Quay lại (khi có `onBack`) | 44×44 (mock 48), `color/surface` | như hiện có | chỉ hiện khi điều kiện hiện có đúng | giữ testid / nhãn đọc hiện có; ← Quay lại đọc "Quay lại" | dời khỏi hàng chân để cột phải chỉ còn việc chính |
| Đăng ký (Phím gợi ý (`Help`)) | 1 dòng 11 px góc phải dưới | `color/muted` | tĩnh | ẩn khi chế độ cảm ứng | N/A: chữ tĩnh | PC vẫn cần biết phím |
| Trong mê cung (HUD PC: hệ số HUD) | `createGame.measure` | `hud/px-pc`, `pc/when` | khi PC: `hudK = min(hudScaleFor(cssH), w / 880, 1.13 × 720 / cssH)`; không PC: như cũ | 1920×1080: 1,40 → 0,75; 1366×768: 1,40 → 1,06 | N/A: canvas | UX-05; chữ HUD 15 đv: 31,5 → 17 px (1920), 22,4 → 17 px (1366) |
| Trong mê cung (HUD PC: nút cảm ứng) | `TouchControls.layout` | `hud/tb-pc-max`, `hud/margin-pc-max` | khi PC: `tb = min(tb, 88)`, `m = min(m, 1.35)`; J = 1,5 × tb = 132 px | nút nhỏ nhất vẫn ≥ 44 px | giữ testid hiện có | cùng tỉ lệ với HUD Phaser |
| Trong mê cung (Camera PC) | `CombatFeel.updateZoom` → `cameraZoomFactor` | `cam/pc` | khi PC: 1,1 (boss 1,23); không PC: 1,3 / 1,45 | đổi khi `resize` qua ngưỡng | N/A: canvas | thấy 15,4×8,7 → 18,2×10,2 ô; thấp hơn 1,0 sẽ quá rộng so với độ khó (DQ-2) |

## 6. Ma trận data × UI (đủ 8 trạng thái)
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Hero lớn | SVG đúng nghề + giới tính | N/A: 6 tệp tĩnh luôn có trong bản build | N/A: không xoá được | N/A: hình cố định | N/A: hình cố định | ô trống cùng cỡ (giữ chỗ, không nhảy bố cục) | tệp lỗi: ẩn ảnh, giữ vầng màu nghề (không hiện icon vỡ) | N/A: không có phân quyền người chơi |
| Logo | huy hiệu + chữ | N/A: tệp tĩnh | N/A: không xoá được | N/A: chữ cố định | N/A: chữ cố định | chữ hiện trước, huy hiệu giữ chỗ 58 px | huy hiệu lỗi: chỉ còn chữ | N/A: không có phân quyền người chơi |
| Ô tên | tên điền sẵn + ✓ | như SPEC-093-D1 §6 | như D1 | như D1 (`maxLength` 24, chữ trong ô cuộn ngang trong ô) | như D1 | N/A: không gọi mạng | như D1 (`register-msg`) | N/A: không có phân quyền người chơi |
| Nút đầu nghề | 3 nút | N/A: `classes.json` luôn có 3 nghề | N/A: không xoá được | nhãn dài (tên nghề sau này): 1 dòng, cắt "…" ở 68 px | N/A: luôn có 3 | ảnh đầu giữ chỗ tròn 66 px | ảnh lỗi: tròn màu `color/surface` + nhãn | nghề `ready = false`: mờ + "Sắp có" |
| Nút ▶ Chơi | sáng | N/A: nút luôn có | N/A: nút cố định | N/A: nhãn cố định | tên rỗng: mờ (như hiện có) | `busy`: mờ, không bấm lại | lỗi tạo: chữ lỗi ở `register-msg` như hiện có | N/A: không có phân quyền người chơi |
| HUD PC (mọi khối) | như 0.9.2, chỉ nhỏ lại | N/A: HUD luôn có trong mê cung | N/A: không xoá được | mục tiêu dài: khung bọc chữ như hiện có (rộng `objW` tính theo đơn vị HUD nên tự rộng hơn) | N/A: luật HUD hiện có | N/A: vẽ ngay | N/A: không gọi mạng | N/A: không có phân quyền người chơi |
| Camera PC | 18,2×10,2 ô | N/A: luôn có | N/A: không xoá được | map nhỏ hơn khung nhìn: camera giữ luật bounds hiện có (thấy viền tối) | N/A: luôn có map | N/A: vẽ ngay | N/A: không gọi mạng | N/A: không có phân quyền người chơi |

## 7. Copy / thông báo
Không thêm câu mới ngoài các nhãn dưới.
| Chỗ | Chữ | Ghi chú |
|---|---|---|
| Nút chơi | "▶ Chơi" | thay "Bắt đầu phiêu lưu ▶" |
| Chip giới tính | "👦 Nam" / "👧 Nữ" | thêm icon trước chữ |
| Logo | "Mê Cung Ánh Sáng" (2 dòng) | tên game có sẵn |
| Tiêu đề cũ | bỏ "Người chơi mới" + "Bạn là ai trong Đội Thám Hiểm?" khỏi màn; giữ làm `aria-label` của dialog | bé chưa đọc không cần |

## 8. DQ mở (mỗi DQ có mặc định đề xuất + người chốt)
| DQ | Câu hỏi | Mặc định đề xuất | Ai chốt |
|---|---|---|---|
| DQ-1 | Hero tư thế nào: `levelup_down/06` tĩnh hay `idle_down` thở (AtlasSprite lặp)? | tĩnh `levelup_down/06` (ngầu nhất, đạt giảm chuyển động sẵn, nét SVG) | Harry (thẩm mỹ, H-47) |
| DQ-2 | Camera PC 1,1 (thấy 186 ô) hay 1,0 (225 ô)? Thấy rộng làm mê cung dễ hơn | 1,1; Ben xem lại cân bằng nếu chọn 1,0 | Ben (TL-1) + Mia (PO-1) |
| DQ-3 | iPad có bàn phím / chuột khớp `pc/when` → nhận HUD PC | chấp nhận (người dùng có chuột thì như PC) | Mia (PO-1) |
| DQ-4 | Có dùng huy hiệu logo ở splash không? | không trong thẻ này (splash giữ nguyên); ghi thẻ riêng nếu Harry muốn | Harry |

## 9. Bàn giao
- **Asset mới (1):** `public/ui/logo-emblem.svg` = `Docs/design/dr-04-05/logo-emblem.svg` (Heather vẽ, 2,2 KB, viền dày #14122b, khiên lục giác máy + mê cung neon cyan + lõi sáng vàng, hướng "anh hùng ngầu").
- **Asset chép từ art có sẵn (9 tệp, không vẽ mới):** `public/ui/lobby/<nghề>_<m|f>.svg` ← `art/sprites/<nghề>_<m|f>/levelup_down/06.svg` (6 tệp, 18–27 KB) và đầu nghề ← `art/sprites/{guardian_m,ranger_m,mage_f}/idle_down/00.svg` (3 tệp; nút đầu đổi theo giới tính đang chọn thì chép thêm 3 tệp `_f` / `_m` còn lại — Dev chọn, mặc định dùng bộ theo `HERO_PRESET`).
- **E3-1 (`src/ui/screens.tsx` `CreateCharacter`, CSS mới `lobby` trong `styles.css` hoặc tệp riêng):** đổi khung `.panel.wide.register-panel` thành bố cục §5; giữ nguyên mọi state, `HERO_PRESET`, `nameProblem`, testid. Không đổi splash, danh sách người chơi.
- **E3-2 (`src/game/createGame.ts`, `src/game/input/TouchControls.ts`, `src/game/viewport.ts`, `CombatFeel.ts`):** một hàm `isPcLayout()` theo `pc/when` (đã có `isPhoneCanvas` trả true — đặt cạnh đó), áp 3 trần §5. Không chạm `src/sim`, golden giữ 0 bit.
- **Rủi ro Dev phải đo:** không gian HUD Phaser ở 1920 thành 1700×956 đơn vị (trước 914×514): khối neo góc tự đúng, khối căn giữa (`cx`) và `objW` cần soát; ghi ảnh 1366 / 1920 sau khi làm.
- **Test chọn phần tử** theo testid hiện có: `register-name`, `name-dice`, `start`, `login-by-id`, các `touch-*`.

## 10. Bảng đo (máy: `/Users/harry/.claude/jobs/51cfd598/tmp/h520work/shot.mjs` Playwright Chromium; `hud.py` PIL; 30/12)
DR-04 đo trên mock HTML (`lobby.html`, cỡ CSS như §3; 1920 dựng 861×484 × `--ui-z` 2,23 như app):
| Khổ | Cuộn dọc | Nút < 44 | Hero / chiều cao màn | Nút ▶ Chơi | Nút đầu | Đáy nút Chơi |
|---|---|---|---|---|---|---|
| 667×375 | 0 | 0 | 58 % khung (thân ≈ 46 %) | 300×64 | 66×66 | 339 / 375 |
| 932×430 | 0 | 0 | 58 % | 427×64 | 66×66 | 367 / 430 |
| 1920×1080 | 0 | 0 | 58 % | 393×64 (× 2,23 = 876×143 px thật) | 66×66 (147 px thật) | 394 / 484 |
DR-05: khối HUD đo trên ảnh thật `d403shots/raw2/d1920-06` (±8 px), phóng theo hệ số mới, neo đúng góc; "ô thấy" = số ô 64 px trong khung camera × (1 − phần HUD che). Mê cung nền là ghép xấp xỉ từ atlas `tiles_forest` (ban ngày, không sương), chỉ để minh hoạ.
| Khổ | Camera | Ô trong khung | HUD che màn | Ô thấy không bị che | Chữ HUD 15 đv | Nút J |
|---|---|---|---|---|---|---|
| 1920×1080 trước | ×1,3 | 15,4×8,7 = 133 | 34,4 % | ≈ 87 | 31,5 px | 243 px |
| 1920×1080 sau | ×1,1 | 18,2×10,2 = 186 | 10,1 % | ≈ 167 (+92 %) | 17 px | 132 px |
| 1366×768 trước | ×1,3 | 133 | 34,5 % | ≈ 87 | 22,4 px | 173 px |
| 1366×768 sau | ×1,1 | 186 | 19,9 % | ≈ 149 (+71 %) | 17 px | 132 px |
| 932×430 (không đổi) | ×1,3 | 18,8×8,7 = 162 | như 0.9.2 | như 0.9.2 | 12,5 px | 97 px |
Ghi chú: trước DR-05, PC 16:9 thấy ÍT ô hơn iPhone 932 (133 so với 162) vì khung logic hẹp hơn (1280 so với 1560).

## 11. Trạng thái và ảnh
| Ảnh | Màn · trạng thái |
|---|---|
| `dr04-<khổ>-truoc-sau.png` | Đăng ký 0.9.2 (form, ô rỗng) → màn chào mock (Hộ vệ, "Sữa", ✓) |
| `dr04-932x430-3-nghe.png` | 3 nghề đang chọn: Hộ vệ / Xạ thủ / Pháp sư (Nữ) |
| `dr05-1920-truoc-sau.png`, `dr05-1366-truoc-sau.png` | HUD cấp cao trong mê cung, trước → sau, nhãn số đo giữa ảnh |
| Trạng thái tên trùng / lỗi | không chụp riêng: như `SPEC-093-D1` `M1-dang-ky-loi` |
| Trạng thái giảm chuyển động | không chụp riêng: màn chào tĩnh sẵn, chỉ tắt `splash-pulse` |

## 12. Căn cứ quyết định
- **Đã đọc:** UX-REVIEW-093 §1, §2.1–2.2, §5; PD-561, PD-564; EST-093 E3-1/E3-2; SPEC-093-D1 (mẫu format + DR-02); mã `viewport.ts`, `createGame.ts`, `TouchControls.layout`, `CombatFeel.updateZoom`, `juice.json`, `splash.tsx`, `CreateCharacter`; ảnh 0.9.2 4 khổ của Dom.
- **Phát hiện:** splash đã có chữ tên game + 3 anh hùng chạy; màn yếu là màn đăng ký ngay sau đó → DR-04 đặt ở đó. HUD PC to vì `hudK` sàn 1,4 và `--tb` = 15 % cạnh ngắn không trần; camera cùng ×1,3 nên PC thấy ít ô hơn điện thoại.
- **Phương án hero:** (a) AtlasSprite @2x phóng to — mờ ở 1080; (b) SVG gốc tĩnh — nét, đạt giảm chuyển động. Chọn (b).
- **Phương án logo:** (a) logo chữ vẽ path trong SVG — khó giữ dấu tiếng Việt, khó sửa; (b) huy hiệu SVG + chữ DOM. Chọn (b); chỉ 1 asset mới.
- **Phương án HUD PC:** (a) khung chơi 16:9 có viền; (b) trần cỡ HUD + camera rộng hơn. Chọn (b): ít đụng nhất, 3 hằng số, không thêm chức năng.
- **Giả định:** HUD Phaser neo góc theo `W - R` / `L` (đọc `HudScene.ts`), nên phóng nhỏ không vỡ bố cục; độ tin cậy trung bình tới khi Dev chụp bản thật. Mock DR-05 ghép từ ảnh thật, sai số ±2 % phần che. **Độ tin cậy:** cao với bố cục DR-04 và số đo; trung bình với cảm nhận độ khó khi camera ×1,1 (DQ-2).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | tạo: DR-04 màn chào 3 khổ × 3 nghề, DR-05 HUD PC 1366 / 1920 trước-sau có số ô thấy, logo huy hiệu SVG, 4 DQ | (Designer) Heather (DES-2), K-251230-520 |
