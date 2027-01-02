# TC · 0.9.9 Chọn bé, đổi nghề, Tủ đồ (US-100, chỉ DN-1..DN-6, khoá bằng cờ)
Phiên bản: v1.11 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-233 · trước đó K-260101-228 · trước đó K-260101-221 · trước đó K-260101-196 · trước đó K-260101-192 · trước đó K-260101-170 · trước đó K-260101-127 · trước đó K-260101-96 · trước đó K-251231-983 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 01/01/2027, `origin/docs/us-093` @ `eb7b7e88`): `US-100-DOI-NGHE.md` v1.02, `TECH-100-DOI-NGHE.md` v1.01 (bảng thẻ mục 8, AC ↔ thẻ mục 9), PD-760, 765..772, 785..787. Mã: `wk/jv099b` @ `9c28a914` (có DN-1..DN-5) và `origin/feat/change-hero-099` @ `e0005930` (DN-6, **chưa gộp vào `wk/jv099b`** lúc viết). **v1.01:** áp PD-860..863 (`0174cf96`) và lỗi A1..A4 của Ben (`K984-DN6-HPBAR.md` v1.00, soát `e0005930`).

**v1.03:** theo `origin/docs/us-093` @ `875e5b95`, `US-100-DOI-NGHE.md` v1.03 (PD-947: AC-100-9-4, 9-3, 1-5); bốn ca mục 7b viết trước, chờ DN-7, DN-8, DN-13.

**v1.04:** theo `origin/docs/us-093` @ `50530ef3`, `US-100-DOI-NGHE.md` v1.04 (PD-950: AC-100-7-2, 6-6) và báo cáo Ben `K260101-116-CLASS-CHANGE.md` v1.00; thêm mục 7c, 7d. Cờ trong mã gộp tên `HERO_GATE.live` (chỗ tệp ghi `HERO_PICK_LIVE` là cùng cờ).

**v1.07:** theo `origin/docs/us-093` @ `58f9ab1d`, `US-100-DOI-NGHE.md` v1.08 (PD-1019..1021); mã `origin/rc/1.0.0` @ `1797143c` (đã gộp thẻ 191). Sửa 3-4, 4-7, 4-8, 4-9, 4-11, 4-12, 9-12; đóng Q-QC-100-7..9.

**v1.06:** theo `origin/docs/us-093` @ `b662ebea`, `US-100-DOI-NGHE.md` v1.07 (PD-1006, 1008, 1009); mã `origin/rc/1.0.0` @ `104fd0ae`. Sửa 4-3, 4-4, 4-7, 7-1, 7-3, 8-3, 9-12, 10-1, 10-2; thêm 4-8..4-13; đóng Q-QC-100-6, mở 7, 8, 9.

**v1.05:** theo `origin/docs/us-093` @ `43146f23`, `US-100-DOI-NGHE.md` v1.06 (PD-972, 989: AC-100-7-3 kiểm bằng lệnh, giao diện không có đường từ sảnh tới Bệ); sửa 6-5, 6-6, 6-7, 8-2; thêm mục 7e (nạp hình theo nghề `fd5ce9cd` / `e2abc825`, và sáu nghề mở mặc định). Danh sách chạy trên bản cuối: `Docs/qa/M4-100.md`.

97 TC · ưu tiên High 77 / Medium 20 / Low 0 · cách: VS 37, VM 21, ES 0, TB 39, MT 0 · trỏ bài tự động: số đếm cũ ở v1.03 (41 / 56), chưa đếm lại

**v1.09:** theo `origin/docs/us-093` @ `3129a649`, `US-100-DOI-NGHE.md` v1.10 (PD-1045, 1046); ghi nhận của Helen (K-260101-206, CR-1, OBS-2). Sửa 10-2, 10-6; +10-8, 10-9 (1.0.3).

## 0. Quy ước

- **Cách:** `VS` = vitest (hoặc lệnh) có sẵn · `VM` = vitest cần viết · `TB` = trình duyệt / e2e cần viết (chưa có e2e nào cho đổi nghề) · `MT` = máy thật. Cỡ: 667×375 và 932×430.
- **Chạy trên** `origin/feat/change-hero-099` tới khi DN-6 gộp vào nhánh bản; gộp xong thì chạy trên nhánh bản.
- **Cờ:** `HERO_PICK_LIVE = false` là hằng trong `App.ts`, chưa có nút nào gọi đổi nghề (nút ở DN-10). Ca `TB` cần cờ bật thì dựng bản thử tạm (đổi hằng, **không commit**) và gọi `window.__mca.app.changeHero(...)`.
- **Phạm vi:** chỉ phần DN-1..DN-6. AC chia với DN-7..13 thì TC chỉ kiểm phần lõi / app, phần giao diện ghi «chờ DN-x» và không tính là đã kiểm.
- **Dữ liệu D1:** Hộ vệ nam cấp 40, 12 345 vàng, đủ ô, 2 nhiệm vụ dở, 3 ô chiêu, TL 10/20/30 (8 điểm đã tiêu), 1 Lối khác mặc định, ⭐.
- **Mốc `v0.9.8`:** lúc viết (01/01/2027) chưa có thẻ `v0.9.8`; chừng nào chưa gắn thẻ thì mọi chỗ ghi `v0.9.8` trong tệp này (app cũ, so ảnh, so dữ liệu) dùng `origin/rc/0.9.8` @ `6b46091e`. Golden **luôn** so `v0.9.6` (C8), không theo mốc này.
- **Trạng thái chạy:** Pass / Fail / Blocked / UT / TBD.

## 1. DN-1 · bản lưu 6, Tủ đồ (`outfits`)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-100-1-1 | AC-100-2-1 | bản lưu 4 và 5 mẫu, chưa có `outfits` | VS: `outfits.test.ts` «bản %i mở ra mọi trường giống hệt (mở máy và nhập tệp)» | Bản 4→6, 5→6: 100 % trường giống hệt ở 2 đường (mở máy, nhập tệp); 0 trường mất; không hỏi bé, không tạo lại | VS | High |
| TC-100-1-2 | AC-100-2-1 | **D1 thật** dựng bằng app `v0.9.8`: Hộ vệ nam cấp 40, 12 345 vàng, đủ ô, 2 nhiệm vụ dở, 3 ô chiêu, TL 10/20/30 (8 điểm đã tiêu), Lối khác mặc định, ⭐ | Xuất ở `v0.9.8`, nhập vào bản đang thử, so JSON trừ `updatedAt`, `saveVersion` | 0 khác biệt: tên, nghề, giới, cấp, EXP, vàng 12 345, món, ô, kho, nhiệm vụ, ô chiêu, điểm 8, Lối, ⭐, pet, sưu tập, vùng | VM | High |
| TC-100-1-3 | AC-100-8-6 | (a) dữ liệu bản 6 trên máy chạy `v0.9.8`, 2 bé trên máy | TB: worktree `v0.9.8`, đặt dữ liệu bản 6, mở app, chơi, đọc lại lưu trữ | Không nhập, không ghi đè, không bỏ `outfits`; hiện 🔄; cả 2 bé bị giữ; byte dữ liệu không đổi | TB | High |
| TC-100-1-4 | AC-100-8-6 | (b) tệp sao lưu / bản máy chủ là bản 6, máy `v0.9.8` đang có bé bản 5 | VS: `beastmaster.test.ts` «bản mới hơn app: báo cập nhật, không nhập nửa chừng»; VM: ca tải từ máy chủ cục bộ | Chỉ bản đó bị từ chối; bé khác chơi bình thường; dữ liệu đang có không đổi | VM | High |
| TC-100-1-5 | AC-100-8-7 | máy chủ tài khoản cục bộ giữ bản `saveVersion 6`; máy bản cũ gửi bản 5 giờ mới hơn | VS: `tools/relay/accounts.test.ts` «PUT bản mới hơn thắng; bản cũ hơn không ghi đè và trả bản hiện có»; VM thêm ca **bản 5 đè bản 6** (TECH-100 mục 9) | Trả `saved: false`; bản 6 trên máy chủ còn nguyên, đủ `outfits` | VM | High |
| TC-100-1-6 | AC-100-8-8 | nhân vật đã đổi 2 nghề (có `outfits`, `look:`, điểm 2 nghề) | VS: `outfits.test.ts` «giữ nguyên qua tệp sao lưu và tệp nhân vật (AC-100-8-8)» | Sau xuất + nhập: `outfits`, `look:`, điểm từng nghề trùng 100 % | VS | High |
| TC-100-1-7 | AC-100-8-9 | 200 món, 6 bộ Tủ đồ, 6 nghề có điểm, mọi cờ Trấn Phái | VS: `outfits.test.ts` «nhân vật nặng nhất (200 món, 6 bộ Tủ đồ, mọi cờ Trấn Phái) ≤ 358 KB, 70 % trần máy chủ 512 KB (AC-100-8-9)» | Cỡ bản lưu ≤ 358 KB | VS | High |
| TC-100-1-8 | AC-100-2-1 | `outfits` có mã món hỏng; `outfits` không phải đối tượng | VS: `outfits.test.ts` «mã món hỏng chỉ bỏ món đó; không báo hỏng, không khôi phục bản sao», «outfits không phải đối tượng thì bỏ cả trường, bản lưu vẫn đọc được» | Bản lưu vẫn đọc; chỉ bỏ phần hỏng; không khôi phục bản sao cũ | VS | Medium |

