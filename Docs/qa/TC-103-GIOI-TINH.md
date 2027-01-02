# TC · 1.0.3 giới tính khi tạo bé và hình theo giới (lỗi chủ dự án 02/01, K-264, PD-1096)
Phiên bản: v1.01 · 2027-01-02 · (QC) June (QT-4) · thẻ K-260101-268 · trạng thái: chờ QC lead duyệt; QC chỉ viết, chưa chạy ca nào

Nguồn (đọc 02/01/2027): `origin/docs/us-093` @ `7dd76732`: `US-100-DOI-NGHE.md` v1.12 (AC-100-1-3 sửa; 1-8, 1-9 mới), PD-1096. Mã đọc: `af3f3f61` (`rc/1.0.0`). Mẫu: `TC-102-GIU-CONG.md` @ `a4fbd582`.

15 TC · ưu tiên High 12 / Medium 1 / Low 2 · cách: VM 1, ES 1, TB 13 · tầng: L1 1, L4 14 · AC 3 / 3

## 0. Quy ước

- **Cách:** `VS` = bài có sẵn hoặc lệnh đo · `VM` = bài vitest máy tự chạy cần viết / mở rộng (thường do thẻ Dev trong cột «Thẻ chờ») · `ES` = e2e Playwright theo TECH-103 / thẻ 265 · `TB` = trình duyệt làm theo bước (viết kịch bản khi chạy) · `MT` = tay hoặc máy thật.
- **Tầng:** L1 đơn vị (máy tự chạy) · L2 relay + sim (máy tự chạy) · L3 nhiều máy giả (máy tự chạy) · L4 trình duyệt · L5 tay / máy thật.
- **Thẻ chờ:** N1..N15 theo `TECH-103-NHIEM-VU-DOI.md` v1.00; `265` = huy hiệu vai (Hank, `feat/103-role-badge` @ `2e475972`); `#15`, `#17`, `S98-xx` chưa có thẻ Dev. Thẻ chưa gộp thì ca ghi TBD.
- **Máy cũ:** `v0.9.6` (không có `coop`) và bản 1.0.2 thật (có `coop`, thiếu `q…`). Relay chỉ `ws://localhost`, ID thử.
- **Trạng thái chạy:** Pass / Pass* / Fail / Blocked / UT / TBD (TBD kèm người và lý do). Chưa chạy ca nào.
- 6 nghề = Hộ vệ, Pháp sư, Xạ thủ, Sát Thủ, Dược Sĩ, Gọi Thú; cần cờ mở 3 nghề mới. 3 bé = Bơ, Sữa, Kem.
- Bài có sẵn trên `af3f3f61`: `tests/e2e/create_two_step_100.spec.ts` «K-260101-264 · đã bấm 👧 Nữ…» (chỉ đổi bé), `lobby_gender_hero_167.spec.ts`, `tests/offline/pairs_ui.spec.ts`.

## 1. Tạo bé: lựa chọn giới được giữ (AC-100-1-3)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-103G-3-1 | AC-100-1-3 | màn tạo mới, chưa chạm Nam / Nữ | ES `create_two_step_100`: đọc mặc định; chạm Kem, Bơ, Sữa | Sẵn Sữa, nam, Hộ vệ; Kem → 👧; Bơ, Sữa → 👦 | ES | High | L4 | K-264 |
| TC-103G-3-2 | AC-100-1-3 | LỖI CHỦ DỰ ÁN: đã bấm 👧 Nữ; 3 bé × 6 nghề đang mở | TB: bấm 👧, đổi đủ Bơ / Sữa / Kem, sang bước 2 chọn đủ 6 thẻ nghề, quay lại bước 1, đổi bé nữa; bấm 🚀; đọc bản lưu | Nút 👧 luôn còn chọn sau mỗi chạm; hình to và 3 thẻ bé đúng bản nữ; nhân vật lưu `gender=female`. Bản sửa `af3f3f61` mới có bài đổi bé, phần 6 nghề + quay lại cần viết thêm | TB | High | L4 | K-264 |
| TC-103G-3-3 | AC-100-1-3 | đã bấm 👦 Nam | TB: chạm thẻ Kem (mặc định nữ), đổi nghề, tạo | Giữ 👦; nhân vật `gender=male` | TB | High | L4 | K-264 |
| TC-103G-3-4 | AC-100-1-3 | đã bấm 👧 bằng cảm ứng (`tap()`), rồi bằng bàn phím | TB: 🎲 tên, gõ tên, mở / đóng bàn phím ảo, Esc quay bước 1, Enter tiếp | Vẫn 👧 tới khi bấm 👦; bấm 👦 thì đổi ngay. Đọc lại màn sau mỗi chạm (chống chạm rơi vào nút mới) | TB | High | L4 | K-264 |
| TC-103G-3-5 | AC-100-1-3 | đã bấm 👧, thoát màn tạo, mở lại | TB | Lần tạo mới về mặc định (Sữa, nam); không mang lựa chọn cũ | TB | Low | L4 | K-264 |

