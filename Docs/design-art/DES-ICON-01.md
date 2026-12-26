# DES-ICON-01 · Bộ icon hệ thống gaming (ICON-01)
Phiên bản: v1.00 · 2026-12-26 · (Designer) Dom · thẻ K-251226-43 (REL-0.4.2)

Nguồn: Harry 26/12 ("icon balo, người chơi… cần chỉn chu lại cho đẹp"); DECISIONS ICON-01, SKL-UI-02 (DQ-3); code nhánh feat/0.4.2 lúc 26/12 13:40 (src/ui, TouchControls, HudScene); atlas `public/assets/atlases/icons_*`.
Tấm icon: `des-icon-01/icons-sheet.png` (mỗi icon ở 96 · 44 · 30 px). Trước/sau: `des-icon-01/{before,after}-{cancu,balo,hud}-{667x375,932x430}.png`.

## 1. Hiện trạng (rà 26/12)
- Giao diện DOM có **~110 loại emoji / ký tự** khác nhau (đếm bằng script trên `src/ui/*.tsx`, TouchControls, HudScene, App.ts): `→` 83 chỗ, `✖` 25, `✓/✔/✅` 59, `🔒` 22, `⏳` 16, `🔊` 14, `🎒` 9, `🔄` 9…
- Atlas có sẵn: `icons_core` (coin, heart, mana, exp, potion_*, rarity_*, pause, quest_marker…), `icons_items`, `icons_portraits`, `icons_skills`. Phong cách atlas = viền mực đậm + khối 2 tông + glow (đúng hướng "anh hùng ngầu").
- Vấn đề: cùng một hàng nút trộn 3 phong cách: emoji Apple (🎒 🛒 ⚒️ 🐾 🏅, màu dễ thương, đổi theo máy iOS/Android), ký tự chữ (`II` `▣` `?` `✚` `E`), icon atlas (vàng, độ hiếm). Emoji trên Android/Windows ra hình khác hẳn → không kiểm soát được.
- Nút "Chơi cùng" dùng ảnh PNG riêng `public/icons/icon-choi-cung-96.png` (ngoài atlas).

| Màn | Vị trí | Icon hiện tại | Nguồn | Đánh giá | Đề xuất (frame mới) |
|---|---|---|---|---|---|
| Căn cứ | tab Balo | 🎒 | emoji | balo đỏ dễ thương, lệch tông | `icons_ui/bag` |
| Căn cứ | tab Cửa hàng | 🛒 | emoji | xe đẩy siêu thị, không "game" | `icons_ui/shop` |
| Căn cứ | tab Xưởng | ⚒️ | emoji | mảnh, khó thấy ở 26 px | `icons_ui/forge` |
| Căn cứ | tab Đồng hành | 🐾 | emoji | dấu chân mèo dễ thương | `icons_ui/pet` |
| Căn cứ | tab Bộ sưu tập | 🏅 | emoji | được, nhưng khác bộ | `icons_ui/collection` |
| Căn cứ | khoá tab / món | 🔒 | emoji | ổ khoá Apple nhỏ, mờ trên nền tối | `icons_ui/lock` |
| Căn cứ | ô vàng | coin | atlas `icons_core` | tốt, giữ | giữ `icons_core/coin` |
| Căn cứ | sắp theo độ hiếm | 💎 | emoji | lệch bộ | `icons_ui/gem` |
| Balo | chân dung người chơi | `<class>_<gender>` | atlas `icons_portraits` | tốt, giữ | giữ |
| Balo | HP / Mana | heart, mana | atlas `icons_core` | tốt, giữ | giữ |
| Balo | nút Đóng / Về ▶ | chữ + ▶ | ký tự | được | (tuỳ) `icons_ui/back` cạnh chữ |
| HUD mê cung | Tạm dừng | `II` | chữ | thô, không phải icon | `icons_ui/hud_pause` |
| HUD mê cung | Balo | `▣` | ký tự | trẻ không hiểu ô vuông | `icons_ui/bag` |
| HUD mê cung | Gợi ý | `?` | chữ | ý "hỏi" ≠ "chỉ đường" | `icons_ui/hint` (la bàn) |
| HUD mê cung | Máu | `✚` | ký tự | được nhưng có sẵn bình máu atlas | `icons_core/potion_hp` (có sẵn) |
| HUD mê cung | Dùng (E) | `E` | chữ | trẻ chưa biết đọc không hiểu | `icons_ui/interact` |
| HUD mê cung | Đèn lồng | 🏮 | emoji | đèn lồng đỏ Tết, lệch bộ | `icons_ui/lantern` |
| HUD mê cung | Giúp bạn | 🤝 | emoji | tay da vàng Apple | `icons_ui/help` |
| HUD mê cung | bản đồ nhỏ (canvas) | 🗺 | emoji Phaser text | phụ thuộc font máy | `icons_ui/map` |
| HUD mê cung | huy hiệu đèn | `🏮 Ns` | emoji text | như trên | `icons_ui/lantern` 16 px + chữ số |
| HUD mê cung | mạng / chờ chủ phòng | 📡 / ⏸👑 | emoji text | như trên | `icons_ui/net`, `icons_ui/crown` |
| Màn chính | Chơi cùng | PNG riêng | `public/icons` | ngoài atlas, nét mảnh | `icons_ui/coop` |
| Màn chính | Cài đặt | chữ "Cài đặt" (không icon); tiêu đề ⚙️ | chữ / emoji | thiếu icon cho trẻ chưa đọc | `icons_ui/settings` |
| Màn chính / thắng | Đổi người chơi | 👥 | emoji | lệch bộ | `icons_ui/switch_player` |
| Màn chính / Cài đặt | Cập nhật bản mới | 🔄 | emoji | mũi tên xanh dương Apple | `icons_ui/update` |
| Hành trình | Mê cung / Cốt truyện / Căn cứ | 🗺 📜 🎒 | emoji | lệch bộ | `map`, `story`, `base` |
| Hành trình | Chỗ an toàn | 💾 | emoji | đĩa mềm, trẻ không biết | `icons_ui/save` (trạm sạc) |
| Cài đặt | Âm thanh / Tắt tiếng | 🔊 / 🔇 | emoji | lệch bộ | `sound_on` / `sound_off` |
| Sảnh | đội trưởng / mạng / sẵn sàng / huỷ | 👑 📡 ✅ ✖ | emoji | lệch bộ | `crown`, `net`, `ok`, `close` |

