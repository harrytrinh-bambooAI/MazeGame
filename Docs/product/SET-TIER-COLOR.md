# Dấu combo bộ theo MÀU, mốc 8/10, hình đồ riêng từng bộ (SET-TIER-COLOR)
Phiên bản: v1.02 · 2026-12-27 · (PO) Mia · thẻ K-251227-187 (lô 0.8.x) · trạng thái: đặc tả chốt tạm (Jarvis + PO tự quyết theo lời Harry), giao Dom (K-188) và Sven (K-189)

Lời Harry 27/12 (nguyên văn): "Dấu combo set cần hiển thị màu hoặc biểu tượng sao cho biết rằng đó là thuộc set huyền thoại, hoàng kim hay tím hay xanh (gợi ý 2 món chia thành nhiều nấc 2%/3%/4%/5% mỗi nấc ứng với 1 màu của trang bị và kích hoạt theo màu, k theo số lượng). Chưa thấy có số món hiệu ứng 8,10 món -> bổ sung. Các set item có tên gọi khác nhau cần hình dạng đồ khác nhau, hãy bổ sung thiết kế."

Lời Harry bổ sung 27/12 (v1.01, nguyên văn): "Bổ sung thêm một slot và item áo choàng và cho phép người dùng có thể mang được 2 nhẫn. Lúc này bộ sẽ đẩy lên 12 item và vũ khí 2 tay nó sẽ chiếm tương ứng với 2 item. Mặc một vũ khí 2 tay huyền thoại ứng với 2 item huyền thoại."

Nguồn (đọc 27/12, nhánh feat/0.4.3): `src/content/data/setTiers.json` (bảng màu đợt 1, Sven commit 5199484), `sets.json`, `rarities.json`, `slots.json`, `items.json`, `src/domain/items/equipment.ts` (`SET_TIER_LIVE`, `setBonusTable`), `src/ui/setBenefits.tsx`, `Docs/design/SET-TIER-PROPOSAL.md` v1.00, quyết định SET-TIER-A (DECISIONS.md 27/12 12:28). Không sửa src.

## 0. Tóm tắt
- Màu bây giờ thuộc từng MÓN, không còn cố định theo bộ. Bộ nhận 1 "nấc" màu cho mỗi mốc: 4 nấc Xanh < Tím < Hoàng kim < Huyền thoại; mốc 2 món có thêm thưởng nấc +2% / +3% / +4% / +5% (cộng vào hiệu ứng mốc 2 của bộ, v1.02).
- Nấc đạt của mốc k = màu THẤP NHẤT trong k món tốt nhất đang mặc của bộ. Không cộng theo số lượng: 12 món xanh vẫn là nấc Xanh.
- Bộ hiện có sẵn dữ liệu mốc 8/10/12 nhưng Harry chưa thấy: lý do ở §2 (chưa có ô 9–12 nên mốc 10/12 không đạt được, bảng chỉ hiện mốc đạt được). Sửa: luôn hiện đủ 6 mốc 2/4/6/8/10/12, mốc chưa đạt hiện khóa mờ.
- Dấu combo = màu viền + biểu tượng theo nấc (◆ ⬢ ★ 👑), trẻ chưa biết chữ nhận ra bằng hình và màu.
- v1.01: bộ đủ 12 món = 10 ô đồ mặc (8 ô có sẵn + Nhẫn 2 + Áo choàng) + ô tay chính + ô tay phụ (khiên); vũ khí 2 tay chiếm cả hai ô tay = 2 món cùng màu của nó (§1.4). Thay đề xuất v1.00 (4 ô mới gồm Bông tai, Giáp vai): hai ô đó bỏ.
- 8 bộ × 12 mẫu = 96 hình đồ riêng cho Dom (§4).

## 1. Luật kích hoạt theo MÀU
### 1.1 Bốn nấc (bám màu độ hiếm đã có trong `rarities.json`, không đặt màu mới)
| Nấc | Món cùng màu | Tên hiển thị | Màu viền | Biểu tượng | Thưởng nấc mốc 2 |
|---|---|---|---|---|---|
| 1 | Tốt (`uncommon`) | Xanh | #2DE2FF | ◆ hình thoi | +2% |
| 2 | Hiếm (`rare`) | Tím | #B266FF | ⬢ lục giác | +3% |
| 3 | Huyền thoại (`legendary`, màu cam) | Hoàng kim | #FF9F1A | ★ sao 4 cánh | +4% |
| 4 | Thần thoại (`mythic`, màu trắng) | Huyền thoại | #F2FBFF + viền ánh kim | 👑 vương miện | +5% |

Đối chiếu lời Harry: "xanh, tím, hoàng kim, huyền thoại" = 4 nấc từ thấp lên cao. Hai tên "Huyền thoại" và "Thần thoại" của độ hiếm món đã có từ trước và KHÔNG đổi (tránh đổi tên đồ đã bán, đã lưu). Dấu combo chỉ dùng màu + biểu tượng + tên nấc (Xanh/Tím/Hoàng kim/Huyền thoại), nên Thần thoại của món hiện ở dấu combo là "Huyền thoại" 👑. Món Thường (nếu có trong bản lưu cũ) tính nấc Xanh. [tạm, độ tin cậy trung bình: Harry gọi màu cam là "hoàng kim"; nếu Harry muốn tên khác chỉ sửa chữ ở `tiers.*.name`]

### 1.2 Cách tính nấc (rõ, có ví dụ)
1. Lấy mọi món MẶC THUỘC CÙNG BỘ (mỗi ô một món, như `equipmentBonuses` hiện nay).
2. Sắp theo độ hiếm từ cao xuống thấp.
3. Mốc k (2, 4, 6, 8, 10, 12) chỉ bật khi có ≥ k món. Nấc của mốc k = màu của món thứ k trong danh sách đã sắp, tức màu THẤP NHẤT trong k món tốt nhất.
4. Mỗi mốc có nấc riêng. Mốc thấp được hưởng nấc cao hơn mốc cao nếu bạn có ít món tốt.
5. Hiệu lực mốc = bảng gốc của mốc × hệ số nấc (§1.3). Riêng mốc 2: cộng thêm thưởng nấc 2/3/4/5% vào chỉ số đặc trưng của bộ (v1.02).