## 2. Chân dung đúng giới: trong ván, phòng chờ, thẻ bạn, màn thắng (AC-100-1-8)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-103G-8-1 | AC-100-1-8 | 3 bé × Nam / Nữ × 6 nghề (36 tổ hợp) | VM: quét `portraitFrame` và `heroAtlas` / `charAtlas`; đối chiếu khung có trong atlas | 36/36 khung đúng bé + nghề + giới; khung lùi khi chưa tải vẫn đúng giới, không rơi về nam | VM | High | L1 | K-264 |
| TC-103G-8-2 | AC-100-1-8 | NỮ: Bơ, Sữa, Kem × 6 nghề (18 bản lưu dựng sẵn); đối chứng 3 bản nam | TB vòng lặp: Làng, mê cung, mở bản đồ; đọc khung HUD + chụp | Chân dung HUD, chấm bản đồ, nhân vật trên sân đúng bé + nghề + nữ ở 18/18; nam 3/3 | TB | High | L4 | K-264 |
| TC-103G-8-3 | AC-100-1-8 | 2 máy: chủ Kem nữ, khách Bơ nữ; đổi nghề qua đủ 6 | TB: vào phòng chờ; đọc khung ghế trên cả 2 máy; vào ván đội, đọc thẻ đồng đội HUD | Phòng chờ, danh sách phòng, chân dung đồng đội trên máy kia đúng giới và bé | TB | High | L4 | K-264 |
| TC-103G-8-4 | AC-100-1-8 | bạn đã lưu là Sữa nữ, Kem nữ; 6 nghề mẫu | TB: mở danh sách bạn và thẻ người chơi | Thẻ bạn, thẻ thông tin đúng bé + nghề + nữ; bạn dùng `v0.9.6` (không gửi bé): đúng giới, hình theo nghề | TB | High | L4 | K-264 |
| TC-103G-8-5 | AC-100-1-8 | thắng ván một mình; và phòng 2 bé nữ ở Mê cung tự do / Cốt truyện (1.0.3 khoá Hai Đèn: không có hàng huy hiệu vai) | TB: màn thắng, thẻ kỷ niệm; lặp 2 bé nữ × 2 nghề mỗi bé | Mọi chân dung (màn thắng, thẻ) đúng giới đã lưu, gồm ảnh thẻ kỷ niệm lưu về | TB | High | L4 | K-264, 265 |
| TC-103G-8-6 | AC-100-1-8 | bé nam đổi sang nữ ở Bệ Đổi Nghề (và ngược lại) | TB: đổi, không tải lại; xem HUD, bản đồ, thẻ, sảnh | Đúng giới mới ngay; tải lại vẫn đúng | TB | High | L4 | K-264 |
| TC-103G-8-7 | AC-100-1-8 | chặn tải ảnh chân dung cặp (`icons_portraits` cặp), nữ | TB: vào Làng, sảnh | Hình lùi vẫn đúng giới (không khung nam, không ô trống); có mạng lại thì hình đúng theo AC-100-9-4 | TB | Medium | L4 | K-264 |
| TC-103G-8-8 | AC-100-1-8 | phòng đã lưu có bạn nữ: xem trước ở sảnh | TB: mở danh sách phòng đã vào | Hình nhỏ đúng giới nữ. Mã `af3f3f61` (`savedPreview`) không truyền bé nên đầu theo nghề: ghi lỗi Thấp nếu khác bé (Q-6) | TB | Low | L4 | K-264 |

