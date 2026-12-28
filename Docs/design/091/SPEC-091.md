Phiên bản: v1.00 · 2026-12-29

# Design spec — 0.9.1 Lối Chơi Bùng Nổ + Trấn Phái: tab Trấn Phái ⭐, tẩy điểm, đồng hồ cỗ máy, Thử Luyện, icon 3 Lối · US-091-10..15
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ B-K-251229-311 · (Designer) Dom (DES-1) · cho Dev C (US-091-12, 13, 15) và Dev B (phần hiện của US-091-10, 11).
Mục tiêu / Nguồn (ngày) / Xong khi / Ngoài phạm vi: spec + mockup + icon cho tab Trấn Phái ⭐ (Balo → Sách), cây ngang T0–T4, cách hiện điểm (PD-501), nhiệm vụ Thử Luyện một người, đồng hồ cỗ máy, icon 3 Lối / `Docs/product/US-091.md` v1.01 (nhánh `origin/docs/us-091` 637b44fb, 29/12) mục 0, 1, 2, 2.1, US-091-7..15 · `Docs/product/PO-DECISIONS.md` v1.37 PD-497..503 (cùng nhánh) · `Docs/product/GAMEPLAY-NEXT-PLAN.md` v0.04 §0.1, §0.4, §0.5, §0.7, §3.2, §5.2, §5.3 (`origin/plan/gameplay-next-po`) · token `src/ui/styles.css`, `src/ui/kitVault.css` (tag `v0.9.0`) · bảng màu hệ `Docs/design/SKILL-VFX.md` §2 / mỗi màn có ảnh 667×375 và 932×430, không cuộn dọc, nút ≥ 44 px, đo bằng máy ở §10 / không code `src/`, không chỉ số cân bằng, không đẻ tính năng ngoài US-091 (đổi Lối, Gợi ý Lối, nút nhỏ, Lối thứ 2, Phòng Thử Chiêu đều dời).
**Khi lệch nhau:** spec này thắng ảnh, mockup và bản xuất từ công cụ; lệch thì sửa ảnh hoặc ghi DQ, không để Dev tự chọn. US-091 (BA) và PO-DECISIONS thắng spec này về luật / AC.

Mockup chạy được: `Docs/design/091/mockup.html?s=<tab|confirm|reject|hud|quest|icons>&st=<trạng thái>&sa=1` (HTML tĩnh; token chép từ `styles.css`; class mới tiền tố `tp-`). 26 ảnh: `Docs/design/091/shots/<số>-<màn>-<khổ>.png`. Icon SVG nguồn: `Docs/design/091/icons/` (18 tệp, sinh bằng `node Docs/design/091/icons/gen-icons.mjs`).

## 0. Khổ màn (một bố cục chung, đổi cỡ theo khổ)
| Khổ | Máy mẫu | `--tp-node` (ô tầng) | `--tp-gap` | Vùng an toàn giả lập trong ảnh |
|---|---|---|---|---|
| 667×375 | iPhone SE / 8 ngang | 48 px | 6 px | 0 |
| 932×430 | iPhone 14 Pro Max ngang | 56 px | 8 px | `--sa-l` = `--sa-r` = 59 px, `--sa-b` = 21 px |
Đổi cỡ chỉ bằng 2 biến qua `@media (min-width: 900px)`; bố cục giữ nguyên. Tab Trấn Phái nằm trong cột phải của Balo (cột đồ / danh sách), cột nhân vật bên trái giữ nguyên 0.9.0.

