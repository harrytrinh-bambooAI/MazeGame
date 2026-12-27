Phiên bản: v1.00 · 2026-12-27

# Soát giao diện trên iPhone 14 Pro Max nằm ngang (IN-37)

Thẻ K-251227-129 · (Designer) Dom · nguồn: lời Harry 27/12, code nhánh `feat/0.4.3`.

## 0. Cách soát
- Máy giả lập: Playwright `devices['iPhone 14 Pro Max landscape']`, ép khung **932×430** CSS (bản mặc định của Playwright là 814×380 vì trừ thanh trình duyệt), `?sa=0,59,21,59` = vùng an toàn tai thỏ trái/phải 59 px, thanh home 21 px. Dev server riêng cổng 5205 (đã tắt HMR để tránh trang tự nạp lại khi agent khác sửa tệp).
- Mỗi màn: chụp ảnh + đo bằng script (chữ bị cắt, nút chồng nhau, nút ra ngoài màn, nút < 44 px, các cỡ chữ đang dùng, vùng cuộn). Ảnh lưu @2x (1864×860 = 932×430 CSS) ở `Docs/qa/ui-review-ip14pm/`.
- **Commit:** ảnh 01–18 và 21b chụp ở `f102c36` (cộng phần Dev đang sửa dở, chưa commit, trong worktree); ảnh 08e, 11-balo-nhom-2…5, 15, 16b, 21, 23, 23b chụp ở `df9bd48`. Will / Brian / Hank / Charlie đang sửa HUD, Balo, Hành trình, Pet: lỗi ở các màn đó cần soát lại sau khi họ merge.
- Không soát màn bản đồ (theo brief). Minimap trong HUD chỉ ghi phần icon (IN-38).
- Mức: **Cao** = chữ/nút chồng hoặc bị che, bé không đọc/bấm được · **Vừa** = lệch, xuống dòng xấu, cỡ chữ lệch nhau, chữ khó hiểu · **Thấp** = thẩm mỹ, icon emoji (gom sang IN-38).

## 1. Tổng hợp
| Mức | Số lỗi |
|---|---|
| Cao | 11 |
| Vừa | 13 |
| Thấp | 7 |
| **Tổng** | **31** |

Màn đã chụp (trừ bản đồ): đăng ký · chọn người chơi · HUD mê cung · HUD làng · tạm dừng · góc phụ huynh · Balo (trang bị, chi tiết đồ, sắp xếp, bán nhanh, 5 nhóm, Sách chiêu trong Balo) · cửa hàng · xưởng (khoá) · pet · sưu tập · cài đặt · cẩm nang (luật + tranh) · hành trình · trạm nhiệm vụ NPC · thắng · thẻ hướng dẫn.

## 2. Khung chi tiết một món đồ (cột phải Balo): ưu tiên

Đo thật (932×430, `df9bd48`): cột `detail-col` rộng **190 px**, cao 345 px; cột chữ cạnh ảnh đồ chỉ **96 px**; nút 82 px rộng.

