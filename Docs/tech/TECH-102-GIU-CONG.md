Phiên bản: v1.01 · 2027-01-01

# TECH-102-GIU-CONG · Kế hoạch kỹ thuật «Giữ Cổng» (#55b) và «Giữ Đèn» (#21), bản 1.0.2
Thẻ K-260101-78 · (Tech Lead) Ben (TL-1). Chỉ tài liệu, chưa sửa mã game.

Nguồn: `US-102-GIU-CONG.md` v1.05 (68 AC) · `US-102-GIU-DEN.md` v1.02 (63 AC) · `US-102-CHON-CHE-DO.md` v1.03 · `PO-DECISIONS.md` v1.116 · `BALANCE-101-102.md` v1.01 · `TECH-101-DOI-4-6.md` v1.01 · `TC-102-GIU-CONG.md` v1.01.
Mã: `origin/rc/0.9.9` @ `bdc390ae`; mọi số dòng theo commit này, trừ chỗ ghi khác. Xem thêm `feat/101-sim-six` @ `eb301410` (T3, T4 của Justin) và `feat/102-modes` @ `866daca1` (bước 1 của Tommy).

Cách đọc số: **[đọc mã]** là thấy trong mã, **[tính]** là tính từ hình dạng dữ liệu, **[ước]** là phán đoán. Tài liệu này **không có số đo chạy thật**: máy đang tải nặng nên tôi không chạy game hay bài kiểm.

## 1. Kết luận
1. **Làm được, không đổi kiến trúc, không đổi `PROTOCOL_VERSION`.** #55b là **Dev 14** (trước 13,5), #21 là **Dev 4** (trước 3). Độ tin 65 % cho cả hai.
2. **Đường quái: cổng có bản đồ dẫn đường riêng, rẽ ở vòng lặp quái.** Không biến cổng thành một «bé giả» (mục 3.2).
3. **Trả lời PD-927: đúng một nửa.** Quá 150 giây thì mã đã kết thúc ván và đưa bé về Làng. Nhưng «dưới 150 giây thì chơi tiếp» **chưa đúng**: máy chủ đóng phòng chỉ có một bé sau **15 giây** (mục 2.2). Phải sửa máy chủ chuyển tiếp.
4. **Bé chơi một mình chưa vào ván qua phòng được**, kể cả khi nút 🚀 đã sáng: tin bắt đầu đòi ít nhất 2 bé nên bị bỏ im lặng (mục 2.3).
5. **Làm được ngay 4 thẻ:** C2, C9, C10, C11. Chuỗi sim chờ `world.ts` của TECH-101.

## 2. Hiện trạng
### 2.1 Dùng lại được và phải làm mới
| Phần | Có sẵn (tệp:dòng) | Dùng thế nào |
|---|---|---|
| Khuôn cơ chế màn | `sim/mechanisms/registry.ts:17-62`; World gọi ở `world.ts:535`, `:953` | **Khung chính.** Cổng là một module. `heroDrive` (`registry.ts:50`, `world.ts:545`) là mẫu cho móc «chỉ màn có cơ chế này mới gọi» |
| Ảnh mạng của cơ chế | `netSnapshot.ts:442-455` (gửi), `:813-817` (nhận) | Trường thường của module **tự đi vào ảnh**, chỉ gửi trường đổi |
| Đổi chủ | `netSnapshot.ts:941-985`, `party/context.ts:149-176` | Giữ nguyên trạng thái module và quái đang sống, không cần tin mới |
| Dẫn đường | `sim/flowField.ts:17`, nhiều đích ở `:47`, bước kế ở `:99` | Thêm một bản thứ hai có đích là cổng. Bản sẵn có trỏ tới bé (`world.ts:666`) |
| Đợt quái | `updateWaves` (`world.ts:1703-1727`) | Chỉ dùng làm mẫu: nó gắn với nhiệm vụ. Nhiệm vụ làng giữ nguyên |
| Sinh quái giữa ván | `world.ts:1715-1719`; máy khách dựng theo `c` (`netSnapshot.ts:397`) | Dùng lại nguyên |
| Ngã, đỡ, tự dậy | `updateDowned` (`world.ts:2546`), `reviveHero` (`:2527`) | Dùng lại; phải mở cho một bé và bỏ nhánh «cả đội ngã» |
| Vào giữa, nối lại | `addSeat` (`world.ts:2633`), `rejoinSeat` (`:2660`) | Dùng lại: bé đứng ở điểm an toàn, đặt điểm này cạnh cổng |
| Dừng khi chủ mất mạng / ẩn trang | `party/link.ts:201`, `MazeScene.ts:610` | Đủ cho AC-102-8-3 và nửa đầu AC-102-7-6 |
| Lượt dở một mình | ván qua phòng không đụng (`App.ts:678-705`), không lưu (`MazeScene.ts:1663`) | Đủ cho phần lớn AC-102-8-4 |
| Nhận thưởng một lần | `rewardCommands.ts:120`; khoá `run:` tự dọn (`runGrants.ts:3`) | Dùng lại với khoá theo ván |
| Lớp vẽ cơ chế | `game/view/mech/index.ts`, `MazeScene.ts:302` | Thêm một view |
| Hào quang, vòng sáng | `game/view/setAura.ts:57` | Chỉ mượn cách vẽ và luật giảm chuyển động; gắn với anh hùng nên không gọi thẳng |
| Bẫy | màn không đặt bẫy (AC-102-4-9) | Không dùng |
| **Vật có máu bị quái đánh** | chỉ có xe hộ tống (`world.ts:556`), luật riêng | **Làm mới** |
| **Quái đi theo đường, đánh vật** | không có; mọi quái chỉ nhắm bé (`world.ts:697`, `:768`) | **Làm mới** |
| **Màn thua, thử lại** | không có; một mình thì đặt lại màn (`world.ts:1029`) | **Làm mới** |