Ví dụ bộ Giáp Bánh Răng, mặc 6 món: 2 Huyền thoại (👑), 2 Hoàng kim (★), 2 Tím (⬢):
| Mốc | k món tốt nhất | Món thấp nhất trong đó | Nấc |
|---|---|---|---|
| 2 | 👑👑 | Huyền thoại | 👑 (Tấn công +8%×1,4 và thưởng nấc +5%) |
| 4 | 👑👑★★ | Hoàng kim | ★ |
| 6 | 👑👑★★⬢⬢ | Tím | ⬢ |
Đổi 1 món Tím thành Hoàng kim: mốc 6 lên ★. Thêm món thứ 7 màu Xanh: mốc 2/4/6 không đổi (7 món không đạt mốc 8). Mặc 12 món Xanh: mọi mốc nấc ◆ (không được thưởng vì đông món). Kết quả: chơi muốn mạnh phải nâng MÀU, không chỉ gom số món.

Vì sao chọn "k món tốt nhất" thay vì "tất cả món": một món Xanh lẻ lọt vào không kéo sập các mốc thấp, nhưng muốn mốc cao thì phải đủ k món đủ màu. [giả định PO, dễ đổi: đổi sang "min của tất cả món" nếu Harry muốn khó hơn]

### 1.3 Hệ số nấc và áp cho các mốc khác
**Chốt v1.02 (sửa lỗi Chiến lực đi lùi).** Nguyên nhân: v1.01 dùng bảng chung và hệ số 1,0–2,5 trên bảng nhỏ (4 món Phòng thủ +4%, mốc 2 chỉ +2%) trong khi luật cũ (`sets.json`) cho 8 ô Xanh Hộ Giáp Rêu Sáng HP +6%, Phòng thủ +8%, HP +8%, Tấn công +5% (rồi nhân 1,1) nên bản mới thấp hơn: Chiến lực 304 so với 317 khi tắt cờ.
Số mới: mốc 2, 4, 6 lấy NGUYÊN giá trị của từng bộ trong `sets.json` (luật cũ), mốc 8, 10, 12 là bảng theo bộ ở §2. Hệ số nấc cho mọi mốc = hệ số độ hiếm của luật cũ: Xanh ×1,1 · Tím ×1,2 · Hoàng kim ×1,3 · Huyền thoại ×1,4. Thưởng nấc 2/3/4/5% của Harry cộng THÊM vào chỉ số đặc trưng của bộ ở mốc 2.
Bảo đảm (kiểm bằng máy, 8 bộ × 4 nấc × 6 mốc = 192 ô, 0 ô lùi): với bộ cùng một màu, mọi chỉ số cộng dồn ở mỗi mốc ≥ luật cũ; vì Chiến lực tăng theo từng chỉ số nên Chiến lực mới ≥ cũ ở mọi số món (mốc 2 hơn cũ đúng bằng thưởng nấc, mốc 4 và 6 bằng cũ, mốc 8/10/12 hơn cũ). Bộ trộn màu: luật cũ lấy trung bình độ hiếm, luật mới lấy màu thấp nhất trong k món tốt nhất nên mốc cao (8+) của bộ trộn có thể thấp hơn trung bình cũ; mốc 8/10/12 là phần mới nên tổng vẫn không thấp hơn cũ khi có từ 8 món [tạm; test dưới §6 dòng 13].
Bảng trước/sau, Hộ Giáp Rêu Sáng, 8 ô Xanh (cộng dồn, % chỉ số):
| Mốc | Luật cũ (tắt cờ) | v1.01 (lùi) | v1.02 (chốt) |
|---|---|---|---|
| 2 | HP 6,6 | HP 2 | HP 8,6 |
| 4 | HP 6,6, Phòng thủ 8,8 | HP 2, Phòng thủ 4 | HP 8,6, Phòng thủ 8,8 |
| 6 | HP 15,4, Phòng thủ 8,8, Tấn công 5,5 | HP 2, Phòng thủ 4, Tấn công 4, Mana 5 | HP 17,4, Phòng thủ 8,8, Tấn công 5,5 |
| 8 | HP 15,4, Phòng thủ 8,8, Tấn công 5,5 (không có mốc 8) | HP 8, Phòng thủ 6, Tấn công 4, Mana 5 (lùi: Chiến lực 304 < 317) | HP 24,0, Phòng thủ 11,0, Tấn công 5,5 |
| 12 | như mốc 6 | — | HP 30,6, Phòng thủ 13,2, Tấn công 11,0 |
Chiến lực dự kiến 8 ô Xanh: ≥ 317 (kiểm lại bằng test Sven, mục 13 dưới §6); các bộ khác cùng quy tắc nên cùng bảo đảm.
Hiệu ứng đặc biệt có sẵn của 3 bộ nghề ở mốc 6 (khiên chu kỳ / xuyên / phép hỗ trợ) giữ nguyên, bật theo mốc, không phụ thuộc nấc. Mốc 12 có thêm phụ theo nấc (có sẵn trong khuôn cân bằng, chỉ thêm không làm giảm): Tím giảm chi phí chiêu −4%, Hoàng kim −6%, Huyền thoại −10% và hồi mana +1,0/giây; Xanh không có phụ.
Thay thế: bảng `setColor` (màu cố định theo bộ) và `colors.*.scale` của đợt 1 không dùng nữa; `SET-TIER-A` (bộ đủ 12 món) vẫn nguyên.