## 1. Yêu cầu → màn (mọi yêu cầu / luật hành vi có chỗ hiện ra)
| Yêu cầu (BR / REQ + tên ngắn) | Màn | Ghi chú |
|---|---|---|
| AC-091-12-1 tab "Trấn Phái ⭐", Lối + 5 tầng + điểm | Tab Trấn Phái | ảnh 01–06; điểm theo DQ-1 |
| AC-091-12-2 không cuộn dọc, nút ≥ 44, icon trước chữ | Tab Trấn Phái | bảng đo §10 |
| AC-091-12-3 `--sa-*`, giảm chuyển động | Tab Trấn Phái | ảnh 932 có vùng an toàn giả; chuyển màu viền chỉ khi `prefers-reduced-motion: no-preference` |
| AC-091-12-4 🔒 cấp / 📜 nhiệm vụ, chạm → lý do ngắn | Tab Trấn Phái | ảnh 01, 03; lý do ở dòng chi tiết |
| AC-091-12-5 mua: trừ điểm, đổi trạng thái | Tab Trấn Phái | ảnh 02 → 06 (nút "◆1 Mở") |
| AC-091-12-6 từ chối: thiếu tầng trước / vượt 8 | Thông báo từ chối | ảnh 08 |
| AC-091-12-7 nút "Tẩy điểm" chỉ ở Làng, xác nhận 1 bước | Hộp tẩy điểm | ảnh 06 (nút ở tab), 07; ngoài Làng nút vô hiệu "↺🏘" |
| AC-091-12-8 icon + câu 6–10 chữ + ⭐ 0–5; ≤ 3 lựa chọn | Tab Trấn Phái | thẻ Lối; một màn có 1 Lối, 1 nút mua, 1 nút tẩy |
| AC-091-12-9 / FC-091-11-8 ART-SYNC-01 | Đồng hồ cỗ máy | icon Lối dùng chung tab / đồng hồ; §11 bảng phong cách, ảnh 13 |
| FC-091-12-10 không giá tiền / may rủi / streak / ô nhập | Tab Trấn Phái | không có phần tử nào loại đó |
| PD-501 không hiện "còn 2 điểm" chỗ không tiêu được | Tab Trấn Phái (ô điểm) | §5 ô điểm, DQ-1 |
| PD-500 T4 chờ Giáp Cỗ Máy | Tab Trấn Phái (ô T4) | DQ-2 |
| US-091-7 cổng tầng, cấp 35 + ⭐4 | Tab Trấn Phái | ảnh 04: huy hiệu đổi 🔒40 → 🔒35 khi ⭐ ≥ 4 |
| AC-091-8-2 / 8-3 tẩy miễn phí ở Làng, giữ T0 và ⭐ | Hộp tẩy điểm | ảnh 07: "🪙 Miễn phí · ⭐ Giữ nguyên · 🎒 Giữ đồ" |
| AC-091-9-* ⭐ không bao giờ giảm | Đồng hồ cỗ máy | ⭐ ở đồng hồ và thẻ Lối; chỉ hiện, không có trạng thái giảm |
| AC-091-10-3..5 Thử Luyện trong Nhật ký, 📜 trên tầng | Thẻ Thử Luyện | ảnh 11, 12; 📜 trên ô tầng ở ảnh 03 |
| AC-091-10-4 xong → `pendingRitual` nhắc HUD | Thông báo mở tầng | ảnh 12; nhắc HUD dùng `pendingRitual` có sẵn |
| AC-091-11-1 chiêu lớn vào 3 ô | không UI mới: kho chiêu có sẵn (`kitVault.tsx`) liệt kê chiêu lớn như chiêu mở thêm (Dev B) | dòng chi tiết tầng có chiêu lớn ghi "✨ Chiêu lớn · 📖 gắn ô K L ␣" (ảnh 05) |
| AC-091-11-2 HUD vẫn 3 nút chiêu + 1 đòn | Đồng hồ cỗ máy | đồng hồ không phải nút, không thêm nút |
| AC-091-13-1..4 trần 60 hạt, "×N", lớn dần theo tầng | không UI: lớp vẽ `src/game/view` (Dev C) theo §11 bảng phong cách | màu / họ hình theo hệ |
| AC-091-13-5..7 đồng hồ cỗ máy cạnh chân dung | Đồng hồ cỗ máy | ảnh 09, 10 |
| US-091-15 cờ `eng` / `tal`, máy cũ tắt cỗ máy | không UI mới: khi cỗ máy tắt cả ván thì đồng hồ cỗ máy ẩn (Dev C) | US không yêu cầu thông báo, không thêm |

## 2. Luồng (mỗi việc chính một dòng)
| Luồng (ai, muốn gì) | Các bước (màn → thao tác → thấy gì) | Nhánh lỗi / quay lại (hỏng ở đâu, còn giữ gì, đi tiếp thế nào) |
|---|---|---|
| Bé xem Lối của mình | HUD 🎒 → Balo → nhóm 📖 → chạm tab [icon Lối ⭐] → thấy thẻ Lối + 5 ô tầng + ô điểm | `TALENT_LIVE` tắt: không có hàng tab, Sách y như 0.9.0; chạm 📖 quay lại kho chiêu, không mất gì |
| Bé mở tầng mới | chạm ô tầng viền nét đứt → dòng chi tiết hiện tên + "◆1 Mở" → chạm → ô sáng màu hệ + ✔, ô điểm đổi 1 ô rỗng → đặc | thiếu tầng trước: nút mờ, chạm → thông báo "⬅ Mở tầng trước đã" (ảnh 08), không đổi gì; hết điểm: thông báo "◆ Hết điểm" cùng khung |
| Bé thấy tầng còn khoá | chạm ô 🔒 → dòng chi tiết "🔒 Cấp 30" + "📜 Rồi làm Thử Đội"; ô 📜 → "📜 Thử Trí" + "📒 Xem ở Nhật ký nhiệm vụ" | chỉ xem, không có nút mua; chạm ô khác để đổi ô đang xem |
| Bé tẩy điểm ở Làng | ở Làng, tab Trấn Phái → "↺ Tẩy" → hộp "Tẩy điểm?" → "↺ Tẩy" → ô tầng giá ≥ 1 về chưa mua, ô điểm đầy rỗng, ⭐ và T0 giữ | "✖ Thôi" hoặc chạm nền tối → đóng hộp, không đổi; ngoài Làng nút "↺🏘" vô hiệu (chạm: thông báo "🏘 Tẩy ở Làng") |
| Bé làm Thử Luyện | HUD nhắc (có sẵn) → Nhật ký nhiệm vụ → thẻ "Thử Gan" (icon nhiệm vụ + icon tầng sẽ mở) → "▶ Đi" → làm bước → xong → thông báo "🔓 [icon] Khiên Vững → 🎒📖" | thua / bỏ dở: nhiệm vụ còn ▶ như nhiệm vụ cũ, không phạt; làm lại nhiệm vụ đã xong: ✔ Xong, không thưởng lặp |
| Bé xem cỗ máy trong ván | đánh quái → đồng hồ cạnh chân dung đổi: TÍCH chấm lớp sáng dần, LAN "↗×N"; ⭐ bên phải | cỗ máy tắt (máy cũ trong phòng, cờ tắt): đồng hồ ẩn cả ván |
Khung chốt ô tầng: `K0 khoá (xám, huy hiệu 🔒/📜) → K1 mở được (viền nét đứt màu sáng hệ) → K2 đã mua (nền + viền màu hệ, ✔ xanh)`; `K2' từ chối` = thông báo đỏ 2 s, ô giữ K1.

