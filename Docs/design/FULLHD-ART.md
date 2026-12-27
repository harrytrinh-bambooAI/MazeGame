Phiên bản: v1.03 · 2026-12-27

# Hình Full HD trên máy tính (IN-53b, IN-60)

Nguồn: lời Harry 27/12 (IN-53b: "thiết kế lại icon, hình nhân vật, tất cả mọi thứ để đạt quality Full HD khi chơi trên máy tính, không bị mờ như trên mobile"; IN-60: "sử dụng hoặc cải tiến hình nhân vật, hoạt hoạ tương ứng với các vũ khí khác nhau"; "Bơ có thêm vũ khí Pháo và Nỏ"); code nhánh `feat/0.4.3` HEAD 526f44c; hotfix 0.7.2 (Brian, commit 450afba, chỉ có ở nhánh hotfix). Thẻ K-251227-153, (Designer) Dom. Việc chia cho (Designer) Heather Kim: `.claude/progress/Heather.md`.

- **Ảnh soát:** `Docs/qa/fullhd-art/` (`w1920-*.png` 11 màn ở 1920×1080, `w2560-*.png` 11 màn ở 2560×1440, dpr 1; sheet trước/sau và sheet clip, xem mục 5).
- **Ngoài phạm vi:** không sửa `src/`, không đổi tên khung/clip cũ, không đổi chỉ số. Clip mới và việc nối ghi ở mục 4 cho Dev.

## 1. Cách soát
- Chạy game ở 1920×1080 và 2560×1440 (dpr 1), qua 11 màn: đăng ký, làng + HUD, Balo, Cửa hàng, Pet, Cài đặt, Hành trình, Bảng nhân vật, Tiêu đề, mê cung + HUD, màn thắng.
- Dùng `?res=2` để giống bản đã có hotfix 0.7.2 (canvas theo điểm ảnh thật, atlas @2x). Nhánh `feat/0.4.3` **chưa có** hotfix 0.7.2: mở thường ở dpr 1 thì canvas vẽ 1× rồi trình duyệt phóng 1,5× (1920) / 2× (2560), cả màn mờ.
- Đo bằng máy trong trang: **tỉ lệ phóng = điểm ảnh trên màn / điểm ảnh của ảnh gốc**. Lớn hơn 1 nghĩa là ảnh bị kéo giãn, sẽ mờ. Từ 1 trở xuống thì đủ điểm ảnh; nếu vẫn thấy "thô" thì lỗi nằm ở nét vẽ, không ở độ phân giải.

## 2. Kết quả đo (res 2, lấy số lớn nhất mọi màn)

| Tài sản | Hiện to nhất (CSS px) | Tỉ lệ phóng 1920 | Tỉ lệ phóng 2560 | Kết luận |
|---|---|---|---|---|
| Ảnh vùng Hành trình `public/ui/regions/*.webp` (288×192) | 664 (thẻ chính màn Hành trình) | **2,30** | **2,30** | **Mờ rõ nhất**: ảnh nhỏ bị kéo giãn to |
| Canvas game (khi thiếu hotfix 0.7.2) | 1920 / 2560 | 1,50 | 2,00 | Mờ cả màn; bản có hotfix: 0,75 / 1,00 (nét) |
| `icons_portraits` (chân dung, khung 64) | 60 | 0,94 | 0,94 | Đủ điểm ảnh, sát ngưỡng |
| `icons_items` | 40 | 0,69 | 0,69 | Đủ |
| `icons_skills` | 40 | 0,66 | 0,66 | Đủ |
| `icons_ui`, `icons_core` | 28 | 0,45 | 0,45 | Đủ |
| Sprite anh hùng trong DOM (thẻ người chơi) | 25 | 0,44 | 0,44 | Đủ |
| Pet trong DOM (`pet_*`) | 35 | 0,38–0,56 | 0,38–0,56 | Đủ |
| Sprite trong trận (anh hùng, quái, boss) | khoảng 100 cao | atlas @2x đủ cho zoom 1,5 / 2 | | Đủ điểm ảnh; hình phẳng, viền dày |