## 2. DN-2 · bé (`look:`) và tạo mới kèm bé

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-100-2-1 | AC-100-1-2 | 3 bé × 2 giới × nghề đang mở (tới 6) | VS: `look.test.ts` «tạo mới kèm bé: mọi bé × nghề tạo được, ghi đúng một cờ look: (AC 1-2)» | 36 / 36 cặp tạo được (6 ngoại hình × 6 nghề); đúng 1 cờ `look:`; không đòi cấp, không trừ tiền (UI chọn bé: chờ DN-9) | VS | High |
| TC-100-2-2 | AC-100-1-6 | nhân vật mới cấp 1, mỗi nghề | VS: `heroLook.test.ts` «tạo kèm bé: đồ khởi đầu theo nghề, 3 bình máu một lần, cờ look: còn sau khi mở (AC 1-6)» | Đồ khởi đầu đúng nghề; 3 bình máu đúng 1 lần (mở lại vẫn 3); `look:` còn | VS | High |
| TC-100-2-3 | AC-100-2-2 | nhân vật cũ Hộ vệ / Xạ thủ / Pháp sư × nam / nữ, không `look:` | VS: `look.test.ts` «nhân vật thiếu look: trả đúng tên hình cũ; bé suy theo nghề (AC 2-2)», «quét nghề × giới × bé: 6 cặp gốc giữ tên cũ, cặp khác thêm đuôi bé» | Hộ vệ→Sữa, Xạ thủ→Bơ, Pháp sư→Kem, giữ giới; tên hình trả về đúng như bản trước (6 / 6) | VS | High |
| TC-100-2-4 | AC-100-2-2 | như trên, cờ tắt, mở ở bản đang thử và `v0.9.8` | TB: ảnh đứng yên 3 nghề × 2 giới ở hai bản, đóng băng khung | 0 điểm ảnh khác ở vùng hình bé (6 / 6). Phần hình bé mang nghề mới chờ DN-7, DN-8 | TB | Medium |
| TC-100-2-5 | AC-100-2-1 | nhân vật cũ chỉ mở xem | VS: `heroLook.test.ts` «nhân vật cũ: chỉ mở xem thì không ghi lại bản lưu» | `updatedAt` và dữ liệu không đổi | VS | Medium |

## 3. DN-3 · lệnh `character.change`: đổi nghề, bé, Tủ đồ, đồ khởi đầu

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-100-3-1 | AC-100-4-1, AC-100-5-1, AC-100-5-3 | D1 (như TC-100-1-2) → Xạ thủ → Hộ vệ, không làm gì ở giữa | VS: `heroChange.test.ts` «Hộ vệ → Xạ thủ → Hộ vệ: bộ cũ đủ từng ô, số món chỉ thêm đồ khởi đầu, chỗ khác y nguyên» | Bộ Hộ vệ đủ từng ô đúng id; khác D1 chỉ ở `updatedAt`, `look:`, `outfits`, `starter_kit:<nghề>`, đồ khởi đầu, `hp`/`mana`; số món chỉ tăng đúng số đồ khởi đầu | VS | High |
| TC-100-3-2 | AC-100-5-2 | D1, kiếm + khiên + nhẫn; đổi Xạ thủ | VM: đếm món trước / sau, so chỉ số và cường hoá từng món | Kiếm, khiên về balo; nhẫn vẫn mặc; số món trước = sau (chưa tính đồ khởi đầu); 0 chỉ số / cường hoá đổi; 0 món bán | VM | High |
| TC-100-3-3 | AC-100-5-3 | Xạ thủ thay 1 nhẫn, đổi về Hộ vệ, rồi lại Xạ thủ | VS: `heroChange.test.ts` «Hộ vệ → Xạ thủ → Hộ vệ: bộ cũ đủ từng ô, số món chỉ thêm đồ khởi đầu, chỗ khác y nguyên»; VM thêm ca thay nhẫn | Về Hộ vệ: nhẫn cũ của Hộ vệ; về Xạ thủ: đúng nhẫn mới của Xạ thủ | VM | High |
| TC-100-3-4 | AC-100-5-4 | nghề chơi lần đầu; đổi qua lại 10 lần quanh 6 nghề | VS: `heroChange.test.ts` «đổi qua lại 10 lần quanh 6 nghề: mỗi nghề đúng một bộ khởi đầu, không ô vũ khí trống, nhớ đúng bộ» | Mỗi nghề đúng 1 bộ khởi đầu (vũ khí, khiên nếu `STARTER_KIT` có), mặc sẵn, 0 thêm bình; đổi nghề không tự làm trống ô vũ khí (ngoại lệ duy nhất: vũ khí đã đổi cho bạn, TC-100-4-12, PD-1019) | VS | High |
| TC-100-3-5 | AC-100-5-7 | Tủ đồ trỏ món đã bán / không mặc được / nhẫn đã rời | VS: `heroChange.test.ts` «Tủ đồ trỏ món không còn / không mặc được: bỏ qua ô đó, vẫn đổi được» | Ô còn món mặc được thì mặc, ô kia trống; không lỗi, không chặn | VS | High |
| TC-100-3-6 | AC-100-3-4 | cấp 1 và 40, 0 vàng, đổi 20 lần liên tiếp | VM: gọi `character.change` 20 lần quay vòng 6 nghề | 20 / 20 thành công; vàng, EXP 0 giảm; số món không giảm; không trường đồng hồ chờ / số lần còn lại (câu «còn N lần»: UI chờ DN-10) | VM | High |
| TC-100-3-7 | AC-100-3-5 | máu 500, mana 300; nghề mới trần thấp hơn / cao hơn; máu 0 | VS: `heroChange.test.ts` «máu, mana bị kẹp theo trần mới, không về 0» | `hp = max(1, min(đang có, trần mới))`, `mana = min(đang có, trần mới)`; không vượt trần, không về 0 máu; không tự hồi thêm | VS | High |
| TC-100-3-8 | AC-100-3-6 | đổi bé Bơ → Kem, đổi giới | VS: `heroChange.test.ts` «chỉ đổi bé / giới: không đổi dữ liệu nào khác» | Chỉ `look:` và `gender` đổi; tên, nghề, đồ, vàng y nguyên; miễn phí. Xem trước / nút «Đổi» chờ DN-10 | VS | High |
| TC-100-3-9 | AC-100-2-3 | Hộ vệ / Xạ thủ / Pháp sư cũ không `look:`, đổi 5 lần, đóng mở | VM: đổi 5 lần, xuất, nhập, đọc `look:` | Ghi `look:` theo nghề **cũ** trước khi đổi (Sữa / Bơ / Kem); sau 5 lần + mở lại bé không đổi; đúng 1 cờ `look:` | VM | High |
| TC-100-3-10 | AC-100-2-4 | Sát Thủ / Dược Sĩ / Gọi Thú (qua cờ) chưa `look:`; tên «Bơ», «Sữa», «Na» | VS: `heroChange.test.ts` «nghề mới chưa có bé: LOOK_REQUIRED, chọn bé thì đổi được»; VM: chỉ mở xem thì không ghi `look:` | Không chọn bé → `LOOK_REQUIRED`, 0 thay đổi; chọn bé → đổi được, ghi `look:` đúng bé; chỉ mở không ghi. Màn xem trước, chọn sẵn theo tên: chờ DN-10 | VS | High |
| TC-100-3-11 | AC-100-4-7 | D1 đã nhận đồ thưởng nhiệm vụ và quà mốc bộ nghề; đổi qua 6 nghề rồi về | VS: `perClassRules.test.ts` «AC-100-4-6 / 4-7 · đồ thưởng theo nghề đang chơi lúc nhận; đã nhận thì đổi nghề không phát lại»; VM đếm món qua đủ 6 nghề | Mọi món đã nhận còn (mặc / Tủ đồ / balo); dấu đã nhận còn; 0 phát lại; quà đạt chưa nhận vẫn nhận được, theo nghề lúc nhận | VM | High |
| TC-100-3-12 | AC-100-7-1 | mê cung, phòng trùm, màn đua; cờ tắt; nghề khoá; dữ liệu lạ | VS: `heroChange.test.ts` «từ chối, không ghi gì: %s» | 9 / 9 ca: `LOCKED` / `RUN_ACTIVE` / `CLASS_LOCKED` / `BAD_REQUEST`; bản lưu byte-giống trước | VS | High |
| TC-100-3-13 | AC-100-7-5 | đang có đổi đồ dở (món bị giữ) | VS: `heroChange.test.ts` «đang giữ món cho giao dịch: chặn; xong giao dịch thì đổi được, không món nào nhân đôi» | Trả `HELD`, 0 ghi; xong / huỷ giao dịch thì đổi được; số món không đổi, 0 nhân đôi | VS | High |
| TC-100-3-14 | AC-100-3-3 | gửi lại đúng lựa chọn hiện tại (bấm 2 lần) | VS: `heroChange.test.ts` «không khác gì hiện tại: ok, không ghi (bấm hai lần không đổi hai lần)» | `changed: false`, 0 ghi, 0 đồ khởi đầu thêm | VS | High |