## 3. Token dùng trong spec
| Token (tên ngữ nghĩa) | Giá trị | Nguồn (style / design system) |
|---|---|---|
| `color/bg` | #14122b | `styles.css` `--bg` |
| `color/surface` | #1c2045 | `styles.css` `.btn`, `.chip` nền |
| `color/card` | #222750 | `styles.css` `--card` |
| `color/line` | #2f3566 | `styles.css` `--line` |
| `color/text` | #f4f1e8 | `styles.css` `--text` |
| `color/muted` | #c9c6e0 | `styles.css` `--muted` |
| `color/eyebrow` | #ffc857 | `styles.css` `--eyebrow` (nhiệm vụ 📜, nút tẩy) |
| `color/focus` | #2de2ff | `styles.css` `--cyan` (ô đang chọn, tab đang mở) |
| `color/primary` | #ff7a1a | `styles.css` `.btn.primary` (nút "◆ Mở", "↺ Tẩy" trong hộp) |
| `color/on-primary` | #14122b | `styles.css` `.btn.primary` chữ |
| `color/ok` | #6dff9a | `kitVault.css` `.kit-need.ok` |
| `color/bad` | #ff6b6b | `kitVault.css` `.kit-need.lack` (khung thông báo từ chối) |
| `color/star` | #ffd23f | `styles.css` `--gold` (⭐ thuần thục) |
| `color/off` | #4a4f7a | mới: sao / chấm chưa có |
| `color/el-kim` | #2de2ff | SKILL-VFX §2 Kim (nhấn cyan Hộ vệ); sáng #dde6f5, đậm #5b6478 |
| `color/el-set` | #b266ff | SKILL-VFX §2 Sét (tím, KHÔNG vàng); sáng #d9b8ff, đậm #6a2bd9 |
| `color/el-tv` | #9bff3c | SKILL-VFX §2 Thực vật; sáng #e6ffb0, đậm #2f8f4e |
| `size/node` | 48 px / 56 px | mới `--tp-node` (§0) |
| `size/touch` | 44 px | luật dự án (CLAUDE.md) |
| `radius/node` | 14 px | như `.btn` (14) |
| `radius/pill` | 999 px | như `.chip` |
| `font/title` | Baloo 2 800 | `styles.css` `--font-title` |
| `font/body` | Be Vietnam Pro | `styles.css` `--font` |
Màu hệ đặt qua 1 lớp trên khung tab: `.el-kim` / `.el-set` / `.el-tv` gán `--el`, `--el-main`, `--el-dark`; mọi khối con chỉ dùng 3 biến này.

## 4. Cặp màu chữ / nền (máy tính tương phản AA)
| Cặp | Chữ / icon | Nền | Cỡ (thường / lớn / icon) |
|---|---|---|---|
| Chữ chính trên thẻ | #f4f1e8 | #1c2045 | thường |
| Chữ phụ (câu mô tả, lý do) | #c9c6e0 | #1c2045 | thường |
| Nút "◆ Mở" | #14122b | #ff7a1a | lớn |
| ✔ đã mua / Xong | #6dff9a | #1c2045 | lớn |
| 📜 nhiệm vụ, nút tẩy | #ffc857 | #1c2045 | lớn |
| ⭐ thuần thục | #ffd23f | #14122b | icon |
| Số điểm Kim | #dde6f5 | #1c2045 | lớn |
| Số điểm Sét | #d9b8ff | #1c2045 | lớn |
| Số điểm Thực vật | #e6ffb0 | #1c2045 | lớn |
| Thông báo từ chối | #f4f1e8 | #3a1420 | lớn |

