Phiên bản: v1.00 · 2026-12-30

# Design spec — Trấn Phái vòng kiểu Ascendancy: Tâm giữa, 8 nan, 16 nút, bé chọn 8 điểm (thay tab 4 hướng của SPEC-093-D2)
Mẫu: mẫu design_spec v1.01 (giữ dòng này; `scripts/check_design_spec.py` dựa vào đây để kiểm)
Thẻ K-251230-454 · (Designer) Dom (DES-1) · chờ Harry duyệt cùng H-49 · cho Dev FE slot E2-3 (giao diện) theo `TRAN-PHAI-ASCENDANCY.md` v1.04 §8.
Mục tiêu / Nguồn (ngày) / Xong khi / Ngoài phạm vi: khung vòng + 5 trạng thái nút + bảng chi tiết + token + testid cho cây Trấn Phái mới / `TRAN-PHAI-ASCENDANCY.md` v1.04 (Mia, b7157960, 30/12) §1, §4, §6, §7, §9 (AC-TP-1/2/4/10/15), §10 · `PO-DECISIONS.md` v1.52 (PD-590..595) · `SPEC-093-D2.md` v1.00 (khuôn, token, testid) · `classes.json` + `engines.json` + `talentTab.css` + `public/icons/talent/*.svg` + `icons_portraits@2x` của `origin/release/0.9.3` (30/12) / spec này v1.00 + 7 ảnh mock + `mockup.html`, đo máy 0 cuộn / 0 nút < 44 / 0 chồng / 0 tràn / `src/`, AC, số liệu nút (theo Mia), cấu trúc cây.
**Khi lệch nhau:** TRAN-PHAI-ASCENDANCY + PO-DECISIONS thắng spec này về luật, số, tên; spec này thắng ảnh mock về hình và bố cục. Phần SPEC-093-D2 về tab Trấn Phái 4 hướng (§5 hàng "Tab Trấn Phái", ảnh `tab-loi`, `tab-phu-lock`) **bị thay bởi spec này**; các màn khác của D2 giữ nguyên.

Ảnh (trong repo): `Docs/design/tran-phai-ring/`. Mock tĩnh `mockup.html?c=guardian|mage|ranger&st=build|grow&sel=<id nút>&sa=1` (token thật của `styles.css` / `talentTab.css`, icon Lối thật, chân dung thật từ atlas `icons_portraits@2x`; không chạy game). Góc trái dưới mỗi ảnh có nhãn "MOCK K-454". Icon nút ngoài DÒNG là emoji tạm theo cột Icon của Mia §7 (Đề xuất backlog B-1).

## 0. Khổ màn (một bố cục chung, đổi cỡ theo khổ)
| Khổ | Máy mẫu | Đổi gì theo khổ | Vùng an toàn giả lập trong ảnh |
|---|---|---|---|
| 667×375 | iPhone SE / 8 ngang | nút lớn 56 px, nút nhỏ 44 px, Tâm 60 px; bảng chi tiết rộng `clamp(196px, 31vw, 280px)` | 0 |
| 932×430 | iPhone 14 Pro Max ngang | cao ≥ 420 px: nút lớn 64, nút nhỏ 48, Tâm 68 | 0 |
| 812×375 | iPhone X / 11 Pro ngang | như 667, mọi khung tôn trọng `--sa-l/r/b` | `--sa-l` = `--sa-r` = 44 px, `--sa-b` = 21 px |
| 1920×1080 | PC | phóng theo `--ui-z` như hiện có (DR-05, ngoài phạm vi); không chụp riêng | 0 |

Vị trí nút tính theo **phần của khung vòng** (a = nửa rộng, b = nửa cao, trừ nửa nút lớn + 6 px; a ≤ 2b), nên một bảng toạ độ dùng cho mọi khổ — **không kéo, không phóng, cả cây luôn nằm trong khung**.