### 2.2 PD-927: một bé mất mạng thì sao (trả lời AC-102-7-6)
| Lúc | Mã hiện nay | Đạt PD-927? |
|---|---|---|
| Vừa mất mạng | Sim dừng ngay (`link.ts:202`, `MazeScene.ts:610`) | Có |
| Có mạng lại trong 15 giây | Nối lại đúng ghế, chạy tiếp | Có |
| **15 tới 150 giây** | Máy chủ hết `hostGraceMs` = 15 giây (`tools/relay/core.mjs:34`, `:265`), tìm chủ mới, không còn ai nên **đóng phòng** (`:287-291`, `:274-277`). Bé nối lại thì nhận `nocode`, phòng đóng (`session.ts:290-292`) | **Không** |
| Quá 150 giây, vẫn mất mạng | App thôi thử (`connection.ts:350-353`), phòng thành `closed` (`room.ts:110-113`), ván kết thúc và **về Làng** (`link.ts:300`, `MazeScene.ts:512-514`) | Có |
| Mất gì, có hiện «thua» không | Không trừ gì; hiện «😴 Đội nghỉ rồi», không hiện thua | Có; câu chưa hợp với bé chơi một mình |

Đây là kết luận đọc mã, chưa chạy. Sửa ở thẻ C9: phòng mà ván chỉ có **một** ghế thì chờ đủ 150 giây. Phòng từ hai ghế giữ nguyên.

### 2.3 Sáu chỗ sẽ vỡ nếu không biết trước
1. **Một mình không vào ván được.** `hostGroup` đòi 2 bé (`room.ts:260`), khuôn tin `count`, `start` và `StartInfo.seats` cũng `min(2)` (`protocol.ts`, khối `k: 'count'`, `:190`, `:154`). Bộ giảm phòng đọc lại chính tin của mình (`room.ts:186`), nên mở mỗi `hostGroup` thì bấm 🚀 vẫn không có gì xảy ra.
2. **⏸ một mình trong phòng không dừng ván** (`MazeScene.ts:601` chỉ dừng khi không có phòng). Cũng không được dùng `session.setPaused`: máy chủ sẽ đóng phòng sau 150 giây dù mạng tốt (`core.mjs:501-508`).
3. **Tải lại một mình sẽ hiện «↩ Về đội»** vì ghế đã lưu (`ui/screens.tsx:124-129`). AC-102-8-4 đòi về Làng, nên ván một ghế phải bỏ ghế đã lưu; có bạn vào thì lưu lại, để AC-102-8-5 vẫn đúng.
4. **Xoá quái khỏi danh sách của chủ phòng không xoá ở máy khách** (`netSnapshot.ts:756-764` chỉ thêm và sửa). Khi thử lại phải đánh dấu quái đã hạ trước, dọn sau.
5. **Máu tối đa của quái chỉ gửi khi có bảng sức quái** (`netSnapshot.ts:411`), mà bảng này tắt dưới cấp 3 (`world.ts:409`, `fromLevel` 3). Đội cấp 1–2 sẽ thấy thanh máu sai và đổi chủ sai máu.
6. **Tinh anh có đòn chí tử và khiên bất tử** (`world.ts:974`, `:2286-2312`). Boss nhỏ dựng từ tinh anh sẽ hạ bé một phát, trái BALANCE 2.3.

## 3. Thiết kế
### 3.1 Cấu trúc
- Mã màn: `hold:gate:<vùng>:<hạt giống>`, sau này `hold:lamp:…`. Một bố cục vẽ tay cho mọi vùng. `<vùng>` theo bé cấp thấp nhất (BALANCE 2.3), nên gói hình quái tải đúng theo `levelRegion` (`resolveLevel.ts:117`). Vùng chốt lúc bấm 🚀, không đổi khi bạn vào giữa.
- Bố cục và bảng đợt ở `sim/holdMap.ts`, dựng bằng mã như `village.ts` vì `parseAsciiLevel` không có ký hiệu cho cổng, cửa, ô vai (`level.ts:72-109`). Cổng là ô đặc; **đích dẫn đường là 6 ô đứng trước cổng**, vì ô đặc không làm đích được (`flowField.ts:68`).
- Luật ở `sim/mechanisms/hold.ts`. Lõi World chỉ thêm móc, mỗi móc nằm sau điều kiện «màn có module này»:

| Móc trong lõi | Chỗ | Việc |
|---|---|---|
| `enemyDrive` | `world.ts:960`, **trước** phép cho quái ngủ | Module trả `true` là đã lái con quái đó |
| Bảng luật ngã | `world.ts:416`, `:2651` | Nằm 8 giây, đỡ 1,5 giây, dậy 50 %, cho cả một bé |
| Ngã một mình, cả đội ngã | `world.ts:950`, `:1029`, `:2324`, `:2561-2571` | Chạy luật tự dậy, không đặt lại màn |
| Sát thương theo % | `world.ts:2384` | Mục 3.5 |
| Tinh anh | `world.ts:974` | Bỏ đòn chí tử và khiên |
| Hạ quái | `world.ts:1988-2003` | Sự kiện mang dấu «không thưởng», không rơi vật bổ trợ |
| Máu tối đa trong ảnh | `netSnapshot.ts:411` | Gửi cả khi không có bảng sức quái |
| Trần ghế | `maxSeats` (T4 đã mở `partyCap`, `world.ts:400` @ `eb301410`) | Màn `hold:` luôn truyền 3, không lấy `room.cap` |

