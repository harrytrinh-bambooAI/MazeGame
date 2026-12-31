# Chạy 31 ca 0.9.8 trên một máy (VS 13 + TB 18)
Phiên bản: v1.00 · 2027-01-01 · (Tester) June (QT-4) · thẻ K-251231-889

## 0. Tóm tắt
- **31 / 31 ca đã chạy: 28 Pass · 3 Pass\* · 0 Fail · 0 TBD.** Không thấy ca nào mất hay ghi đè dữ liệu bé.
- Ngoài 31 ca (đo thêm theo PD-811): **AC-KM-1 KHÔNG đạt ở 932×430** (mục 4).
- Mã đã chạy: `origin/rc/0.9.8` @ `9b0693ff` (có màn chào mẫu B và khung món đồ mới). Bộ ca: `TC-098-CON-LAI.md` v1.00 @ `f915b354`; số ca từng nhóm khớp (VS 13, TB 18). PD-810 (chỉ 1 và 2 nút) áp cho nhóm MC.
- Đối chứng `v0.9.6` chỉ cần cho ca đỏ của `voice_auto` (mục 3, MC-7).
- Máy dùng chung tải 70–160 suốt lượt chạy; Chromium không màn hình, không có máy thật.

## 1. Nhóm VS (test Dev viết, chạy lại): 12 Pass · 1 Pass*
| TC | Kết quả | Bằng chứng |
|---|---|---|
| SB-1 | Pass | vitest 14 tệp 278/278 (`booksToPages`) |
| SB-3 | Pass | cùng lượt (`bookRewardText`, «AC-SB-4») |
| SB-5 | Pass | cùng lượt («AC-SB-5») |
| SB-8 | Pass | `booksKitOff` xanh; golden 35 đạt, 3 bỏ qua sẵn |
| KP-1 | Pass | `restore-guard` «AC-KP-1..5» |
| KP-2 | Pass | `restore-guard` «AC-KP-6..12», `save-guard` |
| NU-1 | Pass | `unsaved_chip.spec.ts` 2/2 (667×375, 932×430) |
| BC-1 | Pass | `variant_row_098.spec.ts` 8/8; đã xem ảnh `k889/img/bc.jpg` |
| DD-1 | Pass | `link.test.ts` (trong 278) |
| ST-1 | Pass | `assassinPlay860` «AC-096-4-8» |
| ST-3 | Pass | `assassinPlay860` «AC-096-4-9» |
| MC-7 | Pass* | `splash.spec.ts` 8/8 (có 4 test SPLASH 098); `e2e:offline`: `offline_splash`, `offline_mazegen`, `offline` xanh. 2 test `voice_auto` (bộ giọng, không thuộc màn chào) đỏ hai lần, **đỏ y hệt trên v0.9.6** (tải được 74–108/694 tệp): có sẵn hoặc do tải máy |
| GH-1 | Pass | `seatReuse868`, `partyInviteCls`, `invite`, `link`, `relay` |