### 1.4 12 ô của bộ, 2 nhẫn, vũ khí 2 tay (v1.01)
| # | Ô | Ghi chú |
|---|---|---|
| 1–8 | Mũ, Áo, Dây lưng, Quần, Bao tay, Giày, Dây chuyền, Nhẫn 1 | có sẵn |
| 9 | Nhẫn 2 (`ring2`, mới) | cùng loại nhẫn, đeo 2 chiếc; 2 nhẫn cùng bộ tính 2 món (2 chiếc nhẫn khác nhau cùng bộ, không cần khác mẫu) |
| 10 | Áo choàng (`cloak`, mới) | ô thường, vào bộ |
| 11 | Tay chính (vũ khí) | hiện không vào bộ → vào bộ nếu món có `setId` của bộ |
| 12 | Tay phụ (khiên, ô `shield` có sẵn) | như trên |
- Vũ khí 2 tay (búa, nỏ, pháo… theo `weaponTypes.json` có sẵn) chiếm cả ô tay chính và ô tay phụ (khiên tự cất về balo, luật hiện có). Nếu là món của bộ thì tính 2 món của bộ với ĐÚNG màu của nó: vào phép §1.2 như 2 món cùng màu. Ví dụ Giáp Bánh Răng: mặc búa 2 tay màu Hoàng kim ★ = ★★ trong danh sách sắp xếp; 1 tay Hoàng kim + khiên Tím = ★⬢.
- Vũ khí/khiên không thuộc bộ (setId khác hoặc không có) không tính món bộ, vẫn mặc bình thường.
- Mỗi bộ cần đủ món cho 12: 8 bộ đều có Áo choàng và Nhẫn (dùng lại mẫu nhẫn cho Nhẫn 2), và món tay theo danh sách bên dưới. Vũ khí dùng loại có sẵn (`weaponTypes.json`), không thêm loại mới. Tối đa 12 món vì 2 tay vừa chiếm 2 ô; mặc đủ 10 ô đồ + 1 tay + 1 khiên hoặc 10 ô đồ + 1 vũ khí 2 tay đều = 12.
- **Mẫu vũ khí/khiên của bộ (v1.02)**: content chưa có (chỉ có `set_dawn_guard_shield`). Cách gọn: mỗi bộ chỉ tạo mẫu cho vũ khí CHÍNH của từng lớp (1 tay + 2 tay) và 1 khiên chung, không làm đủ 8 loại vũ khí. Lý do: 8 bộ × 9 mẫu = 72 món và 72 icon; cách gọn còn 44. Id món = `set_<bộ>_<loại>` (như `set_dawn_guard_shield`); `setId` = bộ; `slot` = `weapon` hoặc `shield`; `weaponType` theo bảng; cấp `minLevel`–`maxLevel` = cấp rơi của bộ (bộ nghề 5–50, bộ vùng theo bảng); chỉ số từ `itemization.json` (`weaponStats` theo loại, `slotStats.shield`) theo cấp và độ hiếm như món cùng bậc; không thêm số mới; rơi/mua/chế cùng nguồn với món bộ cùng cấp (không nguồn riêng).
  - Hộ vệ: Kiếm (1 tay), Búa (2 tay). Xạ thủ: Súng (1 tay), Cung (2 tay; Nỏ và Pháo tia sáng không có mẫu bộ, vẫn mặc nhưng không tính món bộ). Pháp sư: Gậy (1 tay), Quyền trượng (2 tay). Khiên: mọi lớp mặc được (luật hiện có: chỉ khóa khi cầm vũ khí 2 tay).
  - Bộ nghề chỉ có vũ khí của lớp đó + khiên; 5 bộ vùng có đủ 3 lớp.

| Bộ | Cấp | Mẫu tay (id = `set_<bộ>_<loại>`) |
|---|---|---|
| Vệ Binh Bình Minh | 5–50 | sword (1 tay): Kiếm Tia Sáng; hammer (2 tay): Búa Chiến Bình Minh; shield: Khiên Tháp Bình Minh (có sẵn: `set_dawn_guard_shield`) |
| Lữ Khách Gió | 5–50 | gun (1 tay): Súng Gió Lốc; bow (2 tay): Cung Cánh Gió; shield: Khiên Lông Vũ |
| Tinh Tú | 5–50 | wand (1 tay): Gậy Sao Băng; scepter (2 tay): Quyền Trượng Trăng Khuyết; shield: Khiên Ánh Sao |
| Hộ Giáp Rêu Sáng | 1–10 | sword (1 tay): Kiếm Rêu Sáng; hammer (2 tay): Búa Rễ Cây; gun (1 tay): Súng Hạt Rêu; bow (2 tay): Cung Lá Rêu; wand (1 tay): Gậy Rêu Lấp Lánh; scepter (2 tay): Quyền Trượng Gốc Cổ; shield: Khiên Vỏ Rêu |
| Giáp Khoan Pha Lê | 11–20 | sword (1 tay): Kiếm Pha Lê; hammer (2 tay): Búa Khoan Pha Lê; gun (1 tay): Súng Mảnh Pha Lê; bow (2 tay): Cung Dây Pha Lê; wand (1 tay): Gậy Tinh Thể; scepter (2 tay): Quyền Trượng Pha Lê Lớn; shield: Khiên Đá Pha Lê |
| Giáp Lọc Sương | 21–30 | sword (1 tay): Kiếm Lọc Sương; hammer (2 tay): Búa Bùn Sương; gun (1 tay): Súng Hơi Sương; bow (2 tay): Cung Sương Mờ; wand (1 tay): Gậy Hơi Nước; scepter (2 tay): Quyền Trượng Sương Dày; shield: Khiên Bình Lọc |
| Giáp Bánh Răng | 31–40 | sword (1 tay): Kiếm Cưa Bánh Răng; hammer (2 tay): Búa Pít-tông; gun (1 tay): Súng Đinh Tán; bow (2 tay): Cung Lò Xo; wand (1 tay): Gậy Điện Cuộn; scepter (2 tay): Quyền Trượng Bánh Răng Lớn; shield: Khiên Bánh Răng |
| Giáp Nhật Nguyệt | 41–50 | sword (1 tay): Kiếm Nhật; hammer (2 tay): Búa Nhật Thực; gun (1 tay): Súng Nguyệt Quang; bow (2 tay): Cung Nguyệt; wand (1 tay): Gậy Nhật Nguyệt; scepter (2 tay): Quyền Trượng Nhật Thực; shield: Khiên Nguyệt |
Tổng 44 mẫu (3 bộ nghề × 3 + 5 bộ vùng × 7), 44 icon. Mốc 12 của bộ vùng cần 12 món: Mũ, Áo, Dây lưng, Quần, Bao tay, Giày, Dây chuyền, 2 Nhẫn, Áo choàng + 1 vũ khí 2 tay, hoặc + 1 vũ khí 1 tay + khiên.
- Nguồn rơi/mua [tạm, tái dùng bảng có sẵn]: Áo choàng rơi và bán theo bảng của ô thân (`loot.json`, `shop.json`, `slotFactor` giá) với tỉ lệ và giá như món cùng bậc/độ hiếm; Nhẫn thứ 2 là cùng mẫu nhẫn, cùng tỉ lệ/giá, không có bảng riêng; món tay của bộ rơi cùng bảng bộ.
- Tự mặc đồ (auto equip): chọn 2 nhẫn tốt nhất (2 chiếc khác nhau); áo choàng như ô thường; 2 tay: so tổng "vũ khí 2 tay" với "vũ khí 1 tay + khiên" theo Chiến lực (có tính nấc/mốc bộ), chọn cao hơn; hòa thì giữ cấu hình đang mặc; không cất món đang mặc nếu không tăng.
- Cảnh báo bộ (`setWarning`): khi đổi sang vũ khí 2 tay cất khiên, tính lại số món bằng luật 2 món/khiên-cất, cảnh báo nếu rơi mốc.