### 3.2 Đường đi và chọn mục tiêu: hai cách
| | Cách A: cổng là «bé giả» trong danh sách mục tiêu | Cách B: rẽ ở vòng lặp quái **(chọn)** |
|---|---|---|
| Ý | `pickTarget` trả về cổng như một bé; quái dùng đòn sẵn có | Khi đi đường, module tự lái quái. Khi gặp bé, gọi hành vi sẵn có |
| Chỗ phải sửa | `pickTarget` trả `Hero`, 15 chỗ gọi `targetOf` ở 7 tệp, mọi chỗ duyệt `heroes` theo ghế (phím, ảnh mạng, ghi công) | Một móc ở vòng lặp, một module mới |
| «1 điểm mỗi 2 giây» (BALANCE 2.1) | Phải chặn từng kiểu đòn: lao, bắn, chui đất, bổ nhào | Module trừ thẳng, không qua đòn |
| Đường dài | Quái bỏ đuổi khi cách nhà 14 ô (`enemy.ts:265`), ngủ khi bé xa khoảng 22 ô (`world.ts:958-969`) | Không đụng hai luật này |
| Ván cũ giống từng bit | Khó chắc: sửa hàm mọi màn đang dùng | Dễ chắc: màn không có module thì không vào nhánh |
| Trả giá | Ít mã đi đường | Viết riêng phần đi, choáng, đẩy lùi (khoảng 150 dòng [ước]) |

**Chọn B.** Không lưu «đang ở điểm thứ mấy trên đường»: mọi ô đều biết bước kế tới cổng, nên quái bị đẩy lệch, vừa đuổi bé xong hay vừa đổi chủ đều tự về đường. Điều kiện của map: lối ngắn nhất **chính là** đường vẽ. C2 có bài kiểm điều này.

**Luật của một con quái mỗi bước:**
1. Choáng, đẩy lùi, trúng đòn: theo đúng phần đầu của `common` (`enemy.ts:299-319`), tách thành hàm dùng chung. Golden canh việc tách này.
2. **Đang đi:** có bé đứng, không ẩn thân, trong 2 ô, hoặc vừa trúng đòn thì chuyển sang «giao chiến». Dấu trúng đòn là cờ `aggro` bật ở `world.ts:1969`, module tắt cờ này mỗi bước khi đang đi, nên không cần móc thêm.
3. **Giao chiến:** đặt `home` về chỗ đang đứng rồi gọi hành vi sẵn có. Chỉ được rời khi quái không ở giữa đòn và không đang ẩn (chui đất, bổ nhào).
4. Rời khi mọi bé ở ngoài tầm rời, hoặc ngã, hoặc ẩn thân. **Hai điều US và BALANCE chưa nói, tôi đề xuất:** tầm rời của quái bắn xa là 7 ô thay cho 3 (Kane chốt ở BALANCE v1.02), vì chúng tự giữ cách bé 4,5–5 ô (`enemies.json`) nên với 3 ô sẽ đổi ý mỗi bước; và sau khi trúng đòn từ xa, quái đuổi bé ít nhất 3 giây.
5. **Tốc độ đi** bằng độ dài đường chia 20 giây, chung cho mọi loại. Tốc độ riêng của quái là 45–60 px/giây nên không thể cùng tới trong 20 giây (ca TC-102-4-4-1 cho lệch 2 giây).

**Sáu chỗ đánh cổng (PD-925).** Danh sách `slots` có 6 số. Quái tới gần thì nhận chỗ trống gần nhất; quái bắn xa cũng chiếm một chỗ nhưng đứng lùi hơn. Hết chỗ thì dừng ở vùng chờ. Con giữ chỗ chết hoặc bỏ đi đuổi bé thì chỗ trống ngay. Ai không có chỗ thì không trừ máu, nên trần 6 đúng theo cách dựng.

**Quái kẹt (PD-930).** Mỗi giây module so số bước còn lại tới cổng. Đang đi mà 3 giây không gần hơn thì đưa về giữa ô đường gần nhất, trong vùng đi được. Bài kiểm đếm số lần phải cứu; mục tiêu là 0, cứu chỉ để ván không treo.

### 3.3 Đợt và giai đoạn
- Giai đoạn `ph`: `prep` (chuẩn bị) → `wave` → `prep` … → `boss` → `won` hoặc `lost`.
- **Bắt đầu đợt.** Mỗi bé có hai dấu: «đã ở ngoài ô trong quãng này» và «đã được tính». Bước vào ô khi có dấu thứ nhất rồi dừng 1000 ms thì được tính. Mọi bé đang nối được tính là bắt đầu. Đồng hồ 1000 ms chỉ chủ phòng giữ; hai dấu đi trong ảnh. Đổi chủ đúng lúc này, bé mất tối đa 1 giây đứng lại.
- ▶ là lệnh gọi trên máy đội trưởng, không có tin mạng mới. Khách chạm ▶ chỉ nghe V8.
- **Nhịp ra quái** tính từ mốc `t0` của đợt (nhóm thứ k ra ở `t0 + 8 giây × k`) nên chủ mới tiếp đúng nhịp. Đợt xong khi đã ra đủ và không còn con nào sống.
- Cỡ đợt chốt lúc đợt bắt đầu theo số bé **chưa rời hẳn**: dùng `powerN` của T5 (`TECH-101` mục 3.3). Vắng dưới 150 giây vẫn tính.
- **Thắng trước, thua sau:** đầu mỗi bước xét «boss đã hạ» rồi mới xét «cổng về 0», trên kết quả trọn bước trước. Cùng nhịp thì thắng (AC-102-5-3).
- **🔁 chạy ngay trong World**, không về sảnh: quái còn sống thành «đã hạ», bé đứng dậy đầy máu, `round` tăng 1, cổng đầy, về `prep`. Khách thấy giai đoạn đổi trong ảnh và tự đóng màn thua. Vì vậy 🔁 không cần `buildNextStart`. Ván **mới** sau khi thắng thì có dùng, và cần T8.

