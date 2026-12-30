Phiên bản: v1.01 · 2026-12-30

# Design spec — 0.9.3 đợt 2 "Gameplay + Trấn Phái": tab Trấn Phái 4 hướng, hộp cảnh báo thử luyện, so sánh chỉ số khi mở nút, HUD buff, dòng thưởng ở khung chọn, sảnh mất mạng, huy hiệu vai, dấu vai trong ván · E2-3, E2-5, E2-6, E2-7, E2-8, E2-9 (UI), E2-12, E2-13
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-251230-443 · (Designer) Dom (DES-1) · cho Dev FE slot E2-3, E2-5 (phần FE), E2-6, E2-7, E2-8, E2-12 (phần FE), E2-13 theo `Docs/product/EST-093.md` v1.01 §2 + §8.
Mục tiêu / Nguồn (ngày) / Xong khi / Ngoài phạm vi: khung + trạng thái + ma trận + testid + token cho phần UI đợt 2 / `EST-093.md` v1.01 §2, §5, §8 · `PLAN-093.md` v1.01 · `US-093-HARRY-1229.md` (US-093-4a, 5, 7, 8) · `TRAN-PHAI-ASCENDANCY.md` v1.03 (§2, §4–7, AC-TP-4/6/10/11) · `PO-DECISIONS.md` v1.50 (PD-520, 527, 559, 563, 568–578) · `US-092.md` §13 (US-092-10) · `SPEC-093-D1.md` v1.01 · `DEVREADY-093-D2.md` v1.00 (Celine, 85f6230d) · PD-579..589 (1979eaa4) · `UX-REVIEW-093.md` v1.00 (nhánh `origin/docs/us-093` 1979eaa4, 30/12); mã đối chiếu `origin/release/0.9.3` 2f4cd42d / spec này v1.00 + 27 ảnh mock 3 khổ, `check_design_spec.py` 0 lỗi / `src/`, test, AC, H-47 (DR-04/05), tính năng mới.
v1.01 (K-251230-484): thêm khối `role-mark` (dấu vai trong ván, E2-9, AC-E2-9-11/12) và chốt bảng icon 4 vai dùng chung cho `role-mark` + `role-badge` (§5d); đo trên bản chạy thật `origin/release/0.9.3` 94a996ab (Charlie) ở §10. Nguồn thêm: `DEVREADY-093-D2.md` v1.02 (D7, AC-E2-9-11/12), `PO-DECISIONS.md` v1.56 (PD-610, 611, 613).
**Khi lệch nhau:** AC của Celine (`DEVREADY-093-D2.md` v1.00, K-442; đã đối chiếu, trả lời D1–D6 ở §9c) và PO-DECISIONS thắng spec này về luật / AC; spec này thắng ảnh mock về hình và bố cục; **bảng testid §9b là bản chốt** để Celine khớp AC. Lệch thì ghi DQ, không để Dev tự chọn.

Ảnh (trong repo): `Docs/design/spec-093-d2/`. Ảnh lẻ `<khổ>-<màn>.png` (khổ: `p667` = 667×375, `p932` = 932×430, `p812` = 812×375 có vùng an toàn giả `--sa-l` = `--sa-r` = 44 px, `--sa-b` = 21 px); ảnh ghép 9 màn ở 667: `sheet-d2-p667.png`. Mock là HTML tĩnh `Docs/design/spec-093-d2/mockup.html?s=<màn>&sa=1` dùng token thật của `styles.css` / `talentTab.css` và icon Lối thật `public/icons/talent/*.svg`, không chạy game, không sửa `src/`; góc trái dưới mỗi ảnh có nhãn "MOCK K-443". Số trong mock: chỉ số Lối lấy thật từ `engines.json` (Khiên Dày Lên T2 → T3); số vàng / EXP / Chiến lực là số mẫu, Dev lấy từ hàm có sẵn (§9).

## 0. Khổ màn (một bố cục chung, đổi cỡ theo khổ)
| Khổ | Máy mẫu | Đổi gì theo khổ | Vùng an toàn giả lập trong ảnh |
|---|---|---|---|
| 667×375 | iPhone SE / 8 ngang | tab Trấn Phái: tab hướng 52 px, nút lớn 56 px, nút nhỏ 44 px; thẻ chi tiết rộng `clamp(196px, 31vw, 280px)` | 0 |
| 932×430 | iPhone 14 Pro Max ngang | cao ≥ 420 px: tab hướng 60 px, nút lớn 64 px (nút nhỏ giữ 44 px) | 0 |
| 812×375 | iPhone X / 11 Pro ngang | như 667, mọi khung tôn trọng `--sa-l/r/b` | `--sa-l` = `--sa-r` = 44 px, `--sa-b` = 21 px |
| 1920×1080 | PC | phóng theo `--ui-z` như hiện có (độ phóng PC là DR-05, ngoài phạm vi); không chụp riêng | 0 |

## 1. Yêu cầu → màn (mọi yêu cầu / luật hành vi có chỗ hiện ra)
| Yêu cầu (BR / REQ + tên ngắn) | Màn | Ghi chú |
|---|---|---|
| E2-3 / AC-TP-10 4 tab hướng ≥ 48 px, nút lớn ≥ 56 px, nút nhỏ chạm ≥ 44 px, không cuộn | Tab Trấn Phái | ảnh `tab-loi`; §5 |
| E2-3 / AC-TP-4, L6 khoá nhau: icon 🚫, tab hướng bị khoá mờ + 🚫, không ẩn | Tab Trấn Phái | ảnh `tab-phu-lock` |
| E2-3 / AC-TP-6 mỗi lý do từ chối đúng 1 icon | Tab Trấn Phái | bảng §5a; DQ-D2-1 |
| E2-3 điểm còn lại (`earned − spent`), điểm chưa kiếm | Tab Trấn Phái | dải điểm `talent-points` |
| AC-TP-10 tên nút chỉ hiện khi chạm | Thẻ chi tiết nút | tên chỉ ở thẻ chi tiết sau khi chạm nút |
| E2-5 / AC-093-4a-6/7/8 hộp `talent-trial-warn` trước khi vào, 2 nút ≥ 44 px, icon trước chữ, hiện mỗi lần | Hộp cảnh báo thử luyện | ảnh `warn` |
| E2-6 / AC-093-5-2/4 `talent-stat-diff` ≤ 3 dòng, icon + số trước ➜ số sau | Thẻ chi tiết nút | ảnh `tab-loi`; bảng icon §5b |
| E2-6 / AC-093-5-1/3 `talent-power-delta` + hiệu ứng mở, giảm chuyển động không có hạt bay | Thẻ chi tiết nút | ảnh `unlock`, `unlock-giam-chuyen-dong` |
| E2-7 / AC-093-7-6 HUD buff icon + vòng đếm ngược, tối đa 3, ≥ 44 px, `aria-label` | HUD buff | ảnh `hud`; phần lớn đã có ở 0.9.2 (`buff-hud`) |
| E2-8 / AC-093-8-5/6/7 `reward-row` ở khung chọn màn phụ / boss | Khung chọn nhiệm vụ phụ | ảnh `side`; trả lời "mấy chỗ" ở §5c |
| E2-8 khung chọn boss | Khung chọn độ khó boss | ảnh `boss` |
| E2-12 / DR-17 sảnh mất mạng: wifi gạch + ↻, bỏ lối "chơi 1 máy" (PD-563) | Sảnh Chơi cùng mất mạng | ảnh `offline`; DQ-D2-5 (PD-568 dời 0.9.4) |
| E2-13 / AC-092-10-1/3/4/5 huy hiệu vai ở bảng kết trận, ≥ 2 bé thật, không thứ hạng | Bảng kết trận tổ | ảnh `badge`; icon theo §5d |
| E2-9 / AC-E2-9-11/12 dấu vai của mình trong ván nhiệm vụ đội: icon, không chữ, ≥ 44 px, không giao nút / joystick, không nhấp nháy, không đếm ngược | HUD trong ván (`role-mark`) | ảnh `role-mark`; §5, §5d, §10 |
| US-093-4a icon boss nhận diện (PD-570) | Hộp cảnh báo thử luyện | icon emoji tạm tới khi có hình (Đề xuất backlog B-1) |

