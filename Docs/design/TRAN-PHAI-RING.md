Phiên bản: v1.02 · 2026-12-30

# Design spec — Trấn Phái kiểu Ascendancy: 6 cây cho 6 nghề, mỗi cây một hình, Tâm là chân dung nghề, bé có ◆ 8 → 12 (thay vòng 8 nan chung của v1.00)
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-251230-465, K-251230-479 (v1.02: khớp DEVREADY-093-D2 v1.02 §11 D9–D12) · (Designer) Dom (DES-1) · chờ Harry duyệt cùng H-49 · cho Dev FE slot E2-3 (giao diện) theo `TRAN-PHAI-ASCENDANCY.md` v1.07 §9.
Mục tiêu / Nguồn (ngày) / Xong khi / Ngoài phạm vi: 6 bố cục cây khác nhau + 7 `data-state` (5 nhóm vẽ) + giá ◆ trên nút + bảng chi tiết + token + testid / `TRAN-PHAI-ASCENDANCY.md` v1.07 (Mia, 0c891cc4, 30/12) §3, §4, §6, §7, §8, §9, §10 · `PO-DECISIONS.md` v1.55 (PD-604..609) · dữ liệu cây `m461x/data.py` (Mia, 30/12, chỉ đọc) · `classes.json`, `public/icons/talent/*`, atlas `icons_skills@2x` (khung `atk_<vũ khí>`) + `icons_portraits@2x` của `origin/release/0.9.3` (30/12) / spec này v1.01 + 10 ảnh + `mockup.html` + `trees.js`, máy đo 0 cuộn / 0 nút < 44 / 0 chồng / 0 tràn ở 932, 667, 812 sa21; số nút / giá / loại / cổng cấp từng cây khớp data.py + §3 / §7 (script) / `src/`, AC, đổi cấu trúc / số cây (lệch thì ghi DQ), màu Lửa / Gió (DQ-R-3 giữ cho Harry).
**Khi lệch nhau:** TRAN-PHAI-ASCENDANCY + PO-DECISIONS thắng spec này về luật, số, tên, cấu trúc; spec này thắng ảnh mock về hình và bố cục. Toàn bộ v1.00 (vòng 8 nan chung, bảng toạ độ 8 hướng, điểm /8) **bị thay**.

Ảnh (trong repo): `Docs/design/tran-phai-ring/`. Mock tĩnh `mockup.html?c=guardian|mage|ranger|assassin|beastmaster|alchemist&st=b8|b12|grow&sel=<id nút>&sa=1` (v1.02 thêm `&tl=<cấp Thử Luyện đã qua>` để thấy `quest`, `&out=1` = ngoài Làng để thấy `village`) (token thật của `styles.css` / `talentTab.css`, icon Lối thật, icon vũ khí thật cắt từ `icons_skills@2x`, chân dung thật; không chạy game). Dữ liệu + toạ độ trong `trees.js`, **sinh bằng máy** từ data.py (không sửa tay). Góc trái dưới mỗi ảnh có nhãn "MOCK K-465". Icon nút không phải DÒNG / VŨ KHÍ có sẵn là emoji tạm theo cột Icon của Mia §7 (Đề xuất backlog B-1).

## 0. Khổ màn (một khung chung, đổi cỡ theo khổ; mỗi cây một bảng toạ độ)
| Khổ | Máy mẫu | Đổi gì theo khổ | Vùng an toàn giả lập trong ảnh |
|---|---|---|---|
| 667×375 | iPhone SE / 8 ngang | nút nhỏ 44, lớn 56, **giá 3 62**, Tâm 60; bảng chi tiết `clamp(196px, 31vw, 280px)` | 0 |
| 932×430 | iPhone 14 Pro Max ngang | cao ≥ 420 px: nhỏ 48, lớn 64, giá 3 72, Tâm 68 | 0 |
| 812×375 | iPhone X / 11 Pro ngang | như 667, mọi khung tôn trọng `--sa-l/r/b` | `--sa-l` = `--sa-r` = 44 px, `--sa-b` = 21 px |
| 1920×1080 | PC | phóng theo `--ui-z` như hiện có (DR-05, ngoài phạm vi); không chụp riêng | 0 |

Vị trí nút tính theo **phần của khung cây** (a = nửa rộng, b = nửa cao, trừ nửa nút giá 3 + 6 px; a ≤ 2b) nên **mỗi cây một bảng toạ độ dùng cho mọi khổ** (§5b) — không kéo, không phóng, cả cây luôn nằm trong khung.