## 1. Yêu cầu → màn (mọi yêu cầu / luật hành vi có chỗ hiện ra)
| Yêu cầu (BR / REQ + tên ngắn) | Màn | Ghi chú |
|---|---|---|
| PD-590 / L1 vòng tròn, Tâm giữa, 8 hướng, 16 nút (10 lớn + 6 nhỏ) | Tab Trấn Phái vòng | §5 bảng toạ độ; ảnh `p932-*-build` |
| AC-TP-10 không cuộn ở 667 / 932; nút lớn ≥ 56, nhỏ ≥ 44; tôn trọng `--sa-*` | Tab Trấn Phái vòng | bảng đo §10 |
| L2 giá nhỏ 1 / lớn thẳng 1 / lớn rẽ 2 | Tab Trấn Phái vòng | kim cương giá dưới chân nút; giá ◆N ở bảng chi tiết |
| L6 / PD-595 2 hướng HỆ CHIÊU rẽ đôi khoá nhau | Tab Trấn Phái vòng | nhánh chữ Y từ Tâm + 🚫 giữa hai nút; nút bị khoá có 🚫 |
| L3 / PD-559 điểm 8 = 4 mốc × 2, còn / 8 | Tab Trấn Phái vòng | dải điểm `talent-points` |
| L4 cổng cấp + Thử Luyện | Bảng chi tiết nút | huy hiệu 🔒N trên nút; khối lý do 🔒 N 👑 |
| Tên ≤ 2 từ, tác dụng ≤ 3 dòng, giá, nút Mở khi chạm nút | Bảng chi tiết nút | ảnh `p667-detail-states` |
| L9 tẩy chỉ ở Làng | Tab Trấn Phái vòng | nút ↺ như hiện có (SPEC-091) |
| Giảm chuyển động | Tab Trấn Phái vòng | nút "mua được" không nhấp nháy (đo `animationName = none`) |

## 2. Luồng (mỗi việc chính một dòng)
| Luồng (ai, muốn gì) | Các bước (màn → thao tác → thấy gì) | Nhánh lỗi / quay lại (hỏng ở đâu, còn giữ gì, đi tiếp thế nào) |
|---|---|---|
| Bé xem cây và mở nút | Balo → 📖 Sách → tab Trấn Phái → thấy cả vòng → chạm nút → bảng chi tiết bên phải: icon, tên, giá ◆N, ≤ 3 dòng tác dụng → chạm "◆N Mở" → nút sáng màu hướng, đường từ Tâm sáng tới nút, ✔ | không mua được: thay nút Mở bằng khối lý do (§5a) + `talent-reject` 2 s như D2; không ở Làng → 🏘; dữ liệu cây hỏng → ẩn tab như hiện có |
| Bé chọn 1 trong 2 chiêu phụ (hướng rẽ) | chạm 1 trong 2 nút lớn trên cùng → Mở (◆2) → nút kia xám + 🚫 | muốn đổi: chạm nút 🚫 thấy "🚫 + icon nút kia + ↺🏘"; tẩy ở Làng gỡ khoá |
| Bé xem nút chưa tới cấp | chạm nút có 🔒30 → khối lý do "🔒 30 👑" | lên cấp + qua Thử Luyện → nút thành "mua được"; không đổi gì khác |
| Bé đã tiêu hết 8 điểm | dải điểm 8 kim cương đặc, "◆0"; nút chưa mua mờ | chạm nút mờ → khối lý do "◆ ✖"; tẩy ở Làng để chọn lại |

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
| `color/wire` | #3a3f6e | SPEC-093-D2 (đường chưa sáng) |
| `color/class` | Hộ vệ #2F6BFF · Pháp sư #6A3DE8 · Xạ thủ #2E8B57 | `classes.json` `color` (nền quầng vòng, vòng Tâm) |
| `color/class-hi` | #7fa6ff · #a98bff · #5fd892 | mới: bản sáng của `color/class` cho viền / đường / kim cương điểm / hướng VŨ KHÍ |
| `color/el` DÒNG + HỆ CHIÊU | kim #2de2ff · sét #b266ff · thực vật #9bff3c · thổ #d9a441 | `talentTab.css` `.el-*`; thổ từ SPEC-093-D2 DQ-D2-7 |
| `color/el-lua` | #ff6a3d / #ffc2a8 | mới (Lối Phép + hệ Lửa của Pháp sư); DQ-R-3 |
| `color/el-gio` | #6ff0d2 / #d2fff4 | mới (hệ Gió của Xạ thủ); DQ-R-3 |
| `color/el-ht` | #ffd23f / #fff0b0 | `styles.css` `--gold` (hướng HỖ TRỢ) |
| `size/touch` | 44 px | luật dự án |
| `size/node-big` | 56 px · 64 px (cao ≥ 420) | ≥ 56 (AC-TP-10) |
| `size/node-small` | 44 px · 48 px (cao ≥ 420); mặt nút 78 % | ≥ 44 (AC-TP-10) |
| `size/core` | 60 px · 68 px | mới (Tâm, không bấm) |
| `size/detail` | rộng `clamp(196px, 31vw, 280px)` | SPEC-093-D2 |
| `size/buy` | cao 48 px | SPEC-093-D2 |
| `font/title` | Baloo 2 800 | `--font-title` |
| `font/body` | Be Vietnam Pro | `--font` |
| `motion/can` | viền đứt "mua được" sáng lên / tắt 1,6 s | mới; giảm chuyển động: tắt |
| `motion/unlock` | như SPEC-093-D2 (vầng sáng + 2 ✨ 600 ms, "▲ ⚔ +N") | giữ |

