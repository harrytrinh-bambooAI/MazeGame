# TC · 0.9.9 Người Gọi Thú (US-099) · AC-099-1..11
Phiên bản: v1.04 · 2027-01-01 · (QC) June (QT-4) · thẻ K-260101-127 · trước đó K-260101-30 (gồm K-260101-12) · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn bản v1.03: `origin/docs/us-093` @ `cc1b6bd2` (US-099 v1.11, 118 AC), PD-868, PD-869, mã `origin/rc/0.9.9` @ `e2383116`. Nguồn bản đầu (đọc 01/01/2027, `origin/docs/us-093` @ `eb7b7e88`): `US-099-GOI-THU.md` v1.10 (114 AC; TC viết từ v1.09, xem cuối dòng), `TECH-099-GOI-THU.md`, `GOI-THU-SKILL-NUMBERS.md` v1.04, `PO-DECISIONS.md` tới PD-855. Mã và test của Dev: nhánh cục bộ `wk/jv099b` @ `9c28a914`. **v1.01:** áp PD-856..867 và US-099 v1.10 (`origin/docs/us-093` @ `0174cf96`) cho TC-099-1-3, 5-5, 9-12, 10-7, 11-1, 11-4.

137 TC · ưu tiên High 114 / Medium 21 / Low 2 · cách: VS 78, TB 33, VM 14, ES 6, VS+VM 3, MT 3 · có trỏ bài tự động: 86/137

## 0. Quy ước

- **Cách (lớp kiểm):** `VS` = vitest (hoặc lệnh máy) có sẵn, chỉ chạy lại · `VM` = vitest mới, cần viết · `ES` = e2e Playwright có sẵn · `TB` = e2e / trình duyệt cần viết · `MT` = máy thật hoặc máy rảnh đo. Cỡ: **P1** 667×375, **P2** 932×430; ca `TB` không ghi cỡ thì chạy P1.
- **Bài tự động** ghi trong cột Bước: `tệp` «tên bài». Bài có sẵn không đủ số của cột Kết quả thì người chạy bổ sung phần còn thiếu, không ghi Pass theo tên bài.
- **Cờ:** `?cls4` (nghề), `elements` (hệ số hệ), mặc định tắt. Tệp test nằm ở `src/{sim,party,ui,services/local,domain/character,net,game}` và `tests/e2e`.
- **Số [TẠM]** theo US / bảng số; PO / BA đổi thì sửa TC (AC-099-11-6). Hình chờ H-56: ca hình chạy trên hình đang có và ghi «chờ H-56», không ghi Pass cho phần hình chưa chốt.
- **Cách đo tầm (4-3, 4-7):** khoảng cách tính từ tâm bé tới tâm quái; thân quái lấy `radius` trong `enemies.json` (Sói Thép Rêu 16; tinh anh × 1,15). Đạn: xuất phát cách tâm bé «thân bé 14 + 6», bay đúng tầm, trúng khi tâm đạn cách tâm quái ≤ thân quái + đạn (Còi: đạn 9). Roi: trúng khi khoảng cách ≤ tầm + thân quái và tâm quái trong cung. Quái đứng yên (`foe`), đòn tự ngắm nên ca đo góc phải có quái gần ở chính diện. Số Helen đo (`K993-RUN-099-L1-L2.md`, G-1) chỉ để đối chiếu.
- **Mốc `v0.9.8`:** lúc viết (01/01/2027) chưa có thẻ `v0.9.8`; chừng nào chưa gắn thẻ thì mọi chỗ ghi `v0.9.8` trong tệp này (app cũ, so ảnh, so dữ liệu) dùng `origin/rc/0.9.8` @ `6b46091e`. Golden **luôn** so `v0.9.6` (C8, PD-856), không theo mốc này.
- **Trạng thái chạy:** Pass / Fail / Blocked / UT / TBD (TBD kèm người và lý do).

## 1. US-099-1 · nghề và chọn nghề

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-1-1 | AC-099-1-1 | mã `wk/jv099b` | `npx tsc --noEmit`; VS: `beastmaster.test.ts` «3 vũ khí, 2 dòng, chỉ số gốc theo PD-822» | tsc 0 lỗi; `classes.json` đúng 3 vũ khí `whistle`, `beaststaff`, `vinewhip`; `classKit.json` lớp `beastmaster` đúng 2 dòng (`sinhvat`, `thucvat`) | VS | High |
| TC-099-1-2 | AC-099-1-2 | không `?cls4`; lần lượt không cờ, `?cls2&cls3`; 667×375 và 932×430 | ES: `beastmaster_ui_099.spec.ts` «không có ?cls4: không thẻ, không chữ Gọi Thú» | 3 thẻ (không cờ), 5 thẻ (`cls2&cls3`); 0 chữ «Gọi Thú»; 4 / 4 ca xanh | ES | High |
| TC-099-1-3 | AC-099-1-2 | mốc: thẻ `v0.9.8`, chưa có thẻ thì đầu nhánh `rc/0.9.8` (PD-857); bản đang thử, cùng cỡ, không `?cls4` | Chụp màn đăng ký ở hai bản, đóng băng khung, che chỗ hiện số phiên bản, so điểm ảnh (P1, P2); ghi mã commit của mốc vào kết quả | Khác nhau ≤ 1 % điểm ảnh (kênh > 24/255) (PD-857); 0 thẻ «Sắp có» | TB | Medium |
| TC-099-1-4 | AC-099-1-3 | `?cls4` | ES: «?cls4: thẻ, tạo nhân vật, khung chơi; tắt cờ vẫn chơi được»; đo thêm tương phản chữ tên thẻ | 4 thẻ; 🐾 (`.class-ico`) đứng trước tên; tên «Người Gọi Thú», phụ đề «Bạn Của Thú»; tương phản tên ≥ 4,5 : 1 (bài có sẵn chưa đo tương phản) | ES | High |
| TC-099-1-5 | AC-099-1-4 | `?cls2&cls3&cls4`; 667×375 chừa dưới 21 px và 932×430 | ES: cùng bài (hàm `fits`) | 6 thẻ không trùng; mỗi thẻ ≥ 44 × 44 px; cuộn dọc 0 px | ES | High |
| TC-099-1-6 | AC-099-1-5 | `?cls4`, tên «Bo», giới tính đổi sang nữ rồi nam (2 lượt) | ES: cùng bài (tạo nhân vật); thêm bước đổi giới trước khi Chơi | `classId = beastmaster`; vũ khí `forest_whistle`; giới tính đúng cái đang chọn ở 2 / 2 lượt | ES | High |
| TC-099-1-7 | AC-099-1-6 | bản lưu 4 và 5 (3 nhân vật, đồ, vàng, cờ) | VS: `beastmaster.test.ts` «lên đúng một số», «bản 4 và 5 nâng lên giống hệt: không mất nhân vật, món, cờ, tiến trình» | `SAVE_VERSION = 6` (0.9.8 là 5); 4→6 và 5→6 giữ 100 % khoá và giá trị | VS | High |
| TC-099-1-8 | AC-099-1-6 | **bản lưu thật** do app `v0.9.6` (bản 4 hoặc 5 tuỳ mã) và `v0.9.8` (bản 5) xuất ra, mỗi bản ≥ 2 nhân vật | Xuất ở worktree thẻ cũ, nhập vào bản 0.9.9, mở lại 2 lần | Số nhân vật, cấp, vàng, số món, ô chiêu bằng trước khi nhập; lần mở 2 không đổi; 0 lỗi console | VM | High |
| TC-099-1-9 | AC-099-1-7 | dữ liệu bản 6 (có bé Gọi Thú) trên máy chạy app `v0.9.8` | TB: chạy worktree `v0.9.8`, đặt dữ liệu bản 6 vào lưu trữ, mở game, chơi 1 màn, đọc lại lưu trữ | Chơi được trên bản chép trong bộ nhớ; hiện 🔄; byte dữ liệu trên máy không đổi; không khôi phục bản sao cũ; 0 lỗi không bắt | TB | High |
| TC-099-1-10 | AC-099-1-7 | tệp sao lưu bản 6, app 0.9.8 | VS: `beastmaster.test.ts` «bản mới hơn app: báo cập nhật, không nhập nửa chừng»; rồi nhập tay tệp bản 6 ở app `v0.9.8` | Tệp bị từ chối với câu «File save từ phiên bản game mới hơn — hãy cập nhật game.»; dữ liệu đang có không đổi (so 100 % nhân vật) | VS | High |
| TC-099-1-11 | AC-099-1-8 | bé Gọi Thú cấp 10 có đồ, chiêu, 2 điểm cây; bỏ `?cls4` | VS: `beastmaster.test.ts` «Gọi Thú mới: cầm Còi Thú; 5 nghề cũ mặc 3 vũ khí bị WRONG_CLASS; mở lại vẫn còn nguyên (AC-099-1-8)»; ES: «…tắt cờ vẫn chơi được» | Nhân vật còn trong danh sách; vào làng và màn được; vũ khí, chiêu K, cây, đồ y như có cờ; 0 `pageerror` | ES | High |

