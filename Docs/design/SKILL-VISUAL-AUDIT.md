# SKILL-VISUAL-AUDIT: soát trùng hình chiêu theo vũ khí và theo hệ

Phiên bản: v1.00 · 2026-12-29
Tác giả: (Designer) Dom (DES-1), thẻ K-251229-391 · Nguồn: `origin/release/0.9.2` (ff866682, 29/12): `src/content/data/classKit.json` (35 chiêu `skills` + 77 `weaponSkills`), atlas `public/assets/atlases/icons_skills@2x` (145 khung), `fx_skills*@2x` + `fx_skills_ranger*@2x` (137 clip, 848 khung); tham chiếu `Docs/product/WEAPON-SKILL-VARIANTS.md` v1.00 (§1.6: dạng 2 dùng lại clip dạng 1), `Docs/product/SKILL-NAME-REVIEW.md` v1.00, `Docs/product/WEAPON-SKILL-AUDIT.md` v1.00, H-40 (6 lệch icon ↔ hiệu ứng, L04 = 21 dạng 2 dùng clip dạng 1), ART-SYNC-01 (`Docs/design/091/SPEC-091.md` §11). Chỉ rà và lên danh sách: chưa vẽ, không sửa code.

## 0. Kết luận
- Lời Harry 29/12 đúng ở **trục vũ khí**: trong cùng một ô (nghề · hệ · cấp), icon các vũ khí là **một hình gốc + dán vũ khí vào góc**, cùng bảng màu (màu giống trung vị 79%). 34/165 cặp trong ô vượt mức giống của 99% cặp ngẫu nhiên; 6 cặp vượt 99,9%. Nặng nhất: Xạ thủ Thực vật cấp 10 (4 vũ khí cùng chiếc lá, 82–85%), Pháp sư Gậy 2 tay cấp 10–20 (cầu lửa / kiếm băng / chấm sét + gậy).
- **Clip**: 22/22 dạng 2 dùng **nguyên** clip dạng 1 (100%, đúng như WEAPON-SKILL-VARIANTS §1.6 và H-40 L04). Ngoài dạng 2: 10 clip vũ khí giống clip gốc mức Vừa/Nặng (Búa Kim/Thổ 30, Búa Kim 50, Gậy 2 tay Băng 40 / Sét 50, Súng/Nỏ cấp 30–40).
- **Trục hệ**: máy đo **không** thấy hệ copy nhau ở mức cả hình (25 cặp khác hệ cùng cấp: icon trung vị 47%, clip 44%, 0 cặp vượt ngưỡng). Chỗ giống thật theo hệ có 2 dạng: (1) **Xạ thủ cấp 10**: clip Pháo / Súng / Nỏ của Gió và Thực vật cùng khung chuyển động, chỉ đổi màu (hình 96% / 90% / 80%); (2) **khuôn chung**: mọi icon vũ khí dán **đúng cùng một hình vũ khí** ở cùng góc (10–16% diện tích trùng từng điểm ảnh giữa các mốc, nền ngẫu nhiên 0%), nên cả dãy icon nhìn "cùng một kiểu, chỉ đổi đốm màu". Đây là lý do mắt thấy hệ giống nhau dù số đo cả hình thấp.
- Đề xuất: mỗi chiêu = **họ hình theo hệ** (hình dạng + bảng màu, §3.1) × **ký hiệu theo vũ khí** (cách hình chuyển động / khung, §3.2), không dán vũ khí vào góc, không chỉ đổi màu. Dạng 2 đổi bố cục động tác (§3.3).
- Ước số hình: **24 icon bắt buộc vẽ lại** (máy cờ Nặng/Vừa) + **53 icon nên vẽ theo luật mới** cho đồng bộ (phần còn lại của 77 icon vũ khí, lô 2) · **35 clip** (22 clip dạng 2 nhẹ + 10 clip vũ khí + 3 clip Xạ thủ Thực vật cấp 10). 35 icon / clip bộ gốc (Kiếm, Gậy 1 tay, Cung) giữ làm mẫu.

## 1. Cách đo và ngưỡng
| Đo | Cách | Ngưỡng (hiệu chỉnh theo nền ngẫu nhiên) |
|---|---|---|
| Hình icon | pHash 64 bit (DCT 32×32) trên độ sáng × alpha, trung bình với pHash của bóng (alpha) | — |
| Màu icon | Histogram 18 khoảng màu (trọng số bão hoà × sáng × alpha) + 1 ô xám, giao histogram | — |
| **Điểm giống icon** | 0,6 × hình + 0,4 × màu | **Nặng ≥ 80,4%** (p99,9 của 10.440 cặp icon) · **Vừa ≥ 73,7%** (p99) · nền trung vị 50,3% |
| Hình clip | pHash như trên ở 4 thời điểm (đầu, 1/3, 2/3, cuối), trung bình | — |
| Màu clip | Histogram màu của các khung chồng lên nhau | — |
| **Điểm giống clip** | 0,6 × hình + 0,4 × màu | **Trùng 100%** = cùng một clip · **Nặng ≥ 81,3%** (p99,9 của 9.316 cặp clip) · **Vừa ≥ 71,9%** (p99) · nền trung vị 43,3% |
| Phần hình dùng lại | Chia icon 64 px thành ô 16 px (bước 8), tìm ô khớp trong icon kia (dời ±12 px), khớp khi sai số tuyệt đối trung bình < 0,04 | Nền 200 cặp ngẫu nhiên: trung vị 0%, p99 16%, tối đa 25% → ≥ 30% là dùng lại thật |
Icon chọn theo luật trong game (`kitIconFrame` + `variantOf`, `src/app/skillPopupApi.ts`); clip = id chiêu (`FxView.skillSprite`), dạng 2 không có clip riêng → clip của `variantOf`. Script đo: `tmp/d391work/{lib,measure,analyze,reuse,reuse2,table}.py` (không đưa vào repo).

## 2. Số cặp trùng
| Nhóm so | Số cặp | Icon trung vị | Icon ≥ Vừa / ≥ Nặng | Clip trung vị | Clip trùng 100% / ≥ Nặng / ≥ Vừa |
|---|---|---|---|---|---|
| Trong ô: gốc ↔ vũ khí ↔ dạng 2 (cùng nghề · hệ · cấp) | 165 | 68% | 34 / 6 | 66% | 22 / 27 / 49 |
| Trong ô, bỏ dạng 2 | 85 | 69% | riêng hình ≥ 70%: 9 · ≥ 80%: 3 | 65% | 0 · riêng hình ≥ 80%: 1 · ≥ 70%: 7 |
| Khác hệ, cùng nghề · cấp, bộ gốc | 25 | 47% | 0 / 0 | 44% | 0 / 0 / 0 |
| Khác hệ, cùng vũ khí · cấp | 35 | 55% | 0 / 0 | 45% | 0 / 1 / 1 (Xạ thủ cấp 10; 3 cặp hình ≥ 80%) |
| Cùng vũ khí khác mốc (phần hình vũ khí dùng lại) | 420 | Gậy 2 tay 16%, Pháo 14%, Súng 11–14%, Nỏ 10% (cùng hệ) · bộ gốc 0% | — | — | — |
Đếm theo chiêu (112): icon Nặng 3 · Vừa 31 · Nhẹ 78; clip trùng 100% 44 (22 cặp dạng 1 ↔ dạng 2, đếm cả hai phía) · Nặng 4 · Vừa 20 · Nhẹ 44.

