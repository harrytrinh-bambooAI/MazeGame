Phiên bản: v1.01 · 2026-12-31

# Màn bản đồ to 3 cột (0.9.8)
Thẻ K-251231-770 · (Designer) Heather (DES-2) · trạng thái: chờ Harry duyệt ảnh mẫu, dev chưa làm.

- **Mục tiêu:** bản đồ to ở giữa; nhiệm vụ của map ở bên phải, hiện đủ mọi bước; quái, chú ý và việc phụ ở bên trái.
- **Nguồn:** lời Harry 31/12 (hai tin), mã `origin/feat/duoc-si-097` và `origin/feat/map-guide`, `Docs/product/MAP-GUIDE-TEXT.md` v1.00 (27/12).
- **Xong khi:** Harry chọn 2 câu ở mục 1; dev dựng khớp ảnh ở 4 cỡ màn, không cuộn, không chữ cắt.
- **Ngoài phạm vi:** luật chơi, cách vẽ ô bản đồ, nhận nhiệm vụ hoặc đổi map từ màn này.

Ảnh mẫu: `Docs/design/map-full-098/map_v1.png`. Map, quái, tên nhiệm vụ xuất từ mã game; số tiến độ là ví dụ. Câu trong ảnh này là câu nháp; chữ đúng lấy ở `Docs/product/MAP-GUIDE-TEXT.md` v1.01. Hình mục "Chú ý" và hàng nút 11 nút: `map-full-098/map_icons_v1.png`.

## 1. Cần Harry chọn
| Câu | Đề xuất (đang vẽ) | Cách khác |
|---|---|---|
| 1. Bước chưa tới lượt có hiện chữ không? | Có: chữ mờ kèm 🔒 | Chỉ hiện 🔒 và "?" |
| 2. Nút Dừng có mở thẳng màn này không? | Có: các nút cũ thành một hàng ở trên | Giữ bảng Dừng cũ, thêm một nút "Bản đồ" |

Câu 1 không làm lộ thêm gì so với hiện nay: bảng nhiệm vụ (chạm khung mục tiêu) và công tắc "chữ đầy đủ" đã hiện chữ của mọi bước. Vị trí thì không lộ: ô nhiệm vụ chỉ có màu trên bản đồ khi bé đã khám phá ô đó, giữ nguyên luật này.

## 2. Hiện trạng
- **Số "5/8" trong ảnh Harry là màn 5 trong 8 màn chính của Rừng, không phải bước.** Nhãn này do `playingStage()` (`src/domain/story/journeyView.ts`) tính, `HudScene.ts` in ra dạng `📜 5/8`. Màn 5 của Rừng là MQ02-01 "Tiếng búa dưới lòng cây", có 3 bước.
- Khung mục tiêu chỉ hiện dòng đầu (`lines[0]`, là `mainObjective()`), phần còn lại phải chạm mới mở. Vì vậy Harry chỉ thấy một việc.
- Danh sách đủ bước đã có sẵn lúc chơi ở `world.quests`, mỗi bước là một phần tử.
- Số bước trong một ván: màn cốt truyện 1–4 bước; mê cung tự do 1–2 hợp đồng. Mẫu 8 bước là hai hợp đồng Rất khó ở Mỏ Pha Lê (4 + 4).

## 3. Bố cục và số đo (CSS px)
Khung bao trừ `--sa-*` rồi mới chia cột. Hai cột bên rộng bằng nhau, lấy phần còn lại sau bản đồ.

| Cỡ màn | Bản đồ hiện nay (Rừng 26 ô) | Bản đồ mới | Cột bên | Chữ chính / phụ | Tiêu đề cột / tên nhiệm vụ | Nút |
|---|---|---|---|---|---|---|
| 667×375 | 286 | 312 | 163 | 12 / 11 | 15 / 13,5 | 44 |
| 932×430, chừa 59 hai bên, 21 dưới | 312 | 390 | 193 | 13 / 12 | 17 / 15 | 44 |
| 1366×1024 | 780 | 780 | 266 | 17 / 15 | 24 / 20 | 52 |
| 1920×1080 | 832 | 1040 | 405 | 26 / 22 | 34 / 30 | 64 |

"Hiện nay" tính theo công thức trong `toggleMap`. iPad giữ nguyên cỡ bản đồ vì hai cột chiếm bề ngang.