## 2. Ngôn ngữ thiết kế (cùng bộ icon chiêu DES-SKILL-01)
- Lưới 64×64, nền trong suốt; viền mực `#14122B` dày 3.5–4 (đường mảnh nhất 2); khối 2 tông (mặt sáng + mặt tối nửa phải); 1 vệt sáng trắng góc trên trái; quầng glow màu nhóm phía sau.
- Dáng góc cạnh kiểu giáp/robot (bát giác, lục giác, vát góc), **không** bo tròn mềm, không mắt/mặt cười.
- Màu theo nhóm: hệ thống/điều hướng = cyan `#2DE2FF`; tiền/thưởng = vàng `#FFD23F`; đồng ý/làm mới = lime `#9BFF3C`; huỷ/nguy hiểm = cam `#FF7A1A`; đội/đồng hành = tím `#B98CFF`; màu đội (cam/xanh/lime) cho mũ 3 anh hùng.
- **Khung tối bo góc do nút vẽ**, không nằm trong icon (giống icon chiêu nằm trong `skill_frame`): nút HUD/tab giữ nền hiện có (`--panel`, viền `--line`, chọn = viền cyan + glow `0 0 10px rgba(45,226,255,.45)`).
- Cỡ hiển thị: tab Căn cứ 26 px; nút HUD 30 px (nút trên cùng 26 px, nút Dùng 34 px); chip/huy hiệu 16–20 px. Đã soát ở 44 và 30 px (tấm icon): mọi hình còn đọc được; `coop`, `forge`, `switch_player` nhiều chi tiết nhất — không dùng dưới 24 px.

## 3. Bộ icon mới (atlas mới `icons_ui`, bundle `core`, 28 frame)
Nguồn vẽ: `art/src/icons_ui.mjs` → `art/icons/icons_ui/*.svg` → `npm run assets` → `public/assets/atlases/icons_ui{,@2x}.{png,json}`. Không đổi tên frame cũ nào; `Icon` DOM tự nạp mọi atlas `icons_*` từ manifest; Phaser nạp theo bundle `core`.

| Nhóm | Frame |
|---|---|
| Tab Căn cứ | `bag` `shop` `forge` `pet` `collection` |
| Hệ thống | `settings` `coop` `player` `switch_player` `update` `base` `map` `story` `save` `lock` `gem` `sound_on` `sound_off` |
| Hành động | `ok` `close` `back` |
| Mạng / đội | `net` `crown` `help` |
| HUD mê cung | `hud_pause` `lantern` `interact` `hint` |