### 2.1 Ảnh so sánh 9 nhóm nặng nhất (`Docs/design/skill-visual-audit/`)
| Ảnh | Nhóm | Vì sao chọn |
|---|---|---|
| `00-toan-bo-145-icon.png` | Toàn bộ 145 khung icons_skills | nhìn khuôn "hình gốc + vũ khí ở góc" |
| `01-xathu-thucvat-cap10.png` | Xạ thủ · Thực vật · 10: Cung / Súng / Nỏ / Pháo / dạng 2 | icon 4 vũ khí cùng một chiếc lá, cặp nặng nhất 85% |
| `02-phapsu-lua-cap10.png` | Pháp sư · Lửa · 10: Gậy 1 tay / Gậy 2 tay / dạng 2 | cầu lửa + gậy; dạng 2 clip 100% |
| `03-phapsu-bang-cap10.png` | Pháp sư · Băng · 10 | kiếm băng chỉ đổi cán; icon dạng 2 ↔ dạng 1 80% |
| `04-xathu-gio-vs-thucvat-cap10.png` | Xạ thủ 10 · Gió vs Thực vật (Pháo, Súng, Nỏ) | trục HỆ: clip cùng khung chuyển động, chỉ đổi màu (hình 96/90/80%) |
| `05-xathu-gio-cap30.png` | Xạ thủ · Gió · 30: 4 vũ khí | lốc xoáy giống, đổi vũ khí ở góc (icon Nỏ 80%) |
| `06-phapsu-lua-cap20.png` | Pháp sư · Lửa · 20 | clip Gậy 2 tay ↔ gốc hình 87% màu 87% |
| `07-hove-kim-cap30-50.png` | Hộ vệ · Kim · 30, 50: Kiếm vs Búa | clip tường / khiên Búa giống Kiếm mức Vừa |
| `08-phapsu-gay2tay-lua-vs-set.png` | Pháp sư Gậy 2 tay 10/20 · Lửa vs Sét | khuôn "chấm nảy" chung khác hệ (hình 71–75%) |
| `09-xathu-thucvat-cap30-nho.png` | Xạ thủ · Thực vật · 30: 4 vũ khí | dây leo cùng hình, Nỏ 77% |

## 3. Luật khác đi (đồng bộ ART-SYNC-01: skin · icon · hiệu ứng · hệ cùng một kiểu)
### 3.1 Họ hình theo hệ (H-…): hình dạng + bảng màu, giữ cho mọi vũ khí của hệ
| Mã | Hình dạng chủ đạo | Bảng màu (lõi · chính · đậm) | Cấm |
|---|---|---|---|
| H-Kim | lục giác, cạnh thép, mảnh kim loại | trắng · thép #dde6f5 · #5b6478, nhấn cyan #2de2ff | búa sấm vàng (H-26) |
| H-Thổ | khối vuông nặng, vết nứt, đá vỡ | kem · nâu đất #D9A45B · nâu đậm | lục giác thép |
| H-Lửa | ngọn lửa cong, giọt, tàn | vàng nhạt · cam #FF7A3D · đỏ | xanh |
| H-Băng | tinh thể 6 cánh, góc nhọn, mảnh vỡ thẳng | trắng · cyan #5CC8FF · xanh đậm | giọt cong (của Lửa) |
| H-Sét | zigzag gãy, chấm nối mạch | trắng · tím #b266ff · #6a2bd9 | vàng (SPEC-091 §11) |
| H-Thực vật | lá, dây cong, vòng ngắm | #e6ffb0 · lime #9bff3c · #1f5f38 | lửa |
| H-Gió | xoáy, vệt cong mảnh, lông vũ | trắng · mint #B9F0E0 · teal đậm | khối đặc |

### 3.2 Ký hiệu theo vũ khí (K-…): cách hình CHUYỂN ĐỘNG và khung, thay cho dán vũ khí vào góc
| Mã | Icon: bố cục | Clip: dạng chuyển động |
|---|---|---|
| K-Kiếm (gốc Hộ vệ) | vệt chém chữ V cắt chéo qua họ hình | quét cung ngắn |
| K-Búa | khung vuông dày, họ hình nằm trên **vòng nện tròn** ở đáy | đập xuống + sóng tròn lan |
| K-Gậy1 (gốc Pháp sư) | một viên họ hình tròn ở giữa | một khối bay |
| K-Gậy2 | **hai vòng lồng nhau** quanh họ hình (gậy 2 tay = phép xoay vòng) | xoáy / quỹ đạo vòng trước khi bay |
| K-Cung (gốc Xạ thủ) | đường bay **vòng cung** | bay cong |
| K-Nỏ | **chùm 3 mũi ngắn thẳng**, khung chữ thập | 3 mũi bay song song |
| K-Súng | **chuỗi chấm thẳng** nhanh, khung bo góc | loạt chấm liên tiếp |
| K-Pháo | **một tia dày** + vòng nạp năng lượng ở đầu | nạp → tia rộng |
Hình vũ khí chỉ còn là chấm nhỏ ≤ 15% ở góc (cho trẻ nhận vũ khí), không phải vật chính.

### 3.3 Dạng 2 (D2)
- Icon: giữ họ hình + ký hiệu, **đảo bố cục động tác** (tỏa ↔ dồn, một ↔ nhiều, thẳng ↔ vòng) theo vai trò dạng 2 trong WEAPON-SKILL-VARIANTS §2; bỏ việc chỉ thêm huy hiệu ②.
- Clip: biến thể nhẹ của clip dạng 1 (H-40 L04, mặc định "vẽ biến thể nhẹ"): đổi hình phụ (vòng, mảnh, vệt) + 1 sắc nhấn trong bảng màu hệ, giữ thời lượng.

## 4. Bảng 112 chiêu
Cột: icon / clip đang dùng (bỏ tiền tố `kit_`) · "Giống nhất" = chiêu trong cùng ô có điểm cao nhất · % = điểm giống (§1) · "Đồng bộ" = skin · icon · hiệu ứng · hệ (✗ = lệch hoặc trùng cần sửa) · "Đề xuất" = mã luật §3 + việc.