## 2. US-099-2 · thú xuất hiện và biến mất

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-2-1 | AC-099-2-1 | 2 quái cùng khoảng cách, 1 quái gần hơn ở sau lưng; dạng a và chiêu nhập môn | VS: `beasts.test.ts` «lao tới quái gần nhất dù ở sau lưng; cắn đúng 1 lần rồi tan», «cùng khoảng cách: uid nhỏ hơn»; đo thêm tick nhả | Thú có mặt ≤ 100 ms sau khi hết `castMs` 300 ms (không tính từ lúc bấm); xuất phát ở chỗ bé; đích = gần nhất, hoà thì `uid` nhỏ | VS | High |
| TC-099-2-2 | AC-099-2-2 | quái đứng yên và quái đang chạy | VS: `beasts.test.ts` «quái đang chạy vẫn bị cắn», «tường chặn» | Đúng 1 đòn mỗi sói; sói không còn trong ≤ 300 ms sau chạm; tường chặn thú chớp | VS | High |
| TC-099-2-3 | AC-099-2-2 | ván thật 667×375 | Tung Gọi Sói, quay video 30 khung/s, xem khung chạm đích | Hình sói biến mất ≤ 300 ms (≤ 9 khung) sau đòn, để lại dấu chân sáng; không còn hình sót | TB | Medium |
| TC-099-2-4 | AC-099-2-3 | phòng không quái; bé quay 4 hướng | VS: `beasts.test.ts` «không quái: lao theo hướng nhìn, hết tầm thì tan» | Sói bay theo hướng mặt đúng tầm của chiêu (a 7 ô, nhập môn 6 ô) rồi tan; trừ đúng mana, hồi chiêu chạy; 0 lỗi | VS | High |
| TC-099-2-5 | AC-099-2-4 | gấu 5 s, chim 8 s, hổ 8 s, cây 6 s | VS: `beasts.test.ts` «hết hạn: thú và tác dụng tắt cùng nhịp» | Tại tick hết hạn: 0 thú trong `World.beasts`, 0 lực kéo / đòn / hồi / dấu sau đó | VS | High |
| TC-099-2-6 | AC-099-2-4 | ván thật, 6 loại thú | TB: gọi từng loại, chụp ở giây cuối và sau hạn + 500 ms | Sau hạn + 500 ms không còn hình thú, không vòng tác dụng | TB | Medium |
| TC-099-2-7 | AC-099-2-5 | bé gọi gấu rồi (a) ngã (b) rời phòng (c) đổi map | VS: `beasts.test.ts` «bé ngã hoặc rời phòng: thú tắt ngay»; (c) chuyển màn | 3 / 3 ca: thú và tác dụng tắt trong 1 tick; bé còn lại không bị kéo tiếp | VS | High |
| TC-099-2-8 | AC-099-2-6 | 1 bé đã 2 vật thú; ván 3 bé đã 4 vật thú | VS: `beasts.test.ts` «bé gọi vật thú thứ ba: còn đúng 2, con cũ nhất mất và lực kéo của nó dừng cùng tick», «cả ván tối đa 4, bỏ con cũ nhất của ván; Rừng Thú không tính vào trần»; `classKitBeastmaster.test.ts` «%s: tung 3 lần, một bé còn 2» | Không bao giờ > 2 mỗi bé, > 4 mỗi ván; con cũ nhất bị bỏ; Rừng Thú không đẩy con nào ra | VS | High |
| TC-099-2-9 | AC-099-2-7 | quái, đạn, bé cạnh vật thú | VS: `beasts.test.ts` «quái không nhắm thú; thú không nằm trong mục tiêu», «cùng ván có và không có đủ 6 loại thú không tác dụng: đường đi của bé, quái và đạn trùng từng nhịp» | Quái không nhắm thú; đường đi bé / quái / đạn trùng 100 % so ván không thú | VS | High |
| TC-099-2-10 | AC-099-2-8 | một mình, gấu đang đứng, mở tạm dừng / bản đồ lớn 10 s | VS: `beastPause937.test.ts` «10 s bản đồ lớn mở: còn đủ hạn, sim không bước; đóng lại thì bước tiếp»; `beasts.test.ts` «đặt trúng tường thì đứng tại chỗ bé; thời hạn theo giờ sim (không bước thì không trôi)» | Hạn còn lại sau 10 s dừng bằng lúc trước khi dừng (lệch 0 tick) | VS | High |
| TC-099-2-11 | AC-099-2-9 | bé Gọi Thú có pet theo, gọi sói và gấu | `beasts.test.ts` kiểm sim; TB: ảnh pet cạnh thú | Pet vẫn theo bé và vẫn đánh như khi chưa gọi thú: 25 % công hiện tại của bé, không chí mạng (AC-099-6-4, PD-883); gọi thú không đổi số đòn, sát thương pet so đối chứng cùng hạt không gọi thú (chênh 0, cùng quái, không buff nghề); khung atlas thú (`beasts`) khác khung pet; nhìn phân biệt được (xem Q-QC-099-6) | TB | Medium |
| TC-099-2-12 | AC-099-2-10 | 3 máy (chủ + 2 khách), relay cục bộ, 5 vật thú lần lượt | VS: `beastNet.test.ts` «máy khách thấy đủ 4 thú đúng loại, dạng, ghế, chỗ; chim theo bé; đứng yên thì không gửi lại», «thú cuối tan: gửi [] đúng một lần, khách không còn hình; quá hạn thì khách cũng không vẽ» | Khách thấy đúng loại, dạng, ghế, chỗ; 0 trường hợp có hình mà hết tác dụng hoặc ngược lại | VS | High |
| TC-099-2-13 | AC-099-2-10 | cả 2 vai chủ / khách, gấu, chim, hổ, thú cây, cây lớn | TB: chụp đầu, giữa, cuối thời hạn trên cả 2 máy (15 cặp ảnh) | Gấu kéo quái lại, chim gắn dấu, đòn hổ phát ra từ chỗ hổ, thú cây / cây lớn trói và hồi; ảnh chủ và khách khớp chỗ trong 1 ô | TB | High |

## 3. US-099-3 · hệ Sinh Vật

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-3-1 | AC-099-3-1 | `skills.json`, `classKit.json` | VS/VM: quét chiêu theo hệ; `classKitBeastmaster.test.ts` «%s: 3–9 một chiêu nhập môn; mỗi mốc 10..50 thêm đúng 1 Sinh Vật + 1 Thực vật» | 5 chiêu mốc Sinh Vật + 5 chiêu mốc Thực vật đúng bảng US-099-5; đúng 1 chiêu nhập môn hệ `sinhvat` | VS | High |
| TC-099-3-2 | AC-099-3-2 | `elements` bật, quái thử hệ Ám, ATK 100 | VS: `beasts.test.ts` «elements bật: thưởng hệ của bé áp cho đòn Sinh Vật; quái Ám × 1,25, Độc × 0,8» | Sói a: 2,0 × 100 = 200 → 250 trên quái Ám | VS | High |
| TC-099-3-3 | AC-099-3-3 | như trên, quái hệ Độc dược | VS: `beasts.test.ts` «elements bật: thưởng hệ của bé áp cho đòn Sinh Vật; quái Ám × 1,25, Độc × 0,8» | 200 → 160 trên quái Độc | VS | High |
| TC-099-3-4 | AC-099-3-2, AC-099-3-3 | quái thử 2 hệ, `elements` bật | TB: ảnh đòn trúng | Quái Ám: viền sáng + ▲; quái Độc: viền mờ + ▽; 0 chữ, 0 số trong dấu hệ | TB | Medium |
| TC-099-3-5 | AC-099-3-4 | `enemies.json` bản phát hành | VM: quét mọi quái; đánh 1 đòn Sinh Vật với `elements` bật | 0 quái có trường hệ; hệ số mọi đòn = 1,0 | VM | High |
| TC-099-3-6 | AC-099-3-5 | ảnh 667×375 sói và trúng đòn | TB: chụp; Dom duyệt | Màu hổ phách `#FFC857` + kem, icon 🐾, dấu chân sáng và lông bay; ghi «chờ H-56» nếu màu chưa chốt | TB | Low |

## 4. US-099-4 · ba vũ khí

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-4-1 | AC-099-4-1 | `items.json`, `classes.json` | VS: `beastmaster.test.ts` «3 vũ khí, 2 dòng, chỉ số gốc theo PD-822»; VM quét tên, icon, khung hình, chỉ số | Đúng 3: Còi Thú (1 tay, xa), Trượng Bạn Thú (2 tay, vùng), Roi Dây Leo (1 tay, gần - trung); đủ tên + icon + hình; chỉ số > 0 | VS | Medium |
| TC-099-4-2 | AC-099-4-2 | 5 nghề cũ × 3 vũ khí (15 ca) | VS: `beastmaster.test.ts` «Gọi Thú mới: cầm Còi Thú; 5 nghề cũ mặc 3 vũ khí bị WRONG_CLASS; mở lại vẫn còn nguyên (AC-099-1-8)»; `git diff v0.9.8 -- src/content/data` phần vũ khí cũ | 15 / 15 `WRONG_CLASS`; 0 dòng đổi ở vũ khí 5 nghề cũ | VS | High |
| TC-099-4-3 | AC-099-4-3 | Còi Thú; Sói Thép Rêu (thân 16) đứng yên thẳng hướng mặt, không vật cản; tâm quái cách tâm bé 320, 364, 366 | VS: `beastWeapons.test.ts` «sóng còi tầm 5 ô; nút Còi Vang +10 % tầm»; VM đặt quái ở 3 mốc (`foe`), mỗi mốc 1 đòn (cách đo: mục 0) | Đường đạn dài 320 (5 ô) tính từ điểm xuất phát; 320 và 364 trúng, 366 trượt (365 = 14 thân bé + 6 + 320 đường đạn + 16 thân quái + 9 đạn); đạn 480 px/s, nhịp 428 ms (đo theo tick ≤ 435), × 1,2 | VS+VM | High |
| TC-099-4-4 | AC-099-4-4 | Còi; 2 trúng + 1 trượt + 1 trúng | VS: `beastWeapons.test.ts` «2 đòn trúng và 1 đòn trượt chưa gọi thú; đòn trúng thứ ba gọi đúng 1 con cắn đúng mục tiêu, đếm về 0», «thú nhỏ sát thương atk × 0,9, nhanh theo nút Còi Gấp», «đổi vũ khí hoặc ngã: bộ đếm về 0», «một sóng xuyên hai quái chỉ đếm một lần», «đòn bị chặn (trùm bất tử, khiên quái) không được đếm» | Đòn trúng thứ 3: đúng 1 thú nhỏ × 0,9 ATK lao đúng mục tiêu; đếm về 0; đòn trượt / bị chặn không đếm; đổi vũ khí, ngã: đếm về 0 | VS | High |
| TC-099-4-5 | AC-099-4-5 | Trượng: 1 quái gần ở sau lưng, 1 quái xa trong ±50° tầm ≤ 5 ô; cụm 3 quái trong 64 px | VS/VM: `beastWeapons.test.ts` «nổ vùng: mỗi quái trong bán kính nhận đúng 1 đòn; ngoài bán kính không»; VM thêm ca chọn đích sau lưng | Đích là quái trong ±50°, quái sau lưng không được chọn; mỗi quái trong 64 px nhận đúng 1 đòn; không đích thì đạn bay theo hướng mặt | VM | High |
| TC-099-4-6 | AC-099-4-6 | giữ nút 6 s, Còi rồi Trượng | VS: `beastWeapons.test.ts` «giữ đánh 6 s: ít đòn hơn Còi Thú» | Trượng 7 đòn (800 ms), Còi 14 đòn (428 ms) | VS | High |
| TC-099-4-7 | AC-099-4-7 | Roi Dây Leo; Sói Thép Rêu (thân 16). Góc: quái 150 ở 45° và 55°, kèm 1 quái cách 80 ngay trước mặt giữ hướng đánh. Tầm: 1 quái thẳng hướng mặt ở 208, 209. Sau lưng: 100 | VS: `beastWeapons.test.ts` «quái trong cung trước mặt nhận đòn và bị trói 500 ms; sau lưng và quá tầm thì không», «cung 100 độ: 45 độ mỗi bên trúng, 55 độ trượt»; VM đặt thêm 2 mốc 208, 209 | 45° trúng, 55° trượt; 208 trúng và trói 500 ms, 209 trượt (cung 192 cộng thân quái 16); sau lưng trượt; × 3,1, nhịp 850 ms (đo theo tick ≤ 867) | VS+VM | High |
| TC-099-4-8 | AC-099-4-8 | Roi đánh boss | VS: `beastWeapons.test.ts` «quất trúng boss: boss mất máu, không bị trói» | Máu boss giảm; boss không bị trói (0 ms) | VS | High |
| TC-099-4-9 | AC-099-4-7 | Roi giữ đánh 15 s, có và không buff tốc đánh | VS: `beastWeapons.test.ts` «trói (kể cả nút) ngắn hơn nhịp đánh khi có buff tốc đánh», «giữ đánh 15 s (${name}): quái thường không đứng yên mãi, giây nào cũng tự đi được» | Giây nào quái cũng tự di chuyển được; trói < nhịp đánh | VS | Medium |