## 2. Nhóm một trình duyệt (TB): 16 Pass · 2 Pass*
| TC | Kết quả | Thấy gì | Ảnh trong `img/sheet.jpg` |
|---|---|---|---|
| SB-2 | Pass | Hộ vệ kiếm, Xạ thủ cung, Pháp sư gậy: +8 trang (2 sẵn + 6), 0 sách, không hộp «Sách biến thể», tải lại không cộng | SB2 |
| SB-4 | Pass | 667×375: hàng nhiệm vụ 3 vùng hiện icon trang, 0 chỗ «sách biến thể», không cuộn; rương SQ-BANDO-03 có 2 lựa chọn, chọn «6 trang» được đúng 6 trang | SB4 |
| SB-7 | Pass | Búa, quyền trượng, nỏ, súng, pháo: học dạng 2 chiêu 10 (11→5), còn 5 trang thì nút khóa, không trừ; thêm 1 trang học chiêu 20 (6→0), dạng trước còn; vào ván ô K/L là chiêu `_v1`, tung có hồi chiêu | SB7 |
| KP-3 | Pass | Offline vào chơi 2 lần (0 vàng), có mạng nhận 500; 0 PUT sau khi có mạng, 0 `pageerror` | KP3 |
| KP-4 | Pass | Máy và máy chủ đều 750 | KP4 |
| KP-5 | Pass | (a) lên cấp 29 ngoài mạng: đẩy lên; (b) bản sao trước mốc, cùng cấp: máy chủ 500 thắng | KP5a, KP5b |
| KP-6 | Pass | Nhập tệp `.json` qua Cài đặt → Phụ huynh → Cấu hình dữ liệu: tệp (7 vàng) thắng và lên máy chủ | KP6 |
| KP-7 | Pass* | Offline 6 lần: không khóa, không ghi gì; có mạng: bé về đúng cấp 16, 123 vàng, 2 món, vào chơi được. **Lưu ý:** khi mất mạng, ID ĐÚNG vẫn bị báo «❓ ID chưa đúng» (và đọc thành tiếng). AC-KP-10 không quy định chữ; đề nghị Mia chốt | KP7 |
| KP-8 | Pass | (a) 0 PUT/POST, máy nhận bản cấp 5, máy chủ không đổi; (b) 0 yêu cầu lên máy chủ, dữ liệu máy y nguyên. Lời báo là câu kỹ thuật tiếng Anh («Invalid input: expected number…»), thẻ bé vẫn hiện số của bản hỏng | KP8a, KP8b |
| ST-2 | Pass | Dao, phi tiêu, móng × (giữa phòng, sát tường, bất khả xâm phạm): lướt được, ngoài thân boss, không trong tường, đi tiếp được; lúc bất khả xâm phạm boss không mất máu | ST2 |
| ST-4 | Pass | 2D và 3D: 3 lần chạm đều ra «🎯 Lại gần quái hơn», mana và hồi chiêu không đổi, toast không đè nút cảm ứng | ST4 |
| ST-6 | Pass | 3 vũ khí: 2 điểm nổ, bóng mờ đúng áo, mất sau nổ (`img/st6.jpg`; một bóng có khi nằm dưới thanh máu boss). «Quái không đuổi bóng»: bóng chỉ là hình vẽ, không phải thực thể trong sim | ST6 |
| MC-1 | Pass | 4 cỡ: đủ 6 nhân vật + 5 boss, không quái thường, tên + phiên bản + nút rõ, không cuộn, nút ≥ 44 px; khớp ảnh chuẩn `splash_B_v2.jpg` | MC1 |
| MC-2 | Pass | 1 nút «Bắt đầu», xem ảnh không che chân hình nào | MC1 |
| MC-3 | Pass | «Thoát» và «Cài app» (hiện muộn) ở 4 cỡ: khung dời lên, không che chân, không cắt tên game | MC3 |
| MC-4 | Pass | 5 kiểu (web, đã cài, có lời mời cài, iPad tab, iPad đã cài): tối đa 2 nút | MC4 |
| MC-5 | Pass | Giảm chuyển động: canvas và ảnh cách 5 s giống hệt; bấm Bắt đầu vào được | MC5 |
| MC-6 | Pass* | Vào sân rồi đứng yên, mỗi lúc một bạn ra đòn, không hình đứng giữa đường (`img/mc6.jpg`, `mc6b.jpg`). **Chưa kiểm độ mượt:** không có máy tính bảng thật; trung vị khung 234 ms là do vẽ phần mềm + tải máy | — |

Ghi chú đọc số MC: phép đo hình học tự viết (ước bề ngang hình = nửa ô 128) báo «che» ở 667×375 (−21 px) và 1920×1080 (−58 px); xem ảnh thì nút chỉ nằm cạnh chân Hộ vệ, không che. Kết luận theo ảnh.

