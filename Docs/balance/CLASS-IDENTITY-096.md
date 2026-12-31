# Bản sắc 3 nghề chính (0.9.6) — Hộ vệ / Xạ thủ / Pháp sư
Phiên bản: v1.02 · 2026-12-31 · thẻ K-251231-587, K-251231-608, K-251231-621 · (Dev FE) Hank
Nguồn: yêu cầu trực tiếp của Harry 31/12; thay PD-637 (giữ khoảng cách Pháp sư–Xạ thủ). Chỉ 3 nghề guardian / ranger / mage; Sát Thủ và nghề ẩn KHÔNG đụng.

## Cách làm (chỉ chạy khi cờ classKit = live; golden n=1 không đổi bit)
- `combat.json` → khối mới `classIdentity` { atkSpeed, projSpeed, dmgMul } theo nghề; vào `KitCombat` (cả đường mạng, `KitWire` có 3 trường tuỳ chọn) rồi `Hero.kitAtkSpeed / kitProjSpeed / kitDmgMul`.
  - atkSpeed: chia thời gian vung + thu đòn thường (cộng dồn với buff Tăng tốc đánh).
  - projSpeed: nhân tốc đạn (đòn thường và chiêu bắn).
  - dmgMul: nhân mọi sát thương anh hùng gây ra (quái và boss). Không đổi `atk` nên sàn máu quái `minHits` theo đòn bé KHÔNG tự tăng theo (Pháp sư thật sự diệt nhanh hơn).
- `classKit.json`: Xạ thủ tốc nền 220 → 228; Pháp sư gốc/tăng: hp 95/9 → 80/8, def 3/0,7 → 2/0,6, atk 13/2,8 → 14/3,0. Hộ vệ KHÔNG đổi (giữ thế mạnh).

## Bảng trước / sau (đòn thường 30 s, quái bất động, đồ tham chiếu, 3 seed; `src/sim/classIdentity.test.ts`)
Cấp 50:
| Nghề | Máu | Thủ | Tốc chạy | Đòn/s | Tốc đạn | dps đòn thường | Nhận 1 đòn thô 100 |
|---|---|---|---|---|---|---|---|
| Hộ vệ | 3210 → 3210 | 419 → 419 | 200 → 200 | 2,73 → 2,73 | - | 1117 → 1117 | -11 (0,3% máu), không đổi |
| Xạ thủ | 2464 → 2464 | 200 → 200 | 246 → 255 | 2,33 → 3,00 | 560 → 728 | 1243 → 1419 | -20 → -20 |
| Pháp sư | 2041 → 1977 | 194 → 188 | 206 → 206 | 2,33 → 2,33 | 400 → 400 | 759 → 1568 | -20 → -21 |
Cấp 30: dps Hộ vệ 695 → 695, Xạ thủ 690 → 784, Pháp sư 472 → 975; máu Pháp sư 1289 → 1245, thủ 121 → 117; tốc chạy Xạ thủ 239 → 248.

Hệ số chọn (combat.classIdentity): Hộ vệ 1/1/1; Xạ thủ atkSpeed 1,3 · projSpeed 1,3 · dmgMul 0,85; Pháp sư 1/1/2,0.
- Xạ thủ dmgMul 0,85 vì đã có chí mạng và xuyên; nếu để 1 thì dps Xạ thủ > Pháp sư.
- Pháp sư dmgMul 2,0 là số lớn vì nền Pháp sư gần như không có chí mạng; mức này mới vượt Xạ thủ ~10% ở cấp 50 (1568 vs 1419). Nếu thấy quá tay: hạ về 1,8 (Pháp sư ~1410, ngang Xạ thủ) hoặc hạ atkSpeed Xạ thủ. Harry chơi thử rồi cân.
- Máu/thủ Pháp sư chỉ giảm ~3% vì đồ tham chiếu chiếm phần lớn chỉ số; vẫn thấp nhất cả 2 cấp. Muốn giòn hơn rõ rệt phải đổi hệ số đồ, ngoài phạm vi.

## Giới hạn tốc chạy Xạ thủ (phím ảo điện thoại)
Nền 228 (+14% so với 200); cộng giày đồ tham chiếu cấp 50 là 255 = +27,7% so với nghề chậm nhất. Trần đã chọn: tổng ≤ +30% (test kiểm). Phím ảo dùng chuẩn hoá vector nên tốc cao hơn không làm lệch hướng; nếu chơi thử thấy khó dừng/né ô hẹp thì hạ nền xuống 220 (về như cũ).