## 2. Luồng (mỗi việc chính một dòng)
| Luồng (ai, muốn gì) | Các bước (màn → thao tác → thấy gì) | Nhánh lỗi / quay lại (hỏng ở đâu, còn giữ gì, đi tiếp thế nào) |
|---|---|---|
| Bé xem cây và mở nút | Balo → 📖 Sách → tab Trấn Phái → chạm tab hướng (cột trái) → chạm nút → thẻ chi tiết hiện tên, giá ◆N, ≤ 3 dòng so sánh → chạm "◆N Mở" → nút sáng, ✨ + "▲ ⚔ +N" 2 s | không mua được: thay nút Mở bằng khối lý do (icon §5a) + thông báo nổi `talent-reject` 2 s; chạm nút Mở khi không ở Làng → 🏘; dữ liệu cây hỏng → ẩn tab Trấn Phái như hiện có (SPEC-091) |
| Bé chọn 1 trong 2 nút nhỏ rẽ ở T2 | chạm nút nhỏ trên → Mở → nút dưới chuyển 🚫 xám | muốn đổi: thẻ chi tiết nút 🚫 hiện "🚫 + icon nút kia"; tẩy ở Làng (↺) gỡ khoá |
| Bé xem tuyệt kỹ phụ đã bị khoá | chạm tab hướng mờ có 🚫 → cây hiện xám, mọi nút có 🚫, thẻ chi tiết: khối lý do "🚫 + icon hướng kia" | không ẩn tab (TRAN-PHAI §7); tẩy ở Làng mở lại |
| Bé đi thử luyện | Bảng nhiệm vụ → thẻ Thử Luyện → "▶ Đi" (`trial-go`) → hộp cảnh báo: icon boss + tên, 💀➜🏘, 🎁 +◆2 → "▶ Vào" → vào màn | "✖ Thôi" / chạm nền / Esc / nút B tay cầm → đóng hộp, ở lại Bảng nhiệm vụ, không đổi màn; thua trong màn → về Làng, làm lại (luật 4a, không có UI mới ngoài hộp này) |
| Bé nhặt buff trong ván | nhặt vật → icon buff + vòng xanh lá xuất hiện dưới khung mục tiêu góc phải | > 3 buff: chỉ 3 buff còn lâu nhất; vòng < 25 % đổi cam; hết giờ → icon biến mất |
| Bé chọn nhiệm vụ phụ | Hành trình → ◆ Nhiệm vụ phụ → mỗi hàng có dòng thưởng 🪙 ⭐ 🎒 (+ 📖 🧪 mờ nếu "có thể có") → chạm ▶ | hàng khoá: dòng thưởng vẫn hiện, mờ, 🔒 Cấp N thay ▶; hàng xong: ✓, dòng thưởng mờ |
| Bé chọn độ khó boss | Hành trình → 👑 Boss → 3 thẻ độ khó, mỗi thẻ có dòng thưởng → chạm ▶ | Rất khó khoá: thẻ mờ + 🔒 như hiện có, dòng thưởng vẫn hiện |
| Bé mở Chơi cùng khi mất wifi | Chơi cùng → không cách nào nối được → hình wifi gạch to + nút ↻ to + ◀🗺 | chạm ↻ → dò lại; có mạng lại → về màn chọn 2 cách như hiện có; ⬅ Rời như hiện có |
| Tổ 2–3 bé làm bước vai (Rừng «Hai Đèn», PD-610) | vào ván → bước `role` chạy → dưới hàng Dừng · Balo · Gợi ý hiện 1 đĩa icon vai của MÌNH (✋ Giữ Cửa hoặc 💡 Thắp Đèn) → bé đi làm đúng việc → bước xong: đĩa biến mất | vai thuộc bạn kia: máy mình không có đĩa; đội còn 1 bé / hạ dạng một người (`solo`): đĩa biến mất, bé làm cả hai việc như màn thường; cờ `coopQuests` tắt: không có đĩa; bạn rớt rồi về trong 150 s: quest giữ dạng một người, không hiện lại đĩa (PD-613) |
| Tổ 2–6 bé xong nhiệm vụ đội | màn Thắng → hàng ảnh cả đội, dưới mỗi ảnh 1 huy hiệu vai + tên vai ≤ 2 từ | một mình / chỉ 1 bé thật: không có huy hiệu, màn Thắng như hiện có; bé rớt giữa chừng vẫn có huy hiệu (PD-527) |

## 3. Token dùng trong spec
| Token (tên ngữ nghĩa) | Giá trị | Nguồn (style / design system) |
|---|---|---|
| `color/bg` | #14122b | `styles.css` `--bg` |
| `color/surface` | #1c2045 | `talentTab.css` nền nút |
| `color/card` | #222750 | `styles.css` `--card` |
| `color/line` | #2f3566 | `styles.css` `--line` |
| `color/text` | #f4f1e8 | `styles.css` `--text` |
| `color/muted` | #c9c6e0 | `styles.css` `--muted` |
| `color/primary` | #ff7a1a | `styles.css` `--orange` (nút Mở, ▶ Vào, ▶ chọn màn) |
| `color/primary-hi` | #ffb054 | SPEC-093-D1 (đầu gradient nút cam) |
| `color/on-primary` | #2a1200 | SPEC-093-D1 |
| `color/ok` | #9bff3c | `styles.css` `--lime` (✔ đã mở, số sau, vòng buff, ▲ Chiến lực) |
| `color/focus` | #2de2ff | `styles.css` `--cyan` (tab đang chọn, ↻) |
| `color/pad-focus` | #ffd84a | SPEC-093-D1 (viền đứt focus tay cầm) |
| `color/danger` | #ff5c5c | mới: viền ô "thua", gạch wifi (nền tối, không dùng làm nền chữ) |
| `color/gold` | #ffd23f | `styles.css` `--gold` (số vàng) |
| `color/el` | theo hệ: kim #2de2ff · sét #b266ff · thực vật #9bff3c | `talentTab.css` `.el-*` `--el` |
| `color/el-main` | theo hệ: kim #dde6f5 · sét #d9b8ff · thực vật #e6ffb0 | `talentTab.css` `.el-*` `--el-main` |
| `color/el-tho` | #d9a441 / #f3dfae | mới: hệ Thổ (Núi Trấn) cho tab hướng phụ Hộ vệ; ART-SYNC-01 "núi đá nâu vàng" |
| `size/touch` | 44 px | luật dự án |
| `size/dir-tab` | 52 px (cao < 420) · 60 px (cao ≥ 420) | mới, ≥ 48 px (AC-TP-10) |
| `size/node-major` | 56 px · 64 px (cao ≥ 420) | mới, ≥ 56 px (AC-TP-10) |
| `size/node-minor` | vùng chạm 44 px, vòng trong 28 px | mới (AC-TP-10) |
| `size/detail` | rộng `clamp(196px, 31vw, 280px)` | mới |
| `size/diff-row` | cao 24 px, chữ 14 px đậm, icon 15 px | mới |
| `size/warn-btn` | cao 52 px | ≥ `size/touch` |
| `size/buff` | 46 px (đĩa 30 px, vòng 4 px) | `HudScene.updateBuffRow` hiện có |
| `size/reward` | chữ + icon 13 px | ≥ 11 px (AC-093-8-6) |
| `size/badge` | 46 px | mới |
| `size/role-mark` | đĩa 46 px, viền 3 px `color/focus`, nền rgba(20,18,43,.82), icon 26 px (0,56 × đĩa); neo giữa khe trên, đỉnh = đáy hàng nút trên + 6 px | 94a996ab (Charlie), giữ nguyên |
| `size/retry` | 88 × 88 px | mới (nút chính màn mất mạng) |
| `radius/card` | 14 px | `.tp-loi` |
| `radius/pill` | 999 px | `.chip` |
| `font/title` | Baloo 2 800 | `--font-title` |
| `font/body` | Be Vietnam Pro | `--font` |
| `motion/unlock` | vầng sáng 1,9 × nút + 2 ✨, 600 ms; "▲ ⚔ +N" 2 s | mới; giảm chuyển động: chỉ viền sáng, không vầng, không ✨ |
| `motion/press` | như SPEC-093-D1 | `.tb.down` |

## 4. Cặp màu chữ / nền (máy tính tương phản AA)
| Cặp | Chữ / icon | Nền | Cỡ (thường / lớn / icon) |
|---|---|---|---|
| Tên nút ở thẻ chi tiết | #f4f1e8 | #1c2045 | lớn |
| Số trước (so sánh) | #c9c6e0 | #14122b | thường |
| Số sau (so sánh) | #9bff3c | #14122b | thường |
| Giá ◆N (Lối kim) | #dde6f5 | #1c2045 | lớn |
| Nút Mở / ▶ Vào / ▶ chọn màn | #2a1200 | #ff7a1a | lớn |
| Khối lý do (viền đứt) | #c9c6e0 | #1c2045 | lớn |
| Điểm còn ◆N | #dde6f5 | #1c2045 | lớn |
| ▲ ⚔ +N | #ffffff | #1f6b2f | lớn |
| Chữ ô cảnh báo | #c9c6e0 | #14122b | thường |
| ✖ Thôi | #f4f1e8 | #14122b | lớn |
| Dòng thưởng (số) | #f4f1e8 | #222750 | thường |
| Nhãn hiếm "Hiếm" | #ffffff | #6a2bd9 | thường |
| ↻ thử lại | #062033 | #17a7c9 | lớn |
| Tên vai dưới huy hiệu | #f4f1e8 | #0b0d22 | thường |
| Viền đĩa dấu vai | #2de2ff | #14122b | icon |

