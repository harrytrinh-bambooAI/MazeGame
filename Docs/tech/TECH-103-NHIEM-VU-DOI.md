Phiên bản: v1.00 · 2027-01-02

# TECH-103-NHIEM-VU-DOI · Kế hoạch kỹ thuật nhiệm vụ đội bản 1.0.3
Thẻ K-260101-267 · (Tech Lead) Ben (TL-1). Chỉ tài liệu, chưa sửa mã game.

Phạm vi: chọn nhiệm vụ đội theo vùng, #8 Xe Mỏ Hộ Tống, #23 ba nhiệm vụ Đầm, Thành Cổ, Lâu Đài. Huy hiệu vai (#9) là thẻ 265 của Hank, không tính ở đây.

Nguồn: `US-103-XE-MO.md` v1.01 (28 AC) · `US-103-NHIEM-VU-DOI-3-VUNG.md` v1.01 (30 AC) · `US-103-HUY-HIEU-VAI.md` · `PLAN-100-103.md` v1.12 · PD-1066..1097.
Mã: `origin/wk/102-int` @ `f7ecec5b` ghép thử với `origin/fix/102-replay` @ `515fc3a4`; số dòng theo bản ghép này. Hình: `origin/art/103-coop` @ `14eae969`.

Cách đọc số: **[chạy]** là bài dò tôi đã chạy, **[đọc mã]** là thấy trong mã, **[tính]** là tính từ dữ liệu, **[ước]** là phán đoán. «Ngày» là ngày công của một agent, cùng đơn vị với cột Dev của `PLAN`.

## 1. Kết luận
1. **Làm được, gần như chỉ thêm dữ liệu.** Bốn nhiệm vụ sinh được màn và chơi hết ở 1–6 bé mà lõi chỉ cần thêm một dòng chuyển `ambush` [chạy, mục 7].
2. **15 thẻ, 10 ngày** (`PLAN` ghi 2,5 + 7 = 9,5). Đường găng **N1 → N4 → N14 → N15 = 4 ngày**. Độ tin 65 %.
3. **Nghi vấn 256 đúng.** «Chơi tiếp» và vào giữa ván đều bỏ qua cờ `coop`. Chơi tiếp thì cả đội vào một ván không thể xong (mục 2.2).
4. **Có hai lỗi sẵn có phải sửa cùng đợt**, vì bốn nhiệm vụ mới sẽ dính y như Hai Đèn: đổi đội trưởng làm kẹt bước vai (N2), và bé nối lại đúng lúc xong bị mất thưởng (N3).
5. **Năm câu cần Mia trả lời** (mục 8). Mọi câu đều có mặc định, không câu nào chặn N1.

## 2. Hiện trạng
### 2.1 Ba điểm Celine nêu
| Điểm | Kết luận | Chỗ |
|---|---|---|
| Sảnh chỉ lấy `coopQuests[0]` | Đúng, hai chỗ: hiện thẻ và dựng ván | `ui/lobby.tsx:687`, `:749` |
| `ambush` chưa qua `buildStoryPlans` | Đúng. Đường hợp đồng đã chuyển, đường cốt truyện thì chưa. Không nhiệm vụ cốt truyện nào đang khai `ambush`, nên thêm vào không đổi ván cũ | `sim/quests.ts:598` có; `buildStoryPlans` (từ `:509`) thiếu |
| Cần cờ cho máy có nội dung mới | Đúng. Cờ `coop` có từ 0.9.3, bản 0.9.6 cũng có, mà chỉ biết Hai Đèn | `net/protocol.ts:27`, `party/summary.ts:101` |

### 2.2 Nghi vấn K-260101-256: đúng cả hai cửa
| Cửa | Đường mã | Hậu quả [chạy] |
|---|---|---|
| Chơi tiếp / 🔁 ở màn thắng | `victoryParty.tsx:108-129` → `buildNextStart` (`nextRound.ts:64`) chỉ hỏi cờ nghề → `session.start(info)` có sẵn thông tin ván nên bỏ qua hàm dựng ván của sảnh | Máy thiếu cờ bị kéo vào. Máy chủ thấy thiếu cờ nên tắt luật đội: cả hai bé chạm mọi vật, tiến độ vẫn 0/1 và 0/3. **Không ai làm xong được**, chỉ còn cách ra cổng hoặc về làng |
| Vào giữa ván | `canJoinMatch` (`room.ts:46`) trả «được» cho mọi ván không phải trò giữ; `inviteBlock`, `addToParty` tin theo | Máy thiếu cờ vào được. Ván vẫn chạy và xong được, nhưng máy đó không có dấu vai. Nếu sau đó nó lên làm đội trưởng thì luật đội tắt, đội kẹt như cửa trên [đọc mã] |