## 4. Cặp màu chữ / nền (máy tính tương phản AA)
| Cặp | Chữ / icon | Nền | Cỡ (thường / lớn / icon) |
|---|---|---|---|
| Tên nút ở bảng chi tiết | #f4f1e8 | #171a3a | lớn |
| Dòng tác dụng | #f4f1e8 | #0f1230 | thường |
| Dòng tác dụng mờ (khoá) | #c9c6e0 | #0f1230 | thường |
| Giá ◆N | #ffffff | #171a3a | lớn |
| Nút Mở | #2a1200 | #ff7a1a | lớn |
| Đã mở | #9bff3c | #16301f | lớn |
| Khối lý do | #c9c6e0 | #171a3a | lớn |
| Điểm còn ◆N | #ffffff | #1c2045 | lớn |
| Huy hiệu cấp 🔒N | #ffd23f | #0e1030 | thường |

## 5. Màn → component → token → hành vi → trạng thái
| Màn (frame + node ID) | Component | Token | Hành vi (trigger → kết quả) | Trạng thái (8 trạng thái data × UI) | Role / accessible name (cho selector test) | Nguồn / lý do |
|---|---|---|---|---|---|---|
| Tab Trấn Phái vòng (`p932-*-build`, `p667-guardian-grow`, `p812-guardian-grow`) | Hàng đầu (cao 46): tab con 📖 / 🏯 như hiện có; dải điểm 8 kim cương (đã dùng: đặc màu `class-hi` · còn tiêu được: rỗng trắng · chưa kiếm: xám, sau khe) + "◆<còn>" to + "/8" nhỏ; ↺ Tẩy bên phải (chỉ ở Làng) | `color/class-hi`, `size/touch` | không có hành vi trên dải; ↺ như SPEC-091 | §6 hàng "Dải điểm" | `talent-points` aria "Điểm Trấn Phái còn N trên 8"; `talent-reset` | PD-559, PD-501 (◆), D2 |
| Tab Trấn Phái vòng | Khung vòng (bên trái, cao hết phần còn lại): nền quầng màu nghề, 2 elip rune mờ (lớp nút nhỏ, lớp nút lớn), **Tâm** = chân dung nghề trong vòng `class-hi` (không bấm). 8 nan theo 4 vùng: **HỆ CHIÊU trên** (HC1 trái, HC2 phải), **HỖ TRỢ phải** (HT1 trên, HT2 dưới), **VŨ KHÍ dưới** (VK1 trái, VK2 phải), **DÒNG trái** (D1 trên, D2 dưới). Hướng thẳng: Tâm → nút nhỏ (vòng trong) → nút lớn (vòng ngoài). Hướng rẽ: Tâm → điểm rẽ → 2 nút lớn cạnh nhau, 🚫 nhỏ giữa hai nút | `color/class`, `color/el*`, `color/wire`, `size/node-*`, `size/core` | chạm nút → chọn (viền trắng 3 px), bảng chi tiết đổi; không kéo / phóng / cuộn | 5 trạng thái nút §5a; §6 | button `talent-node-<id>` aria "<tên>, <giá> điểm", `data-state` = owned / can / none / lock / ex; khung `talent-ring` | PD-590, TRAN-PHAI §6 (vùng cùng loại cạnh nhau) |
| Tab Trấn Phái vòng | Nút lớn: tròn, viền kim loại 4 px + vòng ngoài mờ, icon chính giữa (DÒNG = `<laneId>_t3.svg`; khác = emoji tạm), icon hành vi nhỏ góc phải dưới, kim cương giá dưới chân (ẩn khi đã mua), huy hiệu góc phải trên (✔ / 🚫 / 🔒N). Nút nhỏ: vùng chạm 44/48, mặt 78 %, icon DÒNG = `<laneId>_t2.svg`, không có icon phụ | `size/node-big`, `size/node-small` | như trên | §5a | như trên | AC-TP-10; ART-SYNC (icon Lối thật) |
| Tab Trấn Phái vòng | Đường nối: chưa mua `color/wire` 4 px; đã mua: màu hướng 5 px + quầng sáng; điểm rẽ chấm tròn 5 px sáng khi 1 trong 2 nút đã mua | `color/el*`, `color/wire` | mua nút → đoạn từ nút trước tới nút sáng | §6 | trang trí, `aria-hidden` | "đường sáng khi đã mua" (brief) |
| Bảng chi tiết nút (`p667-detail-states`) | Cột phải: đầu (icon 44 trong viền màu hướng, tên ≤ 2 từ, dòng nhỏ "icon hướng + tên hướng [· chọn 1]", giá ◆N hoặc ✔ bên phải); ≤ 3 dòng tác dụng (icon + chữ ngắn, theo §7 Mia); đáy cao 48: "◆N Mở" **hoặc** "✔ Đã mở" **hoặc** khối lý do viền đứt | `size/detail`, `size/buy`, `color/primary`, `color/ok` | chạm Mở → `talent.buy`; thành công → hiệu ứng mở D2 (`talent-unlock-fx`, `talent-power-delta`) | §5a, §6 | `talent-detail`, `talent-node-name`, `talent-fx`, `talent-buy` aria "Mở <tên>, N điểm", `talent-owned`, `talent-reason` | SPEC-093-D2 §5 (giữ cột phải: ngang dư, cao khan) |