## 2. Mốc 8 và 10 món (bổ sung, hiệu ứng theo từng bộ)
Hiện trạng (đọc code): `setTiers.json` đã có mốc 8/10/12 nhưng (a) mỗi bộ chỉ có 8 ô vào bộ (mũ, áo, dây lưng, quần, bao tay, giày, dây chuyền, nhẫn) nên `setBonusTable` lọc mốc `pieces ≤ số ô` và chỉ đạt tối đa 8; (b) mốc 10/12 cần ô mới: nay là Nhẫn 2 + Áo choàng + 2 ô tay vào bộ (§1.4), thay cho 4 ô của pha 2 cũ; (c) 3 bộ cùng màu chung một bảng, chưa có bản sắc từng bộ. Nên Harry không thấy "10 món" và mốc 8 chưa phân biệt bộ.

Cách làm (v1.02): mốc 2, 4, 6 lấy nguyên giá trị từng bộ trong `sets.json` (luật cũ); mốc 8, 10, 12 theo từng bộ như bảng dưới. Giá trị gốc nhân hệ số nấc §1.3 (1,1 / 1,2 / 1,3 / 1,4). Chỉ dùng chỉ số đã có (`hp, def, atk, mana, speed, cdr, skillCost, rangedDamage`); không thêm hiệu ứng mới.

| Bộ (bản sắc) | Mốc 8 | Mốc 10 | Mốc 12 |
|---|---|---|---|
| Vệ Binh Bình Minh (đỡ đòn) | Phòng thủ +5%, HP +3% | HP +4%, Phòng thủ +3% | Phòng thủ +3%, HP +3% |
| Lữ Khách Gió (cơ động, đánh xa) | Tốc độ +3%, Sát thương xa +5% | Tấn công +4%, Tốc độ +3% | Sát thương xa +3%, Tốc độ +2%, Tấn công +1% |
| Tinh Tú (phép, kỹ năng) | Mana +5%, Giảm hồi chiêu 3% | Tấn công +4%, Chi phí chiêu −3% | Mana +3%, Giảm hồi chiêu 2%, Tấn công +1% |
| Hộ Giáp Rêu Sáng (bền) | HP +6%, Phòng thủ +2% | Tấn công +3%, HP +4% | Tấn công, HP, Phòng thủ mỗi +2% |
| Giáp Khoan Pha Lê (xuyên phá) | Phòng thủ +5%, Tấn công +3% | Tấn công +4%, Phòng thủ +3% | Tấn công +2%, Phòng thủ +2%, HP +2% |
| Giáp Lọc Sương (mana, né) | Mana +5%, Tốc độ +3% | Mana +4%, Giảm hồi chiêu 3% | Tốc độ +2%, Mana +2%, Chi phí chiêu −2% |
| Giáp Bánh Răng (tấn công) | Tấn công +5%, Phòng thủ +3% | Tấn công +4%, HP +3% | Tấn công +3%, Phòng thủ +2%, HP +1% |
| Giáp Nhật Nguyệt (HP + mana) | HP +5%, Mana +3% | HP +4%, Mana +3% | HP +2%, Mana +2%, Tấn công +2% |

Tổng gốc mốc 8+10+12 = 21% mỗi bộ (cân bằng giữa các bộ). Ví dụ nấc Huyền thoại (×1,4) Giáp Bánh Răng mốc 8 = Tấn công +7,0%, Phòng thủ +4,2%. Tổng 12 món cao hơn luật cũ đúng phần mốc 8/10/12 (+21% × hệ số) và thưởng nấc; [tạm] cần chạy `balance.test.ts` và playtest như SET-TIER-PROPOSAL.md §2.4 trước khi bật toàn bộ.
Hiển thị: bảng lợi ích luôn liệt kê đủ 6 mốc 2/4/6/8/10/12; mốc ≥ k món chưa đủ hiện 🔒 mờ, mốc 10/12 ghi "cần ô mới" khi ô chưa có (trước khi có Nhẫn 2, Áo choàng, tay vào bộ). Mốc 8 hiện ngay (đã có đủ 8 ô).

## 3. Dấu combo trên UI (trẻ chưa biết chữ)
Dấu combo = [biểu tượng nấc] + màu viền + số "n/12" (số lớn, tiếp theo là chấm 6 mốc sáng/mờ). Một bộ hiện nấc của mốc CAO NHẤT đang bật.
| Nơi hiện | Cách hiện | Ghi chú |
|---|---|---|
| Thẻ đồ (Balo, kho, cửa hàng) | Chip góc dưới trái: biểu tượng nấc của MÓN + huy hiệu bộ; viền thẻ theo màu món (đã có) | Chip ≥ 20 px, không phải nút; bộ đang đủ mốc có viền sáng nhấp nhẹ (tắt khi giảm chuyển động) |
| Bảng nhân vật (búp bê, `paperDoll`) | Dải chip mỗi bộ đang mặc: [👑 Bánh Răng 6/12] + 6 chấm mốc | Chạm chip mở bảng lợi ích (nút ≥ 44 px) |
| Tooltip món | Dòng bộ: biểu tượng + tên + n/12; danh sách mốc (✅ bật/🔒) kèm biểu tượng nấc của từng mốc | Mốc đang chạy hiển thị giá trị đã nhân hệ số |
| So sánh cửa hàng | Dòng "Bộ": nấc/mốc TRƯỚC → SAU (ví dụ ⬢ 4/12 → ★ 6/12), mũi tên xanh khi tăng, đỏ khi giảm, kèm số Chiến lực thay đổi hiện có | Món không thuộc bộ: ẩn dòng |
Quy tắc: không chỉ dựa vào màu (người mù màu): luôn có biểu tượng khác hình; không thêm chữ dài, tên nấc chỉ ở tooltip; nút ≥ 44 px; không cuộn dọc ở 667×375 và 932×430; tôn trọng `--sa-*` và giảm chuyển động. Biểu tượng vẽ thành icon của Dom (4 nấc × 2 kích thước 20/32 px).

