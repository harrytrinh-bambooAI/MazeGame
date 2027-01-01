Phiên bản: v1.02 · 2027-01-01

# TECH-101-DOI-4-6 · Kế hoạch kỹ thuật ván đội 4–6 bé (bản 1.0.1)
Thẻ K-260101-40, K-260101-65, K-260101-120 · (Tech Lead) Ben (TL-1). Chỉ tài liệu, chưa sửa mã game.

Nguồn: `Docs/product/US-101-DOI-4-6.md` v1.02 (44 AC) · PD-872, PD-884..903, PD-911 · `PLAN-100-103.md` (#6, #20, #67, K-910) · `EST-098-103.md` · `US-102-GIU-CONG.md`. Mã: `origin/rc/0.9.9` @ `481eecdb`, mọi số dòng theo commit này. Soát nền phòng: `origin/feat/101-room-cap` @ `c1ad7e48` (K-260101-65).

## 1. Kết luận
1. **Làm được, không phải đổi kiến trúc.** Công #20 là **Dev 10,75** (trước 8), độ tin 65 %. Phần tăng đến từ trần phòng là một số (PD-887) và luật nhẹ đi khi bé rời (PD-888).
2. **Gói mạng đủ chỗ cho 6 bé.** Với 180 quái, tin lớn nhất đo được 15.023 byte, trần là 16.384. Điều kiện: **giữ trần 180 quái cho mọi cỡ đội**.
3. **Giới hạn 500 tin mỗi giây chỉ vỡ ở một ca:** 6 bé đều dùng màn 120 Hz và cùng giữ nút đánh, mất 17,7 % tin. Sửa phía app là đủ.
4. **Phải deploy máy chủ chuyển tiếp trước app.** Bản đang có cắt mọi ván ngoài làng còn 3 bé.
5. **Rủi ro lớn nhất: máy chủ phòng yếu.** Tôi chưa có số đo nào trên điện thoại thật. Phải đo trước khi mở mỗi cỡ (mục 4.3).

## 2. Hiện trạng
| Phần | Chỗ | Hiện nay | Hệ quả với 4–6 bé |
|---|---|---|---|
| Cờ tổ 6 | `App.ts:269` | Chỉ bật bằng `?party6`, kiểu có / không | Phải thành một số 3..6 |
| Xin phòng lớn | `session.ts:570`, `protocol.ts:287`, `core.mjs:370` | Chỉ nhận đúng số 6; gửi 4 hoặc 5 thì thành 3 | PD-887 cần sửa cả relay |
| Ghế trong ván | `party.ts:33`, `world.ts:398`, `:412`, `:2634` | Ván 3, làng 6. Ghế thừa bị cắt im lặng | Nới trần |
| Chọn bé vào ván | `room.ts:23`, `:263`; `core.mjs:533` | App và relay cùng cắt còn 3, bé thừa chờ ⏳ | Bỏ khi trần trên 3 |
| Chỗ đứng | `world.ts:620-636` | Ghế 4–6 chỉ có chỗ riêng ở làng | Trong mê cung 4 bé chồng một chỗ |
| Bảng cỡ đội | `party.ts:11`, `schemas.ts:521` | Kẹp về hàng "3" | Quái ván 6 mạnh bằng ván 3 |
| `partyCreepMul` | `combat.json:253`, `world.ts:583` | Hai số `[0.5, 0.33]`, thiếu thì nhân 1 | Ván 4 bé máu quái nhảy lên gấp **3 lần** ván 3 |
| Bé rời | `world.ts:2606` (`removeSeat`) | `partyN` không đổi, máu trùm giữ nguyên | Trái PD-888 |
| Ghế đã rời | `session.ts:642`, `world.ts:2634` | Vẫn tính vào số ghế. Dò: phòng 6, một bé rời, bé mới vào phòng được nhưng **không vào ván được** | Trái AC-101-6-7 (K-910, có cả ở ván 3) |
| `baseN` | `room.ts:216`, `session.ts:337` | Máy vào sau lấy `baseN` = số thứ tự ghế của mình | Chỉ đúng với bé vào sau thứ nhất |
| Nút Giúp | `protocol.ts:206` | Chỉ nhận ghế 0–2 | Chọn giúp bạn ghế 4–6 thì tin bị bỏ |
| Màu ghế | `partyMarks.ts:15`, `HudScene.ts:690`, `teamCard.tsx:37` | 3 màu, lặp lại | Thiếu 3 màu |
| Ô sảnh lúc vào ván | `lobby.tsx:1024` | Vẽ cứng 3 ô | Thiếu bé ghế 4–6 |
| Xô tin của relay | `core.mjs:36-38`, `:477` | 500 tin mỗi giây, dồn được 600, chung cả phòng | Mục 4.2 |
| Cỡ tin | `connection.ts:7`, `snapSplit.ts:10` | Trần 16 KB; app tự chia ở 15.000 byte | Mục 4.1 |

**`baseN` (trả lời AC-101-1-2).** Dò phòng 6: chủ dựng màn với 2 ghế, ba bé lần lượt vào sau nhận `baseN` là 2, 3, 4; đúng phải là 2, 2, 2. Cỡ đội lúc sinh mê cung lấy từ số này (`asyncLevel.ts:31`), nên trong mê cung bé thứ hai dựng **bản đồ khác hẳn** chủ phòng. Ván 3 bé không gặp vì chỉ có một chỗ vào sau.

## 3. Cách làm
### 3.1 Một con số: `PARTY_CAP`
- App có `PARTY_CAP` = 3, 4, 5 hoặc 6, mặc định 3. Thử tay bằng `?party=5`. Sảnh, làng, ván và thẻ phòng cùng đọc số này.
- Cờ riêng `PARTY_EASE` bật luật nhẹ đi của PD-888, vì Q-8 muốn bật luật này cả khi trần còn 3.
- Trần của phòng theo chủ phòng lúc tạo. Máy có trần từ 4 trở lên vào được phòng lớn hơn trần của mình, tới 6 ghế.
- **App trần 3 gửi giao thức v6, nên được coi như máy cũ** (giữ cách này). Nó vào phòng 4–6 khi chưa ai ngồi ghế 4–6, và phòng về trần 3; đã có ghế 4–6 thì «Phòng đầy» (PD-889). Lý do: phòng 3 bé giữ nguyên từng byte, và bản chưa mở trần không nhận là chạy được ván 6.
- Hệ quả khi phát hành từng phần:
  - Nâng trần 3 lên 4: máy chưa cập nhật kéo phòng về 3 hoặc thấy «Phòng đầy», tới lần mở app sau.
  - Nâng 4 lên 5 hoặc 6: máy trần 4 vẫn vào được, không bị khoá. Vì vậy bản trần 4 phải chạy đúng đủ 6 ghế (T4, T7, T8 đạt cả ba cỡ), dù số đo máy thật mới đạt cỡ 4.
  - Hạ trần về 3: xem thứ tự ở mục 6.
- **Trần ghế của World lấy từ `room.cap`** (trần lúc tạo phòng, không đổi suốt đời phòng), vắng thì 3. Không lấy `app.partyCap` hay `session.cap` vì mỗi máy một khác. Không lấy `room.max` vì số này đổi khi máy cũ vào hoặc rời.
- App gửi trường mới `create.cap` thay cho `create.max: 6`. Relay cũ bỏ qua trường lạ và trả `max: 3`, nên phòng chạy 3 bé, không lỗi (AC-101-7-6). Không cần thêm bước hỏi khả năng của relay.
- Relay mới gặp `cap`: nhận 3..6, ván ở mọi vùng dùng cùng trần, không xoay hàng chờ. Gặp `max: 6` kiểu cũ: giữ nguyên luật cũ.
- Relay báo lại `cap` trong `created` và `joined` để máy khách biết phòng thuộc loại nào.
- `PROTOCOL_VERSION` giữ 7 khi trần trên 3, giữ 6 khi trần là 3. Không dùng số 8: relay cũ sẽ từ chối và báo «cần cập nhật» (`core.mjs:350`).
- Thêm cờ `g6` trong `hello.f`. Bản 0.9.x mở bằng `?party6` cũng là v7 nhưng không chạy được ván trên 3; có máy như vậy thì chủ phòng giữ ván 3. Giữ Cổng, Giữ Đèn và đua luôn tối đa 3 (PD-884).

### 3.2 Sửa `baseN`
Chủ phòng gửi kèm `bn` (số ghế lúc dựng màn) trong tin `start` riêng cho bé vào sau và bé nối lại (`session.ts:650`, `:278`). Máy khách ưu tiên `bn`, thiếu thì như cũ. Trường tuỳ chọn và chỉ gửi ở phòng trần trên 3, nên phòng 3 giữ từng byte. Điều kiện gửi phải là trần lúc tạo (`room.cap`), không phải `room.max`: máy cũ vào làm `room.max` về 3, khi đó bé tải lại mất số đã lưu sẽ dựng sai bản đồ (T1b).

### 3.3 Sức mạnh tách khỏi số người (PD-888)
- `partyN` giữ nghĩa «luật đội»: tự dậy, nút Giúp, chọn mục tiêu. Không đổi khi bé rời.
- Thêm `powerN` = số ghế chưa rời hẳn. Các trường sức mạnh của `partyScale` và `partyCreepMul` đọc số này. Các trường luật đội (`maxHitPct`, giờ nằm, giờ đỡ, máu dậy) vẫn đọc theo `partyN`, nên còn 1 bé vẫn có trần sát thương của đội (AC-101-5-3).
- **Mốc 150 giây đã có sẵn:** relay giữ ghế 150 giây rồi mới gửi `leave`, máy chủ phòng đánh dấu ghế đó là −1 (`link.ts:76-81`). Chỗ gỡ ghế −1 trong `HostLink.onRoom` gọi thêm `World.retireSeat(seat)`. Sim không cần đồng hồ riêng. Rớt dưới 150 giây vẫn chỉ là `removeSeat`, `powerN` giữ nguyên.
- `powerN` đổi thì chỉ tính lại bảng cho quái sinh **sau**. Trùm còn ngủ tính lại ngay. Cả đội ngã (`respawnParty`, `world.ts:2479`): quái thường tính lại máu và công rồi đầy máu; trùm tính lại máu tối đa và công. Tính máu tối đa **trước** rồi mới gọi `boss.reset`: hàm này đặt máu về đầu pha đang đánh (`boss/base.ts:561`), như ván đội hiện nay. PD-903 đã chốt cách này: trùm về mốc đầu pha đang đánh, tính trên máu tối đa mới.
- Trùm nhân máu bằng nhiều lần làm tròn (`boss/base.ts:666-690`, `:172-196`). Không chia ngược. Lưu số trước khi nhân theo cỡ đội rồi nhân lại từ đầu.
- **Trùm hồi máu khi bé ngã (PD-901, PD-911), làm trong T6.** Chỗ hồi là `World.downHero` (`world.ts:2328` ở `c1ad7e48`). Ván từ 4 bé: mỗi lần hồi `healPct × 3 ÷ max(3, powerN)`, và cộng dồn phần đã hồi, tổng không quá `3 × healPct`. Bộ cộng về 0 khi `boss.reset`; bé rời, thay ghế, đổi chủ thì giữ. Ván 1–3 giữ nguyên mã cũ.
- Bộ cộng phải theo sang chủ mới. Hiện `healedMask` không có trong ảnh mạng, nên chủ mới bắt đầu từ 0. Gửi một trường tuỳ chọn ở phần trùm của ảnh, chỉ khi ván từ 4 bé, để ván 3 giữ từng byte.
- Ngoài bộ cộng đó, máy khách không cần trường mới: máu tối đa quái đi qua `eh`, số của trùm đi qua phần phản chiếu sẵn có.
- Đổi chủ: máy mới lấy `powerN` từ số ghế khác −1. Chủ mới là máy bản cũ thì ván quay về luật cũ, không lỗi.

### 3.4 Dùng lại ghế đã rời (K-910)
Thêm `World.replaceSeat(i, seat)`: anh hùng mới đứng đúng chỗ thứ `i`, xoá sạch phần của bé cũ (pet, thú, Lối, hồi chiêu, số liệu Thẻ Đội, phần công trùm, dấu đã hồi máu). Tin `seat` cho phép `i` nhỏ hơn số ghế, nghĩa là thay. Chỉ dùng khi mọi máy báo mã riêng `rseat` trong `hello.x`, vì máy cũ bỏ qua tin này rồi lệch ghế. Không dùng `g6`: PD-821 đòi sửa cả ván 3, mà app trần 3 không gửi `g6`. G2 gửi `rseat` ở mọi trần; đây là thay đổi tin có chủ ý của phòng 3, chỉ thêm một mã trong `hello`, và phải cập nhật tệp khoá khung tin. Không nối thêm ghế mới ở cuối: `StartInfo.seats`, `tl` và số ghế đều có trần 6.

**Lỗi bé thấy khi chưa có phần này:** ván 6 có hai bé rời hẳn, bé mới vào được phòng nhưng chờ ⏳ tới hết ván (đã chạy lại trên `c1ad7e48`). Thuộc **G1 + G2**, không thuộc T1–T4. AC-101-6-7 cần cả hai, nên G2 phải xong trước khi mở trần 4. Ván 3 cũng được sửa bằng hai thẻ này (PD-821).

Cần chốt khi làm: thưởng trùm của bé đã rời không được chuyển sang bé mới ngồi cùng ghế.

### 3.5 Chơi tiếp 🔁 và ô ghế
- `buildNextStart` (`nextRound.ts:62`) lấy mọi bé trong phòng, còn `hostGroup` chọn nhóm theo trần. Khi phòng đông hơn trần của ván, số ghế gửi đi nhiều hơn nhóm và **lệch người**: dò phòng 5 bé, ván thứ hai nhóm là ghế 1, 4, 5 nhưng chỉ số gửi theo thứ tự ghế 1, 2, 3, 4, 5.
- Sửa: dựng `seats` từ đúng nhóm `hostGroup` trả về. Làm trong **T8**, và phải xong trước #55b: Giữ Cổng, Giữ Đèn tối đa 3 bé trong phòng 4–6 sẽ gặp đúng ca này. Trong 1.0.1, mọi máy có `g6` thì nhóm bằng cả phòng nên chưa lộ.
- Ô ghế lúc đã vào ván (`lobby.tsx:1024`) vẽ cứng 3: đổi thành số ghế của nhóm, tối thiểu 3. Cũng thuộc T8.

### 3.6 Báo chế độ mỗi máy chơi được (cho 1.0.2)
- Mỗi chế độ mới có một mã riêng trong `hello.x`, ví dụ `gate` (🏰), `lamp` (💡). Không dùng cờ chung `modes`. `hello.f` đã đủ 8 mã; `x` còn chỗ (tối đa 16 mã, mỗi mã tối đa 8 ký tự).
- Máy chỉ gửi mã khi chế độ đó đang bật. Thiếu mã là không chơi được: 🚀 mờ 🔒 (AC-102A-4-6). 🌀 và 📜 không cần mã, 🔦 giữ cờ `coop` sẵn có.
- Luật của một chế độ đổi tới mức máy cũ chạy lệch thì đổi mã (`gate2`), không thêm số bản.
- Chế độ đang chọn đi ở **trường mới, tuỳ chọn** của `pick`. Không thêm giá trị vào `pick.m`: máy cũ chỉ nhận `s` và `f`, giá trị lạ làm nó bỏ cả tin.

### 3.7 Khách về Làng riêng mà còn giữ phòng thì đi cùng ván kế (AC-101-6-10, PD-954)
Số dòng mục này theo `feat/101-rejoin` @ `d4ccec21`. Đọc mã, chưa viết thử.

**Gốc lỗi BUG-K106-01.** Khách nối lại thấy phòng đã về sảnh nên ván báo nghỉ (`party/context.ts:124`), App đưa bé về Làng và cất phiên vào `lobbySess` (`App.ts:723`). Tin `start` của chủ phòng **vẫn tới** phiên đó, phòng đã thành `started`, nhưng không ai nghe: chỉ màn thắng và sảnh biết đưa bé vào ván. Cơ chế cần có đã nằm trong `waitInVillage` (`App.ts:740`), hiện chỉ chạy cho bé chờ ⏳ ở tổ 6.

**V1a · Tự đi cùng (chỉ sửa máy khách, không tin mới).**
- Tách phần nghe của `waitInVillage` thành một hàm chung `followRoom(phiên, bé)`; `endParty` gọi hàm này khi cất phiên vào `lobbySess`.
- Phòng thành `started`, có `startInfo` và nhóm có mình: lấy phiên ra bằng `releaseKeptLobby()`, rồi `createPartyContext` và `playParty`, đúng đường màn thắng đang dùng.
- Đang ở màn thắng hoặc sảnh thì hàm này đứng yên, để hai nơi đó tự lo. Cần một chốt «đã giao phiên» để không vào ván hai lần.
- Rời màn thắng về Làng thì kiểm lại ngay một lần: tin `start` có thể đã tới trước đó.
- Gửi lại `hello.sum` ngay trước khi vào ván: bé có thể vừa đổi đồ ở Làng. Chủ phòng đã có `applySum` nhận tin này.

**V1b · Nối lại đúng lúc đếm 3-2-1: đưa vào luôn.** Nhóm đang chốt lúc bắt đầu đếm (`room.ts`, `hostGroup`), nên bé quay lại giữa lúc đếm bị bỏ. Chủ phòng thấy bé **đang giữ ghế** nối lại (`away` tắt), cùng bản đồ, còn chỗ, thì phát lại tin `count` sẵn có với nhóm thêm bé đó và **giữ nguyên giờ `at`**: chủ không chờ thêm. Bé mới vào phòng lần đầu giữa lúc đếm vẫn theo luật cũ.
- Mã hiện nay: nút «Đi tiếp» ở màn thắng gọi `start` thẳng, không đếm. Giữ vậy, không thêm đếm. Bé chưa kịp nối lại thì sang V1c.

**V1c · Nối lại khi ván đã chạy.**
- Bé đang nối lúc bấm rồi mới rớt: ghế nằm trong nhóm, chủ phòng đã tự gửi lại `start`. V1a đưa bé vào đúng ghế, không cần chạm.
- Bé vắng lúc bấm: không có trong nhóm, phòng báo ⏳. Hiện nút «↩ Về đội» ở chỗ chip ⏳ sẵn có của Làng (`WaitVillage`), và ở chỗ ⏳ trong sảnh; không màn mới. Chạm thì gửi tin `ready` sẵn có; chủ phòng nhận `ready` của bé đang ⏳ **và đã ở trong nhóm ván liền trước** thì gọi `addMember`, như khi bé bấm ✔ lời mời. Không tin mới, không đổi máy chủ chuyển tiếp.
- Tin `ready` hiện không nút nào gửi giá trị bật, nên dùng lại không đụng nghĩa cũ.
- Bé vào giữa ván ngồi chỗ kế tiếp của nhóm, nên màu và số có thể khác ván trước. Bé đi cùng đúng lúc (V1a, V1b) thì giữ thứ tự ghế phòng.

| Khách đang ở đâu | Cách xử lý |
|---|---|
| Balo, Cửa hàng, Hành trình, trạm, tạm dừng | `playParty` đổi `screen` nên màn tự đóng. Lệnh mua, bán, mặc đồ là từng lệnh ghi trọn: chờ lệnh đang ghi xong rồi mới vào. Món đang chọn mà chưa bấm mua thì coi như chưa mua |
| Thoại, Bảng nhiệm vụ, thẻ thông tin | Các khung này không theo `screen`. Dev liệt kê khung nào còn mở sau `startLevel` rồi đóng bằng đúng hàm đóng của nó; không tự bấm «Nhận» thay bé |
| Đang đổi nghề | Chờ `changeHero` xong, gửi hồ sơ mới, rồi vào |
| Góc phụ huynh, nhập PIN | Vẫn vào ván; khung đóng, không lưu thay đổi dở |
| Đã tự rời phòng | Phiên đã bỏ nên không có gì để nghe: không kéo |
| Mê cung riêng, màn ngắn, đua | `play()` đã gọi `dropLobbySession`, tức rời phòng: không kéo. Giữ nguyên |
| Màn chọn người chơi | Không kéo |
| Có lượt mê cung dở (đang đứng ở Làng) | Vào ván chung; lượt dở giữ nguyên như nay |

**Máy bản cũ trong phòng** (0.9.x)

| Ca | Bé thấy |
|---|---|
| Khách mới, chủ cũ | V1a chạy đủ. V1b, V1c không có: chủ cũ không hiểu, nên **ẩn** «↩ Về đội», để ⏳ và nút mời ➕ của chủ như nay. Nhận biết bằng cờ `rseat` của chủ phòng (G2), cùng ra ở 1.0.1 |
| Khách cũ, chủ mới | Khách cũ vẫn bị bỏ lại như nay; các bé khác không bị ảnh hưởng |
| Máy chủ chuyển tiếp cũ | Không khác, vì không đổi tin nào |

**Tệp đụng:** `app/App.ts` (V1a), `net/session.ts` và `net/room.ts` (V1b), `ui/partyInvite.tsx`, `ui/lobby.tsx` và chỗ nhận `ready` của chủ phòng (V1c). Không đụng `src/sim`, không đụng `tools/relay`.

**Thứ tự so với G2:** V1a chỉ nằm trong `App.ts`, làm ngay được, chạy cạnh G2. V1b và V1c làm **sau khi G2 gộp**: cùng sửa `session.ts`, `room.ts`, `partyInvite.tsx`, và cần cờ `rseat` cùng cách chọn chỗ `seatSlot` của G2. Cả thẻ xong trước T11 và S2.

**Xong khi:** vitest: nghe đúng một lần, không vào ván hai lần, rời phòng thì không kéo, nối lại giữa lúc đếm giữ giờ `at`, chủ cũ thì không hiện ↩. E2e 2 và 3 máy, ngắt mạng lúc thắng rồi chủ bấm «Đi tiếp» và «Bắt đầu», khách ở Làng, Balo, Cửa hàng, Bảng nhiệm vụ: vào ván, vàng và túi đồ bằng trước, 0 lỗi console. Kiểm thêm: chủ không còn thấy anh hùng đứng yên.

**Cần xác nhận, không chặn:** chỗ đặt nút «↩ Về đội» ở Làng (mặc định: đúng chỗ chip ⏳, ≥ 44 px). PIC Dom.

### 3.8 Ván 1–3 bé phải y như nay
- Một mình: golden và bitparity 0 khác biệt.
- Trần 3 và `PARTY_EASE` tắt: cùng chuỗi phím thì sim giống từng bit, mọi tin giống từng byte.
- **Một ngoại lệ có chủ ý:** `PARTY_EASE` bật, ván 2–3 bé có bé rời hẳn thì sức mạnh đổi (PD-888). Ván 2–3 không ai rời vẫn phải giống từng bit.

## 4. Ngân sách
### 4.1 Cỡ tin (đo)
Cách đo: bản thử cục bộ nới trần ghế, 120 giây mỗi ca, đủ 6 nghề, có chiêu, cỗ máy và pet; anh hùng bất tử, nhảy tới bầy quái mỗi 4 giây; nhịp gửi và chia tin như mã thật. Bản đồ và sức mạnh quái dùng hàng "3". Không đi qua relay thật.

| Màn | Số bé | Tin lớn nhất (byte) | Ảnh thường P95 (byte) | Phần không chia được (byte) | KB mỗi giây, một khách | Giây cao nhất (KB) |
|---|---|---|---|---|---|---|
| Lâu Đài, 180 quái, tản ra | 3 | 14.830 | 3.581 | 5.365 | 19,5 | 33,9 |
| | 4 | 15.013 | 3.779 | 5.984 | 23,6 | 42,7 |
| | 5 | 14.613 | 3.809 | 6.382 | 24,0 | 44,4 |
| | 6 | 14.987 | 3.921 | 6.890 | 26,1 | 47,3 |
| Thành Cổ, 157 quái, đi chùm | 6 | 14.985 | 2.418 | **8.797** | 19,7 | 42,5 |
| Thành Cổ, tản ra | 6 | **15.023** | 2.924 | 8.437 | 22,9 | 43,4 |
| Trùm Lâu Đài | 6 | 5.925 | 1.693 | 4.966 | 16,5 | 29,7 |
| Lâu Đài, thử 240 quái (sinh được 219) | 6 | 14.687 | 3.941 | 6.789 | 27,1 | 57,9 |

- Chủ phòng gửi 20–22 tin mỗi giây ở mọi cỡ. Ảnh đầy đủ quá 15.000 byte thì app đã tự nén và chia.
- **Phần không chia được** (bé, cơ chế, lưới) là chỗ dễ vỡ về sau: cao nhất 8,8 KB, trần 15.000 byte. Thêm trường cho mỗi bé hay cơ chế mới thì phải đo lại.
- **Ngưỡng đề nghị cho AC-101-7-1:** mọi tin ≤ 15.100 byte; ảnh thường P95 ≤ 4,5 KB; trung bình ≤ 30 KB mỗi giây cho một khách. Làng giữ 2 KB như PD-535; bài có sẵn `size.test.ts` đo 6 bé đạt.
- **Suy từ số đo:** relay phát ra khoảng 130 KB mỗi giây cho một phòng 6, so với 39 KB ở phòng 3. Chơi một giờ là khoảng 470 MB. Cần xem hạn mức băng thông của Fly trước khi mở.

### 4.2 Số tin mỗi giây qua relay
Số tin phím của một khách là đo bằng `ClientLink` thật. Tổng phòng = số đó × số khách + 20 tin ảnh; phần mất tin đo bằng xô tin thật của relay với đồng hồ giả.

| Mọi khách cùng làm | Tin một khách | 4 bé | 5 bé | 6 bé |
|---|---|---|---|---|
| Kéo cần, màn 60 Hz | 60 | 200 | 260 | 320 |
| Kéo cần, giữ đánh, 90 Hz | 90 | 290 | 380 | 470 |
| Kéo cần, giữ đánh, 120 Hz | 120 | 380 | 500 (sát trần) | **620, mất 17,7 %** |

Gốc: giữ nút đánh thì mỗi khung hình gửi một tin (`link.ts:888-891`, nghỉ tối thiểu 8 ms). Mất tin thì ảnh của chủ phòng cũng bị bỏ, khách xin lại ảnh và đứng hình.

**Sửa:** phòng trần trên 3 thì nghỉ tối thiểu 16 ms, tối đa khoảng 60 tin một khách, phòng 6 còn khoảng 320 (suy). Relay mới nâng xô của phòng trên 3 lên 800 mỗi giây, dồn 1.000, làm lớp dự phòng. Phòng 3 giữ nguyên cả hai phía.

### 4.3 Thời gian máy
Đo trên máy Mac đang tải (tải trung bình 8–20), P95, mili giây. Chỉ tin được tỉ lệ giữa các cỡ, không dùng làm số tuyệt đối.

| Lâu Đài 180 quái, tản ra | 3 bé | 4 bé | 5 bé | 6 bé |
|---|---|---|---|---|
| Một bước sim (60 mỗi giây) | 0,87 | 1,01 | 1,45 | 1,56 |
| Dựng và chia ảnh (20 mỗi giây) | 0,67 | 0,81 | 1,07 | 1,27 |
| Khách áp ảnh | 0,58 | 0,64 | 0,91 | 0,81 |

**Suy:** điện thoại yếu chậm hơn 4–6 lần thì chủ phòng 6 bé tốn khoảng 6–9 ms mỗi bước, và 5–8 ms mỗi lần gửi ảnh. Khung 30 hình mỗi giây có 33 ms, và hai bước sim rơi vào một khung. Phần vẽ hình chưa tính. Có thể đủ nhưng sát.

**Phải đo trên máy thật, trước khi mở từng cỡ (AC-101-7-2, 6-6).** PIC Tester, chưa có số, ghi TBD:
- Máy đề nghị: iPhone SE đời 2 (đúng 667×375) và một Android 3 GB. Danh sách máy thật có sẵn: hỏi Harry.
- Ca đo: Lâu Đài 5 phút, trùm Lâu Đài 5 phút, làng 5 phút. Máy yếu vừa làm chủ vừa làm khách. Cỡ 4, rồi 5, rồi 6.
- Đạt khi 95 % khung hình ≤ 33,4 ms, bỏ 10 giây đầu, không khung nào trên 250 ms. Lấy từ dòng `perf` sẵn có trong nhật ký.
- Đo thêm: độ nóng máy sau 15 phút và số lần xin lại ảnh trên mạng 4G.
- Không đạt thì theo thứ tự: giảm trần quái của cỡ đó, rồi giảm hiệu ứng của bạn ở xa. Đổi cách chọn chủ phòng là việc riêng, chưa có trong US.

## 5. Chia thẻ
**W** = đụng `world.ts` hoặc trùm, chặn #17. **Ngay** = làm được luôn, không chờ thẻ khác.

### 5.1 #20 · nền ván 4–6 (Dev 10,75)
| Thẻ | Việc | Tệp | Chờ | Dev | Xong khi | |
|---|---|---|---|---|---|---|
| T1 | Relay: `cap` 3..6, ván cùng trần, xô tin theo cỡ, biến tắt nhanh `ROOM_CAP_MAX` | `tools/relay/core.mjs`, `relay-server.mjs`, `src/net/fake.ts` | — | 1 | Bài relay: trần 3, 4, 5, 6; bé thứ N + 1 bị từ chối; lẫn máy v6; app cũ nhận đúng từng byte như nay; 600 tin mỗi giây trong 10 phút (đồng hồ giả) không mất | **Ngay** |
| T1b | Vá sau soát: máy v6 xin nối lại khi phòng có ghế 4–6 thì từ chối; nối lại làm trần đổi thì báo `max` mới; `bn` theo `room.cap`; bài cho ca còn ghế 1–3 trống | `core.mjs`, `fake.ts`, `session.ts`, `room.ts` | T1, S1 | 0,25 | Dò ngẫu nhiên có hạ bản: 0 lần lệch trần; bé ghế 4–6 vẫn nhận ảnh sau khi chủ khoá lại; tin phòng 3 không đổi | trước S2 |
| T2 | App: `PARTY_CAP`, `create.cap`, `partyCap`, cờ `g6`, nút Giúp ghế 4–6, bỏ ⏳ khi trần trên 3 | `protocol.ts`, `room.ts`, `session.ts`, `App.ts`, `lobby.tsx` | hợp đồng ở 3.1 | 1 | App mới với relay cũ: phòng 3, 0 lỗi. Trần 3: so từng byte mọi tin với `481eecdb` | **Ngay** |
| T3 | Hàng "4".."6" tuỳ chọn trong schema, `partyCreepMul` tới 6 bé, bỏ kẹp 3, thiếu hàng thì báo lỗi lúc dựng | `schemas.ts`, `party.ts`, `combat.json` | số Kane, tạm dùng số thử có ghi chú | 0,5 | Hàng 1–3 không đổi; bài bảng số; golden 0 khác biệt | **Ngay** |
| T4 | Trần ghế theo tuỳ chọn, chỗ đứng ghế 4–6, lối đi đủ rộng, bot đi hết đường | `world.ts`, `resolveLevel.ts` | T3 | 1 | 5 vùng × 20 hạt giống × 4, 5, 6 bé: không trong tường, không trùng chỗ, tới được trùm; golden và bitparity 0 khác biệt | **W** |
| T5 | `powerN`, `retireSeat`, quái sinh sau và quái đặt lại tính theo số còn lại | `world.ts`, `enemy.ts`, `link.ts` | T4 | 1 | 6→4, 6→2, 6→1, 3→1; vắng 149 giây chưa đổi; không ai rời thì giống từng bit | **W** |
| T6 | Trùm: tính lại khi còn ngủ và khi đặt lại, về đầu pha; trần hồi máu (PD-901, 911); đổi chủ giữ `powerN` và phần đã hồi | `boss/base.ts`, `world.ts`, `netSnapshot.ts`, `context.ts` | T5 | 1,25 | 5 trùm × 3 mức khó; AC-101-5-7 với 4, 5, 6 bé, 6→3, đổi chủ, đặt lại; đổi chủ trước và sau khi bé rời; khách thấy đúng máu trùm | **W** |
| T7 | 3 màu mới, số 4–6, thẻ tên không chồng, HUD 6 trong ván, về HUD 3 theo ghế còn giữ | `partyMarks.ts`, `HudScene.ts`, `teamCard.tsx` | màu của Dom | 1 | Ảnh 667×375 và 932×430 với 4, 5, 6 bé, lúc đánh trùm; 1–3 bé ảnh không đổi | **Ngay** |
| T8 | Màn kết quả và ô sảnh 4–6 bé, 🔁, «Về làng»; `buildNextStart` theo nhóm (3.5) | `victoryParty.tsx`, `nextRound.ts`, `lobby.tsx`, CSS | mẫu của Dom; đầu nối T2 | 1 | Ảnh hai cỡ màn, nút ≥ 44 px, không cuộn; ghế và màu giữ sau 🔁 | **Ngay** phần hình |
| T9 | Nghỉ 16 ms giữa hai tin phím ở phòng trên 3; đưa bài đo cỡ tin và số tin 4–6 bé vào kho | `link.ts`, `snapSize.test.ts` | bài 4–6 chờ T4 | 0,75 | Đạt ngưỡng mục 4.1, 4.2; phòng 3 gửi đúng số tin như nay | **Ngay** phần nghỉ |
| T10 | Lượt đo bot đầu cho 4, 5, 6 bé và bài tính trần phòng từ kết quả | probe vitest | T3..T6 | 1 | Bảng thắng, giờ hạ trùm, số lần ngã, EXP và vàng cho Kane | |
| T11 | Ghép trọn: e2e 4, 5, 6 máy; lẫn bản 0.9.6; rớt, tải lại, đổi chủ, máy chủ cục bộ | `tests/e2e`, `tools/relay/*.test.ts` | T1..T9, S1 | 1 | 44 AC có bài hoặc ghi TBD kèm người làm | |

### 5.2 Mục liền kề
| Thẻ | Mục | Việc | Tệp | Chờ | Dev | Xong khi | |
|---|---|---|---|---|---|---|---|
| S1 | #6 | Sửa `baseN` (3.2) | `session.ts`, `room.ts`, `protocol.ts` | — | 0,5 | Bốn bé vào sau đều dựng đúng bản đồ của chủ, so từng ô; tải lại và đổi chủ vẫn đúng | **Ngay** |
| S2 | #6 | Bật số trần và `PARTY_EASE`, chơi thử thật ở làng | `App.ts` | mọi thẻ kể cả T1b, G2; số đo thật | 0,5 | Danh sách của AC-101-1-5 đủ dấu Đạt | |
| G1 | K-910 | `World.replaceSeat`, dọn phần của bé cũ | `world.ts`, `engines`, `beasts.ts` | T5 | 1 | Bé mới không thừa hưởng gì; 200 chuỗi vào / rời ngẫu nhiên | **W** |
| V1 | AC-101-6-10 | Khách ở Làng riêng đi cùng ván kế (3.7). V1a nghe phiên; V1b nối lại lúc đếm; V1c «↩ Về đội» | `App.ts`; `session.ts`, `room.ts`, `partyInvite.tsx`, `lobby.tsx` | V1a: —; V1b, V1c: G2 | 1,5 | Mục «Xong khi» của 3.7 | V1a **Ngay** |
| G2 | K-910 | Tin `seat` thay chỗ, mời lại, vào bằng mã | `session.ts`, `room.ts`, `link.ts`, `partyInvite.tsx` | G1 | 1 | Mọi máy cùng thấy bé mới ở đúng ghế, màu, số | |
| N1 | #67 | Bé nhiều hơn số vai; bước hạ theo số còn lại | `quests.ts`, `world.ts` | T5, #8, #23 | 1 | Rớt ở 3 thời điểm, không kẹt, không đặt lại | **W** |
| N2 | #67 | Áp cho từng nhiệm vụ đội | dữ liệu, `quests.ts` | N1 | 1 | Mỗi nhiệm vụ chạy với 4, 5, 6 bé | |
| N3, N4 | #67 | Hai vòng cân bằng 4–6 với Kane | `combat.json`, probe | T10, N2 | 2 | Ngưỡng của Kane | |

**Thứ tự `world.ts`:** T4 → T5 → T6 → G1 → N1, một người làm liền mạch. **#17 chỉ bắt đầu sau G1.** N1 chỉ đụng phần nhiệm vụ nên chạy cạnh #17 được, nhưng phải gộp trước khi #17 gộp.

**Làm ngay, không đụng nhau ở phần lõi:** T1, T3, S1, T7. Thêm T2, phần hình của T8 và phần nghỉ của T9 nếu có người. T2 và S1 cùng sửa `session.ts`, nên giao một người.

## 6. Máy chủ chuyển tiếp, máy cũ, cách tắt
**Phải deploy relay mới, trước app.** Mã relay phòng của `rc/0.9.9` khác v0.9.6 chỉ 5 dòng; bản thật đang chạy bản nào thì tôi chưa kiểm. Mỗi lần deploy làm rớt phòng đang mở, nên chọn lúc vắng.

| Ca | Bé thấy |
|---|---|
| App mới, relay cũ | Phòng 3 như nay (AC-101-7-6) |
| App 0.9.6, relay mới | Như nay từng byte |
| Máy cũ đang trong phòng, bạn thứ 4 vào | «Phòng đầy» (`core.mjs:133`, `:442`) |
| Phòng đã có bé ghế 4–6, máy cũ vào | «Phòng đầy» ngay, ván không đổi (`core.mjs:443`) |
| Phòng trên 3 nhưng chỉ còn ghế 1–3, máy cũ vào | Vào được, phòng khoá lại ở 3 |

Máy chủ LAN (`tools/lan-server.mjs`) **không cần đọc `ROOM_CAP_MAX`**: người chạy tự tắt được, máy chủ phát đúng bản app đi kèm nên trần theo `PARTY_CAP` của bản đó. Bài kiểm đã truyền được `capMax` qua tuỳ chọn.

**Tắt nhanh, từ nhanh tới chậm:**
1. Relay: đặt `ROOM_CAP_MAX=3` rồi khởi động lại. Không cần deploy app. Phòng đang mở bị đóng; phòng mới tối đa 3. Chỉ dùng số 3..6: số 0 hoặc chữ làm relay không khởi động.
2. App: đặt `PARTY_CAP` về 3 (hoặc 4, 5), deploy. Máy bé nhận ở lần mở sau. **Hạ về 3 thì luôn làm bước 1 trước:** nếu không, bé tải lại giữa ván 4–6 bằng app trần 3, và ở lần chủ phòng khoá lại nhóm, relay chỉ gửi ảnh cho 3 bé, các bé còn lại đứng hình (đã dựng lại được, T1b vá).
3. Luật nhẹ đi có công tắc riêng `PARTY_EASE`, tắt được mà không đụng trần phòng.

## 7. Ma trận AC ↔ thẻ
| AC-101- | Thẻ | AC-101- | Thẻ | AC-101- | Thẻ |
|---|---|---|---|---|---|
| 1-1 | T1, T2, T8 | 3-5 | T7 | 6-3 | T5, T6 |
| 1-2 | S1, T11 | 4-1 | T3, T4, T11 | 6-4 | S1, G2, T11 |
| 1-3 | T2, S2 | 4-2 | T5, T11 | 6-5 | T6, T11 |
| 1-4 | T2, T11 | 4-3 | T10, T11 | 6-6 | T11 và đo máy thật |
| 1-5 | S2 | 4-4 | T6, T11 | 6-7 | G1, G2, T1 |
| 2-1 | T1, T2, T4 | 4-5 | T8 | 6-8 | T1, T2 |
| 2-2 | T4 | 4-6 | T8, T11 | 6-9 | T2, G2, T11 |
| 2-3 | T4 | 5-1 | T3 | 7-1 | T9 |
| 2-4 | T4, T11 | 5-2 | T10, N3, N4 | 7-2 | T9 và đo máy thật |
| 2-5 | T2, T4, S1 | 5-3 | T3, T5 | 7-3 | T1, T9 |
| 2-6 | T2 | 5-4 | N1, N2 | 7-4 | T1, T2, T11 |
| 3-1 | T7 | 5-5 | N1 | 7-5 | T1, T11 |
| 3-2 | T7 | 5-6 | N1, N2 | 7-6 | T1, T2, S2 |
| 3-3 | T7 | 6-1 | T4, T5 | 5-7 | T6 |
| 3-4 | T7 | 6-2 | T5, T11 | 6-10 | V1, T11 |

45 / 45 AC của bảng này có thẻ. Hai AC cần máy thật (6-6, 7-2) chưa có số, ghi TBD.

**Đã chốt:** `PARTY_EASE` bật cả khi trần còn 3 (PD-899); số ô sảnh bằng trần của chính phòng đó, không vẽ ô khoá (PD-900).

## 8. Ước công bản 1.0.1
| Mục | Trước | Nay | Vì sao |
|---|---|---|---|
| #20 | 8 | **10,75** | Thêm T6 (trùm nhẹ đi, trần hồi máu), T1b, T1 rộng hơn (trần là số), T11 (lẫn bản, 4–6 máy) |
| #6 | 1 | 1 | Gồm `baseN` |
| #67 | 4 | 4 | Chưa đọc kịch bản của #8, #23 |
| K-910 | 1,5 | **2** | Lỗi nằm ở cả app, phòng và sim |
| AC-101-6-10 | 0 | **1,5** | Thẻ V1: V1a 0,5 · V1b 0,25 · V1c 0,25 · bài kiểm 0,5. Độ tin 70 % |
| **Cả bản** | 30 | **34,75** | Các mục khác giữ nguyên |

Chưa gồm: QC, Tester, số của Kane, màu và mẫu của Dom. Bỏ luật nhẹ đi của PD-888 thì bớt khoảng 1,75.

## 9. Giữ Cổng (#55b) và H-63
Ước theo `US-102-GIU-CONG.md` bản v1.01, mức khối việc.

| Khối | Dev |
|---|---|
| Cổng có máu, quái đánh cổng, đòn của bé không làm hại cổng | 1,5 |
| Quái đi theo đường tới cổng, rẽ sang bé khi lại gần, quay về đường | 1,5 |
| Đợt quái, quãng chuẩn bị, ô vai, ▶ (PD-876, 891) | 1,5 |
| Thắng, thua, thử lại; một mình cũng nằm rồi tự dậy; không đặt lại màn; không rơi đồ | 1,5 |
| Ảnh mạng cho cổng và đợt, đổi chủ, vào giữa, về đội | 1,25 |
| Map vẽ sẵn, bảng đợt, tinh anh to | 1 |
| Sức mạnh theo cấp bé, đội lệch cấp (PD-882) | 0,5 |
| Thẻ chế độ, vào ván một mình từ phòng (PD-873), lẫn máy cũ | 1 |
| Thanh cổng, chấm đợt, màn thắng / thua, giọng, giảm chuyển động | 1,5 |
| Thưởng cố định, vàng thắng lại, không nhận hai lần | 0,75 |
| Đo bot 1, 2, 3 bé ở nhiều cấp | 1,5 |
| **Tổng** | **13,5** (trước 10), độ tin 60 % |

Phần tăng: chơi một mình theo luật đội, sức mạnh theo cấp, vàng thắng lại và 9 AC về rớt mạng. Ước cũ viết trước khi có US.

**Rủi ro lớn nhất:** quái chọn mục tiêu. `pickTarget` chỉ biết trả về một bé, và mọi loại quái đều dựa vào đó. Đường mới phải rẽ riêng khi màn có cổng, nếu không sẽ lệch golden của mọi màn. Nên thử 0,5 ngày với 3 loại quái trước khi giao cả khối.

**H-63, chơi Giữ Cổng không có mạng: thêm Dev 1 · QC 0,5 · Designer 0,25**, với điều kiện chốt **trước khi** bắt đầu #55b. Gồm thẻ 🏰 ở màn chọn bản đồ, vào ván bằng World trên máy như chơi nhanh và màn đua, hình của chế độ nằm trong gói tải sẵn, e2e tắt mạng. Khớp số Mia ước tạm. Chốt sau khi làm xong thì khoảng Dev 2, vì phải tách phần thắng, thua, thưởng khỏi đường phòng.

## 10. Chưa kiểm
- Chưa đo trên điện thoại thật, chưa qua relay thật, chưa mở 6 máy.
- Sức mạnh quái 4–6 bé dùng hàng "3", anh hùng bất tử. Số byte tin được hơn số giờ hạ trùm.
- Chưa có Người Gọi Thú mang đủ thú và bài đo trùm Thành Cổ với quái phụ 6 bé.
- Chưa kiểm hạn mức băng thông và bản relay đang chạy trên Fly.
- Chưa thử mã của mục 3; cách làm trùm (3.3) dựa trên đọc mã.

## Tư duy phía sau
Nguồn: US-101 v1.01, PD-884..891, mã `481eecdb`, số đo ngày 01/01. Lựa chọn: thêm `create.cap` thay vì tăng số giao thức; tách `powerN` khỏi `partyN` thay vì giảm `partyN`; thay ghế tại chỗ thay vì nối thêm ghế. Vì sao: cả ba giữ phòng 3 bé nguyên từng byte và chạy được với relay, app cũ. Giả định: trần 180 quái giữ cho mọi cỡ; một Dev làm liền chuỗi `world.ts`. Độ tin cậy: gói mạng 85 %, công #20 65 %, máy yếu 50 % (chưa đo). Mindset: DV3, DV7, DV8.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2027-01-01 | K-260101-120: cách làm AC-101-6-10 (mục 3.7 mới, thẻ V1, Dev 1,5), mục 3.7 cũ thành 3.8; cả bản 34,75 | (Tech Lead) Ben |
| v1.01 | 2027-01-01 | K-260101-65: sau khi soát T1, S1, T2. App trần 3 giữ v6 và hệ quả (3.1, mục 6); nguồn trần ghế của World; `bn` theo `room.cap`; trần hồi máu trùm vào T6 (PD-901, 911), bỏ câu chờ chốt (PD-903); K-910 thuộc G1 + G2, báo bằng mã riêng `rseat` để sửa cả ván 3; 🔁 và ô ghế vào T8 (3.5); mã riêng từng chế độ (3.6); LAN không cần `ROOM_CAP_MAX`; +T1b; #20 Dev 10,75 | (Tech Lead) Ben |
| v1.00 | 2027-01-01 | K-260101-40: bản đầu, theo US-101 v1.01 và PD-884..891 | (Tech Lead) Ben |
