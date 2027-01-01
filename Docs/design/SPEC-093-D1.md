Phiên bản: v1.01 · 2026-12-30

# Design spec — 0.9.3 đợt 1 "Vào game dễ": chọn người chơi, đăng ký, tab Căn cứ, nút kỹ năng cảm ứng, HUD mục tiêu · DR-01/02/18, DR-08, DR-03 + DR-20 + US-093-6
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-251230-412 · (Designer) Dom (DES-1) · cho Dev FE slot E1-1 (DR-01 + 02 + 18), E1-2 (DR-08), E1-3 (US-093-6 + DR-03 + DR-20) theo `Docs/product/EST-093.md`.
Mục tiêu / Nguồn (ngày) / Xong khi / Ngoài phạm vi: spec hình + bố cục cho 3 slot đợt 1 / `Docs/design/UX-REVIEW-093.md` v1.00, `Docs/product/PLAN-093.md` v1.00, `PO-DECISIONS.md` v1.47 (PD-561, 562, 563, 567), `EST-093.md` v1.00, `US-093-HARRY-1229.md` §6 (nhánh `origin/docs/us-093` 7274af50, 30/12); mã đối chiếu `origin/release/0.9.3` f3d4f8f8 / spec này v1.00 + ảnh 4 khổ, `check_design_spec.py` 0 lỗi / src, DR-04, DR-05 (chờ H-47), tính năng mới.
**Khi lệch nhau:** AC của Celine (`DEVREADY-093-D1.md`, K-411) và PO-DECISIONS thắng spec này về luật / AC; spec này thắng ảnh mock về hình và bố cục. Lệch thì ghi DQ, không để Dev tự chọn.

Ảnh (ngoài repo, theo brief): `/Users/harry/.claude/jobs/51cfd598/tmp/d412shots/`. Ảnh ghép trước / sau 4 khổ: `sheet-01-dang-ky.jpg`, `sheet-02-chon-nguoi.jpg`, `sheet-03-hud-cap1.jpg`, `sheet-04-hud-cap-cao.jpg`, `sheet-05-tab-can-cu.jpg` (trái: bản hiện tại `release/0.9.3`; phải: mock). Ảnh lẻ `<khổ>-<màn>.png` (khổ: `p667`, `p932`, `p812` = 812×375 có vùng an toàn giả `--sa-l/r` 44 px + `--sa-b` 21 px, `d1920`). Mock dựng bằng cách tiêm CSS / DOM vào trang chạy thật (script `/Users/harry/.claude/jobs/51cfd598/tmp/d412work/mock.mjs`, `tabs.mjs`), không sửa `src/`; góc trái dưới mỗi ảnh mock có nhãn "MOCK K-412". Khung mục tiêu HUD vẽ trên canvas nên mock phủ một lớp HTML lên (vùng tối dưới khung mock là chỗ khung cũ bị che, không phải thiết kế).

## 0. Khổ màn (một bố cục chung, đổi cỡ theo khổ)
| Khổ | Máy mẫu | Đổi gì theo khổ | Vùng an toàn giả lập trong ảnh |
|---|---|---|---|
| 667×375 | iPhone SE / 8 ngang | thẻ người chơi 2 cột, nút ▶ nằm góc phải dưới thẻ; DR-20 dời bình + Máu (≤ 700 px rộng) | 0 |
| 932×430 | iPhone 14 Pro Max ngang | như 667, cỡ nút cảm ứng theo `--tb` hiện có | 0 (đo 0.9.2 đã có ảnh `--sa` 59 px ở UX-REVIEW-093) |
| 812×375 | iPhone X / 11 Pro ngang | như 667; DR-20 áp vì vùng chơi hẹp sau `--sa` | `--sa-l` = `--sa-r` = 44 px, `--sa-b` = 21 px |
| 1920×1080 | PC | bàn phím: giữ chữ phím (PD-562); HUD phóng theo `--ui-z` như hiện có (độ phóng PC là DR-05, ngoài phạm vi) | 0 |

## 1. Yêu cầu → màn (mọi yêu cầu / luật hành vi có chỗ hiện ra)
| Yêu cầu (BR / REQ + tên ngắn) | Màn | Ghi chú |
|---|---|---|
| DR-01 "Chơi tiếp" là nút nổi bật nhất; "+ Người chơi mới" thành nút phụ | Chọn người chơi | `sheet-02`; §5 |
| DR-02 / PD-561 tên điền sẵn theo nghề, Bắt đầu sáng ngay, 🎲 chỉ từ tên có sẵn, không đổi luật kiểm tên | Đăng ký | `sheet-01`; danh sách 🎲 ở §9, DQ-1 |
| DR-18 focus bàn phím / tay cầm khác kiểu tab đang chọn | Tab Căn cứ | `sheet-05` |
| DR-08 / PD-562 cảm ứng ẩn chữ J / K / L; nút khoá 🔒 + số cấp, viền đứt; PC giữ chữ | Nút kỹ năng | `sheet-03`, `sheet-04`; ␣ xử lý như J/K/L (DQ-4) |
| DR-03 mục tiêu bằng icon, ngày / đêm thành mặt trời / trăng, không che góc phải | Khung mục tiêu HUD | `sheet-03`; giữ quyết định IN-39 của Harry (DQ-2) |
| DR-20 667: dời bình + Máu khỏi giữa vùng chơi | Nút kỹ năng | `sheet-04` (667, 812 sa) |
| US-093-6 AC-1 một mình không có `team-strip` | Đồng hồ cỗ máy | đã đúng ở `release/0.9.3` (`stripH = 0` khi không có tổ); giữ |
| US-093-6 AC-2 không còn ★ trong HUD; `machine-gauge` có `aria-label` tên Lối | Đồng hồ cỗ máy | ★ đã bỏ ở K-394; thêm `aria-label` |
| US-093-6 AC-3 chạm đồng hồ → hộp 1 câu ≤ 60 ký tự, vùng chạm ≥ 44 px | Hộp giải thích cỗ máy | §5 |
| US-093-6 AC-4 không cao thêm ở 667×375, không cuộn | Đồng hồ cỗ máy | vùng chạm 44 px trong suốt, hình giữ 18 px |
| PD-566 / DR-16 "che chữ vẫn chơi được" | Chọn người chơi | ▶ là hình; nút ▶, 🔒 + số, hàng icon mục tiêu đều đọc được không cần chữ |