Có cửa thứ ba cùng gốc: bé vắng nối lại lúc đang đếm 3-2-1 (`joinCount`, `room.ts:373`) chỉ xét hai trò giữ. Khi đó hàm dựng ván của sảnh **lặng lẽ đổi sang mê cung thường** (`lobby.tsx:749`) thay vì từ chối.

Mức độ hôm nay: cờ `coop` còn tắt mặc định (`App.ts:322`) nên bé chưa gặp. Khi bật, mọi phòng có máy 0.9.6 đều gặp. N1 phải xong trước khi bật cờ.

### 2.3 Dùng lại nguyên
| Phần | Chỗ |
|---|---|
| Chia vai tới 6 ghế, hạ về một người, cửa sổ 1,5 giây, mốc 5 giây vắng | `quests.ts:452-506`, `world.ts:3122-3158` |
| Xe theo bé, chờ khi xa, không máu với nhiệm vụ cốt truyện | `world.ts:3211-3248` |
| Gương, neo, cổng quái: luật và hình | `quests.ts` (`st_rotate`, `st_anchor`, `st_spawner`), `view/QuestProps.ts` |
| Thưởng theo cấp, một lần theo `story:<id>`, khách thiếu cấp vẫn nhận | `rewardCommands.ts:274-287` |
| Thẻ nhiệm vụ đội lọc theo vùng ở bảng nhiệm vụ, chơi lại được | `journeyView.ts:71`, `App.ts:1758` |
| Lựa chọn của đội trưởng đã mang vùng (`pick.r`) và mã trò (`pick.md`) | `lobby.tsx:705-712` |
| Chọn đội trưởng mới: bé trong ván trước, bé chờ sau (AC-103M-3-8) | `tools/relay/core.mjs:293`, không sửa |

### 2.4 Phải nối
| Chỗ | Vì sao |
|---|---|
| Ván mới chỉ có ghế đã gỡ, không có mốc vắng (`world.ts:3127`) | Chủ mới coi bé vắng là **có mặt mãi**. Bé rớt 3 giây rồi đội trưởng rớt theo: bé còn lại không thắp được đèn nào, kể cả sau 150 giây [chạy]. Rớt 7 giây trước thì không kẹt |
| Tín hiệu «xong nhiệm vụ» chỉ gửi một lần; nối lại thì bỏ hàng đợi (`link.ts:720`) | Bé nối lại thấy đủ tiến độ mà không nhận thưởng [chạy]. Không đạt AC 4-3 của cả hai US |
| Trò 🔦 giới hạn 3 bé (`modes.json`) | AC-103M-2-7, 103N-2-8 cần 4–6 |
| Vật vai chỉ vẽ một dấu chung, bật xong thì biến mất (`LevelView.ts:258`, `:384`) | US cần thấy ghi sáng, mốc sáng |
| Xe vẽ bằng thùng hàng (`LevelView.ts:292`) | Đã có `coop_mirror_cart` |
| Danh hiệu Hai Đèn đã cấp cờ nhưng chưa hiện (`collection.ts`) | Nhóm kỷ vật cộng +1 Tấn công, nên danh hiệu mới phải ở nhóm riêng |

## 3. Thiết kế
### 3.1 Dữ liệu
Mỗi nhiệm vụ trong `coopQuests.json` thêm hai trường: `peer` (cờ máy bạn phải có) và `card` (tên hình thẻ). Tên và câu đọc dùng `title`. Các bước chép đúng bảng dữ liệu của hai US.

| Nhiệm vụ | Vùng | `peer` | `card` |
|---|---|---|---|
| `coop_forest` | Rừng | `coop` | `coop_card` |
| `coop_mine` | Mỏ | `qmine` | `coop_mine_card` |
| `coop_swamp` | Đầm | `qswamp` | `coop_swamp_card` |
| `coop_citadel` | Thành Cổ | `qcitadel` | `coop_citadel_card` |
| `coop_castle` | Lâu Đài | `qcastle` | `coop_castle_card` |

Mỗi vùng tối đa một nhiệm vụ đội; lúc nạp dữ liệu báo lỗi nếu trùng vùng, trùng `peer` hoặc `peer` dài quá 8 chữ. Thoại đặt trong `story.json` theo mã nhiệm vụ, `storyLines` đọc được ngay.