Thêm: `icons_skills/atk_hammer` **vẽ lại** (DQ-3): búa vung chéo + 2 vệt vung + sao nện góc dưới trái — khác dáng `thunder_step_2_v` (búa đứng thẳng + vòng sóng). Tên frame giữ nguyên.

## 4. Danh sách chỗ Dev cần thay (cho thẻ Dev sau)
Cách thay DOM: `<Icon atlas="icons_ui" frame="…" size={N} />` (import từ `./icons`); khoá tab/món: đặt icon tuyệt đối góc trên phải nút. Phaser: `frameSource(this,'icons_ui',…)` như `icons_core` ở HudScene:177. Giữ `aria-label` / `title` / `data-testid` hiện có (selector test không đổi).

| # | Tệp:dòng | Hiện | Thay bằng | Cỡ |
|---|---|---|---|---|
| 1 | src/ui/base.tsx:64,66 | `ico: '🎒'` | `icons_ui/bag` (đổi `ico` thành tên frame, render `<Icon>` ở dòng 93) | 26 |
| 2 | src/ui/base.tsx:67 | `🛒` | `icons_ui/shop` | 26 |
| 3 | src/ui/base.tsx:68 | `⚒️` | `icons_ui/forge` | 26 |
| 4 | src/ui/base.tsx:69 | `🐾` | `icons_ui/pet` | 26 |
| 5 | src/ui/base.tsx:70 | `🏅` | `icons_ui/collection` | 26 |
| 6 | src/ui/base.tsx:94 | `🔒` (bt-lock) | `icons_ui/lock`, absolute top:-4 right:-4 | 16 |
| 7 | src/ui/base.tsx:304, 1025, 1175 | `🔒` | `icons_ui/lock` | 14–20 |
| 8 | src/ui/base.tsx:206 | `💎` sắp độ hiếm | `icons_ui/gem` | 18 |
| 9 | src/game/input/TouchControls.ts:178 | `'II'` Dừng | `icons_ui/hud_pause` (vẽ vào `tb-key` bằng span `.icon` hoặc canvas như ô chiêu) | 26 |
| 10 | src/game/input/TouchControls.ts:180 | `'▣'` Balo | `icons_ui/bag` | 26 |
| 11 | src/game/input/TouchControls.ts:182 | `'?'` Gợi ý | `icons_ui/hint` | 26 |
| 12 | src/game/input/TouchControls.ts:161 | `'✚'` Máu | `icons_core/potion_hp` | 30 |
| 13 | src/game/input/TouchControls.ts:158 | `'E'` Dùng | `icons_ui/interact` (giữ nhãn "Dùng") | 34 |
| 14 | src/game/input/TouchControls.ts:171 | `'🏮'` | `icons_ui/lantern` | 30 |
| 15 | src/game/input/TouchControls.ts:167 | `'🤝'` | `icons_ui/help` | 30 |
| 16 | src/game/scenes/HudScene.ts:702 | text `🗺` | image `icons_ui/map` | 16 |
| 17 | src/game/scenes/HudScene.ts:860 | `🏮 ${s}s` | image `icons_ui/lantern` 16 + text `${s}s` | 16 |
| 18 | src/game/scenes/HudScene.ts:441 | `⏸👑` / `📡` | image `icons_ui/crown` / `icons_ui/net` | 18 |
| 19 | src/ui/icons.tsx:109-111 | `CoopIcon` = PNG | `<Icon atlas="icons_ui" frame="coop" size={size}/>` (giữ prop `portrait` dùng PNG 256 cho sảnh tới khi có bản lớn) | 28–40 |
| 20 | src/ui/screens.tsx:640, 849 | chữ "Cài đặt" | thêm `icons_ui/settings` trước chữ | 24 |
| 21 | src/ui/settings.tsx:179 | `⚙️` tiêu đề | `icons_ui/settings` | 32 |
| 22 | src/ui/victory.tsx:96 | `👥` | `icons_ui/switch_player` | 28 |
| 23 | src/ui/updateChip.tsx:17, 34, 38 | `🔄` | `icons_ui/update` | 24 |
| 24 | src/ui/lobby.tsx:42, 675, 693 | `🔄` | `icons_ui/update` | 24 |
| 25 | src/ui/screens.tsx:321 / 324 / 328 | `🗺` `📜` `🎒` | `map` / `story` / `base` | 22 |
| 26 | src/ui/screens.tsx:306, 621 | `💾` | `icons_ui/save` | 18 |
| 27 | src/ui/screens.tsx:296, 522, 864 | `🔒` | `icons_ui/lock` | 20–24 |
| 28 | src/ui/settings.tsx:76, 169 | `🔇` / `🔊` | `sound_off` / `sound_on` | 22 |
| 29 | src/ui/lobby.tsx:249 | `👑` | `icons_ui/crown` | 20 |
| 30 | src/ui/lobby.tsx:40, 41, 85, 90, 239, 690 | `📡` | `icons_ui/net` | 20 |
| 31 | src/ui/lobby.tsx:239 · src/ui/trade.tsx:43 | `✅` / `✔` sẵn sàng/xong | `icons_ui/ok` | 20 |
| 32 | src/ui/lobby.tsx:90, 690 · trade.tsx:47 | `✖` lỗi/huỷ | `icons_ui/close` | 20 |