### 5a. Trạng thái nút (5 trạng thái, thứ tự xét từ trên xuống)
| Trạng thái (`data-state`) | Điều kiện (domain `nodeState`, UI không tự tính) | Trên vòng | Đáy bảng chi tiết |
|---|---|---|---|
| Đã mua `owned` | nút có trong cây của (bé, nghề) | mặt màu hướng + quầng, ✔ xanh lá, đường sáng, ẩn giá | "✔ Đã mở" |
| Khoá nhau `ex` | nút kia của cặp rẽ đã mua | xám tối + 🚫 | 🚫 + icon nút kia + ↺🏘 |
| Thiếu cấp / thử thách `lock` | cấp < cổng hoặc chưa qua `TL-<nghề>-<cấp>` | xám tối + huy hiệu vàng 🔒N | 🔒 N 👑 |
| Chưa mua `none` | thiếu nút trước, hoặc điểm còn < giá | icon mờ 55 %, viền thường | ⬅ + icon nút trước (thiếu nút) / ◆ ✖ hết điểm |
| Mua được `can` | đủ cấp + thử thách + nút trước + điểm | viền đứt sáng màu hướng, nhấp nháy nhẹ (tắt khi giảm chuyển động) | "◆N Mở" cam |

### 5b. Bảng toạ độ (phần của a, b; gốc = Tâm; y dương là xuống)
| Hướng | Nút nhỏ | Nút lớn | Ghi chú |
|---|---|---|---|
| D1 · DÒNG 1 | (−0,52, −0,30) | (−0,95, −0,34) | |
| D2 · DÒNG 2 | (−0,52, +0,30) | (−0,95, +0,34) | |
| HT1 · HỖ TRỢ 1 | (+0,52, −0,30) | (+0,95, −0,34) | |
| HT2 · HỖ TRỢ 2 | (+0,52, +0,30) | (+0,95, +0,34) | |
| VK1 · VŨ KHÍ 1 | (−0,20, +0,55) | (−0,50, +0,95) | |
| VK2 · VŨ KHÍ 2 | (+0,20, +0,55) | (+0,50, +0,95) | |
| HC1 · HỆ CHIÊU 1 (rẽ) | điểm rẽ (−0,38, −0,52) | a (−0,62, −1) · b (−0,26, −1) | 🚫 ở giữa a và b |
| HC2 · HỆ CHIÊU 2 (rẽ) | điểm rẽ (+0,38, −0,52) | a (+0,26, −1) · b (+0,62, −1) | 🚫 ở giữa a và b |

