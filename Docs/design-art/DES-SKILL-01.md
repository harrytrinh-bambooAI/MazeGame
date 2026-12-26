# DES-SKILL-01 · Icon riêng cho từng chiêu + pop-up mô tả chiêu
Phiên bản: v1.00 · 2026-12-26 · (Designer) Dom · thẻ K-251226-41 (REL-0.4.2) · nguồn: DECISIONS SKL-UI-01 (Harry 26/12 12:35)

Nguồn đã đọc (nhánh `feat/0.4.2`, 26/12): `src/content/data/skills.json` (18 chiêu), `weaponTypes.json` (8 vũ khí), `progression.json` (`skillUnlocks`), `public/assets/atlases/icons_skills*.json` (trước khi sửa: 15 khung), `art/src/skills_packs.mjs` (nguồn vẽ icon + clip), `tools/asset-pipeline/build.mjs`, `src/game/scenes/HudScene.ts` (`setSlotIcon`, `iconFrame`, J `icon: null`), `src/ui/base.tsx:616-626`, `src/ui/styles.css` (`:root`). Ảnh nền mockup: `Docs/design-art/ui-review-01/after-03-hud-*.png` (26/12, HUD cảm ứng).

## 1. Bảng rà: id chiêu → khung atlas

Khung = `icons_skills/<id>` (code tra theo id, không cần đổi tên). "Trước" = atlas trước thẻ này; "Sau" = sau khi đóng lại atlas.

| id | Lớp · phím · mở | Ý chiêu | Trước | Sau | Kết luận |
|---|---|---|---|---|---|
| star_shield_intro | Hộ vệ · K · Cấp 3 | khiên chặn phía trước | thiếu (HUD hiện chữ K) | **mới**: khiên lục giác trơn + cung chắn | đã vẽ |
| leaf_arrow_intro | Xạ thủ · K · Cấp 3 | nạp lực, bắn 1 mũi mạnh | thiếu | **mới**: mũi tên đầu lá + vòng nạp lực, không vòng xuyên | đã vẽ |
| fire_spark | Pháp sư · K · Cấp 3 | đốm lửa, nổ nhỏ | thiếu | **mới**: đốm lửa thoi nhọn + chớp nổ nhỏ | đã vẽ |
| star_shield_1 | Hộ vệ · K · Cấp 20 | khiên + phản công tia sao | khiên lục giác + tia sao | giữ | đạt |
| leaf_arrow_1 | Xạ thủ · K · Cấp 20 | tên xuyên mọi quái | tên lá xuyên 2 vòng | giữ | đạt |
| fireball_1 | Pháp sư · K · Cấp 20 | cầu lửa nổ vùng | cầu lửa + vòng tia | giữ | đạt |
| thunder_step_2 | Hộ vệ · L · Cấp 40 | lao ngắn, đẩy quái | giày sấm + vệt tốc độ | giữ | đạt |
| vine_trap_2 | Xạ thủ · L · Cấp 40 | lưới làm chậm vùng | đĩa bẫy + dây leo | giữ | đạt |
| ice_ring_2 | Pháp sư · L · Cấp 40 | vòng băng làm chậm | vòng tinh thể băng | giữ | đạt |
| light_dome_3 | Hộ vệ · Space · Cấp 50 | vòm che quanh mình | vòm lục giác | giữ | đạt |
| star_rain_3 | Xạ thủ · Space · Cấp 50 | sao rơi 3 đợt | 3 sao rơi | giữ | đạt |
| light_storm_3 | Pháp sư · Space · Cấp 50 | 3 đợt cột sáng | 3 cột sáng | giữ | đạt |
| star_shield_1_v | Hộ vệ · K · sách | khiên neo chắn đạn cho đội | tường 3 khiên cắm đất | giữ | đạt |
| thunder_step_2_v | Hộ vệ · L · sách | búa nện, choáng xung quanh | búa sấm + sóng chấn | giữ | đạt |
| leaf_arrow_1_v | Xạ thủ · K · sách | 3 tên hình quạt | 3 tên toả quạt | giữ | đạt |
| vine_trap_2_v | Xạ thủ · L · sách | trói quái đầu tiên | cọc quấn dây | giữ | đạt |
| fireball_1_v | Pháp sư · K · sách | cầu lửa nảy 3 lần | 3 cầu lửa nảy | giữ | đạt |
| ice_ring_2_v | Pháp sư · L · sách | tường băng 3 ô | tường 3 lăng trụ băng | giữ | đạt |