## 3. Cách dựng (khác với thao tác tay của bé)
- Cấp, trang sách, đồ, cờ tiền đề: lệnh kiểm thử (`cheat`, `dev.grant`). Nhận thưởng nhiệm vụ: gọi `app.storyComplete` (đúng hàm game gọi khi xong bước), không đi hết các bước.
- KP: máy chủ tài khoản cục bộ `tools/relay/relay-server.mjs` (`ACCOUNTS_DIR` tạm) cổng 5386, app cổng 5394 với `VITE_ACCOUNT_BASE`. «Mất mạng» = chặn yêu cầu tới máy chủ tài khoản (`navigator.onLine` vẫn đúng). «Làm hỏng kho» = ghi đè bản ghi trong IndexedDB khi app không chạy. Lệnh sao lưu gọi thẳng `backupNow()`.
- ST: đặt vị trí bé / boss và trạng thái boss trong sim; tung bằng phím K hoặc chạm nút. Bản 3D không có `window.__mca`: spec chèn một móc khi tải mô-đun 3D (chỉ trong trình duyệt thử, không sửa mã).
- MC: «đã cài» giả `display-mode: standalone`, lời mời cài bắn `beforeinstallprompt`, iPad giả user agent.
- Lỗi của chính spec đã sửa rồi chạy lại (không tính là lỗi game): sai cổng (lượt MC đầu chạy nhầm máy chủ bản 0.9.6 của agent khác, đã bỏ), chiêu theo vũ khí cần id có hậu tố, cờ tiền đề trùng làm rương tự nhận, bảng Hành trình nhớ trang, tab Cài đặt, toast 3D, chiêu cấp 30 không có dạng 2.
- Kết quả đẩy một lần ở cuối, không đẩy theo từng nhóm như thẻ yêu cầu.

## 4. Đo thêm (PD-811, không nằm trong 31 ca)
| AC | Cỡ | Kết quả |
|---|---|---|
| AC-KM-1 | 667×375 | Đạt: 4 nút một hàng, cao 44 px, «Bỏ ưa thích», «Bán · 123.456» không cắt, không cuộn. Nút «Khóa» rộng 48 px |
| AC-KM-1 | 932×430 (có và không tai thỏ) | **Không đạt** (Trung bình): 4 nút xếp 2×2 (cột chi tiết rộng 190 px khi ≥ 860 px), chữ «Bán · 123.456» bị cắt ở mép (`img/km-932.jpg`). Giá 123.456 là nhãn theo AC, đã thay chữ trong trang; giá thật của món thử là 336 |

Chưa đo: Cửa hàng / Lò Rèn (AC-KM-2). Chưa đối chiếu 0.9.6 (AC mới của 0.9.8).

## 5. Lệnh
```
npx vitest run src/services/local/booksToPages.test.ts src/services/local/booksKitOff.test.ts src/content/bookRewardText.test.ts src/services/local/skillBooks.test.ts tools/relay/restore-guard.test.ts tools/relay/save-guard.test.ts src/party/link.test.ts src/sim/assassinPlay860.test.ts src/sim/classKitAssassin.test.ts src/game/view/shadowClones.test.ts src/party/seatReuse868.test.ts src/ui/partyInviteCls.test.ts src/party/invite.test.ts tools/relay/relay.test.ts --pool=forks --maxWorkers=2 --testTimeout=400000
npx vitest run src/sim/golden --pool=forks --maxWorkers=1 --testTimeout=400000
PW_PORT=5384 npx playwright test tests/e2e/unsaved_chip.spec.ts tests/e2e/variant_row_098.spec.ts tests/e2e/splash.spec.ts --workers=1 --timeout=600000
PW_PORT=5395 npx playwright test -c playwright.offline.config.ts --workers=1
# spec ở Docs/qa/k889/ (chép vào tests/e2e/ rồi chạy)
ACCOUNTS_DIR=<tạm> PORT=5386 HOST=127.0.0.1 ALLOWED_ORIGINS=http://localhost:5394 node tools/relay/relay-server.mjs
VITE_LAN=1 VITE_ACCOUNT_BASE=http://127.0.0.1:5386 npx vite --port 5394 --strictPort
PW_PORT=5394 npx playwright test tests/e2e/qa889_{books,kp,st,mc,km}.spec.ts --workers=1
```

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Chạy 31 ca + đo thêm AC-KM-1 | (Tester) June (QT-4) |