## 5. US-099-5 · mười chiêu và chiêu nhập môn

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-5-1 | AC-099-5-1 | cấp 10, chưa mua cây, 1 quái; a Còi / b Trượng / c Roi | VS: `classKitBeastmaster.test.ts` «%s: phím, mana, hồi chiêu, đúng loại, sát thương, trói, thời gian» (ca Gọi Sói, 3 vũ khí) | a: 16 mana, 5000 ms, ×2,0; b: 18, 5500, ×2,4; c: 18, 5400, ×1,8 + trói 600 ms; mỗi lần 1 sói, 1 đòn, tầm 7 ô | VS | High |
| TC-099-5-2 | AC-099-5-2 | có nút Sói Con (`loi1.1`), 1 quái đơn độc | VS: `beasts.test.ts` «sói con: quái đơn độc nhận đúng 2 đòn (1 sói + 1 sói con), sói con không đẻ tiếp»; `talentBeastmaster.test.ts` «Sói Con: Gọi Sói trúng 2 lần, lần sau bằng nửa» | Đúng 2 đòn (sói + sói con 0,5 ×); sói con không đẻ tiếp | VS | High |
| TC-099-5-3 | AC-099-5-3 | Roi Dây 3 vũ khí, quái thường + tinh anh trong vùng | VS: `classKitBeastmaster.test.ts` «%s: phím, mana, hồi chiêu, đúng loại, sát thương, trói, thời gian» (ca Roi Dây, 3 vũ khí) | a: 14 mana, 5000 ms, trói 1000 ms; b: bán kính 112, trói 1000; c: trói 1300 ms | VS | High |
| TC-099-5-4 | AC-099-5-4 | Gọi Chim Sáng 3 dạng | VS: `classKitBeastmaster.test.ts` «%s: phím, mana, hồi chiêu, đúng loại, sát thương, trói, thời gian» (ca Gọi Chim Sáng, 3 vũ khí); `beasts.test.ts` «chim đi theo bé; …», «chim dạng c: trói mỗi quái một lần, không trừ máu» | 1 chim bay theo bé 8000 ms, sát thương 0; a 18 mana/8000 ms; b vùng 256; c trói 800 ms một lần mỗi quái | VS | High |
| TC-099-5-5 | AC-099-5-5 | màn có bẫy ẩn và quái chưa trồi | VM: dựng màn thử trong vitest, gọi chim cạnh bẫy ẩn và quái chưa trồi; đọc dấu; TB ảnh ở một màn «Hành lang bẫy» (`⚡`) (PD-858) | Hiện dấu đúng chỗ khi trong tầm 192; hết chim (8 s) thì 0 dấu (chưa có bài tự động) | VM | High |
| TC-099-5-6 | AC-099-5-6 | 2 bé cùng gọi chim, quái trong cả 2 vùng, chưa mua `loi2.1` | VS: `beasts.test.ts` «chim đi theo bé; chưa mở nút thì dấu không đổi số; 2 chim vẫn +6 %; đòn cỗ máy không ăn dấu» | Quái có đúng 1 dấu; đòn 100 vẫn 100 khi chưa mua nút | VS | High |
| TC-099-5-7 | AC-099-5-7 | Bầy Sói 3 vũ khí, 1 quái và 3 quái | VS: `classKitBeastmaster.test.ts` «%s: phím, mana, hồi chiêu, đúng loại, sát thương, trói, thời gian» (ca Bầy Sói, 3 vũ khí); `beasts.test.ts` «3 sói: sói k nhắm quái gần thứ k, thiếu quái thì quay vòng» | 3 sói + 3 sói con = 6 đòn (≤ 8); a 34 mana/14000 ms tổng ×6,3; b ×7,2; c ×5,4 + trói 600 ms; sói con không đẻ tiếp | VS | High |
| TC-099-5-8 | AC-099-5-8 | Dây Trói Lan, 1 quái + 3 quái kề trong 3 ô | VS: «%s: dây lan đúng số quái kề, mỗi quái trói một lần» | a: lan 2 quái, trói 1200 ms; b: lan 3, 1000 ms; c: lan 2 trong 2,5 ô, 1600 ms; mỗi quái đúng 1 lần mỗi lần tung | VS | High |
| TC-099-5-9 | AC-099-5-9 | gấu 3 dạng, quái thường, tinh anh, quái cầm khiên | VS: `beasts.test.ts` «%s: dạng a, b, c giữ đủ 5 s», «tinh anh cũng bị giữ», «quái đang ra đòn hoặc đang biến hình không bị khựng cắt ngang; quái cầm khiên không khựng», «gấu: kéo quái về, không trừ máu; quái cầm khiên không bị kéo» | Gấu đứng 5000 ms, trừ 0 máu; a kéo 200 px/s vùng 160; b 240 px/s vùng 208; c thêm trói 200 ms mỗi đợt; quái khiên không bị kéo | VS | High |
| TC-099-5-10 | AC-099-5-10 | gấu cạnh boss 5 s | VS: `beasts.test.ts` «gấu đứng cạnh boss 5 s: boss không bị dời, không đổi mục tiêu» | Toạ độ boss lệch 0 do gấu; mục tiêu không đổi | VS | High |
| TC-099-5-11 | AC-099-5-11 | Thú Cây Nở, bé còn 50 % máu và 100 % máu | VS: `classKitBeastmaster.test.ts` «%s: phím, mana, hồi chiêu, đúng loại, sát thương, trói, thời gian» (ca Thú Cây, 3 vũ khí); «%s: bé đứng trong vùng hồi đúng phần máu tối đa, không quá máu» | Trói a 1200 / b 1000 / c 1800 ms; hồi tổng 6 % máu tối đa trong 3000 ms; máu không vượt tối đa | VS | High |
| TC-099-5-12 | AC-099-5-12 | Rừng Thú 3 dạng | VS: `classKitBeastmaster.test.ts` «%s: phím, mana, hồi chiêu, đúng loại, sát thương, trói, thời gian» (ca Rừng Thú, 3 vũ khí) | Vùng 5000 ms; thú cây nhỏ trói 500 (a) / 400 (b) / 700 ms (c) mỗi đợt; tổng ×4,0 / ×4,0 / ×3,75 | VS | High |
| TC-099-5-13 | AC-099-5-13 | Gọi Thú Lớn 3 dạng, quái trong tầm | VS: `classKitBeastmaster.test.ts` «%s: phím, mana, hồi chiêu, đúng loại, sát thương, trói, thời gian» (ca Gọi Thú Lớn, 3 vũ khí) | Hổ đứng yên 8000 ms; a 10 đòn ×9,0; b 5 đòn ×9,5; c 8 đòn ×8,0 + trói 300 ms; 44/46/46 mana | VS | High |
| TC-099-5-14 | AC-099-5-14 | Cây Sinh Mệnh 3 dạng, bé trong và ngoài vùng | VS: `classKitBeastmaster.test.ts` «%s: phím, mana, hồi chiêu, đúng loại, sát thương, trói, thời gian» (ca Cây Sinh Mệnh, 3 vũ khí); `beasts.test.ts` «hồi bé trong vùng theo nhịp, hai thú không cộng đôi; chủ rời thì tắt» | Cây đứng 6000 ms; hồi 12 % máu tối đa cho bé trong vùng, bé ngoài 0; trói b 1200 / c 2200 ms | VS | High |
| TC-099-5-15 | AC-099-5-15 | cấp 3, 9, 10, 20, 30, 40, 50 × 3 vũ khí | VS: `classKitBeastmaster.test.ts` «%s: 3–9 một chiêu nhập môn; mỗi mốc 10..50 thêm đúng 1 Sinh Vật + 1 Thực vật» | Cấp 3–9 kho đúng 1; 10/20/30/40/50 = 2/4/6/8/10 chiêu, 0 bản nhập môn; tối đa 3 chiêu ở K, L, SPACE | VS | High |
| TC-099-5-16 | AC-099-5-16 | 5 chiêu trói / gấu / cây trên boss | VS: `classKitBeastmaster.test.ts` «%s» (khối «boss: chiêu trói / gấu / cây không dời, sát thương vẫn nhận») | Boss nhận sát thương (chiêu có sát thương), bị trói 0 ms, không bị dời | VS | High |
| TC-099-5-17 | AC-099-5-17 | `skills.json`; bé cấp 1, 2 | VS: `introNewClass.test.ts` «số đúng bảng, tên "· Nhập môn", lấy hình của chiêu mốc 10», «AC-NM-1/2/4 · %s: cấp 1–2 trống; 3–9 chỉ ô K; cấp 10 chiêu mốc thay chỗ» | Đúng 1 dòng `wolf_call_intro`: K, `skill_k_intro`, `sinhvat`, 12 mana, 4500 ms, ×1,7, tầm 6 ô, `art` mốc 10; cấp 1–2 ô K/L/SPACE trống | VS | High |
| TC-099-5-18 | AC-099-5-18 | cấp 3 và 9 × 3 vũ khí, 1 quái, không đồ giảm hồi | VM: bấm K; bấm lại ở 4,0 s và 4,1 s giờ sim; đếm mana, sói, đòn | Trừ 12 mana; 1 sói cắn 1 lần, không trói, không sói con; 4,0 s chưa tung, 4,1 s tung được (hồi thực 4,05 s) ở 6 / 6 ca; L, SPACE trống | VM | High |
| TC-099-5-19 | AC-099-5-19 | cùng bé, quái thử không hệ, chí mạng 0 | VM: đo đòn nhập môn và Gọi Sói a mốc 10 | nhập môn = 0,85 × mốc 10 (ATK 100: 170 so 200; sai ≤ 1 HP) | VM | High |
| TC-099-5-20 | AC-099-5-20 | nhân vật cấp 1 đang ở `MQ01-03`; bản lưu cấp 6 chưa có chiêu | VS: `introNewClass.test.ts` «AC-NM-3 · %s cấp %i: nhân vật cũ tung K ngay, MQ01-03 bước 1 đạt 1/1», «AC-NM-6 · %s: bot chơi xong, không bước nào đứng» | Có chiêu ngay ở cấp 3 / 6; `MQ01-03` bước `skill` 1/1; `MQ01-01`..`04` bot xong, 0 bước đứng (trần 900 s) | VS | High |
| TC-099-5-21 | AC-099-5-20 | bé Gọi Thú mới, chơi liền `MQ01-01` → `MQ01-04` trên trình duyệt | TB: chơi bằng chỉ số thật, không buff thử | 4 / 4 nhiệm vụ hoàn thành, 0 bước đứng, chiêu K xuất hiện ngay khi lên cấp 3 | TB | High |
| TC-099-5-22 | AC-099-5-21 | cấp 9 → 10, có chiêu nhập môn ở K | VS: `introNewClass.test.ts` «AC-NM-1/2/4 · %s: cấp 1–2 trống; 3–9 chỉ ô K; cấp 10 chiêu mốc thay chỗ»; VM đóng mở lại game | Ô K = Gọi Sói `kit_beastmaster_sinhvat_10` [TẠM Ben]; 0 bản nhập môn trong kho; sau mở lại vẫn vậy | VS | High |
| TC-099-5-23 | AC-099-5-22 | chủ + 2 khách `?cls4`, bé Gọi Thú cấp 3 ở khách; relay `ws://localhost` | TB (3 trang): khách bấm K vào 1 quái; đọc máu quái, mana, hồi chiêu ở 3 máy | 3 / 3 máy thấy sói đúng chỗ rồi tan; quái mất máu đúng 1 lần (chủ tính); mana −12, hồi 4,05 s như chơi một mình | TB | High |
| TC-099-5-24 | AC-099-5-23, AC-099-11-2 | `cls4` tắt; 5 nghề cũ | `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts`; `git diff --stat v0.9.6 -- src/sim/golden` (mốc C8); `git diff v0.9.8 -- src/content/data/skills.json` | Golden và bitparity 100 %; diff golden so `v0.9.6` ≤ 1 dòng `scenarios.ts`; 0 số chiêu 5 nghề cũ đổi | VS | High |