## 1. Yêu cầu → màn (mọi yêu cầu / luật hành vi có chỗ hiện ra)
| Yêu cầu (BR / REQ + tên ngắn) | Màn | Ghi chú |
|---|---|---|
| PD-604 / L1 mỗi nghề đúng 1 cây; Tâm miễn phí + nhánh | Tab Trấn Phái cây | Tâm = chân dung nghề; 3 nghề chưa có art: ô tạm emoji + "[tạm]" |
| PD-605 6 cây hình khác nhau (6–9 nhánh, chuỗi 1–3, rẽ 2 / 3 từ Tâm hoặc cuối chuỗi) | Tab Trấn Phái cây | §5b: 6 bảng toạ độ, 6 hình: Khiên · Vương miện · Quạt tên · Dao chéo · Bầy thú · Bình thuốc |
| L2 giá 1 / 2 / 3 theo nút | Tab Trấn Phái cây | 1 / 2 / 3 kim cương nhỏ ở chân nút (luôn hiện); nút giá 3 to hơn + vành vàng đôi + 3 kim cương vàng |
| PD-606 / AC-TP-18 nhánh VŨ KHÍ đúng 1 loại; nhánh HỖ TRỢ chung | Tab Trấn Phái cây | VŨ KHÍ: icon loại vũ khí là mặt nút (`atk_<vũ khí>`); HỖ TRỢ: dấu ✦ vàng góc trái trên |
| L6 rẽ chọn 1 (2 hoặc 3 nút) | Tab Trấn Phái cây | nhánh chữ Y + vạch đỏ đứt nối các nút rẽ + 🚫 trong chữ Y (khi đủ chỗ); nút bị khoá có 🚫 |
| L3 / PD-601 điểm 2 / 3 / 3 / 4 → 12; AC-TP-10 dải ◆ n / 12 | Tab Trấn Phái cây | dải 12 kim cương chia 4 nhóm, số mốc 10 / 20 / 30 / 40 dưới nhóm |
| L4 cổng cấp + Thử Luyện | Bảng chi tiết nút | huy hiệu 🔒N (thiếu cấp) / 📜N (thiếu Thử Luyện) trên nút; khối lý do 🔒 N / 📜 N 👑 |
| AC-TP-10 không cuộn 667 / 932; nút ≥ 44; tôn trọng `--sa-*` | Tab Trấn Phái cây | bảng đo §10 (33 lần đo) |
| AC-TP-19 cây nghề chưa có không hiện khi cờ `cls2` tắt | Tab Trấn Phái cây | mock vẽ đủ 6 để Harry duyệt hình; game chỉ hiện cây của nghề đang chơi |
| Tên ≤ 2 từ, tác dụng ≤ 3 dòng, nút Mở | Bảng chi tiết nút | ảnh `p667-detail-states` (6 kiểu) |
| L9 tẩy chỉ ở Làng | Tab Trấn Phái cây | nút ↺ như hiện có (SPEC-091) |
| Giảm chuyển động | Tab Trấn Phái cây | nút "mua được" không nhấp nháy (đo `animationName = none`) |

## 2. Luồng (mỗi việc chính một dòng)
| Luồng (ai, muốn gì) | Các bước (màn → thao tác → thấy gì) | Nhánh lỗi / quay lại (hỏng ở đâu, còn giữ gì, đi tiếp thế nào) |
|---|---|---|
| Bé xem cây và mở nút | Balo → 📖 Sách → tab Trấn Phái → thấy cả cây của nghề đang chơi → chạm nút → bảng chi tiết: icon, tên, giá ◆N, ≤ 3 dòng → chạm "◆N Mở" → nút sáng màu nhánh, đường từ nút trước sáng tới nút, ✔ | không mua được: thay nút Mở bằng khối lý do (§5a) + `talent-reject` 2 s như D2; không ở Làng → 🏘; dữ liệu cây hỏng → ẩn tab như hiện có |
| Bé chọn 1 trong nút rẽ (2 hoặc 3) | chạm 1 nút ở đầu chữ Y → Mở (◆2) → các nút còn lại xám + 🚫 | muốn đổi: chạm nút 🚫 thấy "🚫 + icon nút đã chọn + ↺🏘"; tẩy ở Làng gỡ khoá |
| Bé chọn nhánh theo vũ khí đang cầm | nhìn mặt nút có hình vũ khí (Kiếm, Búa…) → chạm → dòng đầu "khi cầm <vũ khí>" | đang cầm loại khác: vẫn mua được, chỉ tác dụng khi cầm đúng loại (L8, DQ-R-4) |
| Bé xem nút chưa tới cấp | chạm nút có 🔒30 → khối lý do "🔒 30"; đủ cấp nhưng chưa qua Thử Luyện: 📜20 → "📜 20 👑" | lên cấp + qua Thử Luyện → nút thành "mua được" |
| Bé đã tiêu hết điểm | dải 12 kim cương đặc tới mốc đã kiếm, "◆0" | chạm nút chưa mua → khối lý do "◆ ✖ hết điểm"; tẩy ở Làng để chọn lại |

## 3. Token dùng trong spec
| Token (tên ngữ nghĩa) | Giá trị | Nguồn (style / design system) |
|---|---|---|
| `color/bg` | #14122b | `styles.css` `--bg` |
| `color/surface` | #1c2045 | `talentTab.css` |
| `color/line` | #2f3566 | `styles.css` `--line` |
| `color/text` | #f4f1e8 | `styles.css` `--text` |
| `color/muted` | #c9c6e0 | `styles.css` `--muted` |
| `color/primary` | #ff7a1a | `styles.css` `--orange` (nút Mở) |
| `color/ok` | #9bff3c | `styles.css` `--lime` (✔, Đã mở) |
| `color/gold` | #ffd23f | `styles.css` `--gold` (HỖ TRỢ, vành nút giá 3, 🔒N) |
| `color/wire` | #3a3f6e | SPEC-093-D2 (đường chưa sáng) |
| `color/excl` | #ff6b6b 70 % | mới: vạch đứt nối các nút rẽ chọn 1 |
| `color/class` | Hộ vệ #2F6BFF · Pháp sư #6A3DE8 · Xạ thủ #2E8B57 | `classes.json` `color` |
| `color/class` [tạm] | Sát Thủ #4B3B8F · Người Gọi Thú #9A5A1E · Dược Sĩ #1E8E80 | mới, DQ-R-8 (nghề chưa có trong `classes.json`) |
| `color/class-hi` | #7fa6ff · #a98bff · #5fd892 · [tạm] #9c8cff · #f0a85a · #5fe0d0 | bản sáng của `color/class`: Tâm, dải điểm, nhánh VŨ KHÍ |
| `color/el` DÒNG + HỆ CHIÊU | kim #2de2ff · sét #b266ff · thực vật #9bff3c · thổ #d9a441 | `talentTab.css` `.el-*`; thổ từ DQ-D2-7 |
| `color/el-lua` | #ff6a3d | v1.00, DQ-R-3 (Harry) |
| `color/el-gio` | #6ff0d2 | v1.00, DQ-R-3 (Harry) |
| `color/el` [tạm] | ám #9d8cff · sinh vật #ffa94d · độc dược #c86bff · y dược #ff8fb1 | mới, DQ-R-8 |
| `size/touch` | 44 px | luật dự án |
| `size/node-small` | 44 · 48 (cao ≥ 420); mặt 82 % | Mia §7 "· nhỏ" |
| `size/node-big` | 56 · 64 | Mia §7 "● lớn" |
| `size/node-cost3` | 62 · 72 + vành vàng đôi | mới: "nút giá 3 to rõ" (H-49) |
| `size/core` | 60 · 68 | Tâm, không bấm |
| `size/detail` | rộng `clamp(196px, 31vw, 280px)` | SPEC-093-D2 |
| `size/buy` | cao 48 px | SPEC-093-D2 |
| `font/title` | Baloo 2 800 | `--font-title` |
| `font/body` | Be Vietnam Pro | `--font` |
| `motion/can` | viền đứt "mua được" sáng / tắt 1,6 s | giảm chuyển động: tắt |
| `motion/unlock` | như SPEC-093-D2 (vầng sáng + 2 ✨ 600 ms, "▲ ⚔ +N") | giữ |

