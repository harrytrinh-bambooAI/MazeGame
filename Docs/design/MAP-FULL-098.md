Phiên bản: v1.00 · 2026-12-31

# Màn bản đồ to 3 cột (0.9.8)
Thẻ K-251231-770 · (Designer) Heather (DES-2) · trạng thái: chờ Harry duyệt ảnh mẫu, dev chưa làm.

- **Mục tiêu:** bản đồ to ở giữa; nhiệm vụ của map ở bên phải, hiện đủ mọi bước; quái, chú ý và việc phụ ở bên trái.
- **Nguồn:** lời Harry 31/12 (hai tin), mã `origin/feat/duoc-si-097` và `origin/feat/map-guide`, `Docs/product/MAP-GUIDE-TEXT.md` v1.00 (27/12).
- **Xong khi:** Harry chọn 2 câu ở mục 1; dev dựng khớp ảnh ở 4 cỡ màn, không cuộn, không chữ cắt.
- **Ngoài phạm vi:** luật chơi, cách vẽ ô bản đồ, nhận nhiệm vụ hoặc đổi map từ màn này.

Ảnh mẫu: `Docs/design/map-full-098/map_v1.png`. Map, quái, tên nhiệm vụ xuất từ mã game; số tiến độ là ví dụ.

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
| Mỏ, 8 bước, 5 quái, 5 việc phụ | 3 / 3 | 3 / 3 | 2 / 1 | 2 / 1 |
| 1 nhiệm vụ, 1 quái | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |
| Phòng trùm | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |
| Làng | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |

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
| "Mở cổng ra khỏi map" | `world.doors` (cửa còn khoá), `teamBag(w).keys`, `regionKeyName()`, `world.exits` | có; chữ 3 dòng là câu nháp |
| Quái: hình, tên | `world.enemies[].def` → `atlas` khung `idle_down/00`, `name`; gom theo `def.id` | có |
| Quái: dấu 👑 | `enemies[].elite` | có |
| Quái: câu cách đánh | `foeMoves()` và `bossTip()` ở `feat/map-guide` | có, chưa vào bản chính |
| Chú ý: cửa khoá | `world.doors` còn `Tile.Door`, `regionKeyName()` | có |
| Chú ý: bẫy gai, cửa pha lê | loại vật trong `world.level.spawns`: `spike`, `cdoor` | loại có, **câu nhắc thiếu** |
| Chú ý: ban đêm | `world.hasDayNight` | loại có, **câu nhắc thiếu** |
| Việc phụ | `sideRows(content, nhân vật, vùng)`, lấy dòng `available`; thêm Thử Luyện từ `talentQuestsFor` đúng vùng | có |
| "4 việc nữa mở sau" | số dòng `need_prereq` và `need_level` của `sideRows` | có |
| Người giao | `story.json` `giver` → `npcs`; hình từ atlas `npc_*` | có, trừ Tí Tách |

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
| Câu nhắc cho bẫy gai, cửa pha lê, ban đêm | PO Mia duyệt | "Đợi gai thụt xuống rồi đi." · "Mở bằng công tắc." · "Trời tối, chỉ thấy gần." |
| Câu nhắc cho cơ chế các vùng 3–5 và `hazard`, `cswitch` | PO Mia viết | chưa vẽ |
| Chữ nhóm "Mở cổng ra khỏi map" (3 dòng) | PO Mia duyệt | "Tìm chìa khóa hình lá" · "Mở cửa khóa" · "Ra lối thoát" |
| Hình Tí Tách trong bộ người giao | Designer | dấu nhiệm vụ `icons_core/quest_marker` |
| Thời hạn của map | không có dữ liệu ở mê cung thường | không vẽ |
| Lời Nhắn L1–L5 chưa có tên | PO Mia | không vẽ |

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
- Nút "Cài app" (`InstallButton`) chỉ hiện trên máy chưa cài và chưa vẽ. Khi có đủ cả 11 nút ở 667 thì các nút phụ chỉ để hình, vẫn 44 px.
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

## Lịch sử
- v1.00 · 2026-12-31 · tạo mới: ảnh mẫu 4 cỡ màn, màn Dừng, bảng dữ liệu, phần còn thiếu · (Designer) Heather · K-251231-770