## 6. US-099-6 · thú với boss và tinh anh

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-6-1 | AC-099-6-1 | 5 boss × 3 đường (chớp, vùng, nhịp) + thú nhỏ Còi | VS: `beasts.test.ts` «đủ 5 boss», «%s: 3 đường sát thương trừ máu boss; boss bất tử thì bị chặn», «%s: ăn hệ số của đúng bé gọi; khiên trước của trùm chặn»; `beastWeapons.test.ts` «sóng lên trùm được đếm: 3 đòn gọi 1 thú, thú cắn trùm và không được đếm» | Máu boss giảm đúng theo ATK + buff bé gọi; khiên / pha bất tử: 0 sát thương; 5 / 5 boss | VS | High |
| TC-099-6-2 | AC-099-6-2 | `t4Live` bật, Giáp Cỗ Máy boss | VM: đo sát thương thú lên boss và thanh Giáp trước / sau | Sát thương không bị trần Giáp; thanh Giáp thay đổi 0 | VM | High |
| TC-099-6-3 | AC-099-6-3 | đòn cuối do thú, ghế 0 và 1 | VS: `beasts.test.ts` «đòn cuối do thú tính cho bé gọi», «%s: đòn cuối lên quái và trùm tính cho bé gọi (ghế 1)» | Công hạ, EXP, đồ, bước nhiệm vụ tính cho bé gọi; quái tan thành đom đóm | VS | High |
| TC-099-6-4 | AC-099-6-3 | màn có nhiệm vụ đếm quái, bé Gọi Thú chỉ dùng chiêu | TB: hạ 5 quái bằng thú; xem tiến độ nhiệm vụ và EXP | Tiến độ +5, EXP cộng, đồ rơi vào Balo; không hình «chết», quái thành đom đóm | TB | Medium |
| TC-099-6-5 | AC-099-6-4 | bé mặc đồ, có cây, có buff vật bổ trợ, có pet; chim có nút `loi2.1` (PD-868) | VM: dựng `characterGear → applyGear → applyKit`; so đòn thú tính tay; đo đòn pet lên quái thường không có dấu rồi có dấu | Đòn thú = ATK đã cộng đúng 1 lần × hệ số (sai ≤ 1 HP). Đòn pet = 25 % ATK hiện tại của bé (sai ≤ 1), không chí mạng, không hệ số nghề, không buff của thú; buff vật bổ trợ vẫn vào pet như mọi nghề (Q-QC-099-5). Quái mang dấu: đòn thú và đòn pet đều × 1,06 (pet 100 → 106) | VM | High |

## 7. US-099-7 · bộ đồ Bạn Thú Giáp

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-7-1 | AC-099-7-1 | `sets.json` | VS: `beastmaster.test.ts` «22 mẫu: 6 Còi theo vùng, 3 guide_, 13 mẫu bộ Bạn Thú Giáp — tất cả và chỉ chúng có cls4Only (AC-099-7-1/8/12/13)» | «Bạn Thú Giáp», hệ `sinhvat`, `classAffinity = beastmaster`; 10 ô mặc + 3 vũ khí = 13 mẫu | VS | High |
| TC-099-7-2 | AC-099-7-2 | `setTiers.json`, `sets.json` | VS: `beastmasterLoot.test.ts` «AC-099-7-2: đủ mốc 2/4/6/8/10/12 và phần cộng mốc 2, không hiệu ứng số mới» | Nấc Xanh/Tím/Hoàng kim/Huyền thoại hệ số 1,1/1,2/1,3/1,4; 0 `colorByElement.sinhvat`; không cố định tím; thẻ món 0 chấm icon hệ | VS | High |
| TC-099-7-3 | AC-099-7-3 | 5 và 6 món; `elements` bật / tắt; đòn có hệ / không hệ | VS: `beastFriendSet.test.ts` «AC-099-7-3: đủ 6 món = +8 % chiêu hệ Sinh Vật khi `elements` bật; 5 món, `elements` tắt hoặc đòn không hệ = 0» | 6 món + `elements`: đòn Sinh Vật 200 → 216; 5 món / tắt / không hệ: 200 | VS | High |
| TC-099-7-4 | AC-099-7-4 | `cls4` bật, boss, tinh anh, xưởng, Thử Luyện | VS: `beastmasterLoot.test.ts` «AC-099-7-4: Gọi Thú rơi được mọi ô và đủ 3 vũ khí của bộ từ boss / tinh anh; ô nào cũng có công thức hoặc nguồn rơi» | 10 ô + 3 vũ khí đều rơi hoặc rèn được; 0 nguồn rơi mới, 0 hộp may rủi | VS | High |
| TC-099-7-5 | AC-099-7-5 | quà mốc, rương «chọn 1» | VS: `beastmasterLoot.test.ts` «AC-099-7-5: rương "chọn 1" và quà mốc có món bộ đều ra Bạn Thú Giáp» | Món đúng Bạn Thú Giáp, nhãn đúng tên bộ | VS | High |
| TC-099-7-6 | AC-099-7-6 | `cls4` tắt, 0 nhân vật Gọi Thú, 5 nghề | VS: `beastmasterLoot.test.ts` «%s: 0 mẫu cls4Only, 0 món bộ Bạn Thú Giáp từ mọi nguồn»; TB mở Balo | 0 mẫu của bộ rơi hoặc hiện trong Balo | VS | High |
| TC-099-7-7 | AC-099-7-7 | 13 mẫu, Balo 667×375 | TB: mở Balo với đủ 13 món; `tools/check-beastmaster-art.mjs`; Dom xem | 13 / 13 icon đọc được ở 44 px, cùng ý (mũ tai thú, áo choàng đuôi, bao tay vuốt, giày dấu chân); script thoát 0 | TB | Medium |
| TC-099-7-8 | AC-099-7-8 | `items.json` | VS: `beastmaster.test.ts` «22 mẫu: 6 Còi theo vùng, 3 guide_, 13 mẫu bộ Bạn Thú Giáp — tất cả và chỉ chúng có cls4Only (AC-099-7-1/8/12/13)» | Có `guide_whistle`, `guide_beaststaff`, `guide_vinewhip`, đúng loại, đủ tên, icon, chỉ số > 0 | VS | Medium |
| TC-099-7-9 | AC-099-7-9 | Còi / Trượng / Roi / không vũ khí; mọi mốc `MQxx-04`, `MQ10-03` | VS: `beastmasterLoot.test.ts` «AC-099-7-9: không cầm vũ khí → mỗi mốc cho guide_whistle, mặc được ngay, nhận đúng 1 lần», «AC-099-7-9: cầm Còi / Trượng / Roi → quà đúng loại, mặc được» | Đúng loại đang cầm; không cầm → `guide_whistle`; nhận đúng 1 lần; 0 lần quà thiếu vũ khí | VS | High |
| TC-099-7-10 | AC-099-7-10 | cùng mẫu, cấp, độ hiếm; Gọi Thú và Dược Sĩ | VS: `beastmasterLoot.test.ts` «AC-099-7-10: quà mốc của Gọi Thú mang biến thể energy (như Dược Sĩ), không rơi về attack» | Biến thể `energy` ở cả hai nghề; 0 `attack` | VS | High |
| TC-099-7-11 | AC-099-7-11 | đủ nguyên liệu, 14 công thức `byClass` | VS: `beastmaster.test.ts` «14 / 14 công thức theo nghề có Gọi Thú: vũ khí ra Còi của vùng, đồ ra đúng ô của Bạn Thú Giáp (AC-099-7-11)»; `beastmasterLoot.test.ts` «AC-099-7-11: rèn đủ 14 công thức theo nghề» | 14 / 14 rèn được: 6 ra Còi theo vùng, 8 ra đúng ô bộ; nguyên liệu, giá, tỉ lệ không đổi | VS | High |
| TC-099-7-12 | AC-099-7-12 | `items.json` | VS: `beastmaster.test.ts` «22 mẫu: 6 Còi theo vùng, 3 guide_, 13 mẫu bộ Bạn Thú Giáp — tất cả và chỉ chúng có cls4Only (AC-099-7-1/8/12/13)» | 6 mẫu `forest_/craft_moss_/mine_/swamp_/citadel_/castle_whistle` có mặt (+13 bộ, +3 `guide_` = 22) | VS | Medium |
| TC-099-7-13 | AC-099-7-13 | toàn bộ `items.json` | VS: `beastmaster.test.ts` «22 mẫu: 6 Còi theo vùng, 3 guide_, 13 mẫu bộ Bạn Thú Giáp — tất cả và chỉ chúng có cls4Only (AC-099-7-1/8/12/13)» | 100 % mẫu Gọi Thú có `cls4Only`; món dùng chung 0 cờ này | VS | High |
| TC-099-7-14 | AC-099-7-14 | 5 nghề cũ + Gọi Thú, `cls4` bật, seed cố định | VS: `beastmaster.test.ts` «5 nghề cũ và nguồn không theo nghề không bao giờ ra mẫu cls4Only; Gọi Thú không nhận mẫu cls2Only / cls3Only»; `beastmasterLoot.test.ts` «%s: 0 mẫu cls4Only…», «Gọi Thú: 0 mẫu cls2Only / cls3Only…», «%s: cùng hạt giống → giống từng món so với bảng không có món Gọi Thú»; VM đủ 10 000 lần mỗi nguồn nếu bài có sẵn ít hơn | 0 lần ra `cls4Only` ở 5 nghề cũ; 0 `cls2Only`/`cls3Only` ở Gọi Thú; 5 nghề cũ giống từng món với cùng seed | VS | High |
| TC-099-7-15 | AC-099-7-15 | bé Gọi Thú nhận `SQ-THU-03`, `SQ-THU-05`, `SQ-BANDO-05`, `classKit` bật | VS: `booksToPages.test.ts` «S99-14 chỗ trao · %s» (ca beastmaster) | Mỗi sách → 6 trang + trang sẵn có; 0 sách biến thể vào Balo; nhận đúng 1 lần | VS | High |
| TC-099-7-16 | AC-099-7-16 | rương `SQ-BANDO-03`, `-04` | VS: `booksToPages.test.ts` (chỗ trao); TB: mở rương, xem lựa chọn | Lựa chọn sách hiện icon trang + «6»; chọn → +6 trang; lựa chọn khác y như cũ | TB | High |
| TC-099-7-17 | AC-099-7-17 | Gọi Thú có 2 sách biến thể (dữ liệu thử), `classKit` bật | VS: `booksToPages.test.ts` «S99-14 sách đã có · $name»; VM: mở, đóng, mở lại | 2 cuốn → +12 trang đúng 1 lần; 0 sách biến thể; mở lại +0; `SAVE_VERSION` vẫn 6 | VS | High |
| TC-099-7-18 | AC-099-7-18 | 6 món + `elements`, Còi, quái thử hệ thường | VM: đo đòn thường, thú nhỏ, 1 chiêu Sinh Vật (so 5 món) | Đòn thường và thú nhỏ: +0 %; chiêu Sinh Vật: +8 % | VM | High |