**Vì sao mỗi nhiệm vụ một cờ, không một cờ chung:** vùng nào trễ hay bị cắt thì bỏ mục dữ liệu, cờ tự mất theo. Một cờ chung sẽ hứa cả nội dung chưa có.

### 3.2 Một bảng cờ cho mọi cửa vào ván
- Máy gửi `peer` của các nhiệm vụ mới trong `hello.x` khi cờ `coop` bật. `coop` vẫn ở `hello.f`.
- `net` không được đọc `content`, nên sảnh đưa vào bảng `vùng → peer` lúc tạo phiên, cùng cách đưa `rules`.
- Hai câu hỏi dùng chung bảng đó: «màn này cần cờ gì» (từ mã màn `…|s=coop_…`) và «lựa chọn này cần cờ gì» (từ `pick.md` + `pick.r`). Mã nhiệm vụ đội lạ thì coi là **không ai có**, để chặn thay vì cho qua.

| Cửa | Luật |
|---|---|
| 🚀 ở sảnh | Thiếu cờ: nút mờ 🔒, dòng bé đó 🔒🔄. Hàm dựng ván trả «chưa được», không đổi sang mê cung thường |
| Nối lại lúc đang đếm | Bé thiếu cờ không vào nhóm, lượt đếm không huỷ |
| Mời, «↩ Về đội», thêm vào giữa ván | `canJoinMatch` chặn, ván đang chơi không đổi |
| ▶ / 🔁 sau thắng | Bé thiếu cờ đứng ngoài nhóm và ở lại chờ (như PD-1064). Không còn đủ 2 bé thì báo 🔒🔄 |
| Chơi một mình | Không hỏi cờ |

### 3.3 Chọn vùng ở sảnh
- Dùng lại biến vùng đang có và `pick.r`: **không thêm trường trên dây**. Nhiệm vụ đội = nhiệm vụ của vùng đang chọn; vùng chưa có nhiệm vụ thì về Rừng.
- Nút vùng và màn chọn vùng của 🌀 dùng lại, chỉ đưa danh sách «vùng có nhiệm vụ đội và đội trưởng đã mở». Nút quay lại ghi 🔦.
- Một hàm `coopFace(trò, nhiệm vụ)` đổi tên, hình, câu đọc. Đội trưởng, khách và màn phóng to cùng gọi, nên không lệch nhau.
- Khách nhận vùng qua `pick`, không có nút đổi.

### 3.4 Đổi đội trưởng và bé vắng
Khi dựng ván từ ảnh, chủ mới đặt mốc vắng = giờ hiện tại cho mọi ghế đã gỡ. Bé vắng được chờ thêm tối đa 5 giây rồi bước hạ về một người. Ảnh mạng không mang mốc này, và thêm vào chỉ để tiết kiệm 5 giây thì không đáng. Ván không có nhiệm vụ đội không đi qua nhánh này.

Lần gạt dở của hai đĩa: chủ mới xoá các dấu gạt (`p0`..`p5`), giữ dấu «một người» và nấc gương (AC-103N-3-5).

### 3.5 Thưởng một lần khi nối lại
| Ca | Cách nhận ra |
|---|---|
| Đứt mạng, trang còn mở, ván còn chạy | Cảnh này đã từng thấy nhiệm vụ dở, nay ảnh báo đủ bước |
| Tải lại trang, ván còn chạy | Phiên được khôi phục **và** ghế có từ lúc dựng màn |
| Ván đã đóng trước khi về | `end` và bản gửi bù của nó mang thêm dấu «nhiệm vụ đã xong» |
| Vào sau khi đã xong | Không thoả dòng nào: không nhận (AC 4-4) |

Dấu trong `end` là bắt buộc: bé có thể ra cổng khi chưa xong nhiệm vụ, nên «thắng ván» không có nghĩa là «xong nhiệm vụ». Máy cũ bỏ qua dấu này. Nhận trùng vô hại vì khoá `story:<id>` chặn.

Giới hạn đã biết: bé vào giữa ván rồi **tải lại trang** đúng lúc xong thì lượt đó không nhận; lần đầu vẫn còn cho lượt sau.