- **Lề và khe:** 6 / 8 / 12 / 16 px theo bốn cỡ trên.
- **Cỡ ô:** `floor(min(cao còn lại / số hàng, rộng còn lại / số cột))`. Điện thoại có mật độ điểm ảnh từ 2 trở lên được dùng nửa px để map lớn không bị nhỏ đi.
- **Màu:** nền cột `--bg`; viền cột trái `--cyan`, cột phải `--eyebrow`; số tiến độ `--gold`. Tiêu đề dùng `--font-title`, chữ dùng `--font`.
- **Bỏ:** chữ "BẢN ĐỒ" và dòng "M / Esc / chạm để đóng", để lấy chỗ cho bản đồ. Thay bằng nút ✕ ở góc phải. M, Esc và R2 vẫn đóng như cũ.
- HUD phía sau phải ẩn hẳn khi mở màn này (hiện nay khung mục tiêu lộ ra sau bản đồ).

### Không vừa thì chia trang, không cuộn
1. Mỗi cột tự chia trang; cuối cột có ◀, số trang, ▶.
2. Cột trái ngắt giữa các mục (Quái, Chú ý, Việc phụ). Chỉ khi riêng mục Quái đã quá cao mới tách mục đó.
3. Cột phải ngắt giữa các nhiệm vụ, không ngắt giữa các bước của một nhiệm vụ.
4. Mở màn luôn ở trang có bước làm tiếp theo.
5. Không cắt chữ bằng dấu "…"; chữ dài thì xuống dòng.

| Ca | 667 trái / phải | 932 | iPad | PC |
|---|---|---|---|---|
| Rừng, 3 bước, 3 quái, 2 việc phụ | 2 / 2 trang | 2 / 1 | 1 / 1 | 1 / 1 |
| Mỏ, 8 bước, 5 quái (có tinh anh), 5 việc phụ | 4 / 3 | 3 / 3 | 2 / 1 | 3 / 1 |
| 1 nhiệm vụ, 1 quái | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |
| Phòng trùm | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |
| Làng | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |

Hàng "Mỏ" tăng trang so với v1.00 (667: 3 → 4, PC: 2 → 3) vì có tinh anh thì thêm hai dòng "Đòn đỏ" và "Quầng sáng".

### Câu chữ v1.01 có vừa không
Đo cả 31 dòng Chú ý, 22 quái và 5 trùm ở bốn cỡ màn: không câu nào bị cắt hay tràn ngang.

| Cỡ màn | Chú ý: số dòng câu, cao nhất | Quái và trùm: số dòng câu, cao nhất |
|---|---|---|
| 667×375 | 2 dòng, 41 px | 3 dòng, 56 px |
| 932×430 | 2 dòng, 45 px | 3 dòng, 61 px |
| 1366×1024 | 2 dòng, 57 px | 2 dòng, 78 px |
| 1920×1080 | 2 dòng, 85 px | 2 dòng, 117 px |

- Chỉ hai câu dài 3 dòng ở điện thoại: Thợ Vặn Ốc và Gấu Rêu (Gấu Rêu cả ở 932).
- Ở 667 một trang chứa được 6 dòng Chú ý. Vùng 2 đến 5 khi có đủ mọi vật thì mục này dài hơn một trang và phải ngắt giữa hai dòng. Đếm với 5 loại quái và đủ mọi dòng Chú ý của vùng, chưa kể việc phụ: cột trái tối đa 4 trang ở 667, 3 ở 932, 2 ở iPad, 3 ở PC.

## 4. Ô trên màn lấy từ đâu
| Ô | Trường dữ liệu | Có sẵn? |
|---|---|---|
| Bản đồ, chấm bé, dấu người bán | như `toggleMap` và `updateBigMap` | có |
| Tên map | `regions.json` `name`; phòng trùm dùng `lairName` | có |
| "Màn 5/8" và dải 8 vạch | `playingStage(content, levelId)` → `no`, `total` | có |
| Tên nhiệm vụ | `world.quests[].name`, gom theo `storyId` hoặc `group.id` | có |
| Chữ của bước | `world.quests[].goal`, đi qua `questKeyText()` để đúng tên chìa của vùng | có |
| Tiến độ bước | `min(progress, target)` / `target` | có |
| Bước xong | `step === 'Hoàn thành!'` | có |
| Bước bị khoá | `world.stageLocked(q)` (dựa trên `after`) | có |
| Bước làm tiếp theo | `world.nextGoal()` chọn đích gần nhất | **thiếu mã bước**, xem mục 6 |
| "Mở cổng ra khỏi map" | `world.doors` (cửa còn khoá), `teamBag(w).keys`, `regionKeyName()`, `world.exits` | có; chữ ở v1.01 mục 4 |
| Quái: hình, tên | `world.enemies[].def` → `atlas` khung `idle_down/00`, `name`; gom theo `def.id` | có |
| Quái: dấu 👑 | `enemies[].elite` | có |
| Quái: câu cách đánh | `foeMoves()` và `bossTip()` ở `feat/map-guide` | có, chưa vào bản chính |
| Chú ý: cửa khoá | `world.doors` còn `Tile.Door`, `regionKeyName()` | có |
| Chú ý: bẫy gai, cửa pha lê | loại vật trong `world.level.spawns`: `spike`, `cdoor` | có, câu ở v1.01 |
| Chú ý: ban đêm | `world.hasDayNight` | có, câu ở v1.01 |
| Việc phụ | `sideRows(content, nhân vật, vùng)`, lấy dòng `available`; thêm Thử Luyện từ `talentQuestsFor` đúng vùng | có |
| "4 việc nữa mở sau" | số dòng `need_prereq` và `need_level` của `sideRows` | có |
| Người giao | `story.json` `giver` → `npcs`; hình từ atlas `npc_*`; Tí Tách dùng `icons_ui/npc_titach` | có, chờ gộp `art/098-map` |

