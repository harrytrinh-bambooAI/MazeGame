# TC · 0.9.8 phần còn lại: sách thành trang, khôi phục bản lưu, nút 🔄 / biến thể / đỡ bạn, Sát Thủ, màn chào, ghế dùng lại
Phiên bản: v1.00 · 2027-01-01 · (QC) Tiara (QT-3) · thẻ K-251231-872 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 01/01/2027): `SPRINT-098.md` v1.10, `US-096-SAT-THU.md` v1.14, `PO-DECISIONS.md` v1.101, `SPLASH-098.md` v1.01, `UI-FILL-098-REVIEW.md` v1.00 trên `origin/docs/us-093` @ `06623eea`; `.claude/review/K875-SEAT-REUSE.md` v1.01; mã `origin/rc/0.9.8` @ `f66b9072`, màn chào `origin/feat/splash-b-098` @ `6a827aa9`. Không gồm bản đồ to (`TC-098-BAN-DO-LON.md`), AC-BL / AC-NM (`TC-098-LUU-CHIEU.md`), AC-CB (đo cân bằng).

## 0. Quy ước
- **Cách:** `VS` = test Dev đã viết, chỉ chạy lại (người chạy vẫn ghi kết quả) · `TB` = một trình duyệt (Playwright) · `TB2` = hai máy / hai context trở lên + relay cục bộ · `TB96` = cần thêm bản build từ tag `v0.9.6`. **ph** = phút ước tính để chạy (gồm dựng dữ liệu).
- Không dùng máy chủ thật, không token. Mỗi lệnh ≤ 900 s. Cổng Playwright riêng (`PW_PORT`). Hết giờ hoặc chưa dựng được thì ghi TBD + người + lý do.
- Thứ tự nên chạy: mọi ca `VS`; rồi `High` nhóm 2, 6, 1; rồi phần còn lại.

## 1. Sách biến thể thành 6 trang (S99-14)
Chạy lại: `npx vitest run src/services/local/booksToPages.test.ts src/services/local/booksKitOff.test.ts src/content/bookRewardText.test.ts src/services/local/skillBooks.test.ts src/sim/golden`

| TC | AC / mã | Dữ liệu và bước | Kết quả mong đợi | Cách | Ưu | ph |
|---|---|---|---|---|---|---|
| TC-098-SB-1 | AC-SB-3 | VS: `booksToPages.test.ts` «AC-SB-3», «cheat sach» | Xanh: 6 trang + trang sẵn, 0 sách, nhận đúng 1 lần | VS | High | 3 |
| TC-098-SB-2 | AC-SB-3 | Bé nghề cũ cầm kiếm / cung / gậy phép (nghề không có nút học), `classKit` bật: làm xong `SQ-THU-03`, nhận thưởng; tải lại app; mở Balo | +6 trang (cộng trang sẵn của thưởng), 0 sách trong Balo, không bật hộp «Sách biến thể»; tải lại không cộng thêm | TB | High | 8 |
| TC-098-SB-3 | AC-SB-4 | VS: «AC-SB-4 rương…», `bookRewardText.test.ts` | Xanh | VS | Medium | 1 |
| TC-098-SB-4 | AC-SB-4 | 667×375: xem chữ thưởng 5 nhiệm vụ (`SQ-THU-03`, `-05`, `SQ-BANDO-03`, `-04`, `-05`); mở rương `SQ-BANDO-03`, chọn phần thay sách | Chữ và nhãn rương ghi trang, 0 chỗ còn «sách biến thể»; được 6 trang; lựa chọn khác như cũ; không cuộn dọc | TB | High | 12 |
| TC-098-SB-5 | AC-SB-5 | VS: «AC-SB-5» (đổi một lần, hai lượt mở cùng lúc, đóng app giữa chừng) | Xanh | VS | High | 1 |
| TC-098-SB-6 | AC-SB-5 | **Bản lưu do bản 0.9.6 tạo** (build từ tag): 2 nhân vật, mỗi bé 2 cuốn `book:variant*`, 3 trang sẵn, 1 dạng đã học. Mở bằng bản 0.9.8, tắt app ngay khi vừa vào, mở lại 2 lần | Mỗi bé 3 + 12 = 15 trang, 0 sách, dạng đã học còn; mở lại không tăng | TB96 | High | 15 |
| TC-098-SB-7 | AC-SB-6 | 5 vũ khí (búa, quyền trượng, nỏ, súng, pháo), đủ cấp, 12 trang: Balo → Sách → chiêu cấp 10 → «Đổi 6 trang»; lặp với 1 chiêu cấp 20; vào màn tung chiêu | Học được dạng 2, trừ đúng 6 trang, tung ra dạng 2; dạng học trước không mất; thiếu trang thì không học, không trừ | TB | High | 20 |
| TC-098-SB-8 | AC-SB-7 | VS: `booksKitOff.test.ts` + golden | Xanh: cờ tắt vẫn nhận sách; golden không đổi | VS | Medium | 3 |