| Chiêu | Tên | Nghề · vũ khí · hệ · cấp | Icon | Clip | Giống nhất | Icon % · mức | Clip % · mức | Đồng bộ | Đề xuất |
|---|---|---|---|---|---|---|---|---|---|
| `guardian_kim_10` | Khiên Sao | Hộ vệ · Kiếm · Kim · 10 | `guardian_kim_10` | `guardian_kim_10` | `guardian_kim_10_hammer_v1` | 73% Nhẹ | 45% Nhẹ | icon thép-cyan · clip thép-cyan · Kim ✔ | H-Kim + K-Kiếm · giữ (chiêu gốc làm mẫu) |
| `guardian_tho_10` | Giáp Đá | Hộ vệ · Kiếm · Thổ · 10 | `guardian_tho_10` | `guardian_tho_10` | `guardian_tho_10_hammer` | 70% Nhẹ | 75% Vừa | icon nâu đất · clip nâu đất · Thổ ✔ | H-Thổ + K-Kiếm · giữ (chiêu gốc làm mẫu) |
| `guardian_kim_20` | Lao Kim | Hộ vệ · Kiếm · Kim · 20 | `guardian_kim_20` | `guardian_kim_20` | `guardian_kim_20_hammer` | 75% Vừa | 65% Nhẹ | icon thép-cyan · clip thép-cyan · Kim ✔ | H-Kim + K-Kiếm · giữ (chiêu gốc làm mẫu) |
| `guardian_tho_20` | Dậm Đất | Hộ vệ · Kiếm · Thổ · 20 | `guardian_tho_20` | `guardian_tho_20` | `guardian_tho_20_hammer` | 49% Nhẹ | 73% Vừa | icon nâu đất · clip nâu đất · Thổ ✔ | H-Thổ + K-Kiếm · giữ (chiêu gốc làm mẫu) |
| `guardian_kim_30` | Khiên Neo | Hộ vệ · Kiếm · Kim · 30 | `guardian_kim_30` | `guardian_kim_30` | `guardian_kim_30_hammer` | 67% Nhẹ | 75% Vừa | icon thép-cyan · clip thép-cyan · Kim ✔ | H-Kim + K-Kiếm · giữ (chiêu gốc làm mẫu) |
| `guardian_tho_30` | Tường Đá | Hộ vệ · Kiếm · Thổ · 30 | `guardian_tho_30` | `guardian_tho_30` | `guardian_tho_30_hammer` | 66% Nhẹ | 78% Vừa | icon nâu đất · clip nâu đất · Thổ ✔ | H-Thổ + K-Kiếm · giữ (chiêu gốc làm mẫu) |
| `guardian_kim_40` | Chém Kim | Hộ vệ · Kiếm · Kim · 40 | `guardian_kim_40` | `guardian_kim_40` | `guardian_kim_40_hammer` | 65% Nhẹ | 66% Nhẹ | icon thép-cyan · clip thép-cyan · Kim ✔ | H-Kim + K-Kiếm · giữ (chiêu gốc làm mẫu) |
| `guardian_tho_40` | Động Đất | Hộ vệ · Kiếm · Thổ · 40 | `guardian_tho_40` | `guardian_tho_40` | `guardian_tho_40_hammer` | 73% Nhẹ | 71% Nhẹ | icon nâu đất · clip nâu đất · Thổ ✔ | H-Thổ + K-Kiếm · giữ (chiêu gốc làm mẫu) |
| `guardian_kim_50` | Hộ Thần Sáng | Hộ vệ · Kiếm · Kim · 50 | `guardian_kim_50` | `guardian_kim_50` | `guardian_kim_50_hammer` | 68% Nhẹ | 73% Vừa | icon thép-cyan · clip thép-cyan · Kim ✔ | H-Kim + K-Kiếm · giữ (chiêu gốc làm mẫu) |
| `guardian_tho_50` | Núi Chắn | Hộ vệ · Kiếm · Thổ · 50 | `guardian_tho_50` | `guardian_tho_50` | `guardian_tho_50_hammer` | 53% Nhẹ | 66% Nhẹ | icon nâu đất · clip nâu đất · Thổ ✔ | H-Thổ + K-Kiếm · giữ (chiêu gốc làm mẫu) |
| `mage_lua_10` | Cầu Lửa | Pháp sư · Gậy 1 tay · Lửa · 10 | `mage_lua_10` | `mage_lua_10` | `mage_lua_10_scepter` | 74% Vừa | 84% Nặng | icon cam-đỏ · clip cam-đỏ · Lửa ✔ | H-Lửa + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_bang_10` | Tia Băng | Pháp sư · Gậy 1 tay · Băng · 10 | `mage_bang_10` | `mage_bang_10` | `mage_bang_10_scepter` | 74% Vừa | 65% Nhẹ | icon cyan-trắng · clip cyan-trắng · Băng ✔ | H-Băng + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_set_10` | Tia Sét | Pháp sư · Gậy 1 tay · Sét · 10 | `mage_set_10` | `mage_set_10` | `mage_set_10_scepter` | 71% Nhẹ | 79% Vừa | icon tím-trắng · clip tím-trắng · Sét ✔ | H-Sét + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_lua_20` | Lửa Nảy | Pháp sư · Gậy 1 tay · Lửa · 20 | `mage_lua_20` | `mage_lua_20` | `mage_lua_20_scepter` | 77% Vừa | 87% Nặng | icon cam-đỏ · clip cam-đỏ · Lửa ✔ | H-Lửa + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_bang_20` | Vòng Băng | Pháp sư · Gậy 1 tay · Băng · 20 | `mage_bang_20` | `mage_bang_20` | `mage_bang_20_scepter_v1` | 63% Nhẹ | 62% Nhẹ | icon cyan-trắng · clip cyan-trắng · Băng ✔ | H-Băng + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_set_20` | Sét Chuỗi | Pháp sư · Gậy 1 tay · Sét · 20 | `mage_set_20` | `mage_set_20` | `mage_set_20_scepter_v1` | 67% Nhẹ | 62% Nhẹ | icon tím-trắng · clip tím-trắng · Sét ✔ | H-Sét + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_lua_30` | Mưa Lửa | Pháp sư · Gậy 1 tay · Lửa · 30 | `mage_lua_30` | `mage_lua_30` | `mage_lua_30_scepter` | 70% Nhẹ | 62% Nhẹ | icon cam-đỏ · clip cam-đỏ · Lửa ✔ | H-Lửa + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_bang_30` | Tường Băng | Pháp sư · Gậy 1 tay · Băng · 30 | `mage_bang_30` | `mage_bang_30` | `mage_bang_30_scepter` | 68% Nhẹ | 59% Nhẹ | icon cyan-trắng · clip cyan-trắng · Băng ✔ | H-Băng + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_set_30` | Lưới Điện | Pháp sư · Gậy 1 tay · Sét · 30 | `mage_set_30` | `mage_set_30` | `mage_set_30_scepter` | 59% Nhẹ | 63% Nhẹ | icon tím-trắng · clip tím-trắng · Sét ✔ | H-Sét + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_lua_40` | Bão Lửa | Pháp sư · Gậy 1 tay · Lửa · 40 | `mage_lua_40` | `mage_lua_40` | `mage_lua_40_scepter` | 74% Vừa | 51% Nhẹ | icon cam-đỏ · clip cam-đỏ · Lửa ✔ | H-Lửa + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_bang_40` | Sóng Nước | Pháp sư · Gậy 1 tay · Băng · 40 | `mage_bang_40` | `mage_bang_40` | `mage_bang_40_scepter` | 68% Nhẹ | 86% Nặng | icon cyan-trắng · clip cyan-trắng · Băng ✔ | H-Băng + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_set_40` | Mưa Sét | Pháp sư · Gậy 1 tay · Sét · 40 | `mage_set_40` | `mage_set_40` | `mage_set_40_scepter` | 72% Nhẹ | 68% Nhẹ | icon tím-trắng · clip tím-trắng · Sét ✔ | H-Sét + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_lua_50` | Núi Lửa | Pháp sư · Gậy 1 tay · Lửa · 50 | `mage_lua_50` | `mage_lua_50` | `mage_lua_50_scepter` | 69% Nhẹ | 55% Nhẹ | icon cam-đỏ · clip cam-đỏ · Lửa ✔ | H-Lửa + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_bang_50` | Bão Tuyết | Pháp sư · Gậy 1 tay · Băng · 50 | `mage_bang_50` | `mage_bang_50` | `mage_bang_50_scepter` | 73% Nhẹ | 46% Nhẹ | icon cyan-trắng · clip cyan-trắng · Băng ✔ | H-Băng + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `mage_set_50` | Thiên Lôi | Pháp sư · Gậy 1 tay · Sét · 50 | `mage_set_50` | `mage_set_50` | `mage_set_50_scepter` | 61% Nhẹ | 75% Vừa | icon tím-trắng · clip tím-trắng · Sét ✔ | H-Sét + K-Gậy1 · giữ (chiêu gốc làm mẫu) |
| `ranger_thucvat_10` | Tên Xuyên Lá | Xạ thủ · Cung · Thực vật · 10 | `ranger_thucvat_10` | `ranger_thucvat_10` | `ranger_thucvat_10_gun` | 82% Nặng | 77% Vừa | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Cung · giữ (chiêu gốc làm mẫu) |
| `ranger_gio_10` | Tên Gió | Xạ thủ · Cung · Gió · 10 | `ranger_gio_10` | `ranger_gio_10` | `ranger_gio_10_gun` | 62% Nhẹ | 69% Nhẹ | icon mint · clip mint · Gió ✔ | H-Gió + K-Cung · giữ (chiêu gốc làm mẫu) |
| `ranger_thucvat_20` | Bẫy Dây Leo | Xạ thủ · Cung · Thực vật · 20 | `ranger_thucvat_20` | `ranger_thucvat_20` | `ranger_thucvat_20_crossbow` | 76% Vừa | 68% Nhẹ | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Cung · giữ (chiêu gốc làm mẫu) |
| `ranger_gio_20` | Tên Chẻ Ba | Xạ thủ · Cung · Gió · 20 | `ranger_gio_20` | `ranger_gio_20` | `ranger_gio_20_gun` | 59% Nhẹ | 73% Vừa | icon mint · clip mint · Gió ✔ | H-Gió + K-Cung · giữ (chiêu gốc làm mẫu) |
| `ranger_thucvat_30` | Dây Trói | Xạ thủ · Cung · Thực vật · 30 | `ranger_thucvat_30` | `ranger_thucvat_30` | `ranger_thucvat_30_crossbow` | 77% Vừa | 56% Nhẹ | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Cung · giữ (chiêu gốc làm mẫu) |
| `ranger_gio_30` | Lốc Xoáy | Xạ thủ · Cung · Gió · 30 | `ranger_gio_30` | `ranger_gio_30` | `ranger_gio_30_crossbow` | 80% Vừa | 57% Nhẹ | icon mint · clip mint · Gió ✔ | H-Gió + K-Cung · giữ (chiêu gốc làm mẫu) |
| `ranger_thucvat_40` | Hạt Nổ | Xạ thủ · Cung · Thực vật · 40 | `ranger_thucvat_40` | `ranger_thucvat_40` | `ranger_thucvat_40_crossbow` | 74% Nhẹ | 73% Vừa | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Cung · giữ (chiêu gốc làm mẫu) |
| `ranger_gio_40` | Mưa Tên Gió | Xạ thủ · Cung · Gió · 40 | `ranger_gio_40` | `ranger_gio_40` | `ranger_gio_40_crossbow` | 67% Nhẹ | 75% Vừa | icon mint · clip mint · Gió ✔ | H-Gió + K-Cung · giữ (chiêu gốc làm mẫu) |
| `ranger_thucvat_50` | Rừng Gai | Xạ thủ · Cung · Thực vật · 50 | `ranger_thucvat_50` | `ranger_thucvat_50` | `ranger_thucvat_50_crossbow` | 75% Vừa | 68% Nhẹ | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Cung · giữ (chiêu gốc làm mẫu) |
| `ranger_gio_50` | Bão Gió | Xạ thủ · Cung · Gió · 50 | `ranger_gio_50` | `ranger_gio_50` | `ranger_gio_50_crossbow` | 72% Nhẹ | 64% Nhẹ | icon mint · clip mint · Gió ✔ | H-Gió + K-Cung · giữ (chiêu gốc làm mẫu) |
| `guardian_kim_10_hammer` | Giáp Búa Kim | Hộ vệ · Búa · Kim · 10 | `guardian_kim_10_hammer` | `guardian_kim_10_hammer` | `guardian_kim_10_hammer_v1` | 72% Nhẹ | 100% Trùng 100% | icon thép-cyan · clip thép-cyan · Kim ✔ | H-Kim + K-Búa · icon theo luật mới (lô 2) |
| `guardian_tho_10_hammer` | Giáp Đá Nặng | Hộ vệ · Búa · Thổ · 10 | `guardian_tho_10_hammer` | `guardian_tho_10_hammer` | `guardian_tho_10_hammer_v1` | 65% Nhẹ | 100% Trùng 100% | icon nâu đất · clip nâu đất · Thổ ✔ | H-Thổ + K-Búa · icon theo luật mới (lô 2) |
| `guardian_kim_20_hammer` | Búa Lao | Hộ vệ · Búa · Kim · 20 | `guardian_kim_20_hammer` | `guardian_kim_20_hammer` | `guardian_kim_20_hammer_v1` | 69% Nhẹ | 100% Trùng 100% | icon thép-cyan · clip thép-cyan · Kim ✔ | H-Kim + K-Búa · icon theo luật mới (lô 2) |
| `guardian_tho_20_hammer` | Chấn Địa | Hộ vệ · Búa · Thổ · 20 | `guardian_tho_20_hammer` | `guardian_tho_20_hammer` | `guardian_tho_20_hammer_v1` | 68% Nhẹ | 100% Trùng 100% | icon nâu đất · clip nâu đất · Thổ ✔ | H-Thổ + K-Búa · icon theo luật mới (lô 2) |
| `guardian_kim_30_hammer` | Búa Neo | Hộ vệ · Búa · Kim · 30 | `guardian_kim_30_hammer` | `guardian_kim_30_hammer` | `guardian_kim_30` | 67% Nhẹ | 75% Vừa | icon thép-cyan · clip thép-cyan · Kim ✔ | H-Kim + K-Búa · icon theo luật mới (lô 2), vẽ clip |
| `guardian_tho_30_hammer` | Tường Búa Đá | Hộ vệ · Búa · Thổ · 30 | `guardian_tho_30_hammer` | `guardian_tho_30_hammer` | `guardian_tho_30` | 66% Nhẹ | 78% Vừa | icon nâu đất · clip nâu đất · Thổ ✔ | H-Thổ + K-Búa · icon theo luật mới (lô 2), vẽ clip |
| `guardian_kim_40_hammer` | Búa Kim Bổ | Hộ vệ · Búa · Kim · 40 | `guardian_kim_40_hammer` | `guardian_kim_40_hammer` | `guardian_kim_40` | 65% Nhẹ | 66% Nhẹ | icon thép-cyan · clip thép-cyan · Kim ✔ | H-Kim + K-Búa · icon theo luật mới (lô 2) |
| `guardian_tho_40_hammer` | Búa Địa Chấn | Hộ vệ · Búa · Thổ · 40 | `guardian_tho_40_hammer` | `guardian_tho_40_hammer` | `guardian_tho_40` | 73% Nhẹ | 71% Nhẹ | icon nâu đất · clip nâu đất · Thổ ✔ | H-Thổ + K-Búa · icon theo luật mới (lô 2) |
| `guardian_kim_50_hammer` | Búa Hộ Thần | Hộ vệ · Búa · Kim · 50 | `guardian_kim_50_hammer` | `guardian_kim_50_hammer` | `guardian_kim_50` | 68% Nhẹ | 73% Vừa | icon thép-cyan · clip thép-cyan · Kim ✔ | H-Kim + K-Búa · icon theo luật mới (lô 2), vẽ clip |
| `guardian_tho_50_hammer` | Núi Đổ | Hộ vệ · Búa · Thổ · 50 | `guardian_tho_50_hammer` | `guardian_tho_50_hammer` | `guardian_tho_50` | 53% Nhẹ | 66% Nhẹ | icon nâu đất · clip nâu đất · Thổ ✔ | H-Thổ + K-Búa · icon theo luật mới (lô 2) |
| `mage_lua_10_scepter` | Cầu Lửa Lớn | Pháp sư · Gậy 2 tay · Lửa · 10 | `mage_lua_10_scepter` | `mage_lua_10_scepter` | `mage_lua_10_scepter_v1` | 76% Vừa | 100% Trùng 100% | icon cam-đỏ · clip cam-đỏ · Lửa ✗ | H-Lửa + K-Gậy2 · vẽ lại icon |
| `mage_bang_10_scepter` | Tia Băng Nặng | Pháp sư · Gậy 2 tay · Băng · 10 | `mage_bang_10_scepter` | `mage_bang_10_scepter` | `mage_bang_10_scepter_v1` | 80% Nặng | 100% Trùng 100% | icon cyan-trắng · clip cyan-trắng · Băng ✗ | H-Băng + K-Gậy2 · vẽ lại icon |
| `mage_set_10_scepter` | Tia Sét Lớn | Pháp sư · Gậy 2 tay · Sét · 10 | `mage_set_10_scepter` | `mage_set_10_scepter` | `mage_set_10_scepter_v1` | 76% Vừa | 100% Trùng 100% | icon tím-trắng · clip tím-trắng · Sét ✗ | H-Sét + K-Gậy2 · vẽ lại icon |
| `mage_lua_20_scepter` | Lửa Nảy Nặng | Pháp sư · Gậy 2 tay · Lửa · 20 | `mage_lua_20_scepter` | `mage_lua_20_scepter` | `mage_lua_20_scepter_v1` | 73% Nhẹ | 100% Trùng 100% | icon cam-đỏ · clip cam-đỏ · Lửa ✔ | H-Lửa + K-Gậy2 · icon theo luật mới (lô 2) |
| `mage_bang_20_scepter` | Vòng Băng Rộng | Pháp sư · Gậy 2 tay · Băng · 20 | `mage_bang_20_scepter` | `mage_bang_20_scepter` | `mage_bang_20_scepter_v1` | 61% Nhẹ | 100% Trùng 100% | icon cyan-trắng · clip cyan-trắng · Băng ✔ | H-Băng + K-Gậy2 · icon theo luật mới (lô 2) |
| `mage_set_20_scepter` | Sét Chuỗi Nặng | Pháp sư · Gậy 2 tay · Sét · 20 | `mage_set_20_scepter` | `mage_set_20_scepter` | `mage_set_20_scepter_v1` | 75% Vừa | 100% Trùng 100% | icon tím-trắng · clip tím-trắng · Sét ✗ | H-Sét + K-Gậy2 · vẽ lại icon |
| `mage_lua_30_scepter` | Mưa Lửa Lớn | Pháp sư · Gậy 2 tay · Lửa · 30 | `mage_lua_30_scepter` | `mage_lua_30_scepter` | `mage_lua_30` | 70% Nhẹ | 62% Nhẹ | icon cam-đỏ · clip cam-đỏ · Lửa ✔ | H-Lửa + K-Gậy2 · icon theo luật mới (lô 2) |
| `mage_bang_30_scepter` | Tường Băng Dày | Pháp sư · Gậy 2 tay · Băng · 30 | `mage_bang_30_scepter` | `mage_bang_30_scepter` | `mage_bang_30` | 68% Nhẹ | 59% Nhẹ | icon cyan-trắng · clip cyan-trắng · Băng ✔ | H-Băng + K-Gậy2 · icon theo luật mới (lô 2) |
| `mage_set_30_scepter` | Lưới Điện Rộng | Pháp sư · Gậy 2 tay · Sét · 30 | `mage_set_30_scepter` | `mage_set_30_scepter` | `mage_set_30` | 59% Nhẹ | 63% Nhẹ | icon tím-trắng · clip tím-trắng · Sét ✔ | H-Sét + K-Gậy2 · icon theo luật mới (lô 2) |
| `mage_lua_40_scepter` | Bão Lửa Lớn | Pháp sư · Gậy 2 tay · Lửa · 40 | `mage_lua_40_scepter` | `mage_lua_40_scepter` | `mage_lua_40` | 74% Vừa | 51% Nhẹ | icon cam-đỏ · clip cam-đỏ · Lửa ✗ | H-Lửa + K-Gậy2 · vẽ lại icon |
| `mage_bang_40_scepter` | Sóng Nước Lớn | Pháp sư · Gậy 2 tay · Băng · 40 | `mage_bang_40_scepter` | `mage_bang_40_scepter` | `mage_bang_40` | 68% Nhẹ | 86% Nặng | icon cyan-trắng · clip cyan-trắng · Băng ✗ | H-Băng + K-Gậy2 · icon theo luật mới (lô 2), vẽ clip |
| `mage_set_40_scepter` | Mưa Sét Lớn | Pháp sư · Gậy 2 tay · Sét · 40 | `mage_set_40_scepter` | `mage_set_40_scepter` | `mage_set_40` | 72% Nhẹ | 68% Nhẹ | icon tím-trắng · clip tím-trắng · Sét ✔ | H-Sét + K-Gậy2 · icon theo luật mới (lô 2) |
| `mage_lua_50_scepter` | Núi Lửa Lớn | Pháp sư · Gậy 2 tay · Lửa · 50 | `mage_lua_50_scepter` | `mage_lua_50_scepter` | `mage_lua_50` | 69% Nhẹ | 55% Nhẹ | icon cam-đỏ · clip cam-đỏ · Lửa ✔ | H-Lửa + K-Gậy2 · icon theo luật mới (lô 2) |
| `mage_bang_50_scepter` | Bão Tuyết Lớn | Pháp sư · Gậy 2 tay · Băng · 50 | `mage_bang_50_scepter` | `mage_bang_50_scepter` | `mage_bang_50` | 73% Nhẹ | 46% Nhẹ | icon cyan-trắng · clip cyan-trắng · Băng ✔ | H-Băng + K-Gậy2 · icon theo luật mới (lô 2) |
| `mage_set_50_scepter` | Thiên Lôi Lớn | Pháp sư · Gậy 2 tay · Sét · 50 | `mage_set_50_scepter` | `mage_set_50_scepter` | `mage_set_50` | 61% Nhẹ | 75% Vừa | icon tím-trắng · clip tím-trắng · Sét ✔ | H-Sét + K-Gậy2 · icon theo luật mới (lô 2), vẽ clip |
| `ranger_thucvat_10_gun` | Đạn Xuyên Lá | Xạ thủ · Súng · Thực vật · 10 | `ranger_thucvat_10_gun` | `ranger_thucvat_10_gun` | `ranger_thucvat_10_gun_v1` | 77% Vừa | 100% Trùng 100% | icon lime · clip lime · Thực vật ✗ | H-Thực vật + K-Súng · vẽ lại icon, vẽ clip |
| `ranger_gio_10_gun` | Đạn Gió | Xạ thủ · Súng · Gió · 10 | `ranger_gio_10_gun` | `ranger_gio_10_gun` | `ranger_gio_10_gun_v1` | 72% Nhẹ | 100% Trùng 100% | icon mint · clip mint · Gió ✔ | H-Gió + K-Súng · icon theo luật mới (lô 2) |
| `ranger_thucvat_20_gun` | Lưới Dây Nhỏ | Xạ thủ · Súng · Thực vật · 20 | `ranger_thucvat_20_gun` | `ranger_thucvat_20_gun` | `ranger_thucvat_20_gun_v1` | 79% Vừa | 100% Trùng 100% | icon lime · clip lime · Thực vật ✗ | H-Thực vật + K-Súng · vẽ lại icon |
| `ranger_gio_20_gun` | Chùm Đạn Gió | Xạ thủ · Súng · Gió · 20 | `ranger_gio_20_gun` | `ranger_gio_20_gun` | `ranger_gio_20_gun_v1` | 74% Nhẹ | 100% Trùng 100% | icon mint · clip mint · Gió ✔ | H-Gió + K-Súng · icon theo luật mới (lô 2) |
| `ranger_thucvat_30_gun` | Dây Trói Nhanh | Xạ thủ · Súng · Thực vật · 30 | `ranger_thucvat_30_gun` | `ranger_thucvat_30_gun` | `ranger_thucvat_30_beam_cannon` | 75% Vừa | 45% Nhẹ | icon lime · clip lime · Thực vật ✗ | H-Thực vật + K-Súng · vẽ lại icon |
| `ranger_gio_30_gun` | Lốc Nhỏ | Xạ thủ · Súng · Gió · 30 | `ranger_gio_30_gun` | `ranger_gio_30_gun` | `ranger_gio_30` | 69% Nhẹ | 72% Vừa | icon mint · clip mint · Gió ✔ | H-Gió + K-Súng · icon theo luật mới (lô 2), vẽ clip |
| `ranger_thucvat_40_gun` | Đạn Nổ | Xạ thủ · Súng · Thực vật · 40 | `ranger_thucvat_40_gun` | `ranger_thucvat_40_gun` | `ranger_thucvat_40_crossbow` | 73% Nhẹ | 73% Vừa | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Súng · icon theo luật mới (lô 2), vẽ clip |
| `ranger_gio_40_gun` | Mưa Đạn | Xạ thủ · Súng · Gió · 40 | `ranger_gio_40_gun` | `ranger_gio_40_gun` | `ranger_gio_40_crossbow` | 66% Nhẹ | 76% Vừa | icon mint · clip mint · Gió ✔ | H-Gió + K-Súng · icon theo luật mới (lô 2), vẽ clip |
| `ranger_thucvat_50_gun` | Gai Nhỏ Dày | Xạ thủ · Súng · Thực vật · 50 | `ranger_thucvat_50_gun` | `ranger_thucvat_50_gun` | `ranger_thucvat_50` | 73% Nhẹ | 68% Nhẹ | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Súng · icon theo luật mới (lô 2) |
| `ranger_gio_50_gun` | Xả Đạn | Xạ thủ · Súng · Gió · 50 | `ranger_gio_50_gun` | `ranger_gio_50_gun` | `ranger_gio_50` | 67% Nhẹ | 71% Nhẹ | icon mint · clip mint · Gió ✔ | H-Gió + K-Súng · icon theo luật mới (lô 2) |
| `ranger_thucvat_10_crossbow` | Nỏ Xuyên Lá | Xạ thủ · Nỏ · Thực vật · 10 | `ranger_thucvat_10_crossbow` | `ranger_thucvat_10_crossbow` | `ranger_thucvat_10_crossbow_v1` | 74% Vừa | 100% Trùng 100% | icon lime · clip lime · Thực vật ✗ | H-Thực vật + K-Nỏ · vẽ lại icon, vẽ clip |
| `ranger_gio_10_crossbow` | Mũi Tên Nỏ | Xạ thủ · Nỏ · Gió · 10 | `ranger_gio_10_crossbow` | `ranger_gio_10_crossbow` | `ranger_gio_10_crossbow_v1` | 75% Vừa | 100% Trùng 100% | icon mint · clip mint · Gió ✗ | H-Gió + K-Nỏ · vẽ lại icon |
| `ranger_thucvat_20_crossbow` | Bẫy Nỏ Rộng | Xạ thủ · Nỏ · Thực vật · 20 | `ranger_thucvat_20_crossbow` | `ranger_thucvat_20_crossbow` | `ranger_thucvat_20_crossbow_v1` | 69% Nhẹ | 100% Trùng 100% | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Nỏ · icon theo luật mới (lô 2) |
| `ranger_gio_20_crossbow` | Nỏ Chẻ Đôi | Xạ thủ · Nỏ · Gió · 20 | `ranger_gio_20_crossbow` | `ranger_gio_20_crossbow` | `ranger_gio_20_crossbow_v1` | 76% Vừa | 100% Trùng 100% | icon mint · clip mint · Gió ✗ | H-Gió + K-Nỏ · vẽ lại icon |
| `ranger_thucvat_30_crossbow` | Dây Trói Dài | Xạ thủ · Nỏ · Thực vật · 30 | `ranger_thucvat_30_crossbow` | `ranger_thucvat_30_crossbow` | `ranger_thucvat_30` | 77% Vừa | 56% Nhẹ | icon lime · clip lime · Thực vật ✗ | H-Thực vật + K-Nỏ · vẽ lại icon |
| `ranger_gio_30_crossbow` | Lốc Xoáy Lớn | Xạ thủ · Nỏ · Gió · 30 | `ranger_gio_30_crossbow` | `ranger_gio_30_crossbow` | `ranger_gio_30` | 80% Vừa | 57% Nhẹ | icon mint · clip mint · Gió ✗ | H-Gió + K-Nỏ · vẽ lại icon |
| `ranger_thucvat_40_crossbow` | Hạt Nổ Nỏ | Xạ thủ · Nỏ · Thực vật · 40 | `ranger_thucvat_40_crossbow` | `ranger_thucvat_40_crossbow` | `ranger_thucvat_40` | 74% Nhẹ | 73% Vừa | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Nỏ · icon theo luật mới (lô 2), vẽ clip |
| `ranger_gio_40_crossbow` | Mưa Tên Nỏ | Xạ thủ · Nỏ · Gió · 40 | `ranger_gio_40_crossbow` | `ranger_gio_40_crossbow` | `ranger_gio_40_gun` | 66% Nhẹ | 76% Vừa | icon mint · clip mint · Gió ✔ | H-Gió + K-Nỏ · icon theo luật mới (lô 2), vẽ clip |
| `ranger_thucvat_50_crossbow` | Rừng Gai Lớn | Xạ thủ · Nỏ · Thực vật · 50 | `ranger_thucvat_50_crossbow` | `ranger_thucvat_50_crossbow` | `ranger_thucvat_50` | 75% Vừa | 68% Nhẹ | icon lime · clip lime · Thực vật ✗ | H-Thực vật + K-Nỏ · vẽ lại icon |
| `ranger_gio_50_crossbow` | Bão Nỏ | Xạ thủ · Nỏ · Gió · 50 | `ranger_gio_50_crossbow` | `ranger_gio_50_crossbow` | `ranger_gio_50` | 72% Nhẹ | 64% Nhẹ | icon mint · clip mint · Gió ✔ | H-Gió + K-Nỏ · icon theo luật mới (lô 2) |
| `ranger_thucvat_10_beam_cannon` | Tia Pháo Xuyên | Xạ thủ · Pháo tia · Thực vật · 10 | `ranger_thucvat_10_beam_cannon` | `ranger_thucvat_10_beam_cannon` | `ranger_thucvat_10_beam_cannon_v1` | 73% Nhẹ | 100% Trùng 100% | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Pháo · icon theo luật mới (lô 2), vẽ clip |
| `ranger_gio_10_beam_cannon` | Chùm Pháo | Xạ thủ · Pháo tia · Gió · 10 | `ranger_gio_10_beam_cannon` | `ranger_gio_10_beam_cannon` | `ranger_gio_10_beam_cannon_v1` | 72% Nhẹ | 100% Trùng 100% | icon mint · clip mint · Gió ✔ | H-Gió + K-Pháo · icon theo luật mới (lô 2) |
| `ranger_thucvat_20_beam_cannon` | Lưới Năng Lượng | Xạ thủ · Pháo tia · Thực vật · 20 | `ranger_thucvat_20_beam_cannon` | `ranger_thucvat_20_beam_cannon` | `ranger_thucvat_20_beam_cannon_v1` | 62% Nhẹ | 100% Trùng 100% | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Pháo · icon theo luật mới (lô 2) |
| `ranger_gio_20_beam_cannon` | Pháo Chẻ Ba | Xạ thủ · Pháo tia · Gió · 20 | `ranger_gio_20_beam_cannon` | `ranger_gio_20_beam_cannon` | `ranger_gio_20_beam_cannon_v1` | 70% Nhẹ | 100% Trùng 100% | icon mint · clip mint · Gió ✔ | H-Gió + K-Pháo · icon theo luật mới (lô 2) |
| `ranger_thucvat_30_beam_cannon` | Trói Năng Lượng | Xạ thủ · Pháo tia · Thực vật · 30 | `ranger_thucvat_30_beam_cannon` | `ranger_thucvat_30_beam_cannon` | `ranger_thucvat_30_gun` | 75% Vừa | 45% Nhẹ | icon lime · clip lime · Thực vật ✗ | H-Thực vật + K-Pháo · vẽ lại icon |
| `ranger_gio_30_beam_cannon` | Lốc Pháo | Xạ thủ · Pháo tia · Gió · 30 | `ranger_gio_30_beam_cannon` | `ranger_gio_30_beam_cannon` | `ranger_gio_30_gun` | 69% Nhẹ | 51% Nhẹ | icon mint · clip mint · Gió ✔ | H-Gió + K-Pháo · icon theo luật mới (lô 2) |
| `ranger_thucvat_40_beam_cannon` | Pháo Hạt Nổ | Xạ thủ · Pháo tia · Thực vật · 40 | `ranger_thucvat_40_beam_cannon` | `ranger_thucvat_40_beam_cannon` | `ranger_thucvat_40_gun` | 70% Nhẹ | 65% Nhẹ | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Pháo · icon theo luật mới (lô 2) |
| `ranger_gio_40_beam_cannon` | Mưa Pháo | Xạ thủ · Pháo tia · Gió · 40 | `ranger_gio_40_beam_cannon` | `ranger_gio_40_beam_cannon` | `ranger_gio_40_gun` | 65% Nhẹ | 38% Nhẹ | icon mint · clip mint · Gió ✔ | H-Gió + K-Pháo · icon theo luật mới (lô 2) |
| `ranger_thucvat_50_beam_cannon` | Rừng Pháo | Xạ thủ · Pháo tia · Thực vật · 50 | `ranger_thucvat_50_beam_cannon` | `ranger_thucvat_50_beam_cannon` | `ranger_thucvat_50_crossbow` | 67% Nhẹ | 43% Nhẹ | icon lime · clip lime · Thực vật ✔ | H-Thực vật + K-Pháo · icon theo luật mới (lô 2) |
| `ranger_gio_50_beam_cannon` | Bão Pháo | Xạ thủ · Pháo tia · Gió · 50 | `ranger_gio_50_beam_cannon` | `ranger_gio_50_beam_cannon` | `ranger_gio_50_gun` | 68% Nhẹ | 50% Nhẹ | icon mint · clip mint · Gió ✔ | H-Gió + K-Pháo · icon theo luật mới (lô 2) |
| `guardian_kim_10_hammer_v1` | Giáp Búa Nhanh | Hộ vệ · Búa · Kim · 10 · dạng 2 | `guardian_kim_10_hammer_v1` | `guardian_kim_10_hammer` | `guardian_kim_10_hammer` | 72% Nhẹ | 100% Trùng 100% | icon thép-cyan · clip = dạng 1 · Kim ✗ | H-Kim + K-Búa + D2 · icon theo luật mới (lô 2), vẽ clip |
| `guardian_tho_10_hammer_v1` | Giáp Đá Hồi | Hộ vệ · Búa · Thổ · 10 · dạng 2 | `guardian_tho_10_hammer_v1` | `guardian_tho_10_hammer` | `guardian_tho_10_hammer` | 65% Nhẹ | 100% Trùng 100% | icon nâu đất · clip = dạng 1 · Thổ ✗ | H-Thổ + K-Búa + D2 · icon theo luật mới (lô 2), vẽ clip |
| `guardian_kim_20_hammer_v1` | Búa Lao Xa | Hộ vệ · Búa · Kim · 20 · dạng 2 | `guardian_kim_20_hammer_v1` | `guardian_kim_20_hammer` | `guardian_kim_20_hammer` | 69% Nhẹ | 100% Trùng 100% | icon thép-cyan · clip = dạng 1 · Kim ✗ | H-Kim + K-Búa + D2 · icon theo luật mới (lô 2), vẽ clip |
| `guardian_tho_20_hammer_v1` | Chấn Địa Hẹp | Hộ vệ · Búa · Thổ · 20 · dạng 2 | `guardian_tho_20_hammer_v1` | `guardian_tho_20_hammer` | `guardian_tho_20_hammer` | 68% Nhẹ | 100% Trùng 100% | icon nâu đất · clip = dạng 1 · Thổ ✗ | H-Thổ + K-Búa + D2 · icon theo luật mới (lô 2), vẽ clip |
| `mage_lua_10_scepter_v1` | Lửa Đôi | Pháp sư · Gậy 2 tay · Lửa · 10 · dạng 2 | `mage_lua_10_scepter_v1` | `mage_lua_10_scepter` | `mage_lua_10_scepter` | 76% Vừa | 100% Trùng 100% | icon cam-đỏ · clip = dạng 1 · Lửa ✗ | H-Lửa + K-Gậy2 + D2 · vẽ lại icon, vẽ clip |
| `mage_bang_10_scepter_v1` | Băng Xuyên | Pháp sư · Gậy 2 tay · Băng · 10 · dạng 2 | `mage_bang_10_scepter_v1` | `mage_bang_10_scepter` | `mage_bang_10_scepter` | 80% Nặng | 100% Trùng 100% | icon cyan-trắng · clip = dạng 1 · Băng ✗ | H-Băng + K-Gậy2 + D2 · vẽ lại icon, vẽ clip |
| `mage_set_10_scepter_v1` | Sét Lan | Pháp sư · Gậy 2 tay · Sét · 10 · dạng 2 | `mage_set_10_scepter_v1` | `mage_set_10_scepter` | `mage_set_10_scepter` | 76% Vừa | 100% Trùng 100% | icon tím-trắng · clip = dạng 1 · Sét ✗ | H-Sét + K-Gậy2 + D2 · vẽ lại icon, vẽ clip |
| `mage_lua_20_scepter_v1` | Lửa Lan Xa | Pháp sư · Gậy 2 tay · Lửa · 20 · dạng 2 | `mage_lua_20_scepter_v1` | `mage_lua_20_scepter` | `mage_lua_20_scepter` | 73% Nhẹ | 100% Trùng 100% | icon cam-đỏ · clip = dạng 1 · Lửa ✗ | H-Lửa + K-Gậy2 + D2 · icon theo luật mới (lô 2), vẽ clip |
| `mage_bang_20_scepter_v1` | Băng Đóng | Pháp sư · Gậy 2 tay · Băng · 20 · dạng 2 | `mage_bang_20_scepter_v1` | `mage_bang_20_scepter` | `mage_bang_20_scepter` | 61% Nhẹ | 100% Trùng 100% | icon cyan-trắng · clip = dạng 1 · Băng ✗ | H-Băng + K-Gậy2 + D2 · icon theo luật mới (lô 2), vẽ clip |
| `mage_set_20_scepter_v1` | Sét Tập Trung | Pháp sư · Gậy 2 tay · Sét · 20 · dạng 2 | `mage_set_20_scepter_v1` | `mage_set_20_scepter` | `mage_set_20_scepter` | 75% Vừa | 100% Trùng 100% | icon tím-trắng · clip = dạng 1 · Sét ✗ | H-Sét + K-Gậy2 + D2 · vẽ lại icon, vẽ clip |
| `ranger_thucvat_10_gun_v1` | Đạn Lá Nổ | Xạ thủ · Súng · Thực vật · 10 · dạng 2 | `ranger_thucvat_10_gun_v1` | `ranger_thucvat_10_gun` | `ranger_thucvat_10_gun` | 77% Vừa | 100% Trùng 100% | icon lime · clip = dạng 1 · Thực vật ✗ | H-Thực vật + K-Súng + D2 · vẽ lại icon, vẽ clip |
| `ranger_gio_10_gun_v1` | Quạt Đạn Gió | Xạ thủ · Súng · Gió · 10 · dạng 2 | `ranger_gio_10_gun_v1` | `ranger_gio_10_gun` | `ranger_gio_10_gun` | 72% Nhẹ | 100% Trùng 100% | icon mint · clip = dạng 1 · Gió ✗ | H-Gió + K-Súng + D2 · icon theo luật mới (lô 2), vẽ clip |
| `ranger_thucvat_20_gun_v1` | Lưới Dây Trói | Xạ thủ · Súng · Thực vật · 20 · dạng 2 | `ranger_thucvat_20_gun_v1` | `ranger_thucvat_20_gun` | `ranger_thucvat_20_gun` | 79% Vừa | 100% Trùng 100% | icon lime · clip = dạng 1 · Thực vật ✗ | H-Thực vật + K-Súng + D2 · vẽ lại icon, vẽ clip |
| `ranger_gio_20_gun_v1` | Tia Gió Dài | Xạ thủ · Súng · Gió · 20 · dạng 2 | `ranger_gio_20_gun_v1` | `ranger_gio_20_gun` | `ranger_gio_20_gun` | 74% Nhẹ | 100% Trùng 100% | icon mint · clip = dạng 1 · Gió ✗ | H-Gió + K-Súng + D2 · icon theo luật mới (lô 2), vẽ clip |
| `ranger_thucvat_10_crossbow_v1` | Nỏ Lá Nổ | Xạ thủ · Nỏ · Thực vật · 10 · dạng 2 | `ranger_thucvat_10_crossbow_v1` | `ranger_thucvat_10_crossbow` | `ranger_thucvat_10_crossbow` | 74% Vừa | 100% Trùng 100% | icon lime · clip = dạng 1 · Thực vật ✗ | H-Thực vật + K-Nỏ + D2 · vẽ lại icon, vẽ clip |
| `ranger_gio_10_crossbow_v1` | Nỏ Gió Nhanh | Xạ thủ · Nỏ · Gió · 10 · dạng 2 | `ranger_gio_10_crossbow_v1` | `ranger_gio_10_crossbow` | `ranger_gio_10_crossbow` | 75% Vừa | 100% Trùng 100% | icon mint · clip = dạng 1 · Gió ✗ | H-Gió + K-Nỏ + D2 · vẽ lại icon, vẽ clip |
| `ranger_thucvat_20_crossbow_v1` | Bẫy Nỏ Gai | Xạ thủ · Nỏ · Thực vật · 20 · dạng 2 | `ranger_thucvat_20_crossbow_v1` | `ranger_thucvat_20_crossbow` | `ranger_thucvat_20_crossbow` | 69% Nhẹ | 100% Trùng 100% | icon lime · clip = dạng 1 · Thực vật ✗ | H-Thực vật + K-Nỏ + D2 · icon theo luật mới (lô 2), vẽ clip |
| `ranger_gio_20_crossbow_v1` | Nỏ Chẻ Ba | Xạ thủ · Nỏ · Gió · 20 · dạng 2 | `ranger_gio_20_crossbow_v1` | `ranger_gio_20_crossbow` | `ranger_gio_20_crossbow` | 76% Vừa | 100% Trùng 100% | icon mint · clip = dạng 1 · Gió ✗ | H-Gió + K-Nỏ + D2 · vẽ lại icon, vẽ clip |
| `ranger_thucvat_10_beam_cannon_v1` | Pháo Lá Nặng | Xạ thủ · Pháo tia · Thực vật · 10 · dạng 2 | `ranger_thucvat_10_beam_cannon_v1` | `ranger_thucvat_10_beam_cannon` | `ranger_thucvat_10_beam_cannon` | 73% Nhẹ | 100% Trùng 100% | icon lime · clip = dạng 1 · Thực vật ✗ | H-Thực vật + K-Pháo + D2 · icon theo luật mới (lô 2), vẽ clip |
| `ranger_gio_10_beam_cannon_v1` | Pháo Gió Nhanh | Xạ thủ · Pháo tia · Gió · 10 · dạng 2 | `ranger_gio_10_beam_cannon_v1` | `ranger_gio_10_beam_cannon` | `ranger_gio_10_beam_cannon` | 72% Nhẹ | 100% Trùng 100% | icon mint · clip = dạng 1 · Gió ✗ | H-Gió + K-Pháo + D2 · icon theo luật mới (lô 2), vẽ clip |
| `ranger_thucvat_20_beam_cannon_v1` | Lưới Choáng | Xạ thủ · Pháo tia · Thực vật · 20 · dạng 2 | `ranger_thucvat_20_beam_cannon_v1` | `ranger_thucvat_20_beam_cannon` | `ranger_thucvat_20_beam_cannon` | 62% Nhẹ | 100% Trùng 100% | icon lime · clip = dạng 1 · Thực vật ✗ | H-Thực vật + K-Pháo + D2 · icon theo luật mới (lô 2), vẽ clip |
| `ranger_gio_20_beam_cannon_v1` | Pháo Gió Nổ | Xạ thủ · Pháo tia · Gió · 20 · dạng 2 | `ranger_gio_20_beam_cannon_v1` | `ranger_gio_20_beam_cannon` | `ranger_gio_20_beam_cannon` | 70% Nhẹ | 100% Trùng 100% | icon mint · clip = dạng 1 · Gió ✗ | H-Gió + K-Pháo + D2 · icon theo luật mới (lô 2), vẽ clip |

## 5. Ước số hình và chia việc
| Lô | Việc | Số | Người | Ghi chú |
|---|---|---|---|---|
| 0 | Bảng luật §3 thành trang mẫu (7 họ hình × 8 ký hiệu, 1 icon mẫu mỗi ô có thật) | 1 trang | Dom | Harry duyệt trước khi vẽ hàng loạt |
| 1 | Icon bắt buộc (máy cờ Nặng/Vừa): Gậy 2 tay 9, Nỏ 9, Súng 5, Pháo 1 (gồm 8 icon dạng 2) | 24 | Heather | theo 9 ảnh nhóm §2.1 |
| 1 | Clip dạng 2 nhẹ (22) + clip vũ khí Vừa/Nặng (10) + Xạ thủ Thực vật cấp 10 khác Gió (3) | 35 | Dom | `fx_skills` / `fx_skills_ranger`; dạng 2 cần Dev nối clip `<id>_v1` (ngoài thẻ này) |
| 2 | Icon còn lại của 77 icon vũ khí theo luật mới (Búa 14, Gậy 2 tay 12, Súng 9, Nỏ 5, Pháo 13) | 53 | Heather 26 · Dom 27 | để cả bộ cùng một luật; làm sau khi lô 1 qua duyệt |
| — | Bộ gốc Kiếm / Gậy 1 tay / Cung (35 icon + clip) | 0 | — | giữ làm mẫu; chỉ sửa nếu lệch §3.1 |
Tổng: **77 icon** (24 bắt buộc + 53 đồng bộ) · **35 clip**.

## 6. DQ mở
| Mã | Câu | Mặc định nếu không trả lời |
|---|---|---|
| DQ-391-1 | Lô 2 (53 icon "nên vẽ" cho đồng bộ) có làm trong 0.9.x không? | Làm sau lô 1, cùng đợt nếu còn chỗ |
| DQ-391-2 | Hình vũ khí nhỏ ở góc icon (≤ 15%) có giữ không? | Giữ để trẻ nhận vũ khí |
| DQ-391-3 | Dạng 2 có clip riêng (đổi quyết định WEAPON-SKILL-VARIANTS §1.6 "chỉ icon là mới") cần PO ghi lại | Theo H-40 L04 mặc định "vẽ biến thể nhẹ"; PO (Mia) ghi PO-DECISIONS |

## Lịch sử
- v1.00 · 2026-12-29 · tạo mới: đo trùng icon / clip bằng pHash + màu + phần hình dùng lại trên release/0.9.2, bảng 112 chiêu, 9 ảnh nhóm, ước số và chia việc · (Designer) Dom, K-251229-391