## 5. Màn → component → token → hành vi → trạng thái
| Màn (frame + node ID) | Component | Token | Hành vi (trigger → kết quả) | Trạng thái (8 trạng thái data × UI) | Role / accessible name (cho selector test) | Nguồn / lý do |
|---|---|---|---|---|---|---|
| Tab Trấn Phái (ảnh 01–06) | Hàng tab trong Sách `.tp-sub`: [📖] [icon Lối + ⭐], mỗi nút ≥ 52×44 | `color/surface`, `color/focus`, `radius/pill` | chạm → đổi nội dung cột phải giữa kho chiêu (`KitVault`) và Trấn Phái | §6 hàng "Hàng tab" | tablist "Sách"; tab "Kho chiêu" (`book-sub-kit`); tab "Trấn Phái ⭐" (`book-sub-talent`) | AC-091-12-1 "tab trong Balo → Sách"; dùng hàng tab thay vì thêm nhóm Balo mới (không thêm chức năng) |
| Tab Trấn Phái | Ô điểm `.tp-pts`: 8 ô kim cương xoay 45°, 13 px; đặc = đã dùng, rỗng viền = còn mở được trong Lối, xám sau vạch = chưa có chỗ tiêu; số "◆N" = điểm còn mở được; trọn Lối → ✔ | `color/el-*`, `color/off` | không chạm được (chỉ hiện) | §6 hàng "Ô điểm" | img "Điểm Trấn Phái: đã dùng X trên 8, còn N điểm mở được" (`talent-points`) | PD-501, DQ-1: số chỉ đếm điểm tiêu được, 2 ô dư hiện xám không số |
| Tab Trấn Phái | Thẻ Lối `.tp-loi`: icon Lối 46 px + ⭐ 0–5 dưới icon + tên (Baloo 16) + câu 6–10 chữ (12 px) | `color/el-*` (nền dải 22 %), `color/star`, `font/title` | không chạm được | §6 hàng "Thẻ Lối" | img "Thuần thục N trên 5 sao" | kế hoạch §0.4 câu mô tả, §0.5 "sao nhỏ trên icon Lối" |
| Tab Trấn Phái | Cây ngang `.tp-tree`: 5 ô `size/node`, dây nối 4 px tô màu hệ tới ô đã mua cuối; dưới ô là giá (◆ đặc = 1 điểm, T4 3 ◆, T0 ◇ rỗng = 0); huy hiệu góc phải trên: ✔ / 🔒cấp / 📜 / ⬅; ✨ góc trái dưới = tầng có chiêu lớn | `color/el-*`, `radius/node`, `color/ok`, `color/eyebrow` | chạm ô → ô có viền `color/focus` 3 px, dòng chi tiết đổi theo ô | §6 hàng "Ô tầng" | button "<tên tầng> · tầng N · đã mở / cần cấp X / cần <Thử…> / cần tầng trước / mở được" (`talent-node-t0` … `t4`), aria-pressed | US-091-12 "cây ngang T0…T4 là 5 cột"; AC-091-7-6 🔒 / 📜 |
| Tab Trấn Phái | Dòng chi tiết `.tp-detail`: icon tầng 32 + tên + 1 dòng lý do / tác dụng + 1 nút hành động + nút tẩy | `color/surface`, `color/primary` | "◆N Mở" → mua (AC-091-12-5); ô ⬅ → nút mờ, chạm → thông báo từ chối | §6 hàng "Dòng chi tiết" | button "Mở <tên>, tốn N điểm" (`talent-buy`); button "Tẩy điểm, miễn phí" / "Tẩy điểm: chỉ ở Làng" (`talent-reset`) | ≤ 3 lựa chọn mỗi màn: chỉ 1 nút mua + 1 nút tẩy |
| Hộp tẩy điểm (ảnh 07) | Hộp giữa màn, viền `color/eyebrow`: ↺ + icon Lối + ◆◆◆ → ◇◇◇, "Tẩy điểm?", 3 dấu giữ (🪙 Miễn phí, ⭐ Giữ nguyên, 🎒 Giữ đồ), 2 nút 110×48 | `color/card`, `color/primary` | "↺ Tẩy" → tẩy, đóng hộp; "✖ Thôi" / nền tối → đóng | §6 hàng "Hộp tẩy điểm" | dialog "Tẩy điểm Trấn Phái" (`talent-reset-confirm`); button "Tẩy điểm" (`talent-reset-ok`), "Thôi" (`talent-reset-cancel`) | AC-091-12-7 "xác nhận 1 bước, không phạt"; AC-091-8-2 giữ T0 và ⭐ |
| Thông báo từ chối (ảnh 08) | Dải đáy màn, viền `color/bad`: ✖ + icon tầng + lý do ngắn; 2 s rồi tự ẩn (giảm chuyển động: hiện / ẩn không trượt) | `color/bad` | tự ẩn; chạm vào thì ẩn ngay | §6 hàng "Thông báo" | status (`talent-reject`) | AC-091-12-6 |
| Đồng hồ cỗ máy (ảnh 09, 10) | Viên thuốc 28 px gắn mép dưới khung chân dung (đè viền 14 px): icon Lối 24 + TÍCH: chấm lớp (số chấm = ngưỡng nổ trong dữ liệu) / LAN: "↗×N" + ⭐ 0–5 cỡ 10 | `color/el-*`, `color/star` | không chạm được, `pointer-events: none`; giảm chuyển động: không nhấp nháy, chỉ đổi màu chấm | §6 hàng "Đồng hồ cỗ máy" | img "Cỗ máy <Lối>: X trên Y lớp / nhảy N lần, S sao" (`engine-gauge`) | kế hoạch §0.7 "đồng hồ cỗ máy nhỏ cạnh chân dung"; không chạm nên không cần 44 px (AC-091-13-5); không che nút chiêu / joystick |
| Thẻ Thử Luyện (ảnh 11, 12) | Dòng trong Nhật ký nhiệm vụ có sẵn: icon nhiệm vụ 44 viền màu hệ + icon tầng sẽ mở gắn góc; chi tiết: tên Thử, "👤 Một mình · <nghề>", bước (loại có sẵn), dòng thưởng "🔓 [icon tầng] <tên tầng>", nút "▶ Đi" | `color/el-*`, `color/primary` | "▶ Đi" → dùng đường đi nhiệm vụ có sẵn | §6 hàng "Thẻ Thử Luyện" | listitem "Thử Gan" (`trial-<classId>-<cấp>`); button "Đi làm <Thử…>" (`trial-go`) | US-091-10; G10 Thử Đội dạng một người |
| Thông báo mở tầng (ảnh 12) | Dải đáy màn viền màu hệ: 🔓 + icon tầng 44 + tên + "→ 🎒📖" | `color/el-*` | tự ẩn 3 s; nhắc tiếp bằng `pendingRitual` HUD có sẵn | §6 hàng "Thông báo" | status (`tier-unlocked`) | AC-091-10-4 |