## 4. DN-4 · món thuộc bộ nghề khác (`boundIds`)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-100-4-1 | AC-100-5-5 | nhẫn thuộc bộ Hộ vệ, đang là Xạ thủ | VS: `outfitBound.test.ts` «bán lẻ, bán nhiều món: từ chối OUTFIT, không đổi gì» | Bán lẻ và bán nhiều: `OUTFIT`, vàng và số món không đổi | VS | High |
| TC-100-4-2 | AC-100-5-5 | như trên, tự bán bật | VS: `outfitBound.test.ts` «tự bán và áp dụng tự bán: giữ lại, lý do outfit» | Giữ lại, lý do `outfit`; «bán nhanh tất cả» bỏ qua món đó | VS | High |
| TC-100-4-3 | AC-100-5-11 | D1 → Xạ thủ; một nhẫn và một mũ thuộc bộ Hộ vệ đang nằm trong balo (không mặc, không ⭐) | VS: `outfitBound.test.ts` nhóm «K-260101-177: đổi đồ cho cả món của nghề khác» (6 bài) | `whyNotTradable` của món trong bộ = không chặn; đang giữ chỗ và huỷ thì bộ còn nguyên; xong thì gỡ đúng món đã đưa; đang mặc → `EQUIPPED`, khoá ⭐ → `LOCKED`; bên nhận có vũ khí nghề khác trong balo, không tự mặc, mặc thử báo `WRONG_CLASS`. 6 / 6 bài xanh, 0 bỏ qua | VS | High |
| TC-100-4-4 | AC-100-5-5 | món thuộc bộ nghề khác; mọi đường làm mất món do máy (bán, bán nhanh, tự bán, chế / phân giải) | VS: `outfitBound.test.ts` «bán lẻ, bán nhiều món: từ chối OUTFIT», «tự bán và áp dụng tự bán», «mượn mặc rồi tháo ra», «chỉ có bán (selling.ts) và đổi (tradeCommands.ts) đưa món ra khỏi balo», «không nơi nào ngoài equipment.ts…» | Bán, bán nhiều, tự bán đều bị chặn (`OUTFIT`), «bán nhanh tất cả» bỏ qua món đó; đổi với bạn **không** bị chặn (TC-100-4-3, 4-12); 0 đường chế / phân giải tiêu món | VS | High |
| TC-100-4-5 | AC-100-5-6 | balo có 1 món bộ Hộ vệ khi đang Xạ thủ | VS: `outfitBound.test.ts` (mã lý do `OUTFIT` / `outfit`); TB: chạm bán trong balo, đọc thông báo | Lệnh trả lý do `outfit`; màn không bán được, không lỗi. Dấu icon nghề góc món: chờ DN-10 | TB | Medium |
| TC-100-4-6 | AC-100-5-5, AC-100-5-2 | nhân vật chưa có `outfits` (mọi bé hiện nay) | VS: `outfitBound.test.ts` «chưa có outfits: bán, đổi, tự bán y như cũ» | Bán, đổi, tự bán y như `v0.9.8` | VS | High |
| TC-100-4-7 | AC-100-5-8, AC-100-5-9 | D1 → Xạ thủ, đang cầm cung; balo có cung mạnh hơn, nỏ mạnh hơn nữa, mũ mạnh hơn; bộ Hộ vệ đã nhớ | VM: sau đổi nghề đọc ô; chạy «Mặc đồ tốt nhất»; đổi về Hộ vệ | Lúc đổi 0 món tự mặc; bấm thì mặc cung và mũ mạnh hơn, **không** mặc nỏ (khác loại); bộ Hộ vệ còn đủ từng ô. Mã đã có ở rc (`4c7e7c1f`) | VM | High |
| TC-100-4-8 | AC-100-5-9 | 6 nghề, đang cầm loại A, trong balo nhận thêm loại B Chiến lực cao hơn: Hộ vệ kiếm + khiên / búa; Xạ thủ cung / nỏ; Pháp sư gậy phép / quyền trượng; Sát Thủ Song Đao / Phi Tiêu; Dược Sĩ Bình Ném / Vạc; Gọi Thú Còi / Trượng. Tự mặc đồ bật | VS: `tests/unit/autoEquipType.test.ts` «pickAutoEquips giữ loại vũ khí · <nghề>», «khiên và vũ khí hai tay (PD-1006)», «App không đổi loại vũ khí · <nghề>» | 12 / 12: ô vũ khí giữ loại A, khiên không bị tháo, món B ở balo và mũi tên ↑ còn hiện (mũi tên không có trong bài: kiểm ở 4-10) | VS | High |
| TC-100-4-9 | AC-100-5-9 | Gọi Thú cầm Còi; balo: Trượng mạnh hơn, Còi mạnh hơn, giáp mạnh hơn, vũ khí nghề khác mạnh hơn; lượt riêng: ô vũ khí trống, balo chỉ có Trượng | VS: `autoEquipType.test.ts` «quét balo: ra khỏi ván, bật công tắc, lên cấp, mở game lại, nút «Mặc đồ tốt nhất»», «nhặt / nhận đồ: loại khác vào balo…» | 5 / 5 đường: Còi mạnh hơn và giáp tự mặc; Trượng và vũ khí nghề khác ở lại balo. Ô trống: Trượng được mặc. Bài xanh, 0 bỏ qua. Vế «tổ ≥ 2 bé đang trong ván: 0 món tự mặc» không thấy trong tên bài: kiểm thêm bằng lệnh | VS | High |
| TC-100-4-10 | AC-100-5-9 | một mình trong mê cung, Hộ vệ cầm kiếm + khiên, Tự mặc đồ bật; búa (2 tay) Chiến lực cao hơn rơi ra | TB: trong ván, bật cheats cho búa (`cheat.apply` op `item`) hoặc để quái rơi; đi nhặt; đánh 3 đòn; mở Balo; thoát ván về Làng, đợi 2 s | Giữa trận và sau khi về Làng: vẫn kiếm + khiên, cách đánh không đổi, 0 toast «🧥» cho búa; búa ở balo có dấu ↑. Lặp với Gọi Thú Còi / Trượng: Còi giữ nguyên | TB | High |
| TC-100-4-11 | AC-100-5-10 | Gọi Thú đang cầm Còi, balo có Trượng yếu hơn và sau đó nhận thêm Còi mạnh hơn, Trượng mạnh hơn | TB: chạm Trượng yếu trong balo, bấm Mặc; chơi 1 ván, nhặt đồ, lên 1 cấp; đọc ô vũ khí; bấm «Mặc đồ tốt nhất» | Loại giữ là Trượng: Trượng mạnh hơn tự mặc, Còi mạnh hơn không; tải lại trang vẫn vậy. Đường vitest có sẵn: `autoEquipType.test.ts` «bé tự bấm Mặc đổi loại được; sau đó máy chỉ nâng trong loại mới» | TB | High |
| TC-100-4-12 | AC-100-5-11, AC-100-5-4 | 2 máy, relay `ws://localhost`; A Hộ vệ đã chơi Pháp sư (bộ Pháp sư có gậy phép, mũ), balo không còn vũ khí Pháp sư nào khác; B Pháp sư. Nền: VS `tests/e2e/trade_all_class` (cần `VITE_RELAY_URL`, `RELAY_PORT`) | TB: A đưa gậy phép và mũ của bộ Pháp sư cho B, hai bên đồng ý; A đổi sang Pháp sư ở Bệ; vào mê cung, đánh thường 3 đòn vào một quái, chụp tay cầm; về Làng, đổi về Hộ vệ, rồi lại Pháp sư; cấp 1 gậy phép (cheats) khi Tự mặc đồ bật; tháo ra, bấm «Mặc đồ tốt nhất» | Đổi xong, B nhận đủ 2 món. A sang Pháp sư: ô mũ và vũ khí trống, 0 lỗi, không phát lại đồ khởi đầu, không tự lấy đồ khác. Đánh thường được: máu quái giảm sau đòn trúng, tay cầm hình vũ khí mặc định của Pháp sư. Gậy nhận sau tự mặc vào ô trống; «Mặc đồ tốt nhất» lấy được từ balo. Về Hộ vệ đủ bộ, lại Pháp sư 0 món nhân đôi. Không đánh được thì Fail S2 và báo Mia (PD-1019) | TB | High |
| TC-100-4-13 | AC-100-5-11, AC-100-7-5 | như TC-100-4-12, A đặt gậy phép của bộ Pháp sư vào cửa sổ đổi | TB 3 lượt, mỗi lượt huỷ giữa chừng: (a) một bên bỏ ✔ / đóng 🚪 trước khi hết đếm 10 s; (b) cả hai đã khoá, đang đếm, B đóng tab; (c) trong lúc cửa sổ đổi mở, gọi `app.changeHero({classId:'mage'})` ở A. Sau mỗi lượt A đổi sang Pháp sư | (a)(b): 0 món chuyển, tổng số món hai bên không đổi, gậy còn trong balo A và còn trong bộ Pháp sư: sang Pháp sư thấy đang cầm đúng gậy đó. (c): `app.changeHero` trả `false` với khoá «trade» tới khi đóng cửa sổ, 0 món mất / nhân đôi. Bài `trade_window` chạy kèm | TB | High |

## 5. DN-5 · ô chiêu và luật theo nghề

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-100-5-1 | AC-100-4-2 | Hộ vệ chọn 3 ô, sang Xạ thủ chọn 1 rồi đủ 3 | VS: `perClassRules.test.ts` «Hộ vệ chọn 3 ô, sang Xạ thủ chọn 1 ô rồi đủ 3: đổi qua lại cả hai bộ còn đúng», «mã chiêu của các nghề không trùng nhau (cờ ô phân biệt nghề bằng mã chiêu)» | 3 ô Hộ vệ + 3 ô Xạ thủ còn đúng sau khi đổi qua lại; 0 mã chiêu trùng giữa nghề | VS | High |
| TC-100-5-2 | AC-100-4-3 | cấp 40, 6 nghề lần đầu | VS: `perClassRules.test.ts` «AC-100-4-3 · %s chơi lần đầu: 3 ô theo mặc định của nghề dù đã có ô của nghề khác» | Kho mở theo cấp hiện tại, sách bậc 1, 3 ô mặc định (6 / 6 nghề) | VS | High |
| TC-100-5-3 | AC-100-4-4 | cấp 40 đổi sang nghề mới | VS: `perClassRules.test.ts` «AC-100-4-4 · cấp cao sang nghề mới: 0 điểm, Thử Luyện và nút của nghề cũ không tính»; VM: nhận đủ 4 Thử Luyện của nghề mới | 0 điểm, chỉ Lối T0; nhận được 4 TL (10/20/30/40), không đường tắt; điểm +2/+3/+3/+4 | VM | High |
| TC-100-5-4 | AC-100-4-5 | điểm đã tiêu ở A, tẩy ở B (Làng) | VS: `perClassRules.test.ts` «AC-100-4-5 · tẩy điểm ở nghề B: điểm và ô chiêu Trấn Phái của nghề A không đổi» | Điểm và ô Trấn Phái của A không đổi | VS | High |
| TC-100-5-5 | AC-100-4-6 | nhiệm vụ đang 3/5, đổi nghề, làm nốt | VS: `perClassRules.test.ts` «AC-100-4-6 / 4-7 · đồ thưởng theo nghề đang chơi lúc nhận; đã nhận thì đổi nghề không phát lại»; VM: 3/5 → đổi → 5/5 | Vẫn 3/5 sau đổi; nghề mới làm tiếp, nhận thưởng 1 lần; đồ theo nghề lúc nhận | VM | High |