## 4. Giao Dom: hình đồ riêng 8 bộ × 12 vị trí
Việc cho Dom (K-188): mỗi bộ một bộ hình riêng; khác nhau ở silhouette (đường viền), họa tiết chủ đạo và màu nhấn; 12 món cùng bộ phải nhìn ra là một bộ (cùng họa tiết). Màu viền nấc do UI vẽ, đồ vẽ giữ màu bộ (không đổi theo độ hiếm). 12 mẫu mỗi bộ = 9 mẫu đồ mặc (Mũ, Áo, Dây lưng, Quần, Bao tay, Giày, Dây chuyền, Nhẫn, Áo choàng; Nhẫn 2 dùng chung hình Nhẫn) + 3 mẫu tay (vũ khí 1 tay, khiên, vũ khí 2 tay). Đồ 8 ô cũ vẽ lại để cùng họa tiết; Áo choàng vẽ mới (8); món tay theo bảng §1.4 (44 mẫu: 3 bộ nghề × 3 + 5 bộ vùng × 7), khiên Vệ Binh có sẵn vẽ lại cho cùng họa tiết. Bảng "Tay chính / Tay phụ / 2 tay" của từng bộ ở dưới là gợi ý họa tiết; mỗi loại vũ khí dùng cùng họa tiết bộ.
Xong khi (Dom): 116 hình (9 mẫu đồ mặc × 8 bộ = 72, trong đó Áo choàng 8; + 44 mẫu tay §1.4) icon 64 px + ảnh trên búp bê 14 ô; bảng đối chiếu tên → tệp; không hai bộ cùng silhouette ở cùng vị trí (soát bằng mắt ở 667×375).

#### Vệ Binh Bình Minh (`dawn_guard`)
Chủ đề: Khiên-tháp + mặt trời mọc, trắng ngà viền vàng cam, dáng vuông vức nặng.

| # | Vị trí | Hình dạng riêng |
|---|---|---|
| 1 | Mũ | Mũ sắt có tia mặt trời mọc phía trước |
| 2 | Áo | Giáp ngực tấm lớn, ngực khắc mặt trời nửa vòng |
| 3 | Dây lưng | Đai bản rộng, khóa hình khiên nhỏ |
| 4 | Quần | Quần giáp đùi rời, dải vải cam |
| 5 | Bao tay | Găng sắt dày, mu tay vảy khiên |
| 6 | Giày | Giày sắt mũi vuông, gót tia sáng |
| 7 | Dây chuyền | Huy hiệu khiên-mặt trời |
| 8 | Nhẫn 1 | Nhẫn ấn vuông, mặt trời chìm |
| 9 | Nhẫn 2 | dùng chung hình Nhẫn 1 (không vẽ riêng) |
| 10 | Áo choàng | Áo choàng dài đỏ cam, mép răng cưa |
| 11 | Tay chính (vũ khí 1 tay) | Kiếm ngắn chuôi mặt trời |
| 12 | Tay phụ (khiên) | Khiên tháp mặt trời mọc |
| + | Vũ khí 2 tay (chiếm ô 11 và 12, tính 2 món) | Đại kiếm/búa chiến tia sáng |

#### Lữ Khách Gió (`wind_traveler`)
Chủ đề: Lá/cánh gió, dáng thon, xanh lá nhạt và trắng, đường cong xoáy.

| # | Vị trí | Hình dạng riêng |
|---|---|---|
| 1 | Mũ | Mũ trùm nhẹ có cánh nhỏ hai bên |
| 2 | Áo | Áo gió bó, tà lệch như cuộn lốc |
| 3 | Dây lưng | Dây lưng bện, túi tên nhỏ |
| 4 | Quần | Quần bó, dải vải bay ở gối |
| 5 | Bao tay | Găng hở ngón, dây quấn xoắn |
| 6 | Giày | Giày nhẹ có đôi cánh nhỏ ở gót |
| 7 | Dây chuyền | Dây chuyền mặt lá xoáy |
| 8 | Nhẫn 1 | Nhẫn hình cuộn gió |
| 9 | Nhẫn 2 | dùng chung hình Nhẫn 1 (không vẽ riêng) |
| 10 | Áo choàng | Áo choàng ngắn xẻ dài, bay ngược |
| 11 | Tay chính (vũ khí 1 tay) | Cung ngắn dạng lá |
| 12 | Tay phụ (khiên) | Ống tên cánh gió đeo tay |
| + | Vũ khí 2 tay (chiếm ô 11 và 12, tính 2 món) | Cung dài cánh gió |

#### Tinh Tú (`starlight`)
Chủ đề: Sao và trăng, xanh đêm + vàng sao, dáng cao thanh.

| # | Vị trí | Hình dạng riêng |
|---|---|---|
| 1 | Mũ | Mũ chóp nhọn gắn sao 5 cánh |
| 2 | Áo | Áo dài xanh đêm, thêu chòm sao |
| 3 | Dây lưng | Đai mảnh, móc trăng lưỡi liềm |
| 4 | Quần | Quần rộng ống, rìa sao nhỏ |
| 5 | Bao tay | Găng dài tới cổ tay, viên ngọc sao |
| 6 | Giày | Giày mũi cong, đế trăng khuyết |
| 7 | Dây chuyền | Dây chuyền mặt sao băng |
| 8 | Nhẫn 1 | Nhẫn mặt sao 4 cánh |
| 9 | Nhẫn 2 | dùng chung hình Nhẫn 1 (không vẽ riêng) |
| 10 | Áo choàng | Áo choàng đêm, hoa văn dải ngân hà |
| 11 | Tay chính (vũ khí 1 tay) | Đũa phép đầu sao |
| 12 | Tay phụ (khiên) | Cầu sao lơ lửng (tay phụ) |
| + | Vũ khí 2 tay (chiếm ô 11 và 12, tính 2 món) | Trượng trăng lưỡi liềm |

#### Hộ Giáp Rêu Sáng (`forest_moss`)
Chủ đề: Rêu + lá + rễ cây, nâu xanh, bề mặt gồ ghề tự nhiên.