## 6. Ma trận data × UI (đủ 8 trạng thái)
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Hàng tab | 2 tab, tab Trấn Phái mang icon Lối của nghề | N/A: `TALENT_LIVE` tắt thì không vẽ hàng tab, Sách y như 0.9.0 (AC-091-11-7) | N/A: tab cố định | N/A: chỉ icon | N/A: luôn 2 tab khi cờ bật | N/A: dữ liệu tĩnh trong bundle | DQ-7 | N/A: mọi bé đều xem được |
| Ô điểm | đặc / rỗng / xám theo công thức §9 | cây trống (save cũ, AC-091-8-6): 0 đặc, 6 rỗng, 2 xám, "◆6" | sau tẩy: về như "Vắng" | N/A: luôn 8 ô | N/A: ngân sách luôn 8 | N/A: tính tại chỗ | DQ-7 | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này |
| Thẻ Lối | icon + tên + câu + ⭐ | ⭐ = 0: 5 sao xám, không chữ "0" | N/A: ⭐ không bao giờ giảm (AC-091-9-4) | câu > 1 dòng: cắt "…" (câu chuẩn 6–10 chữ nên không xảy ra; đo §10 = 0 chữ bị cắt) | N/A: mỗi nghề luôn 1 Lối (PD-498) | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | DQ-7 | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này |
| Ô tầng | 5 ô theo trạng thái owned / can / lock / quest / prev | T0 luôn đã có (Lối mặc định, G7) | sau tẩy: T1–T4 về can / lock / quest, T0 giữ ✔ | tên tầng dài (Phát Bắn Hạ Gục) chỉ ở dòng chi tiết, ô chỉ có icon | N/A: luôn 5 ô | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | DQ-7 | trong ván (`inMaze`) chỉ xem, nút mua vô hiệu như `kitVault`; ngoài ván, ngoài Làng: mua được (DQ-8) |
| Dòng chi tiết | tên + lý do + nút theo trạng thái ô chọn | chưa chọn ô: mặc định chọn ô kế tiếp chưa mua (trọn Lối: T4) | N/A: luôn có ô chọn | tên dài cắt "…" (đo §10 = 0) | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | DQ-7 | trong ván: nút "◆ Mở" mờ, chạm → thông báo "🏘 / 🎒 ngoài ván" dùng chung khung từ chối |
| Nút tẩy | ở Làng: "↺ Tẩy" sáng | ngoài Làng: "↺🏘" vô hiệu | sau tẩy: vẫn hiện (tẩy lại không có gì: nút mờ khi 0 điểm đã dùng) | N/A: icon | 0 điểm đã dùng: nút mờ, không mở hộp | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | DQ-7 | ngoài Làng = vô hiệu (AC-091-8-3) |
| Hộp tẩy điểm | ◆ đã dùng → ◇ | N/A: chỉ mở khi có điểm đã dùng | N/A: đóng ngay sau khi tẩy | N/A: cố định | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: tẩy là lệnh cục bộ | lệnh tẩy lỗi: đóng hộp + thông báo "✖" khung từ chối, không đổi gì | N/A: chỉ mở ở Làng |
| Thông báo | 1 câu ngắn + icon | N/A: chỉ hiện khi có sự kiện | tự ẩn 2–3 s | N/A: câu cố định ≤ 5 chữ | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: thông báo cục bộ | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này |
| Đồng hồ cỗ máy | TÍCH: chấm lớp; LAN: ↗×N; ⭐ | chưa có kích hoạt trong ván: chấm xám / "↗×0" | hết lớp (nổ xong): chấm về xám | LAN rất lớn: "↗×99+" | N/A: Lối luôn có | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: số từ sim cục bộ / host | cỗ máy tắt (cờ tắt, máy cũ trong phòng): ẩn cả ván (AC-091-15-4) |
| Thẻ Thử Luyện | ▶ đang làm / ✔ xong | chưa đủ cấp: không hiện trong Nhật ký (AC-091-10-3) | N/A: nhiệm vụ không bị xoá | N/A: tên Thử cố định ≤ 2 từ | thoại T.B.D: dòng "💬 T.B.D" chỉ trong bản dựng thử; khi phát hành không vẽ dòng thoại rỗng | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | dùng xử lý lỗi của Nhật ký có sẵn | `TALENT_LIVE` tắt: không có thẻ |