## 2. Luồng (mỗi việc chính một dòng)
| Luồng (ai, muốn gì) | Các bước (màn → thao tác → thấy gì) | Nhánh lỗi / quay lại (hỏng ở đâu, còn giữ gì, đi tiếp thế nào) |
|---|---|---|
| Bé quay lại chơi tiếp | mở game → Chọn người chơi → chạm nút cam "▶ Chơi" (hoặc bất kỳ chỗ nào trên thẻ) → vào điểm lưu như hiện nay | nhầm thẻ: thoát về màn chọn như hiện có; "+ Người chơi mới" giờ là nút viền nhỏ ở hàng dưới nên khó bấm nhầm |
| Bé mới vào lần đầu | màn Đăng ký → tên đã có sẵn ("Sữa" cho Hộ vệ) + "✓ Tên dùng được" → chạm "Bắt đầu phiêu lưu ▶" (0 phím gõ) | tên điền sẵn trùng người đã có trên máy: nút xám + chữ báo trùng như hiện có, bé chạm 🎲 (AC Q1; đề xuất DQ-6: tự lấy tên trống kế tiếp); ô rỗng: ô tên rỗng, nút Bắt đầu mờ như hiện nay, chữ báo "Hãy nhập tên người chơi." sau khi chạm Bắt đầu (`M1-dang-ky-loi`) |
| Bé đổi nghề khi tên còn là tên điền sẵn | chạm thẻ nghề → tên đổi theo nghề (Xạ thủ → "Bơ", Pháp sư → "Kem"), giới tính đổi như hiện có | bé đã tự gõ tên: đổi nghề KHÔNG đè tên bé gõ |
| Bé muốn tên khác | chạm 🎲 → tên kế tiếp còn trống trong danh sách §9 | danh sách chỉ còn 1 tên trống: 🎲 mờ; bé vẫn gõ tay được như cũ |
| Bé dùng bàn phím / tay cầm trong Căn cứ | Tab / mũi tên → viền đứt vàng đi qua các tab; tab đang mở vẫn là nền sáng + gạch chân cyan | không có lỗi riêng; Enter đổi tab như hiện có |
| Bé đánh trên điện thoại | nút kỹ năng chỉ có hình chiêu + tên chiêu, không chữ phím; chiêu chưa mở: 🔒 + số cấp, viền đứt | chạm nút khoá: không làm gì như hiện nay (không thêm thông báo mới) |
| Bé xem mục tiêu trong ván | góc phải trên: hàng icon `🌀 🔑 0/3 ➜ 🚪 👾2 ☀` + (chữ đầy đủ bật) 1 câu tối đa 2 dòng; chạm khung → mở danh sách đầy đủ như hiện có | chữ đầy đủ tắt trong Cài đặt: chỉ hàng icon; câu đầy đủ vẫn ở đọc to / `aria-label` |
| Bé chạm đồng hồ cỗ máy | chạm viên thuốc dưới chân dung → hộp 1 câu (tên Lối + việc nó làm) cạnh viên thuốc | chạm ra ngoài → đóng; không có cỗ máy: không có viên thuốc, không có vùng chạm |

## 3. Token dùng trong spec
| Token (tên ngữ nghĩa) | Giá trị | Nguồn (style / design system) |
|---|---|---|
| `color/bg` | #14122b | `styles.css` `--bg` |
| `color/surface` | #1c2045 | `styles.css` `.chip` nền |
| `color/line` | #2f3566 | `styles.css` `--line` |
| `color/text` | #f4f1e8 | `styles.css` `--text` |
| `color/muted` | #c9c6e0 | `styles.css` `--muted` |
| `color/focus` | #2de2ff | `styles.css` `--cyan` (tab đang chọn, nút ▶ phụ, 🎲) |
| `color/primary` | #ff7a1a | `styles.css` `--orange` (nút ▶ Chơi chính, viền khung mục tiêu) |
| `color/primary-hi` | #ffb054 | mới: đầu gradient nút ▶ Chơi (sáng hơn `color/primary`) |
| `color/primary-lo` | #a63a07 | `styles.css` `.tb-j` (bóng đáy nút ▶ Chơi) |
| `color/on-primary` | #2a1200 | mới: chữ trên nút cam (đậm hơn #14122b cho nền gradient sáng) |
| `color/pad-focus` | #ffd84a | `styles.css` `html[data-pad-nav] [data-nav]:focus` (focus tab) |
| `color/lock` | #c9c6e0 | `styles.css` `--muted` (viền đứt nút khoá) |
| `color/star` | #ffd23f | `styles.css` `--gold` (vòng mặt trời, số 👾) |
| `color/night` | #8f96d8 | `styles.css` `.tb-util` rim (vòng trăng) |
| `size/touch` | 44 px | luật dự án (CLAUDE.md) |
| `size/play-hero` | cao 64 px, rộng ≥ 112 px | UX-01 (≥ 64 px) |
| `size/play` | cao 48 px, rộng ≥ 72 px | mới: nút ▶ thẻ phụ |
| `size/dice` | 44 × 44 px | `size/touch` |
| `size/goal-row` | 30 px cao, chữ icon 20 px (khổ ≤ 932), nhân `--ui-z` ở 1920 | mới; mock dùng 22 px → hàng icon rộng 242 px ở 667 (> 224 px khung) nên chốt 20 px |
| `size/goal-line` | chữ 13 px, tối đa 2 dòng | mới (trước 15 px, 3 dòng) |
| `size/sun` | vòng 26 px, lõi 20 px | mới |
| `size/lock-num` | 0,34 × `--tb` | mới (số cấp trong nút khoá) |
| `size/lock-icon` | 0,30 × `--tb` | mới (🔒) |
| `radius/btn` | 14 px (nút ▶ phụ), 18 px (nút ▶ Chơi) | `.btn` 14 |
| `radius/pill` | 999 px | `.chip` |
| `font/title` | Baloo 2 800 | `--font-title` |
| `font/body` | Be Vietnam Pro | `--font` |
| `motion/press` | `transform: scale(0.95)` 80 ms + `brightness(1.15)` | như `.tb.down`; giảm chuyển động: chỉ đổi độ sáng, không phóng |