## 5. Màn → component → token → hành vi → trạng thái
| Màn (frame + node ID) | Component | Token | Hành vi (trigger → kết quả) | Trạng thái (8 trạng thái data × UI) | Role / accessible name (cho selector test) | Nguồn / lý do |
|---|---|---|---|---|---|---|
| Tab Trấn Phái (`tab-loi`, `tab-phu-lock`) | Hàng đầu (cao 46): tab con 📖 / Trấn Phái giữ như hiện có; dải điểm: ô kim cương đã dùng (đặc, màu hệ) · còn tiêu được (rỗng) · chưa kiếm (xám, sau vạch) + "◆<còn>"; bên phải ↺ Tẩy và ⇄ Đổi Lối (chỉ ở Làng, như hiện có). **Bỏ hàng chip Lối cũ** (`talent-lanes`): 2 Lối thành 2 trong 4 tab hướng | `color/el`, `color/el-main`, `size/touch`, `radius/pill` | chạm ↺ / ⇄ → hộp xác nhận hiện có (`talent-reset-confirm` / `talent-swap-confirm`) | §6 hàng "Dải điểm" | img "Điểm Trấn Phái: đã dùng S, còn F, chưa kiếm L" (`talent-points`) | AC-TP-5, PD-559, PD-501; ô "chưa kiếm" = 8 − `earned` khi `earnLive` bật |
| Tab Trấn Phái | Cột trái 4 tab hướng dọc, thứ tự theo `branches` của `talents.json` (2 Lối trước, 2 tuyệt kỹ phụ sau); tab chỉ có icon (Lối: `<laneId>_loi.svg`; phụ: icon nhánh, tạm emoji theo TRAN-PHAI §4–6). Tab đang chọn: nền màu hệ 22 %, vạch trái 4 px. Lối đang chạy cỗ máy: dấu ✓ xanh lá góc dưới trái. Hướng bị khoá nhau: mờ 55 % + xám, 🚫 góc phải trên, vẫn chạm được | `size/dir-tab`, `color/el`, `color/ok`, `color/pad-focus` | chạm tab → cây + thẻ chi tiết của hướng đó; tay cầm / phím: lên xuống đổi tab, focus viền đứt vàng (SPEC-093-D1 DR-18) | §6 hàng "Tab hướng" | tab "<tên hướng>[, đang dùng][, bị khoá]" (`talent-tab`, `data-branch=<id nhánh>`, `data-lane-id` (chỉ 2 tab Lối), `aria-selected`, `data-excl`) | AC-TP-10, TRAN-PHAI §7; bỏ chip Lối để không có 2 hàng tab chồng nhau |
| Tab Trấn Phái | Cây (khung giữa): tiêu đề nhánh (tên + "⚙ cỗ máy · sao thuần thục" cho Lối; "hệ · chiêu lớn phụ" cho phụ). Lối: hàng 5 nút lớn T0–T4 nối dây (dây sáng tới tầng đã mở), dưới nút T2 rẽ 2 nút nhỏ xếp dọc với nhãn "chọn 1" viền đứt. Phụ: 1 nút lớn + dây ngắn + 2 nút nhỏ xếp dọc. Nút lớn: icon tầng, kim cương giá dưới chân, ✨ góc trái trên nếu có chiêu lớn, huy hiệu trạng thái góc phải trên (§5a). Nút nhỏ: tròn, vòng trong mảnh, icon 1 ký hiệu (bảng icon §5b), huy hiệu nhỏ | `size/node-major`, `size/node-minor`, `color/el`, `color/el-main` | chạm nút → chọn (viền trắng 3 px, `aria-pressed`), thẻ chi tiết đổi theo; chạm lần 2 vào nút đang chọn = cùng lệnh với `talent-buy` (TRAN-PHAI §7; D2 của Celine) | §6 hàng "Nút lớn", "Nút nhỏ" | button "<tên> · <trạng thái>" (`talent-node-<hậu tố id>`, `data-node=<id>`, `data-kind`, `data-state`) | AC-TP-10, L1–L3, L6; tên nút chỉ ở thẻ chi tiết (AC-TP-10 "tên chỉ hiện khi chạm") |
| Thẻ chi tiết nút (`tab-loi`, `tab-phu-lock`, `unlock`) | Cột phải: đầu thẻ (icon 38 px, tên ≤ 2 từ, giá ◆N bên phải); `talent-stat-diff` ≤ 3 dòng; đáy: nút "◆N Mở" (cam, cao 48) **hoặc** khối lý do viền đứt (icon lý do + icon liên quan, cao 48) khi không mua được | `size/detail`, `size/diff-row`, `color/primary`, `color/ok`, `color/muted` | chạm Mở → lệnh `talent.buy`; thành công → hiệu ứng mở; từ chối → `talent-reject` 2 s | §6 hàng "Thẻ chi tiết", "So sánh chỉ số" | button "Mở <tên>, tốn N điểm" (`talent-buy`); img "<lý do bằng lời>" (`talent-why`) | AC-TP-6, AC-093-5-2/4 |
| Thẻ chi tiết nút | `talent-stat-diff`: mỗi dòng = icon tham số + số trước (xám) + ➜ + số sau (xanh lá). Chỉ các khoá **khác nhau** giữa tầng đang có và tầng sẽ mở; tối đa 3 theo thứ tự ưu tiên §5b. Nút nhỏ: 1 dòng (khoá nó đổi, trước = tầng hiện tại, sau = cộng δ, có trần). Nút lớn phụ chưa có: trước = "—", sau = số `skill.params` | `size/diff-row` | không có hành vi; đã mở: giữ dòng so sánh của lần mở đó | §6 hàng "So sánh chỉ số" | list "So sánh: <icon tên> <trước> thành <sau>" (`talent-stat-diff`, mỗi dòng `talent-stat-row` `data-param=<khoá>`) | AC-093-5-2 (số từ `params`), không bịa số |
| Thẻ chi tiết nút (`unlock`) | Mở xong: dải "▲ ⚔ +N" xanh lá ở đầu thẻ, giữ tới khi mua tiếp / đổi tab (`talent-power-delta`, N = Chiến lực sau − trước, hàm hiện có; N = 0 vẫn hiện "▲ ⚔ +0" theo PD-586); vầng sáng (`talent-unlock-fx`) + 2 ✨ (`talent-fx-particle`) tại nút 600 ms; chuông ngắn bộ âm có sẵn; giá ◆N đổi thành ✔ | `motion/unlock`, `color/ok` | sự kiện `talentUnlocked` → hiện; giảm chuyển động: chỉ viền nút sáng, không vầng, không ✨ (ảnh `unlock-giam-chuyen-dong`) | §6 hàng "Hiệu ứng mở" | status "Chiến lực tăng N" (`talent-power-delta`) | AC-093-5-1/3; PD-586 (+0 vẫn hiện) |
| Hộp cảnh báo thử luyện (`warn`) | Hộp giữa màn trên nền tối 80 %, viền cam 3 px, rộng ≤ 440 px: hàng 1 icon boss 64 px (emoji tạm theo PD-570: 🐅⚔ / 🦂💎 / 🐍☠ / 🕷⚙) + tên boss + "👤 Một mình · <vùng>"; hàng 2 hai ô: "💀➜🏘 / thua: làm lại" (viền đỏ) và "🎁 +◆2 / điểm Trấn Phái" (viền xanh lá); hàng 3 hai nút "▶ Vào" (cam, rộng 1,4) và "✖ Thôi" | `size/warn-btn`, `color/primary`, `color/danger`, `color/ok` | `trial-go` → mở hộp (không đổi màn); ▶ Vào → vào màn như `onGo` hiện có; ✖ Thôi / chạm nền / Esc / B → đóng; đọc to 1 lần khi mở (`useAutoRead` có sẵn); hiện mỗi lần | §6 hàng "Hộp cảnh báo" | dialog "Thử luyện: thua là về Làng làm lại. Hạ <boss> được 2 điểm Trấn Phái" (`talent-trial-warn`); button "Vào thử luyện" (`trial-warn-go`), "Thôi, chưa vào" (`trial-warn-no`); img "<tên boss>" (`trial-warn-boss`) | AC-093-4a-6/7/8; dùng ◆ (điểm Trấn Phái) thay ⭐ để khớp dải điểm (DQ-D2-1) |
| HUD buff (`hud`) | Hàng tối đa 3 đĩa 46 px canh phải cột phải HUD; **đặt ngay dưới khối thấp nhất của cột phải** (khung mục tiêu mới của SPEC-093-D1 hoặc bản đồ nhỏ nếu ở bên phải) + 6 px, không dùng `clockY` nữa vì D1 bỏ dòng đồng hồ dưới khung. Đĩa màu theo loại (`buffIcons.ts` có sẵn), vòng đếm ngược xanh lá, < 25 % thời gian đổi cam | `size/buff`, `color/ok`, `color/primary` | không có hành vi chạm (`pointer-events: none`, không chặn vùng chơi); thứ tự & chọn 3 như `updateBuffRow` hiện có | §6 hàng "HUD buff" | img "<tên buff>, còn N giây" (`buff-hud` > `buff-icon`, `data-kind`) | AC-093-7-6; 0.9.2 đã có, chỉ đổi chỗ neo + nhãn đọc |
| Khung chọn nhiệm vụ phụ (`side`) | Hàng `jn-row` hiện có thành 2 dòng: dòng 1 "◆ <tên>", dòng 2 `reward-row` (mỗi mục một `reward-chip`): 🪙 +vàng · ⭐ +EXP · 🎒N (+ nhãn hiếm thấp nhất được bảo đảm) · 📖 / 🧪 mờ 50 % nếu "có thể có"; bên phải ▶ cam 44 px (thay "🎁 +vàng ▶") | `size/reward`, `color/card`, `color/primary` | chạm hàng / ▶ → `startStory` như hiện có | §6 hàng "Dòng thưởng" | button "<tên> · thưởng <vàng> vàng, <exp> kinh nghiệm, N món đồ" (`story-start-<id>`); group (`reward-row`) | AC-093-8-5/6/7 |
| Khung chọn độ khó boss (`boss`) | 3 thẻ độ khó hiện có (💀 + tên + 🎁×hệ số), thêm `reward-row` trong thẻ (xuống dòng giữa nếu hẹp): 🪙 · ⭐ · 🎒min (đậm) · 🎒+1 (mờ nếu `bonusChance` > 0) · 📖 (đậm khi boss lần đầu, mờ khi lặp); ▶ cam rộng hết thẻ cao 44 | `size/reward`, `color/primary` | chạm thẻ → `playBoss(diff)` như hiện có | §6 hàng "Dòng thưởng" | button "<độ khó> · thưởng: …" (`journey-diff-<tid>`); group (`reward-row`) | AC-093-8-5/7; số món từ `loot.json` `live.bossFirst` / `bossRepeat` |
| Sảnh Chơi cùng mất mạng (`offline`) | Khi **mọi** cách nối ở trạng thái `offline` (không phải `noserver` / `parent` / `nobuild`): thay 2 thẻ cách chơi bằng 1 hình wifi gạch đỏ to (`clamp(120px, 30vh, 170px)`) + cột phải: nút ↻ 88 px (cyan) + "◀ 🗺️" (khi có mê cung để quay lại) + dấu 📶✖ nhỏ. Hàng trên giữ ⬅ Rời, 🔊, ❓ | `size/retry`, `color/focus`, `color/danger` | ↻ → `onRetry` như hiện có; đọc to "Mất mạng rồi. Bấm thử lại nhé" (câu `SAY.offline` có sẵn) | §6 hàng "Sảnh mất mạng" | img "Mất mạng" (`net-offline`); button "Thử lại" (`lobby-retry` giữ nguyên); "Quay lại mê cung" (`lobby-back-maze` giữ nguyên) | DR-17, UX-20, PD-563 (bỏ lối "chơi 1 máy") |
| Bảng kết trận tổ (`badge`) | `MateStrip` hiện có: dưới mỗi ảnh chân dung thêm đĩa huy hiệu 46 px (chồng lên đáy ảnh 16 px) + tên vai ≤ 2 từ (11 px) + tên bé (10 px, xám). 4 huy hiệu: Giữ Cửa ✋ bạc, Thắp Đèn 💡 vàng cam, Dẫn Đường 🚩 xanh, Canh Gác 👀 tím (v1.01: cùng icon với `role-mark`, bảng §5d; hình thật ở Đề xuất backlog B-2). 👑 đội trưởng và 🔒 giữ như hiện có | `size/badge`, `color/text`, `color/muted` | không có hành vi; chỉ hiện khi nhiệm vụ đội xong với ≥ 2 bé thật | §6 hàng "Huy hiệu vai" | listitem "<tên bé>, huy hiệu <vai>" (`vic-mate-<seat>`); img (`role-badge`, `data-role=<id vai>`) | AC-092-10-1/3/4/5, PD-520, PD-527; không điểm, không thứ hạng |
| HUD trong ván (`role-mark`, ảnh `<khổ>-role-mark`) | 1 đĩa tròn, chỉ icon vai của bé máy này (§5d), không chữ, không số, không vòng giờ; `position:fixed`, `pointer-events:none` (không nhận chạm, không chặn vùng chơi); neo giữa khe trên: tâm x = giữa hàng Dừng · Balo · Gợi ý, đỉnh = đáy hàng đó + 6 px (giữ đúng chỗ Charlie đã làm; đo §10: 0 chồng) | `size/role-mark`, `color/focus` | bước `role` của vai mình đang chạy (cờ `coopQuests`, ≥ 2 bé, chưa `solo`) → đĩa hiện; bước xong / hạ dạng một người / vai thuộc ghế khác → đĩa biến mất ngay; không hoạt ảnh vào / ra, không nhấp nháy ở mọi chế độ nên giảm chuyển động không cần nhánh riêng; không đồng hồ đếm ngược (AC-E2-9-12) | §6 hàng "Dấu vai trong ván" | img "Việc của bạn: <tên vai>" (`role-mark`, `data-role=<id vai>`) | AC-E2-9-11/12, PD-610/611; 94a996ab |