Đòn J theo vũ khí (không phải id chiêu; HUD hiện chữ "Chém/Bắn…", `icon: null`). Khung mới tên `atk_<weaponTypes.id>`:

| Khung | Vũ khí | Hình | Ghi chú |
|---|---|---|---|
| atk_sword | Kiếm | lưỡi kiếm chéo + vệt chém cung cyan | |
| atk_hammer | Búa | búa tạ nện + sóng vàng | khác `thunder_step_2_v`: không sét, không vòng cyan |
| atk_bow | Cung | cung giương dọc + tên lá | |
| atk_crossbow | Nỏ | nỏ ngang có báng + tên ngắn | |
| atk_beam_cannon | Pháo tia sáng | nòng pháo + chùm tia vàng | |
| atk_gun | Súng ánh sáng | súng ngắn + chớp nòng cyan | |
| atk_wand | Gậy phép | gậy chéo đầu tinh thể tím + cầu phép | |
| atk_scepter | Quyền trượng | trượng dài, đỉnh lục giác sáng | |

Tổng: 18/18 chiêu và 8/8 đòn J có khung (trước: 15/18 và 0/8). Ảnh xem nhanh 26 icon: `des-skill-01/icons-sheet.png`.

Style: theo `ASSET-STYLE-LOCK` + nguồn `skills_packs.mjs` (viền mực `#14122B`, glow màu lớp, hình bóng riêng không dựa vào màu; Hộ vệ lam/cyan, Xạ thủ lá/lime, Pháp sư vàng/cam/tím). Bản nhập môn cùng họ hình với gói I nhưng bớt chi tiết nâng cấp → bé thấy "cùng chiêu, bậc thấp hơn". Không mắt, không mặt, không hình dễ thương.

Cách đưa vào game (pipeline có sẵn): thêm `icon('<id>', …)` trong `art/src/skills_packs.mjs` → `node art/src/skills_packs.mjs` → `npm run assets`. Lưu ý: chạy lại `skills_packs.mjs` sinh lệch 3 SVG clip `fireball_1_v_side/02-04` (sai số làm tròn có sẵn, không do thẻ này) → đã trả lại bản git, không đưa vào.

## 2. Việc cho Dev (ngoài phạm vi Designer, chưa làm)
1. Đòn J: `HudScene.ts:874` đang `icon: null` → `this.iconFrame('atk_' + h.weapon)`; ô J trên HUD máy tính dùng `setSlotIcon(skillJ, 'atk_' + weapon)`.
2. Pop-up mô tả (mục 3) cho nút chiêu HUD, nút cảm ứng và màn kỹ năng (`base.tsx`).
3. Thêm trường `descShort` (≤ 12 từ) cho 18 chiêu + 8 vũ khí (đề xuất ở mục 4; PO chốt chữ).

## 3. Spec pop-up mô tả chiêu

Mockup: `des-skill-01/popup-mo-667x375.png`, `popup-mo-932x430.png` (đã mở), `popup-khoa-667x375.png` (khoá).