## 8. US-099-8 · cây «Bầy Bạn Thú»

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-8-1 | AC-099-8-1 | `talents.json` | VS: `talentsBeastmaster.test.ts` «đúng 16 nút, khớp từng dòng; mở hết 23 điểm; không nhánh nào có Lối», «rẽ chọn 1: he1, vk3; tẩy gỡ khoá và chỉ tẩy nút của Gọi Thú» | 16 nút đúng id/giá/cổng/Requires/Excludes; tổng 23 điểm; `he1`, `vk3` chọn 1 | VS | High |
| TC-099-8-2 | AC-099-8-2 | cấp 10/20/30/40 × 4 Thử Luyện | VS: `talentsBeastmaster.test.ts` «4 Thử Luyện cùng vùng, cùng bước với các nghề cũ; đủ cấp thì nhận được», «điểm 2 / 5 / 8 / 12; điểm theo (bé, nghề): Thử Luyện nghề khác không tính», «bản lưu cũ chưa có cây này: không nút, không hiệu lực, không lỗi» | Điểm 2/5/8/12; `earned ≤ 12`; theo (bé, nghề); bản lưu cũ 0 lỗi | VS | High |
| TC-099-8-3 | AC-099-8-3 | build Đàn Sói, Bạn Cây, Gấu Giữ; 8 và 12 điểm | VS: `talentsBeastmaster.test.ts` «${name}: 8 rồi 12 điểm mở đúng danh sách», «ba build chênh Chiến lực ≤ 12 %» | 3 build mở đúng danh sách ở 8 và 12 điểm; lệch Chiến lực ≤ 12 % | VS | High |
| TC-099-8-4 | AC-099-8-4 | mua `loi1.2` | VS: `talentsBeastmaster.test.ts` «Sói Nhanh: Gọi Sói, Bầy Sói hồi × 0,97 ở cả ba vũ khí; Gọi Gấu và mọi chiêu khác không đổi»; `talentBeastmaster.test.ts` «Sói Nhanh: hồi Gọi Sói ngắn hơn 3 %» | Gọi Sói a: 5000 → 4850 trước giảm hồi; chiêu khác không đổi | VS | High |
| TC-099-8-5 | AC-099-8-5 | mua `loi1.3` | VS: `talentsBeastmaster.test.ts` «Sói Đàn: số sói +1 ở Gọi Sói và Bầy Sói; đòn thường không thêm đạn» | Gọi Sói 1 → 2 sói, Bầy Sói 3 → 4; đòn thường không thêm đạn | VS | High |
| TC-099-8-6 | AC-099-8-6 | `loi2.1`, 2 chim, 2 bé đánh, đòn thú, 1 pet; quái thường trong dấu và ngoài dấu (PD-868) | VS: `talentBeastmaster.test.ts` «AC-099-8-6 · Chim Sáng: quái trong dấu chịu +6 % từ đòn của bé; hai chim vẫn +6 %»; `beasts.test.ts` «%s: dấu chim tăng sát thương lên trùm đúng 6 %, 2 chim không cộng»; VM thêm đòn thú và đòn pet lên quái mang dấu | Trong dấu: đòn của mọi bé, đòn thú, đòn pet đều 100 → 106 (sai ≤ 1); 2 chim vẫn 106; quái ngoài dấu 100; không có nút `loi2.1` thì 100 | VS+VM | High |
| TC-099-8-7 | AC-099-8-7 | `he1.f0` hoặc `he1.f1` | VS: `talentBeastmaster.test.ts` «Gấu Chắn: gấu đứng 4 s, kéo quái, không trừ máu», «Dây Siết: quái trong vùng bị trói 3 s một lần» | Gấu phụ 4000 ms, 0 sát thương; Dây Siết 3000 ms một lần; mua cái này thì cái kia khoá | VS | High |
| TC-099-8-8 | AC-099-8-8 | Còi, `vk1.1`, `vk1.2` | VS: `talentBeastmaster.test.ts` «Còi Vang: sóng còi với xa thêm đúng nửa ô», «Còi Gấp: sóng còi và thú nhỏ bay nhanh hơn 6 %» | Tầm 5 → 5,5 ô; đạn 480 → 509 px/s | VS | High |
| TC-099-8-9 | AC-099-8-9 | Trượng, `vk2.1`, `vk2.2` | VS: `talentBeastmaster.test.ts` «Chỉ Thú: đòn thường +8 %», «Chỉ Rộng: quái cách tâm nổ thêm nửa ô cũng trúng» | Đòn thường (và sói chớp khi cầm Trượng) × 1,08; vùng nổ 64 → 96 px; Roi Dây Trượng 112 → 144 | VS | High |
| TC-099-8-10 | AC-099-8-10 | Roi, `vk3.1`, `vk3.f0`, `vk3.f1`; bạn 160 và 161 px | VS: `talentBeastmaster.test.ts` «Roi Dài: tầm quất 3 ô lên 3,5 ô», «Roi Trói: trói 600 ms thay vì 500», «Roi Hoa: trúng thì hồi 1 % máu tối đa cho chính bé (chơi một mình), giãn 2 s», «Roi Hoa: đánh hụt hoặc không có nút thì không hồi», «Roi Hoa: bạn trong 160 px được hồi, bạn xa hơn và bạn ngã thì không» | Tầm 192 → 224; trói 600; hồi 1 % (cả bé cầm Roi), giãn 2000 ms, hụt 0; hai nút cuối chọn 1 | VS | High |
| TC-099-8-11 | AC-099-8-11 | có nút Còi, cầm Trượng / Roi và ngược lại | VS: `talentsBeastmaster.test.ts` «AC-099-8-11 · cầm vũ khí khác loại: y như chưa mua» | Chỉ số, tầm, hành vi bằng hệt bản chưa mua | VS | High |
| TC-099-8-12 | AC-099-8-12 | 3 nút `ht1.*`, 3 vũ khí | VS: `talentsBeastmaster.test.ts` «AC-099-8-12 · def +7,5 %, tốc +6 %, hồi máu +0,0075 với mọi vũ khí» | `def` × 1,075; tốc +6 %; hồi +0,0075 (0,75 %) | VS | High |
| TC-099-8-13 | AC-099-8-13 | 667×375, 932×430 | ES: `talent_ring_goithu.spec.ts` «1 khung, 16 nút, …», «0 cuộn dọc, nút nhỏ ≥ 44 lớn ≥ 56, …», «chạm lần 1 chọn, lần 2 mua đúng một lần; …» | 16 nút ≥ 44 px, 0 cuộn dọc, 0 chồng, mua đúng 1 lần; icon trước chữ; vẽ khác 5 cây kia (đối chiếu ảnh) | ES | High |