### 3.4 Bé ngã
Dùng `updateDowned` với bảng 8 giây cho 1–3 bé. Nhánh «cả đội ngã» không đặt lại; từng bé tự dậy ở điểm an toàn cạnh cổng. Bé nằm không tính là mục tiêu: module tự lọc, vì `computePool` với một bé luôn trả về bé đó dù đang nằm (`world.ts:651`).

### 3.5 Sức quái
- **Máu** = S × trung bình sát thương đánh thường mỗi giây của các bé có mặt, sau giáp quái. Mã có sẵn «một đòn» (`world.ts:583`) và nhịp vung (`:1013`), chưa có «mỗi giây»; 17 loại vũ khí khác nhau về nhịp, số nhát và số tia. C5 viết một hàm và kiểm từng loại bằng cách đánh bia 20 giây.
- **Công lên bé** = % máu tối đa của chính bé bị đánh. Trong màn này `e.atk` giữ **phần nghìn** (60, 80, 120) và `damageHero` đổi sang máu. Nhờ vậy đạn, đòn lao và đòn nhân hệ số đều đúng mà không sửa từng hành vi. Giáp không giảm số này; khiên và nghề Hộ vệ vẫn giảm [đề xuất, hỏi Kane].
- Chủ mới phải đặt lại công, tốc độ, nhịp đánh cổng cho quái nhận từ ảnh, vì ảnh không mang các số đó. Module làm việc này khi gặp một con lần đầu.
- **Loại quái:** mỗi vùng đều có đủ cận chiến, bắn xa và giáp (`enemies.json`). Tránh loại hỗ trợ. Đầm chỉ có một loại cận chiến và nó chui đất; khi đi đường thì nó không chui.

## 4. Mạng
### 4.1 Cái gì đi ở đâu
| Dữ liệu | Đường đi | Byte [tính] |
|---|---|---|
| `ph`, `wave`, `round`, `hp`, `size`, `sent`, `t0`, `uid`, hai dấu chuẩn bị, `slots` | `m.hold` trong ảnh sẵn có | Đầy đủ 153; lúc cổng đang bị đánh 24–58 mỗi ảnh |
| Quái của đợt | `e`, `eh` sẵn có | 121 một con khi mới ra; 16 con: 2.061 |
| Cả ván 3 bé, 37 con kể cả đã hạ | ảnh đầy đủ | 4.770 |
| 16 quái cùng đi | ảnh thường | 407 mỗi ảnh, khoảng 8 KB mỗi giây |
| Mã máy chơi được | `hello.x`: `gate`, `lamp` | 21 khi có cả hai |
| Chế độ đang chọn | `pick.md` của #55a (đã có trong `866daca1`) | 13 |
| ▶, 🔁, ô vai, thắng / thua | không có tin mới | 0 |

**Thêm tối đa 153 byte cho một ảnh đầy đủ** ngoài phần quái vốn có. Ảnh lớn nhất khoảng 4,8 KB quái cộng phần của bé, còn xa trần 15.000 (`party/snapSplit.ts`); ván Lâu Đài 3 bé đo được 14.830 (`TECH-101` mục 4.1). Dọn quái đã hạ khi vào đợt mới, chỉ những con hạ quá 10 giây, để máy khách kịp thấy chúng đã hạ.

### 4.2 Các ca
| Ca | Cách làm |
|---|---|
| Đổi chủ giữa đợt | Ảnh mang đủ; chủ mới tiếp từ `t0`, `sent`, `slots`. Mất: đạn đang bay, nhịp đánh đang đếm (tối đa 3 giây, có lợi cho bé) |
| Đổi chủ đúng lúc thắng | Chủ mới có thể xét thắng lần nữa; thưởng chặn bằng khoá (mục 5) |
| Vào giữa | `addSeat` sẵn có sau lời mời của đội trưởng. Kiểm trần 3 của chế độ ở `addToParty` (`session.ts:647`), vì phòng 4–6 có trần cao hơn |
| Bé đã rời hẳn khỏi ván 3 rồi vào lại | Ghế cũ vẫn chiếm chỗ: **cần G1 + G2 của TECH-101** (AC-102-7-3, 7-7) |
| Máy thiếu chế độ | Ở sảnh: nút mờ của #55a. Giữa ván: `inviteBlock` (`partyInvite.tsx`) trả 🔄 khi thiếu mã `gate` |
| Một mình đang ⏸, bạn vào | ⏸ chỉ dừng trên máy khi ván có một ghế; có ghế thứ hai là chạy lại |
| Chủ ẩn trang quá 150 giây | Máy chủ đóng phòng như mọi ván (`core.mjs:502-507`), bé về Làng |

`PROTOCOL_VERSION` giữ nguyên. Hạ `min(2)` xuống `min(1)` không ảnh hưởng máy cũ: phòng một bé không có ai khác nhận tin, và bé vào sau nhận tin đã có từ 2 ghế.