### 5a. Trạng thái nút và icon lý do (AC-TP-4, AC-TP-6)
| Trạng thái (`data-state`) | Hình nút | Huy hiệu góc | Khối lý do ở thẻ chi tiết | Câu đọc (`aria-label` / `talent-why`) |
|---|---|---|---|---|
| `owned` đã mở | viền + nền màu hệ, phát sáng | ✔ xanh lá | không (giá đổi ✔) | "đã mở" |
| `can` mở được | viền đứt màu hệ sáng | — | nút "◆N Mở" | "mở được, tốn N điểm" |
| `points` hết điểm | như `can` | — | ◆✖ (DQ-D2-1) | "hết điểm" |
| `level` chưa đủ cấp | xám | 🔒N (N = cấp) | 🔒 N | "cần cấp N" |
| `quest` chưa xong Thử Luyện | xám | 📜 | 📜 + icon tầng | "cần làm <tên thử luyện>" |
| `prev` thiếu nút trước | xám | ⬅ | ⬅ + icon nút trước (DQ-D2-1) | "cần mở nút trước" |
| `excl` bị khoá nhau (domain `lock`) | xám tối | 🚫 | 🚫 + icon nút / hướng kia | "bị khoá: đã chọn <tên kia>. Tẩy ở Làng để đổi" |
| ngoài Làng (`data-reason=village`) | như trạng thái gốc | như gốc | 🏘 | "mở ở Làng" |
| T4 khoá tới 0.9.7 (`t4Live` false) | xám | 🔒 không số | 🔒 | "chưa mở" (như hiện có) |
Thứ tự xét giống `nodeState` của domain (EST-093 §8.2 Q-E2-4); UI chỉ hiển thị lý do domain trả, không tự tính luật. `data-state` dùng `excl` (không dùng `lock`) để không nhầm với `lock` = thiếu cấp của `TierView` 0.9.2; `data-reason` của `talent-reject` / `talent-why` = `quest` · `level` · `points` · `prev` · `lock` · `village` (khớp DEVREADY-093-D2).

### 5b. Icon tham số cho `talent-stat-diff` và nút nhỏ (trả lời D3 của Celine; thứ tự ưu tiên khi > 3 khoá đổi)
| Ưu tiên | Khoá `params` | Icon | Định dạng số | Dùng ở |
|---|---|---|---|---|
| 1 | `cdr` / `cooldownMs` | ⏳ | −10 % · giây | nút nhỏ phụ (Lao Nhanh, Mưa Nhanh…), chiêu lớn phụ |
| 2 | `burstMul` | 💥 | ×1,2 | Khiên, Đấu Chống, Hạ Một Nổ Nhiều, Phép Kích Phép |
| 3 | `radius` | ◎ | ô, 1 số lẻ (2,4) | Khiên, Đấu Chống; nút nhỏ "Vùng Rộng", "Nổ Rộng" |
| 4 | `range` / `rangeTiles` / `widthTiles` / `tiles` | ↔ | ô, 1 số lẻ | Giáo, Sét, Hạ Một; nút nhỏ "Nảy Xa", "Lao Xa" |
| 5 | `threshold` | 🛡 (cỗ máy TÍCH) · 🔮 (CHUỖI) | số nguyên | Khiên, Đấu Chống, Phép Kích Phép; "Nổ Sớm" |
| 6 | `jumps` | ↪ | số nguyên | Giáo Xuyên Nảy, Sét Nhảy; "Nảy Thêm" |
| 7 | `onKill` | 💀 | +N | Hạ Một Nổ Nhiều, "Hạ Nối" (PD-575) |
| 8 | `dur` | ⏱ | giây | nút nhỏ phụ "… Lâu" (PD-571) |
| 9 | `slow` | 🐢 | hệ số | "Quái Chậm" (PD-571) |
| 10 | `growMul` | 📈 | ×N | Giáo, Sét |
| 11 | `cap` | 🧱 | số nguyên | Khiên, Đấu Chống |
| 12 | `onBlock`, `onCast` | ⚡ | số nguyên | (thường không đổi giữa tầng) |
| — | khoá lạ | ⚙ | số | không ẩn số |
Chiêu lớn phụ chưa có (không có số "trước"): số trước hiển thị "—", `data-before=""`, số sau lấy từ `skill.params` (đối chiếu `skills.json` / `talents.json`); không bịa số trước.
Dữ liệu ví dụ thật (ảnh `tab-loi`): Khiên Chồng → Khiên Nổ đổi 4 khoá, hiện 3 theo bảng: 💥 ×1,2 ➜ ×2, ◎ 2 ➜ 2,4, 🛡 3 ➜ 2 (`cap` 3 ➜ 2 bị cắt). Ảnh mock xếp dòng 🛡 lên đầu; Dev xếp theo bảng này.

### 5c. Khung chọn màn phụ / boss có ở mấy chỗ (trả lời EST-093 E2-8 "chờ Dom")
| # | Chỗ (mã thật `release/0.9.3`) | Có `reward-row`? | Lý do |
|---|---|---|---|
| 1 | Hành trình → ◆ Nhiệm vụ phụ (`journey-side-panel`, mỗi hàng `story-start-<id>`, `journeys.tsx` nhánh `sub.k === 'side'`) | **Có** (mỗi hàng) | đúng "màn phụ" |
| 2 | Hành trình → 👑 Boss → bảng độ khó (`journey-diff-panel` khi `target === 'boss'`, 3 thẻ `journey-diff-<tid>`) | **Có** (mỗi thẻ) | đúng "boss"; số theo độ khó |
| — | Cùng bảng độ khó nhưng `target === 'maze'` (🌀 Mê cung tự do) | Không | không phải màn phụ / boss; giữ như hiện có |
| — | Thẻ Thử Luyện trong Bảng nhiệm vụ (`trial-card`) | Không | thưởng là +◆2 điểm, đã ở hộp cảnh báo E2-5 và dòng 🔓 hiện có |
| — | Cửa sang vùng trong Bảng nhiệm vụ (`quest-door-<id>`) | Không | chọn vùng, không phải chọn màn |
| — | Thẻ 👑 Boss ở lưới Hành trình (`journey-boss`) | Không | chỉ mở bảng độ khó; thưởng hiện ở bảng đó, tránh lặp |
**Kết luận: 2 chỗ** (thay mặc định D5 của Celine "cửa `quest-door-*`": cửa chỉ dẫn sang vùng, không có đích màn phụ / boss). Cả hai nằm trong `src/ui/journeys.tsx` (không phải `questBoard.tsx` như EST-093 ghi); Dev E2-8 đụng `journeys.tsx` + `journeys.css` (không đụng `questBoard.tsx`).