## 9. US-099-9 · một mình, chơi chung, máy cũ, đổi chủ

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-9-1 | AC-099-9-1 | 1 bé, 11 chiêu (10 mốc + nhập môn), máu 50 % | VM: tung lần lượt từng chiêu, đếm đòn / hồi / dấu | 11 / 11 có tác dụng; hồi thú cây, cây lớn cộng cho chính bé | VM | High |
| TC-099-9-2 | AC-099-9-2 | chủ + 2 khách `?cls4`, relay cục bộ | TB: 1 khách gọi gấu; đọc 3 máy | 3 / 3 thấy gấu đúng chỗ, 5 s; kéo / sát thương / dấu chỉ chủ tính (máu quái bằng nhau 3 máy) | TB | High |
| TC-099-9-3 | AC-099-9-3 | khách là Gọi Thú, trễ giả RTT 220 ms | TB: giữ trễ bằng relay cục bộ; khách tung chiêu hạ quái | Công hạ tính cho khách; lệch hình giữa 2 máy ≤ 1 ô (64) [TẠM Ben] | TB | High |
| TC-099-9-4 | AC-099-9-4 | 1 máy `cls4` tắt (0.9.8 hoặc 0.9.9) vào phòng có bé Gọi Thú | VS: `cls4.test.ts` «khách 0.9.8 / 0.9.6 trong phòng có Gọi Thú: chặn», «chủ phòng thiếu cờ: chặn»; `lobbyStart.test.ts` «Gọi Thú: khách đủ cờ → có start; khách thiếu `cls4` (0.9.8) → không»; `partyInviteCls4.test.ts` (4 ca) | Ghế 🔒, ván không bắt đầu; máy thiếu cờ không nhận `start` chứa `beastmaster` / vũ khí mới; lời mời giữa ván bị chặn 🔄 | VS | High |
| TC-099-9-5 | AC-099-9-4 | 1 máy app `v0.9.8` thật + 2 máy 0.9.9 | TB: 3 trang, trang cũ chạy worktree `v0.9.8`, cùng relay cục bộ | Không treo, không `pageerror`; 🔒 và ván không bắt đầu; bỏ bé Gọi Thú thì bắt đầu được | TB | High |
| TC-099-9-6 | AC-099-9-5 | chủ tắt `cls4`, khách bật | VS: `cls4.test.ts` «chủ thiếu cờ: khách bị khoá Gọi Thú (không khoá nghề khác), ván không bắt đầu»; TB 2 trang | Khách không chọn được Gọi Thú trong phòng (🔒), nghề khác chọn được | VS | High |
| TC-099-9-7 | AC-099-9-6 | tin `hello` | VS: `helloX.test.ts` «bật cls4 cùng mọi cờ khác: f ≤ 8, cls4 đi ở x, máy 0.9.6 vẫn nhận được hello», «máy mới gộp x vào cờ của thành viên», «không bật cls4: tin hello y như trước (không có khoá x); PROTOCOL_VERSION giữ 6»; `beastNet.test.ts` «phòng không gọi thú: không ảnh nào có khoá bt» | `PROTOCOL_VERSION = 6`; `cls4` ở `hello.x`, không ở `hello.f`; phòng không Gọi Thú: 0 khoá `bt`, tin như 0.9.8 | VS | High |
| TC-099-9-8 | AC-099-9-7 | 3 Gọi Thú gọi vật thú liên tục 60 s | VS: `beastNetSize.test.ts` «gọi thú liên tục 60 giây (dồn quái %s): ≤ 4 thú, mọi tin dưới trần, không bỏ phần nào, bt thêm ≤ 2 KB», «ca nặng nhất: mọi quái cùng đổi, 4 thú + 24 thú chớp: ảnh xin lại lọt, bt nguyên trong phần đầu» | Tối đa 4 vật thú; `bt` thêm ≤ 2048 byte; 0 phần tin bị bỏ | VS | High |
| TC-099-9-9 | AC-099-9-8 | gấu đang đứng, đóng trang chủ phòng; khách lên làm chủ | VS: `beastNet.test.ts` «khách lên làm chủ: 0 thú, quái không bị kéo, hồi chiêu giữ nguyên; ảnh của chủ mới làm thú tan ở máy khác»; TB 3 trang đổi chủ thật | Sau đổi chủ: 0 thú, không nhân đôi, hồi chiêu giữ nguyên, chiêu mới dùng được, 0 lỗi console | TB | High |
| TC-099-9-10 | AC-099-9-9 | ván nhóm đang chạy | TB: mở Balo, đổi chiêu, vũ khí, cây | 🔒 như nghề cũ; 0 thay đổi sau khi đóng | TB | Medium |
| TC-099-9-11 | AC-099-9-2, AC-099-2-5 | khách Gọi Thú đang có gấu, rớt mạng (đóng socket) 10 s rồi nối lại | TB 3 trang: ngắt relay của khách, chờ 10 s, nối lại / «Về đội» | Gấu của khách tắt khi ghế rời; nối lại không hiện thú cũ, không nhân đôi; chiêu dùng được; 0 lỗi console | TB | High |
| TC-099-9-12 | AC-099-9-2 | bé Gọi Thú đứng trong Làng chung, 2 máy | TB: vào làng, đổi chiêu, gọi thử Gọi Thú như với nghề cũ (không có luật riêng, PD-859), xem máy kia | 0 lỗi; máy kia thấy đúng chân dung và vũ khí. Máy kia có thấy thú ở làng hay không: **ghi lại, không tính Không đạt** (PD-859) | TB | Medium |
| TC-099-9-13 | AC-099-9-10 | `?cls4`; phòng đủ bạn: 1 bé Gọi Thú + 1 máy không chơi được nghề này (app `v0.9.8` hoặc thiếu `cls4`); 667×375 và 932×430; 2 lượt: bé bị khoá là khách, rồi là chủ phòng | TB 2 trang (relay `ws://localhost`); VM: hàm cho phép bắt đầu trả «chưa» khi có nghề còn khoá. **TBD ở 0.9.9 · làm ở 1.0.0 trước khi bật cờ (PD-869)**; PIC Helen | Nút «Bắt đầu» của chủ phòng có `aria-disabled`, mờ, góc nút 🔒 (không phải 👤+); chờ 5 s: 0 lần đếm 3-2-1, 0 tin `start`; không thêm chữ trên màn; cuộn dọc 0 px | TB | High |
| TC-099-9-14 | AC-099-9-11 | như 9-13; giảm chuyển động tắt rồi bật | TB: chạm nút mờ; ghi âm đọc và quay dòng của bé bị khoá. **TBD ở 0.9.9 · 1.0.0 (PD-869)**; PIC Helen | Tắt giảm chuyển động: nút rung nhẹ, dòng bé bị khoá nháy 🔒🔄. Bật: 0 rung, viền đứng yên. Cả hai: đọc «Có bạn chưa vào được. Đổi nhân vật nhé»; ván không bắt đầu | TB | High |
| TC-099-9-15 | AC-099-9-12 | như 9-13; (a) bé bị khoá có 2 nhân vật (Gọi Thú + nghề máy kia chơi được), 2 lượt khách / chủ phòng; (b) bé chỉ có 1 nhân vật | TB 2 trang: (a) chạm chân dung khác ở hàng đổi nhân vật; (b) chạm nút mờ. **TBD ở 0.9.9 · 1.0.0 (PD-869)**; PIC Helen | (a) Gọi Thú vẫn 🔒; đổi xong nút chủ phòng sáng lại, bấm thì đếm 3-2-1 và vào ván. (b) Nút giữ mờ, vẫn đọc câu; máy kia cập nhật (🔄) xong thì nút sáng | TB | High |
| TC-099-9-16 | AC-099-9-13 | mọi máy trong phòng chơi được mọi nghề có trong phòng (2 máy `?cls4`, 1 bé Gọi Thú); đối chứng: phòng 2 bé nghề cũ | TB 2 trang: vào phòng, chụp 667×375 và 932×430, bấm «Bắt đầu». **TBD ở 0.9.9 · 1.0.0 (PD-869)**; PIC Helen | 0 biểu tượng 🔒, 0 nút mờ do nghề; đếm 3-2-1 và vào ván như hiện nay | TB | Medium |

## 10. US-099-10 · HUD, hình, giảm chuyển động, máy yếu, an toàn trẻ

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-10-1 | AC-099-10-1 | 667×375 và 932×430, 10 điểm gắn hình | TB: chụp thẻ nghề, HUD, chân dung đội, nút J, popup đòn thường, nút chiêu, đạn 3 vũ khí, trúng đòn, hạt hạ quái, màn kết quả | 10 / 10 hình thật Gọi Thú; 0 emoji, 0 hình nghề khác (danh sách 20 ảnh) | TB | High |
| TC-099-10-2 | AC-099-10-2 | atlas đã dựng | `node tools/check-beastmaster-art.mjs`; VS: `heroLazy.test.ts` «S99-05: icon và hiệu ứng riêng của Người Gọi Thú: 5 nghề cũ không nạp, bé Gọi Thú nạp đủ» | Script thoát 0 (0 thiếu clip đứng/chạy/đánh/gọi/ngã × 3 vũ khí và 7 hình thú) | VS | High |
| TC-099-10-3 | AC-099-10-3 | vật thú đè lên bé | TB: ảnh đo alpha vùng thú khi đè và khi không | Thú mờ còn 50 % [TẠM Dom]; vẫn thấy bé | TB | Medium |
| TC-099-10-4 | AC-099-10-4 | mọi hình thú, 667×375 | TB: ảnh; đo bounding box theo đơn vị sim | Sói, chim, thú nhỏ ≤ 64 × 64; gấu, hổ, cây ≤ 128 × 128; không đè nút / HUD | TB | Medium |
| TC-099-10-5 | AC-099-10-5 | clip cắn, clip tan | Dom + Mia xem ảnh / video trên máy thật | Thú ngầu, giáp + mắt neon, không dễ thương; 0 máu, 0 vết thương; tan thành dấu chân sáng, không «chết» | MT | Medium |
| TC-099-10-6 | AC-099-10-6 | `prefers-reduced-motion: reduce` | TB: 2 ảnh ở khung 0 và 300 ms sau khi tung; đo rung màn | Sói hiện tại đích ≤ 300 ms, không bay, 0 nhấp nháy, 0 rung; sát thương như không giảm chuyển động | TB | High |
| TC-099-10-7 | AC-099-10-7 | 3 bé Gọi Thú, máy thấp, 667×375, 60 s | 0.9.9: `BENCH=1 BENCH_N=3` trên máy rảnh; đếm hạt/vòng. 1.0.0: đo fps trên máy thật (PD-867) | 0.9.9: ≥ 30 fps ở bench; hạt + vòng ≤ 60 đồng thời; kết quả sim trùng giữa cấu hình cao và thấp. **Phần máy thật: TBD · chờ 1.0.0, trước khi mở cờ (PD-867)**, không tính Đạt cho phần này | MT | High |
| TC-099-10-8 | AC-099-10-8 | 3 ô chiêu, 2 cỡ màn | TB: đo nút, ảnh hồi chiêu | Icon đúng chiêu; nút ≥ 44 px; hồi chiêu hiện như nghề khác; 0 nút mới | TB | Medium |
| TC-099-10-9 | AC-099-10-9 | mọi chuỗi của nghề: tên, mô tả, `aria` | VS: `talentsBeastmaster.test.ts` «AC-099-10-9 · chữ của cây: …»; VM quét chiêu, vũ khí, bộ đồ, thẻ nghề | 0 chữ «giết»; mô tả chiêu ≤ 12 từ; 0 chat chữ, 0 dữ liệu cá nhân; không ô đặt tên thú | VM | High |
| TC-099-10-10 | AC-099-10-10 | co-op 3 bé, 6 loại thú | VS: `beasts.test.ts` «thú không trói, không đẩy bé khác» | Bé khác không bị sát thương, trói, kéo (toạ độ, máu không đổi do thú) | VS | High |