## 6. DN-6 · `App.changeHero`, `changeLock`, cờ `HERO_PICK_LIVE`, hồ sơ phòng, máy chủ

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-100-6-1 | AC-100-1-7 | cờ `HERO_PICK_LIVE = false` (mặc định) | VS: `tests/unit/changeHero.test.ts` «cờ tắt (mặc định): không gửi lệnh, không đụng phòng, bản lưu y nguyên, không dựng lại cảnh» | `changeHero` trả `false`; 0 lệnh, 0 tin phòng, bản lưu y nguyên | VS | High |
| TC-100-6-2 | AC-100-1-7 | bản đang thử, cờ tắt, 667×375 và 932×430 | TB: màn đăng ký và Làng, so ảnh với `v0.9.8`; tìm testid / chữ «Đổi», «Phòng Thử», «Bơ Sữa Kem» chọn bé | Không bước chọn bé, không Bệ Đổi Nghề, không Phòng Thử; lệch ảnh ≤ 1 % | TB | High |
| TC-100-6-3 | AC-100-7-1 | cờ bật, gọi `window.__mca.app.changeHero` trong mê cung / trùm / đua (bản dựng thử) | TB: mở Dừng, balo, bảng chiêu; gọi lệnh thẳng | 0 nút đổi nghề / đổi bé; lệnh trả `false` hoặc từ chối; bản lưu y nguyên | TB | High |
| TC-100-6-4 | AC-100-7-2 | trong tổ / làng chung; chờ ⏳; phòng đã vào ván; đếm 3-2-1 | VS: `tests/unit/changeHero.test.ts` «%s → %s», «đang trong tổ / làng chung: gọi thẳng đường app vẫn bị chặn, không gửi lệnh», «đang chờ ⏳ và phòng đang đếm 3-2-1: bị chặn» | `changeLock = friends` ở mọi ca; 0 lệnh `character.change`; toast 🔒. Nút «Đổi», «Thử» 🔒 trên giao diện: kiểm ở TC-100-8-1 | VS | High |
| TC-100-6-5 | AC-100-7-2 | 2 máy, relay `ws://localhost`, bản dựng thử cờ bật | TB: B đứng trong làng chung; đếm 3-2-1; ván xong về sảnh chưa bắt đầu; rời tổ | Trong làng chung / đếm: «Đổi» và «Thử» đều bị chặn. Về sảnh chưa bắt đầu còn giữ chỗ: «Đổi» được, «Thử» **vẫn 🔒** (PD-950). Rời tổ / phòng: cả hai mở **v1.05 (PD-989):** vế «về sảnh còn giữ chỗ» kiểm bằng lệnh như TC-100-6-6, không bấm Bệ | TB | High |
| TC-100-6-6 | AC-100-7-3 | sảnh chưa bắt đầu, phòng đang giữ chỗ, 2 máy; giao diện không có đường từ sảnh tới Bệ (PD-989) | VS: `tests/unit/changeHero.test.ts` «giữ phòng: tin hello ĐẦU TIÊN có nghề mới kèm tóm tắt của cùng nghề mới, giữ tên; dựng lại Làng; store cập nhật»; `lobbyHero.test.ts` «cờ bật: tin đầu tiên có nghề mới đã kèm tóm tắt của nghề mới». Lệnh 2 máy: khách giữ chỗ trong sảnh, gọi thẳng `window.__mca.app.changeHero(...)` (không bấm Bệ), đọc sảnh máy chủ phòng (cách K115 B3) | Lệnh trả `true`; tin `hello` đầu tiên: `cls` mới + tóm tắt **cùng** nghề; giữ tên; 0 tin nửa cũ nửa mới; icon nghề máy kia đổi ≤ 2 s | VS | High |
| TC-100-6-7 | AC-100-7-3 | 2 máy, khách giữ chỗ trong sảnh chưa bắt đầu; chủ bấm bắt đầu trong ≤ 200 ms sau lệnh đổi của khách (PD-989) | Lệnh 2 máy: script gọi `changeHero` trên máy khách rồi bấm Bắt đầu máy chủ ngay, lặp 10 lần; không bấm Bệ | Icon nghề máy kia đổi ≤ 2 s; 10 / 10 ván dùng nghề đã lưu và chỉ số cùng nghề trên cả 2 máy, không nửa cũ nửa mới | VM | High |
| TC-100-6-8 | AC-100-7-4 | còn mê cung một mình dở; còn đổi đồ dở | VS: `tests/unit/changeHero.test.ts` «còn mê cung dở và đổi đồ dở: bị chặn», «%s → %s» | `changeLock = maze` / `trade`; 0 lệnh; lượt dở còn. Đi xong lượt thì `null`. Nút ▶ «Đi tiếp» và 🔒: chờ DN-10 | VS | High |
| TC-100-6-9 | AC-100-3-3 | cờ bật, một mình ở Làng, bấm 2 lần liền | VS: `tests/unit/changeHero.test.ts` «đổi xong đẩy đúng một lần (bấm hai lần liền cũng một); máy khác đăng nhập ID thấy đúng nghề, bé, bộ đồ cũ (AC 8-5)», «lỗi của lệnh (không ở Làng, nghề mới chưa chọn bé, ghi hỏng): nghề cũ còn nguyên, không đẩy, không dựng lại» | Đổi 1 lần, đẩy máy chủ 1 lần, ghi xong, Làng dựng lại; ghi hỏng thì nghề cũ còn nguyên | VS | High |
| TC-100-6-10 | AC-100-3-3 | bản dựng (không phải dev) bật cờ tạm, Chromium 667×375, máy rảnh (tải < 15) (PD-862, 863) | TB: đo từ lúc gọi `changeHero` tới khi Làng dựng lại và HUD đổi; 3 lần, lấy trung vị; ghi mã commit và dòng cờ đã đổi | Trung vị ≤ 2 s; 0 hộp hỏi thứ hai; hình Làng, HUD theo nghề mới (bé theo nghề mới chờ DN-8). Ở 0.9.9 vượt 2 s thì mở thẻ, không chặn đóng; chặn mở cờ ở 1.0.0 (K-985). Điện thoại thật đo ở 1.0.0 (PD-862) | TB | Medium |
| TC-100-6-11 | AC-100-8-4 | máy A, B cùng ID; B đăng nhập sau; A đổi nghề | VS: `tests/unit/changeHero.test.ts` «máy khác đã đăng nhập cùng ID (AC 8-4): đổi rồi đẩy nhận 409, máy chủ không bị ghi» | 409 `session_replaced`, máy chủ 0 ghi; A báo như hiện nay; B giữ nghề và đồ | VS | High |
| TC-100-6-12 | AC-100-8-4, AC-100-8-5 | rớt mạng: A đổi khi mất mạng, nối lại; và đổi rồi tắt trang ngay | TB: relay / máy chủ tài khoản cục bộ; cắt mạng, đổi, nối lại; mở máy B bằng ID | Đổi vẫn lưu trên máy; nối lại đẩy 1 lần; B thấy đúng bé, nghề, Tủ đồ, điểm từng nghề; không mất món | TB | High |
| TC-100-6-13 | AC-100-8-5 | đổi nghề, đóng game, máy khác tải bằng ID | VS: `tests/unit/changeHero.test.ts` «đổi xong đẩy đúng một lần (bấm hai lần liền cũng một); máy khác đăng nhập ID thấy đúng nghề, bé, bộ đồ cũ (AC 8-5)» | Bé, nghề, Tủ đồ, điểm từng nghề như máy đầu | VS | High |
| TC-100-6-14 | AC-100-7-1 | App đặt cờ nghề của lệnh | VS: `tests/unit/changeHero.test.ts` «App đặt cờ nghề của lệnh theo cls2/3/4 (tắt hết → 3 nghề mới bị khoá)» | Tắt cả 3 cờ: 3 nghề mới `CLASS_LOCKED`; bật cờ nào mở nghề đó (danh sách ở UI: chờ DN-13) | VS | Medium |
| TC-100-6-15 | AC-100-4-1 | Pháp sư Lối `phep_kich_phep`, ở Làng, cờ bật; Hộ vệ Lối `khien_day_len` đang 0 ⭐ (lỗi A1) | **Chờ 1.0.0, trước khi bật cờ (K-260101-01)**; TB: tung chiêu trong Làng khoảng 78 s (12 kích hoạt), `changeHero` sang Hộ vệ, đọc ⭐ hai Lối sau khi cảnh cũ đóng | `khien_day_len` vẫn 0 ⭐; ⭐ của Hộ vệ không tăng vì chiêu tung bằng Pháp sư | TB | High |
| TC-100-6-16 | AC-100-7-2 | sảnh đang mở, phòng đang đếm 3-2-1; và cửa sổ đổi đồ đang mở (TECH-100 mục 4) (lỗi A2) | **Chờ 1.0.0, trước khi bật cờ (K-260101-01)**; VM: lấy phiên sảnh (`takeLobbySession`), đặt `room.count`, gọi `changeLock()` rồi `changeHero` | `changeLock()` khác `null`; `changeHero` trả `false`; 0 lệnh, bản lưu và nghề trong phòng không đổi | VM | High |
| TC-100-6-17 | AC-100-7-2 | đang ở Làng một mình, lệnh đổi nghề đã gửi chưa trả lời (lỗi A3) | **Chờ 1.0.0, trước khi bật cờ (K-260101-01)**; VM: giữ lệnh, cho bé vào ván chung (gán `app.party`, `inVillage`), rồi cho lệnh trả lời | `party.close` không bị gọi; bé còn trong ván chung; ván không bị dựng lại thành Làng riêng | VM | Medium |
| TC-100-6-18 | AC-100-7-3 | phòng giữ lại của bé A, chuyển sang bé B tên khác rồi đổi nghề (lỗi A4) | **Chờ 1.0.0, trước khi bật cờ (K-260101-01)**; VM: đổi nhân vật, `changeHero`, đọc tin `hello` chủ phòng nhận; lặp với hồ sơ đang ẩn tên | Tin mang tên bé B cùng nghề mới của B, không tên A; hồ sơ ẩn tên thì không gửi tên | VM | Medium |

## 7. Ca biên chéo

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-100-X-1 | AC-100-2-1, AC-100-8-6 | chuỗi bản lưu 4 → 5 → 6: dữ liệu tạo ở app cũ, mở lần lượt | VM: nâng 4→5 (`v0.9.8`) rồi mở bản đang thử; so trường với bản gốc | Không bước nào mất trường; mở lại 2 lần ổn định; 0 lỗi | VM | Medium |
| TC-100-X-2 | AC-100-4-1, AC-100-2-1 | n=1: một mình, không đổi nghề (cờ tắt) | `npx vitest run src/sim/golden src/sim/engines/bitparity.test.ts`; `git diff --stat v0.9.6 -- src/sim/golden` | Golden 100 %; diff ≤ 1 dòng `scenarios.ts`; hành vi n=1 không đổi | VS | High |
| TC-100-X-3 | AC-100-3-6, AC-100-8-5 | đổi bé + giới + nghề trong 1 lệnh, rồi tải lại trang | VM + TB: 1 lần `changeHero` cả 3 trường, tải lại | 3 thay đổi cùng lưu hoặc cùng không; 1 ChangeSet | VM | Medium |