## 2. Khôi phục và chống mất bản lưu (S98-31, S98-35)
Chạy lại: `npx vitest run tools/relay/restore-guard.test.ts tools/relay/save-guard.test.ts` (mọi AC-KP-1..12 đã có test cùng mã). Ca trình duyệt dùng máy chủ tài khoản **cục bộ**. «Làm hỏng kho» = như `restore-guard.test.ts` làm: ghi đè bản ghi nhân vật trong IndexedDB `me-cung-anh-sang`, kho `characters`, thành `{id, name: 123}`. Phần AC-BL đã ở `TC-098-LUU-CHIEU.md`, không lặp.

| TC | AC / mã | Dữ liệu và bước | Kết quả mong đợi | Cách | Ưu | ph |
|---|---|---|---|---|---|---|
| TC-098-KP-1 | AC-KP-1..5 | VS: các test «AC-KP-1» … «AC-KP-5» | Xanh toàn bộ | VS | High | 3 |
| TC-098-KP-2 | AC-KP-6..12 | VS: các test «AC-KP-6» … «AC-KP-12» (8, 12 chỉ có đường này: giờ giả, ép thứ tự) | Xanh toàn bộ | VS | High | 2 |
| TC-098-KP-3 | AC-KP-1, 2 | Máy chủ 500 vàng; bản sao trên máy cũ hơn (ít vàng hơn). Làm hỏng kho, ngắt mạng, mở app, tải lại 1 lần, nối mạng | Offline vẫn vào chơi được; có mạng thì nhận 500 vàng; máy chủ không đổi; 0 màn lỗi, 0 `pageerror` | TB | High | 15 |
| TC-098-KP-4 | AC-KP-6 | Cùng cấp + EXP: đồng bộ (500 vàng), ngắt mạng, chơi lên 750, chờ app sao lưu, làm hỏng kho, tải lại, nối mạng | Máy và máy chủ đều 750 vàng (bé không mất 250) | TB | High | 15 |
| TC-098-KP-5 | AC-KP-3, 7 | Hai lượt: (a) sau khôi phục chơi ngoài mạng **lên cấp** cao hơn máy chủ; (b) bản sao có từ trước mốc, chơi thêm mà cùng cấp + EXP. Nối mạng | (a) máy này thắng, đẩy lên; (b) máy chủ thắng | TB | Medium | 15 |
| TC-098-KP-6 | AC-KP-4 | Đang có dấu khôi phục (dừng ở bước offline của KP-3), phụ huynh nhập tệp `.json` cũ qua UI, nối mạng | Tệp thắng và lên máy chủ; không bị bản máy chủ đè lại | TB | High | 12 |
| TC-098-KP-7 | AC-KP-9, 10 | Tạo nhân vật B sau lần sao lưu cuối (có ID, đã lên máy chủ), làm hỏng kho để khôi phục làm B biến mất. Ngắt mạng nhập ID của B; rồi nối mạng nhập lại | Offline: báo chưa được, 0 lần tính sai ID, không ghi gì; có mạng: B về đúng cấp, đồ, vào chơi được | TB | High | 15 |
| TC-098-KP-8 | AC-KP-11 | Làm hỏng kho **và** mọi bản sao; bản hỏng ghi cấp 99; máy chủ có bản cấp 5. Mở offline, tải lại, nối mạng. Lặp với nhân vật chưa có trên máy chủ | Máy chủ không nhận gì từ bản hỏng, máy nhận bản cấp 5; ca chưa có trên máy chủ: không gửi, dữ liệu máy còn nguyên, có lời báo lỗi như cũ | TB | High | 18 |

## 3. Nút 🔄, dòng biến thể, đỡ bạn (S98-32..34)
Chạy lại: `npx playwright test tests/e2e/unsaved_chip.spec.ts tests/e2e/variant_row_098.spec.ts` · `npx vitest run src/party/link.test.ts`