## 4. Cặp màu chữ / nền (máy tính tương phản AA)
| Cặp | Chữ / icon | Nền | Cỡ (thường / lớn / icon) |
|---|---|---|---|
| Nút ▶ Chơi chính | #2a1200 | #ff7a1a | lớn |
| Nút ▶ phụ | #2de2ff | #1c2045 | lớn |
| Nút "+ Người chơi mới" (viền) | #f4f1e8 | #1c2045 | thường |
| Tên trong ô đăng ký | #f4f1e8 | #14122b | thường |
| "✓ Tên dùng được" | #9bff3c | #222750 | thường |
| Tab đang chọn | #ffffff | #1d3b5c | icon |
| Viền focus tab | #ffd84a | #222750 | icon |
| Số cấp nút khoá | #f4f1e8 | #1b2150 | lớn |
| Hàng icon mục tiêu | #f4f1e8 | #14122b | lớn |
| Câu mục tiêu | #c9c6e0 | #14122b | thường |
| Số 👾 | #ffd23f | #000000 | lớn |
| Hộp giải thích cỗ máy | #f4f1e8 | #14122b | thường |

## 5. Màn → component → token → hành vi → trạng thái
| Màn (frame + node ID) | Component | Token | Hành vi (trigger → kết quả) | Trạng thái (8 trạng thái data × UI) | Role / accessible name (cho selector test) | Nguồn / lý do |
|---|---|---|---|---|---|---|
| Chọn người chơi (`sheet-02`, `M4-chon-nguoi`) | Thẻ người chơi `.account` (giữ cả thẻ là một nút như hiện có) + nút ▶ `.go` luôn hiện ở mọi khổ (hiện đang ẩn trên điện thoại, đo 0×0). Thẻ có `lastPlayedAt` lớn nhất (bằng nhau / không có: thẻ đầu danh sách, đã xếp theo `updatedAt` giảm dần ở `App.ts:533`; theo AC-E1-1-3) mang lớp `hero`: ▶ cam `size/play-hero`, chữ "▶ Chơi"; thẻ khác: ▶ viền cyan `size/play`, chỉ "▶". Điện thoại (`.accounts-phone`): ▶ đặt góc phải dưới thẻ (cách mép 10 px), dòng thông tin chừa phải 128 px (thẻ đầu) / 84 px (thẻ khác) để chữ xuống dòng, không bị nút đè | `color/primary`, `color/primary-hi`, `color/primary-lo`, `color/on-primary`, `color/focus`, `size/play-hero`, `size/play`, `radius/btn`, `motion/press` | chạm thẻ hoặc ▶ → `onPick(c)` như hiện có | §6 hàng "Thẻ người chơi" | button "Chơi tiếp: <tên>" (`data-testid="continue"` giữ nguyên) | UX-01, DR-01; nút trong nút không hợp lệ nên ▶ là phần hình trong nút thẻ, không phải nút riêng |
| Chọn người chơi | Nút "+ Người chơi mới": đổi `btn primary` → `btn ghost`, cao 44 px, dời vào ĐẦU hàng `.accounts-foot` (cùng hàng Chơi cùng / Cài đặt), bỏ hàng riêng full-width | `color/surface`, `color/line`, `size/touch` | chạm → `onNew` như hiện có | §6 hàng "Nút người mới" | button "Người chơi mới" (`new-player` giữ nguyên) | UX-01: nút cam to nhất cũ dẫn bé vào tạo người mới |
| Đăng ký (`sheet-01`, `M1-dang-ky`) | Ô tên `.name`: giá trị ban đầu = tên điền sẵn (§9), chừa phải 56 px; nút 🎲 `size/dice` nằm trong mép phải ô, viền `color/focus`, nền `color/surface`, bo 12 px | `color/focus`, `color/surface`, `size/dice`, `font/body` | mở màn → điền sẵn; chạm 🎲 → tên kế tiếp còn trống; gõ → thôi tự đổi tên (cờ `nameAuto` = false); đổi nghề khi `nameAuto` → tên theo nghề mới | §6 hàng "Ô tên" | textbox "Tên người chơi" (`register-name`); button "Đổi tên ngẫu nhiên" (`name-dice`) | PD-561 |
| Đăng ký | Nút "Bắt đầu phiêu lưu ▶" giữ nguyên hình; sáng ngay vì tên có sẵn (luật `nameProblem` không đổi) | `color/primary` | chạm / Enter → tạo + vào game như hiện có | §6 hàng "Nút Bắt đầu" | button "Bắt đầu phiêu lưu" (`start`) | PD-561 |
| Tab Căn cứ (`sheet-05`, `M5-tab-can-cu`) | `.base-tab.selected`: nền cyan 20 % trộn `color/surface` + gạch chân trong 4 px `color/focus`; `.base-tab:focus-visible` và `html[data-pad-nav] .base-tab:focus`: viền ĐỨT 3 px `color/pad-focus`, cách 3 px, bỏ quầng sáng | `color/focus`, `color/pad-focus` | Tab / mũi tên / tay cầm → viền đứt đi theo; Enter → chọn | §6 hàng "Tab Căn cứ" | tab theo nhãn hiện có (`base-tab-<id>`) | UX-18: hai tab cùng sáng, bé không biết đang ở đâu |
| Nút kỹ năng (`sheet-03`, `sheet-04`) | `.tb-skill` khi `data-mode=touch`: không vẽ chữ phím J / K / L / ␣ (`.tb-key` rỗng); khi nút có icon chỉ còn icon + tên chiêu. Khi `.locked` **và chỉ trên cảm ứng** (`data-mode=touch`; DECISIONS K413 / K418-DONE, PD-562): `.tb-key` = 🔒 `size/lock-icon`, `.tb-label` = số cấp `size/lock-num` (từ "Cấp N" bỏ chữ "Cấp"), viền đứt 3 px `color/lock` cách mép trong 6 px, mờ `grayscale(.7) brightness(.85)`. PC / tay cầm: giữ như 0.9.2 (chữ phím; nút khoá hiện "Cấp N", không 🔒 + số, không viền đứt) | `color/lock`, `size/lock-icon`, `size/lock-num` | không đổi hành vi chạm | §6 hàng "Nút kỹ năng" | button `aria-label` "<tên chiêu>" khi mở; "Khoá · mở ở cấp N" khi khoá; "Khoá · làm nghi thức" khi chờ nghi thức | PD-562 |
| Nút kỹ năng (khổ ≤ 700 px rộng hoặc có `--sa-l` > 0 và rộng ≤ 820 px) | DR-20: nút bình Máu `.tb-potion` (và `.tb-lantern` khi có) dời thành HÀNG trên cụm nút: đáy hàng cách đỉnh nút ␣ 10 px, mép phải thẳng mép phải nút ␣, cách nhau 8 px, thứ tự từ phải: Máu, đèn | `size/touch` (giữ cỡ nút hiện có, ≥ 52 px) | không đổi hành vi | §6 hàng "Bình + Máu" | button "Máu" / "Đèn" như hiện có | UX-17: Máu nằm giữa vùng chơi ở 667; chỉ cụm tay phải dời, tay trái giữ chỗ cũ (tránh đè bản đồ nhỏ / đồng hồ cỗ máy; Jarvis chấp nhận ở K418-DONE) |
| Khung mục tiêu HUD (`sheet-03`, `M2-hud-cap1-chu`, `M2-hud-cap1-icon`) | `HudScene` khung góc phải trên, viền `color/primary`. Hàng 1 (`size/goal-row`): icon chế độ (🌀 mê cung tự do; thay chữ "Mê cung tự do"), hàng icon `goalIcons()` có sẵn (🔑 0/3 ➜ 🚪 / ⚔️ ➜ 🚪 / 🏁 🚪 / 🌲 ⬆️), khoảng trống, chip 👾 + cấp quái (thay "Quái Lv 2"), vòng ngày / đêm (thay dòng "Ngày · còn 4:56" bên dưới khung). Hàng 2 (chỉ khi `fullGoalText` bật): câu đầy đủ `size/goal-line`, tối đa 2 dòng, cắt "…". Bỏ dòng tiêu đề "MỤC TIÊU ▼ xem hết": chỉ còn mũi tên ▼ / ▲ nhỏ cạnh vòng ngày khi có > 1 việc | `color/primary`, `color/text`, `color/muted`, `color/star`, `color/night`, `size/goal-row`, `size/goal-line`, `size/sun` | chạm khung → mở / thu danh sách như hiện có (`objectiveOpen`); `fullGoalText` tắt → khung co theo hàng icon | §6 hàng "Khung mục tiêu" và "Vòng ngày / đêm" | `touch-objective` `aria-label` "Mục tiêu: <câu đầy đủ>" (giữ); vòng ngày: img "Ngày, còn m phút s giây" / "Đêm, trời sáng sau …" | UX-04, DR-03; IN-39 (Harry 27/12) giữ chữ đầy đủ mặc định, xem DQ-2 |
| Đồng hồ cỗ máy (US-093-6) | Viên thuốc hiện có dưới chân dung (cao 18 px, `HudScene.updateGauge`), giữ hình; thêm vùng chạm trong suốt 44 × 44 px căn giữa viên thuốc (tràn ra khoảng trống, không đẩy bản đồ nhỏ) | `size/touch`, `color/el-*` hiện có | chạm → hộp giải thích; chạm lần nữa / ra ngoài → đóng | §6 hàng "Đồng hồ cỗ máy" | button `machine-gauge` "Cỗ máy: <tên Lối>" | AC-093-6-2/3/4 |
| Hộp giải thích cỗ máy | Hộp 1 câu cạnh phải viên thuốc: icon Lối 24 px + câu ≤ 60 ký tự (câu mô tả Lối có sẵn ở SPEC-091 §7), nền `color/bg`, viền màu hệ, bo 10 px; tự đóng sau 4 s | `color/bg`, `color/text` | chạm ngoài / sau 4 s → đóng; giảm chuyển động: hiện / ẩn không trượt | §6 hàng "Hộp cỗ máy" | status "<tên Lối>: <câu>" (`machine-gauge-tip`) | AC-093-6-3 |