## 3. Hình trong Balo (AC-100-1-9)

| TC | AC | Dữ liệu | Bước | Kết quả mong đợi | Cách | Ưu | Tầng | Thẻ chờ |
|---|---|---|---|---|---|---|---|---|
| TC-103G-9-1 | AC-100-1-9 | NỮ: 3 bé × 6 nghề (18) | TB: mở Balo, đọc khung `doll-hero`; so với hình trong ván | 18/18 đúng giới và trùng nhân vật trong ván | TB | High | L4 | K-264 |
| TC-103G-9-2 | AC-100-1-9 | Kem nữ, Bơ nữ, Sữa nữ; đủ đồ | TB: chọn từng ngăn, mặc / cởi 1 món; đóng mở Balo; tải lại trang; đổi nghề rồi mở lại | Hình Balo giữ nguyên giới sau mọi thao tác | TB | High | L4 | K-264 |

## 4. Chỗ vẽ × ca (3 bé nữ × 6 nghề = 18 tổ hợp)

| Chỗ | Ca | Số tổ hợp |
|---|---|---|
| Trong ván (HUD, bản đồ, nhân vật) | TC-103G-8-2 | 18 nữ + 3 nam |
| Balo | TC-103G-9-1, 9-2 | 18 |
| Phòng chờ, đồng đội | TC-103G-8-3 | 6 nghề × 2 bé nữ (Kem, Bơ); Sữa qua TC-103G-8-4 |
| Thẻ bạn, thẻ người chơi | TC-103G-8-4 | Sữa, Kem × 6 nghề mẫu |
| Màn thắng, thẻ kỷ niệm, huy hiệu | TC-103G-8-5 | 3 bé × 2 nghề (đủ 6 nghề) |
| Mọi khung hình (máy tự chạy) | TC-103G-8-1 | 36 (cả nam) |

## 5. Câu hỏi cho Mia

| # | Câu | Mặc định |
|---|---|---|
| Q-6 | Xem trước phòng đã lưu ở sảnh chỉ vẽ theo nghề + giới, không theo bé (Bơ / Sữa / Kem). Có phải sửa? | Lỗi Thấp, không chặn 1.0.3 (giới vẫn đúng) |

## 6. Ma trận AC ↔ TC (3 / 3)

| AC | Số TC | Tầng | TC |
|---|---|---|---|
| AC-100-1-3 | 5 | L4 | TC-103G-3-1, TC-103G-3-2, TC-103G-3-3, TC-103G-3-4, TC-103G-3-5 |
| AC-100-1-8 | 8 | L1, L4 | TC-103G-8-1, TC-103G-8-2, TC-103G-8-3, TC-103G-8-4, TC-103G-8-5, TC-103G-8-6, TC-103G-8-7, TC-103G-8-8 |
| AC-100-1-9 | 2 | L4 | TC-103G-9-1, TC-103G-9-2 |

## Lệnh đếm (chạy ở gốc repo)

```
grep -c '^| TC-103' Docs/qa/TC-103-GIOI-TINH.md
grep '^| TC-103' Docs/qa/TC-103-GIOI-TINH.md | awk -F'|' '{print $2}' | sort | uniq -d   # phải rỗng
```

## Lịch sử

- v1.00 · 2027-01-02 · (QC) June · bản đầu, thẻ K-260101-268: 15 ca, AC-100-1-3, 1-8, 1-9.
- v1.01 (2027-01-02, K-260101-443, June): theo CA-103-DOI-104: G-8-5 bỏ đội 3 bé Hai Đèn.