## 4. Cặp màu chữ / nền (máy tính tương phản AA)
| Cặp | Chữ / icon | Nền | Cỡ (thường / lớn / icon) |
|---|---|---|---|
| Tên nút ở bảng chi tiết | #f4f1e8 | #171a3a | lớn |
| Dòng tác dụng | #f4f1e8 | #0f1230 | thường |
| Dòng tác dụng mờ (khoá) | #c9c6e0 | #0f1230 | thường |
| Dòng "mọi vũ khí" (HỖ TRỢ) | #fff0b0 | #2a2410 | thường |
| Giá ◆N | #ffffff | #171a3a | lớn |
| Nút Mở | #2a1200 | #ff7a1a | lớn |
| Đã mở | #9bff3c | #16301f | lớn |
| Khối lý do | #c9c6e0 | #171a3a | lớn |
| Điểm còn ◆N | #ffffff | #1c2045 | lớn |
| Số mốc 10 / 20 / 30 / 40 | #c9c6e0 | #1c2045 | thường |
| Huy hiệu cấp 🔒N | #ffd23f | #0e1030 | thường |

## 5. Màn → component → token → hành vi → trạng thái
| Màn (frame + node ID) | Component | Token | Hành vi (trigger → kết quả) | Trạng thái (8 trạng thái data × UI) | Role / accessible name (cho selector test) | Nguồn / lý do |
|---|---|---|---|---|---|---|
| Tab Trấn Phái cây (`p932-*-b8`, `p932-guardian-b12`, `p667-guardian-grow`, `p812-guardian-grow`) | Hàng đầu (cao 46): tab con 📖 / 🏯; **dải điểm 12 kim cương chia 4 nhóm 2 / 3 / 3 / 4**, số mốc 10 / 20 / 30 / 40 dưới mỗi nhóm (đã dùng: đặc `class-hi` · còn tiêu được: rỗng trắng · chưa kiếm: xám; nhóm chưa tới cấp: số mờ) + "◆<còn>" + "/12"; ↺ Tẩy bên phải | `color/class-hi`, `size/touch` | không hành vi trên dải; ↺ như SPEC-091 | §6 hàng "Dải điểm" | `talent-points` aria "Điểm Trấn Phái: đã dùng X trên N, còn Y điểm mở được" (N = `max(earned, spent)`, AC-E2-3-18; dải vẽ vẫn 12 kim cương); `talent-reset` | PD-601, AC-TP-10, PD-501 (◆) |
| Tab Trấn Phái cây | Khung cây (trái, cao hết phần còn lại): nền quầng màu nghề, vành elip chấm mờ, **Tâm** = chân dung nghề trong vòng `class-hi` (nghề chưa có art: ô emoji + "[tạm]"). Mỗi nhánh toả từ Tâm theo **bảng toạ độ riêng của cây** (§5b): chuỗi 1–3 nút nối liền; rẽ từ Tâm: Tâm → điểm rẽ (chấm 5 px) → 2 / 3 nút; rẽ cuối chuỗi: nút cuối chuỗi → 2 nút | `color/class`, `color/el*`, `color/wire`, `size/node-*`, `size/core` | chạm nút → chọn (viền trắng 3 px), bảng chi tiết đổi; không kéo / phóng / cuộn | 7 `data-state`, 5 nhóm vẽ §5a; §6 | khung `talent-ring` (`data-class`); button `talent-node-<id>` aria "<tên> · <lớn/nhỏ> · <trạng thái> · giá <n>" (AC-E2-3-6, chữ trạng thái §5a), `data-state` (7 giá trị), `data-kind` (`major` / `minor`), `data-cost`, `data-type` (L / F / V / H), `aria-pressed` | PD-604, PD-605, TRAN-PHAI §6 |
| Tab Trấn Phái cây | Nút: tròn, viền kim loại, icon chính giữa (DÒNG có sẵn = `<laneId>_t2.svg` nút nhỏ / `_t3.svg` nút lớn; **VŨ KHÍ có sẵn = icon loại vũ khí `atk_<vũ khí>`**; khác = emoji tạm), icon hành vi nhỏ góc phải dưới (nút lớn), **giá = 1 / 2 / 3 kim cương ở chân nút**, huy hiệu góc phải trên (✔ / 🚫 / 🔒N), **dấu ✦ vàng góc trái trên cho HỖ TRỢ**. Nút giá 3: cỡ `node-cost3`, vành vàng đôi, kim cương vàng | `size/node-*`, `color/gold` | như trên | §5a | như trên | H-49 (giá trên nút, giá 3 to rõ, icon vũ khí), ART-SYNC |
| Tab Trấn Phái cây | Đường nối: chưa mua `color/wire` 4 px; đã mua màu nhánh 5 px + quầng; rẽ: vạch `color/excl` đứt nối các nút cùng rẽ + 🚫 nhỏ trong chữ Y khi có chỗ thoáng ≥ 20 px (ở 667 / 812 Hộ vệ không đủ chỗ: chỉ còn vạch đỏ) | `color/el*`, `color/wire`, `color/excl` | mua nút → đoạn từ nút trước tới nút sáng | §6 | trang trí, `aria-hidden` | L6 |
| Bảng chi tiết nút (`p667-detail-states`) | Cột phải: đầu (icon 44 trong viền màu nhánh, tên ≤ 2 từ, dòng nhỏ "icon loại + tên nhánh [· chọn 1]", giá ◆N hoặc ✔); ≤ 3 dòng: VŨ KHÍ thêm dòng đầu "icon vũ khí + khi cầm <vũ khí>", HỖ TRỢ thêm dòng đầu "✦ mọi vũ khí", rồi tác dụng rút gọn từ §7 Mia; đáy cao 48: "◆N Mở" **hoặc** "✔ Đã mở" **hoặc** khối lý do viền đứt | `size/detail`, `size/buy`, `color/primary`, `color/ok` | chạm Mở → `talent.buy`; thành công → hiệu ứng mở D2 (`talent-unlock-fx`, `talent-power-delta`) | §5a, §6 | `talent-detail`, `talent-node-name`, `talent-fx`, `talent-buy` aria "Mở <tên>, N điểm", `talent-owned`, `talent-reason` (`data-reason`, icon đầu §7) | SPEC-093-D2 §5, L8 |

