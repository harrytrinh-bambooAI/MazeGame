Phiên bản: v1.07 · 2027-01-01

# 0.9.8 · Màn bản đồ to 3 cột · User Story + AC Dev-Ready

Thẻ K-251231-782 · (BA) Celine (BA-1) · PD-718 (việc đầu tiên của 0.9.8), PD-719, PD-720, PD-722..728. Cập nhật v1.01: thẻ K-251231-786 (S98-01); v1.02: thẻ K-251231-799 (PD-734..738); v1.04: thẻ K-251231-813 (Q-8..Q-10); v1.03: thẻ K-251231-801 (4 chỗ mơ hồ QC nêu ở `TC-098-BAN-DO-LON.md` v1.00 mục 12). Trạng thái: chờ Mia nghiệm thu; H-55 đã đóng 01/01: hàng nút trên cùng, bước khóa có ổ khóa (mục 8).

**Story:** là bé đang đi trong map, con muốn mở một màn thật to để thấy bản đồ, mọi bước nhiệm vụ, quái, lời nhắc và việc phụ, để biết làm gì tiếp mà không phải đoán.

Nguồn (đọc 31/12/2026):
- Lời Harry 31/12 (bảng đối chiếu ở mục 1).
- `Docs/design/MAP-FULL-098.md` v1.01 (Heather, `ddd435e2`) và ảnh `Docs/design/map-full-098/map_v1.png`. Ảnh dùng câu nháp; chữ lên màn lấy theo tệp dưới.
- `Docs/product/MAP-GUIDE-TEXT.md` v1.03 (Mia, `27494674`): **chữ lên màn**.
- `Docs/product/PO-DECISIONS.md` PD-722..728, PD-734..738 (đọc ở `d356e648`), mã `origin/feat/map-full-098` (`36834b29`) và `Docs/product/SPRINT-098.md` v1.00 (Mia, `0eef1a3f`).
- Mã `origin/feat/duoc-si-097` (`HudScene.toggleMap`, `MazeScene.update`, `app/gamepad.ts`, `ui/hooks.ts`), phần dùng lại `origin/feat/map-guide` (`10257dc1`).
- Mẫu format: `Docs/product/US-097-DUOC-SI.md`.

Chỉ tài liệu, chưa sửa mã, chưa chạy test. Chỗ nguồn không nói ghi **[TẠM]** kèm mục 10.

## 0. Phạm vi

**Làm:** thay lớp phủ bản đồ lớn hiện nay bằng màn 3 cột: trái (quái, chú ý, việc phụ), giữa (bản đồ), phải (nhiệm vụ).

**Không làm:** đổi luật chơi, cách vẽ ô bản đồ, nhận nhiệm vụ hoặc đổi map từ màn này, đếm quái, chỉ vị trí quái, đọc to khi chạm dòng, gộp bảng nhiệm vụ (mục 10 của thiết kế: gợi ý, chưa được yêu cầu).

**Luật trẻ em:** không cuộn, nút ≥ 44 px, tôn trọng `--sa-*` và giảm chuyển động, không chat chữ.

Mã AC dùng `AC-098M-…` (M = màn bản đồ) để không đụng mã của story khác ở 0.9.8.

## 1. Đối chiếu từng ý trong lời Harry

| # | Lời Harry | AC |
|---|---|---|
| H1 | "nó sẽ mở màn hình to đùng" | 1-1, 2-1 |
| H2 | "màn hình bên bình thường quá nhỏ" | 2-2, 2-3, 2-4 |
| H3 | "hiển thị quest ở bên phải cái map" | 2-1, 3-1 |
| H4 | "bên trái sẽ hiển thị là thông tin về quái" | 2-1, 4-1..4-3 |
| H5 | "các chú ý ở trong cái map này" | 4-4, 4-5 |
| H6 | "một số cái nhiệm vụ phụ đi từ map này đi ra" | 4-6, 4-7 |
| H7 | "rất nhiều nhiệm vụ ghi là chữ từng bước một, tôi chỉ nhìn thấy một cái thôi" | 3-1, 3-3, 3-4, 5-2 |
| H8 | "Tôi cần biết list thông tin nhiệm vụ, các quest ở bên phải" | 3-1..3-8 |
| H9 | "thông tin về quái ở bên trái" | 4-1..4-3 |

## 2. Dữ liệu thử

| Ca | Nội dung |
|---|---|
| D1 (ca Harry) | Rừng, MQ02-01 "Tiếng búa dưới lòng cây" (màn 5/8), 3 bước, còn 1 cửa khóa, 3 loại quái, 2 việc phụ nhận được, 4 việc còn khóa |
| D2 (nhiều nhất) | Mỏ Pha Lê, 2 hợp đồng Rất khó (4 + 4 bước), 5 loại quái (có tinh anh), 5 việc phụ. **"5 việc phụ" = 5 dòng nhận được** (ảnh `map_v1.png` hàng 2): 4 việc phụ của Mỏ "Lá thư xuyên pha lê", "Đoàn xe qua cầu kính", "Bóng mình trong pha lê", "Ngôi sao dưới lòng đất" và 1 Thử Luyện "Thử Trí" (bé cấp 20). Còn khóa **N = 2** ("Pha lê giữ được một lời hứa", "Lớp vỏ của lòng tin") nên có thêm dòng "Còn 2 việc mở sau." |
| D3 (ít nhất) | 1 nhiệm vụ 1 bước, 1 loại quái, không việc phụ, N = 0 (không có dòng "Còn N việc mở sau."); nhóm "Mở cổng ra khỏi map" vẫn theo 3-7. Không cần là một màn bé gặp được: QC được dựng bằng dữ liệu thử (hook) (Q-10) |
| D4 | Phòng trùm Gấu Rêu |
| D5 | Làng |