Danh sách quái chỉ ghi loại, không ghi số con hay vị trí.

## 5. Trạng thái
| Khối | Có | Rỗng | Quá dài | Đặc biệt |
|---|---|---|---|---|
| Bản đồ | ô đã khám phá | mới vào: chỉ vùng quanh bé | map to: ô nhỏ lại | chơi chung: giữ chấm đồng đội như bản đồ nhỏ |
| Nhiệm vụ | mọi bước | Làng: một dòng "Đi tới cổng Rừng" | sang trang | hợp đồng xong hết: mọi dòng ✔, nằm sau nhiệm vụ đang làm |
| Quái | hình, tên, một câu | "Không có quái." | sang trang | quái chưa có câu: dùng câu theo vai trong `ROLE_TIP` |
| Chú ý | hình, tên, một câu | ẩn cả mục | sang trang | cửa mở hết: ẩn dòng cửa khoá |
| Việc phụ | hình người giao, tên | "Chưa có việc phụ." | sang trang | phần chưa mở: một dòng 🔒 kèm số |

Bốn kiểu bước: ✔ nền xanh (xong) · khung vàng, ▶, chữ đậm (làm tiếp theo, chỉ một dòng) · vòng trắng (làm được luôn) · 🔒 chữ mờ `#9d9ac0` (chờ bước trước). Mỗi kiểu có dấu riêng, không chỉ khác màu.

Màn đứng yên, không có hiệu ứng chuyển động.

## 6. Còn thiếu
| Thiếu | Cần ai | Tạm dùng trong ảnh |
|---|---|---|
| `nextGoal()` chỉ trả toạ độ và nhãn, không cho biết là bước nào | Dev FE | bước chưa khoá đầu tiên |
| Bẫy gai ở vùng 2 đến 5 trong game không phải gai (đá, cột bùn, búa máy, vạch sáng) nên câu "Đợi gai thụt xuống rồi đi." lệch hình | PO Mia | giữ câu v1.01, hình theo vùng |
| Thời hạn của map | không có dữ liệu ở mê cung thường | không vẽ |

Các quái golem của Mỏ Pha Lê khá giống nhau ở cỡ nhỏ; đó là hình đang có trong game.

## 7. Màn Dừng (theo đề xuất ở câu 2)
Một hàng nút trên cùng, hai cột và bản đồ thấp xuống. Bản đồ Rừng còn 299 px ở 667, 338 px ở 932, 780 px ở iPad, 962 px ở PC.

| Nút cũ | `data-testid` giữ nguyên | Chữ ngắn trên nút |
|---|---|---|
| Tiếp tục / Chơi tiếp | `resume` | Tiếp tục |
| Chơi cùng | `pause-party` | Chơi cùng |
| Cài đặt | chưa có | Cài đặt |
| Đổi người chơi | `switch-player` | Đổi người |
| Học chơi | `replay-coach` | Học chơi |
| Đọc to | `coach-read-toggle` hoặc `read-aloud-toggle` (theo `ReadAloudToggle`) | Đọc to |
| Tải lại | `reload-pause` | Tải lại |
| Về căn cứ | `pause-home` / `pause-rest-village` | Về làng |
| Đổi dạng chiêu | `pause-swap` | Đổi chiêu |
| Góc phụ huynh | `parent-lock` | Bố mẹ |

