# K842 · Chạy lô chơi chung cuối 0.9.7 (24 TC + K-702 + K-797) trên rc/0.9.7
Phiên bản: v1.00 · 2027-01-01 · (Tester) Helen (QT-1) · thẻ K-251231-842 · mã đã chạy `8b73a8cb` = `origin/rc/0.9.7` `6374143a` + gộp `c646502c` tại chỗ (không push)

**Đang chạy (đợt 3).** Chưa thấy lỗi chặn phát hành.

## 1. Tổng (đếm bằng script từ res.json, 24 ID)

| Kết quả | Số TC |
|---|---|
| Pass | 13 |
| Pass* | 5 |
| Fail | 0 |
| Blocked | 0 |
| TBD | 0 |
| Chưa chạy | 6 |
| Tổng | 24 |

Danh sách 24: khớp đúng số 24 = lô L3b 19 (3-2, 3-9, 10-2…10-7, 10-9…10-13, 10-17, 11-13, X-7, X-11, X-15, X-27) + R-3, R-5, R-8 + W-1 + W-4 (`TC-097-DUOC-SI.md` v1.12 mục 1.2). Không bỏ ca nào.

## 2. Bảng 24 TC

| TC | Kết quả | Số đo / quan sát | Cách chạy / bằng chứng |
|---|---|---|---|
| TC-097-3-2 | Chưa chạy |  |  |
| TC-097-3-9 | Pass | Chiêu Chạy Nhanh dạng a thật ở host, khách nhận 25 %; chạy 100 khung: dẫn host +14,1 px (RTT 80) / +31,1 px (RTT 220), trượt sau khi thả 4,0 px (≤ 6), 0 lần lùi, 0 lần kéo > 1 ô | vitest hai phiên qua relay giả (`_hl842_coop.test.ts`, lưu ở `Docs/qa/k842/`) |
| TC-097-10-2 | Pass | Khách Hộ vệ nhận vòng buff + icon trên đầu (Sức Mạnh, Giáp: thấy ở cả 2 máy); host: sức mạnh +20 %, giáp +25 %. Chạy Nhanh +25 %, tốc độ chạy ×1,25, icon tới 2 máy khách: số đo vitest (lượt trên màn rơi vào lúc hồi chiêu) | Playwright 2 trình duyệt + relay cục bộ (`k842/hl842_game.spec.ts.txt`), ảnh đã xem + vitest |
| TC-097-10-3 | Chưa chạy |  |  |
| TC-097-10-4 | Pass | 3 biến thể (thiếu `cls3`; hello không có `f`; bundle v0.9.6 build từ tag): host hiện 🔒 ở ghế Dược Sĩ, 0 chữ, 0 tin `start`, 0 lỗi console. Khách bundle 0.9.6 và khách bị gỡ `f` không thấy 🔒 trên máy của chúng (xem ghi chú 1) | Playwright + relay cục bộ (`_hl842_lobby.spec.ts`) |
| TC-097-10-5 | Pass | Host không `cls3`: 🔒 ở ghế Dược Sĩ trên cả 3 máy, thẻ nhân vật khoá, 0 tin `start`. Bé Dược Sĩ bấm Rời + xác nhận: còn 2 bé, bắt đầu được (1 `start`), 0 lỗi console | Playwright + relay cục bộ (`k842/hl842_lobby.spec.ts.txt`) |
| TC-097-10-6 | Pass | Thẻ nhân vật Dược Sĩ ở sảnh khoá 🔒 (disabled); không "Sắp có"; chọn được Hộ vệ và bắt đầu được. Thẻ nghề lúc đăng ký: không cờ 3, `cls2` 4, `cls3` 4, cả hai 5 | Playwright + relay cục bộ (`_hl842_lobby.spec.ts`) |
| TC-097-10-7 | Pass | Phòng chưa có Dược Sĩ: khách không cờ vào được, 0 khoá; host đổi sang Dược Sĩ (mở phòng lại): 🔒 trên cả 2 máy, 0 `start` | Playwright + relay cục bộ (`k842/hl842_lobby.spec.ts.txt`) |
| TC-097-10-9 | Pass* | 2 và 3 máy: A+B Sát Thủ bắt đầu, Dược Sĩ 🔒 0 `start`; A+C Dược Sĩ bắt đầu, Sát Thủ 🔒; B+C và A+B+C cả hai 🔒, 0 `start`; đối chứng A+A bắt đầu. Máy khách tải lại bỏ cờ giữa chừng: 🔒 hiện, 0 `start` (chỗ cũ được giữ nên sảnh có 3 ghế trong lúc ân hạn). [TẠM-PD-670] | Playwright + relay cục bộ (`k842/hl842_lobby.spec.ts.txt`) |
| TC-097-10-10 | Pass* | 2 Dược Sĩ buff X: +20 % rồi +30 % (kẹp), 2 nguồn hạn riêng (6667 / 7667 ms), buff tới máy khách qua ảnh. Icon trên đầu bé chưa nhìn bằng trình duyệt ở ca 2 Dược Sĩ | vitest hai phiên qua relay giả (`k842/hl842_coop.test.ts.txt`) |
| TC-097-10-11 | Pass* | 3 bé, 5 vùng, bot: Rừng 62 s, Mỏ 156 s, Đầm 499 s, Thành Cổ 484 s ra cổng; buff 1–3 lần, nhịp độc 13–474, 0 `console.error`, 0 lượt kẹt, máy khách lệch 116 ms. Lâu Đài: bot chạm trần 900 s (3 hạt), đội không có Dược Sĩ cũng vậy (còn 72 quái) → giới hạn bot; chưa thấy ván Lâu Đài hoàn tất | vitest hai phiên qua relay giả (`k842/hl842_coop.test.ts.txt`); không phải trình duyệt |
| TC-097-10-12 | Pass | Cả host và khách: Tab và mở Balo đều giữ màn `playing`; vũ khí / chiêu / trang bị không đổi | Playwright 2 trình duyệt + relay cục bộ (`k842/hl842_game.spec.ts.txt`), ảnh đã xem |
| TC-097-10-13 | Pass* | Sảnh, Thẻ Đội, HUD đội, màn kết quả: chân dung + màu Dược Sĩ, không rơi về nghề mặc định, 0 lỗi console. Không chỗ nào hiện chữ "Dược Sĩ" hay icon 🧪 như câu chữ TC (nghề cũ cũng chỉ hiện chân dung) → CR-1 | Playwright 2 trình duyệt + relay cục bộ (`k842/hl842_game.spec.ts.txt`), ảnh đã xem |
| TC-097-10-17 | Pass | Quét 3979 dòng thêm v0.9.6..rc: 0 ô nhập chữ / chat; trong game không có nút emote (gỡ từ 0.6.0, PD-713); bạn được buff không mất máu. PO đã ký Đạt (PD-712) | quét diff + PD-712 |
| TC-097-11-13 | Pass | 0 chat chữ, 0 trường dữ liệu cá nhân, 0 đếm ngược trong phần thêm; `check-boundaries` OK. PO đã ký Đạt (PD-712) | quét diff + PD-712 |
| TC-097-X-7 | Pass | 4 ca: (a) như 10-6, (b) như 10-7, (c) bundle v0.9.6 thật: host 🔒, 0 `start`, 0 lỗi, (d) hello không `f`: host 🔒, 0 `start` | Playwright + relay cục bộ (`k842/hl842_lobby.spec.ts.txt`) |
| TC-097-X-11 | Pass | Cả 2 RTT: dẫn không âm, trượt 4,0 px, ngoặt rồi thả trượt 3,4 px | vitest hai phiên qua relay giả (`_hl842_coop.test.ts`, lưu ở `Docs/qa/k842/`) |
| TC-097-X-15 | Pass* | Như 10-11: buff / độc thấy ở cả 2 máy khách, số quái sống khớp host, 0 lỗi console, 0 lượt kẹt ở cấp 10. Lâu Đài chưa ra cổng (giới hạn bot, có đối chứng) | vitest hai phiên qua relay giả (`k842/hl842_coop.test.ts.txt`); không phải trình duyệt |
| TC-097-X-27 | Chưa chạy |  |  |
| TC-097-R-3 | Chưa chạy |  |  |
| TC-097-R-5 | Pass | Khách dùng Giày Gió / nhặt 👟, RTT 80 và 220: chạy xa hơn > 15 % (nguồn nhặt), trượt 4,2–4,6 px so 3,6–3,7 px khi không có (≤ +2), không giật lùi | `src/party/link.test.ts` (K-727, K-746), 157/157 xanh cùng 14 tệp khác |
| TC-097-R-8 | Chưa chạy |  |  |
| TC-097-W-1 | Pass | Khách lên cấp 19→20 giữa màn: cả 2 máy 536/536 máu, 59/59 mana (trước 208/516, 1/57), giáp 56→59. Đang ngã rồi lên cấp: không dậy, không hồi; trượt 3,9–4,1 px | trên màn (`hl842_game`) + `tests/unit/partyStatSync.test.ts` 30/30 |
| TC-097-W-4 | Chưa chạy |  |  |





## Ghi chú

1. Máy bản 0.9.6 không có mã vẽ khoá Dược Sĩ; khoá chỉ hiện trên máy host (bản mới).
2. `origin/rc/0.9.7` `89bec1c0` (gộp K-828) có cây mã trùng với bản đã chạy `8b73a8cb`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Đợt 3 | (Tester) Helen |
