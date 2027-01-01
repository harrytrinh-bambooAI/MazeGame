Phiên bản: v1.00 · 2027-01-01

# K-251231-930 · Phân loại bài trình duyệt cũ đang đỏ trước khi đóng 0.9.9

Người chạy: (Tester) Tiara, QT-3. Mã: `origin/rc/0.9.9` @ `bdc390ae`. Đối chứng: `v0.9.6` @ `49a957c2`. Chromium giả lập, 1 worker, không trace / video, `localhost:5389`, `VITE_ACCOUNT_BASE` giả, relay LAN cục bộ. Máy dùng chung, tải khoảng 37–86. Chưa chạy trên máy thật.
Ảnh, log, bản sao bài: `T/ti930-tmp/out/`, `T/ti930-tmp/spec/` (`T` = `/Users/harry/.claude/jobs/51cfd598/tmp`).
Trình duyệt: Playwright 1.64.1 đòi `chromium_headless_shell-1248` nhưng máy không có (mọi bài đỏ ngay khi mở). Lượt này trỏ `executablePath` sang bản 1255 đã cài, không tải gì thêm.

## Kết luận

**Không có bài đỏ nào là lỗi game mới chặn 0.9.9.** Trong 31 bài không thấy lỗi S1 / S2. Ba bài chạm tới lỗi / giới hạn của game (S3 một, S4 hai), đều có từ 0.9.6.

Tổng 31 bài = 28 bài của K-897 (đã gồm UI-07 ở 932) + UI-08 + `touch` điện thoại 844×390 (khai báo dòng 331, đỏ ở dòng 421: một bài) + `lan_host_transfer:129`.

| Loại | Số bài |
|---|---|
| Bài lỗi thời (game đã đổi có chủ ý) | 15 |
| Bài viết sai (giả định không có trong game thật) | 7 |
| Do tải | 5 |
| Do môi trường | 1 |
| Lỗi / giới hạn game, có sẵn | 3 |
| Lỗi game mới | 0 |
| Chưa rõ | 0 |

## Bảng từng bài

"Có sẵn" = hành vi làm bài đỏ đã có ở `v0.9.6`. "chạy" = đo trên `v0.9.6`; "đọc mã" = chỉ soi mã.