| ID | Mức | Ảnh | Lỗi | Cách sửa đề xuất | Tệp nghi ngờ |
|---|---|---|---|---|---|
| UR-01 | Cao | 08, 08e | Bảng chỉ số bị cắt ngang dòng thứ 4 ("Tốc độ" / "Tấn công" chỉ còn nửa trên), không có dấu hiệu cuộn: bé tưởng chỉ có 3 chỉ số. Vùng chỉ số chỉ còn ~95 px vì phần đầu (ảnh + tên 2 dòng + độ hiếm + "Giày · Cấp yêu cầu 10" 2 dòng) chiếm 118 px. | Thu gọn đầu khung về ≤ 72 px (xem UR-02); chỉ số 14 px, dòng cao 20 px, tối đa 5 dòng vừa đủ; nếu vẫn tràn thì thêm bóng mờ cuối vùng cuộn (mask-image linear-gradient 12 px) để báo còn nữa. | `src/ui/base.tsx` (detail-col ~d.141), `src/ui/styles.css` `.detail-col` |
| UR-02 | Cao | 08 | Cỡ chữ lệch: tên đồ 18,9 px, độ hiếm "Thường" **18 px** (to gần bằng tên, đậm hơn), dòng phụ 14,4 px, chỉ số 16,2 px, nút 16,2 px. Tên xuống 2 dòng, "Giày · Cấp yêu cầu 10" xuống 2 dòng trong cột 96 px. | Thang chữ khung chi tiết: tên 16 px/1.15 tối đa 2 dòng (line-clamp 2) · độ hiếm thành chip 12 px viền màu độ hiếm, cùng dòng với loại đồ · dòng phụ 12 px một dòng ("Giày · Cấp 10") · chỉ số 14 px · nút 14 px. Ảnh đồ 56 → 48 px để cột chữ ≥ 118 px. | `src/ui/styles.css` (`.detail-col h3`, `.rarity`, `.muted`) |
| UR-03 | Cao | 08 | 4 nút không đều: "Mặc vào" 2 dòng cao 53 px, "Khóa" 1 dòng 44 px, "★ Ưa thích" 2 dòng 53 px, "Bán · 31 vàng" **3 dòng 72 px**; hai hàng nút lệch đỉnh 5–9 px. | Lưới 2×2 cố định `grid-template-columns: 1fr 1fr; grid-auto-rows: 48px; gap: 6px`, chữ 14 px `white-space: nowrap`; nút Bán ghi "Bán 31" + icon vàng (bỏ chữ "vàng"); "Ưa thích" dùng icon sao + "Thích". | `src/ui/base.tsx` (hàng nút detail), `src/ui/styles.css` |
| UR-04 | Vừa | 08 | Cột số chỉ số không thẳng: "+4 ▼16", "+20 ▼79", "+0 ▼0,02" canh phải theo cả cụm nên cột "+x" lệch nhau; tam giác ▼ đỏ là ký tự chữ, to nhỏ theo font. | Bảng 3 cột `grid-template-columns: 1fr 44px 52px`, số `font-variant-numeric: tabular-nums`; ▼/▲ thay bằng icon so sánh mới `cmp_down`/`cmp_up`/`cmp_same` (IN-38 lô 1). | `src/ui/base.tsx`, `src/ui/styles.css` |
| UR-05 | Vừa | 08 | Dòng chỉ số tổng dưới búp bê "⚡813 ❤1.691 💎400 ATK 184 DEF 215 SPD 213" bị cắt ở mép phải cột (chữ "213" mất nửa), nhãn ATK/DEF/SPD 10 px cạnh số 18 px. | Chia 2 hàng (⚡ ❤ 💎 / ATK DEF SPD) hoặc nhãn 11 px + số 14 px; `min-width: 0; overflow: hidden` trên cột, không cho tràn. | `src/ui/paperDoll.css`, `src/ui/base.tsx` |
| UR-06 | Vừa | 08, 07 | Mũi tên đỏ ↓ góc ô đồ đè lên viền ô (vẽ chồng ra ngoài 2–4 px); khung chọn cyan của ô đang chọn lệch xuống trái thành hình chữ L ở góc dưới. | Mũi tên đặt trong ô `top: 3px; right: 3px; 14×14`; viền chọn dùng `outline-offset: -2px` thay box-shadow lệch. | `src/ui/wave1b.css` / `styles.css` (`.bag-item`) |
| UR-07 | Thấp | 08 | Dây nối búp bê giấy: dây Giày (trái dưới) và dây Dây lưng (phải dưới) chạy song song rồi cắt nhau ở giữa; chấm nối Vũ khí nằm lơ lửng trên ô. | Dây Giày nối điểm bàn chân trái, dây Dây lưng nối điểm hông phải; bỏ chấm thừa (đã nêu ở DES-BAG-01). | `src/ui/paperDoll.css` |

## 3. Các màn khác

