Phiên bản: v1.00 · 2027-01-01

# Duyệt 4 phần giao diện 0.9.8 (S98-23, PD-764)
Thẻ K-251231-849 · (Designer) Dom (DES-1).

- **Nguồn:** 20 ảnh của Charlie (667×375 và 932×430, xem đủ), mã `origin/feat/ui-fill-098` @ `d5cea09f`, `Docs/tech/EST-098-103.md` KT-2 và mục 8, so với tag `v0.9.6`.
- **Kết luận: 2 phần đạt, 2 phần cần sửa.** Có 5 việc bắt buộc, sửa xong gửi lại ảnh.
- **Ngoài phạm vi:** không thiết kế thêm phần mới, không sửa mã.

| Phần | Kết luận | Lý do |
|---|---|---|
| Xưởng chưa mở | **Đạt** | Đường đi bản đồ, Gấu Rêu, xưởng khoá hiểu được không cần đọc. Không cuộn, nút "Đi" đủ lớn |
| Hình pet lớn | **Cần sửa** (việc 1) | Cáo và Rùa bị cắt mất chân, Drone bị cắt đầu cánh |
| Balo / kệ ghim trống | **Cần sửa** (việc 2 đến 5) | Chữ tràn nút, icon sai nghĩa, còn ba nhóm chữ trơn |
| Màn thắng | **Đạt** với 5 nghề | Hình không đè nút ✖ và nút dưới, đủ 5 nghề ở cả hai cỡ. Gọi Thú xem câu (b) |

## 1. Việc cho Charlie
1. **Pet lớn bị cắt** (`petDetail.tsx`, `petDetail.css`). Hình 200 px trong ô 96 px chỉ chừa 61/128 khung gốc, còn 260 px trong ô 136 px chừa 67/128. Thân Cáo kéo xuống tới 113/128 nên mất chân ở cả hai cỡ. Ảnh gửi duyệt chỉ có Drone và Tí Tách nên chưa thấy.
   - Sửa: hình **144** px (ô 96) và **204** px (ô 136), đẩy hình lên **9** và **13** px bằng `position: relative; top: -9px` (và `-13px`) trên `.asprite` trong `.pet-turn-in`; không dùng `transform` vì khối ngoài đang xoay. Giữ nguyên cỡ ô.
   - Kiểm: chụp đủ **4 pet** ở hai cỡ, thấy trọn chân, cánh, đèn.
2. **"Ghim 0/10" tràn mép nút ở 667.** Lỗi có sẵn từ 0.9.6. Sửa một dòng trong khối điện thoại của `styles.css`: `.shop-subtabs .chip { flex: 1 1 auto }` thay `1 1 0`, để nút chia theo độ dài chữ. Tôi tính ba nút cần khoảng 268 px trên 303 px đang có.
   - Kiểm: thử cả "Ghim 10/10" ở 667, chữ cách mép ít nhất 6 px, mỗi nút rộng ít nhất 44 px.
3. **Kệ ghim trống đang dùng hình xe hàng**, bé hiểu là cửa hàng. Đổi `npc_shop` thành `pin` (64 px).
4. **Thay emoji 📌 bằng icon `pin`** ở nút "Ghim" (22 px) và ở dấu đã ghim trên món (`base.tsx:1077`, 16 px, chỉ nhánh điện thoại).
5. **Balo nhóm Vật phẩm, Nguyên liệu, Đã bán khi trống** (`StackList`, `SalesList`): dùng lại đúng khối `bag-empty` (icon nhóm 64 px, khung nét đứt), chỉ cho điện thoại. Icon lấy từ `GROUP_FRAME`. Chữ: "Trống" cho hai nhóm đầu, "Chưa bán" cho nhóm cuối. Khối phải cao như khối đang có ở nhóm Ưa thích, vì hai danh sách này không nằm trong `.bag-grid`.
   - Kiểm: chụp 3 nhóm ở hai cỡ.

Icon ghim nằm ở nhánh `art/098-pin` (dựng trên `d5cea09f`): khung `icons_ui/pin`, atlas 46 thành 47 khung, 0 khung cũ đổi. Gộp nhánh là dùng được, không cần chạy `npm run assets`.

## 2. Trả lời ba câu
- **(a) Nhân vật và pet ở mọi màn thắng chơi một mình, chơi chung ẩn: nhận.** Chơi chung đã có hàng bạn cùng đội ở đúng chỗ đó.
- **(b) Người Gọi Thú: bổ sung ở 0.9.9: nhận.** Nghề này chưa có atlas. Tiêu chí "đủ 6 nghề" của S98-23 nên hiểu là 5 nghề ở 0.9.8; nhờ Mia sửa chữ trong `SPRINT-098.md`.
- **(c) Icon ghim: cần icon riêng, đã vẽ.** Việc 3 và 4.

**Balo nhóm trống có thuộc PD-764 không: có.** PD-764 ghi "Balo / kệ ghim trống", không giới hạn nhóm. EST chỉ dẫn dòng `base.tsx:489` nên hai danh sách kia bị sót. Đây là việc 5.

## 3. Hai ô đom đóm trống nửa dưới
**Không phải lỗi của lô này, cũng không phải đang chạy dở.** Ảnh chụp ở bước cuối (`data-step=5`): đom đóm đã bay vào bộ đếm nên ô được ẩn có chủ ý (`.ff-slot.gone .ff { opacity: 0 }`). Mã `fireflyCard.tsx` và phần CSS này không đổi so với 0.9.6; ảnh trước khi sửa cũng vậy.

Nhưng ảnh đứng yên dễ hiểu nhầm: ô đạt trông trống hơn ô chưa đạt. **Đề xuất, chưa làm**, ngoài S98-23: sau khi bay, để lại hình đom đóm sáng trong ô. Jarvis quyết có lập thẻ không.

## 4. Ghi nhận, không chặn
- Hàng công thức sắp mở ở Xưởng khá tối (mờ 50 % và gần như mất màu). Nếu tiện, đổi `opacity: .5` thành `.75`.
- Ở 932, quầng sáng của Hộ vệ nhô qua mép trên khung màn thắng vài px. Hình không bị cắt.
- Chưa có ảnh màn thắng boss (có thêm nút 📸) và màn thắng có tai thỏ. Tester xem khi chạy S98-23.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | K-251231-849: duyệt lần đầu | (Designer) Dom |