## 3. US-098M-1 Mở và đóng

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-098M-1-1 | H1 · `toggleMap` | Đang chơi trong map (`screen = playing`) | Nhấn **M** | Màn bản đồ mở phủ cả màn hình; nhấn M lần nữa thì đóng | e2e |
| AC-098M-1-2 | mã IN-48 | Như trên, có tay cầm | Nhấn **R2** | Mở; nhấn R2 lần nữa thì **đóng** (dù màn đang có nút `data-nav`, lúc đó `gamepad.ts` chuyển nút sang menu) | vitest + e2e giả tay cầm |
| AC-098M-1-3 | BUG-J-01 · `mapGesture.ts` | Cảm ứng | Chạm bản đồ nhỏ | Mở. Đặt ngón lên bản đồ nhỏ rồi kéo ≥ 12 px thì như cũ (cần ảo, không mở) | e2e cảm ứng |
| AC-098M-1-4 | `toggleMap` | Chuột, không bật nút cảm ứng | Bấm bản đồ nhỏ | Mở | e2e |
| AC-098M-1-5 | US-MAZE-05 · thiết kế 3 | Màn đang mở | Nhấn **Esc**, hoặc ○ / Options trên tay cầm | Màn đóng; **không** mở bảng Dừng | e2e |
| AC-098M-1-6 | thiết kế 3, 8 | Màn đang mở | Bấm ✕ (`map-close`, tên đọc "Đóng bản đồ", ≥ 44 px, góc trên phải) | Đóng. Không còn chữ "BẢN ĐỒ" và dòng "M / Esc / chạm để đóng"; cảm ứng chỉ có **một** nút đóng (thay `touch-map-close`) | e2e |
| AC-098M-1-7 | `toggleMap` (giữ hành vi cũ) **[TẠM]** | Chuột, không cảm ứng | Bấm nền tối ngoài ba cột | Đóng như hiện nay. Bấm trong cột, bản đồ, ◀ ▶ thì không đóng. Cảm ứng: chạm nền không đóng | e2e |
| AC-098M-1-8 | `setMapPause` | Chơi một mình | Màn mở 10 s rồi đóng | Lúc mở: quái, đạn, đồng hồ đứng yên, bé không đi. Đóng: chạy tiếp, không nhảy bước | e2e đo `world.time` |
| AC-098M-1-9 | `HudScene` (`refresh`) | Màn đang mở | Rời `playing`, có hộp thoại hoặc thẻ hướng dẫn, hoặc đổi màn | Màn tự đóng, game không kẹt ở trạng thái dừng | e2e |

## 4. US-098M-2 Bố cục, cỡ màn, bản đồ

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-098M-2-1 | H1, H3, H4 · thiết kế 3, 8 | D1 | Mở màn | Ba cột: trái `map-info` ("Thông tin map": Quái → Chú ý → Việc phụ), giữa bản đồ, phải `map-quests` ("Nhiệm vụ"). Cả màn `role=dialog`, tên "Bản đồ", `map-full`. HUD phía sau và cụm nút cảm ứng ẩn hẳn | e2e + ảnh |
| AC-098M-2-2 | H2 · thiết kế 3 | Rừng 26 ô ở 667×375 · 932×430 (chừa 59 trái, 59 phải, 21 dưới) · 1366×1024 · 1920×1080 | Mở màn | Cạnh bản đồ **312 · 390 · 780 · 1040** px; cột bên **163 · 193 · 266 · 405** px, hai cột bằng nhau (sai số ± 2 px). Cỡ ô = `floor(min(cao còn lại / số hàng, rộng còn lại / số cột))`; máy mật độ điểm ảnh ≥ 2 được dùng nửa px, mật độ dưới 2 chỉ dùng px nguyên. Bốn cạnh này **như nhau ở mọi mật độ** (26 ô × 12 · 15 · 30 · 40); khác nhau chỉ ở màn Dừng (9A-1) | e2e đo khung |
| AC-098M-2-3 | H2 · thiết kế 3 | 4 cỡ trên | Đo chữ và nút | Chữ chính / phụ: 12/11 · 13/12 · 17/15 · 26/22 px; tiêu đề cột / tên nhiệm vụ: 15/13,5 · 17/15 · 24/20 · 34/30; nút 44 · 44 · 52 · 64; lề và khe 6 · 8 · 12 · 16 | e2e computed style |
| AC-098M-2-4 | H2 · CLAUDE.md | D1..D5 × 4 cỡ, mọi trang | Mở, lật hết trang | Không cuộn dọc hoặc ngang; không chữ bị cắt hay "…"; không khối nào đè nhau; không có gì nằm trong vùng `--sa-*` (tai thỏ) | e2e `scrollHeight`, hộp chữ + ảnh |
| AC-098M-2-5 | thiết kế 4 · brief "không lộ vị trí" | Map mới khám phá một phần | Mở màn | Bản đồ chỉ vẽ ô đã khám phá, giống bản đồ nhỏ; chấm bé và dấu người bán như hiện nay. Cột trái không ghi số con, không ghi vị trí; không thêm dấu quái hoặc dấu bước lên bản đồ | vitest so `vision.explored` + ảnh |
| AC-098M-2-6 | `updateBigMap` · PD-723 | Mức gợi ý ≥ 2 | Mở màn | Vòng vàng ở đích `nextGoal()` như hiện nay, **kể cả đích ở ô chưa khám phá**; mức gợi ý < 2 thì không có | e2e |
| AC-098M-2-7 | thiết kế 5 · CLAUDE.md | Bật và tắt giảm chuyển động | Mở, đóng, lật trang | Màn đứng yên: không hiệu ứng mở, đóng, lật trang; vòng gợi ý vẽ liền, không nhấp nháy **[TẠM]** (hiện nay nháy 350 ms) | e2e 2 ảnh cách 400 ms giống nhau |
| AC-098M-2-8 | thiết kế 3 | Đủ 4 cỡ | Mở màn | Màu: nền cột `--bg`; viền trái `--cyan`, phải `--eyebrow`; số tiến độ `--gold`; tiêu đề `--font-title`, chữ `--font` | ảnh so mẫu |