### 3.6 Cỡ tin
| Dữ liệu | Byte |
|---|---:|
| `hello.x` thêm bốn cờ (danh sách nhận tối đa 16, nay dùng 5) | 38 [tính] |
| `end` thêm một dấu | khoảng 10 [tính] |
| Ảnh đầy đủ Xe Mỏ, 3 / 6 bé | 3.192 / 4.739 [chạy] |
| Ảnh đầy đủ Cầu Gãy, 3 / 6 bé | 6.123 / 7.765 [chạy] |
| Ảnh đầy đủ Tường Đổi Chỗ, 3 / 6 bé | 6.076 / 8.469 [chạy] |
| Ảnh đầy đủ Gương Nhật Nguyệt, 3 / 6 bé | 8.300 / 9.668 [chạy] |

Trần một tin là 16.384, ảnh tự chia ở 15.000. Số đo lấy ở một hạt giống mỗi vùng, mọi quái đã bị đánh và mọi bước đã xong; chưa đo lúc đông chiêu. Ảnh ván không thêm trường. Không đổi `PROTOCOL_VERSION`.

### 3.7 Các tình huống
| Tình huống | Cách chạy |
|---|---|
| Vào giữa ván | Ảnh đầy đủ mang vật đã xong, nấc gương, vị trí xe. Phần tường đã neo trên máy vào sau chưa dò: N10 kiểm ở lõi, N15 kiểm trên máy |
| Đổi đội trưởng | Mục 3.4; tiến độ và vị trí xe nằm trong ảnh |
| Tải lại | Phiên 150 giây đang có; thưởng theo mục 3.5 |
| Máy 0.9.6 | Không có `hello.x` nên thiếu mọi cờ mới: chặn ở mọi cửa. Chưa bật `coop` thì thẻ 🔦 ẩn theo PD-897 (câu M1) |
| Máy 1.0.0–1.0.2 | Có `coop`, thiếu `q…`: chơi Hai Đèn được, bốn nhiệm vụ mới bị 🔒. Thẻ trên máy đó ghi «Hai Đèn» dù đội trưởng chọn Mỏ. Chấp nhận: các bản này không deploy |
| Ván thường và golden | Lõi chỉ đổi một trường chỉ có ở dữ liệu mới, và mốc vắng chỉ ghi khi luật đội bật. Golden chạy lại ở N2, N5, N9, không tạo lại |

## 4. Hình: khung nào gắn vào đâu
Tra theo nhiệm vụ + bước, không theo vai, vì một vai có hình khác nhau ở mỗi vùng.

| Bước | Tắt / bật |
|---|---|
| Mỏ s1 ghi ray · s2 mốc canh | `coop_switch_off/on` · `coop_watch_off/on` |
| Mỏ s3 xe | `coop_mirror_cart`; ga dùng `stop_flag` |
| Đầm s2 chốt cầu | `coop_latch_off/on`; cạnh chốt vẽ `coop_bridge_broken`, xong cả ba bước thì `coop_bridge_fixed`. Chỉ là hình, không đổi lối đi |
| Thành Cổ s2 then · s3 mốc phòng | `coop_bar_off/on` · `coop_room_off/on` |
| Lâu Đài s3 then · s4 hai đĩa | `coop_bar_off/on` · `coop_sun_off/on`, `coop_moon_off/on` |
| Đèn (Đầm, Lâu Đài) | `light_pillar_off/on` sẵn có |
| Hai Đèn | giữ như nay |

Dom đã giao đủ 21 khung: 17 cho bảng này, 4 `role_*` cho thẻ 265. Nhánh hình gộp với `wk/102-int` không xung đột [chạy `git merge-tree`]. **Còn thiếu:** ba hình «cách chơi» cho mỗi nhiệm vụ mới (câu M3).

## 5. Chia thẻ
**Trước N1:** gộp `wk/102-int`, `fix/102-replay` và `art/103-coop` thành một nhánh nền. Hai nhánh mã chỉ xung đột ở `CHANGELOG.md` [chạy]. N13 chờ thêm thẻ 265 của Hank, vì cùng sửa `victory.tsx`.