## 11. US-099-11 · điều kiện chung

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-11-1 | AC-099-11-1 | `wk/jv099b` | `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts --maxWorkers=1`; `git diff --stat v0.9.6 -- src/sim/golden` (PD-856, US-099 v1.10) | 100 % đạt; diff tối đa 1 dòng `scenarios.ts` (kiểu vũ khí) | VS | High |
| TC-099-11-2 | AC-099-11-2 | 5 nghề cũ, `cls4` và `elements` tắt | VS: `beasts.test.ts` «6 loại thú trong phòng trống 10 s: rng như không gọi»; golden (TC-099-11-1) | Hành vi, số, thứ tự rút `rng` giống 0.9.8 từng bit | VS | High |
| TC-099-11-3 | AC-099-11-3 | mã sau gộp | `node tools/check-boundaries.mjs`; `npx tsc --noEmit`; `npm run build` | 3 lệnh thoát 0, 0 lỗi | VS | High |
| TC-099-11-4 | AC-099-11-4 | bench 5 vùng × 3 vũ khí × seed s7–s9 = 45 lượt, đối chứng Pháp Sư + Xạ thủ, Chromium, 2 vòng | **TBD ở 0.9.9 · chờ 1.0.0, trước khi mở cờ (PD-867)**; PIC Helen. Khi tới lượt: đo trên **máy rảnh** theo `NGUONG-DO-NGHE-AN.md` 3b / S99-06, đủ 2 vòng | Mỗi ngưỡng ghi Đạt / Không đạt kèm số đo; không bỏ trống ô | MT | High |
| TC-099-11-5 | AC-099-11-5 | bot một mình và 3 bé | VM: bot chạy ván `gen:forest` 1 và 3 bé, đếm chiêu thú | ≥ 1 lần gọi thú mỗi ván; 0 ngoại lệ, 0 lượt kẹt | VM | High |
| TC-099-11-6 | AC-099-11-6 | tệp US-099 đã đổi số / AC | Đối chiếu Lịch sử US-099 với danh sách «TC kéo theo» và TC của tệp này | Mỗi AC / số đổi có TC cập nhật; 0 mục kéo theo thiếu TC (1-7, 2-1, 2-6, 9-7, 7-2, 7-17, 5-18, 4-5, 7-18, 8-10, 10-5, 9-6 đã có) | VM | Low |

## 12. Ca biên chéo (rớt mạng, bản lưu, cờ, khung hình, n=1)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-099-X-1 | AC-099-1-6, AC-099-2-8 | bản 4 → 6 rồi chơi tiếp, bé Gọi Thú tạo sau khi nâng | VM: nâng bản 4 (chưa có `beastmaster`), tạo bé Gọi Thú, xuất, nhập lại | Bản 6 mở 2 lần không đổi; 5 nghề cũ giữ nguyên; bé mới còn nguyên | VM | Medium |
| TC-099-X-2 | AC-099-1-7, AC-099-9-4 | bé Gọi Thú đổi máy: máy cũ 0.9.8 đang có tài khoản, đồng bộ lên máy chủ tài khoản **cục bộ** | TB: máy 0.9.9 đẩy, máy 0.9.8 kéo | 0.9.8: 🔄, không đè, không nhập nửa chừng; máy 0.9.9 không mất dữ liệu | TB | High |
| TC-099-X-3 | AC-099-1-2, AC-099-7-6 | `cls4` tắt, chơi 1 màn đủ quái với 5 nghề cũ | TB: ảnh chọn nghề, Balo, HUD so 0.9.8 | 0 chữ / hình Gọi Thú, 0 tải atlas `beasts` / `fx_beastmaster` | TB | Medium |
| TC-099-X-4 | AC-099-1-4, AC-099-10-8 | 667×375 có `--sa-b 21px` và 932×430, tai thỏ `?sa=0,44,21,44` | TB: thẻ nghề, HUD, Balo, cây, popup | 0 cuộn dọc, nút ≥ 44 px, không nút khuất sau vùng an toàn | TB | High |
| TC-099-X-5 | AC-099-11-2 | n=1: 5 nghề cũ, seed golden | golden (TC-099-11-1) | n=1 giữ từng bit | VS | High |
| TC-099-X-6 | AC-099-2-10, AC-099-9-2 | khách vào giữa ván khi gấu đang đứng | TB: khách thứ 3 vào phòng giữa hạn gấu | Khách mới thấy gấu đúng chỗ và hạn còn lại (lệch ≤ 1 s); hết hạn tan cùng lúc | TB | Medium |

## 13. Chia lô chạy (khoảng 40 ca mỗi lô)

| Lô | Số TC | Cần | TC |
|---|---|---|---|
| L1 · vitest có sẵn (US 1–5) | 42 | máy chạy được khi có tải; từng tệp, `--maxWorkers=2` | TC-099-1-1, TC-099-1-7, TC-099-1-10, TC-099-2-1, TC-099-2-2, TC-099-2-4, TC-099-2-5, TC-099-2-7, TC-099-2-8, TC-099-2-9, TC-099-2-10, TC-099-2-12, TC-099-3-1, TC-099-3-2, TC-099-3-3, TC-099-4-1, TC-099-4-2, TC-099-4-3, TC-099-4-4, TC-099-4-6, TC-099-4-7, TC-099-4-8, TC-099-4-9, TC-099-5-1, TC-099-5-2, TC-099-5-3, TC-099-5-4, TC-099-5-6, TC-099-5-7, TC-099-5-8, TC-099-5-9, TC-099-5-10, TC-099-5-11, TC-099-5-12, TC-099-5-13, TC-099-5-14, TC-099-5-15, TC-099-5-16, TC-099-5-17, TC-099-5-20, TC-099-5-22, TC-099-5-24 |
| L2 · vitest có sẵn (US 6–11, ca biên) | 38 | như L1; golden `--maxWorkers=1` | TC-099-6-1, TC-099-6-3, TC-099-7-1, TC-099-7-2, TC-099-7-3, TC-099-7-4, TC-099-7-5, TC-099-7-6, TC-099-7-8, TC-099-7-9, TC-099-7-10, TC-099-7-11, TC-099-7-12, TC-099-7-13, TC-099-7-14, TC-099-7-15, TC-099-7-17, TC-099-8-1, TC-099-8-2, TC-099-8-3, TC-099-8-4, TC-099-8-5, TC-099-8-7, TC-099-8-8, TC-099-8-9, TC-099-8-10, TC-099-8-11, TC-099-8-12, TC-099-9-4, TC-099-9-6, TC-099-9-7, TC-099-9-8, TC-099-10-2, TC-099-10-10, TC-099-11-1, TC-099-11-2, TC-099-11-3, TC-099-X-5 |
| L3 · vitest cần viết + e2e có sẵn | 21 | như L1; e2e `--workers=1`, PW_PORT riêng | TC-099-1-2, TC-099-1-4, TC-099-1-5, TC-099-1-6, TC-099-1-8, TC-099-1-11, TC-099-3-5, TC-099-4-5, TC-099-5-5, TC-099-5-18, TC-099-5-19, TC-099-6-2, TC-099-6-5, TC-099-7-18, TC-099-8-6, TC-099-8-13, TC-099-9-1, TC-099-10-9, TC-099-11-5, TC-099-11-6, TC-099-X-1 |
| L4 · trình duyệt | 33 | **máy rảnh** cho ca 2–3 máy (2-12/13, 5-23, 9-*, X-6); relay chỉ `ws://localhost` | TC-099-1-3, TC-099-1-9, TC-099-2-3, TC-099-2-6, TC-099-2-11, TC-099-2-13, TC-099-3-4, TC-099-3-6, TC-099-5-21, TC-099-5-23, TC-099-6-4, TC-099-7-7, TC-099-7-16, TC-099-9-2, TC-099-9-3, TC-099-9-5, TC-099-9-9, TC-099-9-10, TC-099-9-11, TC-099-9-12, TC-099-9-13, TC-099-9-14, TC-099-9-15, TC-099-9-16, TC-099-10-1, TC-099-10-3, TC-099-10-4, TC-099-10-6, TC-099-10-8, TC-099-X-2, TC-099-X-3, TC-099-X-4, TC-099-X-6 |
| L5 · máy rảnh / máy thật | 3 | 0.9.9: bench fps, Dom + Mia xem trên điện thoại thật; TBD chờ 1.0.0 (PD-867): TC-099-11-4 (45 lượt) và phần fps máy thật của TC-099-10-7 | TC-099-10-5, TC-099-10-7, TC-099-11-4 |

**Sau v1.03 (K-260101-30), so với kết quả đã có của Helen:**

| Ca | Lô | Việc | Vì sao |
|---|---|---|---|
| Ca TC-099-4-3 | L1 | **Chấm lại** (Pass\* → theo mốc mới) | Đã đo: 320 trúng, trúng tới 365 |
| Ca TC-099-4-7 | L1 | **Chạy lại** 2 mốc 208, 209 | Mới đo 193 trúng, 214 trượt; chưa đo đúng biên |
| Ca TC-099-6-5 | L3 | **Chấm lại** (Pass\* → theo PD-868) | Đã đo: thú 600 / 780, pet 75 / 98, pet 100 → 106 |
| Ca TC-099-8-6 | L2 → L3 | **Chạy thêm** đòn thú lên quái mang dấu; đòn bé giữ kết quả, đòn pet chấm lại theo số đo ở 6-5 | Đòn thú trong dấu chưa có số đo |
| Ca TC-099-9-13..16 | L4 | **TBD ở 0.9.9**, chạy ở 1.0.0 | PD-869 |

Lệnh gốc L1, L2 (chạy ở worktree mã; từng tệp, không `vitest related`):

```sh
npx vitest run src/services/local/beastmaster.test.ts src/services/local/beastmasterLoot.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000
npx vitest run src/sim/beasts.test.ts src/sim/beastWeapons.test.ts src/sim/classKitBeastmaster.test.ts src/sim/introNewClass.test.ts src/sim/talentBeastmaster.test.ts src/sim/beastFriendSet.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000
npx vitest run src/domain/character/talentsBeastmaster.test.ts src/party/beastNet.test.ts src/party/beastNetSize.test.ts src/party/cls4.test.ts src/net/helloX.test.ts src/ui/partyInviteCls4.test.ts src/ui/lobbyStart.test.ts src/game/scenes/beastPause937.test.ts src/game/assets/heroLazy.test.ts src/services/local/booksToPages.test.ts --pool=forks --maxWorkers=2
PW_PORT=<riêng> npx playwright test --project=chromium --workers=1 tests/e2e/beastmaster_ui_099.spec.ts tests/e2e/talent_ring_goithu.spec.ts
```

## 14. Đối chiếu AC ↔ TC (118 / 118, AC chưa phủ: 0)

