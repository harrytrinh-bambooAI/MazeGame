# K-260101-115 · Chơi chung 1.0.0 với máy bản cũ + Bệ đổi nghề khi chơi hai máy (PLAN-100-103 mục 7, dòng M3)
Phiên bản: v1.01 · 2027-01-02 · (Tester) Anna (QT-2)

## Kết luận
- **M3 chưa đạt.** Điều kiện ghi "0 lỗi". Nghề cũ: 8/8 tổ hợp Đạt. Nghề mới (khi bật cờ): 3/4 Không đạt vì máy bản cũ không nói được vì sao không vào ván.
- Nghề cũ và nghề đã đổi qua Bệ: máy cũ vào phòng, thấy đúng chỗ, đi trọn ván, sang ván kế, chủ rời giữa ván thì khách lên làm chủ. 0 treo, 0 lỗi console, 0 mất bé.
- Nghề mới: **luôn bị chặn bắt đầu ván**, không máy nào treo hay lỗi đỏ, bé còn nguyên sau tải lại. Hai lỗi là ở lời giải thích trên máy bản cũ (BUG-K115-01, 02), có sẵn trong mã 0.9.6 / 0.9.9; chỉ lộ khi cờ nghề mới bật.
- Tổng **20 mục: 13 Đạt · 3 Không đạt · 4 Chưa chạy** (v1.00). Sau v1.01: **16 Đạt · 1 Đạt* · 3 Không đạt · 0 Chưa chạy**, xem mục v1.01.

## Cách chạy
- Bản mới `origin/rc/1.0.0` @ `3771b182`; bản cũ `v0.9.6` @ `49a957c2`, `v0.9.9` @ `6bffd3c4`. Mỗi bản một vite riêng (cổng 5382 / 5392 / 5393), một relay cục bộ mã rc (`ws://127.0.0.1:5394`), tài khoản thử cục bộ, ID thử. Chromium 667×375 chạm.
- Máy bản mới mở `?cls2&cls3&cls4`; máy bản cũ mở không cờ (như bé đang chơi).
- **Bệ:** rc @ `3771b182` có `HERO_PICK_LIVE = false`. Bài bật `HERO_GATE.live` trong trang (không sửa mã) và mở Bệ bằng `app.openClassPad()` (không đi bộ tới Bệ). Kết quả Bệ chỉ đúng cho bản sẽ bật cờ này.
- "Thắng ván" bằng hook thử (`completeLevel`), không đánh thật. Tải máy 70–125 suốt lượt chạy, game chạy chậm.

## 12 tổ hợp
| # | Chủ phòng → khách | Bé bên mới | Vào phòng | Thấy nhau / ván | Console | Kết quả |
|---|---|---|---|---|---|---|
| 1 | 0.9.6 → mới | Sát Thủ, Dược Sĩ, Thú (tạo mới) | Được | Không vào ván. Sát Thủ: nút sáng, bấm không gì. Hai nghề kia: chủ thấy «…» + «👤+ cần thêm bạn» | 0 | **Không đạt** (01, 02) |
| 2 | mới → 0.9.6 | như trên | Được | Chủ mới: nút mờ 🔒 đúng. Khách cũ: Sát Thủ thấy 🔒🔄; Dược Sĩ, Thú thấy chủ là «…», không lời nào | 0 | **Không đạt** (02) |
| 3 | 0.9.9 → mới | như trên | Được | Chủ cũ: 🔒 nhỏ trên dòng khách nhưng nút «Bắt đầu» sáng, bấm không đếm, không câu nào | 0 | **Không đạt** (01) |
| 4 | mới → 0.9.9 | như trên | Được | Chủ nút mờ 🔒, khách thấy 🔒 / 🔒🔄. Không vào ván | 0 | Đạt (chặn rõ, bằng icon) |
| 5 | 0.9.6 → mới | đổi Hộ vệ → Pháp sư qua Bệ | Được | Vào ván, lệch 0–1 px, máy cũ thấy Pháp sư | 0 | Đạt |
| 6 | mới → 0.9.6 | như 5 | Được | Như trên | 0 | Đạt |
| 7 | 0.9.9 → mới | như 5 | Được | Lệch 0–3 px | 0 | Đạt |
| 8 | mới → 0.9.9 | như 5 | Được | Lệch 0–8 px | 0 | Đạt |
| 9 | 0.9.6 → mới | Hộ vệ: trọn ván, ván kế, đổi chủ | Được | Kết quả hai máy, cả hai vào ván kế cùng màn; chủ rời → khách làm chủ sau 15 s | 0 | Đạt |
| 10 | mới → 0.9.6 | như 9 | Được | Như trên (khách cũ đi 67 px, chủ thấy, lệch 8 px) | 0 | Đạt |
| 11 | 0.9.9 → mới | như 9 | Được | Như trên, 16 s | 0 | Đạt |
| 12 | mới → 0.9.9 | như 9 | Được | Như trên, 15 s | 0 | Đạt |