## 5. Lưu và thưởng
- Nguồn thưởng mới `{ kind: 'hold', mode, key }`. Lệnh ở domain tự tính vàng theo cấp của bé và tự xét «lần đầu» bằng cờ danh hiệu trong bản lưu. Máy chủ phòng không gửi số vàng.
- **Khoá:** `run:hold-<hạt giống>-<round>:win`. Một khoá cho một lần thắng, dùng chung cho thưởng lần đầu và thắng lại, nên tải lại trang, đổi chủ hay nghe tin thắng hai lần đều chỉ nhận một lần. Khoá `run:` tự dọn, chơi nhiều không phình bản lưu.
- Cờ `title:nguoi_giu_cong` và vàng ghi trong cùng một giao dịch. Vàng đi qua `addGold`, không nhân +% (`rewardCommands.ts:326`, `changeset.ts:62`).
- **Kết ván đi đường riêng**, không gọi `completeLevel`: hàm đó cộng đom đóm và xét chuỗi Lời Nhắn (`App.ts:1684-1702`), trái với «thưởng cố định».
- Bé đang ngã vẫn nhận tin kết thúc nên có thưởng. Bé vắng thì không nhận; lần đầu của bé đó còn nguyên trong bản lưu.
- Thua, 🏠, mất mạng: không gọi lệnh nào nên bản lưu không đổi. Bình đã uống trừ lúc uống, như nay.

## 6. «Giữ Đèn»
**Dùng chung nguyên:** module `hold`, 6 chỗ đánh, giai đoạn, ngã, sức quái, ảnh mạng, thưởng, thanh và màn kết quả. **Khác, đều là dữ liệu hoặc một nhánh nhỏ:**
- Đèn ở giữa, 6 chỗ đánh chia quanh Đèn. Một bản dẫn đường đủ cho cả hai phía, vì mọi ô tự biết lối gần nhất.
- Mỗi nhóm trong bảng đợt thêm phía ra. Một bé: mỗi đợt một phía, đợt sau đổi phía.
- Ba ô vai thành một vòng tròn. Cùng luật «bước ra, bước vào, dừng 1 giây».
- Thêm mũi tên báo phía, hình Đèn, câu đọc, danh hiệu `title:nguoi_giu_den` (không dùng lại `title:giu_den`, `coopQuests.json:35`), cờ và mã `lamp`.

Để không phải sửa lại: từ C2, C3, C4 đã viết với danh sách **nhiều cửa** và **hình vùng đứng bất kỳ**, không viết cứng một cửa, ba ô. Đây là cách đặt dữ liệu, không thêm gì cho bé ở Giữ Cổng.

## 7. Chia thẻ
**W** = đụng `world.ts` hoặc `netSnapshot.ts`, xếp vào chuỗi của TECH-101. Cờ app `gate`, `lamp` mặc định tắt (đã có chỗ trong `modes.json` @ `866daca1`).

### 7.1 #55b Giữ Cổng (Dev 14)
| Thẻ | Việc | Tệp | Chờ | Dev | Xong khi | |
|---|---|---|---|---:|---|---|
| C1 | Tám móc lõi ở mục 3.1, tách phần đầu `common`. Nửa ngày đầu thử cách B với 3 loại quái | `world.ts`, `enemy.ts`, `registry.ts`, `netSnapshot.ts` | T5, T6, G1 | 1 | golden + bitparity 0 khác biệt; World màn cũ không gọi móc nào; 3 loại quái đi hết đường thử | **W** |
| C2 | Map, bảng đợt, mã màn `hold:`, không lưu lượt dở | `holdMap.ts` (mới), `resolveLevel.ts`, `domain/race.ts` | — | 0,75 | Lối ngắn nhất trùng đường vẽ; 0 bẫy, 0 lối ra; số quái khớp BALANCE 2.2; 5 vùng dựng được | **Ngay** |
| C3 | Đi đường, rẽ sang bé và quay về, 6 chỗ, trừ máu cổng, chống kẹt | `mechanisms/hold.ts` (mới) | C1, C2 | 1 | Ca 4 đánh gần + 3 bắn xa: ≤ 6 con trừ máu; 30 hạt giống: 0 con đứng yên quá 5 giây, 0 lần phải cứu; không đổi qua lại ở 2–3 ô | |
| C4 | Giai đoạn, chuẩn bị, ô vai, ▶, nhịp ra, thắng / thua, 🔁 | `hold.ts` | C3 | 1 | 999 ms không tính, 1000 ms tính; thắng khi cùng nhịp; 🔁 10 lần liền, máy khách không còn quái ma | |
| C5 | Máu theo sát thương mỗi giây, công theo %, boss nhỏ | `holdPower.ts` (mới), `hold.ts` | C1 | 0,75 | 17 vũ khí: số tính lệch ≤ 10 % so với đánh bia; cấp 1, 20, 50 và đội lệch cấp | |
| C6 | Nằm 8 giây, tự dậy, cả đội ngã, vào giữa, rời hẳn | `hold.ts`, bài sim | C4, T5 | 0,75 | Ngã một lần lúc tệ nhất: cổng > 0 ở 20 / 20 hạt giống; 3→2→1 đúng cỡ đợt sau | |
| C7 | Đổi chủ, về đội, đội cấp 1–2, dọn quái, đo cỡ tin | `hold.ts`, `netSnapshot.ts`, `party/*.test.ts` | C4, C5 | 1 | Đổi chủ ở 6 thời điểm: máu, đợt, quái, boss y nguyên, một lần thắng; mọi tin ≤ 15.100 byte | **W** nhẹ |
| C8 | Vào ván một mình từ phòng, trần 3 trong phòng 4–6, mời giữa ván, máy thiếu mã | `protocol.ts`, `room.ts`, `session.ts`, `partyInvite.tsx`, `MazeScene.ts` | #55a, T2, T8 | 1 | Một bé bấm 🚀 vào được; 📜, 🌀 một mình vẫn mờ; phòng 3 bé gửi đúng từng byte như nay; phòng 6 không ván nào quá 3 | |
| C9 | Máy chủ giữ phòng một ghế đủ 150 giây; ván một mình bỏ ghế đã lưu; câu báo khi hết giờ | `tools/relay/core.mjs`, `net/fake.ts`, `session.ts`, `MazeScene.ts` | — | 0,5 | 14, 16, 149 giây: nối lại chạy tiếp; 151 giây: về Làng; phòng từ 2 ghế như cũ; tải lại một mình không có «↩» | **Ngay** |
| C10 | Lệnh thưởng, danh hiệu, kết ván riêng | `rewardCommands.ts`, `collection.ts`, `App.ts` | phần App chờ C4 | 1 | Cấp 1, 10, 50; gọi hai lần; lần đầu sau khi vắng; thua thì bản lưu bằng nhau; Chiến lực không đổi | **Ngay** phần domain |
| C11 | Hình trong ván: cổng 3 mức, đường, ô vai, quái chờ, tiếng | `view/mech/hold.ts` (mới) | hình Dom; bản nháp dùng ô sẵn có | 1 | Ảnh 3 mức đọc được ở ảnh xám; giảm chuyển động không rung, không chớp | **Ngay** với dữ liệu giả |
| C12 | Thanh cổng, chấm đợt, icon quái, ▶, màn thắng và thua, ⏸ một mình | `HudScene.ts`, `ui/holdResult.tsx` (mới), `MazeScene.ts` | C4, mẫu Dom | 1 | Ảnh 667×375 và 932×430, nút ≥ 44 px, không cuộn; ⏸ 60 giây không mất gì; bạn vào thì chạy lại | |
| C13 | Thẻ 🏰, 3 hình, câu V1–V10, bật cờ | `modes.json`, `speech`, tệp hình | #55a, hình Dom | 0,75 | Mỗi câu đọc đúng một lần ở mốc của nó; cờ tắt thì 0 dấu vết | |
| C14 | Bot biết giữ cổng, bài đo BALANCE 2.6 | probe vitest | C3..C6 | 1 | Bảng 1, 2, 3 bé × cấp 5, 20, 40 × 9 hạt giống cho Kane | |
| C15 | Chỉnh số một vòng với Kane, vàng mỗi phút | dữ liệu, probe | C14 | 0,5 | Đạt ngưỡng, hoặc ghi TBD kèm số thật | |
| C16 | Ghép trọn, 1–3 máy, lẫn bản cũ | `tests/e2e` | mọi thẻ, relay cục bộ | 1 | 68 AC có bài hoặc ghi TBD kèm người làm | |

