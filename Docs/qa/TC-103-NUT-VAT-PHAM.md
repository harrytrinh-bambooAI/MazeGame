# TC · 1.0.3 Hai nút vật phẩm đổi được · AC-VP
Phiên bản: v1.01 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-359 · trạng thái: chờ QC lead duyệt; chưa chạy ca nào

Nguồn (đọc 02/01/2027): `origin/docs/us-093` @ `c55c6831`: `US-NUT-VAT-PHAM.md` v1.02 @ `55427e4b`, PD-1177..1188. Mã và testid: `origin/feat/103-item-slots` @ `b931fba7` (chưa gộp).

**42 ca** · AC 21 / 21 · CHẶN 38 (163 phút) · SAU 4 (17 phút) · tổng ước tính **180 phút** (chưa đo).

## 0. Quy ước

- Cách, Tầng, 1.0.3 như `TC-103-PHAN-KHOA.md`.
- **testid:** ô 1 `touch-potion`, ô 2 `touch-lantern` (luôn hiện khi HUD báo món), `data-item` = món đang gắn, `data-potion-kind` chỉ khi là bình; bảng `touch-potion-pick`, nút món `touch-potion-pick-hp|mana|lantern|wind_boots|bubble_shield`. Phím H / U; tay cầm L2 / L1. Khoá lưu `mz.potionPick.<bé>` (ô 1), `mz.itemSlot2.<bé>` (ô 2).
- **[H-e · ĐỔI NẾU TÁCH]:** chủ dự án chưa chọn tách lượt chờ máu / mana. Các ca mang nhãn này viết theo US (chung 25 s); chọn tách thì phải viết lại, theo US mục 7.

