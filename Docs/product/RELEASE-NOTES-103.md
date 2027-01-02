# Ghi chú phát hành 1.0.3 (bố mẹ, bé, soát CHANGELOG)
Phiên bản: v1.05 · 2027-01-03 · (PO) Mia · thẻ K-260101-497 · trước đó v1.04, K-260101-97 · bản nháp, chưa gửi cho ai

Nguồn (02/01): `CHANGELOG.md` ở `origin/wk/100i` (c832e29c) và `origin/wk/101-int` (60de64c9); mã `v0.9.6`; `K115-MIX-VERSION.md` (`origin/docs/tc-093`); PD-776, 855, 949, 988; `PLAN-100-103.md` v1.06; `modes.json` (`origin/feat/102-mode-ui`). Không chạy game trong thẻ này.

## 1. Trang cho bố mẹ

<!-- PARENT -->
**Lên bản 1.0.3**

- 🔄 Trên mọi máy: mở game khi có mạng, bấm 🔄 để cùng bản mới.
- 👫 Máy còn bản cũ không vào được ván chung với bé chọn Sát Thủ, Dược Sĩ hay Người Gọi Thú. Bé vẫn còn nguyên.
- 📋 Nếu danh sách bé trống: đừng xoá dữ liệu trang web, đừng tạo bé mới. Bé vẫn nằm trên máy.
- 🔁 Đổi đồ: cập nhật hết các máy rồi hãy đổi, lúc mạng ổn.
<!-- /PARENT -->

**Điều kiện dùng:** dòng 👫 chỉ giữ khi ba nghề mới thật sự mở ở bản deploy.

| Câu | Bằng chứng | Mức |
|---|---|---|
| Bấm 🔄 để lên bản mới | `v0.9.6:src/offline.ts` (bản chờ chỉ kích hoạt khi bấm 🔄), `src/ui/reloadButton.tsx` (nút luôn có) | Đọc mã |
| Máy cũ không vào được ván chung với nghề mới | K115 tổ hợp 1–4, máy 0.9.6 và 0.9.9 | Chạy thật, relay cục bộ |
| Bé vẫn còn nguyên (sau khi không vào được ván) | K115 «bé còn nguyên sau tải lại» | Chạy thật, relay cục bộ |
| Danh sách trống, dữ liệu vẫn trên máy | PD-855 (Ben đo); `v0.9.6:src/main.ts` `openStorage` (mở kho lỗi thì dùng bộ nhớ tạm) | Đo trên máy bàn; iPhone chưa thử |
| Đừng tạo bé mới lúc trống | cùng `openStorage`: chế độ bộ nhớ tạm không lưu | Đọc mã |
| Đổi đồ: cập nhật rồi mới đổi | CHANGELOG `wk/101-int`: sửa đồ và vàng bị giữ mãi, áp dụng khi chủ phòng dùng bản mới; lỗi có ở 0.9.6 (thẻ 156) | Bài tự động (thẻ 156); hai máy thật chưa thử |

### Câu chưa kiểm (chưa đưa vào trang)
| Câu | Vì sao chưa chắc | Cách kiểm | Ai |
|---|---|---|---|
| «Danh sách trống thì đóng hẳn game (mọi thẻ, cửa sổ) rồi mở lại.» | Theo mã thì được: danh sách trống chỉ khi mã cũ mở kho đã nâng (bước 3, có từ 0.9.9); tải lại bằng mã mới thì đọc được. Chưa thử. Nếu bản chạy là bản lùi sai (PD-855) thì mở lại không giúp | Địa chỉ thử: mở 0.9.6 hai cửa sổ, lên bản mới ở một cửa sổ, tải lại cửa sổ kia; thử cả 🔄, đóng mở, iPhone đã cài ra màn hình chính | Tester |
| «Lên bản mới, bé không mất gì.» | Cổng G1 (bản lưu 0.9.6 mở thẳng 1.0.3) còn TBD | Chạy G1 trên bản ứng viên | QC, Justin |
| «Bấm 🔄 một lần là đủ.» | PD-988: chưa kiểm máy đang mở có tự lên bản mới; bản mới tải chậm có thể phải bấm lại | G3 hai máy thật | Tester |
| «Máy chưa cập nhật có thể không thấy tiến độ mới của bé từ máy khác.» | `v0.9.6:src/storage/characterBundle.ts` từ chối bản lưu phiên bản cao hơn; chưa thử qua tài khoản | Hai máy, một cũ một mới, cùng ID thử | Tester |