## 6. Ma trận data × UI (đủ 8 trạng thái)
| Màn · khối | Có data | Vắng | Xoá sau khi có | Quá dài | Rỗng | Đang tải | Lỗi tải | Không quyền |
|---|---|---|---|---|---|---|---|---|
| Tab Trấn Phái vòng · Dải điểm | 8 kim cương + ◆còn | N/A: luôn có `earned` (mặc định 0) | tẩy ở Làng: kim cương đặc thành rỗng, ◆ tăng | N/A: tối đa 8, cố định | `earned` 0: 8 kim cương xám, "◆0" | N/A: đọc đồng bộ từ store | N/A: số từ store, không gọi mạng | N/A: không có quyền riêng |
| Tab Trấn Phái vòng · Khung vòng | 16 nút theo trạng thái §5a | nghề không có cây (dữ liệu thiếu): ẩn tab Trấn Phái như SPEC-091 | tẩy: mọi nút về `can` / `none` / `lock`, đường tắt | N/A: luôn 16 nút, toạ độ cố định | chưa mua gì: chỉ Tâm sáng, các nút `can` / `lock` | N/A: đọc đồng bộ | dữ liệu cây hỏng: ẩn tab như SPEC-091 | ngoài Làng: vẫn xem được, Mở → 🏘 |
| Bảng chi tiết nút | icon, tên, giá, ≤ 3 dòng, đáy theo trạng thái | chưa chạm nút nào: chọn sẵn nút "mua được" đầu tiên theo thứ tự hướng, nếu không có thì nút đã mua đầu tiên | nút vừa bị tẩy: đáy đổi sang "◆N Mở" | tên > 2 từ không có (L10); dòng tác dụng dài: cắt "…" một dòng; dòng nhóm hướng cắt "…" | nút không có dòng tác dụng: N/A: mọi nút §7 có ≥ 1 dòng | N/A: lệnh đồng bộ | mua lỗi: `talent-reject` 2 s như D2, nút giữ trạng thái cũ | ngoài Làng: khối lý do 🏘 |

## 7. Copy / thông báo
| Chỗ | Chữ (≤ 2 từ ngoài tên / tác dụng) | Icon trước |
|---|---|---|
| Nút Mở | "◆N Mở" | ◆ |
| Đã mua | "✔ Đã mở" | ✔ |
| Khoá nhau | không chữ | 🚫 + icon nút kia + ↺🏘 |
| Thiếu cấp | số cấp | 🔒 + 👑 |
| Thiếu nút trước | không chữ | ⬅ + icon nút trước |
| Hết điểm | "hết điểm" | ◆ ✖ |
| Tên, tác dụng | theo TRAN-PHAI-ASCENDANCY §7 (Mia), chữ tác dụng rút gọn cho bé: số lấy từ cột hiệu ứng | icon hành vi |

## 8. DQ mở (mỗi DQ có mặc định đề xuất + người chốt)
| DQ | Câu hỏi | Mặc định đề xuất (TẠM, đã vẽ theo đây) | Ai chốt |
|---|---|---|---|
| DQ-R-1 | Brief ghi "dải điểm ⭐ còn/8", nhưng ⭐ đang là sao thuần thục và điểm Trấn Phái là ◆ (PD-501, DQ-D2-1) | Giữ ◆ ("◆1 /8"); ⭐ chỉ dùng cho tầng Lối trong dòng tác dụng | Mia (PO-1) |
| DQ-R-2 | TRAN-PHAI §6 ghi thứ tự vòng HC1 → HT1 → HT2 → HC2 → VK2 → VK1 → D2 → D1 (HC2 ở dưới phải) nhưng cũng ghi "HỆ CHIÊU ở trên" | Vẽ 4 vùng đúng ý "cùng loại cạnh nhau": HC1 + HC2 trên, HT phải, VK dưới, DÒNG trái; 8 nan vẫn đủ, chỉ đổi chỗ HC2 (không đổi cấu trúc) | Mia (PO-1) |
| DQ-R-3 | Hệ Lửa (Lối Phép + hướng rẽ Pháp sư) và hệ Gió (Xạ thủ) chưa có token `el-*` | Thêm `.el-lua` #ff6a3d / #ffc2a8 và `.el-gio` #6ff0d2 / #d2fff4; Băng-Nước dùng `el-kim` như D2 | Harry duyệt thẩm mỹ cùng H-49 |
| DQ-R-4 | Nút VŨ KHÍ khi bé đang cầm loại khác (PD-593): có cần dấu riêng trên vòng không | Không thêm trạng thái; dòng tác dụng đầu tiên luôn là "khi cầm <vũ khí>" | Mia (PO-1) |
| DQ-R-5 | Ở 932 Pháp sư, hướng VŨ KHÍ (màu nghề tím) gần màu Lối Sét (tím) | Giữ (vùng khác nhau: trái vs dưới); nếu Harry thấy rối thì VŨ KHÍ dùng trắng thép #dde6f5 | Harry cùng H-49 |
| DQ-R-6 | Emoji 🔫 (Apple vẽ súng nước đồ chơi) không hợp "anh hùng ngầu" | Emoji tạm trong mock; icon thật theo B-1 | Dom / Heather (thẻ ICON) |