### 5d. Bảng icon 4 vai (chốt D7; một bảng cho `role-mark` trong ván và `role-badge` ở màn Thắng)
Ảnh so sánh: `role-mark-icons.png` (tạm mờ ➜ chốt). Luật chọn: icon theo **hành động** (AC-E2-9-5, không theo nghề), **không trùng** icon nào đang hiện trong HUD ván (quét `src/game` + `src/sim/buffs.ts` tại 94a996ab), đọc được ở 26 px trên nền tối.
| Vai (`id`) | Tạm (94a996ab / DEVREADY D7) | Chốt | Lý do | Dùng ở 0.9.3 |
|---|---|---|---|---|
| Giữ Cửa (`hold_door`) | 🛡 | ✋ | 🛡 đang là icon nghề Hộ vệ ở thẻ đội (`partyMarks.CLASS_GLYPH.guardian`) và buff Khiên (`buffs.shield` 🛡️) → bé hiểu nhầm "mình là Hộ vệ" / "có khiên"; 🚪 (huy hiệu v1.00) đang là đích "→ 🚪" ở hàng mục tiêu. ✋ = "giữ yên ở đây", 0 lần dùng trong `src/game` / `src/sim` | có (s1 «Giữ công tắc cổng») |
| Thắp Đèn (`light`) | 💡 | 💡 (giữ) | 🏮 (huy hiệu v1.00) đang là nút / huy hiệu đèn lồng (US-VIS-05) ngay trong HUD → bỏ; 💡 chỉ có ở chữ "💡 G" của bàn phím máy tính (không hiện khi cảm ứng) | có (s2 «Thắp 3 đèn trụ») |
| Dẫn Đường (`guide`) | 🧭 | 🚩 | 🧭 nhìn giống icon nút Gợi ý (la bàn) nằm ngay trên đĩa → lẫn; 🚩 = "đi theo cờ", 0 lần dùng | không (để quest đội sau, PD-611) |
| Canh Gác (`guard`) | ⭐ | 👀 | ⭐ đang là EXP ở khung trạng thái + sao thú cưng / thuần thục; 👀 = "nhìn canh", 0 lần dùng trong ván (👁 một mắt dễ thành đáng sợ) | không (PD-611) |
Màu viền huy hiệu ở màn Thắng giữ như v1.00 (bạc / vàng cam / xanh / tím); `role-mark` trong ván giữ viền cyan 1 màu (chỉ có 1 đĩa của mình, không cần phân màu). Đổi icon = đổi dữ liệu (`ROLE_MARKS` + bảng huy hiệu), không đổi luật.

## 6. Ma trận data × UI (đủ 8 trạng thái)
| Khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Dải điểm | ô đã dùng / còn / chưa kiếm + "◆còn" (ảnh `tab-loi`) | `earnLive` tắt: 8 ô như 0.9.2 (không có ô "chưa kiếm") | tẩy: mọi ô đã dùng thành ô còn | N/A: tối đa 8 ô cố định | 0 điểm kiếm: 8 ô xám, "◆0" | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: đọc save trên máy; lỗi save đi nhánh khôi phục hiện có | N/A: không có phân quyền người chơi |
| Tab hướng | 4 tab, tab chọn sáng, Lối chạy ✓ | nghề không có cây: ẩn tab Trấn Phái (như hiện có) | hướng bị khoá sau khi mua hướng kia: mờ + 🚫 | N/A: tab chỉ icon | nhánh không có nút: không vẽ tab đó (dữ liệu hỏng, nạp nội dung sẽ báo lỗi trước) | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: không gọi mạng | hướng khoá nhau: mờ + 🚫, vẫn chạm xem được |
| Nút lớn | trạng thái §5a | T4 khi `t4Live` tắt: 🔒 không số | tẩy: về `can` / `level` | tên dài: không in trên nút (chỉ icon), tên ở thẻ chi tiết | N/A: nút luôn có icon | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | thiếu tệp icon: ô tròn màu hệ + chữ cái đầu tên (như `Icon` placeholder hiện có) | khoá nhau: 🚫 |
| Nút nhỏ | trạng thái §5a, 1 icon tham số | Lối chưa có nút nhỏ (dữ liệu cũ): không vẽ nhánh rẽ, không nhãn "chọn 1" | nút anh em mua rồi tẩy: hết 🚫 | N/A: 1 icon | N/A: nút luôn có khoá | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: không gọi mạng | khoá nhau: 🚫 xám tối |
| Thẻ chi tiết | icon + tên + giá + so sánh + Mở | chưa chọn nút: chọn sẵn nút đầu chưa mở của hướng (như `sel` hiện có) | nút vừa mua: giá thành ✔, giữ so sánh | tên > 2 từ: không cho phép (AC-TP-11), cắt "…" nếu dữ liệu sai | N/A: luôn có nút được chọn | lệnh mua đang chạy: nút Mở mờ 1 khung, không bấm lặp | lệnh mua bị từ chối: khối lý do + `talent-reject` | ngoài Làng: khối 🏘 |
| So sánh chỉ số | ≤ 3 dòng khoá khác nhau | không khoá nào đổi (T0, nút cỗ máy giữ số): ẩn khối so sánh, thẻ chỉ có tên + Mở | N/A: số tĩnh theo tầng | > 3 khoá đổi: lấy 3 theo ưu tiên §5b | nút lớn phụ chưa có: trước "—" | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | khoá lạ không có trong §5b: icon ⚙ + số (không ẩn số) | N/A: không có phân quyền người chơi |
| Hiệu ứng mở | vầng + ✨ + "▲ ⚔ +N" 2 s | sự kiện không có `powerDelta`: chỉ vầng, không dải số | mua tiếp / đổi tab: dải số tắt | N > 9 999: "+9 999+" | `powerDelta` = 0: "▲ ⚔ +0" (PD-586) | N/A: sự kiện tức thì | N/A: không gọi mạng | N/A: không có phân quyền người chơi |
| Hộp cảnh báo | icon boss + tên + 2 ô + 2 nút | tên boss rỗng trong dữ liệu: dùng tên Thử Luyện (`t.name`) | N/A: hộp đóng khi rời | tên boss > 4 từ: không cho phép (PD-570), cắt "…" | N/A: luôn có 2 ô cố định | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: không gọi mạng | `TALENT_LIVE` / 4a tắt: không có hộp, `trial-go` vào thẳng như 0.9.2 (AC-093-4a-10) |
| HUD buff | 1–3 đĩa + vòng | không buff: không vẽ gì, không chừa chỗ | hết giờ: đĩa biến mất, đĩa còn lại dồn phải | > 3 buff: 3 buff còn lâu nhất | N/A: chỉ vẽ khi có buff | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | thiếu texture: đĩa màu không icon (vẽ Graphics tại chỗ, như hiện có) | N/A: không có phân quyền người chơi |
| Dòng thưởng | ≥ 2 icon + số (ảnh `side`, `boss`) | hàm thưởng trả rỗng: ẩn dòng (lỗi dữ liệu, test AC-8-5 bắt) | N/A: số tĩnh theo dữ liệu | dòng dài ở 667: thẻ boss cho xuống dòng (đo 0 tràn); hàng phụ: icon mờ "có thể có" bỏ trước | N/A: luôn ≥ 2 icon (vàng + EXP) | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | N/A: không gọi mạng | hàng khoá cấp: dòng mờ, 🔒 Cấp N thay ▶ |
| Sảnh mất mạng | wifi gạch + ↻ + ◀🗺 | ngoài mê cung: không có ◀🗺 | có mạng lại khi đang mở: về màn chọn 2 cách | N/A: không có chữ dài | N/A: màn cố định | đang dò lại sau ↻: ↻ quay chậm (giảm chuyển động: mờ), không bấm lặp | vẫn mất mạng sau ↻: giữ màn, đọc lại câu `offline` | `parent` (bố mẹ tắt) / `noserver`: KHÔNG dùng màn này, giữ thẻ mờ + huy hiệu hiện có |
| Huy hiệu vai | 1 huy hiệu mỗi bé (ảnh `badge`) | một mình / < 2 bé thật: không có huy hiệu | bé rời trước màn Thắng: không có ô của bé (như `MateStrip` hiện có) | 6 bé ở 667: đĩa giữ 46 px, khoảng cách co còn 8 px (`clamp`), tên vai cắt "…" | N/A: luôn có huy hiệu mặc định = vai gán đầu (PD-527) | N/A: dữ liệu tĩnh / tính tại chỗ, không có trạng thái này | thiếu id vai trong dữ liệu: dùng huy hiệu vai gán đầu | N/A: không có phân quyền người chơi |
| Dấu vai trong ván | 1 đĩa icon vai của mình (ảnh `role-mark`) | không bước `role` / cờ tắt / < 2 bé / vai thuộc ghế khác: không vẽ gì, không chừa chỗ | bước xong hoặc hạ `solo`: đĩa biến mất ngay, không hoạt ảnh | N/A: chỉ 1 icon, không chữ | N/A: chỉ vẽ khi có vai | N/A: đọc sim tại chỗ mỗi khung, không có trạng thái này | vai lạ không có trong bảng §5d: không vẽ (không đoán icon) | N/A: không có phân quyền người chơi |

## 7. Copy / thông báo
Không thêm câu mới ngoài các nhãn dưới; câu đọc to dùng câu có sẵn khi có.
| Chỗ | Chữ | Ghi chú |
|---|---|---|
| Nút mua | "◆N Mở" | như hiện có |
| Khối lý do | icon theo §5a, không chữ | đọc theo cột "Câu đọc" |
| `talent-reject` | "✖ <icon lý do> <icon liên quan>" | không chữ |
| ▲ Chiến lực | "▲ ⚔ +N" | đọc "Chiến lực tăng N" |
| Hộp cảnh báo, ô 1 | "💀➜🏘" + "thua: làm lại" | ≤ 1 câu ngắn (AC-093-4a-7) |
| Hộp cảnh báo, ô 2 | "🎁 +◆2" + "điểm Trấn Phái" | |
| Hộp cảnh báo, nút | "▶ Vào" / "✖ Thôi" | đọc "Vào thử luyện" / "Thôi, chưa vào" |
| Hộp cảnh báo, đọc to | "Thua là về Làng làm lại. Hạ <boss> được 2 điểm." | 1 lần khi mở |
| Dòng thưởng | "🪙 +N · ⭐ +N · 🎒N <nhãn hiếm> · 📖 · 🧪" | nhãn hiếm dùng tên độ hiếm có sẵn (`rarities.json`) |
| Sảnh mất mạng | không chữ; đọc "Mất mạng rồi. Bấm thử lại nhé" | câu `SAY.offline` có sẵn |
| Huy hiệu | "Giữ Cửa" / "Thắp Đèn" / "Dẫn Đường" / "Canh Gác" | tên vai PD-520 |
| Dấu vai trong ván | không chữ trên màn; `aria-label` "Việc của bạn: <tên vai>" | tên vai PD-520 / PD-611 |