### 5a. Trạng thái nút: 7 giá trị `data-state`, vẽ thành 5 nhóm (xét từ trên xuống)
`data-state` là 7 giá trị map 1-1 từ domain `nodeState` (AC-E2-3-9, Ben B3; `open` → `can`, `lock` → `excl`); UI không tự tính. Nhóm vẽ chỉ là class CSS `v-*` (D12: không dùng chữ `ex` / `lock` / `none` để khỏi nhầm với `data-state` và `data-reason`).
| `data-state` | Điều kiện (domain) | Chữ trạng thái trong `aria-label` | Nhóm vẽ (class) | Trên cây | Đáy bảng chi tiết (`talent-reason[data-reason]`, icon đầu) |
|---|---|---|---|---|---|
| `owned` | nút có trong cây của (bé, nghề) | đã mở | `v-owned` | mặt màu nhánh + quầng, ✔ xanh lá, đường sáng, kim cương giá màu nhánh | "✔ Đã mở" (`talent-owned`) |
| `excl` | một nút khác cùng rẽ đã mua | bị khoá | `v-excl` | xám tối + 🚫 | `lock`: 🚫 + icon nút đã chọn + ↺🏘 |
| `level` | cấp < cổng (§7 Mia) | thiếu cấp | `v-gate` | xám tối + huy hiệu vàng 🔒N | `level`: 🔒 N |
| `quest` | đủ cấp, chưa qua `TL-<nghề>-<cấp>` | thiếu thử luyện | `v-gate` | xám tối + huy hiệu vàng 📜N | `quest`: 📜 N 👑 |
| `prev` | thiếu nút trước | thiếu nút trước | `v-dim` | icon mờ 55 % | `prev`: ⛓ + icon nút trước |
| `points` | điểm còn < giá | thiếu điểm | `v-dim` | icon mờ 55 % | `points`: ◆ ✖ hết điểm |
| `can` | đủ cấp + thử thách + nút trước + điểm | mở được | `v-can` | viền đứt sáng màu nhánh, nhấp nháy nhẹ (tắt khi giảm chuyển động) | "◆N Mở" cam; ngoài Làng: `village`: 🏘 ở Làng |
`data-kind` = `major` (nút lớn, hitbox ≥ 56; giá 3 vẽ 62 / 72) / `minor` (nút nhỏ, hitbox ≥ 44), theo `kind` của dữ liệu; chữ "lớn" / "nhỏ" trong `aria-label` theo `data-kind`.