## 9. Bàn giao
- **E2-3 (`src/ui/talentTab.tsx`, `talentTab.css`, `src/ui/talentModel.ts`):** thay khối 4 tab hướng + cây (SPEC-093-D2) bằng `talent-ring`: `talentModel` trả 16 nút với `dir` (D1…HC2, từ `talents.json` `dir` mới của E2-1), `part` (s / b / a), `state` (§5a, từ domain), `cost`, `lvl`; UI đặt nút theo bảng §5b (một hằng số), vẽ đường bằng 1 `<svg>` phủ khung. Thẻ chi tiết + hiệu ứng mở + `talent-reject` giữ từ D2.
- **testid giữ / đổi:** giữ `talent-points`, `talent-reset`, `talent-buy`, `talent-reason`, `talent-reject`, `talent-unlock-fx`, `talent-power-delta`; **mới** `talent-ring`, `talent-node-<id>` (id theo §7 Mia, ví dụ `talent-node-vk_bua.s`), `talent-detail`, `talent-node-name`, `talent-fx`, `talent-owned`; **bỏ** `talent-tab[data-branch]` của D2 (không còn tab hướng) — Celine / Kane cập nhật AC-093-4b-7 theo TRAN-PHAI §8.
- **Giảm chuyển động:** `@media (prefers-reduced-motion: reduce)` tắt nhấp nháy `can`; hiệu ứng mở theo D2.
- Không thêm hành vi nào ngoài chạm nút / Mở / ↺ (cấm kéo, phóng, cuộn).

## 10. Bảng đo (máy: `/Users/harry/.claude/jobs/51cfd598/tmp/d454work/shoot.mjs`, Playwright Chromium, 30/12)
Đo trên mock: `scrollHeight − innerHeight`, `scrollWidth − innerWidth`, mọi button < 44 px, button ra ngoài màn (trừ `--sa-*`), **chồng vùng chạm** giữa 16 nút + Tâm (khoảng cách tâm < tổng bán kính), nút ra ngoài khung vòng, khung tràn (vòng, bảng chi tiết, dải điểm), chữ bị cắt trong bảng chi tiết.
| Màn | Khổ | Cuộn dọc | Nút < 44 | Ngoài màn / tràn | Cỡ nhỏ nhất đo được (px) |
|---|---|---|---|---|---|
| Hộ vệ / Pháp sư / Xạ thủ build 8 điểm | 932×430 | 0 | 0 | 0 / 0 (chồng 0) | lớn 64 · nhỏ 48 · Mở / Đã mở 48 · khe hở nhỏ nhất giữa 2 nút 20 |
| Hộ vệ cấp 25 (5 trạng thái) + 5 bảng chi tiết | 667×375 | 0 | 0 | 0 / 0 (chồng 0) | lớn 56 · nhỏ 44 · Mở 48 · khe 10 |
| Hộ vệ cấp 25 | 812×375 sa | 0 | 0 | 0 / 0 (chồng 0) | lớn 56 · nhỏ 44 · Mở 48 · khe 5 |
Tổng 10 lần chụp đo: cuộn dọc 0, cuộn ngang 0, nút < 44 = 0, ngoài màn 0, chồng nút 0, khung tràn 0, chữ cắt 0; giảm chuyển động: `animationName = none`. Khổ hẹp nhất là 812 sa (khe 5 px): nếu thanh Căn cứ thật cao hơn 48 px, Tester đo lại trên bản Dev; thu bảng chi tiết về 196 px trước khi thu nút.