## 8. DQ mở (mỗi DQ có mặc định đề xuất + người chốt)
| DQ | Câu hỏi | Mặc định đề xuất (TẠM, đã vẽ theo đây) | Ai chốt |
|---|---|---|---|
| DQ-D2-1 | TRAN-PHAI §7 / AC-TP-6 ghi icon lý do ⭐ "hết điểm" và ⛓ "thiếu nút trước", nhưng trong cùng tab ⭐ đang là sao thuần thục và ⛓ là icon Lối Phép Kích Phép / nút Hạ Nối; điểm Trấn Phái đang vẽ bằng ◆ (PD-501) và "thiếu tầng trước" đang là ⬅ từ 0.9.1 | Dùng ◆✖ cho hết điểm, ⬅ cho thiếu nút trước (giữ thứ bé đã quen); 📜 🔒 🚫 🏘 giữ như §7. Mia sửa bảng §7 TRAN-PHAI + AC-TP-6; chưa sửa thì Dev theo AC (⭐, ⛓) | Mia (PO-1) |
| DQ-D2-2 | AC-TP-10 ghi tab `[data-testid=talent-tab]`; bỏ hàng chip Lối cũ (`talent-lanes`, `talent-lane-<laneId>`) làm đỏ test 0.9.2 | Bỏ chip; Lối thành tab hướng với `data-branch=<laneId>` (id nhánh Lối = laneId); test cũ đổi selector sang `talent-tab[data-branch=…]`; giữ `talent-node-t0..t4`, `talent-buy`, `talent-reset*`, `talent-swap*`, `talent-points`, `talent-tree`, `talent-detail`, `talent-reject` | Celine (BA-1) ghi AC; Dev FE E2-3 sửa test |
| DQ-D2-4 | AC-093-7-6 "mỗi icon ≥ 44 px chạm": có cần hành vi chạm buff không | Không thêm hành vi (tránh chặn vùng chơi, cấm tính năng mới); "≥ 44 px" đo kích thước vùng icon (46 px) | Celine (BA-1) ghi rõ AC |
| DQ-D2-5 | E2-12 DR-17: PD-568 + PLAN-093 v1.01 dời DR-17 sang 0.9.4 theo Thử Đội [giả định], EST-093 §6 lại "giữ DR-17 0,5 ở sảnh"; brief giao spec; DEVREADY-093-D2 coi E2-12 đã cắt | Spec sẵn ở đây (0,5 agent-ngày, chỉ `lobbyNet.tsx` + css); Jarvis xếp vào 0.9.3 hay 0.9.4, không chặn đợt 2 | Jarvis (Delivery Lead) + Mia (PO-1) |
| DQ-D2-6 | US-092-9 Xe Mỏ đã cắt sang 0.9.4 (PD-568): huy hiệu Dẫn Đường / Canh Gác (Mỏ) chưa xuất hiện ở 0.9.3 | Vẽ đủ 4 huy hiệu trong spec / dữ liệu; 0.9.3 chỉ hiện Giữ Cửa / Thắp Đèn (Rừng) | Mia (PO-1) |
| DQ-D2-7 | Màu hệ Thổ cho hướng Núi Trấn (Hộ vệ): chưa có token `el-tho` trong `talentTab.css` | Thêm `.el-tho` #d9a441 / #f3dfae (ART-SYNC-01 "núi đá nâu vàng"); các hướng phụ khác theo hệ của chiêu (băng → kim cyan, sét → `el-set`, cây → `el-tv`) | Harry duyệt thẩm mỹ cùng H-card (xem §12) |
| DQ-D2-8 | Thanh máu boss khi có nút cảm ứng cũng neo "dưới hàng nút trên, giữa hai khung HUD" (`HudScene.placeBossBar`) = đúng chỗ `role-mark`. Quest đội có thể chạy ở màn có boss không? | Không cần đổi ở 0.9.3: «Hai Đèn» là `kind: side` (PD-610), màn phụ khác màn boss (§5c). Nếu sau này quest đội đặt ở màn có boss: thanh boss giữ chỗ, đĩa vai dời xuống dưới dòng gợi ý boss + 6 px (TẠM, chưa vẽ) | Mia (PO-1) xác nhận phạm vi; Ben (TL-1) nếu cần |

## 9. Bàn giao
- **E2-3 (`src/ui/talentTab.tsx`, `talentTab.css`, `src/ui/talentModel.ts`):** `talentModel` trả thêm danh sách nhánh (`branches: {id, laneId?, name, el, locked, chosen}`) và nút nhỏ / nút phụ với `state` gồm `lock` (domain `nodeState`, EST-093 §8.2 Q-E2-4) — UI không tự tính khoá; `free = earned − spent` khi `earnLive` bật (`later` = 8 − `earned`). Bố cục 3 cột §5; bỏ `tp-lanes`; `tp-loi` gộp vào tiêu đề cây. Cỡ theo token §3 bằng 2 biến CSS (`--node`, `--tab`) đổi ở `@media (min-height: 420px)`. Icon nhánh phụ: emoji tạm trong `talents.json` (trường `icon` của nhánh, nếu Justin thêm) hoặc hằng trong `talentModel` — không vẽ SVG mới ở thẻ này.
- **E2-5 (`src/ui/questBoard.tsx` thẻ Thử Luyện, `talentQuest.css`):** `trial-go` mở hộp `talent-trial-warn` (component trong `questBoard.tsx`, không phải màn mới); ▶ Vào gọi `questBoard.close(); t.onGo()` như hiện có. Tên + icon boss lấy từ bước `elite` của `talentQuests.json` (PD-570). `useAutoRead` đọc 1 lần.
- **E2-6 (cùng tệp E2-3, nối tiếp):** `talent-stat-diff` tính bằng hàm thuần mới trong `talentModel.ts` (so `params` tầng hiện có với tầng chọn, lọc khoá khác, xếp §5b, cắt 3) — có vitest so với `engines.json` (AC-093-5-2). Hiệu ứng mở nghe sự kiện `talentUnlocked` (E2-6 BE); `prefers-reduced-motion` tắt vầng / ✨.
- **E2-7 (`src/game/scenes/HudScene.ts` `updateBuffRow`):** neo `top` = đáy khung mục tiêu D1 (hoặc bản đồ nhỏ bên phải, lấy cái thấp hơn) + 6 px; `aria-label` thêm ", còn N giây". Phải làm **sau** E1-3 (EST-093). Giảm chuyển động: vòng không nhấp nháy.
- **E2-8 (`src/ui/journeys.tsx`, `journeys.css`):** một hàm thuần `rewardRowOf(content, character, target)` (vàng, EXP, số món tối thiểu + "có thể thêm", sách, bình; mỗi mục cờ `sure`) đọc `loot.json` + quest / vùng — test so khớp AC-093-8-5; component `RewardRow` dùng chung cho 2 chỗ §5c. Không viết tay số.
- **E2-12 (`src/ui/lobbyNet.tsx`, `lobbyNet.css`):** nhánh `none && mọi state === 'offline'` vẽ khối `net-offline` thay `nc-cards`; giữ `lobby-retry`, `lobby-back-maze`. Không thêm lối mới (PD-563).
- **E2-9 UI (`src/game/view/roleMark.ts`, `HudScene.updateRoleMark`, đã làm ở 94a996ab):** vị trí, cỡ, ẩn / hiện, `aria-label`, không hoạt ảnh **giữ nguyên** (đo §10 đạt). Chỉ đổi icon theo §5d — thẻ sửa nhỏ cho Dev FE: `ROLE_MARKS` `hold_door` 🛡 → ✋, `guide` 🧭 → 🚩, `guard` ⭐ → 👀 (`light` 💡 giữ); sửa chữ mong đợi trong `roleMark.test.ts` (dòng 10, 18, 19) và `tests/e2e/role_mark_093.spec.ts` (dòng 54, 82). Không đổi luật, không thêm hành vi.
- **E2-13 (`src/ui/victoryParty.tsx` `MateStrip`):** `mates[i].role` từ kết quả nhiệm vụ đội (PD-527, bảng ánh xạ trong dữ liệu); vẽ đĩa + nhãn khi `realKids ≥ 2`; icon lấy **cùng bảng** với `role-mark` (§5d, khuyên import `ROLE_MARKS` thay vì chép bảng thứ hai). Không lưu, không điểm.
- **Không đổi:** luật mua / khoá / điểm (domain), golden n = 1, hộp tẩy / đổi Lối, nội dung `buffIcons.ts`, luật rơi (PD-569), chọn độ khó.