- `aria-label` và điều kiện ẩn / mờ của từng nút giữ như hiện nay. Nút ẩn thì "Tiếp tục" rộng ra.
- Nút ✕ bỏ ở màn Dừng vì trùng việc với "Tiếp tục".
- Số phiên bản chuyển lên góc cột phải.
- Nút "Cài app" (`InstallButton`, `install-app`) đứng ngay trước "Bố mẹ", chỉ hiện khi `canInstall()`; dùng lại hình `InstallIcon` đang có. Không hiện thì hàng nút như v1.00.

| Cỡ màn, đủ 11 nút | Nút phụ | "Tiếp tục" |
|---|---|---|
| 667×375 | 44 px, chỉ có hình 32 px | 155 px |
| 932×430 | 59 px, hình 24 px và chữ 11 px | 128 px |
| 1366×1024 | 104 px, có chữ | 182 px |
| 1920×1080 | theo chữ | 275 px |
- Hàng nhắc phím (W A S D, J, K…) không vẽ: CSS hiện nay đã ẩn nó ở mọi cỡ màn trong bảng Dừng (`.panel .help`).

## 8. Tên cho nút và vùng (đề xuất, để dev và tester dùng)
| Phần tử | role | Tên đọc | `data-testid` |
|---|---|---|---|
| Cả màn | dialog | Bản đồ | `map-full` |
| Cột trái / phải | region | Thông tin map / Nhiệm vụ | `map-info` / `map-quests` |
| Dòng bước | listitem | chữ bước, tiến độ, trạng thái | `map-step`, `data-state` = done, next, open, lock |
| ◀ ▶ | button | Trang trước / Trang sau | `map-info-prev`, `map-info-next`, `map-quests-prev`, `map-quests-next` |
| ✕ | button | Đóng bản đồ | `map-close` |

## 9. Dùng lại được
Từ `origin/feat/map-guide`:
- `src/domain/mapGuide.ts`: bảng câu theo hành vi, `foeMoves`, `bossTip`. Câu của Mia đã nằm trong tệp này.
- `src/game/mapGuide.ts`: `buildMapGuide` dựng danh sách quái từ world. Cần đổi cách gom: nhánh cũ tách con 👑 thành dòng riêng, màn này gộp theo `def.id`.
- Không dùng lớp phủ hai tab `src/ui/mapGuide.tsx`. Nhánh này lệch xa bản chính, nên lấy từng tệp, không gộp cả nhánh.

Từ bản hiện tại: `src/ui/questBoard.tsx` đã có bản đồ (`MapPane`) và danh sách bước cốt truyện; `openQuestBoard()` đã gom bước theo nhiệm vụ. Bảng đó bỏ qua hợp đồng (`if (!q.storyId) continue`), màn mới phải lấy cả hợp đồng. `AtlasSprite` vẽ được hình quái và người giao.

## 10. Gợi ý, chưa vẽ
- Chạm một dòng để nghe đọc to câu đó.
- Gộp bảng nhiệm vụ (chạm khung mục tiêu) vào màn này, để chỉ còn một chỗ xem nhiệm vụ. Cần chỗ cho cột "cửa sang map khác" của bảng đó.

## 11. Tên khung cho từng dòng "Chú ý"
Nhánh hình: `art/098-map` (từ `feat/duoc-si-097`), nguồn `art/src/icons_ui_notes.mjs`. Hình đặt trong ô 22 / 27 / 38 / 53 px theo bốn cỡ màn, giữ tỉ lệ, không cần nền.