### 5a. Bảng icon mục tiêu và vòng ngày / đêm (trả lời Celine Q5, AC-E1-3-9/11/12/13)
| Loại / pha | Hàng icon | Nguồn |
|---|---|---|
| Mê cung có cửa khoá | 🔑 có/cần ➜ 🚪 (🔑 là frame chìa atlas như hiện có) | `goalIcons()` |
| Boss còn sống | ⚔️ ➜ 🚪 | `goalIcons()` |
| Hết cửa khoá | 🏁 🚪 | `goalIcons()` |
| Làng | 🌲 ⬆️ | `goalIcons()` |
| Màn đua / Nhanh | icon có sẵn của `raceObjective()` / `quickObjective()` | mã hiện có |
| Loại chưa có icon | giữ chữ cũ (AC-E1-3-13), không để rỗng | |
| Chế độ "Mê cung tự do" | 🌀 đầu hàng (thay chữ `modeText`); chế độ khác giữ icon chế độ hiện có, không có thì không vẽ | |
| Cấp quái | chip 👾 + số, chữ vàng (DQ-3); làng: không chip | thay "Quái Lv N" (AC-E1-3-12) |
| Nhặt chìa | 🔑 phóng 1,3 lần trong 300 ms, 1 lần; giảm chuyển động: không phóng, viền khung sáng 300 ms | AC-E1-3-9 |
| Ngày | ☀ lõi, vòng vàng `color/star` giảm dần theo thời gian ngày còn lại | AC-E1-3-11 |
| Sắp tối / hoàng hôn | ☀ lõi, vòng đổi màu cam `color/primary` | mặc định AC |
| Đêm | 🌙 lõi, vòng tím `color/night` giảm dần tới sáng | |
| Bình minh | 🌙 lõi, vòng đổi màu vàng `color/star` | mặc định AC |
| Tiền tố ★ / ◆ nhiệm vụ | chỉ trong danh sách mở rộng (`objectiveOpen`) như hiện có; hàng gọn không có | |
`aria-label` vòng ngày chứa thời gian còn lại dạng `mm:ss` (câu `clockText` hiện có). Không in chuỗi "Ngày ·", "Đêm ·", "Sắp tối ·", "Trời tối dần" trên HUD.

