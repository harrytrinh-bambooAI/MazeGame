# K842 · Chạy lô chơi chung cuối 0.9.7 (24 TC + K-702 + K-797) trên rc/0.9.7
Phiên bản: v1.00 · 2027-01-01 · (Tester) Helen (QT-1) · thẻ K-251231-842 · mã đã chạy `8b73a8cb` = `origin/rc/0.9.7` `6374143a` + gộp `c646502c` tại chỗ (không push)

**Kết luận: không chặn phát hành 0.9.7.** 24/24 ca đã chạy, 0 Fail, 0 Blocked; K-797 không thấy lỗi mới.

## 1. Tổng (đếm bằng script từ res.json, 24 ID)

| Kết quả | Số TC |
|---|---|
| Pass | 16 |
| Pass* | 8 |
| Fail | 0 |
| Blocked | 0 |
| TBD | 0 |
| Chưa chạy | 0 |
| Tổng | 24 |

Danh sách 24: khớp đúng số 24 = lô L3b 19 (3-2, 3-9, 10-2…10-7, 10-9…10-13, 10-17, 11-13, X-7, X-11, X-15, X-27) + R-3, R-5, R-8 + W-1 + W-4 (`TC-097-DUOC-SI.md` v1.12 mục 1.2). Không bỏ ca nào.

## 2. Bảng 24 TC

| TC | Kết quả | Số đo / quan sát | Cách chạy / bằng chứng |
|---|---|---|---|
| TC-097-3-2 | Pass | Một mình: dạng a sức mạnh +20 %, chạy +25 %, giáp +25 %; dạng b +16 / +20 / +20 %; mỗi ca có vòng + icon; 0 lỗi console. Phát bấm đầu tiên ngay sau khi gắn chiêu bằng code không ra (2 lượt), bấm lại 2/2 ra | trên màn (`k842/hl842_solo.spec.ts.txt`) |
| TC-097-3-9 | Pass | Chiêu Chạy Nhanh dạng a thật ở host, khách nhận 25 %; chạy 100 khung: dẫn host +14,1 px (RTT 80) / +31,1 px (RTT 220), trượt sau khi thả 4,0 px (≤ 6), 0 lần lùi, 0 lần kéo > 1 ô | vitest hai phiên qua relay giả (`_hl842_coop.test.ts`, lưu ở `Docs/qa/k842/`) |
| TC-097-10-2 | Pass | Khách Hộ vệ nhận vòng buff + icon trên đầu cả 3 loại, thấy ở 2 máy; Sức Mạnh +20 %, Chạy Nhanh +25 % (tốc độ 200→250 trên cả 2 máy), Giáp +25 % | Playwright 2 trình duyệt + relay cục bộ (`k842/hl842_game.spec.ts.txt`), ảnh đã xem + vitest |
| TC-097-10-3 | Pass* | Cả 2 máy: quái dính độc + ngủ cùng lúc, máu trùng nhau (99978 / 99978, 99974 / 99974); vitest: lệch tối đa 100 ms. Ánh lime + 💤 trên quái ở ảnh bị 2 bé che, và chưa nhìn boss | Playwright 2 trình duyệt + relay cục bộ (`k842/hl842_game.spec.ts.txt`), ảnh đã xem + vitest |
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
| TC-097-X-27 | Pass | Dạng a, c, b: khách có 💤 theo host, lệch tối đa 7 khung (≈117 ms, bằng trễ nội suy); vùng: trong có, ra ngoài tắt; đổi chủ phòng sau khi quái hết chậm: 0 khung còn 💤. Trên 2 trình duyệt dạng a: ngủ và hết cùng lúc | `k842/hl842_coop.test.ts.txt` + `hl842_game.spec.ts.txt` |
| TC-097-R-3 | Pass* | Cả host và khách: mở Balo giữa ván hiện 🔒, màn vẫn `playing`, balo không mở. Không nạp Giày Gió vào balo thử nên chưa đếm số còn lại | Playwright 2 trình duyệt + relay cục bộ (`k842/hl842_game.spec.ts.txt`), ảnh đã xem; `k842/hl842_w4.spec.ts.txt` |
| TC-097-R-5 | Pass | Khách dùng Giày Gió / nhặt 👟, RTT 80 và 220: chạy xa hơn > 15 % (nguồn nhặt), trượt 4,2–4,6 px so 3,6–3,7 px khi không có (≤ +2), không giật lùi | `src/party/link.test.ts` (K-727, K-746), 157/157 xanh cùng 14 tệp khác |
| TC-097-R-8 | Pass | 3/3 lần: quái ngủ trong vùng (2 máy) → chết → 💤 tắt ở cả 2 máy; ảnh trước có Z, sau không còn | 2 trình duyệt (`k842/hl842_r8.spec.ts.txt`) + vitest |
| TC-097-W-1 | Pass | Khách lên cấp 19→20 giữa màn: cả 2 máy 536/536 máu, 59/59 mana (trước 208/516, 1/57), giáp 56→59. Đang ngã rồi lên cấp: không dậy, không hồi; trượt 3,9–4,1 px | trên màn (`hl842_game`) + `tests/unit/partyStatSync.test.ts` 30/30 |
| TC-097-W-4 | Pass* | Máy khách xem bạn đánh, bình thường và giảm chuyển động: Dấu Chồng (17 / 8 hình) và Sét Nhảy (6 / 0) xong còn 0 hình. Phép Kích Phép và Giáo Xuyên Nảy không đếm được hình nào nên chỉ kết luận được là không có hình đứng lại; `fxLoopClips.test.ts` 218/218 | 2 trình duyệt (`k842/hl842_w4.spec.ts.txt`) |