### 5.1 Việc, tệp, công
| Thẻ | Việc | Tệp đụng | Chờ | Ai | Công |
|---|---|---|---|---|---:|
| N1 | **Một luật cho mọi cửa vào ván.** Trường `peer` cho mỗi nhiệm vụ; cờ mới trong `hello.x`; `canJoinMatch`, `joinCount`, `buildNextStart` / `startWith` và hàm dựng ván của sảnh cùng hỏi một bảng (mục 3.2). Sửa luôn nghi vấn 256. Hàm dựng ván trả «chưa được» khi thiếu cờ, không tự đổi sang mê cung thường | `src/content/schemas.ts`, `src/content/index.ts`, `src/content/data/coopQuests.json`, `src/net/room.ts`, `src/net/session.ts`, `src/party/modes.ts`, `src/party/nextRound.ts`, `src/ui/lobby.tsx`, `tools/relay/coopRoom.test.ts` (mới), `src/party/coopDoors.test.ts` (mới) | — | Dev BE | 1 |
| N2 | **Đổi đội trưởng không quên bạn đang vắng.** Chủ mới ghi mốc vắng cho mọi ghế đã gỡ, đếm lại tối đa 5 giây (mục 3.4). Lỗi có sẵn, Hai Đèn cũng dính | `src/sim/world.ts`, `src/sim/netSnapshot.ts`, `src/party/coopRehost.test.ts` (mới) | — | Dev BE | 0,5 |
| N3 | **Thưởng một lần khi nối lại.** Máy khách tự nhận ra nhiệm vụ đã xong từ ảnh ván; tin `end` thêm dấu «nhiệm vụ đã xong» (mục 3.5) | `src/net/protocol.ts`, `src/net/session.ts`, `src/party/link.ts`, `src/game/scenes/MazeScene.ts`, `src/party/coopReward.test.ts` (mới) | N1 | Dev BE | 0,75 |
| N4 | **Chọn nhiệm vụ theo vùng ở sảnh.** Hàng nút vùng dùng lại `ModeRegions`; thẻ, tên, hình theo nhiệm vụ của vùng; khách thấy cùng thẻ; trần của trò lên 6; dòng bé thiếu cờ hiện 🔒🔄 | `src/ui/lobby.tsx`, `src/ui/lobbyModes.tsx`, `src/ui/modeRegions.tsx`, `src/ui/modeHow.tsx`, `src/content/data/modes.json`, `src/party/coopQuest.ts` (mới), `tests/unit/coopFace.test.ts` (mới), `tests/e2e/coop_pick_103.spec.ts` (mới), `tests/e2e/lobby_room_102.spec.ts` | N1 | Dev FE | 1 |
| N5 | **Dữ liệu và bài luật Xe Mỏ.** Thêm `coop_mine`; chuyển `ambush` trong `buildStoryPlans`; thoại; bài 1–6 bé, ngã, ngưỡng 2–9 ô, cỡ tin 3 và 6 bé | `src/content/data/coopQuests.json`, `src/content/data/story.json`, `src/sim/quests.ts`, `src/content/coopQuests.test.ts`, `src/sim/quests/coopMine.test.ts` (mới) | N1 | Dev BE | 0,75 |
| N6 | **Hình vật nhiệm vụ.** Nối 17 khung của Dom theo bảng mục 4; vật vai đã bật thì đổi sang hình «bật» thay vì biến mất; xe gương; cầu gãy / cầu liền; đứng yên khi giảm chuyển động | `src/game/view/LevelView.ts`, `src/game/view/coopProps.ts` (mới), `src/game/view/coopProps.test.ts` (mới) | — | Dev FE | 1 |
| N7 | **Danh hiệu và thẻ ở bảng nhiệm vụ.** Năm danh hiệu, không cộng chỉ số (không để vào `KEEPSAKES`, vì nhóm đó cộng Tấn công); thẻ nhiệm vụ đội có hình trước, 🎁 không số | `src/domain/character/collection.ts`, `src/ui/collection.tsx`, `src/ui/journeys.tsx`, `src/domain/character/coopTitle.test.ts` (mới), `tests/e2e/coop_card_solo.spec.ts` | N1 | Dev FE | 0,75 |
| N8 | **Vật rung khi chạm nhầm vai.** Chỉ máy của bé đó, không gửi tin; tắt khi giảm chuyển động | `src/game/scenes/MazeScene.ts`, `src/game/view/coopProps.ts` (mới), `tests/unit/coopNudge.test.ts` (mới) | N3, N6 | Dev FE | 0,25 |
| N9 | **Dữ liệu và lời ba vùng.** `coop_swamp`, `coop_citadel`, `coop_castle`, nhãn N1–N4, câu N5; bài quét chữ | `src/content/data/coopQuests.json`, `src/content/data/story.json`, `src/content/coopQuests.test.ts` | N5 | Dev BE | 0,5 |
| N10 | **Bài luật Đầm và Thành Cổ.** 1–6 bé; neo giữ tường; ma trận bước × bạn rớt; ngã | `src/sim/quests/coopSwamp.test.ts` (mới), `src/sim/quests/coopCitadel.test.ts` (mới) | N9 | Dev BE | 0,5 |
| N11 | **Bài luật Lâu Đài.** Gương, hai đĩa trong 1,5 giây, hai bé bất kỳ trong 3–6; đổi chủ lúc đang gạt dở; ma trận bước × bạn rớt | `src/sim/quests/coopCastle.test.ts` (mới) | N9 | Dev BE | 0,5 |
| N12 | **Giọng.** Bộ thu đọc thêm tên nhiệm vụ đội; thu 4 tên và câu N5 | `tools/tts-gen.mjs`, `public/audio/voice/*` (sinh) | N9 | Dev FE | 0,25 |
| N13 | **Màn thắng khi 🔁 mà bạn thiếu trò.** Còn một mình thì báo 🔒🔄, không để nút im | `src/ui/victory.tsx`, `src/ui/victoryParty.tsx`, `tests/unit/coopAgain.test.ts` (mới) | N1 | Dev FE | 0,25 |
| N14 | **E2E Xe Mỏ.** Một máy, hai máy, tải lại, vào giữa, đổi chủ, đứt lúc xong; phòng có bản 0.9.6 và bản 1.0.2 thật; ảnh 667×375 và 932×430 | `tests/e2e/coop_mine_103.spec.ts` (mới), `tests/e2e/coop103.ts` (mới) | N2, N4, N5, N7, N8, N13 | Dev FE | 1 |
| N15 | **E2E ba vùng.** Cùng khuôn N14; khung mục tiêu bốn dòng của Lâu Đài; huy hiệu vai ở màn thắng | `tests/e2e/coop_zones_103.spec.ts` (mới) | N10, N11, N14 | Dev FE | 1 |