Kết luận: trừ ảnh vùng và canvas thiếu hotfix, **không tài sản nào thiếu điểm ảnh** ở Full HD hay 2K. Cảm giác "mờ như mobile" còn lại đến từ nét vẽ: màu phẳng không khối, viền mực cắt theo ngưỡng alpha cứng (răng cưa ở mép khi phóng), chi tiết ít. **Chưa cần @3x**: 1920 cần 1,5×, 2560 cần 2×, nên @2x là đủ. Màn 4K dpr 1 cần 3× nhưng đã bị `PIXEL_CAP` chặn.

## 3. Bảng tài sản → vấn đề → cách làm → lô (theo độ dễ thấy)

| # | Tài sản | Vấn đề | Cách làm | Lô · người |
|---|---|---|---|---|
| 1 | Canvas cả màn (nhánh `feat/0.4.3`) | Thiếu hotfix 0.7.2 → phóng 1,5–2× | Gộp hotfix 0.7.2 (`src/assets/atlasRes.ts`, `config.ts`, `iconFrames.ts`, `atlasSprite.tsx`) vào nhánh | Lô 1 · Jarvis/Dev (không phải art) |
| 2 | 3 anh hùng Bơ / Sữa / Kem: 6 atlas `ranger_m/f`, `guardian_m/f`, `mage_m/f` (1.264 khung) | Màu phẳng, viền ngưỡng cứng | Lớp hoàn thiện HD `art/src/hero_hd.mjs`: viền mực giữ khử răng cưa, đổ khối dưới-phải, ánh viền trên-trái, bóng mềm từng mảnh giáp/vải (neon, da, mực giữ phẳng). Cùng id filter, cùng khung | **Lô 1 · Dom · xong** |
| 3 | Chân dung `icons_portraits` (6) | Lấy từ khung đứng của anh hùng | Sinh lại từ anh hùng mới (`portraits.mjs`), tên khung giữ nguyên | **Lô 1 · Dom · xong** |
| 4 | Thân anh hùng theo vũ khí (IN-60) | Pháo, Nỏ chưa có động tác | 6 clip mới cho Bơ (mục 4); 6 vũ khí cũ đã có bộ thân riêng, chỉ cải tiến bằng lớp HD | **Lô 1 · Dom · xong** |
| 5 | Icon HUD + nút hành động (`icons_ui`, `icons_core` phần HUD) | Đủ điểm ảnh, nét đơn giản | Vẽ lại nét Full HD, cùng tên khung (`art/src/icons_ui_fullhd.mjs`) | Lô 1 · Heather |
| 6 | Icon DOM lớn (Balo, Cửa hàng, Hành trình, Cài đặt: `icons_items`, `icons_skills`) | Đủ điểm ảnh; 40 px trông thô | Thêm khối + ánh viền theo chuẩn mục 2 | Lô 1 · Heather |
| 7 | Ảnh vùng Hành trình (6 webp) | Kéo giãn 2,3× | Chụp lại từ game ở 1152×768 (4×), xem mục 7. Đã duyệt (Jarvis + Mia, FULLHD-REGION-4X). Thực tế 21–34 KB/ảnh (tổng 175 KB, trước 59 KB), tỉ lệ phóng thẻ chính 2,30 → 0,58 | **Lô 2 · Dom · xong** |
| 8 | Đạn + hình trúng Pháo / Nỏ (`fx_weapons`) | Chưa có | Theo mẫu `fx_weapons.mjs`, bảng nối ở `WEAPON-VFX.md` | Lô 2 · Heather |
| 9 | Hiệu ứng chiêu lô 2 (16 chiêu, `SKILL-VFX.md`) | Đang mượn hình khác hệ | Module `skill_vfx_lot2.mjs` | Lô 2 · Heather |
| 10 | Quái, boss, NPC (`creep_*`, `boss_*`, `npc_*`) | Cùng kiểu phẳng như anh hùng cũ | Xong (cách 1, mục 8): cờ HD gradient trong `lib.mjs` bật cho 20 quái + 5 boss, NPC thay `n-outline` bằng `hdOutline`. Dung lượng +21,6 % @2x, số trang giữ 47 | Lô 3 · Dom |
| 11 | Pet (`pet_*`) | Phẳng | Như #10 | Lô 3 · Heather |
| 12 | Nền / tường / đồ vật (`tiles_*`, `props_*`) | Đủ điểm ảnh; không ai phàn nàn | Soát lại sau lô 3 | Lô 3 · soát |