## 1. Ca kiểm

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Phút | 1.0.3 |
|---|---|---|---|---|---|---|---|---|---|
| TC-103V-1-1-1 | AC-VP-1-1 | nhân vật mới chưa chọn gì; cấp 2 bình mỗi loại; cảm ứng 667×375 | vào ván, đọc `data-item` của `touch-potion`, `touch-lantern` | ô 1 = `hp_potion`, ô 2 = `mana_potion`; cả hai hiện, mỗi ô 1 hình + 1 số; không chữ «Máu» | ES | High | Một máy | 4 | CHẶN |
| TC-103V-1-2-1 | AC-VP-1-2 | khoá cũ `mz.potionPick.<bé>` = `mana_potion`, chưa có `mz.itemSlot2.`; và đối chứng = `hp_potion` | gọi `getSlots` | mana → [mana, hp]; hp → [hp, mana]; giá trị lạ → [hp, mana] | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-1-3-1 | AC-VP-1-3 | cả hai món số 0 | nhìn; chạm, H / U, L2 / L1; rồi giữ để mở bảng | hai ô mờ, số 0, VẪN hiện; không trừ, không lỗi console; bảng vẫn mở được | ES | High | Một máy | 5 | CHẶN |
| TC-103V-1-4-1 | AC-VP-1-4 | ô 1 Bình hồi phục, ô 2 Khiên bong bóng; máu thiếu, khiên dùng được | bấm ô 1 rồi ô 2 trong < 1 s | cả hai tác dụng, mỗi món trừ đúng 1 | ES | High | Một máy | 4 | CHẶN |
| TC-103V-1-4-2 | AC-VP-1-4 | ô 1 Đèn lồng, ô 2 Bình năng lượng ở màn tối; thiếu mana | bấm liền hai ô < 1 s bằng hai ngón | tầm nhìn tăng và mana hồi; mỗi món trừ đúng 1 | ES | Medium | Một máy | 4 | SAU |
| TC-103V-1-5-1 | AC-VP-1-5 | cặp mặc định, chơi một mình, máu và mana thiếu | [H-e · ĐỔI NẾU TÁCH] dùng ô 1, ngay sau đó bấm ô 2; bấm lại ở giây 24 và giây 26 | cả hai ô cùng vòng hồi 25 s; ô 2 không trừ, báo còn mấy giây; sau 25 s dùng được | ES | High | Một máy | 4 | CHẶN |
| TC-103V-1-5-2 | AC-VP-1-5 | phòng 2 bé, CHỦ phòng | [H-e · ĐỔI NẾU TÁCH] như ca trên trên máy chủ | như trên; máy khách không đổi vòng hồi của mình | ES | High | Nhiều máy | 5 | CHẶN |
| TC-103V-1-5-3 | AC-VP-1-5 | phòng 2 bé, KHÁCH (thẻ 367, lỗi có từ 0.9.6) | [H-e · ĐỔI NẾU TÁCH] khách dùng ô 1, bấm ô 2 ngay, bấm dồn 10 lần, bấm lại ở giây 26 | khách CŨNG phải chờ 25 s: hai ô có vòng hồi, trong 25 s không trừ thêm bình nào, chủ phòng chỉ nhận một lần uống; sau 25 s uống được | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103V-1-5-4 | AC-VP-1-5 | khách và chủ phòng cùng dùng trong 1 s | [H-e · ĐỔI NẾU TÁCH] hai máy cùng bấm ô 1 | mỗi bé một lượt chờ riêng: bé này uống không làm bé kia phải chờ | ES | Medium | Nhiều máy | 4 | CHẶN |
| TC-103V-1-5-5 | AC-VP-1-5 | khách: lượt chờ bình | [H-e · ĐỔI NẾU TÁCH] vitest `lostPotion156`: uống xong, hết giờ, chủ mất sóng | uống xong thì chờ; hết giờ uống lại được; chủ mất sóng thì KHÔNG đặt lượt chờ, bình còn | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-1-5-6 | AC-VP-1-5 | ô 1 Bình hồi phục đang hồi, ô 2 Khiên hoặc Đèn | bấm ô 2 | món không phải bình dùng bình thường, ô đó không có vòng hồi | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-1-1 | AC-VP-2-1 | máy tính, chuột | rê lên ô 1, rồi ô 2 | bảng đúng 5 món (hình + số), món 0 mờ, món đang gắn ở ô đó được đánh dấu; không có La bàn, Bùa ổn định | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-1-2 | AC-VP-2-1 | cảm ứng 667×375 | giữ ô 1 ≥ 0,5 s, rồi ô 2 | như trên; giữ không dùng món | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-1-3 | AC-VP-2-1 | bàn phím | giữ H ≥ 0,5 s; giữ U | như trên | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-1-4 | AC-VP-2-1 | tay cầm giả lập | giữ L2; giữ L1 | như trên | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-1-5 | AC-VP-2-1 | 5 món với số 0, 1, 99, 100 | dựng bảng | đủ 5 món đúng thứ tự, số đúng (> 99 ghi 99+), đánh dấu món đang gắn | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-2-2-1 | AC-VP-2-2 | cả món số 0 | chọn một món bằng chuột, chạm, phím (← → rồi nhả), tay cầm (D-pad rồi nhả) | hình và số của ô đổi ngay, bảng đóng, KHÔNG trừ món nào | ES | High | Một máy | 8 | CHẶN |
| TC-103V-2-3-1 | AC-VP-2-3 | ô 1 máu, ô 2 năng lượng | `setSlot(ô 1, năng lượng)` | hai ô đổi chỗ: ô 1 năng lượng, ô 2 máu; không bao giờ trùng | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-2-3-2 | AC-VP-2-3 | như trên, đèn ở ô 2 | chọn Đèn ở ô 1 | hai hình đổi chỗ trên màn | ES | High | Một máy | 3 | CHẶN |
| TC-103V-2-4-1 | AC-VP-2-4 | cảm ứng, phím, tay cầm | giả đồng hồ: nhả ở 0,4 s và 0,6 s | < 0,5 s: dùng đúng một lần; ≥ 0,5 s: mở bảng, nhả không dùng | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-2-4-2 | AC-VP-2-4 | ba kiểu nhập trên trình duyệt | như trên; bấm hai lần cách nhau 0,2 s | như trên; hai lần bấm dồn chỉ dùng một lần | ES | High | Một máy | 8 | CHẶN |
| TC-103V-2-5-1 | AC-VP-2-5 | một mình, có quái, bảng đang mở bằng chuột / giữ chạm / phím | chờ 5 s, đi bằng cần / WASD, đánh J | ván vẫn chạy (`world.time` tăng), quái đánh, bé đi và đánh được; mở bằng phím thì ← → chọn món, không làm bé đi | ES | High | Một máy | 6 | CHẶN |
| TC-103V-2-5-2 | AC-VP-2-5 | tay cầm, bảng mở | cần trái đi, D-pad ← → | cần đi được; D-pad chỉ đổi món, không làm bé đi | ES | High | Một máy | 4 | CHẶN |
| TC-103V-2-6-1 | AC-VP-2-6 | bảng đang mở | bấm / chạm ra ngoài; rời chuột; mở Balo; Tạm dừng; cho bé ngã | mỗi cách đều đóng bảng, lựa chọn không đổi, không dùng món (rời chuột: đóng sau 0,35 s) | ES | High | Một máy | 8 | CHẶN |
| TC-103V-3-1-1 | AC-VP-3-1 | 667×375 + `?sa=0,44,21,44`, tay phải rồi tay trái, đủ nút kỹ năng | đo hộp hai ô và bảng với J/K/L/␣, E, Giúp, Balo, Dừng, cần ảo | ô ≥ 52 px; không đè nút nào; bảng nằm trọn màn, không đè J/K/L/␣, E; không cuộn | ES | High | Một máy | 6 | CHẶN |
| TC-103V-3-1-2 | AC-VP-3-1 | 932×430 + `?sa=0,44,21,44`, tay phải rồi tay trái, đủ nút kỹ năng | đo hộp hai ô và bảng với J/K/L/␣, E, Giúp, Balo, Dừng, cần ảo | ô ≥ 52 px; không đè nút nào; bảng nằm trọn màn, không đè J/K/L/␣, E; không cuộn | ES | High | Một máy | 6 | CHẶN |
| TC-103V-3-1-3 | AC-VP-3-1 | iPad 1024×768, 1180×820 | như trên | như trên | ES | Medium | Một máy | 5 | SAU |
| TC-103V-3-1-4 | AC-VP-3-1 | điện thoại và iPad thật, ngón cái | giữ mở bảng, chọn, dùng 10 lần | không phóng to / cuộn trang, không hiện menu giữ lâu của trình duyệt, không bấm nhầm | MT | High | Máy thật | 8 | CHẶN |
| TC-103V-3-2-1 | AC-VP-3-2 | máy tính không cảm ứng; rồi cắm tay cầm | vào ván | hai ô trên HUD ghi H, U (tay cầm: L2, L1); bấm và rê được | ES | High | Một máy | 4 | CHẶN |
| TC-103V-3-3-1 | AC-VP-3-3 | ảnh hai ô và bảng, người chưa đọc chữ / Designer | hỏi «đổi món ở đâu, món nào là gì» | mỗi món một hình khác nhau, thấy dấu «đổi được» ⇄, hiểu không cần chữ | MN | Medium | Mắt người | 6 | CHẶN |
| TC-103V-3-4-1 | AC-VP-3-4 | bật giảm chuyển động | mở / đóng bảng, chụp 2 khung cách 0,1 s | hiện và tắt thẳng, không trượt, không nhấp nháy | ES | Medium | Một máy | 3 | SAU |
| TC-103V-3-5-1 | AC-VP-3-5 | Cài đặt «Nút cảm ứng: Tắt», có bàn phím; 667×375 và 1280×720 | giữ H ≥ 0,5 s, ← → chọn, thả; làm lại với U | bảng đổi món VẪN hiện, trỏ được 5 món, thả phím là chốt đúng ô, HUD đổi hình và số; không dùng món (PD-1187) | ES | High | Một máy | 5 | CHẶN |
| TC-103V-3-5-2 | AC-VP-3-5 | như trên | nhấn H / U rồi nhả ở 0,3 s; rồi bật lại «Nút cảm ứng» | nhả sớm dùng đúng một lần, không mở bảng; bật lại thì nút cảm ứng và bảng hoạt động như thường | ES | High | Một máy | 3 | CHẶN |
| TC-103V-4-1-1 | AC-VP-4-1 | hai nhân vật cùng máy | đặt lựa chọn khác nhau; đọc khoá lưu; so bản lưu nhân vật trước / sau | mỗi bé nhớ riêng (khoá trên máy), bản lưu nhân vật không đổi một byte | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-4-1-2 | AC-VP-4-1 | như trên trên trình duyệt | tải lại, đổi nhân vật qua lại | mỗi bé thấy đúng hai món đã chọn | ES | High | Một máy | 5 | CHẶN |
| TC-103V-4-2-1 | AC-VP-4-2 | phòng 2 bé và 6 bé (`?party=6`) | một bé mở bảng, đổi, dùng; ghi tin hai đầu | bạn không thấy bảng, không loại tin mới; dùng món đi đường đang có | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103V-4-2-2 | AC-VP-4-2 | khách bản 1.0.2 thật trong phòng của máy mới, và ngược lại | đổi món, dùng món | chơi chung bình thường, 0 lỗi; máy cũ không nhận tin lạ; khách bản cũ vẫn uống bình liên tục được: chấp nhận (PD-1188), không ghi lỗi | ES | High | Nhiều máy | 8 | CHẶN |
| TC-103V-4-3-1 | AC-VP-4-3 | khách, chủ phòng mất sóng; ô 1 bình, ô 2 đèn | bấm từng ô | «Chờ chủ phòng», món còn nguyên, không đặt lượt chờ | ES | High | Nhiều máy | 6 | CHẶN |
| TC-103V-4-3-2 | AC-VP-4-3 | như trên, mức đơn vị | vitest `itemSlots` | chờ, món còn; bé ngã / tạm dừng không dùng | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-4-4-1 | AC-VP-4-4 | mọi nơi nay cấm / ẩn nút bình (đua, xe mỏ một mình, đố vui, phòng thử nếu có) | vào từng nơi; thử H, U, L2, L1 | hai ô cùng ẩn hoặc cùng không dùng được, đúng như nút bình cũ | ES | High | Một máy | 8 | CHẶN |
| TC-103V-4-5-1 | AC-VP-4-5 | hai ô gắn món khác Bình hồi phục | «Giúp bạn»; dùng món từ Balo | «Giúp bạn» vẫn đếm Bình hồi phục như cũ; Balo dùng được mọi món | VM | High | Đơn vị | 1 | CHẶN |
| TC-103V-4-5-2 | AC-VP-4-5 | như trên trên trình duyệt | bấm «Giúp bạn», mở Balo dùng đèn | không đổi so với trước | ES | Medium | Nhiều máy | 5 | SAU |