## 5. US-098M-3 Cột phải: nhiệm vụ

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-098M-3-1 | H3, H7, H8 | D1, D2 | Mở màn, lật hết trang phải | Thấy **mọi phần tử** của `world.quests` (cốt truyện **và** hợp đồng), mỗi bước một dòng `map-step`, gom theo `storyId`, hợp đồng theo `group.id` (hợp đồng một bước là một nhóm), giữ thứ tự trong dữ liệu. D2 = 8 dòng nhiệm vụ, không thiếu không trùng | vitest view model + e2e đếm |
| AC-098M-3-2 | thiết kế 4 | D1 | Đọc đầu cột | Tên map (`regions.json` `name`; phòng trùm dùng `lairName`); "Màn 5/8" và 8 vạch theo `playingStage().no/total`. Tô theo ảnh `map_v1.png`: **vạch 1..4 xanh** (màn đã qua), **vạch 5 vàng có viền** (màn đang chơi), **vạch 6..8 màu tối**; tổng quát: 1..`no`−1 xanh, `no` vàng, `no`+1..`total` tối. Tô theo vị trí màn, chơi lại màn cũ cũng vậy (Q-9). Màn phụ, mê cung tự do (không có `no`): không hiện "Màn x/y" và vạch | e2e |
| AC-098M-3-3 | H7 | Mọi nhóm | Đọc một nhóm | Tên nhóm (`name`) kèm số bước xong / tổng; **nhóm chỉ có một bước thì đầu nhóm không hiện số** (PD-813); mỗi dòng: chữ `goal` qua `questKeyText()` (đúng tên chìa của vùng) và `min(progress, target)/target` | vitest |
| AC-098M-3-4 | H7 · thiết kế 5 | Có bước đủ loại | Đọc dòng | Đúng 4 trạng thái, `data-state`: **done** (✔ nền xanh; `step = 'Hoàn thành!'`) · **next** (khung vàng, ▶, chữ đậm) · **open** (vòng trắng; làm được ngay) · **lock** (`world.stageLocked(q)`; hiện thế nào xem mục 8). Mỗi loại có dấu riêng, không chỉ khác màu | vitest + ảnh |
| AC-098M-3-5 | thiết kế 4, 6 · PD-948 | Còn bước chưa xong, hiện bất kỳ | Mở màn | Còn dòng chưa xong và không khóa: **đúng một** dòng `next`. Mọi dòng chưa xong đều khóa (ví dụ chỉ còn "Ra cổng" 🔒 khi trùm còn sống): **0** dòng `next`, không thêm dòng "Hạ trùm". Dòng `next` là dòng chứa đích của `nextGoal()` (cần trường mã bước, mục 9; đích là chìa / cửa / lối ra thì dòng tương ứng ở nhóm mở cổng). `nextGoal()` rỗng, đích không thuộc dòng nào, hoặc dòng đích đã xong / đang khóa: dòng chưa xong, không khóa đầu tiên theo thứ tự hiện **[TẠM]**. Không phụ thuộc mức gợi ý | vitest |
| AC-098M-3-6 | thiết kế 5 | Một hợp đồng đã xong, một đang làm | Mở màn | Nhiệm vụ xong toàn ✔, xếp sau nhiệm vụ đang làm; nhóm mở cổng luôn cuối | vitest |
| AC-098M-3-7 | thiết kế 4 · MAP-GUIDE-TEXT 4 · ảnh mẫu **[TẠM số đếm]** | Map thường, `T` cửa khóa lúc đầu, `O` đã mở, `K` chìa đang có (`teamBag(w).keys`) | Mở màn | Nhóm "Mở cổng ra khỏi map" kèm x/3, ba dòng: "Tìm chìa khóa hình lá" (tên chìa theo vùng), `min(O+K, T)/T`, xong khi O+K ≥ T · "Mở cửa khóa", `O/T`, khóa khi K = 0 và còn cửa, xong khi O = T · "Ra lối thoát", không số, khóa khi còn cửa khóa. Map không có cửa: chỉ còn dòng cuối (x/1) | vitest 0 / 1 / 2 cửa |
| AC-098M-3-8 | MAP-GUIDE-TEXT 1..7 · PD-719, PD-728 | Mọi ca | Đọc chữ | Chữ lên màn đúng nguyên văn bảng của Mia (v1.02); không hiện `id`, mã `L1..L5` hay tên trường | vitest so bảng chuỗi |
| AC-098M-3-9 | thiết kế 4 | Màn đang mở (chơi chung) hoặc mở lại sau khi làm xong một bước | Tiến độ đổi | Số, ✔, dòng `next`, khóa / mở khớp dữ liệu mới trong ≤ 1 s; trang đang xem không tự nhảy **[TẠM]**, số trang giảm thì về trang cuối còn lại | e2e |
| AC-098M-3-10 | PD-724 · MAP-GUIDE-TEXT 5 | Map đang có bước chuỗi Lời Nhắn đang làm (chuỗi L1..L5) | Đọc cột phải | Bước đó là một hợp đồng trong `world.quests` nên hiện ở cột phải như mọi hợp đồng; tên nhóm là câu của chuỗi: L1 "Thư tới Rừng" · L2 "Thư tới Mỏ" · L3 "Thư tới Đầm Lầy" · L4 "Thư tới Thành Cổ" · L5 "Thư tới Lâu Đài" (tra theo `id` chuỗi, không theo vùng đang đứng); không hiện mã `L1..L5`. Hợp đồng thường cùng map giữ tên gốc | vitest 5 chuỗi + 1 hợp đồng thường |