## 2. Trang «Có gì mới» cho bé (0.9.6 → 1.0.3)

<!-- KID -->
- 🍃 Lá hồi máu, bình đỏ là máu.
- 🔁 Đổi nghề ở Làng, vẫn là bạn. ⏳
- ⚔️ Nghề mới: Sát Thủ, Dược Sĩ, Gọi Thú. ⏳
- 🎯 Phòng Thử: thử chiêu thoải mái. ⏳
- 👨‍👩‍👧 Đông bạn hơn cùng đi mê cung. ⏳
- 🗺️ Mở phòng, chọn cách chơi. ⏳
- 🏰 Giữ Cổng: cùng chặn quái. ⏳
- 💡 Giữ Đèn: giữ đèn luôn sáng. ⏳
<!-- /KID -->

⏳ = còn chờ, gỡ dòng nếu bản deploy chưa bật. 🍃 đã có ở mục 0.9.7–0.9.9. 🔁 chờ bật `HERO_PICK_LIVE` (đang `false` ở `wk/100i`); ⚔️ chờ đạt cổng mục 7 PLAN; 🎯 đi cùng Bệ; 👨‍👩‍👧 chờ 1.0.1 (chưa ghi số 6 tới khi đo xong); 🗺️ 🏰 💡 chờ 1.0.2 (`gate`, `lamp` đang `open: false`). Khi dựng trong game thì bỏ ⏳.

## 3. Soát CHANGELOG chưa phát hành (đề xuất, chưa sửa nhánh mã)
Số dòng = thứ tự gạch đầu dòng trong mục «Chưa phát hành» của `wk/100i` (61 dòng); «101» = dòng chỉ có ở `wk/101-int` (chỉ soát phần đầu mục, chưa soát hết). Các dòng «Nội bộ» giữ nguyên, khi làm ghi chú cho bố mẹ thì bỏ.

| Dòng | Cũ (rút gọn) | Mới |
|---|---|---|
| 48, 49 | Hai dòng giống hệt: «vào Phòng Thử từ Căn cứ không còn làm mất ⭐» | Xoá dòng 49 |
| 38, 53 | Hai lần «thêm hình Bệ Đổi Nghề và bù nhìn tập» | Xoá dòng 38 |
| 33, 34, 42–48 | Chín dòng «Đổi nghề (chưa mở)…» về lỗi bé chưa từng gặp | Gộp một: «Nội bộ: vá lỗi của Bệ Đổi Nghề và Phòng Thử trước khi mở.» |
| 32, 35, 41 | «Bài kiểm khoá nút «Thử»…», «Bài kiểm đổi nghề (A3)…», «Bài kiểm trình duyệt…» | Thêm chữ «Nội bộ:» ở đầu |
| 3 | «…phải tải ít hơn khoảng 32 MB… khi có bé nghề đó» | «Game tải nhẹ hơn: hình nghề nào chỉ tải khi có bé chơi nghề đó.» |
| 4 | «Người Gọi Thú (còn khoá): sói và Chim Sáng vẽ gọn…» | Mở nghề: «Người Gọi Thú: sói và Chim Sáng gọn hơn, dễ nhìn đường.» Còn khoá: thêm «Nội bộ:» |
| 5 | «…bốn chùm thuốc của Ống Phun giờ phun ra sương hồng… buff giữ nguyên» | «Dược Sĩ chơi một mình: bấm Ống Phun là thấy sương hồng phun ra.» (còn khoá: «Nội bộ:») |
| 6 | «chiêu Độc chỉ còn màu xanh lá mạ, không lẫn màu hồng của Y dược; mốc 50…» | «Dược Sĩ: chiêu Độc màu xanh lá, vẫn nhìn rõ bé và quái.» (như trên) |
| 10, 12 | «Sát Thủ (còn khoá): …» | Mở nghề thì bỏ «(còn khoá)», không mở thì thêm «Nội bộ:»; bỏ «K-…, PD-975» |
| 9 | «khi trùm ra liền ba đòn, hai đòn đầu báo trước lâu hơn (0,6 giây thay vì 0,4)» | «Mức Dễ: trùm đánh liền ba đòn thì báo trước lâu hơn, bé dễ né.» |
| 18 | «bỏ phần dữ liệu thừa chủ phòng gửi cho quái đã hạ…» | Thêm «Nội bộ:» |
| 19 | «chủ phòng mới là máy bản cũ thì thanh máu quái không còn hiện như đã mất máu» | «Chơi chung với máy chưa cập nhật: thanh máu quái không còn hiện sai.» |
| 26 | «Máy đã bật «giảm chuyển động»…: thú không bay, không cần bật thêm công tắc…» | «Máy đã tắt bớt chuyển động thì game cũng dịu theo. Đã tự chọn trong game thì giữ nguyên.» |
| 56 | «bỏ mã nội bộ lọt ra màn hình, câu luật gọn thành…» | «Pháp Sư: ô «Kích Hạ» ghi gọn «Hạ quái cũng kích».» |
| 57 | «còn bạn mang nghề mà máy khác chưa chơi được… không còn đếm 3-2-1 rồi đứng yên» | «Có bạn chọn nghề mà máy khác chưa có: nút Bắt đầu hiện 🔒, đổi nhân vật ngay trong phòng.» |
| 101 | «Đổi đồ: … (áp dụng khi chủ phòng dùng bản mới)» | «Đổi đồ: lỡ mất mạng, đồ và vàng không còn bị giữ mãi. Nhớ cập nhật cả nhà.» |

