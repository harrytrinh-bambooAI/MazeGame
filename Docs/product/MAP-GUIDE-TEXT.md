# Câu chữ màn bản đồ to và Cẩm nang đi map (MAP-GUIDE-TEXT)
Phiên bản: v1.03 · 2026-12-31 · (PO) Mia · thẻ K-251231-795 (K-251231-770, 0.9.8) · trạng thái: câu chữ đã chốt của PO (PD-719, PD-728, PD-734..738); đang áp vào src ở `feat/map-full-098`

Nguồn: `Docs/design/MAP-FULL-098.md` v1.00; dữ liệu và mã `origin/feat/duoc-si-097` b026a23b; bảng câu đang có ở `origin/feat/map-guide` (`src/domain/mapGuide.ts`).

Luật: câu ≤ 10 từ (đếm theo tiếng), tên mục ≤ 3 từ, động từ cụ thể, không mũi tên. Chỉ cột **Câu hiện ra** là chữ lên màn hình. Lời thoại truyện giữ nguyên.

## 1. Cách đánh 22 quái
Câu tra theo `enemies.json` `id` trước, rồi mới tới `behavior` / `support.kind`: ba quái cùng `rammer` cần ba câu khác nhau.

| id | Quái | Câu hiện ra | So với v1.00 · căn cứ |
|---|---|---|---|
| moss_wolf | Sói Thép Rêu | Nó khựng lại là sắp lao. Né sang bên! | giữ |
| leaf_beetle | Bọ Pháo Lá | Đi chéo né đạn, rồi chạy lại đánh. | giữ |
| leaf_pangolin | Tê Tê Giáp Lá | Vòng ra sau lưng nó rồi đánh. | giữ |
| golem_dam | Golem Đấm Thạch | Thấy vòng cam thì chạy ra, rồi đánh. | giữ |
| tinh_the | Tinh Thể Phóng Mảnh | Nó bắn ba mảnh. Chạy hẳn sang bên! | sửa: đứng sát vẫn trúng mảnh giữa |
| golem_khien | Golem Khiên Lăng Kính | Khiên làm đạn lệch. Vòng ra sau lưng! | thêm: `shield.deflect` = glance |
| tru_cong_huong | Trụ Cộng Hưởng | Đập trụ trước, quái khác hết khiên. | giữ |
| golem_thach_anh | Golem Thạch Anh Tím | Nửa máu nó phóng gai. Tránh ô cam! | sửa: nửa máu có thêm hàng gai |
| nam_dam | Nấm Chiến Giáp | Né cú húc, rồi đánh lúc nó nghỉ. | sửa: khiên mở (`openMs`) là lúc đánh được mọi phía |
| nam_den | Nấm Đèn Hồi Năng | Đánh nó trước kẻo quái khác hồi máu. | giữ |
| nam_bao_tu | Nấm Phun Bào Tử | Né quả bào tử, nó vỡ thành nhiều hạt. | sửa: không còn mây làm chậm; quả vỡ 6 hạt |
| nam_lao | Nấm Lao Sương | Chạy khỏi vòng cam trước khi nó trồi lên. | giữ |
| linh_cot | Lính Máy Dây Cót | Lùi khỏi lưỡi cưa, đánh lúc nó nghỉ. | giữ |
| phao_banh_rang | Pháo Bánh Răng | Thấy tia ngắm thì bước sang bên. | sửa: có tia ngắm rồi bắn 3 đinh |
| linh_khien | Lính Khiên Thành Lũy | Nó quay chậm. Chạy vòng ra sau lưng! | sửa: khiên quay 90 độ mỗi giây |
| tho_van_oc | Thợ Vặn Ốc | Đánh nó trước để quái khác hết được sửa. | giữ |
| linh_chot_bua | Lính Chốt Búa | Tránh ô cam, búa cắm đất thì đánh. | sửa: báo ô cam, búa kẹt 1,8 giây |
| long_giap | Long Giáp Nhật Thực | Chạy khỏi vòng cam chỗ nó sẽ đáp. | giữ |
| long_phun | Long Phun Nguyệt | Né cầu sáng, rồi chạy lại đánh. | giữ |
| long_vuot | Long Vuốt Thép | Nó nhún là né, nó dừng thì đánh. | sửa: nhún, vồ thẳng, trượt rồi đứng thở |
| long_khien | Rùa Long | Mai nó dội đạn. Vòng ra sau lưng! | thêm: `shield.deflect` = mirror |
| xa_long | Xà Long Nhật Quang | Đánh nó trước kẻo quái khác hồi máu. | giữ |