## 6. US-098M-4 Cột trái: quái, chú ý, việc phụ

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-098M-4-1 | H4, H9 · thiết kế 4 | D1, D2 | Mở màn | Mục "Quái ở đây": mỗi loại **một** dòng (gom theo `def.id`, không tách con 👑): hình (atlas `idle_down/00`), tên, một câu. Loại có con tinh anh thì dòng đó có 👑. Gồm cả loại đã hạ mà `world.enemies` còn giữ **[TẠM]** | vitest |
| AC-098M-4-2 | PD-719, PD-738 · MAP-GUIDE-TEXT 1 | Mọi quái trong `enemies.json` của bản phát hành (hiện 22) | Lấy câu | Mỗi `id` có **câu riêng** trong bảng mục 1 và ra đúng câu đó; 0 quái phải mượn câu. Mượn câu cùng `behavior` + `support.kind`, rồi câu theo `role`, chỉ là lưới đỡ để màn không trống; thiếu câu riêng thì test đỏ, thẻ thêm quái xin câu từ PO | vitest quét mọi `id` + 1 ca quái thử không có câu |
| AC-098M-4-3 | MAP-GUIDE-TEXT 2 · thiết kế 4 · PD-735 | D4 | Mở màn | Trùm lấy từ `world.boss`: hình, tên đúng mẫu **"<tên trùm> · trùm"** (ví dụ "Gấu Rêu · trùm"), câu theo `bossId` (mục 2, đủ 5 trùm). Quái con trùm gọi ra được thêm như loại thường | vitest 5 trùm |
| AC-098M-4-4 | H5 · MAP-GUIDE-TEXT 3 · PD-737 | Từng vùng | Mở màn | Mục "Chú ý" chỉ gồm dòng của bảng mục 3 mà **map đang mở có thật** (theo cột "Trường dữ liệu"), đúng tên, đúng câu, theo thứ tự bảng; mỗi dòng hình + tên + câu (hình theo bảng khung của `MAP-FULL-098.md` mục 11). Cửa khóa ghi thêm "còn N" và ẩn khi mở hết; "Đòn đỏ" chỉ khi còn tinh anh hoặc trùm sống và `liveRules` bật; **"Quầng sáng" chỉ khi còn tinh anh sống** và `liveRules` bật, trùm không tính (phòng trùm không có tinh anh thì không có dòng này). Không có dòng nào thì ẩn cả mục | vitest mỗi hàng bảng: có vật → hiện, không có → ẩn; thêm ca trùm không tinh anh |
| AC-098M-4-5 | H5 · brief | Vật nằm ở ô chưa khám phá | Mở màn | Vẫn được nhắc theo loại (chỉ tên và câu), không kèm vị trí, số lượng (trừ cửa khóa "còn N") | vitest |
| AC-098M-4-6 | H6 · thiết kế 4 | D1 | Mở màn | Mục "Việc phụ từ map này": các dòng `sideRows(content, nhân vật, vùng)` có `status = available`, cộng Thử Luyện `talentQuestsFor` đúng vùng và đang nhận được; mỗi dòng: hình người giao, tên việc, "<tên người giao> giao". Chỉ xem, chạm không nhận việc | vitest |
| AC-098M-4-7 | H6 · MAP-GUIDE-TEXT 6 · PD-724 | Có N việc `need_prereq` / `need_level`; có một chuỗi Lời Nhắn đang làm | Mở màn | N > 0: một dòng 🔒 "Còn N việc mở sau.", không nêu tên việc. N = 0: không có dòng này. Chuỗi Lời Nhắn **không** có dòng riêng ở "Việc phụ" và không cộng vào N (bước đang làm ở cột phải, AC-098M-3-10) | vitest |
| AC-098M-4-8 | H5 · PD-728 · MAP-GUIDE-TEXT 3 | Map có vật `spike`, lần lượt 5 vùng | Đọc mục "Chú ý" | Đúng **một** dòng bẫy, tên và câu theo `regionId`: `forest` "Bẫy gai" / "Đợi gai thụt xuống rồi đi." · `crystal_mine` "Bẫy đá" / "Đợi đá biến mất rồi đi." · `mist_swamp` "Cột bùn" / "Đợi cột bùn xẹp rồi đi." · `gear_citadel` "Máy dập" / "Đợi đầu dập nhấc lên rồi đi." · `sun_moon_castle` "Vạch sáng" / "Đợi vạch sáng tắt rồi đi."; hình `tiles_<vùng>/spike_2`. Map không có `spike`: không có dòng này | vitest 5 vùng + 1 ca không có |