## Việc còn lại
Tester: bốn câu chưa kiểm. Người giữ nhánh 1.0.3: sửa CHANGELOG theo mục 3 khi dàn bản. Cổng deploy: lọc lại mục 1, 2 theo cờ thật.

## 4. Tóm tắt 1.0.1 (phần mới so với 1.0.0)

Nguồn: `CHANGELOG.md` «Chưa phát hành» ở `origin/fix/101-rejoin-skills` @ `097e225b`. Chưa chạy game trong thẻ này; dòng nào chỉ dựa vào CHANGELOG.

<!-- SUMMARY-101 -->
**Tóm tắt**

- 📶 Rớt mạng rồi quay lại: bé vẫn thấy đủ bạn, đi được, đánh được, còn đủ đồ và chiêu.
- ↩ Lỡ mất một ván vì mất mạng: ở Làng và sảnh có nút ↩ để về lại đội.
- 🏆 Mất mạng đúng lúc thắng: phần thưởng vẫn tới, đúng một lần.
- 👫 Chơi hai bé: bạn lỡ mất mạng thì đội trưởng vẫn đi tiếp được, phòng không mất.
- 🤝 Nhiệm vụ đội không còn bị kẹt khi có bạn rời đi hoặc đổi đội trưởng.
- 🎨 Mỗi bé giữ một màu và một số suốt ván, máy nào cũng thấy giống nhau.
- 👾 Lúc đông quái, hình và tiếng không còn biến mất giữa chừng.
- 🧪 Đang chờ đội trưởng mà bấm bình thì bình vẫn còn nguyên.
- 🔁 Đổi đồ lỡ mất mạng: đồ và vàng không còn bị giữ mãi. Nhớ cập nhật cả nhà.
- 🔒 Đội 4–6 bé: **chưa mở**. Phòng vẫn tối đa 3 bé.
<!-- /SUMMARY-101 -->

Đối chiếu (số = thứ tự gạch đầu dòng trong phần mới của bản):

| Dòng | CHANGELOG |
|---|---|
| 1 | 1 «vẫn thấy đủ các bạn và đi lại được» · 4 «vẫn bấm được chiêu, đủ đồ» |
| 2 | 54 «có nút ↩ để về lại đội» |
| 3 | 16 «bạn đứt mạng đúng lúc thắng vẫn được thưởng» · 15 «cả đội vẫn nhận kết quả khi mạng có lại» |
| 4 | 51 «đội trưởng chơi ngay, phòng vẫn giữ» |
| 5 | 7 «nhiệm vụ đội không còn bị kẹt» |
| 6 | 11 «màu và số của mỗi bé theo chỗ ngồi» |
| 7 | 5 «không còn bị mất hình, tiếng» |
| 8 | 23 «bình còn nguyên» |
| 9 | 24 «không còn bị giữ mãi» |
| 10 | 39 «(mặc định vẫn 3)» · 57 «(Đội 4–6 bé, đang tắt)» |