## 7. Copy / thông báo
Mọi chữ đứng sau icon, ≤ 5 chữ, trừ câu mô tả Lối (6–10 chữ, kế hoạch §0.4).
| Chỗ | Chữ | Ghi chú |
|---|---|---|
| Thẻ Lối | Khiên Dày Lên · "Mỗi đòn chặn thêm một lớp khiên" / Sét Nhảy · "Sét nhảy sang quái kề, mạnh thêm" / Dấu Chồng · "Mỗi phát bắn thêm dấu, đủ dấu thì nổ" | nguyên văn kế hoạch §0.4 |
| Tên tầng | tên tạm US-091 §2.1 (PD-503), giữ nguyên | DQ-6 |
| Dòng chi tiết | "🗡 Gắn vào đòn thường" (T0) · "⚙ Cỗ máy mạnh thêm" (T1–T3) · "✨ Chiêu lớn · 📖 gắn ô K L ␣" (tầng có chiêu lớn) · "🔒 Cấp N" · "📜 Rồi làm Thử …" · "📜 Thử …" · "📒 Xem ở Nhật ký nhiệm vụ" · "⬅ Mở tầng trước đã" · "⭐4 → mở sớm ở cấp 35" | không số tham số, không công thức (§0.7) |
| Nút | "◆N Mở" · "↺ Tẩy" · "↺🏘" · "✖ Thôi" · "▶ Đi" · "✔ Xong" | |
| Hộp tẩy | "Tẩy điểm?" · "🪙 Miễn phí" · "⭐ Giữ nguyên" · "🎒 Giữ đồ" | |
| Thông báo | "⬅ Mở tầng trước đã" · "◆ Hết điểm" · "🏘 Tẩy ở Làng" · "🔓 <tên tầng> → 🎒📖" | |

## 8. DQ mở (mỗi DQ có mặc định đề xuất + người chốt)
| DQ | Câu hỏi | Mặc định đề xuất (TẠM, đã vẽ theo đây) | Ai chốt |
|---|---|---|---|
| DQ-1 | AC-091-12-1 ghi "còn bao nhiêu điểm (số / 8)", PD-501 dặn không nhấn mạnh điểm còn; trọn Lối thì "còn 2 / 8" là con số bé không tiêu được | Ô điểm 8 kim cương: đặc = đã dùng, rỗng = còn mở được, 2 ô xám sau vạch = chưa có chỗ tiêu (không số, không chữ). Số hiện chỉ là điểm **mở được** ("◆N"); trọn Lối hiện ✔ thay số. Số "/8" nằm trong tên đọc (aria-label) cho test. Công thức chung, 0.9.2 có Lối thứ 2 thì ô xám tự hết | Mia (PO), sửa câu AC-091-12-1 nếu đồng ý |
| DQ-2 | Brief giao "T4 khoá vì chờ Giáp Cỗ Máy", nhưng PD-500 khoá bằng cờ `TALENT_LIVE` tắt khi phát hành, không phải trạng thái UI; playtest bật cờ thì T4 phải mua được (AC-091-7-7) | Không vẽ trạng thái "chờ Giáp" riêng. T4 dùng cổng thường: 🔒40 (🔒35 khi ⭐ ≥ 4), 📜 Thử Lòng, ✨ chiêu lớn. Khi cờ tắt bé không thấy cả tab | Mia (PO) + Ben (TL) |
| DQ-3 | Đồng hồ TÍCH của Dấu Chồng: lớp nằm trên quái, không trên bé | Đồng hồ hiện số lớp cao nhất trên quái bé vừa đánh trúng gần nhất; Khiên Dày Lên hiện lớp khiên của bé. Số chấm = ngưỡng nổ trong `engines.json` | Ben (TL), dữ liệu từ sự kiện sim |
| DQ-4 | Tầng nào có chiêu lớn (`skill`) do dữ liệu Dev B quyết | Huy hiệu ✨ chỉ trên tầng có `skill`; mockup đặt ở T4. Icon T0–T3 vẽ sẵn để ô tầng không trống | Celine (BA) + Ben (TL) |
| DQ-5 | Icon 4 loại Thử Luyện (Gan / Trí / Đội / Lòng) | Mockup dùng emoji giữ chỗ 👹 🧩 👤 👑; Dev dùng icon nhiệm vụ có sẵn trong `icons_ui` gần nghĩa nhất, không vẽ mới ở 0.9.1 | Mia (PO) |
| DQ-6 | Tên tầng: US §2.1 giao Designer / người viết truyện thay tên tạm | Giữ nguyên tên tạm PD-503 trong spec và icon (không đẻ tên mới); icon khớp nghĩa tên tạm | Mia (PO) + người viết truyện |
| DQ-8 | AC-091-8-3 ghi "ngoài Làng … chỉ xem" nhưng AC-091-12-5 không giới hạn chỗ mua: ngoài ván mà ở ngoài Làng có mua tầng được không? | Trong ván chỉ xem (nút "◆ Mở" mờ); ngoài ván mua được ở mọi nơi, chỉ **tẩy** cần Làng. Nếu PO chọn "mọi thay đổi chỉ ở Làng" thì nút "◆ Mở" dùng cùng trạng thái vô hiệu "🏘" như nút tẩy, bố cục không đổi | Mia (PO) + Celine (BA) |
| DQ-7 | Dữ liệu `talents.json` / `engines.json` lỗi hoặc thiếu (parse hỏng) | Không vẽ hàng tab Trấn Phái (như cờ tắt), Sách về kho chiêu; lỗi ghi log như nạp dữ liệu hiện có | Ben (TL) |