Quái phát hành phải có câu riêng trong bảng trên (PD-738). Chỉ để màn không trống khi thiếu câu: mượn câu của quái cùng `behavior` và `support.kind`, không có nữa thì dùng câu theo vai (`enemies.json` `role`) dưới đây.

| role | Câu hiện ra |
|---|---|
| melee | Thấy vùng cam thì né, rồi đánh. |
| ranged | Né đạn, rồi chạy lại gần đánh. |
| shield | Có khiên trước: vòng ra sau lưng đánh. |
| support | Đánh nó trước để quái khác yếu đi. |
| elite | Quái mạnh: coi chừng đòn đỏ, giữ bình máu. |

## 2. Cách đánh 5 boss
| id (`regions.json` `bossId`) | Boss | Câu hiện ra |
|---|---|---|
| moss_bear | Gấu Rêu | Né vùng cam. Nửa máu, có thể có quân phụ. |
| crystal_crab | Cua Xe Khoan | Giẫm công tắc cho xe mỏ húc cua. |
| giant_mushroom | Nấm Lò Phản Ứng | Sóng bùn tới: chạy vào khe trắng! |
| mech_knight | Hiệp Sĩ Máy | Hiệp sĩ quỳ xuống là đánh ngay! |
| eclipse_dragon | Rồng Vành Nhật Thực | Đánh gương sáng, rồng rơi thì đánh lõi. |

Đòn chí tử của cả 5 boss dùng chung mục "Đòn đỏ" ở mục 3.

Tên trùm trong cột quái hiện "<tên trùm> · trùm", ví dụ "Gấu Rêu · trùm" (PD-735).

## 3. Mục "Chú ý"
Chỉ hiện mục nào map đang mở có thật. "Vật" = `kind` trong `world.level.spawns`.

| Tên mục | Câu hiện ra | Trường dữ liệu | Vùng |
|---|---|---|---|
| Đòn đỏ | Thấy vùng đỏ là chạy ra ngay! | còn `enemies[].elite` hoặc boss, và luật `liveRules` đang bật | 1–5 |
| Quầng sáng | Quái đang sáng thì đợi rồi đánh. | còn `enemies[].elite`, `liveRules.eliteShieldAt`; trùm không tính (PD-737) | 1–5 |
| Cửa khóa | Mở bằng chìa khóa hình lá. | `world.doors` còn `Tile.Door`; vùng `forest` | 1 |
| Cửa khóa | Mở bằng chìa khóa pha lê. | như trên; `crystal_mine` | 2 |
| Cửa khóa | Mở bằng chìa khóa van. | như trên; `mist_swamp` | 3 |
| Cửa khóa | Mở bằng chìa khóa dây cót. | như trên; `gear_citadel` | 4 |
| Cửa khóa | Mở bằng chìa khóa mặt trời. | như trên; `sun_moon_castle` | 5 |
| Bẫy gai | Đợi gai thụt xuống rồi đi. | vật `spike`, `regionId` = forest | 1 |
| Bẫy đá | Đợi đá biến mất rồi đi. | vật `spike`, `crystal_mine` | 2 |
| Cột bùn | Đợi cột bùn xẹp rồi đi. | vật `spike`, `mist_swamp` | 3 |
| Máy dập | Đợi đầu dập nhấc lên rồi đi. | vật `spike`, `gear_citadel` | 4 |
| Vạch sáng | Đợi vạch sáng tắt rồi đi. | vật `spike`, `sun_moon_castle` | 5 |
| Rêu tối | Đi trên rêu sẽ chậm hơn. | vật `moss` (màn vẽ tay) | 1 |
| Ban đêm | Trời tối, chỉ nhìn được gần. | `world.hasDayNight` | 1–5 |
| Cửa pha lê | Giẫm hết công tắc thì cửa mở. | vật `cdoor`, `cswitch` | 2 |
| Xe mỏ | Gạt ray, rồi cho xe phá đá. | vật `mcart`, `mswitch`, `mrubble` | 2 |
| Đá rơi | Thấy vòng cam thì chạy ra. | vật `hazard`, `data.variant` = rockfall | 2 |
| Xe lao | Đèn ray sáng thì tránh ra. | vật `hazard`, `data.variant` = minecart | 2 |
| Bãi bùn | Đi qua bùn sẽ chậm hơn. | vật `mud` | 3 |
| Sương dày | Sương che mắt, bật đèn để xua. | vật `fog`, `mlamp` | 3 |
| Cầu gãy | Nhặt bộ phận cầu rồi tới lắp. | vật `bgap`, có `bpart` cùng nhóm | 3 |
| Cầu ánh sáng | Bật đủ đèn thì cầu hiện ra. | vật `bgap`, không có `bpart` cùng nhóm | 3 |
| Cửa van | Gạt cần van để mở cửa. | vật `vgate`, `vlever` | 3 |
| Bùn phun | Thấy bong bóng thì bước ra. | vật `hazard`, `data.variant` = geyser | 3 |
| Tường đổi chỗ | Tường nhấp nháy là sắp đóng lại. | vật `gwall` | 4 |
| Búa đập | Đèn sáng thì tránh, hoặc gạt cần. | vật `hazard`, `data.variant` = piston; `hlever` | 4 |
| Băng chuyền | Đi ngược băng sẽ chậm hơn. | vật `conveyor` | 4 |
| Đẩy hộp | Đẩy hộp lên băng để mở cửa. | vật `crate`, `bplate`, `bdoor` | 4 |
| Phòng xoay | Gạt cần cho sàn xoay mở lối. | vật `rroom`, `rlever` | 4 |
| Cửa Nguyệt | Bấm đĩa Nhật Nguyệt để mở cửa. | vật `pdoor`, `pdisk` | 5 |
| Gương xoay | Xoay gương cho tia trúng đích. | vật `lmirror`, `lgate`, `receptor` | 5 |
| Tia nắng | Sàn sáng lên thì tránh sang bên. | vật `hazard`, `data.variant` = sunbeam | 5 |
| Cầu trên cao | Lên thang để đi qua cầu. | vật `lstair` | 5 |
| Xe tốc hành | Đổi làn để tránh đá. | vật `cartrun`, `cartrock` (chỉ màn đua) | 2 |
| Căn cứ | Ở gần Đèn Trụ là an toàn. | `regionId` = village | làng |