## 5. Tóm tắt 1.0.2 (phần mới so với 1.0.1)

Nguồn: dòng có ở `origin/fix/102-rejoin-skills` @ `39a3d84d` mà chưa có ở 1.0.1. Cờ đọc từ mã: `gate`, `lamp` đang `open: false`; Hai Đèn chỉ mở bằng công tắc thử `?coop`.

<!-- SUMMARY-102 -->
**Tóm tắt**

- 🗺️ Tạo phòng là chọn cách chơi và nơi chơi bằng hình, có giọng đọc.
- 👑 Bạn vào phòng nhìn thấy đúng trò đội trưởng đang chọn.
- ⏳ Vào phòng lúc cả đội đang chơi: thấy thẻ trò của ván đó, chạm để xem cách chơi.
- 💾 Đội trưởng rời đội hay tải lại, trò và mức trùm đã chọn ở sảnh vẫn còn.
- 🌀 Tạo phòng mới thì bắt đầu ở Mê cung tự do, không dính lựa chọn của phòng cũ.
- 🎁 Tải lại trang hay đứt mạng khi đội vừa thắng, hạ trùm hoặc mở rương: vẫn nhận đủ thưởng, đúng một lần.
- 📱 Điện thoại có tai thỏ: các nút ở sảnh không còn đè nhau, nút 🚀 đứng yên một chỗ.
- 🔒 Giữ Cổng và Giữ Đèn: **chưa mở**.
<!-- /SUMMARY-102 -->

Đối chiếu (số = thứ tự gạch đầu dòng trong phần mới của bản):

| Dòng | CHANGELOG |
|---|---|
| 1 | 70 «chọn trò bằng hình ngay» · 72 «có giọng đọc cho mọi trò» |
| 2 | 70 «khách thấy trò có 👑» |
| 3 | 57 «thấy thẻ trò của ván đó» |
| 4 | 83 «còn nguyên, không còn tự về» |
| 5 | 76 «phòng mới mở ở 🌀» |
| 6 | 9 «vẫn nhận đủ thưởng của ván đó» · 11 «đội nhận quà trùm» |
| 7 | 54 «tai thỏ» · 59 «nút 🚀 và nút trò không còn xê dịch» |
| 8 | 55 «(hai trò này còn khoá)» |

## 6. Tóm tắt 1.0.3 (bản nháp, phần mới so với 1.0.2)

Nguồn: `CHANGELOG.md` «Chưa phát hành» ở `origin/wip/103-next` @ `f0d79014`. **Bản nháp:** mọi dòng đã có mã, **chờ kiểm bản cuối**, chưa đưa cho bố mẹ. Bỏ chữ trong ngoặc khi bản cuối đạt.

<!-- SUMMARY-103 -->
**Tóm tắt**