## 9. Bàn giao
- **Chỗ gắn:** `SkillBooksPanel` (`src/ui/base.tsx`) thêm hàng tab khi `TALENT_LIVE`; nội dung Trấn Phái thành component riêng (ví dụ `talentTab.tsx` + `talentTab.css`), class `tp-*` như mockup. Đồng hồ cỗ máy ở `HudScene` cạnh khung chân dung. Thẻ Thử Luyện dùng dòng của Nhật ký nhiệm vụ có sẵn.
- **Công thức ô điểm:** `spent` = tổng giá nút đã mua; `free` = min(8 − spent, tổng giá nút chưa mua của các Lối mở được); `later` = 8 − spent − free (0.9.1 luôn = 2). Hiện số `free`; `free` = 0 và Lối trọn → ✔.
- **Ô chọn mặc định:** ô kế tiếp chưa mua; trọn Lối → T4.
- **Icon:** `Docs/design/091/icons/<lối>_<loi|t0..t4>.svg`, 64×64, cùng chuẩn `art/src/class_kit_icons_own.mjs`. Dev / Heather chép hàm vẽ trong `gen-icons.mjs` vào `art/src` (atlas `icons_skills`), tên khung = id ở trên; không cần sửa hình.
- **Test chọn phần tử** theo `data-testid` và tên đọc ở §5.

## 10. Bảng đo (máy: `/Users/harry/.claude/jobs/51cfd598/tmp/dom311/shoot.mjs`, Playwright Chromium, 29/12)
Đo trên mockup: `scrollHeight` của trang và cột, nút < 44 px (rộng hoặc cao), phần tử ra ngoài màn, chữ bị cắt (`scrollWidth > clientWidth`), cỡ ô tầng.
| Màn | Khổ | Cuộn dọc | Nút < 44 | Ra ngoài màn | Chữ bị cắt | Ô tầng px |
|---|---|---|---|---|---|---|
| 01–08 tab, hộp, thông báo | 667×375 | không | 0 | 0 | 0 | 48 |
| 09–10 HUD | 667×375 | không | 0 | 0 | 0 | N/A: không có ô tầng |
| 11–12 Thử Luyện | 667×375 | không | 0 | 0 | 0 | N/A: không có ô tầng |
| 13 icon | 667×375 | không | 0 | 0 | 0 | N/A: bảng icon |
| 01–08 tab, hộp, thông báo | 932×430 | không | 0 | 0 | 0 | 56 |
| 09–10 HUD | 932×430 | không | 0 | 0 | 0 | N/A: không có ô tầng |
| 11–12 Thử Luyện | 932×430 | không | 0 | 0 | 0 | N/A: không có ô tầng |
| 13 icon | 932×430 | không | 0 | 0 | 0 | N/A: bảng icon |
Lần đo đầu: hàng tab Sách cao 40 px (< 44) → sửa 44 px, đo lại 0.

## 11. Bảng phong cách 3 Lối (ART-SYNC-01; cột đồng bộ: skin · icon · hiệu ứng · hệ)
| Lối | Hệ · cỗ máy | Màu (lõi · chính · phụ · đậm) | Họ hình icon | Hiệu ứng trong ván (cho lớp vẽ, lớn dần T0 → T4) | Đồng bộ |
|---|---|---|---|---|---|
| Khiên Dày Lên | Kim · TÍCH | #ffffff · #dde6f5 · #b9c6dc · #5b6478, nhấn #2de2ff + vàng #ffd23f | khiên lục giác thép viền cyan; T2 khiên chồng + ➕; T3 khiên toả mảnh; T4 khiên giữa vòng tia vàng | lớp khiên lục giác bạc chồng quanh bé, mỗi lớp thêm một vòng cyan; nổ = vòng cyan + mảnh thép; không búa / sấm (tránh H-26) | skin Hộ vệ thép-cyan · icon khiên · hiệu ứng khiên · Kim ✔ |
| Sét Nhảy | Sét · LAN | #ffffff · #d9b8ff · #b266ff · #6a2bd9 | tia sét tím-trắng nhảy giữa chấm; T3 lưới; T4 mây sét phủ | tia tím-trắng nối quái này sang quái kề, mỗi nhảy dày và sáng hơn; KHÔNG vàng | skin Pháp sư · icon tia · hiệu ứng tia nhảy · Sét ✔ |
| Dấu Chồng | Thực vật · TÍCH | #e6ffb0 · #9bff3c · #2f8f4e · #1f5f38 | lá + vòng ngắm lime; T2 lá chồng trong vòng; T3 lá toả; T4 tên xuyên vòng ngắm | dấu lá lime chồng trên quái (chấm trên đầu quái), đủ dấu → nổ lá xanh; không lửa (tránh lỗi Hạt Nổ SKILL-VFX #22) | skin Xạ thủ · icon lá-ngắm · hiệu ứng dấu lá · Thực vật ✔ |
Giảm chuyển động: giữ kích cỡ, bỏ nhấp nháy (kế hoạch §0.7); nháy ≤ 3 lần / giây (FC-091-13-9).