| TC | AC / mã | Dữ liệu và bước | Kết quả mong đợi | Cách | Ưu | ph |
|---|---|---|---|---|---|---|
| TC-098-NU-1 | AC-NU-1 | VS: `unsaved_chip.spec.ts` (667×375, 932×430; đo giao khung) | Xanh, 0 px giao | VS | High | 4 |
| TC-098-NU-2 | AC-NU-1 | Spec chỉ chơi một mình, không tai thỏ. 932×430 có `--sa-*`, trong ván chung 3 bé (có hàng HUD đội), đang không được lưu; bấm 🔄 rồi chọn không tải lại | Nút ≥ 44 px, viền vàng, không đè ô nhiệm vụ, HUD đội, nút cảm ứng; hỏi trước; chọn không thì chơi tiếp | TB2 | Medium | 12 |
| TC-098-BC-1 | AC-BC-1 | VS: `variant_row_098.spec.ts` (búa, quyền trượng, súng; 2 cỡ); người chạy xem ảnh | Xanh; mô tả không xuống dòng từng từ, «Đổi 6 trang» đủ chữ trong khung, không cuộn | VS | High | 6 |
| TC-098-DD-1 | AC-DD-1 | VS: `link.test.ts` nhóm «K-839 · gói phím tới trễ khi đang đỡ bạn dậy» | Xanh | VS | High | 2 |
| TC-098-DD-2 | AC-DD-1 | 2 máy, relay cục bộ: khách đỡ chủ phòng; đang đầy nửa vòng thì ngắt mạng khách 2 s rồi nối, vẫn giữ nút | Vòng đứng, không tăng, không về 0; nối lại đỡ tiếp tới khi dậy | TB2 | High | 10 |
| TC-098-DD-3 | AC-DD-2 | Như DD-2 nhưng ngắt 5 s; lượt khác: thả nút trong lúc ngắt | Không tự dậy; tiến độ tính lại từ đầu | TB2 | Medium | 8 |

## 4. Sát Thủ (PD-799..801)
Chạy lại: `npx vitest run src/sim/assassinPlay860.test.ts src/sim/classKitAssassin.test.ts src/game/view/shadowClones.test.ts`

| TC | AC / mã | Dữ liệu và bước | Kết quả mong đợi | Cách | Ưu | ph |
|---|---|---|---|---|---|---|
| TC-098-ST-1 | AC-096-4-8 | VS: `assassinPlay860.test.ts` 3 test «AC-096-4-8» | Xanh | VS | High | 2 |
| TC-098-ST-2 | AC-096-4-8 | Vào phòng boss, dọn hết quái thường, boss đã thức; tung Nhát Sau Lưng dạng a, b, c. Lặp với boss sát tường; lặp lúc boss đang bất khả xâm phạm | Lướt tới sau lưng boss, không chui vào thân boss / tường, đi tiếp được; boss mất máu đòn hiểm; lúc bất khả xâm phạm thì không mất máu | TB | High | 15 |
| TC-098-ST-3 | AC-096-4-9 | VS: test «AC-096-4-9» (2 ca) | Xanh: không trừ mana, không hồi chiêu; boss ngủ không tính | VS | High | 1 |
| TC-098-ST-4 | AC-096-4-9 | 667×375, không quái trong tầm: bấm nút chiêu cảm ứng 3 lần, bản 2D rồi bản 3D | Toast «🎯 Lại gần quái hơn» kiểu cảnh báo, đọc được, không che nút; mana và hồi chiêu không đổi | TB | High | 10 |
| TC-098-ST-5 | AC-096-4-9 | Chơi chung: bé Sát Thủ là khách bấm khi không có quái; máy kia quan sát | Chỉ máy bé bấm thấy toast; máy chủ phòng không thấy | TB2 | Medium | 6 |
| TC-098-ST-6 | AC-096-8-17 | Phân Thân Bóng dạng a, b, c; đếm giờ, chụp ảnh giữa 4 s | 2 bóng mờ hình bé (đúng áo) ở đúng 2 chỗ sẽ nổ, mất khi nổ; quái không đuổi bóng | TB | High | 12 |
| TC-098-ST-7 | AC-096-8-17 | Bật giảm chuyển động; rồi chơi chung với bé Sát Thủ là **khách** | Bóng không nhấp nháy; bé khách vẫn thấy đủ 2 bóng của mình | TB2 | High | 10 |