## 7b. Hình khi đổi nghề (PD-947) · viết trước, chờ DN-7, DN-8, DN-13 (1.0.0)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-100-7-1 | AC-100-9-4 | bé nữ đổi sang Pháp sư (nghề cũ) rồi Sát Thủ (nghề mới), hình chưa tải; cùng máy có 1 bé khác mặt, khác nghề | TB: giữ yêu cầu tải hình (route), xem thẻ người chơi, sảnh, chân dung HUD, thân ở Làng; rồi thả cho tải xong | Đang tải: chân dung, tên, icon đúng bé + nghề mới ngay, 0 màn chờ, 0 ô trống, không hiện mặt / nghề bé khác. Thân ở Làng: Pháp sư → hình gốc Pháp sư nữ; Sát Thủ chưa có hình gốc → thân Hộ vệ nữ (ngoại lệ PD-1009). Thả tải: đổi đúng hình trong ≤ 30 s (TẠM), không vào lại màn | TB | High |
| TC-100-7-2 | AC-100-9-4 | 2 bé đã lưu, khác nghề, một bé vừa đổi nghề | TB: mở màn chọn người chơi (danh sách bạn đã lưu) | Mỗi dòng hiện chân dung nghề hiện tại của đúng bé đó; bé vừa đổi hiện nghề mới ngay | TB | Medium |
| TC-100-7-3 | AC-100-1-5, AC-100-9-4 | tạo Bơ nữ + Pháp sư qua màn hai bước | TB + ảnh: bước 1 chọn Bơ, nữ; bước 2 chọn Pháp sư; vào Làng, xem HUD, vào mê cung, chờ cặp tải xong | Thân và vũ khí theo Pháp sư, đầu và bảng màu theo Bơ nữ, cùng hình ở chân dung HUD và trong mê cung khi cặp đã tải; lúc đang tải là hình gốc Pháp sư nữ (nghề cũ, không lùi Hộ vệ); danh sách bạn đã lưu theo TC-100-7-2 | TB | High |
| TC-100-7-4 | AC-100-9-3 | mỗi nghề đang mở × 6 ngoại hình, cặp đã tải | TB + ảnh quét: đứng, đi, đánh, dùng chiêu, ngã | Đầu / bảng màu đúng bé, thân đúng nghề ở mọi clip; 0 hình tạm, 0 ô trống | TB | High |

## 7c. Khoá «Thử» khi có bạn (PD-950, AC-100-7-2, 6-6) · 1.0.0

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-100-8-1 | AC-100-7-2 | 2 máy, relay `ws://localhost`, cờ bật; B lần lượt ở 4 trạng thái: (a) trong tổ / làng chung; (b) chờ ⏳ khi phòng đã vào ván; (c) phòng đếm 3-2-1; (d) giữ chỗ trong sảnh chưa bắt đầu. 667×375 và 932×430 | TB: B tới Bệ (ở (c) đã mở Bệ sẵn), chọn nghề khác, chạm «Thử»; đọc danh sách bạn trên máy chủ phòng | 4 / 4 trạng thái: «Thử» hiện 🔒 kèm icon bạn và câu ngắn; chạm thì 0 lần vào Phòng Thử, B không rời tổ / phòng (máy chủ vẫn thấy đủ số bạn); xem trước vẫn đổi được; nút ≥ 44 px, không cuộn dọc | TB | High |
| TC-100-8-2 | AC-100-7-2 | 2 máy; B giữ chỗ trong sảnh chưa bắt đầu: (a) trước ván đầu; (b) sau khi ván xong, phòng về sảnh (giao diện không có đường từ sảnh tới Bệ, PD-989) | VS: `tests/unit/practiceApp.test.ts` «PD-950: đang giữ chỗ trong sảnh chưa bắt đầu thì «Thử» khoá, không rời phòng; rời phòng thì mở lại». Lệnh 2 máy: ở máy B gọi `app.enterPractice({classId})` rồi `app.changeHero({classId})`; rời phòng, gọi lại `enterPractice` | Khi còn giữ chỗ: `enterPractice` trả `false` kèm toast 🔒, B không rời phòng (máy chủ vẫn thấy đủ số bạn); `changeHero` trả `true` (AC 7-3). Sau khi rời: `enterPractice` trả `true`, đúng nghề gọi | VM | High |
| TC-100-8-3 | AC-100-6-6 | bé Hộ vệ / Xạ thủ / Pháp sư cấp 30 (nghề mới không có nút 💡); 2 máy, relay `ws://localhost`; 4 trạng thái như TC-100-8-1; 667×375 và 932×430 | Đường mở thật (một mình, ở Làng): Balo → nhóm Sách → tab «Trấn Phái» (`book-sub-talent`) → 💡 (`lane-hint-open`) → trả lời 2 câu. **A (giao diện):** ở mỗi trạng thái thử tới 💡 bằng nút Balo và phím Tab. **B (lệnh phụ, để thấy nút 🔒):** (a) `app.openBase(charId,'bag')` rồi đi tiếp bằng giao diện; (b) đặt `app.store.set({inVillage:true})` rồi mở như một mình; (c)(d) mở kết quả Gợi ý khi còn một mình, vào phòng bằng lệnh qua relay, đóng ✖ rồi mở lại 💡. Ở mỗi trạng thái chạm «Thử», lặp bằng Enter | A: 4 / 4 trạng thái không tới được nút «Thử» của Gợi ý ((a) Balo khoá, toast 🔒; (b) không có 💡; (c)(d) đang ở sảnh). B: nút ghi «🔒👫 Thử»; chạm và Enter đều không vào Phòng Thử, không rời tổ / phòng (máy chủ đủ số bạn), hai câu trả lời và Lối gợi ý còn nguyên, ≥ 44 px, không cuộn. Biên bản ghi rõ phần nào là «bằng lệnh» | TB | High |
| TC-100-8-4 | AC-100-6-6 | một mình ở Làng, màn Gợi ý Lối đã ra 1 gợi ý (một Lối chưa có điểm) | TB: chạm «Thử 3 phút»; đứng 181 s (đồng hồ giả); bấm ra | Vào Phòng Thử với đúng Lối đó; giây 181 vẫn ở trong phòng, 0 đồng hồ đếm ngược, 0 bị đẩy ra; ra thì về màn Gợi ý Lối | TB | High |
| TC-100-8-5 | AC-100-7-2 | 2 máy; B một mình đang mở sẵn Bệ (rồi màn Gợi ý), «Thử» đang sáng | TB: khi bảng đang mở, B được kéo vào tổ / chủ bấm đếm; chạm «Thử»; rồi B rời tổ | Chạm sau khi có bạn: không vào phòng, không rời tổ, nút thành 🔒. Sau khi rời tổ: «Thử» mở lại, không cần tải lại trang | TB | Medium |
| TC-100-8-6 | AC-100-7-4 | một mình, còn mê cung dở (đã nhặt 1 chìa), không bạn | TB: mở Bệ; chạm «Thử» và «Thử 3 phút»; ra phòng; bấm ▶ «Đi tiếp» | «Đổi» 🔒 kèm ▶; «Thử» **không** 🔒, vào được; ra xong lượt dở còn đúng 1 chìa, đúng bản đồ (PD-950: khoá «Thử» chỉ khi có bạn) | TB | High |

## 7d. Ca giữ lại cho lỗi Phòng Thử và Bệ (K-260101-116, Ben) · 1.0.0