Ảnh hai máy cạnh nhau: `Docs/qa/k115/K115-sheet.jpg`.

## Bệ đổi nghề khi chơi hai máy, cùng bản 1.0.0 (và TC-100-9-9)
| # | Ca | Kết quả | Ghi chú |
|---|---|---|---|
| B1 | TC-100-8-1 (AC-100-7-2) | Đạt | (a) làng chung 667 và 932: «Đổi», «Thử» 🔒, chạm không vào phòng, tổ còn 2 bé, nút ≥ 44 px, không cuộn. (b) chờ ⏳ (`?party6`): 🔒 như trên. (c) đếm 3-2-1: kiểm bằng lệnh, khoá `friends`, đổi bị từ chối. (d) xem B2 |
| B2 | TC-100-8-2 (giữ chỗ trong sảnh, «Đổi» được, «Thử» 🔒) | Chưa chạy | Giao diện không có đường từ sảnh tới Bệ (xem Q-1). Phần lệnh ở B3 |
| B3 | AC-100-7-3, đổi khi sảnh đang giữ phiên (lõi TC-100-9-7) | Đạt (bằng lệnh) | Đổi → chủ thấy nghề mới sau 1,04 s. Đổi lần nữa đúng lúc chủ bấm bắt đầu: ván dùng Xạ thủ ở cả hai máy (cung, 100 máu), bản lưu Xạ thủ. Chưa làm chậm ghi 1 s, chưa bấm «Thử» |
| B4 | TC-100-8-3 («Thử 3 phút») | Chưa chạy | Cần dựng dữ liệu gợi ý Lối; hết giờ |
| B5 | TC-100-8-5 (bị kéo vào tổ khi bảng đang mở) | Chưa chạy | Cần mời vào tổ qua bạn bè; chưa dựng, hết giờ |
| B6 | TC-100-9-9 (D-2, PD-972): chủ 0.9.6 và 0.9.9, khách mới ở làng chung | Đạt | Bệ mở, «Đổi», «Thử» 🔒, nghề không đổi, chủ chơi tiếp, 0 lỗi |
| B7 | TC-100-3-13 (AC-100-7-5), vitest `heroChange`, `heroChangeGaps` | Đạt | 42/42 |
| B8 | AC-100-7-5 trên hai máy sống | Chưa chạy | Đổi đồ chỉ mở trong sảnh, Bệ chỉ mở ở làng: không tới được cùng lúc |

## v1.01 · 4 ca còn nợ (K-260101-166, `rc/1.0.0` @ `868bdb90`)
Bốn dòng «Chưa chạy» ở trên (B2, B4, B5, B8) đã chạy; chi tiết, chỗ làm bằng lệnh và ảnh ở `K166-DUOC-SI-HINH.md` v1.00.