### 5b. Bảng toạ độ từng cây (phần của a, b; gốc = Tâm; y dương là xuống; id theo §7 Mia)
Toạ độ sinh bằng `gen.py` (bố cục thô của Dom → máy nới cho mọi cặp nút cách ≥ 6 px ở cả 3 khổ, đường nối không đi dưới nút khác) và nằm sẵn trong `trees.js`; Dev chép thành một hằng số theo nghề.
| Cây · hình | Nút (x, y) | Điểm rẽ từ Tâm |
|---|---|---|
| Hộ vệ (Sữa) · "Khiên" | loi1.1 (−0,52, −0,30) · loi1.2 (−0,95, −0,40) · loi2.1 (−0,52, +0,30) · loi2.2 (−0,95, +0,40) · he1.f0 (−0,62, −1) · he1.f1 (−0,26, −1) · he2.f0 (+0,26, −1) · he2.f1 (+0,62, −1) · vk1.1 (−0,20, +0,55) · vk1.2 (−0,50, +0,97) · vk2.1 (+0,20, +0,55) · vk2.2 (+0,50, +0,97) · ht1.1 (+0,52, −0,30) · ht1.2 (+0,95, −0,40) · ht2.1 (+0,52, +0,29) · ht2.2 (+0,95, +0,40) | he1 (−0,38, −0,52) · he2 (+0,38, −0,52) |
| Pháp sư · "Vương miện" | loi1.1 (−0,34, +0,03) · loi1.2 (−0,63, +0,30) · loi1.3 (−0,96, +0,01) · loi2.1 (−0,80, −0,78) · he1.f0 (−0,44, −0,86) · he1.f1 (0, −1) · he1.f2 (+0,51, −0,95) · vk1.1 (−0,22, +0,62) · vk1.2 (−0,54, +1) · vk2.1 (+0,22, +0,62) · vk2.2 (+0,55, +1) · ht1.1 (+0,34, −0,16) · ht1.2 (+0,69, −0,34) · ht1.3 (+0,98, −0,75) · ht2.1 (+0,56, +0,32) · ht2.2 (+0,95, +0,45) | he1 (0, −0,48) |
| Xạ thủ · "Quạt tên" | loi1.1 (−0,48, −0,26) · loi1.2 (−0,95, −0,29) · loi2.1 (−0,48, +0,32) · loi2.2 (−0,95, +0,46) · he1.f0 (−0,70, −1) · he1.f1 (−0,16, −1) · he2.f0 (+0,42, −1) · he2.f1 (+0,92, −0,75) · vk1.1 (−0,66, +0,98) · vk2.1 (−0,22, +0,98) · vk3.1 (+0,22, +0,98) · vk4.1 (+0,66, +0,98) · ht1.1 (+0,48, +0,12) · ht1.2 (+0,95, +0,22) | he1 (−0,28, −0,55) · he2 (+0,40, −0,40) |
| Sát Thủ [tạm] · "Dao chéo" | loi1.1 (−0,46, −0,44) · loi1.f0 (−0,69, −1) · loi1.f1 (−0,98, −0,57) · loi2.1 (−0,51, +0,21) · loi2.2 (−0,95, +0,14) · he1.f0 (−0,24, −1) · he1.f1 (+0,19, −1) · vk1.1 (+0,32, −0,41) · vk1.2 (+0,62, −1) · vk2.1 (+0,46, +0,10) · vk2.2 (+0,76, +0,33) · vk2.3 (+1, −0,20) · vk3.1 (+0,59, +1) · ht1.1 (+0,10, +0,98) · ht2.1 (−0,33, +0,65) · ht2.2 (−0,70, +0,98) | he1 (0, −0,50) |
| Người Gọi Thú [tạm] · "Bầy thú" | loi1.1 (−0,42, −0,28) · loi1.2 (−0,66, −0,80) · loi1.3 (−0,97, −0,40) · loi2.1 (−0,22, −1) · he1.f0 (+0,26, −1) · he1.f1 (+0,62, −1) · vk1.1 (+0,50, −0,29) · vk1.2 (+0,95, −0,40) · vk2.1 (+0,50, +0,29) · vk2.2 (+0,95, +0,40) · vk3.1 (+0,22, +0,66) · vk3.f0 (−0,12, +1) · vk3.f1 (+0,54, +1) · ht1.1 (−0,42, +0,30) · ht1.2 (−0,66, +0,80) · ht1.3 (−0,97, +0,45) | he1 (+0,38, −0,52) |
| Dược Sĩ [tạm] · "Bình thuốc" | loi1.1 (−0,33, −0,33) · loi1.2 (−0,61, −0,66) · loi1.f0 (−0,96, −0,80) · loi1.f1 (−0,29, −1) · loi2.1 (−0,80, +0,05) · vk1.1 (+0,34, −0,30) · vk1.2 (+0,62, −0,72) · vk2.1 (+0,47, +0,22) · vk2.2 (+0,95, +0,14) · vk3.1 (+0,20, +1) · ht1.1 (−0,30, +0,58) · ht1.2 (−0,60, +0,98) · ht1.3 (−0,97, +0,69) | N/A: rẽ duy nhất nằm ở cuối Lối Độc Lan (điểm rẽ = nút loi1.2) |

## 6. Ma trận data × UI (đủ 8 trạng thái)
| Màn · khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Tab Trấn Phái cây · Dải điểm | 12 kim cương 4 nhóm + ◆còn | N/A: luôn có `earned` (mặc định 0) | tẩy ở Làng: kim cương đặc thành rỗng, ◆ tăng | N/A: tối đa 12, cố định | `earned` 0: 12 kim cương xám, "◆0" | N/A: đọc đồng bộ từ store | N/A: số từ store, không gọi mạng | N/A: không có quyền riêng |
| Tab Trấn Phái cây · Khung cây | 13–16 nút theo bảng §5b của nghề | nghề chưa có cây hoặc cờ `cls2` tắt: ẩn tab Trấn Phái (AC-TP-19) | tẩy: mọi nút về `can` / `prev` / `points` / `level` / `quest`, đường tắt | N/A: số nút cố định theo cây | chưa mua gì: chỉ Tâm sáng, nút `can` / `prev` / `level` / `quest` | N/A: đọc đồng bộ | dữ liệu cây hỏng: ẩn tab như SPEC-091 | ngoài Làng: vẫn xem được, Mở → 🏘 |
| Bảng chi tiết nút | icon, tên, giá, ≤ 3 dòng, đáy theo trạng thái | chưa chạm nút nào: chọn sẵn nút "mua được" đầu tiên theo thứ tự nhánh, không có thì nút đã mua đầu tiên | nút vừa bị tẩy: đáy đổi sang "◆N Mở" | tên > 2 từ không có (L10); dòng tác dụng dài: cắt "…" một dòng; dòng nhóm nhánh cắt "…" | N/A: mọi nút §7 có ≥ 1 dòng | N/A: lệnh đồng bộ | mua lỗi: `talent-reject` 2 s như D2, nút giữ trạng thái cũ | ngoài Làng: khối lý do 🏘 (`data-reason=village`) |

## 7. Copy / thông báo
| Chỗ | Chữ (≤ 2 từ ngoài tên / tác dụng) | Icon trước |
|---|---|---|
| Nút Mở | "◆N Mở" | ◆ |
| Đã mua | "✔ Đã mở" | ✔ |
| Khoá nhau (`data-reason=lock`) | không chữ | 🚫 + icon nút đã chọn + ↺🏘 |
| Thiếu cấp (`level`) | số cấp | 🔒 |
| Thiếu Thử Luyện (`quest`) | số cấp mốc | 📜 + 👑 |
| Thiếu nút trước (`prev`) | không chữ | ⛓ + icon nút trước |
| Hết điểm (`points`) | "hết điểm" | ◆ ✖ |
| Ngoài Làng (`village`: Mở / tẩy / đổi Lối) | "ở Làng" | 🏘 |
Luật: `talent-reason` (đáy bảng chi tiết) và `talent-reject` (thông báo 2 s) cùng mang `data-reason` và **icon đầu tiên** đúng 1 trong 6 icon 📜 🔒 ◆ ⛓ 🚫 🏘 (AC-E2-3-13); icon sau (👑, ↺🏘, icon nút) chỉ là phụ.
| Nhánh VŨ KHÍ | "khi cầm <vũ khí>" | icon loại vũ khí |
| Nhánh HỖ TRỢ | "mọi vũ khí" | ✦ |
| Tên, tác dụng | theo TRAN-PHAI-ASCENDANCY §7 (Mia), rút gọn cho bé (bỏ tên tham số, giữ số) | icon hành vi |