## 4. Vũ khí → clip thân → nhịp → nơi nối (IN-60)

Nhịp: khung "trúng / nhả" của clip thân so với `windupMs` trong `combat.json` (đã khớp với 6 vũ khí cũ).

| Anh hùng · vũ khí | Đứng · chạy · đánh (atlas) | Khung trúng / nhả | Hiệu ứng (`fx_weapons` / `fx_ranged`) | Trạng thái · nơi nối |
|---|---|---|---|---|
| Sữa · Kiếm + khiên | `idle`, `run`, `attack_sword` (6 · 14), `block` | khung 2 = 143 ms (windup 140) | `sword_slash`, `sword_hit` | Có sẵn, cải tiến lớp HD · không cần nối |
| Sữa · Búa 2 tay | `idle_hammer`, `run_hammer`, `attack_hammer` (8 · 12) | khung 4 = 333 ms (windup 333) | `hammer_swing`, `hammer_slam`, `hammer_hit` | Có sẵn, cải tiến · không cần nối |
| Kem · Gậy 1 tay | `idle`, `run`, `attack_wand` (6 · 14), `skill_cast` | khung 3 = 214 ms (windup 214) | `wand_bolt`, `wand_hit` | Có sẵn, cải tiến · không cần nối |
| Kem · Gậy 2 tay | `idle_scepter`, `run_scepter`, `attack_scepter` (8 · 12) | khung 4 = 333 ms (windup 333) | `scepter_orb`, `scepter_blast` | Có sẵn, cải tiến · không cần nối |
| Bơ · Cung | `idle`, `run`, `attack_bow` (6 · 14), `skill_bow` | khung 3 = 214 ms | `fx_ranged.arrow`, `hit_ranger` | Có sẵn, cải tiến · không cần nối |
| Bơ · Súng + khiên | `idle_gun`, `run_gun`, `attack_gun` (4 · 18), `block` | khung 1 = 56 ms (windup 56) | `fx_ranged.gun_bolt`, `hit_ranger` | Có sẵn, cải tiến · không cần nối |
| **Bơ · Pháo** (mới) | `idle_cannon` (4 · 12), `run_cannon` (8 · 12), `attack_cannon` (6 · 14): ngắm → nạp lõi cyan → chớp nòng to + khựng giật lùi → khói → hồi | khung 2 = **143 ms** | `cannon_shell`, `cannon_hit` (Heather, lô 2) | **Dev nối:** `HERO_CLIPS.cannon = ['idle_cannon','run_cannon','attack_cannon','attack_cannon']` trong `src/game/view/ActorView.ts`. Nếu `windupMs` của Pháo khác 143 thì báo Dom đổi fps clip |
| **Bơ · Nỏ** (mới) | `idle_crossbow` (4 · 12), `run_crossbow` (8 · 12), `attack_crossbow` (5 · 16): ngắm → bật dây (nỏ rỗng) → giật nhẹ → kéo dây nạp tên → về thế | khung 1 = **63 ms** | `crossbow_bolt`, `crossbow_hit` (Heather, lô 2) | **Dev nối:** `HERO_CLIPS.crossbow = ['idle_crossbow','run_crossbow','attack_crossbow','attack_crossbow']`. Nỏ cầm 2 tay, không khiên: `block` dùng tạm clip của Súng |