## 7. US-098M-5 Chia trang, khi trống, map đặc biệt, tay cầm

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-098M-5-1 | thiết kế 3 | D2 ở 667×375 | Nội dung cao hơn cột | Mỗi cột tự chia trang, cuối cột ◀ · "x/y" · ▶ (`map-info-prev/next`, `map-quests-prev/next`; tên đọc "Trang trước" / "Trang sau"; cỡ theo 2-3). Lật cột này không đổi cột kia. Một trang thì không có thanh. Trang đầu ◀ mờ, trang cuối ▶ mờ **[TẠM]** | e2e |
| AC-098M-5-2 | H7 · thiết kế 3 | Cột phải nhiều trang, bước `next` ở trang 2 | Mở màn (cả lần mở lại) | Cột phải mở đúng trang có `next`; cột trái mở trang 1 | e2e |
| AC-098M-5-3 | thiết kế 3 · PD-736 | D2, và 1 ca nhiệm vụ cao hơn cả cột | Chia trang | Cột phải ngắt giữa các nhiệm vụ, không ngắt giữa các bước của một nhiệm vụ; riêng một nhiệm vụ cao hơn cả cột mới ngắt giữa hai bước, và trang sau **lặp đầu nhóm** (tên nhóm + số bước xong / tổng), không thêm chữ "(tiếp)". Cột trái ngắt giữa ba mục; chỉ khi riêng một mục quá cao mới ngắt giữa hai dòng của mục đó | vitest hàm chia trang |
| AC-098M-5-4 | thiết kế v1.01 mục 3 (bảng ca) | D1..D5 × 667 · 932 · iPad · PC | Đếm trang trái / phải | D1: 2/2 · 2/1 · 1/1 · 1/1. D2 (có tinh anh): **5/3 · 4/3 · 2/1 · 3/1** (cột trái 5 · 4 · 2 · 3; số đo thật, PD-812, thay bảng thiết kế). D3, D4, D5: 1/1 ở cả 4 cỡ. Lệch thì Dev báo Heather trước khi đổi số | e2e |
| AC-098M-5-5 | MAP-GUIDE-TEXT 6 · thiết kế 5 | Không quái, không việc phụ | Mở màn | "Không có quái." · "Chưa có việc phụ." (vẫn hiện dòng "Còn N việc mở sau." nếu N > 0); "Chú ý" ẩn | vitest |
| AC-098M-5-6 | thiết kế 5 | Vừa vào map | Mở màn | Bản đồ chỉ có vùng quanh bé; hai cột vẫn đủ | e2e |
| AC-098M-5-7 | thiết kế 4, 5 · MAP-GUIDE-TEXT 3 · PD-725 | D5 Làng | Mở màn | Phải: tên Làng, nhóm **"Lên đường"** có một dòng `next` "Đi tới cổng Rừng (phía trên)"; không nhóm mở cổng. Trái: "Không có quái.", Chú ý "Căn cứ" (câu của Mia), việc phụ theo 4-6 | e2e + ảnh |
| AC-098M-5-8 | MAP-GUIDE-TEXT 4 · thiết kế 4 · PD-948 | D4 phòng trùm, trùm sống rồi hạ | Mở màn | Đầu cột dùng `lairName`; các bước theo 3-1; dòng cuối "Ra cổng", khóa khi `boss.alive` (hoặc còn cửa khóa), mở khi trùm hạ. Trùm còn sống mà không còn dòng nào khác làm được thì 0 dòng `next` ở cả hai máy; hạ trùm xong, không còn dòng nào khác làm được thì "Ra cổng" là dòng `next` (3-5). Trùm hạ rồi vẫn còn trong danh sách quái **[TẠM]** | e2e |
| AC-098M-5-9 | `gamepad.ts` · `useKeyboardNav` | Chỉ có tay cầm, màn đang mở | D-pad / cần trái; ✕; ○ | D-pad chuyển viền sáng giữa ✕ và các nút trang đang bật (`data-nav`), ✕ bấm nút đang sáng, ○ đóng màn. Lúc mở bằng M / R2 / bản đồ nhỏ, viền sáng ở ✕ (`map-close`) **[TẠM]**. Lúc mở bằng Dừng (9A, không có ✕), viền sáng ở **"Tiếp tục" / "Chơi tiếp"** (`resume`), D-pad đi được cả hàng nút đang bật (Q-8). Không thêm nút tay cầm mới; bé không đi trong lúc đó | e2e giả tay cầm |
| AC-098M-5-10 | `useKeyboardNav` | Bàn phím | Mũi tên / Tab, rồi Enter | Chuyển giữa các nút và bấm được | e2e |
| AC-098M-5-11 | PD-727 | Màn đua hoặc chạy nhanh | Mở màn | Cột phải cùng luật như mọi map: mọi phần tử `world.quests` (3-1) + nhóm "Mở cổng ra khỏi map" (3-7); không có màn hay nhóm riêng cho đua | e2e 1 màn đua + 1 màn chạy nhanh |

## 7b. US-098M-6 Chơi chung (game không dừng)

`MazeScene.update`: chỉ chơi một mình mới dừng mô phỏng; chơi chung thì bé mở bản đồ chỉ bị khóa điều khiển (`NO_INPUT`).

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-098M-6-1 | `MazeScene` · PD-722 | Đội 2 bé (chủ phòng và máy khách, mỗi vai một lượt) | Một bé mở màn, rồi bị quái đánh tới ngã | Bé đó đứng yên, không đánh; bạn và quái chạy tiếp, **bé vẫn có thể bị đánh và ngã**; máy bạn không mở gì. Màn **không tự đóng** khi bé bị đánh hay ngã, **không** hiện thanh máu hay cảnh báo. Đóng màn thì điều khiển lại ngay | e2e 2 máy |
| AC-098M-6-2 | thiết kế 5 | Như trên | Nhìn bản đồ | Có chấm đồng đội như bản đồ nhỏ (màu + chân dung nghề, bạn đã rời thì ẩn), chấm chạy theo | e2e |
| AC-098M-6-3 | H8 · thiết kế 4 | Bạn làm xong một bước, nhặt chìa, mở cửa hoặc hạ trùm | Màn vẫn mở | Cột phải cập nhật theo 3-9 (số chìa là của đội); số cửa và chìa khớp khung mục tiêu HUD của cùng máy (PD-829) | e2e 2 máy |
| AC-098M-6-4 | `HudScene` | Đội đổi map, hoặc bé rời phòng | Màn đang mở | Đóng theo 1-9 | e2e |
| AC-098M-6-5 | H8 · 3-5 · mã `refreshFlow` (đích theo mọi bé còn đứng) **[TẠM]** | Đội 2 bé đứng xa nhau, hai máy đã nhận cùng trạng thái ván | Cả hai mở màn | Mỗi máy có đúng một dòng `next` (theo 3-5: không còn dòng làm được thì cả hai máy 0 dòng), và **máy khách đánh dấu cùng dòng với chủ phòng** (đích gần nhất tính theo cả đội như ở chủ phòng); trạng thái done / lock và tiến độ cũng giống; dòng đó chứa đích `nextGoal()` của máy đó (3-5). Không đòi trùng chữ dòng đầu khung mục tiêu HUD, vì HUD ghi mục tiêu chung của map (PD-829) | e2e 2 máy, so `data-state` |