## 6. Ma trận data × UI (đủ 8 trạng thái)
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Thẻ người chơi | thẻ đầu ▶ Chơi cam, thẻ khác ▶ cyan (ảnh M4) | 0 người chơi: không có màn này, mở thẳng Đăng ký như hiện có | gỡ thẻ cam (✖): thẻ có `lastPlayedAt` lớn nhất còn lại nhận nút cam | tên dài: cắt "…" như hiện có, ▶ không co; ≥ 3 thẻ: khung danh sách cuộn bên trong như hiện có, thẻ cam phải nằm trong khung nhìn khi mở màn (cuộn danh sách tới thẻ đó nếu không phải thẻ đầu) | N/A: thẻ luôn có tên và nghề | danh sách chưa nạp: giữ màn chờ hiện có | N/A: đọc dữ liệu trên máy; lỗi đọc đi nhánh khôi phục hiện có | N/A: không có phân quyền người chơi |
| Nút người mới | "+ Người chơi mới" viền, đầu hàng dưới | N/A: luôn có trên màn chọn | N/A: nút cố định | N/A: nhãn cố định | N/A: nhãn cố định | N/A: nút tĩnh | N/A: không gọi mạng | N/A: không có phân quyền người chơi |
| Ô tên | tên điền sẵn + "✓ Tên dùng được" | hết tên trống trong danh sách: ô rỗng, gợi ý "Ví dụ: Sữa" như hiện có | bé xoá hết chữ: báo "Hãy nhập tên người chơi." sau khi chạm Bắt đầu (ảnh `M1-dang-ky-loi`) | > 24 ký tự: `maxLength` 24 như hiện có | ô rỗng: như "Vắng" | N/A: tên tính tại chỗ | trùng tên: chữ báo trùng hiện có, Bắt đầu mờ | N/A: không có phân quyền người chơi |
| Nút 🎲 | sáng khi còn ≥ 2 tên trống | danh sách §9 rỗng (Mia bỏ 🎲): không vẽ nút, ô tên không chừa phải | N/A: danh sách tĩnh | N/A: icon | chỉ còn 1 tên trống: nút mờ | N/A: danh sách tĩnh trong nội dung | N/A: không gọi mạng | N/A: không có phân quyền người chơi |
| Nút Bắt đầu | sáng ngay khi mở màn | N/A: luôn có | N/A: nút cố định | N/A: nhãn cố định | tên rỗng: mờ như hiện có | đang tạo: mờ (`busy`) như hiện có | tạo lỗi: chữ báo lỗi ở dòng tin như hiện có | N/A: không có phân quyền người chơi |
| Tab Căn cứ | tab đang chọn nền sáng + gạch chân; tab có focus viền đứt vàng | N/A: luôn ≥ 1 tab | N/A: tab cố định | N/A: tab chỉ icon trên điện thoại | 1 tab: ẩn hàng tab như hiện có (`.single`) | N/A: tab tĩnh | N/A: không gọi mạng | tab khoá: icon 🔒 nhỏ hiện có, viền focus vẫn đứt vàng |
| Nút kỹ năng | cảm ứng: icon + tên, không chữ phím; PC: thêm huy hiệu phím | chưa có chiêu ở ô: cảm ứng 🔒 + số cấp, viền đứt; PC / tay cầm "Cấp N" như 0.9.2 | N/A: chiêu đã mở không mất trong ván | tên chiêu dài: 2 dòng như B-278 hiện có | chưa có cấp mở (ô không có trong dữ liệu): 🔒 + "—" | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: không gọi mạng | chờ nghi thức cốt truyện: 🔒 + 📜 thay số |
| Bình + Máu | hàng trên cụm nút ở khổ hẹp (ảnh M3 667, 812) | hết bình: số 0 + mờ như hiện có, vẫn đúng chỗ mới | N/A: nút cố định | N/A: số ≤ 99 | không có đèn: chỉ nút Máu ở mép phải | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: không gọi mạng | N/A: không có phân quyền người chơi |
| Khung mục tiêu | hàng icon + (chữ đầy đủ bật) câu ≤ 2 dòng (ảnh M2) | làng: 🌲 ⬆️, không chip 👾 | xong hết cửa: 🏁 🚪 | câu > 2 dòng: cắt "…", chạm khung xem đủ | không nhiệm vụ phụ: không mũi tên ▼ | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: số từ sim cục bộ / host | N/A: không có phân quyền người chơi |
| Vòng ngày / đêm | ☀ vòng vàng giảm dần theo thời gian ngày; 🌙 vòng tím khi đêm | màn không có ngày đêm (`hasDayNight` false): không vẽ vòng | N/A: đồng hồ luôn chạy | N/A: icon | N/A: đồng hồ luôn có số | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: số từ sim cục bộ / host | N/A: không có phân quyền người chơi |
| Đồng hồ cỗ máy | viên thuốc + vùng chạm 44 px | không Lối / cờ tắt / cỗ máy tắt cả ván: ẩn, không vùng chạm | N/A: Lối cố định cả ván | LAN lớn: "↗×99+" như hiện có | N/A: Lối luôn có tên | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: số từ sim cục bộ / host | N/A: không có phân quyền người chơi |
| Hộp cỗ máy | icon Lối + 1 câu | N/A: chỉ mở khi có cỗ máy | tự đóng sau 4 s | câu > 60 ký tự: không cho phép (AC-093-6-3), dữ liệu cắt ở nguồn | N/A: câu có sẵn | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: không gọi mạng | N/A: không có phân quyền người chơi |