Ngoài danh sách (giữ emoji ở đợt này, đề xuất đợt sau): mũi tên `→ ➜` trong câu chữ, emoji cảm xúc (😴 🙈), icon nội dung (💀 độ khó, 🏁 đua, 🧪 bình trong mô tả), Cẩm nang.

## 5. Trạng thái / ma trận
| Trạng thái | Cách hiển thị |
|---|---|
| Bình thường | icon màu đầy đủ trên nền nút |
| Đang chọn (tab) | viền cyan 2 px + glow; icon không đổi |
| Khoá | icon gốc `filter: grayscale(.6) brightness(.8)` + `lock` 16 px góc trên phải (không thay icon gốc bằng ổ khoá — bé vẫn biết tab là gì) |
| Vô hiệu / hồi chiêu | `opacity: .45` (như ô chiêu) |
| Thiếu frame (atlas chưa tải) | `Icon` hiện ô `.icon.ph` cùng cỡ → không nhảy layout; giữ `aria-label` |
| Giảm chuyển động | icon tĩnh, glow là ảnh tĩnh — không có animation |

## 6. Kiểm bằng máy
- Lệnh: `node -e` đọc `public/assets/atlases/icons_ui.json` và `icons_ui@2x.json`, so với 28 tên SVG trong `art/icons/icons_ui/` (xem mục Bằng chứng trong báo cáo thẻ) → kết quả ghi ở §8.
- Trước/sau: 6 cặp ảnh 667×375 và 932×430; script đo tab/nút HUD: 0 nút < 44 px, không cuộn dọc trang.

## 7. DQ mở
| ID | Câu hỏi | Mặc định đề xuất | Người chốt |
|---|---|---|---|
| DQ-IC-1 | Nút Dùng: bỏ chữ `E` trên cảm ứng, chỉ icon + nhãn "Dùng"? | Có (bàn phím vẫn hiện E) | Jarvis/PO |
| DQ-IC-2 | `CoopIcon` bản 256 ở sảnh: vẽ lại theo bộ mới? | Đợt sau; giờ dùng frame `coop` cho mọi cỡ ≤ 64 | Jarvis |
| DQ-IC-3 | Icon vùng cho thẻ sảnh (DQ-PM-01) | Đợt sau, cùng ICON-01 | Jarvis |

## 8. Bằng chứng
- Đóng atlas: `node tools/asset-pipeline/build.mjs` → `✓ 66 atlas, 870 clip → public/assets/manifest.json` (exit 0). Ảnh `tiles_sun_moon_castle*.png`, `art/_preview/props_quest.png` bị ghi lại không đổi nội dung → đã trả về bản git.
- Kiểm frame (lệnh `node -e` so `art/icons/icons_ui/*.svg` với JSON atlas):
  - `icons_ui.json frames 28 / 28 thiếu 0 scale 1 464x262`
  - `icons_ui@2x.json frames 28 / 28 thiếu 0 scale 2 880x507`
  - `manifest icons_ui: true bundle core: true`
  - `icons_skills frame giống tên: true 26 atk_hammer: true` (không mất / đổi tên frame cũ)
- Trước/sau: Playwright cổng 5391, viewport 667×375 và 932×430 ×2, safe-area 47/21: mỗi màn `docScroll:false`, nút tab/HUD < 44 px: 0. Ảnh "sau" là mockup: thay emoji bằng SVG mới qua CSS/DOM trong trang thật (chưa sửa src). Ở HUD, nút Đèn lồng và Giúp bạn được bật hiện trên cả hai ảnh để so sánh.

## Lịch sử
- v1.00 · 2026-12-26 · tạo: rà icon hệ thống, 28 icon `icons_ui` + atk_hammer vẽ lại, trước/sau 3 màn, danh sách thay cho Dev · (Designer) Dom, K-251226-43