- 🏡 Làng mới: sàn quanh mỗi cổng giống vùng đó, biểu tượng game ở giữa để chọn cổng, lối sáng chỉ đường. (chờ kiểm bản cuối)
- 🧪 Hai nút vật phẩm, nút nào cũng đổi được món. Bình máu và bình năng lượng có hình khác nhau. (chờ kiểm bản cuối)
- 👆 Đặt ngón ngay cạnh ô vật phẩm rồi kéo thì bé vẫn đi. (chờ kiểm bản cuối)
- 🗣 Lời nhắc, cả chữ và giọng, gọi đúng cái nút bé đang dùng. (chờ kiểm bản cuối)
- 🎒 Balo và Cửa hàng gọn hơn: chạm món là thấy mạnh hơn hay yếu hơn bao nhiêu. (chờ kiểm bản cuối)
- ✨ Vàng và đồ bay vào ô của bé, lên cấp có vòng sáng, đánh trùm có thẻ hình và tên. (chờ kiểm bản cuối)
- 🛡 Ở sảnh, mỗi bạn có hình vai theo nghề để cả đội dễ chia việc. (chờ kiểm bản cuối)
- 🏆 Màn thắng gọn trên điện thoại, không còn bị bảng hay lời thoại đè lên. (chờ kiểm bản cuối)
- 💾 Thắng là thấy thưởng ngay; đang lấy bản lưu về cũng không mất việc bé vừa làm. (chờ kiểm bản cuối)
- ⚔️ Nhân vật nghề mới nhìn rõ mặt hơn; bật «Giảm chuyển động» thì hiệu ứng dịu lại. (chờ kiểm bản cuối)
- 🎒 Bé có rất nhiều món đổi máy không còn mất đồ, kể cả iPhone, iPad đời cũ. (chờ kiểm bản cuối)
- 📱 Máy chưa cập nhật không còn đè được bản lưu mới. Phần chơi trên máy cũ đó sẽ không được giữ, nhà mình nhớ cập nhật mọi máy. (chờ kiểm bản cuối)
- 🚪 Cổng Đầm Lầy Sương và Thành Cổ khi đã mở sáng rõ hơn. (chờ kiểm bản cuối)
- 🤝 Đang ở Làng cùng đội, bấm «Về đội» không còn bị tách khỏi đội. (chờ kiểm bản cuối)
- 👆 Giữ ô vật phẩm để đổi món xong, chạm tiếp là dùng được ngay. (chờ kiểm bản cuối)
- 🔒 **Chưa mở:** nhiệm vụ đội, Giữ Cổng, Giữ Đèn, Đố Vui, hệ và phản ứng, đội 4–6 bé, tầng chiêu thứ 4, Đua Kỷ Lục, học chiêu nghề khác. Chỗ có thẻ thì thẻ xám có 🔒. (chờ kiểm bản cuối)
<!-- /SUMMARY-103 -->

### Chờ gộp (chưa xong, KHÔNG đưa cho bố mẹ)

Chỉ chuyển lên khối tóm tắt khi đã gộp và kiểm đạt.

- Dùng hai máy: nhập lại ID thì nhận bản mới rồi mới vào chơi, không mất phần vừa chơi (thẻ 465, phần app).
- Khách rớt mạng đúng lúc thắng, nối lại thì đi theo đội và nhận thưởng khi đội trưởng còn ở lại (thẻ 466). Đội trưởng rời thì vẫn mất thưởng, sửa ở 1.0.4 (K-494).

Đối chiếu (số = thứ tự gạch đầu dòng trong «Chưa phát hành» ở mã nguồn trên):

| Dòng | CHANGELOG |
|---|---|
| 1 | 62 «Làng mới (bản 1.0.3): sàn quanh mỗi cổng» |
| 2 | 61 «Hai nút vật phẩm trong ván» · 58 «Bình năng lượng có dáng mới» |
| 3 | 5 «đặt ngón ngay cạnh ô vật phẩm» |
| 4 | 27 «lời nhắc gọi đúng tên nút» · 19 «39 câu hướng dẫn không còn nói tên phím» |
| 5 | 116 «Balo, Cửa hàng, Chế tạo trên điện thoại» · 117 «Xem món gọn hơn» |
| 6 | 98 «vàng bay vào ô vàng» · 97 «thẻ hình + tên boss» |
| 7 | 125 «mỗi bạn có icon vai theo nghề» |
| 8 | 130 «gọn lại để vừa một màn» · 18 «không còn đè lên màn thắng» · 13 «bảng tự đóng» |
| 9 | 37 «Thắng ván là thấy ngay bảng kết quả» · 15 «không còn bị mất.» |
| 10 | 137 «không che mặt nữa» · 141 «không còn trượt hay nảy» |
| 11 | 79 «Phần chưa mở (bản 1.0.3)» |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | Bản đầu (PD-993..995) | (PO) Mia |
| v1.01 | 2027-01-02 | +mục 4 tóm tắt 1.0.1 (K-260101-397) | (PO) Mia |
| v1.02 | 2027-01-02 | +mục 5 (1.0.2), mục 6 (1.0.3 bản nháp) (K-260101-397) | (PO) Mia |
| v1.03 | 2027-01-02 | mục 6 khớp phạm vi 1.0.3 mới (PD-1206) | (PO) Mia |
| v1.04 | 2027-01-03 | mục 6 thêm tên nút, ngón sát ô, màn thắng, lưu; gộp dòng | (PO) Mia |
| v1.05 | 2027-01-03 | Khối tóm tắt 1.0.3 +5 dòng đã gộp; +mục «Chờ gộp» (465, 466) | (PO) Mia, K-260101-497 |