- Clip mới có ở cả `ranger_m` và `ranger_f`, đủ 3 hướng (xuống / ngang / lên). Phần thân không vẽ đạn (đạn là việc của `fx_weapons`), chỉ có chớp nòng / chớp dây và khói.
- Id `cannon` / `crossbow` là *giả định*, theo cách đặt tên `HeroWeapon` hiện có. Charlie đặt id khác thì chỉ đổi khoá trong `HERO_CLIPS`, tên clip giữ nguyên.

## 5. Atlas Bơ chia 2 trang
- 12 clip mới làm `ranger_m` / `ranger_f` vượt 2048², nên pipeline chia trang `ranger_m-0` / `ranger_m-1` (và `ranger_f-0` / `-1`), giống `mage_f-0` / `-1` đã có. 8 tệp cũ `ranger_m(.json|.png|@2x)`, `ranger_f(...)` mất đi là vì được thay bằng 16 tệp trang mới, không phải xoá nhầm.
- Code đã đọc được trang theo `group`: `MazeScene.hasAtlas` thử `${k}-0`, `AssetLoader` / `atlasSprite` lọc theo `group ?? key`. Đã kiểm bằng máy: chơi Bơ nam và Bơ nữ ở 1920×1080 thì nạp đủ 4 trang `ranger_*-0/-1`, có khung `attack_cannon_side/02`, 0 lỗi tải ngoài font. Ảnh: `ingame-sau-1920-ranger_m.png`, `-ranger_f.png`.
- Lưu ý khi soát: Vite dev chỉ nhận tệp mới trong `public/` sau khi khởi động lại server. Không khởi động lại thì tệp trang mới trả về HTML, trông như lỗi atlas.

## 6. Ảnh trước / sau
- `Docs/qa/fullhd-art/sheet-anh-hung-truoc-sau.png`: 6 vũ khí × (đứng, chạy, khung trúng) × (xuống, ngang), mỗi ô trái là trước, phải là sau, ×2.
- `Docs/qa/fullhd-art/sheet-phao-no.png`: 6 clip Pháo / Nỏ, mọi khung, 3 hướng.
- `Docs/qa/fullhd-art/ingame-truoc-1920.png` (Sữa, trước) · `ingame-sau-1920-guardian_m.png`, `-ranger_m.png`, `-ranger_f.png` (sau): mê cung 1920×1080 (res 2), cắt quanh anh hùng ×3 ở `*-crop.png`.
- `w1920-*.png`, `w2560-*.png`: 11 màn soát (trước lô 1).