| # | Vị trí | Hình dạng riêng |
|---|---|---|
| 1 | Mũ | Mũ gỗ, rêu phát sáng đỉnh đầu |
| 2 | Áo | Áo vỏ cây, rêu mọc ngực |
| 3 | Dây lưng | Dây lưng dây leo, nấm nhỏ |
| 4 | Quần | Quần vỏ cây, rễ buộc gối |
| 5 | Bao tay | Găng gỗ, ngón như rễ |
| 6 | Giày | Giày rễ cây, đế rêu |
| 7 | Dây chuyền | Dây chuyền hạt gỗ, hoa sáng |
| 8 | Nhẫn 1 | Nhẫn thân gỗ cuộn, đá xanh |
| 9 | Nhẫn 2 | dùng chung hình Nhẫn 1 (không vẽ riêng) |
| 10 | Áo choàng | Áo choàng lá lớn, gân phát sáng |
| 11 | Tay chính (vũ khí 1 tay) | Gậy gỗ rêu phát sáng |
| 12 | Tay phụ (khiên) | Khiên vỏ cây |
| + | Vũ khí 2 tay (chiếm ô 11 và 12, tính 2 món) | Búa gỗ rễ cây |

#### Giáp Khoan Pha Lê (`mine_crystal`)
Chủ đề: Pha lê góc cạnh + mũi khoan, xám xanh lơ, ánh trong.

| # | Vị trí | Hình dạng riêng |
|---|---|---|
| 1 | Mũ | Mũ hầm mỏ, đèn pha lê trán |
| 2 | Áo | Áo giáp tấm đá, cụm pha lê ngực |
| 3 | Dây lưng | Đai dụng cụ, búa nhỏ |
| 4 | Quần | Quần giáp đá, tấm pha lê gối |
| 5 | Bao tay | Găng bọc mũi khoan nhỏ |
| 6 | Giày | Giày bọc thép, đế gai pha lê |
| 7 | Dây chuyền | Dây chuyền mảnh pha lê thô |
| 8 | Nhẫn 1 | Nhẫn một khối pha lê nhọn |
| 9 | Nhẫn 2 | dùng chung hình Nhẫn 1 (không vẽ riêng) |
| 10 | Áo choàng | Áo choàng vải bạt, mảnh pha lê ghim |
| 11 | Tay chính (vũ khí 1 tay) | Cuốc pha lê |
| 12 | Tay phụ (khiên) | Khiên đá pha lê |
| + | Vũ khí 2 tay (chiếm ô 11 và 12, tính 2 món) | Búa khoan pha lê |

#### Giáp Lọc Sương (`swamp_mist`)
Chủ đề: Bình lọc + sương, xanh ngọc nhạt/xám, ống và van.

| # | Vị trí | Hình dạng riêng |
|---|---|---|
| 1 | Mũ | Mũ kín mặt nạ lọc, ống bên má |
| 2 | Áo | Áo kín, bình lọc sau lưng |
| 3 | Dây lưng | Đai nhiều lọ nhỏ |
| 4 | Quần | Quần kín, ống thở dọc đùi |
| 5 | Bao tay | Găng bọc kín, van nhỏ cổ tay |
| 6 | Giày | Giày ủng cao, đế chống lầy |
| 7 | Dây chuyền | Dây chuyền bình nhỏ sương xanh |
| 8 | Nhẫn 1 | Nhẫn kính tròn, sương xoáy |
| 9 | Nhẫn 2 | dùng chung hình Nhẫn 1 (không vẽ riêng) |
| 10 | Áo choàng | Áo choàng sương mờ, rìa tan |
| 11 | Tay chính (vũ khí 1 tay) | Súng ống lọc sương |
| 12 | Tay phụ (khiên) | Khiên bình lọc |
| + | Vũ khí 2 tay (chiếm ô 11 và 12, tính 2 món) | Pháo ống lọc sương |

#### Giáp Bánh Răng (`citadel_gear`)
Chủ đề: Bánh răng + thép, xám sắt và đồng, dáng cơ khí góc cạnh.

| # | Vị trí | Hình dạng riêng |
|---|---|---|
| 1 | Mũ | Mũ thép, bánh răng xoay đỉnh |
| 2 | Áo | Áo giáp có nắp máy, bánh răng ngực |
| 3 | Dây lưng | Đai xích, khóa bánh răng |
| 4 | Quần | Quần thép có khớp pít-tông |
| 5 | Bao tay | Găng cơ khí, ngón khớp kim loại |
| 6 | Giày | Giày thép, đế lò xo |
| 7 | Dây chuyền | Dây chuyền xích, bánh răng lớn |
| 8 | Nhẫn 1 | Nhẫn bánh răng tròn |
| 9 | Nhẫn 2 | dùng chung hình Nhẫn 1 (không vẽ riêng) |
| 10 | Áo choàng | Áo choàng tấm thép ghép dải |
| 11 | Tay chính (vũ khí 1 tay) | Kiếm cưa bánh răng |
| 12 | Tay phụ (khiên) | Khiên bánh răng |
| + | Vũ khí 2 tay (chiếm ô 11 và 12, tính 2 món) | Búa pít-tông hơi nước |

#### Giáp Nhật Nguyệt (`castle_sunmoon`)
Chủ đề: Nhật và nguyệt đối xứng, vàng + bạc xanh, hoa văn lâu đài.

| # | Vị trí | Hình dạng riêng |
|---|---|---|
| 1 | Mũ | Mũ vương miện nửa nhật nửa nguyệt |
| 2 | Áo | Áo giáp hai nửa vàng và bạc |
| 3 | Dây lưng | Đai khóa tròn nhật nguyệt |
| 4 | Quần | Quần hai ống, một vàng một bạc |
| 5 | Bao tay | Găng trái vàng, phải bạc |
| 6 | Giày | Giày chân vàng chân bạc, đế tia sáng |
| 7 | Dây chuyền | Dây chuyền mặt nhật thực |
| 8 | Nhẫn 1 | Nhẫn mặt nhật (vàng) |
| 9 | Nhẫn 2 | dùng chung hình Nhẫn 1 (không vẽ riêng) |
| 10 | Áo choàng | Áo choàng lâu đài, hai nửa sáng tối |
| 11 | Tay chính (vũ khí 1 tay) | Kiếm nhật (vàng) |
| 12 | Tay phụ (khiên) | Khiên nguyệt (bạc) |
| + | Vũ khí 2 tay (chiếm ô 11 và 12, tính 2 món) | Đại kiếm nhật nguyệt |