## 5. Màn chào mẫu B (S98-09)
Mã: `origin/feat/splash-b-098` @ `6a827aa9` (**chưa gộp** `rc/0.9.8` @ `f66b9072`: chạy trên nhánh này, hoặc trên rc sau khi gộp). Ảnh chuẩn `Docs/design/splash-098/splash_B_v2.jpg`. Mở bằng `?splash`. Chạy lại: `npx playwright test tests/e2e/splash.spec.ts tests/e2e/quit_button.spec.ts tests/e2e/mobile_shell.spec.ts tests/e2e/b392_sharp.spec.ts tests/e2e/splash_heroes_b282.spec.ts` · `npm run e2e:offline` (bản build). Mã yêu cầu `SP-*` dưới đây là tên QC đặt cho ý «Xong khi» của S98-09 / SPLASH-098, không phải AC mới.

| TC | AC / mã | Dữ liệu và bước | Kết quả mong đợi | Cách | Ưu | ph |
|---|---|---|---|---|---|---|
| TC-098-MC-1 | SP-ANH | 4 cỡ 667×375, 932×430 (tai thỏ), 1024×768, 1920×1080: chụp sau 5 s, đặt cạnh ảnh chuẩn | Đủ 6 nhân vật trái (Hộ vệ, Pháp sư, Xạ thủ, Sát Thủ, Dược Sĩ, Gọi Thú) và 5 boss phải (Rồng, Hiệp sĩ máy, Nấm, Gấu, Cua), nhận ra từng con; không quái thường; tên, `v…`, nút rõ; không cuộn; nút ≥ 44 px | TB | High | 15 |
| TC-098-MC-2 | SP-NUT1 | Tab web thường, không mời cài: 4 cỡ | 1 nút «Bắt đầu», không che chân hình nào | TB | High | 6 |
| TC-098-MC-3 | SP-NUT2 | 2 nút, hai kiểu: (a) app đã cài không iOS («Thoát», giả `display-mode: standalone` như `quit_button.spec.ts`); (b) tab web có lời mời cài («Cài app», bắn `beforeinstallprompt` **sau** khi hình đã hiện) · 667×375 và 1920×1080 | Cả khung dời lên; nút không chạm chân Gấu rêu hay hình nào; nút hiện muộn cũng dời; không hình nào bị cắt đỉnh che tên game | TB | High | 10 |
| TC-098-MC-4 | SP-NUT3 | 3 nút: theo mã thì «Thoát» chỉ có khi đã cài, «Cài app» chỉ có khi chưa cài, nên không xảy ra. Đếm nút ở MC-2, MC-3 và trên iPad / iOS | Không lúc nào quá 2 nút (xem câu hỏi Q-1) | TB | Low | 3 |
| TC-098-MC-5 | SP-GIAM | Bật giảm chuyển động, 667×375 và 932×430: mở, chờ 10 s, chụp 2 ảnh cách 5 s | Khung tĩnh, 2 ảnh giống nhau, đủ 6 + 5 hình; Bắt đầu vào ngay | TB | High | 6 |
| TC-098-MC-6 | SP-DONG | Chuyển động thường: xem 2 vòng (~17 s) trên máy tính bảng hoặc giả lập chậm | Vào sân xong trước ~4 s; mỗi lúc một bạn ra đòn; không giật kéo dài, không hình đứng hình giữa đường | TB | Medium | 6 |
| TC-098-MC-7 | SP-MANG | VS: `npm run e2e:offline` + 4 test «SPLASH 098» trong `splash.spec.ts` | Xanh: chỉ lưu đúng cỡ máy dùng; mất mạng vẫn có ảnh; thiếu ảnh vẫn có tên game và nút; 1x ≤ 0,85 MB, 2x ≤ 2,1 MB | VS | High | 12 |
| TC-098-MC-8 | SP-MANG | Máy đang cài 0.9.6 (đã lưu offline) cập nhật lên bản mới, rồi ngắt mạng ngay sau lần mở đầu; mở lại ở dpr 2 | Màn chào hiện đủ hình (hoặc tối thiểu tên + nút), vào chơi được, không trắng màn | TB96 | High | 15 |
| TC-098-MC-9 | SP-VAOLANG | Cùng máy, cache trống, mạng chậm như nhau: đo từ bấm «Bắt đầu» tới vào làng, bản 0.9.6 và bản mới, 3 lần mỗi bản | Ghi 2 trung vị; S98-09 chỉ đòi đo, chưa có ngưỡng (Q-2: chậm hơn > 1 s thì báo) | TB96 | Medium | 15 |