| # | Ca | Kết quả | Ghi chú |
|---|---|---|---|
| B2 | TC-100-8-2 | Đạt (bằng lệnh) | Chỉ (a) trước ván đầu, 667 |
| B4 | TC-100-8-3 | Đạt (bằng lệnh phụ) | Đủ 4 trạng thái; (b) chỉ 667 |
| B5 | TC-100-8-5 | Đạt* (bằng lệnh) | 667; nút trên màn Gợi ý không đổi sang 🔒 khi bảng đang mở |
| B8 | AC-100-7-5 | Đạt (bằng lệnh) | `42 passed`; không chạy trên hai trang |

Tổng 20 mục sau v1.01: **16 Đạt · 1 Đạt* · 3 Không đạt · 0 Chưa chạy** (ba mục Không đạt giữ nguyên, không chạy lại).

## Lỗi
**BUG-K115-01 · S3 · có sẵn ở 0.9.6 (Sát Thủ) và 0.9.9 · nút «Bắt đầu» sáng nhưng bấm không có gì**
1. Máy A `v0.9.9` (hoặc `v0.9.6`) không cờ: tạo phòng.
2. Máy B rc `?cls2&cls3&cls4`, bé Người Gọi Thú (với 0.9.6: Sát Thủ): vào phòng.
3. A bấm «Bắt đầu», chờ 8 s.
- Thấy: 0 đếm 3-2-1, 0 câu, 0 toast; nút vẫn xanh. Chỉ có icon khoá nhỏ trên dòng B.
- rc 1.0.0 làm chủ thì đúng (nút mờ 🔒). Máy cũ không sửa được nếu không cập nhật.

**BUG-K115-02 · S3 · mã 0.9.6 gặp nghề nó không biết (Dược Sĩ, Người Gọi Thú) · bạn hiện thành «…», báo sai "cần thêm bạn"**
1. Một máy `v0.9.6`, một máy rc `?cls3` (hoặc `?cls4`) tạo bé nghề đó.
2. Vào chung phòng (chủ là bên nào cũng được).
- Thấy ở máy cũ: dòng bạn là 👤 «…», không tên, không khoá, không câu. Nếu máy cũ là chủ: nút «Bắt đầu 👤+» (cần thêm bạn) dù bạn đang trong phòng.
- Máy mới: chỉ thấy 🔒🔄 dưới chân dung của chính mình, không có chữ hay câu đọc.
- Đoán nguyên nhân (chưa soát mã kỹ): máy cũ bỏ cả tin `hello` khi nghề lạ.

Gợi ý giảm đau, để PO quyết: 1.0.0 lên cả loạt và ép cập nhật trước khi mở nghề mới; hoặc máy mới nói "Bạn cần cập nhật game" khi chủ phòng thiếu cờ.

## Câu hỏi
- **Q-1 (PO Mia):** AC-100-7-3 "ở sảnh phòng chưa bắt đầu, đổi nghề ở Bệ được". Đọc mã và chạy: Bệ chỉ mở từ Làng; rời sảnh là rời phòng; sau ván đội trưởng bấm «Về làng» thì cả đội vào làng chung (Bệ 🔒); khách không có nút «Về làng». Bé không tới được trạng thái của AC này. Giữ AC hay sửa?

## Chưa kiểm
- Hai máy thật, mạng thật, relay đang chạy trên máy chủ (bài dùng relay mã rc).
- Đi bộ tới Bệ; đánh thật tới thắng; chơi đủ lâu để thấy giật; tổ 3 bé trộn bản; cỡ 932×430 cho 12 tổ hợp.
- Nghề Xạ thủ qua Bệ trong ván với máy cũ (chỉ Pháp sư; Xạ thủ chỉ ở B3 bản mới).
- Khách mang nghề mới đổi lại nghề ngay trong phòng để được vào ván.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2027-01-02 | Chạy 4 ca còn nợ (K-260101-166) | (Tester) Anna |
| v1.00 | 2027-01-01 | Bản đầu: 20 mục | (Tester) Anna |