| # | Bài | Loại | Căn cứ | Bằng chứng | Từ 0.9.6 | Việc cần làm |
|---|---|---|---|---|---|---|
| 1–6 | `rel041` P2 ×6 | Lỗi thời | Balo 12 ô, bài đòi 10 | Dùng lại K-906 (Anna), không chạy lại | có sẵn (chạy, K-906) | Sửa bài |
| 7 | `wave1b` thẻ Ba Đom Đóm 667 | Do tải (kèm giả định sai) | Màn thắng hiện sau khoảng 5,4 s, quá hạn chờ 5 s. Chờ 30 s thì tới bước kiểm bố cục, báo cuộn 389 > 375 **chỉ khi** giả vùng an toàn 47/47/0/21 ở 667×375 (cỡ này là máy không tai thỏ); bỏ vùng an toàn: 375/375 | `run1`, `run2`, `probe-win.png`, `run5` VIC-sa / nosa; bản sao bỏ mục cuộn: xanh (`run13`) | có sẵn (chạy: cùng 389/375) | Sửa bài: hạn chờ ≥ 30 s, không giả vùng an toàn ở 667 |
| 8 | `wave1b` thẻ Ba Đom Đóm 932 | Do tải | Chỉ quá hạn 5 s | `run2`, `run13` xanh | đọc mã | Sửa bài: hạn chờ |
| 9, 10 | `wave1b` boss chọn 1 trong 3 + 📸, 667 và 932 | **Lỗi game S4** + hạn chờ | Qua hạn chờ thì đỏ vì ✕ của thẻ kỷ niệm nằm ngoài vùng an toàn (BUG-K930-01) | `run2`, `rc-memory-844.png`; bỏ riêng mục đó thì cả bài xanh | có sẵn (chạy: cùng toạ độ) | PO quyết sửa game hay nới bài; không chặn |
| 11, 12 | `ur_k245_iphone` UR-27 ×2 | Lỗi thời | `.register > span` không còn (nhãn đã bỏ khỏi `screens.tsx`) | đọc mã; bản sao bỏ phép đo nhãn: 2/2 xanh | có sẵn (đọc mã: cũng không có span) | Sửa bài: bỏ phép đo khoảng cách nhãn |
| 13, 14 | `dialog_end` n=2 ×2 | Lỗi thời | Khách chỉ có «Chờ đội trưởng» | Dùng lại K-260101-26 | có sẵn (chạy, K-260101-26) | Sửa bài |
| 15, 16 | `ui_gaps` UI-07 667, 932 | Lỗi thời | 28 / 29 thẻ vì PD-790 ẩn `variantBook` | K-260101-26; chạy lại vẫn 28/29 (`run10`) | không (0.9.6 xanh), đổi có chủ ý | Sửa bài: lọc thẻ ẩn |
| 17 | `core` E9 trùm Gấu Rêu | Do tải | Xanh khi chạy riêng (2,7 phút) | `run6` | không cần đối chứng | Không phải làm |
| 18, 19 | `dialog_x2` Cảnh kết 667, 932 | Bài viết sai | Bài đặt `ending` khi đang chơi nên nút đồng hồ HUD che ✕. Đường thật (Bộ sưu tập → Album → Xem lại) ở màn căn cứ, HUD ẩn: chạm ✕ đóng được | `rc-ending-667/932.png`, `run4`; bản sao mở từ căn cứ: 2/2 xanh gồm Esc | có sẵn (chạy: cùng lỗi che) | Sửa bài: `openBase('collection')` trước |
| 20, 21 | `dialog_x2` Hướng dẫn chơi cùng 667, 932 | Bài viết sai (chập chờn) | Đo nút lúc thẻ còn đang phóng 0,97 → 42,65 px. Chờ hết hiệu ứng: 44×44 | `run3`, `rc-guide-667/932.png`; bản sao chờ 0,8 s: 2/2 xanh | có sẵn (chạy: 667 đỏ, 932 xanh) | Sửa bài: chờ hết hiệu ứng |
| 22 | `errorlog` | Lỗi thời | Nhật ký lỗi nằm ở tab «Phụ huynh»; bài không bấm tab | Thêm một lần bấm `settings-tab-adv`: xanh (12,6 s) | có sẵn (đọc mã) | Sửa bài |
| 23 | `party19` | Bài viết sai | `data-testid="team-card"` trùng giữa hộp Thẻ Đội và hai nút đồng đội trên HUD | Bản sao tìm theo `role=dialog`: xanh cả bài | có sẵn (đọc mã) | Sửa bài (hoặc Dev đổi testid nút HUD) |
| 24, 25 | `vision_visual` RES 1, RES 2 | Lỗi thời | Đêm chỉ sáng quanh bé khoảng 2 ô (IN-46, 0.8.0) và phủ xanh 0,24 cả vùng thấy (IN-07): tỉ lệ sáng 0,69–0,76 (bài đòi > 0,85), alpha ô anh hùng 61 (bài đòi < 10) | `run6`, `res2-night.png`; nới hai ngưỡng (0,6 và 65): 2/2 xanh | có sẵn (chạy: cùng tỉ lệ) | Sửa bài: ngưỡng theo thiết kế mới |
| 26 | `voice_offline` | Môi trường | Cần service worker, vite dev không có | Dùng lại K-260101-26 (xanh trên bản build) | có sẵn (chạy) | Chạy trên bản build |
| 27 | `responsive_parity` web1366 | Do tải | Chạy riêng xanh (cần chạy kèm phone932) | Dùng lại K-260101-26 | không đối chứng | Không phải làm |
| 28 | `touch:209` đăng ký 844×390 | **Giới hạn game S3** | Bàn phím ảo còn 190 px thì nút «Chơi» bị che; Enter vẫn vào game | Dùng lại K-906 (`k906/touch209-dang-ky.png`) | có sẵn (chạy, K-906) | PO quyết; không chặn |
| 29 | `ui_gaps` UI-08 | Bài viết sai | Màn Dừng vẽ lại nút nên mất dấu `data-kb`; bài đổi mục căn cứ bằng hàm nên focus rơi về `body` | Bỏ đoạn Dừng (đã đo riêng 9/9 ở K-260101-09), đặt focus vào tab, không đòi vòng nút cuối: **xanh đủ 18 màn còn lại** (`run10`). Đổi mục bằng bàn phím thật: focus vẫn còn (`run9`) | không đối chứng | Sửa bài |
| 30 | `touch:331` điện thoại 844×390 (đỏ ở dòng 421) | Do tải | Xanh cả 667 và 844 khi chạy riêng | `run6`; K-906 cũng ghi chập chờn do tải | có sẵn (K-906) | Không phải làm |
| 31 | `lan_host_transfer:129` | Bài viết sai + tải | Thông báo «🤝 Về đội rồi!» hiện ngay lúc máy cũ nối lại rồi tắt sau khoảng 4 s; bài soi sau ba bước chờ khác. Lượt đầu đỏ sớm hơn (dòng 111, quá 10 s) do tải | Ghi mọi thông báo: 🤝 từ giây 14,3 đến 18,1; bản sao nới hạn chờ: xanh hết các bước | có sẵn (đỏ cả mã cũ theo đề bài) | Sửa bài: ghi thông báo từ lúc nối lại rồi mới soi |

## BUG-K930-01 · ✕ sát góc nằm trong vùng không an toàn ở lớp phủ toàn màn · S4 · có từ 0.9.6

- Bước: điện thoại ngang có tai thỏ (đã đo 844×390, 812×375, 932×430 với vùng an toàn 47–50 px hai bên), hạ trùm, ở màn thắng bấm 📸.
- Thấy: ✕ của thẻ kỷ niệm ở x = rộng − 44, y = 0, nằm trọn trong dải 47 px bên phải.
- Mong đợi: ✕ nằm trong vùng an toàn như phần còn lại của lớp phủ.
- Bé thấy: ✕ nằm sát mép, phía tai thỏ có thể bị che một phần. Trên Chromium giả lập vẫn chạm được.
- Cùng kiểu: ✕ của Cảnh kết cũng ở góc (623,0 ở 667×375). Quy tắc chung `uiShared.css` đặt `.btn.close-x` ở `top:0; right:0`. Màn thắng, Lò Rèn, Hướng dẫn chơi cùng: ✕ nằm trong khung, không bị.
- Ảnh: `rc-memory-844.png`.

## Chưa kiểm
- Máy thật (iOS / Android), nhất là BUG-K930-01 và thời gian từ cổng ra đến màn thắng (5–18 s trên máy tải 40–60, chưa đo lúc máy rảnh).
- Không chạy lại trên lượt này: bài 1–6, 13, 14, 26, 27, 28 (dùng kết quả đã có, đo trên mã 0.9.8).
- Bàn phím: nếu nút đang chọn biến mất (ví dụ mua xong món) thì focus có rơi về `body` không: chưa đo, không tính vào bảng.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Tạo mới, 31 bài | (Tester) Tiara (QT-3) |