## 11. Trạng thái và ảnh
| Ảnh | Màn · trạng thái |
|---|---|
| `sheet-tran-phai-ring.png` | ảnh ghép: 3 nghề ở 932 + Hộ vệ 667 / 812 + 5 bảng chi tiết |
| `p932-guardian-build.png` | Hộ vệ build "Núi Búa" 8/8: Núi Trấn (Đất Trói 🚫), Búa Nặng + Búa Dội, Nổ Sớm + Nổ Rộng, Da Dày + Giáp Sắt; HC1 chưa mua; chọn Núi Trấn |
| `p932-mage-build.png` | Pháp sư build "Băng Trượng" 8/8: Băng Chắn (Vùng Lạnh 🚫), Trượng × 2, Nhảy Thêm + Sét Xa, Áo Phép + Gót Gió |
| `p932-ranger-build.png` | Xạ thủ build "Súng Gió" 8/8: Phát Xuyên (Tên Nảy 🚫), Đạn × 2, Dấu × 2, Sức Bền + Hồi Lực |
| `p667-guardian-grow.png` | Hộ vệ cấp 25, 4 điểm kiếm / 3 đã dùng (Lao Cứu + Nổ Sớm): đủ 5 trạng thái; chọn Búa Nặng "◆1 Mở" |
| `p812-guardian-grow.png` | như trên ở 812 vùng an toàn |
| `p667-detail-states.png` | bảng chi tiết 5 trạng thái: mua được (Búa Nặng) · đã mua (Lao Cứu) · khoá nhau (Neo Bạn) · thiếu cấp + thử thách (Núi Trấn) · thiếu nút trước (Nảy Xa) |
| Trạng thái nhấn / focus | không chụp riêng: như SPEC-093-D1 (`motion/press`, viền đứt tay cầm) |

## 12. Căn cứ quyết định
- **Đã đọc:** TRAN-PHAI-ASCENDANCY v1.04 toàn bộ; PD-590..595; SPEC-093-D2 (khổ, token, testid, khối chi tiết); `classes.json` (màu nghề), `engines.json` (hệ của 6 Lối), `talentTab.css`, `public/icons/talent/*`, `icons_portraits@2x` trên `origin/release/0.9.3`.
- **Phương án bố cục vòng:** (a) vòng tròn đều 8 × 45° — ở 667 cao vòng chỉ ~270 px, 2 hướng rẽ (4 nút lớn) đụng nút lớn bên cạnh (đo: chồng 4–8 cặp); (b) **vòng elip theo màn ngang, 4 vùng** — chọn: dùng chiều ngang dư, 0 chồng ở cả 3 khổ, vẫn đọc là "vòng + 8 nan quanh Tâm"; (c) kéo / phóng — bị loại (brief cấm, khó chạm ở màn nhỏ).
- **Màu:** vòng + Tâm theo màu nghề (`classes.json`), mỗi hướng theo hệ của nó (DÒNG / HỆ CHIÊU), VŨ KHÍ theo màu nghề sáng, HỖ TRỢ vàng → bé nhận "vùng" bằng màu, đúng luật đồng bộ skin · icon · hiệu ứng · hệ (Harry 28/12).
- **Phong cách:** viền kim loại tối, quầng neon, chân dung anh hùng thật ở Tâm — theo art hiện có, không dễ thương; chỉ học cấu trúc Ascendancy, không chép hình / tên / màu PoE.
- **Giả định:** icon ngoài DÒNG là emoji tạm; dòng tác dụng là chữ rút gọn từ §7 Mia (số không đổi). **Độ tin cậy:** cao với bố cục, cỡ, đo, trạng thái; trung bình với màu Lửa / Gió và icon tạm.
- **Cần Harry duyệt thẩm mỹ (cùng H-49):** ảnh `sheet-tran-phai-ring.png`. Không chặn Dev: mặc định làm theo ảnh.

### Đề xuất backlog (ngoài phạm vi spec, không làm trong thẻ này)
- **B-1** Icon thật cho 36 nút không phải DÒNG (12 chiêu phụ, 12 vũ khí, 12 hỗ trợ), cùng hệ với hiệu ứng — thẻ ICON cho Dom / Heather.
- **B-2** Tâm có thể đổi chân dung theo giới tính bé (đã có `<class>_female` trong atlas) — Dev chỉ đổi khung, không thêm dữ liệu.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | tạo: vòng Ascendancy 16 nút / 8 nan / 4 vùng, 5 trạng thái nút, bảng chi tiết, toạ độ, token, testid, 6 DQ; 7 ảnh (3 nghề 932, Hộ vệ 667 / 812, bảng chi tiết, ảnh ghép), đo máy 0 cuộn / 0 nút < 44 / 0 chồng / 0 tràn | (Designer) Dom (DES-1), K-251230-454 |