### 5.2 AC phủ và lệnh kiểm
Mã AC ghi đủ như trong US. Lệnh e2e thêm `PLAYWRIGHT_BROWSERS_PATH` theo luật chung. Mọi thẻ mã còn phải sạch `npx tsc --noEmit` và `node tools/check-boundaries.mjs`.

| Thẻ | AC phủ | Kiểm |
|---|---|---|
| N1 | AC-103M-3-7, AC-103M-3-8, AC-103N-3-7 | `npx vitest run src/party/coopDoors.test.ts tools/relay/coopRoom.test.ts src/net/helloX.test.ts src/party/modes.test.ts src/party/nextRound.test.ts tools/relay/holdReplay.test.ts tools/relay/lampRoom.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| N2 | AC-103M-3-1, AC-103M-3-2, AC-103M-3-5, AC-103N-3-1, AC-103N-3-5 | `npx vitest run src/party/coopRehost.test.ts src/party/rehost.test.ts src/sim/quests --pool=forks --maxWorkers=2 --testTimeout=400000` rồi `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=1 --testTimeout=400000` |
| N3 | AC-103M-4-1, AC-103M-4-2, AC-103M-4-3, AC-103M-4-4, AC-103N-4-1, AC-103N-4-2, AC-103N-4-3, AC-103N-4-4 | `npx vitest run src/party/coopReward.test.ts src/services/local/coopReward.test.ts tools/relay/dropOnWin.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| N4 | AC-103M-1-2, AC-103M-1-3, AC-103N-1-2 | `npx vitest run tests/unit/coopFace.test.ts tests/unit/modePicker.test.ts tests/unit/modeHow.test.ts src/ui/lobbyStart.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` và `PW_PORT=<cổng> npx playwright test tests/e2e/coop_pick_103.spec.ts tests/e2e/lobby_room_102.spec.ts tests/e2e/coop_forest.spec.ts --workers=1` |
| N5 | AC-103M-2-1, AC-103M-2-2, AC-103M-2-3, AC-103M-2-4, AC-103M-2-5, AC-103M-2-6, AC-103M-2-7, AC-103M-2-8, FC-103M-1-5 | `npx vitest run src/sim/quests/coopMine.test.ts src/content/coopQuests.test.ts src/domain/story/story.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` rồi `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=1 --testTimeout=400000` |
| N6 | AC-103M-2-10, AC-103N-2-10 | `npx vitest run src/game/view/coopProps.test.ts src/game/view/roleMark.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| N7 | AC-103M-1-1, AC-103M-4-5, AC-103N-1-1, AC-103N-1-4, AC-103N-4-7 | `npx vitest run src/domain/character/coopTitle.test.ts src/domain/character/achievement.test.ts src/services/local/collection.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` và `PW_PORT=<cổng> npx playwright test tests/e2e/coop_card_solo.spec.ts --workers=1` |
| N8 | AC-103M-2-1 | `npx vitest run tests/unit/coopNudge.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| N9 | FC-103N-1-5, FC-103N-4-6 | `npx vitest run src/content/coopQuests.test.ts src/domain/story/story.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` rồi `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --pool=forks --maxWorkers=1 --testTimeout=400000` |
| N10 | AC-103N-2-1, AC-103N-2-2, AC-103N-2-3, AC-103N-2-6, AC-103N-2-7, AC-103N-2-8, AC-103N-2-9, AC-103N-3-1 | `npx vitest run src/sim/quests/coopSwamp.test.ts src/sim/quests/coopCitadel.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| N11 | AC-103N-2-1, AC-103N-2-4, AC-103N-2-5, AC-103N-2-6, AC-103N-2-7, AC-103N-2-8, AC-103N-2-9, AC-103N-3-1, AC-103N-3-2, AC-103N-3-5 | `npx vitest run src/sim/quests/coopCastle.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| N12 | phần giọng, mục 6 của hai US | `node tools/tts-gen.mjs --dry` in «cần tạo: 0» sau khi thu, rồi `npx vitest run src/app/speechFiles.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` và `PW_PORT=<cổng> npx playwright test tests/e2e/voice_files.spec.ts --workers=1` |
| N13 | AC-103M-3-7, AC-103N-3-7 | `npx vitest run tests/unit/coopAgain.test.ts tests/unit/guestNext098.test.ts src/ui/victoryCls.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000` |
| N14 | AC-103M-1-1, AC-103M-1-2, AC-103M-1-3, AC-103M-1-4, AC-103M-2-1, AC-103M-2-2, AC-103M-2-5, AC-103M-2-9, AC-103M-3-1, AC-103M-3-3, AC-103M-3-4, AC-103M-3-5, AC-103M-3-6, AC-103M-3-7, AC-103M-4-2, AC-103M-4-3, FC-103M-1-5 | `PW_PORT=<cổng> npx playwright test tests/e2e/coop_mine_103.spec.ts --workers=1` |
| N15 | AC-103N-1-1, AC-103N-1-2, AC-103N-1-3, AC-103N-1-4, AC-103N-2-2, AC-103N-2-4, AC-103N-2-6, AC-103N-2-10, AC-103N-2-11, AC-103N-3-3, AC-103N-3-4, AC-103N-3-5, AC-103N-3-6, AC-103N-3-7, AC-103N-4-2, AC-103N-4-3, AC-103N-4-5 | `PW_PORT=<cổng> npx playwright test tests/e2e/coop_zones_103.spec.ts --workers=1` |