Mã lỗi B-1..B-4, C-1, C-2, D-1..D-4 theo `K260101-116-CLASS-CHANGE.md` v1.00; B-5 đã chốt bằng PD-950, kiểm ở 7c. TC-100-9-12 giữ lại lỗi «khối thay thế» Will sửa ở K-260101-114 (`59b90aa8`).

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-100-9-1 | AC-100-6-4 | B-1. Lối đang chơi 0 ⭐, ván đã tung đủ số kích hoạt để được đúng 1 ⭐; đối chứng cùng ván không vào thử | TB: thắng ván (và lượt 2: tạm dừng, Chơi cùng, Hành trình) → Hành trình → 🏰 Căn cứ → sách chiêu → 💡 Gợi ý Lối → «Thử»; ra; tải lại trang | ⭐ sau khi ra và sau khi tải lại bằng đối chứng (1 ⭐) ở cả 2 đường; ⭐ không cộng hai lần; đánh trong phòng không thêm ⭐ | TB | High |
| TC-100-9-2 | AC-100-7-1 | B-2. đang giữa mê cung, mở lần lượt `bag`, `settings`, `journeys`, `base`, `help` | VM: gọi `enterPractice` ở từng màn; rồi đóng màn | 5 / 5 trả `false`, lượt mê cung còn; đóng về lại ván có cảnh chơi, điều khiển được, không màn trống | VM | High |
| TC-100-9-3 | AC-100-6-4 | B-3. bước mở nhân vật của `play` / `playParty` bị làm chậm (500 ms) | VM: gọi `play` (và `playParty`), trong lúc chờ gọi `enterPractice`; chơi xong ván | Mê cung mở **không** ở chế độ thử (hoặc `enterPractice` bị từ chối); ván được lưu và thưởng như thường | VM | High |
| TC-100-9-4 | AC-100-6-4 | B-3. đã vào Phòng Thử rồi ra bằng từng đường: nút ra, Đổi người chơi, về màn tiêu đề, tải lại trang | TB: sau mỗi đường, vào 1 mê cung thật, nhặt đồ, thắng; tải lại trang | 4 / 4 đường: ván thật kế tiếp cộng vàng, EXP, đồ, tiến độ và còn sau khi tải lại; không còn thuộc tính chế độ thử (bù nhìn, vũ khí cho mượn không vào balo) | TB | High |
| TC-100-9-5 | AC-100-6-4 | B-4. mở `?r3d=cel`, đang có lượt mê cung dở (1 chìa) | TB: vào Phòng Thử → «Đổi người chơi»; chọn lại bé | Lượt dở vẫn là mê cung đó, còn 1 chìa; không thành màn `practice`; lặp ở bản 2D cho cùng kết quả | TB | Medium |
| TC-100-9-6 | AC-100-7-2 | C-1. vào ván chung trong lúc lệnh đổi nghề đang ghi | VS: `tests/unit/changeHero100.test.ts` (A3), đặt `party` **sau khi** lệnh đã gửi | 6 / 6 xanh; kỳ vọng không bị đổi thành `false`; bé còn trong ván chung, Làng không dựng lại thành Làng riêng (như TC-100-6-17) | VS | Medium |
| TC-100-9-7 | AC-100-7-3 | C-2. Hộ vệ, làm chậm ghi bản lưu 1 s | TB: chạm «Đổi» sang Xạ thủ rồi «Thử» Pháp sư trước khi ghi xong; ra; mở sảnh 2 máy | «Thử» khoá khi đang đổi (hoặc bị từ chối); nghề đã lưu, danh sách người chơi, chân dung, icon sảnh trên cả 2 máy đều là Xạ thủ, chỉ số Xạ thủ | TB | High |
| TC-100-9-8 | AC-100-6-4 | D-1. vào thử từ Bệ và từ Căn cứ, rồi ra | TB: ra phòng về bảng Bệ / Căn cứ; bấm phím mũi tên 10 lần; đọc vị trí anh hùng | Làng dưới bảng đứng yên (anh hùng dời 0 px); phím chỉ chuyển nút trong bảng; đóng bảng thì Làng chạy lại | TB | Medium |
| TC-100-9-9 | AC-100-7-2 | D-2. làng chung, chủ phòng dùng bản cũ không có Bệ, khách bản mới (2 bản dựng) | TB: khách tới chỗ Bệ, chạm / bấm E | Không có nút bấm không phản hồi: hoặc không vẽ Bệ, hoặc mở và «Đổi», «Thử» 🔒 (mặc định TC, xem Q-QC-100-5); 0 lỗi console | TB | Medium |
| TC-100-9-10 | AC-100-6-4 | D-3. bé còn quà trùm chưa chọn, đang hẹn giờ hiện ở Làng | TB: vào Phòng Thử ngay trước khi hộp quà hiện, ở trong 30 s; ra về Làng, chọn quà | Trong phòng 0 hộp chọn quà, 0 «Không nhận được quà»; về Làng được mời đúng 1 lần, chọn thì nhận đúng 1 món | TB | Medium |
| TC-100-9-11 | AC-100-7-1 | D-4. đổi nghề, làm chậm bước quét lượt (`sweepRun`), rời Làng đúng lúc chờ | VM: gọi `changeHero`, giữ `sweepRun`, đổi màn sang mê cung, rồi thả | Lệnh hoặc bị từ chối và bản lưu y nguyên, hoặc không dựng lại Làng đè lên mê cung; mê cung tiếp tục, nghề trong ván và bản lưu khớp nhau | VM | Medium |
| TC-100-9-12 | AC-100-9-4, AC-100-9-3 | khối thay thế: hình tải trễ 3 s; và mạng ảnh bị cắt; 6 nghề × nam / nữ | TB: chụp mỗi 100 ms khi vào Phòng Thử, ra phòng, đổi nghề ở Bệ, xem trước ở màn tạo bé, Bệ, Balo; xem chân dung HUD, thẻ người chơi, sảnh, danh sách bạn đã lưu; đọc texture của anh hùng | 0 khung hình dùng khối thay thế (`ph_actor`) hay trống. Thân trong Làng / mê cung / Phòng Thử và ba ô xem trước (màn tạo bé, Bệ, Balo): nghề cũ là hình gốc đúng nghề, giới; ba nghề mới được là Hộ vệ cùng giới (đầu có thể là đầu mặc định) khi đang tải hoặc tải lỗi, tên và icon nghề vẫn đúng, hình về thì thay ngay. Chân dung HUD, thẻ, sảnh, danh sách: **0 lần** hình Hộ vệ cho nghề khác (PD-1020) | TB | High |

## 7e. Bản cuối: nạp hình theo nghề và sáu nghề mở mặc định · 1.0.0

Nạp hình theo nghề: `fix/100-lazy-class-hero` `fd5ce9cd` + `e2abc825` (K-260101-168): hình Sát Thủ, Dược Sĩ, Gọi Thú và thú chỉ tải khi có bé nghề đó. Will đã có bài cho: sảnh + bắt đầu ván 2 bé, Làng chặn tệp, ngoại tuyến sau khi đã tải. Năm ca 10-1..10-5 là phần chưa kiểm, chạy sau khi nhánh này vào `rc/1.0.0`, bản dựng PROD có service worker, không tham số cờ.

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu |
|---|---|---|---|---|---|---|
| TC-100-10-1 | AC-100-9-4, AC-100-9-3 | bé Hộ vệ nam, máy chưa từng tải hình nghề mới; đích lần lượt Sát Thủ, Dược Sĩ, Người Gọi Thú | TB: đợi phần tải trước xong; đổi ở Bệ rồi cắt mạng trong ≤ 1 s (chặn luôn yêu cầu hình); vào Làng, mê cung, đánh, dùng chiêu; đổi về Hộ vệ khi vẫn mất mạng; đổi lại nghề mới; mở mạng, không đổi cảnh | 0 lỗi, 0 khối màu, 0 đứng game. Màn chờ (PD-1033): mất mạng đúng lúc hình đang tải thì được thanh tải ≤ 6 s (đo từ lúc thanh hiện tới lúc vào được) rồi vào bằng hình lùi, quá 6 s là Fail; lượt có mạng: 0 màn chờ. Lúc chưa tải được: thân Hộ vệ cùng giới (PD-1009, được), chân dung và tên đúng nghề mới. Đổi về Hộ vệ đúng hình, đủ bộ đồ. Mở mạng: đúng hình nghề mới trong ≤ 30 s (TẠM), không đổi màn, không tải lại trang | TB | High |
| TC-100-10-2 | AC-100-9-3, AC-100-9-4 | 3 máy: A bé nghề cũ (máy được đo), chưa có hình nghề mới; C bé nghề cũ, vào cùng A để ván bắt đầu (cần 2 bé); B nghề mới (3 lượt: Gọi Thú, Dược Sĩ, Sát Thủ) vào **khi ván đang chạy** | TB (3 máy): A và C vào mê cung trước; B vào; ở A đọc hình bé B, thú, chiêu mỗi 1 s trong 30 s; lặp một lượt chặn tệp hình nghề mới ở A rồi mở | A không đứng, không màn chờ, 0 lỗi, 0 khối màu; đang tải thì thân bé B là Hộ vệ cùng giới (được), 0 lần là hình bé khác ở chân dung / tên; mạng thường ≤ 30 s đúng nghề, thú, hiệu ứng của B; chặn tệp thì A vẫn chơi được, mở mạng thì thay đúng mà không đổi cảnh | TB | High |
| TC-100-10-3 | AC-100-9-3 | 3 máy, ván ba bé: (a) Sát Thủ + Dược Sĩ + Gọi Thú; (b) Hộ vệ + Dược Sĩ + Gọi Thú; mỗi máy lúc đầu chỉ có hình nghề của mình | TB: tạo phòng, vào đủ 3, bắt đầu, mỗi bé đánh và dùng chiêu; chụp cả 3 máy, 667×375 và 932×430 | Trên cả 3 máy: 3 / 3 bé đúng nghề, đúng giới; thú và hiệu ứng hiện; 0 khối màu; 0 lỗi console; vào được ván không phải bấm lại | TB | High |
| TC-100-10-4 | AC-100-2-1, AC-100-9-4 | máy đã cài bản đang phát (`v0.9.6`) có service worker: 2 bé (Hộ vệ, Xạ thủ) có đồ, vàng, nhiệm vụ dở | TB: cùng địa chỉ, thay bản dựng cuối; mở lại, bấm 🔄; so hai bé; đổi một bé sang Gọi Thú lúc có mạng, đợi tải; cắt mạng, mở lại app | Hai bé y nguyên cấp, vàng, đồ, nhiệm vụ, đúng hình; bản mới có 6 nghề; bé nghề cũ không tải hình nghề mới; mất mạng mở lại: đúng nghề, thú, 0 khối màu, 0 lỗi | TB | High |
| TC-100-10-5 | AC-100-9-3 | 3 bé cấp 40 nghề mới (Sát Thủ, Dược Sĩ, Gọi Thú; Gọi Thú cả nam và nữ), đã mở một lần lúc có mạng rồi đợi 10 s | TB: cắt mạng, mở lại; vào mê cung; đánh, dùng đủ 3 ô chiêu, đổi sang chiêu còn lại trong kho rồi dùng; gọi hết loại thú; ngã rồi đứng dậy | 0 khối màu, 0 hiệu ứng hay đạn trống, 0 thú thiếu hình, 0 lỗi console; mọi chiêu chạy như lúc có mạng | TB | High |
| TC-100-10-6 | AC-100-9-1 | bản cuối, cờ mặc định, không tham số | TB (1 máy): mở màn tạo bé (chọn bé rồi chọn nghề), Bệ Đổi Nghề, «Chọn chiêu» trong Phòng Thử ở 667×375, 932×430, 812×375 sa21; tạo thật 1 bé Gọi Thú | 6 nghề ở cả 3 chỗ, 0 «Sắp có», không đòi cấp, không trả tiền; mỗi thẻ có hình anh hùng, icon vũ khí của nghề và tên đúng nghề (ở Phòng Thử tên rút gọn, bỏ chữ «Người»), không đòi phụ đề hay icon emoji (AC-100-1-1); tương phản chữ tên ≥ 4,5 : 1; 0 cuộn dọc, thẻ ≥ 44 px; bé mới vào Làng đúng nghề | TB | High |
| TC-100-10-7 | AC-100-9-2 | **Chỉ chạy nếu bản cuối khoá một nghề** (cờ mặc định tắt); có sẵn một bé đang là nghề đó | TB: mở màn tạo bé, Bệ, Phòng Thử; mở bé đang là nghề đó và chơi một ván | Nghề khoá không xuất hiện ở cả 3 chỗ (không thẻ «Sắp có»); bé nghề đó vẫn mở, giữ đồ và cấp, chơi được. Không khoá nghề nào: ghi UT | TB | High |
| TC-100-10-8 | AC-100-9-4 | **Từ 1.0.3.** máy A chưa có hình nghề mới của bé B (Gọi Thú); 2 nhánh: (a) A mất mạng lúc đang tải rồi có mạng lại; (b) chỉ chặn tệp hình rồi mở lại | TB (3 máy, như TC-100-10-2): A đang thấy B bằng hình lùi; có mạng lại (hoặc mở tệp), không đổi cảnh, không bấm gì; đọc hình bé B ở A mỗi 1 s trong 30 s; riêng nhánh (b) sau đó cho A vào Làng / mê cung kế tiếp rồi đọc lại; 3 lượt mỗi nhánh | Nhánh (a): hình đúng nghề của B thay trong ≤ 15 giây kể từ lúc có mạng lại, không đổi cảnh, 0 lỗi (PD-1045); trên bản 1.0.0 dự kiến Fail (đo được 46–73 s), không tính vào điều kiện 1.0.0. Nhánh (b) (PD-1048): **không đòi 15 giây**; trong 30 s giữ hình lùi vẫn đúng tên và icon nghề là đạt; sau bước đó cho A vào mê cung hoặc về Làng (lần vào kế tiếp) thì hình đúng nghề của B phải có ngay ở lần vào đó; 0 lỗi | TB | Medium |
| TC-100-10-9 | AC-100-9-4 | **Từ 1.0.3.** màn tạo bé, bước 2, lúc bong bóng «Đã tải xong» hiện; 667×375 (`&sa=0,59,21,59`) và 932×430 | TB (1 máy): chụp lúc bong bóng hiện; đo khung bong bóng và khung nút ▶ Chơi; bấm ▶ Chơi khi bong bóng còn đó | Cả hai cỡ: hai khung không giao nhau (0 px), nút ▶ Chơi thấy đủ, bấm một lần là vào (PD-1046). Trên bản 1.0.0 dự kiến Fail, không tính vào điều kiện 1.0.0 | TB | Medium |

