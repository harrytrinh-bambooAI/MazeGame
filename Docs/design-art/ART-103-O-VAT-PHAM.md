Phiên bản: v1.00 · 2027-01-02

# Hai ô vật phẩm và bảng đổi món: soát hình, ghi chú cho người dựng
Thẻ K-260101-364 · (Designer) Dom (DES-1) · Nguồn: `US-NUT-VAT-PHAM.md` v1.02 (AC-VP-3-1, 3-3, 3-4), mã `feat/103-item-slots` @ `080e6025`, ảnh K-363, K-368.

## Đã đổi trong nhánh này (không cần sửa mã)
| Khung | Chỗ hiện | Đổi gì |
|---|---|---|
| `icons_core/potion_mana` | hai ô, bảng đổi món | thân hình thoi + tia sét trắng; bình máu vẫn đáy rộng |
| `icons_items/potion_mana` | Balo, cửa hàng, chọn thưởng, đồ nhặt bay | cùng dáng thoi, để bé nhận ra một món ở mọi nơi; trước đây cùng ống với bình máu, chỉ khác dấu |
| `icons_ui/slot_swap`, `icons_ui/slot_on` | chưa dùng, chờ các chỗ sửa dưới đây | dấu đổi được, dấu đang gắn |

## Cần sửa mã (chưa làm)
| # | Chỗ bé khó hiểu | Sửa | Tệp |
|---|---|---|---|
| 1 | Dấu ⇄ cao 12 px, nét mảnh, đè lên đáy hình; hết món thì mờ theo, đúng lúc bé cần đổi nhất | `.tb-chg` dùng `domIcon('icons_ui', 'slot_swap', 20)`, góc trái dưới của ô, lệch ra ngoài 3 px; hình món lên 1–2 px vì hết bị đè | `TouchControls.itemButton`, `.tb-item .tb-chg` |
| 2 | Hết món: số 0 trên nền vàng vẫn nổi như số còn dùng được | số 0: nền `#14122B`, viền `#8C97AD`, chữ `#C9D1DE`, ở cả ô và bảng; số khác 0 giữ vàng | `setSlots` thêm lớp cho số 0, `styles.css` |
| 3 | `.tb-item.dim` làm mờ cả nút, cả số và dấu đổi | làm mờ nền và hình; dấu đổi và số giữ sáng | `.tb-item.dim` |
| 4 | Món đang gắn chỉ có viền vàng, trùng màu viền bảng và ô đang trỏ | thêm `domIcon('icons_ui', 'slot_on', 20)` ở góc trái dưới của món có lớp `on`; con trỏ giữ viền trắng như nay | `buildPick`, `markPick` |

Các dấu đứng yên, không cần bản riêng cho giảm chuyển động. Không đổi cỡ hay chỗ nút.

## Soát năm món ở 667×375
| Món | Kết luận |
|---|---|
| Bình máu, bình năng lượng | tách được bằng dáng, cả lúc mờ và bản xám |
| Đèn lồng, giày gió | rõ, giữ |
| Khiên bong bóng | dáng vòm khác hẳn bốn món kia; bé có thể chưa đoán ra «khiên» ở lần đầu, không vẽ lại vì thẻ không giao |

Đèn đang sáng cũng mờ như hết món. Sau mục 2, số vàng cho biết vẫn còn đèn.

**Lệch có sẵn, chưa đổi (ngoài thẻ):** đèn lồng trong Balo (`icons_items/lantern`, hộp chiếu) khác hình trên ô (`icons_ui/lantern`); bình máu trong Balo là ống có dấu cộng, trên ô là bình đáy rộng.

**Chưa kiểm:** trên trình duyệt và với bé. Ảnh trước / sau là ảnh chụp thật của K-363, vẽ đè hai ô và bảng theo `styles.css`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | Bình năng lượng mới, hai dấu, ghi chú dựng | (Designer) Dom |