## 5. Giao Dev (Sven, K-189)
Việc: (0) thêm SlotId `ring2`, `cloak` (schemas, `slots.json`, `itemization.json` slotStats/slotAffixPool/slotFactor theo mẫu Dây lưng cho Áo choàng, theo mẫu Nhẫn cho Nhẫn 2), búp bê giấy 12 ô, đưa ô tay chính/khiên vào bộ khi món có `setId` bộ, vũ khí 2 tay tính 2 phần tử cùng màu trong §1.2, auto equip và `setWarning` theo §1.4; (1) dữ liệu `setTiers.json` v2 (JSON dưới), `SetTierDef`/schema; (2) `setBonusTable`/`equipmentBonuses`: tính nấc theo §1.2 (theo món mặc, độ hiếm giảm dần, nấc = món thứ k), thay tra `setColor`; cờ `SET_TIER_LIVE` giữ; (3) UI: `SetBenefits` luôn liệt kê 6 mốc + khóa, dấu combo ở 4 nơi §3; (4) test: bảng ví dụ §1.2 làm test (6 món 👑👑★★⬢⬢ → nấc 👑/★/⬢; 12 món Xanh → mọi mốc ◆; 7 món → mốc 8 không bật), mốc 8 theo từng bộ. n=1 giữ bit: bot/golden/balance.test không bật cờ.
Lưu game cũ: `equipment` là partialRecord, thêm ô trống `ring2`/`cloak`, không đổi hay xóa món đang mặc; nhẫn cũ giữ ô `ring`; bản lưu cũ đọc được, không mất đồ, không cần chuyển đổi. Ngoài phạm vi: Bông tai và Giáp vai (bỏ), mẫu món mới ngoài Áo choàng/món tay của 8 bộ (Dom vẽ, Sven nối); không thêm hiệu ứng mới; không đổi `src/sim`.
Sửa v1.02 cho Sven: (a) bỏ `shared`; mốc 2/4/6/8/10/12 đều đọc `bySet[bộ][mốc]` × `tiers[nấc].mult` (mult 1,1/1,2/1,3/1,4); (b) mốc 2 cộng thêm `pieces2.pctByTier[nấc]` vào `pieces2.stat[bộ]`; (c) `extras12` giữ; (d) thêm 44 mẫu vũ khí/khiên của bộ (§1.4) vào `items.json`; (e) test mới: với mọi bộ, mọi nấc, mọi số món 2–12 cùng màu, Chiến lực khi bật `SET_TIER_LIVE` ≥ khi tắt (8 ô Xanh phải ≥ 317).
JSON gợi ý v1.02:
```json
{
 "_note": "SET-TIER-COLOR v1.02. Mốc k của bộ = bySet[bộ][k] × tiers[nấc].mult; riêng mốc 2 cộng thêm pieces2.pctByTier[nấc] vào pieces2.stat[bộ]. 2/4/6 lấy từ sets.json (luật cũ) nên không thấp hơn luật cũ khi cùng màu.",
 "tierOrder": [
  "uncommon",
  "rare",
  "legendary",
  "mythic"
 ],
 "tiers": {
  "uncommon": {
   "name": "Xanh",
   "unit": 2,
   "mult": 1.1,
   "icon": "◆",
   "color": "#2DE2FF"
  },
  "rare": {
   "name": "Tím",
   "unit": 3,
   "mult": 1.2,
   "icon": "⬢",
   "color": "#B266FF"
  },
  "legendary": {
   "name": "Hoàng kim",
   "unit": 4,
   "mult": 1.3,
   "icon": "★",
   "color": "#FF9F1A"
  },
  "mythic": {
   "name": "Huyền thoại",
   "unit": 5,
   "mult": 1.4,
   "icon": "👑",
   "color": "#F2FBFF"
  }
 },
 "pieces2": {
  "stat": {
   "dawn_guard": "hp",
   "wind_traveler": "speed",
   "starlight": "mana",
   "forest_moss": "hp",
   "mine_crystal": "def",
   "swamp_mist": "mana",
   "citadel_gear": "atk",
   "castle_sunmoon": "hp"
  },
  "pctByTier": {
   "uncommon": 0.02,
   "rare": 0.03,
   "legendary": 0.04,
   "mythic": 0.05
  }
 },
 "bySet": {
  "dawn_guard": {
   "2": {
    "hp": 0.08
   },
   "4": {
    "def": 0.12
   },
   "8": {
    "def": 0.05,
    "hp": 0.03
   },
   "10": {
    "hp": 0.04,
    "def": 0.03
   },
   "12": {
    "def": 0.03,
    "hp": 0.03
   }
  },
  "wind_traveler": {
   "2": {
    "speed": 0.04
   },
   "4": {
    "rangedDamage": 0.1
   },
   "8": {
    "speed": 0.03,
    "rangedDamage": 0.05
   },
   "10": {
    "atk": 0.04,
    "speed": 0.03
   },
   "12": {
    "rangedDamage": 0.03,
    "speed": 0.02,
    "atk": 0.01
   }
  },
  "starlight": {
   "2": {
    "mana": 0.12
   },
   "4": {
    "skillCost": -0.1
   },
   "8": {
    "mana": 0.05,
    "cdr": 0.03
   },
   "10": {
    "atk": 0.04,
    "skillCost": -0.03
   },
   "12": {
    "mana": 0.03,
    "cdr": 0.02,
    "atk": 0.01
   }
  },
  "forest_moss": {
   "2": {
    "hp": 0.06
   },
   "4": {
    "def": 0.08
   },
   "6": {
    "hp": 0.08,
    "atk": 0.05
   },
   "8": {
    "hp": 0.06,
    "def": 0.02
   },
   "10": {
    "atk": 0.03,
    "hp": 0.04
   },
   "12": {
    "atk": 0.02,
    "hp": 0.02,
    "def": 0.02
   }
  },
  "mine_crystal": {
   "2": {
    "def": 0.08
   },
   "4": {
    "atk": 0.06
   },
   "6": {
    "atk": 0.1,
    "mana": 0.08
   },
   "8": {
    "def": 0.05,
    "atk": 0.03
   },
   "10": {
    "atk": 0.04,
    "def": 0.03
   },
   "12": {
    "atk": 0.02,
    "def": 0.02,
    "hp": 0.02
   }
  },
  "swamp_mist": {
   "2": {
    "mana": 0.1
   },
   "4": {
    "speed": 0.04
   },
   "6": {
    "hp": 0.1,
    "def": 0.08
   },
   "8": {
    "mana": 0.05,
    "speed": 0.03
   },
   "10": {
    "mana": 0.04,
    "cdr": 0.03
   },
   "12": {
    "speed": 0.02,
    "mana": 0.02,
    "skillCost": -0.02
   }
  },
  "citadel_gear": {
   "2": {
    "atk": 0.08
   },
   "4": {
    "def": 0.1
   },
   "6": {
    "atk": 0.12,
    "speed": 0.04
   },
   "8": {
    "atk": 0.05,
    "def": 0.03
   },
   "10": {
    "atk": 0.04,
    "hp": 0.03
   },
   "12": {
    "atk": 0.03,
    "def": 0.02,
    "hp": 0.01
   }
  },
  "castle_sunmoon": {
   "2": {
    "hp": 0.08,
    "mana": 0.08
   },
   "4": {
    "atk": 0.08,
    "def": 0.08
   },
   "6": {
    "hp": 0.1,
    "atk": 0.1,
    "def": 0.1
   },
   "8": {
    "hp": 0.05,
    "mana": 0.03
   },
   "10": {
    "hp": 0.04,
    "mana": 0.03
   },
   "12": {
    "hp": 0.02,
    "mana": 0.02,
    "atk": 0.02
   }
  }
 },
 "extras12": {
  "rare": {
   "skillCost": -0.04
  },
  "legendary": {
   "skillCost": -0.06
  },
  "mythic": {
   "skillCost": -0.1,
   "manaRegen": 1
  }
 },
 "display": {
  "alwaysShowMilestones": [
   2,
   4,
   6,
   8,
   10,
   12
  ],
  "unlockedSlotsToday": 8
 }
}
```