## 2. Bài trình duyệt cũ lệch mã mới (chỉ ghi, chưa sửa)

Đọc mã `b931fba7`, chưa chạy bài nào.

| Bài `tests/e2e/` | Chỗ lệch | Phải sửa |
|---|---|---|
| `lantern.spec.ts` (ca «chạm 🏮», 667 và 932) | đòi `touch-lantern` ẩn khi hết đèn (`toBeHidden` trước khi cấp và sau khi dùng) và tên bài «hết đèn thì nút ẩn»; ô 2 nay mặc định là bình năng lượng và luôn hiện | gắn Đèn vào ô 2 qua bảng (hoặc đặt `mz.itemSlot2.<bé>` = `lantern`) trước; đổi hai `toBeHidden` thành «hiện, mờ, số 0»; đổi tên bài; ca «không đè» giữ nguyên |
| `potion_pick.spec.ts` | bảng nay 5 món; chọn «năng lượng» ở ô 1 làm hai ô đổi chỗ; có thêm khoá `mz.itemSlot2.` | thêm kiểm 5 món và kích thước cả 5 nút `touch-potion-pick-*`; sau khi chọn mana kiểm ô 2 thành máu; dòng lọc khoá `mz.potionPick.` giữ, thêm kiểm khoá ô 2; `data-potion-kind`, phím h giữ |
| `potion_cd.spec.ts` | cả hai ô mặc định là bình nên cùng có vòng hồi | kiểm `cooling` ở CẢ `touch-lantern`; bấm ô 2 trong lúc hồi không trừ bình; thêm nhánh khách chơi chung (thẻ 367) |
| `touch_potion.spec.ts` (HOTFIX-0421) | chỉ canh `touch-potion`; ô 2 nay cũng uống được bình | `r.down` không chứa cả `touch-lantern`; số lần dùng tính cả hai ô; lặp ca chạm dồn 0,6 s cho ô 2 |
| `dr20_potion_row.spec.ts` | tên và lời báo ghi «Máu», «đèn lồng»; ô 2 có sẵn không cần cấp đèn | đổi lời thành «ô 1», «ô 2»; thêm kiểm ô 2 không giao giữa vùng chơi ở cả các khổ của ca đầu; ca hai bỏ phần cấp đèn hoặc gắn Đèn vào ô 2 |
| `zz_pad_in47.spec.ts` | gán `m.input2.onPotion` nhưng 2D nay gọi `onItem(i)`: `calls` không còn `potion`, bài đỏ | gán `onItem = (i) => calls.push('item' + i)`; đòi `item0` khi bấm L2 (thêm L1 → `item1`); nhấn 160 ms < 500 ms vẫn là «dùng»; nhãn trang thử tay cầm là «Vật phẩm 1 / 2» |
| `icon_apply.spec.ts` | đòi `[touch-potion] .icon:not(.ph)` đúng 1; ô vật phẩm nay có hình món và dấu ⇄ | chạy lại trước; nếu đỏ thì đếm trong `.tb-key`; thêm `touch-lantern` vào danh sách |