## 8. DQ mở (mỗi DQ có mặc định đề xuất + người chốt)
| DQ | Câu hỏi | Mặc định đề xuất (TẠM, đã vẽ theo đây) | Ai chốt |
|---|---|---|---|
| DQ-R-1 | ⭐ hay ◆ cho điểm Trấn Phái | Giữ ◆ (PD-501); ⭐ chỉ cho tầng Lối trong dòng tác dụng | Mia (PO-1) |
| DQ-R-3 | Hệ Lửa và hệ Gió chưa có token `el-*` | Giữ #ff6a3d / #6ff0d2 như v1.00 | Harry duyệt thẩm mỹ cùng H-49 |
| DQ-R-4 | Nút VŨ KHÍ khi bé đang cầm loại khác: có dấu riêng trên cây không | Không thêm trạng thái; mặt nút đã là hình vũ khí, dòng đầu "khi cầm <vũ khí>" | Mia (PO-1) |
| DQ-R-6 | Emoji tạm (🔫 súng nước, 🔷 "Nguồn Phép" giống kim cương điểm ◆, Dược Sĩ hầu hết 🧪) không hợp "anh hùng ngầu" và dễ nhầm | Emoji tạm trong mock; icon thật theo B-1 | Dom / Heather (thẻ ICON) |
| DQ-R-7 | Thay v1.00: 6 hình cây do Dom đặt (Khiên, Vương miện, Quạt tên, Dao chéo, Bầy thú, Bình thuốc); TRAN-PHAI §6 chỉ cho sơ đồ nhánh, không cho vị trí | Giữ 6 hình theo §5b; cấu trúc (nhánh, chuỗi, rẽ, giá) đúng 100 % data.py (script §10) | Harry cùng H-49 |
| DQ-R-8 | Màu nghề + màu hệ Ám / Sinh Vật / Độc dược / Y dược của 3 nghề chưa có | Dùng màu [tạm] ở §3; chốt khi nghề có atlas (0.9.4–0.9.6) | Harry / Heather |
| D8–D12 (BA, DEVREADY-093-D2 v1.02 §11) | `data-state`, `data-kind`, icon từ chối, `aria-label`, tên nhóm vẽ | **ĐÃ TRẢ LỜI v1.02: theo AC.** D8 / D12: 7 `data-state`, 5 nhóm vẽ đổi tên `v-*` (§5a); D9: thêm `data-kind` (§5a, §9); D10: 6 icon đầu 📜 🔒 ◆ ⛓ 🚫 🏘 (§5a, §7); D11: `aria-label` theo AC-E2-3-6 / -18 (§5) | Dom (DES-1) |
| DQ-R-9 | 3 nghề chưa có art: Tâm và icon vũ khí | Ô Tâm tạm 🥷 / 🐺 / ⚗️ + "[tạm]"; vũ khí dùng emoji §7; thay khi có atlas | Dom (thẻ nghề mới) |

## 9. Bàn giao
- **E2-3 (`src/ui/talentTab.tsx`, `talentTab.css`, `src/ui/talentModel.ts`):** vẽ cây **từ dữ liệu**: `talentModel` trả nút với `branch`, `type` (L / F / V / H), `weapon`, `cost`, `lvl`, `req`, `excludes`, `state` (§5a, từ domain); UI đặt nút theo hằng số toạ độ của nghề (§5b, chép từ `trees.js`), vẽ đường + vạch rẽ bằng 1 `<svg>` phủ khung. Thẻ chi tiết + hiệu ứng mở + `talent-reject` giữ từ D2.
- **Icon:** VŨ KHÍ dùng khung `atk_<vũ khí>` có sẵn trong atlas `icons_skills` (8 loại của 3 nghề có sẵn); DÒNG dùng `public/icons/talent/<laneId>_t2|t3.svg`.
- **testid giữ / đổi:** giữ `talent-points`, `talent-reset`, `talent-buy`, `talent-reason`, `talent-reject`, `talent-unlock-fx`, `talent-power-delta`, `talent-node-<id>`, `talent-detail`, `talent-node-name`, `talent-fx`, `talent-owned`; giữ `talent-ring` (khớp DEVREADY-093-D2 v1.01 của Celine; nay là khung cây, thêm `data-class`); id nút theo §7 Mia (`loi1.1`, `he1.f0`, `vk2.2`…); thêm `data-cost`, `data-type`, **`data-kind`** (`major` / `minor`, D9); `data-state` = 7 giá trị §5a (D8, D12); `talent-reason` và `talent-reject` có `data-reason` ∈ `quest` / `level` / `points` / `prev` / `lock` / `village` + icon đầu §7 (D10); `aria-label` nút và `talent-points` theo AC-E2-3-6 / -18 (D11).
- **Giảm chuyển động:** `@media (prefers-reduced-motion: reduce)` tắt nhấp nháy `can`.
- Không thêm hành vi nào ngoài chạm nút / Mở / ↺ (cấm kéo, phóng, cuộn).