| Phần | Quy định | Nguồn / lý do |
|---|---|---|
| Kích hoạt máy tính | hover nút chiêu HUD hoặc ô chiêu ở màn kỹ năng 400 ms → hiện; rời chuột → ẩn ngay | SKL-UI-01 |
| Kích hoạt cảm ứng | giữ nút chiêu 500 ms → hiện; vòng tiến độ cyan chạy quanh nút trong 500 ms; thả trước 500 ms = ra chiêu như cũ; đã hiện pop-up thì thả ra **không** ra chiêu, pop-up ẩn sau 1,5 s hoặc khi chạm chỗ khác | SKL-UI-01 "thả ra không ra chiêu" |
| Bố cục | thẻ 2 cột: icon 72 px trong ô 80×80 bên trái; phải: tên (Baloo 2, 19 px, tối đa 2 dòng) + nút 🔊 44×44 cùng hàng; 1 câu mô tả (13 px, ≤ 12 từ, tối đa 2 dòng); hàng chip `💧 <mana>` + `⏱ <giây> giây` | icon trước, chữ ngắn (CLAUDE.md) |
| Cỡ thẻ | rộng 280 px (màn cao < 400) / 340 px; cao theo nội dung (~150 px) | đo trên mockup |
| Vị trí cảm ứng | góc dưới, **mép phải thẻ = mép trái cụm nút hành động − 12 px**, mép trái thẻ ≥ mép phải joystick + 12 px, đáy = `max(12px, var(--sa-b))`; không che nút nào, không che joystick | đo: 667 → thẻ x 151–431 (joystick hết 137, nút Máu từ 443); 932 → x 325–665 (nút Máu từ 677) |
| Vị trí máy tính / màn kỹ năng | ngay trên ô chiêu đang hover, căn giữa ô, lật xuống dưới nếu chạm mép trên; luôn trong `--sa-*` | |
| Nhấn nút giữ | vòng tiến độ cyan đầy quanh nút đang giữ; nền game tối nhẹ 28 % | bé biết nút nào đang được giải thích |
| Màu viền | màu lớp của chiêu (Hộ vệ `--cyan`, Xạ thủ `--lime`, Pháp sư `--gold`); khoá: `#8C97AD` | token `:root` |
| 🔊 | đọc tên + mô tả ngắn bằng giọng có sẵn (`tts-gen` / voice pack); không có file giọng → ẩn nút | bé chưa biết đọc |
| Trạng thái khoá | icon xám tối + 🔒 giữa icon; chip thay bằng `🔒 Cấp <n>` (viền vàng); mô tả vẫn hiện để bé biết sẽ có gì; giữ nút khoá không ra chiêu (như hiện tại) | `progression.skillUnlocks`: K nhập môn 3, gói I 20, gói II 40, gói III 50 |
| Biến thể sách | icon + tên + mô tả của biến thể đang dùng; thêm chip nhỏ `📖` | `variantOf` |
| Đòn J | icon `atk_<vũ khí>` + tên vũ khí + mô tả ngắn; không chip mana; ⏱ bỏ | J không tốn mana |
| Giảm chuyển động | `prefers-reduced-motion` hoặc cài đặt giảm chuyển động → không phóng to/trượt, hiện tức thì; vòng tiến độ vẫn có (là thông tin) | quy tắc UI dự án |
| Cuộn | không cuộn ở 667×375 và 932×430 (đo trên mockup: scroll 667×375 và 932×430 đúng bằng màn) | |
| Accessible name | thẻ `role="tooltip"`, `aria-label="<tên>: <mô tả>"`; nút 🔊 `aria-label="Đọc mô tả"`; nút chiêu `aria-describedby` trỏ thẻ | selector cho QC |
| Co-op | không dừng game khi đang giữ (chơi cùng); thẻ nửa trong suốt 96 % | DQ-1 |

Ma trận trạng thái:

| Trạng thái | Thể hiện |
|---|---|
| Đã mở, đủ mana | như mockup |
| Đã mở, thiếu mana | chip 💧 chữ cam `--orange` |
| Đang hồi chiêu | chip ⏱ hiện số giây còn lại thay số gốc |
| Khoá | mục "Trạng thái khoá" |
| Thiếu khung icon (dữ liệu mới chưa vẽ) | ô icon hiện chữ phím như HUD hiện nay; script kiểm mục 5 báo lỗi |
| Tên dài > 1 dòng | xuống 2 dòng (mockup khoá: "Bước Chân Sấm"); > 2 dòng = lỗi dữ liệu |
| Không có giọng đọc | ẩn 🔊 |