Không thêm cảnh báo "đang bị đánh" hay nút mới (PD-722).

**AC 6-5 chưa đo:** Will nêu máy khách có thể đánh dấu bước "làm tiếp" khác chủ phòng. Dev FE đo trước; khác thì sửa để khớp chủ phòng. Nếu phải đổi giao thức mới khớp được thì dừng và hỏi Mia / Ben.

## 8. Bước khóa và nút Dừng (H-55 đã chốt)

Harry 01/01: "có nút ở phía trên. Bước chưa tới lượt thì hiển thị ổ khóa. Nút nằm ở trên cùng." Áp AC 8A và 9A; hai khối 8B, 9B đã xóa.

### 8.1 Bước chưa tới lượt · ổ khóa kèm chữ mờ

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-098M-8A-1 | thiết kế 1, 5 | Bước `lock` | Đọc dòng | 🔒 + chữ mờ `#9d9ac0` + số tiến độ | ảnh |
| AC-098M-8A-2 | PD-720 · MAP-GUIDE-TEXT 7 | Bước `lock` có trong bảng mục 7 (khóa `storyId` + số bước; id bước `sN`) | Đọc dòng | Hiện **câu thay**; hết khóa thì hiện chữ gốc ngay. Không sửa `story.json`. Bước khóa không có trong bảng và hợp đồng: chữ gốc | vitest đủ 17 hàng |
| AC-098M-8A-3 | MAP-GUIDE-TEXT 7 | Bước Thử Luyện `lock` có `bossName` | Đọc dòng | "Hạ quái thử thách" | vitest |

### 8.2 Nút Dừng · mở thẳng màn này

| Mã | Gốc | Cho | Khi | Thì | Kiểm bằng |
|---|---|---|---|---|---|
| AC-098M-9A-1 | thiết kế 7 | Đang chơi | Bấm Dừng / Esc / Options | Mở màn này kèm **một hàng nút trên cùng**, hai cột và bản đồ thấp xuống (bản đồ Rừng 299 · 338 · 780 · 962 px, ± 2). Cạnh 299 px ở 667×375 cần nửa px (26 × 11,5), chỉ khi mật độ điểm ảnh ≥ 2; **mật độ 1 thì 286 px** (26 × 11, ± 2). Ba cỡ còn lại không đổi theo mật độ. Không có ✕; "Tiếp tục" / "Chơi tiếp", Esc, ○ thì chơi tiếp. Mở bằng M / R2 / bản đồ nhỏ thì không có hàng nút | e2e |
| AC-098M-9A-2 | thiết kế 7 (bảng nút) · `Pause` | Mọi điều kiện của bảng Dừng cũ | Xem hàng nút | Đủ: Tiếp tục, Chơi cùng, Cài đặt, Đổi người, Học chơi, Đọc to, Tải lại, Về làng, Đổi chiêu, Bố mẹ (và Cài app khi máy chưa cài). `data-testid`, tên đọc, điều kiện ẩn / mờ, việc làm khi bấm **như hiện nay**; nút ẩn thì "Tiếp tục" rộng ra | e2e đối chiếu từng nút |
| AC-098M-9A-3 | thiết kế 7 | Đủ 11 nút ở 667×375 | Mở | Nút phụ chỉ còn hình, mỗi nút ≥ 44 px, không xuống hàng, không cuộn | e2e + ảnh |
| AC-098M-9A-4 | thiết kế 7 | 4 cỡ | Mở | Số phiên bản (`pause-version`) ở góc cột phải; không vẽ hàng nhắc phím | ảnh |
| AC-098M-9A-5 | thiết kế 7 · PD-726 | 4 cỡ; mở bằng Dừng, trong map có dạng chiêu | Đọc màn | **Không** có dòng tiêu đề "Tạm dừng · tên · map" (`pause-map` bỏ, tên map đã ở cột phải; e2e đang dùng `pause-map` phải sửa). Ngoài Làng: nút Đổi chiêu mờ; nút có chữ thì dưới nút giữ chữ nhỏ "về làng để đổi" (`pause-swap-note`); nút chỉ còn hình thì chỉ mờ + tên đọc "Về làng để đổi dạng chiêu". Câu «Nghỉ một chút nhé!» của bảng cũ cũng bỏ (PD-828). Trong Làng: nút bật, không chữ nhỏ | e2e + ảnh |
| AC-098M-9A-6 | PD-734 · MAP-GUIDE-TEXT 8 | Mở bằng Dừng (phương án 9A) | Đọc màn | **Không** có hai câu "Đồng hồ trong mê cung đã dừng." và "Vàng và đồ bạn nhận đều đã được lưu."; vàng và đồ vẫn lưu như cũ. (Chọn 9B thì bảng Dừng cũ giữ cả hai câu, theo 9B-1) | e2e |
| AC-098M-9A-7 | PD-813 | Mở bằng Dừng, 667×375 và 932×430; máy có và không có giọng Việt | Xem nút Học chơi, Đọc to | Không còn emoji ❓ 🔊 🔇: Học chơi dùng `icons_ui/help`; Đọc to dùng `icons_ui/sound_on`, không có giọng Việt thì `sound_off` (cả nút nhỏ trong khung hướng dẫn). `data-testid`, tên đọc, `aria-pressed`, việc làm khi bấm không đổi | e2e + ảnh |