| Tên mục | Vùng | Khung | Hình |
|---|---|---|---|
| Đòn đỏ | 1–5 | `icons_ui/note_red_strike` | mới: dấu chấm than trên vùng đỏ |
| Quầng sáng | 1–5 | `icons_ui/note_shield_glow` | mới: đầu quái có sừng trong vòng khiên |
| Cửa khóa | 1 | `tiles_forest/door_locked` | dùng lại |
| Cửa khóa | 2 | `tiles_crystal_mine/door_locked` | dùng lại |
| Cửa khóa | 3 | `tiles_mist_swamp/door_locked` | dùng lại |
| Cửa khóa | 4 | `tiles_gear_citadel/door_locked` | dùng lại |
| Cửa khóa | 5 | `tiles_sun_moon_castle/door_locked` | dùng lại |
| Bẫy gai | 1–5 | `tiles_<vùng>/spike_2` | dùng lại, đúng hình trong vùng |
| Rêu tối | 1 | `icons_ui/note_dark_moss` | mới: bụi rêu nhọn |
| Ban đêm | 1–5 | `icons_ui/note_night` | mới: trăng khuyết và sao |
| Cửa pha lê | 2 | `tiles_crystal_mine/crystal_door_closed` | dùng lại |
| Xe mỏ | 2 | `tiles_crystal_mine/cart_0` | dùng lại |
| Đá rơi | 2 | `icons_ui/note_rockfall` | mới: tảng đá rơi xuống vòng cam |
| Xe lao | 2 | `icons_ui/note_cart_rush` | mới: goòng nhìn thẳng, đèn pha |
| Bãi bùn | 3 | `icons_ui/note_mud` | mới: ủng lún trong bùn |
| Sương dày | 3 | `icons_ui/note_fog` | mới: ba dải sương và đèn cam |
| Cầu gãy | 3 | `icons_ui/note_bridge_broken` | mới: hai đầu ván gãy, nước bên dưới |
| Cầu ánh sáng | 3 | `icons_ui/note_bridge_light` | mới: vòm sáng nối hai trụ |
| Cửa van | 3 | `icons_ui/note_valve_gate` | mới: bánh van trên cửa cống |
| Bùn phun | 3 | `icons_ui/note_geyser` | mới: miệng hố sủi ba bong bóng |
| Tường đổi chỗ | 4 | `icons_ui/note_shift_wall` | mới: tường gạch, mũi tên hai bên |
| Búa đập | 4 | `icons_ui/note_piston` | mới: đầu búa máy sọc vàng |
| Băng chuyền | 4 | `tiles_gear_citadel/conveyor_0` | dùng lại |
| Đẩy hộp | 4 | `icons_ui/note_push_crate` | mới: mũi tên đẩy thùng |
| Phòng xoay | 4 | `tiles_gear_citadel/turntable` | dùng lại |
| Cửa Nguyệt | 5 | `icons_ui/note_sunmoon_gate` | mới: cửa vòm, đĩa nửa mặt trời nửa trăng |
| Gương xoay | 5 | `icons_ui/note_mirror` | mới: tia gấp góc ở gương chéo |
| Tia nắng | 5 | `icons_ui/note_sunbeam` | mới: mặt trời chiếu xuống ô sàn |
| Cầu trên cao | 5 | `icons_ui/note_high_bridge` | mới: cầu trên cao có bậc thang |
| Xe tốc hành | 2 | `icons_ui/note_express_cart` | mới: goòng phóng, ba vệt gió |
| Căn cứ | làng | `icons_ui/note_base` | mới: Đèn Trụ trong khiên |

- Người giao Tí Tách: `icons_ui/npc_titach`, cắt từ thú đồng hành `pet_titach/idle_down/00`.
- Khung `tiles_*` của vùng lấy theo bộ gốc, không theo bộ ô nền đổi kiểu (neon, robot…).

## 12. Tia sét tầng đầu của cỗ máy Sét (K-251231-772)
Ảnh: `map-full-098/set_t0_v1.png`. Hiện nay T0 vẽ lại viên đạn `kit_mage_set_10` thu nhỏ còn khoảng 17×12 px ở 667×375. Clip mới `fx_weapons.kit_mage_set_10_engine` (5 khung, 16 khung/giây, 310 ms) là một tia sét đứng, nét dày, rồi vỡ mảnh.

| | Rộng × cao lớn nhất (px màn 667) | Diện tích lớn nhất (px²) |
|---|---|---|
| T0 hiện nay | 17 × 12 | 59 |
| T0 mới | 20 × 22 | 147 |
| T1 (không đổi) | 44 × 10 | 157 |

- **Dev nối:** `engineClipOf` trả `kit_mage_set_10_engine` thay cho `kit_mage_set_10`, giống cách nhánh Giáp đã làm với `kit_guardian_kim_50_engine`. Giữ bán kính 20 và vị trí hiện nay. Chiêu Sét của bé vẫn dùng `kit_mage_set_10`.
- Giảm chuyển động: đứng yên ở khung 01 khoảng 150 ms, như `crossbow_hit`.
- Nhánh `feat/giap-t4-097` cũng thêm khung vào `fx_weapons`: khi gộp phải dựng lại atlas từ SVG, không chọn một bên của tệp ảnh.

## Lịch sử
- v1.01 · 2026-12-31 · câu chữ v1.01: số đo và số trang mới; thêm bảng tên khung mục Chú ý, hình Tí Tách, chỗ nút "Cài app", tia sét T0; bỏ các dòng "còn thiếu" đã có · (Designer) Heather · K-251231-783, K-251231-772
- v1.00 · 2026-12-31 · tạo mới: ảnh mẫu 4 cỡ màn, màn Dừng, bảng dữ liệu, phần còn thiếu · (Designer) Heather · K-251231-770