Script soát: 58 / 58 AC có thẻ nhận (Xe Mỏ 28, ba vùng 30), không mã nào thừa.

### 5.3 Chạy song song
Xếp theo thẻ chờ. Hai thẻ bất kỳ không chờ nhau thì **không đụng chung tệp nào** (script soát trên cột «Tệp đụng»).

| Đợt | Thẻ chạy cùng lúc |
|---|---|
| 1 | N1, N2, N6 |
| 2 | N3, N4, N5, N7, N13 |
| 3 | N8, N9 |
| 4 | N10, N11, N12, N14 |
| 5 | N15 |

- Đợt 2 có 5 thẻ. Ít người thì làm N3, N4, N5 trước; N7 và N13 có thể lùi.
- N2 sửa `world.ts`, cùng tệp với bật hệ (#15), Phản Ứng Hệ (#17). N2 nhỏ, nên gộp trước hai việc đó.
- N3, N8 sửa `MazeScene.ts`, tệp mà `fix/103-small` đang sửa. Gộp nhánh đó trước N3.
- #67 (vai 4–6 bé) sửa cùng dữ liệu, chỉ bắt đầu sau N9.

## 6. Rủi ro
| Rủi ro | Khả năng | Giảm bằng |
|---|---|---|
| **Lớn nhất: nối lại và đổi chủ chồng nhau** (bé vắng, đội trưởng rớt, xong nhiệm vụ trong cùng vài giây). Hai lỗi đã tìm thấy đều ở đây, và bài kiểm từng việc một không lộ ra | Cao | N2, N3 viết bài theo chuỗi sự cố ngẫu nhiên, không chỉ từng ca; làm sớm ở đợt 1 và 2 |
| Mỏ có cửa pha lê và cửa khoá chắn giữa các ga: xe chờ tới khi bé mở. Bé nhỏ có thể không hiểu vì sao xe đứng | Vừa | Nhiệm vụ cốt truyện MQ04-02 có cùng mức chắn [chạy]. Helen chơi thử sau N5 |
| Quái phục tăng theo cỡ đội: 4, 6, 8 rồi 12 con tổng ở 1, 2, 3, 6 bé [chạy; thứ tự theo cỡ đội là suy ra] | Vừa | Kane chốt sau đo; tắt bằng một số trong dữ liệu |
| E2E hai bản cần bản dựng 0.9.6 và 1.0.2, đĩa và máy đang chật | Vừa | Dựng một lần, N15 dùng lại của N14 |
| Khung mục tiêu bốn dòng của Lâu Đài che nút ở 667×375 | Thấp | N15 chụp ảnh. Nếu che thì cần thêm khoảng 0,25 ngày ở `HudScene.ts`, chưa tính trong tổng |

**Ước công:** 10 ngày, khoảng hợp lý 9–13. **Độ tin 65 %.** Phần lõi và dữ liệu chắc hơn (80 %, đã dò). Phần sảnh, nối lại và e2e kém chắc hơn (55 %). Số này chưa gồm QC viết ca, soát mã và lượt đo cân bằng.

## 7. Bài dò đã chạy
Một tệp dò vitest một luồng (thêm một tệp nhỏ in bản đồ), trên bản mã ghép ở thư mục tạm, thêm dữ liệu bốn nhiệm vụ và một dòng `ambush`. Không mở trình duyệt.

| Câu hỏi | Kết quả |
|---|---|
| Chơi tiếp Hai Đèn với máy thiếu cờ | Vào ván; chạm hết vật vẫn 0/1 và 0/3 |
| Vào giữa Hai Đèn với máy thiếu cờ | Thêm được vào ván, 3 ghế |
| Đội trưởng rớt khi bạn vừa vắng 3 giây | Bước vai không hạ về một người, kẹt 0/3, sau 150 giây vẫn kẹt |
| Đứt đúng lúc xong rồi nối lại | Máy bạn thấy đủ tiến độ, không nhận tín hiệu thưởng |
| Sinh màn: 5 nhiệm vụ × 25 hạt giống × 1, 2, 3, 6 bé | 500 / 500 màn, đủ số vật, không hai vật trùng ô |
| Chơi hết Đầm, Thành Cổ, Lâu Đài: 1–6 bé × 4 hạt giống | 72 / 72, mỗi ván đúng một tín hiệu thưởng |
| Chơi hết Xe Mỏ: 1, 2, 6 bé × 4 hạt giống | 12 / 12; dắt xe lâu nhất 55 giây khi cửa đã mở sẵn |

Giới hạn: bài dò đặt bé cạnh vật, mở sẵn cửa và cho bé không mất máu. Nó chứng minh luật không kẹt, **không** nói gì về độ khó, thời gian một ván, hay giao diện.

## 8. Câu cần trả lời
| # | Câu | Mặc định nếu chưa trả lời | Ai | Thẻ |
|---|---|---|---|---|
| M1 | Máy thiếu hẳn `coop` (như 0.9.6) vào phòng đang chọn Xe Mỏ: PD-897 nói ẩn thẻ và về trò trước, AC 3-7 nói giữ thẻ và 🔒 | Giữ thẻ và 🔒 cho bốn nhiệm vụ mới; Hai Đèn giữ PD-897 | Mia | N4 |
| M2 | Nâng trần 🔦 từ 3 lên 6 áp cả Hai Đèn. Bài e2e M7 (4 bé thì 1 bé chờ) phải đổi theo | Có, theo PD-884 và AC-101-5-4 | Mia | N4 |
| M3 | Bốn nhiệm vụ mới chưa có ba hình «cách chơi» và câu giới thiệu | Màn phóng to hiện hình thẻ to, đọc tên nhiệm vụ | Mia, Dom | N4 |
| M4 | US ghi bé nghe thoại mở đầu. Ván đội hiện nay không phát thoại mở đầu, chỉ chơi một mình mới có | Giữ như nay: đội chỉ nghe thoại kết | Mia | N5 |
| M5 | US ghi «xe tới ga cuối thì màn thắng». Mã hiện nay: xong bước cuối thì nhận thưởng và nghe thoại kết, rồi cả đội ra cổng mới tới màn thắng | Giữ như nay, giống Hai Đèn | Mia | N5 |

Nhãn bước hiện không được đọc thành tiếng, nên N12 chỉ thu 5 câu (4 tên, N5), không thu nhãn.

## Lịch sử
- v1.00 · 2027-01-02 · (Tech Lead) Ben · bản đầu, thẻ K-260101-267: thiết kế, 15 thẻ, kết luận K-260101-256.