## 9. AC ↔ trường dữ liệu

| Ô trên màn | Trường | Có sẵn? | AC | Ai làm phần thiếu |
|---|---|---|---|---|
| Bản đồ, chấm bé, người bán, vòng gợi ý | dữ liệu bản đồ nhỏ, `hero.pos`, `npcMapIcons`, `nextGoal()` | có | 2-5, 2-6 | |
| Chấm đồng đội trên màn to | `world.heroes`, `party.info.profiles` | có ở bản đồ nhỏ, màn to chưa vẽ | 6-2 | Dev FE |
| Tên map, màn x/y | `regions.json` `name` / `lairName`, `playingStage()` | có | 3-2 | |
| Nhiệm vụ, bước, tiến độ, khóa | `world.quests[]`, `questKeyText()`, `stageLocked()` | có | 3-1..3-4 | |
| Bước làm tiếp theo | `nextGoal()` trả `x, y, label, step` | có ở `feat/map-full-098`, chưa phát hành | 3-5, 6-5 | Dev FE: đo máy khách (6-5) |
| Nhóm mở cổng | `doors`, `grid`, `teamBag(w).keys`, `regionKeyName()`, `exits`, `boss.alive` | có; `T`, `O` đếm từ `doors` | 3-7, 5-8 | |
| Quái, câu | `enemies[].def`, `elite`, `boss` | có; bảng câu ở `feat/map-guide` còn là v1.00 | 4-1..4-3 | Dev FE: cập nhật câu v1.01 |
| Chú ý | `level.spawns`, `doors`, `hasDayNight`, `liveRules`, `regionId` | loại vật có; câu đã có (v1.01) | 4-4 | |
| Hình cho dòng Chú ý | bảng khung mục 11 của thiết kế v1.01 (đủ mọi dòng) | có ở nhánh `art/098-map`, chưa gộp | 4-4, 4-8 | Dev FE gộp (S98-04) |
| Việc phụ, người giao | `sideRows()`, `talentQuestsFor()`, `story.json` `npcs`, atlas `npc_*` | có | 4-6, 4-7 | |
| Hình Tí Tách | `icons_ui/npc_titach` | có ở nhánh `art/098-map`, chưa gộp | 4-6 | Dev FE gộp (S98-04) |
| Nút Cài app trong hàng nút | `InstallButton`, `InstallIcon` | có; thiết kế v1.01: đứng ngay trước "Bố mẹ", chỉ khi `canInstall()` | 9A-2 | Dev FE (chỉ khi chọn 9A) |
| Chữ bước khóa | MAP-GUIDE-TEXT 7 | có | 8A-2 | |
| Tên nhóm chuỗi Lời Nhắn | `App.chainRun` (id chuỗi, bước) | có ở `feat/map-full-098` (`36834b29`), chưa phát hành | 3-10 | Dev FE; golden không đổi |

## 10. Câu hỏi

### 10.1 Đã chốt (PO Mia, TẠM, K-251231-785)

| Cũ | PD | Chốt | AC |
|---|---|---|---|
| Q-1 | PD-722 | Chơi chung che HUD: giữ theo thiết kế, không thêm thanh máu hay cảnh báo, không tự đóng | 6-1 |
| Q-2 | PD-723 | Vòng gợi ý mức ≥ 2 ở ô chưa khám phá: giữ | 2-6 |
| Q-3 | PD-724 | Chuỗi Lời Nhắn không có dòng ở "Việc phụ"; bước đang làm ở cột phải, tên "Thư tới <vùng>" | 3-10, 4-7 |
| Q-4 | PD-725 | Tên nhóm ở Làng: "Lên đường" | 5-7 |
| Q-5 | PD-726 | 9A: bỏ tiêu đề; giữ chữ "về làng để đổi" khi nút có chữ | 9A-5 |
| Q-6 | PD-727 | Màn đua / chạy nhanh: cùng luật | 5-11 |
| Q-7 | PD-734 | 9A bỏ hai câu "đồng hồ đã dừng" / "đã được lưu"; 9B giữ | 9A-6 |

### 10.2 Còn mở (không chặn dev; làm theo mặc định)

| Mã | Hỏi | Ai | Mặc định |
|---|---|---|---|
| (không còn) | H-55 đóng 01/01 (mục 8) | | |

### 10.3 Designer đã trả lời (Heather, K-251231-813)

| Mã | Trả lời | Lý do | AC |
|---|---|---|---|
| Q-8 | Viền sáng ở nút `resume` ("Tiếp tục" / "Chơi tiếp") | Nút to nhất và là việc bé hay làm nhất sau khi Dừng; bấm nhầm ✕ thì chỉ chơi tiếp, không về làng hay đổi người | 5-9 |
| Q-9 | Tô theo **vị trí màn đang chơi**. Chơi lại màn 2/8: vạch 1 xanh, vạch 2 vàng có viền, vạch 3..8 tối | Dải nằm cạnh chữ "Màn 2/8" nên phải nói cùng một điều: bé đang ở đâu. Màn nào đã xong thì xem ở màn chọn map | 3-2 |
| Q-10 | Không cần màn thật; so bằng dữ liệu thử | D3 chỉ kiểm khung khi ít chữ nhất: không khối nào giãn, lệch hay hiện nhóm trống. D1 trong ảnh mẫu đã lấy từ màn thật | mục 2 |