**Thứ tự `world.ts`:** T4 (xong, `eb301410`) → T5 → T6 → G1 → **C1** → C7. Một người làm liền. Nếu #17 đã bắt đầu sau G1 thì C1 gộp trước; C1 khoảng 40 dòng [ước].
**Ngay:** C2, C9, C10 (phần domain), C11: bốn thẻ không đụng tệp của nhau.
**Chờ:** C1 và mọi thẻ sim chờ G1. Có thể viết C3, C5 trên nhánh tách từ `eb301410` với bản C1 tạm, rồi đặt lại lên G1. C8, C13 chờ #55a.
**Chia với #55a:** #55a làm nút 🚀 sáng theo số bé tối thiểu (AC-102A-4-4). C8 mở phần dưới: `hostGroup`, tin `count`, `start`, `StartInfo`. Tommy cần biết: chỉ làm nút sáng thì bấm vẫn không vào ván.
**Deploy:** C9 đổi máy chủ chuyển tiếp. Nên gộp vào lần deploy máy chủ của T1 (1.0.1) để không làm rớt phòng thêm một lần.

### 7.2 #21 Giữ Đèn (Dev 4)
| Thẻ | Việc | Chờ | Dev | Xong khi |
|---|---|---|---:|---|
| Đ1 | Map hai cửa, bảng đợt có phía, 6 chỗ quanh Đèn, chọn phía theo cỡ đội | C4, C5; số Kane | 0,75 | Một bé: mỗi đợt một phía, đổi phía; đội 2–3: đợt 1 một phía; 0 con kẹt ở cả hai đường |
| Đ2 | Vòng sáng, cờ và mã `lamp`, thưởng và danh hiệu riêng | C8, C10 | 0,75 | Lần đầu của Đèn và Cổng tính riêng; máy có `gate` thiếu `lamp` vẫn bị chặn |
| Đ3 | Hình Đèn, mũi tên, vòng, thẻ 💡, câu D1–D7, màn kết quả | C11..C13; hình Dom | 1 | Ảnh hai cỡ màn; phân biệt được khi xám; 5 thẻ một hàng |
| Đ4 | Bot hai phía, đo, chỉnh số một vòng | Đ1, C14 | 0,75 | Ván 3 bé 3–5 phút; một lần ngã không làm thua |
| Đ5 | Ghép trọn: mạng, đổi chủ, tải lại, 4–6 bé | Đ1..Đ3, C16 | 0,75 | 63 AC có bài hoặc ghi TBD |

### 7.3 Công
| Mục | Trước | Nay | Độ tin | Vì sao |
|---|---:|---:|---:|---|
| #55b | 13,5 (`TECH-101`), 10 (`EST-098-103`) | **14** | 65 % | Thêm C9 (máy chủ), tám móc lõi, kết ván riêng; bớt phần ảnh mạng và đổi chủ vì khuôn cơ chế làm sẵn |
| #21 | 3 | **4** | 65 % | Chọn phía theo cỡ đội, vòng đo riêng, 63 AC |