## 7. Copy / thông báo
Không thêm câu mới ngoài các nhãn dưới; câu báo lỗi tên giữ nguyên của `nameProblem`.
| Chỗ | Chữ | Ghi chú |
|---|---|---|
| Nút ▶ thẻ đầu | "▶ Chơi" | thay "Chơi tiếp ▶" |
| Nút ▶ thẻ khác | "▶" | |
| Tên đọc nút thẻ | "Chơi tiếp: <tên>" | `aria-label` |
| Nút 🎲 | "🎲" · đọc "Đổi tên ngẫu nhiên" | |
| Nút khoá | "🔒" + "N" · đọc "Khoá · mở ở cấp N" / "Khoá · làm nghi thức" | |
| Khung mục tiêu | hàng icon `goalIcons()` có sẵn + 👾N; câu đầy đủ `mainObjective()` có sẵn | không thêm chữ mới |
| Vòng ngày / đêm | đọc "Ngày, còn m phút s giây" / "Sắp tối …" / "Đêm, trời sáng sau …" | dùng câu `clockText` hiện có cho `aria-label` |
| Hộp cỗ máy | "<tên Lối>: <câu mô tả Lối>" | câu SPEC-091 §7 (≤ 60 ký tự) |

## 8. DQ mở (mỗi DQ có mặc định đề xuất + người chốt)
| DQ | Câu hỏi | Mặc định đề xuất (TẠM, đã vẽ theo đây) | Ai chốt |
|---|---|---|---|
| DQ-1 | Danh sách tên cho 🎲 (PD-561 O4): tên ngắn có sẵn trong nội dung game | Ứng viên từ nội dung: Sữa, Bơ, Kem (`HERO_PRESET`), Tí Tách (`pets.json` / `npcs.json`), Miên, Ốc Vít (`npcs.json`). Mặc định nếu Mia chưa trả lời: chỉ 3 tên Sữa / Bơ / Kem (rủi ro thấp nhất, 🎲 vẫn có nghĩa). Không dùng tên có danh xưng (Cô Bông, Bác Mộc…) | Mia (PO-1) |
| DQ-2 | DR-03 muốn mục tiêu "bằng icon, chữ khi chạm", nhưng Harry 27/12 (IN-39) chốt "Chữ đầy đủ ở mục tiêu" bật mặc định | Giữ IN-39: chữ đầy đủ vẫn bật mặc định; khung gọn lại bằng cách gộp tiêu đề, chế độ, cấp quái, đồng hồ vào 1 hàng icon và câu còn ≤ 2 dòng (cao 118 → 81 px ở 667, đo mock). Tắt chữ đầy đủ thì khung còn 46 px. Đổi mặc định chỉ khi Harry đồng ý: đề xuất thẻ cho board Harry, không hỏi trực tiếp | Harry (qua Jarvis) |
| DQ-3 | 👾 cho cấp quái có hợp tông "anh hùng ngầu" không | Dùng 👾 + số (vàng) trong mock; Dev dùng frame icon quái có sẵn trong `icons_ui` nếu có, không vẽ mới | Mia (PO-1) |
| DQ-4 | PD-562 ghi J / K / L; nút chiêu lớn ␣ cũng hiện ký hiệu "␣" trên cảm ứng | Ẩn cả ␣ trên cảm ứng (cùng lý do: ký hiệu phím vô nghĩa với bé cầm điện thoại); PC giữ | Mia (PO-1) |
| DQ-6 | Celine Q1: tên điền sẵn trùng hồ sơ có sẵn thì nút Bắt đầu xám (bé chưa biết gõ vẫn kẹt nếu không có 🎲) | Đề xuất: điền tên trống kế tiếp trong danh sách DQ-1 (luật `nameProblem` giữ nguyên, chỉ chọn tên khác để điền). Chưa áp: spec theo mặc định AC cho tới khi Mia chốt | Mia (PO-1) |
| DQ-7 | AC-E1-3-8 ngưỡng tạm "≤ 20 % bề ngang 667" (133 px): hàng icon `🌀 🔑 0/3 ➜ 🚪 👾2 ☀` không vừa 133 px ở chữ 20 px | Thay bằng ngưỡng diện tích: khung (gồm vòng ngày) ≤ 70 % diện tích bản 0.9.2 khi chữ đầy đủ bật (mock 224×81 so 224×118 = 69 %), ≤ 45 % khi tắt (mock 46 px cao = 39 %); bề ngang ≤ bề ngang 0.9.2 (224 px ở 667); cạnh nhỏ hotspot ≥ 44 px | Celine (BA-1) sửa AC |
| DQ-5 | DR-20 áp từ khổ nào | ≤ 700 px rộng, hoặc ≤ 820 px rộng khi có vùng an toàn trái / phải > 0 (812 sa vùng chơi chỉ còn 724 px); 932 giữ chỗ cũ | Celine (BA-1) ghi vào AC |