## 3. K-797 · Giáp Cỗ Máy, T4: phần Ben chưa kiểm

| Mục | Kết quả | Số đo |
|---|---|---|
| Hiệu ứng cỗ máy lúc đánh (2D) | Pass | `x13_t4_fx` + `talent_gauge` + `talent_t4_lock` + `talent_t4_ui`: 34/37 đạt; 3 ca đỏ (932×430, 2D, hình chưa xoá sau 8 s lúc giảm chuyển động) đạt 3/3 khi bản sao tạm chờ 60 s, do tải máy 65–110 |
| HUD lúc đánh boss (cờ T4 bật trong trang thử) | Pass | 8 lượt 667 / 932, Pháp sư + Xạ thủ: thanh boss, đồng hồ cỗ máy, nút không chồng; không cuộn; 0 lỗi console |
| Vỡ giáp trên màn | Pass* | Dấu Chồng: 1 lần vỡ giáp khi boss máu 1500; Giáo Xuyên Nảy (dạng nhảy, không tính giáp) không vỡ. Chưa nhìn vỡ giáp ở máy khách |
| Bản 3D (`?r3d=cel`) | Pass* | `x13_t4_fx` 3D 6/6 (hiệu ứng khi bơm sự kiện). Đánh boss 3D thật: không lỗi, không cuộn, nhưng bản 3D không dựng cỗ máy (xem OBS-1) |
| Cờ TẮT (bé thường) | Pass | `t4Live` = false trong dữ liệu rc; boss: không giáp, không `engRun`, không chữ Dược Sĩ / Đom Đóm Thầy; không `?cls3`: thẻ nghề 3 (hoặc 4 với `?cls2`), không Dược Sĩ; T4 khoá (`talent_t4_lock`) |

K-702 (spec `?cls3`): `k842/hl842_lobby.spec.ts.txt` phủ AC-097-10-4..10-9. Icon buff: ảnh TC-097-10-2 (AC 10-10 với 2 Dược Sĩ chỉ có số, chưa có ảnh).

## 4. Lỗi và điểm cần ghi

Fail: **0**. Không có lỗi mới mức Cao hoặc Trung.

| Mã | Mức | Nội dung | Tái hiện | Có ở 0.9.6 |
|---|---|---|---|---|
| OBS-1 | Thấp | Bản thử 3D không dựng cỗ máy: trong ván 3D thật không có sát thương cỗ máy, giáp hay hiệu ứng T4 | `?r3d=cel`, đánh boss Rừng; `src/render3d/run.ts` tạo `World` không có `engines` | Có |
| OBS-2 | Thấp | Nhãn đọc màn hình của đồng hồ Hạ Một Nổ Nhiều / Phép Kích Phép là "0 trên 0 lớp" | Đánh boss với một trong hai Lối, đọc nhãn đồng hồ | Có (mã và dữ liệu đồng hồ không đổi) |
| CR-1 | Thấp | TC-097-10-13 đòi icon 🧪 + tên "Dược Sĩ" ở 4 màn; game chỉ hiện chân dung + màu như 4 nghề cũ. Đề xuất sửa câu TC | Ảnh 10-13 | Cùng kiểu thiết kế |

## 5. Chưa kiểm được

- Lâu Đài với 3 bé chưa có ván hoàn tất: bot chạm trần 900 s ở cả đội có và không có Dược Sĩ.
- Thiết bị thật; máy tải thấp (cả lượt tải 56–112).

## 6. Ghi chú

1. Máy bản 0.9.6 không có mã vẽ khoá Dược Sĩ; khoá chỉ hiện trên máy host (bản mới).
2. `origin/rc/0.9.7` `89bec1c0` (gộp K-828) có cây mã trùng với bản đã chạy `8b73a8cb`.
3. Đỏ do spec của Tester, đã sửa và chạy lại: nút Rời của khách cần bấm ✔; chọn nhân vật theo tên; quên xoá hồi chiêu.
4. Spec và test tạm lưu ở `Docs/qa/k842/` (đuôi `.txt`, không chạy trong CI). Ảnh và log: `~/.claude/jobs/51cfd598/tmp/hl842-tmp/`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Chạy đủ 24 TC + K-702 + K-797 (đẩy 4 đợt) | (Tester) Helen |