## 8. Chia lô chạy

| Lô | Số TC | Cần | TC |
|---|---|---|---|
| L1 · vitest có sẵn | 36 | worktree mã; từng tệp, `--maxWorkers=2` | TC-100-1-1, TC-100-1-6, TC-100-1-7, TC-100-1-8, TC-100-2-1, TC-100-2-2, TC-100-2-3, TC-100-2-5, TC-100-3-1, TC-100-3-4, TC-100-3-5, TC-100-3-7, TC-100-3-8, TC-100-3-10, TC-100-3-12, TC-100-3-13, TC-100-3-14, TC-100-4-1, TC-100-4-2, TC-100-4-3, TC-100-4-4, TC-100-4-6, TC-100-4-8, TC-100-4-9, TC-100-5-1, TC-100-5-2, TC-100-5-4, TC-100-6-1, TC-100-6-4, TC-100-6-6, TC-100-6-8, TC-100-6-9, TC-100-6-11, TC-100-6-13, TC-100-6-14, TC-100-X-2 |
| L2 · vitest cần viết | 13 | như L1 | TC-100-1-2, TC-100-1-4, TC-100-1-5, TC-100-3-2, TC-100-3-3, TC-100-3-6, TC-100-3-9, TC-100-3-11, TC-100-4-7, TC-100-5-3, TC-100-5-5, TC-100-X-1, TC-100-X-3 |
| L3 · trình duyệt | 13 | **máy rảnh** cho 2 máy / đo 2 s; bản dựng thử bật `HERO_PICK_LIVE` (không commit); cần `v0.9.8`; relay chỉ `ws://localhost` | TC-100-1-3, TC-100-2-4, TC-100-4-5, TC-100-4-10, TC-100-4-11, TC-100-4-12, TC-100-4-13, TC-100-6-2, TC-100-6-3, TC-100-6-5, TC-100-6-7, TC-100-6-10, TC-100-6-12 |
| L4 · chờ 1.0.0, trước khi bật cờ (K-260101-01), không thuộc điều kiện đóng 0.9.9 | 4 | TBD · PIC Tester, chờ Dev sửa A1..A4 | TC-100-6-15, TC-100-6-16, TC-100-6-17, TC-100-6-18 |
| L5 · chờ DN-7, DN-8, DN-13 (hình cặp), không thuộc điều kiện đóng 0.9.9 | 4 | TBD · PIC Tester; bản có ảnh cặp và tải trễ | TC-100-7-1, TC-100-7-2, TC-100-7-3, TC-100-7-4 |
| L6 · Phòng Thử và Bệ (1.0.0, trước khi bật cờ) | 18 | PIC Tester; bản gộp 1.0.0 có Bệ + Phòng Thử; 2 máy cho 8-1..8-3, 8-5, 9-7, 9-9; dựng bản cũ cho 9-9 | TC-100-8-1, TC-100-8-2, TC-100-8-3, TC-100-8-4, TC-100-8-5, TC-100-8-6, TC-100-9-1, TC-100-9-2, TC-100-9-3, TC-100-9-4, TC-100-9-5, TC-100-9-6, TC-100-9-7, TC-100-9-8, TC-100-9-9, TC-100-9-10, TC-100-9-11, TC-100-9-12 |
| L7 · bản cuối, nạp hình theo nghề và 6 nghề (v1.05) | 7 | bản dựng PROD của `rc/1.0.0` đã gộp `e2abc825`; 10-4 cần thêm bản dựng `v0.9.6`; 10-2, 10-3 cần 2–3 máy | TC-100-10-1, TC-100-10-2, TC-100-10-3, TC-100-10-4, TC-100-10-5, TC-100-10-6, TC-100-10-7 |
| L8 · 1.0.3, không thuộc điều kiện 1.0.0 | 2 | TBD · PIC Tester, chờ Dev FE làm PD-1045, 1046; 10-8 cần 3 máy | TC-100-10-8, TC-100-10-9 |

Lệnh gốc L1:

```sh
npx vitest run src/services/local/heroChange.test.ts src/services/local/heroLook.test.ts src/services/local/outfits.test.ts src/services/local/outfitBound.test.ts src/services/local/perClassRules.test.ts src/domain/character/look.test.ts tests/unit/changeHero.test.ts tests/unit/autoEquipType.test.ts src/ui/lobbyHero.test.ts tools/relay/accounts.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000
```

## 9. Đối chiếu AC trong phạm vi ↔ TC (AC chưa phủ: 0)

| AC | TC |
|---|---|
| AC-100-1-2 | TC-100-2-1 |
| AC-100-1-6 | TC-100-2-2 |
| AC-100-1-7 | TC-100-6-1, TC-100-6-2 |
| AC-100-1-5 | TC-100-7-3 |
| AC-100-2-1 | TC-100-1-1, TC-100-1-2, TC-100-1-8, TC-100-2-5, TC-100-X-1, TC-100-X-2, TC-100-10-4 |
| AC-100-2-2 | TC-100-2-3, TC-100-2-4 |
| AC-100-2-3 | TC-100-3-9 |
| AC-100-2-4 | TC-100-3-10 |
| AC-100-3-3 | TC-100-3-14, TC-100-6-9, TC-100-6-10 |
| AC-100-3-4 | TC-100-3-6 |
| AC-100-3-5 | TC-100-3-7 |
| AC-100-3-6 | TC-100-3-8, TC-100-X-3 |
| AC-100-4-1 | TC-100-3-1, TC-100-X-2, TC-100-6-15 |
| AC-100-4-2 | TC-100-5-1 |
| AC-100-4-3 | TC-100-5-2 |
| AC-100-4-4 | TC-100-5-3 |
| AC-100-4-5 | TC-100-5-4 |
| AC-100-4-6 | TC-100-5-5 |
| AC-100-4-7 | TC-100-3-11 |
| AC-100-5-1 | TC-100-3-1 |
| AC-100-5-2 | TC-100-3-2, TC-100-4-6 |
| AC-100-5-3 | TC-100-3-1, TC-100-3-3 |
| AC-100-5-4 | TC-100-3-4, TC-100-4-12 |
| AC-100-5-5 | TC-100-4-1, TC-100-4-2, TC-100-4-3, TC-100-4-4, TC-100-4-6 |
| AC-100-5-6 | TC-100-4-5 |
| AC-100-5-7 | TC-100-3-5 |
| AC-100-5-8 | TC-100-4-7 |
| AC-100-5-9 | TC-100-4-7, TC-100-4-8, TC-100-4-9, TC-100-4-10 |
| AC-100-5-10 | TC-100-4-11 |
| AC-100-5-11 | TC-100-4-3, TC-100-4-12, TC-100-4-13 |
| AC-100-6-4 | TC-100-9-1, TC-100-9-3, TC-100-9-4, TC-100-9-5, TC-100-9-8, TC-100-9-10 |
| AC-100-6-6 | TC-100-8-3, TC-100-8-4 |
| AC-100-7-1 | TC-100-3-12, TC-100-6-3, TC-100-6-14, TC-100-9-2, TC-100-9-11 |
| AC-100-7-2 | TC-100-6-4, TC-100-6-5, TC-100-6-16, TC-100-6-17, TC-100-8-1, TC-100-8-2, TC-100-8-5, TC-100-9-6, TC-100-9-9 |
| AC-100-7-3 | TC-100-6-6, TC-100-6-7, TC-100-6-18, TC-100-9-7 |
| AC-100-7-4 | TC-100-6-8, TC-100-8-6 |
| AC-100-7-5 | TC-100-3-13, TC-100-4-13 |
| AC-100-8-4 | TC-100-6-11, TC-100-6-12 |
| AC-100-8-5 | TC-100-6-12, TC-100-6-13, TC-100-X-3 |
| AC-100-8-6 | TC-100-1-3, TC-100-1-4, TC-100-X-1 |
| AC-100-8-7 | TC-100-1-5 |
| AC-100-8-8 | TC-100-1-6 |
| AC-100-8-9 | TC-100-1-7 |
| AC-100-9-1 | TC-100-10-6 |
| AC-100-9-2 | TC-100-10-7 |
| AC-100-9-3 | TC-100-7-4, TC-100-9-12, TC-100-10-1, TC-100-10-2, TC-100-10-3, TC-100-10-5 |
| AC-100-9-4 | TC-100-7-1, TC-100-7-2, TC-100-7-3, TC-100-9-12, TC-100-10-1, TC-100-10-2, TC-100-10-4, TC-100-10-8, TC-100-10-9 |

## 10. AC không có ca trong tệp này: đã phủ bằng bài tự động trên `rc/1.0.0` (M1)