## 9. Bàn giao
- **E1-1 (`src/ui/screens.tsx`, CSS chọn người + tab Căn cứ):** `.go` hiện ở mọi khổ; lớp `hero` cho thẻ có `lastPlayedAt` lớn nhất (AC-E1-1-3); `new-player` đổi lớp `btn ghost` và dời vào `.accounts-foot`; `aria-label` thẻ. Đăng ký: `useState(name)` khởi tạo = tên điền sẵn; cờ `nameAuto`; đổi nghề khi `nameAuto` → tên theo nghề mới; 🎲 lấy tên kế tiếp (vòng theo thứ tự danh sách, bỏ tên đang có trên máy) — chọn "kế tiếp" thay vì ngẫu nhiên để test lặp lại được; không đổi `nameProblem`. Tab: 2 luật CSS `.base-tab.selected` và `.base-tab:focus-visible` / `html[data-pad-nav] .base-tab:focus`.
- **Tên điền sẵn:** mặc định theo AC (Celine Q1): tên `HERO_PRESET` của nghề đang chọn; trùng hồ sơ có sẵn → nút Bắt đầu xám + chữ báo trùng như hiện có, bé chạm 🎲. Đề xuất của Dom (DQ-6, chưa áp): lấy tên đầu tiên còn trống theo thứ tự [tên `HERO_PRESET`, rồi danh sách DQ-1], "còn trống" = `nameProblem(tên) === null` — vẫn không đổi luật kiểm tên.
- **E1-2 (`src/game/input/TouchControls.ts`):** `setHints('touch')` đặt `.tb-key` của J / K / L / SPACE là chuỗi rỗng (thay vì glyph); `setSlot` khi `locked` và `data-mode=touch`: `.tb-key` = 🔒, `.tb-label` = số (bỏ "Cấp "), "Nghi thức" → 📜; CSS `.tb.locked` theo §5. Nhận biết cảm ứng dùng `data-mode` có sẵn, không thêm cơ chế mới (PD-562). DR-20: trong `layout()` nhánh khổ hẹp (DQ-5), đặt `.tb-potion` / `.tb-lantern` theo §5.
- **E1-3 (`src/game/scenes/HudScene.ts`):** khung mục tiêu §5 (bỏ `objHead` chữ, đưa `modeText` thành icon, "Quái Lv" thành chip, `clockText` thành vòng vẽ bằng Graphics trong hàng 1, `objective` chữ 13 px tối đa 2 dòng khi `fullGoalText`); đồng hồ cỗ máy thêm vùng chạm 44 px + hộp giải thích. Không đổi `goalIcons()` / `mainObjective()`; giữ hook `mapDump().objective` và hotspot `objective`.
- **Không đổi:** luật tên, thứ tự danh sách người chơi, dòng phụ của thẻ (Celine Q2: không đổi sang 3 icon, ngoài PLAN), hành vi chạm thẻ, `fullGoalText` mặc định (IN-39), golden n = 1 (chỉ lớp hiển thị).
- **Test chọn phần tử** theo `data-testid` và tên đọc ở §5 (`continue`, `new-player`, `register-name`, `name-dice`, `start`, `base-tab-<id>`, `touch-objective`, `machine-gauge`, `machine-gauge-tip`).

## 10. Bảng đo (máy: `/Users/harry/.claude/jobs/51cfd598/tmp/d412work/mock.mjs`, `tabs.mjs`, Playwright Chromium, 30/12)
Đo trên trang thật `release/0.9.3` f3d4f8f8 có tiêm mock: `scrollHeight − innerHeight` của trang, số nút (button) < 44 px rộng hoặc cao, cao khung mục tiêu (gồm dòng đồng hồ).
| Màn | Khổ | Cuộn dọc | Nút < 44 | Khung mục tiêu cũ → mock (chữ bật / tắt) px |
|---|---|---|---|---|
| Đăng ký, chọn người, HUD cấp 1 + cấp cao | 667×375 | 0 | 0 | 118 → 81 / 46 |
| Đăng ký, chọn người, HUD cấp 1 + cấp cao | 932×430 | 0 | 0 | 134 → 92 / 53 |
| Đăng ký, chọn người, HUD cấp 1 + cấp cao | 812×375 sa | 0 | 0 | 118 → 81 / 47 |
| Đăng ký, chọn người, HUD cấp 1 + cấp cao | 1920×1080 | 0 | 0 | 338 → 232 / 132 |
| Tab Căn cứ (6 tab) | 667 / 932 / 812 sa | 0 | 0 (tab nhỏ nhất 49×44) | N/A: không có khung mục tiêu |
| Tab Căn cứ (6 tab) | 1920×1080 | 0 | 0 (tab nhỏ nhất 107×98) | N/A: không có khung mục tiêu |
Nút 🎲 44×44; nút ▶ Chơi 64 px cao; nút ▶ phụ 48 px cao (đo trên mock 4 khổ). Khung chữ-tắt ở mock rộng 242 px > 224 px khung cũ ở 667 do chữ icon 22 px → chốt token 20 px (`size/goal-row`); Tester đo lại trên bản Dev.