## 7. Ảnh vùng 4× (lô 2)
- Cách chụp: Playwright headless, viewport 1280×720, `deviceScaleFactor 2`, `?res=2` → chụp đúng điểm ảnh canvas 2560×1440 (không phóng). Làng = màn `village` (vị trí mặc định); 5 vùng còn lại = màn `gen:<vùng>:dom160`, anh hùng dịch tới ô sàn gần tâm bản đồ (Rừng/Bánh Răng: Sữa, Mỏ/Nhật Nguyệt: Kem, Làng/Đầm: Bơ). Ẩn sương, scene HUD và DOM; bất tử để không bị đánh khi chờ.
- Cắt 1440×960 (= 720×480 đơn vị game, cùng khung cảnh như bản 288×192 cũ) quanh tâm, kẹp trong phần có bản đồ (Mỏ Pha Lê bản đồ nhỏ, chạm mép) → thu LANCZOS về 1152×768 (0,8×, nét hơn chụp thẳng).
- Nén: `cwebp -q 70 -m 6 -sharp_yuv -af`. Đã thử q 60/70/78/85: tổng 158/175/201/256 KB, PSNR thấp nhất 34,7/35,2/35,7/36,4 dB; so 1:1 thì q60 và q78 không khác bằng mắt. Chọn q70 để còn biên cho chi tiết cỏ/tên NPC. Tên tệp, kích thước 3:2 và đường dẫn giữ nguyên → không cần sửa code.
- Đo trong game ở 1920×1080: thẻ chính 664 CSS px, ảnh 1152 → tỉ lệ phóng **0,58** (trước 2,30). Ảnh: `Docs/qa/fullhd-art/lot2/truoc-1920-hanh-trinh.png`, `sau-1920-hanh-trinh.png`, ghép trái trước / phải sau `truoc-sau-the-vung-1920.png`.
- Lô 3 (#10 quái/boss/NPC) chưa làm: rig quái `creeps_*`, `boss_*` vẽ bằng `lib.mjs` **không dùng filter** (cố ý, để mọi bộ render giống nhau) nên không thay `hdOutline` cùng id được như anh hùng; chỉ `npcs.mjs` có filter `n-outline`. Phương án: mục 8.

## 8. Phương án lô 3: quái, boss, NPC (#10) · đã duyệt cách 1, đã làm (8.1)

Vướng: 20 quái + 5 boss vẽ bằng `lib.mjs`, thư viện này **cố ý không dùng `<filter>`** (đầu tệp `lib.mjs`), nên không có id filter để thay cùng id như anh hùng. 12 NPC (`npcs.mjs`) thì có filter `n-outline` nằm trong nhóm `scale(SCALE)` giống rig anh hùng, nên thay được y như lô 1.

**Số đo hiện tại** (đếm bằng `find art/sprites`, `sips` trên `public/assets/atlases`, 27/12):
- Quái 20 atlas · 1.375 khung · 20 trang · 9,8 MB @2x (4,1 MB @1x). Boss 5 atlas · 938 khung · 15 trang · 7,7 MB @2x. NPC 12 atlas · 96 khung · 12 trang · 0,9 MB @2x. Tổng 37 atlas, 2.409 khung, 47 trang, 18,4 MB @2x.
- 13 trang đã sát 2048² (từ 2.000 px trở lên): 11 trang boss, `creep_long_vuot` (2.048), `creep_xa_long` (2.032).
- Hitbox, bán kính va chạm, điểm bắn nằm trong sim / dữ liệu, không nằm trong art. Cả 3 cách đều giữ khung 128, chân tại (64,112), giữ tên khung và tên clip, nên **không đổi hitbox**.

**Ảnh thử:** `Docs/qa/fullhd-art/lot3-thu/soi-thep-truoc-A-B.png` (Sói Thép Rêu, 3 khung, ×3). Render riêng bằng script tạm ngoài repo, không build atlas, không ghi `art/`. Cột trái là trước, giữa là cách 1, phải là cách 2. Hàng 2 cột phải chưa gắn được filter (script tạm), nên giống cột giữa.

| | Cách 1: cờ HD trong `lib.mjs`, chỉ đổ khối gradient | Cách 2: cách 1 + bộ lọc đổ khối / ánh viền | Cách 3: vẽ lại từng con |
|---|---|---|---|
| Làm gì | `Svg` có cờ HD (mặc định tắt). Khi bật, `toString` thay màu phẳng của thân (trừ mực, neon, mắt, da) bằng gradient sáng trên → gốc → tối dưới, dùng lại `hdShadeDefs` (`hero_hd.mjs`). NPC: thay `n-outline` bằng `hdOutline('n-outline', INK)` cùng id | Như cách 1, thêm filter `hdOutline` bọc thân quái / boss. Phải bỏ luật "không filter" của `lib.mjs`, và cần một bản `hdOutline` có tham số độ dịch: số của anh hùng (dịch 3–3,6) là đơn vị trước `SCALE`, khung quái dùng thẳng thì ra bóng ma (xem ảnh thử) | Thêm mảng khối, ánh sáng bằng tay trong từng hàm vẽ của 25 rig + 12 NPC |
| Tài sản / khung bị đụng | 37 atlas, 2.409 khung sinh lại; sửa 1 tệp thư viện + `npcs.mjs` (1 dòng) + lệnh sinh | 37 atlas, 2.409 khung; như cách 1 + chỉnh tham số theo từng nhóm quái | 37 atlas, 2.409 khung; sửa 6 tệp rig (`creeps_forest`, `creeps_regions`, `boss_moss_bear`, `boss_regions`, `npcs`, …) |
| Rủi ro đổi tên khung / hitbox | Không: chỉ đổi màu tô, khung bao không đổi (đo `getBBox` trước / sau bằng nhau: 100×71, 102×71, 75×91) | Tên khung không đổi. Vùng filter làm quầng mờ quanh hình rộng thêm khoảng 1–2 px | Cao nhất: vẽ tay dễ lệch tâm, lệch chân so với hitbox và điểm ra đạn; phải soát lại từng clip đánh |
| Dung lượng atlas | Số trang giữ nguyên (khung bao không đổi), **không vượt 2048²**. PNG mỗi khung +30–60 % (đo Sói Thép @2x: 9,2 → 14,5 KB; 15,5 → 19,8 KB; 9,9 → 16,1 KB) → ước 18,4 → khoảng 26 MB @2x | PNG mỗi khung khoảng +140 % (9,2 → 22,4 KB) → ước 18,4 → khoảng 40 MB. Quầng rộng thêm có thể làm 13 trang sát 2048 tràn sang trang mới; pipeline tự chia trang như Bơ (mục 5) | Khó đoán; chi tiết thêm thường làm PNG nặng hơn cách 1 |
| Ước tính thời gian | 2–3 giờ: sửa thư viện 1 giờ, sinh + build atlas 30 phút, soát 1 giờ | 4–6 giờ: thêm chỉnh tham số theo nhóm và soát 25 quái / boss | 2–4 ngày |
| Nhìn khác bao nhiêu | Vừa phải: thân có khối sáng – tối, viền giữ nguyên, không có lỗi hình | Rõ nhất khi chỉnh đúng tham số; chưa chỉnh thì có bóng ma | Rõ nhất, nhưng tốn công nhất |

**Đề xuất: cách 1.** Lý do:
- Ảnh thử sạch, không bóng ma, khung bao giữ nguyên nên không thêm trang atlas, không đụng hitbox, không đổi tên khung. Rủi ro thấp nhất và nhanh nhất.
- Giữ được luật "không filter" của `lib.mjs` (cờ mặc định tắt). Cách 2 phá luật đó, gấp đôi dung lượng, lại phải chỉnh tham số theo từng nhóm.
- Cách 3 tốn 2–4 ngày cho mức khác biệt mà ở cỡ hiện trong trận (khoảng 100 CSS px cao) khó thấy hơn cách 1 bao nhiêu.
- Rủi ro còn lại: dung lượng tải. Build xong phải đo lại thật; nếu tổng tăng quá 30 % thì chỉ bật cờ cho boss trước (5 atlas, khung to nhất, dễ thấy nhất) và báo Jarvis.

**Cần duyệt:** chọn cách (mặc định cách 1). Làm sau khi Heather trả `atlas.lock`. Không đổi chỉ số, không đổi `src/`.

### 8.1 Kết quả lô 3 (cách 1, Jarvis + Mia duyệt FULLHD-LOT3-C1 · K-251227-165)

- Mã: `lib.mjs` `new Svg(size, { hd })` (mặc định tắt). Bật: `toString` tìm `fill="#RRGGBB"` trong thân, đổi qua `hdShadeDefs` (`hero_hd.mjs`) thành dải sáng → gốc → tối. Giữ phẳng: mực `#14122B`, trắng (khung chớp trắng khi trúng vẫn trắng), màu neon / mắt (bão hoà ≥ 0,6 và sáng ≥ 0,85). Không thêm filter, không đổi hình.
- Bật cờ: `const HD = true` đầu 4 tệp rig (`creeps_forest`, `creeps_regions`, `boss_moss_bear`, `boss_regions`) cho khung thân, biến hình, thua; viên đạn bọ (`projectile`) để tắt. Muốn tắt cho một nhóm: đổi `HD = false` trong tệp đó rồi sinh lại.
- NPC: `n-outline` → `hdOutline('n-outline', INK, { w: 3.5 })` cùng id, giữ bề dày viền cũ 3,5.
- Sinh lại: 2.409 khung, 2.338 tệp SVG đổi (còn lại toàn neon / đạn nên không đổi). So một khung: chỉ thuộc tính `fill` đổi, toạ độ giống hệt → khung bao, tên khung, tên clip, hitbox giữ nguyên. Spec `art/spec/*` không đổi, `manifest.json` không đổi.
- Build `npm run assets`: exit 0, 9,6 phút; không ghi đè tệp ngoài lô 3 (lần này `tiles_sun_moon_castle*`, `_preview/icons_ui`, `props_quest` không đổi).

**Dung lượng PNG trước / sau** (đo `public/assets/atlases`, script `/tmp/dom165/size.py`; trước = sau commit a3b014a):

| Nhóm | Atlas | Trang trước → sau | @1x (MB) | @2x (MB) | Tăng @2x |
|---|---|---|---|---|---|
| Quái | 20 | 20 → 20 | 4,33 → 5,33 | 10,27 → 12,49 | +21,7 % |
| Boss | 5 | 15 → 15 | 3,35 → 4,02 | 8,06 → 9,66 | +19,9 % |
| NPC | 12 | 12 → 12 | 0,45 → 0,52 | 0,90 → 1,23 | +37,0 % |
| **Tổng** | **37** | **47 → 47** | **8,12 → 9,87** | **19,22 → 23,38** | **+21,6 %** |

- Chốt chặn "tăng > 30 % thì chỉ bật boss": tổng +21,6 % < 30 % nên **giữ cờ bật cho cả quái, boss, NPC**. NPC riêng +37 % nhưng chỉ thêm 0,33 MB (viền HD có đổ khối + ánh viền).
- Boss nặng nhất: `boss_moss_bear` 2.170 → 2.877 KB (+33 %), vẫn 3 trang.

**Ảnh soát** (`Docs/qa/fullhd-art/lot3/`, cột trái trước, phải sau, mỗi ô 256 px = độ phân giải @2x dùng ở 1920): `quai-truoc-sau.png` (`creep_soi_thep`, `creep_nam_bao_tu`, `creep_long_vuot`, `creep_golem_khien`), `boss-truoc-sau.png` (`boss_moss_bear` 2 dạng, `boss_eclipse_dragon`, `boss_mech_knight`), `npc-truoc-sau.png` (`npc_bao`, `npc_thiet`, `npc_bin`). Thân có khối sáng trên – tối dưới, viền và mắt neon giữ nguyên, không bóng ma.


## Lịch sử
- v1.03 · 2026-12-27 · Lô 3 #10 xong theo cách 1: thêm mục 8.1 (mã, bảng dung lượng trước/sau +21,6 % @2x, số trang 47 giữ nguyên, giữ cờ bật cả 37 atlas, ảnh soát lot3); sửa dòng #10 · (Designer) Dom · K-251227-165
- v1.02 · 2026-12-27 · Thêm mục 8: phương án lô 3 (quái, boss, NPC) gồm 3 cách, bảng so sánh, đề xuất cách 1, ảnh thử Sói Thép; sửa dòng #10 và ghi chú mục 7 trỏ sang mục 8 · (Designer) Dom · K-251227-164
- v1.01 · 2026-12-27 · Lô 2 #7 xong: 6 ảnh vùng chụp lại 1152×768 (21–34 KB, q70), tỉ lệ phóng 2,30 → 0,58; thêm mục 7 (cách chụp, nén, đo, ghi chú lô 3) · (Designer) Dom · K-251227-160
- v1.00 · 2026-12-27 · Tạo: soát 1920 + 2560 (22 ảnh, đo tỉ lệ phóng), bảng 12 tài sản, 3 lô, bảng vũ khí → clip; lô 1 Dom xong (lớp HD 3 anh hùng, chân dung, Pháo / Nỏ); mục 5: atlas Bơ chia 2 trang, đã kiểm nạp được · (Designer) Dom · K-251227-153