## 10. Bảng đo (máy: `/Users/harry/.claude/jobs/51cfd598/tmp/d465work/shoot.mjs` + `check_data.py`, Playwright Chromium, 30/12)
Đo trên mock: `scrollHeight − innerHeight`, `scrollWidth − innerWidth`, mọi button < 44 px, button ra ngoài màn (trừ `--sa-*`), **chồng vùng chạm** giữa mọi nút + Tâm, 🚫 đè nút, nút / huy hiệu / giá ra ngoài khung cây, khung tràn, tên bị cắt.
| Màn | Khổ | Cuộn dọc | Nút < 44 | Ngoài màn / tràn | Cỡ nhỏ nhất đo được (px) |
|---|---|---|---|---|---|
| 6 cây build 8 điểm + Hộ vệ 12 điểm | 932×430 | 0 | 0 | 0 / 0 (chồng 0) | nhỏ 48 · lớn 64 · giá 3 72 · Mở 48 · khe hở nhỏ nhất 21 |
| 6 cây build 8 + 6 cây cấp 25 + 6 bảng chi tiết | 667×375 | 0 | 0 | 0 / 0 (chồng 0) | nhỏ 44 · lớn 56 · giá 3 62 · Mở 48 · khe 8 |
| 6 cây build 8 + Hộ vệ cấp 25 | 812×375 sa | 0 | 0 | 0 / 0 (chồng 0) | nhỏ 44 · lớn 56 · giá 3 62 · Mở 48 · khe 5 |
| v1.02: 6 cây cấp 25 chưa qua Thử Luyện 20 (`tl=10`) + 9 bảng chi tiết (thêm `quest`, `points`, `village`) | 932×430 · 667×375 | 0 | 0 | 0 / 0 (chồng 0) | như trên |
Tổng 42 lần đo (v1.02, `/Users/harry/.claude/jobs/51cfd598/tmp/d479work/shoot.mjs`): cuộn 0, nút < 44 = 0, ngoài màn 0, chồng nút 0, 🚫 đè nút 0, khung tràn 0, tên cắt 0; giảm chuyển động `animationName = none`.

**So mock với AC E2-3 (`d479work/check_ac.py`, đọc DEVREADY-093-D2 v1.02 §1.2, AC-E2-3-5, -6, -9, -13, -18; 42 lần đo, 647 nút): lệch 0.**
| Kiểm | Kết quả |
|---|---|
| testid của mock ⊆ §1.2 (+ `talent-reason`, `book-sub-talent`) | 0 lạ |
| `data-state` ∈ 7 giá trị AC-E2-3-9, đủ cả 7 trên mock | 7 / 7 |
| `data-kind` ∈ `major` / `minor`; major ≥ 56, minor ≥ 44 | 0 lệch |
| `aria-label` nút = "<tên> · <lớn/nhỏ> · <trạng thái> · giá <n>", lớn/nhỏ khớp `data-kind`, giá khớp `data-cost`, chữ trạng thái 1-1 | 0 lệch |
| `talent-points` aria = "Điểm Trấn Phái: đã dùng X trên N, còn Y điểm mở được" | 0 lệch |
| `data-reason` → icon đầu = AC-E2-3-13, đủ 6 | 6 / 6 |
| nhóm vẽ là `v-owned` / `v-excl` / `v-gate` / `v-dim` / `v-can`, không trùng `data-state` / `ex` / `lock` / `none` | 0 lệch |

**So dữ liệu (`check_data.py`, 42 lần đo × mọi nút, lỗi 0):**
| Cây | Nút data.py / mock / §3 | Tổng mọi nút data / mock | Mở hết (rẽ = 1 nút) data / §3 | Nhánh VŨ KHÍ có icon vũ khí | Nút HỖ TRỢ có dấu ✦ | Lệch id · giá · loại · cổng |
|---|---|---|---|---|---|---|
| Hộ vệ (Sữa) | 16 / 16 / 16 | 28 / 28 | 24 / 24 | 4 / 4 | 4 / 4 | 0 |
| Pháp sư | 16 / 16 / 16 | 26 / 26 | 22 / 22 | 4 / 4 | 5 / 5 | 0 |
| Xạ thủ | 14 / 14 / 14 | 26 / 26 | 22 / 22 | 4 / 4 | 2 / 2 | 0 |
| Sát Thủ | 16 / 16 / 16 | 27 / 27 | 23 / 23 | N/A: vũ khí [tạm] dùng emoji | 3 / 3 | 0 |
| Người Gọi Thú | 16 / 16 / 16 | 27 / 27 | 23 / 23 | N/A: vũ khí [tạm] dùng emoji | 3 / 3 | 0 |
| Dược Sĩ | 13 / 13 / 13 | 25 / 25 | 23 / 23 | N/A: vũ khí [tạm] dùng emoji | 3 / 3 | 0 |

## 11. Trạng thái và ảnh
| Ảnh | Màn · trạng thái |
|---|---|
| `sheet-6-cay.png` | ảnh ghép 6 cây ở 932, mỗi cây build mẫu 1 ở 8 điểm |
| `p932-guardian-b8.png` · `p932-mage-b8.png` · `p932-ranger-b8.png` | 3 nghề có sẵn, build Hai Lối / Sét Xa Chuỗi / Hai Lối, 8 / 12 (cấp 30) |
| `p932-assassin-b8.png` · `p932-beastmaster-b8.png` · `p932-alchemist-b8.png` | 3 nghề chưa có [tạm], build Bóng Đông / Đàn Sói / Độc Lan, 8 / 12 |
| `p932-guardian-b12.png` | Hộ vệ build Hai Lối ở 12 điểm (cấp 40): thêm Da Dày, Chân Nhẹ, Hồi Sức |
| `p667-guardian-grow.png` · `p812-guardian-grow.png` | Hộ vệ cấp 25, 5 điểm kiếm / 3 đã dùng (Lao Cứu + Nổ Sớm): đủ 5 nhóm vẽ; chọn Búa Nặng "◆1 Mở" |
| `p667-detail-states.png` | bảng chi tiết 9 kiểu (v1.02, nhãn = `data-state`): `can` (Búa Nặng, VŨ KHÍ) · `owned` (Lao Cứu) · `excl` 🚫 (Neo Bạn) · `level` 🔒 (Nổ Rộng, giá 3) · `quest` 📜 (Nảy Xa, `tl=10`) · `prev` ⛓ (Nảy Xa) · `points` ◆ (Lao Cứu, 8/8) · `village` 🏘 (Búa Nặng, `out=1`) · HỖ TRỢ chung (Chân Nhẹ) |
| Trạng thái nhấn / focus | không chụp riêng: như SPEC-093-D1 (`motion/press`, viền đứt tay cầm) |