## 11. Trạng thái và ảnh
| Ảnh | Màn · trạng thái |
|---|---|
| `sheet-01-dang-ky.jpg` / `<khổ>-dang-ky.png` → `<khổ>-M1-dang-ky.png` | Đăng ký: hiện tại (ô rỗng, Bắt đầu mờ) → mock (tên "Sữa" sẵn, ✓, 🎲, Bắt đầu sáng) |
| `<khổ>-M1-dang-ky-loi.png` | Đăng ký: bé xoá hết tên rồi chạm Bắt đầu → chữ báo, nút mờ |
| `sheet-02-chon-nguoi.jpg` / `<khổ>-C4-chon-nguoi-3-hien-tai.png` → `<khổ>-M4-chon-nguoi.png` | Chọn người, 3 người chơi: hiện tại (nút cam là "+ Người chơi mới") → mock (▶ Chơi cam ở thẻ đầu, ▶ cyan thẻ khác, người mới thành nút viền) |
| `sheet-03-hud-cap1.jpg` / `<khổ>-hud-full.png` → `<khổ>-M2-hud-cap1-chu.png` | HUD cấp 1 (3 nút khoá) chữ đầy đủ bật: hiện tại → mock (🔒 + 3 viền đứt, không chữ phím, khung mục tiêu 1 hàng icon + câu 2 dòng) |
| `<khổ>-M2-hud-cap1-icon.png` | HUD cấp 1, chữ đầy đủ tắt: khung chỉ hàng icon |
| `sheet-04-hud-cap-cao.jpg` / `<khổ>-C3-hud-cap-cao-hien-tai.png` → `<khổ>-M3-hud-cap-cao.png` | HUD cấp 24 (đủ chiêu): hiện tại → mock (không chữ phím; 667 và 812 sa: Máu dời lên hàng trên cụm nút) |
| `sheet-05-tab-can-cu.jpg` / `<khổ>-C5-tab-can-cu-hien-tai.png` → `<khổ>-M5-tab-can-cu.png` | Căn cứ, tab Đồng hành đang mở, focus ở tab Balo: hiện tại (hai tab cùng sáng) → mock (Balo viền đứt vàng, Đồng hành nền sáng + gạch chân). Thẻ "Kỹ năng mới" giữa màn là hướng dẫn có sẵn, không thuộc spec |
| Trạng thái nhấn | không chụp riêng: `motion/press` như `.tb.down` hiện có |

## 12. Căn cứ quyết định
- **Đã đọc:** UX-REVIEW-093 §1, §2.1, §2.2, §5; PLAN-093 §1–3, §5; PD-561..567; EST-093 E1-1..E1-3 và cặp không chạy cùng; US-093-HARRY-1229 §6; mã `release/0.9.3`: `screens.tsx` (chọn người, đăng ký, `HERO_PRESET`), `character.ts` (`nameProblem`), `App.ts:533` (thứ tự), `TouchControls.ts` (`setHints`, `setSlot`), `HudScene.ts` (khung mục tiêu, `updateGauge`), `hudGoals.ts`, `settings.ts` + CHANGELOG / inbox IN-39, `styles.css` (`.tb`, `.chip`, focus).
- **Phát hiện quan trọng:** chế độ mục tiêu bằng icon ĐÃ CÓ (`goalIcons`, Cài đặt "Chữ đầy đủ ở mục tiêu"), nhưng Harry 27/12 (IN-39) chốt bật chữ đầy đủ mặc định. Vì vậy DR-03 không đổi mặc định mà gọn khung trong khuôn IN-39 (DQ-2). Ảnh UX-04 đúng là chế độ chữ đầy đủ.
- **Phương án nút Chơi:** (a) nút ▶ riêng bên ngoài thẻ, (b) hiện lại phần ▶ `.go` đã có trong nút thẻ. Chọn (b): không lồng nút trong nút, không thêm hành vi, cả thẻ vẫn bấm được; chỉ CSS + nhãn.
- **Phương án 🎲:** ngẫu nhiên thật vs kế tiếp theo vòng. Chọn kế tiếp: bé vẫn thấy tên đổi mỗi lần chạm, Tester kiểm lặp lại được.
- **Phương án DR-20:** (a) hàng trên cụm nút, (b) gộp thành 1 nút túi đồ dùng nhanh. Chọn (a): không thêm nút / hành vi mới (cấm tính năng mới); (b) là tính năng.
- **Giả định:** thẻ đầu danh sách = chơi gần nhất (theo `updatedAt`); khung đồng hồ cỗ máy giữ hình K-394. **Độ tin cậy:** cao với bố cục, đo, nút khoá, tab; trung bình với khung mục tiêu (mock vẽ đè canvas, cần đo lại trên bản Dev) và DQ-1 / DQ-2.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-30 | K-428: §5 / §6 / §9 sửa 🔒 + số cấp, viền đứt CHỈ trên cảm ứng, PC / tay cầm giữ như 0.9.2 (DECISIONS K413 / K418-DONE; bản v1.00 ghi sai "mọi chế độ"); ghi chú DR-20 chỉ dời cụm tay phải (K418-DONE) | (Designer) Dom (DES-1), K-251230-443 |
| v1.00 | 2026-12-30 | tạo: 5 màn / khối × 4 khổ (60 ảnh + 5 ảnh ghép), token, 8 trạng thái, 7 DQ; khớp AC Celine `DEVREADY-093-D1` (testid `name-dice`, thẻ nổi bật theo `lastPlayedAt`, trả lời Q2/Q3/Q5) | (Designer) Dom (DES-1), K-251230-412 |