## 6. Chơi chung, ghế dùng lại (K875 v1.01)
Chạy lại: `npx vitest run src/party/seatReuse868.test.ts src/ui/partyInviteCls.test.ts src/party/invite.test.ts src/party/link.test.ts tools/relay/relay.test.ts`. Ca trình duyệt: relay **cục bộ**, mỗi bé một context. «Bé cũ» = ghế số 1 đã rời; «bé mới» = vào phòng giữa ván, nhận lại số 1. S4..S9 đã hoãn (0.9.9 / lần deploy relay): chạy để ghi đúng hiện trạng và chắc không hỏng bản lưu, **không chặn** 0.9.8. Mã `GH-*` là tên tình huống theo K875, không phải AC.

| TC | AC / mã | Dữ liệu và bước | Kết quả mong đợi | Cách | Ưu | ph |
|---|---|---|---|---|---|---|
| TC-098-GH-1 | K875 S1–S3 | VS: `seatReuse868.test.ts` (K-868 và K-879), `partyInviteCls.test.ts` | Xanh | VS | High | 4 |
| TC-098-GH-2 | K875 S1 | Tổ 2 bé, bé cũ bấm rời (lượt 2: mất mạng quá hạn), bé mới vào; đội trưởng mở thẻ bé mới và mời lại | Không có nút ➕ cho bé mới (không ra 😕); nhân vật cũ nằm yên, không mang tên / biểu cảm bé mới | TB2 | High | 10 |
| TC-098-GH-3 | K875 S2 | Tiếp GH-2: bé mới ngắt mạng 5 s rồi nối | Vẫn ở hàng chờ, không bị kéo vào thành nhân vật cũ; ván kết thúc thì vào ván sau, lái được, mời tổ được | TB2 | High | 10 |
| TC-098-GH-4 | K875 S3 | 3 bé: sau GH-2 mời bé thứ ba; rồi bé mới chớp mạng | Bé thứ ba vào ván; bé mới vẫn chờ | TB2 | High | 10 |
| TC-098-GH-5 | K875 mục 3 | Bé rời rồi **chính bé đó** quay lại: (a) trong hạn, (b) quá hạn | (a) đúng nhân vật, đồ, lái được; (b) chờ, không kẹt màn đen, ván sau chơi được; vàng / đồ không mất | TB2 | High | 10 |
| TC-098-GH-6 | K875 mục 4 | Chủ phòng 0.9.8, khách 0.9.6 (build từ tag): làm lại GH-2, GH-3; rồi chủ rời cho khách 0.9.6 lên làm chủ | Đúng như GH-2, GH-3; làm chủ vẫn không dựng lại nhân vật cũ | TB96 | High | 18 |
| TC-098-GH-7 | K875 mục 4 | Chủ phòng 0.9.6, khách 0.9.8: GH-2, rồi chủ rời cho máy 0.9.8 lên làm chủ | Đã biết: khi chủ là 0.9.6 nhân vật cũ vẫn đứng dậy; máy 0.9.8 lên làm chủ thì tự gỡ. Không treo, không mất đồ | TB96 | Medium | 15 |
| TC-098-GH-8 | K875 S4, S9 | Bé trùng số ghế đang chờ: xem nút mời và nhãn của bé đó ở máy bé chờ cũ | Không mời được (nút ẩn) tới ván sau; nhãn có thể ghi «Đang trong ván» (S9) | TB2 | Low | 8 |
| TC-098-GH-9 | K875 S5 | 3 bé, bé ghế 1 rời, bé mới vào chờ, **chủ phòng rời** | Hiện trạng đã biết: ván của bé ghế 2 bị kết thúc. Ghi đúng điều thấy; không màn treo, thưởng / bản lưu còn | TB2 | Medium | 10 |
| TC-098-GH-10 | K875 S6, S8 | VM hoặc đọc kết quả test tạm của Ben: máy mất sóng đúng lúc (a) bé cũ rời và bé mới vào; (b) hết ván và bắt đầu ván sau; sau đó máy đó làm chủ phòng | Hiện trạng đã biết (nhân vật cũ có thể đứng dậy / bé mới bị bỏ qua); ghi lại, 0 lỗi không bắt | TB2 | Low | 12 |
| TC-098-GH-11 | K875 S7 | Tổ 2 bé, bé 1 rời, bé mới chờ ở ghế 1, bé thứ tư được mời vào: xem máy bé thứ tư và Thẻ Đội cuối ván | Hiện trạng đã biết: nhân vật nằm yên mang tên / nghề bé đang chờ; thưởng và bản lưu mỗi bé không đổi sai | TB2 | Low | 10 |

## 7. Bảng phủ