## Kiểm
Ba thứ tự do `classIdentity.test.ts` kiểm ở cấp 30 và 50: (1) dps phép Pháp sư > 2 nghề, máu/thủ Pháp sư thấp nhất; (2) Xạ thủ cao nhất tốc đánh / tốc đạn / tốc chạy (tốc chạy ≤ +30%); (3) Hộ vệ nhận ít nhất (tuyệt đối và % máu) và hồi %/s cao nhất. Chưa đo 5 vùng (Helen bước sau). Chưa đo dps chiêu (chỉ đòn thường); dmgMul áp cho cả chiêu.

## v1.01 · Chỉnh Hộ vệ (K-608, sau đo thực chiến K-588 của Helen)
Vấn đề: thực chiến Hộ vệ nhận nhiều nhất (3761 so với 2249 / 1698), ngã nhiều nhất, qua màn chậm nhất (302 s so với 212 / 218). Giữ Pháp sư ×2,0 và Xạ thủ tốc 228.
Cách làm: khoá mới `dmgTakenMul` trong `combat.classIdentity` (nhân sát thương nhận vào sau giáp, đòn chí tử không áp; qua KitCombat, KitWire, Hero). Hộ vệ: `dmgMul` 1 → 1,3 · `dmgTakenMul` 0,25. dmgMul chỉ 1,3 để dps đòn thường Hộ vệ (~1452 cấp 50) vẫn dưới Pháp sư (1568); thử 1,5 thì Hộ vệ vượt Pháp sư nên bỏ.
Đo: headless sim, bot có sẵn (`Bot`), 5 vùng x 3 seed, đồ tham chiếu, cờ classKit + creepLive (bot đơn giản hơn bot Chromium của Helen nên số tuyệt đối khác; so tương đối).
| Hộ vệ (15 lượt) | Ngã | Nhận vào TB | Qua màn trung vị |
|---|---|---|---|
| Trước (dmgMul 1, nhận x1) | 79 | 10830 | 447 s |
| Thử 1,4 / 0,5 | 16 | 3343 | 367 s |
| Thử 1,5 / 0,35 | 6 | 2139 | 333 s (bỏ: dps vượt Pháp sư) |
| Thử 1,3 / 0,3 | 6 | 2356 | 341 s |
| **Chốt 1,3 / 0,25** | **6** | **2021** | **341 s** |
Đối chứng cùng bot: Xạ thủ 14 ngã · 2254 · 332 s; Pháp sư 9 ngã · 1517 · 359 s. Hộ vệ chốt: ngã ít hơn cả hai, nhận ít hơn Xạ thủ (nhiều hơn Pháp sư), thời gian trong ±25 % trung vị chung (341 so với 345).
Lưu ý: bot đơn giản; cần Helen đo lại bằng bot Chromium để xác nhận. Golden 35/35, diff trống. `classIdentity.test.ts` thêm điều kiện (4).

## v1.02 · Hộ vệ nhận x0,5 (K-621, sau đo bot Chromium của Helen)
Số mới: `combat.classIdentity.guardian.dmgTakenMul` 0,25 → **0,5**; `dmgMul` giữ 1,3; Pháp sư và Xạ thủ không đổi.
Đo (Helen, bot Chromium, 5 vùng x 3 seed):
| Mức | Kết quả |
|---|---|
| 0,25 | Hộ vệ gần như bất tử: 0 hạ, nhận trung vị 799 (Pháp sư 1698) |
| **0,5** | Đạt: 0 hạ, nhận 2054 (Xạ thủ 2249), qua màn +7 %, kẹt 0 |
Cảnh báo vùng Thành (Thành Cổ) ở 0,5: Hộ vệ nhận 4119, Xạ thủ 3085, tức Hộ vệ nhận nhiều hơn Xạ thủ ở vùng này. Chưa chỉnh; cần theo dõi, nếu muốn giảm thì cân riêng vùng Thành, không hạ hệ số chung.
Kiểm: `classIdentity.test.ts` điều kiện (4) ghim `dmgTakenMul` Hộ vệ = 0,5; golden 35/35, diff trống.

## Lịch sử
- v1.02 · 2026-12-31 · Hộ vệ dmgTakenMul 0,25 → 0,5, số đo Helen, cảnh báo vùng Thành · Hank (K-621)
- v1.01 · 2026-12-31 · thêm dmgTakenMul, Hộ vệ 1,3 / 0,25 · Hank (K-608)
- v1.00 · 2026-12-31 · tạo mới · Hank