## 4. Mô tả ngắn đề xuất (≤ 12 từ; PO chốt)

| id | Mô tả ngắn |
|---|---|
| star_shield_intro | Bật khiên chặn mọi đòn phía trước. |
| leaf_arrow_intro | Nạp lực, bắn một mũi tên thật mạnh. |
| fire_spark | Phóng đốm lửa, nổ nhỏ quanh quái. |
| star_shield_1 | Đỡ đòn phía trước rồi bắn trả tia sao. |
| leaf_arrow_1 | Mũi tên xuyên mọi quái trên đường thẳng. |
| fireball_1 | Cầu lửa nổ vùng nhỏ quanh quái. |
| thunder_step_2 | Lao nhanh tới trước, hất quái sang hai bên. |
| vine_trap_2 | Ném bẫy, làm chậm quái trong vùng. |
| ice_ring_2 | Đặt vòng băng, quái bước vào bị chậm. |
| light_dome_3 | Vòm sáng che mọi đòn quanh mình. |
| star_rain_3 | Sao rơi ba đợt xuống trước mặt. |
| light_storm_3 | Ba đợt cột sáng giáng xuống vùng lớn. |
| star_shield_1_v | Cắm khiên chắn đạn cho cả đội. |
| thunder_step_2_v | Nện búa sấm, làm choáng quái xung quanh. |
| leaf_arrow_1_v | Bắn ba mũi tên hình quạt. |
| vine_trap_2_v | Bẫy dây trói quái đầu tiên hai giây. |
| fireball_1_v | Cầu lửa nảy sang quái gần, ba lần. |
| ice_ring_2_v | Dựng tường băng, quái và đạn không qua. |
| atk_sword · atk_hammer | Chém gần. · Nện mạnh, đẩy quái lùi. |
| atk_bow · atk_crossbow | Bắn tên xa. · Bắn tên nhanh, thẳng. |
| atk_beam_cannon · atk_gun | Bắn tia sáng mạnh. · Bắn đạn sáng nhanh. |
| atk_wand · atk_scepter | Phóng cầu phép. · Phóng phép mạnh từ xa. |

## 5. Kiểm bằng máy
Lệnh (từ gốc repo): `node Docs/design-art/des-skill-01/check-skill-icons.mjs`

Kết quả (26/12, sau `npm run assets`, 623 s, 65 atlas):
```
icons_skills@1x: 26 khung · chiêu 18/18 · đòn J 8/8 · thiếu: 0 · thừa: 0
icons_skills@2x: 26 khung · chiêu 18/18 · đòn J 8/8 · thiếu: 0 · thừa: 0
exit=0
```
Build cũng đổi PNG `tiles_sun_moon_castle*` và preview `props_quest` (lệch encoder, không có sửa nguồn) → đã trả về bản git; chỉ giữ `icons_skills*` + `art/_preview/icons_skills.png`.

## 6. Câu hỏi mở (DQ)
- DQ-1 · Giữ nút có dừng game không? Mặc định đề xuất: không dừng (co-op, và chỉ 0,5–2 s). Người chốt: PO.
- DQ-2 · Chữ `descShort` (mục 4) và câu đọc 🔊: PO chốt; file giọng cần `tts-gen` thêm 26 câu.
- DQ-3 · `atk_hammer` và `thunder_step_2_v` cùng là búa; đã tách bằng sét/vòng cyan. Owner xem `icons-sheet.png`, nếu vẫn giống thì đổi `atk_hammer` sang góc nghiêng.

## Lịch sử
- v1.00 · 2026-12-26 · tạo: rà 18 chiêu + 8 đòn J, vẽ 11 icon mới vào atlas, spec pop-up, 3 mockup, script kiểm · (Designer) Dom