| AC | TC |
|---|---|
| AC-099-1-1 | TC-099-1-1 |
| AC-099-1-2 | TC-099-1-2, TC-099-1-3, TC-099-X-3 |
| AC-099-1-3 | TC-099-1-4 |
| AC-099-1-4 | TC-099-1-5, TC-099-X-4 |
| AC-099-1-5 | TC-099-1-6 |
| AC-099-1-6 | TC-099-1-7, TC-099-1-8, TC-099-X-1 |
| AC-099-1-7 | TC-099-1-9, TC-099-1-10, TC-099-X-2 |
| AC-099-1-8 | TC-099-1-11 |
| AC-099-2-1 | TC-099-2-1 |
| AC-099-2-2 | TC-099-2-2, TC-099-2-3 |
| AC-099-2-3 | TC-099-2-4 |
| AC-099-2-4 | TC-099-2-5, TC-099-2-6 |
| AC-099-2-5 | TC-099-2-7, TC-099-9-11 |
| AC-099-2-6 | TC-099-2-8 |
| AC-099-2-7 | TC-099-2-9 |
| AC-099-2-8 | TC-099-2-10, TC-099-X-1 |
| AC-099-2-9 | TC-099-2-11 |
| AC-099-2-10 | TC-099-2-12, TC-099-2-13, TC-099-X-6 |
| AC-099-3-1 | TC-099-3-1 |
| AC-099-3-2 | TC-099-3-2, TC-099-3-4 |
| AC-099-3-3 | TC-099-3-3, TC-099-3-4 |
| AC-099-3-4 | TC-099-3-5 |
| AC-099-3-5 | TC-099-3-6 |
| AC-099-4-1 | TC-099-4-1 |
| AC-099-4-2 | TC-099-4-2 |
| AC-099-4-3 | TC-099-4-3 |
| AC-099-4-4 | TC-099-4-4 |
| AC-099-4-5 | TC-099-4-5 |
| AC-099-4-6 | TC-099-4-6 |
| AC-099-4-7 | TC-099-4-7, TC-099-4-9 |
| AC-099-4-8 | TC-099-4-8 |
| AC-099-5-1 | TC-099-5-1 |
| AC-099-5-2 | TC-099-5-2 |
| AC-099-5-3 | TC-099-5-3 |
| AC-099-5-4 | TC-099-5-4 |
| AC-099-5-5 | TC-099-5-5 |
| AC-099-5-6 | TC-099-5-6 |
| AC-099-5-7 | TC-099-5-7 |
| AC-099-5-8 | TC-099-5-8 |
| AC-099-5-9 | TC-099-5-9 |
| AC-099-5-10 | TC-099-5-10 |
| AC-099-5-11 | TC-099-5-11 |
| AC-099-5-12 | TC-099-5-12 |
| AC-099-5-13 | TC-099-5-13 |
| AC-099-5-14 | TC-099-5-14 |
| AC-099-5-15 | TC-099-5-15 |
| AC-099-5-16 | TC-099-5-16 |
| AC-099-5-17 | TC-099-5-17 |
| AC-099-5-18 | TC-099-5-18 |
| AC-099-5-19 | TC-099-5-19 |
| AC-099-5-20 | TC-099-5-20, TC-099-5-21 |
| AC-099-5-21 | TC-099-5-22 |
| AC-099-5-22 | TC-099-5-23 |
| AC-099-5-23 | TC-099-5-24 |
| AC-099-6-1 | TC-099-6-1 |
| AC-099-6-2 | TC-099-6-2 |
| AC-099-6-3 | TC-099-6-3, TC-099-6-4 |
| AC-099-6-4 | TC-099-6-5 |
| AC-099-7-1 | TC-099-7-1 |
| AC-099-7-2 | TC-099-7-2 |
| AC-099-7-3 | TC-099-7-3 |
| AC-099-7-4 | TC-099-7-4 |
| AC-099-7-5 | TC-099-7-5 |
| AC-099-7-6 | TC-099-7-6, TC-099-X-3 |
| AC-099-7-7 | TC-099-7-7 |
| AC-099-7-8 | TC-099-7-8 |
| AC-099-7-9 | TC-099-7-9 |
| AC-099-7-10 | TC-099-7-10 |
| AC-099-7-11 | TC-099-7-11 |
| AC-099-7-12 | TC-099-7-12 |
| AC-099-7-13 | TC-099-7-13 |
| AC-099-7-14 | TC-099-7-14 |
| AC-099-7-15 | TC-099-7-15 |
| AC-099-7-16 | TC-099-7-16 |
| AC-099-7-17 | TC-099-7-17 |
| AC-099-7-18 | TC-099-7-18 |
| AC-099-8-1 | TC-099-8-1 |
| AC-099-8-2 | TC-099-8-2 |
| AC-099-8-3 | TC-099-8-3 |
| AC-099-8-4 | TC-099-8-4 |
| AC-099-8-5 | TC-099-8-5 |
| AC-099-8-6 | TC-099-8-6 |
| AC-099-8-7 | TC-099-8-7 |
| AC-099-8-8 | TC-099-8-8 |
| AC-099-8-9 | TC-099-8-9 |
| AC-099-8-10 | TC-099-8-10 |
| AC-099-8-11 | TC-099-8-11 |
| AC-099-8-12 | TC-099-8-12 |
| AC-099-8-13 | TC-099-8-13 |
| AC-099-9-1 | TC-099-9-1 |
| AC-099-9-2 | TC-099-9-2, TC-099-9-11, TC-099-9-12, TC-099-X-6 |
| AC-099-9-3 | TC-099-9-3 |
| AC-099-9-4 | TC-099-9-4, TC-099-9-5, TC-099-X-2 |
| AC-099-9-5 | TC-099-9-6 |
| AC-099-9-6 | TC-099-9-7 |
| AC-099-9-7 | TC-099-9-8 |
| AC-099-9-8 | TC-099-9-9 |
| AC-099-9-9 | TC-099-9-10 |
| AC-099-9-10 | TC-099-9-13 |
| AC-099-9-11 | TC-099-9-14 |
| AC-099-9-12 | TC-099-9-15 |
| AC-099-9-13 | TC-099-9-16 |
| AC-099-10-1 | TC-099-10-1 |
| AC-099-10-2 | TC-099-10-2 |
| AC-099-10-3 | TC-099-10-3 |
| AC-099-10-4 | TC-099-10-4 |
| AC-099-10-5 | TC-099-10-5 |
| AC-099-10-6 | TC-099-10-6 |
| AC-099-10-7 | TC-099-10-7 |
| AC-099-10-8 | TC-099-10-8, TC-099-X-4 |
| AC-099-10-9 | TC-099-10-9 |
| AC-099-10-10 | TC-099-10-10 |
| AC-099-11-1 | TC-099-11-1 |
| AC-099-11-2 | TC-099-5-24, TC-099-11-2, TC-099-X-5 |
| AC-099-11-3 | TC-099-11-3 |
| AC-099-11-4 | TC-099-11-4 |
| AC-099-11-5 | TC-099-11-5 |
| AC-099-11-6 | TC-099-11-6 |

## 15. Câu hỏi cho BA / PO (TC làm theo mặc định, không chặn)

| Mã | Hỏi | Ai | Mặc định trong TC |
|---|---|---|---|
| Q-QC-099-1 | AC-099-11-1 so golden với `v0.9.8`; luật chung của đội so với `v0.9.6`. Mốc nào? | Ben | **Đóng (PD-856: so `v0.9.6`)** |
| Q-QC-099-2 | AC-099-1-2 «ảnh màn giống 0.9.8»: ngưỡng lệch? | Celine | **Đóng (PD-857: ≤ 1 %, mốc thẻ `v0.9.8` hoặc đầu `rc/0.9.8`)** |
| Q-QC-099-3 | AC-099-5-5 chim soi bẫy ẩn chưa có bài tự động; màn nào chắc chắn có bẫy ẩn để kiểm? | Ben | **Đóng (PD-858: màn thử vitest, ảnh ở «Hành lang bẫy»)** |
| Q-QC-099-4 | AC-099-9-9 «khoá như nghề cũ» với Gọi Thú ở làng: làng có cho tung chiêu không? | Celine | **Đóng (PD-859: như nghề cũ, thú ở làng chỉ ghi lại)** |
| Q-QC-099-5 | AC-099-6-4 ghi «pet không hưởng chỉ số, đồ, cây» nhưng mã (`pet.ts`) lấy 25 % ATK của bé, ATK này đã gồm đồ và cây, như mọi nghề. Giữ chữ nào? | Celine, Mia | TC-6-5 chấm theo mã (25 % ATK hiện tại); đề xuất BA ghi «pet không hưởng hệ số nghề và không cộng hai lần» |
| Q-QC-099-6 | AC-099-2-9 còn ghi «Pet vẫn đi theo, không đánh», trái AC-099-6-4 (pet đánh 25 % công) và game từ 0.9.6. Sửa chữ AC thành «gọi thú không đổi cách pet đi theo và đánh»? | Mia | Mặc định TC: sửa theo AC-099-6-4 (TC-099-2-11) |

## 16. Lệnh đếm (chạy ở gốc repo)

```sh
python3 - <<'PY'
import re,subprocess
us=subprocess.check_output(['git','show','origin/docs/us-093:Docs/product/US-099-GOI-THU.md'],text=True)
tc=open('Docs/qa/TC-099-GOI-THU.md',encoding='utf-8').read()
ac=set(re.findall(r'^\| (AC-099-\d+-\d+) \|',us,re.M))
rows=re.findall(r'^\| (TC-099-[0-9X]+-\d+) \| ([^|]+) \|',tc,re.M)
got=set(); orphan=[]
for t,c in rows:
    a=re.findall(r'AC-099-\d+-\d+',c); got.update(a)
    if not a or set(a)-ac: orphan.append(t)
print(f'AC {len(ac)} · có TC {len(ac&got)} · thiếu {sorted(ac-got)} · TC {len(rows)} · mồ côi {len(orphan)}')
PY
```

Kết quả (01/01/2027, v1.03): `AC 118 · có TC 118 · thiếu [] · TC 137 · mồ côi 0`

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.04 | 2027-01-01 | K-260101-127: TC-099-2-11 bỏ «pet gây 0 sát thương» (game từ 0.9.6 pet có đánh; AC-099-6-4). AC-099-2-9 còn ghi «không đánh»: Q-QC-099-6 | (QC) June (QT-4) |
| v1.03 | 2027-01-01 | K-260101-30, K-260101-12: US-099 v1.11 (`cc1b6bd2`). PD-868: sửa 6-5, 8-6 (dấu chim +6 % cả đòn pet); 4-3, 4-7 ghi lại cách đo và mốc (bỏ «321 trượt», «193 trượt»); PD-869: +9-13..9-16 cho AC-099-9-10..13 (TBD, 1.0.0); 8-6 sang L3; +Q-QC-099-5. 133 → 137 TC | (QC) June (QT-4) |
| v1.02 | 2027-01-01 | K-260101-06: TC-099-5-24 và quy ước mốc: golden so `v0.9.6` (C8); nguồn US-099 hiện hành là v1.10 | (QC) June (QT-4) |
| v1.01 | 2027-01-01 | K-251231-999: áp PD-856..867, US-099 v1.10. Sửa TC-099-1-3, 5-5, 9-12, 10-7, 11-1; TC-099-11-4 và phần máy thật của 10-7 ghi TBD (PD-867), không xoá ca; đóng Q-QC-099-1..4 | (QC) June (QT-4) |
| v1.00 | 2027-01-01 | Tạo mới: 114 AC của US-099 v1.09, 133 TC, 5 lô chạy. Thẻ K-251231-983 | (QC) June (QT-4) |