## 12. Trạng thái và ảnh
| Ảnh | Màn · trạng thái |
|---|---|
| `shots/01-tab-cap1-<khổ>.png` | Hộ vệ cấp 1: T0 ✔, T1–T4 🔒 |
| `shots/02-tab-mua-duoc-<khổ>.png` | Hộ vệ cấp 22, ⭐2: T1 ✔, T2 mở được (đang chọn, "◆1 Mở"), T3 🔒30, T4 🔒40 |
| `shots/03-tab-can-nhiem-vu-<khổ>.png` | Pháp sư cấp 20, ⭐3: T2 📜 Thử Trí |
| `shots/04-tab-t4-som-<khổ>.png` | Pháp sư cấp 36, ⭐4: T1–T3 ✔, T4 mở được sớm (huy hiệu 35) |
| `shots/05-tab-tron-loi-<khổ>.png` | Xạ thủ cấp 40, ⭐5: trọn Lối, ô điểm 6 đặc + 2 xám + ✔ |
| `shots/06-tab-o-lang-<khổ>.png` | Hộ vệ ở Làng: nút "↺ Tẩy" sáng |
| `shots/07-tay-diem-xac-nhan-<khổ>.png` | Hộp tẩy điểm |
| `shots/08-tu-choi-<khổ>.png` | Xạ thủ: T2 thiếu T1 → thông báo "⬅ Mở tầng trước đã" |
| `shots/09-hud-tich-<khổ>.png` | Đồng hồ TÍCH (Khiên Dày Lên 3/5 lớp, ⭐2) |
| `shots/10-hud-lan-<khổ>.png` | Đồng hồ LAN (Sét Nhảy ↗×3, ⭐3) |
| `shots/11-thu-luyen-<khổ>.png` | Nhật ký: Thử Gan đang làm |
| `shots/12-thu-luyen-xong-<khổ>.png` | Thử Gan xong + thông báo mở tầng |
| `shots/13-icons-<khổ>.png` | 18 icon (cỡ 56 và 32) |

## 13. Căn cứ quyết định
- **Đã đọc:** US-091 v1.01 (mục 0–3, 2.1, US-091-7..16), PD-497..503, kế hoạch v0.04 §0.1/0.4/0.5/0.7/0.8/3.2/5.2/5.3, `styles.css`, `kitVault.css`, `base.tsx` (`SkillBooksPanel`), ảnh Balo → Sách `Docs/qa/skill-vfx-lot2/balo-sach-icon-rieng.png`, ảnh HUD `Docs/design-art/des-icon-01/after-hud-667x375.png`, SKILL-VFX §2.
- **Phương án chỗ đặt tab:** (a) thêm nhóm thứ 7 ở hàng nhóm Balo, (b) hàng tab trong Sách. Chọn (b): US ghi rõ "trong Balo → Sách", không đổi hàng nhóm có sẵn, chỉ tốn 48 px cao (vẫn vừa 667×375).
- **Phương án điểm (PD-501):** (a) "còn N / 8" như AC, (b) chỉ "đã dùng N / 8", (c) 8 ô kim cương chia 3 loại, số chỉ đếm điểm tiêu được. Chọn (c): bé chưa biết đọc nhìn ô đặc / rỗng là hiểu; 2 ô dư xám như ô khoá (giống ô chiêu 🔒 bé đã quen), không có số "2" nào bé tiêu không được; công thức tự đúng ở 0.9.2. Rủi ro: lệch chữ AC-091-12-1 → DQ-1.
- **Cây ngang 1 hàng 5 ô:** đúng US "5 cột"; mỗi nghề 1 Lối nên 1 hàng. Chi tiết ở 1 dòng dưới cây thay vì hộp nổi để không che cây và giữ ≤ 3 lựa chọn.
- **Đồng hồ cỗ máy gắn mép khung chân dung:** không chiếm chỗ nút / joystick, không cần chạm nên không cần 44 px.
- **Icon:** chuẩn icon chiêu có sẵn (viền mực, quầng hệ), màu hệ đúng SKILL-VFX §2; tầng lớn dần theo mẫu §0.3. Phong cách: cứng, kim loại / tia / ngắm, không dễ thương.
- **Giả định:** lý do khoá trong ván theo `kitVault` (đổi chỉ ngoài ván); thoại Thử Luyện T.B.D không hiện khi phát hành. **Độ tin cậy:** cao với bố cục và đo; trung bình với DQ-1, DQ-3 (chờ PO / Ben).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | tạo: 6 màn / khối, 26 ảnh 2 khổ, 18 icon SVG, 8 DQ | (Designer) Dom (DES-1), B-K-251229-311 |