### 9b. Bảng testid chốt (để Celine khớp AC trong `DEVREADY-093-D2`)
| testid | Phần tử | Thuộc tính đi kèm | Mới / giữ | Slot |
|---|---|---|---|---|
| `talent-tab` | tab hướng (4 cái) | `data-branch=<id nhánh>`, `data-lane-id` (2 tab Lối), `aria-selected`, `data-excl`, `data-chosen` | mới (thay `talent-lane-<id>`) | E2-3 |
| `talent-points` | dải điểm | `aria-label` có số dùng / còn / chưa kiếm | giữ | E2-3 |
| `talent-tree` | khung cây | `data-branch` | giữ | E2-3 |
| `talent-node-<hậu tố id>` | nút (t0..t4, m2a, m2b, a, b1, b2) | `data-node=<id đầy đủ>`, `data-state` (§5a, có `excl`), `data-kind=major\|minor`, `aria-pressed` | giữ t0..t4, mới cho nút còn lại | E2-3 |
| `talent-detail` | thẻ chi tiết | | giữ | E2-3 |
| `talent-buy` | nút "◆N Mở" | | giữ | E2-3 |
| `talent-why` | khối lý do | `data-reason=quest\|level\|points\|prev\|lock\|village` | mới | E2-3 |
| `talent-reject` | thông báo nổi | `data-reason` | giữ, thêm thuộc tính | E2-3 |
| `talent-stat-diff` | khối so sánh | | mới | E2-6 |
| `talent-stat-row` | một dòng so sánh (≤ 3) | `data-param=<khoá>`, `data-before`, `data-after` | mới | E2-6 |
| `talent-unlock-fx` / `talent-fx-particle` | vầng sáng / hạt ✨ | 0 hạt khi giảm chuyển động | mới | E2-6 |
| `talent-power-delta` | dải "▲ ⚔ +N" | `data-delta=<N>` | mới | E2-6 |
| `talent-trial-warn` | hộp cảnh báo | `data-quest=<TL-…>` | mới | E2-5 |
| `trial-warn-boss` | icon boss | | mới | E2-5 |
| `trial-warn-go` / `trial-warn-no` | ▶ Vào / ✖ Thôi | | mới | E2-5 |
| `buff-hud` / `buff-icon` | hàng buff / đĩa buff | `data-kind=<BuffId>` | giữ | E2-7 |
| `reward-row` | dòng thưởng (mỗi hàng / thẻ) | | mới | E2-8 |
| `reward-chip` | một mục thưởng | `data-kind=gold\|exp\|item\|book\|potion`, `data-sure=1\|0`, `data-n`, `data-rarity` (món đồ) | mới | E2-8 |
| `story-start-<id>` / `journey-diff-<tid>` | hàng nhiệm vụ phụ / thẻ độ khó | | giữ | E2-8 |
| `net-offline` | khối wifi gạch | | mới | E2-12 |
| `lobby-retry` / `lobby-back-maze` | ↻ / ◀🗺 | | giữ | E2-12 |
| `role-badge` | đĩa huy hiệu (trong `vic-mate-<seat>`) | `data-role=<id vai>` | mới | E2-13 |
| `role-mark` | đĩa dấu vai trong ván (role `img`, `aria-label` "Việc của bạn: <tên vai>") | `data-role=hold_door\|light\|guide\|guard` | mới (đã có ở 94a996ab) | E2-9 |
| `vic-mates` / `vic-mate-<seat>` | hàng / ô bé | | giữ | E2-13 |

### 9c. Trả lời câu mở của Celine (`DEVREADY-093-D2` v1.00 §11) và lệch đã khớp
| Câu | Dom chốt | Celine sửa AC |
|---|---|---|
| D1 testid tab | `talent-tab` cho cả 4 tab + `data-lane-id` ở 2 tab Lối + `data-branch` cho mọi tab (đúng mặc định BA) | không đổi; AC-E2-3-22 đổi selector như đã ghi |
| D1 phụ: testid nút | **giữ** `talent-node-t0..t4` (hậu tố sau dấu chấm của id) thay vì `talent-node-<nodeId đầy đủ>`, id đầy đủ ở `data-node` — để 56 e2e `talent_tab` không phải đổi selector nút | sửa bảng §1.2 và AC dùng `talent-node-<nodeId>` |
| D2 chạm lần 2 | cả hai: giữ nút `talent-buy` và chạm lần 2 vào nút đang chọn, cùng một lệnh (mặc định BA) | không đổi |
| D3 icon ↔ khoá | bảng §5b (⏳ → 💥 → ◎ → ↔ → 🛡/🔮 → …); chiêu mới: số trước "—" (`data-before=""`), số sau từ `skill.params` | AC-E2-6-6 theo §5b; AC-E2-6-7 "trước = rỗng" |
| D4 dải ▲ Chiến lực | đầu thẻ chi tiết, giữ tới khi mua tiếp / đổi tab (mặc định BA); cue mở khoá có sẵn | không đổi |
| D5 khung chọn | 2 chỗ trong `journeys.tsx` (§5c), không phải cửa `quest-door-*`; nhãn hiếm 🎒 = hiếm thấp nhất được bảo đảm (chip chắc), hiếm cao hơn chỉ ở chip mờ "có thể" | AC-E2-8-1 / -3 / -8 đổi chỗ + tệp (`journeys.tsx`) |
| D6 hình boss | đồng ý: trong ván dùng hình tinh anh có sẵn của vùng, icon 🐅⚔… chỉ ở hộp cảnh báo | không đổi |
| Q8 (PD-586) | hiện "▲ ⚔ +0" | không đổi |
| `data-state` / `data-reason` | dùng `excl` và `village` của BA (thay `lock` / `place` nháp của Dom) | không đổi |
| Icon lý do ⭐ / ⛓ | vẫn mở DQ-D2-1 (Mia) | chờ Mia |
| D7 `role-mark` + 4 huy hiệu (v1.01, K-484) | icon chốt §5d: ✋ Giữ Cửa · 💡 Thắp Đèn · 🚩 Dẫn Đường · 👀 Canh Gác (khác mặc định tạm ở 3 vai, lý do §5d); vị trí giữ như 94a996ab (§5, đo §10) | sửa bảng D7 và dòng §6.1 "icon Lá chắn / Mũi tên / Ngôi sao" theo §5d; AC-E2-9-11/12 không đổi |

## 10. Bảng đo (máy: `/Users/harry/.claude/jobs/51cfd598/tmp/d443work/shoot.mjs`, Playwright Chromium, 30/12)
Đo trên mock tĩnh: `scrollHeight − innerHeight`, `scrollWidth − innerWidth`, số nút (button + đĩa buff) < 44 px rộng hoặc cao, phần tử ra ngoài màn, khung trong bị tràn (cây, thẻ chi tiết, hàng, hộp).
| Màn | Khổ | Cuộn dọc | Nút < 44 | Ngoài màn / tràn | Cỡ nhỏ nhất đo được (px) |
|---|---|---|---|---|---|
| Tab Trấn Phái (Lối, phụ khoá, mở) | 667×375 | 0 | 0 | 0 / 0 | tab 52 · nút lớn 56 · nút nhỏ 44 · Mở 48 |
| Tab Trấn Phái (Lối, phụ khoá, mở) | 932×430 | 0 | 0 | 0 / 0 | tab 60 · nút lớn 64 · nút nhỏ 44 · Mở 48 |
| Tab Trấn Phái (Lối, phụ khoá, mở) | 812×375 sa | 0 | 0 | 0 / 0 | tab 52 · nút lớn 56 · nút nhỏ 44 · Mở 48 |
| Hộp cảnh báo, HUD buff, nhiệm vụ phụ, boss, mất mạng, huy hiệu | 667×375 | 0 | 0 | 0 / 0 | Vào / Thôi 52 · buff 46 · ▶ 44 · ↻ 88 |
| Hộp cảnh báo, HUD buff, nhiệm vụ phụ, boss, mất mạng, huy hiệu | 932×430 | 0 | 0 | 0 / 0 | như trên |
| Hộp cảnh báo, HUD buff, nhiệm vụ phụ, boss, mất mạng, huy hiệu | 812×375 sa | 0 | 0 | 0 / 0 | như trên |
**Dấu vai `role-mark` (v1.01) — đo trên bản chạy thật** `origin/release/0.9.3` 94a996ab (không phải mock): Playwright Chromium, dựng tổ 2 bé + bước `role` y như `tests/e2e/role_mark_093.spec.ts`, máy `/Users/harry/.claude/jobs/51cfd598/tmp/d484work` (spec `zz_d484_measure.spec.ts`, kết quả `measure-<khổ>.json`, 30/12). "Phần tử so" = 18 hộp: khung trạng thái, khung mục tiêu, bản đồ nhỏ, mọi nút cảm ứng (`.tb`: Dừng, Balo, Gợi ý, Máu, Dùng, Chém, 3 ô chiêu…), joystick (`.tj-*`), đĩa buff.
| Khổ | Hộp đĩa (trái, trên, rộng × cao) | Chồng / 18 | Gần nhất (khe px) | Cách đầu nhân vật | Cuộn dọc | Giảm chuyển động (animation / transition / số hoạt ảnh) |
|---|---|---|---|---|---|---|
| 667×375 | 309, 70, 46 × 46 | 0 | Balo 6 · Dừng 13,4 · Gợi ý 13,4 · khung mục tiêu 73,7 | 92 | 0 | none / 0s / 0 |
| 932×430 | 439, 79, 46 × 46 | 0 | Balo 6 · Dừng 18 · Gợi ý 18 · khung mục tiêu 171 | 113 | 0 | none / 0s / 0 |
| 812×375 sa (47 / 21) | 379, 70, 46 × 46 | 0 | Balo 6 · Dừng 13,4 · Gợi ý 13,4 · khung trạng thái 106 | 92 | 0 | none / 0s / 0 |
Kết luận: 0 chồng ở cả 3 khổ, đĩa 46 px ≥ 44, xa joystick và nút chiêu (> 150 px), không che nhân vật → **giữ vị trí Charlie**. E2e của Charlie `role_mark_093.spec.ts` chạy lại 12/12 đạt (1 lần chạy song song 2 file có 1 ca 667 "4 vai" đỏ, chạy lại tuần tự đạt — ghi để Tester theo dõi độ ổn định).
Tổng 27 ảnh đo: cuộn dọc 0, cuộn ngang 0, nút < 44 = 0, ngoài màn 0, khung tràn 0. Mock không có thanh Căn cứ thật cao hơn 48 px; Tester đo lại trên bản Dev (khung Căn cứ thật có thể cao hơn ở 667 → nếu cây thiếu chỗ, thẻ chi tiết hẹp lại tới 196 px trước khi thu nút).