| AC | Bài tự động (M1, `M4-100.md` mục 1) | Nội dung |
|---|---|---|
| AC-100-1-1, 1-3, 1-4 | `tests/e2e/create_two_step_100` | màn tạo hai bước, chọn sẵn, tên điền sẵn theo bé |
| AC-100-3-1, 3-2 | `tests/e2e/change_hero_100` | Bệ Đổi Nghề, xem trước |
| AC-100-6-1, 6-2, 6-3, 6-5, 6-7 | `tests/e2e/practice_room_100`, `practice_pick_100` | Phòng Thử Chiêu |
| AC-100-8-1, 8-2, 8-3 | `tests/e2e/pairs_party_100`, `late_class_100`; `K115-MIX-VERSION.md` (bản cũ) | sảnh, `lk`, bản cũ thấy hình |
| AC-100-10-1, 10-2, 10-3 | `create_two_step_100`, `reg_cards_100`, `practice_pick_100` | bố cục, nút 44 px, icon |
| AC-100-10-4, 10-5 | `create_two_step_100` (bàn phím), `practice_pick_100` (giảm chuyển động) | bàn phím / tay cầm, giảm chuyển động |

Ghép AC ↔ bài dựa trên tên bài và dòng đầu tệp; QC chưa chạy, chưa đọc hết thân bài.

## 11. Câu hỏi cho BA / PO / Ben (TC làm theo mặc định, không chặn)

| Mã | Hỏi | Ai | Mặc định trong TC |
|---|---|---|---|
| Q-QC-100-1 | AC-100-8-7: đã có test «bản cũ hơn không đè» theo giờ, chưa thấy ca bản 5 giờ mới hơn đè bản 6. Dev có thêm không? | Ben | **Đóng (PD-860: bắt buộc có bài tự động bản 5 mới hơn không đè bản 6 trước khi đóng 0.9.9)** |
| Q-QC-100-2 | DN-6 chưa gộp vào nhánh bản; 0.9.9 có gồm DN-6 không? | Ben, Jarvis | **Đóng (PD-861: 0.9.9 có DN-6; chưa gộp thì TBD nhưng không đóng 0.9.9)** |
| Q-QC-100-3 | AC-100-3-3 «≤ 2 s»: đo trên máy nào? | Celine | **Đóng (PD-862: bản dựng, tải < 15, Chromium 667×375, trung vị 3 lần)** |
| Q-QC-100-4 | `HERO_PICK_LIVE` là hằng, không có cờ URL: Tester bật bằng bản dựng tạm có được không? | Ben | **Đóng (PD-863: được, không commit)** |
| Q-QC-100-5 | Làng chung mà chủ phòng dùng bản cũ: máy bản mới vẽ Bệ nhưng bấm không ra gì (Ben D-2). Bé phải thấy gì? | Mia | **Còn mở.** Mặc định: không vẽ Bệ, hoặc mở được và «Đổi», «Thử» 🔒 (TC-100-9-9) |
| Q-QC-100-6 | AC-100-9-4 đòi «hình gốc đúng nghề» khi cặp chưa tải; ba nghề mới lùi về Hộ vệ. Cho phép không? | Mia | **Đóng (PD-1009, US-100 v1.07): được, chỉ thân nhân vật trong Làng / mê cung / Phòng Thử, ba nghề mới; không ở chân dung, thẻ, sảnh, danh sách, màn tạo bé, Bệ** |
| Q-QC-100-7 | AC-100-5-11 cho đổi vũ khí của bộ nghề khác rồi «thấy ô trống»; AC-100-5-4 ghi «không ô vũ khí trống» và đồ khởi đầu chỉ phát 1 lần. Bé đổi sang nghề đó không có vũ khí thì sao? | Mia | **Đóng (PD-1019, US-100 v1.08): ô để trống, vẫn đánh được, không thêm mã (TC-100-4-12, 3-4)** |
| Q-QC-100-8 | PD-1009 cấm hình lùi ở màn tạo bé và xem trước ở Bệ; `rc/1.0.0` @ `104fd0ae` (K-172) vẽ hình lùi Hộ vệ ở hai chỗ đó và ở Balo để khỏi ô trống. Nới AC hay bỏ? | Mia | **Đóng (PD-1020): hình lùi được thêm ở ô xem trước của màn tạo bé, Bệ, Balo (TC-100-9-12)** |
| Q-QC-100-9 | AC-100-6-6 đòi «Thử» 🔒 ở Gợi ý khi có bạn, nhưng giao diện không mở được màn đó ở trạng thái nào (Balo khoá trong tổ; chờ ⏳ không có 💡; đếm / giữ chỗ ở sảnh). Giữ cách kiểm bằng lệnh? | Mia | **Đóng (PD-1021): giữ kiểm bằng lệnh (TC-100-8-3)** |
| Q-QC-100-10 | PD-1045 đo 15 giây «sau khi máy có mạng lại». Tệp hình bị lỗi mà máy không mất mạng (không có sự kiện `online`) thì đo từ đâu, có bắt buộc ≤ 15 giây không? | Mia | **Đóng (PD-1048, TẠM):** không buộc 15 giây; giữ hình lùi, hình đúng có muộn nhất ở lần vào Làng / mê cung kế tiếp (TC-100-10-8 nhánh b) |

## 12. Lệnh đếm (chạy ở gốc repo)

```sh
python3 - <<'PY'
import re,subprocess
us=subprocess.check_output(['git','show','origin/docs/us-093:Docs/product/US-100-DOI-NGHE.md'],text=True)
tc=open('Docs/qa/TC-100-DOI-NGHE.md',encoding='utf-8').read()
ac=set(re.findall(r'^\| (AC-100-\d+-\d+) \|',us,re.M))
wait={f'AC-100-{g}-{i}' for g,n in [(6,7),(10,5)] for i in range(1,n+1)}
wait-={'AC-100-6-4','AC-100-6-6'}
wait|={'AC-100-1-1','AC-100-1-3','AC-100-1-4','AC-100-3-1','AC-100-3-2','AC-100-8-1','AC-100-8-2','AC-100-8-3'}
rows=re.findall(r'^\| (TC-100-[0-9X]+-\d+) \| ([^|]+) \|',tc,re.M)
got=set(); orphan=[]
for t,c in rows:
    a=re.findall(r'AC-100-\d+-\d+',c); got.update(a)
    if not a or set(a)-(ac-wait): orphan.append(t)
print(f'AC {len(ac)} · trong phạm vi {len(ac-wait)} · có TC {len(got&ac)} · thiếu {sorted(ac-wait-got)} · chờ 1.0.0 {len(wait&ac)} · TC {len(rows)} · ngoài phạm vi {len(orphan)}')
PY
```

Kết quả (02/01/2027, v1.09): `AC 65 · trong phạm vi 47 · có TC 47 · thiếu [] · chờ 1.0.0 18 · TC 97 · ngoài phạm vi 0`. 18 AC «chờ 1.0.0» kiểm bằng bài tự động, xem bảng ở mục 10

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.08 | 2027-01-02 | K-260101-221: PD-1033, TC-100-10-1 chấm theo trần thanh tải 6 s khi mất mạng. Số TC không đổi (95) | (QC) June (QT-4) |
| v1.07 | 2027-01-02 | K-260101-196: US-100 v1.08 (PD-1019..1021), rc `1797143c`; sửa 3-4, 4-7, 4-8, 4-9, 4-11, 4-12, 9-12; 4-8, 4-9 sang bài có sẵn; đóng Q-7..9. Số TC không đổi (95) | (QC) June (QT-4) |
| v1.06 | 2027-01-02 | K-260101-192: US-100 v1.07; sửa 9 ca (4-3, 4-4, 4-7, 7-1, 7-3, 8-3, 9-12, 10-1, 10-2); +4-8..4-13 (AC-100-5-9, 5-10, 5-11); +Q-QC-100-7..9, đóng Q-6. 89 → 95 TC | (QC) June (QT-4) |
| v1.05 | 2027-01-02 | K-260101-170: US-100 v1.06 (PD-989); sửa 6-5, 6-6, 6-7, 8-2 sang lệnh; +mục 7e TC-100-10-1..10-7 (nạp hình theo nghề, AC-100-9-1, 9-2); +Q-QC-100-6. 82 → 89 TC | (QC) June (QT-4) |
| v1.04 | 2027-01-01 | K-260101-127: US-100 v1.04, PD-950; sửa 6-4, 6-5; +8-1..8-6 (khoá «Thử», AC 7-2, 6-6); +9-1..9-12 (lỗi Ben K-260101-116 và khối thay thế); +Q-QC-100-5; AC 6-4, 6-6 vào phạm vi. 64 → 82 TC | (QC) June (QT-4) |
| v1.03 | 2027-01-01 | K-260101-96: PD-947, +TC-100-7-1..7-4 cho AC-100-9-4, 9-3, 1-5 (viết trước, chờ DN-7, 8, 13); 3 AC chuyển từ bảng chờ sang đã có TC. 64 TC | (QC) June (QT-4) |
| v1.02 | 2027-01-01 | K-260101-06: TC-100-X-2 và quy ước mốc: golden so `v0.9.6` (C8) | (QC) June (QT-4) |
| v1.01 | 2027-01-01 | K-251231-999: TC-100-6-10 theo PD-862; +TC-100-6-15..18 (lỗi A1..A4 của Ben, chờ 1.0.0 trước khi bật cờ, K-260101-01); đóng Q-QC-100-1..4 | (QC) June (QT-4) |
| v1.00 | 2027-01-01 | Tạo mới: US-100 v1.02 phần DN-1..DN-6, bảng chờ 1.0.0. Thẻ K-251231-983 | (QC) June (QT-4) |
| v1.09 | 2027-01-02 | K-260101-228: US-100 v1.10; sửa 10-2 (3 máy), 10-6 (thẻ nghề: hình, icon vũ khí, tên); +10-8, 10-9 (AC-100-9-4, 1.0.3); mở Q-QC-100-10. 95 → 97 TC, mã và thứ tự ca cũ không đổi | (QC) June (QT-4) |
| v1.10 | 2027-01-02 | K-260101-233: PD-1048: sửa TC-100-10-8 nhánh (b), đóng Q-QC-100-10. Số ca 97, mã và thứ tự không đổi; M4-100 không đổi | (QC) June (QT-4) |
| v1.11 | 2027-01-02 | K-260101-243: TC-100-4-13 (c) ghi đúng phản hồi của app (`false`, khoá «trade»), theo ghi nhận của Helen ở lô B. Không đổi mã, số ca | (QC) June (QT-4) |