| AC / mã | Ca (TC-098-…) |
|---|---|
| AC-SB-3 | SB-1, SB-2 |
| AC-SB-4 | SB-3, SB-4 |
| AC-SB-5 | SB-5, SB-6 |
| AC-SB-6 | SB-7 |
| AC-SB-7 | SB-8 |
| AC-KP-1 | KP-1, KP-3 |
| AC-KP-2 | KP-1, KP-3 |
| AC-KP-3 | KP-1, KP-5 |
| AC-KP-4 | KP-1, KP-6 |
| AC-KP-5 | KP-1 |
| AC-KP-6 | KP-2, KP-4 |
| AC-KP-7 | KP-2, KP-5 |
| AC-KP-8 | KP-2 |
| AC-KP-9 | KP-2, KP-7 |
| AC-KP-10 | KP-2, KP-7 |
| AC-KP-11 | KP-2, KP-8 |
| AC-KP-12 | KP-2 |
| AC-NU-1 | NU-1, NU-2 |
| AC-BC-1 | BC-1 |
| AC-DD-1 | DD-1, DD-2 |
| AC-DD-2 | DD-3 |
| AC-096-4-8 | ST-1, ST-2 |
| AC-096-4-9 | ST-3, ST-4, ST-5 |
| AC-096-8-17 | ST-6, ST-7 |
| SP-ANH | MC-1 |
| SP-NUT1 | MC-2 |
| SP-NUT2 | MC-3 |
| SP-NUT3 | MC-4 |
| SP-GIAM | MC-5 |
| SP-DONG | MC-6 |
| SP-MANG | MC-7, MC-8 |
| SP-VAOLANG | MC-9 |
| K875 S1 | GH-1, GH-2 |
| K875 S2 | GH-1, GH-3 |
| K875 S3 | GH-1, GH-4 |
| K875 S4 | GH-8 |
| K875 S5 | GH-9 |
| K875 S6 | GH-10 |
| K875 S7 | GH-11 |
| K875 S8 | GH-10 |
| K875 S9 | GH-8 |
| K875 mục 3 | GH-5 |
| K875 mục 4 | GH-6, GH-7 |

AC: 24 / 24 có ca. Ý màn chào: 8 / 8. Tình huống K875: S1..S9, mục 3, mục 4 đều có ca.

## 8. Tổng và thời gian
- **Tổng 49 ca**, ước 461 phút ≈ 7.7 giờ một người chạy tuần tự (chưa gồm build 0.9.6 ~15 phút và ghi báo cáo).
- `VS` 13 ca (44 ph): SB-1, SB-3, SB-5, SB-8, KP-1, KP-2, NU-1, BC-1, DD-1, ST-1, ST-3, MC-7, GH-1.
- `TB` một trình duyệt 18 ca (213 ph): SB-2, SB-4, SB-7, KP-3, KP-4, KP-5, KP-6, KP-7, KP-8, ST-2, ST-4, ST-6, MC-1, MC-2, MC-3, MC-4, MC-5, MC-6.
- `TB2` hai máy 13 ca (126 ph): NU-2, DD-2, DD-3, ST-5, ST-7, GH-2, GH-3, GH-4, GH-5, GH-8, GH-9, GH-10, GH-11.
- `TB96` cần bản 0.9.6 5 ca (78 ph): SB-6, MC-8, MC-9, GH-6, GH-7 (GH-6, GH-7 cần hai máy).

## 9. Câu hỏi cho Mia (PO-1)
| Mã | Câu hỏi | Mặc định nếu chưa trả lời |
|---|---|---|
| Q-1 | Đề bài đòi thử màn chào với 1 / 2 / 3 nút, nhưng theo mã «Thoát» và «Cài app» không bao giờ cùng hiện. Có kiểu 3 nút nào khác không? | Không có; chỉ thử 1 và 2 nút, MC-4 xác nhận không quá 2 |
| Q-2 | Thời gian vào làng sau khi đổi màn chào: chậm bao nhiêu thì không đạt? (bỏ tải sẵn atlas nên có thể chậm hơn) | Chỉ ghi số; chậm hơn > 1 s thì báo, không chặn |
| Q-3 | AC-097-10-13 còn ghi icon 🧪 + tên «Dược Sĩ», game chỉ hiện chân dung + màu (CR-1 của K842). Sửa chữ AC? | Sửa AC theo game; TC-097-10-13 đã sửa (v1.13) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Tạo mới, thẻ K-251231-872 | (QC) Tiara (QT-3) |