## 11. Trạng thái và ảnh
| Ảnh | Màn · trạng thái |
|---|---|
| `sheet-d2-p667.png` | 9 màn dưới ở 667×375 ghép 3×3 |
| `<khổ>-tab-loi.png` | Tab Trấn Phái, hướng Khiên Dày Lên (Lối đang chạy ✓): T0–T2 đã mở, Nổ Sớm đã mở, Nổ Rộng 🚫, T3 chọn → so sánh 3 dòng + "◆1 Mở", T4 🔒40; điểm 4 dùng / 2 còn / 2 chưa kiếm |
| `<khổ>-tab-phu-lock.png` | Tab hướng Núi Trấn bị khoá (đã chọn Lao Cứu Bạn): tab mờ + 🚫, cây xám, khối lý do 🚫 + icon Cứu Hộ, thông báo nổi `talent-reject` |
| `<khổ>-unlock.png` | Vừa mở Khiên Nổ: vầng sáng + ✨ tại nút, "▲ ⚔ +38" (số mẫu), giá thành ✔ |
| `p667-unlock-giam-chuyen-dong.png` | Như trên với `prefers-reduced-motion`: không vầng, không ✨ |
| `<khổ>-warn.png` | Hộp `talent-trial-warn` mốc 10 Hổ Vuốt Thép |
| `<khổ>-hud.png` | HUD có khung mục tiêu D1 + 3 buff (Vô địch 80 %, Tốc chạy 45 %, Khiên 18 % vòng cam) |
| `<khổ>-side.png` | Nhiệm vụ phụ Rừng: 2 hàng mở, 1 hàng khoá cấp, 1 hàng xong, mỗi hàng `reward-row` (tên + số mẫu) |
| `<khổ>-boss.png` | Bảng độ khó boss Gấu Rêu: 3 thẻ, `reward-row` 🎒2 chắc + 🎒+1 mờ (số món thật `loot.json`), vàng / EXP số mẫu |
| `<khổ>-offline.png` | Sảnh Chơi cùng mất mạng: wifi gạch + ↻ + ◀🗺 |
| `<khổ>-badge.png` | Màn Thắng tổ 4 bé: Giữ Cửa / Thắp Đèn, 👑 đội trưởng |
| `<khổ>-role-mark.png` | Trong ván Rừng, tổ 2 bé, bước `role` Giữ Cửa của máy này: đĩa ✋ dưới hàng Dừng · Balo · Gợi ý (ảnh bản chạy thật 94a996ab, icon đã đổi theo §5d bằng dữ liệu `ROLE_MARKS` lúc chụp) |
| `role-mark-icons.png` | 4 vai: icon tạm (mờ) ➜ icon chốt, đĩa 46 px |
| Trạng thái nhấn / focus | không chụp riêng: `motion/press` và viền đứt `color/pad-focus` như SPEC-093-D1 |

## 12. Căn cứ quyết định
- **Đã đọc:** EST-093 §2 đợt 2, §5, §6, §8; PLAN-093 v1.01 (DR-17 dời); US-093-HARRY-1229 §3 (4a + tên boss), §5, §7, §8; TRAN-PHAI-ASCENDANCY v1.03 §1–4, §7, §10–11; PD-520, 527, 563, 568–578; US-092 §13; SPEC-093-D1; DECISIONS K418-DONE. Mã `release/0.9.3` 2f4cd42d: `talentTab.tsx`, `talentModel.ts`, `talents.json`, `engines.json`, `questBoard.tsx` (thẻ Thử Luyện), `journeys.tsx` (2 khung chọn), `HudScene.updateBuffRow` + `buffIcons.ts`, `lobbyNet.tsx`, `victoryParty.tsx` (`MateStrip`), `loot.json` `live`.
- **Phát hiện:** (1) HUD buff E2-7 đã có gần đủ ở 0.9.2 (46 px, tối đa 3, vòng, `aria-label`), việc còn lại là neo lại chỗ sau khi D1 bỏ dòng đồng hồ — nếu không đổi, hàng buff sẽ trôi lên đè khung mục tiêu mới. (2) "Khung chọn màn phụ / boss" nằm ở `journeys.tsx`, không phải `questBoard.tsx` như EST ghi. (3) Sảnh mất mạng đã có trạng thái `offline` + nút 🔄; DR-17 chỉ là đổi hình. (4) Tab Trấn Phái hiện chỉ biết nút lớn của nhánh có `laneId`; nút nhỏ / nhánh phụ cần `talentModel` mở rộng.
- **Phương án tab Trấn Phái:** (a) giữ chip Lối + thêm hàng tab phụ, (b) 4 tab hướng dọc thay chip Lối, (c) sơ đồ cả cây kéo / phóng. Chọn (b): đúng TRAN-PHAI §7 (Mia), một hàng điều hướng duy nhất, vừa 667 không cuộn (đo); (c) bị PO loại (≈ 3 agent-ngày, khó chạm ở màn nhỏ).
- **Phương án thẻ chi tiết:** dưới cây (thiếu chiều cao ở 375) vs cột phải. Chọn cột phải: chiều ngang ngang dư, chiều cao là thứ khan.
- **Phương án dòng thưởng:** chữ "~khoảng" vs số chắc + icon mờ "có thể có". Chọn icon mờ: đúng AC-093-8-7, bé không cần đọc chữ.
- **Giả định:** id nhánh Lối = `laneId` (đúng ở `talents.json` hiện tại); icon nhánh phụ / nút nhỏ / boss / huy hiệu là emoji tạm; số vàng / EXP / Chiến lực trong ảnh là số mẫu. **Độ tin cậy:** cao với bố cục, cỡ, đo, testid; trung bình với icon tạm, màu Thổ và DQ-D2-1.
- **Cần Harry duyệt thẩm mỹ (để Jarvis lên H-card):** tab Trấn Phái 3 cột (ảnh `p667-tab-loi.png`, `p667-tab-phu-lock.png`) và huy hiệu vai (`p667-badge.png`) — tông "anh hùng ngầu", màu Thổ cho Núi Trấn (DQ-D2-7). Không chặn Dev: mặc định làm theo ảnh.

- **v1.01 dấu vai (K-484):** đã đọc DEVREADY-093-D2 v1.02 (D7, §6.1, AC-E2-9-5/11/12), PD-610/611/613 (v1.56), `roleMark.ts` + `HudScene.updateRoleMark` + 2 test của Charlie (94a996ab), 3 ảnh `c475shots`; quét emoji trong `src/game` + `src/sim/buffs.ts`. Phương án vị trí: (a) giữ khe trên giữa của Charlie, (b) cạnh đĩa buff cột phải, (c) trên đầu nhân vật. Chọn (a): đo 0 chồng, xa vùng ngón cái; (b) trộn với buff (có giờ) làm bé tưởng là buff; (c) bị quái / hiệu ứng che và lệch khi camera chạy. Icon: đổi 3 / 4 vì trùng icon đang hiện trong HUD (§5d). Giả định: quest đội 0.9.3 không chạy ở màn có boss (DQ-D2-8). Độ tin cậy: cao với vị trí / đo; trung bình với cảm nhận icon (✋, 👀) — Harry xem `role-mark-icons.png` cùng H-card huy hiệu.

### Đề xuất backlog (ngoài phạm vi spec, không làm trong thẻ này)
- **B-1** Icon thật cho 4 boss tinh anh (🐅⚔ 🦂💎 🐍☠ 🕷⚙), 6 nhánh phụ và 24 nút nhỏ (cùng hệ với hiệu ứng, ART-SYNC-01) — thẻ ICON cho Dom / Heather.
- **B-2** Huy hiệu vai thành hình kim loại dập nổi kiểu "huân chương anh hùng" thay đĩa emoji (4 hình), có thể dùng lại ở hồ sơ bé sau này nếu PO muốn lưu (hiện PD-520 không lưu).
- **B-3** Trong hộp cảnh báo, cho bé xem 1 ảnh nhỏ boss đứng trong vùng (ảnh vùng 4× đã có) để tăng hồi hộp — cần PO xem có hợp "không doạ trẻ" không.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-30 | +khối `role-mark` (E2-9, AC-E2-9-11/12): §1, §2, §3, §4, §5, §6, §7, §9, §9b, §9c D7; +§5d bảng icon 4 vai chốt dùng chung `role-mark` + `role-badge` (✋ 💡 🚩 👀; đổi 3 icon tạm vì trùng icon HUD); +DQ-D2-8 (thanh boss cùng chỗ); §10 đo bản chạy thật 94a996ab 3 khổ: 0 chồng / 18, đĩa 46 px, giữ vị trí Charlie; +4 ảnh | (Designer) Dom · K-251230-484 |
| v1.00 | 2026-12-30 | tạo (đã khớp DEVREADY-093-D2 v1.00 + PD-579..589 trước khi giao): 9 màn / khối × 3 khổ (27 ảnh + 1 ảnh giảm chuyển động + 1 ảnh ghép, mock `mockup.html`), token, 8 trạng thái, 6 DQ, bảng testid chốt + trả lời D1–D6 / Q8 của Celine cho Celine (K-442), trả lời "khung chọn có ở mấy chỗ" (2 chỗ, `journeys.tsx`) | (Designer) Dom (DES-1), K-251230-443 |