## 4. Nhóm "Mở cổng ra khỏi map"
Tên nhóm giữ đúng chữ "Mở cổng ra khỏi map".

| Lúc nào | Câu hiện ra | Trường dữ liệu |
|---|---|---|
| Còn cửa khóa, bước 1 | Tìm chìa khóa hình lá | `regionKeyName(regionId)` thay tên chìa; `teamBag(w).keys` |
| Còn cửa khóa, bước 2 | Mở cửa khóa | `world.doors` |
| Bước cuối, map thường | Ra lối thoát | `world.exits` |
| Phòng trùm | Ra cổng | `world.boss.alive`, `world.exits` |

Map không có cửa khóa: chỉ còn bước cuối.

## 5. Tên chuỗi Lời Nhắn
Chuỗi chưa có lời thoại trong kịch bản, nên tên chỉ nói nơi nhận thư, không thêm truyện. Tên này thay mã "L1" đến "L5" khi lên màn; tiến độ đọc cờ `qchain:<chuỗi>:<bước>`.

| `questChains.json` `id` | Câu hiện ra | `region` |
|---|---|---|
| L1 | Thư tới Rừng | forest |
| L2 | Thư tới Mỏ | crystal_mine |
| L3 | Thư tới Đầm Lầy | mist_swamp |
| L4 | Thư tới Thành Cổ | gear_citadel |
| L5 | Thư tới Lâu Đài | sun_moon_castle |

## 6. Khi trống
| Chỗ | Câu hiện ra | Trường dữ liệu |
|---|---|---|
| Quái | Không có quái. | `world.enemies` rỗng |
| Việc phụ | Chưa có việc phụ. | `sideRows` không có dòng `available` |
| Việc phụ còn khóa | Còn 4 việc mở sau. | số dòng `need_prereq` + `need_level` |

Mục "Chú ý" không có gì thì ẩn cả mục, không cần câu.

## 7. Bước dễ lộ truyện
Chỉ thay chữ khi bước **còn khóa** (`world.stageLocked`). Tới lượt thì hiện đúng chữ gốc trong dữ liệu. Phương án chữ mờ: hiện câu thay. Phương án "?": bước khóa chỉ hiện "?", bảng này không cần dùng. Harry chưa chọn (H-55), PO không chốt thay.