Bản 3D (`src/render3d`) vẫn dùng `onPotion`, một ô; ngoài phạm vi US.

## 3. Điểm cần Mia

| # | Vướng |
|---|---|
| Q-V1 | **ĐÃ ĐÓNG (PD-1186, US v1.02):** mọi bé, gồm khách, chờ 25 s; ca 1-5-3 đúng |
| H-e | Chủ dự án chưa chọn tách lượt chờ máu / mana |

## 4. Ma trận AC ↔ TC (21 / 21)

| AC | Số ca | TC |
|---|---|---|
| AC-VP-1-1 | 1 | TC-103V-1-1-1 |
| AC-VP-1-2 | 1 | TC-103V-1-2-1 |
| AC-VP-1-3 | 1 | TC-103V-1-3-1 |
| AC-VP-1-4 | 2 | TC-103V-1-4-1, TC-103V-1-4-2 |
| AC-VP-1-5 | 6 | TC-103V-1-5-1, TC-103V-1-5-2, TC-103V-1-5-3, TC-103V-1-5-4, TC-103V-1-5-5, TC-103V-1-5-6 |
| AC-VP-2-1 | 5 | TC-103V-2-1-1, TC-103V-2-1-2, TC-103V-2-1-3, TC-103V-2-1-4, TC-103V-2-1-5 |
| AC-VP-2-2 | 1 | TC-103V-2-2-1 |
| AC-VP-2-3 | 2 | TC-103V-2-3-1, TC-103V-2-3-2 |
| AC-VP-2-4 | 2 | TC-103V-2-4-1, TC-103V-2-4-2 |
| AC-VP-2-5 | 2 | TC-103V-2-5-1, TC-103V-2-5-2 |
| AC-VP-2-6 | 1 | TC-103V-2-6-1 |
| AC-VP-3-1 | 4 | TC-103V-3-1-1, TC-103V-3-1-2, TC-103V-3-1-3, TC-103V-3-1-4 |
| AC-VP-3-2 | 1 | TC-103V-3-2-1 |
| AC-VP-3-3 | 1 | TC-103V-3-3-1 |
| AC-VP-3-4 | 1 | TC-103V-3-4-1 |
| AC-VP-3-5 | 2 | TC-103V-3-5-1, TC-103V-3-5-2 |
| AC-VP-4-1 | 2 | TC-103V-4-1-1, TC-103V-4-1-2 |
| AC-VP-4-2 | 2 | TC-103V-4-2-1, TC-103V-4-2-2 |
| AC-VP-4-3 | 2 | TC-103V-4-3-1, TC-103V-4-3-2 |
| AC-VP-4-4 | 1 | TC-103V-4-4-1 |
| AC-VP-4-5 | 2 | TC-103V-4-5-1, TC-103V-4-5-2 |

## Lịch sử

- v1.00 · 2027-01-02 · (QC) June · bản đầu, K-260101-359: 40 ca, 20 AC. Chưa chạy.
- v1.01 (2027-01-02, K-260101-372, June): theo US v1.02: +2 ca AC-VP-3-5, đóng Q-V1; 42 ca.