## 12. Căn cứ quyết định
- **Đã đọc:** TRAN-PHAI-ASCENDANCY v1.07 §3, §4, §6, §7, §8, §9–§12; data.py (Mia); spec v1.00 + mock cũ; `classes.json`, `public/icons/talent/*`, atlas `icons_skills@2x` (8 khung `atk_*`), `icons_portraits@2x` trên `origin/release/0.9.3`.
- **Phương án bố cục:** (a) giữ vòng 8 nan chung — bị loại (H-49: mỗi cây khác nhau; cây 6 / 7 / 9 nhánh không vào 8 nan); (b) thuật toán toả đều theo góc — ở 812 chuỗi 2–3 nút đi dọc không vừa (cao khung chỉ ~250 px); (c) **chọn:** mỗi cây một bảng toạ độ do Designer đặt theo ý nghĩa nghề, máy nới chồng và kiểm cả 3 khổ → hình khác nhau thật, Dev chỉ chép hằng số.
- **Ý hình:** Hộ vệ "Khiên" (cân đối 4 vùng, giữ v1.00 vì cấu trúc v1.06 giữ nguyên); Pháp sư "Vương miện" (rẽ 3 thành vương miện, Lối Sét zíc zắc); Xạ thủ "Quạt tên" (4 vũ khí xoè dưới như bó tên); Sát Thủ "Dao chéo" (nhánh đi chéo, rẽ ở cuối Lối Bóng); Người Gọi Thú "Bầy thú" (Lối Sói 3 nút vòng cung, Chim bay đỉnh, Roi rẽ dưới); Dược Sĩ "Bình thuốc" (cây hẹp, Lối Độc Lan dài rẽ ở đỉnh, HỖ TRỢ 3 nút vòng đáy).
- **Phong cách:** viền kim loại tối, quầng neon theo hệ, chân dung anh hùng thật, icon vũ khí thật — không dễ thương; chỉ học cấu trúc Ascendancy, không chép hình / tên / màu PoE. Đồng bộ skin · icon · hiệu ứng · hệ (luật 28/12): màu nút = hệ của nhánh, VŨ KHÍ = màu nghề + icon vũ khí như HUD đòn J.
- **Giả định:** icon ngoài DÒNG / VŨ KHÍ có sẵn là emoji tạm; chữ tác dụng rút gọn tự động từ §7 (số không đổi). **Độ tin cậy:** cao với cấu trúc, cỡ, đo, trạng thái; trung bình với 6 hình (chờ Harry) và màu [tạm].
- **Cần Harry duyệt thẩm mỹ (cùng H-49):** `sheet-6-cay.png`. Không chặn Dev: mặc định làm theo ảnh.

### Đề xuất backlog (ngoài phạm vi spec, không làm trong thẻ này)
- **B-1** Icon thật cho nút không phải DÒNG / VŨ KHÍ (chiêu phụ, HỖ TRỢ) cùng hệ với hiệu ứng — thẻ ICON cho Dom / Heather.
- **B-2** Tâm đổi chân dung theo giới tính bé (đã có `<class>_female` trong atlas).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2026-12-30 | khớp DEVREADY-093-D2 v1.02 (Celine 3655f714) §11: D9 thêm `data-kind` major / minor (§5, §5a, §9); D10 6 icon từ chối 📜 🔒 ◆ ⛓ 🚫 🏘, mỗi `data-reason` một icon đầu (§5a, §7; ⬅ → ⛓, 🔒 + 👑 tách thành 🔒 và 📜 + 👑, thêm 🏘); D11 `aria-label` nút + `talent-points` theo AC-E2-3-6 / -18 (§5); D8 / D12 5 trạng thái → 7 `data-state` + 5 nhóm vẽ `v-owned` / `v-excl` / `v-gate` / `v-dim` / `v-can` (§5a, §6). Mock: cùng đổi + tham số `tl`, `out`; ảnh `p667-detail-states` 9 kiểu; đo 42 lần 0 lỗi; `check_ac.py` 0 lệch. Không đổi bố cục, số nút, giá | (Designer) Dom (DES-1), K-251230-479 |
| v1.01 | 2026-12-30 | theo H-49 + TRAN-PHAI v1.07: thay vòng 8 nan chung bằng **6 cây, 6 hình** (Khiên, Vương miện, Quạt tên, Dao chéo, Bầy thú, Bình thuốc), mỗi cây một bảng toạ độ; giá 1 / 2 / 3 kim cương trên nút, nút giá 3 to + vành vàng; rẽ 2 / 3 nút từ Tâm hoặc cuối chuỗi, vạch đỏ đứt + 🚫; mặt nút VŨ KHÍ = icon loại vũ khí, dấu ✦ HỖ TRỢ chung; dải ◆ n / 12 theo mốc 10 / 20 / 30 / 40; 3 nghề chưa có art dùng Tâm "[tạm]"; mock sinh từ data.py; 10 ảnh; đo 33 lần 3 khổ 0 lỗi; so data.py 0 lệch; DQ-R-2 / R-5 bỏ (không còn 8 nan), thêm DQ-R-7..9 | (Designer) Dom (DES-1), K-251230-465 |
| v1.00 | 2026-12-30 | tạo: vòng Ascendancy 16 nút / 8 nan / 4 vùng, 5 trạng thái nút, bảng chi tiết, toạ độ, token, testid, 6 DQ; 7 ảnh (3 nghề 932, Hộ vệ 667 / 812, bảng chi tiết, ảnh ghép), đo máy 0 cuộn / 0 nút < 44 / 0 chồng / 0 tràn | (Designer) Dom (DES-1), K-251230-454 |
