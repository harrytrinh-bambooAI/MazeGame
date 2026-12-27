# SOC-8 đợt B · Lỗi tìm thấy khi nghiệm thu AC-SOC-4-* (giao dịch) · 0.8.1
Phiên bản: v1.00 · 2026-12-28 · Tiara (Tester, QT-3) · thẻ K-251228-SOC-8 · bản thử origin/feat/lan-081 (2496a856)
Kết quả đầy đủ: `Docs/qa/soc8/RESULTS-B.md`. Ảnh có khung đỏ: `Docs/qa/soc8/evidence-b/`. Kịch bản tái hiện: `tests/e2e/soc8b.spec.ts` (ca ghi trong cột "Tái hiện").

| ID | AC | Mức | Mô tả | Bước tái hiện | Mong đợi / Thực tế | Bằng chứng |
|---|---|---|---|---|---|---|
| BUG-B-01 | AC-SOC-4-3 | Thấp | Công tắc phụ huynh "Đổi đồ giữa bạn" tắt ở máy chủ phòng nhưng nút 🔁 không xám 🔒 | T1: A (chủ phòng) tắt công tắc; B ở sảnh nhìn hàng của A | Mong đợi: nút 🔁 xám + 🔒, không gửi `tOffer`. Thực tế: máy chủ phòng ẩn hẳn nút (không có icon 🔒); máy bạn vẫn thấy nút sáng, bấm được, gửi lời mời, chủ phòng từ chối (không mở cửa sổ). Hậu quả an toàn đúng (không mở được) nhưng icon/trạng thái xám sai; ở thẻ thông tin `pcard-trade` chỉ có lý do ⚔, không có 🔒/⏳ | `ac3-guest-btn-932x430.jpg`, `ac3-guest-after-932x430.jpg` |
| BUG-B-02 | AC-SOC-4-4 | Thấp | Bé đã có giao dịch mở: nút 🔁 của bé thứ ba không xám ⏳ | T2: A–B đang mở cửa sổ; C bấm 🔁 tới A | Mong đợi: nút xám ⏳. Thực tế: nút sáng, bấm được; sau bấm hiện ⏳ rồi tự tắt sau 2 s (host từ chối, không có cửa sổ thứ hai, A–B không bị ảnh hưởng) | `ac4-third-btn-932x430.jpg`, `ac4-third-after-fast-932x430.jpg` |
| BUG-B-03 | AC-SOC-4-30 | Vừa | Hai bé bấm 🔁 cho nhau cùng lúc: đôi khi không giao dịch nào mở | T1 (vòng AC-30): hai máy tap nút 🔁 trong cùng một lệnh (Promise.all), lặp 3 lần | Mong đợi: đề nghị đến trước thắng, còn lại ⏳. Thực tế: không ổn định qua 2 đợt chạy × 3 lần (6 lần): 2/6 lần đúng một lời mời mở được; 4/6 lần không giao dịch nào mở (đợt 2: cả 3 lần bên mời hiện ✖ "chưa đổi", bên kia ⏳, không có lời mời nào tới tay). Nguyên nhân gần: bên được mời còn ở trạng thái "đang gửi" nên tự từ chối lời của bên kia, huỷ luôn cả hai (đua tin) | `ac30-A-932x430.jpg`, `ac30-B-932x430.jpg`; ghi quan sát trong RESULTS-B (AC-SOC-4-30) |
| BUG-B-04 | AC-SOC-4-33 | Thấp (có thể là lệch AC/thiết kế) | 12 phím bàn số và ô vàng thấp hơn 56 px | T6 667 và 932: đo `getBoundingClientRect` | AC: "mọi nút ≥ 56 px". Thực tế: phím số 56×45 (667), 60×52 (932); ô vàng 236×44 (667), 284×52 (932). Bảng đo thiết kế §10 (nút 56 / ô 44) coi chúng là ô 44 nên đạt: PO/BA cần chốt AC hay sửa kích thước. 1180×820 đạt | `ac33-keypad-667x375.jpg`, `ac33-keypad-932x430.jpg` |

## Ghi chú không phải lỗi (để PO biết)
- AC-SOC-4-12 ghi "bỏ món đó"; thực tế host nhận `ItemWire` sai thì `tStop{fail}` huỷ cả giao dịch (cả hai máy đóng, đồ/vàng nguyên, không lỗi console).
- AC-SOC-4-5 nhắc "màn kết quả" được đổi; theo chốt của Harry chỉ sảnh + làng chung, và màn kết quả không có nút 🔁 để thử.
- AC-SOC-4-9: dữ liệu 0.8.1 không có món `quest: true` hay pet trong balo nên 📜/🐾 không dựng được bằng giao diện; đã kiểm bằng vitest (62/62 ở `src/domain/trade`, `src/party/trade.test.ts`, `questItem.test.ts`); 🔁 kiểm được bằng giao diện.
- Balo của bên nhận có thể tạm vượt 200 do giao dịch (đã chấp nhận); ca AC-SOC-4-28 dùng balo 202 món.

## Lịch sử
- v1.00 · 2026-12-28 · bản đầu · Tiara