Chưa gồm QC, Tester, Designer, Kane, và các thẻ T, G của TECH-101. Dễ vượt nhất: C3 (quái chen chúc) và C5 (17 vũ khí), mỗi thẻ có thể thêm 0,5–1.

### 7.4 H-63: nếu Harry chọn «chơi được không cần mạng»
| Thẻ | Việc | Dev |
|---|---|---:|
| M1 | Thẻ 🏰 ở màn chọn bản đồ, dựng World trên máy qua đường `App.play`, hình của chế độ vào gói tải sẵn | 0,5 |
| M2 | ▶, 🔁, kết ván, thưởng, ⏸ khi không có phòng; `isShortRun` giữ lượt mê cung dở; e2e tắt mạng | 0,5 |

Tổng **Dev 1** nếu chốt trước khi bắt đầu C8, C10, C12; sau đó khoảng 2. Làm cả 💡 thì thêm khoảng 0,25. C9 vẫn cần, vì một bé chơi trong phòng để chờ bạn vẫn đi qua máy chủ.

## 8. Ma trận AC ↔ thẻ
Thẻ T, G: `TECH-101` mục 5. #55a: thẻ chọn chế độ của Tommy.

### 8.1 US-102-GIU-CONG (bỏ «AC-102-»)
| AC | Thẻ | AC | Thẻ | AC | Thẻ | AC | Thẻ |
|---|---|---|---|---|---|---|---|
| 1-1 | C13 | 3-2 | C3 | 5-3 | C4 | 7-5 | C7 |
| 1-2 | C13 | 3-3 | C11 | 5-4 | C4, C12 | 7-6 | C9 |
| 1-3 | C13 | 3-4 | C4 | 5-5 | C10 | 7-7 | C6, C8 |
| 1-4 | #55a, C16 | 3-5 | C3 | 5-6 | C10 | 7-8 | C8 |
| 1-5 | C2, C8 | 3-6 | C11, C13 | 5-7 | C6 | 7-9 | C10 |
| 1-6 | #55a, C8 | 4-1 | C4, C12 | 5-8 | C6 | 7-10 | C6, C8 |
| 1-7 | C1, C13 | 4-2 | C4, C12 | 5-9 | C6 | 8-1 | C12 |
| 2-1 | #55a, C8 | 4-3 | C4, C11 | 6-1 | C10 | 8-2 | C12 |
| 2-2 | C7, C16 | 4-4 | C2, C3 | 6-2 | C10 | 8-3 | C16 |
| 2-3 | C12 | 4-5 | C3 | 6-3 | C10 | 8-4 | C9, C10 |
| 2-4 | C2, C5 | 4-6 | C4 | 6-4 | C10, C15 | 8-5 | C7, C16 |
| 2-5 | C14, C15 | 4-7 | C5 | 6-5 | C1, C10 | 8-6 | C16 |
| 2-6 | C1, C5 | 4-8 | C2, C4 | 6-6 | C10 | 9-1 | C11, C12 |
| 2-7 | C10 | 4-9 | C2 | 7-1 | C6, C16 | 9-2 | C13 |
| 2-8 | C8 | 4-10 | C3, C14 | 7-2 | C7, C16 | 9-3 | C11, C12 |
| 2-9 | C5, C15 | 5-1 | C4, C12 | 7-3 | C8, G1, G2 | 9-4 | C12 |
| 3-1 | C12 | 5-2 | C4, C12 | 7-4 | C7 | 9-5 | C16 |

### 8.2 US-102-GIU-DEN (bỏ «AC-102D-»)
| AC | Thẻ | AC | Thẻ | AC | Thẻ | AC | Thẻ |
|---|---|---|---|---|---|---|---|
| 1-1 | Đ3 | 3-3 | Đ3 | 5-4 | Đ5 | 7-7 | Đ5 |
| 1-2 | Đ3 | 3-4 | Đ1 | 5-5 | Đ2 | 7-8 | Đ2, Đ5 |
| 1-3 | Đ3 | 3-5 | Đ1 | 5-6 | Đ4 | 7-9 | Đ2 |
| 1-4 | Đ2 | 3-6 | Đ3 | 5-7 | Đ5 | 7-10 | Đ1, Đ5 |
| 1-5 | Đ2 | 4-1 | Đ2, Đ3 | 5-8 | Đ4 | 8-1 | Đ5 |
| 2-1 | Đ2 | 4-2 | Đ2 | 6-1 | Đ2 | 8-2 | Đ5 |
| 2-2 | Đ5 | 4-3 | Đ1 | 6-2 | Đ2, Đ4 | 8-3 | Đ5 |
| 2-3 | Đ3 | 4-4 | Đ1 | 6-3 | Đ2 | 8-4 | Đ5 |
| 2-4 | Đ1, Đ4 | 4-5 | Đ1 | 6-4 | Đ1 | 8-5 | Đ5 |
| 2-5 | Đ4 | 4-6 | Đ1 | 6-5 | Đ2 | 8-6 | Đ5 |
| 2-6 | Đ5 | 4-7 | Đ1 | 7-1 | Đ5 | 9-1 | Đ3 |
| 2-7 | Đ2 | 4-8 | Đ1 | 7-2 | Đ5 | 9-2 | Đ3 |
| 2-8 | Đ5 | 4-9 | Đ1, Đ4 | 7-3 | Đ5 | 9-3 | Đ3 |
| 2-9 | Đ4 | 5-1 | Đ3 | 7-4 | Đ5 | 9-4 | Đ3 |
| 3-1 | Đ3 | 5-2 | Đ3 | 7-5 | Đ5 | 9-5 | Đ5 |
| 3-2 | Đ1 | 5-3 | Đ1 | 7-6 | Đ5 | | |