## 6. Kiểm
Mobile 667×375 và 932×430, web 1920×1080 (Playwright, mỗi agent một cổng):
| # | Kiểm | Đạt khi |
|---|---|---|
| 1 | 6 món 👑👑★★⬢⬢ cùng bộ | tooltip/bảng hiện mốc 2 = 👑 (thưởng nấc +5%), mốc 4 = ★, mốc 6 = ⬢ |
| 2 | 12 món Xanh | mọi mốc nấc ◆, thưởng nấc mốc 2 = +2% |
| 3 | Đổi 1 món Tím → Hoàng kim | nấc mốc 6 đổi ⬢ → ★ và số cập nhật ngay |
| 4 | Bảng lợi ích | luôn 6 hàng 2/4/6/8/10/12; mốc chưa đạt 🔒; mốc 10/12 "cần ô mới" khi chưa có ô |
| 5 | Thẻ đồ, búp bê, tooltip, so sánh cửa hàng | đủ dấu theo §3 ở cả 3 cỡ, không cuộn dọc, nút ≥ 44 px, không chữ dài |
| 6 | Mù màu / giảm chuyển động | 4 nấc phân biệt được chỉ bằng hình; hiệu ứng nhấp nhẹ tắt khi giảm chuyển động |
| 7 | Hình đồ 8 bộ × 12 vị trí | không trùng silhouette giữa 2 bộ; cùng bộ cùng họa tiết |
| 8 | 2 nhẫn cùng bộ | tính 2 món; Nhẫn 2 trống thì chỉ 1 món; đồ nhẫn cũ trong bản lưu vẫn ở ô Nhẫn 1 |
| 9 | Vũ khí 2 tay của bộ | đếm 2 món đúng màu (ví dụ ★ 2 tay = ★★), khiên tự cất, mốc cập nhật và cảnh báo mốc đúng |
| 10 | Áo choàng, auto equip | rơi/bán như món cùng bậc; auto equip chọn 2 nhẫn tốt nhất, áo choàng, 2 tay vs 1 tay + khiên |
| 11 | Bản lưu cũ | mở được, không mất đồ, ô mới trống |
| 12 | 44 mẫu vũ khí/khiên bộ | có đủ id/tên/cấp theo §1.4; rơi/mua cùng nguồn món bộ; chỉ số như món cùng bậc; 2 tay tính 2 món |
| 13 | Chiến lực không lùi | mọi bộ × 4 nấc × số món 2–12 cùng màu: Chiến lực cờ bật ≥ cờ tắt (8 ô Xanh ≥ 317) |
| 14 | Máy | `npx vitest related` phần chạm + `node tools/check-boundaries.mjs` sạch; golden n=1 không đổi |

## Lịch sử
- v1.02 · 2026-12-27 · chốt số mới không lùi Chiến lực (mốc 2/4/6 theo `sets.json`, hệ số nấc 1,1–1,4, thưởng nấc 2–5% cộng thêm ở mốc 2), định nghĩa 44 mẫu vũ khí/khiên của bộ, Dom 116 icon · (PO) Mia · yêu cầu Sven K-189
- v1.01 · 2026-12-27 · bổ sung Áo choàng, Nhẫn 2, 12 món/bộ, vũ khí 2 tay tính 2 món đúng màu, nguồn rơi, auto equip, lưu cũ; bỏ Bông tai và Giáp vai; cập nhật §4/§5/§6 · (PO) Mia
- v1.00 · 2026-12-27 · tạo mới theo lời Harry (nấc màu 2/3/4/5%, mốc 8/10, dấu combo, hình đồ riêng) · (PO) Mia · K-251227-187

## Tư duy phía sau
Nguồn: lời Harry + code/dữ liệu đợt 1 + SET-TIER-PROPOSAL. Chọn: màu thuộc món (Harry nói "màu của trang bị"), nấc = món thứ k để thưởng đúng việc nâng màu mà vẫn không sập khi lẻ 1 món. Giả định: tên nấc (cam = Hoàng kim, Thần thoại = Huyền thoại), hệ số 1/1,5/2/2,5, bảng mốc 8/10/12 theo bộ [tạm]. Tin cậy: cao cho luật và UI, trung bình cho số cân bằng (cần balance.test + playtest).