## 11. Chia thẻ dev (theo thứ tự làm được)

| Thẻ | Việc | AC | Cần trước | Dùng lại |
|---|---|---|---|---|
| BD-1 (Dev FE) | Dựng dữ liệu màn (thuần, có test): nhóm bước, dòng `next` (thêm mã bước cho `nextGoal()`), nhóm mở cổng, quái, chú ý, việc phụ, chia trang | 3-1, 3-3..3-7, 3-10, 4-1..4-8, 5-3 | | `feat/map-guide`: `src/domain/mapGuide.ts` (`foeMoves`, `bossTip`; **cập nhật câu v1.01**, tra theo `id`), `src/game/mapGuide.ts` `buildMapGuide` (**đổi gom theo `def.id`**, bỏ số HP / công / chiến lực). Cách gom bước theo `openQuestBoard()`, thêm hợp đồng |
| BD-2 (Dev FE) | Khung 3 cột, bản đồ, mở / đóng, 4 cỡ, tai thỏ, ẩn HUD; thay `toggleMap` | 1-1..1-9, 2-1..2-8 | | `MapPane` của `src/ui/questBoard.tsx`, `AtlasSprite` |
| BD-3 (Dev FE) | Hai cột lên màn, chia trang, khi trống, Làng, phòng trùm, tay cầm, bàn phím | 3-2, 3-8, 3-9, 5-1..5-11 | BD-1, BD-2 | `useKeyboardNav` |
| BD-4 (Dev FE) | Chơi chung | 6-1..6-5 | BD-3 | chấm đội của `updateMinimap` |
| BD-5 (Dev FE) | Bước khóa | 8A | BD-3 | |
| BD-6 (Dev FE) | Nút Dừng | 9A | BD-2 | |
| Dev FE | Gộp hình `art/098-map` (mục Chú ý, Tí Tách) | mục 9 | cùng BD-3 (S98-04, sau gộp Giáp) | hình đã vẽ (thiết kế v1.01 mục 11) |

**Không lấy** từ `feat/map-guide`: lớp phủ hai tab `src/ui/mapGuide.tsx` + css, nút ❓📖 ở bảng Dừng, e2e `map_guide.spec.ts`. Nhánh lệch xa bản chính: lấy từng tệp, **không gộp nhánh**.

QC viết TC sau khi Mia nghiệm thu.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.07 | 2027-01-01 | K-260101-95: PD-948: AC-098M-3-5, 5-8 ghi đúng cái đang chạy (`markNext` ở `rc/0.9.9`, đọc mã, chưa chạy): được phép 0 dòng «làm tiếp» khi mọi việc chưa xong đều khóa; 6-5 sửa theo. Không thêm việc cho Dev. Số AC không đổi (51) | (BA) Celine |
| v1.06 | 2027-01-01 | K-251231-932: sửa AC 6-3, 6-5 (PD-829), 9A-5 (PD-828); ghi H-55 đã đóng, xóa khối 8B, 9B. TC kéo theo: ca 6-3, 6-5 (bỏ so chữ HUD) | Mia (PO-1) |
| v1.05 | 2027-01-01 | K-251231-896: sửa AC 5-4 (PD-812), 3-3 (PD-813); thêm 9A-7. TC kéo theo: ca của 3-3, 5-4, 9A-7 | Mia (PO-1) |
| v1.04 | 2027-01-01 | K-251231-813: Heather trả lời Q-8..Q-10 (mục 10.3), đều theo mặc định; bỏ nhãn tạm ở 3-2, 5-9 (phần mở bằng Dừng) và D3 mục 2. Nội dung AC không đổi, TC không phải sửa | (Designer) Heather |
| v1.03 | 2026-12-31 | K-251231-801: làm rõ 4 chỗ QC nêu: 2-2 và 9A-1 (mật độ 1: màn Dừng 667 còn 286 px), 5-9 (viền sáng khi mở bằng Dừng), 5-4 qua mục 2 (D2 gồm 4 việc phụ + 1 Thử Luyện, N = 2; D3 dựng bằng hook), 3-2 (tô vạch theo ảnh mẫu). Thêm Q-8..Q-10 cho Heather; H-55 không đổi. TC kéo theo: TC-098M-2-2, 3-12 (4 xanh + 1 vàng, không phải "5 tô"), 5-4, 5-9, 9A-1 | (BA) Celine |
| v1.02 | 2026-12-31 | K-251231-799: đóng Q-7 (PD-734); sửa AC 4-2, 4-3, 4-4, 5-3 (PD-735..738); thêm AC 6-5 (máy khách, chưa đo), 9A-6; mục 9 theo mã `36834b29`. TC kéo theo: ca của 4-2, 4-3, 4-4, 5-3 và ca mới 6-5, 9A-6. H-55 giữ hai phương án | (BA) Celine |
| v1.01 | 2026-12-31 | K-251231-786 (S98-01): áp PD-722..727 (bỏ nhãn tạm theo Q-1..Q-6) và PD-728; thêm AC 3-10, 4-8, 5-11, 9A-5; sửa AC 2-6, 3-8, 4-4, 4-7, 5-4 (D2 cột trái 4/3/2/3, phải 3/3/1/1 theo thiết kế v1.01), 5-7, 6-1; mục 9, 10, 11 theo hình đã có. Hai khối H-55 giữ cả hai phương án | (BA) Celine |
| v1.00 | 2026-12-31 | K-251231-782: tạo mới | (BA) Celine |