AC có số chưa đo (2-5, 2-9, 6-4; Đèn 2-5, 2-9, 6-2) ghi TBD tới khi C15, Đ4 có bảng.

## 9. Chỗ US, BALANCE sai hoặc thiếu
Tôi không sửa các tệp đó. Cột cuối là cách tôi sẽ làm nếu không ai nói khác.

| # | Chỗ | Vấn đề | Cho ai | Mặc định |
|---|---|---|---|---|
| 1 | AC-102-7-6, 102D-7-6 | «Mã sẵn có hay không»: nửa trên 150 giây có, nửa dưới chưa (mục 2.2) | Celine, June | C9 làm; ca TC-102-7-6-2 chờ C9 |
| 2 | BALANCE 2.2, AC-102-4-5 | Rời ở 3 ô không hợp quái bắn xa; không nói đuổi bao lâu khi bị bắn từ xa | Kane | Đã chốt (BALANCE v1.02): bắn xa rời khi quá 7 ô; đuổi ít nhất 3 giây |
| 3 | AC-102-7-3, 7-7 | Đội đủ 3, một bé rời hẳn rồi có bé vào: cần dùng lại ghế | Jarvis | Phụ thuộc G1 + G2 |
| 4 | AC-102-6-2 | Danh hiệu hiện ở đâu? `titleOf` chỉ hiện một, ưu tiên «Người Mở Lối» (`collection.ts:75-78`). Thêm vào bảng kỷ vật thì **bị cộng +1 Tấn công** (`collection.ts:26-29`, `:52`), trái AC | Mia | Ghi cờ, hiện ở màn thắng, xếp cuối `titleOf`, không vào bảng kỷ vật |
| 5 | AC-102-6-5 | Không nói vật bổ trợ rơi trên đất và thẻ đom đóm cuối màn | Mia | Không có cả hai |
| 6 | BALANCE 2.3 | Giáp, khiên, nghề Hộ vệ có giảm đòn % không | Kane | Giáp không; khiên và Hộ vệ có |
| 7 | BALANCE 2.3 | Bé cấp thấp hơn vào giữa ván có đổi loại quái không | Kane | Không, chốt lúc bấm 🚀 |
| 8 | US-102-GIU-CONG mục 8, «chơi một mình» | Chưa kể ba việc phải làm: tin đòi 2 bé, ⏸ không dừng, ghế đã lưu (mục 2.3) | Celine | C8, C9, C12 đã gồm |
| 9 | AC-102-8-1 | Khoá máy hay chuyển app quá 150 giây khi ⏸: phòng đóng | Celine | Về Làng như PD-927 |

## 10. Rủi ro
1. **Quái chen ở cổng và lối hẹp (cao nhất).** 16 con tách nhau bằng lực đẩy (`world.ts:3232`), bé cũng đẩy quái. Dễ sinh đứng yên hoặc rung. Giảm bằng đường rộng ít nhất 3 ô, vùng chờ rộng, thử trước ở nửa ngày đầu của C1. Không đạt thì tắt lực đẩy cho quái đang đi, trước khi đụng thiết kế.
2. **Chuỗi `world.ts` dài.** T5, T6, G1 trễ thì mọi thẻ sim trễ theo.
3. **Cân bằng.** Số máu dựa trên đánh thường; bé có chiêu mạnh, thú, cỗ máy có thể quá dễ. Chỉ bảng đo của C14 trả lời được.
4. **Máy chủ.** C9 đổi luật giữ phòng; nhầm điều kiện là phòng 2–3 bé chờ lâu hơn khi chủ rớt. Bài kiểm phải so từng tin với bản cũ.

**Tắt nhanh:** đặt `open: false` cho `gate` trong `modes.json` rồi deploy app. Ván cũ không đi qua nhánh mới. C9 không hại gì khi chế độ tắt.

## 11. Chưa kiểm
- Chưa chạy game, chưa viết thử cách B, chưa đo thời gian máy hay byte thật (mọi byte là tính).
- Chưa chạy lại ca mất mạng 15 giây; kết luận từ đọc `core.mjs`, `session.ts`, `room.ts`. Bản máy chủ đang chạy thật có thể khác.
- Chưa đọc phần còn lại của #55a (Tommy mới xong bước 1), chưa có T5, T6, G1 để thử gộp.
- Chưa có mẫu màn của Dom; C11, C12 ước theo US.

## Tư duy phía sau
Nguồn: hai US, PD-873..930, mã `bdc390ae`. Lựa chọn: cổng là một module cơ chế, rẽ ở vòng lặp quái, dẫn đường bằng bản đồ bước chung thay cho điểm mốc riêng. Vì sao: ảnh mạng và đổi chủ có sẵn cho module, hàm chọn mục tiêu của mọi màn cũ không bị đụng, quái lệch đường tự về. Giả định: map vẽ sao cho lối ngắn nhất là đường quái; T5 và G1 xong trước. Độ tin: cách B 80 %, PD-927 90 % (đọc mã), công 65 %, cân bằng 40 %. Mindset: DV3, DV7, DV8.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2027-01-01 | Tầm rời của quái bắn xa 7 ô theo BALANCE v1.02 | Jarvis |
| v1.00 | 2027-01-01 | K-260101-78: bản đầu; 16 thẻ #55b, 5 thẻ #21, ma trận 68 + 63 AC, trả lời PD-927 | (Tech Lead) Ben |