| ID | Mức | Màn · ảnh | Lỗi | Cách sửa đề xuất | Tệp nghi ngờ |
|---|---|---|---|---|---|
| UR-08 | Cao | Balo · Sách chiêu (11-balo-nhom-2) | Câu hướng dẫn "Chạm một chiêu, rồi chạm ô cần thay." bị hàng ô khoá 30/40/50 đè lên nửa dưới (ô khoá vẽ cao hơn hàng, icon ổ khoá lòi ra trên viền ô). | Cho câu hướng dẫn `margin-bottom: 10px` + ô khoá cùng chiều cao với ô chiêu (56 px), ổ khoá đặt trong ô (`top: 6px`); hoặc đưa câu xuống dưới lưới. | `src/ui/kitVault.tsx`, css đi kèm |
| UR-09 | Cao | Balo · Sắp xếp (09) | Bảng sắp xếp cao 447 px trong vùng 345 px: nút "↓ Giảm" và "Xong" nằm ngoài màn, phải cuộn mới thấy; các lựa chọn xếp 1 cột hẹp giữa bảng rộng. | Xếp lựa chọn 2 cột (3 hàng × 2), nút Tăng/Giảm + Xong dính đáy bảng (`position: sticky; bottom: 0`). | `src/ui/base.tsx` (sort-panel), `src/ui/wave1b.css` |
| UR-10 | Cao | Balo · Bán nhanh (10) | Nút "Xác nhận bán 0 món" ngoài màn (bảng 423/345 px); tiêu đề chỉ có emoji 💰 không chữ; ô chọn trắng đặc 40 px trông như ảnh lỗi; câu "Chọn màu để chọn…" bị cắt dòng 2. | Tiêu đề "Bán nhanh" + icon mới `tb_quicksell`; ô chọn nền tối viền màu độ hiếm, có dấu tích khi chọn; nút xác nhận sticky đáy; câu ngắn "Chọn độ hiếm muốn bán". | `src/ui/base.tsx` (quicksell-panel), `src/ui/autosellSettings.tsx` |
| UR-11 | Cao | HUD làng · mê cung (06, 04) | Số vàng "12.345" chạy đè lên icon chìa/lá bên phải; nhãn "CẤP" đè lên viền vòng cấp. | Hàng tiền dùng `display:flex; gap: 12px`, số vàng `min-width` theo 6 chữ số (tabular), icon chìa đẩy sang phải; nhãn CẤP đặt dưới vòng (`top: 100% + 2px`) hoặc trong vòng cỡ 9 px. | `src/game/scenes/HudScene.ts` |
| UR-12 | Cao | HUD làng/mê cung (06, 03) | Cụm nút chiêu: nút L ("Nện Đất") đè lên nút J ("Chém") 4+ px (script đo: JChém×LNện Đất); nhãn chiêu dài hơn vòng tròn ("Lao Kim", "Nện Đất" lòi ra viền), "Khiên ..." bị cắt; chữ phím J/K/L đè viền vòng. | Tăng khoảng cách cung nút ≥ 8 px (bán kính quỹ đạo +6 px); nhãn chiêu 11 px tối đa 7 ký tự + nằm DƯỚI vòng, không trong vòng; chữ phím thành chip 14 px ở góc trên-phải ngoài viền. | `src/game/input/TouchControls.ts` |
| UR-13 | Cao | Thắng (23) | 4 thông báo "🧥 Đai Lõi Sương Mù · Cấp 22" (tự mặc đồ) xếp chồng ngay giữa bảng thắng, che nút "Chơi tiếp" và 3 ô chỉ số; mỗi thông báo một độ rộng. | Khi đang ở màn thắng/tạm dừng: gom thành 1 thông báo "Đã mặc 4 món" hoặc đẩy toast lên góc trên-phải dưới vùng an toàn, rộng cố định 320 px, tối đa 2 cái. | `src/ui/screens.tsx` (Toasts), `src/ui/styles.css` `.toast` |
| UR-14 | Cao | Thẻ hướng dẫn (21b, 23) | Chữ thân thẻ chạy vào nút ✖: "Kỹ năng tốn mana và cần chờ hồi c." bị cắt bằng dấu chấm; "Tới Bệ Đồng Hành trong làng để chọn" chạm nút ✖. | `padding-right: 56px` cho khối chữ (nút ✖ 44 px + 12) hoặc chữ được xuống 2 dòng (`-webkit-line-clamp: 2`), không cắt 1 dòng. | `src/ui/` TutorialCard (screens.tsx / tutorial css) |
| UR-15 | Cao | Chọn người chơi (thấy ở lượt 2, `f102c36`) | Thẻ người chơi: vòng chọn cyan bên trong cắt ngang dòng phụ "★ Chính 8/40 · Phụ 0 · Đèn Trụ ●○○○○ · mới bắt đầu · Mê cung dở…" (đường viền đi qua giữa chữ); nút "Xóa" nằm trong viền thẻ. Ảnh lượt 2 bị ghi đè; ảnh chụp lại (21) bị thẻ hướng dẫn che, cần chụp lại sau khi tắt thẻ. | Vòng chọn bao cả thẻ (`inset: -3px` trên khối ngoài) thay vì chỉ khối tên; dòng phụ 13 px xuống dòng tự nhiên; "Xóa" ra ngoài khối chọn, cách 8 px. | `src/ui/screens.tsx` (account-info), `src/ui/styles.css` |
| UR-16 | Vừa | Cửa hàng (13b) | Thẻ hàng: tên 2 dòng bị cắt "Nhẫn Lõi Sương…", "Khiên Lục Giá…"; ký tự "◆" đứng một mình 1 dòng (thẻ 1) hoặc lẻ sau "Cấp 19 ◆"; giá hàng cuối bị cắt nửa; ổ khoá đè giá. Khung chi tiết: "Phòng thủ" xuống 2 dòng trong lưới 2 cột; "Cấp yêu cầu 24 · bạn đang cấp 22" để "22" rơi dòng; "Ghim để tích góp" 2 dòng cạnh "Mua · 395" 1 dòng. | Tên 15 px clamp 2 dòng, bỏ "◆" lẻ (hoặc thay icon độ hiếm); giá + ổ khoá cùng hàng flex; chỉ số khung chi tiết 1 cột; câu cấp ngắn "Cần cấp 24 (bạn 22)"; nút "Ghim" ngắn. | `src/ui/base.tsx` (shop), `src/ui/styles.css` |
| UR-17 | Vừa | Tạm dừng (05) | Nút không đều: "Đổi người chơi (đã lưu tiến độ)" 2 dòng; hàng icon 🔄 🏠 🔒 không nhãn, 3 cỡ khác nhau (≈44/56/50 px), trôi giữa; "Học chơi" và "Đọc to" khác chiều cao và màu nền. | Lưới 3 cột đều, mọi nút cao 52 px; "Đổi người chơi" (bỏ ngoặc, thêm dòng phụ 11 px nếu cần); hàng icon cùng 48 px + nhãn 11 px dưới. | `src/ui/screens.tsx` (Pause) |
| UR-18 | Vừa | Cài đặt (14) | Chữ trùng gây hiểu lầm: "Hiệu ứng" xuất hiện 2 lần (thanh trượt 90 % và công tắc), "Nhạc" (thanh trượt) và "Nhạc nền" (công tắc) cạnh nhau; dòng "🆔 B1081" cách xa, nút 🔊 không nhãn. | Gộp: mỗi kênh 1 dòng = công tắc + thanh trượt; dòng ID ghi "Mã của bé: B1081" + nút "Đọc mã". | `src/ui/settings.tsx` |
| UR-19 | Vừa | Hành trình (17) | Thẻ lớn ghi "Lâu Đài Nhật Nguyệt · hơi khó" nhưng dòng dưới "CHƠI TIẾP CHỖ DỞ · Rừng Đom Đóm · Lối Vào" → hai nơi khác nhau trong một thẻ, bé dễ nhầm. | Khi có mê cung dở ở vùng khác: tách nút "Chơi tiếp chỗ dở" ra khỏi thẻ vùng (chip riêng trên đầu), hoặc thẻ vùng tự chọn vùng đang dở. | `src/ui/journeys.tsx` |
| UR-20 | Vừa | Thắng (23) | Tiêu đề "HOÀN THÀNH · RỪNG ĐOM ĐÓM · LỐI VÀO · MÀN 1 · CẤP 1–10" xuống dòng để "1 · CẤP 1–10" rơi; "📜 0/8" rơi dòng riêng; cụm "🏡 ?" lạ ở góc trên không rõ nghĩa. | Tiêu đề 2 tầng: dòng 1 "HOÀN THÀNH" 13 px, dòng 2 "Rừng Đom Đóm · Lối Vào" 18 px; cấp/màn thành chip; bỏ hoặc gắn nhãn cụm "🏡 ?". | `src/ui/victory.tsx` |
| UR-21 | Vừa | Pet (13-pet) | Câu "Làm nhiệm vụ của bạn đồng hành (◆ PET) để mở…" hiện ký hiệu thô "◆ PET" (chữ sai, như mã); ảnh pet trong thẻ chỉ ~24 px giữa thẻ 190×80 px (thừa chỗ). | Đổi thành "(nhiệm vụ Pet)" + icon pet; ảnh pet trong thẻ 48 px. | `src/ui/base.tsx` (dòng có "◆ PET"), `src/ui/petDetail.tsx` |
| UR-22 | Vừa | Balo nhóm (07, 11-*) | Icon nhóm 🧾 hiện chữ tiếng Anh **"RECEIPT"** (emoji Apple) — chữ ngoại ngữ trên màn của bé; 🧪 ống nghiệm xanh trong khi bình máu thật là chai đỏ. | Thay bằng icon lô 1 `bag_history`, `bag_potion` (IN-38). | `src/ui/base.tsx` (`GROUP_ICON`) |
| UR-23 | Vừa | Trạm NPC (18), Thắng (23) | Đồng xu thưởng màu xám bạc "+80 🪙" khác đồng vàng ở đầu Balo/cửa hàng → bé không biết đây là vàng. | Dùng cùng icon vàng `cur_gold` (lô 1). | `src/ui/screens.tsx` / station |
| UR-24 | Vừa | Cẩm nang · Tranh (16b) | Tên thẻ bị cắt "Xoay cho đú…", "Vùng cam = …", "Bật theo thứ …"; cột thứ 7 cắt ngang mép phải không có dấu hiệu cuộn ngang. | Tên 14 px clamp 2 dòng; thẻ rộng cố định để vừa 6 cột trong 814 px vùng an toàn, hoặc thêm mũi tên cuộn + bóng mờ mép. | `src/ui/` HelpScreen |
| UR-25 | Vừa | Sưu tập (13-collection) | "⭐ 0/18" màu xám dính mép phải, thanh tiến độ trống đứng một mình cạnh "Chưa mở món nào". | Gom "⭐ 0/18" vào đầu hàng tab (chip vàng); ẩn thanh khi 0. | `src/ui/base.tsx` (collection) |
| UR-26 | Thấp | HUD làng (06) | Nhãn NPC trong thế giới bị HUD che ("Robot Bin · Tự bán" nằm dưới khung HUD trái), "Kỹ sư Lan · Hướng dẫn" đè lên joystick. | Ẩn nhãn NPC khi nằm dưới vùng HUD (kiểm rect) hoặc hạ độ mờ 40 %. | `src/game/view/` (nhãn NPC) |
| UR-27 | Thấp | Đăng ký (01) | Nhãn "Tên người chơi" chạm viền sáng ô nhập (khoảng cách 0–2 px); nhân vật trong thẻ nghề nhỏ (~40 px) so với thẻ 230×70. | `margin-bottom: 6px` cho nhãn; ảnh nghề 56 px. | `src/ui/screens.tsx` (register) |
| UR-28 | Thấp | Góc phụ huynh (15) | Dấu "•" đứng một mình trên vạch nhập (trông như lỗi gõ). | Ẩn ký tự giữ chỗ khi chưa nhập. | `src/ui/` ParentCorner |
| UR-29 | Thấp | Xưởng khoá (13-craft) | Nút "→ 🗺️ Đi" có 2 icon liền (mũi tên + bản đồ). | Giữ 1 icon (bản đồ mới `map`). | `src/ui/base.tsx` (craft-locked) |
| UR-30 | Thấp | Mọi màn | Icon emoji lẫn icon vẽ: tab Cài đặt 📱👁⌨🛠, thanh công cụ Balo 🕒↓ 💰 🧥✨, tab Sưu tập 🗺🎖🐾🏡📖, Hành trình 🏁🏰🎲💰🎁👑💡📜, thẻ hướng dẫn 🤖🦊🐢 (dễ thương, sai phong cách), ✅ 🔊 📖 ❓. | Thay theo bảng `Docs/design/ICON-REDESIGN.md` (IN-38). | nhiều tệp `src/ui/*.tsx` |
| UR-31 | Thấp | Minimap HUD (06) | Ký hiệu NPC trên minimap là emoji 🛒 ⛏ ❗ ❓ 🎒 nhỏ ~10 px, khó phân biệt. | Icon NPC lô 1 (`npc_shop`, `npc_quest`, `npc_talk`, `npc_smith`). | `src/game/scenes/HudScene.ts` |

## 4. 5 lỗi nặng nhất (sửa trước)
1. UR-01/02/03 khung chi tiết đồ: chỉ số bị cắt, cỡ chữ lệch, nút 3 dòng — bé không thấy đủ chỉ số và nút Bán cao gấp rưỡi.
2. UR-08 Sách chiêu: hàng ô khoá đè câu hướng dẫn.
3. UR-13 Màn thắng: toast tự mặc đồ che nút "Chơi tiếp".
4. UR-09/10 Sắp xếp + Bán nhanh: nút Xong / Xác nhận nằm ngoài màn.
5. UR-11/12 HUD: số vàng đè icon chìa, nút chiêu L đè nút J.

## 5. Ghi chú
- Trang tự nạp lại khi agent khác sửa tệp (vite HMR, 59 lần trong 10 phút) — không phải lỗi game; lượt chụp sau đã tắt HMR.
- Chưa soát: màn thua (không có lệnh cheat thua, không tự tạo), sảnh Chơi cùng, màn bản đồ (ngoài phạm vi).

## Lịch sử
- v1.00 · 2026-12-27 · Tạo: 31 lỗi (11 cao / 13 vừa / 7 thấp), 32 ảnh 932×430 · (Designer) Dom · K-251227-129