Khóa tra: `story.json` `quests[].id` + số thứ tự trong `stages`.

| Nhiệm vụ · bước | Chữ gốc | Câu hiện ra |
|---|---|---|
| MQ01-01 · 2 | Tới trạm đèn gặp Tí Tách | Tới trạm đèn |
| MQ02-01 · 3 | Dọn quái canh và giải cứu bác Mộc | Dọn quái, cứu người |
| MQ03-03 · 2 | Tìm sơ đồ mạch bị đảo chiều | Tìm sơ đồ mạch |
| MQ03-04 · 2 | Đánh Bọ Kẹp Kính và ngắt bộ phát khóa | Đánh quái giữ phòng |
| MQ03-04 · 3 | Thu bản ghi cố định trong máy | Xem trong máy có gì |
| MQ04-01 · 3 | Xác định các mấu khóa trên vỏ cua | Xem kỹ một điều lạ |
| MQ05-02 · 4 | Trò chuyện với Miên, nhận bản đồ nhà dân | Nhận bản đồ nhà dân |
| MQ05-04 · 3 | Đánh Ếch Trống đang bị tín hiệu nhiễu kích động | Đánh quái đang nổi nóng |
| MQ06-01 · 3 | Quan sát chân nấm bị vòng cơ khí giữ chặt | Xem kỹ chân nấm |
| MQ06-03 · 2 | So sánh hai mệnh lệnh | So hai thứ tìm được |
| MQ07-04 · 2 | Đánh Tháp Canh Bánh Răng | Đánh quái canh giữ |
| MQ07-04 · 3 | Lấy bản vẽ Ngày Vĩnh Cửu | Lấy bản vẽ |
| MQ08-01 · 3 | Mở kho tư liệu của Người Giữ Lối | Mở kho cũ |
| MQ09-03 · 2 | Tìm dấu chỉ mọi cửa ra quay về cùng phòng | Tìm manh mối trong phòng |
| MQ09-03 · 3 | Dùng điểm neo và gương mở lối thoát thật | Dùng điểm neo và gương |
| MQ09-04 · 2 | Dùng la bàn nhận tín hiệu từ Rồng | Dùng la bàn nghe tín hiệu |
| MQ10-04 · 2 | Bước ra Cổng Bình Minh | Đi tới cổng cuối |

Thử Luyện (`talentQuests.json`): bước khóa có `bossName` (Bọ Cạp Pha Lê, Rắn Độc Sương, Nhện Máy Bánh Răng…) hiện câu dưới.

| Nhiệm vụ · bước | Câu hiện ra |
|---|---|
| `talentQuests` · bước khóa có `bossName` | Hạ quái thử thách |

Hợp đồng (`quests.json`) không có truyện: giữ chữ gốc.

## 8. Chia trang và nút Dừng
- Nhiệm vụ dài hơn cả cột: trang sau lặp tên nhóm và số bước, không thêm chữ "(tiếp)" (PD-736).
- Nếu H-55 chọn mở thẳng màn này (9A): không có câu "Đồng hồ trong mê cung đã dừng…" và "Vàng và đồ bạn nhận đều đã được lưu." (PD-734).

## Lịch sử
- v1.03 · 2026-12-31 · quái phát hành phải có câu riêng; tên trùm; «Quầng sáng» chỉ tinh anh; lặp tên nhóm khi sang trang; 9A bỏ câu đã lưu; PD-734..738 · (PO) Mia · K-251231-795
- v1.02 · 2026-12-31 · dòng «Bẫy gai» tách theo vùng cho khớp hình (Bẫy đá, Cột bùn, Máy dập, Vạch sáng); rà các dòng Chú ý khác không thấy lệch; PD-728 · (PO) Mia · K-251231-785
- v1.01 · 2026-12-31 · đưa lên repo; soát 22 quái và 5 boss theo dữ liệu b026a23b (9 câu sửa hoặc thêm, câu Gấu Rêu và Rồng chỉnh chữ); thêm Đòn đỏ, mục Chú ý 5 vùng, nhóm mở cổng, tên Lời Nhắn, câu khi trống, bước dễ lộ truyện · (PO) Mia · K-251231-781
- v1.00 · 2026-12-27 · tạo mới: 22 quái + 5 boss, bảng id · câu cũ · câu mới · (PO) Mia · K-251227-191
